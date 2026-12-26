"""Front page: the try-a-puzzle box (answer, find Blot's line, reason, new one) and the top bar."""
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
    ok('your child really understands' in g.inner_text('.lp-hero h1') and '8 to 12' in g.inner_text('.lp-hero'),'the headline says who it is for and what a parent gets')
    line=lambda n:g.click(f'#hpz .hpz-ln[data-n="{n}"]')
    def coins(*a):
        for v in a:g.click(f'#hpz .hpz-coin[data-v="{v}"]')
        g.click('#hpzgo')
    # age 7+: right answer 10+5+5, then find the line, then a new jar
    coins(10,5,5);ok('Tap the line where I went wrong' in t() and g.locator('#hpz .hpz-ln').count()==3,'Blot shows his working after you answer')
    line(1);ok('This line is right' in t(),'a right line says so, and you can try again')
    line(2);ok('Your answer is right' in t() and '2 coins' in t() and '10 + 5 + 5' in t(),'finding the line gives the reason')
    ok('16' in g.inner_text('#hpz [data-x=again]'),'then a new jar to fill');g.click('#hpz [data-x=again]');coins(10,5,1);line(2);ok('Your answer is right' in t() and '10 + 5 + 1' in t(),'the new jar works too')
    g.click('#hpz [data-x=again]');ok(g.get_attribute('#hpz .hpz-lv [data-l="1"]','aria-selected')=='true','then a harder one')
    # the same slip as Blot
    g.click('#hpz .hpz-lv [data-l="0"]');coins(10,10);line(2);ok('found my mistake' in t() and '2 coins' in t() and 'Your answer is right' not in t(),'10 + 10 finds the mistake, and is told kindly that it slipped too')
    # age 10+: 4 triangles
    g.click('#hpz .hpz-lv [data-l="1"]');g.click('#hpz .hpz-opt[data-k="1"]');line(2);ok('Your answer is right' in t() and '4 triangles' in t(),'scales: 4 is right')
    g.click('#hpz .hpz-lv [data-l="1"]');g.click('#hpz .hpz-opt[data-k="0"]');line(2);ok('4 triangles' in t() and g.locator('#hpz .hpz-opt.right').inner_text()=='4','scales: wrong answer shows 4 and why')
    # teens & adults: 64
    g.click('#hpz .hpz-lv [data-l="2"]');g.click('#hpz .hpz-opt[data-k="1"]');line(2);ok('earlier slip' in t(),'a line after the slip is explained');line(1);ok('Your answer is right' in t() and '36%' in t(),'discount: 64 is right, with why')
    g.click('#hpz [data-start]');g.wait_for_timeout(150);ok(g.is_visible('#setup'),'"Play MathBlot free" opens setup')
    # the top bar fits every screen, new and returning visitors
    for back in(0,1):
        g.evaluate("b=>localStorage.setItem('mathblot.state',JSON.stringify(b?{who:'kid',lvl:'beg'}:{}))",back);g.reload();g.wait_for_timeout(500)
        for w in(360,375,414,768,1024,1100,1280):
            g.set_viewport_size({'width':w,'height':800});r=g.evaluate("()=>{const h=document.getElementById('home'),n=[...document.querySelectorAll('.lp-nav nav>*,.lp-nav .logo')].filter(e=>e.offsetWidth);const R=n.map(e=>e.getBoundingClientRect());return[h.scrollWidth-h.clientWidth,R.some(r=>r.right>innerWidth),Math.max(...n.map(e=>e.offsetHeight)),R.slice(1).some((r,i)=>r.left<R[i].right-1)]}")
            if r[0]>0 or r[1] or r[2]>62 or r[3]:ok(False,f'top bar at {w}, returning {back}: {r}')
    ok(True,'top bar checked at 7 widths')
    print('ERR',er);ok(not er,'no page errors')
    b.close()
sys.exit(1 if fails else 0)
