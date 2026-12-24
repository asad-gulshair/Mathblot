"""A device without 3D graphics: the check, islands and report must still work."""
from pathlib import Path
import http.server,threading,functools,sys
ROOT=str(Path(__file__).resolve().parent.parent/'dist')
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
PORT=8390+len(sys.argv)
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
fails=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--disable-gpu','--disable-webgl','--disable-3d-apis']);g=b.new_page(viewport={'width':390,'height':844} if 'm' in sys.argv else {'width':1280,'height':800});er=[]
    g.on('pageerror',lambda e:er.append(str(e)))
    g.goto(f'http://127.0.0.1:{PORT}/');g.wait_for_timeout(1000)
    ok(not g.evaluate("!!document.createElement('canvas').getContext('webgl')"),'this browser really has no 3D')
    ok(g.evaluate("document.body.classList.contains('no3d')"),'game notices and switches to the calm-sea look')
    g.click('.lp-hero [data-start]');g.click('[data-v=kid]');g.click('[data-v=ns]');g.click('#sgo');g.wait_for_timeout(400)
    ok(g.is_visible('#btns'),'the level check starts')
    g.evaluate("()=>[...document.querySelectorAll('#btns button')].find(b=>b.textContent.includes('Start the check')).click()");g.wait_for_timeout(150)
    for i in range(8):
        g.wait_for_selector('#btns .opt:not([disabled])');g.evaluate('()=>document.querySelectorAll("#btns .opt")[0].click()');g.wait_for_timeout(650)
    g.evaluate("()=>[...document.querySelectorAll('#full button')].find(b=>b.textContent.includes('Skip')).click()");g.wait_for_timeout(200)
    g.evaluate("()=>[...document.querySelectorAll('#full button')].find(b=>b.textContent.includes('Open Fraction Islands')).click()");g.wait_for_timeout(200)
    ok(not g.evaluate("document.getElementById('isl').hidden"),'Fraction Islands open')
    g.evaluate("()=>document.querySelectorAll('#isl .iland')[0].click()");g.wait_for_timeout(100)
    g.evaluate("()=>document.querySelectorAll('#isl .inode')[0].click()");g.wait_for_timeout(100)
    ok(g.is_visible('#iw'),'a lesson plays')
    g.evaluate("()=>{__g.ISL._.run(1,7)}");g.wait_for_timeout(200)
    ok(g.is_visible('.ihunt') and g.is_visible('#iw'),'Pizza Night falls back to the Boss Hunt without 3D')
    print('ERR',er);ok(not er,'no page errors')
sys.exit(1 if fails else 0)
