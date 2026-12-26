/* The homepage may only claim what the game has. Compares index.html with the island list and the price screen. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const read = f => readFileSync(fileURLToPath(new URL('../' + f, import.meta.url)), 'utf8');
const page = read('index.html'), game = read('src/game/islands.js');
const isl = [...game.matchAll(/\{id:(\d+),(?:w:'\w+',)?name:'([^']+)'[^}]*\}/g)].map(m => ({ name: m[2], built: /built:1/.test(m[0]), plus: /plus:1/.test(m[0]) }));
const built = isl.filter(x => x.built), free = built.filter(x => !x.plus), plus = built.filter(x => x.plus);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
ok(built.length > 0 && free.length > 0 && plus.length > 0, `${built.length} islands built`);
ok(page.includes(`${built.length} islands, ${built.length * 8} steps`), 'the homepage says how many islands and steps there are');
// the paid plan is hidden: no prices or plan names anywhere a visitor can see
ok(/PAID_PLAN=0/.test(game), 'the paid plan is switched off');
ok(!/\$\d|pricing|\bPlus\b/i.test(page) && !/\bPlus\b|\$\d/.test(read('terms.html')), 'no price and no Plus on the homepage or in the terms');
for (const n of [1, 2, 3, 4]) ok(page.includes(`/img/step${n}.webp`), `step ${n} has its picture`);
const head = read('public/_headers');
ok(/Content-Security-Policy: default-src 'self'/.test(head) && /X-Frame-Options: DENY/.test(head) && /nosniff/.test(head), 'the security headers are in place');
// wording the product does not support
const words = page.replace(/<[^>]+>/g, ' ');
for (const w of [/teacher/i, /my students/i, /ages? 7/i, /where your answers show you are/i, /loading/i, /guarantee|proven/i]) ok(!w.test(words), `the homepage does not say ${w}`);
ok((page.match(/<h1/g) || []).length === 1, 'the page has one main heading');
ok(/In fractions, a 2-minute check/.test(page), 'the level check is described as fractions only');
const privacy = read('privacy.html'), account = read('src/account/account.js');
ok(/common mistakes/.test(privacy) && /Logic Lab/.test(privacy), 'the privacy page lists the mistake records and Logic Lab levels');
ok(/nickname/.test(privacy) && /First name or nickname/.test(account), 'the form asks for what the privacy page says');
ok(!/sourcemap: true/.test(read('vite.config.js')), 'source maps are not published');
// 3D only when it is opened
for (const f of ['main.js', 'game/game.js', 'game/shared.js', 'game/islands.js', 'game/check.js', 'game/report.js', 'landing/landing.js']) ok(!/from 'three'|^import [^(]*(town|pizza|voyage)\.js/m.test(read('src/' + f)), `${f} does not load 3D by itself`);
process.exit(bad ? 1 : 0);
