# How MathBlot is built

## Pieces
| Folder | What it does |
|---|---|
| `index.html` | Page markup only: front page, setup dialog, game screens |
| `privacy.html`, `terms.html`, `404.html` | Legal and not-found pages (`src/legal.js`, `src/styles/legal.css`) |
| `public/_headers` | Hosting (Cloudflare Pages): caching and security headers |
| `src/main.js` | Entry point: loads styles, front page, game, cloud sync |
| `src/styles/` | `base` (shared), `landing` (front page), `game` (town screens), `islands` |
| `src/landing/` | `art.js` island drawings shared with the game, `landing.js` front page, `setup.js` try-it demo and level picker |
| `src/game/game.js` | 3D town, maths games, 2-minute check, parent report |
| `src/game/islands.js` | Fraction Islands: map, Island 1 content, activity runner |
| `src/lib/storage.js` | Saving progress (browser now; `onSave` lets cloud sync listen) |
| `src/lib/supabase.js` | Supabase client, `null` when no keys are set |
| `src/lib/sync.js` | Copies each save to Supabase for the chosen learner: `progress`, `island_progress`, `check_results` |
| `src/account/account.js` | Sign in, create account, reset password, "Who's playing?" (up to 4 learners) |
| `supabase/migrations/` | Database tables and security rules |
| `tests/` | Browser tests that play the real game. `account.py` uses `supabase_mock.js`, a stand-in database |

## Data flow
Game → `saveState()` → browser storage → `onSave` listeners → `sync.js` → Supabase (`progress`, `island_progress`, `check_results`).
Choosing a learner downloads their progress to this device and reloads the game; signing out clears this device.
The browser copy is always written first, so play never waits for the network.

## Adding an island
Everything for one island lives in `src/game/islands.js`:
1. Write a function like `ISLAND2()` that returns the 8 steps: `c1l, c1p, c1c` (chapter A learn, practice, challenge), `c2l, c2p, c2c` (chapter B), `pz` (Puzzle Lab) and `boss`.
2. Build each step from the activity types: `choice`, `colour`, `cuts`, `pickAll`, `fits`, `tapSet`, `think`, `share`, `learn`.
   Give wrong options an `m` (what went wrong) and, where a picture helps, a `see` picture.
3. Register it in `CONTENT`, its chapter names in `CHAP`, its buildings in `BUILD`, and its reward in `REWARD`.
4. Set `built:1` on the island in `ISLANDS`.
5. Run `npm test`.

An island opens when the one before it is finished, or when the level check places the learner there.
