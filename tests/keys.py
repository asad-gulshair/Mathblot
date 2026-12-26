"""Everything can be done with a keyboard: real key presses solve the picture activities, and the focus is never lost.
Also: no control starts behind Blot's speech box on common laptop, tablet and phone sizes."""
from pathlib import Path
import http.server,threading,functools,re
from playwright.sync_api import sync_playwright
HERE=Path(__file__).resolve().parent;ROOT=str(HERE.parent/'dist');OUT=HERE/'shots';OUT.mkdir(exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',8461),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
fails=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails.append(m)
FOCUS="()=>{const e=document.activeElement;return e===document.body?'':e.closest('#iw')?(e.id==='iw'?'box':e.classList.contains('tp')?'part':'control'):e.closest('#ibs')?'answer:'+e.innerText:'top'}"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);er=[]
    def page(w,h):
        g=b.new_page(viewport={'width':w,'height':h});g.set_default_timeout(15000);g.on('pageerror',lambda e:er.append(str(e)));g.add_init_script('window.__TEST_NO_LOOP=1');g.goto('http://127.0.0.1:8461/');g.wait_for_function('window.__g')
        g.evaluate("()=>{document.getElementById('home').hidden=true;__toIslands();__g.S.plus={early:1}}");return g
    g=page(1366,768);key=g.keyboard.press;where=lambda:g.evaluate(FOCUS)
    def reach(fmt,steps):
        """open a step until this kind of activity is on screen"""
        for t in range(80):
            i,sid=steps[t%len(steps)];g.evaluate("([i,id])=>{const _=__g.ISL._;_.run(i,_.NODES.findIndex(n=>n.id===id),0,0,1)}",[i,sid])
            for n in range(8):
                if g.evaluate("f=>window.__icur?.fmt===f",fmt):return True
                if not g.evaluate("""()=>{const c=window.__icur;if(!c?.auto)return 0;c.auto();const b=[...document.querySelectorAll('#ibs button')].find(b=>/^(Next|Finish)$/.test(b.textContent));if(!b)return 0;const l=b.textContent;b.click();return l==='Next'}"""):break
        return False
    def to(want,n=14):
        for _ in range(n):
            if where().startswith(want):return True
            key('Tab')
        return where().startswith(want)
    num=lambda:int(re.search(r'\d+',re.sub('<[^>]+>',' ',g.evaluate("()=>window.__icur.answer")))[0])
    def first():
        for _ in range(12):key('ArrowLeft') if not g.evaluate("()=>document.activeElement.previousElementSibling?.classList.contains('tp')===false||[...document.activeElement.closest('svg').querySelectorAll('.tp')][0]===document.activeElement") else 0
    def idx():return g.evaluate("()=>{const e=document.activeElement;return e.closest('svg')?[...e.closest('svg').querySelectorAll('.tp')].indexOf(e):-1}")
    def goto(i):
        """arrow keys until part i has the focus"""
        for _ in range(60):
            c=idx()
            if c==i:return True
            key('ArrowRight' if i>c else 'ArrowLeft')
            if idx()==c:key('ArrowDown' if i>c else 'ArrowUp')
        return idx()==i
    def solve(fmt,parts,steps):
        if not reach(fmt,steps):return ok(False,f'{fmt}: could not be opened')
        if not to('part'):return ok(False,f'{fmt}: Tab does not reach the picture')
        kept=True
        for i in parts():
            kept&=goto(i);key('Enter');kept&=where()=='part'
        ok(kept,f'{fmt}: arrows and Enter work, and the focus stays on the picture');to('answer:Check');key('Enter');return where()
    r=solve('colour',lambda:range(num()),[(2,'c1p'),(1,'c2p')]);ok(r in('answer:Next','answer:Finish'),f'colour is solved by keyboard: {r}')
    r=solve('landQ',lambda:[num()-1],[(3,'c1p')]);ok(r in('answer:Next','answer:Finish'),f'frog jump is solved by keyboard: {r}')
    r=solve('tapSet',lambda:range(num()),[(2,'c2p')]);ok(r in('answer:Next','answer:Finish'),f'tap sweets is solved by keyboard: {r}')
    r=solve('cuts',lambda:(lambda n:[q-1 for q in range(n,12,n)])(num()),[(1,'c1p')]);ok(r in('answer:Next','answer:Finish'),f'cut the chocolate is solved by keyboard: {r}')
    g.screenshot(path=f'{OUT}/K1.png')
    # zoom and split: every part can be reached and used
    for f,st in(('zoom',[(21,'c2p')]),('split',[(11,'c2p')]),('make',[(1,'c2p')]),('deal',[(2,'c2p')]),('shade',[(21,'c1p')])):
        good=reach(f,st) and to('part');key('Enter');ok(good and where()=='part',f'{f}: a part can be reached and tapped by keyboard')
    # a wrong answer keeps the place, a new question moves on, and a finished step offers its button
    reach('landQ',[(3,'c1p')]);to('part');goto(0 if num()!=1 else 1);key('Enter');to('answer:Check');key('Enter');ok(where()=='answer:Check',f'after a wrong answer the focus is still on Check: {where()}')
    reach('choice',[(1,'c1p')]);to('control');key('Enter');ok(where()!='' ,'after choosing an answer the focus is kept')
    g.evaluate("()=>{const _=__g.ISL._;_.run(3,1)}");key('Tab');seen=set();done=False
    for _ in range(40):
        g.evaluate("()=>{window.__icur.auto&&window.__icur.auto()}")
        if g.evaluate("()=>!!document.querySelector('.idone')"):done=True;break
        g.evaluate("()=>{const b=[...document.querySelectorAll('#ibs button')].find(b=>/^(Next|Finish)$/.test(b.textContent));b&&b.focus()}");key('Enter');g.wait_for_timeout(20);seen.add(where())
        if g.evaluate("()=>!!document.querySelector('.idone')"):done=True;break
    ok(done and '' not in seen-{'top'},f'a new question takes the focus with it: {sorted(seen)}');ok(g.evaluate("()=>document.activeElement.closest('.idone')!==null"),'at the end the focus is on Continue')
    # number keys
    reach('type',[(11,'c1p')]);a=g.evaluate("()=>window.__icur.ans");[key(c) for c in str(a)];key('Enter');g.wait_for_timeout(60);ok(where().startswith('answer:Next') or where().startswith('answer:Finish'),f'the number keys fill the number pad ({a}): {where()}')
    # touch and mouse are as before: nothing gets a focus ring by itself
    reach('landQ',[(3,'c1p')]);g.mouse.click(5,5);g.click('#iw .tp >> nth=0',force=True);ok(where() in('','part'),'a tap does not jump the focus')
    ok(g.evaluate("()=>document.querySelector('.iprog').getAttribute('aria-label')").startswith('Question '),'the progress bar has a name')
    g.close()
    # ---------- nothing starts behind the speech box ----------
    HID="""async()=>{const _=__g.ISL._,R=document.getElementById('isl'),o={};const T=async(k,f)=>{for(let t=0;t<3;t++){f();await new Promise(r=>setTimeout(r,45));R.scrollTop=0;const F=R.querySelector('.ifoot').getBoundingClientRect(),I=R.querySelector('.italk').getBoundingClientRect();
      const n=[...R.querySelectorAll('#iw button,#iw svg,#iw p,#iw input')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.bottom>F.top+8&&q.top<F.bottom&&q.right>F.left+4&&q.left<F.right-4||q.bottom>innerHeight+4)}).length+(I.bottom>innerHeight+2);if(n)o[k]=(o[k]||0)+1}};
      for(const k of['seats','chests','machine','scales'])for(let l=1;l<=4;l++){__g.S.isl.logic[k]={lv:l,n:1,best:0};await T(k+l,()=>_.run(0,0,0,k))}
      for(const i in _.CONTENT)for(let k=0;k<8;k++)if(!(i==='1'&&k===7))await T(i+'.'+_.NODES[k].id,()=>_.run(+i,k,0,0,1));return o}"""
    for w,h in((1280,600),(1366,650),(1366,768),(1536,730),(1920,950),(1024,768),(768,1024),(375,812),(360,740)):
        g=page(w,h);r=g.evaluate(HID);ok(not r,f'{w} by {h}: nothing is covered in 87 kinds of screen {r or ""}');g.close()
    ok(not er,f'no page errors {er[:2]}');b.close()
print('\n'+('ALL PASSED' if not fails else f'{len(fails)} FAILED'));raise SystemExit(bool(fails))
