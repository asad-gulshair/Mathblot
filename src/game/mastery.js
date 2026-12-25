/* When is a skill understood? This file is the only place that decides.
   Each skill keeps its last 12 first answers: [day, right 1/0, activity, new setting 1/0, time in seconds].
   A right answer after a hint or a wrong try counts as not right. */
const KEEP = 12;
/* here the learner only picks from a short list, so a guess is often right */
const PICKED = new Set(['choice', 'fits', 'predict']);
export const RULE = { window: 6, right: 5, overall: 0.8, days: 2, kinds: 2, made: 2, slips: 2, recent: 4 };

const rights = h => h.filter(x => x[1]);
const sizeOf = (h, i) => new Set(h.map(x => x[i])).size;

/** What is still missing before a skill counts as understood. An empty list means nothing is. */
export function missing(h) {
  const last = h.slice(-RULE.window), ok = rights(h), out = [];
  // the last 6 show it now; all 12 kept answers show it was not one lucky streak
  if (last.length < RULE.window || rights(last).length < RULE.right || ok.length < RULE.overall * h.length) out.push('accuracy');
  if (rights(last).filter(x => !PICKED.has(x[2])).length < RULE.made) out.push('made');
  if (sizeOf(ok, 0) < RULE.days) out.push('day');
  if (sizeOf(ok, 2) < RULE.kinds) out.push('kind');
  if (!ok.some(x => x[3])) out.push('setting');
  return out;
}

/** Add one first answer to a skill's evidence. */
export function addAnswer(e, { d, right, fmt, apply, t = Math.floor(Date.now() / 1000) }) {
  e.h = [...(e.h || []), [d, right ? 1 : 0, fmt || '', apply ? 1 : 0, t]].slice(-KEEP);
  if (right && !e.u && !missing(e.h).length) e.u = d;      // the day it was first understood
  return e;
}

/** new, started, practising, improving, understood or review. */
export function levelOf(e) {
  if (!e) return 'new';
  const h = e.h || [];
  if (e.u) return h.slice(-RULE.recent).filter(x => !x[1]).length >= RULE.slips ? 'review' : 'understood';
  // evidence from before this rule was only a count, so it can show progress but not understanding
  const before = (e.r || []).length >= 2 && ((e.f || []).length >= 2 || e.n >= 5) && e.l !== 'w';
  if (h.length < 5) return before ? 'improving' : (e.n || 0) + h.length >= 5 ? 'practising' : 'started';
  return rights(h.slice(-RULE.window)).length >= 4 ? 'improving' : 'practising';
}

/** The evidence in a few plain words, and what would help next. */
export function describe(e) {
  const h = e?.h || [], last = h.slice(-RULE.window), days = sizeOf(rights(h), 0), level = levelOf(e);
  const facts = last.length ? `${rights(last).length} of the last ${last.length} right first time${days > 1 ? `, on ${days} days` : ''}` : 'practised before';
  if (level === 'understood') return { level, facts, next: '' };
  if (level === 'review') return { level, facts, next: 'a short review' };
  const m = missing(h), next = m.includes('accuracy') ? 'more practice' : m.includes('day') ? 'the same again on another day' : m.includes('setting') ? 'a Challenge stop' : 'a different kind of puzzle';
  return { level, facts, next };
}

/* ---------- Blot's mistakes ---------- */
/* A mistake keeps its last 8 chances: [day, avoided 1 / made 0, time in seconds]. */
export function addChance(m, { d, avoided, t = Math.floor(Date.now() / 1000) }) {
  const x = m || { n: 0, h: [] };
  if (!avoided) { x.n++; x.d = d; }
  x.h = [...x.h, [d, avoided ? 1 : 0, t]].slice(-8);
  return x;
}
/** back = keeps coming back; fixed = was a habit, avoided the last 3 times; once = too little to say. */
export function habitOf(m) {
  if (!m || !m.n) return '';
  const h = m.h || [];
  if (m.n >= 2 && h.length >= 3 && h.slice(-3).every(x => x[1])) return 'fixed';
  return m.n >= 2 && h.slice(-5).filter(x => !x[1]).length >= 1 ? 'back' : 'once';
}
