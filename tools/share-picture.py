"""Makes public/og-image.png, the picture shown when someone shares the link, from the real first screen.
Run after `npm run build` when the headline or the first puzzle changes."""
from pathlib import Path
import http.server,threading,functools
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=Path(__file__).resolve().parent.parent;OUT=ROOT/'public'/'og-image.png'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',8399),functools.partial(Q,directory=str(ROOT/'dist')));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1200,'height':630});g.goto('http://127.0.0.1:8399/');g.wait_for_timeout(900)
    g.add_style_tag(content="#home .lp-nav,#home .lp-acts,#home .lp-wave{display:none!important}#home{overflow:hidden!important}#home .lp-hero{min-height:630px;display:grid;align-items:center;padding:0!important}#home .lp-hero h1{font-size:54px!important}")
    g.wait_for_timeout(200);g.screenshot(path=str(OUT));b.close()
Image.open(OUT).convert('RGB').quantize(200).save(OUT,optimize=True)
