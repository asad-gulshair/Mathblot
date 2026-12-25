/* Joins two copies of one learner's progress, for example a tablet's and a laptop's.
   Nothing earned on either copy is lost: stars and counts keep the higher value, lists keep every
   entry. Choices such as sound or level come from the copy that was saved last. */
const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const arr = x => (Array.isArray(x) ? x : []);
const num = x => (Number.isFinite(+x) ? +x : 0);
const keys = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])];
const union = (a, b) => [...new Set([...arr(a), ...arr(b)])];
const maxOf = (a, b) => Object.fromEntries(keys(obj(a), obj(b)).map(k => [k, Math.max(num(obj(a)[k]), num(obj(b)[k]))]));

/* every entry of both lists; an entry both copies share is kept once */
function entries(a, b, id) {
  const count = {}, out = [...arr(a)].filter(Boolean);
  out.forEach(x => { count[id(x)] = (count[id(x)] || 0) + 1; });
  arr(b).filter(Boolean).forEach(x => { const k = id(x); if (count[k] > 0) count[k]--; else out.push(x); });
  return out;
}
const byDay = list => list.map((x, i) => [x, i]).sort(([a, i], [b, j]) => String(a.t || a.d || '').localeCompare(String(b.t || b.d || '')) || i - j).map(x => x[0]);

const checkId = c => c.t || `${c.d}|${c.step}|${c.right}|${arr(c.codes)}`;
function checks(a, b) {
  const sent = new Set([...arr(a), ...arr(b)].filter(c => c?.up).map(checkId));
  return byDay(entries(a, b, checkId)).slice(-10).map(c => (sent.has(checkId(c)) ? { ...c, up: 1 } : c));
}

/* first answers per day and skill: [right, total] */
function attempts(a, b) {
  const A = obj(a), B = obj(b), out = {};
  for (const d of keys(A, B).sort().slice(-60)) {
    const x = obj(A[d]), y = obj(B[d]);
    out[d] = Object.fromEntries(keys(x, y).map(k => {
      const p = arr(x[k]), q = arr(y[k]);
      return [k, num(p[1]) > num(q[1]) || (num(p[1]) === num(q[1]) && num(p[0]) >= num(q[0])) ? p : q];
    }));
  }
  return out;
}

/* the latest answers of both copies in the order they were given; u = the day a skill was first understood */
function recent(x, y, keep) {
  const h = entries(x.h, y.h, JSON.stringify).sort((p, q) => num(p.at(-1)) - num(q.at(-1))).slice(-keep), u = [x.u, y.u].filter(Boolean).sort()[0];
  return { ...(h.length ? { h } : {}), ...(u ? { u } : {}) };
}
/* Blot's mistakes the learner fell for */
function mistakes(a, b) {
  const A = obj(a), B = obj(b);
  return Object.fromEntries(keys(A, B).map(k => {
    if (!A[k] || !B[k]) return [k, A[k] || B[k]];
    const r = recent(A[k], B[k], 8), d = [A[k].d, B[k].d].filter(Boolean).sort().pop();
    return [k, { n: Math.max(num(A[k].n), num(B[k].n), arr(r.h).filter(x => !x[1]).length), ...r, ...(d ? { d } : {}) }];
  }));
}

/* evidence per skill; a is the copy saved last */
function evidence(a, b) {
  const A = obj(a), B = obj(b);
  return Object.fromEntries(keys(A, B).map(k => {
    if (!A[k] || !B[k]) return [k, A[k] || B[k]];
    const x = A[k], y = B[k], last = String(y.d || '') > String(x.d || '') ? y : x;
    return [k, { ...y, ...x, r: union(x.r, y.r).sort().slice(-20), f: union(x.f, y.f).sort(), n: Math.max(num(x.n), num(y.n)), l: last.l, d: last.d, ...recent(x, y, 12) }];
  }));
}

function islands(a, b) {
  const A = obj(a), B = obj(b), out = { ...B, ...A };
  out.n = maxOf(A.n, B.n);
  out.got = union(A.got, B.got);
  out.att = attempts(A.att, B.att);
  out.ev = evidence(A.ev, B.ev);
  out.log = byDay(entries(A.log, B.log, JSON.stringify)).slice(-200);
  if (A.mis || B.mis) out.mis = mistakes(A.mis, B.mis);
  if (A.mix || B.mix) out.mix = maxOf(A.mix, B.mix);
  if (A.logic || B.logic) out.logic = Object.fromEntries(keys(obj(A.logic), obj(B.logic)).map(k => [k, maxOf(obj(A.logic)[k], obj(B.logic)[k])]));
  if (A.pizza || B.pizza) {
    const p = obj(A.pizza), q = obj(B.pizza);
    out.pizza = { ...q, ...p, deco: union(p.deco, q.deco), rules: union(p.rules, q.rules) };
    for (const k of ['n', 'alone', 'two']) if (p[k] || q[k]) out.pizza[k] = Math.max(num(p[k]), num(q[k]));
  }
  return out;
}

const filled = x => Object.keys(obj(x)).length > 0;

/** One state holding everything earned in both. Neither input is changed. */
export function mergeStates(one, two) {
  if (!filled(one)) return structuredClone(obj(two));
  if (!filled(two)) return structuredClone(one);
  const newer = num(one.at) - num(two.at) || (JSON.stringify(one) >= JSON.stringify(two) ? 1 : -1);
  const A = newer > 0 ? one : two, B = newer > 0 ? two : one;
  const out = { ...B, ...A, at: Math.max(num(A.at), num(B.at)) };
  // the first town game: its days belong together, so they come from the copy that got further
  const town = num(B.done) > num(A.done) ? B : A;
  for (const k of ['done', 'log', 'qs', 'qd', 'last', 'gifts']) if (k in town) out[k] = town[k];
  for (const k of ['best', 'ms', 'got']) if (A[k] || B[k]) out[k] = Math.max(num(A[k]), num(B[k]));
  if (A.dates || B.dates) out.dates = union(A.dates, B.dates).sort().slice(-400);
  if (A.home || B.home) out.home = Array.from({ length: Math.max(arr(A.home).length, arr(B.home).length) }, (_, i) => arr(A.home)[i] || arr(B.home)[i] || 0);
  if (A.m || B.m) out.m = Object.fromEntries(keys(obj(A.m), obj(B.m)).map(k => [k, num(obj(B.m)[k]?.[2]) > num(obj(A.m)[k]?.[2]) ? B.m[k] : obj(A.m)[k] || B.m[k]]));
  if (A.plus || B.plus) out.plus = A.plus || B.plus;
  if (A.checks || B.checks) {
    out.checks = checks(A.checks, B.checks);
    if (out.checks.length) out.place = out.checks[out.checks.length - 1].step;
  }
  if (A.isl || B.isl) out.isl = islands(A.isl, B.isl);
  return structuredClone(out);
}

/** Same progress? Ignores when it was saved and the order of the fields. */
export function sameState(a, b) {
  const flat = x => (Array.isArray(x) ? x.map(flat) : x && typeof x === 'object' ? Object.keys(x).sort().map(k => [k, flat(x[k])]) : x);
  const bare = x => JSON.stringify(flat({ ...obj(x), at: 0 }));
  return bare(a) === bare(b);
}

/** Copy src into target without replacing target's own objects, so running games keep their references. */
export function assignDeep(target, src) {
  for (const [k, v] of Object.entries(src)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) assignDeep(target[k], v);
    else target[k] = v;
  }
  return target;
}
