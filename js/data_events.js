/* =========================================================
   RIZZ QUEST — data_events.js
   Random events. Each event has text, art and choices.
   A choice returns the result text shown to the player.
   Helpers (G.gainGold, G.hurt, G.giveItem ...) live in game.js.
   ========================================================= */
(function (G) {
  "use strict";
  const R = G.R;
  const P = () => G.S.p;

  G.EVENTS = [
    {
      id: "toaster", w: 6, art: "toaster",
      t: "A flying toaster flies through the air. It is majestic. It is chrome. It is making toast.",
      ch: [
        { t: "Wave at it", f: () => { if (R.chance(0.5)) { G.giveItem("bread"); return "The toaster waves back with a little wing. A slice of toast lands in your hand. Blessed."; } G.addEffect("blessed", 15); return "The toaster honks. You feel blessed by breakfast."; } },
        { t: "Try to catch it", f: () => {
          const roll = R.f() + G.stat("luck") * 0.01;
          if (roll > 0.93) { G.giveItem("toaster_cannon"); return "You catch it! It transforms in your hands into the legendary TOASTER CANNON."; }
          if (roll > 0.55) { G.giveItem("toaster_bomb"); return "You catch it! It's a little stunned. You put it in your bag. It's a weapon now."; }
          G.hurt(5, "burned by a flying toaster"); return "It's hot. VERY hot. You burn your hands. -5 HP. The toaster flies away, laughing.";
        } },
        { t: "Throw bread at it", f: () => { if (G.takeItemByTag("bread")) { G.gainXP(15); return "You throw bread. The toaster catches it, toasts it, and throws it back. You've made a friend. +15 XP."; } return "You have no bread. You throw a rock instead. The toaster is offended and leaves."; } },
        { t: "Ignore it", f: () => "Not your business. Toasters gotta fly." },
      ],
    },
    {
      id: "toaster_swarm", w: 1.2, art: "toaster", minTurn: 40,
      t: "Not one. Not two. A SWARM of flying toasters crosses the sky. They're migrating south for the winter.",
      ch: [
        { t: "Salute them", f: () => { G.addEffect("mainchar", 12); return "Ten thousand toasters salute you back. You feel like the main character."; } },
        { t: "Hold out a slice of bread", f: () => { G.giveItem("bread"); G.giveItem("bread"); return "Two toasters swoop down and toast it perfectly. Then drop two more slices. Toaster economics."; } },
      ],
    },
    {
      id: "bard_wonderwall", w: 4, art: "emoji:🪕",
      t: "A bard sits on a rock playing Wonderwall on a lute. She's on her 40th loop.",
      ch: [
        { t: "Request another song", f: () => "She nods, smiles, and plays Wonderwall again." },
        { t: "Tip her 5 gold", f: () => { if (!G.spend(5)) return "You don't have 5 gold. She keeps playing out of pity."; G.addEffect("courage", 12); G.gainVibes(3); return "She winks and plays a bop. +3 Vibes. You feel brave."; } },
        { t: "Steal her lute", f: () => { if (R.chance(0.35 + G.stat("luck") * 0.02)) { G.giveItem("chainsaw_lute"); return "You grab it and run. It's a CHAINSAW lute?! Why was she playing Wonderwall on THIS?"; } G.hurt(8, "bonked by a bard"); return "She bonks you with it. -8 HP. Then plays Wonderwall over your body."; } },
      ],
    },
    {
      id: "frogs", w: 3, art: "emoji:🐸",
      t: "It's raining frogs. Again. One of them lands on your head and says “kiss me”.",
      ch: [
        { t: "Kiss the frog", f: () => {
          if (R.chance(0.5)) { G.gainGold(60); G.gainXP(20); return "POOF! She turns into a frog princess! “Finally!! Thank you!!” She gives you 60 gold and hops away into the sunset. +20 XP."; }
          G.addEffect("frog", 10); return "POOF! YOU turn into a frog. She was a regular frog. Ribbit. (You're a frog for a while. ATK is now 1.)";
        } },
        { t: "Put it down gently", f: () => { G.addEffect("blessed", 10); return "The frog bows. Frog karma is real. You feel blessed."; } },
        { t: "Eat it", f: () => { G.heal(8); G.addEffect("ick", 15); return "You eat the frog. +8 HP. Everyone who saw that now has the ick for you."; } },
      ],
    },
    {
      id: "popup_ad", w: 3, art: "emoji:📢",
      t: "A giant pop-up ad appears in the sky: “HOT SINGLE GOBLINS IN YOUR AREA!!” There's a tiny X in the corner.",
      ch: [
        { t: "Click the ad", f: () => { G.spawnHere("goblin", R.pick(["friendly", "hostile"])); return "A goblin appears. “You clicked? Ew. But hi.” (She's right here.)"; } },
        { t: "Click the X", f: () => { if (R.chance(0.5)) return "You click the X. The ad closes. You feel powerful."; G.spawnHere("goblin", "hostile"); return "The X moves. You miss and click the ad. A goblin appears. She's angry you tried to close her."; } },
      ],
    },
    {
      id: "vending", w: 4, art: "vending",
      t: "A vending machine stands in the middle of nowhere. It hums. A sign says “10 GOLD. NO REFUNDS. NO EXCEPTIONS. NO MERCY.”",
      ch: [
        { t: "Insert 10 gold", f: () => {
          if (!G.spend(10)) return "You don't have 10 gold. The vending machine laughs at you. Mechanically.";
          if (R.chance(0.3)) return "The machine eats your gold. It burps. Nothing comes out. Classic.";
          const it = G.rollItem({ minRarity: "common" }); G.addItem(it); return "Clunk! Out comes: **" + G.itemName(it) + "**.";
        } },
        { t: "Shake it", f: () => { if (R.chance(0.3)) { const it = G.rollItem({}); G.addItem(it); return "Something falls out! **" + G.itemName(it) + "**. Crime pays."; } G.hurt(10, "crushed by a vending machine"); return "It falls on you. -10 HP. Vending machines are the deadliest monster."; } },
        { t: "Walk away", f: () => "You walk away. The vending machine watches you go. It will remember." },
      ],
    },
    {
      id: "mercury", w: 2.5, art: "emoji:☿️",
      t: "You feel a sudden wave of bad luck. A witch nearby yells: “MERCURY IS IN RETROGRADE!”",
      f: () => { G.addEffect("mercury", 25); return "Everything is going wrong and it's not your fault. Astrologically. (-3 Luck for a while.)"; },
    },
    {
      id: "tax_witch", w: 2.5, art: "emoji:🧾", minTurn: 15,
      t: "A witch with a clipboard and glasses appears. “Hello. I'm from the Royal Tax Coven. You owe taxes on all those monsters you flirted with.”",
      ch: [
        { t: "Pay 15% of your gold", f: () => { const n = Math.ceil(P().gold * 0.15); G.spend(n); return "You pay " + n + " gold. She stamps your forehead. 'PAID'. It doesn't come off."; } },
        { t: "Argue (Rizz check)", f: () => { if (R.f() * 20 < G.stat("rizz") + 4) { G.gainGold(20); return "You argue so well she gives YOU a tax refund. 20 gold!"; } const n = Math.ceil(P().gold * 0.3); G.spend(n); return "She adds a penalty. You lose " + n + " gold. Never argue with a tax witch."; } },
        { t: "Run", f: () => { if (R.chance(0.5)) return "You escape. Tax evasion is a lifestyle now."; G.hurt(6, "audited to death"); return "She throws her clipboard at you. -6 HP. 'We'll be in touch.'"; } },
      ],
    },
    {
      id: "pigeon", w: 3, art: "emoji:🐦",
      t: "A pigeon swoops down and steals something from your bag!",
      f: () => {
        const it = G.loseRandomItem();
        if (!it) return "It finds nothing worth stealing and leaves a 'review'. On your shoulder.";
        G.S.flags.pigeon = it;
        return "It took your **" + G.itemName(it) + "**! It's sitting on a branch, looking smug.";
      },
      ch: [
        { t: "Chase it", f: () => {
          const it = G.S.flags.pigeon; G.S.flags.pigeon = null;
          if (!it) return "There was nothing to chase. The pigeon wins anyway.";
          if (R.chance(0.45 + G.stat("luck") * 0.03)) { G.addItem(it); const b = G.rollItem({}); G.addItem(b); return "You catch it! You get your stuff back AND it drops a **" + G.itemName(b) + "**. Pigeon tax."; }
          return "You trip. The pigeon flies away with your " + G.itemName(it) + ". You will think about this pigeon forever.";
        } },
        { t: "Let it go", f: () => { G.S.flags.pigeon = null; G.addEffect("blessed", 8); return "You let it go. It's free now. Like your " + "stuff. You feel weirdly at peace."; } },
      ],
    },
    {
      id: "lego", w: 2.5, art: "emoji:🧱",
      t: "You step on a lego. In the middle of the wilderness. Who put this here.",
      f: () => { G.hurt(4, "stepped on a lego"); return "Pain beyond comprehension. -4 HP. You scream a scream that echoes across three biomes."; },
    },
    {
      id: "wifi", w: 3, art: "emoji:📶",
      t: "Your phone buzzes. FREE WI-FI! Network name: 'Definitely_Not_A_Mimic'.",
      ch: [
        { t: "Connect", f: () => {
          if (R.chance(0.25)) { G.spawnHere("mimic", "hostile"); return "It WAS a mimic. She's very mad you believed her."; }
          G.revealMap(5); G.advanceTime(2); G.gainVibes(-2); return "You doomscroll for 2 hours. You learn the map around you. -2 Vibes from the news.";
        } },
        { t: "Ignore it", f: () => "You stay offline. You feel like a monk. A very bored monk." },
      ],
    },
    {
      id: "door", w: 3, art: "door",
      t: "A door stands alone in an empty field. No walls. Just a door. It has a 'Welcome' mat.",
      ch: [
        { t: "Open the door", f: () => {
          const r = R.f();
          if (r < 0.25) { const it = G.rollItem({ minRarity: "rare" }); G.addItem(it); return "It's a tiny treasure room! You take **" + G.itemName(it) + "**."; }
          if (r < 0.45) { G.spawnHere("mimic", "hostile"); return "It's a closet. With a mimic in it. She was napping."; }
          if (r < 0.6) return "Behind the door is… another door. And another. You close it. Some mysteries aren't for you.";
          if (r < 0.75) { G.teleportRandom(8); return "You step through and appear somewhere completely different. The door is gone."; }
          if (r < 0.9) { G.gainGold(R.int(20, 50)); return "It's a bathroom. Someone left gold on the sink. Finders keepers."; }
          G.loseRandomItem(); const it = G.rollItem({ minRarity: "epic" }); G.addItem(it); return "Behind the door is the void. It takes something from you. Then gives you **" + G.itemName(it) + "**. Fair trade, says the void.";
        } },
        { t: "Knock", f: () => { if (R.chance(0.5)) { G.gainXP(10); return "A voice says “Who's there?” You say “Me.” It says “Me who?” You don't know. +10 XP for the existential crisis."; } return "Nobody answers. You feel silly. You knocked on a field."; } },
        { t: "Leave it alone", f: () => "You leave. The door opens behind you. You don't look back. Smart." },
      ],
    },
    {
      id: "dog", w: 3, art: "emoji:🐕",
      t: "A dog appears. It is a very good dog. It looks at you with big eyes. It wants pets.",
      ch: [
        { t: "Pet the dog", f: () => { G.heal(12); G.gainVibes(99); G.S.flags.petDogs = (G.S.flags.petDogs || 0) + 1; return "You pet the dog. +12 HP. Full Vibes. This is the best part of the game and everyone knows it."; } },
        { t: "Don't pet the dog", f: () => { P().luck -= 1; return "You don't pet the dog. The dog leaves, confused. The game will remember this. -1 Luck forever."; } },
      ],
    },
    {
      id: "cat", w: 2.5, art: "emoji:🐈",
      t: "A cat sits on a rock. It ignores you completely. It is the boss here.",
      ch: [
        { t: "Pet the cat", f: () => { if (R.chance(0.5)) { G.addEffect("lucky", 12); return "It purrs. You are chosen. +5 Luck for a while."; } G.hurt(3, "scratched by a cat"); return "It scratches you. -3 HP. Then it purrs anyway. Cats."; } },
        { t: "Offer cheese", f: () => { if (G.takeItemByTag("cheese")) { G.giveItem("lucky_dice"); return "The cat accepts. It drops a pair of dice at your feet. Where did a cat get dice?"; } return "You don't have cheese. The cat looks at you with total disappointment."; } },
        { t: "Respect its authority", f: () => { G.gainXP(5); return "You bow to the cat. The cat nods. +5 XP."; } },
      ],
    },
    {
      id: "narrator_forgot", w: 2, art: "emoji:📖",
      t: "The narrator clears their throat. “And then… uh… hold on. I forgot what happens here.”",
      ch: [
        { t: "Make something up", f: () => { const it = G.rollItem({ minRarity: "rare" }); G.addItem(it); return "You say “And then the hero found a cool item.” The narrator shrugs. “Sure.” You get **" + G.itemName(it) + "**."; } },
        { t: "Wait patiently", f: () => { G.advanceTime(1); G.gainXP(12); return "The narrator finds the script. “Ah. Nothing happens. Thank you for waiting.” +12 XP for patience."; } },
      ],
    },
    {
      id: "chain_letter", w: 2, art: "emoji:✉️",
      t: "A letter blows into your face. It reads: “Forward this to 5 monsters or you'll have BAD LUCK FOREVER.”",
      ch: [
        { t: "Keep it", f: () => { G.giveItem("chain_letter"); return "You put it in your bag. Gift it to someone soon. Or else."; } },
        { t: "Tear it up", f: () => { if (R.chance(0.5)) return "You tear it up. Nothing happens. Maybe it was fake. Maybe."; G.addEffect("mercury", 20); return "You tear it up. The sky darkens. A crow says 'oops'. Bad luck for a while."; } },
      ],
    },
    {
      id: "danceoff", w: 2.5, art: "emoji:🕺",
      t: "Music starts playing from nowhere. A crowd forms. A monster girl points at you. DANCE-OFF.",
      ch: [
        { t: "Dance!", f: () => { const sc = G.stat("rizz") + G.stat("luck") + R.int(0, 12); if (sc >= 14) { G.gainGold(30); G.addEffect("viral", 20); return "You hit the griddy. Then the worm. The crowd goes wild. You win 30 gold and go viral!"; } G.addEffect("cringe", 15); return "You do the robot. Badly. Someone films it. You're a meme now. Not the good kind."; } },
        { t: "Walk away", f: () => "You walk away. The crowd boos. A goblin throws a shoe." },
      ],
    },
    {
      id: "quicksand", w: 2, art: "emoji:⏳",
      t: "You step into the Quicksand of Procrastination. You start sinking. You'll get out later. Probably.",
      f: () => { G.advanceTime(4); return "You finally get out after 4 hours of 'just five more minutes'."; },
    },
    {
      id: "well", w: 2.5, art: "well",
      t: "An old wishing well. A sign says “1 gold = 1 wish. Results may vary.”",
      ch: [
        { t: "Toss a gold, wish for riches", f: () => { if (!G.spend(1)) return "You have no gold. You toss a wish in for free. Nothing happens."; if (R.chance(0.3)) { G.gainGold(R.int(15, 45)); return "Gold flies out of the well! Your wish came true!"; } return "Plop. Nothing. The well thanks you for your donation."; } },
        { t: "Toss a gold, wish for love", f: () => { if (!G.spend(1)) return "No gold, no love. That's how it works here apparently."; G.addEffect("courage", 20); return "You feel irresistible. +5 Rizz for a while."; } },
        { t: "Jump in", f: () => { if (R.chance(0.4)) { const it = G.rollItem({ minRarity: "rare" }); G.addItem(it); G.hurt(5, "jumped in a well"); return "You fall in. -5 HP. But at the bottom: **" + G.itemName(it) + "** and 400 coins you can't reach. You climb out."; } G.hurt(10, "jumped in a well"); return "Why. Why did you do that. -10 HP."; } },
      ],
    },
    {
      id: "swordstone", w: 1.5, art: "swordstone",
      t: "A sword sticks out of a stone. A plaque reads: “Only the worthy may pull.” Below it, smaller: “or the strong.”",
      ch: [
        { t: "Pull it", f: () => {
          if (G.stat("atk") >= 12 || R.chance(0.08 + G.stat("luck") * 0.01)) { G.giveItem("excalibro"); return "It slides out! A booming voice says: “YOOO. Bro. You're worthy, bro.” You got EXCALIBRO!"; }
          G.hurt(3, "pulled a muscle on a sword"); return "It doesn't move. You pull a muscle. -3 HP. Come back when you're stronger (12 ATK).";
        } },
        { t: "Read the fine print", f: () => "Tiny text: “Sword is property of the Lady of the Lake LLC. Pulling counts as a 3-year lease.”" },
      ],
      keep: true,
    },
    {
      id: "loot_goblin", w: 2.5, art: "emoji:💰",
      t: "A tiny goblin sprints past you carrying a bag that jingles. It's a LOOT GOBLIN!",
      ch: [
        { t: "Chase her!", f: () => { if (R.chance(0.45 + G.stat("luck") * 0.025)) { const g = R.int(40, 90); G.gainGold(g); const it = G.rollItem({ minRarity: "rare" }); G.addItem(it); return "You tackle her! She drops " + g + " gold and **" + G.itemName(it) + "**, then disappears in a puff of smoke."; } G.hurt(4, "tripped chasing a loot goblin"); return "She trips you and laughs. -4 HP. Loot goblins are FAST."; } },
        { t: "Let her live", f: () => "She's just trying to make a living. You respect the hustle." },
      ],
    },
    {
      id: "gnome_strike", w: 1.5, art: "emoji:🪧",
      t: "A line of garden gnomes holds tiny picket signs. “GNOMES UNION LOCAL 42: ON STRIKE. FAIR WAGES FOR LAWN DECORATION.”",
      ch: [
        { t: "Join the picket line", f: () => { G.advanceTime(2); G.addEffect("blessed", 20); return "You hold a sign for 2 hours. The gnomes win. Solidarity! You feel blessed."; } },
        { t: "Cross the picket line", f: () => { P().luck -= 1; return "You cross. The gnomes stare at you. Forever. -1 Luck permanently. Scab."; } },
        { t: "Donate 10 gold", f: () => { if (!G.spend(10)) return "You have no gold. The gnomes understand. They're also broke."; G.giveItem("clover"); return "The gnomes cheer and give you a four-leaf clover from their strike fund."; } },
      ],
    },
    {
      id: "ground_mushroom", w: 2.5, art: "emoji:🍄",
      t: "A mushroom on the ground. It's glowing. It's whispering 'eat me'. Every instinct says no.",
      ch: [
        { t: "Eat it", f: () => {
          const r = R.f();
          if (r < 0.25) { G.heal(25); return "Delicious! +25 HP. Sometimes your instincts are wrong."; }
          if (r < 0.5) { G.addEffect("poison", 6); return "Bad mushroom. Very bad. You're poisoned."; }
          if (r < 0.75) { G.addEffect("trippy", 20); return "Everything is… so… colorful. Woah. Your hands have hands."; }
          if (r < 0.9) { P().maxVibes += 1; G.gainVibes(99); return "You see the universe. You understand everything. +1 Max Vibes forever."; }
          G.giveItem("extra_life"); return "It's not food. It's a 1-UP! You put it in your bag instead. Good save.";
        } },
        { t: "Leave it", f: () => "You leave it. It says 'coward' quietly." },
      ],
    },
    {
      id: "photobomb", w: 2, art: "emoji:🤳",
      t: "An influencer is filming a video. “Hey besties! Today I'm in the wild!” You're in the background.",
      ch: [
        { t: "Photobomb", f: () => { if (R.chance(0.5)) { G.addEffect("viral", 25); G.gainGold(15); return "You do a peace sign. The video goes viral! +15 gold from a brand deal."; } G.addEffect("cringe", 15); return "You trip during the photobomb. 4 million views. You're the 'fail guy' now."; } },
        { t: "Walk away politely", f: () => "You step out of frame. She mouths 'thank you'. Respect." },
      ],
    },
    {
      id: "library_lich", w: 1.5, art: "emoji:📚", minTurn: 10,
      t: "A lich librarian appears. “You checked out 'Dragons For Dummies' in 2014. The late fee is now 20 gold.”",
      ch: [
        { t: "Pay 20 gold", f: () => { if (!G.spend(20)) { G.hurt(5, "shushed to death"); return "You can't pay. She shushes you so hard it does 5 damage."; } G.giveItem("romance_novel"); return "She smiles. “Thank you. Here, take a book. Return it this time.”"; } },
        { t: "“I never took that book”", f: () => { G.spawnHere("lich", "hostile"); return "“LIAR.” She's ready to fight about it."; } },
      ],
    },
    {
      id: "duck", w: 2.5, art: "emoji:🦆",
      t: "A rubber duck sits on a stump. It stares at you. You feel the urge to explain your problems to it.",
      ch: [
        { t: "Explain your problems", f: () => { G.gainVibes(5); G.gainXP(8); return "You talk to the duck for 10 minutes. You figure everything out. +5 Vibes, +8 XP."; } },
        { t: "Take the duck", f: () => { const it = G.makeItem("rock"); G.applyMat(it, "duck"); G.addItem(it); G.audio.play("squeak"); return "Squeak. You have a duck now."; } },
      ],
    },
    {
      id: "free_sample", w: 2.5, art: "emoji:🧁",
      t: "A nice old witch has a free sample table. “Free samples, dearie! Just one!”",
      f: () => { const pool = ["cookie", "cheese_wedge", "pizza", "chocolate", "bubble_tea", "latte", "gas_sushi"]; const id = R.pick(pool); G.giveItem(id); return "You take one. She smiles. You definitely took two. She saw."; },
    },
    {
      id: "meteor", w: 1.5, art: "emoji:☄️",
      t: "A tiny meteor crashes next to you. It's still warm. It's about the size of a pea.",
      f: () => { G.giveItem("space_rock"); return "You pick it up. It's a Space Rock! Lucky you. Literally."; },
    },
    {
      id: "portal", w: 1.8, art: "portal",
      t: "A swirling purple portal opens. A voice from inside says: “Hey. Come here. Trust me.”",
      ch: [
        { t: "Jump in", f: () => { G.teleportRandom(14); return "WHOOOSH. You're somewhere else now. Far away. The voice says 'lol'."; } },
        { t: "Throw a rock in", f: () => { if (G.takeItemByTag("rock")) { G.gainGold(25); return "You throw a rock in. 25 gold flies out. Portal economics."; } return "You don't have a rock. Seriously? Goblins have like 40."; } },
        { t: "No thanks", f: () => "The portal closes. “Your loss, bestie.”" },
      ],
    },
    {
      id: "ex", w: 2, art: "emoji:💔",
      t: "Your ex appears on the horizon. She's on a horse. Doing better than you. She waves.",
      ch: [
        { t: "Wave back confidently", f: () => { if (R.f() * 20 < G.stat("rizz") + 3) { G.addEffect("glowup", 20); return "You wave like you're thriving. She looks shocked. You ARE thriving. Glow up!"; } G.addEffect("sad", 15); return "You wave. Your arm gets stuck. You wave for 30 seconds. Big sad."; } },
        { t: "Hide behind a tree", f: () => { G.advanceTime(1); return "You hide for an hour. She was gone in 5 minutes. You stayed for 55 more. Just in case."; } },
      ],
    },
    {
      id: "gacha", w: 2.5, art: "gacha",
      t: "A shiny gacha machine! “1 PULL = 15 GOLD. LEGENDARY RATE: 0.6%!!” Bright lights. Fun sounds. Dangerous.",
      ch: [
        { t: "Pull! (15 gold)", f: () => {
          if (!G.spend(15)) return "Not enough gold. The machine plays a sad trombone.";
          const it = G.rollItem({ gacha: true }); G.addItem(it);
          G.S.flags.gacha = (G.S.flags.gacha || 0) + 1;
          return "✨ The capsule opens! ✨ **" + G.itemName(it) + "** (" + G.RARITY[it.rarity].n + ")! " + (G.S.flags.gacha > 3 ? "Maybe one more pull? No. Yes? No." : "");
        }, again: true },
        { t: "Walk away (hard)", f: () => "You walk away. Your hand shakes. You're stronger than the machine. Today." },
      ],
      keep: true,
    },
    {
      id: "shopping_cart", w: 2, art: "emoji:🛒",
      t: "An abandoned shopping cart. One wheel is broken. It squeaks in the wind.",
      ch: [
        { t: "Ride it", f: () => { G.teleportRandom(3); return "You ride the cart downhill at 40 km/h. You end up somewhere else. Wheee."; } },
        { t: "Search it", f: () => { const it = G.rollItem({ maxRarity: "common" }); G.addItem(it); return "Inside: **" + G.itemName(it) + "** and a receipt for 40 cans of beans."; } },
      ],
    },
    {
      id: "bubble_tea_stand", w: 2, art: "emoji:🧋",
      t: "A bubble tea stand, run by a sleepy slime. “Welcome… blorp… 6 gold…”",
      ch: [
        { t: "Buy bubble tea (6 gold)", f: () => { if (!G.spend(6)) return "Not enough gold. The slime gives you a free tapioca ball. Just one."; G.heal(15); G.gainVibes(5); return "Brown sugar milk tea with extra boba. +15 HP. +5 Vibes. Perfect."; } },
        { t: "Ask for the secret menu", f: () => { G.addEffect("jitter", 10); return "The slime blends coffee, energy drink and tea. You're vibrating. Jittery for a while."; } },
      ],
    },
    {
      id: "doomscroll", w: 2, art: "emoji:📱",
      t: "You check your phone. Bad news. Bad news. A cat video. Bad news.",
      f: () => { G.gainVibes(-2); if (R.chance(0.3)) { G.gainXP(5); return "The cat video was really good though. -2 Vibes, +5 XP."; } return "-2 Vibes. You should touch grass."; },
    },
    {
      id: "wedding", w: 1.5, art: "emoji:💒",
      t: "A goblin wedding is happening! The bride waves at you. “Join us! Free food!”",
      ch: [
        { t: "Attend the wedding", f: () => { G.heal(20); if (R.chance(0.4)) { G.giveItem("flowers"); G.addEffect("courage", 20); return "You eat. You dance. You CATCH THE BOUQUET. +20 HP. +Rizz for a while. Everyone looks at you."; } G.giveItem("cookie"); return "You eat everything. +20 HP. You take some cake home."; } },
        { t: "Object!", f: () => { G.spawnHere("goblin", "hostile"); return "Everyone stares. The bride's sister jumps at you. You deserved this."; } },
      ],
    },
    {
      id: "hot_take", w: 2, art: "emoji:🌶️",
      t: "A stranger shouts: “PINEAPPLE BELONGS ON PIZZA!” Everyone turns to look at you. You must choose a side.",
      ch: [
        { t: "Agree", f: () => { G.addEffect(R.chance(0.5) ? "viral" : "cringe", 12); return "Half the crowd cheers. Half boos. The internet is split. So are you."; } },
        { t: "Disagree", f: () => { G.addEffect(R.chance(0.5) ? "viral" : "cringe", 12); return "Half the crowd cheers. Half boos. Same as the other choice. It's always like this."; } },
        { t: "“Cereal is a soup.”", f: () => { G.gainXP(20); return "Total silence. Then chaos. Riots start. You walk away during the confusion. +20 XP."; } },
      ],
    },
    {
      id: "cursed_ring", w: 2, art: "emoji:💍",
      t: "Something sparkles on the ground. A ring! It's beautiful. It's humming. It's definitely fine.",
      ch: [
        { t: "Put it on immediately", f: () => {
          const ids = ["uwu_amulet", "vowel_ring", "comic_pendant", "night_shades", "lag_stone", "chaos_dice", "notif_amulet", "kazoo", "mirror_compass", "audiobook", "hiccup_charm", "sad_glasses"];
          if (R.chance(0.2)) { G.giveItem("regen_ring"); return "It's a Ring of Regeneration! Not cursed! Your instincts were good for once."; }
          const it = G.makeItem(R.pick(ids)); G.addItem(it, true); G.forceEquip(it);
          return "You put it on. It's **" + G.itemName(it) + "**. It's cursed. Of course it's cursed. You can't take it off.";
        } },
        { t: "Put it in your bag", f: () => { const it = G.rollItem({ rarity: R.chance(0.6) ? "cursed" : "rare", type: "trinket" }); G.addItem(it); return "You pocket it: **" + G.itemName(it) + "**. Smart. Don't wear unknown rings."; } },
        { t: "Leave it", f: () => "You leave it. Your future self thanks you." },
      ],
    },
    {
      id: "sock", w: 1.5, art: "emoji:🧦",
      t: "A single sock on a branch. It's waving in the wind like a flag. A lonely flag.",
      f: () => { if (G.findItem((i) => i.id === "sock")) { G.takeItemById("sock"); G.gainXP(30); G.giveItem("rabbit_foot"); return "IT'S THE PARTNER OF YOUR LONELY SOCK! They reunite. They're happy. You get +30 XP and a lucky charm for your kindness."; } G.giveItem("sock"); return "You take the lonely sock. Its partner is out there. Somewhere."; },
    },
    {
      id: "mystery_box_drop", w: 1.5, art: "emoji:📦",
      t: "A box falls from the sky. It's ticking.",
      ch: [
        { t: "Pick it up", f: () => { G.giveItem("ticking_box"); return "It goes in your bag. It's still ticking. This is fine."; } },
        { t: "Run", f: () => { if (R.chance(0.5)) { G.hurt(6, "exploding sky box"); return "It explodes. -6 HP. Confetti everywhere. It was a party bomb."; } return "Nothing happens. You ran for nothing. Embarrassing."; } },
      ],
    },
    {
      id: "egg", w: 1, art: "emoji:🥚", minTurn: 20,
      t: "A big warm egg sits alone in a nest of gold coins. It wiggles.",
      ch: [
        { t: "Take the egg", f: () => { G.giveItem("dragon_egg"); return "You take the egg. It's warm and wiggly. Something will hatch… eventually."; } },
        { t: "Take the gold", f: () => { G.gainGold(R.int(20, 40)); G.spawnHere("dragon", "hostile"); return "You grab the gold. A very big mom appears. She's not happy."; } },
        { t: "Leave it", f: () => "You leave. Somewhere, a dragon mom nods at you with respect." },
      ],
    },
    {
      id: "kevin", w: 1.2, art: "emoji:🪨", unique: "kevin",
      t: "A small rock with googly eyes sits on the path. It looks up at you. A tag says: 'My name is Kevin. Please take care of me.'",
      ch: [
        { t: "Adopt Kevin", f: () => { G.giveItem("kevin"); return "Kevin is in your bag now. Kevin is family. You can never leave Kevin."; } },
        { t: "Leave Kevin", f: () => { G.addEffect("sad", 15); return "You leave Kevin. Kevin's googly eyes follow you. You feel terrible."; } },
      ],
    },
    {
      id: "emails", w: 1.2, art: "emoji:📧", unique: "emails",
      t: "A ghost mail carrier hands you a scroll. “You have 1,847 unread emails.”",
      f: () => { G.giveItem("emails"); return "It goes in your bag. You will never read them. They will hurt you anyway."; },
    },
    {
      id: "puddle", w: 1.5, art: "emoji:💧",
      t: "You step in a puddle. A deep one. Your socks are wet.",
      f: () => { if (!G.findItem((i) => i.id === "wet_socks")) { G.giveItem("wet_socks"); return "Wet socks. The worst status effect. It's in your bag now, somehow."; } return "Your socks were already wet. Now they're WETTER."; },
    },
    {
      id: "crab", w: 1.5, art: "emoji:🦀",
      t: "A crab climbs into your bag. It's angry. It's not leaving.",
      f: () => { G.giveItem("angry_crab"); return "His name is Pinchy now. He pinches. You can drop him. He will be sad."; },
    },
    {
      id: "anvil", w: 1, art: "emoji:🔩",
      t: "A ghost grandma floats up. “Sweetie, I want you to have this.” She gives you an anvil. It weighs 90 kg.",
      f: () => { G.giveItem("anvil"); return "You can't say no to grandma. Running away will be harder now."; },
    },
    {
      id: "free_hug", w: 2, art: "emoji:🤗",
      t: "A sign says 'FREE HUGS'. Behind it is a cactus girl. Or a regular cactus. Hard to tell.",
      ch: [
        { t: "Get a hug", f: () => { if (R.chance(0.5)) { G.heal(15); G.gainVibes(4); return "It's a real girl! The best hug of your life. +15 HP, +4 Vibes."; } G.hurt(6, "hugged a cactus"); return "It was a cactus. -6 HP. You still feel kind of loved?"; } },
        { t: "Walk past", f: () => "You walk past. The cactus waves sadly." },
      ],
    },
    {
      id: "spoon_bend", w: 1.2, art: "emoji:🥄",
      t: "A psychic fairy offers to read your mind for free. “You're thinking about… food. And rent.”",
      f: () => { G.gainXP(8); return "She's right. She's always right. +8 XP from being seen."; },
    },
    {
      id: "rent_reminder", w: 1, art: "emoji:🏠",
      t: "A carrier pigeon lands on your shoulder with a note from your landlady: “Rent is due soon~ ❤️🔥”",
      f: () => { const d = G.S.rentDue - G.day(); return d > 0 ? "Rent due in " + G.plural(d, "day") + ". Amount: " + G.S.rentAmt + " gold. The pigeon waits for a tip. You give it a crumb." : "The pigeon looks at you with pity."; },
    },
    {
      id: "sentient_cloud", w: 1.5, art: "emoji:☁️",
      t: "A small cloud follows you. It's raining only on you. It looks sorry about it.",
      ch: [
        { t: "Hug the cloud", f: () => { G.addEffect("hydrated", 20); return "The cloud stops raining and purrs. Clouds can purr? You're hydrated now."; } },
        { t: "Yell at the cloud", f: () => { G.addEffect("sad", 10); return "The cloud cries harder. Now it's a storm. You feel bad."; } },
      ],
    },
    /* ================= ROMANCE EVENTS ================= */
    {
      id: "speed_dating", w: 2.2, art: "emoji:⏱️",
      t: "A fairy with a stopwatch runs a SPEED DATING booth in the middle of nowhere. “Three girls! Sixty seconds each! Pick your favorite! GO GO GO!”",
      chf: () => {
        const p = P(), lvl = G.levelAt(p.x, p.y);
        const girls = [0, 1, 2].map(() => G.makeChar(G.pickSpecies(G.curTile().b, lvl), { kind: "monster", level: lvl, mood: "friendly", aff: 40 }));
        return girls.map((c) => ({
          t: c.name + " the " + G.SPECIES[c.sp].n + " · " + G.persOf(c).i + " " + G.persOf(c).n,
          f: () => { G.curTile().c = { kind: "monster", char: c }; return "**" + c.name + "** says: " + G.social.say(c, R.pick(G.persOf(c).pre)) + " She's waiting right here. (40% affection already.)"; },
        })).concat([{ t: "Run away", f: () => "You panic and run. The fairy blows a whistle at you. Rude." }]);
      },
    },
    {
      id: "dating_app", w: 2, art: "emoji:📱",
      t: "Your phone buzzes. “It's a MATCH!” The profile says she's… 0.0 squares away.",
      chf: () => {
        const p = P(), lvl = G.levelAt(p.x, p.y);
        const c = G.makeChar(G.pickSpecies(G.curTile().b, lvl), { kind: "monster", level: lvl, mood: "friendly", aff: 30 });
        const pr = c.prof;
        return [
          { t: "💚 Swipe right on " + c.name + " (" + G.SPECIES[c.sp].n + ", " + pr.age + ")", f: () => { G.curTile().c = { kind: "monster", char: c }; return "**" + c.name + "** steps out from behind a tree. “Hi. I was literally right here.” Looking for: “" + pr.looking + "”. Red flag: “" + pr.red + "”. She's here now."; } },
          { t: "⭐ Super like (3 Vibes)", f: () => { if (P().vibes < 3) return "Not enough Vibes to super like. The app shames you publicly."; G.gainVibes(-3); c.aff = 55; G.curTile().c = { kind: "monster", char: c }; return "**" + c.name + "** sprints over. “A SUPER LIKE? For ME?” (55% affection.)"; } },
          { t: "❌ Swipe left", f: () => "You swipe left. Somewhere nearby, someone gasps. Then swipes left on you. Mutual." },
        ];
      },
    },
    {
      id: "love_letter_found", w: 2, art: "emoji:💌",
      t: "A pink envelope sits on the path. It has your name on it. In glitter pen.",
      ch: [
        { t: "Open it", f: () => {
          const ro = G.S.romance;
          G.giveItem("love_letter");
          G.gainVibes(5);
          if (ro && ro.admirers.length) { const a = R.pick(ro.admirers); return "It's from **" + a.name + "**! “I think about you a normal amount (constantly).” +5 Vibes."; }
          return "It's from a secret admirer. It just says “hi :)” and has a doodle of you. It's flattering. +5 Vibes.";
        } },
        { t: "Leave it (could be a trap)", f: () => "You leave it. A goblin picks it up and reads it out loud. It was very romantic. Missed opportunity." },
      ],
    },
    {
      id: "matchmaker", w: 1.8, art: "emoji:💘",
      t: "Cupid's Intern (a sleepy fairy with a tiny bow) offers matchmaking. “15 gold and I'll find you someone. No refunds. I'm unpaid.”",
      ch: [
        { t: "Pay 15 gold", f: () => {
          if (!G.spend(15)) return "You can't afford love. Classic.";
          const p = P();
          const c = G.spawnHere(G.pickSpecies(G.curTile().b, G.levelAt(p.x, p.y)), "friendly");
          c.aff = 50;
          return "She shoots an arrow. It hits **" + c.name + "** the " + G.SPECIES[c.sp].n + ", who was just walking by. She's already blushing. (50% affection.)";
        } },
        { t: "“I'm fine being single”", f: () => { G.addEffect("glowup", 15); return "Self-love! Cupid's Intern respects it. You glow up a little."; } },
      ],
    },
    {
      id: "kiss_cam", w: 1.6, art: "emoji:🎥",
      t: "A floating KISS CAM appears. It spotlights you… and a monster girl in a crowd that wasn't here a second ago.",
      ch: [
        { t: "Kiss her on the cheek", f: () => {
          if (R.f() * 20 < G.stat("rizz") + 6) {
            const p = P();
            const c = G.spawnHere(G.pickSpecies(G.curTile().b, G.levelAt(p.x, p.y)), "friendly");
            c.aff = 60;
            G.addEffect("viral", 20);
            return "The crowd goes WILD. **" + c.name + "** is blushing like crazy. She follows you. (60% affection. You went viral.)";
          }
          G.addEffect("cringe", 15);
          return "She dodges. On camera. The crowd goes “oooooh”. Cringe forever.";
        } },
        { t: "Dab", f: () => { G.addEffect("cringe", 10); return "You dab. It's 2016 again. The crowd boos. The kiss cam leaves in disgust."; } },
        { t: "Point at someone else", f: () => "The camera swings to a goblin and a mimic. They kiss. The crowd cheers. Love wins." },
      ],
    },
    {
      id: "rizz_off", w: 1.6, art: "emoji:😎",
      t: "A rival adventurer blocks your path: Lady Chadwicka the Rizzler. “This biome ain't big enough for two people with this much rizz. RIZZ-OFF. Now.”",
      ch: [
        { t: "Accept the rizz-off", f: () => {
          const me = G.stat("rizz") + G.stat("luck") / 2 + R.int(0, 10), her = 8 + P().level + R.int(0, 8);
          if (me >= her) { G.gainGold(25); G.addEffect("viral", 20); G.gainXP(15); return "You drop a line so smooth the grass blushes. Chadwicka falls to her knees. “Teach me.” +25 gold. You went viral."; }
          G.spend(Math.min(P().gold, 10));
          G.addEffect("cringe", 15);
          return "Chadwicka winks at a cloud and it rains roses. You lose. She takes 10 gold. “Better luck next time, babe.”";
        } },
        { t: "Decline", f: () => "“Thought so,” she says, and moonwalks away." },
      ],
    },
    {
      id: "serenade", w: 1.5, art: "emoji:🎻",
      t: "A bard approaches. “I write love songs on commission. 10 gold. I can rhyme anything. Even 'goblin'.”",
      ch: [
        { t: "Commission a song (10 gold)", f: () => {
          if (!G.spend(10)) return "You can't afford romance. The bard plays a sad violin for free.";
          const c = G.S.comp;
          if (c) { c.aff = Math.min(100, c.aff + 12); return "She plays “" + c.name + ", My Beloved”. " + c.name + " is in tears. +12 bond."; }
          G.addEffect("courage", 20);
          return "She sings about how you'll find love soon. You believe her. +Rizz for a while.";
        } },
        { t: "No thanks", f: () => "She plays Wonderwall at you anyway." },
      ],
    },
    {
      id: "fortune_cookie", w: 1.5, art: "emoji:🥠",
      t: "A fortune cookie falls from the sky. Inside, a tiny note.",
      f: () => {
        const sp = R.pick(Object.keys(G.SPECIES).filter((k) => k !== "darkqueen"));
        G.S.flags.soul = sp;
        return "“Your soulmate is a " + G.SPECIES[sp].n.toLowerCase() + ".” (Flirting with " + G.SPECIES[sp].n.toLowerCase() + " girls is now easier.)";
      },
    },
    {
      id: "rose_path", w: 1.4, art: "emoji:🌹",
      t: "A trail of rose petals leads off the path.",
      ch: [
        { t: "Follow the petals", f: () => {
          G.giveItem("single_rose");
          const ro = G.S.romance;
          if (ro && ro.admirers.length) {
            const a = R.pick(ro.admirers), p = P();
            const c = G.makeChar(a.sp, { kind: "monster", level: G.levelAt(p.x, p.y), mood: "friendly", aff: 75, name: a.name, title: a.title, pers: a.pers });
            c.look = a.look;
            c.admirer = 1;
            G.curTile().c = { kind: "monster", char: c };
            return "At the end: **" + a.name + "**, holding a rose. “Surprise! I missed you.” She's right here.";
          }
          return "At the end: a single rose and a note: “for whoever finds this. be loved.” You take the rose.";
        } },
        { t: "Collect the petals for potpourri", f: () => { G.gainVibes(2); return "Your bag smells amazing now. +2 Vibes."; } },
      ],
    },
    {
      id: "ex_shows_up", w: 1.5, art: "emoji:💔", req: () => G.S.romance && G.S.romance.exes.length > 0,
      t: "Your ex is here. With a new partner. Holding hands. Laughing at a joke YOU told first.",
      chf: () => {
        const e = R.pick(G.S.romance.exes);
        return [
          { t: "Say hi like a mature adult", f: () => { G.addEffect("glowup", 15); return "You say hi to **" + e.name + "**. It's civil. Growth! Glow up."; } },
          { t: "Pretend you don't see her", f: () => { G.gainVibes(-2); return "You hide behind a bush. **" + e.name + "** saw you. Everyone saw you. -2 Vibes."; } },
          { t: "Try to win her back", f: () => {
            if (R.chance(0.3)) {
              const p = P();
              const c = G.makeChar(e.sp, { kind: "monster", level: G.levelAt(p.x, p.y), mood: "friendly", aff: 70, name: e.name });
              G.curTile().c = { kind: "monster", char: c };
              G.S.romance.exes = G.S.romance.exes.filter((x) => x !== e);
              return "**" + e.name + "** drops her new partner on the spot. “Okay. ONE more chance.” She's here. (70% affection.)";
            }
            G.addEffect("sad", 15);
            return "**" + e.name + "** laughs. Not with you. At you. Big sad.";
          } },
        ];
      },
    },
  ];
})(window.G);
