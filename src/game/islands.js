/* Fraction Islands: the island map, Island 1 content and the activity runner.
   The game passes in what it shares (saved state, sounds, Blot's face, voice...). */
import {ART} from '../landing/art.js';

export function createIslands({S,save,SFX,blot,speak,mark,ri,rnd,shuf,map,mathPlay,fracCheck,IC}){
const any=a=>a[ri(0,a.length-1)];
const root=document.createElement('div');root.id='isl';root.hidden=true;document.body.append(root);
/* ---------- saved progress ---------- */
if(!S.isl||typeof S.isl!=='object')S.isl={};
if(!S.isl.n||typeof S.isl.n!=='object')S.isl.n={};
if(!Array.isArray(S.isl.got))S.isl.got=[];
const ISLANDS=[
 {id:1,name:'Pizza Island',ch:[1,2],col:'#ff8a3c',land:'#ffd29a',built:1},
 {id:2,name:'Sweet Shop Isle',ch:[3,4],col:'#ff6fa5',land:'#ffc6dc'},
 {id:3,name:'Frog Path',ch:[5,6],col:'#22b08a',land:'#bdeed6'},
 {id:4,name:'Balance Bay',ch:[7,8],col:'#36a9e1',land:'#c4e7fa'},
 {id:5,name:'Lighthouse Rock',ch:[9,10],col:'#f2503f',land:'#ffd0c8'},
 {id:6,name:'Bridge Harbour',ch:[11,12],col:'#7a5cf0',land:'#ddd3ff'},
 {id:7,name:'Market Cove',ch:[13,14],col:'#d99a00',land:'#ffe9a6'},
 {id:8,name:'Sky Workshop',ch:[15,16],col:'#2a1f5c',land:'#cfd3ec'}];
const NODES=[
 {id:'c1l',k:'learn',ch:0,t:'Learn: equal parts'},{id:'c1p',k:'practice',ch:0,t:'Practice: equal parts'},{id:'c1c',k:'challenge',ch:0,t:'Challenge: equal parts'},
 {id:'c2l',k:'learn',ch:1,t:'Learn: unit fractions'},{id:'c2p',k:'practice',ch:1,t:'Practice: unit fractions'},{id:'c2c',k:'challenge',ch:1,t:'Challenge: unit fractions'},
 {id:'pz',k:'puzzle',ch:2,t:'Puzzle Lab'},{id:'boss',k:'boss',ch:2,t:'Boss Hunt'}];
const st=(i,n)=>S.isl.n[`i${i}.${n}`]|0,setSt=(i,n,v)=>{const k=`i${i}.${n}`;S.isl.n[k]=Math.max(S.isl.n[k]|0,v);save()};
const open=(i,k)=>k===0||st(i,NODES[k-1].id)>0;
const stars=i=>NODES.reduce((a,n)=>a+st(i,n.id),0),done=i=>st(i,'boss')>0;
const total=()=>ISLANDS.reduce((a,x)=>a+stars(x.id),0);
/* ---------- small helpers ---------- */
const F=(a,b)=>`<span class="if"><u>${a}</u><u>${b}</u></span>`;
const INK='#2a1f5c',RED='#f2503f',CHE='#ffe08a',CRU='#e7a24f',CHOC='#8a5a36',CHOC2='#b57a4c';
let acts=[];const bind=a=>acts=a;
root.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||!root.contains(b))return;SFX.tap();acts[+b.dataset.a]?.(b,e)});
const star=(on,s=26)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500l3.200 6.800 7.300.9-5.400 5.100 1.400 7.300L12 18l-6.500 3.600 1.400-7.300L1.500 9.200l7.300-.9Z" fill="${on?'#ffcf33':'#e4e0f5'}" stroke="${INK}" stroke-width="1.600" stroke-linejoin="round"/></svg>`;
const stars3=(n,s)=>`<span class="istars" aria-label="${n} of 3 stars">${star(n>0,s)+star(n>1,s)+star(n>2,s)}</span>`;
const LOCK='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.600"/></svg>';
const BACK='<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const HOME='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linejoin="round" stroke-linecap="round"><path d="M3 11l9-7 9 7"/><path d="M6 9.500V20h12V9.500"/></svg>';
const CLOSE='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const KIND={learn:['Learn','<path d="M6 8q10-5 20 0v18q-10-5-20 0Z" fill="#fff"/><path d="M26 8q10-5 20 0v18q-10-5-20 0Z" fill="#fff"/>'],practice:['Practice','<circle cx="26" cy="18" r="13" fill="#fff"/><path d="M20 18l4 4 8-8" stroke="#22b08a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],challenge:['Challenge','<path d="M26 4l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" fill="#fff"/>'],puzzle:['Puzzle','<path d="M12 10h9a4 4 0 1 1 8 0h9v9a4 4 0 1 0 0 8v9H29a4 4 0 1 0-8 0h-9Z" fill="#fff"/>'],boss:['Boss','<path d="M10 28l4-16 7 8 5-12 5 12 7-8 4 16Z" fill="#ffcf33"/><rect x="10" y="28" width="32" height="5" rx="2" fill="#ffcf33"/>']};
const kindIcon=k=>`<svg viewBox="0 0 52 40" width="52" height="40" aria-hidden="true" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round">${KIND[k][1]}</svg>`;
/* ---------- drawings ---------- */
const norm=w=>{const s=w.reduce((a,b)=>a+b,0);return w.map(x=>x/s)};
/* unequal pieces that are clearly (d=1) or only slightly (d=3) different */
const uneven=(n,d=1)=>{const k=[.55,.4,.28][d-1]||.4;let w;do{w=norm([...Array(n)].map(()=>1+rnd(-k,k)))}while(Math.max(...w)/Math.min(...w)<[1.7,1.45,1.28][d-1]);return w};
const even=n=>Array(n).fill(1/n);
function bar(w,o={}){const W=600,H=o.h||92,x0=10,y0=12;let x=x0,s='';w.forEach((f,i)=>{const pw=f*W,on=o.sel&&o.sel.has(i);s+=`<rect ${o.tap?`data-p="${i}" class="tp"`:''} x="${x}" y="${y0}" width="${pw}" height="${H}" fill="${on?RED:(o.fill||CHOC2)}" stroke="${INK}" stroke-width="4"/>`;if(o.choc&&!on)for(let k=1;k<3;k++)s+=`<path d="M${x+6} ${y0+k*H/3}h${Math.max(0,pw-12)}" stroke="${CHOC}" stroke-width="2" opacity=".5"/>`;x+=pw});
 return`<svg viewBox="0 0 620 ${H+24}" class="ipic${o.cls?' '+o.cls:''}" role="img" aria-label="${o.label||'A bar cut into '+w.length+' parts'}">${s}</svg>`}
function pizza(w,o={}){const R=112,c=130;let a=-Math.PI/2,s=`<circle cx="${c}" cy="${c}" r="${R+12}" fill="${CRU}" stroke="${INK}" stroke-width="4"/>`;
 w.forEach((f,i)=>{const b=a+f*Math.PI*2,on=o.sel&&o.sel.has(i),big=f>.5?1:0;s+=w.length===1?`<circle cx="${c}" cy="${c}" r="${R}" fill="${on?RED:CHE}" stroke="${INK}" stroke-width="3.500" ${o.tap?`data-p="${i}" class="tp"`:''}/>`:`<path ${o.tap?`data-p="${i}" class="tp"`:''} d="M${c} ${c}L${c+Math.cos(a)*R} ${c+Math.sin(a)*R}A${R} ${R} 0 ${big} 1 ${c+Math.cos(b)*R} ${c+Math.sin(b)*R}Z" fill="${on?RED:CHE}" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/>`;
  if(!on&&o.pep!==false){const m=(a+b)/2;s+=`<circle cx="${c+Math.cos(m)*R*.62}" cy="${c+Math.sin(m)*R*.62}" r="${Math.min(11,f*90)}" fill="#e2553f" opacity=".85" pointer-events="none"/>`}a=b});
 return`<svg viewBox="0 0 260 260" class="ipic${o.cls?' '+o.cls:''}" role="img" aria-label="${o.label||'A pizza cut into '+w.length+' slices'}">${s}</svg>`}
/* square cakes: 4 equal parts in different ways, or 4 unequal parts */
const CAKE={grid:{eq:1,p:['M10 10h60v60H10Z','M70 10h60v60H70Z','M10 70h60v60H10Z','M70 70h60v60H70Z']},rows:{eq:1,p:['M10 10h120v30H10Z','M10 40h120v30H10Z','M10 70h120v30H10Z','M10 100h120v30H10Z']},diag:{eq:1,p:['M10 10L130 10L70 70Z','M130 10L130 130L70 70Z','M130 130L10 130L70 70Z','M10 130L10 10L70 70Z']},
 cross:{eq:0,p:['M10 10h40v80H10Z','M50 10h80v80H50Z','M10 90h40v40H10Z','M50 90h80v40H50Z']},steps:{eq:0,p:['M10 10h120v18H10Z','M10 28h120v40H10Z','M10 68h120v26H10Z','M10 94h120v36H10Z']},half:{eq:0,p:['M10 10h60v120H10Z','M70 10h60v40H70Z','M70 50h60v40H70Z','M70 90h60v40H70Z']}};
const cake=(k,o={})=>`<svg viewBox="0 0 140 140" class="ipic cake" role="img" aria-label="${o.label||'A cake'}">${CAKE[k].p.map(d=>`<path d="${d}" fill="#ffb3c7" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/>`).join('')}</svg>`;
/* ---------- screens ---------- */
let back=()=>{};let paused=false;
function show(html,a,cls=''){root.hidden=false;root.className=cls;root.innerHTML=html;bind(a||[]);window.__pause3d=1;root.scrollTop=0}
function leave(){root.hidden=true;root.innerHTML='';window.__pause3d=0;try{speechSynthesis.cancel()}catch(e){}}
/* the map of all islands */
const POS={wide:[[8,64],[21,30],[34,66],[47,30],[60,66],[73,30],[86,66],[94,26]],tall:[[28,6],[70,18],[28,30],[70,42],[28,54],[70,66],[28,78],[70,90]]};
const blob=ART.blob,islandShape=(x,i,on)=>ART.island(i,on);
function mapScreen(){const tall=innerWidth<innerHeight,P=tall?POS.tall:POS.wide,cur=ISLANDS.findIndex(x=>x.built&&!done(x.id));back=()=>{leave();map()};
 const path=P.map(([x,y])=>`${x},${y}`).join(' ');const place=S.place||0,pl=place?ISLANDS.findIndex(x=>place>=x.ch[0]&&place<=x.ch[1]):-1;
 show(`<div class="ihead"><button data-a="0" class="iic" aria-label="Back to town">${BACK}</button><h1>Fraction Islands</h1><span class="ipill">${star(1,22)} ${total()}</span><button data-a="11" class="iic" aria-label="MathBlot home page">${HOME}</button></div>
 <div class="imap${tall?' tall':''}"><svg class="iroute" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${path}" fill="none" stroke="#fff" stroke-width="${tall?.9:.6}" stroke-dasharray="1.400 1.400" stroke-linecap="round" vector-effect="non-scaling-stroke" style="stroke-width:6px"/></svg>
 ${ISLANDS.map((x,i)=>{const on=x.built&&(i===0||done(ISLANDS[i-1].id)),[l,t]=P[i];return`<button class="iland${on?'':' off'}${i===cur?' cur':''}" style="left:${l}%;top:${t}%" data-a="${i+1}" ${on?'':'aria-disabled="true"'} aria-label="${x.name}${on?`, ${stars(x.id)} of 24 stars`:x.built?', locked':', coming soon'}">${islandShape(x,i,on)}<b>${x.name}</b><span>${on?`${star(1,16)} ${stars(x.id)}/24`:x.built?LOCK:'Coming soon'}</span>${i===pl?'<em>Your level</em>':''}</button>`}).join('')}</div>
 <div class="ifootbar">${place?`<p>Your check said: start at chapter ${place}.${place>2?' Pizza Island is a quick warm-up; your island opens when it is built.':''}</p>`:''}<button data-a="9" class="ilink">Quick practice</button><button data-a="10" class="ilink">Retake the check</button></div>`,
 [back,...ISLANDS.map((x,i)=>()=>{const on=x.built&&(i===0||done(ISLANDS[i-1].id));if(on)islandScreen(x.id);else bubble(x.built?'Finish the island before to sail here.':`${x.name} is being built. It opens in a coming update.`)}),()=>{leave();mathPlay([3])},()=>{leave();fracCheck()},()=>{leave();const h=document.getElementById('home');h.hidden=false;h.scrollTop=0}],'iv-map');speak('Fraction Islands')}
function bubble(t){const e=document.createElement('div');e.className='itoast';e.textContent=t;root.append(e);setTimeout(()=>e.remove(),2600)}
/* one island: a trail of 8 steps */
const BUILD=[['Fair Share Bakery','c1c'],['Slice Pizzeria','c2c'],['Lighthouse','boss']];
function islandScreen(i){const x=ISLANDS[i-1];back=mapScreen;const nx=NODES.findIndex(n=>!st(i,n.id));
 show(`<div class="ihead"><button data-a="0" class="iic" aria-label="Back to the map">${BACK}</button><h1>${x.name}</h1><span class="ipill">${star(1,22)} ${stars(i)}/24</span></div>
 <div class="iisl"><div class="iscene" aria-hidden="true">${scene(i)}</div><ol class="itrail">${NODES.map((n,k)=>{const o=open(i,k),s=st(i,n.id),now=k===nx;return`<li class="${['l','r','m'][k%3]}"><button data-a="${k+1}" class="inode k-${n.k}${o?'':' lock'}${now?' now':''}" ${o?'':'aria-disabled="true"'} aria-label="${n.t}${s?`, ${s} stars`:o?'':', locked'}">${o?kindIcon(n.k):LOCK}</button><span><b>${n.t}</b>${s?stars3(s,18):o?'<small>Ready</small>':'<small>Locked</small>'}</span></li>`}).join('')}</ol></div>`,
 [back,...NODES.map((n,k)=>()=>open(i,k)?run(i,k):bubble('Finish the step before this one first.'))],'iv-isl')}
function scene(i){const b=BUILD.map(([n,id])=>st(i,id)>0),x=ISLANDS[i-1];const lot=(on,body,lx,ly)=>on?`<g transform="translate(${lx} ${ly})">${body}</g>`:`<g transform="translate(${lx} ${ly})"><ellipse rx="34" ry="12" fill="none" stroke="#6fae45" stroke-width="3" stroke-dasharray="7 6"/><text y="5" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="14" fill="#4c8a2a">?</text></g>`;
 return`<svg viewBox="0 0 340 230"><path d="${blob(170,122,160,98,i)}" fill="#ffffff" opacity=".5"/><path d="${blob(170,118,148,88,i)}" fill="#ffe0a3" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="${blob(170,110,118,64,i+1)}" fill="#8ed65f"/>
 <path d="M70 150q60-50 100-20t110-30" fill="none" stroke="#f6e7c6" stroke-width="12" stroke-linecap="round"/>
 ${lot(b[0],`<rect x="-26" y="-26" width="52" height="34" rx="4" fill="#fff4e0" stroke="${INK}" stroke-width="3"/><path d="M-32-24l32-20 32 20Z" fill="${CHOC2}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-7" y="-10" width="14" height="18" fill="${CHOC}"/>`,95,128)}
 ${lot(b[1],`<rect x="-30" y="-28" width="60" height="38" rx="4" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M-36-24h72l-6-16h-60Z" fill="${RED}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cy="-6" r="11" fill="${CHE}" stroke="${INK}" stroke-width="3"/>`,252,118)}
 ${lot(b[2],`<path d="M-10 10l6-62h8l6 62Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-8-20h16M-9-2h18" stroke="${RED}" stroke-width="7"/><rect x="-8" y="-64" width="16" height="12" fill="#ffcf33" stroke="${INK}" stroke-width="3"/>`,175,92)}
 <g transform="translate(40 185)"><path d="M-20 0h40l-8 12h-24Z" fill="${CHOC2}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0 0v-30l16 22Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g></svg>`}
/* ---------- the activity runner ---------- */
function run(i,k){const n=NODES[k],set=SETS[n.id];let idx=0,miss=0,d=n.k==='challenge'||n.k==='boss'?2:1,items=set.items(d),cur=null,boss=n.k==='boss';const N=set.count||items.length;
 back=()=>islandScreen(i);
 const frame=()=>show(`<div class="ihead act"><button data-x="close" class="iic" aria-label="Stop and go back">${CLOSE}</button><div class="iprog" role="progressbar" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${idx}"><i style="width:${idx/N*100}%"></i></div><span class="ikind">${KIND[n.k][0]}</span></div>
 ${boss?`<div class="ihunt" aria-label="Footprints found: ${idx} of ${N}">${[...Array(N)].map((_,q)=>`<i class="${q<idx?'on':''}"></i>`).join('')}<span class="irun" style="left:${8+(idx+1)/(N+1)*84}%">${blot(idx>=N?'oops':'happy')}</span></div>`:''}
 <div class="iwork" id="iw"></div><div class="ifoot"><div class="iface">${blot('happy')}</div><div class="italk"><p class="ibub" id="ib" aria-live="polite"></p><div class="ibtns" id="ibs"></div></div></div>`,[],`iv-act k-${n.k}`);
 root.onclick=null;
 const say_=(f,t,btns=[])=>{root.querySelector('.iface').innerHTML=blot(f);const b=root.querySelector('#ib');b.innerHTML=t;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');root.querySelector('#ibs').innerHTML=btns.map((x,q)=>`<button data-a="${q}" class="${x[2]||''}">${x[0]}</button>`).join('');bind(btns.map(x=>x[1]));speak(t)};
 const api={say:say_,next:()=>next(),
  ok:(praise)=>{SFX.win();const p=praise||any(['Yes! Well thought.','Exactly right.','You got it.','Great thinking!']);say_('proud',p+(cur&&cur.why?' '+cur.why:''),[[idx+1<N?'Next':'Finish',next,'go']]);cur&&cur.lock&&cur.lock()},
  no:(msg,face='think')=>{miss++;cur.tries=(cur.tries||0)+1;d=Math.max(1,d-1);if(cur.tries>=2&&cur.reveal){SFX.sad();cur.reveal();say_('think',(msg?msg+' ':'')+(cur.answer||'Here is the answer.'),[[idx+1<N?'Next':'Finish',next,'go']]);cur.lock&&cur.lock();return}say_(face,msg||'Not quite. Look again.',cur.again||[])},
  btns:b=>{root.querySelector('#ibs').innerHTML=b.map((x,q)=>`<button data-a="${q}" class="${x[2]||''}">${x[0]}</button>`).join('');bind(b.map(x=>x[1]))},
  work:()=>root.querySelector('#iw')};
 const next=()=>{if(!cur.tries&&n.k!=='learn')d=Math.min(3,d+1);idx++;if(idx>=N)return finish();if(set.count){items=set.items(d)}mount()};
 const mount=()=>{frame();root.querySelector('[data-x=close]').onclick=()=>{SFX.tap();islandScreen(i)};cur=(set.count?items[idx%items.length]:items[idx]);if(typeof cur==='function')cur=cur(d);cur.tries=0;cur.mount(api);window.__icur=cur};
 const finish=()=>{const s=n.k==='learn'?3:miss===0?3:miss<=2?2:1;const was=stars(i);setSt(i,n.id,s);mark();if(typeof S.ms==='number'){S.ms+=s;save()}
  if(boss)return reward(i);
  const built=BUILD.find(([,id])=>id===n.id);SFX.win();
  show(`<div class="idone"><div class="ibig">${blot('proud')}</div><h2>${n.t}</h2>${stars3(s,48)}<p>${s===3?'Perfect!':s===2?'Great work!':'Done! Try again later for 3 stars.'}</p>${built?`<div class="inew">New on ${ISLANDS[i-1].name}: <b>${built[0]}</b></div>`:''}<div class="irow"><button data-a="0" class="go">Continue</button>${s<3&&n.k!=='learn'?'<button data-a="1">Try again</button>':''}</div></div>`,[()=>islandScreen(i),()=>run(i,k)],'iv-done');speak(n.t+' complete')};
 mount()}
function reward(i){const x=ISLANDS[i-1],nx=ISLANDS[i];if(!S.isl.got.includes('parrot'))S.isl.got.push('parrot');save();SFX.win();
 show(`<div class="idone big"><div class="iconf" aria-hidden="true">${[...Array(24)].map((_,q)=>`<i style="--x:${rnd(-48,48)}vw;--r:${ri(0,360)}deg;--d:${(q%8)*.08}s;background:${['#ffcf33','#f2503f','#36a9e1','#22b08a','#7a5cf0'][q%5]}"></i>`).join('')}</div><h2>You caught Blot!</h2><p>He gives back the <b>boat key</b>, and a new friend joins you.</p>
 <div class="iprize"><svg viewBox="0 0 120 120" width="120" height="120" aria-label="A golden key"><circle cx="40" cy="60" r="24" fill="#ffcf33" stroke="${INK}" stroke-width="5"/><circle cx="40" cy="60" r="9" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M62 60h48M96 60v16M84 60v12" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M62 60h48M96 60v16M84 60v12" stroke="#ffcf33" stroke-width="5" stroke-linecap="round"/></svg>
 <svg viewBox="0 0 120 120" width="120" height="120" aria-label="Pip the parrot"><path d="M60 104q-30-6-30-44q0-34 30-40q30 6 30 40q0 38-30 44Z" fill="#22b08a" stroke="${INK}" stroke-width="5"/><path d="M60 104q-14-24 0-50q14 26 0 50Z" fill="#ffcf33" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="44" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="51" cy="45" r="3" fill="${INK}"/><path d="M68 40q18 2 16 18l-14-8Z" fill="${RED}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg></div>
 <p class="inew">Pip the parrot joined your crew.</p>${nx?`<p class="ismall">${nx.built?`Next stop: <b>${nx.name}</b>.`:`Next stop: <b>${nx.name}</b>. It opens in a coming update, so you will be the first to sail there.`}</p>`:''}<button data-a="0" class="go">Back to the map</button></div>`,[mapScreen],'iv-done');speak('You caught Blot! Island complete.')}
/* ---------- item types ---------- */
/* choose one picture or answer */
function choice(o){return{why:o.why,answer:o.answer,mount(api){const w=api.work();w.innerHTML=`${o.pic||''}<div class="ichoices${o.big?' big':''}">${o.opts.map((x,q)=>`<button class="ich" data-c="${q}">${x.t}</button>`).join('')}</div>`;api.say(o.face||'happy',o.q);
 this.lock=()=>w.querySelectorAll('.ich').forEach(b=>b.disabled=true);this.reveal=()=>w.querySelectorAll('.ich').forEach((b,q)=>{b.disabled=true;if(o.opts[q].ok)b.classList.add('yes')});
 this.auto=()=>w.querySelectorAll('.ich')[o.opts.findIndex(x=>x.ok)].click();
 w.onclick=e=>{const b=e.target.closest('.ich');if(!b||b.disabled)return;SFX.tap();const x=o.opts[+b.dataset.c];if(x.ok){b.classList.add('yes');api.ok()}else{b.classList.add('no');b.disabled=true;api.no(x.m)}}}}}
/* tap parts to colour them, then check */
function colour(o){return{why:o.why,answer:o.answer,mount(api){const w=api.work(),sel=new Set;const draw=()=>{w.innerHTML=(o.kind==='pizza'?pizza(o.w,{tap:1,sel}):bar(o.w,{tap:1,sel,choc:1}))+`<p class="icount">${sel.size} of ${o.w.length} coloured</p>`};draw();api.say('happy',o.q,[]);
 const chk=()=>{const r=o.test(sel);r===true?api.ok():api.no(r)};api.btns([['Check',chk,'go']]);this.again=[['Check',chk,'go']];
 let lk=0;this.lock=()=>{lk=1};this.reveal=()=>{sel.clear();o.show.forEach(q=>sel.add(q));lk=1;draw()};
 this.auto=()=>{sel.clear();o.show.forEach(q=>sel.add(q));draw();chk()};
 w.onclick=e=>{const p=e.target.closest('[data-p]');if(!p||lk)return;SFX.tap();const q=+p.dataset.p;sel.has(q)?sel.delete(q):sel.add(q);draw()}}}}
/* place knife cuts on a 12-unit chocolate bar */
function cuts(n){return{why:`Every piece is ${12/n} squares long, so all ${n} pieces are equal.`,answer:`Cut every ${12/n} squares.`,mount(api){const w=api.work(),cut=new Set;let lk=0;
 const draw=()=>{let s='';for(let q=0;q<12;q++)s+=`<rect x="${10+q*50}" y="20" width="50" height="80" fill="${CHOC2}" stroke="${CHOC}" stroke-width="2"/>`;s+=`<rect x="10" y="20" width="600" height="80" fill="none" stroke="${INK}" stroke-width="4"/>`;
  for(let q=1;q<12;q++){const x=10+q*50,on=cut.has(q);s+=`<g data-k="${q}" class="tp"><rect x="${x-18}" y="0" width="36" height="120" fill="transparent"/><path d="M${x} 8v104" stroke="${on?RED:'#fff'}" stroke-width="${on?7:3}" stroke-dasharray="${on?'none':'6 6'}" stroke-linecap="round"/></g>`}
  const pcs=cut.size+1;w.innerHTML=`<svg viewBox="0 0 620 120" class="ipic" role="img" aria-label="Chocolate bar with 12 squares and ${cut.size} cuts">${s}</svg><p class="icount">${pcs} piece${pcs>1?'s':''}</p>`};draw();
 api.say('happy',`Cut the chocolate into <b>${n} equal pieces</b>. Tap the lines to place your knife.`,[]);
 const chk=()=>{const pcs=cut.size+1;if(pcs!==n)return api.no(`You made ${pcs} piece${pcs>1?'s':''}. We need ${n}.`);const ok=[...cut].every(q=>q%(12/n)===0);ok?api.ok():api.no('You have the right number, but some pieces are bigger. Count the squares in each piece.')};
 api.btns([['Check',chk,'go']]);this.again=[['Check',chk,'go']];this.lock=()=>{lk=1};this.reveal=()=>{cut.clear();for(let q=12/n;q<12;q+=12/n)cut.add(q);lk=1;draw()};
 this.auto=()=>{cut.clear();for(let q=12/n;q<12;q+=12/n)cut.add(q);draw();chk()};
 w.onclick=e=>{const g=e.target.closest('[data-k]');if(!g||lk)return;SFX.tap();const q=+g.dataset.k;cut.has(q)?cut.delete(q):cut.add(q);draw()}}}}
/* select every picture that fits, then check */
function pickAll(o){return{why:o.why,answer:o.answer,mount(api){const w=api.work(),sel=new Set;let lk=0;const draw=()=>{w.innerHTML=`<div class="ichoices pick">${o.opts.map((x,q)=>`<button class="ich${sel.has(q)?' on':''}" data-c="${q}" aria-pressed="${sel.has(q)}">${x.t}</button>`).join('')}</div>`};draw();api.say('happy',o.q,[]);
 const chk=()=>{const bad=o.opts.findIndex((x,q)=>!!x.ok!==sel.has(q));if(bad<0)return api.ok();const x=o.opts[bad];api.no(sel.has(bad)?(x.m||'One of your choices is not right. Look again.'):'You missed one. Look carefully at every cake.')};
 api.btns([['Check',chk,'go']]);this.again=[['Check',chk,'go']];this.lock=()=>{lk=1};this.reveal=()=>{sel.clear();o.opts.forEach((x,q)=>x.ok&&sel.add(q));lk=1;draw()};
 this.auto=()=>{sel.clear();o.opts.forEach((x,q)=>x.ok&&sel.add(q));draw();chk()};
 w.onclick=e=>{const b=e.target.closest('.ich');if(!b||lk)return;SFX.tap();const q=+b.dataset.c;sel.has(q)?sel.delete(q):sel.add(q);draw()}}}}
/* lay copies of a piece along a bar to find what fraction it is */
function fits(k,o={}){return{why:`${k} pieces fill the bar, so one piece is ${F(1,k)}.`,answer:`${k} pieces fill the bar: it is ${F(1,k)}.`,mount(api){const w=api.work();let c=1,lk=0;
 const draw=()=>{let s=`<rect x="10" y="20" width="600" height="70" fill="#fff" stroke="${INK}" stroke-width="4" stroke-dasharray="10 8"/>`;for(let q=0;q<c;q++){const x=10+q*600/k,wd=Math.min(600/k,610-x);s+=`<rect x="${x}" y="20" width="${wd}" height="70" fill="${q?'#ffb3c7':RED}" stroke="${INK}" stroke-width="4"/>`}
  w.innerHTML=`<svg viewBox="0 0 620 110" class="ipic" role="img" aria-label="${c} pieces laid on the bar">${s}</svg><div class="irow"><button class="ilay" ${lk||c>=k?'disabled':''}>Lay another piece</button><button class="ilay ghost" ${lk?'disabled':''}>Start again</button></div><p class="icount">${c} piece${c>1?'s':''} laid</p>`;
  w.querySelector('.ilay').onclick=()=>{if(c<k){c++;SFX.drop();draw();if(c===k)api.say('think','It fits exactly! So what fraction is one red piece?',opts)}};w.querySelector('.ghost').onclick=()=>{c=1;SFX.tap();draw()}};
 const opts=shuf([[F(1,k),()=>api.ok(),'iopt'],[F(1,k+1),()=>api.no(c===k?`Count the pieces that fill the bar: ${k}.`:'Lay more pieces first and count them.'),'iopt'],[F(k,1),()=>api.no('The bottom number tells how many equal pieces make the whole bar.'),'iopt']]);
 this.auto=()=>{for(let q=c;q<k;q++)w.querySelector('.ilay').click();opts.find(x=>x[0]===F(1,k))[1]()};
 draw();api.say('happy',o.q||'The red piece is part of the bar. <b>Lay copies</b> to see how many fit, then choose.',opts);this.again=opts;this.lock=()=>{lk=1;draw()};this.reveal=()=>{c=k;lk=1;draw()}}}}
/* think first: you answer, then Blot gives his answer and reason, then you decide who is right and why */
function think(o){return{answer:o.answer,why:o.why,mount(api){const w=api.work();w.innerHTML=o.pic;let mine=-1,first=true;const me=this;
 const opts=o.opts.map((x,q)=>[x,()=>{mine=q;reveal()},'iopt']);api.say('think',`${o.q}<br><small>Your turn first. I'm not looking!</small>`,opts);
 const reveal=()=>{const B=o.blot,meOk=mine===o.ok,bOk=B===o.ok;if(!meOk)first=false;
  const why=(tail)=>api.say('think',`Why? ${tail}`,shuf(o.reasons.map((r,q)=>[r,()=>{if(q===0){first?api.ok('You thought it through!'):api.ok('Now you can explain it.')}else{api.no('That is not the reason. Look at the picture again.')}}])));
  const line=`You said <b>${o.opts[mine]}</b>. I say <b>${o.opts[B]}</b> ${o.because}.`;
  if(meOk&&bOk)return api.say('happy',`${line} We agree!`,[['Tell me why',()=>why('Pick the best reason.'),'go']]);
  if(meOk)return api.say('proud',`${line} Who is right?`,[['Me',()=>why(`Tell me why I'm wrong.`),'iopt'],['Blot',()=>api.no('Are you sure? Check his reason with the picture.'),'iopt']]);
  if(bOk)return api.say('think',`${line} Who is right?`,[['Me',()=>api.no('Check again with the picture.'),'iopt'],['Blot',()=>{first=false;why('Smart change of mind. Why is Blot right?')},'iopt']]);
  api.say('oops',mine===B?`We both said <b>${o.opts[B]}</b> ${o.because}. Hmm, are we right?`:`${line} Hmm, maybe we are both wrong.`,[['Look again',()=>{api.say('think',o.hint,o.opts.map((x,q)=>[x,()=>q===o.ok?why('Good. Now, why?'):api.no('Not yet.'),'iopt']))},'go']])};
 this.auto=()=>{const c=t=>{const b=[...root.querySelectorAll('#ibs button')].find(x=>x.innerHTML===t);b&&b.click()};c(o.opts[o.ok]);c('Tell me why');c('Me');c(o.reasons[0])};
 this.lock=()=>{};this.reveal=()=>{w.innerHTML=o.pic+(o.after||'')}}}}
/* the shared-pizza puzzle: cut two pizzas so 4 friends get equal shares */
function share(){return{why:'Each friend gets 1 half, or 2 quarters, which is the same amount.',answer:'Cut both pizzas into halves or quarters: each friend gets half a pizza.',mount(api){const w=api.work(),C=[1,2,3,4,6];let a=0,b=0,lk=0;
 const draw=()=>{const na=C[a],nb=C[b];w.innerHTML=`<div class="ipair"><button class="ipz" data-z="0" aria-label="Pizza 1, ${na} slices">${pizza(even(na))}<small>${na} slice${na>1?'s':''}</small></button><button class="ipz" data-z="1" aria-label="Pizza 2, ${nb} slices">${pizza(even(nb))}<small>${nb} slice${nb>1?'s':''}</small></button></div><p class="icount">Tap a pizza to cut it. 4 friends are hungry!</p>`};
 draw();api.say('happy','Share <b>2 pizzas</b> fairly between <b>4 friends</b>. Tap the pizzas to cut them, then press Share.',[]);
 const go=()=>{const na=C[a],nb=C[b];if(na!==nb)return api.no('Some slices are bigger than others, so the shares will not be fair. Cut both pizzas the same way.');if((na+nb)%4)return api.no(`${na+nb} slices can't be shared equally by 4 friends. Try different cuts.`);lk=1;
  api.say('happy',`Fair! Each friend gets ${(na+nb)/4} slice${(na+nb)/4>1?'s':''}. How much pizza is that for each friend?`,shuf([['Half a pizza',()=>api.ok(),'iopt'],['A quarter of a pizza',()=>api.no('Each friend gets as much as half of one pizza. Look at the slices.'),'iopt'],['A whole pizza',()=>api.no('There are only 2 pizzas for 4 friends.'),'iopt']]))};
 api.btns([['Share!',go,'go']]);this.again=[['Share!',go,'go']];this.lock=()=>{lk=1};this.reveal=()=>{a=b=1;lk=1;draw()};
 this.auto=()=>{a=b=1;draw();go();[...root.querySelectorAll('#ibs button')].find(x=>x.textContent==='Half a pizza').click()};
 w.onclick=e=>{const z=e.target.closest('[data-z]');if(!z||lk)return;SFX.tap();z.dataset.z==='0'?a=(a+1)%C.length:b=(b+1)%C.length;draw()}}}}
/* learn cards: see it, picture it, words and numbers, then your turn */
function learn(cards){return cards.map(c=>typeof c==='function'?c:{mount(api){api.work().innerHTML=c.pic;api.say(c.f||'happy',c.t,[['Next',()=>{SFX.tap();api.next()},'go']]);this.lock=()=>{}}})}
/* ---------- content: island 1 ---------- */
const N3=()=>any([2,3,4,6]);
const fairQ=d=>{const n=d===1?any([2,3,4]):any([3,4,6]),eq=Math.random()<.5,piz=Math.random()<.5,w=eq?even(n):uneven(n,d);const sh=piz?pizza(w,{pep:false}):bar(w,{choc:1});
 return choice({pic:sh,q:`Is this ${piz?'pizza':'chocolate'} cut into <b>${n} equal parts</b>?`,big:1,opts:[{t:'Yes, equal',ok:eq,m:'Look at the biggest and the smallest part. Are they the same size?'},{t:'No, not equal',ok:!eq,m:'Look carefully: every part is the same size.'}],why:eq?'All parts are the same size.':'Some parts are bigger than others.',answer:eq?'They are equal.':'They are not equal.'})};
const pickQ=d=>{const n=d===1?any([2,4]):any([3,4,6]),piz=Math.random()<.5,draw=w=>piz?pizza(w,{pep:false}):bar(w,{choc:1});
 return choice({q:`Which one is cut into <b>${n} equal parts</b>?`,opts:shuf([{t:draw(even(n)),ok:1},{t:draw(uneven(n,d)),m:'That one has the right number of parts, but they are not the same size.'},{t:draw(even(n===2?3:n-1)),m:'Count the parts. Is it the right number?'}]),why:'Right number of parts, and all the same size.',answer:'Here it is.'})};
const quartersQ=d=>{const ks=shuf(d>2?['grid','rows','diag','cross','steps']:['grid','rows','cross','half']);return pickAll({q:'Tap <b>every</b> cake cut into <b>4 equal parts</b>. Then press Check.',opts:ks.map(k=>({t:cake(k),ok:!!CAKE[k].eq,m:'That cake has 4 parts, but they are not all the same size.'})),why:'Equal parts can be different shapes, like triangles, as long as they are the same size.',answer:'These are the equal ones.'})};
const blotFair=()=>think({pic:pizza(uneven(4,1),{pep:false}),q:'Is each slice <b>one quarter</b> of the pizza?',opts:['Yes','No'],ok:1,blot:0,because:'because there are 4 slices',hint:'Quarters must be 4 <b>equal</b> slices. Compare the biggest and the smallest.',reasons:['Quarters need 4 equal slices, and these are not equal.','There should be 3 slices.','Pizza can never be cut into quarters.'],why:'4 slices are only quarters when they are equal.'});
const nameQ=d=>{const n=d===1?any([2,3,4]):any([4,5,6,8]),piz=Math.random()<.5,sel=new Set([ri(0,n-1)]);const pic=piz?pizza(even(n),{sel}):bar(even(n),{sel,choc:1});
 return choice({pic,q:'What fraction is <b>red</b>?',opts:shuf([{t:F(1,n),ok:1},{t:F(1,n-1),m:'Count <b>all</b> the parts for the bottom number, the red one too.'},{t:F(n,1),m:'The bottom number tells how many equal parts the whole has.'}]),why:`1 of ${n} equal parts is ${F(1,n)}.`,answer:`It is ${F(1,n)}.`})};
const colourQ=d=>{const n=any([3,4,5,6]),m=d>2?2:1,parts=n*m,piz=m===1&&Math.random()<.5;
 return colour({kind:piz?'pizza':'bar',w:even(parts),q:`Colour <b>${F(1,n)}</b> of the ${piz?'pizza':'chocolate'}.${m>1?' Careful: count the parts first!':''}`,test:s=>s.size===m?true:s.size===0?'Tap the parts you want to colour.':m>1&&s.size===1?`There are ${parts} parts. ${F(1,n)} means 1 of every ${n} equal groups. How many parts is that?`:`${F(1,n)} means ${m===1?'1 part out of '+n:m+' parts here'}. You coloured ${s.size}.`,show:[...Array(m).keys()],why:m>1?`${parts} parts in ${n} equal groups: each group has ${m} parts.`:`1 of ${n} equal parts.`,answer:`Colour ${m} part${m>1?'s':''}.`})};
const whichQ=d=>{const n=any([3,4,5,6]),piz=Math.random()<.5,dr=(w,s)=>piz?pizza(w,{sel:new Set([s])}):bar(w,{sel:new Set([s]),choc:1});
 return choice({q:`Which picture shows <b>${F(1,n)}</b> in red?`,opts:shuf([{t:dr(even(n),0),ok:1},{t:dr(uneven(n,d),ri(0,n-1)),m:'That whole is not cut into equal parts, so the red part is not '+F(1,n)+'.'},{t:dr(even(n+1),0),m:'Count the parts: the bottom number must match.'}]),why:`1 of ${n} equal parts.`,answer:'This one.'})};
const blotUnit=()=>{const n=any([5,6,8]);return think({pic:pizza(even(n),{sel:new Set([0])}),q:'What fraction of the pizza is red?',opts:[`1/${n}`,`1/${n-1}`].map(x=>x.replace(/(\d+)\/(\d+)/,(m,a,b)=>F(a,b))),ok:0,blot:1,because:`because 1 slice is red and ${n-1} are not`,hint:'The bottom number counts <b>all</b> the equal slices.',reasons:[`The whole pizza has ${n} equal slices, so the bottom is ${n}.`,`The red slice is the biggest.`,`We only count the slices that are not red.`],why:`1 of ${n} slices.`})};
const thirdsBlot=()=>think({pic:bar(uneven(3,2),{sel:new Set([0]),choc:1}),q:'Is the red piece <b>one third</b> of the chocolate?',opts:['Yes','No'],ok:1,blot:0,because:'because there are 3 pieces and 1 is red',hint:'Thirds need 3 <b>equal</b> pieces. Are these equal?',reasons:['The 3 pieces are not equal, so it is not a third.','A third must be red.','There should be 4 pieces.'],why:'Equal parts first, then we can name the fraction.'});
const SETS={
 c1l:{items:()=>learn([
  {pic:bar([.68,.32],{choc:1}),t:'Ali and Zoe share a chocolate bar. Ali gets the big piece, Zoe the small one. <b>Is that fair?</b>',f:'think'},
  {pic:bar(even(2),{choc:1}),t:'Fair means <b>equal</b>: every piece is exactly the same size.'},
  {pic:`<div class="irow">${pizza(even(3),{cls:'sm'})}${pizza(even(4),{cls:'sm'})}${bar(even(6),{choc:1,cls:'sm'})}</div>`,t:'We can cut into 2, 3, 4, 6 or more <b>equal parts</b>. The shape can change, the sizes must match.'},
  {pic:pizza(uneven(4,1),{pep:false}),t:'Careful! This pizza has 4 slices, but they are <b>not equal</b>. So they are not quarters.',f:'oops'},
  ()=>fairQ(1),()=>pickQ(1)])},
 c1p:{count:6,items:d=>[fairQ(d),pickQ(d),fairQ(d),pickQ(d)]},
 c1c:{items:()=>[cuts(any([3,4])),quartersQ(2),blotFair(),cuts(6)]},
 c2l:{items:()=>learn([
  {pic:pizza(even(3),{sel:new Set([0])}),t:`Cut a pizza into <b>3 equal slices</b>. One slice is <b>one third</b>: ${F(1,3)}.`},
  {pic:`<div class="ilab">${F(1,4)}<p><b>Top:</b> how many parts we take<br><b>Bottom:</b> how many equal parts make the whole</p></div>`,t:'The <b>bottom number</b> counts the equal parts. The <b>top number</b> counts the parts we take.'},
  {pic:`<div class="irow">${[2,3,4,8].map(n=>`<figure>${pizza(even(n),{sel:new Set([0]),cls:'sm'})}<figcaption>${F(1,n)}</figcaption></figure>`).join('')}</div>`,t:'One part each time: one half, one third, one quarter, one eighth.'},
  {pic:pizza(uneven(3,1),{sel:new Set([0]),pep:false}),t:`Remember: the parts must be <b>equal</b>. This red slice is not ${F(1,3)}.`,f:'oops'},
  ()=>nameQ(1),()=>colourQ(1)])},
 c2p:{count:6,items:d=>[nameQ(d),colourQ(d),whichQ(d),nameQ(d)]},
 c2c:{items:()=>[colourQ(3),fits(any([3,4])),blotUnit(),whichQ(3)]},
 pz:{items:()=>[quartersQ(3),share(),fits(any([5,6]),{q:'Puzzle: the red piece is a part of the bar. <b>What fraction</b> is it? Lay copies to find out.'})]},
 boss:{items:()=>[cuts(any([3,6])),colourQ(3),thirdsBlot(),fits(any([5,6]))]}};
/* ---------- public ---------- */
const islandsSide=()=>[IC.frac,'Fraction Islands',()=>mapScreen()];
return{map:mapScreen,side:islandsSide,stars:total,done,leave,report:()=>{const s=stars(1),n=NODES.filter(n=>st(1,n.id)).length;return n?`Pizza Island: ${n} of ${NODES.length} steps, ${s} of 24 stars${done(1)?' · island complete':''}`:''},_:{SETS,NODES,st,run,islandScreen}};
}
