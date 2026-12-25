from pathlib import Path
ROOT=str(Path(__file__).resolve().parent.parent/'dist');OUT=Path(__file__).resolve().parent/'shots';OUT.mkdir(exist_ok=True)
import http.server,threading,functools,sys,json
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
ISL=next((int(a) for a in sys.argv[1:] if a in('2','3')),1)
PORT=8290+len(sys.argv)*3+ISL
s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
W,H,P=(390,844,'P') if 'm' in sys.argv else (1280,800,'I')
P=f'{P}{ISL}_'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':W,'height':H});g.set_default_timeout(15000);er=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:m.type=='error' and er.append(m.text))
    g.add_init_script('window.__TEST_NO_LOOP=1')
    g.route('**/fonts.g*/**',lambda r:r.abort())
    g.goto(f'http://127.0.0.1:{PORT}/');g.wait_for_timeout(800)
    g.evaluate("()=>{__g.S.who='kid';__g.S.lvl='beg';__g.S.place=%d;__g.ISL.world('frac')"%({1:1,2:3,3:5}[ISL])+"}");g.wait_for_timeout(200)
    def shot(n):g.wait_for_timeout(120);g.screenshot(path=f'{OUT}/{P}{n}.png')
    def btn(t):return g.evaluate('t=>{const b=[...document.querySelectorAll("#isl button")].find(b=>b.offsetParent&&!b.disabled&&b.textContent.trim()===t);if(b){b.click();return 1}return 0}',t)
    shot('map')
    g.evaluate(f"()=>document.querySelectorAll('#isl .iland')[{ISL}].click()");shot('lock');g.wait_for_timeout(2700)
    g.evaluate(f"()=>document.querySelectorAll('#isl .iland')[{ISL-1}].click()")
    if ISL>2:
        shot('plus');print('plus screen:',g.evaluate("!!document.querySelector('.iplus')"))
        g.evaluate("()=>document.querySelector('.iplus-go').click()");shot('early')
        btn('Sail on');g.wait_for_timeout(150)
    shot('isl')
    nodes=json.loads(g.evaluate("JSON.stringify(__g.ISL._.NODES.map(n=>n.id))"))
    for k,nid in enumerate(nodes):
        # Pizza Night is 3D and has its own test (pizza.py); here we play the Boss Hunt that devices without 3D get
        if ISL==1 and nid=='boss':g.evaluate('()=>{__g.ISL._.run(1,7,0,0,1)}')
        else:g.evaluate(f"()=>document.querySelectorAll('#isl .inode')[{k}].click()")
        g.wait_for_timeout(100)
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
        if nid=='boss':shot('map2');g.evaluate(f"()=>document.querySelectorAll('#isl .iland')[{ISL-1}].click()")
        g.wait_for_timeout(100)
    shot('isl_full')
    print(g.evaluate("JSON.stringify(__g.S.isl)"),g.evaluate("__g.ISL.stars()"))
    [(g.evaluate("()=>document.querySelector('#isl .backb').click()"),g.wait_for_timeout(120)) for _ in range(3)]
    print('isl hidden after back:',g.evaluate("document.getElementById('isl').hidden"),'pause',g.evaluate('window.__pause3d'))
    g.evaluate("()=>{for(let i=0;i<20;i++)__g.step(.05);__g.R.render(__g.sc,__g.cam)}");shot('town')
    print('ERR',er)
