/* MathBlot entry point. Order matters: styles, then the front page, then the game. */
import './styles/base.css';
import './styles/landing.css';
import './styles/game.css';
import './styles/islands.css';

import './landing/art.js';
import './landing/landing.js';
import './landing/setup.js';
import './game/game.js';

import { initSync } from './lib/sync.js';

initSync().catch(e => console.warn('Cloud sync not started:', e.message));
