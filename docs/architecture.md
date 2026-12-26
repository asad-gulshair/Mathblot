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
| `src/game/game.js` | Puts the islands, the level check and the parent report together. No 3D |
| `src/game/shared.js` | What every part shares: saved progress, sounds, mute button, number pictures, simple screen parts |
| `src/game/check.js`, `report.js`, `icons.js` | The 2-minute check, the parent report, the small pictures |
| `src/game/town.js` | The old 3D town and its maths games. Loads only from "My town" |
| `src/game/keys.js` | Keyboard use and focus for every activity screen |
| `src/game/islands.js` | Fraction Islands: map, Island 1 content, activity runner |
| `src/lib/storage.js` | Saving progress (browser now; `onSave` lets cloud sync listen) |
| `src/lib/supabase.js` | Supabase client, `null` when no keys are set |
| `src/lib/sync.js` | Copies each save to Supabase for the chosen learner: `progress`, `island_progress`, `check_results` |
| `src/account/account.js` | Sign in, create account, reset password, "Who's playing?" (up to 4 learners), rename or remove one learner |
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

## Pizza Night (the 3D mission)

`src/game/pizza.js` is the Pizza Island mission. It replaces the Boss Hunt there and loads only when opened. One pizza is 12 units, so 1/2 is 6.

- `SHIFTS` holds the three levels and their orders. `canServe(orders, left)` says whether a set of orders fits the pizzas: check new orders with it.
- `islands.js` starts it in `pizzaNight()` and saves the result in `S.isl.pizza` (level, rules broken, shop prizes).
- Without 3D, or if it cannot start, the four-question Boss Hunt opens instead.
- `python3 tests/pizza.py` plays the whole night.

## Saved progress

Progress is saved in the browser first, then copied to Supabase (`progress.state`) for a signed-in learner.

- `src/lib/merge.js` joins two copies. Stars and counts keep the higher value, lists keep every entry, and choices such as sound come from the newer copy. **If you add a new field to the saved state, decide here how two copies of it are joined.** By default the newer copy wins.
- `src/lib/sync.js` reads and merges the cloud copy before its first write, and writes only if the cloud copy has not changed since. A failed load is an error, never "no progress".
- Signing out or changing learner saves first. If that fails, the account panel says so and offers another try.
- Each fraction check has a time (`t`) and is marked `up` once its row is saved.
- `python3 tests/sync.py` plays on two devices with lost connections. `node tests/merge.mjs` checks the merge on thousands of random pairs.

One limit: if the same skill is practised on two devices on the same day, that day's answer count keeps the larger of the two, not the sum.

## Understood, and Blot's mistakes

- `src/game/mastery.js` is the only place that decides how well a skill is understood. The rule is at the top (`RULE`). Each skill keeps its last 12 first answers in `S.isl.ev[skill].h`.
- `src/game/mistakes.js` lists Blot's mistakes: a code, the words parents see, and an activity for home. The M codes are shared with the fraction check.
- To link a wrong answer to a mistake, start its message with the code: `m: '@M4 Count all the parts'`. Give `think`, `wrong` and `order` questions `code: 'M4'`. The code is recorded and never shown.
- A mistake is reported only after it is made twice, and counts as fixed after it is avoided three times running. Records are in `S.isl.mis`.
- `node tests/mastery.mjs` checks the rule against guessers and steady learners. `python3 tests/mistakes.py` tries wrong answers in every topic.

## The level check (sea voyage)

- `checkEngine()` in `src/game/check.js` asks, scores and places. It knows nothing about how questions look.
- `src/game/voyage.js` plays it as a 3D voyage. Without 3D, or if it cannot start, `plainCheck()` asks the same questions simply.
- Nothing says right or wrong during the voyage. Up to three missed questions come back at the end as "Blot's tricks". Trying them does not change the result.
- `python3 tests/voyage.py` sails it and checks the Back buttons.

## Sound, no voice yet

- The game has short sounds only (`SFX` in `src/game/shared.js`). `muteBtn()` draws the same mute button on every game screen.
- Blot's voice is parked in `tools/voice` (player, recordings, recording tool) until its style is decided. Nothing there is part of the website. Every line still passes through `speak()`, so it can be connected again in one place.

## Logic Lab and hints

- `src/game/logic.js`: four kinds of reasoning puzzle, four levels each. Each puzzle is generated and solved by code before it is shown, so it has exactly one answer. Blot gives his own answer first and the learner tests it.
- Levels are kept in `S.isl.logic` and joined across devices in `src/lib/merge.js`.
- `src/game/hints.js`: what Blot says when the learner presses Hint. A hint costs no stars, but that answer is not counted as done alone.
- `python3 tests/logic.py` checks thousands of puzzles with a separate solver and plays each kind by hand.

## Fraction Islands puzzles

- `src/game/fractions.js` holds the build-it puzzles (`label`, `make`, `deal`, `hop`, `duel`) and `catchBlot(chapter)`: his working with one false line, then a new problem on the same idea. Every fraction chapter's Challenge uses it.
- He is right about one time in five, so tapping a line without reading does not work.
- `python3 tests/fractions.py` recalculates the answers, plays each kind by hand, and keeps pick-an-answer questions under 35% on each island.

## Homepage

- The four "How MathBlot works" pictures are taken from the real puzzle: `python tools/homepage-steps.py`.
- `node tests/claims.mjs` fails if the page's island counts, free list or prices differ from the game.

## What loads when

The homepage and the islands never download three.js. `pizza.js`, `voyage.js` and `town.js` are the only files that import it, and each loads when it is opened. `APP` in `shared.js` holds what changes while playing (`tk`, the Back button, the islands, the town once loaded).

Tests that need the town set `window.__TEST_TOWN = 1`, or call `__g.loadTown()`.

## Keyboard and screen readers

- Give a tappable part of a picture the class `tp` and a `data-` attribute. `keys.js` then makes it reachable (Tab, arrows, Enter) and names it.
- After a redraw, `keys.js` puts the focus back on the same control, or on what comes next. It does nothing for touch or mouse.
- `python3 tests/keys.py` solves activities with real key presses, and checks that nothing is covered on nine screen sizes.

## Short laptop screens

Below 820 pixels of height on a wide screen, the puzzle sits on the left and Blot on the right (end of `islands.css`). Taller screens and phones keep Blot below the puzzle.

## A level the islands do not reach yet

The check covers 16 chapters, but only chapters 1 to 6 have islands. `placedOn()` in `islands.js` sends a stronger learner to the last island that is built, and `beyond()` adds a note that says so. When an island is built, both adjust by themselves.

## Changing or removing a learner

`sync.js` checks once per visit that the learner is still on the account, and takes over a new name. If the learner is gone, it stops saving and keeps the copy on that device. A lost connection or an ended session never counts as "gone". Removing a learner, or all data, asks for the account password.
