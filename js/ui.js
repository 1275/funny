/* =========================================================
   RIZZ QUEST — ui.js
   Everything on screen: HUD, scene, log, buttons, modals,
   inventory, map, menus, title, game over, victory.
   ========================================================= */
(function (G) {
  "use strict";
  const R = G.R;
  const U = (G.ui = {});
  const $ = (s) => document.querySelector(s);
  const md = (s) => G.md(s);
  let els = {};

  U.init = function () {
    els = {
      app: $("#app"), view: $("#view"), scene: $("#scene"), log: $("#log"), actions: $("#actions"), dpad: $("#dpad"),
      hp: $("#hpFill"), hpT: $("#hpTxt"), vb: $("#vbFill"), vbT: $("#vbTxt"), xp: $("#xpFill"), name: $("#pName"), lvl: $("#pLvl"),
      gold: $("#gold"), clock: $("#clock"), status: $("#statusRow"), mini: $("#minimap"), tag: $("#encTag"), ebar: $("#enemyBar"),
      floaters: $("#floaters"), modal: $("#modal"), toasts: $("#toasts"), title: $("#title"), biome: $("#biomeTag"),
    };
    els.dpad.addEventListener("click", (ev) => {
      const b = ev.target.closest("button[data-dir]");
      if (b) press(b, () => G.move(b.dataset.dir));
    });
    els.actions.addEventListener("click", (ev) => {
      const b = ev.target.closest("button[data-act]");
      if (!b || b.disabled) return;
      const a = currentActions().find((x) => x.id === b.dataset.act);
      if (a) press(b, a.fn);
    });
    els.mini.addEventListener("click", () => { if (G.S) U.mapModal(); });
    els.status.addEventListener("click", (ev) => {
      if (!G.S || U.isOpen() || G.S.mode !== "explore") return;
      if (ev.target.closest("[data-partner]")) { G.audio.init(); G.audio.play("flirt"); G.social.partner(); }
    });
    els.log.addEventListener("click", () => { if (G.S) U.logModal(); });
    $("#btnMenu").addEventListener("click", () => { if (G.S) U.menu(); });
    els.modal.addEventListener("click", onModalClick);
    document.addEventListener("keydown", onKey);
  };

  /* ---------- button press wrapper: kazoo + lag curses live here ---------- */
  function press(btn, fn) {
    const S = G.S;
    if (!S || S.mode === "dead" || U.isOpen()) return;
    G.audio.init();
    const fx = G.activeFx();
    if (fx.kazoo) G.audio.play("kazoo");
    else G.audio.play("click");
    const run = () => {
      btn.classList.remove("lagging");
      if (G.S !== S || S.mode === "dead") return;
      try { fn(); } catch (e) { console.error(e); }
      S.actions = (S.actions || 0) + 1;
      U.render();
      G.saveGame();
    };
    if (fx.lag) { btn.classList.add("lagging"); setTimeout(run, 700); }
    else run();
  }
  function onKey(ev) {
    if (!G.S || ev.target.tagName === "INPUT") return;
    if (U.isOpen()) { if (ev.key === "Escape" && cur && !cur.noClose) U.closeModal(); return; }
    const map = { ArrowUp: "n", w: "n", ArrowDown: "s", s: "s", ArrowLeft: "w", a: "w", ArrowRight: "e", d: "e" };
    const dir = map[ev.key];
    if (dir && G.S.mode === "explore") {
      ev.preventDefault();
      const b = els.dpad.querySelector('[data-dir="' + dir + '"]');
      press(b, () => G.move(dir));
      return;
    }
    const n = parseInt(ev.key, 10);
    if (n >= 1 && n <= 8) {
      const b = els.actions.children[n - 1];
      if (b) b.click();
    }
  }

  /* ================= LOG ================= */
  U.log = function (t, c) {
    const S = G.S;
    if (!S) return;
    const txt = G.textFx(t);
    S.log.push({ t: txt, c: c || "" });
    if (S.log.length > 90) S.log.splice(0, S.log.length - 90);
    renderLog();
  };
  function renderLog() {
    const S = G.S;
    if (!S || !els.log) return;
    const last = S.log.slice(-14);
    els.log.innerHTML = last.map((l, i) => '<p class="' + G.esc(l.c) + (i < last.length - 4 ? " old" : "") + '">' + md(l.t) + "</p>").join("");
    els.log.scrollTop = els.log.scrollHeight;
  }

  /* ================= RENDER ================= */
  let lastSig = "", ov = null, ovTimer = null;
  U.render = function () {
    const S = G.S;
    if (!S || !els.app) return;
    const p = S.p, fx = G.activeFx();
    const mh = G.maxHp(), mv = G.maxVibes();
    els.name.textContent = p.name;
    els.lvl.textContent = "Lv " + p.level;
    els.hp.style.width = G.clamp((p.hp / mh) * 100, 0, 100) + "%";
    els.hpT.textContent = "HP " + Math.max(0, p.hp) + "/" + mh;
    els.vb.style.width = G.clamp((p.vibes / mv) * 100, 0, 100) + "%";
    els.vbT.textContent = "Vibes " + p.vibes + "/" + mv;
    els.xp.style.width = G.clamp((p.xp / G.xpNext()) * 100, 0, 100) + "%";
    els.gold.textContent = "💰 " + p.gold;
    const h = G.hourOfDay();
    els.clock.textContent = (G.isNight() ? "🌙" : "☀️") + " Day " + G.day() + " · " + String(h).padStart(2, "0") + ":00";
    els.hp.parentNode.classList.toggle("low", p.hp / mh < 0.3);
    // status row: rent, effects, fragments, companion
    let st = "";
    if (!S.flags.rentFree) {
      const dl = S.rentDue - G.day();
      st += '<span class="pill rent' + (dl <= 1 ? " hot" : "") + '">🏠 ' + S.rentAmt + "g " + (dl <= 0 ? "DUE" : "in " + dl + "d") + "</span>";
    }
    st += '<span class="pill">🗺️ ' + S.frags + "/3</span>";
    for (const id in S.effects) {
      const e = G.EFFECTS[id];
      if (e) st += '<span class="pill' + (e.bad ? " bad" : " good") + '" title="' + G.esc(e.n) + '">' + e.i + " " + S.effects[id] + "</span>";
    }
    if (S.comp) st += '<button class="pill comp" data-partner="1" title="Spend time with her">' + G.art.portrait(S.comp.look, "smitten", "mini") + " " + G.compStatus().i + " " + G.esc(S.comp.name) + " " + Math.round(S.comp.aff) + "💗</button>";
    els.status.innerHTML = st;
    // fx classes
    els.app.classList.toggle("fx-comic", !!fx.comic);
    els.app.classList.toggle("fx-gray", !!fx.gray);
    els.view.classList.toggle("fx-dark", !!fx.dark);
    els.view.classList.toggle("fx-flip", !!fx.flip);
    els.view.classList.toggle("fx-trippy", !!fx.trippy);
    els.app.classList.toggle("combat", S.mode === "combat");
    renderView();
    renderTag();
    renderMini();
    renderButtons(fx);
    renderLog();
  };

  function viewContent() {
    const S = G.S, c = G.here();
    if (ov && Date.now() < ov.until) return { look: ov.look, mood: ov.mood, elite: ov.elite };
    if (!c) return null;
    if (c.char) {
      const ch = c.char;
      return { look: ch.look, mood: G.social.viewMood(ch), elite: ch.elite, big: c.kind === "boss" || c.kind === "landlady", backdrop: c.kind === "tavern" ? "tavern" : c.kind === "boss" ? "throne" : null };
    }
    if (c.kind === "home") return { art: "home" };
    if (c.kind === "shrine") return { art: "shrine" };
    if (c.kind === "chest") return { art: c.opened ? "chest_open" : "chest" };
    if (c.kind === "event") {
      const ev = G.EVENTS.find((e) => e.id === c.ev);
      if (!ev || (c.done && !ev.keep)) return null;
      if (ev.art.indexOf("emoji:") === 0) return { emoji: ev.art.slice(6) };
      return { art: ev.art };
    }
    return null;
  }
  function renderView() {
    const S = G.S, p = S.p, t = G.curTile();
    const vc = viewContent();
    const sig = [p.x, p.y, G.hourOfDay(), t.b, JSON.stringify(vc ? [vc.art, vc.emoji, vc.mood, vc.elite, vc.look && vc.look.skin, vc.look && vc.look.hair, vc.backdrop] : 0)].join("|");
    if (sig === lastSig) return;
    lastSig = sig;
    const seed = G.hash(p.x, p.y, S.seed) * 1e9;
    let content = vc;
    if (vc && vc.backdrop) content = Object.assign({}, vc, { throne: vc.backdrop === "throne" });
    let svg = G.art.scene(t.b, seed | 0, G.hourOfDay(), content);
    if (vc && vc.backdrop === "tavern") svg = svg.replace('<ellipse cx="200" cy="284"', '<g transform="translate(200 214) scale(.55)" opacity=".95">' + G.art.obj("tavern") + '</g><ellipse cx="200" cy="284"');
    els.scene.innerHTML = svg;
    els.biome.textContent = G.BIOMES[t.b].n + "  ·  " + p.x + ", " + -p.y;
  }
  function renderTag() {
    const S = G.S, c = G.here();
    let html = "";
    if (c && c.char) {
      const ch = c.char, sp = G.SPECIES[ch.sp];
      const P = G.persOf(ch), stg = G.stageOf(ch.aff);
      html = '<b>' + G.esc(ch.name) + "</b> <span>" + G.esc(sp.n) + " · Lv " + ch.level + (ch.elite ? " ★" : "") + '</span> <span class="ptag" title="' + G.esc(P.n) + '">' + P.i + " " + G.esc(P.n) + '</span> <span class="mood m-' + ch.mood + '">' + ch.mood + "</span>" + (ch.aff ? ' <span class="aff">' + stg.i + " " + ch.aff + "💗</span>" : "");
      if (c.kind === "merchant" || c.kind === "tavern") html += ' <span class="pill gold">shop</span>';
    } else if (c) {
      const names = { home: "🏠 Your Apartment (Unit 0,0)", shrine: "⛩️ Shrine of " + (G.godOf(c.god) || {}).n, chest: c.opened ? "Empty chest" : "📦 Treasure chest" };
      if (names[c.kind]) html = "<b>" + G.esc(names[c.kind]) + "</b>";
    }
    els.tag.innerHTML = html;
    els.tag.hidden = !html;
    const e = S.mode === "combat" ? G.combat.enemy() : null;
    els.ebar.hidden = !e;
    if (e) {
      els.ebar.querySelector(".ename").textContent = e.name + " · " + Math.max(0, e.hp) + "/" + e.maxHp;
      els.ebar.querySelector("i").style.width = G.clamp((e.hp / e.maxHp) * 100, 0, 100) + "%";
      const cb = S.cb || {};
      els.ebar.querySelector(".estat").textContent = [cb.e && cb.e.stun ? "💫" : "", cb.e && cb.e.confuse ? "😵" : "", cb.e && cb.e.buff ? "💪" : "", cb.e && cb.e.def ? "🛡️" : "", e.aff ? e.aff + "💗" : "", cb.p && cb.p.stun ? " you:💫" : "", cb.p && cb.p.blind ? " you:🙈" : ""].join(" ");
    }
  }
  const MM_ICON = { home: "🏠", merchant: "💰", tavern: "🍺", shrine: "⛩️", chest: "📦", boss: "💀", wanderer: "⭐" };
  function cellHtml(t, isMe, dir) {
    if (isMe) return '<i class="me d-' + dir + '">▲</i>';
    if (!t || !t.seen) return "<i></i>";
    let ic = "";
    if (t.c) {
      if (t.c.kind === "monster" && t.c.char) ic = t.c.char.mood === "hostile" ? '<b class="dot red"></b>' : '<b class="dot pink"></b>';
      else if (t.c.kind === "chest" && t.c.opened) ic = "";
      else ic = MM_ICON[t.c.kind] || (t.c.kind === "event" && !t.c.done ? "❔" : "");
    }
    return '<i style="background:' + G.BIOMES[t.b].mm + '">' + ic + "</i>";
  }
  function renderMini() {
    const S = G.S, p = S.p;
    let h = "";
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) {
        const t = S.tiles[G.key(p.x + dx, p.y + dy)];
        h += cellHtml(t, dx === 0 && dy === 0, p.dir);
      }
    els.mini.innerHTML = h;
  }

  /* ================= BUTTONS ================= */
  function exploreActions() {
    const S = G.S, c = G.here();
    const ch = c && c.char;
    const hostile = ch && ch.mood === "hostile";
    return [
      { id: "talk", i: "🗣️", l: "Talk", cls: "b-talk", on: !!ch, fn: actTalk },
      { id: "trade", i: "💰", l: "Trade", cls: "b-trade", on: !!(ch && (ch.shop || !hostile)), fn: actTrade },
      { id: "fight", i: "⚔️", l: "Fight", cls: "b-fight", on: !!ch, fn: actFight },
      { id: "flee", i: "🏃", l: "Flee", cls: "b-flee", on: !!hostile, fn: actFlee },
      { id: "search", i: "🔍", l: "Search", cls: "b-search", on: true, fn: () => G.search() },
      { id: "pray", i: "🙏", l: "Pray", cls: "b-pray", on: true, fn: () => U.prayModal() },
      { id: "bag", i: "🎒", l: "Bag", cls: "b-bag", on: true, fn: () => U.bag() },
      { id: "rest", i: "💤", l: "Rest", cls: "b-rest", on: !hostile, fn: () => G.rest() },
    ];
  }
  function combatActions() {
    const S = G.S, e = G.combat.enemy();
    const busy = S.cb && S.cb.busy;
    return [
      { id: "attack", i: "⚔️", l: "Attack", cls: "b-fight", on: !busy, fn: () => G.combat.act("attack") },
      { id: "skill", i: "✨", l: "Skill", cls: "b-pray", on: !busy, fn: () => U.skillModal() },
      { id: "item", i: "🧪", l: "Item", cls: "b-search", on: !busy, fn: () => U.combatItems() },
      { id: "flirt", i: "💘", l: "Flirt", cls: "b-talk", on: !busy, fn: () => (e ? G.social.flirtMenu(e, true) : G.combat.end("vanish")) },
      { id: "defend", i: "🛡️", l: "Defend", cls: "b-bag", on: !busy, fn: () => G.combat.act("defend") },
      { id: "bribe", i: "💸", l: "Bribe", badge: e ? G.combat.bribeCost(e) + "g" : "", cls: "b-trade", on: !busy, fn: () => G.combat.act("bribe") },
      { id: "beg", i: "🥺", l: "Beg", cls: "b-rest", on: !busy, fn: () => G.combat.act("beg") },
      { id: "flee", i: "🏃", l: "Flee", cls: "b-flee", on: !busy, fn: () => G.combat.act("flee") },
    ];
  }
  let shuffled = null, shuffleTurn = -1;
  function currentActions() {
    const S = G.S;
    const list = S.mode === "combat" ? combatActions() : exploreActions();
    if (G.activeFx().shuffle) {
      if (shuffleTurn !== S.actions || !shuffled || shuffled.length !== list.length) { shuffled = R.shuffle(list.map((a) => a.id)); shuffleTurn = S.actions; }
      return shuffled.map((id) => list.find((a) => a.id === id)).filter(Boolean);
    }
    return list;
  }
  function renderButtons() {
    const S = G.S;
    const list = currentActions();
    els.actions.innerHTML = list.map((a) => '<button data-act="' + a.id + '" class="act ' + a.cls + (a.on ? "" : " idle") + '"' + (S.mode === "dead" ? " disabled" : "") + '><span class="ai">' + a.i + '</span><span class="al">' + G.esc(a.l) + "</span>" + (a.badge ? '<span class="abadge">' + G.esc(a.badge) + "</span>" : "") + "</button>").join("");
    const lock = S.mode !== "explore";
    els.dpad.querySelectorAll("button").forEach((b) => (b.disabled = lock));
  }

  function actTalk() {
    const c = G.here();
    if (c && c.char) return G.social.talk(c.char);
    if (c && c.kind === "home") return U.log("You talk to your houseplant. It's thriving. At least one of you is.", "");
    if (c && c.kind === "shrine") return U.log("You talk to the shrine. It doesn't talk back. Rude, but holy.", "");
    if (c && c.kind === "event" && c.done) { const ev = G.EVENTS.find((e) => e.id === c.ev); if (ev && ev.keep) return U.runEvent(G.curTile(), true); }
    U.log(R.pick(G.TALK_SELF), "");
  }
  function actTrade() {
    const c = G.here();
    if (c && c.char && c.char.shop) return G.social.shop(c.char);
    if (c && c.char) return G.social.barter(c.char);
    U.log(R.pick(G.TRADE_NONE), "");
  }
  function actFight() {
    const c = G.here();
    if (!c || !c.char) return U.log(R.pick(G.FIGHT_AIR), "");
    const ch = c.char;
    if (ch.mood !== "hostile") {
      U.modal({
        title: "Attack " + ch.name + "?", portrait: G.art.portrait(ch.look, "neutral"),
        body: ch.shop ? "She's a shopkeeper. She's level " + ch.level + ". She will NOT go down easy. Her shop closes forever." : "She's " + ch.mood + ". Attacking her is kind of a villain move.",
        choices: [
          { t: "⚔️ Yes, fight!", cls: "red", fn: () => { if (G.S.mode === "explore") { U.log("You attack **" + ch.name + "**! She's shocked. Then angry.", "bad"); G.combat.start(ch, {}); } } },
          { t: "No, I'm not a monster", cls: "ghost", fn: () => {} },
        ],
      });
      return;
    }
    G.combat.start(ch, {});
  }
  function actFlee() {
    const c = G.here();
    const ch = c && c.char;
    const S = G.S;
    if (ch && ch.mood === "hostile") {
      if (R.f() < G.fleeChance(ch)) {
        U.log(R.pick(["🏃 You run away! Cardio.", "🏃 You flee. She yells “COWARD!” You agree.", "🏃 You escape before she notices."]), "");
        const d = G.DIRS[R.pick(Object.keys(G.DIRS))];
        S.p.x += d[0];
        S.p.y += d[1];
        G.step();
      } else {
        U.log("🏃 You try to run. She's faster.", "bad");
        G.combat.start(ch, { enemyFirst: true });
      }
      return;
    }
    U.log(ch ? "You run away from **" + ch.name + "** for no reason. She's confused. You're confused." : "You run from nothing. Great cardio, though.", "");
    const d = G.DIRS[R.pick(Object.keys(G.DIRS))];
    S.p.x += d[0];
    S.p.y += d[1];
    G.step();
  }

  /* ================= EFFECTS ON SCREEN ================= */
  U.float = function (text, cls, onEnemy) {
    if (!els.floaters) return;
    const d = document.createElement("div");
    d.className = "flt " + (cls || "");
    d.textContent = text;
    d.style.left = (onEnemy ? 42 + Math.random() * 16 : 20 + Math.random() * 60) + "%";
    d.style.top = (onEnemy ? 30 + Math.random() * 15 : 45 + Math.random() * 20) + "%";
    els.floaters.appendChild(d);
    setTimeout(() => d.remove(), 1300);
  };
  U.hearts = function (n) {
    for (let i = 0; i < n; i++) setTimeout(() => U.float(R.pick(["💖", "💕", "💗", "💘", "❤️"]), "heart", true), i * 90);
  };
  U.shake = function () {
    if (!els.view) return;
    els.view.classList.remove("shake");
    void els.view.offsetWidth;
    els.view.classList.add("shake");
  };
  U.hitEnemy = function () {
    const e = G.combat.enemy();
    if (!e) return;
    U.setMood("hurt", 380);
  };
  U.setMood = function (mood, ms) {
    const c = G.here();
    const ch = c && c.char;
    if (!ch) return;
    ov = { look: ch.look, mood, elite: ch.elite, until: Date.now() + (ms || 900) };
    lastSig = "";
    renderView();
    clearTimeout(ovTimer);
    ovTimer = setTimeout(() => { ov = null; lastSig = ""; if (G.S) { renderView(); } }, (ms || 900) + 30);
  };
  U.toast = function (text) {
    if (!els.toasts) return;
    const d = document.createElement("div");
    d.className = "toast";
    d.textContent = text;
    els.toasts.appendChild(d);
    G.audio.play("click");
    setTimeout(() => d.classList.add("out"), 2600);
    setTimeout(() => d.remove(), 3100);
  };

  /* ================= MODAL SYSTEM ================= */
  let open = false, cur = null, queue = [], inHandler = false, drawnInHandler = false;
  U.isOpen = () => open;
  U.modal = function (o) {
    if (open && !inHandler) { queue.push(o); return; }
    if (inHandler) drawnInHandler = true;
    draw(o);
  };
  U.show = function (o) { draw(o); };
  U.closeModal = function () {
    if (!open) return;
    const o = cur;
    open = false;
    cur = null;
    els.modal.hidden = true;
    els.modal.innerHTML = "";
    if (o && o.onClose) o.onClose();
    if (!inHandler) { next(); U.render(); }
  };
  function next() {
    if (!open && queue.length) draw(queue.shift());
  }
  function draw(o) {
    open = true;
    cur = o;
    const ch = (o.choices || []).map((c, i) => {
      const tag = c.tag ? '<span class="ctag" style="--tc:' + (c.tagColor || "#ffd23f") + '">' + G.esc(c.tag) + "</span>" : "";
      const sub = c.sub ? '<small' + (c.rcol ? ' style="color:' + c.rcol + '"' : "") + ">" + G.esc(c.sub) + "</small>" : "";
      return '<button class="ch ' + (c.cls || "") + '" data-i="' + i + '"' + (c.disabled ? " disabled" : "") + "><span>" + md(c.t) + sub + "</span>" + tag + "</button>";
    }).join("");
    const top = (o.top || []).map((c, i) => '<button class="ch ' + (c.cls || "") + '" data-t="' + i + '">' + G.esc(c.t) + "</button>").join("");
    els.modal.innerHTML =
      '<div class="sheet ' + (o.kind || "") + '" role="dialog" aria-modal="true">' +
      (o.noClose ? "" : '<button class="x" data-x="1" aria-label="Close">✕</button>') +
      '<div class="m-head">' + (o.portrait ? '<div class="m-portrait">' + o.portrait + "</div>" : "") +
      '<div class="m-titles"><h2>' + G.esc(G.textFx ? o.title || "" : o.title || "") + "</h2>" + (o.sub ? '<div class="m-sub">' + G.esc(o.sub) + "</div>" : "") + (o.badge ? '<div class="m-badge">' + o.badge + "</div>" : "") + "</div></div>" +
      (top ? '<div class="m-top">' + top + "</div>" : "") +
      (o.body ? '<div class="m-body">' + md(G.textFx(o.body)).replace(/\n/g, "<br>") + "</div>" : "") +
      (o.html ? '<div class="m-html">' + o.html + "</div>" : "") +
      (ch ? '<div class="m-choices' + (o.scroll ? " scroll" : "") + '">' + ch + "</div>" : "") +
      "</div>";
    els.modal.hidden = false;
    if (o.onMount) o.onMount(els.modal.querySelector(".sheet"));
  }
  function onModalClick(ev) {
    if (!cur) return;
    if (ev.target === els.modal) { if (!cur.noClose) U.closeModal(); return; }
    if (ev.target.closest("[data-x]")) { U.closeModal(); return; }
    const b = ev.target.closest("button[data-i],button[data-t]");
    if (!b || b.disabled) return;
    const list = b.dataset.i != null ? cur.choices : cur.top;
    const c = list[+(b.dataset.i != null ? b.dataset.i : b.dataset.t)];
    if (!c) return;
    G.audio.init();
    G.audio.play(G.activeFx().kazoo ? "kazoo" : "click");
    inHandler = true;
    drawnInHandler = false;
    let r;
    try { r = c.fn ? c.fn() : undefined; } catch (e) { console.error(e); }
    inHandler = false;
    if (r !== "keep" && !drawnInHandler) U.closeModal();
    else if (!open) next();
    U.render();
    G.saveGame();
  }

  /* ================= EVENTS ================= */
  const ART_VB = { toaster: "-96 -126 192 108", chest: "-80 -110 160 120", shrine: "-90 -170 180 180", sign: "-80 -140 160 150", door: "-80 -200 160 215", well: "-80 -200 160 210", swordstone: "-90 -230 180 240", vending: "-70 -200 140 210", gacha: "-80 -200 160 210", portal: "-90 -210 180 220" };
  U.eventArt = function (ev) {
    if (ev.art.indexOf("emoji:") === 0) return '<svg viewBox="0 0 100 100" class="portrait"><text x="50" y="74" font-size="66" text-anchor="middle">' + ev.art.slice(6) + "</text></svg>";
    return '<svg viewBox="' + (ART_VB[ev.art] || "-100 -200 200 210") + '" class="portrait">' + G.art.obj(ev.art) + "</svg>";
  };
  U.runEvent = function (t, again) {
    const S = G.S, c = t.c;
    if (!c || c.kind !== "event" || S.mode !== "explore") return;
    if (open && !inHandler) { setTimeout(() => U.runEvent(t, again), 500); return; }
    const ev = G.EVENTS.find((e) => e.id === c.ev);
    if (!ev) { c.done = true; return; }
    if (G.curTile() !== t) return;
    c.done = true;
    const art = U.eventArt(ev);
    if (ev.id === "toaster" || ev.id === "toaster_swarm") G.audio.play("toaster");
    const finish = () => {
      if (!ev.keep && t.c && t.c.kind === "event") { t.c = null; t.cl = S.turn; }
      U.render();
    };
    let pre = "";
    if (ev.f && !again) pre = ev.f() || "";
    if (pre) U.log(pre, "ev");
    const chs = ev.chf ? ev.chf() : ev.ch;
    if (!chs) {
      U.modal({ title: "Something happens", portrait: art, body: ev.t + "\n\n" + pre, choices: [{ t: "OK", fn: finish }], onClose: finish });
      return;
    }
    U.modal({
      title: again ? "Again?" : "Something happens", portrait: art, body: ev.t + (pre ? "\n\n" + pre : ""),
      choices: chs.map((ch) => ({
        t: ch.t,
        fn: () => {
          let res = "";
          try { res = ch.f() || ""; } catch (e) { console.error(e); res = "Something weird happened. The narrator shrugs."; }
          U.log(res, "ev");
          const opts = [{ t: "OK", fn: finish }];
          if (ch.again && G.S.mode === "explore") opts.unshift({ t: "🎰 One more pull…", cls: "gold", fn: () => { U.runEvent(t, true); } });
          U.modal({ title: "Result", portrait: art, body: res, choices: opts, onClose: finish });
          return "keep";
        },
      })),
      onClose: finish,
    });
  };
  U.kevin = function () {
    if (!G.S || G.S.mode !== "explore" || !G.activeFx().kevin) return;
    if (open) return;
    U.modal({
      title: "Kevin needs you", portrait: '<svg viewBox="0 0 100 100" class="portrait"><ellipse cx="50" cy="64" rx="34" ry="24" fill="#8d99ae"/><ellipse cx="40" cy="58" rx="8" ry="9" fill="#fff"/><ellipse cx="62" cy="58" rx="8" ry="9" fill="#fff"/><circle cx="42" cy="60" r="4" fill="#2a1b2e"/><circle cx="60" cy="61" r="4" fill="#2a1b2e"/></svg>',
      body: R.pick(G.KEVIN),
      choices: [
        { t: "🤗 Pet Kevin", cls: "pink", fn: () => { G.addEffect("kevinlove", 15); U.log("You pet Kevin. Kevin is happy. You think. He's a rock.", "good"); } },
        { t: "😐 Ignore Kevin", fn: () => { G.addEffect("kevinsad", 15); U.log("You ignore Kevin. Kevin will remember this.", "bad"); } },
        { t: "🗑️ Try to throw Kevin away", fn: () => { U.log("You throw Kevin into a bush. You walk 3 steps. Kevin is back in your bag. Kevin is always back.", "bad"); } },
      ],
    });
  };
  U.ad = function () {
    if (!G.S || open) return;
    const ad = R.pick(G.ADS);
    G.audio.play("ad");
    let n = 3;
    const o = {
      title: "Advertisement", noClose: true, kind: "ad",
      html: '<div class="adbox"><div class="adt">' + G.esc(ad.t) + '</div><div class="ads">' + G.esc(ad.s) + '</div><div class="adfine">Ad brought to you by your Sponsored Cape™</div></div>',
      choices: [{ t: "Skip ad in 3…", disabled: true, fn: () => {} }],
      onMount: (el) => {
        const btn = el.querySelector(".ch");
        const iv = setInterval(() => {
          n--;
          if (!btn.isConnected) { clearInterval(iv); return; }
          if (n <= 0) { clearInterval(iv); btn.disabled = false; btn.innerHTML = "<span>Skip ad ✕</span>"; o.choices[0].disabled = false; }
          else btn.innerHTML = "<span>Skip ad in " + n + "…</span>";
        }, 1000);
      },
    };
    U.modal(o);
  };

  /* ================= INVENTORY ================= */
  const TYPE_N = { weapon: "Weapon", armor: "Armor", hat: "Hat", trinket: "Trinket", food: "Food", potion: "Potion", scroll: "Scroll", junk: "Junk", quest: "Quest" };
  function itemCard(it, eq) {
    const rc = G.RARITY[it.rarity].c;
    return '<button class="icard' + (eq ? " eq" : "") + '" data-uid="' + it.uid + '" style="--rc:' + rc + '"><span class="ii">' + it.icon + '</span><span class="in">' + G.esc(G.itemName(it)) + '</span><span class="ir">' + G.RARITY[it.rarity].n + (it.cursed ? " · cursed" : "") + "</span></button>";
  }
  U.bag = function (msg) {
    const S = G.S;
    const slots = G.SLOTS.map((sl) => {
      const it = S.equip[sl];
      return it ? itemCard(it, true) : '<div class="icard empty"><span class="ii">·</span><span class="in">No ' + TYPE_N[sl].toLowerCase() + "</span></div>";
    }).join("");
    const bag = S.inv.length ? S.inv.map((it) => itemCard(it, false)).join("") : '<p class="empty-note">Your bag is empty. Like your bank account.</p>';
    const html = (msg ? '<p class="note">' + md(msg) + "</p>" : "") + '<h3>Equipped</h3><div class="igrid eqg">' + slots + '</div><h3>Bag ' + S.inv.length + "/" + G.INV_MAX + '</h3><div class="igrid">' + bag + "</div>";
    U.show({
      title: "Your Bag", sub: "ATK " + G.stat("atk") + " · DEF " + G.stat("def") + " · Rizz " + G.stat("rizz") + " · Luck " + G.stat("luck") + " · 💰 " + S.p.gold, html, kind: "bag",
      onMount: (el) => {
        el.querySelectorAll(".icard[data-uid]").forEach((b) => b.addEventListener("click", () => {
          const it = G.allItems().find((i) => i.uid === b.dataset.uid);
          if (it) U.itemDetail(it);
        }));
      },
    });
  };
  U.itemDetail = function (it) {
    const S = G.S;
    const equipped = S.equip[it.type] === it;
    const isSlot = G.SLOTS.indexOf(it.type) >= 0;
    const stats = G.itemStats(it);
    const choices = [];
    if (isSlot && !equipped) choices.push({ t: "Equip", cls: "gold", fn: () => { if (S.mode === "combat") { U.log("You can't change gear mid-fight.", "bad"); return; } G.equip(it); U.bag(); return "keep"; } });
    if (equipped) choices.push({ t: "Unequip", fn: () => { if (S.mode === "combat") { U.log("Not mid-fight.", "bad"); return; } G.unequip(it.type); U.bag(); return "keep"; } });
    if (G.canUse(it) || it.use) choices.push({ t: it.type === "potion" ? "Drink" : it.type === "scroll" ? "Read" : it.use && !G.canUse(it) ? "Use" : "Eat", cls: "pink", fn: () => {
      if (S.mode === "combat") { U.closeModal(); G.combat.act("item", it); return "keep"; }
      G.useItem(it);
      U.render();
      if (open) U.bag();
      return "keep";
    } });
    choices.push({ t: "Drop", cls: "ghost", fn: () => {
      if (it.noDrop) { U.bag("You drop Kevin. Kevin rolls back into your bag. Kevin is family."); return "keep"; }
      if (equipped && it.cursed) { U.bag("It's cursed. It won't come off, so you can't drop it."); return "keep"; }
      G.removeItem(it);
      U.log("You drop the **" + G.itemName(it) + "**. Littering!", "");
      U.bag();
      return "keep";
    } });
    choices.push({ t: "Back", cls: "ghost", fn: () => { U.bag(); return "keep"; } });
    U.show({
      title: G.itemName(it), sub: G.RARITY[it.rarity].n + " " + (TYPE_N[it.type] || "") + (equipped ? " · equipped" : "") + " · worth " + (it.value || 0) + "g",
      portrait: '<svg viewBox="0 0 100 100" class="portrait itemp" style="--rc:' + G.RARITY[it.rarity].c + '"><text x="50" y="70" font-size="56" text-anchor="middle">' + it.icon + "</text></svg>",
      body: (it.desc || (G.ITEMS[it.id] || {}).d || "") + (it.mat ? "\n(" + G.cap(it.mat === "gold" ? "gold-plated" : it.mat) + " version. " + (G.MATS[it.mat] && it.mat === "cheese" ? "Edible now." : "") + ")" : "") + (it.cursed ? "\n**Cursed.** Once equipped, it won't come off." : "") + (it.fx && it.where === "bag" ? "\n**Bad juju:** carrying this has side effects." : ""),
      html: stats.length ? '<div class="stats">' + stats.map((s) => "<span>" + G.esc(s) + "</span>").join("") + "</div>" : "",
      choices, kind: "item",
    });
  };
  U.combatItems = function () {
    const S = G.S;
    const items = S.inv.filter((it) => G.canUse(it) || it.use);
    U.modal({
      title: "Use an item", body: items.length ? "Using an item takes your turn." : "You have nothing useful. You pat your pockets dramatically.",
      choices: items.map((it) => ({ t: it.icon + " " + G.itemName(it), sub: G.itemStats(it).join(", ") || it.desc, cls: "line", fn: () => { U.closeModal(); G.combat.act("item", it); return "keep"; } })).concat([{ t: "Back", cls: "ghost", fn: () => {} }]),
      scroll: true,
    });
  };
  U.skillModal = function () {
    const S = G.S, p = S.p;
    const cheap = G.bg().cheapSkills ? 1 : 0;
    U.modal({
      title: "Skills", sub: "You have " + p.vibes + " Vibes",
      choices: G.SKILLS.map((sk) => {
        const cost = Math.max(1, sk.cost - cheap);
        const locked = sk.lvl > p.level;
        return { t: (locked ? "🔒 " : "✨ ") + sk.n, sub: locked ? "Unlocks at level " + sk.lvl : sk.d, tag: cost + " vibes", tagColor: "#6ec8ff", cls: "line", disabled: locked || p.vibes < cost, fn: () => { U.closeModal(); G.combat.act("skill", sk.id); return "keep"; } };
      }).concat([{ t: "Back", cls: "ghost", fn: () => {} }]),
      scroll: true,
    });
  };

  /* ================= PRAY ================= */
  U.prayModal = function () {
    const S = G.S, c = G.here();
    const gods = G.prayOptions();
    const choices = [];
    if (c && c.kind === "shrine" && !c.used) {
      const g = G.godOf(c.god);
      choices.push({ t: "⛩️ Pray at the shrine: " + g.n, sub: g.d + " (Free here!)", tag: "FREE", tagColor: "#7be0c3", cls: "gold", fn: () => { c.used = true; G.pray(g.id, true); } });
    }
    gods.forEach((g) => choices.push({ t: "🙏 " + g.n + " — " + g.t, sub: g.d, tag: g.cost + " vibes", tagColor: "#6ec8ff", cls: "line", disabled: S.p.vibes < g.cost, fn: () => G.pray(g.id) }));
    choices.push({ t: "Never mind", cls: "ghost", fn: () => {} });
    U.modal({ title: "Pray", sub: "The gods on call today (they change daily). You have " + S.p.vibes + " Vibes.", body: "Prayers cost Vibes. Results are… divine. And random. Some gods transform EVERYTHING you own.", choices, scroll: true });
  };

  /* ================= MENU, STATS, MAP, LOG, HELP ================= */
  U.menu = function () {
    const S = G.S;
    U.modal({
      title: "Menu", sub: S.p.name + " · " + G.bg().n,
      choices: [
        { t: "📊 Stats", fn: () => { U.statsModal(); return "keep"; } },
        { t: "💘 Love life", fn: () => { G.social.loveLife(); return "keep"; } },
        S.comp && S.mode === "explore" ? { t: "💞 Spend time with " + S.comp.name, cls: "pink", fn: () => { G.social.partner(); return "keep"; } } : null,
        { t: "🗺️ Map", fn: () => { U.mapModal(); return "keep"; } },
        { t: "📜 Full log", fn: () => { U.logModal(); return "keep"; } },
        { t: "❓ How to play", fn: () => { U.help(); return "keep"; } },
        S.comp ? { t: "💔 Part ways with " + S.comp.name, fn: () => { G.social.dismissComp(); } } : null,
        { t: G.audio.on ? "🔊 Sound: on" : "🔇 Sound: off", fn: () => { G.audio.on = !G.audio.on; G.meta.sound = G.audio.on; G.saveMeta(); U.menu(); return "keep"; } },
        { t: "🏠 Save & go to title", fn: () => { G.saveGame(); U.closeModal(); U.titleScreen(); return "keep"; } },
        { t: "🗑️ Abandon run & start over", cls: "red", fn: () => {
          U.modal({ title: "Start over?", body: "This deletes your current run. Kevin will be sad.", choices: [{ t: "Yes, delete it", cls: "red", fn: () => { G.clearSave(); G.S = null; U.closeModal(); U.titleScreen(); return "keep"; } }, { t: "No!", cls: "ghost", fn: () => {} }] });
          return "keep";
        } },
        { t: "Close", cls: "ghost", fn: () => {} },
      ].filter(Boolean),
    });
  };
  U.statsModal = function () {
    const S = G.S, p = S.p, bg = G.bg(), st = S.stats;
    const row = (k, v) => "<tr><td>" + G.esc(k) + "</td><td>" + G.esc(String(v)) + "</td></tr>";
    const eff = Object.keys(S.effects).map((id) => G.EFFECTS[id] ? G.EFFECTS[id].i + " " + G.EFFECTS[id].n + " (" + S.effects[id] + ")" : "").filter(Boolean).join(", ") || "None";
    const html =
      '<div class="scroll"><table class="st">' +
      row("Level", p.level + " (" + p.xp + "/" + G.xpNext() + " XP)") + row("HP", p.hp + " / " + G.maxHp()) + row("Vibes", p.vibes + " / " + G.maxVibes()) +
      row("Attack", G.stat("atk")) + row("Defense", G.stat("def")) + row("Rizz", G.stat("rizz")) + row("Luck", G.stat("luck")) +
      row("Crit chance", Math.round(Math.min(0.6, 0.05 + G.stat("luck") * 0.015 + G.stat("crit") / 100) * 100) + "%") + row("Flee chance", Math.round(G.fleeChance(null) * 100) + "%") +
      row("Background", bg.n) + row("Perk", bg.perk) + row("Companion", S.comp ? S.comp.name + " (" + G.SPECIES[S.comp.sp].perk.d + ")" : "Single 💅") +
      row("Effects", eff) + row("Day", G.day()) + row("Rent", S.flags.rentFree ? "Never again 😎" : S.rentAmt + "g on day " + S.rentDue) +
      row("Steps", st.steps) + row("Monsters defeated", st.kills) + row("Pickup lines used", st.flirts + " (" + st.flirtWins + " landed)") + row("Girls smitten", st.smitten) +
      row("Dates", st.dates) + row("Gifts given", st.gifts) + row("Prayers", st.prayers) + row("Items cheese-ified", st.cheesed) + row("Gold earned", st.gold) +
      row("Runs died", G.meta.deaths) + row("Runs won", G.meta.wins) + "</table></div>";
    U.show({ title: p.name, sub: "Lv " + p.level + " " + bg.n, html, choices: [{ t: "Back", cls: "ghost", fn: () => { U.menu(); return "keep"; } }] });
  };
  U.mapModal = function () {
    const S = G.S, p = S.p, r = 7;
    let h = "";
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) h += cellHtml(S.tiles[G.key(p.x + dx, p.y + dy)], dx === 0 && dy === 0, p.dir);
    const legend = '<div class="legend"><span>🏠 home</span><span>💰 shop</span><span>🍺 tavern</span><span>⛩️ shrine</span><span>📦 chest</span><span>⭐ NPC</span><span>❔ event</span><span><b class="dot red"></b> hostile</span><span><b class="dot pink"></b> chill</span>' + (S.boss && !S.won ? "<span>💀 Dark Queen</span>" : "") + "</div>";
    let hint = "";
    if (S.boss && !S.won) { const dx = S.boss.x - p.x, dy = S.boss.y - p.y; hint = '<p class="note">💀 Dark Queen: ' + Math.abs(dx) + " " + (dx >= 0 ? "east" : "west") + ", " + Math.abs(dy) + " " + (dy >= 0 ? "south" : "north") + ".</p>"; }
    U.show({ title: "Map", sub: G.BIOMES[G.curTile().b].n + " · You are at " + p.x + ", " + -p.y, html: hint + '<div class="bigmap">' + h + "</div>" + legend, choices: [{ t: "Close", cls: "ghost", fn: () => {} }] });
  };
  U.logModal = function () {
    const S = G.S;
    U.show({ title: "Adventure Log", html: '<div class="fulllog">' + S.log.map((l) => '<p class="' + G.esc(l.c) + '">' + md(l.t) + "</p>").join("") + "</div>", choices: [{ t: "Close", cls: "ghost", fn: () => {} }], onMount: (el) => { const f = el.querySelector(".fulllog"); if (f) f.scrollTop = f.scrollHeight; } });
  };
  U.help = function () {
    U.show({
      title: "How to play", kind: "help",
      html:
        '<div class="help">' +
        "<p><b>Move</b> with the arrows (or WASD). Every step takes 2 hours. Each square has something random: monster girls, shops, events, shrines, chests, or nothing.</p>" +
        "<p><b>Talk</b> to anyone. <b>Flirt</b> with pickup lines. Every species likes different styles (🧀 cheesy, 🤓 nerdy, 🔥 bold, 🌸 wholesome, 🌀 unhinged, 🌙 poetic). Fill her heart meter to 100% and she's smitten: date her, befriend her, or make her your companion.</p>" +
        "<p><b>Gifts</b> work too. Goblins love garbage. Vampires love sunscreen. Figure it out.</p>" +
        "<p><b>Fight</b> is turn-based. You can flirt mid-fight, bribe, beg, or flee.</p>" +
        "<p><b>Pray</b> costs Vibes. The Great Gouda turns your whole inventory into cheese. You can eat cheese. Even cursed cheese.</p>" +
        "<p><b>Cursed items</b> won't come off and mess with the game. Holy water, therapy or the right goddess removes curses.</p>" +
        "<p><b>Rent</b> is due every 5 days. Your landlady is a dragon. Pay, flirt, beg… or fight.</p>" +
        "<p><b>Goal:</b> find 3 Map Fragments, find the Dark Queen, get the Golden Spork of Destiny. By force or by rizz.</p>" +
        "<p>Tap the mini-map for the big map. Tap the log to read everything.</p></div>",
      choices: [{ t: "Got it", cls: "gold", fn: () => {} }],
    });
  };

  /* ================= GAME OVER / VICTORY ================= */
  U.gameOver = function () {
    const S = G.S, st = S.stats, p = S.p;
    G.clearSave();
    const tomb = '<svg viewBox="-60 -110 120 120" class="portrait"><path d="M-40 0 L-40 -64 Q0 -104 40 -64 L40 0Z" fill="#adb5bd"/><text x="0" y="-48" font-size="18" text-anchor="middle" font-weight="900" fill="#495057">RIP</text><text x="0" y="-24" font-size="9" text-anchor="middle" fill="#495057">' + G.esc(p.name.slice(0, 14)) + "</text></svg>";
    open = false;
    queue = [];
    U.modal({
      title: "YOU DIED", sub: "Day " + G.day() + " · Level " + p.level + " · " + G.bg().n, portrait: tomb, noClose: true, kind: "dead",
      body: "Cause of death: **" + S.deathCause + "**.\n" + R.pick(G.DEATHS.default) + "\n\n" + st.kills + " monsters defeated · " + st.smitten + " hearts won · " + st.dates + " dates · " + st.flirts + " pickup lines · " + st.prayers + " prayers · " + st.cheesed + " items turned to cheese.",
      choices: [{ t: "💀 New run", cls: "gold", fn: () => { G.S = null; U.closeModal(); U.titleScreen(); return "keep"; } }],
    });
  };
  U.victory = function (how) {
    const S = G.S, st = S.stats;
    U.modal({
      title: how === "romance" ? "YOU WON (WITH RIZZ)" : "YOU WON", sub: "Day " + G.day() + " · Level " + S.p.level, portrait: '<svg viewBox="0 0 100 100" class="portrait"><text x="50" y="72" font-size="62" text-anchor="middle">🥇</text></svg>', noClose: true, kind: "win",
      body: (how === "romance" ? "You seduced the Dark Queen herself. She gave you the Golden Spork of Destiny AND her heart. Legends will be written. Mostly fanfic." : "You defeated Queen Malvina and claimed the **Golden Spork of Destiny**. Spoon AND fork. Destiny AND lunch.") +
        "\n\n" + st.kills + " monsters defeated · " + st.smitten + " hearts won · " + st.dates + " dates · " + st.steps + " steps.\n\nThe world keeps going. Rent is still due.",
      choices: [
        { t: "Keep playing (endless)", cls: "gold", fn: () => {} },
        { t: "New run", cls: "ghost", fn: () => { G.clearSave(); G.S = null; U.closeModal(); U.titleScreen(); return "keep"; } },
      ],
    });
  };

  /* ================= TITLE SCREEN ================= */
  const NAMES = ["Skylar", "Jordan", "Riley", "Avery", "Kai", "Max", "Sam", "Alex", "Taylor", "Jamie", "Rowan", "Quinn", "Remy", "Charlie", "Dakota", "Sage", "Brayden", "Kayden", "Nova", "Ash"];
  const SPLASH = ["Now with 300% more cheese.", "Your landlady is a dragon.", "Pet the dog.", "Contains cursed kazoos.", "Rated M for Mildly Unhinged.", "Kevin is waiting.", "It's giving adventure.", "No thoughts, only rizz.", "Rent is due. Always.", "Flirt responsibly."];
  U.titleScreen = function () {
    const save = G.loadGame();
    let bgIdx = Math.floor(Math.random() * G.BACKGROUNDS.length);
    const heroSp = R.pick(["goblin", "vampire", "orc", "slime", "lamia", "harpy", "kitsune", "witch", "werewolf", "dragon", "mushroom", "siren"]);
    const heroLook = G.resolveLook(G.SPECIES[heroSp].look);
    const biome = R.pick(G.BIOME_IDS);
    const scene = G.art.scene(biome, (Math.random() * 1e9) | 0, R.pick([10, 13, 17, 21]), { look: heroLook, mood: "friendly" });
    els.title.innerHTML =
      '<div class="t-scene"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">' + scene + '</svg></div>' +
      '<div class="t-panel"><h1 class="logo">RIZZ<span>QUEST</span></h1><p class="splash">' + G.esc(R.pick(SPLASH)) + "</p>" +
      (save ? '<button class="big gold" id="tContinue">Continue: ' + G.esc(save.p.name) + " · Lv " + save.p.level + " · Day " + (Math.floor(save.hour / 24) + 1) + "</button>" : "") +
      '<label class="lbl" for="tName">Your name</label><div class="row"><input id="tName" maxlength="18" autocomplete="off" value="' + G.esc(R.pick(NAMES)) + '"><button class="sq" id="tRandName" aria-label="Random name">🎲</button></div>' +
      '<div class="lbl">Your background</div><div class="bgcard" id="tBg"></div>' +
      '<button class="big pink" id="tStart">' + (save ? "Start a new run" : "Start the adventure") + "</button>" +
      '<p class="fine">Deaths: ' + G.meta.deaths + " · Wins: " + G.meta.wins + ' · <button class="link" id="tSound">' + (G.audio.on ? "🔊 sound on" : "🔇 sound off") + '</button> · <button class="link" id="tHelp">how to play</button></p></div>';
    els.title.hidden = false;
    const drawBg = () => {
      const b = G.BACKGROUNDS[bgIdx];
      const stats = Object.keys(b.s).map((k) => (b.s[k] > 0 ? "+" : "") + b.s[k] + " " + (G.STAT_NAMES[k] || k)).join(", ");
      $("#tBg").innerHTML = '<div class="bgtop"><b>' + G.esc(b.n) + '</b><button class="sq" id="tReroll" aria-label="Reroll background">🔄</button></div><p>' + G.esc(b.d) + '</p><p class="bgs">' + G.esc(stats) + " · " + b.gold + " gold</p><p class=\"bgp\">Perk: " + G.esc(b.perk) + "</p>";
      $("#tReroll").onclick = () => { bgIdx = (bgIdx + 1 + Math.floor(Math.random() * (G.BACKGROUNDS.length - 1))) % G.BACKGROUNDS.length; drawBg(); };
    };
    drawBg();
    $("#tRandName").onclick = () => { $("#tName").value = R.pick(NAMES); };
    $("#tSound").onclick = () => { G.audio.on = !G.audio.on; G.meta.sound = G.audio.on; G.saveMeta(); $("#tSound").textContent = G.audio.on ? "🔊 sound on" : "🔇 sound off"; };
    $("#tHelp").onclick = () => { G.S = G.S || null; showHelpOnTitle(); };
    $("#tStart").onclick = () => {
      G.audio.init();
      const nm = ($("#tName").value || "").replace(/[<>]/g, "").trim().slice(0, 18) || R.pick(NAMES);
      G.newGame(nm, G.BACKGROUNDS[bgIdx].id);
      U.startPlay();
    };
    if (save) $("#tContinue").onclick = () => { G.audio.init(); G.S = save; U.startPlay(); U.log("Welcome back, " + save.p.name + ". Kevin missed you. (If you have Kevin.)", "sys"); };
  };
  function showHelpOnTitle() {
    const wasS = G.S;
    if (!wasS) {
      // help modal needs nothing from state
    }
    U.help();
  }
  U.startPlay = function () {
    const S = G.S;
    G.ensureRomance();
    if (S.cb) S.cb.busy = false;
    if (S.mode === "combat" && !G.combat.enemy()) { S.mode = "explore"; S.cb = null; }
    const t = G.curTile();
    if (t.c && t.c.kind === "landlady" && S.mode !== "combat") t.c = t.c.prev || null;
    S.flags.rentPending = false;
    setTimeout(() => { if (G.S === S) G.checkRent(); }, 600);
    els.title.hidden = true;
    els.title.innerHTML = "";
    lastSig = "";
    U.render();
    G.saveGame();
  };
})(window.G);
