"""Old progress opens unchanged, a placed learner stays in fractions, Catch Blot counts towards skills,
and learners can be renamed or removed without touching the others."""
from pathlib import Path
import http.server,threading,functools,json,sys
from playwright.sync_api import sync_playwright
HERE=Path(__file__).resolve().parent;ROOT=str(HERE.parent/'dist');MOCK=(HERE/'supabase_mock.js').read_text();OUT=HERE/'shots';OUT.mkdir(exist_ok=True)
OLD=json.loads((HERE/'fixtures'/'progress-2026-12-25.json').read_text())
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',8462),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
fails=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails.append(m)
M='m' in sys.argv;SIZE={'width':390,'height':844} if M else {'width':1366,'height':700}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);er=[]
    def ready(g):g.wait_for_function('window.__g');g.wait_for_timeout(250)
    def page(state=None,mock=False):
        g=b.new_context(viewport=SIZE).new_page();g.set_default_timeout(15000);g.on('pageerror',lambda e:er.append(str(e)));g.add_init_script('window.__TEST_NO_LOOP=1')
        if mock:g.add_init_script(MOCK)
        if state:g.add_init_script("if(!localStorage.getItem('mathblot.state'))localStorage.setItem('mathblot.state',%s)"%json.dumps(json.dumps(state)))
        g.goto('http://127.0.0.1:8462/');ready(g);return g
    hub=lambda g:g.evaluate("()=>{document.getElementById('home').hidden=true;__toIslands()}")
    # ---------- progress saved by the version of 25 December 2026 ----------
    for name,old in OLD.items():
        g=page(old);hub(g);g.wait_for_timeout(200);g.evaluate("()=>__g.save()");new=json.loads(g.evaluate("()=>localStorage.getItem('mathblot.state')"))
        same=[k for k in('n','ev','mis','att','log','logic','mix','pizza','got') if new['isl'].get(k)!=old['isl'].get(k)]+[k for k in('name','who','lvl','place','checks','dates','done','gifts','log','home','m','ms','plus') if new.get(k)!=old.get(k)]
        ok(not same,f'progress "{name}" opens unchanged {same or ""}');g.close()
    # ---------- the level check never sends anyone out of fractions ----------
    g=page()
    want=lambda n:'Pizza Island' if n<3 else 'Sweet Shop Isle' if n<5 else 'Frog Path';wrong=[]
    for n in range(1,17):
        t=g.evaluate("n=>{const S=__g.S;S.plus=0;S.isl.n={};S.isl.world='frac';S.place=n;S.checks=[{d:'2026-12-25',step:n,codes:[],right:4}];document.getElementById('home').hidden=true;__toIslands();return document.querySelector('.hnext').innerText}",n)
        if want(n) not in t or (n>6)!=('still building' in t):wrong.append((n,t))
    ok(not wrong,f'all 16 results lead to a fractions island, with a note when theirs is not built {wrong[:1] or ""}');g.screenshot(path=f'{OUT}/B1note{"m" if M else ""}.png')
    g.click('.hgo');ok(g.evaluate("()=>!!document.querySelector('#iw')"),'Start opens the first step straight away')
    # ---------- Catch Blot counts towards the right skill ----------
    g.evaluate("()=>{const S=__g.S;S.isl.ev={};S.isl.att={};S.isl.n={};S.place=16;for(const i of[1,2,3,11,12,13,21,22])S.isl.n['i'+i+'.boss']=2}");n=0;bad=[]
    for r in range(24):
        g.evaluate("()=>__g.ISL._.run(0,0,0,1)")
        for q in range(5):
            sk=g.evaluate("()=>window.__icur.sk");codes=g.evaluate("()=>window.__icur.codes||[]");before=g.evaluate("k=>(__g.S.isl.ev[k]?.h||[]).length",f'{sk[0]}.{sk[1]}') if sk else 0
            g.evaluate("()=>{window.__icur.auto();const b=[...document.querySelectorAll('#ibs button')].find(b=>/^(Next|Finish)$/.test(b.textContent));b&&b.click()}");n+=1
            after=g.evaluate("k=>(__g.S.isl.ev[k]?.h||[]).length",f'{sk[0]}.{sk[1]}') if sk else 0
            if not sk or after!=min(12,before+1):bad.append((sk,codes,before,after))
    ok(not bad,f'{n} Catch Blot answers were all recorded under their skill {bad[:2] or ""}')
    g.evaluate("()=>{document.querySelector('#isl [data-a=\"1\"]')?.click()}");g.close()
    # ---------- rename and remove ----------
    db=lambda g:g.evaluate('window.__mockDb()');text=lambda g:g.inner_text('#acct') if g.is_visible('#acct') else ''
    def panel(g):g.evaluate("()=>{window.__account.open()}");g.wait_for_timeout(250)
    def copy(a,z):z.evaluate("d=>localStorage.setItem('__mock_db',JSON.stringify(d))",db(a))
    g=page(mock=True);panel(g);g.click('#acct [data-tab=signup]');g.fill('#acct [name=name]','Sara');g.fill('#acct [name=email]','s@example.com');g.fill('#acct [name=password]','12345678');g.click('#acct .ac-go');g.wait_for_timeout(300)
    ok('My class' not in text(g) and 'nickname' in text(g),'new learners: no class promise, and the form asks for a first name or nickname')
    def add(k):g.fill('#acct [name=name]',k);g.click('#acct .ac-go');g.wait_for_timeout(700);ready(g)
    add('Ali');g.evaluate("()=>{__g.S.isl.n['i1.c1l']=3;__g.save()}");g.wait_for_timeout(2300);panel(g);g.click('#acct [data-x=add]');add('Zoe');g.evaluate("()=>{__g.S.isl.n['i1.c1p']=2;__g.save()}");g.wait_for_timeout(2300)
    names=lambda g:sorted(l['name'] for l in db(g)['t']['learners']);idof=lambda g,k:next(l['id'] for l in db(g)['t']['learners'] if l['name']==k)
    prog=lambda g,i:next((r['state'] for r in db(g)['t']['progress'] if r['learner_id']==i),None)
    z=idof(g,'Zoe');a=idof(g,'Ali');tab=page(mock=True);copy(g,tab);tab.reload();ready(tab);panel(tab)
    tab.click('#acct .ac-kid:has-text("Zoe")');tab.wait_for_timeout(700);ready(tab)
    panel(g);g.screenshot(path=f'{OUT}/B2learners{"m" if M else ""}.png');g.click(f'#acct [data-edit="{z}"]');g.wait_for_timeout(150);g.fill('#acct [name=name]','Zara');g.screenshot(path=f'{OUT}/B3edit{"m" if M else ""}.png');g.click('#acct .ac-go');g.wait_for_timeout(400)
    ok(names(g)==['Ali','Zara'] and g.evaluate("__g.S.name")=='Zara' and 'Zara' in text(g),'the learner playing now can be renamed');g.wait_for_timeout(2300);ok(prog(g,z)['isl']['n']=={'i1.c1p':2},'and keeps every star')
    copy(g,tab);tab.reload();ready(tab);tab.wait_for_timeout(500);ok(tab.evaluate("__g.S.name")=='Zara','the tablet shows the new name')
    # remove: wrong password, then right
    g.click(f'#acct [data-edit="{z}"]');g.click('#acct [data-x=remove]');g.wait_for_timeout(150);g.fill('#acct [name=password]','nope12345');g.click('#acct .ac-go');g.wait_for_timeout(250);ok("isn't right" in text(g) and names(g)==['Ali','Zara'],'a wrong password removes nothing');g.screenshot(path=f'{OUT}/B4remove{"m" if M else ""}.png')
    ali=json.dumps(prog(g,a),sort_keys=True);g.fill('#acct [name=password]','12345678');g.click('#acct .ac-go');g.wait_for_timeout(700);ready(g);ok(names(g)==['Ali'] and json.dumps(prog(g,a),sort_keys=True)==ali,'the right password removes only that learner');ok(not g.evaluate("Object.keys(__g.S.isl.n).length") and not g.evaluate("localStorage.getItem('mathblot.learner')"),'and clears this device')
    # the tablet still had Zara open
    d=db(g);d['t']['progress']=[r for r in d['t']['progress'] if r['learner_id']==a];tab.evaluate("d=>localStorage.setItem('__mock_db',JSON.stringify(d))",d);tab.reload();ready(tab);tab.wait_for_timeout(600);tab.evaluate("()=>{__g.S.isl.n['i1.c1c']=1;__g.save()}");tab.wait_for_timeout(2600)
    ok(not tab.evaluate("localStorage.getItem('mathblot.learner')") and len(db(tab)['t']['progress'])==1,'another device stops saving for the removed learner');ok(tab.evaluate("__g.S.isl.n['i1.c1c']")==1,'and its copy stays on that device');panel(tab);ok('was removed' in text(tab),'and says so clearly')
    # an ended session is not a removed learner
    panel(g);g.click('#acct .ac-kid:has-text("Ali")');g.wait_for_timeout(700);ready(g);g.evaluate("()=>{const d=__mockDb();d.session=null;localStorage.setItem('__mock_db',JSON.stringify(d));document.dispatchEvent(new Event('visibilitychange'));__g.S.isl.n['i1.c1c']=2;__g.save()}");g.wait_for_timeout(2600);ok(g.evaluate("localStorage.getItem('mathblot.learner')")==a and g.evaluate("__g.S.isl.n['i1.c1c']")==2,'an ended session never counts as a removed learner')
    # deleting everything needs the password too
    g.evaluate("u=>{const d=__mockDb();d.session={user:{id:u,email:'s@example.com'}};localStorage.setItem('__mock_db',JSON.stringify(d))}",db(g)['users'][0]['id']);g.reload();ready(g);panel(g);g.click('#acct [data-x=delete]');g.fill('#acct [name=confirm]','DELETE');g.click('#acct .ac-go');g.wait_for_timeout(200);ok(names(g)==['Ali'],'deleting all data needs the password');g.fill('#acct [name=password]','12345678');g.click('#acct .ac-go');g.wait_for_timeout(800);ready(g);ok(not db(g)['t']['learners'],'and works with it')
    ok(not er,f'no page errors {er[:2]}');b.close()
print('\n'+('ALL PASSED' if not fails else f'{len(fails)} FAILED'));raise SystemExit(bool(fails))
