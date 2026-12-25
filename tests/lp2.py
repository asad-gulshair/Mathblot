from pathlib import Path
ROOT=str(Path(__file__).resolve().parent.parent/'dist');OUT=Path(__file__).resolve().parent/'shots';OUT.mkdir(exist_ok=True)
import http.server,threading,functools,sys
from playwright.sync_api import sync_playwright
import json as _json
def _site_headers():
    # the same headers Cloudflare Pages sends for every page (public/_headers, block '/*')
    out,on=[],False
    for line in (Path(__file__).resolve().parent.parent/'public'/'_headers').read_text().splitlines():
        if not line.startswith(' '):on=line.strip()=='/*';continue
        if on and ':' in line:k,v=line.strip().split(':',1);out.append({'key':k,'value':v.strip()})
    return out
PROD_HEADERS=_site_headers()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def end_headers(s):
        for h in PROD_HEADERS:s.send_header(h['key'],h['value'])
        super().end_headers()
PORT=8330+len(sys.argv)
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
W,H,P=(1280,820,'N') if len(sys.argv)<2 else (390,844,'O')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':W,'height':H});er=[];g.set_default_timeout(15000)
    g.on('pageerror',lambda e:er.append(str(e)))
    g.add_init_script('window.__TEST_NO_LOOP=1')
    g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto(f'http://127.0.0.1:{PORT}/');g.wait_for_timeout(1000);g.add_style_tag(content="#home{scroll-behavior:auto!important}")
    hh=g.evaluate("document.querySelector('#home').scrollHeight");print('height',hh,'overflowX',g.evaluate("document.querySelector('#home').scrollWidth>innerWidth"))
    n=0
    for y in range(0,hh,H):
        g.evaluate(f"document.querySelector('#home').scrollTop={y}");g.wait_for_timeout(100);g.screenshot(path=f'{OUT}/{P}s{n}.png');n+=1
    print('shots',n)
    # chocolate: wrong then right
    g.evaluate("document.querySelector('#try').scrollIntoView()");g.wait_for_timeout(100)
    def k(q):g.evaluate(f"()=>document.querySelector('#chocbar [data-k=\"{q}\"]').dispatchEvent(new MouseEvent('click',{{bubbles:true}}))")
    k(3);k(7);g.click('#chocgo');g.wait_for_timeout(100);g.screenshot(path=f'{OUT}/{P}c1.png')
    k(3);k(7);k(4);k(8);g.click('#chocgo');g.wait_for_timeout(100);g.screenshot(path=f'{OUT}/{P}c2.png')
    g.click('[data-tab="1"]');g.wait_for_timeout(200);g.screenshot(path=f'{OUT}/{P}c3.png')
    g.click('[data-tab="0"]');g.click('#chocgo');g.wait_for_timeout(300);print('setup open from puzzle:',not g.evaluate("document.getElementById('setup').hidden"));g.screenshot(path=f'{OUT}/{P}c4.png')
    g.click('[data-v=me]');g.click('[data-v=adv]');g.click('#sgo');g.wait_for_timeout(500);print('home hidden after start',g.evaluate("document.getElementById('home').hidden"))
    g.reload();g.wait_for_timeout(1000);print('home shown on return',not g.evaluate("document.getElementById('home').hidden"));g.evaluate("document.querySelector('#home').scrollTop=0");g.screenshot(path=f'{OUT}/{P}r0.png')
    g.click('#cont2');g.wait_for_timeout(400);print('islands open',not g.evaluate("document.getElementById('isl').hidden"));g.screenshot(path=f'{OUT}/{P}r1.png')
    g.evaluate("()=>document.querySelectorAll('#isl .ihead .backb')[0].click()");g.wait_for_timeout(300);print('home again',not g.evaluate("document.getElementById('home').hidden"))
    print('err',er);b.close()
