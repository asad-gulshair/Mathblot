/* Try-it demo (catch Blot's mistake) and the 'who is learning' setup dialog. */
import {loadState} from '../lib/storage.js';


{
const $h=i=>document.getElementById(i),F=(a,b)=>`<span class="lf"><span>${a}</span><span>${b}</span></span>`;
let saved=loadState()||{};
const face=()=>document.querySelectorAll('#home .bl').forEach(e=>{e.innerHTML=window.__blot?window.__blot(e.dataset.face):''});addEventListener('load',()=>{face();show()});face();
/* demo puzzles: [question, lines, wrong line, Blot's boast, fix picture, fix words] */
const pz=(n,c,col)=>{let s='';for(let i=0;i<n;i++){const a=i/n*6.283-1.571,b=(i+1)/n*6.283-1.571,x=c[0],y=c[1],r=c[2];s+=`<path d="M${x} ${y}L${x+Math.cos(a)*r} ${y+Math.sin(a)*r}A${r} ${r} 0 0 1 ${x+Math.cos(b)*r} ${y+Math.sin(b)*r}Z" fill="${i===0?col:'#ffe7a8'}" stroke="#2a1f5c" stroke-width="2.500"/>`}return s};
const bar=(n,k,y,col,lab)=>{let s='';for(let i=0;i<n;i++)s+=`<rect x="${4+i*136/n}" y="${y}" width="${136/n-3}" height="22" rx="4" fill="${i<k?col:'#ebe8fb'}"/>`;return s+`<text x="146" y="${y+17}" font-size="15" font-family="Lexend" fill="#2a1f5c">${lab}</text>`};
const P=[
 [`Which is bigger: ${F(1,6)} or ${F(1,3)}?`,[`${F(1,3)} is 1 slice when cut into 3`,`${F(1,6)} is 1 slice when cut into 6`,`6 is more than 3, so ${F(1,6)} is bigger`],2,'Easy one. I checked it twice!',`<svg viewBox="0 0 170 82" aria-label="Two pizzas: one third is a bigger slice than one sixth">${pz(3,[40,40,34],'#f2503f')+pz(6,[126,40,34],'#f2503f')}</svg>`,`<strong>More slices means smaller slices.</strong> Cut a pizza for 6 friends and each slice is smaller than for 3. So ${F(1,3)} is bigger.`],
 [`${F(1,2)} + ${F(1,4)} = ?`,[`${F(1,2)} is the same as ${F(2,4)}`,`${F(2,4)} + ${F(1,4)} = ${F(3,8)}`,`Answer: ${F(3,8)}`],1,'Fractions are my favourite!',`<svg viewBox="0 0 190 84" aria-label="Bars: two quarters plus one quarter make three quarters">${bar(4,2,4,'#6a53ea','2/4')+bar(4,1,32,'#36a9e1','1/4')+bar(4,3,60,'#128a5c','3/4')}</svg>`,`<strong>The bottom number is the slice size, so it stays 4.</strong> Two quarters and one more quarter make ${F(3,4)}.`],
 [`3 × ${F(2,5)} = ?`,[`That means 3 groups of ${F(2,5)}`,`Top: 3 × 2 = 6`,`Bottom: 3 × 5 = 15, so ${F(6,15)}`],2,'Multiplying is easy for robots.',`<svg viewBox="0 0 190 84" aria-label="Three groups of two fifths make six fifths">${bar(5,2,4,'#6a53ea','2/5')+bar(5,2,32,'#6a53ea','2/5')+bar(5,2,60,'#6a53ea','2/5')}</svg>`,`<strong>The pieces stay fifths.</strong> Three groups of 2 fifths make 6 fifths: ${F(6,5)}, more than one whole.`]];
const RING='<svg class="ring" viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true"><path d="M30 8C120-2 330 0 388 16c14 22-12 42-90 48C190 72 40 70 12 52-8 36 4 14 60 6"/></svg>';
let k=0;
function show(){const[q,L,bad,boast,pic,why]=P[k];$h('qq').innerHTML=q;$h('say').textContent=boast;$h('fix').className='fix';$h('fix').innerHTML='';$h('more').hidden=true;$h('hint').hidden=false;
 document.querySelector('#demo .peek').innerHTML=window.__blot?window.__blot('proud'):'';
 $h('wk').innerHTML=L.map((l,i)=>`<button class="ln" data-i="${i}"><b>${i+1}</b><span>${l}</span>${RING}</button>`).join('');
 $h('wk').onclick=e=>{const b=e.target.closest('.ln');if(!b||b.classList.contains('bad'))return;const i=+b.dataset.i;
  if(i!==bad){b.classList.add('ok');b.disabled=true;$h('say').textContent=i<bad?'See? That line is perfect.':'That line only follows the one before it.';return}
  b.classList.add('bad');$h('hint').hidden=true;$h('say').textContent='Oops. You caught me!';document.querySelector('#demo .peek').innerHTML=window.__blot?window.__blot('oops'):'';
  $h('fix').innerHTML=pic+`<p>${why}</p>`;$h('fix').className='fix h-on';$h('more').hidden=false;$h('wk').querySelectorAll('.ln').forEach(x=>x.disabled=true)}}
$h('nextq').onclick=()=>{k=(k+1)%P.length;show()};show();
/* setup: who, then level */
const IC={me:'<svg viewBox="0 0 64 64"><circle cx="32" cy="22" r="12" fill="#ff8a3c" stroke="#2a1f5c" stroke-width="3.500"/><path d="M12 58q0-20 20-20t20 20Z" fill="#6a53ea" stroke="#2a1f5c" stroke-width="3.500" stroke-linejoin="round"/></svg>',kid:'<svg viewBox="0 0 64 64" stroke="#2a1f5c" stroke-width="3.500" stroke-linejoin="round"><circle cx="22" cy="18" r="10" fill="#ff8a3c"/><path d="M4 58q0-22 18-22t18 22Z" fill="#6a53ea"/><circle cx="46" cy="32" r="8" fill="#ffcf33"/><path d="M32 58q0-16 14-16t14 16Z" fill="#36c3d6"/></svg>',cls:'<svg viewBox="0 0 64 64" stroke="#2a1f5c" stroke-width="3.500" stroke-linejoin="round"><rect x="6" y="8" width="52" height="32" rx="4" fill="#128a5c"/><path d="M14 18h16M14 28h26" stroke="#fff" stroke-linecap="round"/><circle cx="16" cy="50" r="6" fill="#ff8a3c"/><circle cx="32" cy="50" r="6" fill="#ffcf33"/><circle cx="48" cy="50" r="6" fill="#36c3d6"/></svg>'};
const WHO=[['kid','My child','I am setting this up for my child'],['me','Me','I want to learn or brush up myself'],...(saved.who==='cls'?[['cls','My students','I teach a class or a group']]:[])];
const LV=[['beg','Beginner','What is half of 8 sweets?',1],['int','Intermediate',`Which is bigger: ${F(2,3)} or ${F(3,5)}?`,2],['adv','Advanced',`${F(3,4)} ÷ ${F(1,8)} = ?`,3],['ns','Not sure','A 2-minute check will decide.',0]];
const LVNOTE={beg:'You start on Pizza Island with pictures and simple fractions.',int:'You start on Sweet Shop Isle: fractions like 3/4 and fractions of a group. Pizza Island stays open for a warm-up.',adv:"Advanced islands are still being built, so a 2-minute check will find the best place to start for now.",ns:'8 quick questions find the right island for you.'};
let who='',lvl='',page=0,back=null;
const meter=n=>n?`<span class="meter" aria-label="Level ${n} of 3">${[1,2,3].map(x=>`<i class="${x<=n?'h-on':''}"></i>`).join('')}</span>`:'<span></span>';
function draw(){const B=$h('box');
 if(page===0)B.innerHTML=`<div class="h-top"><div class="pips"><i class="h-on"></i><i></i></div><button class="h-x" id="sx">Close</button></div><h2 id="sth">Who is learning?</h2><p class="sub">This sets up the starting point and the progress report.</p><div class="opts c${WHO.length}">${WHO.map(([v,t,s])=>`<button class="h-opt" data-v="${v}" aria-pressed="${who===v}">${IC[v]}<b>${t}</b><span>${s}</span></button>`).join('')}</div>`;
 else B.innerHTML=`<div class="h-top"><div class="pips"><i class="h-on"></i><i class="h-on"></i></div><button class="h-x" id="sx">Close</button></div><h2 id="sth">${who==='kid'?'Which level fits your child?':who==='cls'?'Which level fits your students?':'Which level fits you?'}</h2><p class="sub">Choose by the example. You can change it any time.</p><div class="opts lv">${LV.map(([v,t,ex,n])=>`<button class="h-opt" data-v="${v}" aria-pressed="${lvl===v}"><b>${t}</b><span class="ex2">${ex}</span>${meter(n)}</button>`).join('')}</div>${lvl?`<p class="lvnote">${LVNOTE[lvl]}${lvl==='beg'||lvl==='int'?' <button class="lnk" id="sck">Take the 2-minute check instead</button>':''}</p>`:''}<div class="boxacts"><button class="ghost" id="sb">Back</button><button class="cta" id="sgo" ${lvl?'':'disabled'}>${lvl==='ns'||lvl==='adv'?'Start the check':'Start playing'}</button></div>`;
 $h('sx').onclick=close;B.querySelectorAll('.h-opt').forEach(o=>o.onclick=()=>{if(page===0){who=o.dataset.v;page=1;draw();B.querySelector('.h-opt').focus()}else{lvl=o.dataset.v;draw();$h('sgo').focus()}});
 if(page===1){$h('sb').onclick=()=>{page=0;draw()};$h('sgo').onclick=()=>go();const c=$h('sck');if(c)c.onclick=()=>go(true)}}
function open(e){back=e&&e.currentTarget;page=0;$h('setup').hidden=false;draw();$h('box').querySelector('.h-opt').focus()}
function close(){$h('setup').hidden=true;back&&back.focus()}
function go(check){if(!window.__go){$h('box').innerHTML='<h2>Almost there</h2><p class="sub">The game is still loading, or this device cannot show 3D. Wait a moment, then press Start playing again.</p><button class="cta" id="sr">Try again</button>';$h('sr').onclick=()=>{page=1;draw()};return}$h('setup').hidden=true;$h('home').hidden=true;window.__go(who,lvl,check)}
document.querySelectorAll('#home [data-start]').forEach(b=>b.addEventListener('click',open));
$h('setup').addEventListener('click',e=>{if(e.target.id==='setup')close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$h('setup').hidden)close()});
window.__lpOpen&&window.__lpOpen(open);
}
