/* Keep a copy of the HD build's page to measure later builds against. It shares the build's models and vendor files.
   node scripts/perf/snapshot.mjs v201   ->  dist/bench/v201.html */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), name = process.argv[2];
if (!/^[\w-]+$/.test(name || '')) throw new Error('usage: snapshot.mjs <name>');
const out = path.join(root, 'dist', 'bench');
fs.mkdirSync(out, { recursive: true });
const s = fs.readFileSync(path.join(root, 'dist', 'santagata-gp-hd', 'index.html'), 'utf8');
if (!s.includes('<head>')) throw new Error('no <head> in the page');
fs.writeFileSync(path.join(out, name + '.html'), s.replace('<head>', '<head><base href="../santagata-gp-hd/">'));
console.log(path.join(out, name + '.html'), s.length);
