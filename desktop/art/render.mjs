/* Render the cover and icon HTML to PNG with Electron's offscreen renderer (keeps transparency for the icon).
   Run: npx electron art/render.mjs   -> assets/cover.png, assets/icon-mac.png, assets/icon-win.png */
import { app, BrowserWindow } from 'electron';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '..', 'assets');
const jobs = [
  { file: 'cover.html', query: {}, w: 1600, h: 900, name: 'cover.png' },
  { file: 'icon.html', query: { mac: '1' }, w: 1024, h: 1024, name: 'icon-mac.png' },
  { file: 'icon.html', query: {}, w: 1024, h: 1024, name: 'icon-win.png' },
];

app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  fs.mkdirSync(out, { recursive: true });
  // one offscreen window, resized per job (a second window's first load fails with ERR_FAILED under offscreen rendering)
  const win = new BrowserWindow({ width: 1600, height: 1024, show: false, transparent: true, frame: false, useContentSize: true,
    webPreferences: { offscreen: true } });
  win.webContents.setFrameRate(5);
  for (const j of jobs) {
    win.setContentSize(j.w, j.h);
    for (let tries = 0; ; tries++) {
      try { await win.loadFile(path.join(here, j.file), { query: j.query }); break; }
      catch (e) { if (tries > 3) throw e; await new Promise(r => setTimeout(r, 400)); }
    }
    await win.webContents.executeJavaScript('document.fonts.ready.then(() => new Promise(r => setTimeout(r, 800)))');
    const img = await win.webContents.capturePage({ x: 0, y: 0, width: j.w, height: j.h });
    fs.writeFileSync(path.join(out, j.name), img.toPNG());
    console.log('wrote', j.name, img.getSize());
  }
  app.quit();
});
