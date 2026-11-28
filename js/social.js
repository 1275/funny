/* =========================================================
   RIZZ QUEST — social.js
   Talk, flirt, compliment, gift, insult, rumors, profiles,
   services, shops, barter, dates, smitten choices,
   partner romance (girlfriend → engaged → wife), landlady.
   ========================================================= */
(function (G) {
  "use strict";
  const R = G.R;
  const log = (t, c) => G.ui.log(t, c);
  const SO = (G.social = {});
  const spOf = (c) => G.SPECIES[c.sp];
  const persOf = (c) => G.persOf(c);
  const moodTxt = { hostile: "Hostile", neutral: "Neutral", friendly: "Friendly", smitten: "Smitten" };

  /* Personality flavor on quoted lines: “Well, ACTUALLY, … Source: trust me.” */
  SO.say = function (c, s) {
    const P = persOf(c);
    if (!P || !P.say || typeof s !== "string") return s;
    const m = s.match(/^“([\s\S]*)”$/);
    if (!m) return s;
    let inner = m[1];
    if (P.say.pre && R.chance(P.say.p * 0.6)) {
      const keep = /^(I\b|I'|[A-Z]{2})/.test(inner);
      inner = R.pick(P.say.pre) + (keep ? inner : inner.charAt(0).toLowerCase() + inner.slice(1));
    }
    if (P.say.post && R.chance(P.say.p * 0.7)) inner = inner + R.pick(P.say.post);
    return "“" + inner + "”";
  };

  SO.greet = function (c, kind) {
    const sp = spOf(c), P = persOf(c);
    log("**" + c.name + "** " + c.title + " — " + sp.n + " (Lv " + c.level + ") · " + P.i + " " + P.n + " · " + moodTxt[c.mood] + (c.elite ? " · ★" : ""), "who-" + c.mood);
    if (P.enter && R.chance(0.55)) log("✨ " + R.pick(P.enter), "flavor");
    let line;
    if (kind === "merchant" || kind === "tavern") line = G.SHOPS[c.shop].greet;
    else if (kind === "wanderer") line = "“Hi! I'm " + c.name + ", " + c.title + ". " + G.WANDERERS[c.wid].svc + "?”";
    else line = P.pre && R.chance(0.45) ? R.pick(P.pre) : R.pick(sp.greet);
    log(SO.say(c, line), "say");
  };

  /* ================= KNOWLEDGE: what you learned about each species ================= */
  SO.known = (sp) => (G.S.known && G.S.known[sp]) || { l: [], h: [], t: [] };
  SO.learn = function (sp, kind, val, quiet) {
    G.ensureRomance();
    const K = (G.S.known[sp] = G.S.known[sp] || { l: [], h: [], t: [] });
    if (!val || K[kind].indexOf(val) >= 0) return false;
    K[kind].push(val);
    if (!quiet) {
      const nm = G.SPECIES[sp].n;
      const txt = kind === "l" ? nm + " girls love **" + G.STYLES[val].n.toLowerCase() + "** lines." : kind === "h" ? nm + " girls HATE **" + G.STYLES[val].n.toLowerCase() + "** lines." : nm + " girls love **" + val + "** gifts.";
      log("📝 Noted: " + txt, "sys");
    }
    return true;
  };

  /* ================= AFFECTION ================= */
  SO.addAff = function (c, n, txt) {
    const before = c.aff;
    c.aff = G.clamp(c.aff + n, 0, 100);
    if (txt) log(txt, n >= 0 ? "flirt" : "bad");
    if (n > 0) {
      G.ui.hearts(n >= 30 ? 6 : 3);
      if (c.mood === "hostile" && c.aff >= 45 && G.S.mode !== "combat") { c.mood = "neutral"; log("**" + c.name + "** lowers her weapon. She's… not mad anymore.", "flirt"); }
      if (c.mood === "neutral" && c.aff >= 65) { c.mood = "friendly"; log("**" + c.name + "** is warming up to you.", "flirt"); }
      [15, 35, 55, 75].forEach((m) => {
        if (before < m && c.aff >= m) {
          const st = G.stageOf(c.aff);
          log("💗 " + st.i + " **" + st.n + "** — " + G.fill(R.pick(G.MILESTONES[m]), { e: (c.prof && c.prof.contact) || "💘" }), "flirt");
          if (m === 35) SO.learn(c.sp, "l", R.pick(spOf(c).loves));
        }
      });
      G.ensureRomance();
      G.S.romance.best = Math.max(G.S.romance.best || 0, c.aff);
    }
    return c.aff - before;
  };
  function jealousy(c) {
    const S = G.S, comp = S.comp;
    if (!comp || comp.uid === c.uid) return;
    const wife = comp.status === "married";
    comp.aff = Math.max(0, comp.aff - (wife ? 12 : 8));
    if (R.chance(0.7)) log("💢 " + (wife ? "Your wife **" + comp.name + "** is giving you THE LOOK." : G.fill(R.pick(G.JEALOUS), { c: comp.name })), "comp");
    if (comp.aff < 15 && G.SPECIES[comp.sp].perk.id !== "loyal" && !wife) {
      log("💔 " + G.fill(R.pick(G.BREAKUP), { c: comp.name }), "bad");
      G.addEx(comp);
      S.comp = null;
    }
  }
  SO.jealousy = jealousy;

  /* ================= FLIRT ================= */
  SO.flirtChance = function (c, line) {
    const sp = spOf(c), bg = G.bg();
    let ch = 0.3 + G.stat("rizz") * 0.028;
    if (sp.loves.indexOf(line.s) >= 0) ch += 0.25;
    if (sp.hates.indexOf(line.s) >= 0) ch -= 0.3;
    const P = persOf(c);
    if (P.love === line.s) ch += 0.12;
    if (P.hate === line.s) ch -= 0.12;
    if (bg.flirt && bg.flirt[line.s]) ch += bg.flirt[line.s] / 100;
    if (line.b) ch += line.b / 100;
    if (bg.gymBro && (c.sp === "orc" || c.sp === "minotaur" || c.pers === "gym")) ch += 0.15;
    if (G.S.flags.soul === c.sp) ch += 0.1;
    if (c.admirer) ch += 0.1;
    if (c.mood === "hostile") ch -= 0.1;
    if (c.mood === "friendly") ch += 0.08;
    ch += c.aff / 400;
    if (c.flirts > 7) ch -= (c.flirts - 7) * 0.03;
    if (G.S.comp && G.S.comp.uid !== c.uid) ch -= 0.05;
    if (c.kind === "boss") ch -= 0.12;
    return G.clamp(ch, 0.05, 0.95);
  };
  SO.flirtOptions = function (c) {
    const sp = spOf(c);
    const styles = R.sample(Object.keys(G.PICKUP), 3);
    const opts = styles.map((s) => ({ t: G.fill(R.pick(G.PICKUP[s]), { sp: sp.n.toLowerCase() }), s }));
    if (sp.lines && R.chance(0.4)) opts[R.int(0, 2)] = Object.assign({}, R.pick(sp.lines));
    return opts;
  };
  SO.flirt = function (c, line, inCombat) {
    const S = G.S, sp = spOf(c), P = persOf(c);
    const ch = SO.flirtChance(c, line);
    c.flirts++;
    S.stats.flirts++;
    log("💬 You: “" + line.t + "”", "you");
    const crit = R.f() < 0.05 + G.stat("luck") * 0.006;
    const r = R.f();
    const hated = sp.hates.indexOf(line.s) >= 0;
    const res = {};
    if (crit || r < ch) {
      const gain = crit ? R.int(45, 60) : R.int(20, 32) + Math.round(G.stat("rizz") / 2);
      S.stats.flirtWins++;
      G.audio.play("flirt");
      if (crit) G.ui.float("CRITICAL RIZZ", "crit", true);
      const pool = crit ? G.REACT.crit : R.chance(0.45) ? P.win : R.chance(0.6) ? sp.win : G.REACT.win;
      SO.addAff(c, gain, R.pick(pool) + " (+" + gain + "💗)");
      if (sp.loves.indexOf(line.s) >= 0 && R.chance(0.6)) SO.learn(c.sp, "l", line.s);
      res.win = true;
    } else if (r < ch + 0.15) {
      const gain = R.int(2, 7);
      SO.addAff(c, gain, R.pick(G.REACT.meh) + " (+" + gain + "💗)");
    } else {
      const loss = R.int(6, 14) + (hated ? 10 : 0);
      G.audio.play("fail");
      const pool = hated ? G.REACT.hated : R.chance(0.45) ? P.fail : R.chance(0.6) ? sp.fail : G.REACT.fail;
      SO.addAff(c, -loss, R.pick(pool) + " (-" + loss + "💗)");
      if (hated) SO.learn(c.sp, "h", line.s);
      res.fail = true;
      if (R.chance(0.25)) G.addEffect("cringe", 6);
      if (!inCombat) {
        if (c.mood === "friendly" && R.chance(0.25)) c.mood = "neutral";
        else if (c.mood === "neutral" && c.kind === "monster" && R.chance(0.25)) { c.mood = "hostile"; log("**" + c.name + "** is offended. She's hostile now.", "bad"); }
      }
    }
    jealousy(c);
    if (c.aff >= 100) res.smitten = true;
    return res;
  };

  /* ================= TALK MODAL ================= */
  SO.hearts = function (c) {
    const n = Math.round(c.aff / 20);
    let h = "";
    for (let i = 0; i < 5; i++) h += i < n ? "♥" : "♡";
    return '<span class="hearts">' + h + "</span> <span class='aff'>" + c.aff + "%</span>";
  };
  function viewMood(c) {
    if (c.mood === "smitten") return "smitten";
    if (c.mood === "hostile") return "hostile";
    if (c.aff >= 50) return "flirty";
    if (c.aff > 25 || c.mood === "friendly") return "friendly";
    return "neutral";
  }
  SO.viewMood = viewMood;
  function header(c, forceMood) {
    const sp = spOf(c), P = persOf(c), st = G.stageOf(c.aff);
    return {
      title: c.name,
      sub: c.title + " · " + sp.n + " · Lv " + c.level + (c.elite ? " · ★ Elite" : "") + " · " + P.i + " " + P.n,
      portrait: G.art.portrait(c.look, forceMood || viewMood(c)),
      badge: '<span class="mood m-' + c.mood + '">' + moodTxt[c.mood] + '</span> <span class="stage">' + st.i + " " + st.n + "</span> " + SO.hearts(c) + (c.quote ? ' <span class="quote">“' + G.esc(c.quote) + "”</span>" : ""),
    };
  }
  SO.header = header;
  SO.talk = function (c, said) {
    if (!c) return;
    if (c.mood === "smitten" && !c.shop && !c.wid) { SO.smitten(c); return; }
    const sp = spOf(c), P = persOf(c), h = header(c);
    const hostile = c.mood === "hostile";
    const kind = G.here() ? G.here().kind : "monster";
    const choices = [];
    choices.push({ t: "💘 Flirt", cls: "pink", fn: () => SO.flirtMenu(c) });
    if (!hostile) choices.push({ t: "💬 Chat", fn: () => SO.chat(c) });
    choices.push({ t: "✨ Compliment", fn: () => SO.complimentMenu(c) });
    choices.push({ t: "🎁 Gift", fn: () => SO.giftMenu(c) });
    choices.push({ t: "📱 Check her profile", fn: () => { SO.profile(c); return "keep"; } });
    if (!hostile && c.aff >= 45 && kind !== "boss" && kind !== "landlady") choices.push({ t: "🌹 Ask her out", sub: c.dated ? "You already dated. Win her heart another way." : "Start the date mini-game", cls: "gold", disabled: !!c.dated, fn: () => SO.askOut(c) });
    if (c.shop) choices.push({ t: "💰 Trade", cls: "gold", fn: () => { SO.shop(c); return "keep"; } });
    if (c.wid) choices.push({ t: "⭐ " + G.WANDERERS[c.wid].svc + (G.WANDERERS[c.wid].cost ? " (" + G.WANDERERS[c.wid].cost + "g)" : ""), cls: "gold", fn: () => SO.service(c) });
    if (!hostile) choices.push({ t: "🗺️ Ask for rumors", fn: () => SO.rumor(c) });
    choices.push({ t: "🔥 Insult", fn: () => SO.insult(c) });
    choices.push({ t: "👋 Leave", cls: "ghost", fn: () => {} });
    const line = hostile ? "She glares at you. She's not here to chat. But she's listening." : SO.say(c, R.chance(0.5) ? R.pick(P.chat) : R.pick(sp.chat));
    G.ui.modal({ title: h.title, sub: h.sub, portrait: h.portrait, badge: h.badge, body: said || line, choices, kind: "talk", scroll: true });
    c.talks++;
  };
  function back(c, txt) {
    if (G.S.mode === "combat") { G.ui.closeModal(); return; }
    const h = G.here();
    if (!h || h.char !== c || G.S.mode !== "explore") { G.ui.modal({ title: c.name, body: txt, choices: [{ t: "OK", fn: () => {} }] }); return; }
    if (c.mood === "smitten" || c.aff >= 100) { G.ui.closeModal(); SO.smitten(c); return; }
    SO.talk(c, txt);
  }
  SO.flirtMenu = function (c, inCombat) {
    const h = header(c), opts = SO.flirtOptions(c), K = SO.known(c.sp);
    G.ui.modal({
      title: inCombat ? "Flirt mid-fight" : "Flirt with " + c.name, sub: "Pick a line. Each girl likes different styles. 💖 = you know she loves it.", portrait: h.portrait, badge: h.badge,
      body: R.pick(["Your heart is pounding. Your palms are sweaty. Choose your line:", "Deep breath. Main character energy. Go:", "The narrator leans in. This better be good:", "Rizz loading… choose a line:"]),
      choices: opts.map((o) => {
        const st = G.STYLES[o.s];
        const loved = K.l.indexOf(o.s) >= 0, hated = K.h.indexOf(o.s) >= 0;
        return { t: o.t, tag: loved ? "💖 " + st.n : hated ? "💀 " + st.n : st.i + " " + st.n, tagColor: loved ? "#ff8fc7" : hated ? "#adb5bd" : st.c, cls: "line", fn: () => {
          if (inCombat) { G.ui.closeModal(); G.combat.act("flirt", o); return "keep"; }
          SO.flirt(c, o);
          G.ui.render();
          const last = G.S.log.slice(-1)[0];
          back(c, last ? last.t : "");
          return "keep";
        } };
      }).concat([{ t: "Never mind", cls: "ghost", fn: () => { if (inCombat) return; SO.talk(c); return "keep"; } }]),
    });
    return "keep";
  };
  SO.chat = function (c) {
    const sp = spOf(c), P = persOf(c);
    let txt = SO.say(c, R.chance(0.5) ? R.pick(P.chat) : R.pick(sp.chat));
    if (R.chance(0.4)) {
      const loved = R.pick(sp.loves);
      txt += " (You get the feeling she likes **" + G.STYLES[loved].n.toLowerCase() + "** lines.)";
      SO.learn(c.sp, "l", loved, true);
    } else if (R.chance(0.35) && sp.likesTags.length) {
      const tg = R.pick(sp.likesTags);
      txt += " (She keeps mentioning she loves anything **" + tg + "**.)";
      SO.learn(c.sp, "t", tg, true);
    }
    const g = c.talks > 3 ? 1 : R.int(2, 6);
    SO.addAff(c, g);
    G.advanceTime(1);
    back(c, txt + " (+" + g + "💗)");
    return "keep";
  };
  SO.complimentMenu = function (c) {
    const h = header(c);
    const opts = R.sample(G.COMPLIMENTS, 3);
    G.ui.modal({
      title: "Compliment " + c.name, portrait: h.portrait, badge: h.badge, body: "Say something nice. Mean it. Or don't.",
      choices: opts.map((o) => ({ t: o.t, fn: () => {
        log("💬 You: " + o.txt, "you");
        const liked = o.like.indexOf(c.sp) >= 0;
        c.compl++;
        let n = liked ? R.int(10, 18) : R.int(-2, 6);
        if (c.compl > 3) n = Math.round(n / 2);
        SO.addAff(c, n, liked ? "She lights up. That's exactly the right compliment. (+" + n + "💗)" : n > 0 ? "“Uh. Thanks?” (+" + n + "💗)" : "She looks confused. (" + n + "💗)");
        jealousy(c);
        back(c, G.S.log.slice(-1)[0].t);
        return "keep";
      } })).concat([{ t: "Back", cls: "ghost", fn: () => { SO.talk(c); return "keep"; } }]),
    });
    return "keep";
  };
  SO.giftMenu = function (c, partner) {
    const S = G.S, h = header(c, partner ? "smitten" : null), K = SO.known(c.sp);
    const items = S.inv.slice();
    G.ui.modal({
      title: "Give a gift to " + c.name, portrait: h.portrait, badge: h.badge,
      body: items.length ? "What do you give her? 💖 = something her species loves (you learned it)." : "Your bag is empty. You offer her a hug instead. It's free.",
      choices: items.map((it) => {
        const fav = it.tags.some((t) => K.t.indexOf(t) >= 0) || it.tags.indexOf("romance") >= 0;
        return { t: it.icon + " " + G.itemName(it), tag: (fav ? "💖 " : "") + G.RARITY[it.rarity].n, tagColor: fav ? "#ff8fc7" : G.RARITY[it.rarity].c, cls: "line", fn: () => { SO.gift(c, it, partner); return "keep"; } };
      }).concat([{ t: "Back", cls: "ghost", fn: () => { if (partner) SO.partner(); else SO.talk(c); return "keep"; } }]),
      scroll: true,
    });
    return "keep";
  };
  const RBON = { garbage: 0, common: 3, rare: 8, epic: 14, legendary: 25, cursed: 0 };
  SO.gift = function (c, it, partner) {
    const S = G.S, sp = spOf(c), P = persOf(c);
    const done = (txt) => (partner ? SO.partner(txt) : back(c, txt));
    if (it.noDrop) { done("You try to give her Kevin. Kevin refuses to leave you. Kevin is loyal."); return; }
    G.removeItem(it);
    S.stats.gifts++;
    c.gifts = (c.gifts || 0) + 1;
    log("🎁 You give **" + G.itemName(it) + "** to " + c.name + ".", "you");
    let n, txt;
    if (it.use === "love") { n = 45; txt = "She drinks the Love Potion. Her pupils turn into hearts. Literally."; }
    else if (it.special === "chain") { n = -10; txt = "She reads it. “Forward this to 5 monsters?!” She's mad. But the curse is HERS now. You're free."; }
    else if (it.cursed) {
      if (c.sp === "imp" || c.sp === "witch" || c.sp === "lich" || c.pers === "goth" || c.pers === "chaotic") { n = 25; txt = "She puts it on. It's cursed. She LOVES cursed stuff. “Ooh, spicy!”"; }
      else { n = -20; txt = "She puts it on. It's cursed. She can't take it off. She is FURIOUS."; if (c.kind === "monster" && !partner && R.chance(0.5)) c.mood = "hostile"; }
    } else {
      const liked = it.tags.find((t) => sp.likesTags.indexOf(t) >= 0);
      const hates = it.tags.some((t) => sp.hatesTags.indexOf(t) >= 0);
      const rom = it.tags.indexOf("romance") >= 0;
      const rb = RBON[it.rarity] || 0;
      if (liked || rom) {
        n = 22 + rb + R.int(0, 8) + (liked && rom ? 10 : 0);
        txt = P.gift && R.chance(0.45) ? SO.say(c, P.gift) : R.pick(["Her eyes go HUGE. “For ME?!” She loves it.", "She squeals. Actually squeals. Perfect gift.", "She holds it like a baby. You nailed it."]);
        if (liked) SO.learn(c.sp, "t", liked);
      } else if (hates) { n = -15; txt = R.pick(["She holds it with two fingers. “…Why.”", "She throws it over her shoulder. Bad gift.", "“Is this a joke? Is this a prank?”"]); }
      else { n = 4 + Math.round(rb / 2); txt = R.pick(["“Oh. Thanks.” She puts it in her pocket.", "She nods politely. It's fine. It's a gift.", "“…Cool.” She means it. Kind of."]); }
      if (c.gifts > 4) n = Math.round(n / 2);
    }
    if (partner) {
      c.aff = G.clamp(c.aff + n, 0, 100);
      log(txt + " (" + (n >= 0 ? "+" : "") + n + " bond)", n >= 0 ? "flirt" : "bad");
      if (n > 0) G.ui.hearts(4);
      done(txt + " (" + (n >= 0 ? "+" : "") + n + " bond)");
      return;
    }
    SO.addAff(c, n, txt + " (" + (n >= 0 ? "+" : "") + n + "💗)");
    jealousy(c);
    G.ui.render();
    back(c, G.S.log.slice(-1)[0].t);
  };
  const ROAST_SP = ["orc", "troll", "imp", "goblin", "darkelf", "minotaur", "dragon"];
  const ROAST_P = ["sarcastic", "chaotic", "gremlin", "gym", "goth"];
  SO.insult = function (c) {
    const ins = R.pick(G.INSULTS);
    log("💬 You: " + ins, "you");
    const r = R.f();
    if ((ROAST_SP.indexOf(c.sp) >= 0 || ROAST_P.indexOf(c.pers) >= 0) && r < 0.5) {
      SO.addAff(c, 10, R.pick(G.INSULT_REACT.likes) + " (+10💗)");
      back(c, G.S.log.slice(-1)[0].t);
      return "keep";
    }
    if (r < 0.55 || c.mood === "hostile" || c.kind === "boss") {
      log(R.pick(G.INSULT_REACT.angry), "bad");
      G.ui.closeModal();
      G.combat.start(c, { enemyFirst: true });
      return "keep";
    }
    if (r < 0.8 && c.kind === "monster") {
      log(R.pick(G.INSULT_REACT.cry), "bad");
      G.addEffect("sad", 10);
      G.clearTile();
      G.ui.closeModal();
      return "keep";
    }
    SO.addAff(c, -8, "She stares at you, unbothered. “Okay.” That's worse. (-8💗)");
    back(c, G.S.log.slice(-1)[0].t);
    return "keep";
  };
  SO.rumor = function (c) {
    const S = G.S;
    const r = R.f();
    let txt;
    if (S.boss && !S.won && r < 0.3) {
      const dx = S.boss.x - S.p.x, dy = S.boss.y - S.p.y;
      txt = "“The Dark Queen's lair? It's " + Math.abs(dx) + " " + (dx >= 0 ? "east" : "west") + " and " + Math.abs(dy) + " " + (dy >= 0 ? "south" : "north") + ". She's mean. She has a Spork.”";
    } else if (r < 0.6) {
      const spk = R.pick(Object.keys(G.SPECIES).filter((k) => k !== "darkqueen"));
      const s = G.SPECIES[spk];
      const k = R.int(0, 2);
      if (k === 0) { const v = R.pick(s.loves); SO.learn(spk, "l", v, true); txt = "“Rumor has it " + s.n + " girls love **" + G.STYLES[v].n.toLowerCase() + "** pickup lines.” (Noted.)"; }
      else if (k === 1) { const v = R.pick(s.hates); SO.learn(spk, "h", v, true); txt = "“Never use **" + G.STYLES[v].n.toLowerCase() + "** lines on a " + s.n.toLowerCase() + ". Trust me.” (Noted.)"; }
      else { const v = R.pick(s.likesTags); SO.learn(spk, "t", v, true); txt = "“If you want a " + s.n.toLowerCase() + " to like you, bring her something **" + v + "**.” (Noted.)"; }
    } else if (r < 0.8) {
      const p = S.p;
      let found = null;
      for (let i = 0; i < 30 && !found; i++) {
        const x = p.x + R.int(-6, 6), y = p.y + R.int(-6, 6);
        const t = G.getTile(x, y);
        if (!t.gen) G.genContent(t, x, y);
        if (t.c && ["merchant", "shrine", "tavern", "chest", "wanderer"].indexOf(t.c.kind) >= 0) found = [t, x, y];
      }
      if (found) {
        found[0].seen = 1;
        const names = { merchant: "a shop", shrine: "a shrine", tavern: "a tavern", chest: "a treasure chest", wanderer: "someone interesting" };
        const dx = found[1] - p.x, dy = found[2] - p.y;
        txt = "“There's " + names[found[0].c.kind] + " " + Math.abs(dx) + " " + (dx >= 0 ? "east" : "west") + ", " + Math.abs(dy) + " " + (dy >= 0 ? "south" : "north") + ".” (Marked on your map.)";
      } else txt = "“Nothing around here but vibes, babe.”";
    } else {
      txt = R.pick([
        "“They say if you pray to the Great Gouda, everything turns to cheese. EVERYTHING.”",
        "“Collect 3 Map Fragments and you'll find the Dark Queen. She's got the Golden Spork.”",
        "“Landlady Drakonia? Pay her. Or flirt. Or fight. Actually just pay her.”",
        "“If you eat a cursed item after it turns into cheese… the curse is gone. Science.”",
        "“There's a sword in a stone somewhere. You need 12 ATK. Or luck.”",
        "“Pet every dog you see. That's not a game tip, that's a life tip.”",
        "“Want a wife? Get her to 60 bond, ask her to be your girlfriend, then find a ring.”",
        "“A perfect date makes you hotter. Like, permanently. +1 Rizz. Science.”",
        "“Don't wear random rings. Seriously. Rings are 80% curses.”",
      ]);
    }
    G.advanceTime(1);
    back(c, txt);
    return "keep";
  };

  /* ================= DATING-APP PROFILE ================= */
  SO.profile = function (c, backFn) {
    const p = c.prof || (c.prof = G.makeProfile(c));
    const P = persOf(c), sp = spOf(c), st = G.stageOf(c.aff), e = G.esc;
    const K = SO.known(c.sp);
    const row = (k, v) => "<dt>" + k + "</dt><dd>" + e(v) + "</dd>";
    const html =
      '<div class="prof"><div class="prof-pic">' + G.art.fullChar(c.look, viewMood(c), "profchar") + '<span class="prof-stage">' + st.i + " " + e(st.n) + "</span></div>" +
      '<div class="prof-info"><div class="prof-name"><b>' + e(c.name) + "</b>, " + e(p.age) + '</div><div class="prof-tags"><span>' + e(sp.n) + "</span><span>" + P.i + " " + e(P.n) + "</span><span>" + e(p.sign) + "</span></div>" +
      '<div class="prof-prompt"><small>' + e(p.prompt[0]) + "</small><div>" + e(p.prompt[1]) + "</div></div></div></div>" +
      '<dl class="prof-list">' + row("💘 Looking for", p.looking) + row("💬 Love language", p.love) + row("🎯 Hobbies", p.hobbies.join(", ")) + row("🟢 Green flag", p.green) + row("🚩 Red flag", p.red) + row("😬 Ick", p.ick) + row("🎵 Anthem", p.anthem) + row("🗯️ Catchphrase", "“" + (c.quote || "…") + "”") +
      (K.l.length || K.h.length ? row("📝 Your notes", (K.l.length ? "loves " + K.l.map((s) => G.STYLES[s].n.toLowerCase()).join(", ") : "") + (K.h.length ? (K.l.length ? "; " : "") + "hates " + K.h.map((s) => G.STYLES[s].n.toLowerCase()).join(", ") : "") + (K.t.length ? "; gifts: " + K.t.join(", ") : "")) : "") +
      "</dl>";
    G.ui.modal({
      title: c.name + "'s Profile", sub: "Swipe responsibly.", html, kind: "profile",
      choices: [{ t: "← Back", cls: "ghost", fn: () => { if (backFn) backFn(); else SO.talk(c); return "keep"; } }],
    });
  };

  /* ================= WANDERER SERVICES ================= */
  SO.service = function (c) {
    const W = G.WANDERERS[c.wid], S = G.S;
    if (W.cost && !G.spend(W.cost)) { back(c, "“That's " + W.cost + " gold, hun.” You don't have it. Awkward."); return "keep"; }
    let txt = "";
    switch (c.wid) {
      case "fortune":
        if (R.chance(0.7)) { G.addEffect("lucky", 25); txt = "She stares into her crystal ball. “I see… " + R.pick(["cheese", "a tall stranger. Who is a goblin.", "great fortune. And a mimic.", "you paying rent. Barely."]) + "” You feel lucky."; }
        else { G.addEffect("mercury", 15); txt = "She gasps. “Oh no. Oh no no no.” She refuses to say more. You feel unlucky."; }
        break;
      case "therapist": {
        const n = G.uncurseAll();
        G.gainVibes(99);
        txt = "“And how does that make you feel?” You cry for 45 minutes. " + (n ? n + " curses lifted." : "No curses, just feelings.") + " Full Vibes. “That's our time.”";
        break;
      }
      case "bard":
        G.addEffect("courage", 20);
        G.gainVibes(4);
        txt = "She plays “" + R.pick(["Ballad of the Broke Adventurer", "Rent Is Due (Acoustic)", "Goblin Girl Summer", "Situationship Blues", "Wonderwall"]) + "”. You feel braver. +Rizz, +4 Vibes.";
        break;
      case "trainer": {
        const k = R.chance(0.5) ? "atk" : "def";
        S.p[k] += 1;
        txt = "“ONE MORE REP! ONE MORE!” 3 hours later: +1 " + G.STAT_NAMES[k] + " forever. Your arms are noodles.";
        G.advanceTime(3);
        break;
      }
      case "nurse":
        S.p.hp = G.maxHp();
        delete S.effects.poison;
        txt = "She patches you up and gives you a lollipop. Full HP. “Stop getting hit, okay?”";
        G.audio.play("heal");
        break;
      case "cartographer":
        G.revealMap(7);
        txt = "She sells you a map. The whole area is revealed.";
        if (!c.fragGiven && S.frags < 3 && R.chance(0.45)) { c.fragGiven = true; txt += " She also slips you something…"; setTimeout(() => G.gainFragment(), 50); }
        break;
      case "sphinx":
        SO.riddle(c);
        return "keep";
      case "influencer":
        G.giveItem("exposure");
        if (R.chance(0.5)) { G.addEffect("viral", 25); G.gainGold(20); txt = "You do a collab. It goes viral! 20 gold. She also pays you in Exposure."; }
        else { G.addEffect("cringe", 15); txt = "The collab flops. 4 views. 3 are your mom. She pays you in Exposure."; }
        break;
      case "lost":
        if (R.chance(0.75)) { G.gainGold(R.int(5, 15)); G.addAff_(c, 10); txt = "You point her the right way. She thanks you with a few gold coins and a sparkle."; }
        else txt = "You point her the wrong way. She flies off. You hear a distant splash. Oops.";
        break;
      case "cheese_nun":
        G.addEffect("cheesy", 25);
        G.giveItem("cheese_wedge");
        txt = "“Blessed be the curds.” She sprinkles cheese dust on you. You're Cheese Blessed." + (G.bg().lactose ? " Your stomach is nervous." : "");
        break;
      case "stylist":
        S.p.rizz += 1;
        G.addEffect("glowup", 30);
        txt = "Snip snip. New haircut. You look INCREDIBLE. +1 Rizz forever. Glow up!";
        break;
    }
    G.ui.render();
    back(c, txt);
    return "keep";
  };
  G.addAff_ = (c, n) => SO.addAff(c, n);
  SO.riddle = function (c) {
    const q = R.pick(G.RIDDLES), h = header(c);
    G.ui.modal({
      title: "The Sphinx asks…", portrait: h.portrait, body: "“" + q.q + "”",
      choices: q.a.map((a, i) => ({ t: a, fn: () => {
        if (i === q.c) {
          G.gainXP(25);
          const it = G.rollItem({ minRarity: "rare" });
          G.addItem(it);
          back(c, (q.alt || "“Correct.” She purrs, impressed.") + " +25 XP and a reward!");
        } else {
          G.hurt(5, "a wrong riddle answer");
          back(c, "“WRONG.” She bonks you with a paw. -5 HP. “Try again later.”");
        }
        return "keep";
      } })),
    });
  };

  /* ================= SHOPS ================= */
  SO.discount = function (c) {
    const bg = G.bg();
    return G.clamp((G.stat("disc") + (bg.disc || 0)) / 100 + c.aff / 250 + (c.haggle || 0), -0.3, 0.65);
  };
  SO.buyPrice = function (it, c) {
    const sh = G.SHOPS[c.shop];
    return Math.max(1, Math.round((it.value || 1) * (sh.markup || 1) * (1 - SO.discount(c))));
  };
  SO.sellPrice = function (it, c) {
    if (it.nosell) return 0;
    const sh = G.SHOPS[c.shop];
    let v = (it.value || 0) * 0.45 * (1 + (G.bg().sellBonus || 0));
    if (sh.garbageBuy && it.rarity === "garbage") v = Math.max(3, (it.value || 1) * sh.garbageBuy);
    if (it.special === "moon") v = G.S.moonVal * 0.9;
    return Math.round(v);
  };
  SO.shop = function (c, tab, msg) {
    const S = G.S, sh = G.SHOPS[c.shop], h = header(c);
    tab = tab || "buy";
    const rows = [];
    if (tab === "buy") {
      c.stock.forEach((it) => {
        const pr = SO.buyPrice(it, c);
        rows.push({ t: it.icon + " " + G.itemName(it), tag: pr + "g", tagColor: S.p.gold >= pr ? "#ffd23f" : "#ff6b6b", sub: G.RARITY[it.rarity].n + (G.itemStats(it).length ? " · " + G.itemStats(it).join(", ") : ""), rcol: G.RARITY[it.rarity].c, cls: "line", fn: () => {
          if (!G.spend(pr)) { SO.shop(c, tab, "You can't afford that. She looks at your wallet with pity."); return "keep"; }
          if (S.inv.length >= G.INV_MAX) { S.p.gold += pr; SO.shop(c, tab, "Your bag is full!"); return "keep"; }
          c.stock.splice(c.stock.indexOf(it), 1);
          G.addItem(it);
          G.audio.play("coin");
          let m = "Bought **" + G.itemName(it) + "** for " + pr + " gold.";
          if (sh.bites && R.chance(0.15)) { G.hurt(3, "bitten by a shop"); m += " She bites your hand a little. “Sorry! Reflex!”"; }
          G.ui.render();
          SO.shop(c, tab, m);
          return "keep";
        } });
      });
      if (!rows.length) rows.push({ t: "Sold out!", cls: "ghost", fn: () => "keep" });
    } else {
      S.inv.forEach((it) => {
        const pr = SO.sellPrice(it, c);
        rows.push({ t: it.icon + " " + G.itemName(it), tag: it.nosell ? "worthless" : pr + "g", tagColor: "#7be0c3", sub: G.RARITY[it.rarity].n, rcol: G.RARITY[it.rarity].c, cls: "line", fn: () => {
          if (it.noDrop) { SO.shop(c, tab, "You try to sell Kevin. Kevin looks at you. You can't do it."); return "keep"; }
          if (it.nosell) { SO.shop(c, tab, "She laughs at your " + G.itemName(it) + " for a full minute. “No.”"); return "keep"; }
          G.removeItem(it);
          G.gainGold(pr);
          c.stock.push(it);
          G.ui.render();
          SO.shop(c, tab, "Sold **" + G.itemName(it) + "** for " + pr + " gold.");
          return "keep";
        } });
      });
      if (!rows.length) rows.push({ t: "Your bag is empty.", cls: "ghost", fn: () => "keep" });
    }
    const top = [
      { t: tab === "buy" ? "● Buy" : "Buy", cls: "tab" + (tab === "buy" ? " on" : ""), fn: () => { SO.shop(c, "buy"); return "keep"; } },
      { t: tab === "sell" ? "● Sell" : "Sell", cls: "tab" + (tab === "sell" ? " on" : ""), fn: () => { SO.shop(c, "sell"); return "keep"; } },
    ];
    const bottom = [];
    if (!c.haggled) bottom.push({ t: "🤝 Haggle (Rizz check)", fn: () => {
      c.haggled = true;
      if (R.f() * 20 < G.stat("rizz") + 5) { c.haggle = 0.15; SO.addAff(c, 5); SO.shop(c, tab, "You haggle like a pro. She sighs. “Fine. 15% off.”"); }
      else { c.haggle = -0.1; SO.shop(c, tab, "You haggle badly. She's offended. Prices go UP 10%."); }
      return "keep";
    } });
    if (sh.mlm && !S.flags.mlm) bottom.push({ t: "💅 Join her team (50g)", fn: () => {
      if (!G.spend(50)) { SO.shop(c, tab, "“You can't afford the starter kit, hun? That's a mindset problem.”"); return "keep"; }
      S.flags.mlm = 1;
      for (let i = 0; i < 4; i++) G.giveItem("essential_oil");
      G.addEffect("cringe", 30);
      SO.shop(c, tab, "Welcome to the team, boss babe!! 💕 You get 4 Essential Oils (worth 0 gold). You now have to recruit 6 friends. You have 0 friends.");
      return "keep";
    } });
    bottom.push({ t: "💬 Talk", fn: () => { SO.talk(c); return "keep"; } });
    bottom.push({ t: "Leave", cls: "ghost", fn: () => {} });
    const disc = Math.round(SO.discount(c) * 100);
    G.ui.modal({
      title: sh.n, sub: c.name + " · You have " + S.p.gold + " gold" + (disc ? " · " + (disc > 0 ? disc + "% off" : -disc + "% markup") : ""), portrait: h.portrait,
      body: msg || sh.greet, top, choices: rows.concat(bottom), scroll: true, kind: "shop",
    });
  };
  /* Trade with a non-merchant: a random barter offer. */
  SO.barter = function (c) {
    const S = G.S;
    if (c.mood === "hostile") { log("“Trade? I'll trade you a punch.” She's not in a trading mood.", "bad"); return; }
    if (!S.inv.length) { log("You have nothing to trade. She looks at your empty bag and feels sad for you.", ""); return; }
    const want = R.pick(S.inv.filter((i) => !i.noDrop).length ? S.inv.filter((i) => !i.noDrop) : S.inv);
    if (!c.offer) c.offer = G.rollItem({ level: c.level });
    const offer = c.offer, h = header(c);
    G.ui.modal({
      title: "Trade with " + c.name, portrait: h.portrait, badge: h.badge,
      body: "“I'll give you my " + offer.icon + " **" + G.itemName(offer) + "** (" + G.RARITY[offer.rarity].n + ") for your " + want.icon + " **" + G.itemName(want) + "**. Deal?”",
      choices: [
        { t: "🤝 Deal", cls: "gold", fn: () => {
          if (want.noDrop) { log("Kevin refuses to be traded. The deal is off.", "bad"); return; }
          G.removeItem(want);
          G.addItem(offer);
          c.offer = null;
          SO.addAff(c, spOf(c).likesTags.some((t) => want.tags.indexOf(t) >= 0) ? 15 : 4);
          log("Traded your **" + G.itemName(want) + "** for **" + G.itemName(offer) + "**.", "good");
          G.ui.render();
        } },
        { t: "No deal", cls: "ghost", fn: () => { log("“Your loss.” She keeps her stuff.", ""); } },
      ],
    });
  };

  /* ================= DATES (3-part mini-game) ================= */
  SO.dateLikes = (c) => ((G.SPECIES_STYLE[c.sp] || {}).dates || []).concat(persOf(c).dates || []);
  SO.askOut = function (c) {
    const ch = 0.35 + c.aff / 150 + G.stat("rizz") * 0.015;
    if (R.f() > ch) {
      SO.addAff(c, -4);
      back(c, SO.say(c, R.pick(["“A date? With YOU? …Ask me again when I like you more.”", "“Hmm. Not yet. Keep trying, though.”", "“I'm washing my hair. All week. Every week.”", "“I have plans. With my couch.”"])) + " (-4💗)");
      return "keep";
    }
    log("🌹 **" + c.name + "** said yes to a date!", "flirt");
    G.audio.play("flirt");
    SO.date(c, "crush");
    return "keep";
  };
  SO.date = function (c, mode) {
    const spots = R.sample(G.DATE_SPOTS, 3);
    const back2 = () => { if (mode === "partner") SO.partner(); else if (mode === "smitten") SO.smitten(c); else SO.talk(c); return "keep"; };
    G.ui.modal({
      title: "Date with " + c.name, sub: "Where do you take her? Think about her vibe (" + persOf(c).n + ").", portrait: header(c, "flirty").portrait,
      body: R.pick(["Pick a spot. She seems excited. Or nervous. Or hungry.", "Where to? Different girls like different places.", "Date time! Choose wisely. Or chaotically."]),
      choices: spots.map((sp) => ({ t: sp.i + " " + sp.n, sub: sp.tags.join(" · "), tag: sp.cost ? sp.cost + "g" : "free", tagColor: G.S.p.gold >= sp.cost ? "#ffd23f" : "#ff6b6b", cls: "line", fn: () => { SO.dateGo(c, mode, sp); return "keep"; } }))
        .concat([{ t: "Never mind", cls: "ghost", fn: back2 }]),
      noClose: true,
    });
  };
  SO.dateGo = function (c, mode, spot) {
    const D = { c, mode, spot, score: 0, notes: [], last: "" };
    if (spot.cost) {
      if (G.spend(spot.cost)) D.notes.push("You pay " + spot.cost + " gold.");
      else { D.score -= 1; D.notes.push("You can't afford it. She pays. She's judging you."); }
    }
    const likes = SO.dateLikes(c);
    if (spot.tags.some((t) => likes.indexOf(t) >= 0)) { D.score += 2; D.notes.push("She LOVES this place. Great pick."); }
    else D.notes.push("She's… fine with this place.");
    if (mode === "crush") c.dated = 1;
    G.advanceTime(4);
    SO.dateBeat(D, 0);
  };
  SO.dateScore = function (c, style, mode) {
    const ch = SO.flirtChance(c, { s: style, b: mode === "partner" ? 20 : 8 });
    const r = R.f();
    if (r < ch) return 2;
    if (r < ch + 0.2) return 0;
    return -2;
  };
  SO.dateBeat = function (D, step) {
    const c = D.c, K = SO.known(c.sp);
    let title, body, opts;
    if (step === 0) {
      title = D.spot.i + " " + D.spot.n;
      body = D.spot.intro + " " + D.notes.join(" ") + "\n\nWhat do you talk about?";
      opts = R.sample(Object.keys(G.DATE_TALK), 3).map((s) => ({ s, t: R.pick(G.DATE_TALK[s]) }));
    } else if (step === 1) {
      const m = R.pick(G.DATE_MOMENTS);
      title = "Plot twist!";
      body = m.t;
      opts = R.sample(Object.keys(m.a), 3).map((s) => ({ s, t: m.a[s] }));
    } else {
      title = "The ending";
      body = "The date is winding down. How do you end it?";
      opts = R.sample(Object.keys(G.DATE_END), 3).map((s) => ({ s, t: G.DATE_END[s] }));
    }
    G.ui.modal({
      title, sub: "Date with " + c.name + " · Part " + (step + 1) + " of 3", portrait: header(c, D.score >= 3 ? "flirty" : D.score < 0 ? "neutral" : "friendly").portrait,
      body: (D.last ? D.last + "\n\n" : "") + body,
      choices: opts.map((o) => ({
        t: o.t, tag: K.l.indexOf(o.s) >= 0 ? "💖" : K.h.indexOf(o.s) >= 0 ? "💀" : G.STYLES[o.s].i, tagColor: G.STYLES[o.s].c, cls: "line",
        fn: () => {
          const r = SO.dateScore(c, o.s, D.mode);
          D.score += r;
          D.last = "You: " + o.t + ". " + (r > 0 ? R.pick(G.DATE_REACT.great) : r === 0 ? R.pick(G.DATE_REACT.ok) : R.pick(G.DATE_REACT.bad));
          if (r > 0 && spOf(c).loves.indexOf(o.s) >= 0) SO.learn(c.sp, "l", o.s, true);
          if (r < 0 && spOf(c).hates.indexOf(o.s) >= 0) SO.learn(c.sp, "h", o.s, true);
          G.audio.play(r > 0 ? "flirt" : r < 0 ? "fail" : "click");
          if (step < 2) SO.dateBeat(D, step + 1);
          else SO.dateEnd(D);
          return "keep";
        },
      })),
      noClose: true,
    });
  };
  SO.dateEnd = function (D) {
    const c = D.c, S = G.S, p = S.p;
    const tier = D.score <= -2 ? "disaster" : D.score <= 1 ? "awkward" : D.score <= 5 ? "cute" : "perfect";
    const lines = [D.last, G.fill(R.pick(G.DATE_RESULTS[tier]), { n: c.name })];
    S.stats.dates++;
    if (tier === "perfect") {
      p.rizz += 1;
      p.hp = G.maxHp();
      G.addEffect("glowup", 25);
      G.gainXP(20 + p.level * 6);
      lines.push("💘 +1 Rizz forever. Full HP. You're glowing.");
      const keep = G.makeItem(R.pick(["photo_strip", "photo_strip", "mixtape", "heart_locket"]));
      if (G.addItem(keep, true)) lines.push("She gives you a keepsake: " + keep.icon + " **" + G.itemName(keep) + "**.");
    } else if (tier === "cute") {
      G.heal(Math.round(G.maxHp() * 0.5));
      G.addEffect("glowup", 15);
      G.gainXP(12 + p.level * 4);
      lines.push("💕 Healed 50%. Glow up!");
      if (R.chance(0.4)) { const it = G.makeItem(R.pick(["single_rose", "love_letter", "chocolate"])); if (G.addItem(it, true)) lines.push("She slips you a " + it.icon + " **" + G.itemName(it) + "**."); }
    } else if (tier === "awkward") {
      G.gainXP(5);
    } else {
      G.addEffect("cringe", 12);
    }
    const choices = [];
    if (D.mode === "partner") {
      const gain = { disaster: -10, awkward: 2, cute: 12, perfect: 20 }[tier];
      c.aff = G.clamp(c.aff + gain, 0, 100);
      lines.push("Bond " + (gain >= 0 ? "+" : "") + gain + ".");
      if (c.status === "party" && gain > 0) { c.status = "dating"; lines.push("💕 You two are officially **Dating** now. Her perk got stronger (x1.25)."); }
      choices.push({ t: "💞 Back to " + c.name, cls: "pink", fn: () => { SO.partner(); return "keep"; } }, { t: "OK", cls: "ghost", fn: () => {} });
    } else if (D.mode === "crush") {
      const gain = { disaster: -20, awkward: 5, cute: 22, perfect: 40 }[tier];
      SO.addAff(c, gain);
      lines.push((gain >= 0 ? "+" : "") + gain + "💗");
      if (tier === "disaster" && c.mood === "friendly") c.mood = "neutral";
      jealousy(c);
      if (c.aff >= 100) choices.push({ t: "💘 She looks at you differently now…", cls: "pink", fn: () => { SO.smitten(c); return "keep"; } });
      else choices.push({ t: "OK", fn: () => {} });
    } else {
      if ((tier === "cute" || tier === "perfect") && !c.shop && !c.wid) {
        choices.push({ t: "💞 Ask her to join your party", cls: "pink", fn: () => { SO.joinParty(c); } });
        choices.push({ t: "👋 Kiss goodbye (she'll write you letters)", fn: () => { G.addAdmirer(c); log("👋 **" + c.name + "** walks off, looking back three times. She'll write.", "flirt"); G.clearTile(); } });
      } else {
        if (tier !== "disaster") G.addAdmirer(c);
        choices.push({ t: "OK", fn: () => { if (c.shop || c.wid) { c.mood = "friendly"; c.aff = 90; } else { log("**" + c.name + "** goes home." + (tier === "disaster" ? " Alone. Forever. (From you.)" : " She waves."), ""); G.clearTile(); } } });
      }
      jealousy(c);
    }
    G.audio.play(tier === "perfect" ? "level" : tier === "cute" ? "flirt" : "fail");
    if (tier === "perfect" || tier === "cute") G.ui.hearts(tier === "perfect" ? 10 : 5);
    log({ disaster: "💀", awkward: "😬", cute: "💕", perfect: "💘" }[tier] + " Date with **" + c.name + "** at " + D.spot.n + ": " + tier.toUpperCase() + ".", tier === "disaster" ? "bad" : "flirt");
    G.ui.modal({
      title: { disaster: "💀 Disaster date", awkward: "😬 Awkward date", cute: "💕 Cute date", perfect: "💘 PERFECT DATE" }[tier],
      sub: "With " + c.name + " · " + D.spot.n, portrait: header(c, tier === "perfect" ? "smitten" : tier === "cute" ? "flirty" : tier === "disaster" ? "hostile" : "neutral").portrait,
      body: lines.filter(Boolean).join("\n\n"), choices, noClose: true, kind: tier === "perfect" ? "win" : "",
    });
    G.ui.render();
    G.checkRent();
  };

  /* ================= SMITTEN ================= */
  SO.joinParty = function (c) {
    const S = G.S, sp = spOf(c);
    if (S.comp) {
      log("💔 " + G.fill(R.pick(G.BREAKUP), { c: S.comp.name }) + " (You chose someone else.)", "bad");
      G.addEx(S.comp);
    }
    const comp = JSON.parse(JSON.stringify(c));
    comp.aff = 80;
    comp.mood = "smitten";
    comp.status = "party";
    S.comp = comp;
    log("💞 **" + c.name + "** joins your party! Perk: " + sp.perk.d + ". Tap her name at the top to spend time together.", "comp");
    G.clearTile();
    G.ui.render();
  };
  SO.smitten = function (c) {
    const S = G.S, h = header(Object.assign({}, c, { mood: "smitten" }), "smitten");
    const t = G.curTile();
    c.mood = "smitten";
    G.audio.play("flirt");
    G.ui.hearts(10);
    if (c.kind === "boss") {
      G.ui.modal({
        title: "Queen Malvina is smitten", portrait: h.portrait, badge: h.badge, noClose: true,
        body: "The Dark Queen drops her scepter. “Nobody has ever… flirted with me. Everyone just tries to stab me.” She blushes. “Fine. Take the Spork. Take my HAND.”",
        choices: [{ t: "💍 Rule together", cls: "pink", fn: () => { log("👑 You and Queen Malvina rule the land together. Mild Inconvenience is abolished.", "boss"); G.victory("romance"); } }],
      });
      return;
    }
    if (c.kind === "landlady") {
      G.ui.modal({
        title: "Drakonia is smitten", portrait: h.portrait, badge: h.badge, noClose: true,
        body: "Your landlady takes off her glasses. Smoke hearts puff out of her nose. “You know what? This month is free. And maybe next month. Call me.”",
        choices: [{ t: "😏 Pay with love", cls: "pink", fn: () => { G.paidRent(); G.S.stats.dates++; log("🏠 Rent paid. With rizz. Next rent: " + G.S.rentAmt + " gold, day " + G.S.rentDue + ".", "r-legendary"); t.c = t.c.prev || null; G.ui.render(); } }],
      });
      return;
    }
    const sp = spOf(c);
    const choices = [
      { t: "💞 Join my party", cls: "pink", sub: "Companion perk: " + sp.perk.d + ". Date her, make it official, marry her.", fn: () => SO.joinParty(c) },
      { t: "🌹 Go on a date", sub: "Date mini-game. Great date = +1 Rizz forever", fn: () => { SO.date(c, "smitten"); return "keep"; } },
      { t: "🤝 Let's just be friends", sub: "She gives you a gift and writes to you", fn: () => {
        log("“Friends? …Okay. Friends.” She gives you something to remember her by.", "flirt");
        G.addItem(G.rollItem({ minRarity: R.chance(0.15) ? "epic" : "rare" }));
        if (c.shop || c.wid) { c.mood = "friendly"; c.aff = 90; G.ui.render(); return; }
        G.addAdmirer(c);
        G.clearTile();
        G.ui.render();
      } },
    ];
    if (c.shop || c.wid) choices.splice(0, 1);
    G.ui.modal({ title: c.name + " is down bad", portrait: h.portrait, badge: h.badge, noClose: true, body: G.fill(R.pick(G.SMITTEN), { n: c.name }) + " " + SO.say(c, "“" + R.pick(["So… what are we?", "Don't make this weird. Make it a little weird.", "I think about you an embarrassing amount.", "Say something before I explode."]) + "”"), choices });
  };

  /* ================= PARTNER (your companion) ================= */
  const PART = { lamia: "tail", siren: "tail", arachne: "eight legs", harpy: "wings", dragon: "wings", gargoyle: "wings", kitsune: "nine tails", werewolf: "fluffy tail", slime: "whole slime body", ghost: "cold ghost arms", frost: "freezing arms", fairy: "tiny arms", beegirl: "four arms" };
  SO.partner = function (msg) {
    const S = G.S, c = S.comp;
    if (!c) return;
    G.ensureRomance();
    const st = G.COMP_STATUS[c.status || "party"];
    const ring = G.allItems().find((i) => i.id === "gold_ring" || i.id === "promise_ring");
    const choices = [
      { t: "💬 Deep talk", sub: "+Bond, +3 Vibes · 1 hour", fn: () => SO.pDeep() },
      { t: "🤗 Cuddle", sub: "Heal 25% HP, +Bond · 2 hours", fn: () => SO.pCuddle() },
      { t: "🌹 Date night", sub: "Date mini-game, big bond boost · once a day", cls: "pink", fn: () => {
        if (c.dateDay === G.day()) { SO.partner("She kisses your cheek. “One date a day, babe. Tomorrow.”"); return "keep"; }
        c.dateDay = G.day();
        SO.date(c, "partner");
        return "keep";
      } },
      { t: "🎁 Give her a gift", fn: () => { SO.giftMenu(c, true); return "keep"; } },
      { t: "📱 Her profile", fn: () => { SO.profile(c, () => SO.partner()); return "keep"; } },
    ];
    if (c.status === "party" || c.status === "dating") choices.push({ t: "💖 Ask her to be your girlfriend", sub: c.aff >= 60 ? "She might say yes!" : "Bond 60+ recommended (now " + c.aff + ")", cls: "gold", fn: () => SO.pOfficial() });
    if (c.status === "official") choices.push({ t: "💍 Propose", sub: ring ? "With your " + G.itemName(ring) + (c.aff >= 85 ? "" : " · Bond 85+ recommended (now " + c.aff + ")") : "You need a Gold Ring or a Promise Ring", disabled: !ring, cls: "gold", fn: () => SO.pPropose(ring) });
    if (c.status === "engaged") choices.push({ t: "👰 Have the wedding", sub: "Right here. Right now. Everyone is invited.", cls: "pink", fn: () => SO.pWedding() });
    choices.push({ t: "💔 Break up", fn: () => SO.pBreakup() });
    choices.push({ t: "Close", cls: "ghost", fn: () => {} });
    G.ui.modal({
      title: c.name, sub: st.i + " " + st.n + " · Perk: " + spOf(c).perk.d + (st.mult > 1 ? " (x" + st.mult + ")" : "") + (c.status === "married" ? " · +2 all stats" : ""),
      portrait: G.art.portrait(c.look, "smitten"), badge: '<span class="stage">' + st.i + " " + st.n + '</span> <span class="hearts">Bond</span> ' + SO.hearts(c),
      body: msg || SO.say(c, R.pick(persOf(c).chat)), choices, scroll: true, kind: "talk",
    });
  };
  SO.pDeep = function () {
    const c = G.S.comp;
    const same = c.talkDay === G.day();
    c.talkDay = G.day();
    const g = same ? 1 : R.int(3, 7);
    c.aff = G.clamp(c.aff + g, 0, 100);
    G.gainVibes(3);
    G.advanceTime(1);
    G.ui.hearts(2);
    SO.partner(R.pick(G.DEEP_TALK) + " (+" + g + " bond, +3 Vibes)" + (same ? " (You already talked today. Still sweet.)" : ""));
    return "keep";
  };
  SO.pCuddle = function () {
    const c = G.S.comp;
    const h = G.heal(Math.round(G.maxHp() * 0.25));
    c.aff = G.clamp(c.aff + 3, 0, 100);
    G.advanceTime(2);
    G.ui.hearts(3);
    SO.partner(G.fill(R.pick(G.CUDDLE), { part: PART[c.sp] || "arms" }) + " (+" + h + " HP, +3 bond)");
    return "keep";
  };
  SO.pOfficial = function () {
    const c = G.S.comp;
    if (R.f() < 0.1 + (c.aff / 100) * 0.9) {
      c.status = "official";
      G.audio.play("level");
      G.ui.hearts(10);
      log("💖 **" + c.name + "** is officially your girlfriend! Perk x1.5.", "r-legendary");
      SO.partner(R.pick(G.ASK_OFFICIAL.yes) + " 💖 She's your **Girlfriend** now. Perk x1.5.");
    } else {
      c.aff = Math.max(0, c.aff - 5);
      SO.partner(R.pick(G.ASK_OFFICIAL.no) + " (-5 bond)");
    }
    return "keep";
  };
  SO.pPropose = function (ring) {
    const c = G.S.comp;
    if (!ring) return "keep";
    if (R.f() < (c.aff >= 85 ? 0.85 : 0.3)) {
      G.removeItem(ring);
      c.status = "engaged";
      G.audio.play("level");
      G.ui.hearts(12);
      log("💍 You proposed to **" + c.name + "** with your " + G.itemName(ring) + ". SHE SAID YES!", "r-legendary");
      SO.partner(R.pick(G.PROPOSAL.yes) + " 💍 You're **Engaged**! Perk x1.75. Plan the wedding whenever.");
    } else {
      c.aff = Math.max(0, c.aff - 6);
      SO.partner(R.pick(G.PROPOSAL.no) + " She gives the ring back, gently. (-6 bond)");
    }
    return "keep";
  };
  SO.pWedding = function () {
    const S = G.S, c = S.comp, p = S.p;
    c.status = "married";
    c.aff = 100;
    S.romance.married = { name: c.name, sp: c.sp, day: G.day() };
    p.rizz += 2;
    p.maxHp += 10;
    p.hp = G.maxHp();
    const gifts = R.int(60, 140);
    G.gainGold(gifts);
    G.addEffect("blessed", 60);
    G.advanceTime(6);
    G.audio.play("level");
    G.ui.hearts(16);
    log("👰 You married **" + c.name + "**! Perk x2, +2 to every main stat, +2 Rizz and +10 Max HP forever.", "r-legendary");
    const others = S.romance.admirers.slice(0, 3).map((a) => a.name);
    G.ui.modal({
      title: "💒 Just Married!", sub: "You + " + c.name, portrait: G.art.portrait(c.look, "smitten"), noClose: true, kind: "win",
      body: R.pick(G.WEDDING) + (others.length ? " " + others.join(", ") + (others.length > 1 ? " cry" : " cries") + " in the back row." : "") + "\n\nWedding gifts: " + gifts + " gold. +2 Rizz and +10 Max HP forever. She's your **Wife** now: perk x2 and +2 to every main stat.\n\n" + SO.say(c, "“Till death do us part. Or rent. Whichever comes first.”"),
      choices: [{ t: "💞 Kiss the bride (cheek, it's PG-13)", cls: "pink", fn: () => {} }],
    });
    return "keep";
  };
  SO.pBreakup = function () {
    const c = G.S.comp;
    G.ui.modal({
      title: "Break up with " + c.name + "?", portrait: G.art.portrait(c.look, "hurt"), body: c.status === "married" ? "You're MARRIED. This is a divorce. Kevin will have to pick a side." : "She's looking at you with big eyes. Are you sure?",
      choices: [
        { t: "💔 Yes, it's over", cls: "red", fn: () => { log("💔 " + G.fill(R.pick(G.BREAKUP), { c: c.name }), "bad"); G.addEx(c); if (G.S.romance.married && G.S.romance.married.name === c.name) G.S.romance.married = null; G.S.comp = null; G.addEffect("sad", 20); G.ui.render(); } },
        { t: "No! I love her", cls: "pink", fn: () => { c.aff = G.clamp(c.aff + 2, 0, 100); SO.partner("She hugs you. “I knew you'd say that.” (+2 bond)"); return "keep"; } },
      ],
    });
    return "keep";
  };
  SO.dismissComp = function () {
    const S = G.S;
    if (!S.comp) return;
    log("👋 You and **" + S.comp.name + "** part ways. She takes the good snacks.", "comp");
    G.addEx(S.comp);
    S.comp = null;
  };

  /* ================= LOVE LIFE (history screen) ================= */
  SO.loveLife = function () {
    const S = G.S, e = G.esc;
    G.ensureRomance();
    const ro = S.romance, st = S.stats;
    let h = "";
    if (S.comp) {
      const cs = G.COMP_STATUS[S.comp.status || "party"];
      h += '<div class="ll-partner">' + G.art.portrait(S.comp.look, "smitten", "llp") + "<div><b>" + e(S.comp.name) + "</b><br>" + cs.i + " " + e(cs.n) + " · Bond " + S.comp.aff + "%<br><small>" + e(G.SPECIES[S.comp.sp].n) + " · " + e(persOf(S.comp).n) + "</small></div></div>";
    } else h += '<p class="note">Single 💅. Win a girl\'s heart (100%) and ask her to join your party.</p>';
    h += '<table class="st">' +
      "<tr><td>Dates</td><td>" + st.dates + "</td></tr><tr><td>Hearts won</td><td>" + st.smitten + "</td></tr><tr><td>Pickup lines landed</td><td>" + st.flirtWins + " / " + st.flirts + "</td></tr>" +
      "<tr><td>Married to</td><td>" + (ro.married ? e(ro.married.name) + " (day " + ro.married.day + ")" : "Nobody. Yet.") + "</td></tr>" +
      (S.flags.soul ? "<tr><td>Soulmate species</td><td>" + e(G.SPECIES[S.flags.soul].n) + " (the fortune cookie said so)</td></tr>" : "") +
      "<tr><td>Admirers</td><td>" + (ro.admirers.length ? ro.admirers.map((a) => e(a.name) + " (" + e(G.SPECIES[a.sp].n) + ")").join(", ") : "None. They'll come.") + "</td></tr>" +
      "<tr><td>Exes</td><td>" + (ro.exes.length ? ro.exes.map((a) => e(a.name)).join(", ") : "Clean record.") + "</td></tr></table>";
    const sps = Object.keys(S.known || {}).filter((k) => G.SPECIES[k]);
    h += "<h3>📝 Your notes</h3>";
    if (!sps.length) h += '<p class="empty-note">Chat with girls, ask for rumors and flirt to learn what each species likes.</p>';
    else h += '<table class="st notes">' + sps.map((k) => { const K = S.known[k]; return "<tr><td>" + e(G.SPECIES[k].n) + "</td><td>" + (K.l.length ? "💖 " + K.l.map((s) => G.STYLES[s].i + G.STYLES[s].n).join(" ") : "") + (K.h.length ? " 💀 " + K.h.map((s) => G.STYLES[s].i + G.STYLES[s].n).join(" ") : "") + (K.t.length ? " 🎁 " + K.t.map(e).join(", ") : "") + "</td></tr>"; }).join("") + "</table>";
    G.ui.show({ title: "💘 Love Life", sub: "Your romantic résumé", html: h, choices: S.comp ? [{ t: "💞 Spend time with " + S.comp.name, cls: "pink", fn: () => { SO.partner(); return "keep"; } }, { t: "Close", cls: "ghost", fn: () => {} }] : [{ t: "Close", cls: "ghost", fn: () => {} }] });
  };

  /* ================= LANDLADY ================= */
  SO.landlady = function () {
    const S = G.S;
    if (S.mode !== "explore" || S.flags.rentFree) { S.flags.rentPending = false; return; }
    if (G.ui.isOpen()) { setTimeout(SO.landlady, 600); return; }
    const t = G.curTile();
    const dk = G.makeLandlady();
    t.c = { kind: "landlady", char: dk, prev: t.c && t.c.kind !== "landlady" ? t.c : null };
    G.audio.play("door");
    G.ui.render();
    const h = header(dk);
    const amt = S.rentAmt;
    const items = G.allItems().filter((i) => (i.value || 0) >= amt && !i.noDrop && !(S.equip[i.type] === i && i.cursed));
    const restore = () => { t.c = t.c && t.c.prev ? t.c.prev : null; };
    const choices = [
      { t: "💰 Pay " + amt + " gold", cls: "gold", disabled: S.p.gold < amt, fn: () => {
        if (!G.spend(amt)) return;
        log("🏠 " + R.pick(G.LANDLADY.pay) + " Next rent: " + (40 + (S.rentCount + 1) * 30) + " gold in 5 days.", "good");
        G.paidRent();
        restore();
        G.ui.render();
      } },
      { t: "😏 Flirt to delay rent", cls: "pink", fn: () => {
        if (R.f() < 0.28 + G.stat("rizz") * 0.025) {
          S.rentDue = G.day() + 2;
          S.flags.rentPending = false;
          log("🏠 " + R.pick(G.LANDLADY.flirtWin), "flirt");
          G.audio.play("flirt");
          restore();
        } else {
          S.rentAmt = Math.round(S.rentAmt * 1.5);
          log("🏠 " + R.pick(G.LANDLADY.flirtFail) + " Rent is now " + S.rentAmt + ".", "bad");
          G.audio.play("fail");
          S.flags.rentPending = false;
          S.rentDue = G.day() + 1;
          restore();
        }
        G.ui.render();
      } },
      { t: "🥺 Beg for one more day", fn: () => {
        S.flags.begs = (S.flags.begs || 0) + 1;
        if (S.flags.begs > 2) { log("🏠 “You've begged " + S.flags.begs + " times. No.”", "bad"); SO.evict(); restore(); G.ui.render(); return; }
        S.rentDue = G.day() + 1;
        S.flags.rentPending = false;
        log("🏠 " + R.pick(G.LANDLADY.beg), "");
        G.addEffect("cringe", 10);
        restore();
        G.ui.render();
      } },
    ];
    if (items.length) {
      const it = items.sort((a, b) => a.value - b.value)[0];
      choices.push({ t: "🎁 Pay with " + G.itemName(it) + " (worth " + it.value + "g)", fn: () => {
        G.removeItem(it);
        log("🏠 She inspects the " + G.itemName(it) + ". “Acceptable.” Rent paid.", "good");
        G.paidRent();
        restore();
        G.ui.render();
      } });
    }
    choices.push({ t: "⚔️ Fight your landlady", cls: "red", sub: "Win = never pay rent again. Lose = die.", fn: () => { G.combat.start(dk, {}); } });
    choices.push({ t: "🏃 Refuse and run", cls: "ghost", fn: () => { SO.evict(); restore(); G.ui.render(); } });
    G.ui.modal({ title: G.LANDLADY.n, sub: G.LANDLADY.t + " · Dragon · Lv " + dk.level, portrait: h.portrait, body: R.pick(G.LANDLADY.greet) + " You owe **" + amt + " gold**. You have " + S.p.gold + ".", choices, noClose: true });
  };
  SO.evict = function () {
    const S = G.S;
    const take = Math.floor(S.p.gold * 0.5);
    S.p.gold -= take;
    const it = G.loseRandomItem();
    G.addEffect("evicted", 36);
    S.flags.rentPending = false;
    S.rentDue = G.day() + 3;
    S.rentAmt = Math.round(S.rentAmt * 1.2);
    log("📦 EVICTED! Drakonia takes " + take + " gold" + (it ? " and your " + G.itemName(it) : "") + ". The locks are changed for a few days. Next rent: " + S.rentAmt + " on day " + S.rentDue + ".", "bad");
    G.audio.play("fail");
  };
})(window.G);
