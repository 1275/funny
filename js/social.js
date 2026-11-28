/* =========================================================
   RIZZ QUEST — social.js
   Talk, flirt, compliment, gift, insult, rumors, services,
   shops, barter, smitten choices, companions, landlady.
   ========================================================= */
(function (G) {
  "use strict";
  const R = G.R;
  const log = (t, c) => G.ui.log(t, c);
  const SO = (G.social = {});
  const spOf = (c) => G.SPECIES[c.sp];
  const persOf = (c) => G.PERSONALITIES.find((p) => p.id === c.pers) || G.PERSONALITIES[0];
  const moodTxt = { hostile: "Hostile", neutral: "Neutral", friendly: "Friendly", smitten: "Smitten" };

  SO.greet = function (c, kind) {
    const sp = spOf(c);
    const pre = R.chance(0.35) ? R.pick(persOf(c).pre) + " " : "";
    let line = R.pick(sp.greet);
    if (kind === "merchant" || kind === "tavern") line = G.SHOPS[c.shop].greet;
    if (kind === "wanderer") line = "“Hi! I'm " + c.name + ", " + c.title + ". " + G.WANDERERS[c.wid].svc + "?”";
    log("**" + c.name + "** " + c.title + " — " + sp.n + " (Lv " + c.level + ") · " + moodTxt[c.mood] + (c.elite ? " · ★" : ""), "who-" + c.mood);
    log(pre + line, "say");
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
    }
    return c.aff - before;
  };
  function jealousy(c) {
    const S = G.S, comp = S.comp;
    if (!comp || comp.uid === c.uid) return;
    comp.aff = Math.max(0, comp.aff - 8);
    if (R.chance(0.7)) log("💢 " + G.fill(R.pick(G.JEALOUS), { c: comp.name }), "comp");
    if (comp.aff < 15 && G.SPECIES[comp.sp].perk.id !== "loyal") {
      log("💔 " + G.fill(R.pick(G.BREAKUP), { c: comp.name }), "bad");
      S.comp = null;
    }
  }

  /* ================= FLIRT ================= */
  SO.flirtChance = function (c, line) {
    const sp = spOf(c), bg = G.bg();
    let ch = 0.3 + G.stat("rizz") * 0.028;
    if (sp.loves.indexOf(line.s) >= 0) ch += 0.25;
    if (sp.hates.indexOf(line.s) >= 0) ch -= 0.3;
    if (persOf(c).love === line.s) ch += 0.12;
    if (bg.flirt && bg.flirt[line.s]) ch += bg.flirt[line.s] / 100;
    if (line.b) ch += line.b / 100;
    if (bg.gymBro && (c.sp === "orc" || c.sp === "minotaur")) ch += 0.15;
    if (c.mood === "hostile") ch -= 0.1;
    if (c.mood === "friendly") ch += 0.08;
    ch += c.aff / 400;
    if (c.flirts > 7) ch -= (c.flirts - 7) * 0.03;
    if (G.S.comp && G.S.comp.uid !== c.uid) ch -= 0.05;
    if (c.kind === "boss") ch -= 0.12;
    return G.clamp(ch, 0.05, 0.95);
  };
  /* Three random lines from different styles, sometimes her special line. */
  SO.flirtOptions = function (c) {
    const sp = spOf(c);
    const styles = R.sample(Object.keys(G.PICKUP), 3);
    const opts = styles.map((s) => ({ t: G.fill(R.pick(G.PICKUP[s]), { sp: sp.n.toLowerCase() }), s }));
    if (sp.lines && R.chance(0.4)) opts[R.int(0, 2)] = Object.assign({}, R.pick(sp.lines));
    return opts;
  };
  SO.flirt = function (c, line, inCombat) {
    const S = G.S, sp = spOf(c);
    const ch = SO.flirtChance(c, line);
    c.flirts++;
    S.stats.flirts++;
    log("💬 You: “" + line.t + "”", "you");
    const crit = R.f() < 0.05 + G.stat("luck") * 0.006;
    const r = R.f();
    const hated = sp.hates.indexOf(line.s) >= 0;
    let res = {};
    if (crit || r < ch) {
      const gain = crit ? R.int(45, 60) : R.int(20, 32) + Math.round(G.stat("rizz") / 2);
      S.stats.flirtWins++;
      G.audio.play("flirt");
      if (crit) G.ui.float("CRITICAL RIZZ", "crit", true);
      SO.addAff(c, gain, (crit ? R.pick(G.REACT.crit) : R.chance(0.6) ? R.pick(sp.win) : R.pick(G.REACT.win)) + " (+" + gain + "💗)");
      res.win = true;
    } else if (r < ch + 0.15) {
      const gain = R.int(2, 7);
      SO.addAff(c, gain, R.pick(G.REACT.meh) + " (+" + gain + "💗)");
    } else {
      const loss = R.int(6, 14) + (hated ? 10 : 0);
      G.audio.play("fail");
      SO.addAff(c, -loss, (hated ? R.pick(G.REACT.hated) : R.chance(0.6) ? R.pick(sp.fail) : R.pick(G.REACT.fail)) + " (-" + loss + "💗)");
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
  function header(c) {
    const sp = spOf(c);
    return {
      title: c.name,
      sub: c.title + " · " + sp.n + " · Lv " + c.level + (c.elite ? " · ★ Elite" : "") + " · " + persOf(c).n,
      portrait: G.art.portrait(c.look, c.mood === "smitten" ? "smitten" : c.mood === "hostile" ? "hostile" : c.aff > 50 ? "friendly" : "neutral"),
      badge: '<span class="mood m-' + c.mood + '">' + moodTxt[c.mood] + "</span> " + SO.hearts(c),
    };
  }
  SO.talk = function (c, said) {
    if (!c) return;
    if (c.mood === "smitten" && !c.shop && !c.wid) { SO.smitten(c); return; }
    const S = G.S, sp = spOf(c), h = header(c);
    const hostile = c.mood === "hostile";
    const kind = G.here() ? G.here().kind : "monster";
    const choices = [];
    choices.push({ t: "💘 Flirt", cls: "pink", fn: () => SO.flirtMenu(c) });
    if (!hostile) choices.push({ t: "💬 Chat", fn: () => SO.chat(c) });
    choices.push({ t: "✨ Compliment", fn: () => SO.complimentMenu(c) });
    choices.push({ t: "🎁 Gift", fn: () => SO.giftMenu(c) });
    if (c.shop) choices.push({ t: "💰 Trade", cls: "gold", fn: () => { G.ui.closeModal(); SO.shop(c); return "keep"; } });
    if (c.wid) choices.push({ t: "⭐ " + G.WANDERERS[c.wid].svc + (G.WANDERERS[c.wid].cost ? " (" + G.WANDERERS[c.wid].cost + "g)" : ""), cls: "gold", fn: () => SO.service(c) });
    if (!hostile) choices.push({ t: "🗺️ Ask for rumors", fn: () => SO.rumor(c) });
    choices.push({ t: "🔥 Insult", fn: () => SO.insult(c) });
    choices.push({ t: "👋 Leave", cls: "ghost", fn: () => {} });
    const lines = hostile ? ["She glares at you. She's not here to chat. But she's listening."] : [R.chance(0.5) ? R.pick(sp.chat) : R.pick(sp.greet)];
    G.ui.modal({ title: h.title, sub: h.sub, portrait: h.portrait, badge: h.badge, body: said || R.pick(lines), choices, kind: "talk" });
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
    const h = header(c), opts = SO.flirtOptions(c);
    G.ui.modal({
      title: inCombat ? "Flirt mid-fight" : "Flirt with " + c.name, sub: "Pick a line. Each girl likes different styles.", portrait: h.portrait, badge: h.badge,
      body: "Your heart is pounding. Your palms are sweaty. Choose your line:",
      choices: opts.map((o) => {
        const st = G.STYLES[o.s];
        return { t: o.t, tag: st.i + " " + st.n, tagColor: st.c, cls: "line", fn: () => {
          if (inCombat) { G.ui.closeModal(); G.combat.act("flirt", o); return "keep"; }
          const res = SO.flirt(c, o);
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
    const sp = spOf(c);
    let txt = R.pick(sp.chat);
    if (R.chance(0.4)) {
      const loved = R.pick(sp.loves);
      txt += " (You get the feeling she likes **" + G.STYLES[loved].n.toLowerCase() + "** lines.)";
    } else if (R.chance(0.35) && sp.likesTags.length) {
      txt += " (She keeps mentioning she loves anything **" + R.pick(sp.likesTags) + "**.)";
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
  SO.giftMenu = function (c) {
    const S = G.S, h = header(c);
    const items = S.inv.slice();
    G.ui.modal({
      title: "Give a gift to " + c.name, portrait: h.portrait, badge: h.badge,
      body: items.length ? "What do you give her? (Hint: every species likes different things. Goblins love garbage.)" : "Your bag is empty. You offer her a hug instead. It's free.",
      choices: items.map((it) => ({ t: it.icon + " " + G.itemName(it), tag: G.RARITY[it.rarity].n, tagColor: G.RARITY[it.rarity].c, cls: "line", fn: () => { SO.gift(c, it); return "keep"; } }))
        .concat([{ t: "Back", cls: "ghost", fn: () => { SO.talk(c); return "keep"; } }]),
      scroll: true,
    });
    return "keep";
  };
  const RBON = { garbage: 0, common: 3, rare: 8, epic: 14, legendary: 25, cursed: 0 };
  SO.gift = function (c, it) {
    const S = G.S, sp = spOf(c);
    if (it.noDrop) { back(c, "You try to give her Kevin. Kevin refuses to leave you. Kevin is loyal."); return; }
    G.removeItem(it);
    S.stats.gifts++;
    c.gifts++;
    log("🎁 You give **" + G.itemName(it) + "** to " + c.name + ".", "you");
    let n, txt;
    if (it.use === "love") { n = 45; txt = "She drinks the Love Potion. Her pupils turn into hearts. Literally."; }
    else if (it.special === "chain") { n = -10; txt = "She reads it. “Forward this to 5 monsters?!” She's mad. But the curse is HERS now. You're free."; }
    else if (it.cursed) {
      if (c.sp === "imp" || c.sp === "witch" || c.sp === "lich") { n = 25; txt = "She puts it on. It's cursed. She LOVES cursed stuff. “Ooh, spicy!”"; }
      else { n = -20; txt = "She puts it on. It's cursed. She can't take it off. She is FURIOUS."; if (c.kind === "monster" && R.chance(0.5)) c.mood = "hostile"; }
    } else {
      const likes = it.tags.some((t) => sp.likesTags.indexOf(t) >= 0);
      const hates = it.tags.some((t) => sp.hatesTags.indexOf(t) >= 0);
      const rb = RBON[it.rarity] || 0;
      if (likes) { n = 22 + rb + R.int(0, 8); txt = R.pick(["Her eyes go HUGE. “For ME?!” She loves it.", "She squeals. Actually squeals. Perfect gift.", "She holds it like a baby. You nailed it."]); }
      else if (hates) { n = -15; txt = R.pick(["She holds it with two fingers. “…Why.”", "She throws it over her shoulder. Bad gift.", "“Is this a joke? Is this a prank?”"]); }
      else { n = 4 + Math.round(rb / 2); txt = R.pick(["“Oh. Thanks.” She puts it in her pocket.", "She nods politely. It's fine. It's a gift.", "“…Cool.” She means it. Kind of."]); }
      if (c.gifts > 4) n = Math.round(n / 2);
    }
    SO.addAff(c, n, txt + " (" + (n >= 0 ? "+" : "") + n + "💗)");
    jealousy(c);
    G.ui.render();
    back(c, G.S.log.slice(-1)[0].t);
  };
  const ROAST_FANS = ["orc", "troll", "imp", "goblin", "darkelf", "minotaur", "dragon"];
  SO.insult = function (c) {
    const ins = R.pick(G.INSULTS);
    log("💬 You: " + ins, "you");
    const r = R.f();
    if (ROAST_FANS.indexOf(c.sp) >= 0 && r < 0.5) {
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
    if (S.boss && !S.won && r < 0.35) {
      const dx = S.boss.x - S.p.x, dy = S.boss.y - S.p.y;
      txt = "“The Dark Queen's lair? It's " + Math.abs(dx) + " " + (dx >= 0 ? "east" : "west") + " and " + Math.abs(dy) + " " + (dy >= 0 ? "south" : "north") + ". She's mean. She has a Spork.”";
    } else if (r < 0.55) {
      const sp = R.pick(Object.keys(G.SPECIES).filter((k) => k !== "darkqueen"));
      const s = G.SPECIES[sp];
      txt = R.pick([
        "“Rumor has it " + s.n + "s love **" + G.STYLES[R.pick(s.loves)].n.toLowerCase() + "** pickup lines.”",
        "“Never use **" + G.STYLES[R.pick(s.hates)].n.toLowerCase() + "** lines on a " + s.n.toLowerCase() + ". Trust me.”",
        "“If you want a " + s.n.toLowerCase() + " to like you, bring her something **" + R.pick(s.likesTags) + "**.”",
      ]);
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
        "“Mimics hide as chests. 1 in 5 chests bites. Search anyway. YOLO.”",
        "“Don't wear random rings. Seriously. Rings are 80% curses.”",
      ]);
    }
    G.advanceTime(1);
    back(c, txt);
    return "keep";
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

  /* ================= SMITTEN ================= */
  SO.smitten = function (c) {
    const S = G.S, h = header(Object.assign({}, c, { mood: "smitten" }));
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
      { t: "💞 Join my party", cls: "pink", sub: "Companion perk: " + sp.perk.d, fn: () => {
        if (S.comp) log("💔 " + G.fill(R.pick(G.BREAKUP), { c: S.comp.name }) + " (You chose someone else.)", "bad");
        const comp = JSON.parse(JSON.stringify(c));
        comp.aff = 80;
        comp.mood = "smitten";
        S.comp = comp;
        log("💞 **" + c.name + "** joins your party! Perk: " + sp.perk.d + ".", "comp");
        G.clearTile();
        G.ui.render();
      } },
      { t: "🌹 Go on a date", sub: "Heal, +1 Rizz forever, XP", fn: () => {
        const d = R.pick(G.DATES);
        S.stats.dates++;
        S.p.rizz += 1;
        S.p.hp = G.maxHp();
        G.gainXP(20 + c.level * 6);
        G.advanceTime(4);
        log("🌹 Date with **" + c.name + "**: " + d + " +1 Rizz forever. Full HP.", "flirt");
        if (S.comp) { S.comp.aff = Math.max(0, S.comp.aff - 20); log("💢 " + S.comp.name + " found out about the date. She's very upset.", "comp"); if (S.comp.aff < 15 && G.SPECIES[S.comp.sp].perk.id !== "loyal") { log("💔 " + G.fill(R.pick(G.BREAKUP), { c: S.comp.name }), "bad"); S.comp = null; } }
        if (R.chance(0.5)) { log("She gives you a goodbye gift.", "flirt"); G.addItem(G.rollItem({ minRarity: "rare" })); }
        if (c.shop || c.wid) { c.mood = "friendly"; c.aff = 90; G.ui.render(); G.checkRent(); return; }
        G.clearTile();
        G.ui.render();
        G.checkRent();
      } },
      { t: "🤝 Let's just be friends", sub: "She gives you a gift", fn: () => {
        log("“Friends? …Okay. Friends.” She gives you something to remember her by.", "flirt");
        G.addItem(G.rollItem({ minRarity: R.chance(0.15) ? "epic" : "rare" }));
        if (c.shop || c.wid) { c.mood = "friendly"; c.aff = 90; G.ui.render(); return; }
        G.clearTile();
        G.ui.render();
      } },
    ];
    if (c.shop || c.wid) choices.splice(0, 1);
    G.ui.modal({ title: c.name + " is down bad", portrait: h.portrait, badge: h.badge, noClose: true, body: G.fill(R.pick(G.SMITTEN), { n: c.name }) + " What now?", choices });
  };
  SO.dismissComp = function () {
    const S = G.S;
    if (!S.comp) return;
    log("👋 You and **" + S.comp.name + "** part ways. She takes the good snacks.", "comp");
    S.comp = null;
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
