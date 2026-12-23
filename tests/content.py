"""Every generated island question: no repeated answers, exactly one right answer, at least 2 choices."""
import http.server,threading,functools,json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
from pathlib import Path
ROOT=str(Path(__file__).resolve().parent.parent/'dist')
s=http.server.ThreadingHTTPServer(('127.0.0.1',8470),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.add_init_script('window.__TEST_NO_LOOP=1');g.goto('http://127.0.0.1:8470/');g.wait_for_function('window.__g')
    r=g.evaluate("""()=>{const C=__g.ISL._.CONTENT,res={},bad=[];for(const i of [1,2,3])for(const id in C[i]){let n=0,dup=0,okc=0,thin=0,two=0;
      for(let t=0;t<300;t++)for(const d of [1,2,3]){for(let x of C[i][id].items(d)){if(typeof x==='function')x=x(d);if(!x||x.fmt!=='choice')continue;n++;const T=x.opts.map(o=>o.t);
        if(new Set(T).size<T.length){dup++;bad.push(i+id+':'+T.join(' | '))}if(x.opts.filter(o=>o.ok).length!==1){okc++;bad.push(i+id+' OK:'+T.join(' | '))}if(T.length<2){thin++;bad.push(i+id+' THIN:'+T.join(' | '))}if(T.length===2)two++}}
      res[i+'.'+id]=[n,dup,okc,thin,two]}return {res,bad:bad.slice(0,12)}}""")
    bad=r['bad'];total=sum(v[0] for v in r['res'].values())
    print(('ok   ' if not bad else 'FAIL ')+f'{total} generated questions: no repeated answers, exactly one right answer, 2+ choices',bad[:5])
    b.close()
import sys;sys.exit(1 if bad else 0)
