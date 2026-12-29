/* Runs a page script inside the game, in Electron, on a throwaway profile (never the player's own save).
   desktop/node_modules/.bin/electron scripts/perf/lab.cjs --page=dist/bench/v201.html --script=scripts/perf/bench.js --args='{"track":"ring"}' [--out=dir] [--vsync]
   The page script is the body of an async function: it gets ARGS and shot(name), and what it returns is printed as JSON. */
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const opt = Object.fromEntries(process.argv.filter(a => a.startsWith('--')).map(a => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)]; }));
const profiles = path.join(root, 'dist', 'profiles');
fs.mkdirSync(profiles, { recursive: true });
const profile = fs.mkdtempSync(path.join(profiles, 'lab-'));
app.setPath('userData', profile);
app.setPath('sessionData', profile);
if (!opt.vsync) { app.commandLine.appendSwitch('disable-frame-rate-limit'); app.commandLine.appendSwitch('disable-gpu-vsync'); }
app.commandLine.appendSwitch('mute-audio');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const out = path.resolve(root, String(opt.out || 'dist/bench/out'));
fs.mkdirSync(out, { recursive: true });
let code = 0;
const quit = () => app.exit(code);
setTimeout(() => { console.error('LAB timed out'); code = 2; quit(); }, +(opt.timeout || 540) * 1000);

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1600, height: 900, useContentSize: true, show: true, webPreferences: { sandbox: true, contextIsolation: true, backgroundThrottling: false } });
  win.webContents.on('console-message', (e) => { if (['error', 'warning'].includes(e.level) || String(e.message).startsWith('LAB')) console.log('[page]', String(e.message).slice(0, 400)); });
  const js = s => win.webContents.executeJavaScript(s, true);
  const shot = async name => { const img = await win.webContents.capturePage(); const f = path.join(out, String(name).replace(/[^\w-]/g, '_') + '.png'); fs.writeFileSync(f, img.toPNG()); return f; };
  try {
    const nav = win.loadFile(path.resolve(root, String(opt.page)));
    if (opt.loadshot) { win.webContents.once('dom-ready', () => setTimeout(() => shot(opt.loadshot).then(f => console.log('LAB shot', f)), 400)); }
    await nav;
    for (;;) { if (await js('!!window.sgpOpen&&!WARM.busy&&document.querySelector("#loading").hidden&&Object.keys(MODELS).length>=Object.keys(MODEL_FILES).length')) break; await new Promise(r => setTimeout(r, 250)); }
    await js('window.__shots=[];0');
    let done = false;
    const pump = (async () => { while (!done) { const n = await js('window.__shots.length?window.__shots[0].name:null').catch(() => null); if (n) { await shot(n); await js('window.__shots.shift().ok();0'); } await new Promise(r => setTimeout(r, 60)); } })();
    const body = fs.readFileSync(path.resolve(root, String(opt.script)), 'utf8');
    const res = await js(`(async()=>{const ARGS=${JSON.stringify(JSON.parse(opt.args || '{}'))};const shot=name=>new Promise(ok=>window.__shots.push({name,ok}));${body}\n})().then(r=>JSON.stringify(r),e=>JSON.stringify({error:String(e&&e.stack||e)}))`);
    done = true; await pump;
    console.log('LAB_RESULT ' + res);
    if (JSON.parse(res || '{}').error) code = 1;
  } catch (e) { console.error('LAB failed', e); code = 1; }
  quit();
});
app.on('window-all-closed', quit);
