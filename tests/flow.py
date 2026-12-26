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
PORT=8310+len(sys.argv)
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
W,H,P=(1280,800,'F') if len(sys.argv)<2 else (390,844,'G')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':W,'height':H});g.set_default_timeout(15000);er=[]
    g.on('pageerror',lambda e:er.append(str(e)))
    g.add_init_script('window.__TEST_NO_LOOP=1;window.__TEST_PLAIN_CHECK=1;window.__TEST_TOWN=1')
    g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto(f'http://127.0.0.1:{PORT}/');g.wait_for_timeout(800)
    def ff():g.evaluate('()=>{for(let i=0;i<30;i++)__g.step(.05);__g.R.render(__g.sc,__g.cam)}');g.wait_for_timeout(150)
    def shot(n):ff();g.screenshot(path=f'{OUT}/{P}{n}.png')
    def tap(t):
        g.wait_for_function('t=>[...document.querySelectorAll("button")].some(b=>b.offsetParent&&!b.disabled&&b.textContent.includes(t))',arg=t)
        g.evaluate('t=>[...document.querySelectorAll("button")].find(b=>b.offsetParent&&!b.disabled&&b.textContent.includes(t)).click()',t);g.wait_for_timeout(80)
    g.click('.lp-hero [data-start]');g.click('[data-v=kid]');g.click('[data-v=ns]');g.click('#sgo');g.wait_for_timeout(400);tap('Start the check')
    for i in range(8):
        g.wait_for_selector('#btns .opt:not([disabled])');g.evaluate('()=>document.querySelectorAll("#btns .opt")[0].click()');g.wait_for_timeout(700)
    tap('Skip to my starting island');g.wait_for_timeout(300);shot('res');tap('Open Fraction Islands');g.wait_for_timeout(200);shot('map')
    g.evaluate("()=>document.querySelector('#isl .backb').click()");g.wait_for_timeout(300);shot('town')
    tap('Fraction Islands');g.wait_for_timeout(200);print('islands open:',not g.evaluate("document.getElementById('isl').hidden"))
    g.reload();g.wait_for_timeout(900);shot('reload')
    print('ERR',er)
