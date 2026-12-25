/* The rule for "understood": guessing must not reach it, steady learners must. Run: node tests/mastery.mjs */
import { addAnswer, levelOf, describe, addChance, habitOf } from '../src/game/mastery.js';
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const day = k => `2026-01-${String(k).padStart(2, '0')}`;
const add = (e, d, right, fmt = 'type', apply = 0) => addAnswer(e, { d: day(d), right, fmt, apply, t: d });
const from = list => list.reduce((e, x) => add(e, ...x), {});
const good = [[1, 1, 'type'], [1, 1, 'build'], [1, 1, 'type'], [1, 1, 'choice'], [1, 1, 'type', 1]];
ok(levelOf(undefined) === 'new' && levelOf(from([[1, 1]])) === 'started', 'nothing yet is new, one answer is started');
ok(levelOf(from(good)) === 'improving' && describe(from(good)).next === 'more practice', '5 right on one day is improving, not understood');
ok(levelOf(from([...good, [1, 1]])) === 'improving' && describe(from([...good, [1, 1]])).next.includes('another day'), '6 right on one day still needs another day');
ok(levelOf(from([...good, [3, 1]])) === 'understood', 'right on a second day, in different puzzles, is understood');
ok(levelOf(from([...good.map(x => [x[0], x[1], x[2], 0]), [3, 1]])) === 'improving', 'without a Challenge or review it is not');
ok(levelOf(from([[1, 1, 'choice'], [1, 1, 'fits'], [1, 1, 'choice'], [1, 1, 'choice', 1], [2, 1, 'choice'], [2, 1, 'fits']])) === 'improving', 'picking alone is never enough');
ok(levelOf(from([[1, 0], [1, 0], [1, 0], [1, 0], ...good, [3, 1]])) === 'improving', 'one good streak after many slips is not enough yet');
const u = from([...good, [3, 1]]); add(u, 4, 0); ok(levelOf(u) === 'understood', 'one slip does not take it away'); add(u, 4, 0); ok(levelOf(u) === 'review', 'two slips in the last 4 ask for a review'); add(u, 5, 1); add(u, 5, 1); add(u, 5, 1); ok(levelOf(u) === 'understood', 'and it comes back with right answers');
ok(levelOf({ r: [day(1), day(3)], f: ['a', 'b'], n: 6, l: 'r', d: day(3) }) === 'improving', 'understood under the old rule shows as getting stronger');
let m; for (const [d, a] of [[1, 0]]) m = addChance(m, { d: day(d), avoided: a, t: d }); ok(habitOf(m) === 'once', 'one mistake is not called a habit'); m = addChance(m, { d: day(2), avoided: false, t: 2 }); ok(habitOf(m) === 'back', 'twice is'); for (const d of [3, 4, 5]) m = addChance(m, { d: day(d), avoided: true, t: d }); ok(habitOf(m) === 'fixed', 'avoided three times running is fixed'); m = addChance(m, { d: day(6), avoided: false, t: 6 }); ok(habitOf(m) === 'back', 'and it can come back');
/* simulated learners: practice 6, Challenge 4, then six reviews of 3 on later days */
const kinds = [[['choice', 'choice', 'cuts', 'choice', 'choice', 'cuts'], ['cuts', 'pickAll', 'think', 'cuts']], [['choice', 'choice', 'choice', 'order', 'choice', 'choice'], ['think', 'order', 'choice', 'choice']], [['type', 'build', 'type', 'type', 'build', 'type'], ['build', 'think', 'type', 'type']]];
const luck = { choice: .45, think: .12, pickAll: .08, order: .17, cuts: .05, type: .02, build: .02 };
const rate = p => Math.max(...kinds.map(([a, b]) => share(a, b, p))), least = p => Math.min(...kinds.map(([a, b]) => share(a, b, p)));
function share(a, b, p) { let n = 0; const N = 20000; for (let i = 0; i < N; i++) { const e = {}; let ever = 0; const go = (f, d, x) => { add(e, d, Math.random() < p(f) ? 1 : 0, f, x); if (levelOf(e) === 'understood') ever = 1; }; a.forEach(f => go(f, 1, 0)); b.forEach(f => go(f, 1, 1)); for (let r = 0; r < 6; r++) for (let q = 0; q < 3; q++) go(a[Math.random() * 6 | 0], 3 + r * 3, 1); n += ever; } return n / N; }
const g = rate(f => luck[f]), s = least(() => .95), h = least(() => .9);
ok(g < .02, `a guesser reaches understood in ${(g * 100).toFixed(1)}% of runs`); ok(h > .8 && s > .9, `learners who are right 90% and 95% of the time reach it in ${(h * 100).toFixed(0)}% and ${(s * 100).toFixed(0)}%`);
process.exit(bad ? 1 : 0);
