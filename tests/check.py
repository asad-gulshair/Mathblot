"""The 2-minute check without 3D: picked answers show, then every answer is explained."""
from pathlib import Path
import http.server,threading,functools,sys
ROOT=str(Path(__file__).resolve().parent.parent/'dist');OUT=Path(__file__).resolve().parent/'shots';OUT.mkdir(exist_ok=True)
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
PORT=8350+len(sys.argv)
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
W,H,P=(1280,800,'K') if len(sys.argv)<2 else (390,844,'J')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':W,'height':H});er=[];g.set_default_timeout(15000)
    g.on('pageerror',lambda e:er.append(str(e)))
    g.add_init_script('window.__TEST_NO_LOOP=1;window.__TEST_PLAIN_CHECK=1');g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto(f'http://127.0.0.1:{PORT}/');g.wait_for_timeout(800)
    def shot(n):g.evaluate('()=>{for(let i=0;i<20;i++)__g.step(.05);__g.R.render(__g.sc,__g.cam)}');g.wait_for_timeout(120);g.screenshot(path=f'{OUT}/{P}{n}.png')
    g.click('.lp-hero [data-start]');g.click('[data-v=me]');g.click('[data-v=ns]');g.click('#sgo');g.wait_for_timeout(400);shot('intro')
    g.evaluate('()=>[...document.querySelectorAll("#btns button")].find(b=>b.textContent.includes("Start the check")).click()');g.wait_for_timeout(200)
    for i in range(8):
        # mix of answers: first option (random right/wrong after shuffle), and one "don't know"
        sel='#btns .idk' if i==4 else '#btns button:not(.idk)'
        g.wait_for_selector(sel+':not([disabled])')
        g.evaluate(f'()=>document.querySelectorAll("{sel}")[{i%3 if i!=4 else 0}].click()');g.wait_for_timeout(60)
        if i==0:shot('picked')
        g.wait_for_timeout(700)
    shot('done')
    g.evaluate('()=>[...document.querySelectorAll("#full button")].find(b=>b.textContent.includes("Look at my answers")).click()');g.wait_for_timeout(200)
    for k in range(8):
        shot(f'rv{k}');g.evaluate('()=>[...document.querySelectorAll("#full .go")][0].click()');g.wait_for_timeout(150)
    shot('result');print('result has islands:',g.evaluate('!!document.querySelector("#full .lands")'))
    print('ERR',er)
