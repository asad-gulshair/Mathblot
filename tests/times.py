"""Multiply and divide (or `dec`: decimals and percentages): recompute every generated question, then play all 24 steps to the end."""
from pathlib import Path
import http.server,threading,functools,sys
ROOT=str(Path(__file__).resolve().parent.parent/'dist');SH=Path(__file__).parent/'shots';SH.mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
PORT=8480+len(sys.argv);M='m' in sys.argv;P='m' if M else 'd';DEC='dec' in sys.argv;IDS=[21,22,23] if DEC else [11,12,13];W='dec' if DEC else 'mul'
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
fails=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails.append(m)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844} if M else {'width':1280,'height':800});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.add_init_script('window.__TEST_NO_LOOP=1');g.goto(f'http://127.0.0.1:{PORT}/');g.wait_for_function('window.__g',timeout=30000)
    questions=g.evaluate("""(IDS)=>{const C=__g.ISL._.CONTENT,out=[];const strip=t=>String(t);
      for(const i of IDS)for(const id in C[i])for(let t=0;t<120;t++)for(const d of [1,2,3])for(let x of C[i][id].items(d)){if(typeof x==='function')x=x(d);if(!x||!x.fmt||x.fmt==='predict'||x.fmt==='think')continue;
        const o={at:i+'.'+id,fmt:x.fmt,ev:x.ev,ans:x.ans};
        if(x.fmt==='type'){o.bad=Object.entries(x.bad).filter(([,m])=>m).map(([k])=>+k);o.clue=x.clue}
        if(x.fmt==='wrong')Object.assign(o,{evs:x.evs,line:x.badLine,n:x.lines.length,fix:x.fix,lines:x.lines});
        if(x.fmt==='choice')Object.assign(o,{t:x.opts.map(q=>q.t),okc:x.opts.filter(q=>q.ok).length,okt:x.opts.find(q=>q.ok).t,vals:x.opts.map(q=>[!!q.ok,q.val]),mult:x.mult,near:x.near,less:x.less});
        if(x.fmt==='build')Object.assign(o,{self:x.test(...x.sol)===true,one:x.test(1,1)===true});
        if(x.fmt==='table')Object.assign(o,{n:x.n,want:x.want});
        if(x.fmt==='area')o.cells=x.cells;if(x.fmt==='type'){o.between=x.between;o.dec=x.dec}if(x.fmt==='shade'||x.fmt==='zoom')o.n=x.n;if(x.fmt==='order')o.vals=x.list.map(q=>[q.t,q.v]);if(x.fmt==='steps')o.steps=x.steps.map(q=>({ans:q.ans,ev:q.ev,bad:Object.keys(q.bad||{}).map(Number)}));if(x.fmt==='choice'){o.cmp=x.cmp;o.best=x.best;o.frac=x.frac}out.push(o)}return out}""",IDS)
    import math,re
    bad=[]
    def ev(e):
        e=e.replace('Math.ceil','math.ceil').replace('Math.floor','math.floor').replace('===','==')
        return eval(e,{'math':math})
    for q in questions:
        f=q['fmt'];e=[]
        if f=='type' and q.get('between'):
            if not q['between'][0]<q['ans']<q['between'][1]:e.append('not between')
        elif f in('type','split','area','stretch','slide'):
            if abs(ev(q['ev'])-q['ans'])>1e-9:e.append('wrong answer')
        if f=='type':
            if any(abs(q['ans']-v)<1e-9 for v in q['bad']):e.append('right answer listed as a mistake')
            t='%g'%q['ans']
            if q['ans']<0 or len(t)>(6 if q.get('dec') else 4) or ('.' in t and not q.get('dec')) or 'e' in t:e.append('cannot be typed')
            if q.get('clue'):
                n,lo,hi,ds=q['clue']
                if [v for v in range(lo,hi+1) if v%n==0 and sum(map(int,str(v)))==ds]!=[q['ans']]:e.append('riddle not unique')
        if f=='area' and sum(a*c for a,c in q['cells'])!=q['ans']:e.append('parts do not add up')
        if f=='wrong':
            false=[k for k,x in enumerate(q['evs']) if not ev(x)]
            if false!=([] if q['line']<0 else [q['line']]):e.append(f'false lines {false}, marked {q["line"]}')
            if len(q['evs'])!=q['n'] or len(set(q['fix']))!=len(q['fix']):e.append('lines or fixes')
        if f=='choice':
            if q['okc']!=1 or len(set(q['t']))!=len(q['t']) or len(q['t'])<2:e.append('options '+' | '.join(q['t']))
            r=[v for k,v in q['vals'] if k][0]
            if r is not None and any(v==r for k,v in q['vals'] if not k):e.append('two right answers')
            if q.get('mult') and any((int(t)%q['mult']==0)!=(t==q['okt']) for t in q['t']):e.append('times table choice')
            if q.get('near'):
                x=q['near'][0]
                if min(q['t'],key=lambda t:abs(float(t)-x))!=q['okt']:e.append('estimate')
            if q.get('less') and not all((v<1)==k for k,v in q['vals']):e.append('less than')
        if f in('shade','zoom') and not 1<=q['n']<=99:e.append('out of range')
        if f=='order' and (len({v for _,v in q['vals']})!=len(q['vals']) or len(q['vals'])<3 or any(abs(float(t)*100-v)>1e-9 for t,v in q['vals'])):e.append('order')
        if f=='steps' and any(abs(ev(x['ev'])-x['ans'])>1e-9 or any(abs(b-x['ans'])<1e-9 for b in x['bad']) for x in q['steps']):e.append('steps')
        if f=='choice' and q.get('cmp'):
            a,c=q['cmp'];w='They are equal' if a==c else max(q['t'][:2],key=float)
            if q['okt']!=w:e.append('compare')
        if f=='choice' and q.get('best') and max(q['vals'],key=lambda x:x[1])[0] is not True:e.append('best deal')
        if f=='choice' and q.get('frac') and abs(q['frac'][0]/q['frac'][1]*100-r)>1e-9:e.append('fraction name')
        if f=='build' and (not q['self'] or q['one']):e.append('build')
        if f=='table' and (any(v%q['n'] for v in q['want']) or len(q['want'])<2):e.append('table')
        if e:bad.append((q['at'],f,e,q))
    kinds={}
    for q in questions:kinds[q['fmt']]=kinds.get(q['fmt'],0)+1
    ok(not bad,f'{len(questions)} questions recomputed, all correct {kinds} {bad[:4]}')
    # play it like a learner
    g.evaluate("()=>{document.getElementById('home').hidden=true;document.getElementById('title').hidden=true;__g.S.who='me';__g.ISL.map()}");g.wait_for_timeout(250)
    ok(g.is_visible('.hnext') and g.locator('.hcard').count()==5,'learning home shows the next step and 5 choices');g.screenshot(path=str(SH/f'hub_{P}.png'))
    g.click(f'.hcard >> nth={4 if DEC else 3}');g.wait_for_timeout(250);ok(g.locator('.iland').count()==3,'the map has 3 islands');g.screenshot(path=str(SH/f'{W}_map_{P}.png'))
    def btn(t):return g.evaluate('t=>{const b=[...document.querySelectorAll("#isl button")].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim()===t);if(b){b.click();return 1}return 0}',t)
    seen={};steps=0;over=[]
    for i in IDS:
        for k in range(8):
            g.evaluate(f"()=>__g.ISL._.run({i},{k})");g.wait_for_timeout(40)
            for _ in range(14):
                if g.evaluate("!!document.querySelector('.idone')"):break
                f=g.evaluate("window.__icur.fmt")
                ox=g.evaluate("document.getElementById('isl').scrollWidth-innerWidth")
                if ox>1:over.append((i,k,f,ox))
                if f not in seen:
                    seen[f]=1;g.wait_for_timeout(280);g.screenshot(path=str(SH/f'{W}_{f}_{P}.png'))
                g.evaluate("()=>window.__icur.auto()");g.wait_for_timeout(15)
                if not(btn('Next') or btn('Finish')):break
            if g.evaluate("!!document.querySelector('.idone')"):steps+=1
            else:print('stopped at',i,k,g.evaluate("window.__icur.fmt"))
    ok(steps==24,f'all 24 steps can be finished ({steps})');ok(not over,f'nothing runs off the side {over[:3]}')
    if DEC:
        g.evaluate("()=>{for(let k=0;k<30;k++){__g.ISL._.run(22,1);if(String(__icur.ans).includes('.'))break}}");g.wait_for_timeout(100);ans=g.evaluate('window.__icur.ans')
        g.keyboard.type(str(round(ans+1,2)));g.keyboard.press('Enter');g.wait_for_timeout(80);ok('Add them' in g.inner_text('#ib'),'a wrong decimal gets a reason, and the question stays')
        for c in '%g'%ans:g.click(f'[data-n="{c}"]')
        g.click('[data-n="ok"]');g.wait_for_timeout(80);ok(g.is_visible('#ibs .go'),'the right typed decimal moves on')
    else:
        # really typing: wrong answer, reason, right answer
        g.evaluate("()=>__g.ISL._.run(11,1)");g.wait_for_timeout(100);ans=g.evaluate("window.__icur.ans")
        g.keyboard.type(str(ans+1));g.keyboard.press('Enter');g.wait_for_timeout(80);ok(len(g.inner_text('#ib'))>12 and not g.evaluate("!!document.querySelector('#ibs .go')"),'a wrong typed answer gets a reason: '+g.inner_text('#ib'))
        ok('How many apples' in g.inner_text('#ib'),'the question stays visible under the hint')
        for c in str(ans):g.click(f'[data-n="{c}"]')
        g.click('[data-n="ok"]');g.wait_for_timeout(80);ok(g.is_visible('#ibs .go'),'the right typed answer moves on')
    # Catch Blot
    g.evaluate("()=>__g.ISL.map()");g.wait_for_timeout(80);g.click('.hcard >> nth=1')
    for _ in range(6):
        if g.evaluate("!!document.querySelector('.idone')"):break
        g.evaluate("()=>window.__icur.auto()");g.wait_for_timeout(30);btn('Next') or btn('Finish')
    ok('5 of 5' in g.inner_text('.idone'),'Catch Blot plays 5 puzzles')
    # jump ahead on a fresh island
    g.evaluate("()=>{__g.S.isl.n={};__g.ISL._.islandScreen(%d)}"%IDS[0]);g.wait_for_timeout(120)
    lk=g.evaluate("[...document.querySelectorAll('.inode')].map(b=>b.classList.contains('lock'))");ok(lk==[False,True,False,True,True,True,True,True],f'the first Challenge is open early, the rest wait {lk}')
    t=g.evaluate("()=>{__g.S.plus=0;__g.S.isl.n={'i%d.boss':3};__g.ISL.world('%s');document.querySelectorAll('.iland')[1].click();return document.querySelector('.iplus').innerText}"%(IDS[0],W))
    ok('trial' not in t.replace('no trial','') and 'free right now' in t,'Plus page is honest: free now, nothing to cancel')
    print('ERR',er);ok(not er,'no page errors');b.close()
sys.exit(1 if fails else 0)
