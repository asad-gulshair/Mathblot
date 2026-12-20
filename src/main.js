/* MathBlot entry point. Order matters: styles, then the front page, then the game. */
import './styles/base.css';
import './styles/landing.css';
import './styles/game.css';
import './styles/islands.css';

import './landing/art.js';
import './landing/landing.js';
import './landing/setup.js';
import './game/game.js';

import './styles/account.css';
import { initSync } from './lib/sync.js';
import { initAccount } from './account/account.js';

initSync().catch(e => console.warn('Cloud sync not started:', e.message));
initAccount().catch(e => console.warn('Accounts not started:', e.message));
