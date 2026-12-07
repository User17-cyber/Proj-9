/* Sant'Agata GP, desktop edition: an Electron shell around the HD build (copied into ./game by build.mjs).
   A cover splash shows while the game loads; the game runs from local files, saves live in the app's own
   profile (localStorage and IndexedDB), and links open in the system browser. */
const { app, BrowserWindow, Menu, shell, session } = require('electron');
const path = require('path');

const GAME = path.join(__dirname, 'game', 'index.html');
const BG = '#0B0D12';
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
  main.webContents.on('dom-ready', () => main && main.webContents.insertCSS('#garage header .wordmark, #loading .wordmark { visibility: hidden !important; }'));

  const started = Date.now();
  main.webContents.once('did-finish-load', () => {
    // keep the cover up for at least 1.8 s so it reads as a title card, not a flash
    setTimeout(() => {
      if (!main) return;
      main.show(); main.focus();
      if (splash) splash.close();
    }, Math.max(0, 1800 - (Date.now() - started)));
  });
  main.webContents.on('did-fail-load', (_e, code, desc) => {
    if (splash) splash.close();
    if (main) { main.show(); main.webContents.loadURL('data:text/html,' + encodeURIComponent(
      `<body style="background:${BG};color:#EEEAE0;font:16px system-ui;padding:40px">Sant'Agata GP could not load (${desc}, ${code}).</body>`)); }
  });
  // test hook: SGP_SNAPSHOT=/path.png captures the window a few seconds after load, then quits
  if (process.env.SGP_SNAPSHOT) main.webContents.once('did-finish-load', () => setTimeout(async () => {
    const img = await main.webContents.capturePage();
    require('fs').writeFileSync(process.env.SGP_SNAPSHOT, img.toPNG());
    const info = await main.webContents.executeJavaScript('JSON.stringify({title: document.title, cars: typeof CARS === "object" ? CARS.length : null, gl: !!document.createElement("canvas").getContext("webgl2"), wordmark: getComputedStyle(document.querySelector("#garage header .wordmark")).visibility, zfix: typeof zfixRoom === "function" ? zfixPairs(zfixFaces(world, player && player.mesh), .002).length : "missing"})');
    console.log('SGP_SNAPSHOT', info); app.quit();
  }, +(process.env.SGP_SNAPSHOT_DELAY || 8000)));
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
