/* What every part of the game shares: saved progress, sounds, the mute button, small helpers and the simple screen parts.
   No 3D here, so the islands, the check and the parent report open without downloading it. */
import { blot } from './blot.js';
import { loadState, loadLegacy, saveState, onAdopt } from '../lib/storage.js';
import { assignDeep, mergeStates } from '../lib/merge.js';

/* things that change while playing. tk = which screen we are on, so a late timer cannot act on the next one.
   ISL = the islands (set by game.js). town = the old 3D town, only once it has been loaded */
export const APP = { tk: 0, acts: [], goBack: null, ISL: null, town: null };

const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
/* ---------- saved progress ---------- */
let S={name:'',done:0,gifts:[],dates:[],snd:1,home:[],log:[],best:0,got:0,last:'',open:0,lv:1,qd:'',qs:[0,0,0,0]};try{const o=loadState(),old=loadLegacy();if(o&&typeof o==='object')S={...S,...o};else if(old&&old.name)S.name=old.name}catch(e){}
S.name=String(S.name||'').slice(0,18);S.done=clamp(S.done|0,0,7);for(const k of['home','log'])if(!Array.isArray(S[k]))S[k]=[];if(!Array.isArray(S.qs)||S.qs.length!==4)S.qs=[0,0,0,0];S.lv=clamp(S.lv|0,1,6);S.best|=0;if(!Array.isArray(S.gifts))S.gifts=[];if(!Array.isArray(S.dates))S.dates=[];
const save=()=>saveState(S);onAdopt(x=>assignDeep(S,mergeStates(S,x)));/* progress from another device */
/* the maths games of the old town: level, right, total */
export const TOPICS=[['num','Big numbers'],['mul','Times and sharing'],['word','Story problems'],['frac','Fractions'],['area','Shapes and space'],['time','Time']];
if(!S.m||typeof S.m!=='object')S.m={};S.ms|=0;for(const [k] of TOPICS){const m=S.m[k];S.m[k]=Array.isArray(m)?[clamp(m[0]|0,1,5),m[1]|0,m[2]|0]:[1,0,0]}
/* ---------- sound ---------- */
let ac;const tone=(f,t=0,d=.12,v=.12,w='sine',to)=>{if(!S.snd)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext);if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=w;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d+.02)}catch(e){}};
const SFX={tap:()=>tone(520,0,.08,.1,'triangle',720),blot:()=>[0,.07,.14].forEach((t,i)=>tone(300+rnd(0,160)+i*40,t,.07,.07,'square')),coin:()=>{tone(988,0,.07,.06,'square');tone(1318,.06,.14,.05,'square')},drop:()=>tone(190,0,.2,.2,'sine',60),clue:()=>[523,659,784].forEach((f,i)=>tone(f,i*.08,.16,.1,'triangle')),win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.11,.24,.1,'triangle')),sad:()=>[392,349,294].forEach((f,i)=>tone(f,i*.18,.26,.1,'triangle')),pop:()=>tone(rnd(700,1100),0,.3,.06,'sawtooth',90),
 /* Pizza Night */ tick:n=>tone(330+n*45,0,.06,.07,'triangle'),cut:()=>{tone(1500,0,.09,.05,'sawtooth',300);tone(150,.05,.14,.16,'sine',70)},hop:n=>tone(300+(n|0)*60,0,.14,.07,'sine',620),yum:()=>[660,880].forEach((f,i)=>tone(f,i*.07,.12,.09,'triangle',f*1.2)),boing:()=>tone(140,0,.7,.16,'sine',900)};
function sndUI(){$('snd').setAttribute('aria-pressed',!!S.snd);$('snd').setAttribute('aria-label',S.snd?'Turn sound off':'Turn sound on');$('wav').setAttribute('d',S.snd?'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11':'M17 9.5l5 5M22 9.5l-5 5');document.querySelectorAll('[data-mute]').forEach(b=>{const l=S.snd?'Turn sound off':'Turn sound on';if(b.getAttribute('aria-label')!==l){b.setAttribute('aria-label',l);b.setAttribute('aria-pressed',!!S.snd);b.classList.toggle('off',!S.snd)}})}
const setSnd=()=>{S.snd=S.snd?0:1;save();sndUI();SFX.tap()};$('snd').onclick=setSnd;sndUI();
/* the same mute button in every game screen */
const muteBtn=()=>`<button class="mute${S.snd?'':' off'}" data-mute aria-pressed="${!!S.snd}" aria-label="${S.snd?'Turn sound off':'Turn sound on'}"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" fill="currentColor"/><path class="on" d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/><path class="off" d="M16.500 9.500l5 5M21.500 9.500l-5 5"/></svg></button>`;
document.addEventListener('click',e=>{if(e.target.closest('[data-mute]')){e.stopPropagation();setSnd()}},true);
/* ---------- voice ---------- */
/* MathBlot has game sounds but no voice yet. Every line Blot says still passes through here, so a voice can be added later
   without touching the games (an earlier try is kept in tools/voice). */
const speak=()=>{};
/* ---------- small helpers ---------- */
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pl=(n,w)=>`${n} ${n===1?w:w+'s'}`.replace('persons','people'),off=(n,lo=1)=>n>lo&&Math.random()<.5?n-1:n+1;
const shuf=a=>{for(let i=a.length;i-->1;){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
/* one missed day in any seven is forgiven */
function streak(){const s=new Set(S.dates),d=new Date;d.setHours(12,0,0,0);const at=i=>{const q=new Date(d);q.setDate(q.getDate()-i);return s.has(ymd(q))};let n=0,f=-99;for(let i=at(0)?0:1;;i++){if(at(i))n++;else if(at(i+1)&&i-f>=7)f=i;else break}return n}
const today=(d=new Date)=>ymd(d),mark=()=>{const t=today();if(!S.dates.includes(t))S.dates=[...S.dates,t].slice(-400);S.best=Math.max(S.best,streak());save()};
/* ---------- pictures of numbers ---------- */
const fr=(a,b)=>`<span class="fr"><u>${a}</u><u>${b}</u></span>`,cm=n=>String(n).replace(/\B(?=(\d{3})+$)/g,','),hm=(m)=>{m=((m%720)+720)%720;return`${Math.floor(m/60)||12}:${String(m%60).padStart(2,'0')}`},dur=m=>`${Math.floor(m/60)?Math.floor(m/60)+' h ':''}${m%60?m%60+' min':''}`.trim(),any=a=>a[ri(0,a.length-1)];
const VC=['#36a9e1','#ff8a3c','#7a5cf0','#22b08a'];
const svg=(w,h,b)=>`<svg viewBox="0 0 ${w} ${h}" class="mv" style="aspect-ratio:${w}/${h}" aria-hidden="true">${b}</svg>`,tx=(x,y,t,s=15,c='#2a1f5c')=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="800" text-anchor="middle" fill="${c}">${t}</text>`;
const V={
 blocks:(...ns)=>{let y=6,o='';ns.forEach((n,k)=>{const h=Math.floor(n/100),t=Math.floor(n/10)%10,u=n%10;let x=64;o+=tx(28,y+28,n,20);for(let i=0;i<h;i++){o+=`<rect x="${x}" y="${y}" width="40" height="40" rx="3" fill="${VC[2]}"/><path d="M${x+10} ${y}v40M${x+20} ${y}v40M${x+30} ${y}v40M${x} ${y+10}h40M${x} ${y+20}h40M${x} ${y+30}h40" stroke="#fff" opacity=".6"/>`;x+=45}for(let i=0;i<t;i++){o+=`<rect x="${x}" y="${y}" width="8" height="40" rx="2" fill="${VC[0]}"/>`;x+=11}x+=6;for(let i=0;i<u;i++)o+=`<rect x="${x+(i%5)*13}" y="${y+6+Math.floor(i/5)*15}" width="10" height="10" rx="2" fill="${VC[1]}"/>`;y+=54});return svg(470,y,o)},
 line:(pts)=>{/* [label under, jump label to next] */const n=pts.length,st=360/(n-1);let o=`<path d="M20 72h400" stroke="#2a1f5c" stroke-width="4" stroke-linecap="round"/>`;pts.forEach(([a,j],i)=>{const x=40+i*st;o+=`<circle cx="${x}" cy="72" r="6" fill="#2a1f5c"/>`+tx(x,98,a,17);if(j)o+=`<path d="M${x} 64Q${x+st/2} 14 ${x+st} 64" fill="none" stroke="${VC[1]}" stroke-width="4"/>`+tx(x+st/2,30,j,16,'#c2410c')});return svg(440,106,o)},
 grid:(w,h,sp=0,cut,edge)=>{const s=Math.min(30,Math.floor(300/w),Math.floor(150/h)),W0=w*s,H0=h*s;let o='';for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(cut&&x>=w-cut[0]&&y<cut[1])continue;o+=`<rect x="${30+x*s}" y="${22+y*s}" width="${s-2}" height="${s-2}" rx="2" fill="${sp&&y>=sp?VC[1]:edge?'#c9efd9':VC[3]}"/>`}if(edge)o+=`<rect x="28" y="20" width="${W0+2}" height="${H0+2}" fill="none" stroke="#f2503f" stroke-width="5"/>`;return svg(W0+60,H0+34,o+tx(30+W0/2,15,w)+tx(14,26+H0/2,h))},
 frac:(...f)=>{let o='';f.forEach(([a,b],i)=>{const y=6+i*44,w=300/b;for(let k=0;k<b;k++)o+=`<rect x="${70+k*w}" y="${y}" width="${w-2}" height="34" rx="4" fill="${k<a?VC[i%4]:'#e4dffb'}"/>`;o+=tx(34,y+24,`${a}/${b}`,19)});return svg(380,f.length*44+6,o)},
 bars:(...r)=>{const m=Math.max(...r.map(x=>x[1]));let o='';r.forEach(([t,v,l],i)=>{const w=Math.max(34,v/m*270);o+=tx(52,28+i*42,t,15)+`<rect x="112" y="${6+i*42}" width="${w}" height="32" rx="7" fill="${VC[i%4]}"/>`+tx(112+w/2,28+i*42,l===undefined?v:l,17,'#fff')});return svg(400,r.length*42+8,o)},
 clock:(...c)=>{let o='';c.forEach((m,i)=>{const x=60+i*140,a=m%60/60*6.283,b=(m%720)/720*6.283;o+=`<circle cx="${x}" cy="56" r="48" fill="#fff" stroke="#2a1f5c" stroke-width="5"/>`;for(let k=0;k<12;k++)o+=`<circle cx="${x+Math.sin(k*.5236)*40}" cy="${56-Math.cos(k*.5236)*40}" r="2.500" fill="#2a1f5c"/>`;o+=`<path d="M${x} 56L${x+Math.sin(b)*22} ${56-Math.cos(b)*22}" stroke="#2a1f5c" stroke-width="6" stroke-linecap="round"/><path d="M${x} 56L${x+Math.sin(a)*35} ${56-Math.cos(a)*35}" stroke="#f2503f" stroke-width="4" stroke-linecap="round"/>`+tx(x,124,hm(m),18);if(i<c.length-1)o+=`<path d="M${x+58} 56h22m-8-7l8 7-8 7" stroke="#2a1f5c" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`});return svg(c.length*140-20,130,o)}};
/* ---------- screen parts ---------- */
const TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l5 5L20 7"/></svg>',CROSS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',STAR=on=>`<svg viewBox="0 0 24 24"><path d="M12 1.500l3.200 6.800 7.300.9-5.400 5.100 1.400 7.300L12 18l-6.500 3.600 1.400-7.300L1.500 9.200l7.300-.9Z" fill="${on?'#ffcf33':'#ffffffc9'}" stroke="#2a1f5c" stroke-width="1.700" stroke-linejoin="round"/></svg>`;
function dots(n,of,pop){$('dots').classList.toggle('many',of>6);$('dots').innerHTML=[...Array(of)].map((_,i)=>STAR(i<n)).join('');$('dots').setAttribute('aria-label',`${n} of ${of} stars`);if(pop&&n)$('dots').children[n-1].classList.add('pop')}
const task=t=>{$('task').hidden=!t;$('task').textContent=t||''};
function say(f,t,btns=[],cls=''){$('full').hidden=true;$('ui').hidden=false;$('face').innerHTML=blot(f);const b=$('bub');b.innerHTML=t;b.style.animation='none';void b.offsetWidth;b.style.animation='';$('btns').className=cls;$('btns').innerHTML=btns.map((x,i)=>`<button data-b="${i}" class="${x[2]||''}">${x[0]}</button>`).join('');APP.acts=btns.map(x=>x[1]);SFX.blot();speak(t);APP.town?.offset()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b||b.disabled||b.closest('#isl'))return;/* the islands and 3D games handle their own buttons */SFX.tap();APP.acts[+b.dataset.b]?.(b)});
const full=(h,a)=>{$('ui').hidden=true;$('pic').hidden=true;task('');$('full').hidden=false;$('full').innerHTML=h;$('full').scrollTop=0;APP.acts=a;APP.town?.offset()};
const pic=h=>{$('pic').hidden=!h;$('pic').innerHTML=h||''};
const later=(f,ms)=>{const k=APP.tk;setTimeout(()=>{if(k===APP.tk)f()},calm?Math.min(ms,200):ms)};
/* put the screen back to empty. The town, if it is there, also clears its puzzle */
function clear(){APP.tk++;$('pic').onclick=null;pic('');APP.town?.quiet()}
/* the Back button: to the town, to the learning home, or wherever `to` says */
const hud=(g,to)=>{$('hud').hidden=false;$('gu').hidden=!!g;APP.goBack=to||(g?()=>APP.town?APP.town.map():APP.ISL.map():()=>APP.ISL.map())};

export { $, calm, rnd, lerp, clamp, S, save, tone, SFX, sndUI, muteBtn, speak, ri, pl, off, shuf, esc, ymd, streak, today, mark, fr, cm, hm, dur, any, VC, svg, tx, V, TICK, CROSS, STAR, dots, task, say, full, pic, later, clear, hud };
