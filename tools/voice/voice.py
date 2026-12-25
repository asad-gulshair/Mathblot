"""Blot's voice: recorded lines play, others babble, the device's robot reader is never used by itself."""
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
M='m' in sys.argv;PORT=8600+M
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
    import json
    root=Path(__file__).resolve().parent.parent;ids=json.loads((root/'src/lib/voice-lines.json').read_text())
    miss=[i for i in ids if not (root/'public/voice'/f'{i}.mp3').exists() or (root/'public/voice'/f'{i}.mp3').stat().st_size<900]
    ok(len(ids)>1000 and not miss,f'{len(ids)} recordings, all there {miss[:3]}')
    g.add_init_script("""window.__TEST_NO_LOOP=1;window.__A=[];window.__R=[];window.__B=0;
     window.Audio=function(u){const a={play(){__A.push(u);setTimeout(()=>a.onended&&a.onended(),5);return Promise.resolve()},pause(){a.stopped=1}};return a};
     window.SpeechSynthesisUtterance=function(t){this.text=t};
     speechSynthesis.speak=u=>{__R.push([u.text,u.pitch,u.voice&&u.voice.name]);setTimeout(()=>u.onend&&u.onend(),5)};
     speechSynthesis.getVoices=()=>[{name:'Microsoft David',lang:'en-US',localService:true},{name:'Google US English',lang:'en-US',localService:false},{name:'Microsoft Zira',lang:'en-US',localService:true}];
     const C=AudioContext.prototype,o=C.createBiquadFilter;C.createBiquadFilter=function(){__B++;return o.call(this)}""")
    g.goto(f'http://127.0.0.1:{PORT}/');until_('!!window.__g')
    def say(t,o='{}'):g.evaluate('()=>{__A.length=0;__R.length=0;__B=0}');g.evaluate(f'()=>__g.speak({t!r},{o})');g.wait_for_timeout(500);return g.evaluate('[__A.length,__B,__R]')
    ok(say('<b>Yes!</b> Exactly right.')==[2,0,[]],'recorded lines play one after the other')
    a=say('Zubble 9183 wibble.');ok(a[0]==0 and a[1]>1 and a[2]==[],'an unrecorded line gets a happy babble, not the robot reader')
    a=say('Zubble 9183 wibble.','{again:true}');ok(a[1]==0 and len(a[2])==1 and a[2][0][2]=='Microsoft Zira' and a[2][0][1]>1.5,f'tapped again, it is read in the light voice on the device {a[2]}')
    f=g.request.get(f'http://127.0.0.1:{PORT}'+g.evaluate("(__g.speak('Yes!'),__A.at(-1))"));ok(f.status==200 and len(f.body())>1500,'the sound file is on the site')
    g.evaluate('()=>{__g.S.snd=false}');ok(say('Yes! Zubble 9183.')==[0,0,[]],'sound off means quiet')
    ok(not er,f'no errors {er[:3]}')
s.shutdown();sys.exit(1 if fails else 0)
