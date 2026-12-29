# One self-contained HTML file: the HD edition (run build_hd.py first) with three.js and every car model inlined.
# Models sit in <script type="text/plain"> blocks and loadScript runs them from there instead of fetching.
import base64, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HD = os.path.join(ROOT, 'dist', 'santagata-gp-hd')
OUT = os.path.join(ROOT, 'dist', 'santagata-gp.html')
s = open(os.path.join(HD, 'index.html')).read()

def inline(m):
    js = open(os.path.join(HD, m.group(1))).read()
    assert '</script' not in js.lower(), m.group(1)
    return '<script>' + js + '</script>'
s = re.sub(r'<script src="(vendor/[^"]+)"></script>', inline, s)
assert 'src="vendor/' not in s
# the fonts too, as data URIs in a <style> block
FONTS = os.path.join(HD, 'vendor', 'fonts')
face = lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open(os.path.join(FONTS, m.group(1)), 'rb').read()).decode() + ')'
css = re.sub(r'url\(([\w-]+\.woff2)\)', face, open(os.path.join(FONTS, 'fonts.css')).read())
link = '<link rel="stylesheet" href="vendor/fonts/fonts.css">'
assert s.count(link) == 1 and '.woff2)' not in css
s = s.replace(link, '<style>' + css + '</style>')

blocks = []
for m in sorted(set(re.findall(r"models/[a-z0-9_]+\.js", s))):
    js = open(os.path.join(HD, m)).read()
    assert '</script' not in js.lower(), m
    blocks.append(f'<script type="text/plain" id="sgpm:{m}">{js}</script>')

old = "function loadScript(src,ms){"
assert s.count(old) == 1
s = s.replace(old, old + "{const el=document.getElementById('sgpm:'+String(src).split('?')[0]);if(el){const t=document.createElement('script');"
                     "t.textContent=el.textContent;el.remove();document.head.appendChild(t);return Promise.resolve();}}")
first = s.index('<script')
s = s[:first] + ''.join(blocks) + s[first:]
open(OUT, 'w').write(s)
print(OUT, len(blocks), 'models', round(os.path.getsize(OUT) / 1e6, 1), 'MB')
