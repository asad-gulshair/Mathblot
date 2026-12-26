/* Cloud sync: keeps one learner's progress the same on every device.
   Progress is always saved in the browser first, so a slow or missing connection never blocks play.

   The rules that keep progress safe:
   1. Read the cloud copy before the first write, and merge it with this device's copy.
   2. Write only if the cloud copy is still the one we read. If another device saved meanwhile, merge again.
   3. "Could not load" is an error, never "no progress". */
import { supabase } from './supabase.js';
import { onSave, loadState, adoptState, LEARNER_KEY } from './storage.js';
import { mergeStates, sameState } from './merge.js';

const DELAY_MS = 2000, RETRY_MS = 15000, TRIES = 4;

let learnerId = null;      // who is being synced
let latest = null;         // this device's progress
let seen;                  // version of the cloud copy we have merged; undefined = read it first, null = none yet
let dirty = false, timer = 0, running = null, unSave = null;
const status = new Set();
let now = '';

const setStatus = s => { now = s; status.forEach(fn => { try { fn(s); } catch { /* ignore */ } }); };
/** Listen for 'saving' | 'saved' | 'offline' | 'gone' (the learner was removed from the account). */
export const onSyncStatus = fn => { status.add(fn); if (now) fn(now); return () => status.delete(fn); };

export const selectedLearner = () => { try { return localStorage.getItem(LEARNER_KEY); } catch { return null; } };
export const setSelectedLearner = id => { try { id ? localStorage.setItem(LEARNER_KEY, id) : localStorage.removeItem(LEARNER_KEY); } catch { /* ignore */ } };

/* stars per island step, as rows for island_progress.
   The table only accepts islands 1 to 8; later topics are saved in progress.state, which holds everything. */
function islandRows(id, state) {
  const n = state?.isl?.n || {};
  return Object.entries(n).flatMap(([k, stars]) => {
    const m = /^i(\d+)\.(\w+)$/.exec(k);
    return m && +m[1] <= 8 ? [{ learner_id: id, island: +m[1], step: m[2], stars: Math.max(0, Math.min(3, stars | 0)), updated_at: new Date().toISOString() }] : [];
  });
}

/* Fraction checks become rows in check_results, once each. A check is marked 'up' when its row exists;
   the mark is part of the progress, so a second device does not send it again. */
async function sendChecks(id) {
  const fresh = (Array.isArray(latest?.checks) ? latest.checks : []).filter(c => c && c.step && !c.up);
  if (!fresh.length) return;
  const { data, error } = await supabase.from('check_results').select('start_step,score,taken_at').eq('learner_id', id);
  if (error || learnerId !== id) return;
  const rowOf = c => ({ learner_id: id, start_step: Math.max(1, Math.min(16, c.step | 0)), score: Math.max(0, Math.min(8, c.right | 0)), mistakes: (c.codes || []).slice(0, 5), taken_at: c.t || new Date().toISOString() });
  const have = [...(data || [])];
  const rows = fresh.map(rowOf).filter((r, i) => {
    // checks from before 24 December 2026 have no time, so they are matched by result
    const k = have.findIndex(h => (fresh[i].t ? Date.parse(h.taken_at) === Date.parse(r.taken_at) : h.start_step === r.start_step && h.score === r.score));
    if (k >= 0) have.splice(k, 1);
    return k < 0;
  });
  if (rows.length) {
    const r = await supabase.from('check_results').insert(rows);
    if (r.error) { console.warn('Check results not saved:', r.error.message); return; }
    if (learnerId !== id) return;
  }
  const done = new Set(fresh.map(c => JSON.stringify(c)));
  take({ ...latest, checks: latest.checks.map(c => (done.has(JSON.stringify(c)) ? { ...c, up: 1 } : c)) });
}

/* use a merged copy on this device; a loaded game takes it into its own state */
function take(state) { adoptState(state); latest = loadState() || state; }

/* Is this learner still on the account? Another device may have renamed or removed them.
   Only a signed-in "no such learner" counts: a lost connection or an ended session never does. */
async function checkLearner(id) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return 'unknown';
  const { data, error } = await supabase.from('learners').select('id,name').eq('id', id).maybeSingle();
  if (error || learnerId !== id) return 'unknown';
  if (!data) return 'gone';
  const name = String(data.name || '').slice(0, 18);          // the game keeps short names
  if (name && latest && latest.name !== name) take({ ...latest, name, at: Date.now() });
  return 'here';
}

/* one full save: true when the cloud holds everything this device has */
async function saveOnce(id) {
  for (let i = 0; i < TRIES; i++) {
    if (seen === undefined) {
      const who = await checkLearner(id);
      if (learnerId !== id) return false;
      if (who === 'gone') {                // stop saving. The progress stays on this device
        stopSync(); setSelectedLearner(null); setStatus('gone');
        return false;
      }
      if (who === 'unknown') return false;
      const r = await fetchProgress(id);
      if (learnerId !== id || !r.ok) return false;
      seen = r.version;
      if (r.state) {
        const merged = mergeStates(latest, r.state);
        if (!sameState(merged, latest)) take(merged);
        if (sameState(merged, r.state) && !(merged.checks || []).some(c => c && !c.up)) return true;
      }
    }
    await sendChecks(id);
    if (learnerId !== id) return false;
    dirty = false;                       // a save during the request sets it again
    const state = structuredClone(latest || {}), updated_at = new Date().toISOString();
    const t = supabase.from('progress');
    const { data, error } = seen === null
      ? await t.insert({ learner_id: id, state, updated_at }).select('updated_at')
      : await t.update({ state, updated_at }).eq('learner_id', id).eq('updated_at', seen).select('updated_at');
    if (learnerId !== id) return !error && !!data?.length;
    if (error && error.code !== '23505') { console.warn('Cloud save failed, will try again:', error.message); return false; }
    if (error || !data?.length) { seen = undefined; continue; }   // another device saved first: merge and try again
    seen = data[0].updated_at;
    const rows = islandRows(id, state);
    if (rows.length) {
      const r = await supabase.from('island_progress').upsert(rows);
      if (r.error) console.warn('Island stars not saved:', r.error.message);
    }
    if (!dirty) return true;
    i = -1;                              // more was played while saving
  }
  return false;
}

/** Save now. Resolves to true when everything on this device is in the cloud. */
export function flush() {
  if (!supabase || !learnerId) return Promise.resolve(false);
  if (running) return running;
  clearTimeout(timer);
  const id = learnerId;
  setStatus('saving');
  running = saveOnce(id).catch(e => { console.warn('Cloud save failed, will try again:', e.message); return false; }).then(ok => {
    running = null;
    if (learnerId === id) {
      if (!ok) dirty = true;
      setStatus(ok ? 'saved' : 'offline');
      if (!ok) plan(RETRY_MS);
    }
    return ok;
  });
  return running;
}
function plan(ms) { clearTimeout(timer); timer = setTimeout(flush, ms); }

/** Read a learner's progress: { ok, state, version }. ok is false when it could not be loaded. */
export async function fetchProgress(id) {
  if (!supabase) return { ok: false };
  try {
    const { data, error } = await supabase.from('progress').select('state,updated_at').eq('learner_id', id).maybeSingle();
    if (error) throw new Error(error.message);
    return { ok: true, state: data?.state ?? null, version: data?.updated_at ?? null };
  } catch (e) {
    console.warn('Could not load cloud progress:', e.message);
    return { ok: false };
  }
}

const onHide = () => { if (document.visibilityState === 'hidden') { if (dirty) flush(); } else { if (!running) seen = undefined; plan(300); } };
const onLeave = () => { if (dirty) flush(); };
const onOnline = () => plan(300);

/** Keep this learner's progress in step with the cloud. */
export function startSync(id) {
  stopSync();
  learnerId = id;
  latest = loadState();
  seen = undefined;
  unSave = onSave(state => { latest = state; dirty = true; if (!running) plan(DELAY_MS); });
  document.addEventListener('visibilitychange', onHide);
  addEventListener('pagehide', onLeave);
  addEventListener('online', onOnline);
}

export function stopSync() {
  unSave?.();
  unSave = null;
  learnerId = null;
  latest = null;
  dirty = false;
  running = null;
  clearTimeout(timer);
  document.removeEventListener('visibilitychange', onHide);
  removeEventListener('pagehide', onLeave);
  removeEventListener('online', onOnline);
}

/** Before signing out or changing learner: is this device's progress safely in the cloud? */
export async function saveBeforeLeaving() {
  const id = selectedLearner();
  if (!id) return true;
  if (learnerId !== id) startSync(id);
  if (running) await running;            // it may have started before the last change
  return flush();
}

/** On start-up: if someone is signed in and has chosen a learner, sync that learner. Safe offline. */
export async function initSync() {
  if (!supabase) return;
  const { data: { session } } = await supabase.auth.getSession();
  const id = selectedLearner();
  if (!session || !id) return;
  startSync(id);
  await flush();
}
