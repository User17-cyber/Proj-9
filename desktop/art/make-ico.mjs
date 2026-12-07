/* Pack PNGs into a Windows .ico (PNG-compressed entries, readable by Windows Vista and later).
   node art/make-ico.mjs out.ico a.png b.png ...  (each PNG square, 256 px or smaller) */
import fs from 'fs';
const [out, ...pngs] = process.argv.slice(2);
const imgs = pngs.map(p => { const b = fs.readFileSync(p); return { b, w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; });
const head = Buffer.alloc(6 + 16 * imgs.length);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(imgs.length, 4);
let off = head.length;
imgs.forEach((im, i) => { const e = 6 + 16 * i;
  head[e] = im.w >= 256 ? 0 : im.w; head[e + 1] = im.h >= 256 ? 0 : im.h; head[e + 2] = 0; head[e + 3] = 0;
  head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(im.b.length, e + 8); head.writeUInt32LE(off, e + 12);
  off += im.b.length; });
fs.writeFileSync(out, Buffer.concat([head, ...imgs.map(im => im.b)]));
console.log('wrote', out, imgs.map(im => im.w).join(','), off, 'bytes');
