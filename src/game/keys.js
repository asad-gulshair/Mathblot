/* Keyboard use for every activity screen.
   The activities redraw themselves after each tap. This file watches those redraws and:
   1. makes every tappable part of a picture (class "tp") reachable: Tab to enter the picture, arrows to move, Enter to tap;
   2. keeps the focus where the learner was, instead of losing it to the top of the page.
   Nothing here changes how touch or mouse work. */
const RED = '#f2503f';
const usable = e => !!e && !e.disabled && !e.hidden && e.getClientRects().length > 0;
const DATA = ['p', 'k', 'q', 'g', 'm', 'z', 'c', 'l', 's', 'n', 'o', 't', 'f', 'a', 'b', 'lv', 'x', 'pz', 'v', 'hint', 'mute'];

/* what a part of a picture is called, for screen readers */
function noun(svg) {
  if (svg.classList.contains('sweets')) return svg.querySelector('g.tp rect') ? 'Jar' : 'Sweet';
  if (svg.classList.contains('nline')) return svg.querySelector('[data-g]') ? 'Gap' : 'Mark';
  if (svg.classList.contains('ihund')) return 'Square';
  if (svg.querySelector('[data-k]')) return 'Cutting line';
  return svg.getAttribute('viewBox') === '0 0 260 260' ? 'Slice' : 'Part';
}

export function keyboard(root) {
  let byKeys = false, last = null, work = null;
  const spot = {};                                      // which part of a picture was used last, by kind of picture
  document.addEventListener('pointerdown', () => { byKeys = false; }, true);
  document.addEventListener('keydown', e => { if (!e.metaKey && !e.ctrlKey && !e.altKey) byKeys = true; }, true);

  function dress() {
    root.querySelectorAll('svg').forEach(svg => {
      if (svg.dataset.keys) return;
      const parts = [...svg.querySelectorAll('.tp')];
      if (!parts.length) return;
      svg.dataset.keys = 1;
      svg.setAttribute('role', 'group');                // a picture whose parts can be used is not just an image
      const name = noun(svg), at = Math.min(spot[name] || 0, parts.length - 1);
      parts.forEach((p, i) => {
        const on = p.outerHTML.includes(RED) || p.outerHTML.includes('#fff2b8');
        p.setAttribute('role', 'button');
        p.setAttribute('tabindex', i === at ? 0 : -1);
        p.setAttribute('aria-pressed', on);
        p.setAttribute('aria-label', `${name} ${i + 1} of ${parts.length}`);
      });
    });
    const w = root.querySelector('#iw');
    if (w && !w.dataset.keys) { w.dataset.keys = 1; w.tabIndex = -1; w.setAttribute('role', 'group'); w.setAttribute('aria-labelledby', 'ib'); }
  }

  /* how to find the same control again after a redraw */
  function remember(e) {
    const box = e.closest('#ibs,#iw,.ifoot,.ihead,[id],[class]'), d = DATA.find(k => k in e.dataset);
    last = { in: box === e ? e.parentElement : box, d, v: d && e.dataset[d], tag: e.tagName, i: [...root.querySelectorAll('button,input,.tp')].indexOf(e), svg: e.closest('svg') };
  }
  root.addEventListener('focusin', e => { if (e.target !== root && e.target.id !== 'iw') remember(e.target); });

  function restore() {
    const w = root.querySelector('#iw'), fresh = w !== work;
    work = w;
    if (!byKeys || root.hidden) return;
    const now = document.activeElement;
    if (now && now !== document.body && now.isConnected && usable(now)) return;
    let to = null;
    if (!fresh && last) {
      const all = [...root.querySelectorAll('button,input,.tp')];
      to = last.d && all.find(e => e.tagName === last.tag && e.dataset[last.d] === last.v && usable(e) && (last.svg || e.id !== 'hint'));
      if (!to && !last.d && usable(all[last.i])) to = all[last.i];
      // the control is gone or used up: go to what comes next
      to ||= [...root.querySelectorAll('#ibs button,.pz-btns button,.vy-foot button')].find(usable) || [...root.querySelectorAll('#iw button')].find(usable);
    }
    to ||= fresh && w ? w : root.querySelector('.idone .go') || w || root.querySelector('h1');
    if (!to) return;
    if (/^H\d$/.test(to.tagName)) to.tabIndex = -1;
    to.focus();
  }
  new MutationObserver(() => { dress(); restore(); }).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'hidden'] });

  const mid = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const DIR = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
  root.addEventListener('keydown', e => {
    const p = e.target.closest?.('.tp');
    if (p) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); return; }
      const dir = DIR[e.key];
      if (!dir) return;
      e.preventDefault();
      const svg = p.closest('svg'), all = [...svg.querySelectorAll('.tp')], i = all.indexOf(p), [x, y] = mid(p);
      // the nearest part in that direction; if there is none, simply the next or previous one
      let to = null, best = Infinity;
      for (const q of all) {
        if (q === p) continue;
        const [a, b] = mid(q), ahead = (a - x) * dir[0] + (b - y) * dir[1], aside = Math.abs((a - x) * dir[1]) + Math.abs((b - y) * dir[0]);
        if (ahead > 1 && aside <= ahead * 1.2 && ahead + aside * 2 < best) { best = ahead + aside * 2; to = q; }
      }
      to ||= all[(i + (dir[0] + dir[1] > 0 ? 1 : all.length - 1)) % all.length];
      p.setAttribute('tabindex', -1); to.setAttribute('tabindex', 0); spot[noun(svg)] = all.indexOf(to);
      to.focus();
    }
  });
  /* the number pad takes typed numbers itself; after a right answer, Enter again goes on to the next question */
  addEventListener('keydown', e => {
    if (e.key !== 'Enter' || root.hidden || !root.querySelector('.ikeys') || e.target.closest?.('button,a,.tp')) return;
    setTimeout(() => { const next = [...root.querySelectorAll('#ibs button')].find(usable); if (next && !document.activeElement.closest('#ibs')) next.focus(); });
  });
  dress();
}
