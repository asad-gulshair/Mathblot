"""Parent report: play some island steps, then check the week's numbers and advice."""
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
PORT=8380+len(sys.argv)
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
W,H,P=(390,844,'R') if 'm' in sys.argv else (1280,800,'T')
fails=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':W,'height':H});er=[];g.set_default_timeout(15000)
    g.on('pageerror',lambda e:er.append(str(e)))
    g.add_init_script('window.__TEST_NO_LOOP=1');g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto(f'http://127.0.0.1:{PORT}/');g.wait_for_timeout(800)
    def shot(n):g.wait_for_timeout(150);g.screenshot(path=f'{OUT}/{P}{n}.png',full_page=False)
    # empty report first
    g.evaluate("()=>{document.getElementById('home').hidden=true;document.getElementById('title').hidden=true;__g.S.name='Ali';__g.S.who='kid';__g.ISL.map()}");g.wait_for_timeout(100)
    g.evaluate("()=>[...document.querySelectorAll('#isl button')].find(b=>b.textContent==='Parent report').click()");g.wait_for_timeout(150)
    g.evaluate("()=>[...document.querySelectorAll('#full button')].find(b=>b.textContent==='56').click()");g.wait_for_timeout(150);shot('empty')
    ok('No practice yet' in g.inner_text('#full'),'empty week says so')
    g.evaluate("()=>[...document.querySelectorAll('#full button')].find(b=>b.textContent==='Back').click()");g.wait_for_timeout(150)
    ok(not g.evaluate("document.getElementById('isl').hidden"),'Back returns to the islands map')
    # play Island 1 chapter 1 practice: answer some right, some wrong
    g.evaluate("()=>{__g.S.isl.n['i1.c1l']=3;__g.ISL._.run(1,1)}");g.wait_for_timeout(100)
    for k in range(6):
        if k in (1,3,4):  # wrong first: tap a wrong choice / bad check, then solve
            g.evaluate("()=>{window.__icur.tries=1}")  # as if the first answer was wrong
        g.evaluate("()=>window.__icur.auto()");g.wait_for_timeout(40)
        g.evaluate("()=>{const b=[...document.querySelectorAll('#ibs button')].find(b=>/Next|Finish/.test(b.textContent));b&&b.click()}");g.wait_for_timeout(60)
    g.evaluate("()=>{const b=[...document.querySelectorAll('#isl button')].find(b=>b.textContent==='Continue');b&&b.click()}")
    # Island 2 chapter 1 practice, all right
    g.evaluate("()=>{__g.S.place=3;__g.ISL._.run(2,1)}");g.wait_for_timeout(100)
    for k in range(6):
        g.evaluate("()=>window.__icur.auto()");g.wait_for_timeout(40)
        g.evaluate("()=>{const b=[...document.querySelectorAll('#ibs button')].find(b=>/Next|Finish/.test(b.textContent));b&&b.click()}");g.wait_for_timeout(60)
    g.evaluate("()=>{__g.S.checks=[{d:'2026-12-10',step:3,codes:['M2','M4'],right:3},{d:'2026-12-20',step:5,codes:['M4'],right:6}];__g.save();__g.ISL.map()}");g.wait_for_timeout(100)
    att=g.evaluate("JSON.stringify(__g.S.isl.att)");print('recorded',att)
    g.evaluate("()=>[...document.querySelectorAll('#isl button')].find(b=>b.textContent==='Parent report').click()");g.wait_for_timeout(150)
    g.evaluate("()=>[...document.querySelectorAll('#full button')].find(b=>b.textContent==='56').click()");g.wait_for_timeout(200);shot('week')
    t=g.inner_text('#full')
    ok("Ali's week" in t,'report names the learner')
    ok('Getting stronger' in t and 'Counting parts' in t,'strong chapter listed')
    ok('Still working on' in t and 'Equal parts' in t.split('Still working on')[1].split('Try this')[0],'weak chapter listed under still working on')
    ok('3 of 6 right first time' in t,'first-try count is exact')
    ok('Fixed:' in t,'fixed mistake from checks listed')
    ok('Try this at home' in t and 'sandwich' in t,'home activity matches the weak chapter')
    ok('Next up' in t,'next step shown')
    g.evaluate("()=>document.querySelector('.wk-more').open=true");g.evaluate("()=>document.querySelector('#full').scrollTop=9999");shot('more')
    g.evaluate("()=>document.querySelector('#full').scrollTop=0")
    # wrong gate answer goes back
    g.evaluate("()=>[...document.querySelectorAll('#full button')].find(b=>b.textContent==='Back').click()");g.wait_for_timeout(100)
    g.evaluate("()=>[...document.querySelectorAll('#isl button')].find(b=>b.textContent==='Parent report').click()");g.wait_for_timeout(100)
    g.evaluate("()=>[...document.querySelectorAll('#full button')].find(b=>b.textContent==='54').click()");g.wait_for_timeout(150)
    ok(not g.evaluate("document.getElementById('isl').hidden") and 'week' not in (g.evaluate("document.getElementById('full').hidden") and '' or g.inner_text('#full')),'wrong gate answer does not open the report')
    print('ERR',er);ok(not er,'no page errors')
    b.close()
sys.exit(1 if fails else 0)
