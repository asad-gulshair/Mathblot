# The paid plan (hidden since 26 December 2026)

Everything is free while the product is tested with families. Nothing was deleted:

- `PAID_PLAN` in `src/game/islands.js` is 0. Set it to 1 and the Plus islands (`plus:1`) ask for Plus again.
- The planned prices were $49 a year or $6.99 a month for the whole family. They were never charged or tested.
- The homepage section that was removed is kept below.
- `terms.html` must describe the paid plan again before it returns, with a refund policy and the business name.

```html
<section class="lp-sec" id="plans"><div class="lp-w">
<h2>Start free. Upgrade when it's working.</h2>
<p class="lp-sub">Free is a real way to learn, not a trial. Plus opens every world as it arrives.</p>
<div class="lp-plans">
<article><h3>Free</h3><p class="lp-pr"><b>$0</b></p><ul><li>The level check, with every answer explained</li><li>The first islands of every topic: Pizza Island, Sweet Shop Isle, Orchard Isle and Coin Cove</li><li>The Logic Lab and Catch Blot: new puzzles every time</li><li>The progress report, for up to 4 learners</li></ul><button class="lp-btn ghostw" data-start>Play free</button></article>
<article class="best"><h3>Plus</h3><p class="lp-pr"><b>$49</b> a year <small>or $6.99 a month, one price for the whole family</small></p><ul><li>All 9 islands, including Tile Harbour, Market Quay and Percent Peak</li><li>New topics as they open: patterns and sequences next</li><li>Up to 4 learners on one plan</li></ul><button class="lp-btn" data-start>Try everything free</button></article>
</div>
<p class="lp-note">Payments are not switched on yet. During early access, Plus is free for everyone.</p>
</div></section>
```
