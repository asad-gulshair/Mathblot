/* Blot's voice.
   Sentences are recorded in public/voice as small sound files, made in a high cartoon voice (tools/voice).
   A sentence with no recording gets Blot's happy babble, never a robot reader.
   Tapping "hear it" may use the device's own reader for those, in its lightest voice. */
import LINES from './voice-lines.json';

const NAMES = { 2: ['half', 'halves'], 3: ['third'], 4: ['quarter'], 5: ['fifth'], 6: ['sixth'], 7: ['seventh'], 8: ['eighth'], 9: ['ninth'], 10: ['tenth'], 11: ['eleventh'], 12: ['twelfth'] };
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const frac = (a, b) => { const n = NAMES[b]; return n && /^\d+$/.test(a) ? ` ${NUM[a] || a} ${+a === 1 ? n[0] : n[1] || n[0] + 's'} ` : ` ${a} over ${b} `; };

/** What the learner should hear for some text: no tags, symbols as words. */
export function spoken(t) {
  return String(t || '')
    .replace(/<small[^>]*>/g, ' ').replace(/(\d)\s*<span class="(?:fr|if|lf)">/g, '$1 and <span class="fr">')
    .replace(/<span class="(?:fr|if|lf)"><(?:u|span)>(.*?)<\/(?:u|span)><(?:u|span)>(.*?)<\/(?:u|span)><\/span>/g, (_, a, b) => frac(a, b))
    .replace(/<br>/g, '. ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&gt;/g, ' is greater than ').replace(/&lt;/g, ' is less than ').replace(/ < /g, ' is less than ').replace(/ > /g, ' is greater than ').replace(/&amp;/g, ' and ')
    .replace(/(\d)\s*×\s*(\d)/g, '$1 times $2').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/(\d)\s*[−–]\s*(\d)/g, '$1 minus $2').replace(/−/g, ' minus ').replace(/→/g, ' to ')
    .replace(/=\s*\?/g, ' equals what?').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/%/g, ' percent').replace(/(\d)\s*cm\b/g, '$1 centimetres').replace(/(\d)\s*kg\b/g, '$1 kilograms').replace(/(\d)\s*g\b/g, '$1 grams').replace(/(\d)\s*m\b/g, '$1 metres')
    .replace(/(^|[^\d.])1 (metre|centimetre|gram|kilogram)s\b/g, (_, p, u) => `${p}1 ${u}`).replace(/(\d) metres ribbon/g, '$1 metre ribbon').replace(/[“”"]/g, '').replace(/’/g, "'").replace(/\s+/g, ' ').replace(/\s+([.,!?:;])/g, '$1').trim();
}
/** Split into sentences, keeping decimals together. */
export const sentences = t => (spoken(t).match(/[^.!?]+(?:\.(?=\d)[^.!?]*)*[.!?]*(?=\s|$)|[^\s][^.!?]*$/g) || []).map(s => s.trim()).filter(s => /[a-z0-9]/i.test(s));
/** The file name for a sentence. */
export function lineId(s) { let h = 5381; const k = s.toLowerCase().replace(/[^a-z0-9.%']+/g, ' ').trim(); for (let i = 0; i < k.length; i++) h = ((h * 33) ^ k.charCodeAt(i)) >>> 0; return h.toString(36); }

const have = new Set(LINES);
/* lighter, friendlier voices first; deep ones never */
const LIKE = [/\bana\b/i, /jenny|aria|sonia|libby|maisie/i, /zira|samantha|karen|tessa|moira|hazel|susan|serena|catherine/i, /female/i], DEEP = /david|mark|george|james|daniel|fred|ryan|guy|christopher|eric|roger|steffan|thomas|\bmale/i;
function lightest() {
  const all = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang) && v.localService);     // local only: no text leaves the device
  for (const re of LIKE) { const v = all.find(x => re.test(x.name) && !DEEP.test(x.name)); if (v) return v; }
  return all.find(v => !DEEP.test(v.name)) || null;
}

export function createVoice(isOn) {
  let turn = 0, now = null, ac = null, osc = [];
  const quiet = () => { turn++; if (now) { now.onended = now.onerror = null; now.pause(); now = null; } osc.forEach(o => { try { o.stop(); } catch { /* already stopped */ } }); osc = []; try { speechSynthesis.cancel(); } catch { /* no reader here */ } };
  const play = id => new Promise(ok => { const a = now = new Audio(`/voice/${id}.mp3`); a.volume = .95; a.onended = a.onerror = () => ok(); a.play().catch(() => ok()); });
  /* quick bouncy syllables, a little different for each letter, like a character in a game */
  const babble = s => new Promise(ok => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const word = s.toLowerCase().replace(/[^a-z0-9 ]/g, ''), n = Math.min(14, Math.max(2, Math.round(word.length / 4.5))), ask = /\?\s*$/.test(s); let t = ac.currentTime + .02;
      for (let i = 0; i < n; i++) {
        const c = word.charCodeAt((i * 4) % word.length) || 97, f = 430 + (c % 9) * 26 + (ask && i > n - 3 ? 110 : 0) - (!ask && i === n - 1 ? 60 : 0), d = .068 + (c % 3) * .012, o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .92, t); o.frequency.linearRampToValueAtTime(f * 1.08, t + d * .5); o.frequency.linearRampToValueAtTime(f, t + d);
        b.type = 'bandpass'; b.Q.value = 2.2; b.frequency.setValueAtTime(700 + (c % 5) * 260, t); b.frequency.linearRampToValueAtTime(1200 + (c % 7) * 190, t + d);
        g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.16, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d);
        o.connect(b).connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .01); osc.push(o); t += d + (word[(i * 4 + 3) % word.length] === ' ' ? .05 : .014);
      }
      setTimeout(ok, (t - ac.currentTime) * 1000 + 120);
    } catch { ok(); }
  });
  const reader = s => new Promise(ok => { try { const v = lightest(); if (!v) return babble(s).then(ok); const u = new SpeechSynthesisUtterance(s); u.voice = v; u.lang = v.lang; u.pitch = 1.7; u.rate = 1.02; u.onend = u.onerror = () => ok(); speechSynthesis.speak(u); } catch { ok(); } });

  /** Say some text. again = the learner asked to hear it, so every word is read. */
  return async function speak(t, { again = false } = {}) {
    quiet();
    if (!t) return;
    const list = sentences(t), mine = turn;
    window.__voiceLog?.push(...list);
    if (!isOn()) return;
    let babbled = false;
    for (const s of list) {
      if (mine !== turn) return;
      const id = lineId(s);
      if (have.has(id)) await play(id);
      else if (again) await reader(s);
      else if (!babbled) { babbled = true; await babble(s); }
    }
  };
}
