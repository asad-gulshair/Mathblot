"""Skill evidence: a skill becomes understood after 2 days and 2 formats; review appears on the map and in the report."""
from pathlib import Path
import http.server,threading,functools,sys,json
ROOT=str(Path(__file__).resolve().parent.parent/'dist')
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
PORT=8440+len(sys.argv)
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
fails=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);er=[]
    g=b.new_page(viewport={'width':390,'height':844} if 'm' in sys.argv else {'width':1280,'height':800});g.on('pageerror',lambda e:er.append(str(e)));g.add_init_script('window.__TEST_NO_LOOP=1')
    g.goto(f'http://127.0.0.1:{PORT}/');g.wait_for_timeout(800)
    def btn(t):return g.evaluate('t=>{const b=[...document.querySelectorAll("#isl button")].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim()===t);if(b){b.click();return 1}return 0}',t)
    def play():
        for _ in range(40):
            if g.evaluate("!!document.querySelector('.idone')"):return
            g.evaluate("()=>window.__icur&&window.__icur.auto&&window.__icur.auto()");g.wait_for_timeout(50)
            if not(btn('Next') or btn('Finish')):return
    g.evaluate("()=>{document.getElementById('home').hidden=true}")
    g.evaluate("()=>{__g.S.who='kid';__g.S.lvl='beg';__g.S.place=1;__g.ISL.world('frac')}");g.wait_for_timeout(200)
    g.evaluate("()=>document.querySelectorAll('#isl .iland')[0].click()");g.wait_for_timeout(150)
    for k in (0,1):
        g.evaluate(f"()=>document.querySelectorAll('#isl .inode')[{k}].click()");g.wait_for_timeout(100);play();btn('Continue');g.wait_for_timeout(100)
    ev=g.evaluate("()=>window.__g.S.isl.ev['1.0']")
    ok(ev and ev['n']>=3 and len(ev['r'])==1,'practice stores first-time rights for the skill: '+json.dumps(ev))
    ok(ev and len(ev['f'])>=1,'the activity format is recorded')
    # pretend it was also right 3 days ago in another format: now understood and due for review
    g.evaluate("()=>{const e=window.__g.S.isl.ev['1.0'];const d=new Date();d.setDate(d.getDate()-3);const old=d.toISOString().slice(0,10);e.r=[old,...e.r];e.f=[...new Set([...e.f,'colour','cuts'])];e.d=old;window.__g.save()}")
    g.evaluate("()=>__g.ISL.map()");g.wait_for_timeout(250)
    ok(g.is_visible('#isl .irev'),'map shows a review button');g.screenshot(path=str(Path(__file__).parent/'shots'/('skills_map_'+('m' if 'm' in sys.argv else 'd')+'.png')))
    ok('equal parts' in g.inner_text('#isl .irevbar'),'review names the skill: '+g.inner_text('#isl .irevbar'))
    g.click('#isl .irev');g.wait_for_timeout(150);play()
    ok('Review done' in g.inner_text('.idone'),'review ends after 3 questions')
    g.click('.idone [data-a="0"]');g.wait_for_timeout(200)
    ok(not g.is_visible('#isl .irev'),'review button gone once reviewed today')
    # report shows the skill as understood
    g.evaluate("()=>[...document.querySelectorAll('#isl button')].find(b=>b.textContent==='Parent report').click()");g.wait_for_timeout(200)
    g.evaluate("()=>[...document.querySelectorAll('.gate button')].find(b=>b.textContent==='56').click()");g.wait_for_timeout(250)
    t=g.inner_text('.rep')
    ok('Skills so far' in t and 'Understood' in t,'parent report lists the skill as understood')
    g.screenshot(path=str(Path(__file__).parent/'shots'/('skills_'+('m' if 'm' in sys.argv else 'd')+'.png')))
    print('ERR',er);ok(not er,'no page errors')
    b.close()
sys.exit(1 if fails else 0)
