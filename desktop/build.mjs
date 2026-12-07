/* Build the desktop apps from the HD build.
   Run from desktop/ after `python3 scripts/build_hd.py` (in the repo root):  node build.mjs [mac|win]
   Out: ../dist/desktop/SantAgata-GP-v<NNN>-mac.dmg (universal: Apple silicon and Intel)
        ../dist/desktop/SantAgata-GP-v<NNN>-windows-x64.zip (unzip, run Sant'Agata GP.exe)
   The Mac app is signed ad hoc, not notarised; the Windows exe is unsigned. */
import { packager } from '@electron/packager';
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const hd = path.join(root, 'dist', 'santagata-gp-hd');
const out = path.join(root, 'dist', 'desktop');
const pkg = JSON.parse(fs.readFileSync(path.join(here, 'package.json'), 'utf8'));
const [maj, min] = pkg.version.split('.').map(Number), tag = 'v' + (maj * 100 + min); // 1.93.0 -> v193
const NAME = pkg.productName;
const only = process.argv[2];
const run = (cmd, args, opt = {}) => execFileSync(cmd, args, { stdio: 'inherit', ...opt });

if (!fs.existsSync(path.join(hd, 'index.html'))) throw new Error('no HD build at ' + hd + ': run scripts/build_hd.py first');

// 1. the game itself, copied fresh into the app folder
const game = path.join(here, 'game');
fs.rmSync(game, { recursive: true, force: true });
fs.cpSync(hd, game, { recursive: true, filter: src => !src.endsWith('README.txt') });
fs.mkdirSync(out, { recursive: true });

const common = {
  dir: here, out, overwrite: true, asar: true, prune: true,
  appVersion: pkg.version, buildVersion: pkg.version,
  appCopyright: "Sant'Agata GP. Car models credited in the garage.",
  ignore: [/^\/art($|\/)/, /^\/node_modules($|\/)/, /^\/build\.mjs$/, /^\/package-lock\.json$/, /^\/assets\/icon-(mac|win)\.png$/, /^\/assets\/icon\.(icns|ico)$/, /^\/\.gitignore$/],
};

// 2. macOS: universal app, ad-hoc signature, DMG with a drag-to-Applications link and the app icon on the volume
if (only !== 'win') {
  const [dir] = await packager({ ...common, platform: 'darwin', arch: 'universal', icon: path.join(here, 'assets', 'icon.icns'),
    appBundleId: 'io.github.user17-cyber.santagata-gp', appCategoryType: 'public.app-category.racing-games', darwinDarkModeSupport: true });
  const appPath = path.join(dir, NAME + '.app');
  run('codesign', ['--force', '--deep', '--sign', '-', appPath]);
  run('codesign', ['--verify', '--deep', '--strict', appPath]);

  const stage = path.join(out, 'dmg-stage'), rw = path.join(out, 'rw.dmg'), dmg = path.join(out, `SantAgata-GP-${tag}-mac.dmg`);
  fs.rmSync(stage, { recursive: true, force: true }); fs.rmSync(rw, { force: true }); fs.rmSync(dmg, { force: true });
  fs.mkdirSync(stage);
  run('ditto', [appPath, path.join(stage, NAME + '.app')]);
  fs.symlinkSync('/Applications', path.join(stage, 'Applications'));
  run('hdiutil', ['create', '-volname', NAME, '-srcfolder', stage, '-fs', 'HFS+', '-format', 'UDRW', '-ov', rw]);
  const att = execFileSync('hdiutil', ['attach', rw, '-nobrowse', '-noverify', '-noautoopen']).toString();
  const vol = att.trim().split('\n').pop().split('\t').pop().trim();
  try {
    fs.copyFileSync(path.join(here, 'assets', 'icon.icns'), path.join(vol, '.VolumeIcon.icns'));
    run('SetFile', ['-a', 'C', vol]);
  } finally { run('hdiutil', ['detach', vol, '-quiet']); }
  run('hdiutil', ['convert', rw, '-format', 'ULFO', '-ov', '-o', dmg]);
  fs.rmSync(rw, { force: true }); fs.rmSync(stage, { recursive: true, force: true });
  console.log('mac:', dmg, (fs.statSync(dmg).size / 1e6).toFixed(0), 'MB');
}

// 3. Windows: x64 folder with the icon and version info stamped into the exe, zipped
if (only !== 'mac') {
  const [dir] = await packager({ ...common, platform: 'win32', arch: 'x64', icon: path.join(here, 'assets', 'icon.ico'),
    win32metadata: { CompanyName: "Sant'Agata GP", FileDescription: NAME, ProductName: NAME, InternalName: 'santagata-gp', OriginalFilename: NAME + '.exe' } });
  const folder = `SantAgata-GP-${tag}-windows-x64`, zip = path.join(out, folder + '.zip');
  fs.rmSync(path.join(out, folder), { recursive: true, force: true }); fs.rmSync(zip, { force: true });
  fs.renameSync(dir, path.join(out, folder));
  run('zip', ['-qry', '-X', zip, folder], { cwd: out });
  console.log('win:', zip, (fs.statSync(zip).size / 1e6).toFixed(0), 'MB');
}
