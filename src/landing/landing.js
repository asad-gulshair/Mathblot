import {ART} from './art.js';
import {loadState} from '../lib/storage.js';

/* front page: hero art, journey, islands, chocolate puzzle, tabs, returning players */
(()=>{const $h=i=>document.getElementById(i),A=ART,INK=A.INK;
let saved=loadState()||{};
const back=!!(saved.who||saved.done||saved.ms);
/* hero: four islands on a dotted route, with a boat */
const spots=[[170,330,1.250],[500,250,1],[700,420,.9],[780,170,.85]];
$h('heroart').innerHTML=`<svg viewBox="0 40 880 460"><path d="M170 330C300 250 400 230 500 250S640 430 700 420 760 220 780 170" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round" opacity=".95"/>
${[[620,90],[380,120],[420,470],[860,320],[60,470]].map(([x,y])=>`<path d="M${x-26} ${y}q13-10 26 0t26 0" fill="none" stroke="#ffffff90" stroke-width="5" stroke-linecap="round"/>`).join('')}
${spots.map(([x,y,s],i)=>`<g transform="translate(${x-75*s*1.6} ${y-56*s*1.6}) scale(${s*1.6})">${A.islandG(i,i<3)}</g>`).join('')}
${spots.slice(1).map(([x,y],i)=>`<text x="${x}" y="${y+80}" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="22" fill="${INK}" opacity=".75">${A.ISLANDS[i+1][0]}</text>`).join('')}
<g transform="translate(330 400) rotate(-6) scale(.9)"><path d="M-44 0h88l-16 22h-56Z" fill="#b57a4c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M0 0v-64l40 54Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-4 0v-56l-30 50Z" fill="#ffcf33" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g></svg>`;
/* journey */
const ST=[['Learn','#36a9e1','Pictures explain the idea first.','<path d="M6 8q10-5 20 0v18q-10-5-20 0Z" fill="#fff"/><path d="M26 8q10-5 20 0v18q-10-5-20 0Z" fill="#fff"/>'],
 ['Practice','#22b08a','Gets harder when you are right, easier when you are stuck.','<circle cx="26" cy="18" r="13" fill="#fff"/><path d="M20 18l4 4 8-8" stroke="#22b08a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
 ['Challenge','#ff8a3c','Problems with more than one step.','<path d="M26 4l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" fill="#fff"/>'],
 ['Puzzle Lab','#7a5cf0','Puzzles with no fixed method.','<path d="M12 10h9a4 4 0 1 1 8 0h9v9a4 4 0 1 0 0 8v9H29a4 4 0 1 0-8 0h-9Z" fill="#fff"/>'],
 ['Boss Hunt','#f2503f','Solve hard problems to catch Blot.','<path d="M10 28l4-16 7 8 5-12 5 12 7-8 4 16Z" fill="#ffcf33"/><rect x="10" y="28" width="32" height="5" rx="2" fill="#ffcf33"/>'],
 ['Reward','#ffcf33','The boat key, a new pet and a new island.','<circle cx="16" cy="20" r="9" fill="#fff"/><path d="M25 20h20M40 20v7M34 20v5" stroke="#fff" stroke-width="5" stroke-linecap="round"/>']];
$h('steps').innerHTML=ST.map(([t,c,d,ic])=>`<li><span class="ic" style="--c:${c}"><svg viewBox="0 0 52 40" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round" aria-hidden="true">${ic}</svg></span><b>${t}</b><span>${d}</span></li>`).join('');
/* the 8 islands */
$h('islrow').innerHTML=A.ISLANDS.map(([n,c,d],i)=>`<div class="${i>2?'soon':i===2?'plus':''}">${A.island(i,true)}<b>${n}</b><span>${d}</span><em>${i<2?'Free':i<3?'Plus':'Coming soon'}</em></div>`).join('');
/* tabs */
const tabs=[...document.querySelectorAll('#home .lp-tabs button')];
tabs.forEach(b=>b.onclick=()=>{tabs.forEach(x=>x.setAttribute('aria-selected',x===b));document.querySelectorAll('#home .lp-panel').forEach(p=>p.hidden=p.dataset.panel!==b.dataset.tab)});
/* chocolate puzzle: 12 squares, cut into 3 equal pieces */
const cut=new Set;let done=false,tries=0;
/* chocolate puzzle (easy) */
const draw=()=>{let s='';for(let q=0;q<12;q++)s+=`<rect x="${10+q*50}" y="20" width="50" height="80" fill="${done?'#c48a5a':'#b57a4c'}" stroke="#8a5a36" stroke-width="2"/>`;s+=`<rect x="10" y="20" width="600" height="80" fill="none" stroke="${INK}" stroke-width="4"/>`;
 for(let q=1;q<12;q++){const x=10+q*50,on=cut.has(q);s+=`<g class="k" data-k="${q}"><rect x="${x-20}" y="0" width="40" height="120" fill="transparent"/><path d="M${x} 6v108" stroke="${on?'#f2503f':'#fff'}" stroke-width="${on?8:3}" stroke-dasharray="${on?'none':'6 6'}" stroke-linecap="round"/></g>`}
 $h('chocbar').innerHTML=s;const p=cut.size+1;$h('choccount').textContent=`${p} piece${p>1?'s':''}`};
const say=(t,k,f)=>{const e=$h('chocsay');e.className='lp-say'+(k?' lp-'+k:'');e.querySelector('p').innerHTML=t;const b=e.querySelector('.bl');b.dataset.face=f||'happy';if(window.__blot)b.innerHTML=window.__blot(b.dataset.face)};
$h('chocbar').addEventListener('click',e=>{const g=e.target.closest('[data-k]');if(!g||done)return;const q=+g.dataset.k;cut.has(q)?cut.delete(q):cut.add(q);draw()});
const chk=()=>{if(done)return;const p=cut.size+1;tries++;
 if(p!==3)return say(p===1?'Place your knife on the dotted lines first.':`You made ${p} pieces. We need 3.`,'no','think');
 if(![...cut].every(q=>q%4===0))return say(tries>1?'Count the squares in each piece. 12 squares shared by 3 pieces: how many each?':'3 pieces, but are they the same size? Count the squares.','no','think');
 done=true;draw();say('Perfect! Every piece has 4 squares, so each one is <b>one third</b>. That\'s the kind of thinking you do on every island.','ok','proud');$h('chocgo').textContent='Play the islands';$h('chocgo').onclick=e=>open_(e)};$h('chocgo').onclick=chk;
$h('chocreset').onclick=()=>{cut.clear();done=false;tries=0;draw();say('Take your time. Count the squares!');$h('chocgo').textContent='Check my cuts';$h('chocgo').onclick=chk};
draw();
let open_=()=>{};window.__lpOpen=f=>open_=f;
/* returning players */
if(back){$h('newacts').hidden=true;$h('backacts').hidden=false;$h('cont').hidden=false;
 const n=Object.values((saved.isl||{}).n||{}).reduce((a,b)=>a+(b|0),0);$h('prog').innerHTML=`<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 1.500l3.200 6.800 7.300.9-5.400 5.100 1.400 7.300L12 18l-6.500 3.600 1.400-7.300L1.500 9.200l7.300-.9Z" fill="#ffcf33" stroke="${INK}" stroke-width="1.600"/></svg>${n} stars so far`}
const goOn=()=>{$h('home').hidden=true;if(window.__toIslands)window.__toIslands()};
$h('cont').onclick=goOn;$h('cont2').onclick=goOn;
/* nav shadow when scrolled */
$h('home').addEventListener('scroll',()=>document.querySelector('#home .lp-nav').classList.toggle('sc',$h('home').scrollTop>10),{passive:true});

/* make one whole (hard): pick pieces from 1/2, 1/3, 1/4, 1/6, 1/12 that add to exactly 1 */
(()=>{const P=[[1,2],[1,3],[1,4],[1,6],[1,12]],L=12,C=['#ff8a3c','#36a9e1','#22b08a','#7a5cf0','#ff6fa5'];const sel=new Set;let done=false,tries=0;
 const F=(a,b)=>`<span class="if"><u>${a}</u><u>${b}</u></span>`;
 const sum=()=>[...sel].reduce((t,i)=>t+L/P[i][1],0);
 const draw=()=>{const t=sum();let x=0;
  $h('wbar').innerHTML=[...sel].sort((a,b)=>a-b).map(i=>{const w=L/P[i][1]/L*100;const h=`<i style="left:${x}%;width:${Math.min(w,Math.max(0,100-x))}%;background:${C[i]}">${F(1,P[i][1])}</i>`;x+=w;return h}).join('')+(t>L?'<b class="over">too much</b>':'');
  $h('wchips').innerHTML=P.map(([a,b],i)=>`<button class="lp-chip${sel.has(i)?' on':''}" data-i="${i}" aria-pressed="${sel.has(i)}" ${done?'disabled':''}>${F(a,b)}</button>`).join('');
  $h('wsum').textContent=t===0?'0 so far':`${t} twelfths so far${t===L?' (one whole!)':t>L?' (more than one whole)':''}`};
 const say=(t,k,f)=>{const e=$h('wsay');e.className='lp-say'+(k?' lp-'+k:'');e.querySelector('p').innerHTML=t;const b=e.querySelector('.bl');b.dataset.face=f||'think';if(window.__blot)b.innerHTML=window.__blot(b.dataset.face)};
 $h('wchips').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b||done)return;const i=+b.dataset.i;sel.has(i)?sel.delete(i):sel.add(i);draw()});
 $h('wgo').onclick=()=>{if(done)return open_();const t=sum();tries++;
  if(!sel.size)return say('Tap some pieces first.','no');
  if(t<L)return say(`Not full yet: you have ${t} of 12 twelfths. ${tries>1?'Try adding a bigger piece and swapping a small one.':'What piece is missing?'}`,'no');
  if(t>L)return say(`That's more than one whole: ${t} twelfths. Take a piece away.`,'no');
  done=true;draw();const w=[...sel].sort((a,b)=>a-b).map(i=>F(1,P[i][1])).join(' + ');
  say(`Exactly one whole: ${w} = 1. ${sel.size===3&&sel.has(0)&&sel.has(1)&&sel.has(3)?'There is another way too!':'Nice: there is more than one way.'} Puzzles like this are on every island.`,'ok','proud');$h('wgo').textContent='Play the islands'};
 $h('wreset').onclick=()=>{sel.clear();done=false;tries=0;draw();say('Hint: think about what each piece is in sixths, or twelfths.');$h('wgo').textContent='Check'};
 draw()})();
})();