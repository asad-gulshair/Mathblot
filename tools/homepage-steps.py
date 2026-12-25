"""Takes the four "How MathBlot works" pictures from the real homepage puzzle, so they always tell one story.
Run after `npm run build`:  python tools/homepage-steps.py"""
import functools, http.server, io, threading
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
W, H = 640, 512


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8499), functools.partial(Quiet, directory=str(ROOT / 'dist')))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch()
    g = b.new_page(viewport={'width': 440, 'height': 1000}, device_scale_factor=2, reduced_motion='reduce')
    g.add_init_script('window.__TEST_NO_LOOP=1')
    g.goto('http://127.0.0.1:8499/')
    g.wait_for_timeout(1200)
    g.add_style_tag(content='#home .lp-nav{position:static!important}#home .hpz-cplay{padding:26px 34px!important}#home .hpz-ans>.hpz-row{opacity:0!important}#home .hpz-stage{border:0!important;border-radius:0!important}')

    def shot(n, sel):
        im = Image.open(io.BytesIO(g.locator(sel).screenshot())).convert('RGB')
        k = min(W / im.width, H / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        out = Image.new('RGB', (W, H), 'white')
        out.paste(im, ((W - im.width) // 2, (H - im.height) // 2))
        out.save(ROOT / 'public' / 'img' / f'step{n}.webp', quality=88, method=6)

    for v in (10, 5, 5):
        g.click(f'#hpz .hpz-coin[data-v="{v}"]')
    shot(1, '#hpz .hpz-cplay')
    g.click('#hpzgo')
    shot(2, '#hpzs')
    g.click('#hpz .hpz-ln[data-n="1"]')
    g.hover('#hpz .hpz-ln[data-n="2"]')
    shot(3, '#hpzs')
    g.click('#hpz .hpz-ln[data-n="2"]')
    g.mouse.move(0, 0)
    shot(4, '#hpzs')
    b.close()
print('Saved public/img/step1.webp to step4.webp')
