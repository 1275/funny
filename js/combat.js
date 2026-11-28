/* =========================================================
   RIZZ QUEST — combat.js
   Turn-based fights. The enemy is always the character on
   the current tile (so saves stay consistent).
   S.cb holds the fight state.
   ========================================================= */
(function (G) {
  "use strict";
  const R = G.R;
  const log = (t, c) => G.ui.log(t, c);
  const C = (G.combat = {});

  C.enemy = function () {
    const h = G.here();
    return h && h.char ? h.char : null;
  };

  C.start = function (char, opts) {
    const S = G.S;
    if (S.mode !== "explore" || !char) return;
    opts = opts || {};
    S.mode = "combat";
    S.cb = { turn: 0, defend: false, e: {}, p: {}, plotUsed: false, mainchar: 0, reflect: false, busy: false };
    if (char.mood !== "hostile") char.mood = "hostile";
    const sp = G.SPECIES[char.sp];
    log("⚔️ FIGHT! **" + char.name + "** the " + sp.n + " (Lv " + char.level + (char.elite ? ", ★ Elite" : "") + ")", "fight");
    if (G.compPerk() === "ratio") { S.cb.e.ratio = 1; log("💞 " + S.comp.name + " ratios her before the fight starts. Her DEF drops.", "comp"); }
    G.ui.render();
    if (opts.enemyFirst) {
      S.cb.busy = true;
      setTimeout(() => { if (G.S.mode === "combat") { S.cb.busy = false; C.enemyTurn(); G.ui.render(); } }, 520);
    }
  };

  function eDef(e) {
    const cb = G.S.cb;
    let d = e.def;
    if (cb.e.def) d = Math.round(d * 1.6) + 1;
    if (cb.e.ratio) d = Math.max(0, d - 3);
    return d;
  }
  function critChance() {
    return Math.min(0.6, 0.05 + G.stat("luck") * 0.015 + G.stat("crit") / 100);
  }

  /* Player hits the enemy. mult = damage multiplier. Returns damage dealt (0 on miss). */
  function playerHit(mult, opts) {
    const S = G.S, cb = S.cb, e = C.enemy(), fx = G.activeFx();
    opts = opts || {};
    let miss = 0.05 + (cb.p.blind ? 0.4 : 0) + (fx.slippery ? 0.2 : 0) + (opts.miss || 0);
    if (R.f() < miss) {
      if (fx.slippery && R.chance(0.6)) log("🍌 You slip on your Cursed Banana. Miss!", "bad");
      else log("You swing… and miss. Smooth.", "");
      G.audio.play("miss");
      G.ui.float("MISS", "miss", true);
      return 0;
    }
    if (cb.p.confuse && R.chance(0.35)) {
      const self = Math.max(1, Math.round(G.stat("atk") * 0.5));
      log("😵 You're confused and hit yourself. -" + self + " HP. Iconic.", "bad");
      G.hurt(self, "hit themselves in confusion");
      return 0;
    }
    let dmg = G.stat("atk") * R.range(0.85, 1.15) * mult * (cb.p.weak ? 0.75 : 1) - eDef(e) * 0.5;
    dmg = Math.max(1, Math.round(dmg));
    const crit = cb.mainchar > 0 || R.f() < critChance() || opts.crit;
    if (crit) {
      dmg = Math.round(dmg * 2);
      G.audio.play("crit");
      G.ui.float("CRIT " + dmg, "crit", true);
    } else {
      G.audio.play("hit");
      G.ui.float("-" + dmg, "edmg", true);
    }
    e.hp -= dmg;
    G.ui.hitEnemy();
    if (G.compPerk() === "lifesteal") G.heal(Math.round(dmg * 0.25), true);
    return { dmg, crit };
  }

  function compTurn() {
    const S = G.S, c = S.comp, e = C.enemy();
    if (!c || !e || e.hp <= 0) return;
    if (!R.chance(0.75)) return;
    const pk = G.compPerk();
    let hits = pk === "double" && R.chance(0.2) ? 2 : 1;
    for (let i = 0; i < hits; i++) {
      let dmg = Math.max(1, Math.round(c.atk * G.compMult() * R.range(0.7, 1.1) * (pk === "fire" ? 1.6 : 1) - eDef(e) * 0.4));
      e.hp -= dmg;
      log("💞 **" + c.name + "** attacks for " + dmg + "!" + (hits > 1 && i === 1 ? " Twice! Zoomies!" : ""), "comp");
      if (pk === "stun" && R.chance(0.15)) { S.cb.e.stun = 1; log("💞 " + c.name + " stuns her!", "comp"); }
      if (pk === "chaos" && R.chance(0.3)) {
        const r = R.int(0, 2);
        if (r === 0) { G.heal(8); log("💞 " + c.name + " does something chaotic. You heal 8 HP. Somehow.", "comp"); }
        if (r === 1) { S.cb.e.confuse = 2; log("💞 " + c.name + " pranks her. She's confused.", "comp"); }
        if (r === 2) { G.gainGold(5); log("💞 " + c.name + " steals 5 gold from her pocket.", "comp"); }
      }
    }
  }

  function afterPlayer() {
    const S = G.S, e = C.enemy();
    if (S.mode !== "combat") return;
    if (!e) { C.end("vanish"); return; }
    if (e.hp <= 0) { C.end("win"); return; }
    compTurn();
    if (e.hp <= 0) { C.end("win"); return; }
    S.cb.busy = true;
    G.ui.render();
    setTimeout(() => {
      if (G.S.mode !== "combat") return;
      S.cb.busy = false;
      C.enemyTurn();
      G.ui.render();
      G.saveGame();
    }, 480);
  }

  C.act = function (action, arg) {
    const S = G.S, cb = S.cb, e = C.enemy();
    if (S.mode !== "combat" || !cb || cb.busy) return;
    if (!e) { C.end("vanish"); return; }
    cb.turn++;
    cb.defend = false;
    if (cb.p.stun && action !== "flee") {
      cb.p.stun--;
      log("💫 You're stunned! You can't move. You just stand there. Menacingly.", "bad");
      afterPlayer();
      return;
    }
    if (cb.mainchar > 0) cb.mainchar--;
    switch (action) {
      case "attack": {
        const h = playerHit(1);
        if (h && h.dmg) log("You hit **" + e.name + "** for " + h.dmg + (h.crit ? ". CRITICAL HIT!" : "."), h.crit ? "crit" : "");
        break;
      }
      case "defend":
        cb.defend = true;
        G.gainVibes(1);
        log("🛡️ You brace yourself. You also take a deep breath. +1 Vibe.", "");
        break;
      case "skill":
        if (!C.skill(arg)) { cb.turn--; return; }
        break;
      case "item":
        if (!G.useItem(arg, { char: e })) { cb.turn--; return; }
        if (S.mode !== "combat") return;
        break;
      case "flirt": {
        const res = G.social.flirt(e, arg, true);
        if (S.mode !== "combat") return;
        if (res && res.smitten) { C.end("smitten"); return; }
        if (res && res.fail && R.chance(0.35)) { cb.e.buff = 2; log("She's annoyed. She hits harder now.", "bad"); }
        break;
      }
      case "bribe": {
        const cost = C.bribeCost(e);
        if (e.kind === "boss" || e.kind === "landlady") { log("“Money? I HAVE money. I want your SUFFERING.” Bribe refused.", "bad"); break; }
        if (!G.spend(cost)) { log("You can't afford the bribe (" + cost + " gold). She laughs at your wallet.", "bad"); cb.turn--; return; }
        log("💸 You pay " + cost + " gold. She counts it, shrugs, and leaves. Capitalism wins again.", "");
        G.audio.play("coin");
        C.end("bribed");
        return;
      }
      case "beg": {
        const ch = 0.22 + G.stat("rizz") * 0.015 + e.aff / 300 - (e.kind === "boss" ? 0.2 : 0);
        if (R.f() < ch) {
          log("🥺 You drop to your knees and beg. It's pathetic. She's so embarrassed for you that she leaves.", "");
          G.addEffect("cringe", 10);
          C.end("spared");
          return;
        }
        log("🥺 You beg. She laughs. Then she hits you anyway.", "bad");
        break;
      }
      case "flee": {
        const ch = G.fleeChance(e) - (cb.p.stun ? 0.3 : 0);
        if (cb.p.stun) cb.p.stun--;
        if (R.f() < ch) { C.end("fled", R.pick(["🏃 You run away! A strategic retreat. (Coward.)", "🏃 You flee like a gazelle. A sweaty gazelle.", "🏃 You escape! She yells something rude after you."])); return; }
        log("🏃 You try to run. She grabs your backpack. Nope.", "bad");
        break;
      }
    }
    afterPlayer();
  };

  C.bribeCost = (e) => Math.round((10 + e.level * 8) * (e.elite ? 1.5 : 1));

  C.skill = function (id) {
    const S = G.S, cb = S.cb, e = C.enemy(), p = S.p;
    const sk = G.SKILLS.find((s) => s.id === id);
    if (!sk) return false;
    const cost = Math.max(1, sk.cost - (G.bg().cheapSkills ? 1 : 0));
    if (p.vibes < cost) { log("Not enough Vibes for " + sk.n + ". You need " + cost + ".", "bad"); return false; }
    p.vibes -= cost;
    log("✨ **" + sk.n + "**!", "skill");
    switch (id) {
      case "yeet": {
        const h = playerHit(1.9, { miss: 0.2 });
        if (h && h.dmg) log("You YEET yourself at her for " + h.dmg + " damage!", "crit");
        break;
      }
      case "grass": {
        const n = G.heal(Math.round(G.maxHp() * 0.35));
        log("🌱 You touch grass. You feel better. +" + n + " HP.", "good");
        G.audio.play("heal");
        break;
      }
      case "gaslight":
        cb.e.confuse = 2;
        log("“That attack? It never happened. You're being dramatic.” **" + e.name + "** is confused.", "good");
        break;
      case "rizzblast": {
        const dmg = Math.max(2, Math.round(G.stat("rizz") * 2.2 + p.level * 1.5 - eDef(e) * 0.3));
        e.hp -= dmg;
        G.ui.hitEnemy();
        G.ui.float("💖" + dmg, "crit", true);
        G.audio.play("flirt");
        log("💖 Pure rizz hits her for " + dmg + "! She's also blushing.", "flirt");
        G.social.addAff(e, R.int(8, 16));
        if (e.aff >= 100 && e.hp > 0) { C.end("smitten"); return true; }
        break;
      }
      case "doomscroll": {
        const r = R.int(0, 5);
        if (r === 0) { const d = 10 + p.level * 3; e.hp -= d; G.ui.hitEnemy(); log("📱 You find a video of her being cringe. You show it to her. " + d + " emotional damage!", "crit"); }
        if (r === 1) { G.heal(15); log("📱 A cute dog video. +15 HP.", "good"); }
        if (r === 2) { G.hurt(6, "doomscrolling"); log("📱 Bad news. Terrible news. -6 HP.", "bad"); }
        if (r === 3) { cb.e.stun = 1; log("📱 You show her a meme. She's laughing too hard to fight. Stunned!", "good"); }
        if (r === 4) { G.gainVibes(6); log("📱 A motivational quote. It's dumb. It works. +6 Vibes.", "good"); }
        if (r === 5) { G.gainGold(15); log("📱 You sell an old NFT. Somehow someone paid 15 gold.", "good"); }
        break;
      }
      case "mainchar":
        cb.mainchar = 3;
        log("🌟 Dramatic music starts. Slow motion. Your next 3 hits are all crits.", "good");
        break;
      case "uno":
        cb.reflect = true;
        log("🔄 You hold up an Uno Reverse card. Her next attack bounces back.", "good");
        break;
      case "mom": {
        const d = 25 + p.level * 5;
        e.hp -= d;
        G.ui.hitEnemy();
        G.ui.float("MOM " + d, "crit", true);
        log("📞 You call your mom. She yells at **" + e.name + "** for 4 minutes straight. " + d + " damage. Then she asks when you're getting married.", "crit");
        G.addEffect("sad", 6);
        break;
      }
    }
    return true;
  };

  C.itemDamage = function (n, txt) {
    const e = C.enemy();
    if (!e) return;
    e.hp -= n;
    G.ui.hitEnemy();
    G.ui.float("-" + n, "crit", true);
    G.audio.play("crit");
    log(txt + " " + n + " damage!", "crit");
  };

  C.enemyTurn = function () {
    const S = G.S, cb = S.cb, e = C.enemy(), p = S.p;
    if (S.mode !== "combat" || !e || e.hp <= 0) return;
    const sp = G.SPECIES[e.sp];
    for (const k of ["buff", "def", "ratio"]) if (cb.e[k] && k !== "ratio") { cb.e[k]--; }
    if (cb.p.blind) cb.p.blind--;
    if (cb.p.weak) cb.p.weak--;
    if (cb.p.confuse) cb.p.confuse--;
    if (cb.e.stun) { cb.e.stun--; log("💫 **" + e.name + "** is stunned and can't move!", "good"); return; }
    if (cb.e.confuse) {
      cb.e.confuse--;
      if (R.chance(0.5)) {
        const d = Math.max(1, Math.round(e.atk * 0.6));
        e.hp -= d;
        G.ui.hitEnemy();
        log("😵 **" + e.name + "** is confused and bonks herself for " + d + "!", "good");
        if (e.hp <= 0) C.end("win");
        return;
      }
    }
    if (G.compPerk() === "scare" && R.chance(0.15)) { log("💞 " + S.comp.name + " screams. " + e.name + " is too scared to attack.", "comp"); return; }
    if (e.aff >= 60 && R.chance(0.3)) { log("💗 **" + e.name + "** hesitates… she's blushing too hard to attack.", "flirt"); return; }
    if (e.kind === "monster" && e.hp < e.maxHp * 0.22 && R.chance(0.15)) {
      log("**" + e.name + "** yeets herself out of the fight. “This isn't worth it!”", "");
      G.gainXP(Math.round(sp.xp * 0.5));
      C.end("enemyfled");
      return;
    }
    const mv = R.pick(sp.moves);
    log("**" + e.name + "** uses **" + mv.n + "**!", "eatk");
    if (mv.p > 0) {
      const hits = mv.fx === "multi" ? R.int(2, 3) : 1;
      for (let i = 0; i < hits; i++) {
        if (G.compPerk() === "dodge" && R.chance(0.15)) { log("💞 " + S.comp.name + " pulls you out of the way. Dodged!", "comp"); continue; }
        let dmg = e.atk * mv.p * R.range(0.85, 1.15) * (cb.e.buff ? 1.3 : 1) - G.stat("def") * 0.6;
        dmg = Math.max(1, Math.round(dmg));
        if (cb.reflect) {
          cb.reflect = false;
          e.hp -= dmg * 2;
          G.ui.hitEnemy();
          log("🔄 UNO REVERSE! She takes " + dmg * 2 + " of her own damage!", "crit");
          if (e.hp <= 0) { C.end("win"); return; }
          continue;
        }
        if (cb.defend) dmg = Math.ceil(dmg / 2);
        if (G.compPerk() === "absorb") dmg = Math.max(0, dmg - 2);
        if (p.hp - dmg <= 0 && G.stat("plot") && !cb.plotUsed) {
          cb.plotUsed = true;
          dmg = Math.max(0, p.hp - 1);
          log("📖 PLOT ARMOR! You survive with 1 HP. You're the main character, after all.", "crit");
        }
        if (dmg > 0) {
          log("You take " + dmg + " damage." + (cb.defend ? " (Blocked half.)" : ""), "dmg");
          G.hurt(dmg, "defeated by " + e.name + "'s " + mv.n);
        }
        if (S.mode !== "combat") return;
        if (mv.fx === "drain") { const hl = Math.round(dmg * 0.6); e.hp = Math.min(e.maxHp, e.hp + hl); log("She drains " + hl + " HP from you. Rude.", "bad"); }
      }
    }
    if (S.mode !== "combat") return;
    applyFx(mv.fx, e);
  };

  function applyFx(fx, e) {
    const S = G.S, cb = S.cb, p = S.p;
    switch (fx) {
      case "poison": if (R.chance(0.6)) G.addEffect("poison", 4); break;
      case "burn": if (R.chance(0.5)) { G.addEffect("poison", 3); log("🔥 You're on fire! Stop, drop and roll! (Burning)", "bad"); } break;
      case "stun":
        if (G.stat("nostun")) { log("🧘 You're too unbothered to be stunned.", "good"); break; }
        if (R.chance(0.55)) { cb.p.stun = 1; log("💫 You're stunned!", "bad"); }
        break;
      case "blind": cb.p.blind = 2; log("🙈 You can't see! Your attacks might miss.", "bad"); break;
      case "confuse": cb.p.confuse = 2; log("😵 You're confused. You might hit yourself.", "bad"); break;
      case "debuff": cb.p.weak = 2; log("📉 Your confidence drops. Your attacks are weaker.", "bad"); break;
      case "buff": cb.e.buff = 3; log("💪 She's powered up!", "bad"); break;
      case "buffdef": cb.e.def = 3; log("🛡️ She's tougher now.", "bad"); break;
      case "heal": { const h = Math.round(e.maxHp * 0.25); e.hp = Math.min(e.maxHp, e.hp + h); log("She heals " + h + " HP.", "bad"); break; }
      case "frog": G.addEffect("frog", 6); log("🐸 POOF. You're a frog. Your ATK is 1 now. Ribbit.", "bad"); break;
      case "xpdrain": { const n = Math.min(p.xp, 6 + e.level * 3); p.xp -= n; log("💼 Unpaid internship! You lose " + n + " XP for 'exposure'.", "bad"); break; }
      case "steal": { const n = Math.min(p.gold, 4 + e.level * 2); if (n > 0) { p.gold -= n; e.stolen = (e.stolen || 0) + n; log("💰 She steals " + n + " gold! Beat her to get it back.", "bad"); } break; }
      case "stealItem": {
        const pool = S.inv.filter((i) => !i.noDrop);
        if (pool.length && R.chance(0.6)) {
          const it = R.pick(pool);
          G.removeItem(it);
          e.stolenItems = e.stolenItems || [];
          e.stolenItems.push(it);
          log("🪶 She snatches your **" + G.itemName(it) + "**! Beat her to get it back.", "bad");
        }
        break;
      }
    }
  }

  /* End the fight. result: win, smitten, fled, bribed, spared, enemyfled, vanish */
  C.end = function (result, msg) {
    const S = G.S, e = C.enemy(), p = S.p;
    const t = G.curTile();
    S.mode = "explore";
    S.cb = null;
    if (msg) log(msg, "");
    if (!e) { G.ui.render(); return; }
    const sp = G.SPECIES[e.sp];
    const kind = t.c ? t.c.kind : "monster";
    if (e.stolen && result !== "win") e.stolen = e.stolen; // she keeps it
    if (result === "win") {
      e.hp = 0;
      S.stats.kills++;
      const xp = Math.round(sp.xp * Math.pow(e.level, 0.85) * (e.elite ? 2 : 1));
      let gold = R.int(sp.gold[0], sp.gold[1]) + e.level * 2;
      if (e.elite) gold *= 2;
      if (G.compPerk() === "gold") gold = Math.round(gold * 1.4);
      log("🏆 You defeated **" + e.name + "**! +" + xp + " XP, +" + gold + " gold.", "win");
      G.ui.setMood("dizzy");
      G.gainGold(gold + (e.stolen || 0));
      if (e.stolen) log("You get your " + e.stolen + " stolen gold back.", "good");
      (e.stolenItems || []).forEach((it) => G.addItem(it, true));
      if ((e.stolenItems || []).length) log("You get your stolen stuff back.", "good");
      if (R.chance(e.elite ? 1 : 0.55)) G.addItem(G.rollItem({ boost: e.elite, level: e.level }));
      if (G.compPerk() === "heal") { const h = G.heal(Math.round(G.maxHp() * 0.15)); if (h) log("💞 " + S.comp.name + " patches you up. +" + h + " HP.", "comp"); }
      if (kind === "boss") { G.gainXP(xp); log("👑 **Queen Malvina** falls! “Ugh. FINE. Take the stupid Spork.”", "boss"); G.victory("fight"); G.ui.render(); return; }
      if (kind === "landlady") {
        G.gainXP(xp);
        S.flags.rentFree = true;
        S.flags.rentPending = false;
        log("🏠 You defeated your landlady. Capitalism trembles. You never have to pay rent again!", "r-legendary");
        G.giveItem("landlady_key");
        t.c = t.c.prev || null;
        G.ui.render();
        return;
      }
      if (e.level >= 2 && G.fragChance(0.06)) G.gainFragment();
      G.gainXP(xp);
      G.clearTile();
    } else if (result === "smitten") {
      e.mood = "smitten";
      e.hp = Math.max(1, e.hp);
      S.stats.smitten++;
      G.ui.render();
      setTimeout(() => G.social.smitten(e), 350);
      return;
    } else if (result === "fled") {
      if (kind === "landlady") { G.social.evict(); t.c = t.c.prev || null; G.ui.render(); return; }
      const dirs = Object.keys(G.DIRS);
      const d = G.DIRS[R.pick(dirs)];
      p.x += d[0];
      p.y += d[1];
      G.enterTile();
    } else if (result === "bribed" || result === "enemyfled") {
      G.clearTile();
    } else if (result === "spared") {
      e.mood = "neutral";
      if (kind === "landlady") { S.rentDue = G.day() + 1; S.flags.rentPending = false; t.c = t.c.prev || null; }
    }
    G.ui.render();
    G.saveGame();
  };
})(window.G);
