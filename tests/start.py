"""Choosing a level: Beginner and Intermediate start on an island, Not sure and Advanced take the check."""
from pathlib import Path
import http.server,threading,functools,sys
ROOT=str(Path(__file__).resolve().parent.parent/'dist')
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
PORT=8410+len(sys.argv)
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
fails=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);er=[]
    g=b.new_page(viewport={'width':390,'height':844} if 'm' in sys.argv else {'width':1280,'height':800});g.on('pageerror',lambda e:er.append(str(e)));g.add_init_script('window.__TEST_NO_LOOP=1')
    def start(who,lvl,check=False):
        g.goto(f'http://127.0.0.1:{PORT}/');g.evaluate('localStorage.clear()');g.reload();g.wait_for_timeout(900)
        g.click('.lp-hero [data-start]');g.click(f'[data-v={who}]');g.click(f'[data-v={lvl}]')
        g.click('#sck' if check else '#sgo');g.wait_for_timeout(400)
        return g.evaluate("!document.getElementById('isl').hidden"),g.evaluate("__g.S.place")
    isl,pl=start('kid','beg');ok(isl and pl==1 and 'Pizza Island' in g.inner_text('.hnext'),'Beginner starts at Pizza Island');ok('Your check said' not in g.inner_text('#isl'),'no talk of a check that was never taken')
    isl,pl=start('me','int');ok(isl and pl==3,'Intermediate opens the islands at Sweet Shop Isle')
    ok('Sweet Shop Isle' in g.inner_text('.hnext'),'the next step is on their level, not back at the start')
    g.click('.hcard >> nth=0');g.wait_for_timeout(200)
    ok(g.evaluate("!document.querySelectorAll('#isl .iland')[1].classList.contains('off')"),'Sweet Shop Isle is open for Intermediate')
    def voy():
        for _ in range(60):
            if g.evaluate('!!window.__vy'):break
            g.wait_for_timeout(50)
        return g.inner_text('body')
    isl,pl=start('cls','adv');ok('Ahoy, Captain' in voy(),'Advanced takes the check')
    isl,pl=start('me','ns');ok('Ahoy, Captain' in voy(),'Not sure takes the check')
    isl,pl=start('kid','beg',True);ok('Ahoy, Captain' in voy(),'"Take the check instead" takes the check')
    print('ERR',er);ok(not er,'no page errors')
    b.close()
sys.exit(1 if fails else 0)
