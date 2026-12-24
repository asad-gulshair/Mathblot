"""Accounts: create an account, add learners, switch learners, progress saved per learner, sign out.
Uses tests/supabase_mock.js instead of a real Supabase project."""
from pathlib import Path
import http.server,threading,functools,sys,json
ROOT=str(Path(__file__).resolve().parent.parent/'dist');OUT=Path(__file__).resolve().parent/'shots';OUT.mkdir(exist_ok=True)
MOCK=(Path(__file__).resolve().parent/'supabase_mock.js').read_text()
from playwright.sync_api import sync_playwright
import json as _json
def _site_headers():
    # the same headers Cloudflare Pages sends for every page (public/_headers, block '/*')
    out,on=[],False
    for line in (Path(__file__).resolve().parent.parent/'public'/'_headers').read_text().splitlines():
        if not line.startswith(' '):on=line.strip()=='/*';continue
        if on and ':' in line:k,v=line.strip().split(':',1);out.append({'key':k,'value':v.strip()})
    return out
PROD_HEADERS=_site_headers()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def end_headers(s):
        for h in PROD_HEADERS:s.send_header(h['key'],h['value'])
        super().end_headers()
PORT=8370+len(sys.argv)
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
W,H,P=(390,844,'A') if 'm' in sys.argv else (1280,800,'B')
fails=[]
def ok(cond,msg):
    print(('ok   ' if cond else 'FAIL ')+msg)
    if not cond:fails.append(msg)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':W,'height':H});er=[];g.set_default_timeout(15000)
    g.on('pageerror',lambda e:er.append(str(e)))
    g.add_init_script('window.__TEST_NO_LOOP=1');g.add_init_script(MOCK);g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto(f'http://127.0.0.1:{PORT}/');g.wait_for_timeout(900)
    def shot(n):g.wait_for_timeout(150);g.screenshot(path=f'{OUT}/{P}{n}.png')
    # play a little without an account first
    g.evaluate("()=>{__g.S.who='kid';__g.S.isl.n['i1.c1l']=3;__g.S.isl.n['i1.c1p']=2;__g.save()}")
    g.evaluate("()=>{document.getElementById('isl').hidden=true;document.getElementById('home').hidden=false}")
    ok(g.is_visible('[data-account]'),'front page shows the account button')
    g.click('[data-account]');shot('signin')
    ok(g.is_visible('#acct .ac-form'),'sign-in screen opens')
    g.click('#acct [data-tab=signup]');shot('signup')
    g.fill('#acct [name=name]','Sara');g.fill('#acct [name=email]','bad');g.fill('#acct [name=password]','12345678');g.click('#acct .ac-go')
    ok('valid email' in g.inner_text('#acct .ac-err'),'bad email gets a clear message');shot('err')
    g.fill('#acct [name=email]','sara@example.com');g.click('#acct .ac-go');g.wait_for_timeout(400);shot('first')
    ok(g.is_visible('#acct [name=keep]'),'first learner offers to keep this device\'s progress')
    g.fill('#acct [name=name]','Ali');g.click('#acct .ac-go');g.wait_for_timeout(1500)
    st=json.loads(g.evaluate("JSON.stringify(window.__mockDb())"))
    ali=[l for l in st['t'].get('learners',[]) if l['name']=='Ali']
    ok(len(ali)==1,'learner Ali saved')
    prog=[r for r in st['t'].get('progress',[]) if ali and r['learner_id']==ali[0]['id']]
    ok(bool(prog) and prog[0]['state'].get('isl',{}).get('n',{}).get('i1.c1l')==3,'Ali got the stars played before signing in')
    ok(g.evaluate("__g.S.name")=='Ali','game reloaded as Ali')
    # earn a star as Ali: it reaches the cloud
    g.evaluate("()=>{__g.S.isl.n['i1.c1c']=3;__g.S.isl.n['i11.c1l']=3;__g.S.checks=[{d:'2026-12-20',step:4,codes:['M2'],right:5}];__g.save();__g.ISL.map()}");g.wait_for_timeout(2600)
    st=json.loads(g.evaluate("JSON.stringify(window.__mockDb())"))
    aid=ali[0]['id'] if ali else ''
    ok(any(r['learner_id']==aid and r['state']['isl']['n'].get('i1.c1c')==3 for r in st['t'].get('progress',[])),'new stars sync to the cloud')
    ok(any(r['learner_id']==aid and r['step']=='c1c' and r['stars']==3 for r in st['t'].get('island_progress',[])),'island stars saved as rows')
    ok(any(r['learner_id']==aid and r['state']['isl']['n'].get('i11.c1l')==3 for r in st['t'].get('progress',[])) and all(1<=r['island']<=8 for r in st['t'].get('island_progress',[])),'new topics are saved without breaking the database rules')
    ok(any(r['learner_id']==aid and r['start_step']==4 for r in st['t'].get('check_results',[])),'check result saved')
    shot('map')
    ok(g.is_visible('#isl .iacct'),'map shows the learner button')
    # second learner
    g.click('#isl .iacct');g.wait_for_timeout(300);shot('who')
    ok(g.locator('#acct .ac-kid').count()==2,'who\'s playing lists Ali and the add button')
    g.click('#acct [data-x=add]');shot('add');g.fill('#acct [name=name]','Zoe');g.click('#acct .ac-pills label:has-text("Advanced")');g.click('#acct .ac-go');g.wait_for_timeout(1500)
    ok(g.evaluate("__g.S.name")=='Zoe' and not g.evaluate("(__g.S.isl.n||{})['i1.c1l']"),'Zoe starts fresh')
    ok(g.evaluate("__g.S.lvl")=='adv','Zoe keeps her level')
    # switch back to Ali
    g.evaluate("()=>window.__account.open()");g.wait_for_timeout(300);shot('who2')
    g.click('#acct .ac-kid:has-text("Ali")');g.wait_for_timeout(1500)
    ok(g.evaluate("__g.S.name")=='Ali' and g.evaluate("(__g.S.isl.n||{})['i1.c1l']")==3,'switching back brings Ali\'s progress')
    # sign out clears this device
    g.evaluate("()=>window.__account.open()");g.wait_for_timeout(300);g.click('#acct [data-x=signout]');g.wait_for_timeout(1500)
    ok(not g.evaluate("__g.S.name") and g.inner_text('[data-account] span')=='Sign in','sign out clears this device')
    # sign in again with a wrong password, then the right one
    g.click('[data-account]');g.fill('#acct [name=email]','sara@example.com');g.fill('#acct [name=password]','wrongpass1');g.click('#acct .ac-go');g.wait_for_timeout(300)
    ok("don't match" in g.inner_text('#acct .ac-err'),'wrong password gets a clear message');shot('wrong')
    g.fill('#acct [name=password]','12345678');g.click('#acct .ac-go');g.wait_for_timeout(400)
    ok(g.locator('#acct .ac-kid').count()==3,'signing in again shows both learners')
    g.click('[data-tab]') if False else None
    print('ERR',er)
    ok(not er,'no page errors')
    b.close()
sys.exit(1 if fails else 0)
