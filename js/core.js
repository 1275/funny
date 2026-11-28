/* =========================================================
   RIZZ QUEST — core.js
   Shared helpers: random, hashing, text effects, audio, save.
   Every other file hangs its stuff on the global `G` object.
   ========================================================= */
window.G = window.G || {};
(function (G) {
  "use strict";

  /* ---------- Random helpers (truly random, on purpose) ---------- */
  const R = (G.R = {
    f: () => Math.random(),
    int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
    range: (a, b) => a + Math.random() * (b - a),
    pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
    chance: (p) => Math.random() < p,
    shuffle: (arr) => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    },
    sample: (arr, n) => R.shuffle(arr).slice(0, n),
    weighted: (list, wf) => {
      let tot = 0;
      const ws = list.map((x) => {
        const w = Math.max(0, wf ? wf(x) : x.w == null ? 1 : x.w);
        tot += w;
        return w;
      });
      if (tot <= 0) return list[Math.floor(Math.random() * list.length)];
      let r = Math.random() * tot;
      for (let i = 0; i < list.length; i++) {
        r -= ws[i];
        if (r <= 0) return list[i];
      }
      return list[list.length - 1];
    },
  });

  /* ---------- Seeded helpers (for the world map + scenery) ---------- */
  G.hash = function (x, y, s) {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  G.seeded = function (seed) {
    let s = seed >>> 0 || 1;
    return function () {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* ---------- Small utils ---------- */
  G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  G.esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  G.uid = () => Math.random().toString(36).slice(2, 10);
  G.fill = (tpl, ctx) => String(tpl).replace(/\{(\w+)\}/g, (m, k) => (ctx && ctx[k] != null ? ctx[k] : m));
  G.cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  G.plural = (n, w, ws) => n + " " + (n === 1 ? w : ws || w + "s");

  /* Turn plain game text into safe HTML. **bold** and __accent__ are allowed. */
  G.md = function (s) {
    return G.esc(s)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/__(.+?)__/g, '<em class="acc">$1</em>');
  };

  /* ---------- Cursed text effects ---------- */
  // Items like the UwU Amulet change every line of text you read. Yes, on purpose.
  G.textFx = function (s) {
    const fx = G.activeFx ? G.activeFx() : {};
    s = String(s);
    if (fx.edgy) s = s.toLowerCase() + (Math.random() < 0.35 ? " ...whatever." : "");
    if (fx.pirate)
      s = s
        .replace(/\byou\b/gi, "ye")
        .replace(/\byour\b/gi, "yer")
        .replace(/\bis\b/g, "be")
        .replace(/\bthe\b/g, "th'")
        .replace(/\bmy\b/g, "me")
        .replace(/\bhello\b/gi, "ahoy") + (Math.random() < 0.35 ? " Arr!" : "");
    if (fx.uwu)
      s =
        s
          .replace(/[rl]/g, "w")
          .replace(/[RL]/g, "W")
          .replace(/n([aeiou])/g, "ny$1") +
        (Math.random() < 0.45 ? " " + R.pick(["uwu", "owo", ">w<", "(◕ᴗ◕✿)", "rawr x3", "*nuzzles*"]) : "");
    if (fx.novowel) s = s.replace(/\B[aeiou]/g, "");
    if (fx.hic) s = s.split(" ").map((w) => (Math.random() < 0.09 ? w + " *hic*" : w)).join(" ");
    if (fx.caps) s = s.toUpperCase() + (Math.random() < 0.3 ? "!!!" : "");
    return s;
  };

  /* ---------- Audio: tiny synth, no files needed ---------- */
  const A = (G.audio = { ctx: null, on: true });
  A.init = function () {
    if (A.ctx) return;
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) A.ctx = new C();
    } catch (e) {
      A.ctx = null;
    }
  };
  A.tone = function (f, d, type, v, f2, t0) {
    const c = A.ctx;
    if (!c) return;
    const t = c.currentTime + (t0 || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v || 0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + d + 0.03);
  };
  A.kazoo = function () {
    const c = A.ctx;
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const lfo = c.createOscillator();
    const lg = c.createGain();
    const g = c.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(R.pick([330, 392, 440, 294]), t);
    lfo.frequency.value = 9;
    lg.gain.value = 18;
    lfo.connect(lg);
    lg.connect(o.frequency);
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    lfo.start(t);
    o.stop(t + 0.4);
    lfo.stop(t + 0.4);
  };
  A.play = function (name) {
    if (!A.on) return;
    A.init();
    if (!A.ctx) return;
    if (A.ctx.state === "suspended") {
      try { A.ctx.resume(); } catch (e) { /* ignore */ }
    }
    const T = A.tone;
    switch (name) {
      case "step": T(140 + Math.random() * 40, 0.06, "triangle", 0.05); break;
      case "click": T(620, 0.03, "square", 0.02); break;
      case "hit": T(240, 0.12, "sawtooth", 0.06, 90); break;
      case "crit": T(880, 0.08, "square", 0.05); T(1320, 0.14, "square", 0.05, null, 0.07); break;
      case "hurt": T(160, 0.22, "square", 0.07, 55); break;
      case "miss": T(500, 0.12, "sine", 0.04, 250); break;
      case "heal": [523, 659, 784].forEach((f, i) => T(f, 0.12, "triangle", 0.05, null, i * 0.08)); break;
      case "coin": T(988, 0.07, "square", 0.04); T(1319, 0.16, "square", 0.04, null, 0.07); break;
      case "flirt": [660, 880, 1046, 1318].forEach((f, i) => T(f, 0.14, "sine", 0.05, null, i * 0.07)); break;
      case "fail": T(330, 0.3, "sawtooth", 0.05, 120); break;
      case "level": [523, 659, 784, 1046, 1318].forEach((f, i) => T(f, 0.16, "square", 0.04, null, i * 0.09)); break;
      case "magic": T(300, 0.5, "sine", 0.05, 1400); T(450, 0.5, "triangle", 0.03, 1800, 0.05); break;
      case "honk": T(420, 0.12, "square", 0.07); T(300, 0.18, "square", 0.07, null, 0.12); break;
      case "squeak": T(1200, 0.1, "sine", 0.06, 2200); break;
      case "ad": [0, 0.15, 0.3].forEach((d) => T(1800, 0.08, "square", 0.03, null, d)); break;
      case "death": [392, 349, 311, 262, 196].forEach((f, i) => T(f, 0.3, "triangle", 0.06, null, i * 0.22)); break;
      case "kazoo": A.kazoo(); break;
      case "door": T(90, 0.3, "sawtooth", 0.05, 60); break;
      case "toaster": T(700, 0.08, "square", 0.04); T(1400, 0.2, "sine", 0.04, 700, 0.1); break;
      default: T(440, 0.05, "square", 0.03);
    }
  };

  /* ---------- Save / load (localStorage can fail: always guarded) ---------- */
  G.SAVE_KEY = "rizzquest_save_v1";
  G.META_KEY = "rizzquest_meta_v1";
  G.saveGame = function () {
    if (!G.S) return;
    try {
      localStorage.setItem(G.SAVE_KEY, JSON.stringify(G.S));
    } catch (e) { /* storage blocked: game still works */ }
  };
  G.loadGame = function () {
    try {
      const s = localStorage.getItem(G.SAVE_KEY);
      if (!s) return null;
      const d = JSON.parse(s);
      return d && d.v === 1 && d.p ? d : null;
    } catch (e) {
      return null;
    }
  };
  G.clearSave = function () {
    try { localStorage.removeItem(G.SAVE_KEY); } catch (e) { /* ignore */ }
  };
  G.meta = { deaths: 0, wins: 0, best: 0, sound: true };
  G.loadMeta = function () {
    try {
      const m = JSON.parse(localStorage.getItem(G.META_KEY) || "null");
      if (m) Object.assign(G.meta, m);
    } catch (e) { /* ignore */ }
    A.on = G.meta.sound !== false;
  };
  G.saveMeta = function () {
    try { localStorage.setItem(G.META_KEY, JSON.stringify(G.meta)); } catch (e) { /* ignore */ }
  };
})(window.G);
