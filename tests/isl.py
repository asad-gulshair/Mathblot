from pathlib import Path
ROOT=str(Path(__file__).resolve().parent.parent/'dist');OUT=Path(__file__).resolve().parent/'shots';OUT.mkdir(exist_ok=True)
import http.server,threading,functools,sys,json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
PORT=8290+len(sys.argv)
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
W,H,P=(1280,800,'I') if len(sys.argv)<2 else (390,844,'P')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':W,'height':H});g.set_default_timeout(15000);er=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:m.type=='error' and er.append(m.text))
    g.add_init_script('window.__TEST_NO_LOOP=1')
    g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto(f'http://127.0.0.1:{PORT}/');g.wait_for_timeout(800)
    g.evaluate("()=>{__g.S.who='kid';__g.S.lvl='beg';__g.S.place=1;__g.ISL.map()}");g.wait_for_timeout(200)
    def shot(n):g.wait_for_timeout(120);g.screenshot(path=f'{OUT}/{P}{n}.png')
    def btn(t):return g.evaluate('t=>{const b=[...document.querySelectorAll("#isl button")].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim()===t);if(b){b.click();return 1}return 0}',t)
    shot('map')
    g.evaluate("()=>document.querySelectorAll('#isl .iland')[1].click()");shot('lock');g.wait_for_timeout(2700)
    g.evaluate("()=>document.querySelectorAll('#isl .iland')[0].click()");shot('isl')
    nodes=json.loads(g.evaluate("JSON.stringify(__g.ISL._.NODES.map(n=>n.id))"))
    for k,nid in enumerate(nodes):
        g.evaluate(f"()=>document.querySelectorAll('#isl .inode')[{k}].click()");g.wait_for_timeout(100)
        n=0
        for step in range(40):
            if g.evaluate("!!document.querySelector('.idone')"):break
            kind=g.evaluate("(()=>{const c=window.__icur;return c&&c.auto?'auto':'learn'})()")
            if n<3 or nid in('pz','boss'):shot(f'{nid}_{n}a')
            # make one deliberate mistake on first item of each practice/challenge to test feedback
            if n==0 and kind=='auto' and nid in('c1p','c2c','pz'):
                g.evaluate("()=>{const w=document.querySelector('#iw');const x=w.querySelector('.ich:not(.yes)');if(x){x.click();return}const t=w.querySelector('.tp');if(t){t.dispatchEvent(new MouseEvent('click',{bubbles:true}));}const ck=[...document.querySelectorAll('#ibs button')].find(b=>/Check|Share/.test(b.textContent));ck&&ck.click()}");shot(f'{nid}_{n}w')
            if kind=='auto':g.evaluate("()=>window.__icur.auto()")
            g.wait_for_timeout(60)
            if n<3 or nid in('pz','boss'):shot(f'{nid}_{n}b')
            if not(btn('Next') or btn('Finish')):
                print('stuck',nid,n,g.evaluate("document.querySelector('#ib')&&document.querySelector('#ib').innerText"));shot(f'stuck_{nid}_{n}');break
            n+=1
        shot(f'{nid}_done')
        btn('Continue') or btn('Back to the map')
        if nid=='boss':shot('map2');g.evaluate("()=>document.querySelectorAll('#isl .iland')[0].click()")
        g.wait_for_timeout(100)
    shot('isl_full')
    print(g.evaluate("JSON.stringify(__g.S.isl)"),g.evaluate("__g.ISL.stars()"))
    g.evaluate("()=>document.querySelector('#isl .iic').click()");g.wait_for_timeout(100);g.evaluate("()=>document.querySelector('#isl .iic').click()");g.wait_for_timeout(200)
    print('isl hidden after back:',g.evaluate("document.getElementById('isl').hidden"),'pause',g.evaluate('window.__pause3d'))
    g.evaluate("()=>{for(let i=0;i<20;i++)__g.step(.05);__g.R.render(__g.sc,__g.cam)}");shot('town')
    print('ERR',er)
