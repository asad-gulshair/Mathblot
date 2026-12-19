/* Cloud sync: copies saved progress to Supabase for a signed-in user.
   Progress is always saved in the browser first, so a slow or missing
   connection never blocks play. */
import { supabase } from './supabase.js';
import { onSave, saveState } from './storage.js';

const DELAY_MS = 2000;
let learnerId = null;
let pending = null;
let timer = 0;
let stop = null;

async function push() {
  if (!supabase || !learnerId || !pending) return;
  const state = pending;
  pending = null;
  const { error } = await supabase
    .from('progress')
    .upsert({ learner_id: learnerId, state, updated_at: new Date().toISOString() });
  if (error) {
    console.warn('Cloud save failed, will retry on the next save:', error.message);
    pending = pending || state;
  }
}

/** Download a learner's progress and make it the local state. */
export async function pullProgress(id) {
  if (!supabase) return null;
  const { data, error } = await supabase.from('progress').select('state').eq('learner_id', id).maybeSingle();
  if (error) { console.warn('Could not load cloud progress:', error.message); return null; }
  if (data?.state) saveState(data.state);
  return data?.state ?? null;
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

/** If someone is already signed in, sync their first learner. Safe to call when offline. */
export async function initSync() {
  if (!supabase) return;
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return;
  const { data: learners } = await supabase.from('learners').select('id').order('created_at').limit(1);
  if (learners?.[0]) startSync(learners[0].id);
}
