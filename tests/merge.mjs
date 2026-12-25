/* Joining two copies of progress must never lose anything. Runs without a browser: node tests/merge.mjs */
import { mergeStates as M, sameState, assignDeep } from '../src/lib/merge.js';
let bad = 0, n = 0, clock = 1; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const R = k => Math.random() * k | 0, pick = a => a[R(a.length)], day = () => `2026-12-${String(1 + R(28)).padStart(2, '0')}`;
const steps = ['c1l', 'c1p', 'c1c', 'c2l', 'c2p', 'c2c', 'pz', 'boss'], isl = [1, 2, 3, 11, 12, 13, 21, 22, 23];
function play(s, k) {
  for (; k--;) {
    const i = pick(isl), st = pick(steps), key = `i${i}.${st}`, d = day(), sk = `${i}.${R(2)}`;
    s.isl.n[key] = Math.max(s.isl.n[key] || 0, 1 + R(3)); s.ms += 1; if (!s.dates.includes(d)) s.dates = [...s.dates, d].sort();
    s.isl.log = [...s.isl.log, { d, i, n: st, s: 1 + R(3) }].sort((p, q) => p.d.localeCompare(q.d));
    const a = (s.isl.att[d] ||= {}), v = (a[sk] ||= [0, 0]); v[1]++; v[0] += R(2);
    const e = (s.isl.ev[sk] ||= { r: [], f: [], n: 0, l: '', d: '' }); if (R(2)) { if (!e.r.includes(d)) e.r = [...e.r, d].sort(); const f = pick(['type', 'wrong', 'cut']); if (!e.f.includes(f)) e.f = [...e.f, f].sort(); e.n++; e.l = 'r'; } else e.l = 'w'; if (d > e.d) e.d = d; e.h = [...(e.h || []), [d, R(2), 'type', R(2), clock++]].slice(-12); if (!e.u && !R(5)) e.u = d; if (!R(3)) { const c = pick(['M1', 'M4', 'D1']), x = ((s.isl.mis ||= {})[c] ||= { n: 0, h: [] }), v = R(2); if (!v) { x.n++; x.d = d; } x.h = [...x.h, [d, v, clock++]].slice(-8); }
    if (!R(6)) s.isl.got = [...new Set([...s.isl.got, pick(['parrot', 'cat', 'owl'])])];
    if (!R(6)) { const p = (s.isl.pizza ||= { deco: [], rules: [] }); p.n = (p.n | 0) + 1; p.deco = [...new Set([...p.deco, pick(['neon', 'disco', 'balloons'])])]; p.lv = pick(['easy', 'mid', 'hard']); }
    if (!R(8)) { s.checks = [...(s.checks || []), { d, t: `${d}T${10 + R(12)}:00:0${R(9)}.${100 + R(899)}Z`, step: 1 + R(16), codes: [], right: R(9), ...(R(2) ? { up: 1 } : {}) }].sort((a, b) => a.t.localeCompare(b.t)).slice(-10); s.place = s.checks[s.checks.length - 1].step; }
  }
  s.at = 1e12 + R(1e9); s.snd = R(2); return s;
}
const fresh = () => ({ name: 'Ali', done: R(8), gifts: [], dates: [], snd: 1, home: [], log: [], best: 0, ms: 0, qs: [0, 0, 0, 0], m: { frac: [1, 0, R(9)] }, isl: { n: {}, got: [], att: {}, log: [], ev: {} } });
for (let t = 0; t < 4000; t++) {
  const base = play(fresh(), R(8)), a = play(structuredClone(base), R(12)), b = play(structuredClone(base), R(12)), A = JSON.stringify(a), B = JSON.stringify(b), m = M(a, b);
  ok(JSON.stringify(a) === A && JSON.stringify(b) === B, 'inputs are not changed');
  for (const x of [a, b]) {
    for (const k in x.isl.n) ok(m.isl.n[k] >= x.isl.n[k], 'a star was lost');
    ok(x.isl.got.every(g => m.isl.got.includes(g)), 'a pet was lost'); ok(x.dates.every(d => m.dates.includes(d)), 'a day was lost'); ok(m.ms >= x.ms && m.done >= x.done, 'a count went down');
    for (const k in x.isl.ev) ok(x.isl.ev[k].r.every(d => m.isl.ev[k].r.includes(d)) && m.isl.ev[k].n >= x.isl.ev[k].n, 'evidence was lost');
    for (const k in x.isl.ev) { const H = m.isl.ev[k].h; ok(H.length <= 12 && H.every((y, i) => !i || y[4] >= H[i - 1][4]) && JSON.stringify(H.at(-1)) === JSON.stringify([a, b].map(z => z.isl.ev[k]?.h.at(-1)).filter(Boolean).sort((p, q) => q[4] - p[4])[0]) && (!x.isl.ev[k].u || m.isl.ev[k].u <= x.isl.ev[k].u), 'recent answers are out of order or lost'); }
    for (const k in x.isl.mis || {}) ok(m.isl.mis[k].n >= x.isl.mis[k].n && m.isl.mis[k].h.length <= 8, 'a recorded mistake was lost');
    ok((x.isl.pizza?.deco || []).every(d => m.isl.pizza.deco.includes(d)), 'a shop prize was lost');
  }
  ok(sameState(m, M(b, a)), 'the order of the two copies does not matter'); ok(sameState(M(m, a), m) && sameState(M(m, b), m), 'merging again changes nothing'); ok(sameState(M(a, a), a), 'merging a copy with itself changes nothing');
  ok(m.snd === (a.at >= b.at ? a : b).snd || a.at === b.at, 'choices come from the newer copy');
}
const x = play(fresh(), 9);
for (const e of [null, undefined, {}, [], 'x', 3]) ok(sameState(M(x, e), x) && sameState(M(e, x), x), 'an empty or broken copy never wins');
ok(Object.keys(M(null, null)).length === 0, 'two empty copies stay empty');
ok(M({ isl: { n: { 'i1.c1l': 3 } } }, { isl: null, checks: 'bad', dates: 5 }).isl.n['i1.c1l'] === 3, 'broken fields are survived');
const old = { d: '2026-12-20', step: 4, codes: ['M2'], right: 5 };
ok(M({ checks: [old, old] }, { checks: [old] }).checks.length === 2, 'old checks without a time are kept once each'); ok(M({ checks: [old] }, { checks: [{ ...old, up: 1 }] }).checks[0].up === 1, 'a sent check stays sent');
const live = { isl: { pizza: { n: 1 } } }, ref = live.isl.pizza; assignDeep(live, { isl: { pizza: { n: 2 } } }); ok(live.isl.pizza === ref && ref.n === 2, 'a running game keeps its own objects');
console.log(`${n - bad} of ${n} merge checks passed`); process.exit(bad ? 1 : 0);
