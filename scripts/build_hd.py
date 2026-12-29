# Builds the downloadable HD edition into dist/santagata-gp-hd and zips it:
# local three.js, every car model (full-detail bodies, from scripts/hd_models.sh), graphics defaulting to
# Cinematic. Open index.html straight from the folder; no server needed.
import os, re, shutil, subprocess, sys, urllib.request, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAME = 'santagata-gp-hd'
OUT = os.path.join(ROOT, 'dist', NAME)
VENDOR_CACHE = os.path.join(os.path.dirname(ROOT), 'santagata-gp-web', 'vendor')

s = open(os.path.join(ROOT, 'santagata-gp.html')).read()
if os.path.exists(OUT):
    shutil.rmtree(OUT)
for d in ('vendor', 'models'):
    os.makedirs(os.path.join(OUT, d))

for url in re.findall(r'<script src="(https://[^"]+)"', s):
    name = url.rsplit('/', 1)[1]
    dst = os.path.join(OUT, 'vendor', name)
    cached = os.path.join(VENDOR_CACHE, name)
    if os.path.exists(cached):
        shutil.copy(cached, dst)
    else:
        urllib.request.urlretrieve(url, dst)
    s = s.replace(f'src="{url}"', f'src="vendor/{name}"')

# v195: the fonts are bundled too. The page's Google Fonts stylesheet blocks rendering, so on a slow or offline
# network the game (and the desktop app, which waits for it) sat on a blank screen until the request gave up.
# Fetched once (as woff2, with a browser user agent) into VENDOR_CACHE/fonts, then copied in.
for url in re.findall(r'<link rel="stylesheet" href="(https://fonts\.googleapis\.com/[^"]+)">', s):
    fdir, cache = os.path.join(OUT, 'vendor', 'fonts'), os.path.join(VENDOR_CACHE, 'fonts')
    os.makedirs(fdir, exist_ok=True); os.makedirs(cache, exist_ok=True)
    css_cache = os.path.join(cache, 'fonts.css')
    if not os.path.exists(css_cache):
        ua = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
        get = lambda u, *o: subprocess.run(['curl', '-fsSL', '-A', ua, *o, u], check=True, capture_output=True).stdout  # curl: python here lacks CA certs
        css = get(url.replace('&amp;', '&')).decode()
        for f in sorted(set(re.findall(r'url\((https://fonts\.gstatic\.com/[^)]+)\)', css))):
            name = f.rsplit('/', 1)[1]
            get(f, '-o', os.path.join(cache, name))
            css = css.replace(f, name)
        open(css_cache, 'w').write(css)
    css = open(css_cache).read()
    for name in set(re.findall(r'url\(([^)/]+\.woff2)\)', css)):
        shutil.copy(os.path.join(cache, name), os.path.join(fdir, name))
    open(os.path.join(fdir, 'fonts.css'), 'w').write(css)
    s = s.replace(f'href="{url}"', 'href="vendor/fonts/fonts.css"')
assert 'fonts.googleapis.com' not in s, 'fonts still load from the network'

for m in sorted(set(re.findall(r"models/[a-z0-9_]+\.js", s))):
    src = os.path.join(ROOT, m)
    assert os.path.exists(src), m
    shutil.copy(src, os.path.join(OUT, m))

n = s.count("store.get('gfx','high')")
assert n >= 1, 'gfx default not found'
s = s.replace("store.get('gfx','high')", "store.get('gfx','cinematic')")
s = s.replace('<title>', '<title>HD - ', 1) if '<title>' in s else s
open(os.path.join(OUT, 'index.html'), 'w').write(s)

open(os.path.join(OUT, 'README.txt'), 'w').write(
    "Sant'Agata GP - HD edition\n\n"
    "Open index.html in Chrome, Edge or Safari (double-click it; no install or server needed).\n"
    "Graphics start on Cinematic: full-detail car bodies, image-based light from the real\n"
    "surroundings, glossy garage floors, light shafts, rain and wet roads.\n"
    "Settings > Graphics steps down to Ultra / High / Medium / Low on slower machines.\n"
    "A discrete GPU and WebGL2 are recommended for Cinematic.\n")

if '--nozip' in sys.argv:  # quick build for testing; the zip takes most of the time
    print(OUT, n, 'gfx defaults, no zip')
    sys.exit()
zp = os.path.join(ROOT, 'dist', NAME + '.zip')
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for base, _, fs in os.walk(OUT):
        for f in sorted(fs):
            p = os.path.join(base, f)
            z.write(p, os.path.join(NAME, os.path.relpath(p, OUT)))
print(OUT, n, 'gfx defaults,', round(os.path.getsize(zp) / 1e6, 1), 'MB zip')
