# How MathBlot is built

## Pieces
| Folder | What it does |
|---|---|
| `index.html` | Page markup only: front page, setup dialog, game screens |
| `src/main.js` | Entry point: loads styles, front page, game, cloud sync |
| `src/styles/` | `base` (shared), `landing` (front page), `game` (town screens), `islands` |
| `src/landing/` | `art.js` island drawings shared with the game, `landing.js` front page, `setup.js` try-it demo and level picker |
| `src/game/game.js` | 3D town, maths games, 2-minute check, parent report |
| `src/game/islands.js` | Fraction Islands: map, Island 1 content, activity runner |
| `src/lib/storage.js` | Saving progress (browser now; `onSave` lets cloud sync listen) |
| `src/lib/supabase.js` | Supabase client, `null` when no keys are set |
| `src/lib/sync.js` | Copies each save to Supabase for a signed-in learner |
| `supabase/migrations/` | Database tables and security rules |
| `tests/` | Browser tests that play the real game |

## Data flow
Game → `saveState()` → browser storage → `onSave` listeners → `sync.js` → Supabase `progress` table.
The browser copy is always written first, so play never waits for the network.

## Adding an island
Islands 2–8 go in `src/game/islands.js` (content will move to `src/game/content/` as it grows):
add the item sets for the island's steps, then set `built:1` on it in `ISLANDS`.
