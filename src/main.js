/* MathBlot entry point. Order matters: styles, then the front page, then the game. */
// Fonts are bundled with the app, so no visitor data goes to a font service.
import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/lexend/latin-400.css';
import '@fontsource/lexend/latin-500.css';
import '@fontsource/lexend/latin-600.css';
import '@fontsource/patrick-hand/latin-400.css';
import './styles/base.css';
import './styles/landing.css';
import './styles/game.css';
import './styles/islands.css';

import './game/blot.js';
import './landing/art.js';
import './landing/landing.js';
import './landing/setup.js';

import './styles/account.css';
import { initSync } from './lib/sync.js';
import { initAccount } from './account/account.js';

/* The game (3D town, islands) loads after the front page is ready, so the page
   is usable at once. Anything that needs the game waits for it. */
let game = null;
const loadGame = () => (game ||= import('./game/game.js'));
window.__gameReady = () => loadGame();
for (const name of ['__go', '__toIslands']) {
  window[name] = (...a) => loadGame().then(() => window[name](...a));
}
const later = () => (window.requestIdleCallback || setTimeout)(loadGame, { timeout: 1500 });
if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });

initSync().catch(e => console.warn('Cloud sync not started:', e.message));
initAccount().catch(e => console.warn('Accounts not started:', e.message));
