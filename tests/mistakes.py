"""Every wrong answer in every topic: the right mistake is recorded, no code shows on screen, and the parent report names it."""
from pathlib import Path
import http.server,threading,functools,sys,subprocess
from playwright.sync_api import sync_playwright
HERE=Path(__file__).resolve().parent;ROOT=str(HERE.parent/'dist');OUT=HERE/'shots';OUT.mkdir(exist_ok=True);MO='m' in sys.argv
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',8620+MO),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
fails=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails.append(m)
r=subprocess.run(['node',str(HERE/'mastery.mjs')],capture_output=True,text=True);ok(r.returncode==0,'the rule for understood: '+'; '.join(x for x in r.stdout.split('\n') if 'guesser' in x or 'FAIL' in x))
CODES=sorted(set(__import__('re').findall(r"^  ([A-Z]\d+): \{",(HERE.parent/'src/game/mistakes.js').read_text(),__import__('re').M)))
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844} if MO else {'width':1280,'height':860});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.add_init_script('window.__TEST_NO_LOOP=1');g.goto(f'http://127.0.0.1:{8620+MO}/')
    for _ in range(100):
        if g.evaluate('!!window.__g'):break
        g.wait_for_timeout(50)
    g.evaluate("()=>{document.getElementById('home').hidden=true;__g.S.who='kid';__g.S.name='Ali';__g.S.plus={early:1};__g.S.place=6}")
    R=g.evaluate("""()=>{const _=__g.ISL._,seen={},leak=[],odd=[],fell={};let n=0;const tap=e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true}));
      const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],btns=()=>all('#ibs button');
      const look=()=>{n++;if(/@[A-Z]\\d/.test($('#isl').innerText))leak.push($('#ib').innerText)};
      for(let round=0;round<12;round++)for(const i of [1,2,3,11,12,13,21,22,23])for(const k of [1,2,4,5,6,7]){ _.run(i,k,0,0,1);
        for(let guard=0;guard<12&&window.__icur&&!$('.idone');guard++){const c=window.__icur;(c.codes||[]).forEach(x=>seen[x]=(seen[x]||0)+1);
          if(c.fmt==='choice'){const w=all('.ich').find((b,q)=>!c.opts[q].ok&&/^@/.test(c.opts[q].m||''))||all('.ich').find((b,q)=>!c.opts[q].ok);w&&tap(w);look()}
          else if(c.fmt==='think'){const B=btns();tap(B[Math.random()*B.length|0]);look();const y=btns().find(x=>x.textContent==='Blot');if(y){tap(y);look()}}
          else if(c.fmt==='wrong'){const y=btns().find(x=>/No mistake/.test(x.textContent));if(c.badLine>=0){tap(y);look()}}
          else if(c.fmt==='order'){const B=all('.ich').map((x,q)=>[c.list[q].v,x]).sort((a,b)=>b[0]-a[0]);B.forEach(([,x],q)=>tap(all('.ich')[c.list.findIndex(z=>z.v===B[q][0])]));look()}
          else if(c.fmt==='type'){const v=Object.keys(c.bad||{}).find(x=>/^@/.test(c.bad[x]||'')&&/^[\\d.]{1,5}$/.test(x)&&+x!==c.ans);if(v){for(const ch of v){const key=$('[data-n="'+ch+'"]');key&&tap(key)}tap($('[data-n=ok]'));look()}}
          for(const f of c.fooled||[]){fell[f]=(fell[f]||0)+1;if(!(c.codes||[]).includes(f))odd.push(c.fmt+' '+f)}
          c.tries=0;c.auto();const nx=btns().find(x=>/^(Next|Finish)$/.test(x.textContent.trim()));if(!nx)break;tap(nx)}}
      return{seen,fell,leak:leak.slice(0,3),odd:[...new Set(odd)],n}}""")
    ok(R['n']>1500 and not R['leak'],f"{R['n']} wrong answers tried, no code is ever shown: {R['leak']}");ok(not R['odd'],f"every mistake recorded belongs to its question: {R['odd']}")
    never=[c for c in CODES if c not in R['seen']];ok(not never,f'every mistake can appear in a question: {never}');nf=[c for c in CODES if c not in R['fell']];ok(set(R['fell'])<=set(CODES) and len(nf)<=8,f"{len(R['fell'])} of {len(CODES)} mistakes were recorded by falling for them. Not reached: {nf}")
    # fair scoring
    def fresh():g.evaluate("()=>{const x=__g.S.isl;x.ev={};x.mis={};x.att={};x.n={'i1.c1l':3,'i1.c1p':3};__g.S.checks=[];__g.save()}")
    click=lambda t:g.evaluate("t=>{const x=[...document.querySelectorAll('#isl button,#full button')].find(x=>x.offsetParent&&!x.disabled&&x.textContent.trim().startsWith(t));if(x)x.click();return !!x}",t)
    def until(js):
        for _ in range(60):
            g.evaluate("()=>__g.ISL._.run(1,2)")
            for _ in range(5):
                if g.evaluate(js):return True
                g.evaluate("()=>window.__icur.auto()");click('Next') or click('Finish')
        return False
    fresh();ok(until("window.__icur.fmt==='think'"),'(found a Blot puzzle)');n0=g.evaluate("(__g.S.isl.ev['1.0'].h||[]).length");click('Yes');click('Look again');click('No');click('Quarters need');g.wait_for_timeout(50);click('Next')
    h=g.evaluate("__g.S.isl.ev['1.0'].h");ok(len(h)==min(12,n0+1) and h[-1][1]==0,'agreeing with Blot first, then changing your mind, is not right first time');ok(g.evaluate("__g.S.isl.mis.M1.n")>=1,'and the mistake is recorded')
    fresh();g.evaluate("()=>__g.ISL._.run(1,2)");click('Check');ok('knife first' in g.inner_text('#ib') and g.evaluate("window.__icur.tries")==0,'pressing Check with nothing done is not a wrong answer')
    # mistakes in the report: once is quiet, twice is named, avoided three times is fixed
    def report():g.evaluate("()=>__g.ISL.map()");click('Parent report');click('56');g.wait_for_timeout(150);return g.inner_text('.rep')
    D=g.evaluate("()=>{const d=k=>{const x=new Date;x.setDate(x.getDate()-k);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};return[d(0),d(1),d(3),d(5)]}")
    fresh();g.evaluate("d=>{__g.S.isl.mis={M4:{n:1,d:d[0],h:[[d[0],0,1]]}};__g.S.isl.att={[d[0]]:{'2.0':[3,6]}}}",D);t=report();ok('keep coming back' not in t,'one slip is not reported as a habit')
    g.evaluate("d=>{__g.S.isl.mis={M4:{n:3,d:d[0],h:[[d[1],0,1],[d[0],0,2],[d[0],0,3]]},D1:{n:2,d:d[3],h:[[d[3],0,1],[d[3],0,2],[d[2],1,3],[d[1],1,4],[d[0],1,5]]}};__g.S.isl.ev={'2.0':{h:[[d[2],1,'colour',0,1],[d[2],1,'choice',0,2],[d[2],1,'colour',1,3],[d[2],1,'choice',0,4],[d[0],1,'colour',1,5],[d[0],1,'choice',1,6]],u:d[0],r:[d[2],d[0]],f:['colour','choice'],n:6,l:'r',d:d[0]},'1.0':{r:[d[3],d[2]],f:['cuts','choice'],n:7,l:'r',d:d[2]}}}",D);t=report()
    ok('Mistakes that keep coming back' in t and 'Counts the wrong parts for the bottom number' in t and 'Seen 3 times' in t,'a repeated mistake is named, with how often');ok('No longer: thinks a longer decimal is always bigger' in t,'a mistake avoided three times is celebrated');ok('Colour 3 of 5 squares' in t,'the home activity fits that mistake')
    ok('Understood: 6 of the last 6 right first time, on 2 days' in t,'understood comes with its evidence');ok('Still working on' not in t,'a skill is never both understood and still being worked on');ok('Getting stronger: practised before' in t,'skills understood under the old rule are kept as getting stronger');g.screenshot(path=f"{OUT}/{'P' if MO else 'M'}rep.png",full_page=True)
    g.evaluate("()=>{const f=document.querySelector('#full');f.scrollTop=360}");g.screenshot(path=f"{OUT}/{'P' if MO else 'M'}rep2.png");click('Back')
    # the learner sees the same rule after a stop, and stars are untouched
    fresh();g.evaluate("()=>__g.ISL._.run(1,2)")
    for _ in range(5):g.evaluate("()=>window.__icur&&!document.querySelector('.idone')&&window.__icur.auto()");click('Next') or click('Finish')
    g.wait_for_timeout(100);t=g.inner_text('#isl');ok(g.is_visible('.imeter') and ('Just started' in t or 'Practising' in t or 'Getting stronger' in t),'after a stop the learner sees how strong the idea is: '+g.inner_text('.imeter').replace('\n',' '));ok(g.evaluate("__g.S.isl.n['i1.c1c']")==3,'stars are given as before');g.wait_for_timeout(900);g.screenshot(path=f"{OUT}/{'P' if MO else 'M'}meter.png")
    # words on every button and label must be readable against what is behind them
    READ='''()=>{const lum=c=>{const v=c.map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]},rgb=s=>(s.match(/[\\d.]+/g)||[]).map(Number);
      const bad=[];for(const b of document.querySelectorAll('#isl button,#full button')){if(!b.offsetParent||b.disabled||!b.innerText.trim())continue;let e=b,bg=null;while(e&&!bg){const c=getComputedStyle(e);if(c.backgroundImage!=='none')break;const v=rgb(c.backgroundColor);if(v.length&&(v[3]??1)>.9)bg=v;e=e.parentElement}if(!bg)continue;const f=rgb(getComputedStyle(b).color),A=lum(f),B=lum(bg),r=(Math.max(A,B)+.05)/(Math.min(A,B)+.05);if(r<2.5)bad.push(b.innerText.trim().slice(0,30)+' '+r.toFixed(1))}return bad}'''
    unread=[];look=lambda:(g.wait_for_timeout(350),unread.extend(g.evaluate(READ)))
    look()
    for js in ("__g.ISL.map()","__g.ISL.world('frac')","__g.ISL.world('mul')","__g.ISL._.islandScreen(1)","__g.ISL._.islandScreen(23)","__g.ISL._.run(1,1)","__g.ISL._.run(11,1)","__g.ISL._.run(21,1)","__g.ISL._.run(1,2,0,0,1)","__g.ISL._.run(22,4)","__g.ISL._.run(0,0,0,1)"):g.evaluate('()=>{'+js+'}');look()
    for _ in range(6):g.evaluate("()=>window.__icur&&!document.querySelector('.idone')&&window.__icur.auto()");look();click('Next') or click('Finish')
    look();ok(not unread,f'every button can be read: {sorted(set(unread))}')
    print('ERR',er);ok(not er,'no page errors')
sys.exit(1 if fails else 0)
