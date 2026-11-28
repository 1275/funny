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
     ========================================================= */
  A.charG = function (L, mood, opts) {
    opts = opts || {};
    mood = mood || "neutral";
    const sk = L.skin, skD = shade(sk, -0.16), skL = shade(sk, 0.18);
    const hc = L.hair === "same" ? shade(sk, -0.12) : L.hair || "#2b2233";
    const hcD = shade(hc, -0.22);
    const oc = L.outfitColor || "#7a5c8a", ocD = shade(oc, -0.22), ocL = shade(oc, 0.15);
    const ac = L.accent || shade(oc, 0.45);
    const tc = L.tailColor || shade(sk, -0.1);
    const wc = L.wingColor || (L.extras.indexOf("wings-dragon") >= 0 ? tc : "#3b2a4a");
    const ex = new Set(L.extras || []);
    const body = L.body || "normal";
    const ghosty = body === "ghost" || body === "slime";
    let back = "", lower = "", torso = "", arms = "", head = "", face = "", fhair = "", top = "";

    /* ----- BACK LAYER: wings, cape, tails, spider, mimic lid, back hair ----- */
    if (ex.has("wings-bat") || ex.has("wings-dragon")) {
      const big = ex.has("wings-dragon");
      const w = big
        ? '<path d="M84 128 C58 80 20 60 -4 78 C10 88 12 100 6 112 C22 106 30 116 28 130 C42 122 52 130 54 144 C64 136 76 138 84 150Z" fill="' + wc + '"/><path d="M84 132 C60 100 30 86 6 92 M80 138 C60 118 40 112 26 124 M80 144 C66 132 56 132 52 140" stroke="' + shade(wc, -0.3) + '" stroke-width="2" fill="none"/>'
        : '<path d="M84 130 C62 98 34 88 12 102 C24 108 26 118 22 128 C34 124 42 130 42 142 C52 136 62 140 66 150 C72 142 78 142 84 146Z" fill="' + wc + '"/><path d="M84 132 C64 110 40 102 22 108 M80 140 C66 126 52 124 42 132" stroke="' + shade(wc, -0.35) + '" stroke-width="2" fill="none"/>';
      back += '<g class="wing">' + mir(w) + "</g>";
    }
    if (ex.has("wings-feather")) {
      const f = hc, fl = shade(hc, 0.3), fs = shade(hc, -0.35);
      const w =
        '<g stroke="' + fs + '" stroke-width="1.6">' +
        '<ellipse cx="54" cy="124" rx="36" ry="12" transform="rotate(-28 54 124)" fill="' + f + '"/>' +
        '<ellipse cx="48" cy="142" rx="34" ry="11" transform="rotate(-12 48 142)" fill="' + shade(f, -0.1) + '"/>' +
        '<ellipse cx="52" cy="160" rx="30" ry="10" transform="rotate(6 52 160)" fill="' + f + '"/></g>' +
        '<ellipse cx="28" cy="112" rx="10" ry="5" transform="rotate(-28 28 112)" fill="' + fl + '"/>' +
        '<ellipse cx="20" cy="138" rx="10" ry="5" transform="rotate(-12 20 138)" fill="' + fl + '"/>';
      back += '<g class="wing">' + mir(w) + "</g>";
    }
    if (ex.has("wings-fairy")) {
      const w =
        '<ellipse cx="60" cy="112" rx="34" ry="18" transform="rotate(-32 60 112)" fill="#e6fbff" fill-opacity=".6" stroke="#9be7ff" stroke-width="2"/>' +
        '<ellipse cx="66" cy="146" rx="22" ry="12" transform="rotate(22 66 146)" fill="#ffe6fb" fill-opacity=".6" stroke="#ffb3ec" stroke-width="2"/>';
      back += '<g class="wing">' + mir(w) + "</g>";
    }
    if (ex.has("cape")) {
      const cc = L.capeColor || "#1a1220";
      back += '<path d="M76 118 Q56 170 46 234 L154 234 Q144 170 124 118Z" fill="' + cc + '"/><path d="M80 122 Q66 172 60 232 L140 232 Q134 172 120 122Z" fill="' + (L.accent && L.accent !== "#c9a227" ? shade(L.accent, -0.3) : "#7a0f2a") + '"/>';
    }
    if (ex.has("collar")) back += mir('<path d="M78 116 L58 74 L66 72 L90 108Z" fill="#1a1220"/><path d="M78 114 L62 78 L68 77 L88 108Z" fill="#7a0f2a"/>');
    if (ex.has("tail-dragon")) back += '<path d="M110 198 C150 210 176 196 186 170 C192 188 184 214 154 224 C132 230 116 220 106 210Z" fill="' + tc + '"/><path d="M150 214 l6 -12 l6 10 M166 206 l8 -10 l4 12 M178 192 l10 -6 l-2 12" fill="' + shade(tc, -0.25) + '"/>';
    if (ex.has("tail-devil")) back += '<path d="M108 196 C140 214 150 180 164 162" stroke="' + skD + '" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M164 150 L176 168 L158 170Z" fill="' + skD + '"/>';
    if (ex.has("tail-fox")) back += '<path d="M108 202 C150 220 192 192 182 132 C172 156 152 168 130 174 C116 180 108 190 108 202Z" fill="' + hc + '"/><path d="M182 132 C178 150 170 158 160 162 C170 148 174 140 182 132Z" fill="#fff8f0"/><ellipse cx="178" cy="142" rx="8" ry="12" transform="rotate(25 178 142)" fill="#fff8f0"/>';
    if (ex.has("tail-wolf")) back += '<path d="M108 200 C140 212 168 196 170 150 C160 170 144 176 128 180 C116 184 108 192 108 200Z" fill="' + hc + '"/><path d="M170 150 C168 166 160 174 150 178" stroke="' + hcD + '" stroke-width="3" fill="none"/>';
    if (ex.has("tail-cat")) back += '<path d="M110 196 C146 206 150 160 172 150" stroke="' + hc + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="172" cy="150" r="6" fill="' + hcD + '"/>';
    if (ex.has("tail-mouse")) back += '<path d="M110 200 C150 214 160 170 182 168" stroke="#f4a3b6" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    if (ex.has("tail-cow")) back += '<path d="M110 196 C134 204 140 184 150 176" stroke="' + skD + '" stroke-width="3" fill="none"/><path d="M146 168 l8 4 l-2 10 l-8 -4z" fill="' + hc + '"/>';
    if (body === "spider") {
      const legC = shade(tc, -0.2);
      let legs = "";
      [[84, 176, 40, 150, 14, 236], [84, 184, 34, 172, 24, 236], [86, 190, 44, 196, 40, 236], [88, 196, 60, 208, 58, 236]].forEach((p) => {
        legs += '<path d="M' + p[0] + " " + p[1] + " Q" + p[2] + " " + p[3] + " " + p[4] + " " + p[5] + '" stroke="' + legC + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
      });
      back += mir(legs) + '<ellipse cx="100" cy="200" rx="44" ry="30" fill="' + tc + '"/><path d="M92 190 L100 180 L108 190 L100 212Z" fill="#e63946" opacity=".85"/>';
    }
    if (body === "mimic") back += '<path d="M50 170 L58 126 Q100 114 142 126 L150 170Z" fill="#8d5a2b" stroke="#4a2c12" stroke-width="3"/><path d="M58 166 L64 132 Q100 122 136 132 L142 166Z" fill="#2a160a"/>';
    back += hairBack(L.style, hc, hcD, sk);

    /* ----- LOWER BODY ----- */
    const shoe = shade(oc, -0.45);
    const legs =
      '<rect x="86" y="194" width="11" height="38" rx="5" fill="' + sk + '"/><rect x="103" y="194" width="11" height="38" rx="5" fill="' + sk + '"/>' +
      '<ellipse cx="90" cy="233" rx="9" ry="5" fill="' + shoe + '"/><ellipse cx="110" cy="233" rx="9" ry="5" fill="' + shoe + '"/>';
    if (body === "normal" || body === "float") {
      if (L.outfit === "tunic" || L.outfit === "suit" || L.outfit === "crop") {
        lower += legs + '<path d="M78 158 L122 158 L124 210 L105 210 L100 186 L95 210 L76 210Z" fill="' + (L.outfit === "crop" ? shade(oc, -0.35) : ocD) + '"/>';
      } else if (L.outfit !== "robe" && L.outfit !== "gown") lower += legs;
      else lower += '<ellipse cx="88" cy="233" rx="9" ry="5" fill="' + shoe + '"/><ellipse cx="112" cy="233" rx="9" ry="5" fill="' + shoe + '"/>';
    } else if (body === "lamia" || body === "mermaid") {
      lower += '<path d="M80 156 C70 198 74 226 104 232 C140 238 172 230 180 210 C184 198 172 192 160 198 C150 206 132 212 118 206 C112 200 118 180 122 156Z" fill="' + tc + '"/>' +
        '<path d="M86 170 C82 200 88 220 108 224 M96 172 C94 196 98 214 116 216" stroke="' + shade(tc, 0.25) + '" stroke-width="3" fill="none" opacity=".6"/>';
      if (body === "mermaid") lower += '<path d="M176 206 C190 190 200 186 200 176 C196 194 198 210 200 226 C192 220 184 216 176 214Z" fill="' + shade(tc, 0.15) + '"/>';
    } else if (body === "ghost") {
      lower += '<path d="M76 150 C70 190 80 214 92 238 C96 224 102 228 106 240 C112 222 122 224 130 232 C128 200 126 176 124 150Z" fill="' + (L.outfit === "none" ? sk : oc) + '" opacity=".88"/>';
    } else if (body === "slime") {
      lower += '<path d="M56 234 C48 190 60 148 84 130 L116 130 C140 148 152 190 144 234 C128 240 114 232 100 238 C86 232 72 240 56 234Z" fill="' + sk + '" opacity=".9"/>' +
        '<ellipse cx="80" cy="170" rx="9" ry="20" fill="#fff" opacity=".32"/><circle cx="118" cy="200" r="5" fill="#fff" opacity=".3"/><circle cx="96" cy="214" r="3" fill="' + skD + '" opacity=".5"/>';
    } else if (body === "mimic") {
      lower += '<rect x="46" y="168" width="108" height="66" rx="7" fill="#a0672f" stroke="#4a2c12" stroke-width="3"/>' +
        '<rect x="58" y="168" width="10" height="66" fill="#d4a017"/><rect x="132" y="168" width="10" height="66" fill="#d4a017"/>' +
        '<rect x="92" y="182" width="16" height="20" rx="3" fill="#d4a017" stroke="#8a6a0a" stroke-width="2"/><circle cx="100" cy="190" r="3" fill="#2a160a"/>' +
        '<path d="M50 170 l6 9 l6 -9 l6 9 l6 -9 M132 170 l6 9 l6 -9 l6 9" fill="#fff"/>' +
        '<path d="M112 170 C116 200 132 206 124 226 C120 232 112 228 114 216 C116 204 106 196 104 170Z" fill="#ff5d8f"/>';
    }

    /* ----- TORSO / OUTFIT ----- */
    if (body !== "slime") {
      const o = L.outfit;
      if (o === "crop" || o === "shell" || o === "none" || body === "mimic") torso += '<path d="M80 118 Q100 112 120 118 L122 162 L78 162Z" fill="' + sk + '"/>';
      if (o === "dress" || o === "rags" || o === "stripes" || o === "leaf" || o === "armor") {
        let hem = "L140 208 Q100 218 60 208";
        if (o === "rags") hem = "L138 204 L130 212 L124 202 L116 214 L108 203 L100 215 L92 203 L84 214 L76 202 L68 212 L62 204";
        if (body === "ghost") hem = "L130 168 L70 168";
        if (body === "mimic" || body === "lamia" || body === "mermaid" || body === "spider") hem = "L124 166 L76 166";
        torso += '<path d="M79 120 Q100 112 121 120 L124 156 ' + hem + ' L76 156Z" fill="' + oc + '"/>';
        if (body === "normal" || body === "float") torso += '<path d="M100 160 L124 156 L140 208 Q122 214 104 214Z" fill="' + ocD + '" opacity=".35"/>';
        if (o === "stripes") torso += '<path d="M78 136 L122 136 L123 146 L77 146Z M76 162 L126 162 L130 174 L72 174Z M68 188 L134 188 L138 198 L64 198Z" fill="#1d1d24"/>';
        if (o === "leaf") torso += '<path d="M64 206 Q70 190 82 196 Q86 210 76 214Z M92 214 Q94 196 106 198 Q110 214 98 218Z M118 212 Q120 194 134 198 Q136 212 124 214Z" fill="' + shade(oc, 0.2) + '"/>';
        if (o === "armor") torso += '<path d="M82 128 L118 128 M80 142 L120 142" stroke="' + ocL + '" stroke-width="3"/><circle cx="100" cy="134" r="5" fill="' + ac + '"/>';
        torso += '<path d="M77 157 L123 157" stroke="' + ac + '" stroke-width="4"/>';
      } else if (o === "gown") {
        const hem = body === "normal" || body === "float" ? "L148 232 Q100 240 52 232" : "L124 166 L76 166";
        torso += '<path d="M79 120 Q100 112 121 120 L124 156 ' + hem + ' L76 156Z" fill="' + oc + '"/><path d="M100 158 L124 156 L148 232 Q124 238 104 238Z" fill="' + ocD + '" opacity=".4"/><path d="M77 157 L123 157" stroke="' + ac + '" stroke-width="4"/><path d="M88 120 L100 140 L112 120" fill="none" stroke="' + ac + '" stroke-width="2.5"/>';
      } else if (o === "robe") {
        const hem = body === "normal" || body === "float" ? "L138 232 L62 232" : "L126 166 L74 166";
        torso += '<path d="M79 120 Q100 112 121 120 ' + hem + 'Z" fill="' + oc + '"/><path d="M100 124 L100 232" stroke="' + ac + '" stroke-width="3"/><path d="M84 120 L100 138 L116 120" fill="none" stroke="' + ac + '" stroke-width="3"/>';
      } else if (o === "tunic" || o === "suit") {
        torso += '<path d="M79 120 Q100 112 121 120 L125 176 L75 176Z" fill="' + oc + '"/><path d="M75 162 L125 162" stroke="' + (o === "suit" ? "#1d1d24" : ac) + '" stroke-width="4"/>';
        if (o === "suit") torso += '<path d="M96 120 L100 150 L104 120Z" fill="#e63946"/><path d="M90 118 L100 132 L110 118" fill="#fff"/>';
      } else if (o === "crop") {
        torso += '<path d="M80 120 Q100 113 120 120 L122 144 Q100 150 78 144Z" fill="' + oc + '"/>';
      } else if (o === "shell") {
        torso += '<ellipse cx="90" cy="134" rx="10" ry="8" fill="' + oc + '"/><ellipse cx="110" cy="134" rx="10" ry="8" fill="' + oc + '"/><path d="M84 134 L96 134 M104 134 L116 134" stroke="' + shade(oc, -0.2) + '" stroke-width="1.5"/>';
      }
      if (ex.has("ribs")) torso += '<path d="M86 128 Q100 132 114 128 M84 136 Q100 141 116 136 M86 144 Q100 148 114 144" stroke="#5a5a66" stroke-width="2.5" fill="none" opacity=".7"/>';
    }

    /* ----- ARMS (pose depends on mood) ----- */
    let la = "M82 124 Q70 150 70 176", ra = "M118 124 Q130 150 130 176", lh = [70, 178], rh = [130, 178];
    if (mood === "hostile") { la = "M82 124 Q62 140 80 152"; ra = "M118 124 Q138 140 120 152"; lh = [80, 152]; rh = [120, 152]; }
    else if (mood === "friendly") { ra = "M118 124 Q140 110 138 86"; rh = [138, 84]; }
    else if (mood === "smitten") { la = "M82 124 Q70 146 94 152"; ra = "M118 124 Q130 146 106 152"; lh = [94, 151]; rh = [106, 151]; }
    else if (mood === "hurt" || mood === "dizzy") { la = "M82 124 Q60 126 52 108"; ra = "M118 124 Q140 126 148 108"; lh = [52, 106]; rh = [148, 106]; }
    if (body === "mimic") { la = "M82 124 Q66 150 64 166"; ra = "M118 124 Q134 150 136 166"; lh = [64, 168]; rh = [136, 168]; }
    const armC = body === "slime" ? sk : sk;
    const aw = body === "slime" ? 13 : 10;
    arms += '<path d="' + la + '" stroke="' + armC + '" stroke-width="' + aw + '" fill="none" stroke-linecap="round"/><path d="' + ra + '" stroke="' + armC + '" stroke-width="' + aw + '" fill="none" stroke-linecap="round"/>';
    arms += '<circle cx="' + lh[0] + '" cy="' + lh[1] + '" r="6.5" fill="' + sk + '"/><circle cx="' + rh[0] + '" cy="' + rh[1] + '" r="6.5" fill="' + sk + '"/>';
    if (body !== "slime" && L.outfit !== "crop" && L.outfit !== "shell" && L.outfit !== "none") {
      if (L.outfit === "robe") arms += mir('<path d="M76 120 Q64 140 60 160 L76 162 Q80 140 86 126Z" fill="' + oc + '"/>');
      else if (L.outfit === "armor") arms += mir('<ellipse cx="78" cy="123" rx="11" ry="9" fill="' + ocL + '" stroke="' + ocD + '" stroke-width="2"/>');
      else arms += mir('<ellipse cx="80" cy="124" rx="9" ry="8" fill="' + oc + '"/>');
    }
    if (ex.has("phone")) arms += '<rect x="' + (rh[0] - 6) + '" y="' + (rh[1] - 16) + '" width="12" height="20" rx="2" fill="#1d1d24"/><rect x="' + (rh[0] - 4) + '" y="' + (rh[1] - 14) + '" width="8" height="14" fill="#4cc9f0"/>';

    /* ----- HEAD ----- */
    if (body !== "slime") head += '<rect x="93" y="102" width="14" height="18" fill="' + skD + '"/>';
    if (ex.has("scarf")) head += '<path d="M84 110 Q100 120 116 110 L118 120 Q100 130 82 120Z" fill="' + (L.accent || "#e63946") + '"/><path d="M110 118 L116 140 L106 138Z" fill="' + (L.accent || "#e63946") + '"/>';
    head += earsSide(L.ears, sk, skD, tc);
    const wide = L.ears === "pointy" || L.nose === "snout" ? 33 : 30;
    head += '<ellipse cx="100" cy="78" rx="' + wide + '" ry="32" fill="' + sk + '"/>';
    head += '<ellipse cx="100" cy="100" rx="' + (wide - 8) + '" ry="8" fill="' + skD + '" opacity=".18"/>';
    if (body === "slime") head += '<ellipse cx="86" cy="62" rx="8" ry="5" fill="#fff" opacity=".35"/>';

    /* ----- FACE ----- */
    face += eyes(L, mood);
    face += brows(mood, L.eyes, shade(hc === "none" ? "#3d2b1f" : hc, -0.35));
    face += nose(L.nose, sk);
    face += mouth(L.mouth, mood);
    if (mood === "smitten" || mood === "friendly" || ex.has("blush")) face += '<ellipse cx="79" cy="93" rx="6.5" ry="3.5" fill="#ff5c8a" opacity=".45"/><ellipse cx="121" cy="93" rx="6.5" ry="3.5" fill="#ff5c8a" opacity=".45"/>';
    if (ex.has("freckles")) face += '<g fill="' + shade(sk, -0.35) + '"><circle cx="80" cy="90" r="1.2"/><circle cx="84" cy="93" r="1.2"/><circle cx="78" cy="94" r="1"/><circle cx="120" cy="90" r="1.2"/><circle cx="116" cy="93" r="1.2"/><circle cx="122" cy="94" r="1"/></g>';
    if (ex.has("mole")) face += '<circle cx="111" cy="97" r="1.6" fill="#2a1b2e"/>';
    if (ex.has("stitches")) face += '<path d="M112 66 L126 80 M114 72 L118 68 M118 76 L122 72 M122 80 L126 76" stroke="#3d2b1f" stroke-width="1.6" fill="none"/>';
    if (ex.has("scar")) face += '<path d="M106 70 L118 92" stroke="' + shade(sk, -0.35) + '" stroke-width="2.4"/>';
    if (ex.has("bandaid")) face += '<g transform="rotate(-20 82 96)"><rect x="74" y="92" width="16" height="7" rx="3" fill="#f6d5a8"/><circle cx="80" cy="95.5" r=".8" fill="#c9a27a"/><circle cx="84" cy="95.5" r=".8" fill="#c9a27a"/></g>';
    if (ex.has("nosering")) face += '<circle cx="100" cy="95" r="3" fill="none" stroke="#ffd60a" stroke-width="1.6"/>';
    if (ex.has("tattoo")) face += '<path d="M120 98 l2 -4 l2 4 l-4 -2.5 h4z" fill="#2a1b2e"/>';
    if (ex.has("earrings")) face += '<circle cx="70" cy="94" r="3" fill="#ffd60a"/><circle cx="130" cy="94" r="3" fill="#ffd60a"/>';

    /* ----- FRONT HAIR + HEADWEAR ----- */
    fhair += hairFront(L.style, hc, hcD, sk);
    fhair += earsTop(L.ears, hc, sk);
    if (L.style === "braid") fhair += '<g fill="' + hc + '" stroke="' + hcD + '" stroke-width="1.5"><ellipse cx="126" cy="106" rx="8" ry="10"/><ellipse cx="128" cy="124" rx="8" ry="10"/><ellipse cx="129" cy="142" rx="7" ry="9"/><ellipse cx="130" cy="158" rx="6" ry="8"/></g><circle cx="130" cy="168" r="4" fill="' + ac + '"/>';
    top += headwear(L, ex, hc, hcD, oc, ac, sk);

    let core = back + lower + torso + arms + head + face + fhair + top;
    if (ghosty) core = '<g opacity="' + (body === "ghost" ? 0.9 : 0.95) + '">' + core + "</g>";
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
      case "long": return '<path d="M68 74 Q66 34 100 32 Q134 34 132 74 L140 154 Q120 162 100 158 Q80 162 60 154Z" fill="' + hc + '"/><path d="M128 80 L136 150 Q124 156 116 154Z" fill="' + hcD + '" opacity=".4"/>';
      case "bob": return '<path d="M66 78 Q64 36 100 34 Q136 36 134 78 L138 112 Q118 118 100 114 Q82 118 62 112Z" fill="' + hc + '"/>';
      case "pony": return '<path d="M68 76 Q66 38 100 36 Q134 38 132 76 L132 94 L68 94Z" fill="' + hc + '"/><path d="M124 46 Q166 50 160 110 Q154 136 144 148 Q148 110 126 80Z" fill="' + hc + '"/><circle cx="128" cy="48" r="5" fill="' + shade(hc, 0.4) + '"/>';
      case "twin": return '<path d="M68 76 Q66 38 100 36 Q134 38 132 76 L132 96 L68 96Z" fill="' + hc + '"/>' + mir('<path d="M70 56 Q34 66 36 122 Q38 152 52 166 Q48 120 74 86Z" fill="' + hc + '"/><circle cx="68" cy="56" r="5" fill="' + shade(hc, 0.4) + '"/>');
      case "bun": return '<path d="M68 76 Q66 38 100 36 Q134 38 132 76 L132 98 L68 98Z" fill="' + hc + '"/><circle cx="100" cy="30" r="17" fill="' + hc + '"/><path d="M88 24 Q100 18 110 26" stroke="' + shade(hc, 0.3) + '" stroke-width="2" fill="none"/>';
      case "braid": return '<path d="M68 76 Q66 38 100 36 Q134 38 132 76 L132 96 L68 96Z" fill="' + hc + '"/>';
      case "short": return '<path d="M68 76 Q66 40 100 38 Q134 40 132 76 L132 90 Q100 94 68 90Z" fill="' + hc + '"/>';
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
      case "long": case "bob": case "twin": case "pony": case "bun": case "braid": case "short":
        return '<path d="M68 80 Q64 40 100 38 Q136 40 132 80 Q128 62 116 58 Q114 68 104 68 Q100 56 90 60 Q84 68 74 64 Q70 70 68 80Z" fill="' + hc + '"/>' + hl;
      case "wild":
        return '<g fill="' + hc + '"><circle cx="78" cy="56" r="12"/><circle cx="96" cy="50" r="13"/><circle cx="114" cy="52" r="12"/><circle cx="126" cy="62" r="9"/><circle cx="72" cy="66" r="8"/></g>' + hl;
      case "messy":
        return '<path d="M68 78 L70 54 L80 60 L84 44 L94 56 L100 42 L106 56 L116 44 L120 60 L130 54 L132 78 Q124 64 112 66 L100 60 L88 66 Q76 64 68 78Z" fill="' + hc + '"/>';
      case "mohawk":
        return '<path d="M70 70 Q72 50 100 46 Q128 50 130 70" stroke="' + shade(sk, -0.25) + '" stroke-width="5" fill="none" opacity=".5"/><path d="M90 52 Q92 6 100 0 Q108 6 110 52 Q100 46 90 52Z" fill="' + hc + '"/>';
      case "drip":
        return '<path d="M70 74 Q68 42 100 40 Q132 42 130 74 Q124 60 110 60 Q108 72 102 74 Q100 82 96 74 Q94 62 84 62 Q76 64 70 74Z" fill="' + hc + '" opacity=".95"/><ellipse cx="84" cy="50" rx="6" ry="3" fill="#fff" opacity=".4"/>';
      case "leaf":
        return '<g fill="' + shade(hc, 0.12) + '"><ellipse cx="80" cy="56" rx="10" ry="18" transform="rotate(50 80 56)"/><ellipse cx="100" cy="50" rx="10" ry="18" transform="rotate(90 100 50)"/><ellipse cx="120" cy="56" rx="10" ry="18" transform="rotate(-50 120 56)"/></g>';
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
    const t = L.eyes, ec = L.eyeColor || "#3d2b1f";
    const heart = (x, y, s) => '<path d="M' + x + " " + (y + 3 * s) + " C" + (x - 7 * s) + " " + (y - 3 * s) + " " + (x - 3 * s) + " " + (y - 8 * s) + " " + x + " " + (y - 4 * s) + " C" + (x + 3 * s) + " " + (y - 8 * s) + " " + (x + 7 * s) + " " + (y - 3 * s) + " " + x + " " + (y + 3 * s) + 'Z" fill="#ff3d7f"/>';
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
        case "lashes":
        default:
          return '<ellipse cx="' + x + '" cy="' + y + '" rx="6.5" ry="8" fill="#fff"/><ellipse cx="' + (x + 0.5) + '" cy="' + (y + 1) + '" rx="4.6" ry="6" fill="' + ec + '"/><circle cx="' + (x + 0.5) + '" cy="' + (y + 2) + '" r="2.4" fill="' + INK + '"/><circle cx="' + (x + 2.2) + '" cy="' + (y - 2) + '" r="1.7" fill="#fff"/>' +
            (t === "lashes" ? '<path d="M' + (x - 7) + " " + (y - 5) + " Q" + x + " " + (y - 10) + " " + (x + 7) + " " + (y - 5) + '" stroke="' + INK + '" stroke-width="2.4" fill="none"/>' : "");
      }
    };
    if (t === "cyclops") {
      return '<ellipse cx="100" cy="78" rx="13" ry="14" fill="#fff"/><ellipse cx="100" cy="80" rx="9" ry="10" fill="' + ec + '"/><circle cx="100" cy="81" r="4.2" fill="' + INK + '"/><circle cx="104" cy="75" r="2.6" fill="#fff"/>';
    }
    if (t === "many") {
      let s = "";
      [[87, 84, 3.4], [113, 84, 3.4], [91, 75, 2.6], [109, 75, 2.6], [80, 77, 2], [120, 77, 2]].forEach((e) => {
        s += '<circle cx="' + e[0] + '" cy="' + e[1] + '" r="' + e[2] + '" fill="' + (mood === "smitten" ? "#ff3d7f" : ec) + '"/><circle cx="' + (e[0] + 0.8) + '" cy="' + (e[1] - 0.8) + '" r="' + e[2] * 0.35 + '" fill="#fff"/>';
      });
      return s;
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
  function mouth(t, mood) {
    const m = "#6b1f2a";
    const soft = t === "smile" || t === "open" || t === "flat" || t === "blep" || t === "smirk" || t === "lips";
    if (mood === "hostile" && soft) return '<path d="M91 103 L95 99 L99 103 L103 99 L107 103 L109 101" stroke="' + m + '" stroke-width="2.2" fill="none" stroke-linejoin="round"/>';
    if ((mood === "smitten" || mood === "hurt") && soft) return '<path d="M92 98 Q100 110 108 98Z" fill="' + m + '"/><path d="M96 104 Q100 108 104 104" fill="#ff7aa2"/>';
    const frown = mood === "hostile";
    switch (t) {
      case "grin": return '<path d="M88 97 Q100 112 112 97Z" fill="' + m + '"/><path d="M90 98 L110 98 L108.5 101 L91.5 101Z" fill="#fff"/>';
      case "smirk": return '<path d="M92 101 Q102 104 110 96" stroke="' + m + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      case "open": return '<ellipse cx="100" cy="101" rx="6" ry="5" fill="' + m + '"/><ellipse cx="100" cy="104" rx="3.5" ry="1.8" fill="#ff7aa2"/>';
      case "flat": return '<path d="M93 101 L107 101" stroke="' + m + '" stroke-width="2.4" stroke-linecap="round"/>';
      case "fangs": return '<path d="M92 ' + (frown ? 102 : 99) + " Q100 " + (frown ? 97 : 106) + " 108 " + (frown ? 102 : 99) + '" stroke="' + m + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M94 100 L96 107 L98 100.5Z M102 100.5 L104 107 L106 100Z" fill="#fff"/>';
      case "tusks": return '<path d="M89 ' + (frown ? 103 : 100) + " Q100 " + (frown ? 98 : 106) + " 111 " + (frown ? 103 : 100) + '" stroke="' + m + '" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M89 102 L85 88 L94 100Z M111 102 L115 88 L106 100Z" fill="#fff8e1" stroke="#d8c9a0" stroke-width="1"/>';
      case "blep": return '<path d="M92 99 Q100 105 108 99" stroke="' + m + '" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M98 102 Q100 110 104 102Z" fill="#ff7aa2"/>';
      case "teeth": return '<rect x="89" y="96" width="22" height="8" rx="2" fill="#fff" stroke="' + INK + '" stroke-width="1.4"/><path d="M94.5 96 L94.5 104 M100 96 L100 104 M105.5 96 L105.5 104" stroke="' + INK + '" stroke-width="1.2"/>';
      case "lips": return '<path d="M92 100 Q96 96.5 100 98.5 Q104 96.5 108 100 Q100 106 92 100Z" fill="#c9184a"/>';
      case "smile":
      default: return '<path d="M92 99 Q100 106 108 99" stroke="' + m + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    }
  }
  function headwear(L, ex, hc, hcD, oc, ac, sk) {
    let s = "";
    if (ex.has("mushcap")) s += '<path d="M42 68 Q46 10 100 6 Q154 10 158 68 Q100 80 42 68Z" fill="' + hc + '"/><path d="M42 68 Q100 80 158 68 Q100 86 42 68Z" fill="' + shade(hc, -0.3) + '"/><g fill="#fffbe6"><circle cx="72" cy="36" r="8"/><circle cx="104" cy="22" r="7"/><circle cx="130" cy="44" r="9"/><circle cx="92" cy="50" r="5"/><circle cx="56" cy="56" r="4"/></g>';
    if (ex.has("snakehair")) {
      const sc = hc, pts = [[70, 56, 40, 30], [80, 46, 62, 12], [94, 42, 88, 2], [108, 42, 116, 2], [120, 46, 140, 12], [130, 56, 160, 30], [134, 72, 168, 62], [66, 72, 32, 62]];
      pts.forEach((p, i) => {
        const cx = (p[0] + p[2]) / 2 + (i % 2 ? 8 : -8), cy = (p[1] + p[3]) / 2;
        s += '<path d="M' + p[0] + " " + p[1] + " Q" + cx + " " + cy + " " + p[2] + " " + p[3] + '" stroke="' + sc + '" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="' + p[2] + '" cy="' + p[3] + '" rx="6" ry="5" fill="' + shade(sc, -0.1) + '"/><circle cx="' + (p[2] - 2) + '" cy="' + (p[3] - 1) + '" r="1.2" fill="#e63946"/><circle cx="' + (p[2] + 2) + '" cy="' + (p[3] - 1) + '" r="1.2" fill="#e63946"/>';
      });
      s += '<path d="M68 72 Q70 44 100 42 Q130 44 132 72 Q120 58 100 58 Q80 58 68 72Z" fill="' + shade(hc, -0.15) + '"/>';
    }
    if (ex.has("horns")) {
      const hn = L.hornColor || "#3d2b1f";
      s += mir('<path d="M82 52 Q66 32 60 10 Q78 22 92 46Z" fill="' + hn + '"/><path d="M80 48 Q70 34 66 20" stroke="' + shade(hn, 0.3) + '" stroke-width="2" fill="none"/>');
    }
    if (ex.has("bighorns")) s += mir('<path d="M76 58 Q38 58 26 26 Q46 40 62 42 Q76 44 86 52Z" fill="#f1e3c6" stroke="#bfa98a" stroke-width="2"/>');
    if (ex.has("smallhorns")) s += mir('<path d="M84 50 L78 32 L93 46Z" fill="' + (L.hornColor || "#2a1b2e") + '"/>');
    if (ex.has("antennae")) s += mir('<path d="M90 48 Q84 24 76 16" stroke="#1d1d24" stroke-width="2.4" fill="none"/><circle cx="76" cy="15" r="4.5" fill="#1d1d24"/>');
    if (ex.has("headband")) s += '<path d="M70 62 Q100 52 130 62 L130 68 Q100 58 70 68Z" fill="' + (L.accent || "#e63946") + '"/>';
    if (ex.has("circlet")) s += '<path d="M70 62 Q100 52 130 62" stroke="' + (L.accent || "#ffd60a") + '" stroke-width="3" fill="none"/><path d="M100 50 L104 57 L100 63 L96 57Z" fill="#4cc9f0"/>';
    if (ex.has("crown")) s += '<path d="M74 48 L78 22 L90 38 L100 14 L110 38 L122 22 L126 48Z" fill="#ffd60a" stroke="#b8860b" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="36" r="4" fill="#e63946"/><circle cx="84" cy="42" r="2.6" fill="#4cc9f0"/><circle cx="116" cy="42" r="2.6" fill="#4cc9f0"/>';
    if (ex.has("tiara")) s += '<path d="M80 52 L86 40 L93 47 L100 32 L107 47 L114 40 L120 52Z" fill="#caf0f8" stroke="#90e0ef" stroke-width="2" stroke-linejoin="round"/>';
    if (ex.has("halo")) s += '<ellipse cx="100" cy="18" rx="24" ry="6" fill="none" stroke="#ffd60a" stroke-width="4"/>';
    if (ex.has("bow")) s += '<g transform="translate(124 50)"><path d="M0 0 L-14 -9 L-14 9Z M0 0 L14 -9 L14 9Z" fill="' + (L.bowColor || "#ff5c8a") + '"/><circle r="4" fill="' + shade(L.bowColor || "#ff5c8a", -0.2) + '"/></g>';
    if (ex.has("flower")) s += '<g transform="translate(126 56)"><g fill="#ffafcc"><circle cx="0" cy="-6" r="5"/><circle cx="6" cy="-2" r="5"/><circle cx="4" cy="5" r="5"/><circle cx="-4" cy="5" r="5"/><circle cx="-6" cy="-2" r="5"/></g><circle r="3.5" fill="#ffd60a"/></g>';
    if (ex.has("minerhat")) s += '<path d="M66 60 Q68 28 100 26 Q132 28 134 60Z" fill="#ffd60a"/><path d="M62 60 L138 60" stroke="#b8860b" stroke-width="4"/><circle cx="100" cy="40" r="7" fill="#fffbe6" stroke="#b8860b" stroke-width="2"/>';
    if (ex.has("witchhat")) s += '<ellipse cx="100" cy="50" rx="52" ry="10" fill="' + oc + '"/><path d="M66 50 Q86 22 94 -6 Q102 -28 130 -34 Q114 -16 116 8 Q118 32 134 50Z" fill="' + oc + '"/><path d="M68 46 Q100 38 132 46 L132 52 Q100 44 68 52Z" fill="' + ac + '"/><path d="M106 -10 Q112 10 114 30" stroke="' + shade(oc, 0.15) + '" stroke-width="3" fill="none"/>';
    if (ex.has("glasses")) s += '<g fill="none" stroke="#1d1d24" stroke-width="2.2"><circle cx="88" cy="82" r="9.5"/><circle cx="112" cy="82" r="9.5"/><path d="M97.5 82 L102.5 82 M78.5 80 L70 76 M121.5 80 L130 76"/></g><circle cx="85" cy="78" r="2" fill="#fff" opacity=".5"/>';
    if (ex.has("headset")) s += '<path d="M68 78 Q68 40 100 40 Q132 40 132 78" stroke="#1d1d24" stroke-width="4" fill="none"/><rect x="62" y="72" width="10" height="16" rx="4" fill="#1d1d24"/><path d="M68 88 Q76 100 92 100" stroke="#1d1d24" stroke-width="2.5" fill="none"/>';
    return s;
  }

  /* Portraits: head and shoulders only */
  A.portrait = function (L, mood, cls) {
    return '<svg class="' + (cls || "portrait") + '" viewBox="22 -24 156 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + A.charG(L, mood, { portrait: true, noAnim: true }) + "</svg>";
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
