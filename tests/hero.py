"""Front page: today's puzzle at three levels (answer first, then Blot, then the reason)."""
from pathlib import Path
import http.server,threading,functools,sys
ROOT=str(Path(__file__).resolve().parent.parent/'dist')
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
PORT=8420+len(sys.argv)
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
fails=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);er=[]
    g=b.new_page(viewport={'width':390,'height':844} if 'm' in sys.argv else {'width':1280,'height':800});g.on('pageerror',lambda e:er.append(str(e)));g.add_init_script('window.__TEST_NO_LOOP=1')
    g.goto(f'http://127.0.0.1:{PORT}/');g.wait_for_timeout(900)
    t=lambda:g.inner_text('#hpzt')
    ok('Maths that makes you think' in g.inner_text('.lp-hero h1'),'headline is about maths, not one topic')
    # age 7+: right answer 10+5+5
    for v in [10,5,5]:g.click(f'#hpz .hpz-coin[data-v="{v}"]')
    g.click('#hpzgo');ok('Who is right' in t(),'Blot answers after you');g.click('#hpz [data-w=me]')
    ok('You got it' in t(),'10 + 5 + 5 is right')
    # wrong: 10+10
    g.click('#hpz .hpz-lv [data-l="0"]');g.click('#hpz .hpz-coin[data-v="10"]');g.click('#hpz .hpz-coin[data-v="10"]');g.click('#hpzgo');g.click('#hpz [data-w=blot]')
    ok('exactly 3' in t() and '10 + 5 + 5' in t(),'10 + 10 gets the reason')
    # age 10+: 4 triangles
    g.click('#hpz .hpz-lv [data-l="1"]');g.click('#hpz .hpz-opt[data-k="1"]');g.click('#hpz [data-w=me]')
    ok('You got it' in t() and '4 triangles' in t(),'scales: 4 is right')
    g.click('#hpz .hpz-lv [data-l="1"]');g.click('#hpz .hpz-opt[data-k="0"]');g.click('#hpz [data-w=blot]')
    ok('4 triangles' in t() and g.locator('#hpz .hpz-opt.right').inner_text()=='4','scales: wrong answer shows 4 and why')
    # teens & adults: 64
    g.click('#hpz .hpz-lv [data-l="2"]');g.click('#hpz .hpz-opt[data-k="1"]');g.click('#hpz [data-w=me]')
    ok('You got it' in t() and '36%' in t(),'discount: 64 is right, with why')
    g.click('#hpz [data-start]');g.wait_for_timeout(150);ok(g.is_visible('#setup'),'"Play MathBlot free" opens setup')
    print('ERR',er);ok(not er,'no page errors')
    b.close()
sys.exit(1 if fails else 0)
