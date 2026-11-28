/* =========================================================
   RIZZ QUEST — art.js
   Procedural SVG art. No image files.
   - G.art.charG(look, mood)  : a full monster girl
   - G.art.portrait(look, mood): head + shoulders
   - G.art.scene(...)          : the first-person view
   Character frame: x 0..200, y -40..240, feet at y=236.
   ========================================================= */
(function (G) {
  "use strict";
  const A = (G.art = {});
  let UID = 0;

  /* ---------- color helpers ---------- */
  function rgb(h) {
    h = String(h || "#888888").replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function toHex(a) {
    return "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  }
  const shade = (A.shade = function (h, amt) {
    const c = rgb(h);
    return toHex(c.map((v) => (amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  });
  const mix = (A.mix = function (a, b, t) {
    const x = rgb(a), y = rgb(b);
    return toHex(x.map((v, i) => v + (y[i] - v) * t));
  });
  const mir = (s) => s + '<g transform="matrix(-1 0 0 1 200 0)">' + s + "</g>";
  const INK = "#2a1b2e";

  /* =========================================================
     CHARACTER
     The body layer is scaled by the build (petite, tall,
     athletic, soft). The head layer sits on the shoulders.
     Coordinates: body x 0..200, feet at y=236, shoulders y=118.
     ========================================================= */
  /* Body builds. Each build is a set of proportions:
     by = body height, hs = head size, aw = arm thickness,
     sw = shoulders, bust, wst = waist, hip = hips, thigh = thighs.
     Every girl also gets a little random variation (look.prop). */
  const BUILDS = {
    regular: { by: 1, hs: 1, aw: 10, sw: 1, bust: 0.5, wst: 1, hip: 1.05, thigh: 1 },
    petite: { by: 0.84, hs: 1.08, aw: 9, sw: 0.93, bust: 0.35, wst: 0.95, hip: 1, thigh: 0.95 },
    tall: { by: 1.15, hs: 0.95, aw: 9.5, sw: 1, bust: 0.45, wst: 0.95, hip: 1.05, thigh: 1 },
    athletic: { by: 1.04, hs: 0.98, aw: 12, sw: 1.14, bust: 0.4, wst: 1.02, hip: 1.05, thigh: 1.15, abs: true },
    soft: { by: 0.97, hs: 1.03, aw: 12.5, sw: 1.1, bust: 0.85, wst: 1.32, hip: 1.3, thigh: 1.32 },
    curvy: { by: 1, hs: 1, aw: 10.5, sw: 1, bust: 0.8, wst: 0.92, hip: 1.3, thigh: 1.2 },
    lanky: { by: 1.12, hs: 0.94, aw: 8.5, sw: 0.95, bust: 0.25, wst: 0.9, hip: 0.97, thigh: 0.9 },
    stocky: { by: 0.9, hs: 1.04, aw: 12.5, sw: 1.18, bust: 0.6, wst: 1.15, hip: 1.12, thigh: 1.25 },
  };
  A.BUILDS = BUILDS;
  const r1 = (v) => Math.round(v * 10) / 10;
  /* Landmarks as half-widths from the center line (x = 100). */
  function shape(L) {
    const B = BUILDS[L.build] || BUILDS.regular;
    const P = L.prop || {};
    const v = (k) => (P[k] != null ? P[k] : B[k]);
    const S = 21 * v("sw"), bust = G.clamp(v("bust"), 0, 1), W = 15.5 * v("wst"), H = 21.5 * v("hip"), th = 6.4 * v("thigh");
    const Bw = S - 1 + bust * 2.6;
    const lc = Math.max(th + 0.6, 4 + H * 0.2);
    return { S, Bw, W, H, th, lc, bust, thigh: v("thigh"), sl: r1(100 - S + 3), sr: r1(100 + S - 3) };
  }
  function geo(L) {
    const B = BUILDS[L.build] || BUILDS.regular;
    const sy = 236 - 118 * B.by;
    return {
      B, sy,
      body: "translate(100 236) scale(1 " + B.by + ") translate(-100 -236)",
      head: "translate(100 " + r1(sy) + ") scale(" + B.hs + ") translate(-100 -118)",
      bg: (x, y) => [r1(x), r1(236 - (236 - y) * B.by)],
      hg: (x, y) => [r1(100 + (x - 100) * B.hs), r1(sy + (y - 118) * B.hs)],
      gb: (x, y) => [r1(x), r1(236 - (236 - y) / B.by)],
    };
  }
  A.headY = (L) => geo(L).hg(100, 78)[1];

  /* Torso outline: shoulders, chest, waist, hips. Clothes are clipped to it. */
  function silPath(K, legal) {
    const l = (x) => r1(100 - x), r = (x) => r1(100 + x);
    const top = "M" + l(K.S) + " 121 Q100 112 " + r(K.S) + " 121 C" + r(K.S + 1.5) + " 124 " + r(K.Bw + 0.5) + " 127 " + r(K.Bw) + " 133 C" + r(K.Bw - 0.5) + " 140 " + r(K.W + 1) + " 142 " + r(K.W) + " 150 C" + r(K.W - 0.5) + " 158 " + r(K.H) + " 160 " + r(K.H) + " 170";
    const up = " L" + l(K.H) + " 170 C" + l(K.H) + " 160 " + l(K.W - 0.5) + " 158 " + l(K.W) + " 150 C" + l(K.W + 1) + " 142 " + l(K.Bw - 0.5) + " 140 " + l(K.Bw) + " 133 C" + l(K.Bw + 0.5) + " 127 " + l(K.S + 1.5) + " 124 " + l(K.S) + " 121Z";
    if (!legal) return top + " L" + r(K.H) + " 172 L" + l(K.H) + " 172" + up;
    // hips flow down into the thighs, with a small gap between the legs
    const hw = legHW(200, K), out = K.lc + hw, inn = Math.max(0.5, K.lc - hw);
    return top + " C" + r(K.H) + " 182 " + r(out + 1) + " 192 " + r(out) + " 200 L" + r(inn) + " 200 L100 188 L" + l(inn) + " 200 L" + l(out) + " 200 C" + l(out + 1) + " 192 " + l(K.H) + " 182 " + l(K.H) + " 170" + up.replace(" L" + l(K.H) + " 170", "");
  }
  /* A skirt from the waist, over the hips, out to the hem. */
  function skirtPath(K, hemY, flare, jag) {
    const l = (x) => r1(100 - x), r = (x) => r1(100 + x);
    const hw = Math.max(K.H + flare, K.W + 8);
    let hem = "";
    if (jag) {
      const n = 8;
      for (let i = 0; i <= n; i++) hem += " L" + r1(100 + hw - (2 * hw * i) / n) + " " + (hemY + (i % 2 ? 9 : 0));
    } else hem = " L" + r(hw) + " " + hemY + " Q100 " + (hemY + 8) + " " + l(hw) + " " + hemY;
    return "M" + r(K.W) + " 150 C" + r(K.W + 1) + " 158 " + r(K.H + 1) + " 162 " + r(K.H + 1) + " 170" + hem + " L" + l(K.H + 1) + " 170 C" + l(K.H + 1) + " 162 " + l(K.W + 1) + " 158 " + l(K.W) + " 150Z";
  }
  /* Leg half-width at height y: thigh → knee → ankle. */
  function legHW(y, K) {
    const knee = 4.9 * Math.sqrt(K.thigh), ank = 3.4;
    if (y <= 184) return K.th;
    if (y <= 212) return K.th + ((knee - K.th) * (y - 184)) / 28;
    return knee + (ank - knee) * Math.min(1, (y - 212) / 18);
  }
  function legShape(lx, y1, y2, wd, K) {
    const ym = (y1 + y2) / 2;
    const a = legHW(y1, K) + wd, b = legHW(ym, K) + wd, c = legHW(y2, K) + wd;
    const lean = (lx < 100 ? 1 : -1) * 1.5 * ((y2 - 176) / 55);
    const mx = lx + lean * 0.5, ex = lx + lean;
    return "M" + r1(lx - a) + " " + y1 + " Q" + r1(mx - b) + " " + ym + " " + r1(ex - c) + " " + y2 + " L" + r1(ex + c) + " " + y2 + " Q" + r1(mx + b) + " " + ym + " " + r1(lx + a) + " " + y1 + "Z";
  }
  /* Clothed bust: a soft under-curve and a little highlight on the fabric. Cartoon, covered, nothing more. */
  function bustLines(K, col, op) {
    if (K.bust < 0.12) return "";
    const b = K.bust, x1 = K.Bw - 2.5, cy = 136 + b * 3.2, ey = 132.5 + b * 2.2, hx = K.Bw * 0.46, rx = r1(4.5 + b * 3), ry = r1(2.6 + b * 1.6);
    const side = (s) => "M" + r1(100 + s * x1) + " 130.5 Q" + r1(100 + s * K.Bw * 0.5) + " " + r1(cy) + " " + r1(100 + s * 1.5) + " " + r1(ey);
    const shadeSide = (s) => "M" + r1(100 + s * x1) + " 130.5 Q" + r1(100 + s * K.Bw * 0.5) + " " + r1(cy) + " " + r1(100 + s * 1.5) + " " + r1(ey) + " Q" + r1(100 + s * K.Bw * 0.5) + " " + r1(cy + 2.5 + b) + " " + r1(100 + s * x1) + " 131.5Z";
    const o = op || 0.65;
    return '<path d="' + shadeSide(-1) + " " + shadeSide(1) + '" fill="' + col + '" opacity="' + r1(o * 0.45) + '"/>' +
      '<path d="' + side(-1) + " " + side(1) + '" stroke="' + col + '" stroke-width="1.7" fill="none" stroke-linecap="round" opacity="' + o + '"/>' +
      '<ellipse cx="' + r1(100 - hx) + '" cy="128.5" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity=".2"/><ellipse cx="' + r1(100 + hx) + '" cy="128.5" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity=".2"/>';
  }

  function pickPose(L, mood) {
    if (mood === "hostile") return L.pose === "flex" ? "flex" : "fists";
    if (mood === "smitten") return "heart";
    if (mood === "hurt" || mood === "dizzy") return mood;
    if (mood === "flirty") return L.pose === "selfie" || L.pose === "flex" ? L.pose : "kiss";
    if (mood === "friendly" && (!L.pose || L.pose === "down")) return "wave";
    return L.pose || "down";
  }
  /* Arm paths start at her real shoulders, hands land beside her real hips. */
  function poseOf(name, g, body, K) {
    const n = r1, sl = K.sl, sr = K.sr;
    const ax = n(100 - Math.max(K.S + 9, K.H + 6)), bx = n(200 - ax);
    const hl = n(100 - K.W - 3);
    const P = { la: "M" + sl + " 124 Q" + ax + " 150 " + ax + " 176", ra: "M" + sr + " 124 Q" + bx + " 150 " + bx + " 176", lh: [ax, 178], rh: [bx, 178], side: "l" };
    const tgt = (x, y) => { const q = g.hg(x, y); return g.gb(q[0], q[1]); };
    const to = (p) => p[0] + " " + p[1];
    switch (name) {
      case "wave": P.ra = "M" + sr + " 124 Q" + n(sr + 22) + " 110 " + n(sr + 20) + " 86"; P.rh = [n(sr + 20), 84]; break;
      case "fists": P.la = "M" + sl + " 124 Q" + n(sl - 20) + " 140 " + n(sl - 2) + " 152"; P.lh = [n(sl - 2), 152]; P.ra = "M" + sr + " 124 Q" + n(sr + 20) + " 140 " + n(sr + 2) + " 152"; P.rh = [n(sr + 2), 152]; P.side = null; break;
      case "hip": P.la = "M" + sl + " 124 L" + n(sl - 19) + " 146 L" + hl + " 160"; P.lh = [hl, 160]; P.side = "r"; break;
      case "flex": P.la = "M" + sl + " 124 L" + n(sl - 19) + " 146 L" + hl + " 160"; P.lh = [hl, 160]; P.ra = "M" + sr + " 124 L" + n(sr + 28) + " 121 L" + n(sr + 27) + " 94"; P.rh = [n(sr + 27), 92]; P.side = "r"; P.bicep = [n(sr + 16), 117]; break;
      case "cross": P.la = "M" + sl + " 124 Q" + n(sl - 6) + " 150 " + n(sr - 4) + " 146"; P.lh = [n(sr - 4), 146]; P.ra = "M" + sr + " 124 Q" + n(sr + 6) + " 154 " + n(sl + 4) + " 150"; P.rh = [n(sl + 4), 150]; P.side = null; break;
      case "shy": P.la = "M" + sl + " 124 Q" + n(sl - 4) + " 156 96 168"; P.lh = [96, 168]; P.ra = "M" + sr + " 124 Q" + n(sr + 4) + " 156 104 168"; P.rh = [104, 168]; P.side = "both"; break;
      case "hold": P.la = "M" + sl + " 124 Q" + n(sl - 10) + " 152 94 158"; P.lh = [94, 158]; P.ra = "M" + sr + " 124 Q" + n(sr + 10) + " 152 106 158"; P.rh = [106, 158]; P.side = "both"; break;
      case "heart": P.la = "M" + sl + " 124 Q" + n(sl - 12) + " 146 95 150"; P.lh = [95, 150]; P.ra = "M" + sr + " 124 Q" + n(sr + 12) + " 146 105 150"; P.rh = [105, 150]; P.side = null; break;
      case "peace": { const t = tgt(130, 98); P.ra = "M" + sr + " 124 Q" + n(sr + 24) + " 134 " + to(t); P.rh = t; P.v = 1; break; }
      case "point": { const t = tgt(136, 94); P.ra = "M" + sr + " 124 Q" + n(sr + 26) + " 128 " + to(t); P.rh = t; P.finger = 1; break; }
      case "kiss": { const t = tgt(113, 104); P.ra = "M" + sr + " 124 Q" + n(sr + 20) + " 132 " + to(t); P.rh = t; P.kiss = 1; break; }
      case "selfie": P.ra = "M" + sr + " 124 Q" + n(sr + 32) + " 110 " + n(sr + 25) + " 74"; P.rh = [n(sr + 25), 72]; P.side = "r"; break;
      case "hurt": case "dizzy": P.la = "M" + sl + " 124 Q" + n(sl - 22) + " 126 " + n(sl - 30) + " 108"; P.lh = [n(sl - 30), 106]; P.ra = "M" + sr + " 124 Q" + n(sr + 22) + " 126 " + n(sr + 30) + " 108"; P.rh = [n(sr + 30), 106]; P.side = null; break;
    }
    if (body === "mimic" && (name === "down" || name === "fists")) { P.la = "M" + sl + " 124 Q" + n(sl - 16) + " 150 64 166"; P.lh = [64, 168]; P.ra = "M" + sr + " 124 Q" + n(sr + 16) + " 150 136 166"; P.rh = [136, 168]; }
    return P;
  }

  function patternDef(id, kind, base) {
    const c = shade(base, kind === "checker" ? -0.25 : 0.45);
    let inner = "";
    if (kind === "dots") inner = '<circle cx="4" cy="4" r="2" fill="' + c + '"/><circle cx="10" cy="10" r="2" fill="' + c + '"/>';
    else if (kind === "stripes") inner = '<rect width="14" height="4" fill="' + c + '"/>';
    else if (kind === "stars") inner = '<path d="M7 2 L8.4 5.6 L12 6 L9.2 8.4 L10 12 L7 10 L4 12 L4.8 8.4 L2 6 L5.6 5.6Z" fill="' + c + '"/>';
    else if (kind === "hearts") inner = '<path d="M7 11 C2 7 3 3 7 5 C11 3 12 7 7 11Z" fill="' + c + '"/>';
    else inner = '<rect width="7" height="7" fill="' + c + '"/><rect x="7" y="7" width="7" height="7" fill="' + c + '"/>';
    return '<pattern id="' + id + '" width="14" height="14" patternUnits="userSpaceOnUse">' + inner + "</pattern>";
  }

  /* ---------- held items, drawn in global coords at the hand ---------- */
  const HOLD = {
    dumbbell: '<rect x="-15" y="-2.5" width="30" height="5" rx="2" fill="#adb5bd"/><rect x="-20" y="-9" width="7" height="18" rx="2" fill="#ff5c8a"/><rect x="13" y="-9" width="7" height="18" rx="2" fill="#ff5c8a"/>',
    kettlebell: '<path d="M-6 -12 Q0 -22 6 -12" stroke="#343a40" stroke-width="3.5" fill="none"/><circle cx="0" cy="0" r="10" fill="#343a40"/><circle cx="-3" cy="-3" r="3" fill="#6c757d"/>',
    shaker: '<rect x="-6" y="-18" width="12" height="22" rx="3" fill="#4cc9f0" opacity=".9"/><rect x="-6.5" y="-22" width="13" height="6" rx="2" fill="#1d1d24"/><rect x="-6" y="-8" width="12" height="8" fill="#8d5a2b" opacity=".7"/>',
    phone: '<rect x="-6" y="-12" width="12" height="20" rx="2.5" fill="#1d1d24"/><rect x="-4.5" y="-10" width="9" height="15" rx="1" fill="#4cc9f0"/><circle cx="3" cy="-8" r="1" fill="#fff"/>',
    book: '<rect x="-10" y="-12" width="20" height="16" rx="1.5" fill="#6a4c93"/><rect x="-10" y="-12" width="3" height="16" fill="#3c096c"/><rect x="-5" y="-9" width="11" height="2" fill="#ffd60a"/>',
    coffee: '<path d="M-7 -12 L7 -12 L5 6 L-5 6Z" fill="#fff"/><rect x="-6.5" y="-5" width="13" height="6" fill="#8d5a2b"/><rect x="-8" y="-15" width="16" height="4" rx="1.5" fill="#6c757d"/>',
    boba: '<path d="M-7 -12 L7 -12 L5 8 L-5 8Z" fill="#f4d6b0" opacity=".95"/><g fill="#3d2b1f"><circle cx="-2" cy="4" r="1.8"/><circle cx="2" cy="5" r="1.8"/><circle cx="0" cy="2" r="1.8"/></g><rect x="-1.5" y="-22" width="3" height="12" fill="#ff5c8a"/><ellipse cx="0" cy="-12" rx="7.5" ry="2" fill="#fff"/>',
    rose: '<path d="M0 -14 L2 12" stroke="#2d6a4f" stroke-width="2.5"/><path d="M1 0 Q8 -4 9 2" fill="#40916c"/><circle cx="0" cy="-16" r="6" fill="#e63946"/><path d="M-3 -17 Q0 -21 3 -17" stroke="#9d0208" stroke-width="1.4" fill="none"/>',
    bouquet: '<path d="M-8 -6 L8 -6 L2 16 L-2 16Z" fill="#ffafcc"/><circle cx="-6" cy="-12" r="5" fill="#ff5c8a"/><circle cx="4" cy="-14" r="5" fill="#ffd60a"/><circle cx="0" cy="-8" r="5" fill="#c77dff"/><circle cx="8" cy="-8" r="4" fill="#fff"/>',
    fan: '<path d="M0 4 L-16 -14 Q0 -24 16 -14Z" fill="#ff5c8a"/><path d="M0 4 L-10 -18 M0 4 L-4 -21 M0 4 L4 -21 M0 4 L10 -18" stroke="#fff" stroke-width="1.2"/><circle cy="4" r="2" fill="#ffd60a"/>',
    mic: '<rect x="-2.5" y="-6" width="5" height="18" rx="2" fill="#343a40"/><circle cx="0" cy="-10" r="6" fill="#adb5bd"/><path d="M-4 -12 L4 -8 M-4 -8 L4 -12" stroke="#6c757d" stroke-width="1"/>',
    mirror: '<ellipse cx="0" cy="-12" rx="8" ry="10" fill="#ffd60a"/><ellipse cx="0" cy="-12" rx="6" ry="8" fill="#caf0f8"/><rect x="-2" y="-3" width="4" height="12" fill="#ffd60a"/>',
    controller: '<rect x="-13" y="-6" width="26" height="12" rx="6" fill="#7c5cff"/><path d="M-8 -2 L-8 2 M-10 0 L-6 0" stroke="#fff" stroke-width="1.6"/><circle cx="7" cy="-1" r="1.6" fill="#ff5c8a"/><circle cx="10" cy="1" r="1.6" fill="#06d6a0"/>',
    snack: '<path d="M-8 -12 L8 -12 L9 8 L-9 8Z" fill="#ffd60a"/><rect x="-8" y="-14" width="16" height="3" fill="#e63946"/><text x="0" y="1" font-size="7" text-anchor="middle" fill="#e63946" font-weight="900">YUM</text>',
    rock: '<path d="M-8 4 L-6 -5 L1 -9 L8 -4 L7 5Z" fill="#8d99ae"/><circle cx="-2" cy="-3" r="1.5" fill="#fff"/><circle cx="3" cy="-3" r="1.5" fill="#fff"/>',
    coin: '<circle r="7" fill="#ffd60a" stroke="#b8860b" stroke-width="2"/><text y="3" font-size="8" text-anchor="middle" fill="#b8860b" font-weight="900">$</text>',
    spoon: '<path d="M0 12 L0 -8" stroke="#ced4da" stroke-width="3" stroke-linecap="round"/><ellipse cx="0" cy="-12" rx="4" ry="6" fill="#ced4da"/>',
    goblet: '<path d="M-7 -14 L7 -14 Q6 -2 0 -2 Q-6 -2 -7 -14Z" fill="#ffd60a"/><rect x="-1.5" y="-2" width="3" height="10" fill="#ffd60a"/><rect x="-6" y="7" width="12" height="3" rx="1" fill="#ffd60a"/><path d="M-5 -12 L5 -12 Q4 -6 0 -6 Q-4 -6 -5 -12Z" fill="#9d0208"/>',
    key: '<circle cx="0" cy="-10" r="5" fill="none" stroke="#ffd60a" stroke-width="3"/><path d="M0 -5 L0 12 M0 6 L4 6 M0 10 L4 10" stroke="#ffd60a" stroke-width="3"/>',
    candle: '<rect x="-3" y="-10" width="6" height="18" fill="#fffbe6"/><ellipse cx="0" cy="-15" rx="3" ry="5" fill="#ffb703" class="flicker"/>',
    bone: '<path d="M-10 -10 L10 10" stroke="#fffbe6" stroke-width="5" stroke-linecap="round"/><circle cx="-12" cy="-9" r="3" fill="#fffbe6"/><circle cx="-9" cy="-12" r="3" fill="#fffbe6"/><circle cx="12" cy="9" r="3" fill="#fffbe6"/><circle cx="9" cy="12" r="3" fill="#fffbe6"/>',
    dagger: '<path d="M0 -26 L3 -6 L-3 -6Z" fill="#dee2e6"/><rect x="-7" y="-7" width="14" height="3" fill="#6a4c93"/><rect x="-2" y="-4" width="4" height="10" fill="#3c096c"/>',
    shroom: '<rect x="-2.5" y="-6" width="5" height="12" rx="2" fill="#fffbe6"/><path d="M-10 -5 Q0 -20 10 -5Z" fill="#e63946"/><circle cx="-3" cy="-9" r="1.6" fill="#fff"/><circle cx="3" cy="-11" r="1.3" fill="#fff"/>',
    trumpet: '<path d="M-4 0 L14 -14" stroke="#ffd60a" stroke-width="4" stroke-linecap="round"/><path d="M12 -12 L22 -24 L26 -16Z" fill="#ffd60a"/>',
    wand: '<path d="M0 10 L0 -14" stroke="#7f5539" stroke-width="3" stroke-linecap="round"/><path d="M0 -24 L2.5 -18 L9 -17.5 L4 -13.5 L5.5 -7 L0 -10.5 L-5.5 -7 L-4 -13.5 L-9 -17.5 L-2.5 -18Z" fill="#ffd60a"/>',
    staff: '<path d="M0 60 L0 -40" stroke="#5c3d2e" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-44" r="8" fill="#80ed99" opacity=".9" class="pulse"/>',
    scepter: '<path d="M0 30 L0 -36" stroke="#ffd60a" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-40" r="7" fill="#ff006e"/><path d="M-8 -36 L8 -36" stroke="#ffd60a" stroke-width="3"/>',
    crystal: '<circle cx="0" cy="-10" r="10" fill="#c77dff" opacity=".85"/><ellipse cx="-3" cy="-13" rx="3" ry="2" fill="#fff" opacity=".7"/><rect x="-7" y="-1" width="14" height="5" rx="2" fill="#7f5539"/>',
    pickaxe: '<path d="M0 12 L0 -12" stroke="#7f5539" stroke-width="3.5" stroke-linecap="round"/><path d="M-12 -10 Q0 -18 12 -10 L10 -12 Q0 -16 -10 -12Z" fill="#adb5bd" stroke="#6c757d" stroke-width="1.5"/>',
    pitchfork: '<path d="M0 30 L0 -14" stroke="#1d1d24" stroke-width="3"/><path d="M-7 -24 L-7 -12 L7 -12 L7 -24 M0 -24 L0 -12" stroke="#1d1d24" stroke-width="3" fill="none"/>',
    yarn: '<circle r="8" fill="#ff8fab"/><path d="M-7 -3 Q0 3 7 -3 M-6 3 Q0 -4 6 4 M-2 -7 Q2 0 -1 7" stroke="#c9184a" stroke-width="1" fill="none"/><path d="M5 5 L14 14" stroke="#7f5539" stroke-width="2"/>',
    fork: '<path d="M0 12 L0 -6" stroke="#ced4da" stroke-width="3"/><path d="M-4 -16 L-4 -6 L4 -6 L4 -16 M0 -16 L0 -6" stroke="#ced4da" stroke-width="2" fill="none"/>',
    broom: '<path d="M-14 22 L10 -24" stroke="#7f5539" stroke-width="3.5" stroke-linecap="round"/><path d="M-14 22 L-24 34 L-6 30Z" fill="#e9c46a"/>',
    club: '<path d="M0 12 L6 -16" stroke="#7f5539" stroke-width="5" stroke-linecap="round"/><ellipse cx="7" cy="-20" rx="7" ry="10" fill="#9c6644"/>',
    axe: '<path d="M0 16 L0 -20" stroke="#7f5539" stroke-width="3.5" stroke-linecap="round"/><path d="M0 -20 Q16 -24 16 -10 Q16 0 0 -6Z" fill="#adb5bd" stroke="#6c757d" stroke-width="1.5"/>',
    tofu: '<rect x="-7" y="-8" width="14" height="10" rx="2" fill="#f4a261"/><rect x="-7" y="-8" width="14" height="3" fill="#e76f51"/>',
    mug: '<rect x="-7" y="-10" width="14" height="14" rx="2" fill="#90e0ef"/><path d="M7 -7 Q13 -4 7 0" stroke="#90e0ef" stroke-width="2.5" fill="none"/><path d="M-3 -14 Q-1 -18 -3 -22 M2 -14 Q4 -18 2 -22" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/>',
    snowball: '<circle r="8" fill="#fff" stroke="#bde0fe" stroke-width="1.5"/>',
    telescope: '<path d="M-12 8 L14 -12" stroke="#7f5539" stroke-width="6" stroke-linecap="round"/><circle cx="15" cy="-13" r="4" fill="#ffd60a"/>',
    honey: '<path d="M-8 -10 L8 -10 L7 6 Q0 10 -7 6Z" fill="#ffb703"/><rect x="-9" y="-14" width="18" height="5" rx="2" fill="#7f5539"/><text x="0" y="1" font-size="6" text-anchor="middle" fill="#7f5539" font-weight="900">HONEY</text>',
    lute: '<path d="M-4 4 L16 -22" stroke="#7f5539" stroke-width="3.5"/><ellipse cx="-6" cy="8" rx="9" ry="7" transform="rotate(-50 -6 8)" fill="#c98e6b"/><circle cx="-5" cy="7" r="2" fill="#3d2b1f"/>',
    bow: '<path d="M-4 -24 Q14 0 -4 24" stroke="#7f5539" stroke-width="3" fill="none"/><path d="M-4 -24 L-4 24" stroke="#fff" stroke-width="1"/>',
    cheese: '<path d="M-10 4 L10 4 L10 -4 L-10 -10Z" fill="#ffd60a"/><circle cx="-2" cy="-2" r="1.8" fill="#e9c46a"/><circle cx="5" cy="0" r="1.4" fill="#e9c46a"/>',
    bread: '<ellipse cx="0" cy="-4" rx="12" ry="7" fill="#e0a458"/><path d="M-6 -8 L-3 -3 M0 -9 L3 -4 M5 -8 L8 -4" stroke="#b5651d" stroke-width="1.5"/>',
    baguette: '<path d="M-14 12 L14 -18" stroke="#e0a458" stroke-width="7" stroke-linecap="round"/><path d="M-6 0 L-2 2 M2 -6 L6 -4 M8 -12 L11 -10" stroke="#b5651d" stroke-width="1.5"/>',
    basket: '<path d="M-14 -4 L14 -4 L10 12 L-10 12Z" fill="#c98e6b"/><path d="M-12 -4 Q0 -24 12 -4" stroke="#7f5539" stroke-width="2.5" fill="none"/><ellipse cx="-3" cy="-6" rx="7" ry="4" fill="#e0a458"/><circle cx="6" cy="-6" r="3.5" fill="#e63946"/>',
    pillow: '<rect x="-18" y="-12" width="36" height="22" rx="9" fill="#e0c3fc"/><path d="M-10 -2 L10 -2" stroke="#c77dff" stroke-width="1.5"/>',
    skull: '<ellipse cx="0" cy="-4" rx="8" ry="7" fill="#fffbe6"/><rect x="-4" y="1" width="8" height="5" fill="#fffbe6"/><circle cx="-3" cy="-4" r="2.2" fill="#1d1d24"/><circle cx="3" cy="-4" r="2.2" fill="#1d1d24"/>',
    scroll: '<rect x="-10" y="-10" width="20" height="16" fill="#fff3d6"/><rect x="-12" y="-12" width="24" height="4" rx="2" fill="#e9c46a"/><rect x="-12" y="4" width="24" height="4" rx="2" fill="#e9c46a"/><path d="M-6 -4 L6 -4 M-6 0 L4 0" stroke="#7f5539" stroke-width="1"/>',
    watering: '<path d="M-8 -8 L6 -8 L6 6 L-8 6Z" fill="#52b788"/><path d="M6 -4 L16 -12" stroke="#52b788" stroke-width="3"/><path d="M-8 -4 Q-14 -1 -8 2" stroke="#2d6a4f" stroke-width="2" fill="none"/>',
    flower: '<path d="M0 12 L0 -6" stroke="#2d6a4f" stroke-width="2"/><g fill="#ffafcc"><circle cx="0" cy="-12" r="4"/><circle cx="5" cy="-8" r="4"/><circle cx="-5" cy="-8" r="4"/><circle cx="3" cy="-3" r="4"/><circle cx="-3" cy="-3" r="4"/></g><circle cx="0" cy="-7" r="3" fill="#ffd60a"/>',
  };

  A.charG = function (L, mood, opts) {
    opts = opts || {};
    mood = mood || "neutral";
    const uid = "c" + ++UID;
    const ex = new Set(L.extras || []);
    const body = L.body || "normal";
    const g = geo(L);
    const B = g.B;
    const sk = L.skin, skD = shade(sk, -0.16);
    const hc0 = L.hair === "same" ? shade(sk, -0.12) : L.hair || "#2b2233";
    let defs = "";
    let hc = hc0;
    if (L.ombre && L.style !== "none") {
      defs += '<linearGradient id="' + uid + 'h" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="' + hc0 + '"/><stop offset="1" stop-color="' + L.ombre + '"/></linearGradient>';
      hc = "url(#" + uid + "h)";
    }
    const hcD = shade(hc0, -0.22);
    const oc = L.outfitColor || "#7a5c8a", ocD = shade(oc, -0.22), ocL = shade(oc, 0.15);
    const ac = L.accent || shade(oc, 0.45);
    const tc = L.tailColor || shade(sk, -0.1);
    const wc = L.wingColor || (ex.has("wings-dragon") ? tc : "#3b2a4a");
    const K = shape(L);
    const P = poseOf(pickPose(L, mood), g, body, K);
    const legal = body === "normal" || body === "float";
    let pat = null;
    if (L.pattern) { defs += patternDef(uid + "p", L.pattern, oc); pat = "url(#" + uid + "p)"; }
    let backBody = "", backHead = "", lower = "", torso = "", arms = "", neck = "", headS = "", face = "", fhair = "", top = "", held = "", aura = "";

    /* ----- BACK OF BODY: wings, cape, tails, spider, mimic lid, hood ----- */
    if (ex.has("wings-bat") || ex.has("wings-dragon")) {
      const big = ex.has("wings-dragon");
      const w = big
        ? '<path d="M84 128 C58 80 20 60 -4 78 C10 88 12 100 6 112 C22 106 30 116 28 130 C42 122 52 130 54 144 C64 136 76 138 84 150Z" fill="' + wc + '"/><path d="M84 132 C60 100 30 86 6 92 M80 138 C60 118 40 112 26 124 M80 144 C66 132 56 132 52 140" stroke="' + shade(wc, -0.3) + '" stroke-width="2" fill="none"/>'
        : '<path d="M84 130 C62 98 34 88 12 102 C24 108 26 118 22 128 C34 124 42 130 42 142 C52 136 62 140 66 150 C72 142 78 142 84 146Z" fill="' + wc + '"/><path d="M84 132 C64 110 40 102 22 108 M80 140 C66 126 52 124 42 132" stroke="' + shade(wc, -0.35) + '" stroke-width="2" fill="none"/>';
      backBody += mir(w);
    }
    if (ex.has("wings-feather")) {
      const fs = shade(hc0, -0.35);
      const w = '<g stroke="' + fs + '" stroke-width="1.6"><ellipse cx="54" cy="124" rx="36" ry="12" transform="rotate(-28 54 124)" fill="' + hc0 + '"/><ellipse cx="48" cy="142" rx="34" ry="11" transform="rotate(-12 48 142)" fill="' + shade(hc0, -0.1) + '"/><ellipse cx="52" cy="160" rx="30" ry="10" transform="rotate(6 52 160)" fill="' + hc0 + '"/></g>' +
        '<ellipse cx="28" cy="112" rx="10" ry="5" transform="rotate(-28 28 112)" fill="' + shade(hc0, 0.3) + '"/><ellipse cx="20" cy="138" rx="10" ry="5" transform="rotate(-12 20 138)" fill="' + shade(hc0, 0.3) + '"/>';
      backBody += mir(w);
    }
    if (ex.has("wings-fairy")) backBody += mir('<ellipse cx="60" cy="112" rx="34" ry="18" transform="rotate(-32 60 112)" fill="#e6fbff" fill-opacity=".6" stroke="#9be7ff" stroke-width="2"/><ellipse cx="66" cy="146" rx="22" ry="12" transform="rotate(22 66 146)" fill="#ffe6fb" fill-opacity=".6" stroke="#ffb3ec" stroke-width="2"/>');
    if (ex.has("cape")) {
      const cc = L.capeColor || "#1a1220";
      backBody += '<path d="M76 118 Q56 170 46 234 L154 234 Q144 170 124 118Z" fill="' + cc + '"/><path d="M80 122 Q66 172 60 232 L140 232 Q134 172 120 122Z" fill="' + (L.accent && L.accent !== "#c9a227" ? shade(L.accent, -0.3) : "#7a0f2a") + '"/>';
    }
    if (ex.has("tail-dragon")) backBody += '<path d="M110 198 C150 210 176 196 186 170 C192 188 184 214 154 224 C132 230 116 220 106 210Z" fill="' + tc + '"/><path d="M150 214 l6 -12 l6 10 M166 206 l8 -10 l4 12 M178 192 l10 -6 l-2 12" fill="' + shade(tc, -0.25) + '"/>';
    if (ex.has("tail-devil")) backBody += '<path d="M108 196 C140 214 150 180 164 162" stroke="' + skD + '" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M164 150 L176 168 L158 170Z" fill="' + skD + '"/>';
    if (ex.has("tail-fox")) backBody += '<path d="M108 202 C150 220 192 192 182 132 C172 156 152 168 130 174 C116 180 108 190 108 202Z" fill="' + hc0 + '"/><ellipse cx="178" cy="142" rx="8" ry="12" transform="rotate(25 178 142)" fill="#fff8f0"/>';
    if (ex.has("tail-wolf")) backBody += '<path d="M108 200 C140 212 168 196 170 150 C160 170 144 176 128 180 C116 184 108 192 108 200Z" fill="' + hc0 + '"/><path d="M170 150 C168 166 160 174 150 178" stroke="' + hcD + '" stroke-width="3" fill="none"/>';
    if (ex.has("tail-cat")) backBody += '<path d="M110 196 C146 206 150 160 172 150" stroke="' + hc0 + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="172" cy="150" r="6" fill="' + hcD + '"/>';
    if (ex.has("tail-mouse")) backBody += '<path d="M110 200 C150 214 160 170 182 168" stroke="#f4a3b6" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    if (ex.has("tail-cow")) backBody += '<path d="M110 196 C134 204 140 184 150 176" stroke="' + skD + '" stroke-width="3" fill="none"/><path d="M146 168 l8 4 l-2 10 l-8 -4z" fill="' + hc0 + '"/>';
    if (body === "spider") {
      const legC = shade(tc, -0.2);
      let lg = "";
      [[84, 176, 40, 150, 14, 236], [84, 184, 34, 172, 24, 236], [86, 190, 44, 196, 40, 236], [88, 196, 60, 208, 58, 236]].forEach((p) => {
        lg += '<path d="M' + p[0] + " " + p[1] + " Q" + p[2] + " " + p[3] + " " + p[4] + " " + p[5] + '" stroke="' + legC + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
      });
      backBody += mir(lg) + '<ellipse cx="100" cy="200" rx="44" ry="30" fill="' + tc + '"/><path d="M92 190 L100 180 L108 190 L100 212Z" fill="#e63946" opacity=".85"/>';
    }
    if (body === "mimic") backBody += '<path d="M50 170 L58 126 Q100 114 142 126 L150 170Z" fill="#8d5a2b" stroke="#4a2c12" stroke-width="3"/><path d="M58 166 L64 132 Q100 122 136 132 L142 166Z" fill="#2a160a"/>';
    if (L.outfit === "hoodie") backBody += '<path d="M78 120 Q100 100 122 120 Q100 128 78 120Z" fill="' + ocD + '"/>';
    if (ex.has("towel")) backBody += "";

    /* ----- BACK OF HEAD ----- */
    backHead += hairBack(L.style, hc, hcD, sk);
    if (ex.has("collar")) backHead += mir('<path d="M78 116 L58 74 L66 72 L90 108Z" fill="#1a1220"/><path d="M78 114 L62 78 L68 77 L88 108Z" fill="#7a0f2a"/>');

    /* ----- LEGS, PANTS, SHOES (shaped by her proportions) ----- */
    const O = L.outfit;
    const lxL = r1(100 - K.lc), lxR = r1(100 + K.lc);
    const footL = r1(lxL + 1.5);
    const shoeC = L.shoeColor || shade(oc, -0.45);
    const lpx = (x) => r1(100 - x), rpx = (x) => r1(100 + x);
    const legPair = (y1, y2, wd, fill) => '<path d="' + legShape(lxL, y1, y2, wd, K) + '" fill="' + fill + '"/><path d="' + legShape(lxR, y1, y2, wd, K) + '" fill="' + fill + '"/>';
    const PANTS = { tunic: [ocD, 210, 1.6, 160], suit: ["#2b2d42", 229, 1.6, 160], crop: [shade(oc, -0.35), 194, 2.2, 152], sport: [L.legColor || "#2b2d42", 229, 0.5, 148], track: [oc, 229, 2.4, 150], jacket: ["#3a5a9a", 228, 1.4, 152], overalls: [oc, 222, 2, 150] };
    const PT = PANTS[O];
    function socks() {
      if (!L.socks) return "";
      const one = (x) => '<rect x="' + r1(x - 4.9) + '" y="206" width="9.8" height="23" rx="2" fill="#fff"/>' + (L.socks === "striped" ? '<path d="M' + r1(x - 4.9) + " 210 h9.8 M" + r1(x - 4.9) + " 216 h9.8 M" + r1(x - 4.9) + ' 222 h9.8" stroke="' + (L.accent || "#ff5c8a") + '" stroke-width="3"/>' : "");
      return one(lxL + 0.9) + one(lxR - 0.9);
    }
    function shoe(fx) {
      const s = L.shoes, f = (v) => r1(v);
      if (s === "sneakers") return '<path d="M' + f(fx - 9.5) + " 234 Q" + f(fx - 9.5) + " 224 " + f(fx - 1.5) + " 224 L" + f(fx + 6.5) + " 224 Q" + f(fx + 9.5) + " 226 " + f(fx + 9.5) + " 230 L" + f(fx + 9.5) + " 235 L" + f(fx - 9.5) + ' 235Z" fill="#fff" stroke="#adb5bd" stroke-width="1"/><path d="M' + f(fx - 9.5) + " 233 L" + f(fx + 9.5) + ' 233" stroke="' + (L.accent || "#ff5c8a") + '" stroke-width="2.5"/><path d="M' + f(fx - 3.5) + " 228 Q" + f(fx + 0.5) + " 226 " + f(fx + 4.5) + ' 229" stroke="' + (L.accent || "#ff5c8a") + '" stroke-width="1.6" fill="none"/>';
      if (s === "boots") { const w = legHW(206, K) + 1.2, bc = L.bootColor || "#3d2b1f"; return '<path d="M' + f(fx - w) + " 204 L" + f(fx + w) + " 204 L" + f(fx + w) + " 228 Q" + f(fx + w + 1) + " 236 " + f(fx) + " 236 L" + f(fx - 11) + " 236 Q" + f(fx - 11) + " 230 " + f(fx - w) + ' 228Z" fill="' + bc + '"/><path d="M' + f(fx - w) + " 208 L" + f(fx + w) + ' 208" stroke="' + shade(bc, 0.25) + '" stroke-width="2"/>'; }
      if (s === "heels") return '<path d="M' + f(fx - 7) + " 236 Q" + f(fx - 8) + " 228 " + f(fx) + " 228 L" + f(fx + 8) + " 230 L" + f(fx + 8) + ' 236Z" fill="' + (L.lip || "#e63946") + '"/><path d="M' + f(fx + 6) + " 236 L" + f(fx + 7) + ' 240" stroke="' + (L.lip || "#e63946") + '" stroke-width="2"/>';
      return '<ellipse cx="' + f(fx - 1) + '" cy="233" rx="9" ry="5" fill="' + shoeC + '"/>';
    }
    if (legal) {
      const gownish = O === "robe" || O === "gown";
      if (!gownish) lower += legPair(176, 231, 0, sk) + socks();
      if (PT) {
        lower += legPair(176, PT[1], PT[2], PT[0]);
        if (O === "sport") lower += mir('<path d="M' + r1(lxL - K.th - 0.2) + " 182 L" + r1(footL - 3.6) + ' 228" stroke="' + ac + '" stroke-width="2.4"/>');
        if (O === "track") lower += mir('<path d="M' + r1(lxL - K.th - 1.6) + " 182 L" + r1(footL - 5.4) + ' 228" stroke="#fff" stroke-width="2.4"/><path d="M' + r1(footL - 6) + " 226 L" + r1(footL + 6) + ' 226" stroke="' + ocD + '" stroke-width="4"/>');
        if (O === "overalls") lower += mir('<path d="M' + r1(lxL - 7) + " 216 L" + r1(lxL + 7) + ' 216" stroke="' + ocD + '" stroke-width="4"/>');
      }
      lower += gownish ? mir('<ellipse cx="' + r1(footL - 2) + '" cy="233" rx="9" ry="5" fill="' + shoeC + '"/>') : mir(shoe(footL));
    } else if (body === "lamia" || body === "mermaid") {
      lower += '<path d="M' + lpx(K.H - 2) + ' 156 C70 198 74 226 104 232 C140 238 172 230 180 210 C184 198 172 192 160 198 C150 206 132 212 118 206 C112 200 118 180 ' + rpx(K.H - 2) + ' 156Z" fill="' + tc + '"/>' +
        '<path d="M86 170 C82 200 88 220 108 224 M96 172 C94 196 98 214 116 216" stroke="' + shade(tc, 0.25) + '" stroke-width="3" fill="none" opacity=".6"/>';
      if (body === "mermaid") lower += '<path d="M176 206 C190 190 200 186 200 176 C196 194 198 210 200 226 C192 220 184 216 176 214Z" fill="' + shade(tc, 0.15) + '"/>';
    } else if (body === "ghost") {
      lower += '<path d="M' + lpx(K.W + 8) + ' 150 C70 190 80 214 92 238 C96 224 102 228 106 240 C112 222 122 224 130 232 C128 200 126 176 ' + rpx(K.W + 8) + ' 150Z" fill="' + (O === "none" ? sk : oc) + '" opacity=".88"/>';
    } else if (body === "slime") {
      lower += '<path d="M56 234 C48 190 60 148 84 130 L116 130 C140 148 152 190 144 234 C128 240 114 232 100 238 C86 232 72 240 56 234Z" fill="' + sk + '" opacity=".9"/><ellipse cx="80" cy="170" rx="9" ry="20" fill="#fff" opacity=".32"/><circle cx="118" cy="200" r="5" fill="#fff" opacity=".3"/>';
    } else if (body === "mimic") {
      lower += '<rect x="46" y="168" width="108" height="66" rx="7" fill="#a0672f" stroke="#4a2c12" stroke-width="3"/><rect x="58" y="168" width="10" height="66" fill="#d4a017"/><rect x="132" y="168" width="10" height="66" fill="#d4a017"/>' +
        '<rect x="92" y="182" width="16" height="20" rx="3" fill="#d4a017" stroke="#8a6a0a" stroke-width="2"/><circle cx="100" cy="190" r="3" fill="#2a160a"/><path d="M50 170 l6 9 l6 -9 l6 9 l6 -9 M132 170 l6 9 l6 -9 l6 9" fill="#fff"/>' +
        '<path d="M112 170 C116 200 132 206 124 226 C120 232 112 228 114 216 C116 204 106 196 104 170Z" fill="#ff5d8f"/>';
    }

    /* ----- TORSO / OUTFIT (clipped to her silhouette) ----- */
    if (body !== "slime") {
      neck += '<rect x="93" y="100" width="14" height="22" fill="' + skD + '"/>';
      defs += '<clipPath id="' + uid + 't"><path d="' + silPath(K, legal) + '"/></clipPath>';
      const yCut = legal || body === "ghost" ? 200 : 165;
      const band = (y1, y2, fill, more, op) => '<g clip-path="url(#' + uid + 't)"' + (op ? ' opacity="' + op + '"' : "") + '><rect x="40" y="' + y1 + '" width="120" height="' + Math.max(0, Math.min(y2, yCut) - y1) + '" fill="' + fill + '"/>' + (more || "") + "</g>";
      const clipped = (svg) => '<g clip-path="url(#' + uid + 't)">' + svg + "</g>";
      const patBand = (y1, y2) => (pat ? band(y1, y2, pat, "", 0.55) : "");
      const skinT = band(100, 200, sk);
      const scoop = '<path d="M90 113 Q100 125 110 113 L110 110 L90 110Z" fill="' + sk + '"/>';
      const busty = (col, op) => bustLines(K, col || shade(oc, -0.32), op);
      const abs = B.abs ? '<path d="M100 151 L100 164 M93 154 Q96 155.5 99 154 M101 154 Q104 155.5 107 154 M93 160 Q96 161.5 99 160 M101 160 Q104 161.5 107 160" stroke="' + shade(sk, -0.28) + '" stroke-width="1.3" fill="none" opacity=".7"/>' : "";
      const belt = '<path d="M' + lpx(K.W + 0.5) + " 150 L" + rpx(K.W + 0.5) + ' 150" stroke="' + ac + '" stroke-width="4" stroke-linecap="round"/>';
      const heartPrint = '<path d="M95 150 C90 146 92 140 97 142 L100 146 L103 142 C108 140 110 146 105 150 L100 155Z" fill="' + ac + '"/>';
      const skirt = (hemY, flare, jag, fill) => {
        const sd = skirtPath(K, hemY, flare, jag);
        defs += '<clipPath id="' + uid + 'k"><path d="' + sd + '"/></clipPath>';
        return '<path d="' + sd + '" fill="' + fill + '"/>' + (pat && fill === oc ? '<path d="' + sd + '" fill="' + pat + '" opacity=".55"/>' : "") + '<g clip-path="url(#' + uid + 'k)"><rect x="100" y="148" width="70" height="90" fill="#000" opacity=".1"/></g>';
      };
      const hipBand = legal && PT ? band(PT[3], 200, PT[0]) : "";
      switch (O) {
        case "dress": case "rags": case "stripes": case "leaf": case "armor": case "cardigan": {
          torso += band(100, 156, oc) + patBand(100, 156);
          if (legal) torso += skirt(208, 12, O === "rags", oc);
          else if (body === "ghost") torso += band(150, 200, oc);
          if (O === "stripes") torso += band(134, 144, "#1d1d24") + (legal ? '<g clip-path="url(#' + uid + 'k)"><rect x="40" y="166" width="120" height="10" fill="#1d1d24"/><rect x="40" y="188" width="120" height="10" fill="#1d1d24"/></g>' : "");
          if (O === "leaf" && legal) { const hw = Math.max(K.H + 12, K.W + 8); torso += [-0.7, 0, 0.7].map((t) => '<ellipse cx="' + r1(100 + t * hw) + '" cy="208" rx="7" ry="11" transform="rotate(' + t * 30 + " " + r1(100 + t * hw) + ' 208)" fill="' + shade(oc, 0.2) + '"/>').join(""); }
          if (O === "armor") torso += clipped('<path d="M60 128 L140 128 M60 142 L140 142" stroke="' + ocL + '" stroke-width="3"/>') + '<circle cx="100" cy="146" r="4.5" fill="' + ac + '"/>';
          else if (O !== "cardigan") torso += scoop;
          torso += busty() + belt;
          if (O === "cardigan") torso += mir('<path d="M' + lpx(K.S + 1) + " 121 L" + lpx(6) + " 124 L" + lpx(8) + " 196 L" + lpx(K.H + 3) + " 196 L" + lpx(K.H + 1) + " 170 L" + lpx(K.W + 1) + " 150 L" + lpx(K.Bw + 1) + ' 133Z" fill="' + (L.cardiColor || "#e9c46a") + '"/><circle cx="' + lpx(7.5) + '" cy="150" r="1.8" fill="#fff"/><circle cx="' + lpx(7.8) + '" cy="164" r="1.8" fill="#fff"/>');
          break;
        }
        case "gown":
          torso += band(100, 156, oc) + patBand(100, 156);
          if (legal) torso += skirt(230, 24, false, oc);
          else if (body === "ghost") torso += band(150, 200, oc);
          torso += busty() + belt + '<path d="M88 117 L100 137 L112 117" fill="none" stroke="' + ac + '" stroke-width="2.5"/>';
          break;
        case "robe": {
          const hw = Math.max(K.H, K.S) + 12;
          torso += legal ? '<path d="M' + lpx(K.S) + " 121 Q100 112 " + rpx(K.S) + " 121 L" + rpx(hw) + " 232 L" + lpx(hw) + ' 232Z" fill="' + oc + '"/>' : band(100, 166, oc);
          torso += busty(null, 0.3) + '<path d="M100 124 L100 ' + (legal ? 232 : 166) + '" stroke="' + ac + '" stroke-width="3"/><path d="M84 120 L100 138 L116 120" fill="none" stroke="' + ac + '" stroke-width="3"/>';
          break;
        }
        case "tunic": case "suit":
          torso += hipBand + band(100, 176, oc) + patBand(100, 176) + busty() + band(160, 164, O === "suit" ? "#1d1d24" : ac);
          if (O === "suit") torso += '<path d="M90 116 L100 132 L110 116" fill="#fff"/><path d="M97.5 122 L100 146 L102.5 122Z" fill="#e63946"/><path d="M90 116 L96 150 M110 116 L104 150" stroke="' + ocD + '" stroke-width="2"/>';
          else torso += scoop;
          break;
        case "crop":
          torso += skinT + abs + hipBand + band(100, 144, oc) + scoop + busty();
          break;
        case "shell": case "none":
          torso += skinT;
          if (O === "shell") { const hx = r1(K.Bw * 0.45), rx = r1(7.5 + K.bust * 3); torso += '<path d="M' + r1(100 - hx - rx + 1) + " 128 Q100 124 " + r1(100 + hx + rx - 1) + ' 128" stroke="' + shade(oc, -0.2) + '" stroke-width="1.5" fill="none"/><ellipse cx="' + r1(100 - hx) + '" cy="133" rx="' + rx + '" ry="' + r1(rx * 0.8) + '" fill="' + oc + '"/><ellipse cx="' + r1(100 + hx) + '" cy="133" rx="' + rx + '" ry="' + r1(rx * 0.8) + '" fill="' + oc + '"/><path d="M' + r1(100 - hx) + " 127 L" + r1(100 - hx) + " 139 M" + r1(100 + hx) + " 127 L" + r1(100 + hx) + ' 139" stroke="' + shade(oc, -0.2) + '" stroke-width="1.2"/>'; }
          break;
        case "sport":
          torso += skinT + abs + hipBand + (legal ? band(148, 152, ac) : "") + band(100, 142, oc) + '<path d="M89 112 Q100 126 111 112 L111 109 L89 109Z" fill="' + sk + '"/>' + band(138, 142, ac) + busty();
          break;
        case "track":
          torso += hipBand + band(100, 162, oc) + band(157, 162, ocD) + busty(shade(oc, -0.4), 0.45) + clipped('<path d="M' + lpx(K.S - 1) + " 124 L" + lpx(K.W) + " 160 M" + rpx(K.S - 1) + " 124 L" + rpx(K.W) + ' 160" stroke="#fff" stroke-width="3"/>') +
            '<path d="M100 116 L100 162" stroke="' + ocD + '" stroke-width="2"/><rect x="98" y="122" width="4" height="6" rx="1" fill="#ced4da"/><path d="M92 116 Q100 122 108 116" stroke="#fff" stroke-width="2.5" fill="none"/>';
          break;
        case "hoodie": {
          const hw = Math.max(K.H, K.S, K.Bw) + 4, hb = legal ? 190 : 166;
          const hd = "M" + lpx(K.S + 2) + " 122 Q100 110 " + rpx(K.S + 2) + " 122 C" + rpx(K.Bw + 4) + " 130 " + rpx(hw) + " 150 " + rpx(hw) + " " + hb + " Q100 " + (hb + 6) + " " + lpx(hw) + " " + hb + " C" + lpx(hw) + " 150 " + lpx(K.Bw + 4) + " 130 " + lpx(K.S + 2) + " 122Z";
          torso += '<path d="' + hd + '" fill="' + oc + '"/>' + (pat ? '<path d="' + hd + '" fill="' + pat + '" opacity=".55"/>' : "") + busty(null, 0.35) +
            (legal ? '<path d="M' + lpx(15) + " 168 L" + rpx(15) + " 168 L" + rpx(19) + " 184 L" + lpx(19) + ' 184Z" fill="' + ocD + '"/>' : "") +
            '<path d="M95 120 L94 140 M105 120 L106 140" stroke="#fff" stroke-width="1.8"/><circle cx="94" cy="141" r="1.6" fill="#fff"/><circle cx="106" cy="141" r="1.6" fill="#fff"/>' +
            (L.hoodieText ? '<text x="100" y="160" font-size="9" text-anchor="middle" font-weight="900" fill="' + ac + '" font-family="Nunito,sans-serif">' + L.hoodieText + "</text>" : "");
          break;
        }
        case "overalls": {
          const sc = L.shirtColor || "#fff";
          torso += band(100, 160, sc) + busty(shade(sc, -0.35)) + hipBand + '<path d="M86 136 L114 136 L116 162 L84 162Z" fill="' + oc + '"/><path d="M87 137 L' + lpx(K.S - 5) + " 120 M113 137 L" + rpx(K.S - 5) + ' 120" stroke="' + oc + '" stroke-width="4"/><circle cx="88" cy="139" r="2" fill="#ffd60a"/><circle cx="112" cy="139" r="2" fill="#ffd60a"/><rect x="94" y="144" width="12" height="9" rx="2" fill="' + ocD + '"/>';
          break;
        }
        case "jacket": {
          const sc = L.shirtColor || "#fff", jc = L.jacketColor || "#1d1d24";
          torso += hipBand + band(100, 160, sc) + scoop + busty(shade(sc, -0.35)) + heartPrint +
            mir('<path d="M' + lpx(K.S + 1.5) + " 121 L" + lpx(7) + " 123 L" + lpx(9) + " 162 L" + lpx(Math.max(K.W, K.H * 0.9) + 2) + " 162 L" + lpx(K.W + 1.5) + " 150 L" + lpx(K.Bw + 1.5) + ' 133Z" fill="' + jc + '"/><path d="M' + lpx(7) + " 123 L" + lpx(14) + " 134 L" + lpx(8.5) + ' 138" stroke="' + shade(jc, 0.3) + '" stroke-width="1.8" fill="none"/>');
          break;
        }
        case "tee":
          torso += band(100, 156, oc) + patBand(100, 156) + scoop + busty() + heartPrint;
          if (legal) {
            const sc = L.skirtColor || ocD, hw = Math.max(K.H + 9, K.W + 8);
            torso += skirt(192, 9, false, sc) + '<g clip-path="url(#' + uid + 'k)">' + [-0.66, -0.33, 0, 0.33, 0.66].map((t) => '<path d="M' + r1(100 + t * K.W) + " 151 L" + r1(100 + t * hw) + ' 200" stroke="' + shade(sc, -0.3) + '" stroke-width="1.3"/>').join("") + "</g>";
          }
          break;
        default:
          if (body === "mimic") torso += skinT + band(100, 150, oc) + busty();
          else torso += band(100, 166, oc) + busty();
      }
      if (ex.has("ribs")) torso += '<path d="M86 140 Q100 144 114 140 M86 147 Q100 151 114 147" stroke="#5a5a66" stroke-width="2.2" fill="none" opacity=".55"/>';
      // neck jewelry
      if (ex.has("choker")) torso += '<path d="M92 112 Q100 117 108 112" stroke="#1d1d24" stroke-width="4" fill="none"/><path d="M100 121 C97 118 98 116 100 117.5 C102 116 103 118 100 121Z" fill="#ff3d7f"/>';
      if (ex.has("necklace")) torso += '<path d="M90 116 Q100 128 110 116" stroke="#ffd60a" stroke-width="1.6" fill="none"/><path d="M100 123 L102.5 127 L100 131 L97.5 127Z" fill="#c77dff"/>';
      if (ex.has("pearls")) torso += [[90, 118], [92, 122], [95, 125], [100, 126.5], [105, 125], [108, 122], [110, 118]].map((q) => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="2.3" fill="#fffbe6" stroke="#e9e4d0" stroke-width=".6"/>').join("");
      if (ex.has("bowtie")) torso += '<path d="M100 120 L90 114 L90 126Z M100 120 L110 114 L110 126Z" fill="' + (L.accent || "#e63946") + '"/><circle cx="100" cy="120" r="2.6" fill="' + shade(L.accent || "#e63946", -0.3) + '"/>';
      if (ex.has("bandana")) torso += '<path d="M86 116 L114 116 L100 134Z" fill="#e63946"/><g fill="#fff"><circle cx="96" cy="121" r="1.2"/><circle cx="104" cy="121" r="1.2"/><circle cx="100" cy="128" r="1.2"/></g>';
      if (ex.has("towel")) torso += '<g transform="translate(' + r1(K.S - 21) + ' 0)"><path d="M108 118 Q122 112 128 120 L131 156 L121 158 L119 126 Q113 122 108 124Z" fill="#fff" stroke="#dee2e6" stroke-width="1"/><path d="M120 146 L130 145 M120 150 L131 149" stroke="' + (L.accent || "#4cc9f0") + '" stroke-width="2"/></g>';
    }

    /* ----- ARMS ----- */
    const aw = body === "slime" ? 13 : B.aw;
    arms += '<path d="' + P.la + '" stroke="' + sk + '" stroke-width="' + aw + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="' + P.ra + '" stroke="' + sk + '" stroke-width="' + aw + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    if (P.bicep) arms += '<circle cx="' + P.bicep[0] + '" cy="' + P.bicep[1] + '" r="' + (aw * 0.72) + '" fill="' + sk + '"/><path d="M' + (P.bicep[0] - 4) + " " + (P.bicep[1] + 2) + " Q" + P.bicep[0] + " " + (P.bicep[1] - 4) + " " + (P.bicep[0] + 4) + " " + (P.bicep[1] + 2) + '" stroke="' + shade(sk, -0.28) + '" stroke-width="1.2" fill="none"/>';
    const longSleeve = O === "hoodie" || O === "track" || O === "jacket" || O === "cardigan" || O === "suit";
    if (body !== "slime" && longSleeve) {
      const sc = O === "jacket" ? L.jacketColor || "#1d1d24" : O === "cardigan" ? L.cardiColor || "#e9c46a" : O === "suit" ? oc : oc;
      arms += '<path d="' + P.la + '" stroke="' + sc + '" stroke-width="' + (aw + 3) + '" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="44 200"/><path d="' + P.ra + '" stroke="' + sc + '" stroke-width="' + (aw + 3) + '" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="44 200"/>';
      if (O === "track") arms += '<path d="' + P.la + '" stroke="#fff" stroke-width="2" fill="none" stroke-dasharray="44 200"/><path d="' + P.ra + '" stroke="#fff" stroke-width="2" fill="none" stroke-dasharray="44 200"/>';
    } else if (body !== "slime" && O !== "crop" && O !== "shell" && O !== "none" && O !== "sport" && O !== "overalls") {
      if (O === "robe") arms += mir('<g transform="translate(' + r1(K.sl - 82) + ' 0)"><path d="M76 120 Q64 140 60 160 L76 162 Q80 140 86 126Z" fill="' + oc + '"/></g>');
      else if (O === "armor") arms += mir('<ellipse cx="' + r1(K.sl - 4) + '" cy="123" rx="11" ry="9" fill="' + ocL + '" stroke="' + ocD + '" stroke-width="2"/>');
      else arms += mir('<ellipse cx="' + r1(K.sl - 2) + '" cy="124" rx="9" ry="8" fill="' + oc + '"/>');
    }
    if (ex.has("tattooarm")) arms += '<path transform="translate(' + r1(K.sl - 82) + ' 0)" d="M73 141 C70 138 71 135 73.5 136.5 C76 135 77 138 73 141Z" fill="#e63946" opacity=".85"/>';

    /* ----- HANDS + HELD ITEM (global coords) ----- */
    const lhG = g.bg(P.lh[0], P.lh[1]), rhG = g.bg(P.rh[0], P.rh[1]);
    const hr = (aw / 10) * 6.5;
    let hands = '<circle cx="' + lhG[0] + '" cy="' + lhG[1] + '" r="' + hr + '" fill="' + sk + '"/><circle cx="' + rhG[0] + '" cy="' + rhG[1] + '" r="' + hr + '" fill="' + sk + '"/>';
    if (P.v) hands += '<path d="M' + rhG[0] + " " + rhG[1] + " l-3 -11 M" + rhG[0] + " " + rhG[1] + ' l3 -11" stroke="' + sk + '" stroke-width="3.2" stroke-linecap="round"/>';
    if (P.finger) hands += '<path d="M' + rhG[0] + " " + rhG[1] + ' l0 -12" stroke="' + sk + '" stroke-width="3.4" stroke-linecap="round"/><text x="' + (rhG[0] + 6) + '" y="' + (rhG[1] - 12) + '" font-size="12" font-weight="900" fill="#ffd60a" stroke="#2a1b2e" stroke-width=".8">!</text>';
    if (P.kiss && mood === "flirty") hands += '<path d="M' + (rhG[0] + 14) + " " + (rhG[1] - 6) + ' c-3 -3 -1 -6 1.5 -4 c2.5 -2 4.5 1 1.5 4 l-1.5 1.6z" fill="#ff3d7f" class="pulse"/>';
    if (ex.has("sweatband") || ex.has("scrunchie")) hands += '<circle cx="' + lhG[0] + '" cy="' + (lhG[1] - 4) + '" r="' + (hr * 0.85) + '" fill="none" stroke="' + (L.accent || "#ff5c8a") + '" stroke-width="3"/>';
    if (L.hold && HOLD[L.hold] && P.side) {
      const at = P.side === "both" ? [r1((lhG[0] + rhG[0]) / 2), r1((lhG[1] + rhG[1]) / 2 - 2)] : P.side === "r" ? rhG : lhG;
      held = '<g transform="translate(' + at[0] + " " + at[1] + ')">' + HOLD[L.hold] + "</g>";
    }

    /* ----- HEAD ----- */
    headS += earsSide(L.ears, sk, skD, tc);
    const wide = L.ears === "pointy" || L.nose === "snout" ? 33 : 30;
    headS += '<ellipse cx="100" cy="78" rx="' + wide + '" ry="32" fill="' + sk + '"/><ellipse cx="100" cy="100" rx="' + (wide - 8) + '" ry="8" fill="' + skD + '" opacity=".18"/>';
    if (body === "slime") headS += '<ellipse cx="86" cy="62" rx="8" ry="5" fill="#fff" opacity=".35"/>';
    if (ex.has("scarf")) torso += '<path d="M84 110 Q100 120 116 110 L118 120 Q100 130 82 120Z" fill="' + (L.accent || "#e63946") + '"/><path d="M110 118 L116 140 L106 138Z" fill="' + (L.accent || "#e63946") + '"/>';

    /* ----- FACE ----- */
    if (L.shadow && mood !== "hurt" && mood !== "dizzy") face += '<ellipse cx="87" cy="76" rx="8" ry="4" fill="' + L.shadow + '" opacity=".45"/><ellipse cx="113" cy="76" rx="8" ry="4" fill="' + L.shadow + '" opacity=".45"/>';
    face += eyes(L, mood);
    if (L.liner && (mood === "neutral" || mood === "hostile" || mood === "friendly") && (L.eyes === "big" || L.eyes === "lashes" || L.eyes === "slit")) face += '<path d="M80 77 Q88 71 95 76 L97 73 M120 77 Q112 71 105 76 L103 73" stroke="' + INK + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    face += brows(mood, L.eyes, shade(hc0 === "none" ? "#3d2b1f" : hc0, -0.35));
    face += nose(L.nose, sk);
    face += mouth(L.mouth, mood, L.lip, P.kiss);
    if (mood === "smitten" || mood === "friendly" || mood === "flirty" || ex.has("blush")) face += '<ellipse cx="79" cy="93" rx="6.5" ry="3.5" fill="#ff5c8a" opacity=".45"/><ellipse cx="121" cy="93" rx="6.5" ry="3.5" fill="#ff5c8a" opacity=".45"/>';
    if (ex.has("freckles")) face += '<g fill="' + shade(sk, -0.35) + '"><circle cx="80" cy="90" r="1.2"/><circle cx="84" cy="93" r="1.2"/><circle cx="78" cy="94" r="1"/><circle cx="120" cy="90" r="1.2"/><circle cx="116" cy="93" r="1.2"/><circle cx="122" cy="94" r="1"/></g>';
    if (ex.has("stickers")) face += '<path d="M82 99 c-3 -3 -1 -6 1.5 -4 c2.5 -2 4.5 1 1.5 4 l-1.5 1.6z" fill="#ff3d7f"/><path d="M119 94 l1.2 2.6 l2.8 .2 l-2.1 1.9 l.7 2.8 l-2.6 -1.5 l-2.6 1.5 l.7 -2.8 l-2.1 -1.9 l2.8 -.2z" fill="#ffd60a"/>';
    if (ex.has("mole")) face += '<circle cx="111" cy="97" r="1.6" fill="#2a1b2e"/>';
    if (ex.has("stitches")) face += '<path d="M112 66 L126 80 M114 72 L118 68 M118 76 L122 72 M122 80 L126 76" stroke="#3d2b1f" stroke-width="1.6" fill="none"/>';
    if (ex.has("scar")) face += '<path d="M106 70 L118 92" stroke="' + shade(sk, -0.35) + '" stroke-width="2.4"/>';
    if (ex.has("bandaid")) face += '<g transform="rotate(-20 82 96)"><rect x="74" y="92" width="16" height="7" rx="3" fill="#f6d5a8"/><circle cx="80" cy="95.5" r=".8" fill="#c9a27a"/><circle cx="84" cy="95.5" r=".8" fill="#c9a27a"/></g>';
    if (ex.has("nosering")) face += '<circle cx="100" cy="95" r="3" fill="none" stroke="#ffd60a" stroke-width="1.6"/>';
    if (ex.has("tattoo")) face += '<path d="M120 98 l2 -4 l2 4 l-4 -2.5 h4z" fill="#2a1b2e"/>';
    if (ex.has("earrings")) face += '<circle cx="70" cy="94" r="3.4" fill="none" stroke="#ffd60a" stroke-width="1.8"/><circle cx="130" cy="94" r="3.4" fill="none" stroke="#ffd60a" stroke-width="1.8"/>';
    if (ex.has("piercings")) face += '<circle cx="118" cy="68" r="1.6" fill="#ced4da"/><circle cx="121" cy="70" r="1.6" fill="#ced4da"/><circle cx="69" cy="86" r="1.5" fill="#ced4da"/><circle cx="131" cy="86" r="1.5" fill="#ced4da"/>';
    if (L.laser && mood !== "smitten" && mood !== "hurt" && mood !== "dizzy") face += '<path d="M88 82 L20 60 M112 82 L180 60" stroke="#ff2d55" stroke-width="4" opacity=".75" class="pulse"/><path d="M88 82 L20 60 M112 82 L180 60" stroke="#fff" stroke-width="1.2" opacity=".9"/>';

    /* ----- FRONT HAIR + HEADWEAR ----- */
    fhair += hairFront(L.style, hc, hcD, sk);
    if (L.streak && L.style !== "none" && L.style !== "mohawk") fhair += '<path d="M106 42 Q116 50 116 60 Q110 62 104 66 Q106 54 100 44Z" fill="' + L.streak + '"/>';
    if (L.style === "braid") fhair += '<g fill="' + hc + '" stroke="' + hcD + '" stroke-width="1.5"><ellipse cx="126" cy="106" rx="8" ry="10"/><ellipse cx="128" cy="124" rx="8" ry="10"/><ellipse cx="129" cy="142" rx="7" ry="9"/><ellipse cx="130" cy="158" rx="6" ry="8"/></g><circle cx="130" cy="168" r="4" fill="' + ac + '"/>';
    fhair += earsTop(L.ears, hc0, sk);
    top += headwear(L, ex, hc, hcD, oc, ac, sk);

    /* ----- SPARKLES + HEARTS (global) ----- */
    if (ex.has("sparkles") && mood !== "hostile") {
      [[30, 40, 1], [168, 70, 0.8], [40, 150, 0.7], [172, 170, 1], [150, 10, 0.6]].forEach((s, i) => {
        aura += '<path transform="translate(' + s[0] + " " + s[1] + ") scale(" + s[2] + ')" d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2Z" fill="' + ["#ffd60a", "#ff8fc7", "#fff"][i % 3] + '" class="twinkle" style="animation-delay:' + i * 0.4 + 's"/>';
      });
    }
    let hearts = "";
    if (mood === "smitten") {
      const hy = g.hg(100, 30)[1];
      [[60, hy, 1], [140, hy + 8, 0.8], [100, hy - 18, 1.2]].forEach((h, i) => {
        hearts += '<path transform="translate(' + h[0] + " " + r1(h[1]) + ") scale(" + h[2] + ')" d="M0 6 C-10 -2 -6 -10 0 -5 C6 -10 10 -2 0 6Z" fill="#ff3d7f" class="pulse" style="animation-delay:' + i * 0.3 + 's"/>';
      });
    }

    const bodyG = (s) => (s ? '<g transform="' + g.body + '">' + s + "</g>" : "");
    const headG = (s) => (s ? '<g transform="' + g.head + '">' + s + "</g>" : "");
    let core = aura + bodyG(backBody) + headG(backHead) + bodyG(lower + neck + torso + arms) + held + hands + headG(headS + face + fhair + top) + hearts;
    if (defs) core = "<defs>" + defs + "</defs>" + core;
    if (body === "ghost" || body === "slime") core = '<g opacity="' + (body === "ghost" ? 0.9 : 0.95) + '">' + core + "</g>";
    const s = opts.portrait ? 1 : L.scale || 1;
    const lift = !opts.portrait && body === "float" ? -46 : 0;
    const floaty = body === "ghost" || body === "float";
    let out = "";
    if (opts.elite) out += '<ellipse cx="100" cy="120" rx="96" ry="130" fill="#ffd60a" opacity=".16"/>';
    out += '<g transform="translate(100 236) scale(' + s + ") translate(-100 " + (-236 + lift) + ')">';
    out += '<g class="' + (opts.noAnim ? "" : floaty ? "floaty" : "bob") + (mood === "hurt" ? " hurt" : "") + '">' + core + "</g></g>";
    return out;
  };

  function hairBack(st, hc, hcD, sk) {
    switch (st) {
      case "long": return '<path d="M68 74 Q66 34 100 32 Q134 34 132 74 L140 154 Q120 162 100 158 Q80 162 60 154Z" fill="' + hc + '"/><path d="M128 80 L136 150 Q124 156 116 154Z" fill="' + hcD + '" opacity=".35"/>';
      case "bob": return '<path d="M66 78 Q64 36 100 34 Q136 36 134 78 L138 112 Q118 118 100 114 Q82 118 62 112Z" fill="' + hc + '"/>';
      case "pony": case "highpony": return '<path d="M68 76 Q66 38 100 36 Q134 38 132 76 L132 94 L68 94Z" fill="' + hc + '"/>' + (st === "highpony" ? '<path d="M110 30 Q150 10 158 60 Q160 100 148 130 Q144 90 126 50Z" fill="' + hc + '"/><circle cx="114" cy="32" r="6" fill="#ff5c8a"/>' : '<path d="M124 46 Q166 50 160 110 Q154 136 144 148 Q148 110 126 80Z" fill="' + hc + '"/><circle cx="128" cy="48" r="5" fill="#ff5c8a"/>');
      case "twin": return '<path d="M68 76 Q66 38 100 36 Q134 38 132 76 L132 96 L68 96Z" fill="' + hc + '"/>' + mir('<path d="M70 56 Q34 66 36 122 Q38 152 52 166 Q48 120 74 86Z" fill="' + hc + '"/><circle cx="68" cy="56" r="5" fill="#ff5c8a"/>');
      case "drills": return '<path d="M68 76 Q66 38 100 36 Q134 38 132 76 L132 96 L68 96Z" fill="' + hc + '"/>' + mir('<g fill="' + hc + '" stroke="' + hcD + '" stroke-width="1.5"><ellipse cx="58" cy="78" rx="12" ry="9"/><ellipse cx="56" cy="94" rx="11" ry="9"/><ellipse cx="55" cy="109" rx="10" ry="8"/><ellipse cx="55" cy="122" rx="8" ry="7"/><ellipse cx="56" cy="133" rx="6" ry="5"/></g><path d="M64 58 L58 52 L58 62Z" fill="#ff5c8a"/>');
      case "spacebuns": return '<path d="M68 76 Q66 38 100 36 Q134 38 132 76 L132 96 L68 96Z" fill="' + hc + '"/>' + mir('<circle cx="72" cy="40" r="15" fill="' + hc + '"/><path d="M62 36 Q72 30 80 38" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/>');
      case "bun": return '<path d="M68 76 Q66 38 100 36 Q134 38 132 76 L132 98 L68 98Z" fill="' + hc + '"/><circle cx="100" cy="30" r="17" fill="' + hc + '"/><path d="M84 18 L118 34" stroke="#7f5539" stroke-width="2.5"/>';
      case "braid": return '<path d="M68 76 Q66 38 100 36 Q134 38 132 76 L132 96 L68 96Z" fill="' + hc + '"/>';
      case "short": return '<path d="M68 76 Q66 40 100 38 Q134 40 132 76 L132 90 Q100 94 68 90Z" fill="' + hc + '"/>';
      case "wolf": return '<path d="M64 96 L60 74 Q62 36 100 34 Q138 36 140 74 L136 96 L142 116 L128 108 L124 122 L112 110 L100 120 L88 110 L76 122 L72 108 L58 116Z" fill="' + hc + '"/>';
      case "curly": return '<g fill="' + hc + '">' + [[66, 60], [80, 44], [100, 38], [120, 44], [134, 60], [62, 82], [138, 82], [64, 104], [136, 104], [70, 124], [130, 124], [84, 134], [116, 134]].map((q) => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="14"/>').join("") + "</g>";
      case "wild": return '<g fill="' + hc + '"><circle cx="70" cy="58" r="22"/><circle cx="100" cy="40" r="26"/><circle cx="130" cy="58" r="22"/><circle cx="62" cy="92" r="19"/><circle cx="138" cy="92" r="19"/><circle cx="68" cy="122" r="16"/><circle cx="132" cy="122" r="16"/><circle cx="100" cy="64" r="30"/></g>';
      case "messy": return '<path d="M62 96 L52 74 L64 68 L56 46 L74 48 L76 28 L92 38 L100 20 L108 38 L124 28 L126 48 L144 46 L136 68 L148 74 L138 96Z" fill="' + hc + '"/>';
      case "drip": return '<path d="M66 80 Q64 36 100 34 Q136 36 134 80 L136 108 Q132 120 128 108 Q122 118 116 110 L84 110 Q78 122 72 110 Q66 118 64 106Z" fill="' + hc + '" opacity=".95"/>';
      case "leaf": return '<g fill="' + hc + '"><ellipse cx="66" cy="70" rx="14" ry="26" transform="rotate(-30 66 70)"/><ellipse cx="134" cy="70" rx="14" ry="26" transform="rotate(30 134 70)"/><ellipse cx="100" cy="40" rx="30" ry="20"/><ellipse cx="62" cy="108" rx="12" ry="24" transform="rotate(-10 62 108)"/><ellipse cx="138" cy="108" rx="12" ry="24" transform="rotate(10 138 108)"/></g>';
      default: return "";
    }
  }
  function hairFront(st, hc, hcD, sk) {
    const hl = '<path d="M80 52 Q92 44 106 46" stroke="#fff" stroke-width="3" fill="none" opacity=".3" stroke-linecap="round"/>';
    switch (st) {
      case "long": case "bob": case "twin": case "pony": case "highpony": case "bun": case "braid": case "short": case "drills": case "spacebuns":
        return '<path d="M68 80 Q64 40 100 38 Q136 40 132 80 Q128 62 116 58 Q114 68 104 68 Q100 56 90 60 Q84 68 74 64 Q70 70 68 80Z" fill="' + hc + '"/>' + hl;
      case "wolf":
        return '<path d="M66 82 Q64 40 100 38 Q136 40 134 82 L128 70 L124 78 L118 62 L110 72 L104 58 L96 72 L90 60 L84 74 L78 64 L72 76Z" fill="' + hc + '"/>' + hl;
      case "curly":
        return '<g fill="' + hc + '"><circle cx="76" cy="58" r="10"/><circle cx="90" cy="50" r="10"/><circle cx="104" cy="49" r="10"/><circle cx="118" cy="54" r="10"/><circle cx="128" cy="64" r="8"/><circle cx="70" cy="68" r="7"/></g>' + hl;
      case "wild":
        return '<g fill="' + hc + '"><circle cx="78" cy="56" r="12"/><circle cx="96" cy="50" r="13"/><circle cx="114" cy="52" r="12"/><circle cx="126" cy="62" r="9"/><circle cx="72" cy="66" r="8"/></g>' + hl;
      case "messy":
        return '<path d="M68 78 L70 54 L80 60 L84 44 L94 56 L100 42 L106 56 L116 44 L120 60 L130 54 L132 78 Q124 64 112 66 L100 60 L88 66 Q76 64 68 78Z" fill="' + hc + '"/>';
      case "mohawk":
        return '<path d="M70 70 Q72 50 100 46 Q128 50 130 70" stroke="' + shade(sk, -0.25) + '" stroke-width="5" fill="none" opacity=".5"/><path d="M90 52 Q92 6 100 0 Q108 6 110 52 Q100 46 90 52Z" fill="' + hc + '"/>';
      case "drip":
        return '<path d="M70 74 Q68 42 100 40 Q132 42 130 74 Q124 60 110 60 Q108 72 102 74 Q100 82 96 74 Q94 62 84 62 Q76 64 70 74Z" fill="' + hc + '" opacity=".95"/><ellipse cx="84" cy="50" rx="6" ry="3" fill="#fff" opacity=".4"/>';
      case "leaf":
        return '<g fill="' + shade(hc.indexOf("url") === 0 ? "#6a994e" : hc, 0.12) + '"><ellipse cx="80" cy="56" rx="10" ry="18" transform="rotate(50 80 56)"/><ellipse cx="100" cy="50" rx="10" ry="18" transform="rotate(90 100 50)"/><ellipse cx="120" cy="56" rx="10" ry="18" transform="rotate(-50 120 56)"/></g>';
      default: return "";
    }
  }
  function earsSide(t, sk, skD, tc) {
    switch (t) {
      case "elf": return mir('<path d="M74 76 L48 60 L74 92Z" fill="' + sk + '"/><path d="M71 78 L56 68 L72 87Z" fill="' + skD + '"/>');
      case "goblin": return mir('<path d="M74 72 L30 54 L74 94Z" fill="' + sk + '"/><path d="M70 76 L42 62 L72 88Z" fill="' + skD + '"/>');
      case "pointy": return mir('<path d="M72 78 L52 68 L72 92Z" fill="' + sk + '"/><path d="M70 80 L58 73 L71 88Z" fill="' + skD + '"/>');
      case "human": return mir('<ellipse cx="70" cy="84" rx="5" ry="8" fill="' + sk + '"/>');
      case "fin": return mir('<path d="M72 80 L48 66 L54 80 L46 92 L72 92Z" fill="' + shade(tc, 0.15) + '"/>');
      case "cow": return mir('<ellipse cx="62" cy="66" rx="15" ry="6" transform="rotate(-22 62 66)" fill="' + sk + '"/><ellipse cx="62" cy="66" rx="9" ry="3" transform="rotate(-22 62 66)" fill="#f4a3b6"/>');
      default: return "";
    }
  }
  function earsTop(t, hc, sk) {
    switch (t) {
      case "wolf": return mir('<path d="M70 60 L72 24 L94 48Z" fill="' + hc + '"/><path d="M75 52 L76 34 L88 48Z" fill="#f4a3b6"/>');
      case "fox": return mir('<path d="M68 60 L70 16 L96 46Z" fill="' + hc + '"/><path d="M74 52 L74 28 L88 46Z" fill="#fff8f0"/>');
      case "cat": return mir('<path d="M70 58 L74 28 L94 48Z" fill="' + hc + '"/><path d="M76 52 L78 36 L88 48Z" fill="#f4a3b6"/>');
      case "mouse": return mir('<circle cx="70" cy="48" r="17" fill="' + mix(hc, "#cccccc", 0.3) + '"/><circle cx="70" cy="48" r="10" fill="#f4a3b6"/>');
      default: return "";
    }
  }
  function eyes(L, mood) {
    const t = L.eyes, ec = L.laser ? "#ff2d55" : L.eyeColor || "#3d2b1f";
    const heart = (x, y, s) => '<path d="M' + x + " " + (y + 3 * s) + " C" + (x - 7 * s) + " " + (y - 3 * s) + " " + (x - 3 * s) + " " + (y - 8 * s) + " " + x + " " + (y - 4 * s) + " C" + (x + 3 * s) + " " + (y - 8 * s) + " " + (x + 7 * s) + " " + (y - 3 * s) + " " + x + " " + (y + 3 * s) + 'Z" fill="#ff3d7f"/>';
    const closed = (x, y) => '<path d="M' + (x - 6.5) + " " + (y + 2) + " Q" + x + " " + (y - 6) + " " + (x + 6.5) + " " + (y + 2) + '" stroke="' + INK + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    if (mood === "smitten" && t !== "hollow" && t !== "many") {
      if (t === "cyclops") return heart(100, 80, 1.8);
      return heart(88, 83, 1) + heart(112, 83, 1);
    }
    if (mood === "hurt") {
      if (t === "cyclops") return '<path d="M90 72 L104 80 L90 88" stroke="' + INK + '" stroke-width="3" fill="none"/>';
      return '<path d="M82 78 L92 83 L82 88 M118 78 L108 83 L118 88" stroke="' + INK + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    }
    if (mood === "dizzy") return '<path d="M83 78 L93 88 M93 78 L83 88 M107 78 L117 88 M117 78 L107 88" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>';
    const one = (x, y) => {
      switch (t) {
        case "dot": return '<ellipse cx="' + x + '" cy="' + (y + 1) + '" rx="3.2" ry="4.2" fill="' + INK + '"/><circle cx="' + (x + 1) + '" cy="' + (y - 1) + '" r="1" fill="#fff"/>';
        case "sleepy": return '<path d="M' + (x - 6) + " " + y + " Q" + x + " " + (y + 7) + " " + (x + 6) + " " + y + 'Z" fill="' + ec + '"/><path d="M' + (x - 7) + " " + y + " L" + (x + 7) + " " + y + '" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>';
        case "glow": return '<ellipse cx="' + x + '" cy="' + y + '" rx="8" ry="6" fill="' + ec + '" opacity=".3"/><ellipse cx="' + x + '" cy="' + y + '" rx="6" ry="4.5" fill="' + ec + '"/><ellipse cx="' + x + '" cy="' + y + '" rx="2.5" ry="1.6" fill="#fff" opacity=".85"/>';
        case "slit": return '<ellipse cx="' + x + '" cy="' + y + '" rx="6.5" ry="7.5" fill="#fff"/><ellipse cx="' + x + '" cy="' + (y + 0.5) + '" rx="5" ry="6.5" fill="' + ec + '"/><ellipse cx="' + x + '" cy="' + (y + 0.5) + '" rx="1.3" ry="5.5" fill="' + INK + '"/><circle cx="' + (x + 2) + '" cy="' + (y - 3) + '" r="1.4" fill="#fff"/>';
        case "hollow": return '<ellipse cx="' + x + '" cy="' + y + '" rx="7.5" ry="8.5" fill="' + INK + '"/><circle cx="' + x + '" cy="' + (y + 1) + '" r="2.2" fill="' + ec + '"/>';
        case "star": return '<ellipse cx="' + x + '" cy="' + y + '" rx="6.5" ry="8" fill="#fff"/><ellipse cx="' + (x + 0.5) + '" cy="' + (y + 1) + '" rx="4.6" ry="6" fill="' + ec + '"/><path d="M' + x + " " + (y - 3) + " l1.3 2.8 l3 .3 l-2.3 2 l.8 3 l-2.8 -1.6 l-2.8 1.6 l.8 -3 l-2.3 -2 l3 -.3z" + '" fill="#fff"/>';
        case "lashes":
        default:
          return '<ellipse cx="' + x + '" cy="' + y + '" rx="6.5" ry="8" fill="#fff"/><ellipse cx="' + (x + 0.5) + '" cy="' + (y + 1) + '" rx="4.6" ry="6" fill="' + ec + '"/><circle cx="' + (x + 0.5) + '" cy="' + (y + 2) + '" r="2.4" fill="' + INK + '"/><circle cx="' + (x + 2.2) + '" cy="' + (y - 2) + '" r="1.7" fill="#fff"/>' +
            (t === "lashes" ? '<path d="M' + (x - 7) + " " + (y - 5) + " Q" + x + " " + (y - 10) + " " + (x + 7) + " " + (y - 5) + '" stroke="' + INK + '" stroke-width="2.4" fill="none"/>' : "");
      }
    };
    if (t === "cyclops") {
      if (mood === "flirty") return '<path d="M88 80 Q100 70 112 80" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M87 76 L84 71 M100 72 L100 66 M113 76 L116 71" stroke="' + INK + '" stroke-width="2"/>';
      return '<ellipse cx="100" cy="78" rx="13" ry="14" fill="#fff"/><ellipse cx="100" cy="80" rx="9" ry="10" fill="' + ec + '"/><circle cx="100" cy="81" r="4.2" fill="' + INK + '"/><circle cx="104" cy="75" r="2.6" fill="#fff"/>';
    }
    if (t === "many") {
      let s = "";
      [[87, 84, 3.4], [113, 84, 3.4], [91, 75, 2.6], [109, 75, 2.6], [80, 77, 2], [120, 77, 2]].forEach((e) => {
        s += '<circle cx="' + e[0] + '" cy="' + e[1] + '" r="' + e[2] + '" fill="' + (mood === "smitten" ? "#ff3d7f" : ec) + '"/><circle cx="' + (e[0] + 0.8) + '" cy="' + (e[1] - 0.8) + '" r="' + e[2] * 0.35 + '" fill="#fff"/>';
      });
      return s;
    }
    if (t !== "hollow" && t !== "glow") {
      if (mood === "flirty") return closed(88, 83) + '<path d="M80 80 L77 77" stroke="' + INK + '" stroke-width="2"/>' + one(112, 82);
      if (mood === "friendly" && L.happy) return closed(88, 83) + closed(112, 83);
    }
    return one(88, 82) + one(112, 82);
  }
  function brows(mood, t, c) {
    if (t === "cyclops") {
      if (mood === "hostile") return '<path d="M86 60 L100 66 L114 60" stroke="' + c + '" stroke-width="3" fill="none"/>';
      return '<path d="M88 61 Q100 56 112 61" stroke="' + c + '" stroke-width="2.6" fill="none"/>';
    }
    if (t === "hollow" || t === "many") return "";
    if (mood === "hostile") return '<path d="M80 70 L95 76 M120 70 L105 76" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>';
    if (mood === "flirty") return '<path d="M81 72 Q88 70 95 72 M119 68 Q112 63 105 67" stroke="' + c + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    if (mood === "smitten" || mood === "friendly") return '<path d="M81 70 Q88 65 95 69 M119 70 Q112 65 105 69" stroke="' + c + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    if (mood === "hurt") return '<path d="M81 72 L95 70 M119 72 L105 70" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/>';
    return '<path d="M81 71 Q88 68 95 71 M119 71 Q112 68 105 71" stroke="' + c + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  }
  function nose(t, sk) {
    const d = shade(sk, -0.28);
    switch (t) {
      case "long": return '<path d="M99 84 Q110 94 114 98 Q106 100 99 96Z" fill="' + shade(sk, -0.1) + '" stroke="' + d + '" stroke-width="1"/>';
      case "snout": return '<ellipse cx="100" cy="92" rx="7" ry="4.5" fill="' + shade(sk, -0.08) + '"/><circle cx="97" cy="92" r="1.4" fill="' + d + '"/><circle cx="103" cy="92" r="1.4" fill="' + d + '"/>';
      case "big": return '<ellipse cx="100" cy="91" rx="7.5" ry="6.5" fill="' + shade(sk, -0.1) + '"/>';
      case "dot": return '<path d="M98 90 Q100 92.5 102 90" stroke="' + d + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
      default: return "";
    }
  }
  function mouth(t, mood, lip, kiss) {
    const m = lip || "#6b1f2a";
    const soft = t === "smile" || t === "open" || t === "flat" || t === "blep" || t === "smirk" || t === "lips" || t === "pout" || t === "cat" || t === "yawn";
    if (mood === "hostile" && soft) return '<path d="M91 103 L95 99 L99 103 L103 99 L107 103 L109 101" stroke="#6b1f2a" stroke-width="2.2" fill="none" stroke-linejoin="round"/>';
    if ((mood === "smitten" || mood === "hurt") && soft) return '<path d="M92 98 Q100 110 108 98Z" fill="#6b1f2a"/><path d="M96 104 Q100 108 104 104" fill="#ff7aa2"/>';
    if (mood === "flirty" && soft) return kiss ? '<path d="M97 100 C94 97 95 95 97.5 96.5 C99 95 100 96.5 100 98 C100 96.5 101 95 102.5 96.5 C105 95 106 97 103 100 Q100 103 97 100Z" fill="' + (lip || "#e63946") + '"/>' : '<path d="M92 101 Q102 105 110 96" stroke="' + m + '" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M106 100 Q108 104 110 99" fill="#ff7aa2"/>';
    const frown = mood === "hostile";
    switch (t) {
      case "grin": return '<path d="M88 97 Q100 112 112 97Z" fill="#6b1f2a"/><path d="M90 98 L110 98 L108.5 101 L91.5 101Z" fill="#fff"/>';
      case "smirk": return '<path d="M92 101 Q102 104 110 96" stroke="' + m + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      case "open": return '<ellipse cx="100" cy="101" rx="6" ry="5" fill="#6b1f2a"/><ellipse cx="100" cy="104" rx="3.5" ry="1.8" fill="#ff7aa2"/>';
      case "yawn": return '<ellipse cx="100" cy="102" rx="5" ry="7" fill="#6b1f2a"/><ellipse cx="100" cy="106" rx="3" ry="2" fill="#ff7aa2"/>';
      case "flat": return '<path d="M93 101 L107 101" stroke="' + m + '" stroke-width="2.4" stroke-linecap="round"/>';
      case "pout": return '<path d="M94 102 Q100 98 106 102" stroke="' + m + '" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="100" cy="103" rx="3" ry="1.6" fill="' + (lip || "#ff7aa2") + '" opacity=".7"/>';
      case "cat": return '<path d="M92 99 Q96 104 100 99 Q104 104 108 99" stroke="' + m + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
      case "fangs": return '<path d="M92 ' + (frown ? 102 : 99) + " Q100 " + (frown ? 97 : 106) + " 108 " + (frown ? 102 : 99) + '" stroke="' + m + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M94 100 L96 107 L98 100.5Z M102 100.5 L104 107 L106 100Z" fill="#fff"/>';
      case "tusks": return '<path d="M89 ' + (frown ? 103 : 100) + " Q100 " + (frown ? 98 : 106) + " 111 " + (frown ? 103 : 100) + '" stroke="#6b1f2a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M89 102 L85 88 L94 100Z M111 102 L115 88 L106 100Z" fill="#fff8e1" stroke="#d8c9a0" stroke-width="1"/>';
      case "blep": return '<path d="M92 99 Q100 105 108 99" stroke="' + m + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M98 102 Q100 110 104 102Z" fill="#ff7aa2"/>';
      case "teeth": return '<rect x="89" y="96" width="22" height="8" rx="2" fill="#fff" stroke="' + INK + '" stroke-width="1.4"/><path d="M94.5 96 L94.5 104 M100 96 L100 104 M105.5 96 L105.5 104" stroke="' + INK + '" stroke-width="1.2"/>';
      case "lips": return '<path d="M92 100 Q96 96.5 100 98.5 Q104 96.5 108 100 Q100 106 92 100Z" fill="' + (lip || "#c9184a") + '"/>';
      case "smile":
      default: return '<path d="M92 99 Q100 106 108 99" stroke="' + m + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    }
  }
  function headwear(L, ex, hc, hcD, oc, ac, sk) {
    let s = "";
    const hcs = hc.indexOf("url") === 0 ? L.hair : hc;
    if (ex.has("mushcap")) s += '<path d="M42 68 Q46 10 100 6 Q154 10 158 68 Q100 80 42 68Z" fill="' + hcs + '"/><path d="M42 68 Q100 80 158 68 Q100 86 42 68Z" fill="' + shade(hcs, -0.3) + '"/><g fill="#fffbe6"><circle cx="72" cy="36" r="8"/><circle cx="104" cy="22" r="7"/><circle cx="130" cy="44" r="9"/><circle cx="92" cy="50" r="5"/><circle cx="56" cy="56" r="4"/></g>';
    if (ex.has("snakehair")) {
      const pts = [[70, 56, 40, 30], [80, 46, 62, 12], [94, 42, 88, 2], [108, 42, 116, 2], [120, 46, 140, 12], [130, 56, 160, 30], [134, 72, 168, 62], [66, 72, 32, 62]];
      pts.forEach((p, i) => {
        const cx = (p[0] + p[2]) / 2 + (i % 2 ? 8 : -8), cy = (p[1] + p[3]) / 2;
        s += '<path d="M' + p[0] + " " + p[1] + " Q" + cx + " " + cy + " " + p[2] + " " + p[3] + '" stroke="' + hcs + '" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="' + p[2] + '" cy="' + p[3] + '" rx="6" ry="5" fill="' + shade(hcs, -0.1) + '"/><circle cx="' + (p[2] - 2) + '" cy="' + (p[3] - 1) + '" r="1.2" fill="#e63946"/><circle cx="' + (p[2] + 2) + '" cy="' + (p[3] - 1) + '" r="1.2" fill="#e63946"/>';
      });
      s += '<path d="M68 72 Q70 44 100 42 Q130 44 132 72 Q120 58 100 58 Q80 58 68 72Z" fill="' + shade(hcs, -0.15) + '"/>';
    }
    if (ex.has("horns")) {
      const hn = L.hornColor || "#3d2b1f";
      s += mir('<path d="M82 52 Q66 32 60 10 Q78 22 92 46Z" fill="' + hn + '"/><path d="M80 48 Q70 34 66 20" stroke="' + shade(hn, 0.3) + '" stroke-width="2" fill="none"/>');
    }
    if (ex.has("bighorns")) s += mir('<path d="M76 58 Q38 58 26 26 Q46 40 62 42 Q76 44 86 52Z" fill="#f1e3c6" stroke="#bfa98a" stroke-width="2"/>');
    if (ex.has("smallhorns")) s += mir('<path d="M84 50 L78 32 L93 46Z" fill="' + (L.hornColor || "#2a1b2e") + '"/>');
    if (ex.has("antennae")) s += mir('<path d="M90 48 Q84 24 76 16" stroke="#1d1d24" stroke-width="2.4" fill="none"/><circle cx="76" cy="15" r="4.5" fill="#1d1d24"/>');
    if (ex.has("headband") || ex.has("sweatband")) s += '<path d="M69 62 Q100 50 131 62 L131 70 Q100 58 69 70Z" fill="' + (ex.has("sweatband") ? "#fff" : L.accent || "#e63946") + '"/>' + (ex.has("sweatband") ? '<path d="M70 66 Q100 55 130 66" stroke="' + (L.accent || "#ff5c8a") + '" stroke-width="2.5" fill="none"/>' : "");
    if (ex.has("circlet")) s += '<path d="M70 62 Q100 52 130 62" stroke="' + (L.accent || "#ffd60a") + '" stroke-width="3" fill="none"/><path d="M100 50 L104 57 L100 63 L96 57Z" fill="#4cc9f0"/>';
    if (ex.has("hairclips")) s += '<path d="M80 60 l1.6 3.4 l3.6 .4 l-2.7 2.4 l.8 3.6 l-3.3 -1.9 l-3.3 1.9 l.8 -3.6 l-2.7 -2.4 l3.6 -.4z" fill="#ffd60a"/><path d="M90 56 c-3 -3 -1 -6 1.5 -4 c2.5 -2 4.5 1 1.5 4 l-1.5 1.6z" fill="#ff3d7f"/>';
    if (ex.has("flowercrown")) s += [[70, 60, "#ffafcc"], [80, 50, "#fff"], [92, 45, "#ffd60a"], [108, 45, "#c77dff"], [120, 50, "#ffafcc"], [130, 60, "#fff"]].map((f) => '<g transform="translate(' + f[0] + " " + f[1] + ')"><circle cx="-3" cy="0" r="3.4" fill="' + f[2] + '"/><circle cx="3" cy="0" r="3.4" fill="' + f[2] + '"/><circle cx="0" cy="-3" r="3.4" fill="' + f[2] + '"/><circle cx="0" cy="3" r="3.4" fill="' + f[2] + '"/><circle r="2" fill="#ff9f1c"/></g>').join("") + '<path d="M75 56 l-4 -4 M114 46 l4 -4" stroke="#40916c" stroke-width="2.5"/>';
    if (ex.has("crown")) s += '<path d="M74 48 L78 22 L90 38 L100 14 L110 38 L122 22 L126 48Z" fill="#ffd60a" stroke="#b8860b" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="36" r="4" fill="#e63946"/><circle cx="84" cy="42" r="2.6" fill="#4cc9f0"/><circle cx="116" cy="42" r="2.6" fill="#4cc9f0"/>';
    if (ex.has("tiara")) s += '<path d="M80 52 L86 40 L93 47 L100 32 L107 47 L114 40 L120 52Z" fill="#caf0f8" stroke="#90e0ef" stroke-width="2" stroke-linejoin="round"/>';
    if (ex.has("halo")) s += '<ellipse cx="100" cy="18" rx="24" ry="6" fill="none" stroke="#ffd60a" stroke-width="4"/>';
    if (ex.has("bow")) s += '<g transform="translate(124 50)"><path d="M0 0 L-14 -9 L-14 9Z M0 0 L14 -9 L14 9Z" fill="' + (L.bowColor || "#ff5c8a") + '"/><circle r="4" fill="' + shade(L.bowColor || "#ff5c8a", -0.2) + '"/></g>';
    if (ex.has("flower")) s += '<g transform="translate(126 56)"><g fill="#ffafcc"><circle cx="0" cy="-6" r="5"/><circle cx="6" cy="-2" r="5"/><circle cx="4" cy="5" r="5"/><circle cx="-4" cy="5" r="5"/><circle cx="-6" cy="-2" r="5"/></g><circle r="3.5" fill="#ffd60a"/></g>';
    if (ex.has("minerhat")) s += '<path d="M66 60 Q68 28 100 26 Q132 28 134 60Z" fill="#ffd60a"/><path d="M62 60 L138 60" stroke="#b8860b" stroke-width="4"/><circle cx="100" cy="40" r="7" fill="#fffbe6" stroke="#b8860b" stroke-width="2"/>';
    if (ex.has("beanie")) s += '<path d="M66 66 Q66 26 100 24 Q134 26 134 66Z" fill="' + (L.accent || "#e63946") + '"/><rect x="64" y="58" width="72" height="11" rx="5" fill="' + shade(L.accent || "#e63946", -0.2) + '"/><circle cx="100" cy="22" r="8" fill="#fff"/>';
    if (ex.has("nightcap")) s += '<path d="M68 62 Q72 24 104 22 Q138 26 158 66 L150 70 Q132 42 132 62Z" fill="#7c5cff"/><rect x="66" y="56" width="68" height="9" rx="4" fill="#fff"/><circle cx="154" cy="70" r="7" fill="#fff"/><g fill="#ffd60a"><circle cx="92" cy="38" r="2"/><circle cx="112" cy="34" r="1.6"/><circle cx="128" cy="46" r="1.8"/></g>';
    if (ex.has("witchhat")) s += '<ellipse cx="100" cy="50" rx="52" ry="10" fill="' + oc + '"/><path d="M66 50 Q86 22 94 -6 Q102 -28 130 -34 Q114 -16 116 8 Q118 32 134 50Z" fill="' + oc + '"/><path d="M68 46 Q100 38 132 46 L132 52 Q100 44 68 52Z" fill="' + ac + '"/>';
    if (ex.has("fedora")) s += '<g transform="rotate(-9 100 46)"><ellipse cx="100" cy="50" rx="46" ry="9" fill="#3a2e2a"/><path d="M72 50 Q72 20 100 18 Q128 20 128 50Z" fill="#4a3c36"/><path d="M90 21 Q100 30 110 21" stroke="#2a201c" stroke-width="2" fill="none"/><rect x="72" y="40" width="56" height="7" fill="#1d1d24"/><path d="M118 41 l6 -3 l-1 6z" fill="#e63946"/></g>';
    if (ex.has("cowboyhat")) s += '<path d="M40 54 Q58 66 100 60 Q142 66 160 54 Q156 70 100 72 Q44 70 40 54Z" fill="#9c6644"/><path d="M72 58 Q70 26 86 24 Q100 32 114 24 Q130 26 128 58Z" fill="#b07d4f"/><path d="M72 52 Q100 58 128 52" stroke="#5c3d2e" stroke-width="5" fill="none"/><path d="M110 50 l3 -6 l3 6z" fill="#ffd60a"/>';
    if (ex.has("catphones")) s += '<path d="M66 80 Q64 36 100 34 Q136 36 134 80" stroke="#ff8fc7" stroke-width="6" fill="none"/>' + mir('<path d="M74 44 L76 26 L88 38Z" fill="#ff8fc7"/><path d="M77 40 L78 32 L84 38Z" fill="#fff"/><ellipse cx="67" cy="84" rx="8" ry="11" fill="#ff8fc7"/><ellipse cx="67" cy="84" rx="4" ry="6" fill="#fff" opacity=".8"/>');
    if (ex.has("sunnies")) s += '<g transform="rotate(-6 100 52)"><rect x="77" y="46" width="20" height="11" rx="5" fill="#1d1d24"/><rect x="103" y="46" width="20" height="11" rx="5" fill="#1d1d24"/><path d="M97 51 L103 51" stroke="#1d1d24" stroke-width="2.4"/><path d="M80 49 L86 49 M106 49 L112 49" stroke="#fff" stroke-width="1.6" opacity=".6"/></g>';
    if (ex.has("shades")) s += '<rect x="78" y="76" width="20" height="12" rx="5" fill="#1d1d24"/><rect x="102" y="76" width="20" height="12" rx="5" fill="#1d1d24"/><path d="M98 80 L102 80 M78 79 L70 76 M122 79 L130 76" stroke="#1d1d24" stroke-width="2.4"/><path d="M81 79 L88 79" stroke="#fff" stroke-width="1.6" opacity=".6"/>';
    if (ex.has("glasses")) s += '<g fill="none" stroke="#1d1d24" stroke-width="2.2"><circle cx="88" cy="82" r="9.5"/><circle cx="112" cy="82" r="9.5"/><path d="M97.5 82 L102.5 82 M78.5 80 L70 76 M121.5 80 L130 76"/></g><circle cx="85" cy="78" r="2" fill="#fff" opacity=".5"/>';
    if (ex.has("monocle")) s += '<circle cx="100" cy="79" r="16" fill="#caf0f8" fill-opacity=".18" stroke="#ffd60a" stroke-width="2.6"/><path d="M114 86 Q124 104 118 124" stroke="#ffd60a" stroke-width="1.4" fill="none"/>';
    if (ex.has("headset")) s += '<path d="M68 78 Q68 40 100 40 Q132 40 132 78" stroke="#1d1d24" stroke-width="4" fill="none"/><rect x="62" y="72" width="10" height="16" rx="4" fill="#1d1d24"/>';
    return s;
  }

  /* Portraits: head and shoulders only */
  A.portrait = function (L, mood, cls) {
    const hy = A.headY(L);
    return '<svg class="' + (cls || "portrait") + '" viewBox="22 ' + r1(hy - 102) + ' 156 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + A.charG(L, mood, { portrait: true, noAnim: true }) + "</svg>";
  };
  A.fullChar = function (L, mood, cls) {
    return '<svg class="' + (cls || "fullchar") + '" viewBox="0 -44 200 284" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + A.charG(L, mood, { noAnim: true }) + "</svg>";
  };

  /* =========================================================
     OBJECT ART (chests, shrines, toasters...) base at (0,0)
     ========================================================= */
  const OBJ = {
    toaster:
      '<g class="wingflap"><ellipse cx="-58" cy="-58" rx="34" ry="12" transform="rotate(-25 -58 -58)" fill="#fff"/><ellipse cx="-50" cy="-44" rx="28" ry="9" transform="rotate(-10 -50 -44)" fill="#e9f5ff"/></g>' +
      '<g class="wingflap r"><ellipse cx="58" cy="-58" rx="34" ry="12" transform="rotate(25 58 -58)" fill="#fff"/><ellipse cx="50" cy="-44" rx="28" ry="9" transform="rotate(10 50 -44)" fill="#e9f5ff"/></g>' +
      '<rect x="-20" y="-112" width="16" height="30" rx="4" fill="#e0a458"/><rect x="4" y="-118" width="16" height="34" rx="4" fill="#d4913f"/>' +
      '<rect x="-46" y="-92" width="92" height="64" rx="18" fill="#cfd8e3" stroke="#7d8a99" stroke-width="3"/><rect x="-40" y="-86" width="30" height="50" rx="10" fill="#fff" opacity=".35"/>' +
      '<rect x="-26" y="-94" width="20" height="6" rx="3" fill="#4a4e69"/><rect x="6" y="-94" width="20" height="6" rx="3" fill="#4a4e69"/><rect x="46" y="-66" width="10" height="6" rx="2" fill="#4a4e69"/><circle cx="-24" cy="-46" r="4" fill="#e63946"/>',
    chest:
      '<rect x="-56" y="-62" width="112" height="62" rx="6" fill="#a0672f" stroke="#4a2c12" stroke-width="3"/><path d="M-58 -62 Q0 -100 58 -62Z" fill="#8d5a2b" stroke="#4a2c12" stroke-width="3"/>' +
      '<rect x="-44" y="-86" width="10" height="86" fill="#d4a017"/><rect x="34" y="-86" width="10" height="86" fill="#d4a017"/><rect x="-10" y="-70" width="20" height="24" rx="3" fill="#ffd60a" stroke="#8a6a0a" stroke-width="2"/><circle cx="0" cy="-60" r="3.5" fill="#2a160a"/>',
    chest_open:
      '<path d="M-58 -62 L-50 -118 L50 -118 L58 -62Z" fill="#8d5a2b" stroke="#4a2c12" stroke-width="3"/><rect x="-56" y="-62" width="112" height="62" rx="6" fill="#a0672f" stroke="#4a2c12" stroke-width="3"/><rect x="-50" y="-66" width="100" height="10" fill="#2a160a"/>',
    shrine:
      '<ellipse cx="0" cy="-120" rx="40" ry="40" fill="#ffd60a" opacity=".25" class="pulse"/><rect x="-62" y="-150" width="124" height="12" rx="3" fill="#d62828"/><rect x="-54" y="-136" width="108" height="8" fill="#9d0208"/>' +
      '<rect x="-46" y="-136" width="12" height="136" fill="#d62828"/><rect x="34" y="-136" width="12" height="136" fill="#d62828"/><rect x="-24" y="-44" width="48" height="44" fill="#adb5bd"/><rect x="-30" y="-50" width="60" height="8" fill="#6c757d"/><circle cx="0" cy="-74" r="16" fill="#fff3b0" class="pulse"/>',
    sign:
      '<rect x="-5" y="-110" width="10" height="110" fill="#7f5539"/><rect x="-60" y="-120" width="120" height="50" rx="4" fill="#b08968" stroke="#7f5539" stroke-width="4"/><path d="M-46 -104 L40 -104 M-46 -92 L28 -92 M-46 -80 L34 -80" stroke="#5c3d2e" stroke-width="3"/>',
    door:
      '<rect x="-48" y="-180" width="96" height="180" fill="#7f5539"/><rect x="-40" y="-172" width="80" height="172" fill="#9c6644"/><rect x="-32" y="-160" width="28" height="60" rx="3" fill="#7f5539" opacity=".5"/><rect x="4" y="-160" width="28" height="60" rx="3" fill="#7f5539" opacity=".5"/><circle cx="26" cy="-86" r="6" fill="#ffd60a"/><rect x="-56" y="-4" width="112" height="10" rx="3" fill="#e9c46a"/>',
    well:
      '<path d="M-56 -150 L0 -186 L56 -150Z" fill="#9d0208"/><rect x="-46" y="-150" width="8" height="100" fill="#7f5539"/><rect x="38" y="-150" width="8" height="100" fill="#7f5539"/><path d="M-6 -150 L-6 -100" stroke="#5c3d2e" stroke-width="2"/><rect x="-12" y="-104" width="16" height="14" fill="#6c757d"/>' +
      '<ellipse cx="0" cy="-52" rx="58" ry="14" fill="#6c757d"/><rect x="-58" y="-52" width="116" height="52" fill="#adb5bd"/><path d="M-58 -34 L58 -34 M-58 -16 L58 -16 M-30 -52 L-30 -34 M20 -52 L20 -34 M-6 -34 L-6 -16 M40 -34 L40 -16" stroke="#6c757d" stroke-width="2"/><ellipse cx="0" cy="-52" rx="46" ry="9" fill="#1d3557"/>',
    swordstone:
      '<path d="M-70 0 Q-64 -60 -20 -70 Q30 -76 64 -40 Q74 -16 70 0Z" fill="#8d99ae"/><path d="M-50 -20 Q-20 -40 10 -36" stroke="#6c757d" stroke-width="3" fill="none"/>' +
      '<rect x="-5" y="-170" width="10" height="110" fill="#e9ecef" stroke="#adb5bd" stroke-width="2"/><rect x="-26" y="-176" width="52" height="10" rx="3" fill="#ffd60a"/><rect x="-5" y="-206" width="10" height="32" rx="3" fill="#7f5539"/><circle cx="0" cy="-210" r="7" fill="#ffd60a"/><ellipse cx="0" cy="-150" rx="40" ry="50" fill="#fff3b0" opacity=".25" class="pulse"/>',
    vending:
      '<rect x="-52" y="-190" width="104" height="190" rx="8" fill="#e63946" stroke="#9d0208" stroke-width="3"/><rect x="-42" y="-176" width="64" height="130" rx="4" fill="#caf0f8"/>' +
      '<g>' + [0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => '<rect x="' + (-36 + c * 20) + '" y="' + (-168 + r * 30) + '" width="14" height="20" rx="3" fill="' + ["#ffd60a", "#06d6a0", "#7c5cff", "#ff5fa2"][(r + c) % 4] + '"/>').join("")).join("") + '</g>' +
      '<rect x="28" y="-150" width="16" height="30" rx="3" fill="#1d1d24"/><rect x="33" y="-144" width="6" height="12" fill="#ffd60a"/><rect x="-38" y="-36" width="60" height="18" rx="3" fill="#1d1d24"/>',
    gacha:
      '<rect x="-46" y="-80" width="92" height="80" rx="8" fill="#ff5fa2" stroke="#c9184a" stroke-width="3"/><circle cx="0" cy="-130" r="58" fill="#e0fbff" stroke="#90e0ef" stroke-width="4" opacity=".95"/>' +
      [[-26, -112, "#ffd60a"], [6, -104, "#06d6a0"], [-6, -140, "#7c5cff"], [24, -134, "#ff006e"], [-30, -150, "#4cc9f0"], [14, -164, "#ffb703"], [-12, -98, "#e63946"]].map((b) => '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="14" fill="' + b[2] + '"/>').join("") +
      '<circle cx="0" cy="-46" r="16" fill="#ffd60a" stroke="#b8860b" stroke-width="3"/><rect x="-4" y="-58" width="8" height="24" rx="3" fill="#b8860b"/><rect x="-24" y="-18" width="48" height="12" rx="4" fill="#1d1d24"/>',
    portal:
      '<g class="spin"><ellipse cx="0" cy="-100" rx="70" ry="96" fill="#5a189a"/><ellipse cx="0" cy="-100" rx="54" ry="78" fill="#7b2cbf"/><ellipse cx="0" cy="-100" rx="38" ry="58" fill="#9d4edd"/><ellipse cx="0" cy="-100" rx="22" ry="36" fill="#e0aaff"/><path d="M-60 -100 Q0 -60 60 -100 M-40 -160 Q20 -100 -10 -30" stroke="#ff9efc" stroke-width="3" fill="none" opacity=".6"/></g>',
    home:
      '<rect x="-80" y="-170" width="160" height="170" fill="#e9c46a"/><path d="M-92 -170 L0 -220 L92 -170Z" fill="#9d0208"/><rect x="-24" y="-80" width="48" height="80" fill="#7f5539"/><circle cx="14" cy="-40" r="4" fill="#ffd60a"/>' +
      '<rect x="-64" y="-140" width="36" height="34" fill="#caf0f8" stroke="#7f5539" stroke-width="4"/><rect x="28" y="-140" width="36" height="34" fill="#caf0f8" stroke="#7f5539" stroke-width="4"/><rect x="-36" y="-104" width="72" height="16" rx="3" fill="#fff"/><text x="0" y="-92" font-size="11" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" fill="#2a1b2e">UNIT 0,0</text>',
    tavern:
      '<rect x="-96" y="-160" width="192" height="160" fill="#9c6644"/><path d="M-108 -160 L0 -214 L108 -160Z" fill="#583101"/><rect x="-28" y="-90" width="56" height="90" rx="26" fill="#3d2b1f"/>' +
      '<rect x="-80" y="-130" width="40" height="34" fill="#ffd166" stroke="#583101" stroke-width="4"/><rect x="40" y="-130" width="40" height="34" fill="#ffd166" stroke="#583101" stroke-width="4"/><rect x="-62" y="-196" width="124" height="26" rx="4" fill="#f6d7a7" stroke="#583101" stroke-width="3"/><text x="0" y="-178" font-size="13" text-anchor="middle" font-family="Lilita One,Nunito,sans-serif" fill="#583101">TIPSY MIMIC</text>',
    throne:
      '<rect x="-80" y="-250" width="160" height="250" rx="10" fill="#3c096c"/><path d="M-80 -250 L-60 -290 L-40 -250 L-20 -300 L0 -250 L20 -300 L40 -250 L60 -290 L80 -250Z" fill="#ffd60a"/><rect x="-96" y="-110" width="192" height="110" rx="8" fill="#5a189a"/><rect x="-60" y="-220" width="120" height="120" rx="8" fill="#7b2cbf"/>',
  };
  A.obj = function (k) { return OBJ[k] || ""; };

  /* =========================================================
     SCENE PROPS  (base at 0,0, ~120px tall at scale 1)
     ========================================================= */
  const PROPS = {
    tree: (r, B) => { const g = shade(B.far, 0.15), g2 = shade(B.far, 0.35); return '<rect x="-8" y="-56" width="16" height="56" fill="#6b4f3a"/><circle cx="0" cy="-92" r="38" fill="' + g + '"/><circle cx="-28" cy="-66" r="26" fill="' + g + '"/><circle cx="28" cy="-66" r="26" fill="' + g + '"/><circle cx="-10" cy="-104" r="16" fill="' + g2 + '"/>'; },
    bush: (r, B) => { const g = shade(B.ground, -0.15); return '<circle cx="-18" cy="-16" r="20" fill="' + g + '"/><circle cx="14" cy="-20" r="24" fill="' + g + '"/><circle cx="0" cy="-30" r="18" fill="' + shade(g, 0.2) + '"/><circle cx="8" cy="-24" r="3" fill="#e63946"/><circle cx="-12" cy="-14" r="3" fill="#e63946"/>'; },
    rock: () => '<path d="M-36 0 L-28 -30 L-6 -44 L20 -38 L36 -12 L32 0Z" fill="#8d99ae"/><path d="M-6 -44 L20 -38 L10 -20 L-12 -24Z" fill="#adb5bd"/>',
    shroom: (r) => { const c = ["#e63946", "#ff7b00", "#9b5de5", "#00bbf9", "#f15bb5"][Math.floor(r() * 5)]; return '<rect x="-6" y="-30" width="12" height="30" rx="4" fill="#fffbe6"/><path d="M-26 -28 Q0 -66 26 -28Z" fill="' + c + '"/><circle cx="-8" cy="-40" r="4" fill="#fff"/><circle cx="8" cy="-36" r="3" fill="#fff"/>'; },
    bigshroom: (r) => { const c = ["#f72585", "#4cc9f0", "#b5179e", "#7209b7", "#ffd60a"][Math.floor(r() * 5)]; return '<rect x="-10" y="-110" width="20" height="110" rx="6" fill="#fde2e4"/><ellipse cx="0" cy="-110" rx="62" ry="40" fill="' + c + '" opacity=".35"/><path d="M-56 -100 Q0 -170 56 -100Z" fill="' + c + '"/><circle cx="-22" cy="-122" r="7" fill="#fff" opacity=".8"/><circle cx="16" cy="-134" r="6" fill="#fff" opacity=".8"/>'; },
    deadtree: () => '<path d="M0 0 L0 -90 M0 -60 L-26 -96 M0 -76 L22 -110 M-14 -80 L-30 -78 M12 -96 L30 -94" stroke="#3d2b1f" stroke-width="7" stroke-linecap="round" fill="none"/>',
    reed: () => '<path d="M-10 0 Q-12 -40 -6 -70 M0 0 L2 -80 M10 0 Q14 -40 12 -64" stroke="#606c38" stroke-width="3" fill="none"/><rect x="-9" y="-84" width="6" height="18" rx="3" fill="#7f5539"/><rect x="-1" y="-96" width="6" height="18" rx="3" fill="#7f5539"/>',
    house: (r) => { const c = ["#ffd6a5", "#caffbf", "#bde0fe", "#ffc6ff", "#fdffb6"][Math.floor(r() * 5)]; return '<rect x="-40" y="-64" width="80" height="64" fill="' + c + '"/><path d="M-48 -64 L0 -100 L48 -64Z" fill="#9d0208"/><rect x="-10" y="-34" width="20" height="34" fill="#7f5539"/><rect x="-32" y="-52" width="16" height="14" fill="#fff3b0"/><rect x="16" y="-52" width="16" height="14" fill="#fff3b0"/>'; },
    fence: () => '<g fill="#fff"><rect x="-44" y="-30" width="8" height="30"/><rect x="-20" y="-30" width="8" height="30"/><rect x="4" y="-30" width="8" height="30"/><rect x="28" y="-30" width="8" height="30"/><rect x="-48" y="-24" width="90" height="5"/><rect x="-48" y="-12" width="90" height="5"/></g>',
    mailbox: () => '<rect x="-3" y="-40" width="6" height="40" fill="#7f5539"/><rect x="-14" y="-56" width="28" height="18" rx="8" fill="#457b9d"/><rect x="12" y="-60" width="3" height="12" fill="#e63946"/>',
    tomb: (r) => '<path d="M-22 0 L-22 -44 Q0 -66 22 -44 L22 0Z" fill="#adb5bd"/><path d="M-22 0 L-22 -44 Q-10 -56 0 -58 L0 0Z" fill="#ced4da"/><text x="0" y="-26" font-size="11" text-anchor="middle" fill="#495057" font-family="sans-serif" font-weight="700">RIP</text>',
    cross: () => '<rect x="-4" y="-60" width="8" height="60" fill="#6c757d"/><rect x="-18" y="-46" width="36" height="8" fill="#6c757d"/>',
    spire: () => '<rect x="-20" y="-150" width="40" height="150" fill="#1d1220"/><path d="M-26 -150 L0 -210 L26 -150Z" fill="#3c096c"/><rect x="-6" y="-120" width="12" height="18" rx="6" fill="#ffb703"/><rect x="-6" y="-70" width="12" height="18" rx="6" fill="#ffb703" opacity=".7"/>',
    candle: () => '<rect x="-3" y="-60" width="6" height="60" fill="#c9a227"/><rect x="-16" y="-62" width="32" height="4" fill="#c9a227"/><rect x="-18" y="-80" width="6" height="18" fill="#fff"/><rect x="12" y="-80" width="6" height="18" fill="#fff"/><rect x="-3" y="-84" width="6" height="22" fill="#fff"/><g class="flicker" fill="#ffb703"><ellipse cx="-15" cy="-86" rx="3" ry="5"/><ellipse cx="15" cy="-86" rx="3" ry="5"/><ellipse cx="0" cy="-90" rx="3" ry="5"/></g>',
    statue: () => '<rect x="-24" y="-30" width="48" height="30" fill="#6c757d"/><path d="M-18 -30 Q-20 -70 0 -76 Q20 -70 18 -30Z" fill="#8d99ae"/><path d="M-16 -64 L-40 -84 L-20 -50Z M16 -64 L40 -84 L20 -50Z" fill="#6c757d"/><circle cx="-6" cy="-60" r="2" fill="#e63946"/><circle cx="6" cy="-60" r="2" fill="#e63946"/>',
    dumbbell: () => '<rect x="-40" y="-14" width="80" height="6" fill="#495057"/><rect x="-46" y="-30" width="12" height="38" rx="3" fill="#212529"/><rect x="34" y="-30" width="12" height="38" rx="3" fill="#212529"/>',
    pine: (r, B) => { const g = shade(B.far, -0.1); return '<rect x="-5" y="-20" width="10" height="20" fill="#6b4f3a"/><path d="M-34 -20 L0 -70 L34 -20Z M-28 -50 L0 -100 L28 -50Z M-20 -80 L0 -124 L20 -80Z" fill="' + g + '"/>'; },
    snowpine: () => '<rect x="-5" y="-20" width="10" height="20" fill="#6b4f3a"/><path d="M-34 -20 L0 -70 L34 -20Z M-28 -50 L0 -100 L28 -50Z M-20 -80 L0 -124 L20 -80Z" fill="#2d6a4f"/><path d="M-20 -80 L0 -124 L20 -80 L10 -86 L0 -80 L-10 -86Z M-28 -50 L-14 -74 L0 -66 L14 -74 L28 -50 L14 -56 L0 -50 L-14 -56Z" fill="#fff"/>',
    bench: () => '<rect x="-44" y="-26" width="88" height="10" rx="3" fill="#e63946"/><rect x="-38" y="-16" width="6" height="16" fill="#495057"/><rect x="32" y="-16" width="6" height="16" fill="#495057"/><rect x="-30" y="-70" width="4" height="44" fill="#495057"/><rect x="26" y="-70" width="4" height="44" fill="#495057"/><rect x="-46" y="-74" width="92" height="5" fill="#adb5bd"/>',
    speaker: () => '<rect x="-30" y="-80" width="60" height="80" rx="4" fill="#212529"/><circle cx="0" cy="-26" r="18" fill="#495057"/><circle cx="0" cy="-26" r="8" fill="#f72585" class="pulse"/><circle cx="0" cy="-62" r="10" fill="#495057"/>',
    cactus: () => '<rect x="-10" y="-90" width="20" height="90" rx="10" fill="#2d6a4f"/><path d="M-10 -50 L-28 -50 Q-34 -50 -34 -58 L-34 -74" stroke="#2d6a4f" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M10 -36 L26 -36 Q32 -36 32 -44 L32 -64" stroke="#2d6a4f" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="0" cy="-92" r="6" fill="#ff5fa2"/>',
    skull: () => '<ellipse cx="0" cy="-14" rx="16" ry="14" fill="#fffbe6"/><path d="M-16 -18 Q-34 -30 -40 -16 M16 -18 Q34 -30 40 -16" stroke="#fffbe6" stroke-width="5" fill="none"/><circle cx="-6" cy="-16" r="4" fill="#3d2b1f"/><circle cx="6" cy="-16" r="4" fill="#3d2b1f"/>',
    dune: (r, B) => '<ellipse cx="0" cy="0" rx="70" ry="22" fill="' + shade(B.ground, -0.08) + '"/>',
    cubicle: () => '<rect x="-44" y="-60" width="88" height="60" fill="#adb5bd"/><rect x="-44" y="-60" width="88" height="6" fill="#6c757d"/><rect x="-18" y="-92" width="36" height="26" rx="2" fill="#212529"/><rect x="-14" y="-88" width="28" height="18" fill="#4cc9f0"/><rect x="-4" y="-66" width="8" height="6" fill="#212529"/>',
    plant: () => '<path d="M-14 -30 L14 -30 L10 0 L-10 0Z" fill="#bc6c25"/><path d="M0 -30 Q-26 -60 -20 -80 Q-4 -60 0 -30 Q4 -70 18 -84 Q22 -56 0 -30" fill="#40916c"/>',
    printer: () => '<rect x="-30" y="-44" width="60" height="44" rx="4" fill="#e9ecef" stroke="#adb5bd" stroke-width="2"/><rect x="-22" y="-56" width="44" height="12" fill="#fff"/><rect x="-24" y="-20" width="48" height="6" fill="#495057"/><circle cx="20" cy="-34" r="3" fill="#e63946" class="pulse"/>',
    cooler: () => '<rect x="-14" y="-50" width="28" height="50" fill="#e9ecef"/><path d="M-14 -50 Q-16 -80 0 -86 Q16 -80 14 -50Z" fill="#90e0ef" opacity=".85"/>',
    icespike: () => '<path d="M-24 0 L-12 -70 L0 0Z M-4 0 L10 -96 L22 0Z M16 0 L28 -50 L36 0Z" fill="#caf0f8" stroke="#90e0ef" stroke-width="2"/>',
    snowman: () => '<circle cx="0" cy="-20" r="22" fill="#fff"/><circle cx="0" cy="-56" r="16" fill="#fff"/><circle cx="0" cy="-82" r="12" fill="#fff"/><rect x="-10" y="-104" width="20" height="14" fill="#212529"/><rect x="-14" y="-92" width="28" height="4" fill="#212529"/><path d="M0 -82 L12 -80 L0 -78Z" fill="#ff7b00"/><circle cx="-4" cy="-86" r="1.6" fill="#212529"/><circle cx="4" cy="-86" r="1.6" fill="#212529"/>',
    crystal: (r) => { const c = ["#4cc9f0", "#c77dff", "#80ffdb", "#ff8fab"][Math.floor(r() * 4)]; return '<ellipse cx="0" cy="-40" rx="40" ry="50" fill="' + c + '" opacity=".18"/><path d="M-20 0 L-26 -54 L-12 -80 L0 -54 L-4 0Z" fill="' + c + '"/><path d="M-2 0 L4 -70 L18 -104 L28 -66 L16 0Z" fill="' + shade(c, -0.1) + '"/><path d="M4 -70 L18 -104 L14 -60Z" fill="#fff" opacity=".45"/>'; },
    stalag: () => '<path d="M-20 0 L-8 -70 L4 0Z M6 0 L16 -46 L26 0Z" fill="#4a4370"/>',
    lavarock: () => '<path d="M-40 0 L-30 -34 L-4 -46 L24 -40 L40 -10 L36 0Z" fill="#1d0b06"/><path d="M-26 -14 L-8 -26 L4 -20 L20 -32" stroke="#ff7b00" stroke-width="3" fill="none" class="flicker"/>',
    volcano: () => '<path d="M-70 0 L-20 -70 L20 -70 L70 0Z" fill="#3d0c02"/><path d="M-20 -70 Q0 -60 20 -70 L14 -56 Q0 -50 -14 -56Z" fill="#ff7b00"/><path d="M-6 -66 Q-10 -40 -2 -24" stroke="#ff7b00" stroke-width="4" fill="none"/>',
    obsidian: () => '<path d="M-14 0 L-6 -60 L10 -80 L16 0Z" fill="#14080e"/><path d="M-6 -60 L10 -80 L4 -40Z" fill="#6a4c93" opacity=".6"/>',
    palm: () => '<path d="M0 0 Q-10 -60 6 -120" stroke="#9c6644" stroke-width="12" fill="none" stroke-linecap="round"/><g fill="#2d6a4f"><path d="M6 -120 Q-40 -130 -60 -100 Q-30 -120 6 -116Z"/><path d="M6 -120 Q50 -134 70 -102 Q40 -122 6 -116Z"/><path d="M6 -120 Q-20 -160 -40 -160 Q-10 -150 6 -122Z"/><path d="M6 -120 Q40 -164 60 -156 Q30 -146 8 -120Z"/></g><circle cx="0" cy="-114" r="6" fill="#7f5539"/><circle cx="12" cy="-112" r="6" fill="#7f5539"/>',
    parasol: () => '<rect x="-2" y="-90" width="4" height="90" fill="#adb5bd"/><path d="M-56 -84 Q0 -130 56 -84Z" fill="#ff5fa2"/><path d="M-20 -84 Q0 -130 0 -126 L0 -84Z M20 -84 Q30 -120 0 -126 L0 -84Z" fill="#fff"/>',
    sandcastle: () => '<rect x="-36" y="-40" width="72" height="40" fill="#e9c46a"/><rect x="-46" y="-60" width="22" height="60" fill="#e9c46a"/><rect x="24" y="-60" width="22" height="60" fill="#e9c46a"/><path d="M-46 -60 L-35 -74 L-24 -60Z M24 -60 L35 -74 L46 -60Z" fill="#f4a261"/><rect x="-8" y="-24" width="16" height="24" rx="8" fill="#bc6c25"/><path d="M35 -74 L35 -92 L48 -86 L35 -82" fill="#e63946" stroke="#7f5539" stroke-width="1.5"/>',
    lollipop: (r) => { const c = ["#ff5fa2", "#7c5cff", "#2ec4b6", "#ffb703"][Math.floor(r() * 4)]; return '<rect x="-3" y="-80" width="6" height="80" fill="#fff"/><circle cx="0" cy="-100" r="30" fill="' + c + '"/><path d="M0 -100 m-20 0 a20 20 0 1 1 20 20 a14 14 0 1 1 -14 -14 a8 8 0 1 1 8 8" stroke="#fff" stroke-width="5" fill="none"/>'; },
    candycane: () => '<path d="M0 0 L0 -90 Q0 -118 22 -118 Q42 -118 42 -96" stroke="#fff" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M0 -10 L0 -24 M0 -40 L0 -54 M0 -70 L0 -84 M6 -110 L16 -116 M34 -114 L40 -104" stroke="#e63946" stroke-width="14" stroke-linecap="butt"/>',
    gumdrop: (r) => { const c = ["#ff5fa2", "#06d6a0", "#ffd60a", "#7c5cff"][Math.floor(r() * 4)]; return '<path d="M-30 0 Q-30 -54 0 -56 Q30 -54 30 0Z" fill="' + c + '"/><g fill="#fff" opacity=".7"><circle cx="-12" cy="-30" r="2.5"/><circle cx="6" cy="-40" r="2.5"/><circle cx="14" cy="-18" r="2.5"/><circle cx="-4" cy="-14" r="2.5"/></g>'; },
  };

  function nightOf(h) {
    h = ((h % 24) + 24) % 24;
    if (h >= 7 && h < 18) return 0;
    if (h >= 18 && h < 21) return (h - 18) / 3;
    if (h >= 21 || h < 5) return 1;
    return 1 - (h - 5) / 2;
  }
  A.nightOf = nightOf;

  /* The first-person scene. content = {kind, look, mood, art, emoji, elite} */
  A.scene = function (biomeId, seed, hour, content, fx) {
    const B = G.BIOMES[biomeId] || G.BIOMES.forest;
    const rnd = G.seeded(seed);
    const id = "s" + ++UID;
    const n = nightOf(hour);
    const dusk = hour >= 17 && hour < 20 ? 1 - Math.abs(hour - 18.5) / 1.5 : 0;
    let skyT = mix(B.sky[0], "#0b1026", n * 0.85), skyB = mix(B.sky[1], "#2a1f4a", n * 0.8);
    if (dusk > 0) { skyB = mix(skyB, "#ff8c61", dusk * 0.6); skyT = mix(skyT, "#7b2cbf", dusk * 0.3); }
    const grT = mix(mix(B.ground, skyB, 0.35), "#0b1026", n * 0.5), grB = mix(shade(B.ground, -0.18), "#0b1026", n * 0.45);
    let s = '<defs><linearGradient id="' + id + 'k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + skyT + '"/><stop offset="1" stop-color="' + skyB + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + grT + '"/><stop offset="1" stop-color="' + grB + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'v" cx=".5" cy=".55" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>';
    s += '<rect width="400" height="300" fill="url(#' + id + 'k)"/>';
    if (B.cave) {
      s += '<path d="M0 0 L400 0 L400 60 L380 40 L364 90 L340 50 L320 70 L300 30 L270 80 L250 40 L230 60 L200 20 L180 70 L150 40 L130 90 L110 40 L80 70 L60 30 L40 80 L20 40 L0 70Z" fill="' + shade(B.far, -0.2) + '"/>';
      for (let i = 0; i < 10; i++) s += '<circle cx="' + Math.round(rnd() * 400) + '" cy="' + Math.round(40 + rnd() * 90) + '" r="' + (1 + rnd() * 2).toFixed(1) + '" fill="' + ["#4cc9f0", "#c77dff", "#80ffdb"][i % 3] + '" opacity=".8" class="twinkle" style="animation-delay:' + (rnd() * 3).toFixed(2) + 's"/>';
    } else {
      if (n > 0.3) {
        for (let i = 0; i < 26; i++) s += '<circle cx="' + Math.round(rnd() * 400) + '" cy="' + Math.round(rnd() * 140) + '" r="' + (0.6 + rnd() * 1.4).toFixed(1) + '" fill="#fff" opacity="' + (n * (0.4 + rnd() * 0.6)).toFixed(2) + '" class="twinkle" style="animation-delay:' + (rnd() * 3).toFixed(2) + 's"/>';
        s += '<circle cx="320" cy="56" r="20" fill="#fff8e1" opacity="' + n + '"/><circle cx="330" cy="50" r="18" fill="' + skyT + '" opacity="' + n + '"/>';
      }
      if (n < 0.8) {
        const sx = 60 + ((hour - 6) / 12) * 280;
        s += '<circle cx="' + Math.round(sx) + '" cy="' + Math.round(40 + Math.abs(hour - 12) * 7) + '" r="22" fill="' + (dusk ? "#ffb703" : "#fff3b0") + '" opacity="' + (1 - n).toFixed(2) + '"/>';
      }
      for (let i = 0; i < 3; i++) {
        const cx = Math.round(rnd() * 400), cy = Math.round(30 + rnd() * 70);
        s += '<g opacity="' + (0.7 - n * 0.4).toFixed(2) + '" fill="#fff" class="drift" style="animation-delay:-' + (rnd() * 30).toFixed(1) + 's"><ellipse cx="' + cx + '" cy="' + cy + '" rx="28" ry="10"/><ellipse cx="' + (cx + 16) + '" cy="' + (cy - 6) + '" rx="18" ry="10"/></g>';
      }
    }
    // far hills
    const far = mix(mix(B.far, skyB, 0.25), "#0b1026", n * 0.5);
    let pts = "0,170 ";
    for (let x = 0; x <= 400; x += 40) pts += x + "," + Math.round(124 + rnd() * 34) + " ";
    s += '<polygon points="' + pts + '400,170" fill="' + far + '"/>';
    let pts2 = "0,172 ";
    for (let x = 0; x <= 400; x += 25) pts2 += x + "," + Math.round(148 + rnd() * 18) + " ";
    s += '<polygon points="' + pts2 + '400,172" fill="' + mix(far, B.ground, 0.4) + '"/>';
    if (B.sea) s += '<rect x="0" y="146" width="400" height="26" fill="' + mix("#0096c7", "#0b1026", n * 0.5) + '"/><path d="M0 156 Q20 152 40 156 T80 156 T120 156 T160 156 T200 156 T240 156 T280 156 T320 156 T360 156 T400 156" stroke="#caf0f8" stroke-width="2" fill="none" opacity=".6" class="wave"/>';
    // ground + crossroads path
    s += '<rect x="0" y="168" width="400" height="132" fill="url(#' + id + 'g)"/>';
    const pc = mix(B.path, "#0b1026", n * 0.45);
    s += '<path d="M0 180 L400 180 L400 194 L0 194Z" fill="' + pc + '" opacity=".55"/>';
    s += '<path d="M184 168 L216 168 L300 300 L100 300Z" fill="' + pc + '"/><path d="M184 168 L100 300 M216 168 L300 300" stroke="' + shade(pc, -0.2) + '" stroke-width="3"/>';
    for (let i = 0; i < 18; i++) {
      const y = 175 + rnd() * 120, x = rnd() < 0.5 ? rnd() * 140 : 260 + rnd() * 140;
      s += '<ellipse cx="' + Math.round(x) + '" cy="' + Math.round(y) + '" rx="' + (2 + rnd() * 4).toFixed(1) + '" ry="1.5" fill="' + shade(B.ground, -0.3) + '" opacity=".5"/>';
    }
    // props, far to near
    const list = B.props;
    const rows = [[178, 0.34, 3], [204, 0.62, 2], [262, 1.05, 1]];
    rows.forEach((row) => {
      for (let side = 0; side < 2; side++) {
        for (let k = 0; k < row[2]; k++) {
          if (rnd() < 0.18) continue;
          const name = list[Math.floor(rnd() * list.length)];
          const fn = PROPS[name];
          if (!fn) continue;
          let x = side === 0 ? 8 + rnd() * 128 : 264 + rnd() * 128;
          if (row[1] > 1) x = side === 0 ? -10 + rnd() * 80 : 330 + rnd() * 80;
          const sc = row[1] * (0.85 + rnd() * 0.3);
          const flip = rnd() < 0.5 ? -1 : 1;
          s += '<g transform="translate(' + x.toFixed(1) + " " + row[0] + ") scale(" + (sc * flip).toFixed(2) + " " + sc.toFixed(2) + ')"' + (n > 0.2 ? ' opacity="' + (1 - n * 0.3).toFixed(2) + '"' : "") + ">" + fn(rnd, B) + "</g>";
        }
      }
    });
    // night veil
    if (n > 0) s += '<rect width="400" height="300" fill="#0b1026" opacity="' + (n * 0.28).toFixed(2) + '"/>';
    // particles
    s += particles(B.particle, rnd, n);
    // center content
    s += center(content);
    s += '<rect width="400" height="300" fill="url(#' + id + 'v)" pointer-events="none"/>';
    return s;
  };

  function particles(kind, rnd, n) {
    if (!kind) return n > 0.5 ? flies(rnd) : "";
    let s = '<g class="pts">';
    for (let i = 0; i < 14; i++) {
      const x = Math.round(rnd() * 400), y = Math.round(rnd() * 260), d = (rnd() * 6).toFixed(2), dur = (4 + rnd() * 5).toFixed(1);
      const st = ' style="animation-delay:-' + d + "s;animation-duration:" + dur + 's"';
      switch (kind) {
        case "snow": s += '<circle cx="' + x + '" cy="' + (y - 260) + '" r="' + (1.5 + rnd() * 2).toFixed(1) + '" fill="#fff" class="p-fall"' + st + "/>"; break;
        case "ember": s += '<circle cx="' + x + '" cy="' + (y + 60) + '" r="' + (1 + rnd() * 2).toFixed(1) + '" fill="#ff9e00" class="p-rise"' + st + "/>"; break;
        case "spore": s += '<circle cx="' + x + '" cy="' + y + '" r="' + (1.5 + rnd() * 2.5).toFixed(1) + '" fill="' + ["#f72585", "#4cc9f0", "#ffd60a"][i % 3] + '" opacity=".8" class="p-float"' + st + "/>"; break;
        case "bubble": s += '<circle cx="' + x + '" cy="' + (180 + rnd() * 120) + '" r="' + (2 + rnd() * 3).toFixed(1) + '" fill="none" stroke="#e9f5db" stroke-width="1.2" class="p-rise"' + st + "/>"; break;
        case "wisp": s += '<circle cx="' + x + '" cy="' + (120 + rnd() * 140) + '" r="' + (2 + rnd() * 2).toFixed(1) + '" fill="#a0e7e5" opacity=".7" class="p-float"' + st + "/>"; break;
        case "leaf": s += '<ellipse cx="' + x + '" cy="' + (y - 260) + '" rx="4" ry="2" fill="' + ["#e9c46a", "#f4a261", "#90be6d"][i % 3] + '" class="p-fall"' + st + "/>"; break;
        case "sparkle": s += '<path d="M' + x + " " + (y - 4) + " L" + (x + 1.5) + " " + y + " L" + x + " " + (y + 4) + " L" + (x - 1.5) + " " + y + 'Z" fill="#fff" class="twinkle"' + st + "/>"; break;
        case "bat": if (i < 4) s += '<path d="M' + x + " " + (40 + rnd() * 60) + ' q6 -6 12 0 q6 -6 12 0 q-6 2 -12 6 q-6 -4 -12 -6z" fill="#1d1220" class="p-fly"' + st + "/>"; break;
        case "heat": if (i < 3) s += '<path d="M0 ' + (172 + i * 6) + ' Q100 ' + (168 + i * 6) + " 200 " + (172 + i * 6) + " T400 " + (172 + i * 6) + '" stroke="#fff" stroke-width="2" fill="none" opacity=".18" class="wave"/>'; break;
      }
    }
    return s + "</g>";
  }
  function flies(rnd) {
    let s = '<g class="pts">';
    for (let i = 0; i < 8; i++) s += '<circle cx="' + Math.round(rnd() * 400) + '" cy="' + Math.round(170 + rnd() * 100) + '" r="1.8" fill="#fff3b0" class="p-float twinkle" style="animation-delay:-' + (rnd() * 5).toFixed(2) + 's"/>';
    return s + "</g>";
  }

  function center(c) {
    if (!c) return "";
    let s = "";
    if (c.look) {
      const k = c.big ? 1.02 : 0.9;
      const fs = c.look.scale || 1;
      s += '<ellipse cx="200" cy="284" rx="' + Math.round(48 * fs * k) + '" ry="9" fill="#000" opacity=".25"/>';
      if (c.throne) s += '<g transform="translate(200 288) scale(.62)">' + OBJ.throne + "</g>";
      s += '<g class="enemy' + (c.anim ? " " + c.anim : "") + '" transform="translate(' + (200 - 100 * k).toFixed(1) + " " + (286 - 236 * k).toFixed(1) + ") scale(" + k + ')">' + A.charG(c.look, c.mood, { elite: c.elite }) + "</g>";
      return s;
    }
    if (c.art === "toaster") return '<g class="fly-across"><g transform="translate(200 160) scale(.9)"><g class="bob">' + OBJ.toaster + "</g></g></g>";
    if (c.art && OBJ[c.art]) {
      const sc = { home: 0.72, tavern: 0.72, door: 0.9, vending: 0.95, gacha: 0.95, portal: 1 }[c.art] || 1;
      return '<ellipse cx="200" cy="282" rx="70" ry="10" fill="#000" opacity=".22"/><g transform="translate(200 280) scale(' + sc + ')">' + OBJ[c.art] + "</g>";
    }
    if (c.emoji) return '<ellipse cx="200" cy="280" rx="54" ry="9" fill="#000" opacity=".22"/><text x="200" y="262" font-size="112" text-anchor="middle" class="bob">' + c.emoji + "</text>";
    return s;
  }
})(window.G);
