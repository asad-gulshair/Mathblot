"""The level check as a sea voyage: sails all 8 gates, meets Blot's tricks, lands, and checks what was saved. Also the Back buttons."""
from pathlib import Path
import http.server,threading,functools,sys
from playwright.sync_api import sync_playwright
ROOT=str(Path(__file__).resolve().parent.parent/'dist');OUT=Path(__file__).resolve().parent/'shots';OUT.mkdir(exist_ok=True)
def _site_headers():
    out,on=[],False
    for line in (Path(__file__).resolve().parent.parent/'public'/'_headers').read_text().splitlines():
        if not line.startswith(' '):on=line.strip()=='/*';continue
        if on and ':' in line:k,v=line.strip().split(':',1);out.append((k,v.strip()))
    return out
H_=_site_headers()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def end_headers(s):
        for k,v in H_:s.send_header(k,v)
        super().end_headers()
M='m' in sys.argv;PORT=8580+M
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
fails=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
    g=b.new_page(viewport={'width':390,'height':844} if M else {'width':1280,'height':800});g.set_default_timeout(60000);er=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:m.type=='error' and er.append(m.text))
    def until_(js):
        for _ in range(200):
            if g.evaluate(js):return
            g.wait_for_timeout(50)
        ok(False,'waited too long for '+js)
    g.add_init_script('window.__TEST_NO_LOOP=1');g.goto(f'http://127.0.0.1:{PORT}/');until_('!!window.__g')
    P='J' if M else 'K'
    def shot(n):g.evaluate('()=>window.__vy&&__vy.step(.001)');g.screenshot(path=f'{OUT}/{P}vy-{n}.png')
    def run(until,t=12):
        for _ in range(int(t/.1)):
            if g.evaluate(until):return
            g.evaluate('()=>window.__vy&&__vy.step(.1,false)')
        ok(False,'the voyage stopped before '+until)
    def boxes():return g.evaluate("()=>[...document.querySelectorAll('.vy-gate,.vy-foot button,.vy-head .backb,.vy-shells,.vy-card')].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return[e.className,r.left,r.top,r.right,r.bottom]})")
    def settle():
        for _ in range(12):g.evaluate('()=>window.__vy&&__vy.step(.1,false)')
        g.evaluate('()=>window.__vy&&__vy.step(.001)')
    def clean(when):
        B=boxes();W=g.viewport_size['width'];H=g.viewport_size['height'];bad=[]
        for i,a in enumerate(B):
            if a[1]<-1 or a[3]>W+1 or a[2]<-1 or a[4]>H+1:bad.append(('off screen',a))
            for c in B[i+1:]:
                if min(a[3],c[3])-max(a[1],c[1])>3 and min(a[4],c[4])-max(a[2],c[2])>3:bad.append((a[0],c[0],[round(x) for x in a[1:]+c[1:]]))
        if bad:shot('overlap')
        ok(not bad,f'nothing overlaps or leaves the screen, {when} {bad[:2] or ""}')
    g.evaluate("()=>{document.getElementById('home').hidden=true;__g.S.who='kid';__g.S.lvl='ns';__g.fracCheck()}");until_('!!window.__vy')
    shot('intro');clean('at the start')
    g.evaluate("()=>{const f=__g.CK[3];__g.CK[3]=()=>{let q;for(let i=0;i<9;i++){q=__g.CK[5]();if(q.o.some(o=>/equal/.test(o.t)))break}return q};window.__ck3=f}")
    g.click('.vy-foot .go');seen=[]
    for i in range(8):
        run("__vy.s.mode==='pick'&&!__vy.s.busy");settle();clean(f'gates {i+1}')
        if i in(1,4,6):
            for w,h in ([(360,640),(844,390)] if M else [(1366,620),(820,1180)]):g.set_viewport_size({'width':w,'height':h});settle();clean(f'gates {i+1} at {w} by {h}');i==1 and shot(f'size{w}')
            g.set_viewport_size({'width':390,'height':844} if M else {'width':1280,'height':800});settle()
        ok(g.evaluate("document.querySelector('.vy-foot .go').disabled"),'Sail waits for a choice') if i==0 else None
        if i in(0,3):shot(f'gate{i}')
        if i==2:g.click('.vy-foot .soft')
        else:
            g.evaluate(f"()=>document.querySelectorAll('.vy-gate')[{i%3}].click()")
            if i==0:
                for _ in range(8):g.evaluate('()=>__vy.step(.1,false)')
                shot('steer')
            g.click('.vy-foot .go')
        txt=g.inner_text('.vy-say').lower();ok('right' not in txt and 'wrong' not in txt,'no right or wrong during the voyage') if i<2 else None
        if i==1:
            for _ in range(10):g.evaluate('()=>__vy.step(.1,false)')
            shot('sail')
        run(f"__vy.s.n==={i+1}&&(__vy.s.mode==='pick'||__vy.s.mode==='land')",20)
    ok(g.evaluate('__vy.s.shells')==7,'one shell for each gate, none for I don\'t know')
    run("__vy.s.mode==='end'",20)
    for _ in range(5):g.evaluate('()=>__vy.step(.05,false)')
    shot('land');clean('on arrival')
    c=g.evaluate('__g.S.checks');ok(len(c)==1 and 1<=c[0]['step']<=16 and g.evaluate('__g.S.place')==c[0]['step'],f'one check saved {c}')
    if c[0]['right']<8:
        ok('trick' in g.inner_text('.vy-foot').lower(),'missed ones are offered as tricks');g.click('.vy-foot .go');k=0
        while g.evaluate("!!document.querySelector('.vy-fix')"):
            if k==0:shot('trick')
            g.evaluate("()=>document.querySelector('[data-f]').click()");ok(g.evaluate("document.querySelectorAll('.vf-o .yes').length")==1,'the right one is shown, with the reason')
            if k==0:shot('trick-why')
            t=g.inner_text('.vf-why');ok('undefined' not in t and '[object' not in t,'the reason reads properly');g.evaluate("()=>document.querySelector('.vf-why .go').click()");k+=1
            if k>4:break
        ok(1<=k<=3,f'{k} tricks, three at most')
    else:g.click('.vy-foot button')
    ok(g.evaluate("!window.__vy&&!document.getElementById('isl').hidden&&!!document.querySelector('#isl .iland,#isl .imap,#isl [data-a]')"),'then the islands open')
    ok(len(g.evaluate('__g.S.checks'))==1,'trying the tricks does not change the check')
    # leaving part way saves nothing
    g.evaluate('__g.fracCheck()');until_('!!window.__vy');g.click('.vy-head .backb');ok(g.evaluate("!window.__vy&&__g.S.checks.length===1&&!!document.querySelector('#isl [data-a]')"),'Back leaves the voyage, nothing saved')
    # Back everywhere, and no code in the text
    def town(btn):g.evaluate("()=>{document.getElementById('isl').hidden=true;}")
    def text():return g.evaluate("()=>['full','isl','ui'].filter(i=>!document.getElementById(i).hidden).map(i=>document.getElementById(i).innerText).join(' ')")
    g.evaluate("()=>{__g.ISL.leave();document.getElementById('title').hidden=true}");g.evaluate("()=>document.getElementById('gu').onclick()");ok('7 × 8' in text(),'the grown-ups page opens');ok(g.is_visible('#homeb') and 'Back' in g.inner_text('#homeb'),'it has a Back button');g.screenshot(path=f'{OUT}/{P}back-gate.png')
    g.click('#homeb');t=text();ok('[object' not in t and 'Your town' in t,'Back goes to the town, with its proper name');ok(g.is_visible('#homeb') and g.is_visible('#gu'),'the town has Back and For parents');g.wait_for_timeout(200);g.screenshot(path=f'{OUT}/{P}back-town.png')
    g.click('#homeb');ok(g.evaluate("!document.getElementById('isl').hidden"),'Back from the town goes to the learning home');g.screenshot(path=f'{OUT}/{P}back-hub.png')
    ok(not er,f'no errors {er[:3]}')
s.shutdown();sys.exit(1 if fails else 0)
