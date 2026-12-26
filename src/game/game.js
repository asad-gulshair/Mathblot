/* The game: puts the islands, the level check and the parent report together.
   Anything in 3D (Pizza Night, the sea voyage, the old town) is downloaded only when it is opened. */
import { blot } from './blot.js';
import { IC } from './icons.js';
import { APP, $, S, full, hud, save, SFX, muteBtn, speak, mark, today, streak, ri, rnd, shuf } from './shared.js';
import { createIslands } from './islands.js';
import { fracCheck, CK } from './check.js';
import { parentGate } from './report.js';

/* can this device draw 3D? If not, the 3D games use their simple versions */
try {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl');
  if (!gl) document.body.classList.add('no3d');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
} catch { document.body.classList.add('no3d'); }

/* the old town, for learners who already played it */
let loading = null;
const loadTown = () => (loading ||= import('./town.js').then(m => m.town));
const map = () => {
  APP.ISL.leave(); const at = ++APP.tk;
  if (!APP.town) { hud(1, () => APP.ISL.map()); full('<div class="sheet"><p>Opening your town...</p></div>', []); }
  loadTown().then(t => { if (at === APP.tk) t.map(); }).catch(e => { console.warn('The town could not load.', e); loading = null; APP.ISL.map(); });
};

const ISL = APP.ISL = createIslands({ S, save, SFX, blot, speak, mark, today, ri, rnd, shuf, map, fracCheck, parentGate, IC, muteBtn });

$('gu').onclick = () => parentGate(map);
$('homeb').onclick = () => {
  SFX.tap(); APP.tk++; APP.town?.quiet();
  const back = APP.goBack;
  $('full').hidden = $('ui').hidden = $('pic').hidden = true;
  back ? back() : ISL.map();
};
window.__toIslands = () => ISL.map();
window.__go = (who, lvl, check) => {
  S.who = who; S.lvl = lvl;
  if (check || lvl === 'ns' || lvl === 'adv') { save(); fracCheck(); return; }
  S.place = lvl === 'int' ? 3 : 1; S.m.frac[0] = 1; save(); ISL.map();
};
/* a handle for the automatic tests */
window.__g = { speak, CK, fracCheck, S, streak, save, loadTown, ISL };
if (window.__TEST_TOWN) { window.__g = null; loadTown().then(t => { window.__g = { speak, CK, fracCheck, S, streak, save, loadTown, ISL, ...t.test }; }); }
