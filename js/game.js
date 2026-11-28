/* =========================================================
   RIZZ QUEST — game.js
   State, stats, items, map, movement, time, rent,
   search, rest and prayers. G.S is the whole save.
   ========================================================= */
(function (G) {
  "use strict";
  const R = G.R;
  const log = (t, c) => G.ui.log(t, c);
  G.INV_MAX = 20;
  G.DIRS = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  G.DIRNAME = { n: "north", s: "south", e: "east", w: "west" };

  /* ================= NEW GAME ================= */
  G.newGame = function (name, bgId) {
    const bg = G.BACKGROUNDS.find((b) => b.id === bgId) || G.BACKGROUNDS[0];
    const p = { name: name || "Adventurer", bg: bg.id, level: 1, xp: 0, hp: 40, maxHp: 40, atk: 4, def: 1, rizz: 3, luck: 3, vibes: 10, maxVibes: 10, gold: bg.gold, x: 0, y: 0, dir: "n" };
    Object.keys(bg.s).forEach((k) => {
      if (k === "hp") p.maxHp += bg.s[k];
      else if (k === "vibes") p.maxVibes += bg.s[k];
      else p[k] += bg.s[k];
    });
    p.hp = p.maxHp;
    p.vibes = p.maxVibes;
    G.S = {
      v: 1, seed: (Math.random() * 1e9) | 0, p, equip: { weapon: null, armor: null, hat: null, trinket: null }, inv: [], comp: null,
      hour: 8, turn: 0, rentDue: 5, rentAmt: 40, rentCount: 0, tiles: {}, flags: {}, effects: {}, log: [], mode: "explore", cb: null,
      frags: 0, fragTimer: 0, boss: null, won: false, gods: [], godDay: 0, moonVal: 20, lastBiome: null, adCounter: 0,
      stats: { kills: 0, flirts: 0, flirtWins: 0, dates: 0, steps: 0, prayers: 0, smitten: 0, gold: 0, items: 0, cheesed: 0, gifts: 0 },
    };
    G.ensureRomance();
    bg.items.forEach((id) => {
      const it = G.makeItem(id, { plain: true });
      if (it) G.S.inv.push(it);
    });
    G.S.inv.slice().forEach((it) => {
      if (G.SLOTS.indexOf(it.type) >= 0 && !G.S.equip[it.type] && !it.cursed) {
        G.S.equip[it.type] = it;
        G.S.inv.splice(G.S.inv.indexOf(it), 1);
      }
    });
    const t = G.getTile(0, 0);
    t.v = 1;
    t.seen = 1;
    G.genContent(t, 0, 0);
    G.revealMap(1);
    log("Welcome to **Rizz Quest**, " + p.name + ". You are a " + bg.n + ". Your rent is " + G.S.rentAmt + " gold, due on day " + G.S.rentDue + ". Your landlady is a dragon.", "sys");
    log("Find 3 **Map Fragments** to locate the Dark Queen and her **Golden Spork of Destiny**. Or just flirt with everything. Your call.", "sys");
  };
  /* Older saves get the romance fields too. */
  G.ensureRomance = function () {
    const S = G.S;
    if (!S) return;
    S.romance = S.romance || { admirers: [], exes: [], best: 0, married: null };
    S.known = S.known || {};
    if (S.comp && !S.comp.status) S.comp.status = "party";
  };
  G.compStatus = () => (G.S.comp ? G.COMP_STATUS[G.S.comp.status || "party"] : null);
  G.compMult = () => (G.S.comp ? G.COMP_STATUS[G.S.comp.status || "party"].mult : 1);
  G.bg = () => G.BACKGROUNDS.find((b) => b.id === G.S.p.bg) || G.BACKGROUNDS[0];

  /* ================= STATS ================= */
  G.compPerk = () => (G.S.comp ? (G.SPECIES[G.S.comp.sp] || {}).perk.id : null);
  G.stat = function (k) {
    const S = G.S, p = S.p;
    let v = k === "hp" ? p.maxHp : k === "vibes" ? p.maxVibes : p[k] || 0;
    for (let i = 0; i < G.SLOTS.length; i++) {
      const it = S.equip[G.SLOTS[i]];
      if (it) v += it[k] || 0;
    }
    for (const id in S.effects) {
      const e = G.EFFECTS[id];
      if (e && e.m && e.m[k]) v += e.m[k];
    }
    const pk = G.compPerk();
    if (pk) {
      const mu = G.compMult();
      if (pk === "atk" && k === "atk") v += Math.round(3 * mu);
      if (pk === "def" && k === "def") v += Math.round(3 * mu);
      if (pk === "luck" && k === "luck") v += Math.round(3 * mu);
      if (pk === "rizz" && k === "rizz") v += Math.round(3 * mu);
      if (pk === "regen" && k === "regen") v += Math.round(mu);
      if (pk === "vibes" && k === "vregen") v += Math.round(mu);
      if (pk === "crit" && k === "crit") v += Math.round(10 * mu);
      if (pk === "xp" && k === "xpb") v += Math.round(25 * mu);
      if (pk === "scout" && k === "scout") v += 2;
      if (S.comp.status === "married" && (k === "atk" || k === "def" || k === "rizz" || k === "luck")) v += 2;
    }
    if (k === "atk") return S.effects.frog ? 1 : Math.max(1, v);
    if (k === "hp") return Math.max(1, v);
    if (k === "vibes") return Math.max(1, v);
    return v;
  };
  G.maxHp = () => G.stat("hp");
  G.maxVibes = () => G.stat("vibes");
  G.clampVitals = function () {
    const p = G.S.p;
    p.hp = Math.min(p.hp, G.maxHp());
    p.vibes = G.clamp(p.vibes, 0, G.maxVibes());
  };
  G.activeFx = function () {
    const S = G.S;
    const fx = {};
    if (!S) return fx;
    for (let i = 0; i < G.SLOTS.length; i++) {
      const it = S.equip[G.SLOTS[i]];
      if (it && it.fx) fx[it.fx] = (fx[it.fx] || 0) + 1;
    }
    for (let i = 0; i < S.inv.length; i++) {
      const it = S.inv[i];
      if (it.fx && it.where === "bag") fx[it.fx] = (fx[it.fx] || 0) + 1;
      if (it.mat === "crab") fx.crab = (fx.crab || 0) + 1;
    }
    if (S.effects.trippy) fx.trippy = 1;
    return fx;
  };

  /* ================= ITEMS ================= */
  function applyAffix(it, a, slot) {
    it[slot] = a.n;
    G.STAT_KEYS.forEach((k) => { if (a[k]) it[k] += a[k]; });
    if (a.v) it.value = Math.max(0, Math.round(it.value * a.v));
  }
  G.makeItem = function (id, opts) {
    const t = G.ITEMS[id];
    if (!t) return null;
    opts = opts || {};
    const isEquip = G.SLOTS.indexOf(t.t) >= 0;
    const it = {
      uid: G.uid(), id, base: t.n, icon: t.i, type: t.t, rarity: t.r, value: t.v, desc: t.d, tags: (t.tags || []).slice(),
      heal: t.heal || 0, vg: t.vibes || 0, eff: t.eff || null, use: t.use || null, fx: t.fx || null,
      where: t.where || (isEquip ? "equip" : "bag"), cursed: !!t.cursed, edible: !!t.edible || t.t === "food",
      noDrop: !!t.noDrop, nosell: !!t.nosell, special: t.special || null, timer: t.timer || 0, mat: null, matWord: null, pre: null, suf: null, plus: 0,
    };
    G.STAT_KEYS.forEach((k) => (it[k] = (t.s && t.s[k]) || 0));
    if (isEquip && !t.noRandom && it.rarity !== "legendary" && !opts.plain) {
      if (R.chance(0.3)) applyAffix(it, R.pick(G.PREFIXES), "pre");
      if (R.chance(0.2)) applyAffix(it, R.pick(G.SUFFIXES), "suf");
      const lvl = opts.level || 1;
      const plus = Math.max(0, Math.floor((lvl - 1) / 3) + (R.chance(0.2) ? 1 : 0));
      if (plus > 0 && it.rarity !== "garbage") {
        it.plus = plus;
        if (it.type === "weapon") it.atk += plus;
        else if (it.type === "armor") it.def += plus;
        else if (it.type === "hat") it.def += Math.ceil(plus / 2);
        else it.luck += Math.ceil(plus / 2);
        it.value = Math.round(it.value * (1 + plus * 0.3));
      }
    }
    if (it.special === "moon") it.value = G.S ? G.S.moonVal : 20;
    return it;
  };
  G.itemName = function (it) {
    if (!it) return "???";
    if (it.mat === "duck") return "Rubber Duck (formerly " + it.base + ")";
    let n = [it.matWord, it.pre, it.base, it.suf].filter(Boolean).join(" ");
    if (it.plus) n = "+" + it.plus + " " + n;
    return n;
  };
  G.itemStats = function (it) {
    const out = [];
    G.STAT_KEYS.forEach((k) => {
      const v = it[k];
      if (!v) return;
      if (k === "nostun") out.push("Can't be stunned");
      else if (k === "plot") out.push("Survive 1 lethal hit per fight");
      else if (k === "scout") out.push("Reveals map");
      else out.push((v > 0 ? "+" : "") + v + " " + G.STAT_NAMES[k]);
    });
    if (it.heal) out.push(it.heal >= 999 ? "Full heal" : "Heals " + it.heal);
    if (it.vg) out.push("+" + (it.vg >= 99 ? "all" : it.vg) + " Vibes");
    if (it.eff) out.push("Gives " + G.EFFECTS[it.eff[0]].n);
    if (it.timer) out.push("Something happens in " + it.timer + " steps");
    return out;
  };
  G.applyMat = function (it, mat) {
    const M = G.MATS[mat];
    if (!M || it.mat === mat) return false;
    it.mat = mat;
    it.matWord = R.pick(M.words);
    it.icon = M.icon;
    M.apply(it);
    if (M.tag && it.tags.indexOf(M.tag) < 0) it.tags.push(M.tag);
    if ((mat === "cheese" || mat === "bread") && it.tags.indexOf("food") < 0) it.tags.push("food");
    return true;
  };
  G.allItems = () => G.S.inv.concat(G.SLOTS.map((s) => G.S.equip[s]).filter(Boolean));
  G.transformAll = function (mat) {
    let n = 0;
    G.allItems().forEach((it) => { if (G.applyMat(it, mat)) n++; });
    G.clampVitals();
    return n;
  };
  G.addItem = function (it, silent) {
    if (!it) return false;
    if (G.S.inv.length >= G.INV_MAX) {
      log("Your bag is full! You leave the **" + G.itemName(it) + "** behind.", "bad");
      return false;
    }
    G.S.inv.push(it);
    G.S.stats.items++;
    if (!silent) log("Got " + it.icon + " **" + G.itemName(it) + "**" + (it.rarity === "legendary" ? " — LEGENDARY!" : it.rarity === "cursed" ? " (it hums ominously)" : "") + ".", "r-" + it.rarity);
    if (it.rarity === "legendary" && !silent) {
      G.ui.float("LEGENDARY!", "leg");
      G.audio.play("level");
    }
    return true;
  };
  G.giveItem = function (id, opts) {
    const it = G.makeItem(id, opts);
    return G.addItem(it) ? it : null;
  };
  const ORDER = ["garbage", "common", "rare", "epic", "legendary"];
  G.rollRarity = function (opts) {
    opts = opts || {};
    if (opts.rarity) return opts.rarity;
    const luck = G.stat("luck"), lvl = G.S.p.level;
    const w = { garbage: 34 - luck * 0.8, common: 30, rare: 17 + luck * 0.5 + lvl * 0.5, epic: 6 + luck * 0.3 + lvl * 0.3, legendary: 1.2 + luck * 0.1 + lvl * 0.08, cursed: 6 };
    if (G.compPerk() === "loot") { w.rare *= 1.4; w.epic *= 1.5; w.legendary *= 1.6; w.garbage *= 0.6; }
    if (opts.gacha) Object.assign(w, { garbage: 40, common: 30, rare: 18, epic: 6, legendary: 0.6 + luck * 0.05, cursed: 6 });
    if (opts.boost) { w.garbage *= 0.4; w.rare *= 1.5; w.epic *= 2; w.legendary *= 2.5; }
    let keys = Object.keys(w);
    if (opts.minRarity) { const mi = ORDER.indexOf(opts.minRarity); keys = keys.filter((k) => k !== "cursed" && ORDER.indexOf(k) >= mi); }
    if (opts.maxRarity) { const ma = ORDER.indexOf(opts.maxRarity); keys = keys.filter((k) => k !== "cursed" && ORDER.indexOf(k) <= ma); }
    if (opts.noCursed) keys = keys.filter((k) => k !== "cursed");
    return R.weighted(keys, (k) => Math.max(0.1, w[k]));
  };
  G.rollItem = function (opts) {
    opts = opts || {};
    const rar = G.rollRarity(opts);
    let pool = G.ITEM_LIST.filter((t) => t.r === rar && !t.noRandom && t.id !== "kevin");
    if (opts.type) { const p2 = pool.filter((t) => t.t === opts.type); if (p2.length) pool = p2; }
    if (opts.types) { const p2 = pool.filter((t) => opts.types.indexOf(t.t) >= 0); if (p2.length) pool = p2; }
    if (!pool.length) pool = G.ITEM_LIST.filter((t) => t.r === "common");
    return G.makeItem(R.pick(pool).id, { level: opts.level || G.S.p.level });
  };
  G.removeItem = function (it) {
    const i = G.S.inv.indexOf(it);
    if (i >= 0) { G.S.inv.splice(i, 1); return true; }
    for (const sl of G.SLOTS) if (G.S.equip[sl] === it) { G.S.equip[sl] = null; G.clampVitals(); return true; }
    return false;
  };
  G.findItem = (fn) => G.S.inv.find(fn);
  G.takeItemByTag = function (tag) {
    const it = G.S.inv.find((i) => i.tags.indexOf(tag) >= 0 && !i.noDrop);
    if (it) G.removeItem(it);
    return it || null;
  };
  G.takeItemById = function (id) {
    const it = G.S.inv.find((i) => i.id === id);
    if (it) G.removeItem(it);
    return it || null;
  };
  G.loseRandomItem = function () {
    const pool = G.S.inv.filter((i) => !i.noDrop);
    if (!pool.length) return null;
    const it = R.pick(pool);
    G.removeItem(it);
    return it;
  };
  G.equip = function (it) {
    const sl = it.type;
    if (G.SLOTS.indexOf(sl) < 0) return false;
    const cur = G.S.equip[sl];
    if (cur && cur.cursed) {
      log("Your **" + G.itemName(cur) + "** is cursed. It won't come off. You can't equip something else there.", "bad");
      G.audio.play("fail");
      return false;
    }
    G.removeItem(it);
    if (cur) G.S.inv.push(cur);
    G.S.equip[sl] = it;
    log("Equipped " + it.icon + " **" + G.itemName(it) + "**." + (it.cursed ? " It clamps on. It's CURSED! You can't take it off." : ""), it.cursed ? "bad" : "");
    G.audio.play(it.cursed ? "fail" : "click");
    G.clampVitals();
    return true;
  };
  G.forceEquip = function (it) {
    const sl = it.type;
    const cur = G.S.equip[sl];
    if (cur && cur.cursed) return false;
    G.removeItem(it);
    if (cur) G.S.inv.push(cur);
    G.S.equip[sl] = it;
    G.clampVitals();
    return true;
  };
  G.unequip = function (sl) {
    const it = G.S.equip[sl];
    if (!it) return false;
    if (it.cursed) {
      log("You pull. You yank. The **" + G.itemName(it) + "** is cursed. It stays.", "bad");
      G.audio.play("fail");
      return false;
    }
    if (G.S.inv.length >= G.INV_MAX) { log("Your bag is full.", "bad"); return false; }
    G.S.equip[sl] = null;
    G.S.inv.push(it);
    G.clampVitals();
    return true;
  };
  G.uncurseAll = function () {
    let n = 0;
    G.allItems().forEach((it) => {
      if (it.cursed) { it.cursed = false; it.fx = it.where === "bag" ? it.fx : null; n++; }
      if (it.special === "chain") { it.special = null; it.timer = 0; it.fx = null; }
    });
    ["mercury", "ick", "cringe", "sad", "kevinsad", "frog"].forEach((e) => delete G.S.effects[e]);
    return n;
  };
  G.canUse = (it) => ["food", "potion", "scroll"].indexOf(it.type) >= 0 || it.edible;
  G.consume = function (it) {
    if (G.S.equip[it.type] === it) G.S.equip[it.type] = null;
    else G.removeItem(it);
    G.clampVitals();
  };

  /* Use / eat / drink an item. ctx: {char} when used during a talk. Returns true if a turn was spent. */
  G.useItem = function (it, ctx) {
    const S = G.S, p = S.p, bg = G.bg();
    const name = G.itemName(it);
    if (it.special === "oneup") { log("The 1-Up works by itself when you die. Keep it in your bag.", "sys"); return false; }
    switch (it.use) {
      case "smoke":
        G.consume(it);
        if (S.mode === "combat") { G.combat.end("fled", "💨 You vanish in a cloud of smoke. Dramatic exit."); return true; }
        log("You throw a smoke bomb. You cough. Nobody was even here.", "");
        return true;
      case "bomb":
        if (S.mode !== "combat") { log("Nothing to throw it at. You keep the toaster.", "sys"); return false; }
        G.consume(it);
        G.combat.itemDamage(22 + p.level * 3, "You throw the toaster! TOAST TO THE FACE!");
        return true;
      case "love":
        G.consume(it);
        if (ctx && ctx.char) { G.social.addAff(ctx.char, 45, "She drinks the Love Potion. Her eyes go big. Like, BIG."); return true; }
        G.addEffect("courage", 20);
        log("You drink the Love Potion yourself. You fall in love with you. +Rizz for a while.", "good");
        return true;
      case "uncurse": {
        G.consume(it);
        const n = G.uncurseAll();
        log(n ? "✨ The curse lifts from " + G.plural(n, "item") + "! You can take them off now." : "✨ Nothing was cursed. You feel very clean, at least.", "good");
        G.audio.play("magic");
        return true;
      }
      case "home":
        if (S.mode === "combat") { log("You can't read a scroll mid-fight. She's punching you.", "bad"); return false; }
        G.consume(it);
        log("🏠 The scroll whooshes you home.", "good");
        G.teleport(0, 0);
        return true;
      case "wifi":
        G.consume(it);
        G.revealMap(6);
        log("📶 5 bars! You can see the map around you.", "good");
        return true;
      case "oil":
        G.consume(it);
        log("You apply the Essential Oils. You feel scammed. That's the essence.", "");
        return true;
      case "statup": {
        G.consume(it);
        const k = R.pick(["atk", "def", "rizz", "luck"]);
        p[k] += 1;
        log("📈 Self-improvement! +1 " + G.STAT_NAMES[k] + " forever.", "good");
        G.audio.play("level");
        return true;
      }
      case "mystery": {
        G.consume(it);
        const r = R.int(0, 8);
        const msgs = [
          () => { G.heal(30); return "It's strawberry! +30 HP."; },
          () => { G.addEffect("poison", 5); return "It's… soup? Old soup. You're poisoned."; },
          () => { G.addEffect("frog", 6); return "Ribbit. You're a frog now. For a bit."; },
          () => { G.addEffect("lucky", 20); return "You feel lucky. Like, lottery lucky."; },
          () => { G.addEffect("courage", 20); return "Liquid courage! You feel hot. In the flirty way."; },
          () => { G.gainGold(30); return "You cough up 30 gold. Don't ask."; },
          () => { p.maxHp += 3; G.heal(3); return "+3 Max HP forever. Nice."; },
          () => { G.gainVibes(99); return "Full Vibes! Immaculate."; },
          () => { G.addEffect("trippy", 15); return "Colors. So many colors."; },
        ];
        log("🔮 " + msgs[r](), "");
        return true;
      }
      case "lastpizza":
        G.consume(it);
        p.maxHp += 10;
        p.hp = G.maxHp();
        log("🍕 The Last Slice. You eat it slowly. You become more. +10 Max HP forever. Full heal.", "r-legendary");
        G.audio.play("level");
        return true;
      case "soup":
        G.consume(it);
        p.hp = G.maxHp();
        S.effects = {};
        p.rizz += 1;
        log("🍲 Grandma's Soup. Full heal. All effects gone. “You look thin, eat more.” +1 Rizz forever.", "r-legendary");
        G.audio.play("heal");
        return true;
    }
    if (!G.canUse(it)) return false;
    G.consume(it);
    let msg = (it.type === "potion" ? "You drink " : it.type === "scroll" ? "You read " : "You eat ") + "**" + name + "**.";
    if (it.edible && G.SLOTS.indexOf(it.type) >= 0) msg = "You eat your **" + name + "**. Crunchy." + (it.cursed ? " The curse is digested. Problem solved?" : "");
    if (it.tags.indexOf("cheese") >= 0 && bg.lactose) {
      log(msg + " Your stomach declares war. You're lactose intolerant!", "bad");
      G.hurt(Math.max(4, Math.round(it.heal * 0.6)), "ate cheese while lactose intolerant");
      return true;
    }
    if (it.heal) G.heal(it.heal);
    let vg = it.vg || 0;
    if (vg && bg.drinks && it.tags.indexOf("drink") >= 0) vg *= 2;
    if (it.use === "energy") { G.addEffect("jitter", 10); if (R.chance(0.2)) { msg += " Your heart does a drum solo."; G.hurt(3, "too much energy drink"); } }
    if (it.use === "sushi" && R.chance(0.5)) { G.addEffect("poison", 5); msg += " Oh no. Oh no no no."; }
    if (it.use === "yogurt" && R.chance(0.3)) { G.addEffect("poison", 4); msg += " It was alive. It's angry."; }
    if (vg) G.gainVibes(vg);
    if (it.eff) G.addEffect(it.eff[0], it.eff[1]);
    log(msg, "good");
    G.audio.play("heal");
    return true;
  };

  /* ================= EFFECTS, HP, GOLD, XP ================= */
  G.addEffect = function (id, turns) {
    const e = G.EFFECTS[id];
    if (!e) return;
    const had = !!G.S.effects[id];
    G.S.effects[id] = Math.max(G.S.effects[id] || 0, turns);
    if (!had) log(e.i + " " + e.n + "!", e.bad ? "bad" : "good");
    G.clampVitals();
  };
  G.hurt = function (n, cause) {
    const p = G.S.p;
    n = Math.max(0, Math.round(n));
    if (!n) return 0;
    p.hp -= n;
    G.ui.float("-" + n, "dmg");
    G.ui.shake();
    G.audio.play("hurt");
    if (p.hp <= 0) G.checkDeath(cause);
    return n;
  };
  G.heal = function (n, quiet) {
    const p = G.S.p;
    const before = p.hp;
    p.hp = Math.min(G.maxHp(), p.hp + Math.round(n));
    const d = p.hp - before;
    if (d > 0 && !quiet) G.ui.float("+" + d, "heal");
    return d;
  };
  G.gainVibes = function (n) {
    const p = G.S.p;
    p.vibes = G.clamp(p.vibes + n, 0, G.maxVibes());
  };
  G.gainGold = function (n) {
    n = Math.round(n);
    G.S.p.gold = Math.max(0, G.S.p.gold + n);
    if (n > 0) {
      G.S.stats.gold += n;
      G.ui.float("+" + n + "g", "gold");
      G.audio.play("coin");
    }
  };
  G.spend = function (n) {
    if (G.S.p.gold < n) return false;
    G.S.p.gold -= n;
    return true;
  };
  G.xpNext = () => Math.round(18 * Math.pow(G.S.p.level, 1.4));
  G.gainXP = function (n) {
    const p = G.S.p;
    n = Math.max(0, Math.round(n * (1 + G.stat("xpb") / 100)));
    p.xp += n;
    while (p.xp >= G.xpNext()) {
      p.xp -= G.xpNext();
      G.levelUp();
    }
  };
  const LVL_LINES = ["Your mom would be proud. Probably.", "You feel stronger. And taller. You are not taller.", "Character development!", "The narrator is impressed. Slightly.", "Glow up unlocked.", "Main character arc progressing.", "Your therapist would call this growth."];
  G.levelUp = function () {
    const p = G.S.p;
    p.level++;
    p.maxHp += 8;
    p.atk += 1;
    if (p.level % 2 === 0) p.def += 1;
    p.rizz += 1;
    if (p.level % 3 === 0) p.luck += 1;
    if (p.level % 2 === 1) p.maxVibes += 1;
    p.hp = G.maxHp();
    p.vibes = G.maxVibes();
    log("⭐ LEVEL UP! You're level " + p.level + ". " + R.pick(LVL_LINES), "lvl");
    const sk = G.SKILLS.find((s) => s.lvl === p.level);
    if (sk) log("New skill unlocked: **" + sk.n + "** — " + sk.d, "lvl");
    G.ui.float("LEVEL UP!", "lvl");
    G.audio.play("level");
  };
  G.checkDeath = function (cause) {
    const S = G.S, p = S.p;
    if (p.hp > 0 || S.mode === "dead") return false;
    const one = S.inv.find((i) => i.special === "oneup");
    if (one) {
      G.removeItem(one);
      p.hp = Math.ceil(G.maxHp() * 0.5);
      log("🍄 Your 1-Up Mushroom activates! You un-die. Respawn achieved.", "good");
      G.audio.play("level");
      return false;
    }
    S.mode = "dead";
    S.deathCause = cause || "skill issue";
    G.meta.deaths++;
    G.meta.best = Math.max(G.meta.best || 0, p.level);
    G.saveMeta();
    G.audio.play("death");
    setTimeout(() => G.ui.gameOver(), 450);
    return true;
  };

  /* ================= TIME + RENT ================= */
  G.day = () => Math.floor(G.S.hour / 24) + 1;
  G.hourOfDay = () => G.S.hour % 24;
  G.isNight = () => { const h = G.hourOfDay(); return h >= 20 || h < 6; };
  G.advanceTime = function (h) {
    const before = G.day();
    G.S.hour += h;
    if (G.day() !== before) G.onNewDay();
  };
  G.onNewDay = function () {
    const S = G.S;
    const old = S.moonVal;
    S.moonVal = Math.max(0, Math.round(old * R.pick([0, 0.1, 0.4, 0.7, 0.9, 1.2, 1.5, 2, 3, 5]))) || (R.chance(0.5) ? 0 : R.int(1, 30));
    const coins = G.allItems().filter((i) => i.special === "moon");
    coins.forEach((c) => (c.value = S.moonVal));
    log("☀️ Day " + G.day() + ". " + (coins.length ? "MoonCoin is now worth **" + S.moonVal + " gold** (" + (S.moonVal >= old ? "📈 to the moon!" : "📉 oof.") + ")" : "A new day. Same rent."), "sys");
    S.gods = [];
  };
  G.checkRent = function () {
    const S = G.S;
    if (S.flags.rentFree || S.mode !== "explore" || S.flags.rentPending) return;
    if (G.day() >= S.rentDue) {
      S.flags.rentPending = true;
      setTimeout(() => G.social.landlady(), 250);
    } else if (G.day() === S.rentDue - 1 && !S.flags["warn" + S.rentDue]) {
      S.flags["warn" + S.rentDue] = true;
      log("📱 Landlady Drakonia: “Rent is due TOMORROW~ " + S.rentAmt + " gold. 🔥”", "sys");
    }
  };
  G.paidRent = function () {
    const S = G.S;
    S.rentCount++;
    S.rentDue = G.day() + 5;
    S.rentAmt = 40 + S.rentCount * 30;
    S.flags.rentPending = false;
  };

  /* ================= MAP ================= */
  G.key = (x, y) => x + "," + y;
  G.biomeAt = function (x, y) {
    if (Math.abs(x) <= 1 && Math.abs(y) <= 1) return "suburbs";
    const cs = 5, cx = Math.floor(x / cs), cy = Math.floor(y / cs), seed = G.S.seed;
    let best = null, bd = 1e9;
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const gx = cx + i, gy = cy + j;
        const px = (gx + G.hash(gx, gy, seed)) * cs, py = (gy + G.hash(gx, gy, seed + 7)) * cs;
        const d = (px - x) * (px - x) + (py - y) * (py - y);
        if (d < bd) { bd = d; best = [gx, gy]; }
      }
    return G.BIOME_IDS[Math.floor(G.hash(best[0], best[1], seed + 99) * G.BIOME_IDS.length)];
  };
  G.getTile = function (x, y) {
    const k = G.key(x, y);
    let t = G.S.tiles[k];
    if (!t) t = G.S.tiles[k] = { b: G.biomeAt(x, y), v: 0, c: null, s: 0, seen: 0, gen: 0, cl: null };
    return t;
  };
  G.curTile = () => G.getTile(G.S.p.x, G.S.p.y);
  G.here = () => G.curTile().c;
  G.revealMap = function (r) {
    const p = G.S.p;
    for (let dx = -r; dx <= r; dx++)
      for (let dy = -r; dy <= r; dy++) {
        if (dx * dx + dy * dy > r * r + 1) continue;
        const t = G.getTile(p.x + dx, p.y + dy);
        t.seen = 1;
        if (!t.gen) G.genContent(t, p.x + dx, p.y + dy);
      }
  };
  G.levelAt = function (x, y) {
    const d = Math.hypot(x, y);
    return Math.max(1, Math.round(1 + d / 4 + (G.S.p.level - 1) * 0.35 + R.int(-1, 1)));
  };
  G.pickSpecies = function (b, lvl) {
    lvl = lvl || G.S.p.level;
    const okLvl = (k) => (G.SPECIES[k].min || 1) <= lvl;
    if (R.chance(0.06)) {
      const any = Object.keys(G.SPECIES).filter((s) => s !== "darkqueen" && okLvl(s));
      if (any.length) return R.pick(any);
    }
    const sp = G.BIOMES[b].spawns;
    const night = G.isNight();
    const keys = Object.keys(sp).filter(okLvl);
    if (!keys.length) return R.pick(["goblin", "slime", "mousegirl", "fairy"]);
    return R.weighted(keys, (k) => sp[k] * (night && G.SPECIES[k].night ? G.SPECIES[k].night : 1));
  };
  G.pickEvent = function (b) {
    const S = G.S;
    const pool = G.EVENTS.filter((e) => (!e.minTurn || S.turn >= e.minTurn) && (!e.unique || !S.flags["u_" + e.unique]) && (!e.req || e.req()));
    return R.weighted(pool, (e) => e.w);
  };
  G.genContent = function (t, x, y) {
    t.gen = 1;
    t.c = null;
    if (x === 0 && y === 0) { t.c = { kind: "home" }; return; }
    if (G.S.boss && x === G.S.boss.x && y === G.S.boss.y && !G.S.won) { t.c = { kind: "boss", char: G.makeBoss() }; return; }
    const r = R.f();
    const table = [["monster", G.isNight() ? 0.42 : 0.35], ["merchant", 0.07], ["wanderer", 0.055], ["event", 0.17], ["shrine", 0.035], ["chest", 0.05], ["tavern", 0.018]];
    let acc = 0;
    for (const row of table) {
      acc += row[1];
      if (r < acc) { G.fillContent(t, row[0], x, y); return; }
    }
  };
  G.fillContent = function (t, kind, x, y) {
    switch (kind) {
      case "monster": {
        const lvl = G.levelAt(x, y);
        t.c = { kind: "monster", char: G.makeChar(G.pickSpecies(t.b, lvl), { kind: "monster", level: lvl }) };
        break;
      }
      case "merchant": {
        const keys = Object.keys(G.SHOPS).filter((k) => k !== "tavern");
        t.c = { kind: "merchant", char: G.makeMerchant(R.pick(keys), x, y) };
        break;
      }
      case "wanderer":
        t.c = { kind: "wanderer", char: G.makeWanderer(R.pick(Object.keys(G.WANDERERS)), x, y) };
        break;
      case "event": {
        const ev = G.pickEvent(t.b);
        if (ev) {
          if (ev.unique) G.S.flags["u_" + ev.unique] = 1;
          t.c = { kind: "event", ev: ev.id, done: false };
        }
        break;
      }
      case "shrine": t.c = { kind: "shrine", used: false, god: R.pick(G.GODS).id }; break;
      case "chest": t.c = { kind: "chest", opened: false, mimic: R.chance(0.18) }; break;
      case "tavern": t.c = { kind: "tavern", char: G.makeMerchant("tavern", x, y) }; break;
    }
  };

  /* ================= CHARACTERS ================= */
  const HATS = ["witchhat", "mushcap", "minerhat", "fedora", "cowboyhat", "nightcap", "beanie", "crown", "tiara", "flowercrown", "catphones", "snakehair", "halo"];
  const SOFT_MOUTH = ["smile", "smirk", "open", "flat", "blep", "lips"];
  const addExtra = (look, e) => {
    if (look.extras.indexOf(e) >= 0) return;
    if (HATS.indexOf(e) >= 0 && look.extras.some((x) => HATS.indexOf(x) >= 0)) return;
    if (e === "shades" && look.extras.indexOf("glasses") >= 0) return;
    look.extras.push(e);
  };
  G.resolveLook = function (L, sp, pers, plain) {
    const pick = (v) => (Array.isArray(v) ? R.pick(v) : v);
    const look = {
      skin: pick(L.skin), hair: pick(L.hair), style: pick(L.styles), eyes: pick(L.eyes), eyeColor: pick(L.eyeColor), mouth: pick(L.mouth),
      ears: pick(L.ears) || "none", nose: pick(L.nose) || "dot", outfit: pick(L.outfit) || "dress", outfitColor: pick(L.outfitColor),
      accent: L.accent ? pick(L.accent) : null, body: L.body || "normal", tailColor: L.tailColor ? pick(L.tailColor) : null,
      wingColor: L.wingColor ? pick(L.wingColor) : null, scale: (L.scale || 1) * R.range(0.95, 1.05), extras: [],
      bowColor: R.pick(["#ff5c8a", "#7c5cff", "#06d6a0", "#ffd60a", "#e63946"]), build: "regular", pose: "down",
    };
    if (look.hair === "none") { look.style = "none"; look.hair = "#2b2233"; }
    look.extras = (L.always || []).concat(L.extras ? pick(L.extras) : []);
    if (plain) return look;
    const ST = (G.SPECIES_STYLE && G.SPECIES_STYLE[sp]) || {};
    const dressy = look.body === "normal" || look.body === "float";
    const anyTop = look.body !== "slime" && look.body !== "mimic";
    look.build = R.chance(0.7) && ST.builds ? R.pick(ST.builds) : R.pick(["regular", "regular", "petite", "tall", "athletic", "soft", "curvy", "lanky", "stocky"]);
    if (anyTop && R.chance(0.28)) look.outfit = R.pick(G.CASUAL_OUTFITS);
    if (look.outfit === "hoodie") look.hoodieText = R.pick(["SLAY", "NO.", "BRB", "HISS", "RENT?", "LOL", "MOOD", "UGH", "SIMP", "NPC", ""]);
    look.legColor = R.pick(["#2b2d42", "#1d1d24", "#7c5cff", "#ff5c8a", "#264653"]);
    look.jacketColor = R.pick(["#1d1d24", "#5c3d2e", "#6a4c93", "#e63946"]);
    look.cardiColor = R.pick(["#e9c46a", "#f4a3b6", "#90be6d", "#bde0fe", "#fff3d6"]);
    look.shirtColor = R.pick(["#ffffff", "#fff3d6", "#ffd6e0", "#caf0f8"]);
    look.skirtColor = R.pick(["#1d1d24", "#6a4c93", "#e63946", "#264653", "#ff8fab"]);
    look.shoes = dressy ? R.weighted(["flats", "sneakers", "boots", "heels"], (k) => ({ flats: 40, sneakers: 28, boots: 22, heels: 10 }[k])) : "flats";
    if (dressy && R.chance(0.2)) look.socks = R.pick(["striped", "white"]);
    if (R.chance(0.35)) look.lip = R.pick(G.LIP_COLORS);
    if (R.chance(0.3)) look.shadow = R.pick(G.SHADOW_COLORS);
    if (R.chance(0.22)) look.liner = true;
    if (look.hair !== "same" && look.style !== "none" && look.style !== "snakes") {
      if (R.chance(0.15)) look.ombre = R.pick(G.OMBRE_COLORS);
      else if (R.chance(0.15)) look.streak = R.pick(G.OMBRE_COLORS);
      if (["long", "bob", "twin", "pony"].indexOf(look.style) >= 0 && R.chance(0.3)) look.style = R.pick(["drills", "spacebuns", "wolf", "curly", "highpony"]);
    }
    if (R.chance(0.2)) look.pattern = R.pick(["dots", "stripes", "stars", "hearts", "checker"]);
    if (ST.holds && R.chance(0.45)) look.hold = R.pick(ST.holds);
    look.happy = R.chance(0.3);
    look.pose = R.pick(["down", "down", "wave", "hip", "peace", "hold"]);
    if (look.pose === "hold" && !look.hold) look.pose = "down";
    const pl = pers && pers.look;
    if (pl) {
      (pl.add || []).forEach((e) => addExtra(look, e));
      if (pl.pose) look.pose = pl.pose;
      if (pl.hold) { const h = R.pick(pl.hold); if (h) look.hold = h; }
      if (pl.outfit && anyTop) look.outfit = R.pick(pl.outfit);
      if (pl.build) look.build = pl.build;
      if (pl.mouth && SOFT_MOUTH.indexOf(look.mouth) >= 0) look.mouth = pl.mouth;
      if (pl.eyes && ["big", "lashes", "dot", "slit"].indexOf(look.eyes) >= 0) look.eyes = pl.eyes;
      ["lip", "shadow", "shoes", "pattern"].forEach((k) => { if (pl[k] && (k !== "shoes" || dressy)) look[k] = pl[k]; });
      if (pl.liner) look.liner = true;
      if (pl.happy) look.happy = true;
      if (pl.laser) look.laser = true;
      if (pl.ombre && look.hair !== "same" && look.style !== "none") look.ombre = R.pick(G.OMBRE_COLORS);
      if (pl.streak && look.hair !== "same" && look.style !== "none") look.streak = R.pick(G.OMBRE_COLORS);
    }
    if (R.chance(0.35)) addExtra(look, R.pick(G.FUN_EXTRAS));
    if (R.chance(0.15)) addExtra(look, R.pick(G.FUN_EXTRAS));
    if (R.chance(0.08)) look.eyes = look.eyes === "big" || look.eyes === "lashes" ? "star" : look.eyes;
    /* Everyone gets her own proportions: a little random spread around her build. */
    const BP = G.art.BUILDS[look.build] || G.art.BUILDS.regular;
    const jit = (v, d) => Math.round((v + R.range(-d, d)) * 100) / 100;
    look.prop = { sw: jit(BP.sw, 0.05), bust: G.clamp(jit(BP.bust, 0.22), 0.05, 1), wst: jit(BP.wst, 0.06), hip: jit(BP.hip, 0.08), thigh: jit(BP.thigh, 0.08) };
    if (look.eyes === "cyclops" && (look.extras.indexOf("glasses") >= 0 || look.extras.indexOf("shades") >= 0)) look.extras = look.extras.filter((e) => e !== "glasses" && e !== "shades").concat(["monocle"]);
    return look;
  };
  G.makeProfile = function (c) {
    const P = G.PROFILE;
    const pr = R.pick(P.prompts);
    return {
      age: G.AGES[c.sp] || String(R.int(21, 34)), sign: R.pick(P.signs), hobbies: R.sample(P.hobbies, 2), green: R.pick(P.green), red: R.pick(P.red),
      ick: R.pick(P.icks), love: R.pick(P.love), looking: R.pick(P.looking), prompt: [pr[0], R.pick(pr[1])], anthem: R.pick(P.anthems), contact: R.pick(G.CONTACT_NAMES),
    };
  };
  G.persOf = (c) => G.PERS[c && c.pers] || G.PERS.theater;
  G.rollMood = function () {
    const p = G.S.p;
    const near = Math.hypot(p.x, p.y) < 5;
    const host = (near ? 0.3 : 0.48) + (G.isNight() ? 0.15 : 0);
    const r = R.f();
    return r < host ? "hostile" : r < host + 0.34 ? "neutral" : "friendly";
  };
  G.makeChar = function (sp, opts) {
    opts = opts || {};
    const S = G.SPECIES[sp];
    const lvl = opts.level || 1;
    const elite = opts.elite != null ? opts.elite : R.chance(0.06 + lvl * 0.004);
    const fav = G.SPECIES_PERS && G.SPECIES_PERS[sp];
    const pers = opts.pers ? G.PERS[opts.pers] : fav && R.chance(0.45) ? G.PERS[R.pick(fav)] : R.pick(G.PERSONALITIES);
    const c = {
      uid: G.uid(), kind: opts.kind || "monster", sp, name: opts.name || R.pick(S.names), title: opts.title || R.pick(G.EPITHETS),
      level: lvl, elite, pers: pers.id, look: G.resolveLook(S.look, sp, pers, opts.plainLook), aff: opts.aff || 0,
      mood: opts.mood || G.rollMood(), talks: 0, flirts: 0, gifts: 0, compl: 0, stolen: 0, stolenItems: [], quote: R.pick(pers.quote),
    };
    c.prof = G.makeProfile(c);
    const m = elite ? 1.5 : 1;
    c.maxHp = Math.round((S.hp + S.hpL * (lvl - 1)) * m);
    c.hp = c.maxHp;
    c.atk = Math.max(2, Math.round((S.atk + S.atkL * (lvl - 1)) * 0.8 * (elite ? 1.2 : 1)));
    c.def = Math.round(S.def + S.defL * (lvl - 1));
    return c;
  };
  G.makeMerchant = function (shopId, x, y) {
    const sh = G.SHOPS[shopId];
    const owners = { junk: "Gertrude", cheese: "Sister Brie", etsy: "Fern" };
    const c = G.makeChar(sh.sp, { kind: "merchant", level: G.levelAt(x, y) + 3, mood: "friendly", elite: false, name: owners[shopId], title: sh.n });
    c.shop = shopId;
    c.stock = G.genStock(shopId);
    c.haggle = 0;
    c.haggled = false;
    return c;
  };
  G.genStock = function (shopId) {
    const sh = G.SHOPS[shopId];
    const stock = (sh.fixed || []).map((id) => G.makeItem(id)).filter(Boolean);
    const keys = Object.keys(sh.pool || {});
    if (keys.length) {
      const n = R.int(4, 7);
      for (let i = 0; i < n; i++) stock.push(G.rollItem({ rarity: R.weighted(keys, (k) => sh.pool[k]), types: sh.types }));
    }
    return stock;
  };
  G.makeWanderer = function (wid, x, y) {
    const W = G.WANDERERS[wid];
    const c = G.makeChar(W.sp, { kind: "wanderer", level: G.levelAt(x, y) + 2, mood: "friendly", elite: false, name: W.n, title: W.t });
    c.wid = wid;
    return c;
  };
  G.makeBoss = function () {
    const c = G.makeChar("darkqueen", { kind: "boss", level: G.S.p.level + 3, mood: "hostile", elite: true, name: "Queen Malvina", title: "Supreme Overlady of Mild Inconvenience", pers: "diva", plainLook: true });
    c.look.build = "tall";
    c.look.pose = "hip";
    c.look.hold = "scepter";
    c.look.liner = true;
    c.look.lip = "#7b2cbf";
    c.look.extras.push("sparkles");
    c.maxHp = Math.round(c.maxHp * 1.6);
    c.hp = c.maxHp;
    return c;
  };
  G.makeLandlady = function () {
    const c = G.makeChar("dragon", { kind: "landlady", level: G.S.p.level + 4, mood: "neutral", elite: true, name: "Landlady Drakonia", title: "Owner of Unit 0,0", pers: "girlboss", plainLook: true });
    c.look.extras = c.look.extras.filter((e) => e !== "crown").concat(["glasses", "pearls"]);
    c.look.build = "tall";
    c.look.pose = "hip";
    c.look.hold = "coffee";
    c.look.outfit = "suit";
    c.look.outfitColor = "#9d0208";
    c.look.lip = "#c9184a";
    c.look.shoes = "heels";
    c.look.style = "bun";
    c.look.hair = "#d62828";
    c.maxHp = Math.round(c.maxHp * 1.4);
    c.hp = c.maxHp;
    return c;
  };
  G.spawnHere = function (sp, mood) {
    const p = G.S.p;
    const t = G.curTile();
    const c = G.makeChar(sp, { kind: "monster", level: G.levelAt(p.x, p.y), mood: mood || "hostile" });
    t.c = { kind: "monster", char: c };
    return c;
  };
  G.clearTile = function () {
    const t = G.curTile();
    t.c = null;
    t.cl = G.S.turn;
  };

  /* ================= MOVEMENT ================= */
  G.fleeChance = function (c) {
    if (c && c.kind === "boss") return 0.15;
    if (G.compPerk() === "flee") return 1;
    const fx = G.activeFx();
    let ch = 0.5 + G.stat("luck") * 0.025 + G.stat("flee") / 100;
    if (fx.heavy) ch -= 0.3;
    if (c && c.elite) ch -= 0.1;
    return G.clamp(ch, 0.05, 0.95);
  };
  G.move = function (dir) {
    const S = G.S;
    if (S.mode !== "explore") return;
    const fx = G.activeFx();
    if (fx.swap) dir = { e: "w", w: "e", n: "n", s: "s" }[dir];
    if (fx.clown && R.chance(0.22)) {
      const nd = R.pick(["n", "s", "e", "w"]);
      if (nd !== dir) {
        G.audio.play("honk");
        log("🤡 HONK. Your huge shoes trip you. You stumble " + G.DIRNAME[nd] + " instead.", "bad");
        dir = nd;
      }
    }
    const here = G.here();
    if (here && here.char && here.char.mood === "hostile" && (here.kind === "monster" || here.kind === "boss")) {
      const c = here.char;
      if (R.f() >= G.fleeChance(c)) {
        log("**" + c.name + "** blocks your path! “Where do you think YOU'RE going?”", "bad");
        G.combat.start(c, { enemyFirst: true });
        return;
      }
      log("You slip past **" + c.name + "** while she's distracted.", "");
    }
    const d = G.DIRS[dir];
    S.p.x += d[0];
    S.p.y += d[1];
    S.p.dir = dir;
    G.step();
  };
  /* Keep the save small: forget far-away squares you never walked on. */
  G.prune = function () {
    const S = G.S, p = S.p;
    const keys = Object.keys(S.tiles);
    if (keys.length < 900) return;
    keys.forEach((k) => {
      const t = S.tiles[k];
      const xy = k.split(",").map(Number);
      const d = Math.max(Math.abs(xy[0] - p.x), Math.abs(xy[1] - p.y));
      const isBoss = S.boss && xy[0] === S.boss.x && xy[1] === S.boss.y;
      if (isBoss || (xy[0] === 0 && xy[1] === 0)) return;
      if ((t.v === 0 && d > 18) || (d > 40 && (!t.c || t.c.kind === "monster"))) delete S.tiles[k];
    });
  };
  G.step = function () {
    const S = G.S;
    if (S.turn % 50 === 0) G.prune();
    S.turn++;
    S.stats.steps++;
    S.fragTimer++;
    G.advanceTime(2);
    G.audio.play("step");
    G.tick();
    if (S.mode === "dead") return;
    G.enterTile();
  };
  G.teleport = function (x, y) {
    G.S.p.x = x;
    G.S.p.y = y;
    G.enterTile();
  };
  G.teleportRandom = function (dist) {
    const a = Math.random() * Math.PI * 2;
    const p = G.S.p;
    G.teleport(p.x + Math.round(Math.cos(a) * dist), p.y + Math.round(Math.sin(a) * dist));
  };
  G.enterTile = function () {
    const S = G.S, p = S.p;
    const t = G.getTile(p.x, p.y);
    const first = t.v === 0;
    t.v++;
    t.seen = 1;
    const sc = G.stat("scout");
    if (sc) G.revealMap(sc);
    else G.revealMap(1);
    if (!t.gen) G.genContent(t, p.x, p.y);
    else if (!first && !t.c && t.cl != null && S.turn - t.cl > 45 && R.chance(0.3) && !(p.x === 0 && p.y === 0)) G.genContent(t, p.x, p.y);
    if (S.boss && p.x === S.boss.x && p.y === S.boss.y && !S.won && (!t.c || t.c.kind !== "boss")) t.c = { kind: "boss", char: G.makeBoss() };
    if (S.lastBiome !== t.b) {
      S.lastBiome = t.b;
      log("📍 You enter the **" + G.BIOMES[t.b].n + "**.", "place");
    }
    G.arrive(t);
    G.checkRent();
  };
  G.arrive = function (t) {
    const c = t.c;
    if (!c) {
      if (R.chance(0.6)) log(R.chance(0.55) ? R.pick(G.BIOMES[t.b].flavor) : R.pick(G.FLAVOR), "flavor");
      return;
    }
    const ch = c.char;
    switch (c.kind) {
      case "home": log("🏠 Home sweet home. Unit 0,0. One bed, zero bathrooms. You can **Rest** here for free.", "place"); break;
      case "shrine": log("⛩️ A shrine to **" + godOf(c.god).n + "**, " + godOf(c.god).t + ". " + (c.used ? "Already used." : "**Pray** here for free."), "place"); break;
      case "chest": log(c.opened ? "An empty chest. You already looted it." : "📦 A treasure chest! **Search** to open it.", "place"); break;
      case "event": if (!c.done) setTimeout(() => G.ui.runEvent(t), 120); break;
      case "boss":
        log(G.BOSS.intro, "boss");
        log("**Queen Malvina:** " + R.pick(G.BOSS.lines), "boss");
        break;
      default:
        if (!ch) break;
        G.social.greet(ch, c.kind);
        if (ch.mood === "hostile" && c.kind === "monster" && R.chance(0.2 + (G.isNight() ? 0.1 : 0))) {
          log("**" + ch.name + "** attacks without warning!", "bad");
          setTimeout(() => { if (G.S.mode === "explore" && !G.ui.isOpen() && G.here() && G.here().char === ch) G.combat.start(ch, { enemyFirst: true }); }, 380);
        }
    }
  };
  const godOf = (id) => G.GODS.find((g) => g.id === id) || G.GODS[0];
  G.godOf = godOf;

  /* ================= PER-STEP TICK ================= */
  const WET = ["Squelch. Your socks are still wet.", "Your wet socks make a noise. Everyone heard.", "Wet socks. -1 HP. -10 morale."];
  G.tick = function () {
    const S = G.S, p = S.p, fx = G.activeFx();
    for (const id in S.effects) {
      const e = G.EFFECTS[id];
      if (e && e.dot) { log(e.i + " Poison! -" + e.dot + " HP.", "bad"); G.hurt(e.dot, "poison"); if (S.mode === "dead") return; }
      S.effects[id]--;
      if (S.effects[id] <= 0) {
        delete S.effects[id];
        if (e) log(e.i + " " + e.n + " wore off.", "sys");
      }
    }
    G.clampVitals();
    let rg = G.stat("regen");
    if (G.bg().regen && S.turn % 3 === 0) rg += 1;
    if (rg > 0) G.heal(rg, true);
    if (S.turn % 2 === 0) G.gainVibes(1);
    const vr = G.stat("vregen");
    if (vr) G.gainVibes(vr);
    if (fx.wet && R.chance(0.12)) { log("🧦 " + R.pick(WET), "bad"); G.hurt(1, "wet socks"); }
    if (fx.email && R.chance(0.1)) { log("📧 You remember the 1,847 unread emails. -2 HP. Emotional damage.", "bad"); G.hurt(2, "unread emails"); }
    if (fx.crab && R.chance(Math.min(0.45, 0.1 * fx.crab))) { log("🦀 PINCH! Something in your bag pinched you.", "bad"); G.hurt(1, "pinched by crabs"); }
    if (fx.ex && R.chance(0.1)) { log("🧥 " + R.pick(G.EX_LINES), "bad"); G.gainVibes(-1); }
    if (fx.narrator && R.chance(0.35)) log("🎧 Narrator: “" + R.pick(G.NARRATOR) + "”", "narr");
    if (fx.scream && R.chance(0.3)) { log("⚔️ Your sword screams: “AAAAAAAAAAAAA”", "bad"); G.audio.play("hurt"); }
    if (fx.notif && R.chance(0.3)) G.ui.toast(R.pick(G.NOTIFS));
    if (fx.kevin && R.chance(0.07)) setTimeout(() => G.ui.kevin(), 200);
    if (fx.ads) {
      S.adCounter = (S.adCounter || 0) + 1;
      if (S.adCounter >= 7) { S.adCounter = 0; setTimeout(() => G.ui.ad(), 300); }
    }
    if (S.mode === "dead") return;
    S.inv.slice().forEach((it) => {
      if (it.timer > 0) {
        it.timer--;
        if (it.timer === 0) G.onTimer(it);
      }
    });
    if (S.comp && R.chance(0.1)) {
      const lines = G.SPECIES[S.comp.sp].comp || [];
      if (lines.length) log("💞 " + G.fill(R.pick(lines), { c: S.comp.name }), "comp");
    }
    G.ensureRomance();
    const ro = S.romance;
    if (ro.admirers.length && R.chance(0.03)) {
      const a = R.pick(ro.admirers);
      const here = G.here();
      if (!here && R.chance(0.35) && S.mode === "explore" && !(S.p.x === 0 && S.p.y === 0)) {
        const c = G.makeChar(a.sp, { kind: "monster", level: G.levelAt(S.p.x, S.p.y), mood: "friendly", aff: 70, name: a.name, title: a.title, pers: a.pers });
        c.look = a.look;
        c.admirer = 1;
        G.curTile().c = { kind: "monster", char: c };
        log("💌 " + G.fill(R.pick(G.ADMIRER_VISIT), { n: "**" + a.name + "**" }), "flirt");
      } else {
        log(G.fill(R.pick(G.LETTERS), { n: "**" + a.name + "**" }), "flirt");
        G.addItem(R.chance(0.5) ? G.makeItem(R.pick(["single_rose", "love_letter", "chocolate", "cookie", "mixtape"])) : G.rollItem({ minRarity: "common", noCursed: true }));
      }
    }
    if (ro.exes.length && R.chance(0.012)) {
      const e = R.pick(ro.exes);
      log(G.fill(R.pick(G.EX_EVENTS), { n: "**" + e.name + "**" }), "bad");
      G.gainVibes(-1);
    }
  };
  G.addAdmirer = function (c) {
    G.ensureRomance();
    const ro = G.S.romance;
    if (ro.admirers.some((a) => a.name === c.name && a.sp === c.sp)) return;
    ro.admirers.push({ name: c.name, sp: c.sp, title: c.title, pers: c.pers, look: c.look });
    if (ro.admirers.length > 10) ro.admirers.shift();
  };
  G.addEx = function (c) {
    G.ensureRomance();
    const ro = G.S.romance;
    ro.exes.push({ name: c.name, sp: c.sp, status: c.status || "party" });
    if (ro.exes.length > 10) ro.exes.shift();
    ro.admirers = ro.admirers.filter((a) => a.name !== c.name);
  };
  G.onTimer = function (it) {
    if (it.special === "tick") {
      G.removeItem(it);
      const r = R.f();
      if (r < 0.45) { log("💥 The Mysterious Ticking Box EXPLODES in your bag!", "bad"); G.hurt(15, "a mysterious ticking box"); }
      else if (r < 0.75) { log("📦 The box clicks open. Inside: a gift from the universe.", "good"); G.addItem(G.rollItem({ minRarity: "epic" })); }
      else log("📦 The box opens. It was just a clock. It says it's 3:00. It's not 3:00.", "");
    } else if (it.special === "egg") {
      G.removeItem(it);
      log("🥚 The egg hatches! A tiny dragon pops out, bites your finger, and decides you're her mom now.", "r-legendary");
      G.giveItem("baby_dragon");
    } else if (it.special === "chain") {
      G.removeItem(it);
      log("✉️ You didn't forward the chain letter. The curse activates. Bad luck for a long time.", "bad");
      G.addEffect("mercury", 40);
      G.addEffect("sad", 20);
    }
  };

  /* ================= MAP FRAGMENTS + BOSS ================= */
  G.fragChance = function (base) {
    const S = G.S;
    if (S.frags >= 3 || S.won) return false;
    if (S.fragTimer > 70) return true;
    return R.chance(base + S.fragTimer * 0.0006);
  };
  G.gainFragment = function () {
    const S = G.S;
    if (S.frags >= 3 || S.won) return false;
    S.frags++;
    S.fragTimer = 0;
    log("🗺️ You found a **Map Fragment**! (" + S.frags + "/3)", "r-epic");
    G.audio.play("magic");
    if (S.frags >= 3) {
      const a = Math.random() * Math.PI * 2, d = R.int(8, 11), p = S.p;
      S.boss = { x: p.x + Math.round(Math.cos(a) * d), y: p.y + Math.round(Math.sin(a) * d) };
      const t = G.getTile(S.boss.x, S.boss.y);
      t.seen = 1;
      t.gen = 1;
      t.c = { kind: "boss", char: G.makeBoss() };
      const dx = S.boss.x - p.x, dy = S.boss.y - p.y;
      log("✨ The 3 fragments glow and fuse! The Dark Queen's lair is " + Math.abs(dx) + " " + (dx >= 0 ? "east" : "west") + " and " + Math.abs(dy) + " " + (dy >= 0 ? "south" : "north") + ". It's marked 💀 on your map.", "boss");
    }
    return true;
  };

  /* ================= SEARCH ================= */
  const TRAPS = [
    ["A bear trap! It's a TEDDY bear trap. It still hurts.", 4], ["You trip a wire. A boxing glove punches you in the face.", 5],
    ["A bucket of cold water falls on you. Classic.", 3], ["You stick your hand in a hole. Something bites it.", 5],
    ["A rake. You stepped on a rake. Like a cartoon.", 3], ["Quicksand! Small quicksand. Ankle-deep. Embarrassing.", 2],
  ];
  G.search = function () {
    const S = G.S, t = G.curTile(), c = t.c;
    G.advanceTime(1);
    if (c && c.kind === "chest" && !c.opened) {
      c.opened = true;
      if (c.mimic) {
        log("You open the chest. The chest opens YOU. Wait, no. It's a MIMIC!", "bad");
        const m = G.spawnHere("mimic", "hostile");
        G.combat.start(m, { enemyFirst: true });
        return;
      }
      G.audio.play("coin");
      log("📦 You open the chest!", "good");
      G.gainGold(R.int(8, 20) + S.p.level * 3);
      G.addItem(G.rollItem({ boost: true }));
      if (G.fragChance(0.22)) G.gainFragment();
      return;
    }
    if (c && c.kind === "event" && c.done && G.EVENTS.find((e) => e.id === c.ev && e.keep)) {
      G.ui.runEvent(t, true);
      return;
    }
    if (c && c.char && c.char.mood === "hostile") {
      log("You try to search, but **" + c.char.name + "** is right there, glaring at you.", "bad");
      if (R.chance(0.5)) G.combat.start(c.char, { enemyFirst: true });
      return;
    }
    t.s++;
    const dim = Math.pow(0.5, t.s - 1);
    const perk = G.compPerk() === "search";
    const pFind = (0.4 + G.stat("luck") * 0.015 + (perk ? 0.15 : 0)) * dim;
    const r = R.f();
    if (t.s <= 2 && G.fragChance(0.025)) { G.gainFragment(); return; }
    if (r < pFind) {
      if (R.chance(0.62)) {
        const it = G.rollItem({ boost: perk });
        log("🔍 You found something!", "good");
        G.addItem(it);
      } else {
        const g = R.int(2, 8) + Math.floor(S.p.level * 1.5);
        log("🔍 You found " + g + " gold in the dirt. Dirt money.", "good");
        G.gainGold(g);
      }
    } else if (r < pFind + 0.1) {
      const tr = R.pick(TRAPS);
      log("🪤 " + tr[0], "bad");
      G.hurt(tr[1] + Math.floor(S.p.level / 3), "a dumb trap");
    } else if (r < pFind + 0.16 && t.s <= 2 && !c) {
      const m = G.spawnHere(G.pickSpecies(t.b, G.levelAt(S.p.x, S.p.y)), "hostile");
      log("You lift a rock. A " + G.SPECIES[m.sp].n.toLowerCase() + " was napping under it. She's FURIOUS.", "bad");
      G.combat.start(m, { enemyFirst: true });
    } else {
      log(t.s > 3 ? "You've searched here " + t.s + " times. There's nothing left. Except dirt. And shame." : R.pick(G.SEARCH_NOTHING), "");
    }
  };

  /* ================= REST ================= */
  G.rest = function () {
    const S = G.S, c = G.here();
    if (c && c.char && c.char.mood === "hostile") { log("You can't nap with **" + c.char.name + "** glaring at you. Rude, but fair.", "bad"); return; }
    const home = c && c.kind === "home", tav = c && c.kind === "tavern";
    if (home && S.effects.evicted) { log("📦 You're evicted. The locks were changed. Your stuff is on the lawn. Your landlady waves.", "bad"); return; }
    if (tav) {
      if (!G.spend(10)) { log("A room costs 10 gold. You're broke. The bartender lets you sleep on the floor. Next to a mimic.", "bad"); }
      else log("🍺 You rent a room for 10 gold. The bed is a mimic. She's cool with it.", "");
    }
    G.advanceTime(8);
    const safe = home || tav;
    G.heal(safe ? G.maxHp() : Math.round(G.maxHp() * 0.45));
    G.gainVibes(safe ? 99 : 5);
    G.audio.play("heal");
    log("💤 " + R.pick(G.REST_DREAMS) + (safe ? " Fully rested." : " You rested a bit."), "");
    if (!safe && R.chance(G.isNight() ? 0.3 : 0.15)) {
      const t = G.curTile();
      const m = G.spawnHere(G.pickSpecies(t.b, G.levelAt(S.p.x, S.p.y)), "hostile");
      log("You wake up to someone poking you. It's **" + m.name + "** the " + G.SPECIES[m.sp].n + ". You were sleeping on her lawn.", "bad");
      G.combat.start(m, { enemyFirst: true });
      return;
    }
    G.checkRent();
  };

  /* ================= PRAYERS ================= */
  G.prayOptions = function () {
    const S = G.S;
    if (!S.gods.length || S.godDay !== G.day()) {
      S.gods = R.sample(G.GODS, 4).map((g) => g.id);
      if (R.chance(0.45) && S.gods.indexOf("gouda") < 0) S.gods[0] = "gouda";
      S.godDay = G.day();
    }
    return S.gods.map(godOf);
  };
  const IGNORED = ["{g} left you on read.", "{g} is on vacation. You get an out-of-office reply.", "{g} saw your prayer. “Seen 2:14 PM.” No reply.", "{g} says “new phone who dis”.", "{g} is in a meeting. Please hold forever.", "{g} sent a thumbs up emoji. That's it. That's the miracle."];
  G.pray = function (godId, free) {
    const S = G.S, p = S.p, god = godOf(godId);
    const cost = free ? 0 : god.cost;
    if (p.vibes < cost) { log("Not enough Vibes (" + cost + " needed). The gods don't take calls from people with low vibes.", "bad"); return; }
    p.vibes -= cost;
    S.stats.prayers++;
    G.advanceTime(1);
    G.audio.play("magic");
    log("🙏 You pray to **" + god.n + "**, " + god.t + "…", "pray");
    if (R.f() > 0.8 + G.stat("luck") * 0.012) { log(G.fill(R.pick(IGNORED), { g: god.n }), ""); return; }
    (GOD_FX[godId] || GOD_FX.hydra)(god);
    G.clampVitals();
  };
  function bagTransform(mat, intro, after) {
    const n = G.transformAll(mat);
    log(intro + " " + (n ? G.plural(n, "item") + " transformed!" : "But you had nothing to transform. Awkward."), "pray");
    if (after) after(n);
    return n;
  }
  const GOD_FX = {
    gouda: () => {
      bagTransform("cheese", "🧀 THE GREAT GOUDA ANSWERS! Cheese rains from the sky. Your whole inventory becomes cheese.", (n) => {
        G.S.stats.cheesed += n;
        G.addEffect("cheesy", 20);
        if (G.bg().lactose) log("You are lactose intolerant. This is your worst nightmare.", "bad");
        if (R.chance(0.15)) { log("She also gives you a bonus wheel of cheese. You're her favorite.", "good"); G.giveItem("cheese_wedge"); }
      });
    },
    duck: () => { bagTransform("duck", "🦆 QUACKARINA HAS HEARD YOU. Everything you own becomes a rubber duck. Squeak.", () => G.audio.play("squeak")); },
    bread: () => { bagTransform("bread", "🍞 Saint Sourdough blesses your carbs. Your stuff is now bread. Delicious, structurally weak bread."); },
    bling: () => { bagTransform("gold", "💎 Blingdora snaps her fingers. Your stuff is gold-plated! Worth more. Heavier. Gaudy."); },
    crab: () => { bagTransform("crab", "🦀 Crabigail rises from the sea. Everything becomes crab. Everything pinches. Crab is the final form.", () => G.audio.play("honk")); },
    glitter: () => { bagTransform("glitter", "✨ Glitterella sneezes on your bag. Everything is bedazzled now. +Rizz on everything."); },
    haunt: () => { bagTransform("haunted", "👻 Spookella whispers into your bag. Your stuff is haunted now. Stats got weird."); },
    nap: () => {
      G.advanceTime(10);
      G.S.p.hp = G.maxHp();
      G.gainVibes(99);
      log("😴 Nappia grants you a 10-hour nap. Full HP, full Vibes. You drooled.", "pray");
      G.checkRent();
    },
    chaos: () => {
      const p = G.S.p, keys = ["atk", "def", "rizz", "luck"];
      const tot = keys.reduce((a, k) => a + p[k], 0) + R.int(-2, 4);
      let left = Math.max(4, tot);
      const v = keys.map(() => 1);
      left -= 4;
      while (left > 0) { v[R.int(0, 3)]++; left--; }
      keys.forEach((k, i) => (p[k] = v[i]));
      log("🌀 CHAOTICA LAUGHS. Your stats are rerolled! ATK " + p.atk + ", DEF " + p.def + ", Rizz " + p.rizz + ", Luck " + p.luck + ".", "pray");
    },
    mid: () => {
      const p = G.S.p, keys = ["atk", "def", "rizz", "luck"];
      const avg = Math.round(keys.reduce((a, k) => a + p[k], 0) / 4);
      keys.forEach((k) => (p[k] = avg));
      log("😐 Mediocra makes you perfectly mid. All main stats are now " + avg + ". Not good. Not bad. Just… there.", "pray");
    },
    wifi: () => { G.revealMap(8); log("📶 Saint Wi-Fiona blesses you with full bars. The whole area is revealed on your map.", "pray"); },
    karma: () => {
      const st = G.S.stats;
      const score = st.flirtWins * 2 + st.dates * 5 + st.gifts * 2 - st.kills;
      if (score > 0) { log("☯️ Karmella smiles. You've been a lover, not a fighter. She gives you a gift.", "pray"); G.addEffect("blessed", 30); G.addItem(G.rollItem({ minRarity: "rare" })); }
      else { log("☯️ Karmella frowns. You've killed " + st.kills + " monsters and flirted with barely anyone. Karma hits you with a chair.", "bad"); G.hurt(Math.round(G.maxHp() * 0.2), "karma"); }
    },
    therapy: () => {
      if (!G.spend(60)) { log("🛋️ Dr. Thera-Pyst checks your insurance. “Denied.” You need 60 gold.", "bad"); return; }
      const n = G.uncurseAll();
      G.gainVibes(99);
      log("🛋️ Dr. Thera-Pyst: “And how does that make you feel?” 60 gold later, " + (n ? n + " curses are gone" : "you feel lighter") + ". “See you next week.”", "pray");
    },
    void: () => {
      const lost = G.loseRandomItem();
      if (lost) log("🕳️ The Void takes your **" + G.itemName(lost) + "**.", "bad");
      if (R.chance(0.5)) { log("🕳️ The Void gives you something back.", "pray"); G.addItem(G.rollItem({ minRarity: R.chance(0.3) ? "legendary" : "epic" })); }
      else log("🕳️ The Void says “thanks”. That's it.", "");
    },
    algorithm: () => {
      const st = G.S.stats;
      if (st.flirts >= st.kills) {
        const c = G.spawnHere(G.R.pick(Object.keys(G.SPECIES).filter((s) => s !== "darkqueen")), "friendly");
        c.aff = 40;
        log("📲 The Algorithm noticed you flirt a lot. It matched you with **" + c.name + "** the " + G.SPECIES[c.sp].n + ". She's right here. 40% match.", "pray");
      } else {
        log("📲 The Algorithm noticed you fight a lot. It recommends: weapons. Here's a sponsored one.", "pray");
        G.addItem(G.rollItem({ type: "weapon", minRarity: "rare" }));
      }
    },
    rent: () => {
      const S = G.S;
      if (S.flags.rentFree) { log("🏠 Our Lady of Rent: “You don't pay rent anymore? Respect.” She gives you 30 gold.", "pray"); G.gainGold(30); return; }
      const r = R.f();
      if (r < 0.35) { S.rentAmt = Math.round(S.rentAmt / 2); log("🏠 Our Lady of Rent halves your rent! It's now " + S.rentAmt + " gold.", "pray"); }
      else if (r < 0.55) { S.rentDue += 3; log("🏠 Our Lady of Rent gives you 3 extra days before rent is due.", "pray"); }
      else { S.rentAmt = Math.round(S.rentAmt * 1.3); log("🏠 Our Lady of Rent… raises your rent by 30%. “The market, sweetie.” Rent: " + S.rentAmt + ".", "bad"); }
    },
    hydra: () => { G.heal(Math.round(G.maxHp() * 0.15)); G.addEffect("hydrated", 25); log("💧 Hydratia hands you a glass of water. “You weren't drinking enough. I can tell.” She's right.", "pray"); },
    luckintern: () => {
      if (R.chance(0.6)) { G.addEffect("lucky", 25); log("🍀 Lady Luck's Intern figured out the button. You're lucky now!", "pray"); }
      else { G.addEffect("mercury", 15); log("🍀 Lady Luck's Intern pressed the wrong button. Oops. Bad luck.", "bad"); }
    },
    rizzgod: () => {
      if (R.chance(0.65)) { G.S.p.rizz += 1; G.addEffect("glowup", 25); log("💋 Rizzlemina kisses your forehead. +1 Rizz forever. You're glowing.", "pray"); }
      else { G.addEffect("cringe", 20); log("💋 Rizzlemina looks at you. “No.” You're cursed with cringe for a while.", "bad"); }
    },
  };

  G.victory = function (how) {
    const S = G.S;
    S.won = true;
    G.meta.wins++;
    G.saveMeta();
    G.clearTile();
    G.giveItem("golden_spork");
    G.audio.play("level");
    setTimeout(() => G.ui.victory(how), 400);
  };
})(window.G);
