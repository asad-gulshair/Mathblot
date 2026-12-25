"""Fraction Islands: Blot's working in all six chapters, the problem that follows it, and the build-it puzzles played by hand."""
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
M='m' in sys.argv;PORT=8640+M*20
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
    P='J' if M else 'K';g.evaluate("()=>{document.getElementById('home').hidden=true;__g.S.who='kid';__g.S.plus={early:1};__g.S.place=6}")
    tap=lambda q,n=1:[g.evaluate("q=>document.querySelector('#isl '+q).dispatchEvent(new MouseEvent('click',{bubbles:true}))",q) for _ in range(n)]
    say=lambda:g.inner_text('#ib');but=lambda t:g.evaluate("t=>{const b=[...document.querySelectorAll('#ibs button')].find(b=>b.textContent.trim()===t);b&&b.click();return !!b}",t)
    shot=lambda n:g.screenshot(path=f'{OUT}/{P}fr-{n}.png')
    # the maths: every answer, every true line, every false line
    R=g.evaluate("""()=>{const C=__g.ISL._.CONTENT,near=(a,b)=>Math.abs(a-b)<1e-9,bad=new Set,cnt={},mix={},pair={};let n=0;
      const T=e=>{const m=e.split(/(===|<|>)/),a=eval(m[0]),c=eval(m[2]);return m[1]==='==='?near(a,c):m[1]==='<'?a<c:a>c};
      const plain=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};
      for(const i of [1,2,3])for(const id in C[i])for(let t=0;t<150;t++)for(const d of [1,2,3]){let prev=null;for(let x of C[i][id].items(d)){if(typeof x==='function')x=x(d);if(!x)continue;const f=x.fmt;(mix[i]=mix[i]||{pick:0,all:0}).all++;if(f==='choice')mix[i].pick++;cnt[f]=(cnt[f]||0)+1;
        if(x.ev&&x.ans!=null){n++;if(!near(eval(x.ev),x.ans))bad.add(i+id+f+x.ev+'='+x.ans)}
        if(f==='wrong'){n++;const R=x.badLine<0;x.evs.forEach((e,k)=>{if(!e)return;if((R||k<x.badLine)&&!T(e))bad.add('early '+i+id+e);if(!R&&k===x.badLine&&T(e))bad.add('not wrong '+i+id+e)});
          if(new Set(x.fix.map(plain)).size<3)bad.add('same fixes '+x.fix.join('|'));if(!R&&!x.codes.length)bad.add('no code '+i+id);const c=i+'.'+(id[1]-1);(pair[c]=pair[c]||{n:0,right:0,next:new Set});pair[c].n++;if(R)pair[c].right++}
        if(prev?.fmt==='wrong')pair[i+'.'+(id[1]-1)].next.add(f);prev=x}}
      const o={};for(const c in pair)o[c]=[pair[c].n,pair[c].right,[...pair[c].next]];return{n,bad:[...bad].slice(0,6),cnt,mix,pair:o}}""")
    ok(not R['bad'] and R['n']>5000,f"{R['n']} answers and workings checked {R['bad']}")
    ok(sorted(R['pair'])==['1.0','1.1','2.0','2.1','3.0','3.1'] and all(v[2] and not set(v[2])&{'choice','wrong','think'} for v in R['pair'].values()),f"all six chapters have Blot's working, then something to build: {R['pair']}")
    ok(all(.08<v[1]/v[0]<.35 for v in R['pair'].values()),'he is right sometimes, so nobody can just tap a line')
    ok(all(v['pick']/v['all']<.35 for v in R['mix'].values()),f"under 35% pick an answer: { {k:round(100*v['pick']/v['all']) for k,v in R['mix'].items()} }")
    # play each kind by hand: nothing done, a known mistake, then right
    def play(i,k,fmt,extra=''):
        for _ in range(80):
            g.evaluate(f"()=>__g.ISL._.run({i},{k},0,0,1)")
            for _ in range(7):
                if g.evaluate(f"window.__icur.fmt==='{fmt}'{extra}"):return True
                g.evaluate("()=>window.__icur.auto?window.__icur.auto():0")
                if not(but('Next') or but('Finish')):break
                if g.evaluate("!!document.querySelector('.idone')"):break
        ok(False,f'never found {fmt}');return False
    fool=lambda:g.evaluate("[...window.__icur.fooled]");tries=lambda:g.evaluate('window.__icur.tries');done=lambda:g.evaluate("[...document.querySelectorAll('#ibs button')].some(b=>/^(Next|Finish)$/.test(b.textContent.trim()))")
    ev=lambda:[int(x) for x in g.evaluate("window.__icur.ev").split('/')]
    play(2,1,'make');k,n=ev();but('Check');ok(tries()==0,'make: nothing done is not a mistake');shot('make')
    tap('[data-s="c+"]',n+k-1)if n+k<13 else None
    if n+k<13:
        for q in range(k):tap(f'[data-p="{q}"]')
        but('Check');ok('M4' in fool(),'make: counting only the unfilled pieces is named');tap('[data-s="c-"]',k)
    else:tap('[data-s="c+"]',n-1)
    for q in range(k):tap(f'[data-p="{q}"]')
    shot('make2');but('Check');ok(done(),'make: right by hand')
    play(2,4,'deal',"&&window.__icur.codes.length&&+window.__icur.ev.split('*')[1]>1");N,b,a=[int(x) for x in __import__('re').split(r'[/*]',g.evaluate('window.__icur.ev'))]
    tap('[data-s="g+"]',b-1);shot('deal');tap('[data-d]',2);shot('deal2');tap('[data-d]',N//b-2);tap('[data-p="0"]');but('Check');ok('M6' in fool(),'deal: stopping at one jar is named')
    for q in range(1,a):tap(f'[data-p="{q}"]')
    shot('deal3');but('Check');ok(done(),'deal: right by hand')
    play(3,1,'hop');k,n=ev();shot('hop');tap('[data-s="c+"]',n-2);but('Check');ok('M7' in fool(),'hop: counting marks is named');tap('[data-s="c+"]');tap('[data-h="+"]',k);shot('hop2');but('Check');ok(done(),'hop: right by hand')
    play(3,1,'label');k,n=ev();tap('[data-s="t+"]',k-1);tap('[data-s="b+"]',n);but('Check');ok('M7' in fool(),'label: one mark too many is named');shot('label');tap('[data-s="b-"]');but('Check');ok(done(),'label: right by hand')
    play(3,4,'duel');xy=g.evaluate("[...document.querySelectorAll('.fduel>span u:last-child')].map(e=>+e.textContent)");shot('duel')
    for q,v in enumerate(xy):g.evaluate("([q,v])=>{const r=document.querySelector(`[data-r='${q}']`);r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}))}",[q,v])
    small=0 if xy[0]>xy[1] else 1;tap(f'[data-b="{small}"]');but('Check');ok('M2' in fool(),'duel: bigger number, bigger piece is named');tap(f'[data-b="{1-small}"]');shot('duel2');but('Check');ok(done(),'duel: right by hand')
    play(1,2,'wrong','&&window.__icur.badLine===1');shot('blot');tap('[data-l="0"]');ok(tries()==1 and 'is true' in say(),'a true line says why it is true');tap('[data-l="1"]');g.evaluate("()=>{const f=window.__icur.fix[0],b=[...document.querySelectorAll('#ibs button')].find(x=>x.innerHTML===f);b.click()}");ok(done(),'finding and fixing the line finishes it');but('Next');ok(g.evaluate("window.__icur.fmt")=='cuts' and 'Now you do it' in say(),'then a new one to build')
    # each friend count in the shared-pizza puzzle
    seen=set()
    for _ in range(60):
        g.evaluate("()=>__g.ISL._.run(1,6)");g.evaluate("()=>window.__icur.auto()");but('Next');f=g.evaluate('window.__icur.friends')
        if f in seen:continue
        g.evaluate("()=>window.__icur.auto()");ok(done(),f'sharing 2 pizzas between {f} friends');seen.add(f)
        if len(seen)==4:break
    ok(len(seen)==4,'four sharing puzzles')
    # everything fits
    for w,h in((360,640),(390,844)) if M else ((768,1024),(1366,650)):
        g.set_viewport_size({'width':w,'height':h})
        r=g.evaluate("""()=>{const o=[];for(const i of [1,2,3])for(const k of [1,2,4,5,6]){__g.ISL._.run(i,k);for(let q=0;q<7&&!document.querySelector('.idone');q++){const c=window.__icur;const R=document.getElementById('isl');for(const e of R.querySelectorAll('button,p,svg,input')){const r=e.getBoundingClientRect();if(r.width&&(r.right>innerWidth+3||r.left<-3)){o.push(i+'.'+k+' '+c.fmt+' '+(e.className.baseVal??e.className)+' '+Math.round(r.right));break}}c.auto?.();const n=[...document.querySelectorAll('#ibs button')].find(x=>/^(Next|Finish)$/.test(x.textContent.trim()));if(!n){o.push('stuck '+i+'.'+k+c.fmt);break}n.click()}}return[...new Set(o)]}""")
        ok(not r,f'every puzzle fits {w} by {h} {r[:4]}')
    ok(not er,f'no errors {er[:3]}')
s.shutdown();sys.exit(1 if fails else 0)
