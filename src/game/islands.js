/* Fraction Islands: the island map, Island 1 content and the activity runner.
   The game passes in what it shares (saved state, sounds, Blot's face, voice...). */
import {ART} from '../landing/art.js';
import {addAnswer,levelOf,describe,addChance,habitOf} from './mastery.js';
import {MISTAKES,untag,codesIn} from './mistakes.js';
import {createFractions} from './fractions.js';
import {createTimes} from './times.js';
import {createDecimals} from './decimals.js';
import {createLogic,KINDS,TOP,ROUND} from './logic.js';
import {HINTS,KIND_HINTS} from './hints.js';
import {keyboard} from './keys.js';

export function createIslands({S,save,SFX,blot,speak,mark,today,ri,rnd,shuf,map,mathPlay,fracCheck,parentGate,IC,muteBtn}){
const any=a=>a[ri(0,a.length-1)];
const root=document.createElement('div');root.id='isl';root.hidden=true;document.body.append(root);keyboard(root);
/* ---------- saved progress ---------- */
if(!S.isl||typeof S.isl!=='object')S.isl={};
if(!S.isl.n||typeof S.isl.n!=='object')S.isl.n={};
if(!Array.isArray(S.isl.got))S.isl.got=[];
if(!S.isl.att||typeof S.isl.att!=='object')S.isl.att={};
if(!Array.isArray(S.isl.log))S.isl.log=[];
if(!S.isl.ev||typeof S.isl.ev!=='object')S.isl.ev={};
if(!S.isl.mis||typeof S.isl.mis!=='object')S.isl.mis={};
/* first answers by day and chapter: att["2026-12-20"]["2.1"]=[right,total]; kept for 60 days */
/* evidence per skill: ev["1.0"]={h:[last 12 first answers], u:'day first understood', and from older versions r,f,n,l,d}. The rule is in mastery.js */
function evidence(k,right,fmt,apply){const E=S.isl.ev,e=E[k]||(E[k]={r:[],f:[],n:0,l:'',d:''}),d=today();addAnswer(e,{d,right,fmt,apply});
 if(right){if(!e.r.includes(d))e.r=[...e.r,d].slice(-20);if(fmt&&!e.f.includes(fmt))e.f=[...e.f,fmt];e.n++}e.l=right?'r':'w';e.d=d}
/* Blot's mistakes: mis["M4"] = chances to fall for it, and what happened. fooled = codes the learner fell for */
function mistakes(codes,fooled,right){const M=S.isl.mis,d=today();for(const c of new Set([...codes,...fooled])){if(!MISTAKES[c])continue;if(fooled.has(c))M[c]=addChance(M[c],{d,avoided:false});else if(right)M[c]=addChance(M[c],{d,avoided:true})}}
/* new, started, practising, improving, understood, review */
const daysAgo=d=>d?Math.round((Date.parse(today())-Date.parse(d))/864e5):99;
const skill=k=>levelOf(S.isl.ev[k]);
function skills(){return ISLANDS.filter(x=>x.built&&isOpen(ISLANDS.indexOf(x))).flatMap(x=>[0,1].map(c=>{const k=`${x.id}.${c}`;return{k,i:x.id,c,name:chapName(k),s:skill(k),e:S.isl.ev[k],...describe(S.isl.ev[k])}}))}
/* one skill to come back to: slipping, then nearly there but only seen on earlier days, then understood 2+ days ago */
function due(){const rank=x=>{const n=daysAgo(x.e?.d);return x.s==='review'?0:x.s==='improving'&&n>=1?1:x.s==='understood'&&n>=2?2:9};
 return skills().filter(x=>rank(x)<9).sort((a,b)=>rank(a)-rank(b)||daysAgo(b.e.d)-daysAgo(a.e.d))[0]||null}
function record(i,ch,right,fmt,apply){if(ch<2)evidence(`${i}.${ch}`,right,fmt,apply);const d=today(),A=S.isl.att;(A[d]=A[d]||{});const k=`${i}.${ch}`,v=A[d][k]||[0,0];v[0]+=right?1:0;v[1]++;A[d][k]=v;
 const keys=Object.keys(A).sort();while(keys.length>60)delete A[keys.shift()]}
const ISLANDS=[
 {id:1,name:'Pizza Island',ch:[1,2],col:'#ff8a3c',land:'#ffd29a',built:1},
 {id:2,name:'Sweet Shop Isle',ch:[3,4],col:'#ff6fa5',land:'#ffc6dc',built:1},
 {id:3,name:'Frog Path',ch:[5,6],col:'#22b08a',land:'#bdeed6',built:1,plus:1},
 {id:4,name:'Balance Bay',ch:[7,8],col:'#36a9e1',land:'#c4e7fa'},
 {id:5,name:'Lighthouse Rock',ch:[9,10],col:'#f2503f',land:'#ffd0c8'},
 {id:6,name:'Bridge Harbour',ch:[11,12],col:'#7a5cf0',land:'#ddd3ff'},
 {id:7,name:'Market Cove',ch:[13,14],col:'#d99a00',land:'#ffe9a6'},
 {id:8,name:'Sky Workshop',ch:[15,16],col:'#2a1f5c',land:'#cfd3ec'},
 {id:11,w:'mul',name:'Orchard Isle',ch:[0,0],col:'#f2604f',built:1},
 {id:12,w:'mul',name:'Tile Harbour',ch:[0,0],col:'#36a9e1',built:1,plus:1},
 {id:13,w:'mul',name:'Ferry Point',ch:[0,0],col:'#b57a4c',built:1,plus:1},
 {id:21,w:'dec',name:'Coin Cove',ch:[0,0],col:'#ffcf33',built:1},
 {id:22,w:'dec',name:'Market Quay',ch:[0,0],col:'#22b08a',built:1,plus:1},
 {id:23,w:'dec',name:'Percent Peak',ch:[0,0],col:'#f2503f',built:1,plus:1}];
/* a world is a topic: a set of islands, sailed in order */
const WORLDS={frac:{name:'Fraction Islands',topic:'Fractions',sub:'From fair shares to number lines'},mul:{name:'Times Islands',topic:'Multiply and divide',sub:'Why it works, not just the tables'},dec:{name:'Decimal Islands',topic:'Decimals and percentages',sub:'Prices, discounts and the point'}};
const wOf=x=>x.w||'frac',byId=i=>ISLANDS.find(x=>x.id===i),inW=w=>ISLANDS.filter(x=>wOf(x)===w),artOf=x=>ISLANDS.indexOf(x);
const CHAP={1:['equal parts','unit fractions'],2:['counting parts','fraction of a group'],3:['number lines','comparing'],11:['rows and columns','breaking it apart'],12:['big numbers','number patterns'],13:['sharing and leftovers','bigger or smaller'],21:['tenths and hundredths','comparing decimals'],22:['adding decimals','sliding the digits'],23:['percent of a number','discounts and changes']};
const NODES=[
 {id:'c1l',k:'learn',ch:0,t:'Learn'},{id:'c1p',k:'practice',ch:0,t:'Practice'},{id:'c1c',k:'challenge',ch:0,t:'Challenge'},
 {id:'c2l',k:'learn',ch:1,t:'Learn'},{id:'c2p',k:'practice',ch:1,t:'Practice'},{id:'c2c',k:'challenge',ch:1,t:'Challenge'},
 {id:'pz',k:'puzzle',ch:2,t:'Puzzle Lab'},{id:'boss',k:'boss',ch:2,t:'Boss Hunt'}];
const title=(i,n)=>n.ch<2?`${n.t}: ${CHAP[i][n.ch]}`:i===1&&n.id==='boss'?'Pizza Night':n.t;
const isOpen=k=>{const x=ISLANDS[k],L=inW(wOf(x)),j=L.indexOf(x);return!!x.built&&(j===0||done(L[j-1].id)||(wOf(x)==='frac'&&(S.place|0)>=x.ch[0]))};
const st=(i,n)=>S.isl.n[`i${i}.${n}`]|0,setSt=(i,n,v)=>{const k=`i${i}.${n}`;S.isl.n[k]=Math.max(S.isl.n[k]|0,v);save()};
const open=(i,k)=>k===0||st(i,NODES[k-1].id)>0||jump(i,k);
/* already know it? the Challenge is open early, and finishing it opens the next chapter */
const jump=(i,k)=>k===2||(k===5&&st(i,'c1c')>0)||(k===7&&i===1);
const nextStep=i=>{let last=-1;NODES.forEach((n,k)=>{if(st(i,n.id))last=k});return last+1<NODES.length?last+1:NODES.findIndex(n=>!st(i,n.id))};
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
function bar(w,o={}){const W=600,H=o.h||92,x0=10,y0=12;let x=x0,s='';w.forEach((f,i)=>{const pw=f*W,on=o.sel&&o.sel.has(i);s+=`<rect ${o.tap?`data-p="${i}" class="tp"`:''} x="${x}" y="${y0}" width="${pw}" height="${H}" fill="${on?RED:(o.fill||CHOC2)}" stroke="${INK}" stroke-width="4"/>`;if(o.choc&&!on&&!o.num)for(let k=1;k<3;k++)s+=`<path d="M${x+6} ${y0+k*H/3}h${Math.max(0,pw-12)}" stroke="${CHOC}" stroke-width="2" opacity=".5"/>`;if(o.num)s+=`<text x="${x+pw/2}" y="${y0+H/2+11}" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="${Math.min(34,pw*.6)}" fill="${on?'#fff':INK}" pointer-events="none">${i+1}</text>`;x+=pw});
 return`<svg viewBox="0 0 620 ${H+24}" class="ipic${o.cls?' '+o.cls:''}" role="img" aria-label="${o.label||'A bar cut into '+w.length+' parts'}">${s}</svg>`}
function pizza(w,o={}){const R=112,c=130;let a=-Math.PI/2,s=`<circle cx="${c}" cy="${c}" r="${R+12}" fill="${CRU}" stroke="${INK}" stroke-width="4"/>`;
 w.forEach((f,i)=>{const b=a+f*Math.PI*2,on=o.sel&&o.sel.has(i),big=f>.5?1:0;s+=w.length===1?`<circle cx="${c}" cy="${c}" r="${R}" fill="${on?RED:CHE}" stroke="${INK}" stroke-width="3.500" ${o.tap?`data-p="${i}" class="tp"`:''}/>`:`<path ${o.tap?`data-p="${i}" class="tp"`:''} d="M${c} ${c}L${c+Math.cos(a)*R} ${c+Math.sin(a)*R}A${R} ${R} 0 ${big} 1 ${c+Math.cos(b)*R} ${c+Math.sin(b)*R}Z" fill="${on?RED:CHE}" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/>`;
  if(o.num){const m=(a+b)/2;s+=`<text x="${c+Math.cos(m)*R*.62}" y="${c+Math.sin(m)*R*.62+10}" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="${Math.min(30,f*160)}" fill="${on?'#fff':INK}" pointer-events="none">${i+1}</text>`}
  else if(!on&&o.pep!==false){const m=(a+b)/2;s+=`<circle cx="${c+Math.cos(m)*R*.62}" cy="${c+Math.sin(m)*R*.62}" r="${Math.min(11,f*90)}" fill="#e2553f" opacity=".85" pointer-events="none"/>`}a=b});
 return`<svg viewBox="0 0 260 260" class="ipic${o.cls?' '+o.cls:''}" role="img" aria-label="${o.label||'A pizza cut into '+w.length+' slices'}">${s}</svg>`}
/* sweets: N sweets, optionally shared into g jars; hi jars are lit up; tap/sel for tapping single sweets */
const SWC=['#ff6fa5','#ffcf33','#36a9e1','#22b08a','#7a5cf0','#ff8a3c'];
function sweet(x,y,i,on,tap){const c=SWC[i%SWC.length];return`<g ${tap?`data-p="${i}" class="tp"`:''} transform="translate(${x} ${y})"><circle r="20" fill="transparent"/><path d="M-13 0l-9-8v16ZM13 0l9-8v16Z" fill="${c}" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><circle r="11" fill="${c}" stroke="${INK}" stroke-width="2.500"/><path d="M-5-4q5-4 10 0" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round" opacity=".8"/>${on?`<circle r="17" fill="none" stroke="${RED}" stroke-width="4"/>`:''}</g>`}
function sweets(N,o={}){const g=o.g||0,sel=o.sel||new Set;let s='',W,H;
 if(g){const per=N/g,cols=per<=4?2:per<=6?3:per<=9?3:4,rows=Math.ceil(per/cols),jw=cols*40+24,jh=rows*40+30,gap=18,perRow=g<=4?g:Math.ceil(g/2),jr=Math.ceil(g/perRow);W=perRow*(jw+gap)+gap;H=jr*(jh+gap)+gap;
  for(let j=0;j<g;j++){const jx=gap+(j%perRow)*(jw+gap),jy=gap+Math.floor(j/perRow)*(jh+gap),lit=j<(o.hi||0);
   s+=`<rect x="${jx}" y="${jy+8}" width="${jw}" height="${jh-8}" rx="18" fill="${lit?'#fff2b8':'#ffffffc0'}" stroke="${lit?'#e0a800':INK}" stroke-width="${lit?5:3}"/><rect x="${jx+14}" y="${jy}" width="${jw-28}" height="14" rx="5" fill="${lit?'#ffcf33':'#c9c2ee'}" stroke="${INK}" stroke-width="3"/>`;
   if(o.jarNum)s+=`<text x="${jx+jw/2}" y="${jy+jh+4}" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="16" fill="${INK}" opacity=".6">jar ${j+1}</text>`;
   for(let q=0;q<per;q++){const i=j*per+q;s+=sweet(jx+32+(q%cols)*40,jy+34+Math.floor(q/cols)*40,i,sel.has(i),o.tap)}}}
 else{const cols=o.cols||(N<=8?4:N<=12?4:N<=15?5:N<=24?6:7),rows=Math.ceil(N/cols),G=58;W=cols*G+16;H=rows*G+16;for(let i=0;i<N;i++)s+=sweet(8+G/2+(i%cols)*G,8+G/2+Math.floor(i/cols)*G,i,sel.has(i),o.tap)}
 return`<svg viewBox="0 0 ${W} ${H+(o.jarNum?14:0)}" class="ipic sweets" style="max-width:${Math.min(560,W*1.5)}px" role="img" aria-label="${N} sweets${g?` in ${g} jars`:''}">${s}</svg>`}
/* square cakes: 4 equal parts in different ways, or 4 unequal parts */
const CAKE={grid:{eq:1,p:['M10 10h60v60H10Z','M70 10h60v60H70Z','M10 70h60v60H10Z','M70 70h60v60H70Z']},rows:{eq:1,p:['M10 10h120v30H10Z','M10 40h120v30H10Z','M10 70h120v30H10Z','M10 100h120v30H10Z']},diag:{eq:1,p:['M10 10L130 10L70 70Z','M130 10L130 130L70 70Z','M130 130L10 130L70 70Z','M10 130L10 10L70 70Z']},
 cross:{eq:0,p:['M10 10h40v80H10Z','M50 10h80v80H50Z','M10 90h40v40H10Z','M50 90h80v40H50Z']},cols:{eq:1,p:['M10 10h30v120H10Z','M40 10h30v120H40Z','M70 10h30v120H70Z','M100 10h30v120H100Z']},bricks:{eq:1,p:['M10 10h120v30H10Z','M10 40h60v60H10Z','M70 40h60v60H70Z','M10 100h120v30H10Z']},
 slant:{eq:0,p:['M10 10L130 10L95 70Z','M130 10L130 130L95 70Z','M130 130L10 130L95 70Z','M10 130L10 10L95 70Z']},fan:{eq:0,p:['M10 10h45v120H10Z','M55 10h25v120H55Z','M80 10h25v120H80Z','M105 10h25v120H105Z']},
 steps:{eq:0,p:['M10 10h120v18H10Z','M10 28h120v40H10Z','M10 68h120v26H10Z','M10 94h120v36H10Z']},half:{eq:0,p:['M10 10h60v120H10Z','M70 10h60v40H70Z','M70 50h60v40H70Z','M70 90h60v40H70Z']}};
const cake=(k,o={})=>`<svg viewBox="0 0 140 140" class="ipic cake" role="img" aria-label="${o.label||'A cake'}">${CAKE[k].p.map(d=>`<path d="${d}" fill="#ffb3c7" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/>`).join('')}</svg>`;
/* ---------- screens ---------- */
let back=()=>{};let paused=false;
function show(html,a,cls=''){root.hidden=false;root.className=cls;root.innerHTML=html;root.querySelector('.ihead')?.insertAdjacentHTML('beforeend',muteBtn());bind(a||[]);window.__pause3d=1;root.scrollTop=0}
function leave(){root.hidden=true;root.innerHTML='';window.__pause3d=0;speak('')}
/* the map of all islands */
const POS={wide:[[8,64],[21,30],[34,66],[47,30],[60,66],[73,30],[86,66],[94,26]],tall:[[28,6],[70,18],[28,30],[70,42],[28,54],[70,66],[28,78],[70,90]]};
const blob=ART.blob;
let curW=WORLDS[S.isl.world]?S.isl.world:'frac';
const setW=w=>{curW=w;S.isl.world=w;save()};
const acct=n=>window.__account?.enabled()?`<button data-a="${n}" class="iic iacct" aria-label="Account and learners">${S.name?`<b>${String(S.name).charAt(0).toUpperCase()}</b>`:'<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.500-4 4.500-6 8-6s6.500 2 8 6"/></svg>'}</button>`:'';
const goHome=()=>{leave();const h=document.getElementById('home');h.hidden=false;h.scrollTop=0};
const toReport=b=>()=>{leave();parentGate(()=>{const f=document.getElementById('full');if(f)f.hidden=true;b()})};
/* while payments are off, Plus is free, so a learner who was placed on a Plus island simply starts there */
const FREE_NOW=1,PAID_PLAN=0;
/* the island for the learner's level. If theirs is not built yet, the last one that is */
const placedOn=x=>{const p=S.place|0,L=inW('frac').filter(y=>y.built);return p>=x.ch[0]&&(p<=x.ch[1]||x===L.at(-1))};
/* a level the islands do not reach yet: say so plainly */
const beyond=()=>(S.checks||[]).length&&(S.place|0)>Math.max(...inW('frac').filter(y=>y.built).map(y=>y.ch[1]))?S.place|0:0;
/* what to do next: the first unfinished island in the world you were in, then the other world */
function nextUp(){for(const w of [curW,...Object.keys(WORLDS).filter(k=>k!==curW)])for(const x of inW(w)){if(!isOpen(artOf(x))||(needsPlus(x.id)&&!(FREE_NOW&&w==='frac'&&placedOn(x)))||(w==='frac'&&(S.place|0)>x.ch[1]&&!stars(x.id)&&inW(w).some(y=>y.built&&y.ch[0]>x.ch[0])))continue;const k=nextStep(x.id);if(k>=0)return{x,k}}return null}
/* the learning home: next step, review, then every topic by level */
const labSum=()=>{const L=S.isl.logic||{},p=Object.keys(KINDS).filter(k=>L[k]);return p.length?`${p.length} of 4 kinds tried, best level ${Math.max(...p.map(k=>L[k].lv||1))}`:'4 kinds, 4 levels each'};
function hub(){const rv=due(),nx=nextUp(),fresh=!total(),m=S.isl.mix;back=goHome;
 const card=(w,n)=>{const L=inW(w).filter(x=>x.built),got=L.reduce((a,x)=>a+stars(x.id),0),mx=L.length*24;return`<button class="hcard" data-a="${n}"><span class="hart">${L.map(x=>ART.island(artOf(x),true)).join('')}</span><span class="htx"><b>${WORLDS[w].topic}</b><small>${WORLDS[w].sub}</small><span class="hbar"><i style="width:${got/mx*100}%"></i></span><small>${got?`${got} of ${mx} stars`:`${L.length} islands, ${L.length*8} steps`}</small></span></button>`};
 show(`<div class="ihead"><button data-a="0" class="backb" aria-label="Back to the MathBlot home page">${HOME}<span>Home</span></button><h1>${S.name?`Hi ${String(S.name).replace(/[<>&"]/g,'')}`:'What to learn'}</h1><span class="ipill">${star(1,22)} ${total()}</span>${acct(1)}</div>
 <div class="hub">
 ${nx?`<section class="hnext"><span class="hblot">${blot('happy')}</span><div><small>${fresh?'Start here':'Next for you'}</small><h2>${title(nx.x.id,NODES[nx.k])}</h2><p>${nx.x.name}, step ${nx.k+1} of 8</p>${beyond()&&wOf(nx.x)==='frac'?`<p class="hnote">Your check says chapter ${beyond()}. We are still building that island. This is the closest one, and you can jump straight to its Challenges.</p>`:''}</div><button class="hgo" data-a="2">${fresh?'Start':'Continue'}</button></section>`:''}
 ${rv?`<div class="irevbar"><span>${blot('think')}</span><p>${rv.s==='improving'?`You nearly have <b>${CHAP[rv.i][rv.c]}</b>. Show Blot once more?`:`Blot thinks you may have forgotten <b>${CHAP[rv.i][rv.c]}</b>. Prove him wrong?`}</p><button data-a="3" class="irev">Quick review: 3 questions</button></div>`:''}
 <h3>Reasoning</h3><div class="hgrid"><button class="hcard" data-a="11"><span class="hart one lab">${LOGIC.art.seats()}</span><span class="htx"><b>Logic Lab</b><small>Clues, secret rules, true and false labels, and balance puzzles. Blot tries them too.</small><small>${labSum()}</small></span></button><button class="hcard" data-a="6"><span class="hart one">${blot('oops')}</span><span class="htx"><b>Catch Blot</b><small>Blot shows his working. Find the line where it breaks. Careful, sometimes he is right!</small><small>${m?`Best: ${m.best} of 5 first time`:'New every time'}</small></span></button></div>
 <h3>Maths</h3><div class="hgrid">${card('frac',4)}${card('mul',5)}${card('dec',10)}</div>
 <p class="hsoon">Being built next: <b>patterns and sequences</b>, then algebra, graphs and probability.</p>
 <div class="ifootbar"><button data-a="7" class="ilink">Parent report</button><button data-a="8" class="ilink">2-minute fraction check</button>${S.done?'<button data-a="9" class="ilink">My town</button>':''}</div></div>`,
 [goHome,()=>window.__account?.open(),()=>{if(needsPlus(nx.x.id)){S.plus={early:1,since:today()};save()}setW(wOf(nx.x));run(nx.x.id,nx.k)},()=>rv&&run(rv.i,rv.c===0?1:4,1),()=>{setW('frac');mapScreen()},()=>{setW('mul');mapScreen()},()=>run(0,0,0,1),toReport(hub),()=>{leave();fracCheck()},()=>{leave();map()},()=>{setW('dec');mapScreen()},labScreen],'iv-hub');speak(fresh?'Start here':'What to learn')}
/* what is open and the next one being built, not a row of empty islands */
function mapScreen(){const W=WORLDS[curW],every=inW(curW),nb=every.filter(x=>x.built).length,L=every.slice(0,nb+1),later=every.length-L.length,few=L.length<5,tall=innerWidth<innerHeight,P=few?(L.length===4?(tall?[[28,17],[70,39],[30,61],[70,83]]:[[14,60],[38,32],[62,62],[86,34]]):tall?[[30,16],[68,48],[32,80]]:[[20,60],[50,34],[80,60]]):tall?POS.tall:POS.wide,cur=L.findIndex(x=>isOpen(artOf(x))&&!done(x.id));back=hub;
 const path=P.map(([x,y])=>`${x},${y}`).join(' ');const place=curW==='frac'&&(S.checks||[]).length?S.place||0:0,pl=place?L.findIndex(x=>place>=x.ch[0]&&place<=x.ch[1]):-1;
 show(`<div class="ihead"><button data-a="0" class="backb" aria-label="Back to all topics">${BACK}<span>Back</span></button><h1>${W.name}</h1><span class="ipill">${star(1,22)} ${L.reduce((a,x)=>a+stars(x.id),0)}</span></div>
 <div class="imap${tall?' tall':''}${few?' few':''}"><svg class="iroute" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${path}" fill="none" stroke="#fff" stroke-width="${tall?.9:.6}" stroke-dasharray="1.400 1.400" stroke-linecap="round" vector-effect="non-scaling-stroke" style="stroke-width:6px"/></svg>
 ${L.map((x,i)=>{const on=isOpen(artOf(x)),[l,t]=P[i];return`<button class="iland${on?'':' off'}${i===cur?' cur':''}" style="left:${l}%;top:${t}%" data-a="${i+1}" ${on?'':'aria-disabled="true"'} aria-label="${x.name}${on?`, ${stars(x.id)} of 24 stars`:x.built?', locked':', coming soon'}">${ART.island(artOf(x),on)}<b>${x.name}</b><span>${on?`${star(1,16)} ${stars(x.id)}/24`:x.built?LOCK:'Being built'}</span>${x.built&&needsPlus(x.id)?'<em class="iplus-tag">Plus</em>':''}${i===pl?'<em>Your level</em>':''}</button>`}).join('')}</div>
 <div class="ifootbar">${later>0?`<p>${later} more islands are planned after ${L.at(-1).name}.</p>`:''}${place?`<p>Your check said: start at chapter ${place}.${place>Math.max(...L.filter(x=>x.built).map(x=>x.ch[1]))?' That island is being built. Until then, try the Challenges on the open ones.':''}</p>`:''}${curW==='frac'?`<button data-a="20" class="ilink">${place?'Retake the check':'Find my level (2 minutes)'}</button>`:''}<button data-a="13" class="ilink">Parent report</button></div>`,
 Object.assign([hub,...L.map((x,i)=>()=>{const on=isOpen(artOf(x));if(on&&needsPlus(x.id))plusScreen(x.id);else if(on)islandScreen(x.id);else bubble(x.built?`Finish ${L[i-1].name} to sail here.`:`${x.name} is being built. It opens in a coming update.`)})],{13:toReport(mapScreen),20:()=>{leave();fracCheck()}}),'iv-map');speak(W.name)}
function bubble(t){const e=document.createElement('div');e.className='itoast';e.textContent=t;root.append(e);setTimeout(()=>e.remove(),2600)}
/* one island: a trail of 8 steps */
const FROG=`<ellipse cy="6" rx="22" ry="16" fill="#22b08a" stroke="${INK}" stroke-width="3.500"/><circle cx="-10" cy="-10" r="8" fill="#22b08a" stroke="${INK}" stroke-width="3.500"/><circle cx="10" cy="-10" r="8" fill="#22b08a" stroke="${INK}" stroke-width="3.500"/><circle cx="-10" cy="-11" r="3.500" fill="${INK}"/><circle cx="10" cy="-11" r="3.500" fill="${INK}"/><path d="M-8 8q8 6 16 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const BUILD={1:[['Fair Share Bakery','c1c'],['Slice Pizzeria','c2c'],['Lighthouse','boss']],2:[['Candy Stall','c1c'],['Jar Tower','c2c'],['Sweet Factory','boss']],3:[['Lily Pad Bridge','c1c'],['Frog Pond','c2c'],['Lookout Tower','boss']],11:[['Apple Barn','c1c'],['Fruit Market','c2c'],['Windmill','boss']],12:[['Tile Workshop','c1c'],['Mosaic Hall','c2c'],['Harbour Tower','boss']],13:[['Ticket Hut','c1c'],['Boat House','c2c'],['Grand Pier','boss']],21:[['Coin Mint','c1c'],['Lookout Hut','c2c'],['Bell Tower','boss']],22:[['Fish Stall','c1c'],['Weigh House','c2c'],['Clock Tower','boss']],23:[['Tag Shop','c1c'],['Sale Hall','c2c'],['Summit Flag','boss']]};
const hut=(roof,wall,badge)=>`<rect x="-28" y="-26" width="56" height="36" rx="4" fill="${wall}" stroke="${INK}" stroke-width="3"/><path d="M-35-24l35-22 35 22Z" fill="${roof}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${badge}`,tower=(c,t)=>`<path d="M-14 10l4-58h20l4 58Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-18-48l18-18 18 18Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${t}`;
const HOUSES={
 'Coin Mint':hut('#d99a00','#fff',`<circle cy="-7" r="9" fill="#ffcf33" stroke="${INK}" stroke-width="2.500"/>`),
 'Lookout Hut':hut('#36a9e1','#fff4e0',`<circle cy="-8" r="8" fill="#7fd3ef" stroke="${INK}" stroke-width="2.500"/>`),
 'Bell Tower':tower('#d99a00',`<path d="M-7-24q0-13 7-13t7 13l3 5h-20Z" fill="#ffcf33" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/>`),
 'Fish Stall':hut('#22b08a','#e3f4fd',`<path d="M-14-7q12-11 22 0-10 11-22 0ZM8-7l9-6v12Z" fill="#ff8a3c" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/>`),
 'Weigh House':hut('#7a5cf0','#fff',`<path d="M0-18v16M-14-14h28" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M-20-6h12l-3 6h-6ZM8-6h12l-3 6h-6Z" fill="#ffcf33" stroke="${INK}" stroke-width="2"/>`),
 'Clock Tower':tower('#22b08a',`<circle cy="-32" r="9" fill="#fff" stroke="${INK}" stroke-width="2.500"/><path d="M0-32v-6M0-32h4" stroke="${INK}" stroke-width="2.500" stroke-linecap="round"/>`),
 'Tag Shop':hut('#f2503f','#fff',`<path d="M-15-8l8-8h20v16h-20Z" fill="#ffcf33" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/>`),
 'Sale Hall':hut('#ff8a3c','#fff4e0',`<rect x="-20" y="-17" width="40" height="17" rx="4" fill="#f2503f" stroke="${INK}" stroke-width="2.500"/><text y="-4" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="13" fill="#fff">SALE</text>`),
 'Summit Flag':`<path d="M-36 10L-6-34 8-16 16-26 38 10Z" fill="#b9b2db" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-6-34v-30" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M-5-63l26 8-26 9Z" fill="#f2503f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
 'Apple Barn':hut('#f2503f','#ffd9d2',`<circle cy="-8" r="9" fill="#f2604f" stroke="${INK}" stroke-width="2.500"/>`),
 'Fruit Market':hut('#22b08a','#fff',`<circle cx="-13" cy="-5" r="6" fill="#f2604f" stroke="${INK}" stroke-width="2.500"/><circle cy="-5" r="6" fill="#ffcf33" stroke="${INK}" stroke-width="2.500"/><circle cx="13" cy="-5" r="6" fill="#8ed65f" stroke="${INK}" stroke-width="2.500"/>`),
 'Windmill':tower('#f2503f',`<path d="M0-44L-24-62M0-44L24-62M0-44L-24-26M0-44L24-26" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cy="-44" r="5" fill="#ffcf33" stroke="${INK}" stroke-width="2.500"/>`),
 'Tile Workshop':hut('#36a9e1','#e3f4fd',`<path d="M-10-18h20v20h-20ZM0-18v20M-10-8h20" fill="#ffcf33" stroke="${INK}" stroke-width="2.500"/>`),
 'Mosaic Hall':hut('#7a5cf0','#fff',`<path d="M-18-16h12v12h-12Z" fill="#ff6fa5" stroke="${INK}" stroke-width="2.500"/><path d="M-6-16h12v12h-12Z" fill="#ffcf33" stroke="${INK}" stroke-width="2.500"/><path d="M6-16h12v12h-12Z" fill="#36a9e1" stroke="${INK}" stroke-width="2.500"/>`),
 'Harbour Tower':tower('#36a9e1',`<path d="M-11-24h22M-13-4h26" stroke="#36a9e1" stroke-width="7"/>`),
 'Ticket Hut':hut('#ffcf33','#fff',`<rect x="-12" y="-14" width="24" height="12" rx="3" fill="#ff8a3c" stroke="${INK}" stroke-width="2.500"/>`),
 'Boat House':hut('#b57a4c','#e3f4fd',`<path d="M-16-8h32l-6 10h-20Z" fill="#ff8a3c" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/>`),
 'Grand Pier':`<path d="M-38 0h76M-30 0v14M-10 0v14M10 0v14M30 0v14" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-20-2v-26h40v26Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M-26-26l26-20 26 20Z" fill="#f2503f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
 'Fair Share Bakery':`<rect x="-26" y="-26" width="52" height="34" rx="4" fill="#fff4e0" stroke="${INK}" stroke-width="3"/><path d="M-32-24l32-20 32 20Z" fill="${CHOC2}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-7" y="-10" width="14" height="18" fill="${CHOC}"/>`,
 'Slice Pizzeria':`<rect x="-30" y="-28" width="60" height="38" rx="4" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M-36-24h72l-6-16h-60Z" fill="${RED}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cy="-6" r="11" fill="${CHE}" stroke="${INK}" stroke-width="3"/>`,
 'Lighthouse':`<path d="M-10 10l6-62h8l6 62Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-8-20h16M-9-2h18" stroke="${RED}" stroke-width="7"/><rect x="-8" y="-64" width="16" height="12" fill="#ffcf33" stroke="${INK}" stroke-width="3"/>`,
 'Lily Pad Bridge':`<path d="M-36 6q36-34 72 0" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M-36 6q36-34 72 0" fill="none" stroke="#b57a4c" stroke-width="5" stroke-linecap="round"/><ellipse cx="-30" cy="12" rx="12" ry="5" fill="#22b08a" stroke="${INK}" stroke-width="2.500"/><ellipse cx="30" cy="12" rx="12" ry="5" fill="#22b08a" stroke="${INK}" stroke-width="2.500"/>`,
 'Frog Pond':`<ellipse cy="0" rx="36" ry="16" fill="#7fd3ef" stroke="${INK}" stroke-width="3"/><ellipse cx="-12" cy="-2" rx="9" ry="4" fill="#22b08a" stroke="${INK}" stroke-width="2"/><g transform="translate(14 -8) scale(.5)">${FROG}</g>`,
 'Lookout Tower':`<path d="M-14 10l6-56h16l6 56Z" fill="#c79c62" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-18" y="-62" width="36" height="14" rx="3" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M-20-62l20-14 20 14Z" fill="#22b08a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
 'Candy Stall':`<rect x="-28" y="-20" width="56" height="30" rx="4" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M-34-20h68l-4-16h-60Z" fill="#ff6fa5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-20-36v16M0-36v16M20-36v16" stroke="#fff" stroke-width="7"/><circle cx="-12" cy="-4" r="6" fill="#ffcf33" stroke="${INK}" stroke-width="2.500"/><circle cx="4" cy="-4" r="6" fill="#36a9e1" stroke="${INK}" stroke-width="2.500"/>`,
 'Jar Tower':`<rect x="-20" y="-60" width="40" height="70" rx="14" fill="#ffffffd0" stroke="${INK}" stroke-width="3"/><rect x="-14" y="-70" width="28" height="12" rx="4" fill="#ff6fa5" stroke="${INK}" stroke-width="3"/>${[[-8,-40],[6,-36],[-6,-20],[8,-14],[-8,-2],[6,2]].map(([x,y],k)=>`<circle cx="${x}" cy="${y}" r="6" fill="${SWC[k]}" stroke="${INK}" stroke-width="2"/>`).join('')}`,
 'Sweet Factory':`<rect x="-32" y="-30" width="64" height="40" rx="4" fill="#ffe3ee" stroke="${INK}" stroke-width="3"/><path d="M-32-30l16-14v14l16-14v14l16-14v14" fill="#ff6fa5" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="18" y="-62" width="10" height="24" fill="#b9b2db" stroke="${INK}" stroke-width="3"/><path d="M0-56v-24" stroke="${INK}" stroke-width="3"/><circle cy="-84" r="10" fill="#ffcf33" stroke="${INK}" stroke-width="3"/><rect x="-8" y="-8" width="16" height="18" fill="${CHOC}"/>`};
function islandScreen(i){const x=byId(i);setW(wOf(x));back=mapScreen;const nx=nextStep(i);
 show(`<div class="ihead"><button data-a="0" class="backb" aria-label="Back to the map">${BACK}<span>Back</span></button><h1>${x.name}</h1><span class="ipill">${star(1,22)} ${stars(i)}/24</span></div>
 <div class="iisl"><div class="iscene" aria-hidden="true">${scene(i)}</div><ol class="itrail">${NODES.map((n,k)=>{const o=open(i,k),s=st(i,n.id),now=k===nx;return`<li class="${['l','r','m'][k%3]}"><button data-a="${k+1}" class="inode k-${n.k}${o?'':' lock'}${now?' now':''}" ${o?'':'aria-disabled="true"'} aria-label="${title(i,n)}${s?`, ${s} stars`:o?'':', locked'}">${o?kindIcon(n.k):LOCK}</button><span><b>${title(i,n)}</b>${s?stars3(s,18):o?k!==nx&&jump(i,k)?'<small class="ijump">Know this already? Jump in</small>':`<small>${k===nx?'Do this next':'Ready'}</small>`:'<small>Locked</small>'}</span></li>`}).join('')}</ol></div>`,
 [back,...NODES.map((n,k)=>()=>open(i,k)?run(i,k):bubble(`First finish "${title(i,NODES[k-1])}".`))],'iv-isl')}
function scene(i){const B=BUILD[i]||[],b=B.map(([n,id])=>st(i,id)>0),x=byId(i),ai=artOf(x);const lot=(on,body,lx,ly)=>on?`<g transform="translate(${lx} ${ly})">${body}</g>`:`<g transform="translate(${lx} ${ly})"><ellipse rx="34" ry="12" fill="none" stroke="#6fae45" stroke-width="3" stroke-dasharray="7 6"/><text y="5" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="14" fill="#4c8a2a">?</text></g>`;
 return`<svg viewBox="0 0 340 230"><path d="${blob(170,122,160,98,i)}" fill="#ffffff" opacity=".5"/><path d="${blob(170,118,148,88,i)}" fill="#ffe0a3" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="${blob(170,110,118,64,i+1)}" fill="#8ed65f"/><g transform="translate(255 175) scale(.6)" opacity=".9">${ART.EMB[ai](x.col)}</g>
 <path d="M70 150q60-50 100-20t110-30" fill="none" stroke="#f6e7c6" stroke-width="12" stroke-linecap="round"/>
 ${B.map(([nm],k)=>lot(b[k],HOUSES[nm],[95,252,175][k],[128,118,92][k])).join('')}
 <g transform="translate(40 185)"><path d="M-20 0h40l-8 12h-24Z" fill="${CHOC2}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0 0v-30l16 22Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g></svg>`}
/* ---------- the activity runner ---------- */
/* Pizza Night, the 3D mission of Pizza Island. Without 3D the four-question Boss Hunt still works */
function pizzaNight(i,k){const P=S.isl.pizza&&typeof S.isl.pizza==='object'?S.isl.pizza:(S.isl.pizza={}),n=NODES[k];if(!Array.isArray(P.deco))P.deco=[];if(!Array.isArray(P.rules))P.rules=[];
 const old=()=>run(i,k,0,0,1);if(document.body.classList.contains('no3d'))return old();
 let left=0,first=0;back=()=>{left=1;islandScreen(i)};show(`<div class="iload"><div class="iface">${blot('happy')}</div><p>Heating the oven...</p></div>`,[],'iv-act');
 import('./pizza.js').then(m=>{if(left)return;first=!done(i);m.startPizza({root,SFX,speak,blot,muteBtn,frac:F,backIcon:BACK,saved:{lv:P.lv||(S.lvl==='beg'||S.lvl==='ns'||!S.lvl?'easy':S.lvl==='adv'?'hard':'mid'),deco:[...P.deco],rule:r=>{if(!P.rules.includes(r)){P.rules.push(r);save()}}},
  onOrder:right=>record(i,1,right,'cut',1),
  done:r=>{P.n=(P.n|0)+1;P.lv=r.alone?r.lv==='easy'?'mid':'hard':r.lv;if(r.alone)P.alone=(P.alone|0)+1;if(r.two)P.two=(P.two|0)+1;if(r.deco&&!P.deco.includes(r.deco))P.deco.push(r.deco);setSt(i,n.id,r.stars);S.isl.log=[...S.isl.log,{d:today(),i,n:n.id,s:r.stars}].slice(-200);mark();if(typeof S.ms==='number')S.ms+=r.stars;save()},
  close:won=>won&&first?reward(i):islandScreen(i)})}).catch(e=>{console.warn('Pizza Night could not start, using the Boss Hunt.',e);if(!left)old()})}
function run(i,k,rev=0,mix=0,plain=0){if(i===1&&!rev&&!mix&&!plain&&NODES[k].id==='boss')return pizzaNight(i,k);const lab=typeof mix==='string'?mix:'',n=lab?{id:'logic',k:'puzzle',ch:2,t:KINDS[lab].t}:mix?{id:'mix',k:'puzzle',ch:2,t:'Catch Blot'}:NODES[k],set=lab?{items:()=>LOGIC.items(lab,labLv(lab))}:mix?{items:mixSet}:CONTENT[i][n.id];let idx=0,miss=0,clean=0,d=rev?2:n.k==='challenge'||n.k==='boss'?2:1,items=set.items(d),cur=null,boss=n.k==='boss';const N=rev?Math.min(3,set.count||items.length):set.count||items.length;
 back=()=>lab?labScreen():rev||mix?hub():islandScreen(i);
 const frame=()=>show(`<div class="ihead act"><button data-x="close" class="backb" aria-label="Stop and go back">${BACK}<span>Back</span></button><div class="iprog" role="progressbar" aria-label="Question ${idx+1} of ${N}" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${idx}"><i style="width:${idx/N*100}%"></i></div><span class="ikind">${rev?'Review':mix?n.t:KIND[n.k][0]}</span></div>
 ${boss?`<div class="ihunt" aria-label="Footprints found: ${idx} of ${N}">${[...Array(N)].map((_,q)=>`<i class="${q<idx?'on':''}"></i>`).join('')}<span class="irun" style="left:${8+(idx+1)/(N+1)*84}%">${blot(idx>=N?'oops':'happy')}</span></div>`:''}
 <div class="iwork" id="iw"></div><div class="ifoot"><div class="iside"><div class="iface">${blot('happy')}</div>${n.k==='learn'?'':'<button class="ihint" data-hint>Hint</button>'}</div><div class="italk"><p class="ibub" id="ib" aria-live="polite"></p><div class="ibtns" id="ibs"></div></div></div>`,[],`iv-act k-${n.k}`);
 root.onclick=null;
 const say_=(f,t,btns=[])=>{root.querySelector('.iface').innerHTML=blot(f);const b=root.querySelector('#ib');b.innerHTML=t;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');root.querySelector('#ibs').innerHTML=btns.map((x,q)=>`<button data-a="${q}" class="${x[2]||''}">${x[0]}</button>`).join('');bind(btns.map(x=>x[1]));cbtn=btns;speak(t)};
 let cbtn=[],hints=0;
 /* a way to think, never the answer. It costs no stars, but an answer after a hint is not counted as done alone */
 const hint=()=>{const own=cur.hint||KIND_HINTS[cur.fmt]||HINTS[`${i}.${n.ch}`]||KIND_HINTS.other;SFX.clue();cur.slip=1;say_('happy',`<b class="ihl">Hint</b> ${own[hints++%own.length]}${asked?`<small class="iasked">${asked}</small>`:''}`,cbtn)};
 const over=()=>{const h=root.querySelector('.ihint');if(h)h.hidden=true};
 /* the last thing asked stays on screen under a hint, so nobody has to remember the question */
 let asked='';const api={say:(f,t,b)=>{asked=t.replace(/<br><small>.*?<\/small>/,'');say_(f,t,b)},next:()=>next(),
  ok:(praise)=>{SFX.win();over();const p=praise||any(['Yes! Well thought.','Exactly right.','You got it.','Great thinking!']);say_('proud',p+(cur&&cur.why?' '+cur.why:''),[[idx+1<N?'Next':'Finish',next,'go']]);cur&&cur.lock&&cur.lock()},
  /* nothing was answered yet, so it is not a wrong answer */
  nudge:t=>say_('think',t+(asked?`<small class="iasked">${asked}</small>`:''),cur.again||[]),
  /* the learner fell for this mistake of Blot's */
  fool:c=>{c&&cur.fooled.add(c)},
  no:(tagged,face='think')=>{const[code,msg]=untag(tagged);api.fool(code);miss++;cur.tries=(cur.tries||0)+1;d=Math.max(1,d-1);if(cur.tries>=(cur.max||2)&&cur.reveal){SFX.sad();over();cur.reveal();say_('think',(msg?msg+' ':'')+(cur.answer||'Here is the answer.'),[[idx+1<N?'Next':'Finish',next,'go']]);cur.lock&&cur.lock();return}say_(face,(msg||'Not quite. Look again.')+(asked?`<small class="iasked">${asked}</small>`:''),cur.again||[])},
  btns:b=>{cbtn=b;root.querySelector('#ibs').innerHTML=b.map((x,q)=>`<button data-a="${q}" class="${x[2]||''}">${x[0]}</button>`).join('');bind(b.map(x=>x[1]))},
  work:()=>root.querySelector('#iw')};
 const next=()=>{const first=!cur.tries&&!cur.slip;if(n.k!=='learn'){mistakes(cur.codes||[],cur.fooled,first);if(!mix)record(i,n.ch,first,cur.fmt,rev||n.k==='challenge');else if(cur.sk)record(cur.sk[0],cur.sk[1],first,cur.fmt,1)}if(mix&&first)clean++;if(first&&n.k!=='learn')d=Math.min(3,d+1);idx++;if(idx>=N)return finish();if(set.count){items=set.items(d)}mount()};
 const mount=()=>{frame();root.querySelector('[data-x=close]').onclick=()=>{SFX.tap();back()};{const h=root.querySelector('[data-hint]');if(h)h.onclick=hint;hints=0}cur=(set.count?items[idx%items.length]:items[idx]);if(typeof cur==='function')cur=cur(d);cur.tries=0;cur.slip=0;cur.fooled=new Set;cur.mount(api);window.__icur=cur};
 const finish=()=>{if(lab){const lv=labLv(lab),o=S.isl.logic[lab]||{lv:1,n:0,best:0},up=clean>=2&&lv<TOP&&(o.lv||1)===lv;S.isl.logic[lab]={lv:Math.max(o.lv||1,up?lv+1:lv),n:(o.n|0)+1,best:Math.max(o.best|0,(lv-1)*10+clean)};mark();save();SFX.win();
  show(`<div class="idone"><div class="ibig">${blot(clean>=2?'oops':'happy')}</div><h2>${up?`Level ${lv+1} unlocked!`:`${clean} of ${N} without help`}</h2><p>${up?`You solved ${clean} of ${N} without help. The next ones are trickier.`:clean===N?'Perfect thinking. Blot is taking notes!':clean>=2?'Strong thinking!':'Hard ones! Solve 2 without help to move up. Going slowly is not a mistake.'}</p><div class="irow"><button data-a="0" class="go">${up?`Play level ${lv+1}`:'Another round'}</button><button data-a="1">Logic Lab</button></div></div>`,[()=>{if(up)labPick[lab]=lv+1;run(0,0,0,lab)},labScreen],'iv-done');return}
  if(mix){mark();SFX.win();const o=S.isl.mix||{n:0,best:0};S.isl.mix={n:o.n+1,best:Math.max(o.best,clean)};save();show(`<div class="idone"><div class="ibig">${blot(clean>=4?'oops':'happy')}</div><h2>${clean} of 5 first time</h2><p>${clean===5?'Perfect. Blot could not trick you once!':clean>=3?'Sharp eyes. He only got away with a few.':'Blot was tricky today. Reading every line slowly is the secret.'}</p><div class="irow"><button data-a="0" class="go">Another 5</button><button data-a="1">All topics</button></div></div>`,[()=>run(0,0,0,1),hub],'iv-done');return}
  if(rev){mark();SFX.win();const sk=skill(`${i}.${n.ch}`);show(`<div class="idone"><div class="ibig">${blot('proud')}</div><h2>Review done</h2><p>${CHAP[i][n.ch].replace(/^./,m=>m.toUpperCase())}: ${sk==='review'?'a few slips. Blot will bring it back in a day or two.':miss?'good refresh.':'all right first time!'}</p>${meter(`${i}.${n.ch}`)}<div class="irow"><button data-a="0" class="go">Continue</button></div></div>`,[hub],'iv-done');return}
  const s=n.k==='learn'?3:miss===0?3:miss<=2?2:1;const was=stars(i);setSt(i,n.id,s);S.isl.log=[...S.isl.log,{d:today(),i,n:n.id,s}].slice(-200);mark();if(typeof S.ms==='number'){S.ms+=s;save()}
  if(boss)return reward(i);
  const built=(BUILD[i]||[]).find(([,id])=>id===n.id);SFX.win();
  show(`<div class="idone"><div class="ibig">${blot('proud')}</div><h2>${title(i,n)}</h2>${stars3(s,48)}<p>${s===3?'Perfect!':s===2?'Great work!':'Done! Try again later for 3 stars.'}</p>${n.ch<2&&n.k!=='learn'?meter(`${i}.${n.ch}`):''}${built?`<div class="inew">New on ${byId(i).name}: <b>${built[0]}</b></div>`:''}<div class="irow"><button data-a="0" class="go">Continue</button>${s<3&&n.k!=='learn'?'<button data-a="1">Try again</button>':''}</div></div>`,[()=>islandScreen(i),()=>run(i,k)],'iv-done');speak(title(i,n)+' complete')};
 mount()}
/* how well this idea is understood, shown after a stop: four steps, and what helps next */
const LEVELS=['started','practising','improving','understood'],LEVEL_KID={started:'Just started',practising:'Practising',improving:'Getting stronger',understood:'Understood',review:'Needs another look'};
const NEXT_KID={'more practice':'A bit more practice will do it.','the same again on another day':'Come back tomorrow and show it again.','a Challenge stop':'Try the Challenge stop next.','a different kind of puzzle':'Try it in a different kind of puzzle.','a short review':'Blot will ask you again soon.'};
function meter(k){const x=describe(S.isl.ev[k]),at=x.level==='review'?2:LEVELS.indexOf(x.level);return at<0?'':`<div class="imeter"><b>${chapName(k).replace(/ \(.*/,'')}</b><span class="imbar" role="img" aria-label="${LEVEL_KID[x.level]}, step ${at+1} of 4">${LEVELS.map((_,q)=>`<i class="${q<=at?'on':''}"></i>`).join('')}</span><span>${LEVEL_KID[x.level]}${x.level==='understood'?'!':'. '+(NEXT_KID[x.next]||'')}</span></div>`}
/* which chapter of an island each of Blot's mistakes belongs to, so a mixed round counts towards the right skill */
const MIX_CH={1:{M1:0,M4:1},2:{M4:0,M5:1,M6:1},3:{M7:0,M2:1},11:{T3:0,T2:1},12:{T5:0,T7:1},13:{T6:0,M19:1},21:{D2:0,D1:1},22:{D3:0,D4:1,D5:1},23:{P2:1}};
/* Catch Blot: only the puzzles where he shows his thinking, from islands that are open */
function mixSet(){const got=[],seen=new Set;const from=x=>{for(const id of ['c1c','c2c','boss','pz'])for(const it of CONTENT[x.id][id].items(2))if(it&&(it.fmt==='think'||it.fmt==='wrong')){const ch=id==='c1c'?0:id==='c2c'?1:MIX_CH[x.id]?.[it.codes?.[0]];if(ch===undefined)continue;it.sk=[x.id,ch];const k=it.fmt+(it.lines?it.lines.join('|'):it.why);if(!seen.has(k)){seen.add(k);got.push(it)}}};
 const L=ISLANDS.filter(x=>x.built);L.filter(x=>isOpen(artOf(x))).forEach(from);if(got.length<7)L.filter(x=>!isOpen(artOf(x))).forEach(from);
 const w=shuf(got.filter(x=>x.fmt==='wrong')),t=shuf(got.filter(x=>x.fmt==='think'));return shuf([...w.slice(0,3),...t.slice(0,2),...w.slice(3),...t.slice(2)].slice(0,5))}
/* ---------- the Logic Lab ---------- */
if(!S.isl.logic||typeof S.isl.logic!=='object')S.isl.logic={};
const labPick={},labLv=k=>{const top=Math.min(TOP,S.isl.logic[k]?.lv||1);return Math.min(labPick[k]||top,top)};
function labScreen(){back=hub;const K=Object.keys(KINDS);
 show(`<div class="ihead"><button data-a="0" class="backb" aria-label="Back to all topics">${BACK}<span>Back</span></button><h1>Logic Lab</h1></div>
 <div class="hub lab"><div class="labtop"><span class="hblot">${blot('proud')}</span><p>Nothing to remember here, only thinking. I have a go at every puzzle too. <b>Check my thinking!</b></p></div>
 <div class="labgrid">${K.map((k,q)=>{const top=Math.min(TOP,S.isl.logic[k]?.lv||1),now=labLv(k);return`<section class="labcard" style="--c:${KINDS[k].col}"><button class="labgo" data-a="${q+1}"><span class="labart">${LOGIC.art[k]()}</span><b>${KINDS[k].t}</b><small>${KINDS[k].sub}</small></button><div class="lablv" role="group" aria-label="${KINDS[k].t} level">${[...Array(TOP)].map((_,l)=>`<button data-lv="${k}.${l+1}" class="${now===l+1?'on':''}" ${l+1>top?'disabled':''} aria-label="Level ${l+1}${l+1>top?', locked':''}" aria-pressed="${now===l+1}">${l+1>top?LOCK:l+1}</button>`).join('')}</div></section>`}).join('')}</div>
 <p class="hsoon">${ROUND} puzzles a round, always new. Solve 2 without help to open the next level.</p></div>`,[back,...K.map(k=>()=>run(0,0,0,k))],'iv-hub iv-lab');
 root.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{const[k,l]=b.dataset.lv.split('.');SFX.tap();labPick[k]=+l;run(0,0,0,k)})}
const PET={
 seal:{name:'Penny the seal',svg:`<svg viewBox="0 0 120 120" width="120" height="120" aria-label="Penny the seal"><path d="M34 104q-8-60 26-78 34 18 26 78Z" fill="#8fa3b8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M36 84L14 96M84 84l22 12" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><circle cx="48" cy="52" r="5" fill="${INK}"/><circle cx="72" cy="52" r="5" fill="${INK}"/><ellipse cx="60" cy="66" rx="15" ry="10" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="60" cy="61" r="4" fill="${INK}"/></svg>`},
 owl:{name:'Tag the owl',svg:`<svg viewBox="0 0 120 120" width="120" height="120" aria-label="Tag the owl"><path d="M26 30l14 10h40l14-10v48q0 28-34 28t-34-28Z" fill="#b57a4c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="45" cy="56" r="14" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="75" cy="56" r="14" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="45" cy="56" r="5" fill="${INK}"/><circle cx="75" cy="56" r="5" fill="${INK}"/><path d="M54 68h12l-6 10Z" fill="#ffcf33" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/></svg>`},
 goat:{name:'Peak the goat',svg:`<svg viewBox="0 0 120 120" width="120" height="120" aria-label="Peak the goat"><path d="M42 34Q30 10 16 22M78 34q12-24 26-12" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M38 36q22-12 44 0l-6 46q-16 16-32 0Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M38 46L20 54M82 46l18 8" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><circle cx="50" cy="54" r="5" fill="${INK}"/><circle cx="70" cy="54" r="5" fill="${INK}"/><path d="M54 76h12" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M54 90l6 16 6-16Z" fill="#e4e0f5" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`},
 bee:{name:'Zip the bee',svg:`<svg viewBox="0 0 120 120" width="120" height="120" aria-label="Zip the bee"><ellipse cx="44" cy="36" rx="16" ry="22" fill="#e3f4fd" stroke="${INK}" stroke-width="4" transform="rotate(-24 44 36)"/><ellipse cx="74" cy="36" rx="16" ry="22" fill="#e3f4fd" stroke="${INK}" stroke-width="4" transform="rotate(24 74 36)"/><ellipse cx="60" cy="72" rx="38" ry="28" fill="#ffcf33" stroke="${INK}" stroke-width="5"/><path d="M58 45v54M76 49v46" stroke="${INK}" stroke-width="9"/><circle cx="36" cy="68" r="5" fill="${INK}"/><path d="M30 80q6 6 12 1" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`},
 crab:{name:'Nip the crab',svg:`<svg viewBox="0 0 120 120" width="120" height="120" aria-label="Nip the crab"><path d="M30 60q-22-4-16-28M90 60q22-4 16-28M34 84l-16 14M86 84l16 14M44 90l-8 16M76 90l8 16" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="14" cy="28" r="11" fill="#f2503f" stroke="${INK}" stroke-width="4"/><circle cx="106" cy="28" r="11" fill="#f2503f" stroke="${INK}" stroke-width="4"/><ellipse cx="60" cy="72" rx="36" ry="25" fill="#f2503f" stroke="${INK}" stroke-width="5"/><circle cx="48" cy="46" r="8" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="72" cy="46" r="8" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="48" cy="46" r="3" fill="${INK}"/><circle cx="72" cy="46" r="3" fill="${INK}"/><path d="M50 78q10 8 20 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`},
 gull:{name:'Skip the gull',svg:`<svg viewBox="0 0 120 120" width="120" height="120" aria-label="Skip the gull"><ellipse cx="60" cy="74" rx="34" ry="26" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="76" cy="42" r="20" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M94 40l18 6-18 6Z" fill="#ff8a3c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="82" cy="38" r="4" fill="${INK}"/><path d="M28 68q22-10 40 6-20 18-46 6Z" fill="#b9b2db" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M52 98v12M68 98v12" stroke="#ff8a3c" stroke-width="5" stroke-linecap="round"/></svg>`},
 parrot:{name:'Pip the parrot',svg:`<svg viewBox="0 0 120 120" width="120" height="120" aria-label="Pip the parrot"><path d="M60 104q-30-6-30-44q0-34 30-40q30 6 30 40q0 38-30 44Z" fill="#22b08a" stroke="${INK}" stroke-width="5"/><path d="M60 104q-14-24 0-50q14 26 0 50Z" fill="#ffcf33" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="44" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="51" cy="45" r="3" fill="${INK}"/><path d="M68 40q18 2 16 18l-14-8Z" fill="${RED}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`},
 frog:{name:'Hop the frog',svg:`<svg viewBox="-60 -60 120 120" width="120" height="120" aria-label="Hop the frog"><g transform="scale(1.900)">${FROG}</g></svg>`},
 cat:{name:'Coco the cat',svg:`<svg viewBox="0 0 120 120" width="120" height="120" aria-label="Coco the cat"><path d="M30 46l4-28 18 16h16l18-16 4 28" fill="#ff8a3c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="60" cy="68" rx="34" ry="32" fill="#ff8a3c" stroke="${INK}" stroke-width="5"/><circle cx="47" cy="62" r="6" fill="${INK}"/><circle cx="73" cy="62" r="6" fill="${INK}"/><circle cx="49" cy="60" r="2" fill="#fff"/><circle cx="75" cy="60" r="2" fill="#fff"/><path d="M56 74h8l-4 5Z" fill="#ff6fa5" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><path d="M60 79q-6 8-12 4M60 79q6 8 12 4M30 72h14M30 80l14-3M90 72h-14M90 80l-14-3" stroke="${INK}" stroke-width="2.500" fill="none" stroke-linecap="round"/></svg>`}};
const PRIZE={
 key:{name:'boat key',svg:`<svg viewBox="0 0 120 120" width="120" height="120" aria-label="A golden key"><circle cx="40" cy="60" r="24" fill="#ffcf33" stroke="${INK}" stroke-width="5"/><circle cx="40" cy="60" r="9" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M62 60h48M96 60v16M84 60v12" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M62 60h48M96 60v16M84 60v12" stroke="#ffcf33" stroke-width="5" stroke-linecap="round"/></svg>`},
 glass:{name:'spyglass',svg:`<svg viewBox="0 0 120 120" width="120" height="120" aria-label="A spyglass"><path d="M18 80l60-44" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="M18 80l60-44" stroke="#ffcf33" stroke-width="18" stroke-linecap="round"/><path d="M46 60l16-12" stroke="#b57a4c" stroke-width="20"/><circle cx="86" cy="30" r="16" fill="#7fd3ef" stroke="${INK}" stroke-width="5"/></svg>`},
 sail:{name:'striped sail',svg:`<svg viewBox="0 0 120 120" width="120" height="120" aria-label="A striped sail"><path d="M60 10v96" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M64 14q40 30 34 80H64Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M66 38h26M66 62h32" stroke="#ff6fa5" stroke-width="10"/><path d="M56 30q-30 30-26 64h26Z" fill="#ffe3ee" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></svg>`}};
const REWARD={1:{pet:'parrot',prize:'key',line:'He gives back the <b>boat key</b>, and a new friend joins you.'},2:{pet:'cat',prize:'sail',line:'He hands over a <b>striped sail</b> for your boat, and a new friend joins you.'},3:{pet:'frog',prize:'glass',line:'He hands over a <b>spyglass</b>, so you can see the next islands, and Hop joins your crew.'},
 11:{pet:'bee',prize:'key',line:'He gives back the <b>orchard key</b>, and a new friend joins you.'},12:{pet:'crab',prize:'sail',line:'He hands over a <b>striped sail</b>, and a new friend joins you.'},13:{pet:'gull',prize:'glass',line:'He hands over a <b>spyglass</b>, and a new friend joins you.'},
 21:{pet:'seal',prize:'key',line:'He gives back the <b>treasure key</b>, and a new friend joins you.'},22:{pet:'owl',prize:'sail',line:'He hands over a <b>striped sail</b>, and a new friend joins you.'},23:{pet:'goat',prize:'glass',line:'He hands over a <b>spyglass</b>, and a new friend joins you.'}};
function reward(i){const W_=inW(wOf(byId(i))),nx=W_[W_.indexOf(byId(i))+1],R=REWARD[i],pet=PET[R.pet],pz=PRIZE[R.prize];if(!S.isl.got.includes(R.pet))S.isl.got.push(R.pet);save();SFX.win();
 show(`<div class="idone big"><div class="iconf" aria-hidden="true">${[...Array(24)].map((_,q)=>`<i style="--x:${rnd(-48,48)}vw;--r:${ri(0,360)}deg;--d:${(q%8)*.08}s;background:${['#ffcf33','#f2503f','#36a9e1','#22b08a','#7a5cf0'][q%5]}"></i>`).join('')}</div><h2>You caught Blot!</h2><p>${R.line}</p>
 <div class="iprize">${pz.svg}${pet.svg}</div>
 <p class="inew">${pet.name} joined your crew.${S.isl.got.length>1?` Your crew: ${S.isl.got.map(k=>PET[k]?.name.split(' ')[0]).filter(Boolean).join(', ')}.`:''}</p>${nx?`<p class="ismall">${nx.built?needsPlus(nx.id)?`Next stop: <b>${nx.name}</b>, with MathBlot Plus.`:`Next stop: <b>${nx.name}</b>. Its boat is waiting.`:`Next stop: <b>${nx.name}</b>. It opens in a coming update, so you will be the first to sail there.`}</p>`:''}${nx&&nx.built&&needsPlus(nx.id)?'<button data-a="1" class="go">See MathBlot Plus</button><button data-a="0" class="ilink">Back to the map</button>':'<button data-a="0" class="go">Back to the map</button>'}</div>`,[mapScreen,()=>plusScreen(nx.id)],'iv-done');speak('You caught Blot! Island complete.')}
/* ---------- MathBlot Plus: what a family pays for ---------- */
/* The paid plan is hidden for now: everything is open to everyone. Set PAID_PLAN to 1 to bring it back, with its screen below.
   Before that: put the plans back on the homepage (docs/paid-plan.md) and update terms.html */
const needsPlus=id=>!!PAID_PLAN&&!!byId(id)?.plus&&!S.plus;
const TICK='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#22b08a"/><path d="M7 12.500l3.200 3.200L17 9" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function plusScreen(nextId){const nx=byId(nextId);back=mapScreen;
 show(`<div class="ihead"><button data-a="0" class="backb" aria-label="Back to the map">${BACK}<span>Back</span></button><h1>MathBlot Plus</h1></div>
 <div class="iplus"><div class="iplus-hero"><div class="iplus-blot">${blot('happy')}</div><div><h2>${nx?`${nx.name} is a Plus island.`:'MathBlot Plus'}</h2><p><b>It's free right now.</b> MathBlot is in early access and payments are not switched on, so you can open every island today.</p></div></div>
 <ul class="iplus-list">
  <li>${TICK}<span><b>Every island in every topic.</b> Open now: Frog Path, Tile Harbour, Ferry Point, Market Quay and Percent Peak.</span></li>
  <li>${TICK}<span><b>New topics as they open.</b> Patterns and sequences are being built next.</span></li>
  <li>${TICK}<span><b>Always free, Plus or not:</b> the parent report, the level check, Catch Blot, up to 4 learners, and the first islands of each topic.</span></li>
 </ul>
 <button class="iplus-go" data-a="1">Open it free</button>
 <p class="iplus-small">No card, no trial, nothing to cancel. Planned price later: $49 a year or $6.99 a month for the whole family. We will ask you first.</p>
 <button class="ilink" data-a="0">Not now</button></div>`,
 [mapScreen,()=>earlyAccess(nextId)],'iv-plus');speak('MathBlot Plus')}
/* payments are not live yet: early testers get Plus free, and we say so plainly */
function earlyAccess(nextId){S.plus={early:1,since:today()};save();SFX.win();
 show(`<div class="idone"><div class="ibig">${blot('proud')}</div><h2>You're an early sailor!</h2><p>Payments aren't open yet. While MathBlot is being tested, Plus is <b>free for you</b>. We'll tell you before anything changes.</p><button data-a="0" class="go">Sail on</button></div>`,[()=>{const x=byId(nextId);x&&isOpenId(nextId)?islandScreen(nextId):mapScreen()}],'iv-done')}
const isOpenId=id=>isOpen(ISLANDS.findIndex(x=>x.id===id));
/* ---------- item types ---------- */
/* choose one picture or answer */
/* never show the same answer twice: drop a wrong option that reads exactly like the right one or an earlier one */
function uniq(opts){const seen=new Set(opts.filter(x=>x.ok).map(x=>x.t)),out=[];for(const x of opts){if(x.ok){out.push(x);continue}if(seen.has(x.t))continue;seen.add(x.t);out.push(x)}return out}
function pick(right,cands,n=2){const out=[right],seen=new Set([right.t]);for(const c of cands){if(!c||seen.has(c.t))continue;seen.add(c.t);out.push(c);if(out.length>n)break}return shuf(out)}
function choice(o){o.opts=uniq(o.opts);return{fmt:'choice',codes:codesIn(o.opts.filter(x=>!x.ok).map(x=>x.m)),opts:o.opts,why:o.why,answer:o.answer,mount(api){const w=api.work();w.innerHTML=`${o.pic||''}<div class="ichoices${o.big?' big':''}${o.wide?' wide':''}">${o.opts.map((x,q)=>`<button class="ich" data-c="${q}">${x.t}</button>`).join('')}</div>`;api.say(o.face||'happy',o.q);
 this.lock=()=>w.querySelectorAll('.ich').forEach(b=>b.disabled=true);this.reveal=()=>w.querySelectorAll('.ich').forEach((b,q)=>{b.disabled=true;if(o.opts[q].ok)b.classList.add('yes')});
 this.auto=()=>w.querySelectorAll('.ich')[o.opts.findIndex(x=>x.ok)].click();
 w.onclick=e=>{const b=e.target.closest('.ich');if(!b||b.disabled)return;SFX.tap();const x=o.opts[+b.dataset.c];if(x.ok){b.classList.add('yes');w.querySelector('.isee')?.remove();api.ok()}else{b.classList.add('no');b.disabled=true;if(x.see){let e=w.querySelector('.isee');if(!e){e=document.createElement('div');e.className='isee';w.querySelector('.ichoices').before(e)}e.innerHTML=`<b>Let's look closer</b>${x.see}`}api.no(x.m)}}}}}
/* tap parts to colour them, then check */
function colour(o){return{fmt:'colour',why:o.why,answer:o.answer,mount(api){const w=api.work(),sel=new Set;const draw=()=>{w.innerHTML=(o.kind==='pizza'?pizza(o.w,{tap:1,sel}):bar(o.w,{tap:1,sel,choc:1}))+`<p class="icount">${sel.size} of ${o.w.length} coloured</p>`};draw();api.say('happy',o.q,[]);
 const chk=()=>{const r=o.test(sel);r===true?api.ok():sel.size?api.no(r):api.nudge(r)};api.btns([['Check',chk,'go']]);this.again=[['Check',chk,'go']];
 let lk=0;this.lock=()=>{lk=1};this.reveal=()=>{sel.clear();o.show.forEach(q=>sel.add(q));lk=1;draw()};
 this.auto=()=>{sel.clear();o.show.forEach(q=>sel.add(q));draw();chk()};
 w.onclick=e=>{const p=e.target.closest('[data-p]');if(!p||lk)return;SFX.tap();const q=+p.dataset.p;sel.has(q)?sel.delete(q):sel.add(q);draw()}}}}
/* place knife cuts on a 12-unit chocolate bar */
function cuts(n,ask){return{fmt:'cuts',why:`Every piece is ${12/n} squares long, so all ${n} pieces are equal.`,answer:`Cut every ${12/n} squares.`,mount(api){const w=api.work(),cut=new Set;let lk=0;
 const draw=()=>{let s='';for(let q=0;q<12;q++)s+=`<rect x="${10+q*50}" y="20" width="50" height="80" fill="${CHOC2}" stroke="${CHOC}" stroke-width="2"/>`;s+=`<rect x="10" y="20" width="600" height="80" fill="none" stroke="${INK}" stroke-width="4"/>`;
  for(let q=1;q<12;q++){const x=10+q*50,on=cut.has(q);s+=`<g data-k="${q}" class="tp"><rect x="${x-18}" y="0" width="36" height="120" fill="transparent"/><path d="M${x} 8v104" stroke="${on?RED:'#fff'}" stroke-width="${on?7:3}" stroke-dasharray="${on?'none':'6 6'}" stroke-linecap="round"/></g>`}
  const pcs=cut.size+1;w.innerHTML=`<svg viewBox="0 0 620 120" class="ipic" role="img" aria-label="Chocolate bar with 12 squares and ${cut.size} cuts">${s}</svg><p class="icount">${pcs} piece${pcs>1?'s':''}</p>`};draw();
 api.say('happy',ask||`Cut the chocolate into <b>${n} equal pieces</b>. Tap the lines to place your knife.`,[]);
 const chk=()=>{const pcs=cut.size+1;if(!cut.size)return api.nudge('Tap the dotted lines to place your knife first.');if(pcs!==n)return api.no(`You made ${pcs} piece${pcs>1?'s':''}. We need ${n}.`);const ok=[...cut].every(q=>q%(12/n)===0);ok?api.ok():api.no('You have the right number, but some pieces are bigger. Count the squares in each piece.')};
 api.btns([['Check',chk,'go']]);this.again=[['Check',chk,'go']];this.lock=()=>{lk=1};this.reveal=()=>{cut.clear();for(let q=12/n;q<12;q+=12/n)cut.add(q);lk=1;draw()};
 this.auto=()=>{cut.clear();for(let q=12/n;q<12;q+=12/n)cut.add(q);draw();chk()};
 w.onclick=e=>{const g=e.target.closest('[data-k]');if(!g||lk)return;SFX.tap();const q=+g.dataset.k;cut.has(q)?cut.delete(q):cut.add(q);draw()}}}}
/* select every picture that fits, then check */
function pickAll(o){return{fmt:'pickAll',codes:codesIn(o.opts.filter(x=>!x.ok).map(x=>x.m)),why:o.why,answer:o.answer,mount(api){const w=api.work(),sel=new Set;let lk=0;const draw=()=>{w.innerHTML=`<div class="ichoices pick">${o.opts.map((x,q)=>`<button class="ich${sel.has(q)?' on':''}" data-c="${q}" aria-pressed="${sel.has(q)}">${x.t}</button>`).join('')}</div>`};draw();api.say('happy',o.q,[]);
 const chk=()=>{if(!sel.size)return api.nudge('Tap the ones that fit first.');const bad=o.opts.findIndex((x,q)=>!!x.ok!==sel.has(q));if(bad<0)return api.ok();const x=o.opts[bad];api.no(sel.has(bad)?(x.m||'One of your choices is not right. Look again.'):'You missed one. Look carefully at every cake.')};
 api.btns([['Check',chk,'go']]);this.again=[['Check',chk,'go']];this.lock=()=>{lk=1};this.reveal=()=>{sel.clear();o.opts.forEach((x,q)=>x.ok&&sel.add(q));lk=1;draw()};
 this.auto=()=>{sel.clear();o.opts.forEach((x,q)=>x.ok&&sel.add(q));draw();chk()};
 w.onclick=e=>{const b=e.target.closest('.ich');if(!b||lk)return;SFX.tap();const q=+b.dataset.c;sel.has(q)?sel.delete(q):sel.add(q);draw()}}}}
/* tap single sweets to pick a fraction of them */
function tapSet(a,b,u,o={}){const N=b*u,want=a*u;return{fmt:'tapSet',codes:[...(a>1?['M6']:[]),...(b!==want&&!(a>1&&b===u)?['F1']:[])],why:`${N} sweets in ${b} equal groups is ${u} in each. ${F(a,b)} is ${a} group${a>1?'s':''}: ${want} sweets.`,answer:`Pick ${want} sweets.`,mount(api){const w=api.work(),sel=new Set;let lk=0;
 const draw=(g)=>{w.innerHTML=sweets(N,{g:g?b:(o.jars?b:0),tap:!lk,sel,hi:g?a:0})+`<p class="icount">${sel.size} picked</p>`};draw();
 api.say('happy',`Tap <b>${F(a,b)}</b> of the ${N} sweets.${o.jars?'':' Think about sharing them into groups first!'}`,[]);
 const chk=()=>{if(!sel.size)return api.nudge('Tap the sweets you want to pick.');if(sel.size===want)return api.ok();
  api.no(sel.size===u&&a>1?`@M6 That's one group of ${u}. ${F(a,b)} means <b>${a}</b> groups.`:sel.size===b?`@F1 ${b} is the number of groups. How many sweets are in each group?`:`Share ${N} into ${b} equal groups: ${u} in each. ${F(a,b)} is ${a} group${a>1?'s':''}. You picked ${sel.size}.`)};
 api.btns([['Check',chk,'go']]);this.again=[['Check',chk,'go']];this.lock=()=>{lk=1;draw(1)};this.reveal=()=>{sel.clear();for(let q=0;q<want;q++)sel.add(q);lk=1;draw(1)};
 this.auto=()=>{sel.clear();for(let q=0;q<want;q++)sel.add(q);chk()};
 w.onclick=e=>{const p=e.target.closest('[data-p]');if(!p||lk)return;SFX.tap();const q=+p.dataset.p;sel.has(q)?sel.delete(q):sel.add(q);draw()}}}}
/* lay copies of a piece along a bar to find what fraction it is */
function fits(k,o={}){return{fmt:'fits',why:`${k} pieces fill the bar, so one piece is ${F(1,k)}.`,answer:`${k} pieces fill the bar: it is ${F(1,k)}.`,mount(api){const w=api.work();let c=1,lk=0;
 const draw=()=>{let s=`<rect x="10" y="20" width="600" height="70" fill="#fff" stroke="${INK}" stroke-width="4" stroke-dasharray="10 8"/>`;for(let q=0;q<c;q++){const x=10+q*600/k,wd=Math.min(600/k,610-x);s+=`<rect x="${x}" y="20" width="${wd}" height="70" fill="${q?'#ffb3c7':RED}" stroke="${INK}" stroke-width="4"/>`}
  w.innerHTML=`<svg viewBox="0 0 620 110" class="ipic" role="img" aria-label="${c} pieces laid on the bar">${s}</svg><div class="irow"><button class="ilay" ${lk||c>=k?'disabled':''}>Lay another piece</button><button class="ilay ghost" ${lk?'disabled':''}>Start again</button></div><p class="icount">${c} piece${c>1?'s':''} laid</p>`;
  w.querySelector('.ilay').onclick=()=>{if(c<k){c++;SFX.drop();draw();if(c===k)api.say('think','It fits exactly! So what fraction is one red piece?',opts)}};w.querySelector('.ghost').onclick=()=>{c=1;SFX.tap();draw()}};
 const opts=shuf([[F(1,k),()=>api.ok(),'iopt'],[F(1,k+1),()=>api.no(c===k?`Count the pieces that fill the bar: ${k}.`:'Lay more pieces first and count them.'),'iopt'],[F(k,1),()=>api.no('The bottom number tells how many equal pieces make the whole bar.'),'iopt']]);
 this.auto=()=>{for(let q=c;q<k;q++)w.querySelector('.ilay').click();opts.find(x=>x[0]===F(1,k))[1]()};
 draw();api.say('happy',o.q||'The red piece is part of the bar. <b>Lay copies</b> to see how many fit, then choose.',opts);this.again=opts;this.lock=()=>{lk=1;draw()};this.reveal=()=>{c=k;lk=1;draw()}}}}
/* think first: you answer, then Blot gives his answer and reason, then you decide who is right and why */
function think(o){return{fmt:'think',codes:o.code?[o.code]:[],answer:o.answer,why:o.why,mount(api){const w=api.work();w.innerHTML=o.pic;let mine=-1,first=true;const me=this;
 const opts=o.opts.map((x,q)=>[x,()=>{mine=q;reveal()},'iopt']);api.say('think',`${o.q}<br><small>Your turn first. I'm not looking!</small>`,opts);
 const reveal=()=>{const B=o.blot,meOk=mine===o.ok,bOk=B===o.ok;if(!meOk){first=false;me.slip=1}if(mine===B&&!bOk)api.fool(o.code);
  const why=(tail)=>api.say('think',`Why? ${tail}`,shuf(o.reasons.map((r,q)=>[r,()=>{if(q===0){first?api.ok('You thought it through!'):api.ok('Now you can explain it.')}else{api.no('That is not the reason. Look at the picture again.')}}])));
  const line=`You said <b>${o.opts[mine]}</b>. I say <b>${o.opts[B]}</b> ${o.because}.`;
  if(meOk&&bOk)return api.say('happy',`${line} We agree!`,[['Tell me why',()=>why('Pick the best reason.'),'go']]);
  if(meOk)return api.say('proud',`${line} Who is right?`,[['Me',()=>why(`Tell me why I'm wrong.`),'iopt'],['Blot',()=>{api.fool(o.code);api.no('Are you sure? Check his reason with the picture.')},'iopt']]);
  if(bOk)return api.say('think',`${line} Who is right?`,[['Me',()=>api.no('Check again with the picture.'),'iopt'],['Blot',()=>{first=false;why('Smart change of mind. Why is Blot right?')},'iopt']]);
  api.say('oops',mine===B?`We both said <b>${o.opts[B]}</b> ${o.because}. Hmm, are we right?`:`${line} Hmm, maybe we are both wrong.`,[['Look again',()=>{api.say('think',o.hint,o.opts.map((x,q)=>[x,()=>q===o.ok?why('Good. Now, why?'):api.no('Not yet.'),'iopt']))},'go']])};
 this.auto=()=>{const c=t=>{const b=[...root.querySelectorAll('#ibs button')].find(x=>x.innerHTML===t);b&&b.click()};c(o.opts[o.ok]);c('Tell me why');c('Me');c(o.reasons[0])};
 this.lock=()=>{};this.reveal=()=>{w.innerHTML=o.pic+(o.after||'')}}}}
/* the shared-pizza puzzle: cut two pizzas so everyone gets an equal share */
const SHARE={3:[3,F(2,3),'2 thirds'],4:[2,'Half','1 half'],6:[3,F(1,3),'1 third'],8:[4,F(1,4),'1 quarter']};
function share(f=4){const[cut,part]=SHARE[f],each=2*cut/f;return{fmt:'share',friends:f,why:`Cut both pizzas into ${cut}: ${2*cut} slices for ${f} friends is ${each} each. ${part} of a pizza.`,answer:`Cut both pizzas into ${cut}. Each friend gets ${each} slice${each>1?'s':''}.`,mount(api){const w=api.work(),C=[1,2,3,4,6];let a=0,b=0,lk=0;
 const draw=()=>{const na=C[a],nb=C[b];w.innerHTML=`<div class="ipair"><button class="ipz" data-z="0" aria-label="Pizza 1, ${na} slices">${pizza(even(na))}<small>${na} slice${na>1?'s':''}</small></button><button class="ipz" data-z="1" aria-label="Pizza 2, ${nb} slices">${pizza(even(nb))}<small>${nb} slice${nb>1?'s':''}</small></button></div><p class="icount">Tap a pizza to cut it. ${f} friends are hungry!</p>`};
 draw();api.say('happy',`Share <b>2 pizzas</b> fairly between <b>${f} friends</b>. Tap the pizzas to cut them, then press Share.`,[]);
 const opts=shuf([[3,F(2,3)],[4,'Half'],[6,F(1,3)],[8,F(1,4)]]).filter((x,q,A)=>x[0]===f||A.filter(y=>y[0]!==f).indexOf(x)<2);
 const go=()=>{const na=C[a],nb=C[b];if(na!==nb)return api.no('Some slices are bigger than others, so the shares will not be fair. Cut both pizzas the same way.');if((na+nb)%f)return api.no(`${na+nb} slice${na+nb>1?'s':''} can't be shared equally by ${f} friends. Try different cuts.`);lk=1;const n=(na+nb)/f;
  api.say('happy',`Fair! Each friend gets ${n} slice${n>1?'s':''}, and each pizza has ${na}. How much of a pizza is that?`,opts.map(([k,t])=>[t,()=>k===f?api.ok():api.no(`Each friend gets ${n} of the ${na} slices in a pizza. Look at the slices.`),'iopt']))};
 api.btns([['Share!',go,'go']]);this.again=[['Share!',go,'go']];this.lock=()=>{lk=1};this.reveal=()=>{a=b=C.indexOf(cut);lk=1;draw()};
 this.auto=()=>{a=b=C.indexOf(cut);draw();go();[...root.querySelectorAll('#ibs button')].find(x=>x.innerHTML===opts.find(o=>o[0]===f)[1]).click()};
 w.onclick=e=>{const z=e.target.closest('[data-z]');if(!z||lk)return;SFX.tap();z.dataset.z==='0'?a=(a+1)%C.length:b=(b+1)%C.length;draw()}}}}
/* learn cards: see it, picture it, words and numbers, then your turn */
/* a learn card: Blot asks first (predict), then the idea is explained. Cards without `ask` just explain. */
function learn(cards){return cards.map(c=>typeof c==='function'?c:{fmt:c.ask?'predict':'',mount(api){const w=api.work();w.innerHTML=c.pic;this.lock=()=>{};
 if(!c.ask){api.say(c.f||'happy',c.t,[['Next',()=>{SFX.tap();api.next()},'go']]);return}
 const A=c.ask,done=j=>{const ok=j===A.ok;ok?SFX.win():SFX.tap();if(c.pic2)w.innerHTML=c.pic2;
  api.say(ok?'proud':'think',`${ok?'<b>Yes!</b>':(/^(yes|no)\b/i.test(A.o[A.ok])?'<b>Not quite.</b>':`<b>Not quite: it's ${A.o[A.ok]}.</b>`)} ${c.r||c.t}`,[['Next',()=>{SFX.tap();api.next()},'go']])};
 this.auto=()=>done(A.ok);
 const ord=/^(yes|no)\b/i.test(A.o[0])?A.o.map((_,j)=>j):shuf(A.o.map((_,j)=>j));
 api.say(c.f||'think',A.q,ord.map(j=>[A.o[j],()=>done(j)]))}})}
/* ---------- content: island 1 ---------- */
const N3=()=>any([2,3,4,6]);
const fairQ=d=>{const n=d===1?any([2,3,4]):any([3,4,6]),eq=Math.random()<.5,piz=Math.random()<.5,w=eq?even(n):uneven(n,d);const sh=piz?pizza(w,{pep:false}):bar(w,{choc:1});
 return choice({pic:sh,q:`Is this ${piz?'pizza':'chocolate'} cut into <b>${n} equal parts</b>?`,big:1,opts:[{t:'Yes, equal',ok:eq,m:'@M1 Look at the biggest and the smallest part. Are they the same size?'},{t:'No, not equal',ok:!eq,m:'Look carefully: every part is the same size.'}],why:eq?'All parts are the same size.':'Some parts are bigger than others.',answer:eq?'They are equal.':'They are not equal.'})};
const pickQ=d=>{const n=d===1?any([2,4]):any([3,4,6]),piz=Math.random()<.5,draw=w=>piz?pizza(w,{pep:false}):bar(w,{choc:1});
 return choice({q:`Which one is cut into <b>${n} equal parts</b>?`,opts:shuf([{t:draw(even(n)),ok:1},{t:draw(uneven(n,d)),m:'@M1 That one has the right number of parts, but they are not the same size.'},{t:draw(even(n===2?3:n-1)),m:'Count the parts. Is it the right number?'}]),why:'Right number of parts, and all the same size.',answer:'Here it is.'})};
const quartersQ=d=>{const ks=shuf(d>2?[...shuf(['grid','rows','diag','cols','bricks']).slice(0,ri(2,3)),...shuf(['cross','steps','half','slant','fan']).slice(0,2)]:[...shuf(['grid','rows','cols']).slice(0,2),...shuf(['cross','half','fan']).slice(0,2)]);return pickAll({q:'Tap <b>every</b> cake cut into <b>4 equal parts</b>. Then press Check.',opts:ks.map(k=>({t:cake(k),ok:!!CAKE[k].eq,m:'@M1 That cake has 4 parts, but they are not all the same size.'})),why:'Equal parts can be different shapes, like triangles, as long as they are the same size.',answer:'These are the equal ones.'})};
const blotFair=()=>think({code:'M1',pic:pizza(uneven(4,1),{pep:false}),q:'Is each slice <b>one quarter</b> of the pizza?',opts:['Yes','No'],ok:1,blot:0,because:'because there are 4 slices',hint:'Quarters must be 4 <b>equal</b> slices. Compare the biggest and the smallest.',reasons:['Quarters need 4 equal slices, and these are not equal.','There should be 3 slices.','Pizza can never be cut into quarters.'],why:'4 slices are only quarters when they are equal.'});
const nameQ=d=>{const n=d===1?any([2,3,4]):any([4,5,6,8]),piz=Math.random()<.5,sel=new Set([ri(0,n-1)]);const pic=piz?pizza(even(n),{sel}):bar(even(n),{sel,choc:1});
 return choice({pic,q:'What fraction is <b>red</b>?',opts:shuf([{t:F(1,n),ok:1},{t:F(1,n-1),m:'@M4 Count <b>all</b> the parts for the bottom number, the red one too.',see:piz?pizza(even(n),{sel,num:1}):bar(even(n),{sel,num:1})},{t:F(n,1),m:'The bottom number tells how many equal parts the whole has.'}]),why:`1 of ${n} equal parts is ${F(1,n)}.`,answer:`It is ${F(1,n)}.`})};
const colourQ=d=>{const n=any([3,4,5,6]),m=d>2?2:1,parts=n*m,piz=m===1&&Math.random()<.5;
 return colour({kind:piz?'pizza':'bar',w:even(parts),q:`Colour <b>${F(1,n)}</b> of the ${piz?'pizza':'chocolate'}.${m>1?' Careful: count the parts first!':''}`,test:s=>s.size===m?true:s.size===0?'Tap the parts you want to colour.':m>1&&s.size===1?`There are ${parts} parts. ${F(1,n)} means 1 of every ${n} equal groups. How many parts is that?`:`${F(1,n)} means ${m===1?'1 part out of '+n:m+' parts here'}. You coloured ${s.size}.`,show:[...Array(m).keys()],why:m>1?`${parts} parts in ${n} equal groups: each group has ${m} parts.`:`1 of ${n} equal parts.`,answer:`Colour ${m} part${m>1?'s':''}.`})};
const whichQ=d=>{const n=any([3,4,5,6]),piz=Math.random()<.5,dr=(w,s)=>piz?pizza(w,{sel:new Set([s])}):bar(w,{sel:new Set([s]),choc:1});
 return choice({q:`Which picture shows <b>${F(1,n)}</b> in red?`,opts:shuf([{t:dr(even(n),0),ok:1},{t:dr(uneven(n,d),ri(0,n-1)),m:'@M1 That whole is not cut into equal parts, so the red part is not '+F(1,n)+'.'},{t:dr(even(n+1),0),m:'Count the parts: the bottom number must match.'}]),why:`1 of ${n} equal parts.`,answer:'This one.'})};
const blotUnit=()=>{const n=any([5,6,8]);return think({code:'M4',pic:pizza(even(n),{sel:new Set([0])}),q:'What fraction of the pizza is red?',opts:[`1/${n}`,`1/${n-1}`].map(x=>x.replace(/(\d+)\/(\d+)/,(m,a,b)=>F(a,b))),ok:0,blot:1,because:`because 1 slice is red and ${n-1} are not`,hint:'The bottom number counts <b>all</b> the equal slices.',reasons:[`The whole pizza has ${n} equal slices, so the bottom is ${n}.`,`The red slice is the biggest.`,`We only count the slices that are not red.`],why:`1 of ${n} slices.`})};
const thirdsBlot=()=>think({code:'M1',pic:bar(uneven(3,2),{sel:new Set([0]),choc:1}),q:'Is the red piece <b>one third</b> of the chocolate?',opts:['Yes','No'],ok:1,blot:0,because:'because there are 3 pieces and 1 is red',hint:'Thirds need 3 <b>equal</b> pieces. Are these equal?',reasons:['The 3 pieces are not equal, so it is not a third.','A third must be red.','There should be 4 pieces.'],why:'Equal parts first, then we can name the fraction.'});
/* ---------- content: island 2, Sweet Shop Isle ---------- */
/* chapter 3: counting parts (k of n parts), chapter 4: a fraction of a group */
function ISLAND2(){
 const pickParts=(n,k,mix)=>{const all=[...Array(n).keys()];return new Set(mix?shuf(all).slice(0,k):all.slice(0,k))};
 const draw=(n,sel,piz,num)=>piz?pizza(even(n),{sel,num,pep:!num}):bar(even(n),{sel,choc:1,num});
 /* what fraction is coloured, with numbered parts when wrong */
 const nameK=d=>{const n=any(d>1?[5,6,8]:[4,5,6]),k=ri(2,n-1),piz=Math.random()<.5,sel=pickParts(n,k,d>1),see=draw(n,sel,piz,1);
  return choice({pic:draw(n,sel,piz),q:'What fraction is <b>red</b>?',opts:pick({t:F(k,n),ok:1},[
   n-k!==k&&{t:F(k,n-k),m:`@M4 The bottom counts <b>all</b> the parts: red and not red. Count them all: ${n}.`,see},
   n-k!==k&&{t:F(n-k,n),m:`The top counts the <b>red</b> parts. You counted the others. Red parts: ${k}.`,see},
   {t:F(k,n+1),m:`Count all the parts again: there are ${n}.`,see},
   {t:F(n,k),m:`Upside down! The top counts the red parts, the bottom counts all ${n} parts.`,see}]),
   why:`${k} red out of ${n} equal parts: ${F(k,n)}.`,answer:`It is ${F(k,n)}.`})};
 /* colour k of n */
 const colourK=d=>{const n=any(d>1?[6,8,10]:[4,5,6]),k=ri(2,n-1),piz=d<2&&Math.random()<.5;
  return colour({kind:piz?'pizza':'bar',w:even(n),q:`Colour <b>${F(k,n)}</b> of the ${piz?'pizza':'chocolate'}.`,test:x=>x.size===k?true:!x.size?'Tap the parts to colour them.':x.size===n-k?`That's the part left over. ${F(k,n)} means colour <b>${k}</b> parts.`:`The top number says how many parts to colour: ${k}. You coloured ${x.size}.`,show:[...Array(k).keys()],why:`${k} of the ${n} equal parts.`,answer:`Colour ${k} parts.`})};
 /* how many pieces make a whole */
 const wholeQ=d=>{const n=any([3,4,5,6,8]);return d>1&&Math.random()<.5
  ?choice({pic:bar(even(n),{sel:new Set([...Array(n).keys()]),choc:1}),q:`All ${n} parts are red. What fraction is red?`,opts:shuf([{t:F(n,n)+' = 1 whole',ok:1},{t:F(1,n),m:`Count the red parts: all ${n} of them.`},{t:F(n,1),m:`The bottom counts the parts in one whole: ${n}.`}]),why:`${n} of ${n} parts is the whole bar: ${F(n,n)} = 1.`,answer:`${F(n,n)}, one whole.`})
  :choice({pic:bar(even(n),{sel:new Set([0]),choc:1}),q:`How many ${F(1,n)} pieces make the <b>whole</b> bar?`,big:n<5,opts:shuf([{t:String(n),ok:1},{t:String(n-1),m:'Count every piece, the red one too.',see:bar(even(n),{sel:new Set([0]),choc:1,num:1})},{t:'1',m:`One piece is only ${F(1,n)}. How many pieces fill the bar?`,see:bar(even(n),{sel:new Set([0]),choc:1,num:1})}]),why:`${n} pieces of ${F(1,n)} make one whole.`,answer:`${n} pieces.`})};
 /* which is more, same size pieces */
 const moreQ=d=>{const n=any([5,6,8]),a=ri(1,n-2),b=a+ri(1,n-1-a);const [x,y]=shuf([a,b]);
  return choice({q:`Which is more chocolate: <b>${F(x,n)}</b> or <b>${F(y,n)}</b>?`,big:1,opts:[{t:`${F(x,n)}${bar(even(n),{sel:pickParts(n,x),choc:1,h:60})}`,ok:x>y,m:'The pieces are the same size. Which one has more of them?'},{t:`${F(y,n)}${bar(even(n),{sel:pickParts(n,y),choc:1,h:60})}`,ok:y>x,m:'The pieces are the same size. Which one has more of them?'}],why:`Same size pieces, so ${Math.max(x,y)} pieces is more than ${Math.min(x,y)}.`,answer:`${F(Math.max(x,y),n)} is more.`})};
 /* how much more to make a whole */
 const missQ=()=>{const n=any([5,6,7,8]),k=ri(2,n-2),sel=pickParts(n,k);
  return choice({pic:bar(even(n),{sel,choc:1}),q:`${F(k,n)} of the bar is red. How much <b>more</b> red makes the whole bar?`,opts:pick({t:F(n-k,n),ok:1},[{t:F(k,n),m:'That is the red part. Count the parts that are not red yet.',see:bar(even(n),{sel,choc:1,num:1})},{t:F(1,n),m:`One more part is not enough. Count all the parts that are left.`,see:bar(even(n),{sel,choc:1,num:1})},{t:F(n,n),m:`That's the whole bar, but ${k} parts are already red. How many are left?`,see:bar(even(n),{sel,choc:1,num:1})}]),why:`${n-k} more parts: ${F(k,n)} + ${F(n-k,n)} = ${F(n,n)}, the whole bar.`,answer:`${F(n-k,n)} more.`})};
 const blotK=()=>{const n=5,k=3;return think({code:'M4',pic:bar(even(n),{sel:pickParts(n,k),choc:1}),q:'What fraction of the chocolate is red?',opts:[F(3,5),F(3,2)],ok:0,blot:1,because:'because 3 parts are red and 2 are not',hint:'The bottom counts <b>all</b> the parts in the whole bar.',reasons:['The whole bar has 5 equal parts, so the bottom is 5.','Red parts go on the bottom.','The bar is 3 parts long.'],why:'3 of 5 parts.'})};
 /* fraction of a group of sweets */
 const setNums=d=>{const b=any(d>1?[3,4,5,6]:[2,3,4]),u=ri(2,d>2?5:4);return[b,u,b*u]};
 const unitSet=d=>{const[b,u,N]=setNums(d);const see=sweets(N,{g:b,hi:1,jarNum:1});
  return choice({pic:sweets(N,{g:d<2?b:0}),q:`What is <b>${F(1,b)}</b> of ${N} sweets?`,big:1,opts:pick({t:String(u),ok:1},[{t:String(b),m:`@F1 ${b} is the number of equal groups. How many sweets are in <b>one</b> group?`,see},{t:String(N-u),m:`${F(1,b)} is just <b>one</b> of the ${b} groups.`,see},{t:String(N),m:`That's all the sweets. ${F(1,b)} is one of ${b} equal groups.`,see},{t:String(u+1),m:`Share ${N} into ${b} equal groups and count one group again.`,see}]),why:`${N} shared into ${b} equal groups is ${u} each. ${F(1,b)} is one group: ${u}.`,answer:`${u} sweets.`})};
 const partSet=d=>{const[b,u,N]=setNums(d),a=ri(2,b-1>1?b-1:2);if(a>=b)return unitSet(d);const see=sweets(N,{g:b,hi:a,jarNum:1});
  return choice({pic:sweets(N,{g:d<2?b:0}),q:`What is <b>${F(a,b)}</b> of ${N} sweets?`,big:1,opts:pick({t:String(a*u),ok:1},[{t:String(u),m:`@M6 That's one group. ${F(a,b)} means <b>${a}</b> groups.`,see},N%a===0&&{t:String(N/a),m:`@M5 Share into <b>${b}</b> groups (the bottom number), then take ${a} of them.`,see},{t:String(N-a*u),m:`That's the sweets left over. ${F(a,b)} means take <b>${a}</b> of the ${b} groups.`,see},{t:String(a*u+u),m:`One group too many. Take exactly <b>${a}</b> groups.`,see}]),why:`${N} into ${b} groups is ${u} each. ${a} groups: ${a} × ${u} = ${a*u}.`,answer:`${a*u} sweets.`})};
 const blotSet=()=>think({code:'M6',pic:sweets(12,{g:3}),q:`What is <b>${F(2,3)}</b> of 12 sweets?`,opts:['4','8','6'],ok:1,blot:0,because:'because 12 ÷ 3 = 4',hint:'Find one group first, then take <b>2</b> groups.',reasons:['12 ÷ 3 = 4 is only one group. Two groups make 8.','You should add 2 and 3.','Two thirds of anything is 6.'],why:'One third is 4, so two thirds is 8.'});
 const whoMore=()=>{const N=12,[p,q]=shuf([3,4]);return choice({pic:sweets(N,{}),q:`Ali eats ${F(1,p)} of 12 sweets. Zoe eats ${F(1,q)} of 12 sweets. Who eats <b>more</b>?`,big:1,opts:[{t:'Ali',ok:N/p>N/q,m:`Work it out: ${F(1,p)} of 12 is ${N/p}, and ${F(1,q)} of 12 is ${N/q}.`,see:`<div class="irow">${sweets(N,{g:p,hi:1})}${sweets(N,{g:q,hi:1})}</div>`},{t:'Zoe',ok:N/q>N/p,m:`Work it out: ${F(1,p)} of 12 is ${N/p}, and ${F(1,q)} of 12 is ${N/q}.`,see:`<div class="irow">${sweets(N,{g:p,hi:1})}${sweets(N,{g:q,hi:1})}</div>`}],why:`${F(1,3)} of 12 is 4, ${F(1,4)} of 12 is 3. Fewer groups means more in each.`,answer:`${N/p>N/q?'Ali':'Zoe'} eats more.`})};
 const reverse=(a=1)=>{const b=any([3,4,5]),u=ri(2,5),N=b*u,have=a*u;const see=sweets(N,{g:b,hi:a,jarNum:1});
  return choice({q:`<b>${F(a,b)}</b> of a jar is <b>${have}</b> sweets. How many sweets are in the <b>whole</b> jar?`,big:1,opts:pick({t:String(N),ok:1},[{t:String(have+b),m:`${F(a,b)} means ${a} of ${b} equal groups. The whole is all ${b} groups.`,see},a>1&&{t:String(have*b),m:`${have} sweets are ${a} groups, not one. Find one group first: ${have} ÷ ${a} = ${u}.`,see},{t:String(have),m:`That's only the part you were told about. The whole jar has ${b} groups.`,see},{t:String(N+u),m:`One group too many. The whole is exactly ${b} groups.`,see}]),why:`${a>1?`${a} groups are ${have}, so one group is ${u}. `:`One group is ${u}. `}${b} groups: ${b} × ${u} = ${N}.`,answer:`${N} sweets.`})};
 const tapQ=d=>{const[b,u]=setNums(d),a=ri(1,b-1);return tapSet(a,b,u,{jars:d<2})};
 return{
  c1l:{items:()=>learn([
   {pic:pizza(even(4),{sel:new Set([0,1,2])}),t:`Sam ate 3 slices of a pizza cut into 4 equal slices. He ate <b>three quarters</b>: ${F(3,4)}.`,ask:{q:'Sam ate the <b>red</b> slices. What fraction of the pizza did he eat?',o:[F(3,4),F(1,4),F(3,1)],ok:0}},
   {pic:`<div class="ilab">${F(3,4)}<p><b>Top:</b> how many parts we take<br><b>Bottom:</b> how many equal parts make the whole</p></div>`,t:'The top number counts the parts we take. It can be more than 1!',ask:{q:`In ${F(3,4)}, what does the <b>top</b> number count?`,o:['The parts we take','The parts in the whole','How big the pizza is'],ok:0}},
   {pic:`<div class="irow">${[1,2,3,4].map(k=>`<figure>${bar(even(4),{sel:pickParts(4,k),choc:1,h:50,cls:'sm2'})}<figcaption>${F(k,4)}</figcaption></figure>`).join('')}</div>`,t:`Take 1, 2, 3, then all 4 parts. ${F(4,4)} is the whole bar: one whole.`,ask:{q:'Which bar is <b>one whole</b>?',o:[F(4,4),F(1,4),F(3,4)],ok:0}},
   {pic:bar(even(5),{sel:pickParts(5,2),choc:1,num:1}),t:`Careful! The bottom counts <b>all</b> the parts: 5. Two are red, so it's ${F(2,5)}, not ${F(2,3)}.`,f:'oops',ask:{q:'What fraction of this bar is <b>red</b>?',o:[F(2,5),F(2,3),F(3,5)],ok:0}},
   ()=>FRC.labelK(1),()=>colourK(1)])},
  c1p:{count:6,items:d=>[FRC.labelK(d),colourK(d),FRC.makeQ(d),any([nameK,wholeQ])(d)]},
  c1c:{items:()=>[FRC.labelK(3),...FRC.catchBlot('2.0'),any([moreQ,missQ])(2),colourK(3)]},
  c2l:{items:()=>learn([
   {pic:sweets(12,{}),t:'The sweet shop has <b>12 sweets</b>. How can we find a third of them?',f:'think',ask:{q:`Blot wants <b>${F(1,3)}</b> of these 12 sweets. Into how many equal jars should we share them?`,o:['3','12','4'],ok:0},r:`<b>3</b> equal jars: the bottom number of ${F(1,3)} says how many equal groups.`},
   {pic:sweets(12,{g:3,jarNum:1}),t:`Share them into <b>3 equal jars</b>: 4 sweets in each. The bottom number, 3, tells how many jars.`,ask:{q:'12 sweets shared into 3 equal jars. How many in <b>each</b> jar?',o:['4','3','9'],ok:0}},
   {pic:sweets(12,{g:3,hi:1,jarNum:1}),t:`One jar is <b>${F(1,3)}</b> of the sweets: ${F(1,3)} of 12 = 4.`,ask:{q:`So what is <b>${F(1,3)}</b> of 12?`,o:['4','3','8'],ok:0}},
   {pic:sweets(12,{g:3,hi:2,jarNum:1}),t:`Two jars are <b>${F(2,3)}</b>: ${F(2,3)} of 12 = 4 + 4 = 8. The top number tells how many jars you take.`,ask:{q:`And <b>${F(2,3)}</b> of 12?`,o:['8','4','6'],ok:0}},
   ()=>unitSet(1),()=>FRC.dealQ(1)])},
  c2p:{count:6,items:d=>[FRC.dealQ(d),tapQ(d),any([unitSet,partSet])(d),FRC.dealQ(d)]},
  c2c:{items:()=>[tapQ(3),...FRC.catchBlot('2.1'),partSet(3),reverse(1)]},
  pz:{items:()=>[whoMore(),reverse(2),tapSet(5,6,3,{})]},
  boss:{items:()=>[FRC.dealQ(3),FRC.labelK(3),any([blotSet,blotK])(),reverse(2)]}}}
/* ---------- content: island 3, Frog Path ---------- */
/* chapter 5: fractions on a number line, chapter 6: comparing unit fractions */
/* number line from 0 to max wholes, cut into D equal jumps per whole.
   o.frog: position (in jumps) of the frog; o.jumps: draw jump arcs up to the frog; o.tap: tappable marks; o.mark: highlighted mark; o.num: number the jumps */
function nline(D,max=1,o={}){const W=640,L=40,R=600,Y=118,n=D*max,step=(R-L)/n;let s=`<path d="M${L-14} ${Y}H${R+14}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
 if(o.jumps&&o.frog)for(let q=0;q<o.frog;q++){const x0=L+q*step,x1=x0+step;s+=`<path d="M${x0} ${Y-6}Q${(x0+x1)/2} ${Y-step*.55-10} ${x1} ${Y-6}" fill="none" stroke="#22b08a" stroke-width="4" stroke-dasharray="7 6"/>`;if(o.num)s+=`<text x="${(x0+x1)/2}" y="${Y-step*.32-14}" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="20" fill="#128a5c">${q+1}</text>`}
 for(let q=0;q<=n;q++){const x=L+q*step,whole=q%D===0,on=o.mark===q||(o.sel===q);
  if(o.tap&&q>0)s+=`<g data-p="${q}" class="tp"><rect x="${x-step/2}" y="${Y-50}" width="${step}" height="100" fill="transparent"/><circle cx="${x}" cy="${Y}" r="${on?14:10}" fill="${on?RED:'#fff'}" stroke="${INK}" stroke-width="3.500"/></g>`;
  else s+=`<path d="M${x} ${Y-(whole?18:12)}V${Y+(whole?18:12)}" stroke="${INK}" stroke-width="${whole?5:3.500}" stroke-linecap="round"/>${on?`<circle cx="${x}" cy="${Y}" r="12" fill="${RED}" stroke="${INK}" stroke-width="3"/>`:''}`;
  if(whole)s+=`<text x="${x}" y="${Y+52}" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="30" fill="${INK}">${q/D}</text>`;
  else if(o.labels)s+=`<text x="${x}" y="${Y+48}" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="700" font-size="17" fill="#6b6296">${q}/${D}</text>`}
 if(o.frog!=null){const x=L+o.frog*step;s+=`<g transform="translate(${x} ${Y-30})">${FROG}</g>`}
 return`<svg viewBox="0 0 ${W} 190" class="ipic nline" role="img" aria-label="A number line from 0 to ${max}, cut into ${D} equal jumps${max>1?' per whole':''}">${s}</svg>`}
/* tap the mark where the frog should land */
function landQ(p,D,max=1,o={}){return{fmt:'landQ',codes:p<D*max?['M7']:[],why:`Each jump is ${F(1,D)}. ${p} jumps from 0 is ${F(p,D)}.`,answer:`${p} jumps from 0.`,mount(api){const w=api.work();let sel=-1,lk=0;
 const draw=()=>{w.innerHTML=nline(D,max,{tap:!lk,sel,frog:lk?p:0,jumps:lk,num:lk})};draw();
 api.say('happy',o.q||`Help the frog land on <b>${F(p,D)}</b>. Tap the spot.`,[]);
 const chk=()=>{if(sel<0)return api.nudge('Tap a spot on the line first.');if(sel===p)return api.ok();
  api.no(sel===p+1&&!o.noHint?'@M7 Count the <b>jumps</b> from 0, not the marks.':`Each jump is ${F(1,D)}. You picked ${F(sel,D)}: that is ${sel} jump${sel>1?'s':''}. ${F(p,D)} needs ${p} jumps.`)};
 api.btns([['Check',chk,'go']]);this.again=[['Check',chk,'go']];this.lock=()=>{lk=1;draw()};this.reveal=()=>{sel=p;lk=1;draw()};
 this.auto=()=>{sel=p;chk()};
 w.onclick=e=>{const g=e.target.closest('[data-p]');if(!g||lk)return;SFX.tap();sel=+g.dataset.p;draw()}}}}
/* tap items in order, smallest first */
function order(list,o={}){return{fmt:'order',codes:o.code?[o.code]:[],list,why:o.why,answer:o.answer,mount(api){const w=api.work(),picked=[];let lk=0;
 const draw=()=>{w.innerHTML=`${o.pic||''}<div class="iorder" aria-label="Your order">${list.map((_,q)=>`<span class="${picked[q]!=null?'on':''}">${picked[q]!=null?list[picked[q]].t:q+1}</span>`).join('<i>&lt;</i>')}</div><div class="ichoices">${list.map((x,q)=>`<button class="ich" data-c="${q}" ${picked.includes(q)||lk?'disabled':''}>${x.t}</button>`).join('')}</div>`};draw();
 api.say('happy',o.q||'Tap them in order, <b>smallest first</b>.',[]);
 const chk=()=>{const ok=picked.every((x,q)=>q===0||list[picked[q-1]].v<=list[x].v);if(ok)return api.ok();const at=picked.findIndex((x,q)=>q>0&&list[picked[q-1]].v>list[x].v);api.no((o.code?`@${o.code} `:'')+(o.m?o.m(list[picked[at-1]],list[picked[at]]):'Not quite. Look at the order again.'))};
 const reset=()=>{picked.length=0;lk=0;draw();api.say('think','Try again: smallest first.',[])};
 this.again=[['Start again',reset,'go']];this.lock=()=>{lk=1;draw()};this.reveal=()=>{picked.length=0;[...list.keys()].sort((a,b)=>list[a].v-list[b].v).forEach(q=>picked.push(q));lk=1;draw()};
 this.auto=()=>{picked.length=0;[...list.keys()].sort((a,b)=>list[a].v-list[b].v).forEach(q=>picked.push(q));draw();chk()};
 w.onclick=e=>{const b=e.target.closest('.ich');if(!b||b.disabled||lk)return;SFX.tap();picked.push(+b.dataset.c);draw();if(picked.length===list.length)chk()}}}}
function ISLAND3(){
 const unitBars=ns=>`<div class="ibars">${ns.map(n=>`<div><span>${F(1,n)}</span>${bar(even(n).map((x,q)=>x),{sel:new Set([0]),choc:1,h:44})}</div>`).join('')}</div>`;
 /* where is the frog? */
 const whereQ=d=>{const D=any(d>1?[5,6,8]:[3,4]),p=ri(1,D-1);const see=nline(D,1,{frog:p,jumps:1,num:1});
  return choice({pic:nline(D,1,{frog:p}),q:'Where is the frog? Each whole is cut into equal jumps.',opts:shuf([{t:F(p,D),ok:1},{t:F(p+1,D),m:'@M7 Count the <b>jumps</b> from 0, not the marks.',see},{t:F(p,D+1),m:`Count the jumps from 0 to 1: there are ${D}, so the bottom is ${D}.`,see}]),why:`${D} equal jumps make 1. The frog made ${p}: ${F(p,D)}.`,answer:`${F(p,D)}.`})};
 const landE=d=>{const D=any(d>1?[5,6,8]:[3,4]);return landQ(ri(1,D-1),D)};
 const jumpsQ=()=>{const D=any([3,4,5,6]);return choice({pic:nline(D,1,{frog:1,jumps:1}),q:`The frog jumps <b>${F(1,D)}</b> each time. How many jumps to reach <b>1</b>?`,big:1,opts:shuf([{t:String(D),ok:1},{t:String(D+1),m:'@M7 Count the jumps, not the marks.',see:nline(D,1,{frog:D,jumps:1,num:1})},{t:'1',m:`One jump only gets to ${F(1,D)}.`,see:nline(D,1,{frog:D,jumps:1,num:1})}]),why:`${D} jumps of ${F(1,D)} make 1 whole.`,answer:`${D} jumps.`})};
 const pastOne=()=>{const D=any([3,4]),p=D+ri(1,D-1);return landQ(p,D,2,{q:`Land the frog on <b>${F(p,D)}</b>. It's past 1!`})};
 const evenQ=()=>{const good=nline(4,1,{}),bad=`<svg viewBox="0 0 640 190" class="ipic nline" role="img" aria-label="A number line with unequal jumps"><path d="M26 118H614" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${[40,120,330,430,600].map((x,q)=>`<path d="M${x} ${q%4?106:100}V${q%4?130:136}" stroke="${INK}" stroke-width="${q%4?3.500:5}" stroke-linecap="round"/>`).join('')}<text x="40" y="170" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="30" fill="${INK}">0</text><text x="600" y="170" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="30" fill="${INK}">1</text></svg>`;
  return choice({wide:1,q:'Which number line shows <b>quarters</b>?',opts:shuf([{t:good,ok:1},{t:bad,m:'@M1 That line has 4 jumps, but they are not the same length. Quarters need equal jumps.'}]),why:'Quarters: 4 equal jumps from 0 to 1.',answer:'The one with equal jumps.'})};
 const blotLine=()=>{const D=4,p=3;return think({code:'M7',pic:nline(D,1,{frog:p}),q:'Where is the frog?',opts:[F(3,4),F(4,5)],ok:0,blot:1,because:'because I counted 5 marks and the frog is on the 4th',hint:'Count the <b>jumps</b> from 0 to 1, not the marks.',reasons:['There are 4 equal jumps from 0 to 1, and the frog made 3.','Marks and jumps are the same thing.','The frog is on 4.'],why:'3 of 4 jumps.'})};
 /* comparing unit fractions */
 const cmpQ=d=>{const a=ri(2,5),b=a+ri(1,d>1?6:3),[x,y]=shuf([a,b]);const see=unitBars([x,y]);
  return choice({pic:d<2?unitBars([x,y]):'',q:`Which is bigger: <b>${F(1,x)}</b> or <b>${F(1,y)}</b>?`,big:1,opts:[{t:F(1,x),ok:x<y,m:`@M2 Cut a bar into ${Math.max(x,y)} and each piece is smaller than cutting it into ${Math.min(x,y)}.`,see},{t:F(1,y),ok:y<x,m:`@M2 Cut a bar into ${Math.max(x,y)} and each piece is smaller than cutting it into ${Math.min(x,y)}.`,see}],why:`More pieces means smaller pieces, so ${F(1,Math.min(x,y))} is bigger.`,answer:`${F(1,Math.min(x,y))} is bigger.`})};
 const signQ=()=>{const a=ri(2,6),b=a+ri(1,5),[x,y]=shuf([a,b]),big=x<y?'>':'<';return choice({q:`Choose the sign: <b>${F(1,x)}</b> ? <b>${F(1,y)}</b>`,big:1,opts:[{t:'&gt;',ok:big==='>',m:'The open side faces the bigger number. Which fraction is bigger?',see:unitBars([x,y])},{t:'&lt;',ok:big==='<',m:'The open side faces the bigger number. Which fraction is bigger?',see:unitBars([x,y])},{t:'=',m:`They are different sizes. Look at the bars.`,see:unitBars([x,y])}],why:`${F(1,Math.min(x,y))} is bigger, so ${F(1,x)} ${big==='>'?'&gt;':'&lt;'} ${F(1,y)}.`,answer:`${F(1,x)} ${big==='>'?'&gt;':'&lt;'} ${F(1,y)}`})};
 const orderQ=(k=3)=>{const ns=shuf([2,3,4,5,6,8,10]).slice(0,k);return order(shuf(ns.map(n=>({t:F(1,n),v:1/n}))),{code:'M2',why:'More pieces means smaller pieces: the biggest bottom number is the smallest fraction.',answer:'Biggest bottom number first.',m:(a,b)=>`${b.t} is smaller than ${a.t}: it has more, smaller pieces. Start with the biggest bottom number.`})};
 const raceQ=()=>{const a=any([2,3]),b=any([5,6,8]);return choice({pic:`<div class="ibars">${[a,b].map((n,q)=>`<div><span>Frog ${'AB'[q]}</span>${nline(n,1,{frog:1,jumps:1})}</div>`).join('')}</div>`,q:`Frog A jumps <b>${F(1,a)}</b>. Frog B jumps <b>${F(1,b)}</b>. Who goes further in one jump?`,big:1,opts:[{t:'Frog A',ok:1},{t:'Frog B',m:`@M2 Frog B's jumps are small: it needs ${b} of them to reach 1. Frog A needs only ${a}.`}],why:`${F(1,a)} is bigger than ${F(1,b)}: fewer jumps fill the same distance.`,answer:'Frog A.'})};
 const blotCmp=()=>think({code:'M2',pic:unitBars([4,8]),q:`Which is bigger: ${F(1,8)} or ${F(1,4)}?`,opts:[F(1,8),F(1,4)],ok:1,blot:0,because:'because 8 is bigger than 4',hint:'Look at the size of one piece in each bar.',reasons:['Cutting into 8 makes smaller pieces than cutting into 4.','8 is a bigger number, so it wins.','They are the same.'],why:'More pieces, smaller pieces.'});
 /* puzzles */
 const closeQ=()=>{const a=any([7,8,9]),b=a+ri(2,4);return choice({pic:nline(1,1,{}),q:`Which is closer to <b>0</b>: ${F(1,a)} or ${F(1,b)}?`,big:1,opts:shuf([{t:F(1,b),ok:1,},{t:F(1,a),m:`@M2 ${F(1,b)} is a smaller piece, so it sits nearer to 0.`,see:unitBars([a,b])}]),why:`The smaller fraction is nearer to 0: ${F(1,b)} is smaller.`,answer:`${F(1,b)}.`})};
 const twoJumps=()=>choice({pic:nline(6,1,{labels:1}),q:'The frog makes <b>two jumps</b> and lands exactly on <b>1</b>. Which two jumps?',opts:shuf([{t:`${F(1,2)} and ${F(1,2)}`,ok:1},{t:`${F(1,3)} and ${F(1,2)}`,m:`${F(1,3)} + ${F(1,2)} is ${F(5,6)}: one sixth short of 1.`,see:nline(6,1,{frog:5,jumps:1,num:1,labels:1})},{t:`${F(1,4)} and ${F(1,4)}`,m:`Two quarters only reach ${F(1,2)}.`,see:nline(4,1,{frog:2,jumps:1,num:1})}]),why:`Two halves make a whole: ${F(1,2)} + ${F(1,2)} = 1.`,answer:'Two halves.'});
 return{
  c1l:{items:()=>learn([
   {pic:nline(4,1,{frog:0}),t:'Meet Hop the frog. He wants to get from <b>0</b> to <b>1</b> in equal jumps.',ask:{q:'Hop wants to get from 0 to 1 in equal jumps. How many <b>jumps</b> does the path have?',o:['4','5','3'],ok:0},r:'<b>4</b> equal jumps. Careful: there are 5 marks, but only 4 jumps between them.'},
   {pic:nline(4,1,{frog:4,jumps:1,num:1}),t:`The path is cut into <b>4 equal jumps</b>. Each jump is ${F(1,4)}.`,ask:{q:'4 equal jumps make 1. How big is <b>one</b> jump?',o:[F(1,4),F(1,5),F(4,1)],ok:0}},
   {pic:nline(4,1,{frog:3,jumps:1,num:1}),t:`After 3 jumps Hop is at <b>${F(3,4)}</b>. Count the <b>jumps</b>, not the marks.`,ask:{q:'Where is Hop <b>now</b>?',o:[F(3,4),F(4,4),F(3,5)],ok:0}},
   {pic:nline(4,2,{frog:6,jumps:1,num:1}),t:`He can keep going past 1! 6 jumps of ${F(1,4)} is ${F(6,4)}.`,ask:{q:`Hop keeps going past 1. Where is he after <b>6</b> jumps of ${F(1,4)}?`,o:[F(6,4),F(6,8),F(1,4)],ok:0}},
   ()=>FRC.labelFrog(1),()=>landE(1)])},
  c1p:{count:6,items:d=>[FRC.labelFrog(d),landE(d),FRC.hopQ(d),any([whereQ,jumpsQ])(d)]},
  c1c:{items:()=>[evenQ(),...FRC.catchBlot('3.0'),pastOne(),landE(3)]},
  c2l:{items:()=>learn([
   {pic:unitBars([2,4,8]),t:'Three bars, all the same length. One is cut into 2, one into 4, one into 8.',ask:{q:'Three bars, the same length, cut into 2, 4 and 8. Which has the <b>smallest</b> pieces?',o:['Cut into 8','Cut into 2','Cut into 4'],ok:0},r:'The bar cut into <b>8</b>. The more pieces you cut, the smaller each piece.'},
   {pic:unitBars([2,4,8]),t:`The more pieces you cut, the <b>smaller</b> each piece. So ${F(1,8)} is smaller than ${F(1,2)}.`,f:'think',ask:{q:`Which is <b>smaller</b>: ${F(1,8)} or ${F(1,2)}?`,o:[F(1,8),F(1,2)],ok:0}},
   {pic:`<div class="ilab"><span class="if-row">${F(1,3)} <b>?</b> ${F(1,6)}</span><p>Which way does the sign point?</p></div>`,t:'We write it with a sign. Bigger number on the bottom means a smaller fraction!',ask:{q:`Which sign goes between ${F(1,3)} and ${F(1,6)}?`,o:['&gt;','&lt;','='],ok:0},pic2:`<div class="ilab"><span class="if-row">${F(1,3)} <b>&gt;</b> ${F(1,6)}</span><p>The open side of the sign faces the bigger one.</p></div>`},
   ()=>cmpQ(1),()=>signQ()])},
  c2p:{count:6,items:d=>[FRC.duelQ(d),orderQ(3),any([signQ,raceQ,cmpQ])(d),orderQ(d>1?4:3)]},
  c2c:{items:()=>[orderQ(4),...FRC.catchBlot('3.1'),cmpQ(3),closeQ()]},
  pz:{items:()=>[twoJumps(),raceQ(),orderQ(5)]},
  boss:{items:()=>[FRC.hopFar(),blotCmp(),orderQ(4),blotLine()]}}}
const CONTENT={1:{
 c1l:{items:()=>learn([
  {pic:bar([.68,.32],{choc:1}),t:'Ali and Zoe share a chocolate bar. Ali gets the big piece, Zoe the small one. <b>Is that fair?</b>',f:'think',ask:{q:'Ali gets the big piece, Zoe the small one. <b>Is that fair?</b>',o:['Yes, fair','No, not fair'],ok:1},r:'Ali\'s piece is much bigger, so it is <b>not fair</b>. Fair means equal.'},
  {pic:bar(even(2),{choc:1}),t:'Fair means <b>equal</b>: every piece is exactly the same size.',ask:{q:'Blot cuts a new bar. Is <b>this</b> one fair?',o:['Yes, fair','No, not fair'],ok:0}},
  {pic:`<div class="irow">${pizza(even(3),{cls:'sm'})}${pizza(even(4),{cls:'sm'})}${bar(even(6),{choc:1,cls:'sm'})}</div>`,t:'We can cut into 2, 3, 4, 6 or more <b>equal parts</b>. The shape can change, the sizes must match.',ask:{q:'How many equal parts is the <b>chocolate bar</b> cut into?',o:['6','4','3'],ok:0}},
  {pic:pizza(uneven(4,1),{pep:false}),t:'Careful! This pizza has 4 slices, but they are <b>not equal</b>. So they are not quarters.',f:'oops',ask:{q:'This pizza has 4 slices. Is each slice <b>a quarter</b>?',o:['Yes','No'],ok:1}},
  ()=>fairQ(1),()=>pickQ(1)])},
 c1p:{count:6,items:d=>[fairQ(d),pickQ(d),cuts(d>1?any([3,4,6]):any([2,3,4])),pickQ(d),fairQ(d),cuts(d>1?6:4)]},
 c1c:{items:()=>[quartersQ(2),...FRC.catchBlot('1.0'),blotFair(),cuts(6)]},
 c2l:{items:()=>learn([
  {pic:pizza(even(3),{sel:new Set([0])}),t:`Cut a pizza into <b>3 equal slices</b>. One slice is <b>one third</b>: ${F(1,3)}.`,ask:{q:`3 equal slices. What fraction is the <b>red</b> slice?`,o:[F(1,3),F(1,2),F(3,1)],ok:0}},
  {pic:`<div class="ilab">${F(1,4)}<p><b>Top:</b> how many parts we take<br><b>Bottom:</b> how many equal parts make the whole</p></div>`,t:'The <b>bottom number</b> counts the equal parts. The <b>top number</b> counts the parts we take.',ask:{q:`In ${F(1,4)}, what does the <b>bottom</b> number count?`,o:['The equal parts in the whole','The parts we take','How big the pizza is'],ok:0}},
  {pic:`<div class="irow">${[2,3,4,8].map(n=>`<figure>${pizza(even(n),{sel:new Set([0]),cls:'sm'})}<figcaption>${F(1,n)}</figcaption></figure>`).join('')}</div>`,t:'One part each time: one half, one third, one quarter, one eighth.',ask:{q:'Which red slice is the <b>biggest</b>?',o:[F(1,2),F(1,8),F(1,4)],ok:0},r:`${F(1,2)} is biggest: the fewer the equal parts, the bigger each part. One half, one third, one quarter, one eighth.`},
  {pic:pizza(uneven(3,1),{sel:new Set([0]),pep:false}),t:`Remember: the parts must be <b>equal</b>. This red slice is not ${F(1,3)}.`,f:'oops',ask:{q:`Blot says the red slice is ${F(1,3)}. Is he right?`,o:['Yes','No'],ok:1}},
  ()=>nameQ(1),()=>colourQ(1)])},
 c2p:{count:6,items:d=>[nameQ(d),colourQ(d),whichQ(d),FRC.makeQ(d)]},
 c2c:{items:()=>[colourQ(3),...FRC.catchBlot('1.1'),fits(any([3,4,5])),whichQ(3)]},
 pz:{items:()=>[quartersQ(3),share(any([3,4,6,8])),fits(any([5,6,7,8]),{q:'Puzzle: the red piece is a part of the bar. <b>What fraction</b> is it? Lay copies to find out.'})]},
 boss:{items:()=>[cuts(any([3,6])),colourQ(3),thirdsBlot(),blotUnit()]}},
 2:ISLAND2(),
 3:ISLAND3()};
const TIMES=createTimes({F,any,ri,shuf,SFX,INK,RED,choice,pick,think,learn,codesIn});for(const i of [11,12,13])CONTENT[i]=TIMES[i];
/* build-it puzzles and Blot's working for Fraction Islands (used by the islands above when they are played) */
const FRC=createFractions({F,any,ri,shuf,SFX,INK,RED,bar,pizza,sweets,sweet,nline,even,uneven,cuts,colour,wrong:TIMES.types.wrong});
const LOGIC=createLogic({SFX,INK,pad:TIMES.pad});
const DEC=createDecimals({F,any,ri,shuf,SFX,INK,RED,choice,pick,think,learn,codesIn,order,type:TIMES.types.type,wrong:TIMES.types.wrong,pad:TIMES.pad});for(const i of [21,22,23])CONTENT[i]=DEC[i];

/* ---------- the week, for the parent report ---------- */
const AT_HOME={
 '1.0':'Cut a sandwich or a roti into 4 pieces together. Ask: are they all the same size? Only then are they quarters.',
 '1.1':'Cut fruit into 3 equal parts. Point to one: "This is one third." Then try 4 and 6 parts.',
 '2.0':'Colour 3 of 5 squares on paper. Ask: what fraction is coloured? Check the bottom number counts all 5.',
 '2.1':'Share 12 sweets or coins into 3 equal groups. Ask: how many is 2 thirds?',
 '3.0':'Draw a line from 0 to 1 and mark quarters. Hop a toy along it and say each fraction out loud.',
 '3.1':'Ask: would you rather have 1/3 or 1/8 of a pizza? Draw both to check.',
 '11.0':'Put coins or beans in 3 rows of 4. Turn the tray. Ask: did the number change?',
 '11.1':'Ask: what is 7 × 6? Then help: what is 5 × 6, and 2 × 6? Add them.',
 '12.0':'Find a tiled floor or a chocolate bar. Work out how many tiles without counting them all.',
 '12.1':'Say the 9 times table and add the digits of each answer. What do you notice?',
 '13.0':'Ask: 14 people, 4 in each car. How many cars? Then: 14 eggs, 4 in a box. How many full boxes?',
 '13.1':'Ask: is 10 × a half bigger or smaller than 10? Why?',
 '21.0':'Measure something in cm, then say it in metres. 45 cm is 0.45 m. What about 5 cm?',
 '21.1':'Ask: which is more, 0.5 or 0.45? Think of it as money: 50 or 45.',
 '22.0':'At the shop, add two prices together. Then work out the change before you pay.',
 '22.1':'Ask: what is 2.5 × 10? If they say 2.50, ask if that is really any bigger.',
 '23.0':'Pick a number, like 60. Find 10% of it. Then use that to find 20% and 5%.',
 '23.1':'Look for a sale sign. Work out what comes off and what you pay.'};
const chapName=k=>{const[i,c]=k.split('.').map(Number),x=byId(i);return c<2?`${CHAP[i]?.[c]?.replace(/^./,m=>m.toUpperCase())||''} (${x?.name})`:`Puzzles and boss (${x?.name})`};
function weekly(){const days=[...Array(7)].map((_,k)=>{const t=new Date();t.setDate(t.getDate()-k);return today(t)});
 const W=new Set(days),A=S.isl.att||{},by={};let r=0,t=0;
 Object.entries(A).forEach(([d,m])=>{if(!W.has(d))return;Object.entries(m).forEach(([k,[a,b]])=>{(by[k]=by[k]||[0,0]);by[k][0]+=a;by[k][1]+=b;r+=a;t+=b})});
 const steps=(S.isl.log||[]).filter(x=>W.has(x.d)),played=new Set([...(S.dates||[]).filter(d=>W.has(d)),...Object.keys(A).filter(d=>W.has(d))]).size;
 const rows=Object.entries(by).map(([k,[a,b]])=>({k,name:chapName(k),r:a,t:b,p:b?a/b:0}));
 const strong=rows.filter(x=>x.t>=4&&x.p>=.8).sort((a,b)=>b.t-a.t),weak=rows.filter(x=>x.t>=3&&x.p<.7&&skill(x.k)!=='understood').sort((a,b)=>a.p-b.p);
 const home=weak[0]&&AT_HOME[weak[0].k]?AT_HOME[weak[0].k]:rows[0]&&AT_HOME[rows.sort((a,b)=>a.p-b.p)[0].k]||'';
 const habits=Object.entries(S.isl.mis).filter(([c,m])=>MISTAKES[c]&&habitOf(m)==='back').map(([c,m])=>({c,t:MISTAKES[c].t,n:m.n,d:m.d})).sort((a,b)=>b.d.localeCompare(a.d)||b.n-a.n);
 const nu=nextUp(),next=nu?`${title(nu.x.id,NODES[nu.k])} on ${nu.x.name}`:'';
 return{days:played,right:r,total:t,steps:steps.length,stepNames:steps.slice(-4).map(x=>`${title(x.i,NODES.find(m=>m.id===x.n)||{t:x.n,ch:2})} (${byId(x.i)?.name})`),strong,weak,home:habits.length?MISTAKES[habits[0].c].home:home,next,habits,fixed:Object.keys(S.isl.mis).filter(c=>MISTAKES[c]&&habitOf(S.isl.mis[c])==='fixed').map(c=>({c,t:MISTAKES[c].t})),stars:total()}}
/* ---------- public ---------- */
const islandsSide=()=>[IC.frac,'Islands',()=>hub()];
return{map:hub,lab:labScreen,logic:()=>Object.entries(S.isl.logic).filter(([k,v])=>KINDS[k]&&v.n).map(([k,v])=>`${KINDS[k].t}: level ${v.lv} of ${TOP}`),leave,backIcon:BACK,built:id=>!!byId(id)?.built,world:w=>{setW(w);mapScreen()},side:islandsSide,stars:total,done,weekly,skills,report:()=>ISLANDS.filter(x=>x.built).map(x=>{const n=NODES.filter(m=>st(x.id,m.id)).length;return n?`${x.name}: ${n} of ${NODES.length} steps, ${stars(x.id)} of 24 stars${done(x.id)?', complete':''}`:''}).filter(Boolean).join('<br>'),_:{LOGIC,CONTENT,NODES,st,run,islandScreen}};
}
