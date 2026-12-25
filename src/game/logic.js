/* The Logic Lab: four kinds of reasoning puzzle, four levels each. No formulas needed, only careful thinking.
   Every puzzle is made fresh and checked by a solver, so it has exactly one answer.
   Blot always has a go first. He often jumps to an answer, and the learner has to test his thinking.
   seats = line friends up from clues      chests = work out which labels are true
   machine = find the rule by testing it   scales = swap equal weights */
export const KINDS = {
  seats: { t: 'Line Up', sub: 'Use the clues to seat everyone', col: '#ff6fa5' },
  chests: { t: 'Treasure Chests', sub: 'Which labels are telling the truth?', col: '#ffcf33' },
  machine: { t: 'Rule Machine', sub: 'Feed it numbers and find its rule', col: '#36a9e1' },
  scales: { t: 'Balance It', sub: 'Swap shapes to keep the scales level', col: '#22b08a' }
};
export const TOP = 4, ROUND = 3;

const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), any = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const perms = a => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));

export function createLogic({ SFX, INK, pad }) {
  const B2 = 'Baloo 2,sans-serif', s = n => (n === 1 ? '' : 's');
  const setAgain = (me, api, list) => { me.again = list; api.btns(list); };

  /* ================= Line Up ================= */
  const PAL = { cat: ['Cat', '#ff9a4d'], bear: ['Bear', '#b57a4c'], bunny: ['Bunny', '#e9e3ff'], frog: ['Frog', '#4cc38a'], chick: ['Chick', '#ffd84d'] };
  const EARS = {
    cat: c => `<path d="M18 34L22 8 42 22ZM82 34L78 8 58 22Z" fill="${c}"/>`,
    bear: c => `<circle cx="24" cy="22" r="13" fill="${c}"/><circle cx="76" cy="22" r="13" fill="${c}"/>`,
    bunny: c => `<ellipse cx="36" cy="14" rx="9" ry="22" fill="${c}"/><ellipse cx="64" cy="14" rx="9" ry="22" fill="${c}"/>`,
    frog: c => `<circle cx="30" cy="24" r="14" fill="${c}"/><circle cx="70" cy="24" r="14" fill="${c}"/>`,
    chick: c => `<path d="M50 24Q40 4 52 2 50 12 62 8 54 14 54 24Z" fill="${c}"/>`
  };
  const pal = k => `<svg viewBox="0 -10 100 108" class="lpal" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round">${EARS[k](PAL[k][1])}<circle cx="50" cy="56" r="36" fill="${PAL[k][1]}"/></g>${k === 'frog' ? `<circle cx="30" cy="24" r="6" fill="${INK}"/><circle cx="70" cy="24" r="6" fill="${INK}"/>` : `<circle cx="38" cy="52" r="5" fill="${INK}"/><circle cx="62" cy="52" r="5" fill="${INK}"/>`}${k === 'chick' ? `<path d="M42 62h16l-8 10Z" fill="#ff8a3c" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/>` : `<path d="M40 68q10 8 20 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`}</svg>`;
  const nm = k => `<b>${PAL[k][0]}</b>`;
  /* a clue: what it says, and whether a line-up keeps it */
  function clues(p, lv) {
    const n = p.length, at = k => p.indexOf(k), out = [], add = (t, ok, w = 1) => { if (ok(p)) out.push({ t, ok, w }); };
    for (const a of p) {
      add(`${nm(a)} sits at one end.`, q => [0, n - 1].includes(q.indexOf(a)), 2);
      add(`${nm(a)} does not sit at an end.`, q => ![0, n - 1].includes(q.indexOf(a)));
      if (lv === 1) add(`${nm(a)} is in seat ${at(a) + 1}.`, q => q.indexOf(a) === at(a), .6);
      if (lv > 1) { const k = any(p.map((_, i) => i).filter(i => i !== at(a))); add(`${nm(a)} is not in seat ${k + 1}.`, q => q.indexOf(a) !== k, .7); }
      for (const b of p) {
        if (a === b) continue;
        const d = q => q.indexOf(b) - q.indexOf(a);
        add(`${nm(a)} is somewhere to the left of ${nm(b)}.`, q => d(q) > 0, lv > 3 ? .3 : 1);
        if (a < b) {
          add(`${nm(a)} sits next to ${nm(b)}.`, q => Math.abs(d(q)) === 1, 1.5);
          if (n > 3) add(`${nm(a)} does not sit next to ${nm(b)}.`, q => Math.abs(d(q)) !== 1);
          if (n > 3) add(`Exactly one friend sits between ${nm(a)} and ${nm(b)}.`, q => Math.abs(d(q)) === 2, 1.5);
        }
      }
    }
    return out;
  }
  function makeSeats(lv) {
    const n = [3, 4, 5, 5][lv - 1];
    for (;;) {
      const p = shuf(Object.keys(PAL)).slice(0, n), all = perms([...p]), pool = clues(p, lv).map(c => [Math.random() ** (1 / c.w), c]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
      let C = [], left = all;
      for (const c of pool) { const next = left.filter(c.ok); if (next.length < left.length) { C.push(c); left = next; } if (left.length === 1) break; }
      if (left.length !== 1) continue;
      C = C.filter((c, i, A) => { const rest = A.filter(x => x !== c && !x.gone); if (all.filter(q => rest.every(r => r.ok(q))).length === 1) { c.gone = 1; return false; } return true; });
      if (C.length < (lv === 1 ? 2 : 3) || C.length > 5) continue;
      const oneOff = all.filter(q => C.filter(c => !c.ok(q)).length === 1);
      if (!oneOff.length) continue;
      return { n, answer: p, clues: shuf(C), blot: any(oneOff), all };
    }
  }
  function seats(lv) {
    const P = makeSeats(lv);
    return { fmt: 'seats', max: 4, puzzle: P, codes: [], why: 'Every clue is kept.', answer: `Here is the only line-up that keeps every clue: ${P.answer.map(k => PAL[k][0]).join(', ')}.`,
      hint: ['Start with the clue that leaves the <b>fewest</b> choices, like a friend at an end.', 'Try a friend in one seat, then ask: does this break any clue? If it does, that seat is wrong.'],
      mount(api) {
        const w = api.work(), me = this; let row = [...P.blot], hold = null, from = -1, stage = 0, lk = 0, mark = -1;
        const tray = () => P.answer.slice().sort().filter(k => !row.includes(k));
        const draw = () => {
          w.innerHTML = `<div class="llab two"><div class="lleft"><div class="lseats">${row.map((k, i) => `<button class="lseat${k ? ' full' : ''}" data-i="${i}" ${lk || !stage ? 'disabled' : ''} aria-label="Seat ${i + 1}${k ? ', ' + PAL[k][0] : ', empty'}">${k ? pal(k) : ''}<i>${i + 1}</i></button>`).join('')}</div>
          ${stage ? `<div class="ltray">${tray().map(k => `<button class="lfriend${hold === k ? ' on' : ''}" data-k="${k}" aria-pressed="${hold === k}" ${lk ? 'disabled' : ''}>${pal(k)}<span>${PAL[k][0]}</span></button>`).join('') || '<p>Everyone has a seat. Check the clues, then press Check.</p>'}</div>` : ''}</div>
          <ol class="lclues">${P.clues.map((c, i) => `<li><${stage ? 'span' : 'button'} class="lclue${mark === i ? ' bad' : ''}" data-c="${i}">${c.t}</${stage ? 'span' : 'button'}></li>`).join('')}</ol></div>`;
        };
        const chk = () => {
          if (row.includes(null)) return api.nudge('Give everyone a seat first. Tap a friend, then tap a seat.');
          const bad = P.clues.findIndex(c => !c.ok(row));
          if (bad < 0) return api.ok('Everyone is happy!');
          mark = bad; draw(); api.no(`Look at the red clue. Your line-up breaks it. Which friend could move?`);
        };
        const begin = () => { stage = 1; row = row.map(() => null); mark = -1; draw(); api.say('happy', 'Now you do it properly! Tap a friend, then a seat. Tap two seats to swap. Keep <b>every</b> clue.', []); setAgain(me, api, [['Check', chk, 'go']]); };
        draw(); me.again = [];
        api.say('proud', `Here is my line-up. I kept every clue... I think. <b>Tap the clue I broke.</b>`, []);
        me.lock = () => { lk = 1; draw(); };
        me.reveal = () => { stage = 1; mark = -1; row = [...P.answer]; lk = 1; draw(); };
        me.auto = () => { if (!stage) begin(); row = [...P.answer]; draw(); chk(); };
        w.onclick = e => {
          if (lk) return; const c = e.target.closest('button[data-c]'), f = e.target.closest('[data-k]'), q = e.target.closest('[data-i]');
          if (c && !stage) {
            SFX.tap(); const i = +c.dataset.c;
            if (P.clues[i].ok(P.blot)) { c.disabled = true; c.classList.add('fine'); me.slip = 1; return api.say('think', 'I did keep that one. Check my line-up against another clue.', []); }
            SFX.win(); mark = i; draw(); return api.say('oops', 'Oh no, you are right. I missed that one!', [['Now I will seat them', begin, 'go']]);
          }
          if (f) { SFX.tap(); hold = hold === f.dataset.k ? null : f.dataset.k; from = -1; draw(); }
          else if (q && stage) { const i = +q.dataset.i; mark = -1; if (hold) { SFX.drop(); if (from >= 0) row[from] = row[i]; row[i] = hold; hold = null; from = -1; } else if (row[i]) { SFX.tap(); hold = row[i]; from = i; row[i] = null; } draw(); }
        };
      } };
  }

  /* ================= Treasure Chests ================= */
  const CH = [['red', '#f2604f'], ['blue', '#36a9e1'], ['green', '#4cc38a'], ['yellow', '#ffcf33']];
  const chest = (c, open) => `<svg viewBox="0 0 120 92" class="lchest" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M12 ${open ? 34 : 42}q0-30 30-30h36q30 0 30 30Z" fill="${c}"/>${open ? '<path d="M24 44q36-22 72 0Z" fill="#ffe27a"/>' : ''}<path d="M12 42h96v42H12Z" fill="${c}"/><path d="M12 54h96" fill="none"/><rect x="50" y="44" width="20" height="22" rx="4" fill="#fff"/></g></svg>`;
  function makeChests(lv) {
    const n = lv < 3 ? 3 : 4;
    for (;;) {
      const L = [...Array(n).keys()].map(i => { const o = any([...Array(n).keys()].filter(x => x !== i)), k = ri(0, 3), c = `the ${CH[o][0]} chest`; return [
        { t: 'The treasure is in here.', f: x => x === i, self: 1 }, { t: 'The treasure is not in here.', f: x => x !== i }, { t: `The treasure is in ${c}.`, f: x => x === o }, { t: `The treasure is not in ${c}.`, f: x => x !== o }][k]; });
      if (new Set(L.map((l, i) => [...Array(n).keys()].map(x => +l.f(x)).join('') + (l.self ? i : ''))).size < n) continue;
      const count = x => L.filter(l => l.f(x)).length, want = lv === 1 ? 1 : lv === 2 ? any([1, 2]) : any([1, 2, 3]), fit = [...Array(n).keys()].filter(x => count(x) === want);
      if (fit.length !== 1) continue;
      if (lv > 1 && [...Array(n).keys()].every(x => x === fit[0] || Math.abs(count(x) - want) > 1)) continue;
      const wrongs = [...Array(n).keys()].filter(x => x !== fit[0]), trusted = wrongs.filter(x => L.some(l => l.f(x) && /is in /.test(l.t)));
      return { n, L, want, at: fit[0], blot: any(trusted.length ? trusted : wrongs), count };
    }
  }
  function chests(lv) {
    const P = makeChests(lv), rule = P.want === 1 ? 'Only <b>one</b> label is true.' : P.want === P.n - 1 ? 'Only <b>one</b> label is false.' : `Exactly <b>${['', 'one', 'two', 'three'][P.want]}</b> labels are true.`, C = i => `<b>${CH[i][0]}</b>`;
    return { fmt: 'chests', max: 4, puzzle: P, codes: [], why: `If the treasure is in ${C(P.at)}, ${P.want} label${s(P.want)} ${P.want === 1 ? 'is' : 'are'} true, just as the rule says.`, answer: `The treasure is in the ${C(P.at)} chest.`,
      hint: ['Do not trust the labels yet. Pick one chest and say: <b>suppose</b> the treasure is in here.', 'Suppose it is in that chest. Mark each label true or false. Do you get the number of true labels the rule asks for? If not, try the next chest.'],
      mount(api) {
        const w = api.work(), st = P.L.map(() => null); let at = -1, lk = 0, open = -1, hot = -1;
        const draw = () => { w.innerHTML = `<div class="llab"><p class="lrule">${rule}</p><div class="lchests n${P.n}">${P.L.map((l, i) => `<div class="lbox${at === i ? ' on' : ''}${hot === i ? ' hot' : ''}"><button class="lpick" data-i="${i}" aria-pressed="${at === i}" aria-label="Choose the ${CH[i][0]} chest" ${lk ? 'disabled' : ''}>${chest(CH[i][1], open === i)}</button><p>${l.t}</p><div class="ltf" role="group" aria-label="Is the ${CH[i][0]} label true?"><button data-t="${i}" class="${st[i] === true ? 'on' : ''}" aria-pressed="${st[i] === true}" ${lk ? 'disabled' : ''}>True</button><button data-f="${i}" class="${st[i] === false ? 'on' : ''}" aria-pressed="${st[i] === false}" ${lk ? 'disabled' : ''}>False</button></div></div>`).join('')}</div></div>`; };
        draw();
        const chk = () => {
          hot = -1;
          if (at < 0) return api.nudge('Choose the chest you think has the treasure.');
          if (st.includes(null)) return api.nudge('Now prove it. If the treasure is in that chest, is each label true or false?');
          const slip = P.L.findIndex((l, i) => l.f(at) !== st[i]);
          if (slip >= 0) { hot = slip; draw(); return api.no(`Suppose the treasure is in ${C(at)}. Read the ${C(slip)} label again. Would it be true or false?`); }
          if (at === P.at) { open = at; draw(); return api.ok('You proved it!'); }
          api.no(`Good checking! But if it is in ${C(at)}, ${P.count(at)} label${s(P.count(at))} would be true. The rule does not allow that, so the treasure is not there.`);
        };
        const said = P.L.findIndex(l => l.f(P.blot) && /is in /.test(l.t));
        api.say('proud', `I say ${C(P.blot)}${said >= 0 ? `, because the ${C(said)} label says so` : ', it looks the nicest'}. But can we trust it? <b>Choose a chest</b>, then mark each label <b>true or false</b> to prove it.`, []);
        setAgain(this, api, [['Check', chk, 'go']]);
        this.lock = () => { lk = 1; draw(); }; const right = () => { at = P.at; P.L.forEach((l, i) => { st[i] = l.f(at); }); };
        this.reveal = () => { right(); open = at; hot = -1; lk = 1; draw(); }; this.auto = () => { right(); draw(); chk(); };
        w.onclick = e => { if (lk) return; const b = e.target.closest('button'); if (!b) return; SFX.tap(); if (b.dataset.i) at = +b.dataset.i; else if (b.dataset.t) st[+b.dataset.t] = true; else if (b.dataset.f) st[+b.dataset.f] = false; hot = -1; draw(); };
      } };
  }

  /* ================= Rule Machine ================= */
  function makeRule(lv) {
    const a = ri(2, 5), b = ri(1, 9), k = ri(2, 9);
    return any([
      [{ f: n => n + k, t: `add ${k}` }, { f: n => n * a, t: `times ${a}` }, { f: n => n * 10 - n, t: 'times 9' }],
      [{ f: n => n * a + b, t: `times ${a}, then add ${b}` }, { f: n => (n + b) * 2, t: `add ${b}, then double` }],
      [{ f: n => n * a - 1, t: `times ${a}, then take away 1` }, { f: n => n * n, t: 'the number times itself' }, { f: n => (n + b) * a, t: `add ${b}, then times ${a}` }, { f: n => 50 - n, t: '50 take away the number' }],
      [{ f: n => n * n + 1, t: 'the number times itself, then add 1' }, { f: n => n * (n + 1), t: 'the number times the next number' }, { f: n => 100 - n * a, t: `times ${a}, then take that from 100` }, { f: n => (n % 2 ? n * 3 : n / 2), t: 'odd numbers: times 3. Even numbers: half' }]
    ][lv - 1]);
  }
  const box = (a, b) => `<svg viewBox="0 0 420 130" class="lmach" role="img" aria-label="${a == null ? 'The machine is waiting' : `${a} goes in, ${b} comes out`}"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M96 70H18M402 70h-78" stroke-width="14" stroke="#b9b2db"/><rect x="100" y="18" width="220" height="98" rx="22" fill="#7a5cf0"/><rect x="126" y="38" width="168" height="44" rx="12" fill="#2a1f5c"/><circle cx="150" cy="99" r="8" fill="#ffcf33"/><circle cx="210" cy="99" r="8" fill="#ff6fa5"/><circle cx="270" cy="99" r="8" fill="#4cc38a"/></g><text x="210" y="70" text-anchor="middle" font-family="${B2}" font-weight="800" font-size="30" fill="#fff">?</text>${a == null ? '' : `<g font-family="${B2}" font-weight="800" font-size="30" text-anchor="middle" fill="${INK}"><circle cx="46" cy="62" r="29" fill="#fff" stroke="${INK}" stroke-width="5"/><text x="46" y="73">${a}</text><rect x="340" y="34" width="72" height="56" rx="16" fill="#ffcf33" stroke="${INK}" stroke-width="5"/><text x="376" y="73">${b}</text></g>`}</svg>`;
  function machine(lv) {
    let R, x0, big, y0; do { R = makeRule(lv); x0 = ri(2, 4); y0 = R.f(x0); big = lv > 2 ? any([11, 12, 20]) : any([12, 15, 20]); } while (y0 === x0 || R.f(big) < 0);
    const times = y0 % x0 === 0, guess = times ? n => n * (y0 / x0) : n => n + (y0 - x0), says = times ? `times ${y0 / x0}` : y0 > x0 ? `add ${y0 - x0}` : `take away ${x0 - y0}`, FEEDS = 4;
    return { fmt: 'machine', max: 4, puzzle: { f: R.f, big, x0, right: guess(big) === R.f(big) }, codes: [], ans: R.f(big), why: `The rule is: <b>${R.t}</b>. So ${big} gives ${R.f(big)}.`, answer: `The rule is: <b>${R.t}</b>. ${big} gives <b>${R.f(big)}</b>.`,
      hint: ['One example fits many rules. Feed in a number that would show Blot is <b>wrong</b>, if he is.', 'Feed in 1, 2 and 3. How much does the answer grow each time? If it grows by the same amount, that is the times part of the rule.'],
      mount(api) {
        const w = api.work(), T = [[x0, y0]]; let P = null, lk = 0;
        const top = () => `${box(...T.at(-1))}<div class="ltable"><table><tr><th>In</th>${T.map(t => `<td>${t[0]}</td>`).join('')}</tr><tr><th>Out</th>${T.map(t => `<td>${t[1]}</td>`).join('')}</tr></table></div><div class="lfeed"><p>${T.length > FEEDS ? 'No more tests. Time to decide!' : `Test it: ${FEEDS + 1 - T.length} test${s(FEEDS + 1 - T.length)} left`}</p><div>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button data-in="${n}" ${lk || T.length > FEEDS || T.some(t => t[0] === n) ? 'disabled' : ''} aria-label="Put in ${n}">${n}</button>`).join('')}</div></div>`;
        w.innerHTML = `<div class="llab two"><div class="ltop">${top()}</div><div class="lright"><p class="lask">What comes out for <b>${big}</b>?</p><div class="ihost"></div></div></div>`;
        const re = () => { w.querySelector('.ltop').innerHTML = top(); };
        const go = n => {
          if (n === R.f(big)) { P.set(n); return api.ok('You cracked it!'); }
          if (n === guess(big)) { const t = T.find(q => guess(q[0]) !== q[1]); return api.no(t ? `That is my rule, ${says}. But ${t[0]} gave ${t[1]}, and my rule says ${guess(t[0])}. So my rule must be wrong!` : 'That is my rule. Did you test it with another number?'); }
          api.no(`Try your rule on the table first. Does it turn ${T.at(-1)[0]} into ${T.at(-1)[1]}${T.length > 1 ? `, and ${T[0][0]} into ${T[0][1]}` : ''}?`);
        };
        P = pad(w.querySelector('.ihost'), go); this.again = [];
        api.say('proud', `I put in ${x0} and got ${y0}. Easy! The rule is <b>${says}</b>, so ${big} gives <b>${guess(big)}</b>. Am I right? <b>Test the machine</b>, then type what ${big} really gives.`, []);
        this.lock = () => { lk = 1; P.lock(); re(); }; this.reveal = () => { P.set(R.f(big)); }; this.auto = () => go(R.f(big));
        w.addEventListener('click', e => { const b = e.target.closest('[data-in]'); if (!b || lk || b.disabled) return; const n = +b.dataset.in; SFX.blot(); T.push([n, R.f(n)]); re(); });
      } };
  }

  /* ================= Balance It ================= */
  const SH = { t: (x, y) => `<path d="M${x} ${y - 24}l14 24h-28Z" fill="#ff8a3c"/>`, c: (x, y) => `<circle cx="${x}" cy="${y - 15}" r="15" fill="#36a9e1"/>`, q: (x, y) => `<rect x="${x - 15}" y="${y - 30}" width="30" height="30" rx="4" fill="#ff6fa5"/>` };
  const NAME = { t: 'triangle', c: 'circle', q: 'square' };
  const pan = (list, cx, y) => { const per = list.length > 8 ? 6 : 4, step = per > 4 ? 27 : 33; return list.map((k, i) => { const row = Math.floor(i / per), inRow = Math.min(per, list.length - row * per); return SH[k](cx + ((i % per) - (inRow - 1) / 2) * step, y - row * 31); }).join(''); };
  /** L and R are lists of shapes; tilt: -1 left is heavier, 1 right is heavier. */
  const scale = (L, R, tilt = 0, label = '') => { const d = tilt * 13, h = Math.max(L.length, R.length) > 8 ? 34 : 0; return `<svg viewBox="0 ${-h} 400 ${178 + h}" class="lscale" role="img" aria-label="${label}"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M200 92v66M150 164h100" stroke-width="9"/><path d="M96 ${112 - d}L304 ${112 + d}" stroke-width="8"/><path d="M200 92l-14 26h28Z" fill="#ffcf33"/><path d="M14 ${96 - d}h164q-10 18-40 18H54q-30 0-40-18Z" fill="#c9c2ee"/><path d="M222 ${96 + d}h164q-10 18-40 18h-84q-30 0-40-18Z" fill="#c9c2ee"/>${pan(L, 96, 94 - d)}${pan(R, 304, 94 + d)}</g></svg>`; };
  const rep = (k, n) => Array(n).fill(k), names = L => ['q', 'c', 't'].filter(k => L.includes(k)).map(k => { const n = L.filter(x => x === k).length; return `${n} ${NAME[k]}${s(n)}`; }).join(' and ');
  function makeScales(lv) {
    if (lv === 1) { const c = ri(2, 4), m = ri(2, 3); return { v: { t: 1, c }, E: [[['c'], rep('t', c)]], ask: rep('c', m), blot: c + m, slip: `${m} and ${c} makes ${c + m}`, how: `Each circle is ${c} triangles, so ${m} circles are ${m} × ${c} = ${m * c}.` }; }
    if (lv === 2) { const c = ri(2, 5), b = ri(1, 3), q = c + b; return { v: { t: 1, c, q }, E: [[['c'], rep('t', c)], [['q'], ['c', ...rep('t', b)]]], ask: any([['q'], ['q', 'c']]), blot: 0, slip: 'I just counted the shapes I can see', how: `Swap the circle for ${c} triangles: a square is ${c} + ${b} = ${q}.` }; }
    if (lv === 3) { const c = ri(2, 4), a = ri(1, 3), q = 2 * c + 1; return { v: { t: 1, c, q }, E: [[['c', ...rep('t', a)], rep('t', a + c)], [['q'], ['c', 'c', 't']]], ask: ['q'], blot: 2 * (a + c) + 1, slip: `a circle is ${a + c}`, how: `Take ${a} triangle${s(a)} off both sides: a circle is ${c}. So a square is ${c} + ${c} + 1 = ${q}.` }; }
    const c = ri(2, 4), b = ri(1, 3), q = c + b; return { v: { t: 1, c, q }, E: [[['c', 'c'], rep('t', 2 * c)], [['q', 'q'], ['q', 'c', ...rep('t', b)]]], ask: ['q', 'c'], blot: 2 * c + b + 2 * c, slip: `a circle is ${2 * c}`, how: `Half of the first scale: a circle is ${c}. Take a square off both sides of the second: a square is ${c} + ${b} = ${q}. Together: ${q + c}.` };
  }
  function scales(lv) {
    const P = makeScales(lv), W = L => L.reduce((a, k) => a + P.v[k], 0), want = W(P.ask);
    if (lv === 2) P.blot = P.ask.reduce((a, k) => a + (k === 'q' ? P.E[1][1].length : P.v.c), 0);
    if (P.blot === want) P.blot++;
    return { fmt: 'scales', max: 4, puzzle: { ...P, want, sides: P.E.map(e => e.map(W)) }, codes: [], ans: want, why: P.how, answer: `${want} triangles. ${P.how}`,
      hint: ['Level scales mean both sides weigh the same. So you can <b>swap</b> a shape for whatever balances it.', lv > 2 ? 'If the same shape is on <b>both</b> sides, take one off each side. The scales stay level.' : 'Start with the first scale. How many triangles is one circle? Put them in place of every circle.'],
      mount(api) {
        const w = api.work(); let n = 1, lk = 0, tilt = null;
        const draw = () => { w.innerHTML = `<div class="llab"><div class="lgiven">${P.E.map(([a, b]) => scale(a, b, 0, `Level: ${names(a)} balance ${names(b)}`)).join('')}</div><p class="lask">How many triangles balance <b>${names(P.ask)}</b>?</p><div class="lyours">${scale(P.ask, rep('t', n), tilt == null ? 0 : tilt, `Your scale: ${names(P.ask)} against ${n} triangles`)}</div><div class="isteps"><div class="istep"><span>Triangles</span><button data-s="-" aria-label="Fewer triangles" ${lk || n < 2 ? 'disabled' : ''}>−</button><b>${n}</b><button data-s="+" aria-label="More triangles" ${lk || n > 17 ? 'disabled' : ''}>+</button></div></div></div>`; };
        draw();
        const chk = () => { tilt = Math.sign(n - want); draw(); if (!tilt) return api.ok('Perfectly level!'); if (n === P.blot) return api.no(`That was my answer, and it tips! I said ${P.slip}. What should I have done?`); api.no(`Your side is too ${tilt < 0 ? 'light' : 'heavy'}. Do not guess: swap the shapes, one scale at a time.`); };
        api.say('proud', `The top scale${P.E.length > 1 ? 's are' : ' is'} level. I say <b>${P.blot}</b>, because ${P.slip}. Do you agree? Set the triangles, then weigh it.`, []);
        setAgain(this, api, [['Weigh it', chk, 'go']]);
        this.lock = () => { lk = 1; draw(); }; this.reveal = () => { n = want; tilt = 0; lk = 1; draw(); }; this.auto = () => { n = want; chk(); };
        w.onclick = e => { const b = e.target.closest('[data-s]'); if (!b || lk) return; SFX.tap(); n = Math.max(1, Math.min(18, n + (b.dataset.s === '+' ? 1 : -1))); tilt = null; draw(); };
      } };
  }

  const MAKE = { seats, chests, machine, scales };
  const art = { seats: () => pal('bunny'), chests: () => chest('#ffcf33', 1), machine: () => box(3, 7), scales: () => scale(['c'], ['t', 't', 't']) };
  return { items: (kind, lv) => [...Array(ROUND)].map(() => MAKE[kind](lv)), make: MAKE, art };
}
