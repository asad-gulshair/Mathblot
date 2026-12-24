"""Saved progress is never lost: two devices, a lost connection, a quick sign-out, checks saved once.
Each device is its own browser. After a step the stand-in database is copied to the other device."""
from pathlib import Path
import http.server,threading,functools,sys,json,subprocess
from playwright.sync_api import sync_playwright
HERE=Path(__file__).resolve().parent;ROOT=str(HERE.parent/'dist');MOCK=(HERE/'supabase_mock.js').read_text();OUT=HERE/'shots';OUT.mkdir(exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',8391),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
fails=[]
def ok(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c:fails.append(m)
r=subprocess.run(['node',str(HERE/'merge.mjs')],capture_output=True,text=True);ok(r.returncode==0,r.stdout.strip().split('\n')[-1])
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    def device(size=(1100,800)):
        g=b.new_context(viewport={'width':size[0],'height':size[1]}).new_page();g.set_default_timeout(15000);g.on('pageerror',lambda e:er.append(str(e)))
        g.add_init_script('window.__TEST_NO_LOOP=1');g.add_init_script(MOCK);g.goto('http://127.0.0.1:8391/');ready(g);return g
    def ready(g):
        for _ in range(100):
            if g.evaluate('!!window.__g'):break
            g.wait_for_timeout(50)
        g.wait_for_timeout(250)
    def reload(g):g.reload();ready(g)
    db=lambda g:g.evaluate('window.__mockDb()')
    def copy(a,z):z.evaluate("d=>localStorage.setItem('__mock_db',JSON.stringify(d))",{**db(a),'session':db(z)['session'] or db(a)['session']})
    prog=lambda g,i=0:db(g)['t'].get('progress',[])[i]['state']
    stars=lambda g:{k:v for k,v in (prog(g).get('isl',{}).get('n') or {}).items()}
    def earn(g,*k):g.evaluate("k=>{for(const x of k)__g.S.isl.n[x]=3;__g.S.ms+=3*k.length;__g.save()}",list(k))
    def panel(g):g.evaluate("()=>{window.__account.open()}");g.wait_for_timeout(250)
    text=lambda g:g.inner_text('#acct') if g.is_visible('#acct') else ''
    def account(g,mail='s@example.com',kid='Ali'):
        panel(g);g.click('#acct [data-tab=signup]');g.fill('#acct [name=name]','Sara');g.fill('#acct [name=email]',mail);g.fill('#acct [name=password]','12345678');g.click('#acct .ac-go');g.wait_for_timeout(300);g.fill('#acct [name=name]',kid);g.click('#acct .ac-go');g.wait_for_timeout(700);ready(g)
    def signin(g):panel(g);g.fill('#acct [name=email]','s@example.com');g.fill('#acct [name=password]','12345678');g.click('#acct .ac-go');g.wait_for_timeout(300)
    # two devices, both offline from each other, then both saved
    lap=device();account(lap);earn(lap,'i1.c1l');lap.wait_for_timeout(2400);ok(stars(lap)=={'i1.c1l':3},'a star reaches the cloud')
    tab=device((420,840));copy(lap,tab);reload(tab);signin(tab) if 'Sign in' in text(tab) else panel(tab);tab.click('#acct .ac-kid:has-text("Ali")');tab.wait_for_timeout(700);ready(tab)
    ok(tab.evaluate("__g.S.isl.n['i1.c1l']")==3,'the tablet gets the laptop star');earn(tab,'i1.c1p','i1.c1c','i11.c1l');tab.wait_for_timeout(2400);copy(tab,lap)
    reload(lap);lap.wait_for_timeout(400);ok(len(stars(lap))==4 and lap.evaluate("Object.keys(__g.S.isl.n).length")==4,f'opening the older laptop copy keeps all 4 stops: {stars(lap)}')
    # both open at the same time
    copy(lap,tab);reload(tab);earn(tab,'i1.c2l');tab.wait_for_timeout(2400);copy(tab,lap);earn(lap,'i1.c2p');lap.wait_for_timeout(2600);n=stars(lap)
    ok('i1.c2l' in n and 'i1.c2p' in n,'both devices open: both new stars are kept');ok(lap.evaluate("__g.S.isl.n['i1.c2l']")==3,'the open game takes in the other device\'s star without a reload')
    # nothing to save means nothing is written
    reload(lap);lap.wait_for_timeout(400);ok(not [c for c in lap.evaluate('window.__calls') if c in('update progress','insert progress')],'opening the site without playing writes nothing')
    # lost connection while saving, then it returns
    lap.evaluate("()=>{window.__fail='*'}");earn(lap,'i1.pz');lap.wait_for_timeout(2400);ok('i1.pz' not in stars(lap) and lap.evaluate("__g.S.isl.n['i1.pz']")==3,'offline: the star waits on this device')
    lap.evaluate("()=>{window.__fail=null;dispatchEvent(new Event('online'))}");lap.wait_for_timeout(900);ok(stars(lap).get('i1.pz')==3,'back online: it is saved by itself')
    # choosing a learner when loading fails
    before=json.dumps(prog(lap),sort_keys=True);panel(lap);lap.wait_for_timeout(200);ok('All progress saved' in text(lap),'the account panel says progress is saved');lap.screenshot(path=f'{OUT}/S1saved.png')
    lap.evaluate("()=>{window.__fail=['progress','select']}");lap.click('#acct .ac-kid:has-text("Ali")');lap.wait_for_timeout(500);ok('Nothing has been changed' in text(lap),'a failed load says so and offers another try');lap.screenshot(path=f'{OUT}/S2load.png')
    ok(json.dumps(prog(lap),sort_keys=True)==before and lap.evaluate("Object.keys(__g.S.isl.n).length")==7,'nothing changed, in the cloud or here');lap.evaluate("()=>{window.__fail=null}");lap.click('#acct .ac-go');lap.wait_for_timeout(700);ready(lap);ok(len(stars(lap))==7,'trying again works')
    # quick sign-out
    earn(lap,'i1.boss');panel(lap);lap.click('#acct [data-x=signout]');lap.wait_for_timeout(700);ready(lap);ok(stars(lap).get('i1.boss')==3,'signing out straight after a star still saves it');ok(not lap.evaluate("Object.keys(__g.S.isl.n).length"),'and then clears this device')
    # play without signing in, then sign in to an existing learner
    earn(lap,'i2.c1l');signin(lap);lap.click('#acct .ac-kid:has-text("Ali")');lap.wait_for_timeout(250);ok('without signing in' in text(lap),'progress made before signing in is not thrown away silently');lap.screenshot(path=f'{OUT}/S3ask.png')
    lap.click('#acct .ac-go');lap.wait_for_timeout(700);ready(lap);lap.wait_for_timeout(300);ok(len(stars(lap))==9,'it can be added to the learner')
    # sign-out without a connection
    lap.evaluate("()=>{window.__fail='*'}");earn(lap,'i2.c1p');lap.evaluate("()=>{window.__fail=null}");panel(lap);lap.evaluate("()=>{window.__fail='*'}");lap.click('#acct [data-x=signout]');lap.wait_for_timeout(500);ok('Not saved yet' in text(lap),'signing out offline warns first');lap.screenshot(path=f'{OUT}/S4out.png');ok(lap.evaluate("__g.S.isl.n['i2.c1p']")==3,'and keeps the progress here')
    lap.evaluate("()=>{window.__fail=null}");lap.click('#acct .ac-go');lap.wait_for_timeout(700);ready(lap);ok(stars(lap).get('i2.c1p')==3,'trying again saves, then signs out')
    # a second learner never mixes with the first
    signin(lap);lap.click('#acct .ac-kid:has-text("Ali")');lap.wait_for_timeout(700);ready(lap);earn(lap,'i2.c1c');panel(lap);lap.click('#acct [data-x=add]');lap.wait_for_timeout(150);ok(lap.locator('#acct [name=keep]').count()==0,"Ali's progress is not offered to a new learner");lap.fill('#acct [name=name]','Zoe');lap.click('#acct .ac-go');lap.wait_for_timeout(900);ready(lap)
    ok(lap.evaluate("__g.S.name")=='Zoe' and not lap.evaluate("Object.keys(__g.S.isl.n).length"),'a new learner starts empty');ok(stars(lap).get('i2.c1c')==3,"and Ali's last star was saved before switching")
    # erase on this device leaves the cloud alone
    panel(lap);lap.click('#acct .ac-kid:has-text("Ali")');lap.wait_for_timeout(700);ready(lap);k=len(stars(lap));lap.evaluate("()=>{for(const x of ['mathblot.state','mathblot.learner'])localStorage.removeItem(x)}");reload(lap);lap.evaluate("()=>__g.save()");lap.wait_for_timeout(2400);ok(len(stars(lap))==k,'starting over on this device keeps the cloud copy')
    # fraction checks: 12 taken, second device opened
    c=device();account(c,'c@example.com')
    for i in range(12):c.evaluate("i=>{const t=new Date(Date.UTC(2026,11,24,9,i)).toISOString();__g.S.checks=[...(__g.S.checks||[]),{d:'2026-12-24',t,step:4,codes:['M2'],right:5}].slice(-10);__g.save()}",i);c.wait_for_timeout(2150)
    ok(len(db(c)['t']['check_results'])==12,f"12 checks give 12 rows: {len(db(c)['t']['check_results'])}")
    d=device();copy(c,d);reload(d);panel(d);d.click('#acct .ac-kid:has-text("Ali")');d.wait_for_timeout(800);ready(d);d.evaluate("()=>__g.save()");d.wait_for_timeout(2400);ok(len(db(d)['t']['check_results'])==12,'a second device does not send them again')
    print('ERR',er);ok(not er,'no page errors')
sys.exit(1 if fails else 0)
