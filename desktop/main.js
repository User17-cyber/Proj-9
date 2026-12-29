/* Sant'Agata GP, desktop edition: an Electron shell around the HD build (copied into ./game by build.mjs).
   A cover splash shows while the game loads; the game runs from local files, saves live in the app's own
   profile (localStorage and IndexedDB), and links open in the system browser. */
const { app, BrowserWindow, Menu, shell, session } = require('electron');
const path = require('path');

const GAME = path.join(__dirname, 'game', 'index.html');
const BG = '#0B0D12';
const T0 = Date.now();
const [versionMajor, versionMinor] = app.getVersion().split('.').map(Number);
const BUILD_VERSION = `v${versionMajor * 100 + versionMinor}`;
const isMac = process.platform === 'darwin';

// one copy at a time, so two windows never write the same save
if (!app.requestSingleInstanceLock()) app.quit();

let splash = null, main = null;

function createSplash() {
  splash = new BrowserWindow({
    width: 960, height: 540, frame: false, resizable: false, movable: true, show: false,
    backgroundColor: BG, center: true, skipTaskbar: true, alwaysOnTop: false,
    webPreferences: { sandbox: true, contextIsolation: true },
  });
  splash.loadFile(path.join(__dirname, 'splash.html'));
  splash.webContents.once('dom-ready', () => {
    const label = splash && splash.webContents;
    if (label) label.executeJavaScript(`document.getElementById('buildVersion').textContent = ${JSON.stringify(BUILD_VERSION)}`).catch(() => {});
  });
  splash.once('ready-to-show', () => splash && splash.show());
  splash.on('closed', () => { splash = null; });
}

function createMain() {
  main = new BrowserWindow({
    width: 1600, height: 900, minWidth: 1024, minHeight: 600, show: false,
    title: "Sant'Agata GP", backgroundColor: BG, autoHideMenuBar: true,
    icon: isMac ? undefined : path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false },
  });
  if (!isMac) main.setMenuBarVisibility(false);

  // the game is the only page this window shows; anything else goes to the system browser
  main.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  main.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith('file:')) return;
    e.preventDefault();
    if (/^https?:/i.test(url)) shell.openExternal(url);
  });

  // F11 toggles full screen on Windows and Linux (macOS uses the green button or Ctrl+Cmd+F)
  main.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11' && !isMac) { main.setFullScreen(!main.isFullScreen()); e.preventDefault(); }
  });

  // the desktop edition carries its name on the window and the cover, so the in-game wordmark goes
  main.webContents.on('dom-ready', () => main && main.webContents.insertCSS('#garage header .wordmark { display: none !important; } #loading .wordmark { visibility: hidden !important; }'));

  // Show the game as soon as its garage is open. The page's load event waits for every car model (about
  // 160 MB of scripts), which the game loads in the background once the first car is in; waiting for it kept
  // the window hidden for 10 s or more on a cold start (first launch, or a launch from the DMG).
  const started = Date.now();
  let shown = false;
  const reveal = () => {
    if (shown || !main) return; shown = true;
    // keep the cover up for at least a second so it reads as a title card, not a flash
    setTimeout(() => { if (!main) return; main.show(); main.focus(); if (splash) splash.close(); }, Math.max(0, 1000 - (Date.now() - started)));
  };
  main.webContents.once('dom-ready', () => {
    const poll = setInterval(async () => {
      if (!main || shown) return clearInterval(poll);
      const open = await main.webContents.executeJavaScript('!!window.sgpOpen').catch(() => false);
      if (open) { clearInterval(poll); reveal(); }
    }, 100);
  });
  main.webContents.once('did-finish-load', reveal);   // whichever comes first
  setTimeout(reveal, 30000);                          // never leave the player on the cover
  main.webContents.on('did-fail-load', (_e, code, desc) => {
    if (splash) splash.close();
    if (main) { main.show(); main.webContents.loadURL('data:text/html,' + encodeURIComponent(
      `<body style="background:${BG};color:#EEEAE0;font:16px system-ui;padding:40px">Sant'Agata GP could not load (${desc}, ${code}).</body>`)); }
  });
  // test hook: SGP_SNAPSHOT=/path.png captures the window a few seconds after load, then quits
  if (process.env.SGP_SNAPSHOT) main.webContents.once('did-finish-load', () => setTimeout(async () => {
    const img = await main.webContents.capturePage();
    require('fs').writeFileSync(process.env.SGP_SNAPSHOT, img.toPNG());
    const info = await main.webContents.executeJavaScript('JSON.stringify({title: document.title, cars: typeof CARS === "object" ? CARS.length : null, gl: !!document.createElement("canvas").getContext("webgl2"), wordmark: getComputedStyle(document.querySelector("#garage header .wordmark")).display, zfix: typeof zfixRoom === "function" ? zfixPairs(zfixFaces(world, player && player.mesh), .002).length : "missing"})');
    console.log('SGP_SNAPSHOT', info); app.quit();
  }, +(process.env.SGP_SNAPSHOT_DELAY || 8000)));
  // test hook: SGP_TRACE=1 logs how long each stage of startup takes, then quits once the garage is open
  if (process.env.SGP_TRACE) {
    const t = l => console.log('SGP_TRACE', ((Date.now() - T0) / 1000).toFixed(2) + 's', l);
    t('window created');
    main.webContents.once('dom-ready', () => t('dom-ready'));
    main.webContents.once('did-finish-load', () => t('did-finish-load'));
    main.once('show', () => t('window shown'));
    let done = false;
    const poll = setInterval(async () => {
      if (!main || done) return clearInterval(poll);
      const s = await main.webContents.executeJavaScript('JSON.stringify({open: !!window.sgpOpen, msg: (document.querySelector("#loadMsg")||{}).textContent})').catch(() => null);
      if (s && JSON.parse(s).open && !done) { done = true; clearInterval(poll); t('garage open'); main.webContents.executeJavaScript('JSON.stringify({nav: Math.round(performance.now()), res: performance.getEntriesByType("resource").map(e => [e.name.split("/").slice(-2).join("/"), Math.round(e.startTime), Math.round(e.responseEnd)]).sort((a, b) => b[2] - a[2]).slice(0, 8)})').then(x => t('resources ' + x)).catch(() => {});
        // then follow the rest of the models loading in the background, and how long the page stalls meanwhile
        let worst = 0; const ping = setInterval(async () => {
          const a = Date.now(), r = await main.webContents.executeJavaScript('JSON.stringify({n: typeof MODELS!=="undefined"?Object.keys(MODELS).length:-1, pend: typeof MODEL_PENDING!=="undefined"?MODEL_PENDING:null})').catch(() => null), lag = Date.now() - a;
          worst = Math.max(worst, lag); if (lag > 250) t('page stalled ' + lag + ' ms');
          if (Date.now() - T0 > +(process.env.SGP_TRACE_FOR || 3000)) { clearInterval(ping); t('models ' + r + ', worst stall ' + worst + ' ms'); app.quit(); }
        }, 200); }
    }, 100);
  }
  main.on('page-title-updated', e => e.preventDefault()); // keep the window titled "Sant'Agata GP", not the page's "HD - ..."
  main.on('closed', () => { main = null; });
  main.loadFile(GAME);
}

function buildMenu() {
  if (!isMac) { Menu.setApplicationMenu(null); return; }
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: 'appMenu' },
    { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'reload' }, { role: 'togglefullscreen' }, { type: 'separator' },
      { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }] },
    { role: 'windowMenu' },
  ]));
}

app.on('second-instance', () => {
  if (main) { if (main.isMinimized()) main.restore(); main.show(); main.focus(); }
});

app.whenReady().then(() => {
  // the game asks for nothing beyond full screen, pointer lock and gamepads; refuse the rest
  session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(['fullscreen', 'pointerLock'].includes(perm)));
  buildMenu();
  createSplash();
  createMain();
  app.on('activate', () => { if (!main) createMain(); });
});

app.on('window-all-closed', () => app.quit());
