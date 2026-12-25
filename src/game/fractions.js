/* Fraction Islands: puzzles where the learner builds the answer, and Blot's working to check.
   label = read a picture and set the top and bottom numbers      make = cut a bar, then fill it
   deal  = share sweets into jars, then take some jars             hop  = cut the path, then hop along it
   duel  = cut two bars, then tap the bigger piece
   catchBlot(chapter) = his working with one false line, followed by a new problem on the same idea. */
export function createFractions({ F, any, ri, shuf, SFX, INK, RED, bar, pizza, sweets, sweet, nline, even, uneven, cuts, colour, wrong }) {
  const s = n => (n === 1 ? '' : 's');
  const step = (name, v, key, min, max, lock) => `<div class="istep"><span>${name}</span><button data-s="${key}-" aria-label="Less: ${name}" ${lock || v <= min ? 'disabled' : ''}>−</button><b>${v}</b><button data-s="${key}+" aria-label="More: ${name}" ${lock || v >= max ? 'disabled' : ''}>+</button></div>`;
  const checkBtn = (me, api, chk) => { me.again = [['Check', chk, 'go']]; api.btns(me.again); };

  /* ---------- build the answer ---------- */
  /** Set the top and bottom number. slip(t, b) names a known mistake, or returns nothing. */
  function label({ q, pic, see, k, n, code, slip, top = 'red parts', bottom = 'all the equal parts', why }) {
    return { fmt: 'label', codes: code ? [code] : [], ev: `${k}/${n}`, ans: k / n, why: why || `${k} of ${n} equal parts: ${F(k, n)}.`, answer: `It is ${F(k, n)}.`, mount(api) {
      const w = api.work(); let t = 1, b = 1, lk = 0, p = pic;
      const draw = () => { w.innerHTML = `${p}<div class="fbuild"><span class="fbig">${F(t, b)}</span><div class="isteps">${step('Top number', t, 't', 1, 12, lk)}${step('Bottom number', b, 'b', 1, 12, lk)}</div></div>`; };
      draw(); api.say('happy', q, []);
      const chk = () => {
        if (t === k && b === n) return api.ok();
        if (see) { p = see; draw(); }
        api.no(slip?.(t, b) || (t === n && b === k ? `Upside down! The top counts the ${top}, the bottom counts ${bottom}.` : b !== n ? `Look at the bottom number. It counts ${bottom}. Count them again.` : `The bottom is right. The top counts the ${top}. Count them again.`));
      };
      checkBtn(this, api, chk);
      this.lock = () => { lk = 1; draw(); }; this.reveal = () => { t = k; b = n; lk = 1; if (see) p = see; draw(); };
      this.auto = () => { t = k; b = n; draw(); chk(); };
      w.onclick = e => { const x = e.target.closest('[data-s]'); if (!x || lk) return; SFX.tap(); const d = x.dataset.s[1] === '+' ? 1 : -1; if (x.dataset.s[0] === 't') t = Math.max(1, Math.min(12, t + d)); else b = Math.max(1, Math.min(12, b + d)); draw(); };
    } };
  }

  /** An order from the shop: cut an uncut bar, then tap the pieces to fill. */
  function make(k, n, q) {
    return { fmt: 'make', codes: k < n ? ['M4'] : [], ev: `${k}/${n}`, ans: k / n, why: `Cut into ${n} equal pieces, then fill ${k}: ${F(k, n)}.`, answer: `Cut the bar into ${n}, then fill ${k}.`, mount(api) {
      const w = api.work(), sel = new Set; let c = 1, lk = 0;
      const draw = () => { w.innerHTML = bar(even(c), { tap: !lk, sel, choc: 1 }) + `<div class="isteps">${step('Equal pieces', c, 'c', 1, 12, lk)}</div><p class="icount">${sel.size} of ${c} filled</p>`; };
      draw(); api.say('happy', q || `An order for <b>${F(k, n)}</b> of a bar! <b>Cut</b> the bar, then <b>tap the pieces</b> to fill them.`, []);
      const chk = () => {
        if (c === 1 && !sel.size) return api.nudge('Cut the bar first, with + and −.');
        if (c === n && sel.size === k) return api.ok();
        if (c !== n) return api.no(k < n && c === n + k && sel.size === k ? `@M4 The bottom number counts <b>all</b> the pieces, filled and not filled: ${n}.` : `You cut ${c} piece${s(c)}. The bottom number of ${F(k, n)} says how many equal pieces the whole bar has.`);
        if (!sel.size) return api.nudge('Good cut! Now tap the pieces to fill them.');
        api.no(`Good cut! But you filled ${sel.size}. The top number of ${F(k, n)} says how many to fill.`);
      };
      const right = () => { c = n; sel.clear(); for (let i = 0; i < k; i++) sel.add(i); };
      checkBtn(this, api, chk); this.lock = () => { lk = 1; draw(); }; this.reveal = () => { right(); lk = 1; draw(); }; this.auto = () => { right(); draw(); chk(); };
      w.onclick = e => {
        if (lk) return; const x = e.target.closest('[data-s]'), p = e.target.closest('[data-p]');
        if (x) { SFX.tap(); c = Math.max(1, Math.min(12, c + (x.dataset.s[1] === '+' ? 1 : -1))); sel.clear(); draw(); } else if (p) { SFX.tap(); const i = +p.dataset.p; if (sel.has(i)) sel.delete(i); else sel.add(i); draw(); }
      };
    } };
  }

  /** a/b of b*u sweets: choose how many jars, deal the sweets out, take a jars. */
  function deal(a, b, u, q) {
    const N = b * u, want = a * u;
    return { fmt: 'deal', codes: a > 1 ? ['M5', 'M6'] : [], ev: `${N}/${b}*${a}`, ans: want, why: `${N} sweets in ${b} equal jars is ${u} in each. ${a} jar${s(a)}: ${want} sweets.`, answer: `Use ${b} jars, ${u} in each, and take ${a}: ${want} sweets.`, mount(api) {
      const w = api.work(), sel = new Set; let g = 1, r = 0, lk = 0;
      const left = () => N - g * r;
      const art = () => {
        const W = 620, jw = Math.min(150, (W - 10) / g - 10), cols = Math.max(1, Math.floor((jw - 8) / 36)), most = Math.ceil(N / g), rows = Math.ceil(most / cols), jh = Math.max(74, rows * 32 + 34), tr = Math.ceil(N / 14), ty = tr * 40 + 14; let h = '';
        for (let i = 0; i < left(); i++) h += sweet(32 + (i % 14) * 42.5, 24 + Math.floor(i / 14) * 40, g * r + i);
        const x0 = (W - g * (jw + 10) + 10) / 2;
        for (let j = 0; j < g; j++) {
          const x = x0 + j * (jw + 10), on = sel.has(j);
          h += `<g data-p="${j}" class="tp"><rect x="${x}" y="${ty + 9}" width="${jw}" height="${jh}" rx="16" fill="${on ? '#fff2b8' : '#ffffffd0'}" stroke="${on ? '#e0a800' : INK}" stroke-width="${on ? 6 : 3}"/><rect x="${x + 10}" y="${ty}" width="${jw - 20}" height="13" rx="5" fill="${on ? '#ffcf33' : '#c9c2ee'}" stroke="${INK}" stroke-width="3"/>`;
          for (let i = 0; i < r; i++) h += `<g transform="translate(${x + jw / 2 + ((i % cols) - (Math.min(cols, r) - 1) / 2) * 36} ${ty + jh - 12 - Math.floor(i / cols) * 32}) scale(.82)">${sweet(0, 0, i * g + j)}</g>`;
          h += '</g>';
        }
        return `<svg viewBox="0 0 ${W} ${ty + jh + 14}" class="ipic sweets" role="img" aria-label="${left()} sweets on the tray, ${g} jar${s(g)} with ${r} in each">${h}</svg>`;
      };
      const draw = () => { w.innerHTML = art() + `<div class="isteps">${step('Jars', g, 'g', 1, 6, lk)}<button class="ilay" data-d="1" ${lk || left() < g ? 'disabled' : ''}>Give each jar 1</button></div><p class="icount">${left() ? `${left()} left to share` : sel.size ? `${sel.size} jar${s(sel.size)} taken: ${sel.size * r} sweets` : 'All shared! Now tap the jars to take'}</p>`; };
      draw(); api.say('happy', q || `Penny wants <b>${F(a, b)}</b> of the ${N} sweets. Choose the <b>jars</b>, share the sweets out, then <b>tap the jars</b> she gets.`, []);
      const chk = () => {
        if (!r) return api.nudge('Choose how many jars, then share the sweets out.');
        if (g !== b) return api.no(a > 1 && g === a ? `@M5 You used ${g} jars, the top number. The <b>bottom</b> number says how many equal jars: ${b}.` : `You used ${g} jar${s(g)}. Look at the bottom number of ${F(a, b)}: it says how many equal jars.`);
        if (left()) return api.nudge('There are still sweets to share out.');
        if (!sel.size) return api.nudge('All shared! Now tap the jars Penny gets.');
        if (sel.size === a) return api.ok();
        api.no(a > 1 && sel.size === 1 ? `@M6 That is one jar: ${u} sweets. ${F(a, b)} means <b>${a}</b> jars.` : `You took ${sel.size} jars. The top number of ${F(a, b)} says how many jars to take.`);
      };
      const right = () => { g = b; r = u; sel.clear(); for (let i = 0; i < a; i++) sel.add(i); };
      checkBtn(this, api, chk); this.lock = () => { lk = 1; draw(); }; this.reveal = () => { right(); lk = 1; draw(); }; this.auto = () => { right(); draw(); chk(); };
      w.onclick = e => {
        if (lk) return; const x = e.target.closest('[data-s]'), d = e.target.closest('[data-d]'), p = e.target.closest('[data-p]');
        if (x) { SFX.tap(); g = Math.max(1, Math.min(6, g + (x.dataset.s[1] === '+' ? 1 : -1))); r = 0; sel.clear(); draw(); }
        else if (d) { if (left() >= g) { r++; SFX.drop(); draw(); } }
        else if (p && !left()) { SFX.tap(); const i = +p.dataset.p; if (sel.has(i)) sel.delete(i); else sel.add(i); draw(); }
      };
    } };
  }

  /** Cut the path from 0 to 1 into equal jumps, then hop to p/D. */
  function hop(p, D, q) {
    const max = p > D ? 2 : 1;
    return { fmt: 'hop', codes: ['M7'], ev: `${p}/${D}`, ans: p / D, why: `${D} equal jumps make 1, so each jump is ${F(1, D)}. ${p} jump${s(p)}: ${F(p, D)}.`, answer: `Cut the path into ${D} jumps, then hop ${p}.`, mount(api) {
      const w = api.work(); let c = 1, at = 0, lk = 0;
      const draw = () => { w.innerHTML = nline(c, max, { frog: at, jumps: 1, num: c < 9 }) + `<div class="isteps">${step('Jumps from 0 to 1', c, 'c', 1, 10, lk)}<div class="irow"><button class="ilay ghost" data-h="-" ${lk || !at ? 'disabled' : ''}>Hop back</button><button class="ilay" data-h="+" ${lk || at >= c * max ? 'disabled' : ''}>Hop!</button></div></div>`; };
      draw(); api.say('happy', q || `Take Hop to <b>${F(p, D)}</b>. First cut the path into <b>equal jumps</b>, then hop.`, []);
      const chk = () => {
        if (c === 1 && !at) return api.nudge('Cut the path into jumps first, with + and −.');
        if (c !== D) return api.no(c === D - 1 ? `@M7 That path has ${D} <b>marks</b>, but only ${c} jump${s(c)}. Count the jumps: we need ${D}.` : `Your path has ${c} jump${s(c)} from 0 to 1. The bottom number of ${F(p, D)} says how many.`);
        if (!at) return api.nudge('Good path! Now press Hop.');
        if (at === p) return api.ok();
        api.no(`Good path! But Hop made ${at} jump${s(at)}. The top number of ${F(p, D)} says how many.`);
      };
      checkBtn(this, api, chk); this.lock = () => { lk = 1; draw(); }; this.reveal = () => { c = D; at = p; lk = 1; draw(); }; this.auto = () => { c = D; at = p; draw(); chk(); };
      w.onclick = e => { if (lk) return; const x = e.target.closest('[data-s]'), h = e.target.closest('[data-h]'); if (x) { SFX.tap(); c = Math.max(1, Math.min(10, c + (x.dataset.s[1] === '+' ? 1 : -1))); at = 0; draw(); } else if (h) { SFX.hop?.(at); at = Math.max(0, Math.min(c * max, at + (h.dataset.h === '+' ? 1 : -1))); draw(); } };
    } };
  }

  /** 1/x against 1/y: cut both bars, see the pieces, tap the bigger one. */
  function duel(x, y, q) {
    const N = [x, y], big = x < y ? 0 : 1;
    return { fmt: 'duel', codes: ['M2'], ev: `1/${Math.min(x, y)}`, ans: 1 / Math.min(x, y), why: `More pieces means smaller pieces, so ${F(1, N[big])} is bigger.`, answer: `${F(1, N[big])} is bigger.`, mount(api) {
      const w = api.work(), c = [1, 1]; let pickd = -1, lk = 0;
      const row = i => `<div class="fduel${pickd === i ? ' on' : ''}"><span>${F(1, N[i])}</span><div><button class="fpiece" data-b="${i}" aria-label="Choose the piece for 1 over ${N[i]}" aria-pressed="${pickd === i}" ${lk ? 'disabled' : ''}>${bar(even(c[i]), { sel: new Set([0]), choc: 1, h: 50, label: `A bar cut into ${c[i]}` })}</button><label><input type="range" min="1" max="10" value="${c[i]}" data-r="${i}" aria-label="Pieces in bar ${i + 1}" ${lk ? 'disabled' : ''}><b>${c[i]} piece${s(c[i])}</b></label></div></div>`;
      const draw = () => { w.innerHTML = `<div class="fduels">${row(0)}${row(1)}</div>`; };
      draw(); api.say('happy', q || `<b>${F(1, x)}</b> or <b>${F(1, y)}</b>: which is bigger? Slide to <b>cut each bar</b>, then tap the bar with the bigger red piece.`, []);
      const chk = () => {
        const off = c.findIndex((v, i) => v !== N[i]);
        if (c[0] === 1 && c[1] === 1) return api.nudge('Slide to cut the bars first.');
        if (off >= 0) return api.no(`The ${off ? 'second' : 'first'} bar has ${c[off]} piece${s(c[off])}. To show ${F(1, N[off])}, how many equal pieces does it need?`);
        if (pickd < 0) return api.nudge('Good cuts! Now tap the bar with the bigger red piece.');
        if (pickd === big) return api.ok();
        api.no(`@M2 ${N[1 - big]} is a bigger number, but it means more pieces, so each piece is <b>smaller</b>. Look at the two red pieces.`);
      };
      const right = () => { c[0] = x; c[1] = y; pickd = big; };
      checkBtn(this, api, chk); this.lock = () => { lk = 1; draw(); }; this.reveal = () => { right(); lk = 1; draw(); }; this.auto = () => { right(); draw(); chk(); };
      w.oninput = e => { const r = e.target.dataset?.r; if (r == null || lk) return; c[+r] = +e.target.value; const d = e.target.closest('.fduel'); d.querySelector('.fpiece').innerHTML = bar(even(c[+r]), { sel: new Set([0]), choc: 1, h: 50 }); d.querySelector('label b').textContent = `${c[+r]} piece${s(c[+r])}`; };
      w.onclick = e => { const b = e.target.closest('[data-b]'); if (!b || lk) return; SFX.tap(); pickd = +b.dataset.b; w.querySelectorAll('.fduel').forEach((d, i) => { d.classList.toggle('on', i === pickd); d.querySelector('.fpiece').setAttribute('aria-pressed', i === pickd); }); };
    } };
  }

  /* ---------- questions made from them ---------- */
  const sel = (n, k, mix) => new Set((mix ? shuf([...Array(n).keys()]) : [...Array(n).keys()]).slice(0, k));
  const labelK = d => {
    const n = any(d > 1 ? [5, 6, 8] : [3, 4, 5, 6]), k = ri(2, n - 1), pz = Math.random() < .5, S = sel(n, k, d > 1), pic = num => (pz ? pizza(even(n), { sel: S, num, pep: !num }) : bar(even(n), { sel: S, choc: 1, num }));
    return label({ q: 'What fraction is <b>red</b>? Set the two numbers.', pic: pic(), see: pic(1), k, n, code: 'M4', slip: (t, b) => (t === k && b === n - k ? `@M4 The bottom counts <b>all</b> the parts: red and not red. Count them all.` : t === n - k && b === n && t !== k ? 'The top counts the <b>red</b> parts. You counted the others.' : '') });
  };
  const labelFrog = d => {
    const n = any(d > 1 ? [5, 6, 8] : [3, 4, 5]), k = ri(1, n - 1);
    return label({ q: 'Where is Hop? Set the two numbers.', pic: nline(n, 1, { frog: k }), see: nline(n, 1, { frog: k, jumps: 1, num: 1 }), k, n, code: 'M7', top: 'jumps Hop made', bottom: 'all the jumps from 0 to 1', slip: (t, b) => (b === n + 1 || (t === k + 1 && b === n) ? '@M7 Count the <b>jumps</b>, not the marks.' : ''), why: `${n} equal jumps make 1. Hop made ${k}: ${F(k, n)}.` });
  };
  const makeQ = d => { const n = any(d > 1 ? [5, 6, 8] : [3, 4, 5]); return make(ri(d > 1 ? 2 : 1, n - 1), n); };
  const dealQ = d => { const b = any(d > 1 ? [3, 4, 5] : [2, 3, 4]), a = d > 1 ? ri(2, b - 1) : ri(1, b - 1); return deal(a, b, ri(2, d > 2 ? 5 : 4)); };
  const hopQ = d => { const D = any(d > 1 ? [5, 6, 8] : [3, 4, 5]); return hop(ri(2, D - 1), D); };
  const hopFar = () => { const D = any([3, 4]), p = D + ri(1, D - 1); return hop(p, D, `Take Hop <b>past 1</b>, to <b>${F(p, D)}</b>. Cut the path, then hop.`); };
  const duelQ = d => { const a = ri(2, 5), b = a + ri(1, d > 1 ? 4 : 3), [x, y] = shuf([a, b]); return duel(x, y); };

  /* ---------- Blot's working, then a new problem on the same idea ---------- */
  const NAME = { 3: 'one third', 4: 'one quarter', 6: 'one sixth' };
  const CATCH = {
    /* equal parts */
    '1.0'() {
      const n = any([3, 4]), fair = Math.random() < .2, w = fair ? even(n) : uneven(n, 1), pz = Math.random() < .5;
      return [wrong({ pic: pz ? pizza(w, { pep: false }) : bar(w, { choc: 1 }), t: `Is each piece ${NAME[n]}?`, code: 'M1', bad: fair ? -1 : 1,
        lines: [`I count ${n} pieces`, `All ${n} pieces are the same size`, `So each piece is ${F(1, n)}`], ev: [`${n}===${n}`, fair ? '1===1' : '1===2', ''],
        fix: ['The pieces are different sizes, so this is not fair', `There are ${n + 1} pieces`, `Each piece is ${F(1, n + 1)}`], ask: 'What is really true?', true: [`There are ${n} pieces.`, 'Compare the biggest and the smallest.', fair ? 'Equal pieces make it true.' : 'It follows from an earlier slip. Look higher up.'],
        why: fair ? `${n} equal pieces, so each one is ${F(1, n)}.` : `${n} pieces are only ${n === 3 ? 'thirds' : 'quarters'} when they are all the same size.` }),
      cuts(n, `Now you do it fairly! Cut this bar into <b>${n} equal pieces</b>.`)];
    },
    /* unit fractions */
    '1.1'() {
      const n = any([4, 5, 6]), ok = Math.random() < .2, bottom = ok ? n : n - 1, m = any([3, 4, 5, 6].filter(x => x !== n));
      return [wrong({ pic: bar(even(n), { sel: new Set([ri(0, n - 1)]), choc: 1 }), t: 'What fraction is red?', code: 'M4', bad: ok ? -1 : 1,
        lines: ['1 piece is red', ok ? `The bar has ${n} equal pieces` : `${n - 1} pieces are not red, so the bottom is ${n - 1}`, `So the red piece is ${F(1, bottom)}`], ev: ['1===1', `${bottom}===${n}`, ''],
        fix: [`The bottom counts all the pieces: ${n}`, `The bottom counts the red pieces: 1`, `The bottom is ${n + 1}`], true: ['One piece is red.', 'Count all the pieces.', ok ? 'That is right.' : 'It follows from an earlier slip. Look higher up.'],
        why: `1 of ${n} equal pieces is ${F(1, n)}.` }),
      make(1, m, `Now you make one! Cut this bar and fill <b>${F(1, m)}</b>.`)];
    },
    /* counting parts */
    '2.0'() {
      const n = any([5, 6, 7, 8]); let k = ri(2, n - 2); if (k * 2 === n) k++;
      const ok = Math.random() < .2, m = any([4, 5, 6].filter(x => x !== n)), j = ri(2, m - 1);
      return [wrong({ pic: bar(even(n), { sel: sel(n, k), choc: 1 }), t: 'What fraction is red?', code: 'M4', bad: ok ? -1 : 2,
        lines: [`${k} parts are red`, ok ? `There are ${n} equal parts in the bar` : `${n - k} parts are not red`, `So the fraction is ${F(k, ok ? n : n - k)}`], ev: [`${k}===${k}`, `${n}-${k}===${n - k}`, ok ? `${k}/${n}===${k}/${n}` : `${k}/${n - k}===${k}/${n}`],
        fix: [`It is ${F(k, n)}: the bottom counts all ${n} parts`, `It is ${F(n - k, k)}: turn it over`, `It is ${F(n - k, n)}: count the parts that are not red`], true: ['Count the red parts.', 'Count them in the picture.', ''],
        why: `${k} red out of ${n} parts: ${F(k, n)}.` }),
      make(j, m, `Now a new order. Make <b>${F(j, m)}</b>: cut the bar, then fill it.`)];
    },
    /* a fraction of a group */
    '2.1'() {
      const b = any([3, 4, 5]), a = ri(2, b - 1), u = ri(2, 4), N = b * u, kind = Math.random(), b2 = any([3, 4].filter(x => x !== b)), a2 = b2 - 1, u2 = ri(2, 4);
      const top = kind > .7 && N % a === 0, ok = kind < .2;
      const W = top
        ? { code: 'M5', bad: 0, lines: [`The top number is ${a}, so I use ${a} jars`, `${N} ÷ ${a} = ${N / a}`, `So the answer is ${N / a}`], ev: [`${a}===${b}`, '', ''], fix: [`Use ${b} jars: the bottom number says how many`, `Use ${a + b} jars: add the numbers`, 'Use 1 jar'], true: ['', 'That sum is right, but look at why he used it.', 'It follows from an earlier slip. Look higher up.'] }
        : { code: 'M6', bad: ok ? -1 : 2, lines: [`I share ${N} sweets into ${b} equal jars`, `${N} ÷ ${b} = ${u} in each jar`, ok ? `I take ${a} jars: ${a * u} sweets` : `So ${F(a, b)} of ${N} is ${u}`], ev: [`${b}===${b}`, `${N}/${b}===${u}`, `${ok ? a * u : u}===${N}/${b}*${a}`], fix: [`Take ${a} jars: ${a} × ${u} = ${a * u}`, `Take all ${b} jars: ${N}`, `Add ${a} and ${u}: ${a + u}`], true: [`The bottom number is ${b}, so ${b} jars.`, `${b} jars of ${u} is ${N}.`, ''] };
      return [wrong({ ...W, pic: sweets(N, {}), t: `What is ${F(a, b)} of ${N} sweets?`, why: `${N} into ${b} jars is ${u} each. ${a} jars: ${a * u}.` }),
      deal(a2, b2, u2, `Your turn, new sweets! Give Penny <b>${F(a2, b2)}</b> of these ${b2 * u2}. Share them into jars, then tap the jars she gets.`)];
    },
    /* number lines */
    '3.0'() {
      const D = any([3, 4, 5]), p = ri(1, D - 1), ok = Math.random() < .2, D2 = any([3, 4, 5, 6].filter(x => x !== D)), p2 = ri(2, D2 - 1), B = ok ? D : D + 1;
      return [wrong({ pic: nline(D, 1, { frog: p }), t: 'Where is Hop?', code: 'M7', bad: ok ? -1 : 1,
        lines: [ok ? `I count ${D} jumps from 0 to 1` : `I count ${D + 1} marks from 0 to 1`, `So each jump is ${F(1, B)}`, `Hop made ${p} jump${s(p)}: ${F(p, B)}`], ev: ['1===1', `1/${B}===1/${D}`, ''],
        fix: [`Count the jumps: each one is ${F(1, D)}`, `Count one more mark: each jump is ${F(1, D + 2)}`, `Each jump is ${F(D, 1)}`], true: ['Count them on the line.', '', ok ? 'That is right.' : 'It follows from an earlier slip. Look higher up.'],
        why: `There are ${D} equal jumps from 0 to 1, so Hop is at ${F(p, D)}.` }),
      hop(p2, D2, `Now you guide Hop! Cut the path, then take him to <b>${F(p2, D2)}</b>.`)];
    },
    /* comparing */
    '3.1'() {
      const a = any([2, 3, 4]), b = a + ri(2, 4), ok = Math.random() < .2; let c, e; do { c = ri(2, 5); e = c + ri(1, 3); } while (c === a && e === b); const [x, y] = shuf([c, e]);
      return [wrong({ pic: '', t: `Which is bigger: ${F(1, a)} or ${F(1, b)}?`, code: 'M2', bad: ok ? -1 : 2,
        lines: [`${b} is more than ${a}`, ok ? `So ${b} pieces are smaller than ${a} pieces` : 'I cut two bars of the same length', `So ${F(1, ok ? a : b)} is bigger`], ev: [`${b}>${a}`, ok ? `1/${b}<1/${a}` : '1===1', ok ? `1/${a}>1/${b}` : `1/${b}>1/${a}`],
        fix: [`More pieces are smaller pieces, so ${F(1, a)} is bigger`, 'They are the same size', `${F(1, b)} is bigger because ${b} is bigger`], true: ['That is true for the numbers.', ok ? 'More pieces, so each is smaller.' : 'That makes it fair.', 'More pieces, smaller pieces.'],
        why: `Cutting into ${b} makes smaller pieces than cutting into ${a}. So ${F(1, a)} is bigger.` }),
      duel(x, y, `Now two new ones: <b>${F(1, x)}</b> or <b>${F(1, y)}</b>? Slide to cut the bars, then tap the bigger red piece.`)];
    }
  };
  return { labelK, labelFrog, makeQ, dealQ, hopQ, hopFar, duelQ, catchBlot: id => CATCH[id](), types: { label, make, deal, hop, duel } };
}
