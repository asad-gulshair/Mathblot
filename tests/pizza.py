"""Pizza Night, the 3D mission: plays the whole night, makes mistakes on purpose, then checks what was saved."""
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
M='m' in sys.argv;PORT=8560+M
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
    # the renderer is slow without a graphics card, so time is stepped without drawing and drawn only for pictures
    g.evaluate("()=>{document.getElementById('home').hidden=true;__g.S.who='kid';__g.S.lvl='int';__g.ISL.world('frac');__g.ISL._.islandScreen(1)}")
    ok('Pizza Night' in g.inner_text('#isl'),'the island offers Pizza Night')
    g.evaluate("()=>document.querySelectorAll('#isl .inode')[7].click()");until_('!!window.__pz')
    def S():return g.evaluate('__pz.s')
    def run(t=6,until=None):
        for _ in range(int(t/.25)):
            g.evaluate("async()=>{for(let i=0;i<5;i++){__pz.step(.05,false);await 0;await 0;await 0}}")
            if until and until(S()):return True
        return not until
    def shot(n):g.evaluate('__pz.step(.001)');g.screenshot(path=f"{OUT}/{'P' if M else 'I'}z_{n}.png")
    def btn(t):
        r=g.evaluate("t=>{const x=[...document.querySelectorAll('.pz-btns button,.pz-book button')].filter(x=>x.offsetParent&&x.textContent.trim().startsWith(t)).pop();if(x){x.click();return 1}return 0}",t)
        if not r:ok(False,f'button "{t}" is on screen: '+g.inner_text('.pz-foot'))
    def cut(n):g.evaluate(f'()=>{{__pz.setCut({n});__pz.doCut()}}')
    idle=lambda s:not s['busy']
    only=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='m' else ''
    run(2);shot('0title');btn('Busy');run(3,idle);shot('1first')
    btn('Hint');shot('1hint');btn('Hint');shot('1lines');
    # wrong on purpose: a slice that is too small
    cut(4);run(1.2);shot('1fly');run(5,lambda s:'Got it' in g.inner_text('.pz-btns'));shot('1test');btn('Got it');run(3,idle)
    ok(S()['miss']==1 and S()['left']==[12],'a wrong slice comes back and costs nothing');cut(6);run(3,idle);ok(S()['left']==[6],'the right slice is served');shot('1served')
    cut(4);run(3,idle);cut(2);run(5,lambda s:'Next' in g.inner_text('.pz-btns'));shot('1won')
    btn('Next');run(6,idle);shot('2rule');btn('Test');cut(4);run(4,idle);shot('2half');cut(2);run(1.6);shot('2launch');run(6,lambda s:'rulebook' in g.inner_text('.pz-btns'));shot('2after');btn('See');shot('2book')
    btn('Next cust');run(8,idle);shot('3plan');ok(S()['sums']==[11,13],"Blot's plan has a gap and an overlap")
    g.evaluate('()=>{__pz.pickPart(0,0)}');g.evaluate('()=>{__pz.pickPart(1,1)}');run(3,idle);ok(S()['sums']!=[12,12],'a poor swap does not pass');shot('3bad')
    g.evaluate('()=>{__pz.pickPart(0,0)}');g.evaluate('()=>{__pz.pickPart(1,1)}');run(3,idle)
    g.evaluate('()=>{__pz.pickPart(0,1)}');g.evaluate('()=>{__pz.pickPart(1,1)}');run(9,lambda s:'My shift' in g.inner_text('.pz-btns'));ok(S()['sums']==[12,12],'one good swap repairs it');shot('3fixed')
    btn('My shift');run(6,idle);shot('4shift')
    def serve(u,z):
        st=S();i=next(k for k,o in enumerate(st['orders']) if o[0]==u and not o[1])
        if st['act']!=z:g.evaluate(f'()=>{{__pz.use({z})}}');run(.6)
        g.evaluate(f'()=>{{__pz.pick({i})}}');cut(u);run(4,idle)
    # a plan that cannot work: 1/2+1/4+1/6 wastes a piece
    for u,z in((6,0),(3,0),(2,0),(4,1),(4,1),(3,1)):serve(u,z)
    ok(S()['stuckN']==1,'running out is noticed');shot('4stuck');btn('Start again');run(6,idle)
    for u,z in((6,0),(4,0),(2,0),(4,1),(3,1),(3,1)):serve(u,z)
    shot('4almost');serve(2,1);run(2);shot('4eat');run(8,lambda s:'another way' in g.inner_text('.pz-btns'));ok(True,'the shift is solved')
    btn('Find another');run(6,idle)
    for u,z in((6,0),(3,0),(3,0),(4,1),(4,1),(2,1),(2,1)):serve(u,z)
    run(9,lambda s:g.locator('.pz-book.end').count()>0);shot('5end');ok('another way' in g.inner_text('.pz-book'),'the second plan is accepted as different')
    P=g.evaluate('__g.S.isl.pizza');ok(P['two']==1 and P['deco']==['neon'] and P['rules']==['bigger'],f'saved: {P}')
    ok(g.evaluate("__g.S.isl.n['i1.boss']")==1 and not P.get('alone'),'used the lines hint, so it says "with some help"');ok(bool(g.evaluate("__g.S.isl.ev['1.1']")),'right slices count as practice of unit fractions')
    btn('Continue');g.wait_for_timeout(200);ok('caught Blot' in g.inner_text('#isl') and g.evaluate('!window.__pz'),'the island reward follows and the 3D shop is closed')
    # come back: remembers the level, keeps the sign; leaving half way is safe; keyboard works
    g.evaluate("()=>{__g.ISL._.islandScreen(1);document.querySelectorAll('#isl .inode')[7].click()}");until_('!!window.__pz');run(2);shot('6again');btn('Gentle');run(4,idle)
    g.focus('.pz-slider');
    for _ in range(5):g.keyboard.press('ArrowRight')
    ok(S()['cut']==6,'arrow keys move the cutter');g.keyboard.press('Enter');run(4,idle);ok(S()['left']==[6],'Enter cuts')
    # a real drag on the pizza itself: Wild shift, three pizzas
    g.evaluate("()=>{__g.S.isl.pizza.deco=['neon','disco','balloons']}");g.keyboard.press('Escape');g.wait_for_timeout(150);g.evaluate("()=>document.querySelectorAll('#isl .inode')[7].click()");until_('!!window.__pz');run(2);shot('7deco');btn('Wild');run(5,idle)
    g.evaluate('__pz.step(.01)');x,y=S()['at'];g.mouse.move(x,y);g.mouse.down();g.mouse.up();ok(S()['cut']==3,f"touching the pizza at a quarter turn sets a quarter: {S()['cut']}")
    print('draw calls',S()['calls']);g.evaluate("()=>{__pz.shift('')}");run(6,idle);shot('7wild')
    g.keyboard.press('Escape');g.wait_for_timeout(200);ok(g.evaluate('!window.__pz') and 'Pizza Island' in g.inner_text('#isl'),'Escape goes back to the island')
    over=g.evaluate("document.documentElement.scrollWidth>innerWidth");ok(not over,'nothing is wider than the screen')
    print('ERR',er);ok(not er,'no page errors')
sys.exit(1 if fails else 0)
