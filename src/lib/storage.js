/* Saved progress.
   Today it lives in the browser (localStorage). Every save also goes to the
   listeners registered with onSave(), which is how cloud sync (Supabase) plugs in
   without the game knowing about it. */
const KEY = 'mathblot.state';
const OLD_KEYS = ['mayor2'];      // earlier versions of the game
const LEGACY_KEY = 'mayor1';      // the very first town game
export const LEARNER_KEY = 'mathblot.learner';   // the signed-in learner this device's progress belongs to

const listeners = new Set();

function read(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
}

/** The saved game state, or null for a new player. */
export function loadState() {
  const now = read(KEY);
  if (now && typeof now === 'object') return now;
  for (const k of OLD_KEYS) {
    const old = read(k);
    if (old && typeof old === 'object') return old;
  }
  return null;
}

/** State from the first version of the game, used once to carry progress over. */
export function loadLegacy() {
  return read(LEGACY_KEY);
}

/** Save the whole game state and tell any listeners (for example cloud sync). */
export function saveState(state) {
  state.at = Date.now();   // when it was saved, so two devices can tell which choice is newer
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  for (const fn of listeners) {
    try { fn(state); } catch (e) { console.error('save listener failed', e); }
  }
}

/** Forget all progress on this device, and which learner it belonged to. The cloud copy is not touched. */
export function clearState() {
  try { [KEY, ...OLD_KEYS, LEGACY_KEY, LEARNER_KEY].forEach(k => localStorage.removeItem(k)); } catch { /* ignore */ }
}

/** Run fn after every save. Returns a function that stops listening. */
export function onSave(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const adopters = new Set();

/** Replace this device's progress with a merged copy from the cloud. Does not count as a new save. */
export function adoptState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  for (const fn of adopters) fn(state);
}

/** Run fn when merged progress arrives, so a running game can take it in. */
export function onAdopt(fn) {
  adopters.add(fn);
  return () => adopters.delete(fn);
}
