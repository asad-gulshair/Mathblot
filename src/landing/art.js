/* Shared drawings used by the front page and the game. */
export const ART=(()=>{const INK='#2a1f5c',RED='#f2503f',CHE='#ffe08a',CRU='#e7a24f';
const ISLANDS=[['Pizza Island','#ff8a3c','Equal parts and unit fractions'],['Sweet Shop Isle','#ff6fa5','Counting parts and fractions of a set'],['Frog Path','#22b08a','Number lines and comparing'],['Balance Bay','#36a9e1','Equivalent fractions'],['Lighthouse Rock','#f2503f','Comparing and mixed numbers'],['Bridge Harbour','#7a5cf0','Adding fractions'],['Market Cove','#d99a00','Mixed sums and times a whole'],['Sky Workshop','#2a1f5c','Multiplying and dividing']];
const LOCK='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.600"/></svg>';
const EMB=[
 c=>`<path d="M0-22L19 14Q0 22-19 14Z" fill="${CHE}" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M-19 14Q0 22 19 14l3 6Q0 29-22 20Z" fill="${CRU}" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><circle cx="-3" cy="-2" r="4" fill="${RED}"/><circle cx="6" cy="8" r="4" fill="${RED}"/>`,
 c=>`<path d="M-10-8h20v16h-20Z" fill="${c}" stroke="${INK}" stroke-width="3.500"/><path d="M-10-8l-12-8v32l12-8M10-8l12-8v32l-12-8" fill="#fff" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/>`,
 c=>`<ellipse cx="0" cy="6" rx="20" ry="14" fill="${c}" stroke="${INK}" stroke-width="3.500"/><circle cx="-9" cy="-8" r="7" fill="#fff" stroke="${INK}" stroke-width="3.500"/><circle cx="9" cy="-8" r="7" fill="#fff" stroke="${INK}" stroke-width="3.500"/><circle cx="-9" cy="-8" r="2.500" fill="${INK}"/><circle cx="9" cy="-8" r="2.500" fill="${INK}"/>`,
 c=>`<path d="M0-20v34M-22-12h44" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M-22-12l-8 16h16ZM22-12l-8 16h16Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-10 16h20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
 c=>`<path d="M-9 22l4-38h10l4 38Z" fill="#fff" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M-7 0h14M-8 12h16" stroke="${c}" stroke-width="6"/><rect x="-6" y="-26" width="12" height="10" fill="#ffcf33" stroke="${INK}" stroke-width="3"/>`,
 c=>`<path d="M-26 14q26-34 52 0" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M-26 14q26-34 52 0" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M-14 0v14M0-6v20M14 0v14" stroke="${INK}" stroke-width="3"/>`,
 c=>`<path d="M-20 18v-22h40v22" fill="#fff" stroke="${INK}" stroke-width="3.500"/><path d="M-24-4l6-14h36l6 14Z" fill="${c}" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M-12-18l-2 14M0-18v14M12-18l2 14" stroke="${INK}" stroke-width="2.500"/>`,
 c=>`<circle r="16" fill="#7a5cf0" stroke="${INK}" stroke-width="3.500"/><circle r="6" fill="#fff" stroke="${INK}" stroke-width="3"/>${[0,1,2,3,4,5].map(k=>`<rect x="-4" y="-24" width="8" height="9" rx="2" fill="#7a5cf0" stroke="${INK}" stroke-width="3" transform="rotate(${k*60})"/>`).join('')}`];
/* a round, slightly uneven island seen from above */
function blob(cx,cy,rx,ry,seed,inset=0){let d='';for(let k=0;k<=24;k++){const a=k/24*Math.PI*2,w=1+.07*Math.sin(a*3+seed)+.05*Math.cos(a*5+seed*2);d+=`${k?'L':'M'}${(cx+Math.cos(a)*(rx-inset)*w).toFixed(1)} ${(cy+Math.sin(a)*(ry-inset)*w).toFixed(1)}`}return d+'Z'}
/* inner parts of one island (no <svg> wrapper), centred at 75,56 in a 150x110 box */
function islandG(i,on){const g=on?'#8ed65f':'#d7dbe8',sand=on?'#ffe0a3':'#eceef5',st=on?INK:'#a9adc4',c=ISLANDS[i][1];
 return`<path d="${blob(75,58,66,44,i)}" fill="#ffffff" opacity=".45"/><path d="${blob(75,56,58,38,i)}" fill="${sand}" stroke="${st}" stroke-width="3.500" stroke-linejoin="round"/><path d="${blob(75,52,44,27,i+1)}" fill="${g}"/>${on?`<g transform="translate(75 50) scale(.9)">${EMB[i](c)}</g>`:`<g transform="translate(75 50)" fill="#a9adc4">${LOCK.replace('width="26" height="26"','x="-15" y="-15" width="30" height="30"')}</g>`}`}
const island=(i,on,soft)=>`<svg viewBox="0 0 150 110" aria-hidden="true">${soft&&!on?islandG(i,true).replace(/#8ed65f/,'#b9e39a'):islandG(i,on)}</svg>`;
return{INK,RED,CHE,CRU,ISLANDS,LOCK,EMB,blob,islandG,island}})();


window.ART=ART;
