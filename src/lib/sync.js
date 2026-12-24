/* Cloud sync: copies saved progress to Supabase for the chosen learner.
   Progress is always saved in the browser first, so a slow or missing
   connection never blocks play. */
import { supabase } from './supabase.js';
import { onSave, saveState, loadState } from './storage.js';

const DELAY_MS = 2000;
const LEARNER_KEY = 'mathblot.learner';
const CHECKS_KEY = id => `mathblot.checksSent.${id}`;

let learnerId = null;
let pending = null;
let timer = 0;
let stop = null;
const status = new Set();

const setStatus = s => status.forEach(fn => { try { fn(s); } catch { /* ignore */ } });
/** Listen for 'saving' | 'saved' | 'offline'. */
export const onSyncStatus = fn => { status.add(fn); return () => status.delete(fn); };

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

/* checks taken since the last upload, as rows for check_results */
function newCheckRows(id, state) {
  const all = Array.isArray(state?.checks) ? state.checks : [];
  let sent = 0;
  try { sent = +localStorage.getItem(CHECKS_KEY(id)) || 0; } catch { /* ignore */ }
  const fresh = all.slice(Math.min(sent, all.length));
  return { rows: fresh.filter(c => c && c.step).map(c => ({ learner_id: id, start_step: Math.max(1, Math.min(16, c.step | 0)), score: Math.max(0, Math.min(8, c.right | 0)), mistakes: (c.codes || []).slice(0, 5) })), total: all.length };
}

async function push() {
  if (!supabase || !learnerId || !pending) return;
  const id = learnerId, state = pending;
  pending = null;
  setStatus('saving');
  const now = new Date().toISOString();
  const { error } = await supabase.from('progress').upsert({ learner_id: id, state, updated_at: now });
  if (error) {
    console.warn('Cloud save failed, will retry on the next save:', error.message);
    pending = pending || state;
    setStatus('offline');
    return;
  }
  const rows = islandRows(id, state);
  if (rows.length) {
    const r = await supabase.from('island_progress').upsert(rows);
    if (r.error) console.warn('Island stars not saved:', r.error.message);
  }
  const { rows: checks, total } = newCheckRows(id, state);
  if (checks.length) {
    const r = await supabase.from('check_results').insert(checks);
    if (r.error) console.warn('Check results not saved:', r.error.message);
    else try { localStorage.setItem(CHECKS_KEY(id), String(total)); } catch { /* ignore */ }
  }
  setStatus('saved');
}

/** The learner's progress in the cloud, or null. */
export async function fetchProgress(id) {
  if (!supabase) return null;
  const { data, error } = await supabase.from('progress').select('state').eq('learner_id', id).maybeSingle();
  if (error) { console.warn('Could not load cloud progress:', error.message); return null; }
  return data?.state ?? null;
}

/** Upload a state as this learner's progress right away. */
export async function uploadProgress(id, state) {
  learnerId = id;
  pending = state;
  await push();
}

/** Start copying every save for this learner to the cloud. */
export function startSync(id) {
  stopSync();
  learnerId = id;
  stop = onSave(state => {
    pending = state;
    clearTimeout(timer);
    timer = setTimeout(push, DELAY_MS);
  });
  addEventListener('pagehide', push);
}

export function stopSync() {
  stop?.();
  stop = null;
  learnerId = null;
  clearTimeout(timer);
  removeEventListener('pagehide', push);
}

/** On start-up: if someone is signed in and has chosen a learner, sync that learner. Safe offline. */
export async function initSync() {
  if (!supabase) return;
  const { data: { session } } = await supabase.auth.getSession();
  const id = selectedLearner();
  if (!session || !id) return;
  startSync(id);
  const s = loadState();
  if (s) { pending = s; push(); }
}
