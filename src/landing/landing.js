import {ART} from './art.js';
import {loadState} from '../lib/storage.js';

/* front page: hero art, journey, islands, chocolate puzzle, tabs, returning players */
(()=>{const $h=i=>document.getElementById(i),A=ART,INK=A.INK;
let saved=loadState()||{};
const back=!!(saved.who||saved.done||saved.ms);
/* hero: today's puzzle at three levels. You answer first, then Blot answers, then the reason. */
const HP=(()=>{const box=$h('hpzb');let lv=0,mine=null,pick=[],gen=0;
 const INKc='#2a1f5c',RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const coinSvg=(v,sz=72)=>`<svg viewBox="0 0 64 64" width="${sz}" height="${sz}" aria-hidden="true"><circle cx="32" cy="34" r="28" fill="${INKc}"/><circle cx="32" cy="31" r="28" fill="${v>=10?'#ffcf33':v>=5?'#dfe6ef':'#e7a24f'}" stroke="${INKc}" stroke-width="4"/><circle cx="32" cy="31" r="19" fill="none" stroke="${INKc}" stroke-width="2" opacity=".3"/><path d="M15 22a19 19 0 0 1 12-9" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><text x="32" y="${v>=10?40:41}" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="${v>=10?24:26}" fill="${INKc}">${v}</text></svg>`;
 const jar=a=>{const pos=[[60,138],[96,138],[78,104]];return`<svg viewBox="0 0 156 176" class="hpz-jarsvg" aria-hidden="true"><path d="M30 34h96v8c14 8 18 22 18 40v66c0 14-10 22-24 22H36c-14 0-24-8-24-22V82c0-18 4-32 18-40Z" fill="#e9f7ff" stroke="${INKc}" stroke-width="5" stroke-linejoin="round"/><rect x="24" y="16" width="108" height="22" rx="8" fill="#ff8a3c" stroke="${INKc}" stroke-width="5"/><path d="M28 78v56" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>${a.map((v,k)=>`<g transform="translate(${pos[k][0]-24} ${pos[k][1]-24})">${coinSvg(v,48).replace('<svg ','<svg x="0" y="0" ')}</g>`).join('')}</svg>`};
 const tri='<path d="M0-14L13 9H-13Z" fill="#ff8a3c" stroke="#2a1f5c" stroke-width="3" stroke-linejoin="round"/>',sq='<rect x="-12" y="-12" width="24" height="24" rx="3" fill="#36a9e1" stroke="#2a1f5c" stroke-width="3"/>',ci='<circle r="13" fill="#22b08a" stroke="#2a1f5c" stroke-width="3"/>';
 const scale=(L,R,x)=>`<g transform="translate(${x} 0)"><path d="M0 118v-74" stroke="#2a1f5c" stroke-width="6" stroke-linecap="round"/><path d="M-30 122h60" stroke="#2a1f5c" stroke-width="7" stroke-linecap="round"/><path d="M-78 44h156" stroke="#2a1f5c" stroke-width="6" stroke-linecap="round"/><circle cy="44" r="7" fill="#ffcf33" stroke="#2a1f5c" stroke-width="3"/>
  <path d="M-78 44l-22 34h44Z M78 44l-22 34h44Z" fill="none" stroke="#2a1f5c" stroke-width="2.500" opacity=".6"/><path d="M-104 78h52M52 78h52" stroke="#2a1f5c" stroke-width="6" stroke-linecap="round"/>
  ${L.map((g,k)=>`<g transform="translate(${-78+(k-(L.length-1)/2)*28} 62)">${g}</g>`).join('')}${R.map((g,k)=>`<g transform="translate(${78+(k-(R.length-1)/2)*28} 62)">${g}</g>`).join('')}</g>`;
 const triN=n=>`<span class="hpz-tris" aria-hidden="true">${'<svg viewBox="-15 -16 30 28" width="22" height="20">'+tri+'</svg>'}</span>`;
 const tag=(t,c)=>`<svg viewBox="0 0 120 64" class="hpz-tagsvg" aria-hidden="true"><path d="M4 32 26 6h86a6 6 0 0 1 6 6v40a6 6 0 0 1-6 6H26Z" fill="${c}" stroke="${INKc}" stroke-width="4" stroke-linejoin="round"/><circle cx="26" cy="32" r="6" fill="#fff" stroke="${INKc}" stroke-width="3"/><text x="72" y="42" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="28" fill="${INKc}">${t}</text></svg>`;
 const jacket=`<svg viewBox="0 0 300 120" class="hpz-pic" role="img" aria-label="A jacket with a price tag of 100, then 20% off, then another 20% off"><g transform="translate(20 6)"><path d="M30 10l22-8 10 12 10-12 22 8 26 30-16 14-10-10v70H28V44L18 54 2 40Z" fill="#7a5cf0" stroke="${INKc}" stroke-width="5" stroke-linejoin="round"/><path d="M62 14v92" stroke="${INKc}" stroke-width="4"/><circle cx="72" cy="50" r="4" fill="#ffcf33"/><circle cx="72" cy="72" r="4" fill="#ffcf33"/></g><g transform="translate(150 10)">${tag('100','#fff').replace('<svg ','<svg x="0" y="0" width="120" height="64" ')}</g><g transform="translate(150 66) rotate(-6)"><rect width="66" height="34" rx="8" fill="#f2503f" stroke="${INKc}" stroke-width="4"/><text x="33" y="24" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="18" fill="#fff">-20%</text></g><g transform="translate(222 70) rotate(5)"><rect width="66" height="34" rx="8" fill="#f2503f" stroke="${INKc}" stroke-width="4"/><text x="33" y="24" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="18" fill="#fff">-20%</text></g></svg>`;
 const P=[
  {dare:'I can fill my jar with <b>exactly 20</b> using <b>3 coins</b>. Bet you can\'t do it first!',q:'Tap <b>3 coins</b> that add up to <b>20</b>.',kind:'coins',coins:[1,2,5,10],
   blot:`<b>10 + 10</b>. That's 3 coins!`,
   ok:a=>a.length===3&&a.reduce((x,y)=>x+y,0)===20,
   why:'Blot used only 2 coins. With exactly 3 coins, the way to make 20 is <b>10 + 5 + 5</b>.',
   wrong:a=>a.length!==3?`That's ${a.length} coin${a.length===1?'':'s'}. The puzzle needs exactly 3.`:`Those 3 coins make ${a.reduce((x,y)=>x+y,0)}, not 20.`},
  {dare:'Both scales balance. I worked out the answer in one second. Can you?',q:'<b>How many triangles</b> balance one circle?',kind:'pick',opts:['3','4','6'],ans:1,
   pic:`<svg viewBox="0 0 440 130" class="hpz-pic" role="img" aria-label="Scale 1: two triangles balance one square. Scale 2: two squares balance one circle.">${scale([tri,tri],[sq],110)}${scale([sq,sq],[ci],330)}</svg>`,
   blot:'<b>3</b>, because 2 + 1 = 3.',
   why:'One circle = 2 squares, and each square = 2 triangles. So one circle = <b>4 triangles</b>. Blot added numbers instead of swapping shapes.'},
  {dare:'Two discounts of 20%? Easy. Most grown-ups get this one wrong. Will you?',q:'Price <b>100</b>, then <b>20% off</b>, then <b>another 20% off</b> the new price. What do you pay?',kind:'pick',opts:['60','64','80'],ans:1,pic:jacket,tags:1,
   blot:'<b>60</b>, because 20% + 20% = 40% off.',
   why:'The first 20% off makes it <b>80</b>. The second 20% is taken from 80, which is 16, so you pay <b>64</b>. That is only 36% off in total, not 40%.'}];
 const face=f=>window.__blot?window.__blot(f):'';
 const stage=(f,t,btns='')=>`<div class="hpz-bub" id="hpzt" aria-live="polite"><p>${t}</p>${btns}</div><span class="hpz-blot bl" data-face="${f}">${face(f)}</span>`;
 function draw(){const p=P[lv];mine=null;pick=[];gen++;box.dataset.k=p.kind;
  box.innerHTML=`<div class="hpz-stage" id="hpzs">${stage('happy',p.dare)}</div><p class="hpz-q">${p.q}</p>${p.pic||''}<div class="hpz-ans" id="hpza"></div>`;
  const A=$h('hpza');
  if(p.kind==='coins'){A.innerHTML=`<div class="hpz-cplay"><div class="hpz-jar" id="hpztr" aria-label="Your jar">${jar([])}<b class="hpz-sum" id="hpzsum">0</b><span class="hpz-dots" id="hpzdots"></span></div><div class="hpz-coins">${p.coins.map(v=>`<button class="hpz-coin" data-v="${v}" aria-label="Add a ${v} coin">${coinSvg(v)}</button>`).join('')}</div></div><div class="hpz-row"><button class="lp-btn hpz-go" id="hpzgo">Beat Blot!</button><button class="lp-btn ghostw sm" id="hpzclr">Empty jar</button></div>`;
   const tray=bump=>{const t=$h('hpztr');t.querySelector('svg').outerHTML=jar(pick);const s=pick.reduce((x,y)=>x+y,0),e=$h('hpzsum');e.textContent=s;e.classList.toggle('hit',s===20&&pick.length===3);if(bump&&!RM){e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
    $h('hpzdots').innerHTML=[0,1,2].map(k=>`<i class="${k<pick.length?'on':''}"></i>`).join('')};tray();
   A.querySelectorAll('.hpz-coin').forEach(b=>b.onclick=()=>{if(mine)return;if(pick.length>=3)return say('think','My jar only holds 3 coins! Tap <b>Empty jar</b> to start again.');const v=+b.dataset.v;
    pick.push(v);const g0=gen,done=()=>{if(g0!==gen)return;tray(1);if(pick.length===3&&!mine)say('happy',`Your jar has ${pick.reduce((x,y)=>x+y,0)}. Ready? Press <b>Beat Blot!</b>`)};
    if(RM)return done();const r=b.getBoundingClientRect(),j=$h('hpztr').getBoundingClientRect(),c=b.cloneNode(true);c.className='hpz-fly';c.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.append(c);
    const an=c.animate([{transform:'translate(0,0) scale(1) rotate(0)'},{transform:`translate(${(j.left+j.width/2-r.left-r.width/2)*.6}px,${j.top-r.top-60}px) scale(.9) rotate(180deg)`,offset:.55},{transform:`translate(${j.left+j.width/2-r.left-r.width/2}px,${j.top+j.height*.55-r.top-r.height/2}px) scale(.6) rotate(360deg)`,opacity:.4}],{duration:420,easing:'cubic-bezier(.3,.7,.4,1)'});an.onfinish=()=>{c.remove();done()};
    b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap')});
   $h('hpzclr').onclick=()=>{if(mine)return;pick=[];tray();say('happy',p.dare)};
   $h('hpzgo').onclick=()=>{if(mine)return;if(!pick.length)return say('think','Tap coins to drop them in the jar first!');mine=pick.slice();reveal(p.ok(mine),p.ok(mine)?'':p.wrong(mine))}}
  else{A.innerHTML=`<div class="hpz-opts${p.tags?' tags':''}">${p.opts.map((o,k)=>`<button class="hpz-opt" data-k="${k}" aria-label="${o}">${p.tags?tag(o,'#fff'):`<span>${o}</span>${triN()}`}</button>`).join('')}</div>`;
   A.querySelectorAll('.hpz-opt').forEach(b=>b.onclick=()=>{if(mine!=null)return;mine=+b.dataset.k;b.classList.add('me');A.querySelectorAll('.hpz-opt').forEach(x=>x.disabled=true);reveal(mine===p.ans,'')})}}
 function say(f,t,btns=''){$h('hpzs').innerHTML=stage(f,t,btns);const B=$h('hpzs').querySelector('.hpz-blot');if(!RM){B.classList.add('react')}}
 function confetti(){if(RM)return;const s=$h('hpzs'),C=['#ffcf33','#ff6fa5','#36a9e1','#22b08a','#ff8a3c','#7a5cf0'];for(let k=0;k<36;k++){const i=document.createElement('i');i.className='hpz-conf';i.style.cssText=`left:${10+Math.random()*80}%;background:${C[k%6]};--dx:${(Math.random()-.5)*160}px;--r:${Math.random()*720-360}deg;animation-delay:${Math.random()*.15}s;${k%3?'':'border-radius:50%;'}`;s.append(i);setTimeout(()=>i.remove(),1700)}}
 function reveal(right,hint){const p=P[lv];
  say('proud',`My answer: ${p.blot} <span class="hpz-who">Who is right?</span>`,`<div class="hpz-row hpz-pickw"><button class="hpz-w me" data-w="me"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 1.500l3.200 6.800 7.300.9-5.400 5.100 1.400 7.300L12 18l-6.500 3.600 1.400-7.300L1.500 9.200l7.300-.9Z" fill="#ffcf33" stroke="${INKc}" stroke-width="1.800"/></svg>Me</button><button class="hpz-w" data-w="blot"><span class="bl">${face('happy')}</span>Blot</button></div>`);
  $h('hpzt').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const saysMe=b.dataset.w==='me';
   if(p.kind==='pick')$h('hpza').querySelectorAll('.hpz-opt').forEach((x,k)=>x.classList.toggle('right',k===p.ans));
   const good=right&&saysMe;
   say(good?'oops':'think',`${good?'<b class="hpz-ok">You beat Blot! You got it, and you caught my mistake.</b>':right?'<b class="hpz-no">You were right, so trust your answer!</b>':`<b class="hpz-no">${hint||'Not quite, and I was wrong too.'}</b>`} ${p.why}`,
    `<div class="hpz-row"><button class="lp-btn sm" data-start>Play MathBlot free</button><button class="lp-btn sm ghostw" data-x="again">${lv<2?'Try a harder one':'Try again'}</button></div>`);
   if(good){confetti();const s=$h('hpzs');s.classList.remove('win');void s.offsetWidth;s.classList.add('win')}
   $h('hpzt').querySelector('[data-start]').addEventListener('click',e=>open_(e));
   $h('hpzt').querySelector('[data-x=again]').onclick=()=>{if(lv<2)setLv(lv+1);else draw()}})}
 function setLv(n){lv=n;document.querySelectorAll('#hpz .hpz-lv button').forEach(b=>b.setAttribute('aria-selected',+b.dataset.l===n));draw()}
 document.querySelectorAll('#hpz .hpz-lv button').forEach(b=>b.onclick=()=>setLv(+b.dataset.l));
 draw();return{setLv}})();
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