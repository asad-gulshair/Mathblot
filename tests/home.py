"""Homepage: every link has a target, every Play button opens setup, step images load, no errors."""
from pathlib import Path
import http.server,threading,functools,sys
ROOT=str(Path(__file__).resolve().parent.parent/'dist')
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
PORT=8460+len(sys.argv)
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
fails=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch();er=[];bad=[]
    g=b.new_page(viewport={'width':390,'height':844} if 'm' in sys.argv else {'width':1280,'height':800})
    g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:r.status>=400 and bad.append(r.url))
    g.add_init_script('window.__TEST_NO_LOOP=1');g.goto(f'http://127.0.0.1:{PORT}/');g.wait_for_timeout(900)
    hrefs=g.evaluate("[...document.querySelectorAll('#home a[href^=\"#\"]')].map(a=>a.getAttribute('href'))")
    miss=[h for h in hrefs if not g.evaluate(f"!!document.querySelector('{h}')")]
    ok(not miss,'every in-page link has a target '+str(miss))
    ok(g.locator('#home section').count()==8,'8 sections')
    g.evaluate("document.querySelector('#how').scrollIntoView()");g.wait_for_timeout(300)
    for k in range(4):g.evaluate(f"document.querySelectorAll('#how img')[{k}].scrollIntoView()");g.wait_for_timeout(150)
    loaded=g.evaluate("[...document.querySelectorAll('#how img')].map(i=>i.complete&&i.naturalWidth>0)")
    ok(loaded==[True]*4,'4 real step images load '+str(loaded))
    n=g.locator('#home [data-start]').count();opened=0
    for k in range(n):
        if g.evaluate(f"document.querySelectorAll('#home [data-start]')[{k}].offsetParent===null"):continue
        g.evaluate(f"document.querySelectorAll('#home [data-start]')[{k}].click()");g.wait_for_timeout(120)
        if not g.evaluate("document.getElementById('setup').hidden"):opened+=1
        g.keyboard.press('Escape');g.evaluate("document.getElementById('setup').hidden=true");g.wait_for_timeout(60)
    vis=g.evaluate("[...document.querySelectorAll('#home [data-start]')].filter(b=>b.offsetParent!==null).length")
    ok(opened==vis and vis>=5,f'all {vis} visible Play buttons open setup ({opened})')
    t=g.inner_text('#home')
    ok('3D town' not in t and 'Fractions you really understand' not in t,'no out-of-date claims')
    ok(g.evaluate("document.querySelector('.lp-hpz').getBoundingClientRect().top")<(844 if 'm' in sys.argv else 800),'live puzzle starts on the first screen')
    print('ERR',er+bad);ok(not er and not bad,'no page errors or missing files')
    b.close()
sys.exit(1 if fails else 0)
