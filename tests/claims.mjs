/* The homepage may only claim what the game has. Compares index.html with the island list and the price screen. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const read = f => readFileSync(fileURLToPath(new URL('../' + f, import.meta.url)), 'utf8');
const page = read('index.html'), game = read('src/game/islands.js');
const isl = [...game.matchAll(/\{id:(\d+),(?:w:'\w+',)?name:'([^']+)'[^}]*\}/g)].map(m => ({ name: m[2], built: /built:1/.test(m[0]), plus: /plus:1/.test(m[0]) }));
const built = isl.filter(x => x.built), free = built.filter(x => !x.plus), plus = built.filter(x => x.plus);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
ok(built.length > 0 && free.length > 0 && plus.length > 0, `${built.length} islands built, ${free.length} free, ${plus.length} Plus`);
ok(page.includes(`${built.length} islands, ${built.length * 8} steps`), 'the homepage says how many islands and steps there are');
const list = /The first islands of every topic: ([^<]+)</.exec(page)?.[1] || '';
ok(free.every(x => list.includes(x.name)) && plus.every(x => !list.includes(x.name)), 'the free list is exactly the free islands');
const pl = /All \d+ islands, including ([^<]+)</.exec(page)?.[1] || '';
ok(pl.split(/, | and /).every(n => plus.some(x => x.name === n.trim())), 'the Plus list names only Plus islands');
const price = s => [...s.matchAll(/\$(\d+(?:\.\d+)?)(?:<\/b>)? (?:a year|a month)/g)].map(m => m[1]).sort().join();
ok(price(page) && price(page) === price(game), `the same prices on the page and in the game: ${price(page)}`);
for (const n of [1, 2, 3, 4]) ok(page.includes(`/img/step${n}.webp`), `step ${n} has its picture`);
process.exit(bad ? 1 : 0);
