"""The Logic Lab: thousands of puzzles checked by a separate solver, each kind played by hand, levels, hints and the mute button."""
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
M='m' in sys.argv;PORT=8720+M*20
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
    import itertools,re,json
    g.add_init_script('window.__TEST_NO_LOOP=1');g.goto(f'http://127.0.0.1:{PORT}/');until_('!!window.__g')
    P='J' if M else 'K';g.evaluate("()=>{document.getElementById('home').hidden=true;__toIslands();__g.S.who='kid';__g.S.snd=1}")
    click=lambda q:g.evaluate("q=>{const e=document.querySelector('#isl '+q);if(!e||e.disabled)return false;e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return true}",q)
    but=lambda t:g.evaluate("t=>{const b=[...document.querySelectorAll('#isl button')].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim()===t);b&&b.click();return !!b}",t)
    say=lambda:g.inner_text('#ib');tries=lambda:g.evaluate('window.__icur.tries');done=lambda:g.evaluate("[...document.querySelectorAll('#ibs button')].some(b=>/^(Next|Finish)$/.test(b.textContent.trim()))")
    shot=lambda n:g.screenshot(path=f'{OUT}/{P}logic-{n}.png')
    # line-ups: read the clue sentences, not the code, and solve them again here
    N=40 if M else 250
    seats=g.evaluate("n=>{const o=[];for(let l=1;l<5;l++)for(let i=0;i<n;i++){const p=__g.ISL._.LOGIC.make.seats(l).puzzle;o.push([l,p.answer,p.blot,p.clues.map(c=>c.t.replace(/<[^>]+>/g,''))])}return o}",N)
    def keeps(c,row):
        at=lambda k:row.index(k.lower());n=len(row)
        for rx,f in ((r'(\w+) sits at one end',lambda a:at(a) in(0,n-1)),(r'(\w+) does not sit at an end',lambda a:at(a) not in(0,n-1)),(r'(\w+) is in seat (\d)',lambda a,s:at(a)==int(s)-1),(r'(\w+) is not in seat (\d)',lambda a,s:at(a)!=int(s)-1),(r'(\w+) is somewhere to the left of (\w+)',lambda a,b:at(a)<at(b)),(r'(\w+) sits next to (\w+)',lambda a,b:abs(at(a)-at(b))==1),(r'(\w+) does not sit next to (\w+)',lambda a,b:abs(at(a)-at(b))!=1),(r'Exactly one friend sits between (\w+) and (\w+)',lambda a,b:abs(at(a)-at(b))==2)):
            m=re.match(rx,c)
            if m:return f(*m.groups())
        raise ValueError(c)
    bad=[]
    for l,a,b,C in seats:
        fit=[p for p in itertools.permutations(a) if all(keeps(c,p) for c in C)]
        if fit!=[tuple(a)]:bad.append(('answers',l,C))
        if sum(not keeps(c,b) for c in C)!=1:bad.append(('blot',l,C))
        for q in range(len(C)):
            if len([p for p in itertools.permutations(a) if all(keeps(c,p) for i,c in enumerate(C) if i!=q)])==1:bad.append(('spare clue',l,C[q]));break
    ok(not bad,f'{len(seats)} line-ups: one answer each, no spare clue, Blot breaks exactly one {bad[:2]}')
    ch=g.evaluate("n=>{const o=[];for(let l=1;l<5;l++)for(let i=0;i<n;i++){const p=__g.ISL._.LOGIC.make.chests(l).puzzle;o.push([l,p.n,p.want,p.at,p.blot,p.L.map(x=>x.t)])}return o}",N)
    COL=['red','blue','green','yellow'];bad=[]
    for l,n,want,at,bl,L in ch:
        def true(i,t,x):
            m=re.match(r'The treasure is (not )?in (here|the (\w+) chest)',t);w=i if m[2]=='here' else COL.index(m[3]);return (x==w)!=bool(m[1])
        fit=[x for x in range(n) if sum(true(i,t,x) for i,t in enumerate(L))==want]
        if fit!=[at] or bl==at or bl>=n or any('the '+COL[i]+' chest' in t for i,t in enumerate(L)):bad.append((l,want,at,L))
    ok(not bad,f'{len(ch)} treasure puzzles: one answer each {bad[:2]}')
    mc=g.evaluate("n=>{const o=[];for(let l=1;l<5;l++)for(let i=0;i<n;i++){const x=__g.ISL._.LOGIC.make.machine(l),p=x.puzzle;o.push([l,x.ans,p.right,p.x0,x.why,[...Array(10)].map((_,k)=>p.f(k+1)),p.big])}return o}",N)
    ok(all(isinstance(v,int) and v>=0 for m in mc for v in m[5]+[m[1]]) and .05<sum(m[2] for m in mc)/len(mc)<.5,f'{len(mc)} machines: whole numbers only, Blot is right {round(100*sum(m[2] for m in mc)/len(mc))}% of the time')
    sc=g.evaluate("n=>{const o=[];for(let l=1;l<5;l++)for(let i=0;i<n;i++){const p=__g.ISL._.LOGIC.make.scales(l).puzzle;o.push([l,p.E,p.ask,p.want,p.blot])}return o}",N);bad=[]
    for l,E,ask,want,bl in sc:
        sol={sum({'t':1,'c':c,'q':q}[k] for k in ask) for c in range(1,30) for q in range(1,30) if all(sum({'t':1,'c':c,'q':q}[k] for k in a)==sum({'t':1,'c':c,'q':q}[k] for k in b) for a,b in E)}
        if sol!={want} or bl==want or want>18:bad.append((l,E,ask,want,sol))
    ok(not bad,f'{len(sc)} balance puzzles: one answer each {bad[:2]}')
    # played by hand
    run=lambda k,l=1:g.evaluate("([k,l])=>{__g.S.isl.logic={...__g.S.isl.logic,[k]:{lv:l,n:1,best:0}};__g.ISL._.run(0,0,0,k)}",[k,l])
    run('seats',2);c=g.evaluate("(()=>{const p=__icur.puzzle;return[p.clues.findIndex(c=>c.ok(p.blot)),p.clues.findIndex(c=>!c.ok(p.blot)),p.answer]})()")
    click(f'[data-c="{c[0]}"]');ok('I did keep that one' in say(),'line up: a clue Blot kept');click(f'[data-c="{c[1]}"]');but('Now I will seat them');but('Check');ok(tries()==0,'line up: an empty seat is not a mistake')
    def place(row):
        for i,k in enumerate(row):click(f'[data-k="{k}"]');click(f'[data-i="{i}"]')
    wrong=g.evaluate("__icur.puzzle.blot");place(wrong);but('Check');ok(tries()==1 and g.evaluate("document.querySelectorAll('.lclue.bad').length")==1,'line up: it shows which clue is broken');shot('seats')
    row=list(wrong)
    for i,k in enumerate(c[2]):
        j=row.index(k)
        if j!=i:click(f'[data-i="{j}"]');click(f'[data-i="{i}"]');row[i],row[j]=row[j],row[i]
    but('Check');ok(done(),'line up: solved by hand')
    run('chests',3);q=g.evaluate("(()=>{const p=__icur.puzzle;return[p.at,p.blot,p.n,[...Array(p.n)].map((_,x)=>p.L.map(l=>l.f(x)))]})()")
    def prove(x,flip=-1):
        click(f'[data-i="{x}"]')
        for i,v in enumerate(q[3][x]):click(f'[data-{"t" if v!=(i==flip) else "f"}="{i}"]')
        but('Check')
    but('Check');ok(tries()==0,'chests: nothing chosen is not a mistake');prove(q[1]);ok('rule does not allow' in say(),'chests: a wrong chest is disproved, not just marked wrong');prove(q[0],0);ok('Suppose the treasure' in say(),'chests: a wrong label mark is explained');shot('chests');prove(q[0]);ok(done(),'chests: proved by hand')
    for _ in range(40):
        run('machine',2);m=g.evaluate("[__icur.ans,__icur.puzzle.right]")
        if not m[1]:break
    typ=lambda n:[click(f'[data-n="{d}"]') for d in str(n)]+[click('[data-n="ok"]')]
    b0=int(re.search(r'gives (\d+)',say())[1]);click('[data-in="1"]');click('[data-in="5"]') or click('[data-in="6"]');ok(g.evaluate("document.querySelectorAll('.ltable tr:first-child td').length")==3,'machine: tests are written in the table');typ(b0);ok('my rule' in say(),"machine: Blot's answer is tested against the table");shot('machine');typ(m[0]);ok(done(),'machine: solved by hand')
    run('scales',3);v=g.evaluate("[__icur.ans,__icur.puzzle.blot]");step=lambda a,b:[click('[data-s="+"]' if b>a else '[data-s="-"]') for _ in range(abs(b-a))];step(1,v[1]);but('Weigh it');ok('That was my answer' in say(),"balance: Blot's answer tips the scale");shot('scales');step(v[1],v[0]);but('Weigh it');ok(done(),'balance: solved by hand')
    # levels go up after 2 of 3 without help; a hint is help, but not a wrong answer
    def rnd(hints):
        g.evaluate("()=>{__g.S.isl.logic={};__g.ISL.lab()}");but('Line Up') or click('.labgo')
        for i in range(3):
            if i<hints:click('[data-hint]');ok('Hint' in say() and tries()==0,'a hint is not a wrong answer') if i==0 else None
            g.evaluate('()=>window.__icur.auto()');but('Next') or but('Finish')
        return g.evaluate("__g.S.isl.logic.seats.lv")
    ok(rnd(0)==2,'three solved alone opens level 2');ok('Level 2' in g.inner_text('#isl'),'and says so');but('Play level 2');ok(g.evaluate("__icur.puzzle.n")==4,'the next round is level 2')
    ok(rnd(2)==1,'with two hints the level stays')
    g.evaluate('()=>__g.ISL.lab()');shot('lab');ok(g.evaluate("[...document.querySelectorAll('[data-lv=\"seats.2\"]')][0].disabled"),'higher levels are locked')
    # mute button on every game screen, and it works
    miss=[]
    for js in ("ISL.map()","ISL.lab()","ISL.world('frac')","ISL._.islandScreen(1)","ISL._.run(1,0)","ISL._.run(1,1)","ISL._.run(0,0,0,1)","ISL._.run(0,0,0,'chests')"):
        g.evaluate('()=>{__g.'+js+'}')
        if not g.evaluate("(()=>{const b=document.querySelector('#isl [data-mute]');if(!b)return 0;const r=b.getBoundingClientRect();return r.width>40&&r.right<=innerWidth&&r.top>=0})()"):miss.append(js)
    ok(not miss,f'every game screen has the mute button {miss}')
    n=g.evaluate("(()=>{let n=0;const C=AudioContext.prototype,o=C.createOscillator;C.createOscillator=function(){n++;return o.call(this)};window.__n=()=>n;return 1})()");g.click('#isl [data-mute]');a=g.evaluate('__n()');but('Check');click('.lpick');ok(g.evaluate('__g.S.snd')==0 and g.evaluate('__n()')==a and 'Turn sound on' in g.get_attribute('#isl [data-mute]','aria-label'),'muted means silent');g.click('#isl [data-mute]');ok(g.evaluate('__g.S.snd')==1,'and it turns back on')
    # no voice anywhere
    ok(g.evaluate("performance.getEntriesByType('resource').every(r=>!/voice|mp3/.test(r.name))"),'no voice files are loaded')
    # fits
    for w,h in((360,640),(390,844)) if M else ((768,1024),(1366,650),(1280,800)):
        g.set_viewport_size({'width':w,'height':h});bad=[]
        for k in('seats','chests','machine','scales'):
            for l in(1,2,3,4):
                run(k,l);r=g.evaluate("()=>{const o=()=>[...document.querySelectorAll('#isl button,#isl svg,#isl p,#isl table')].filter(e=>e.getBoundingClientRect().width).some(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+2||r.left<-2});let b=o();const c=window.__icur;if(c.fmt==='seats'){document.querySelector(`[data-c='${c.puzzle.clues.findIndex(x=>!x.ok(c.puzzle.blot))}']`).click();[...document.querySelectorAll('#ibs button')].at(-1).click();b=b||o()}return b}")
                if r:bad.append((k,l))
        ok(not bad,f'every logic puzzle fits {w} by {h} {bad[:4]}')
    ok(not er,f'no errors {er[:3]}')
s.shutdown();sys.exit(1 if fails else 0)
