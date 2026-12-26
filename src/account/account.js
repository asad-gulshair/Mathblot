/* Accounts: sign in, create an account, reset a password, and choose who is playing.
   Only shown when Supabase is set up. Playing without an account always works. */
import { supabase } from '../lib/supabase.js';
import { loadState, saveState, adoptState, clearState } from '../lib/storage.js';
import { fetchProgress, saveBeforeLeaving, selectedLearner, setSelectedLearner, stopSync, onSyncStatus } from '../lib/sync.js';
import { mergeStates } from '../lib/merge.js';

const MAX_LEARNERS = 4;
const COLORS = ['#ff8a3c', '#36a9e1', '#22b08a', '#7a5cf0', '#ff6fa5', '#d99a00'];
const WHO = [['kid', 'My child'], ['me', 'Me']];
// one shared record cannot follow a whole class, so new classes are not offered. Classes made earlier still work
const whoFor = v => (v === 'cls' ? [...WHO, ['cls', 'My class']] : WHO);
const LEVEL = [['beg', 'Beginner'], ['int', 'Intermediate'], ['adv', 'Advanced'], ['ns', 'Not sure']];
const ICON = {
  close: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  back: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  mail: '<svg viewBox="0 0 64 64" width="84" height="84" aria-hidden="true"><rect x="6" y="14" width="52" height="38" rx="8" fill="#fff" stroke="#2a1f5c" stroke-width="4"/><path d="M8 18l24 18 24-18" fill="none" stroke="#2a1f5c" stroke-width="4" stroke-linejoin="round"/><circle cx="52" cy="16" r="9" fill="#ffcf33" stroke="#2a1f5c" stroke-width="3"/></svg>'
};

const SYNC = { saving: 'Saving progress…', saved: 'All progress saved', offline: 'Not saved online yet. We will keep trying.', gone: 'This learner was removed from the account. Choose who is playing.' };

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const initial = n => esc((n || '?').trim().charAt(0).toUpperCase() || '?');
const colorOf = id => COLORS[[...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];

/* friendly versions of Supabase's error messages */
function friendly(err) {
  const m = (err?.message || String(err || '')).toLowerCase();
  if (m.includes('invalid login')) return "That email and password don't match. Check them, or reset your password.";
  if (m.includes('email not confirmed')) return 'Please open the link in the email we sent you first, then sign in.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'There is already an account with this email. Try signing in instead.';
  if (m.includes('password') && (m.includes('6') || m.includes('8') || m.includes('weak') || m.includes('short'))) return 'Please choose a longer password: at least 8 characters.';
  if (m.includes('rate') || m.includes('too many')) return 'Too many tries. Please wait a minute and try again.';
  if (m.includes('fetch') || m.includes('network')) return "Can't reach the server. Check your internet connection.";
  return 'Something went wrong. Please try again.';
}

let root, session = null, learners = [], busy = false, onDone = () => {};

function mount() {
  if (root) return;
  root = document.createElement('div');
  root.id = 'acct';
  root.hidden = true;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-labelledby', 'acct-h');
  document.body.append(root);
  root.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

function view(html, wire) {
  root.hidden = false;
  root.innerHTML = `<div class="ac-card">${html}</div>`;
  root.querySelector('[data-x=close]')?.addEventListener('click', close);
  wire?.(root);
  (root.querySelector('input,select') || root.querySelector('button.ac-go') || root.querySelector('button'))?.focus();
}

function close() { if (root) { root.hidden = true; root.innerHTML = ''; } onDone(); }

const head = (title, backTo) => `<div class="ac-head">${backTo ? `<button class="ac-ic" data-x="back" aria-label="Back">${ICON.back}</button>` : '<span></span>'}<h2 id="acct-h">${title}</h2><button class="ac-ic" data-x="close" aria-label="Close">${ICON.close}</button></div>`;

function setBusy(form, on, label) {
  busy = on;
  const b = form.querySelector('.ac-go');
  if (b) { b.disabled = on; if (label) b.textContent = on ? label : b.dataset.label; }
}
const showErr = (form, msg) => { const e = form.querySelector('.ac-err'); e.textContent = msg; e.hidden = !msg; };

/* ---------- sign in / create account ---------- */
function authView(mode = 'signin', note = '') {
  const up = mode === 'signup';
  view(`${head(up ? 'Create your account' : 'Sign in')}
  <p class="ac-sub">${up ? 'Save progress for up to 4 learners and see their report on any device.' : 'Welcome back. Your learners and their progress are waiting.'}</p>
  <div class="ac-tabs" role="tablist"><button role="tab" aria-selected="${!up}" data-tab="signin">Sign in</button><button role="tab" aria-selected="${up}" data-tab="signup">Create account</button></div>
  <form class="ac-form" novalidate>
   ${up ? '<label>Your name<input name="name" autocomplete="name" maxlength="40" required placeholder="e.g. Sara"></label>' : ''}
   <label>Email<input name="email" type="email" autocomplete="email" required placeholder="you@example.com"></label>
   <label>Password<input name="password" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" minlength="8" required placeholder="${up ? 'At least 8 characters' : ''}"></label>
   ${note ? `<p class="ac-ok">${note}</p>` : ''}
   <p class="ac-err" role="alert" hidden></p>
   <button class="ac-go" type="submit" data-label="${up ? 'Create account' : 'Sign in'}">${up ? 'Create account' : 'Sign in'}</button>
   ${up ? '<p class="ac-fine">By creating an account you agree to the <a href="terms.html" target="_blank" rel="noopener">terms</a> and <a href="privacy.html" target="_blank" rel="noopener">privacy policy</a>. For a child under 13, a parent or guardian should create the account.</p>' : '<button type="button" class="ac-link" data-x="forgot">Forgot your password?</button>'}
  </form>
  <button class="ac-link ac-skip" data-x="close">Continue without an account</button>`, r => {
    r.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => authView(b.dataset.tab)));
    r.querySelector('[data-x=forgot]')?.addEventListener('click', () => forgotView(r.querySelector('[name=email]').value));
    r.querySelectorAll('[data-x=close]').forEach(b => b.addEventListener('click', close));
    const form = r.querySelector('form');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy) return;
      const f = Object.fromEntries(new FormData(form));
      const email = String(f.email || '').trim(), password = String(f.password || '');
      if (up && !String(f.name || '').trim()) return showErr(form, 'Please add your name.');
      if (!/^\S+@\S+\.\S+$/.test(email)) return showErr(form, 'Please enter a valid email address.');
      if (password.length < 8) return showErr(form, 'Please use at least 8 characters for the password.');
      showErr(form, '');
      setBusy(form, true, up ? 'Creating…' : 'Signing in…');
      try {
        if (up) {
          const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name: String(f.name).trim() }, emailRedirectTo: location.origin + location.pathname } });
          if (error) throw error;
          if (!data.session) return checkEmailView(email, 'confirm');
          session = data.session;
        } else {
          const { data, error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) throw error;
          session = data.session;
        }
        await learnersView();
      } catch (err) {
        showErr(form, friendly(err));
      } finally {
        setBusy(form, false, true);
      }
    });
  });
}

function forgotView(email = '') {
  view(`${head('Reset your password', true)}
  <p class="ac-sub">We'll email you a link to choose a new password.</p>
  <form class="ac-form" novalidate><label>Email<input name="email" type="email" autocomplete="email" required value="${esc(email)}"></label>
  <p class="ac-err" role="alert" hidden></p><button class="ac-go" type="submit" data-label="Send the link">Send the link</button></form>`, r => {
    r.querySelector('[data-x=back]').addEventListener('click', () => authView('signin'));
    const form = r.querySelector('form');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy) return;
      const mail = String(new FormData(form).get('email') || '').trim();
      if (!/^\S+@\S+\.\S+$/.test(mail)) return showErr(form, 'Please enter a valid email address.');
      setBusy(form, true, 'Sending…');
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(mail, { redirectTo: location.origin + location.pathname });
        if (error) throw error;
        checkEmailView(mail, 'reset');
      } catch (err) { showErr(form, friendly(err)); } finally { setBusy(form, false, true); }
    });
  });
}

function checkEmailView(email, why) {
  view(`${head('Check your email')}<div class="ac-center">${ICON.mail}
  <p>We sent a link to <b>${esc(email)}</b>.</p>
  <p class="ac-sub">${why === 'reset' ? 'Open it on this device to choose a new password.' : 'Open it to confirm your email, then come back here and sign in.'} It can take a minute. Check spam too.</p>
  <button class="ac-go" data-x="signin">Back to sign in</button></div>`, r => r.querySelector('[data-x=signin]').addEventListener('click', () => authView('signin')));
}

function newPasswordView() {
  view(`${head('Choose a new password')}
  <form class="ac-form" novalidate><label>New password<input name="password" type="password" autocomplete="new-password" minlength="8" required placeholder="At least 8 characters"></label>
  <p class="ac-err" role="alert" hidden></p><button class="ac-go" type="submit" data-label="Save password">Save password</button></form>`, r => {
    const form = r.querySelector('form');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const password = String(new FormData(form).get('password') || '');
      if (password.length < 8) return showErr(form, 'Please use at least 8 characters.');
      setBusy(form, true, 'Saving…');
      try {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        await learnersView();
      } catch (err) { showErr(form, friendly(err)); } finally { setBusy(form, false, true); }
    });
  });
}

/* ---------- who's playing ---------- */
async function loadLearners() {
  const { data, error } = await supabase.from('learners').select('id,name,who,level,created_at').order('created_at');
  if (error) throw error;
  learners = data || [];
  return learners;
}

async function learnersView(msg = '') {
  view(`${head("Who's playing?")}<p class="ac-sub">Loading…</p>`);
  try { await loadLearners(); } catch (err) { view(`${head("Who's playing?")}<p class="ac-err">${friendly(err)}</p><button class="ac-go" data-x="retry">Try again</button>`, r => r.querySelector('[data-x=retry]').addEventListener('click', () => learnersView())); return; }
  if (!learners.length) return addLearnerView(true);
  const cur = selectedLearner(), email = session?.user?.email || '';
  view(`${head("Who's playing?")}
  ${msg ? `<p class="ac-ok">${msg}</p>` : ''}
  <div class="ac-grid">${learners.map(l => `<div class="ac-one"><button class="ac-kid${l.id === cur ? ' on' : ''}" data-id="${l.id}"><span class="ac-av" style="--c:${colorOf(l.id)}">${initial(l.name)}</span><b>${esc(l.name)}</b><small>${l.id === cur ? 'Playing now' : esc(LEVEL.find(x => x[0] === l.level)?.[1] || '')}</small></button><button class="ac-link ac-edit" data-edit="${l.id}" aria-label="Edit ${esc(l.name)}">Edit</button></div>`).join('')}
  ${learners.length < MAX_LEARNERS ? `<button class="ac-kid ac-add" data-x="add"><span class="ac-av">${ICON.plus}</span><b>Add learner</b><small>${MAX_LEARNERS - learners.length} more</small></button>` : ''}</div>
  <p class="ac-sync" role="status"></p>
  <div class="ac-foot"><span>Signed in as <b>${esc(email)}</b></span><button class="ac-link" data-x="signout">Sign out</button></div>
  <button class="ac-link ac-del" data-x="delete">Delete my data</button>`, r => {
    r.querySelector('[data-x=delete]').addEventListener('click', deleteView);
    r.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => choose(learners.find(l => l.id === b.dataset.id))));
    r.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => editView(learners.find(l => l.id === b.dataset.edit))));
    r.querySelector('[data-x=add]')?.addEventListener('click', () => addLearnerView(false));
    r.querySelector('[data-x=signout]').addEventListener('click', () => signOut());
    const line = r.querySelector('.ac-sync');
    const stop = onSyncStatus(s => { if (!line.isConnected) return stop?.(); line.textContent = cur || s === 'gone' ? SYNC[s] : ''; line.dataset.s = s; });
  });
}

function addLearnerView(first) {
  const local = loadState();
  const stars = localStars(local);
  const mine = !selectedLearner() && hasPlayed(local);
  view(`${head(first ? 'Add your first learner' : 'Add a learner', !first)}
  <p class="ac-sub">Each learner gets their own islands, stars and report.</p>
  <form class="ac-form" novalidate>
   <label>First name or nickname<input name="name" maxlength="40" autocomplete="off" required placeholder="e.g. Ali"></label>
   <fieldset><legend>Who is it?</legend><div class="ac-pills">${whoFor(local?.who).map(([v, t], i) => `<label><input type="radio" name="who" value="${v}" ${(local?.who || 'kid') === v || (!local?.who && i === 0) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
   <fieldset><legend>Level</legend><div class="ac-pills">${LEVEL.map(([v, t]) => `<label><input type="radio" name="level" value="${v}" ${(local?.lvl || 'ns') === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
   ${mine ? `<label class="ac-check"><input type="checkbox" name="keep" checked><span>Keep the progress on this device${stars ? ` (${stars} stars)` : ''} for this learner</span></label>` : ''}
   <p class="ac-err" role="alert" hidden></p>
   <button class="ac-go" type="submit" data-label="Add and play">Add and play</button>
  </form>`, r => {
    r.querySelector('[data-x=back]')?.addEventListener('click', () => learnersView());
    const form = r.querySelector('form');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy) return;
      const f = Object.fromEntries(new FormData(form));
      const name = String(f.name || '').trim();
      if (!name) return showErr(form, 'Please add a name.');
      setBusy(form, true, 'Adding…');
      try {
        const { data, error } = await supabase.from('learners').insert({ owner_id: session.user.id, name, who: f.who || 'kid', level: f.level || 'ns' }).select('id,name,who,level').single();
        if (error) throw error;
        learners.push(data);
        await choose(data, mine && !!f.keep);
      } catch (err) { showErr(form, friendly(err)); setBusy(form, false, true); }
    });
  });
}

const localStars = s => Object.values(s?.isl?.n || {}).reduce((a, b) => a + (b | 0), 0);
const hasPlayed = s => !!(s && (localStars(s) || s.checks?.length || s.done));

/* a message with a main button and a way out */
function askView(title, text, main, other) {
  view(`${head(title)}<div class="ac-center"><p>${text}</p><button class="ac-go" data-x="main">${main[0]}</button><button class="ac-link" data-x="other">${other[0]}</button></div>`, r => {
    r.querySelector('[data-x=main]').addEventListener('click', main[1]);
    r.querySelector('[data-x=other]').addEventListener('click', other[1]);
  });
}

/* Switch to a learner. Nothing on this device changes until their progress has really been loaded.
   keep: true = add this device's progress to theirs, false = leave it out, undefined = ask if it matters */
async function choose(l, keep) {
  if (!l) return;
  const before = selectedLearner(), local = loadState();
  if (before === l.id) keep = true;                       // same learner: never drop what was played offline
  else if (before) keep = false;                          // it belongs to another learner
  else if (keep === undefined && hasPlayed(local)) {
    const n = localStars(local);
    return askView('Progress on this device', `Someone played here without signing in${n ? ` and earned <b>${n} stars</b>` : ''}. Was it ${esc(l.name)}?`, [`Yes, add it to ${esc(l.name)}`, () => choose(l, true)], ['No, leave it out', () => choose(l, false)]);
  }
  view(`${head(`Hi ${esc(l.name)}!`)}<div class="ac-center"><span class="ac-av big" style="--c:${colorOf(l.id)}">${initial(l.name)}</span><p class="ac-sub">Getting your islands ready…</p></div>`);
  if (before && before !== l.id && !(await saveBeforeLeaving())) {
    return askView('Not saved yet', `We can't reach the server, so <b>${esc(local?.name || 'the last learner')}</b>'s newest progress isn't saved online yet. It is safe on this device.`, ['Try again', () => choose(l, keep)], ['Keep playing as before', close]);
  }
  const cloud = await fetchProgress(l.id);
  if (!cloud.ok) return askView("Couldn't load progress", `We couldn't load ${esc(l.name)}'s progress. Nothing has been changed. Check your internet connection.`, ['Try again', () => choose(l, keep)], ['Not now', close]);
  const mine = keep ? loadState() : null;
  const state = { ...mergeStates(mine, cloud.state) };
  state.who = cloud.state?.who || l.who; state.lvl = cloud.state?.lvl || l.level; state.name = l.name;
  stopSync();
  clearState();
  saveState(state);
  setSelectedLearner(l.id);
  location.reload();                                      // the new page merges and saves to the cloud
}

/* ---------- change or remove one learner ---------- */
/* removing progress asks for the account password, so a child on a signed-in device cannot do it */
async function passwordOk(password) {
  const { error } = await supabase.auth.signInWithPassword({ email: session?.user?.email || '', password });
  if (!error) return '';
  return /invalid login/i.test(error.message || '') ? "That password isn't right. Try again." : friendly(error);
}

function editView(l) {
  if (!l) return;
  view(`${head(`Edit ${esc(l.name)}`, true)}
  <form class="ac-form" novalidate><label>First name or nickname<input name="name" maxlength="40" autocomplete="off" required value="${esc(l.name)}"></label>
  <p class="ac-err" role="alert" hidden></p><button class="ac-go" type="submit" data-label="Save name">Save name</button></form>
  <button class="ac-link ac-del" data-x="remove">Remove ${esc(l.name)}</button>`, r => {
    r.querySelector('[data-x=back]').addEventListener('click', () => learnersView());
    r.querySelector('[data-x=remove]').addEventListener('click', () => removeView(l));
    const form = r.querySelector('form');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy) return;
      const name = String(new FormData(form).get('name') || '').trim();
      if (!name) return showErr(form, 'Please add a name.');
      setBusy(form, true, 'Saving…');
      try {
        const { error } = await supabase.from('learners').update({ name }).eq('id', l.id);
        if (error) throw error;
        if (selectedLearner() === l.id) { const s = { ...(loadState() || {}), name }; saveState(s); adoptState(s); relabel(); }
        busy = false;
        await learnersView(`Saved. Hello, ${esc(name)}!`);
      } catch (err) { showErr(form, friendly(err)); setBusy(form, false, true); }
    });
  });
}

function removeView(l) {
  view(`${head(`Remove ${esc(l.name)}?`, true)}
  <p class="ac-sub">This deletes <b>${esc(l.name)}</b>'s stars, check results and report. Other learners are not changed. It can't be undone.</p>
  <form class="ac-form" novalidate><label>Your account password<input name="password" type="password" autocomplete="current-password" required></label>
  <p class="ac-err" role="alert" hidden></p><button class="ac-go ac-danger" type="submit" data-label="Remove ${esc(l.name)}">Remove ${esc(l.name)}</button></form>`, r => {
    r.querySelector('[data-x=back]').addEventListener('click', () => editView(l));
    const form = r.querySelector('form');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy) return;
      const password = String(new FormData(form).get('password') || '');
      if (!password) return showErr(form, 'Please enter your password.');
      setBusy(form, true, 'Removing…');
      try {
        const wrong = await passwordOk(password);
        if (wrong) { showErr(form, wrong); setBusy(form, false, true); return; }
        const { error } = await supabase.from('learners').delete().eq('id', l.id);
        if (error) throw error;
        busy = false;
        if (selectedLearner() === l.id) { stopSync(); setSelectedLearner(null); clearState(); location.reload(); return; }
        await learnersView(`${esc(l.name)} was removed.`);
      } catch (err) { showErr(form, friendly(err)); setBusy(form, false, true); }
    });
  });
}

function deleteView() {
  view(`${head('Delete your data?', true)}
  <p class="ac-sub">This deletes <b>all learners</b> on this account, with their stars, check results and reports. It can't be undone.</p>
  <p class="ac-fine">To also remove your sign-in, email us after this; see the <a href="privacy.html" target="_blank" rel="noopener">privacy policy</a>.</p>
  <form class="ac-form" novalidate><label>Type DELETE to confirm<input name="confirm" autocomplete="off" placeholder="DELETE"></label>
  <label>Your account password<input name="password" type="password" autocomplete="current-password" required></label>
  <p class="ac-err" role="alert" hidden></p><button class="ac-go ac-danger" type="submit" data-label="Delete everything">Delete everything</button></form>`, r => {
    r.querySelector('[data-x=back]').addEventListener('click', () => learnersView());
    const form = r.querySelector('form');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (String(new FormData(form).get('confirm') || '').trim().toUpperCase() !== 'DELETE') return showErr(form, 'Type DELETE to confirm.');
      const password = String(new FormData(form).get('password') || '');
      if (!password) return showErr(form, 'Please enter your password.');
      setBusy(form, true, 'Deleting…');
      try {
        const wrong = await passwordOk(password);
        if (wrong) { showErr(form, wrong); setBusy(form, false, true); return; }
        const { error } = await supabase.from('learners').delete().eq('owner_id', session.user.id);
        if (error) throw error;
        await signOut(true);
      } catch (err) { showErr(form, friendly(err)); setBusy(form, false, true); }
    });
  });
}

/* sure = leave even if the last changes could not be saved */
async function signOut(sure = false) {
  const id = selectedLearner();
  if (id && !sure) {
    view(`${head('Signing out')}<div class="ac-center"><p class="ac-sub">Saving your progress first…</p></div>`);
    if (!(await saveBeforeLeaving())) return askView('Not saved yet', "We can't reach the server, so your newest progress is only on this device. If you sign out now, it will be lost.", ['Try again', () => signOut()], ['Sign out and lose it', () => signOut(true)]);
  }
  stopSync();
  await supabase.auth.signOut();
  setSelectedLearner(null);
  if (id) clearState();                                   // progress played without a learner stays here
  location.reload();
}

/* ---------- public ---------- */
export const account = {
  enabled: () => !!supabase,
  /** Open sign-in, or the learner picker when already signed in. */
  async open(done) {
    if (!supabase) return;
    onDone = done || (() => {});
    mount();
    if (!session) session = (await supabase.auth.getSession()).data.session;
    session ? learnersView() : authView('signin');
  },
  /** Short label for buttons: the learner's name, or "Sign in". */
  async label() {
    if (!supabase) return '';
    session = (await supabase.auth.getSession()).data.session;
    if (!session) return 'Sign in';
    const id = selectedLearner();
    if (!id) return 'Choose learner';
    const s = loadState();
    return s?.name || 'My account';
  }
};

async function relabel() {
  const label = await account.label();
  document.querySelectorAll('[data-account]').forEach(b => { b.querySelector('span').textContent = label; });
}

export async function initAccount() {
  if (!supabase) return;
  mount();
  window.__account = account;
  supabase.auth.onAuthStateChange((event, s) => {
    session = s;
    if (event === 'PASSWORD_RECOVERY') newPasswordView();
  });
  const btns = [...document.querySelectorAll('[data-account]')];
  const label = await account.label();
  btns.forEach(b => {
    b.hidden = false;
    b.querySelector('span').textContent = label;
    b.addEventListener('click', () => account.open());
  });
}
