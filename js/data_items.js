/* =========================================================
   RIZZ QUEST — data_items.js
   Every item in the game. Rarities:
   garbage < common < rare < epic < legendary, plus cursed.
   Slots: weapon, armor, hat, trinket. Others go in the bag.
   Stats: atk def rizz luck hp vibes regen flee crit disc
   ========================================================= */
(function (G) {
  "use strict";
  const L = [];
  // id, name, icon, type, rarity, stats, value, description, extra
  function I(id, n, i, t, r, s, v, d, x) {
    L.push(Object.assign({ id, n, i, t, r, s: s || {}, v, d }, x || {}));
  }
  const g = "garbage", c = "common", r = "rare", e = "epic", l = "legendary", x = "cursed";

  /* ================= GARBAGE ================= */
  I("twig", "Stick (Actually a Twig)", "🌿", "weapon", g, { atk: 1 }, 1, "It's a twig. You are holding a twig. Be brave.");
  I("pool_noodle", "Pool Noodle", "🟩", "weapon", g, { atk: 1, luck: 1 }, 1, "Boop. Does 1 damage and 0 dignity.");
  I("spork", "Spork", "🍴", "weapon", g, { atk: 2 }, 2, "Half spoon, half fork, full commitment issues.");
  I("newspaper", "Rolled-Up Newspaper", "📰", "weapon", g, { atk: 2 }, 1, "Today's headline: LOCAL ADVENTURER STILL BROKE.");
  I("selfie_stick", "Selfie Stick", "🤳", "weapon", g, { atk: 2, rizz: 1 }, 3, "For combat and content.");
  I("dead_fish", "Fish (Dead)", "🐟", "weapon", g, { atk: 3, rizz: -1 }, 2, "A wet slap with a smell.", { edible: true, heal: 4, tags: ["food"] });
  I("foam_finger", "Foam Finger", "👆", "weapon", g, { atk: 1, luck: 1 }, 1, "You're #1. Statistically, you are not.");
  I("soggy_baguette", "Soggy Baguette", "🥖", "weapon", g, { atk: 1 }, 2, "Floppy. Edible. Tragic.", { edible: true, heal: 5, tags: ["bread", "food"] });

  I("cardboard", "Cardboard Box Armor", "📦", "armor", g, { def: 1 }, 1, "FRAGILE: THIS SIDE UP.");
  I("trashbag", "Trash Bag Poncho", "🗑️", "armor", g, { def: 1 }, 1, "Waterproof. Dignity-proof.", { tags: ["garbage"] });
  I("bubblewrap", "Bubble Wrap Suit", "🫧", "armor", g, { def: 2 }, 2, "Pop. Pop. Pop. You can't stop.");
  I("holey_hoodie", "Hoodie with Holes", "🧥", "armor", g, { def: 1, rizz: 1 }, 2, "Distressed. Like you.");

  I("cone", "Traffic Cone", "🚧", "hat", g, { def: 1 }, 1, "Very visible. Very stupid.");
  I("paper_crown", "Paper Crown (Burger Place)", "👑", "hat", g, { rizz: 1 }, 1, "Royalty is a state of mind.");
  I("tinfoil", "Tinfoil Hat", "🎩", "hat", g, { luck: 1 }, 1, "Now they can't read your thoughts.");
  I("bucket", "Bucket", "🪣", "hat", g, { def: 2, luck: -1 }, 1, "You can't see. But you are SAFE.");

  I("participation", "Participation Trophy", "🏆", "trinket", g, {}, 0, "You tried. That's what counts. (It does not count.)");
  I("tangled_bracelet", "Tangled Friendship Bracelet", "📿", "trinket", g, { rizz: 1 }, 1, "From a friend you don't talk to anymore.");
  I("unlucky_penny", "Lucky Penny (Unlucky)", "🪙", "trinket", g, { luck: -1 }, 1, "Heads: bad. Tails: also bad.");
  I("mood_ring", "Mood Ring (Always Gray)", "💍", "trinket", g, {}, 1, "Current mood: gray. It's always gray.");

  I("rock", "Rock", "🪨", "junk", g, {}, 1, "A rock. Goblins go feral for these.", { tags: ["garbage", "rock"] });
  I("another_rock", "Another Rock", "🪨", "junk", g, {}, 1, "A different rock. Same energy.", { tags: ["garbage", "rock"] });
  I("receipt", "Very Long Receipt", "🧾", "junk", g, {}, 0, "You bought one gum. The receipt is 4 meters long.", { tags: ["garbage"] });
  I("earbuds", "Tangled Earbuds", "🎧", "junk", g, {}, 1, "The knot is load-bearing now.", { tags: ["garbage"] });
  I("napkin", "Used Napkin", "🧻", "junk", g, {}, 0, "Why did you pick this up.", { tags: ["garbage"] });
  I("goo", "Mystery Goo", "🫙", "junk", g, {}, 2, "It moved. It definitely moved.", { tags: ["garbage", "slime"] });
  I("flyer", "Crumpled Flyer", "📄", "junk", g, {}, 0, "LOST CAT. No wait. LOST HAT. Reward: 0 gold.", { tags: ["garbage"] });
  I("lego", "Single Lego", "🧱", "junk", g, {}, 1, "A landmine for feet. Keep it far away.", { tags: ["garbage"] });
  I("gum", "Dried Gum", "🍬", "junk", g, {}, 0, "Flavor status: extinct.", { tags: ["garbage"] });
  I("sock", "Lonely Sock", "🧦", "junk", g, {}, 1, "Its partner is out there. Somewhere.", { tags: ["garbage", "cute"] });
  I("bottlecap", "Bottle Cap", "🔘", "junk", g, {}, 2, "Goblin currency. Very valuable to exactly one species.", { tags: ["garbage", "shiny"] });
  I("diploma", "Philosophy Diploma", "📜", "junk", g, {}, 0, "Worth exactly what you think it's worth.", { tags: ["garbage", "book"] });
  I("headshot", "Your Own Headshot (Signed)", "🖼️", "junk", g, {}, 0, "From your acting days. Nobody wants it.", { tags: ["garbage"] });
  I("nft_rock", "NFT of a Rock", "🖼️", "junk", g, {}, 0, "You own a receipt for a picture of a rock. Merchants will laugh.", { tags: ["garbage"], nosell: true });
  I("exposure", "Exposure", "✨", "junk", g, {}, 0, "An influencer paid you in this. It's worth nothing.", { nosell: true });
  I("essential_oil", "Essential Oils (MLM)", "🧴", "potion", g, {}, 0, "Cures everything. (Cures nothing.)", { use: "oil" });

  I("half_sandwich", "Half a Sandwich", "🥪", "food", g, {}, 2, "Someone else ate the other half. Don't think about it.", { heal: 6, tags: ["food"] });
  I("gas_sushi", "Gas Station Sushi", "🍣", "food", g, {}, 2, "A gamble with your stomach.", { heal: 12, use: "sushi", tags: ["food"] });
  I("expired_yogurt", "Expired Yogurt", "🥛", "food", g, {}, 1, "Best before: the Bronze Age.", { heal: 4, use: "yogurt", tags: ["food", "cheese"] });
  I("single_grape", "A Single Grape", "🍇", "food", g, {}, 1, "One grape. Heals one HP. Be grateful.", { heal: 1, tags: ["food"] });
  I("cold_fries", "Cold Fries", "🍟", "food", g, {}, 1, "Limp. Salty. Perfect.", { heal: 5, tags: ["food"] });

  /* ================= COMMON ================= */
  I("rusty_sword", "Rusty Sword", "🗡️", "weapon", c, { atk: 4 }, 8, "Tetanus is a damage type now.");
  I("club", "Wooden Club", "🏏", "weapon", c, { atk: 4 }, 7, "Big stick energy.");
  I("kitchen_knife", "Kitchen Knife", "🔪", "weapon", c, { atk: 4, luck: 1 }, 8, "Chef's kiss. Literally a chef's knife.");
  I("frying_pan", "Frying Pan", "🍳", "weapon", c, { atk: 4, def: 1 }, 9, "CLANG. The sound of justice.");
  I("slingshot", "Slingshot", "🪃", "weapon", c, { atk: 3, luck: 2 }, 7, "Pew. Pew.");
  I("ukulele", "Ukulele", "🪕", "weapon", c, { atk: 3, rizz: 2 }, 9, "Knows exactly one song. It's that one.");
  I("umbrella", "Umbrella", "☂️", "weapon", c, { atk: 3, def: 1 }, 7, "Elegant. Pointy. Opens indoors for bad luck.");
  I("crowbar", "Crowbar", "🔧", "weapon", c, { atk: 5 }, 9, "Opens doors. And arguments.");

  I("leather", "Leather Jerkin", "🦺", "armor", c, { def: 3 }, 9, "Smells like a saddle.");
  I("chainmail_crop", "Chainmail Crop Top", "👚", "armor", c, { def: 2, rizz: 2 }, 10, "Historically inaccurate. Emotionally accurate.");
  I("grandma_sweater", "Grandma's Sweater", "🧶", "armor", c, { def: 3, luck: 1 }, 9, "Has a cat on it. The cat is judging.");
  I("puffer", "Puffer Jacket", "🧥", "armor", c, { def: 4 }, 10, "You are now 40% marshmallow.");
  I("jorts", "Jorts of Agility", "🩳", "armor", c, { def: 2, luck: 1, flee: 10 }, 8, "Jean shorts. Fast. Free. Unstoppable.");

  I("costume_wizard", "Wizard Hat (Costume)", "🧙", "hat", c, { rizz: 1, vibes: 1 }, 6, "Says MAGIC on it in glitter.");
  I("bandana", "Bandana", "🎀", "hat", c, { luck: 1, def: 1 }, 6, "Pirate-lite.");
  I("iron_helm", "Iron Helm", "⛑️", "hat", c, { def: 2 }, 8, "Bonk-resistant.");
  I("beanie", "Beanie", "🧢", "hat", c, { rizz: 1, def: 1 }, 6, "Cozy. Mysterious. Probably has a podcast.");

  I("clover", "Four-Leaf Clover", "🍀", "trinket", c, { luck: 2 }, 10, "One leaf is fake. Still counts.", { tags: ["flower"] });
  I("rabbit_foot", "Rabbit's Foot (Vegan)", "🐇", "trinket", c, { luck: 2 }, 9, "Made of tofu. Cruelty-free luck.");
  I("cool_shades", "Cool Sunglasses", "🕶️", "trinket", c, { rizz: 2 }, 10, "Deal with it.");
  I("lanyard", "Corporate Lanyard", "🪪", "trinket", c, { def: 1, luck: 1, disc: 5 }, 8, "Your badge says HELLO MY NAME IS: tired.");

  I("potion", "Health Potion", "🧪", "potion", c, {}, 12, "Red. Fizzy. Tastes like cherry cough syrup.", { heal: 25 });
  I("energy_drink", "Energy Drink", "🥫", "potion", c, {}, 8, "Contains 900mg of caffeine and one bad decision.", { vibes: 6, use: "energy" });
  I("latte", "Oat Milk Latte", "☕", "potion", c, {}, 7, "Basic. Delicious. Overpriced.", { heal: 5, vibes: 4, tags: ["drink"] });
  I("water", "Bottle of Water", "💧", "potion", c, {}, 4, "You needed this. Seriously. Drink water.", { heal: 8, eff: ["hydrated", 12], tags: ["drink"] });
  I("bread", "Crusty Bread", "🍞", "food", c, {}, 5, "A loaf. Warm. Honest.", { heal: 8, tags: ["bread", "food"] });
  I("cheese_wedge", "Cheese Wedge", "🧀", "food", c, {}, 6, "A noble triangle of dairy.", { heal: 10, tags: ["cheese", "food"] });
  I("pizza", "Cold Pizza", "🍕", "food", c, {}, 7, "Breakfast of legends.", { heal: 14, tags: ["food"] });
  I("smoke_bomb", "Smoke Bomb", "💨", "potion", c, {}, 12, "Use in a fight to vanish dramatically.", { use: "smoke" });
  I("protein", "Protein Shake", "🥤", "potion", c, {}, 9, "Chocolate flavor. Chalk texture. Gains guaranteed.", { heal: 8, eff: ["pumped", 14], tags: ["protein", "drink"] });
  I("bubble_tea", "Bubble Tea", "🧋", "potion", c, {}, 8, "The balls are the point.", { heal: 10, vibes: 3, tags: ["drink", "sweet"] });
  I("frog_leg", "Frog Leg", "🍗", "food", c, {}, 4, "Crunchy. Don't ask from where.", { heal: 7, tags: ["food"] });
  I("flowers", "Bouquet of Flowers", "💐", "junk", c, {}, 6, "A classic gift. Monsters love it. Mostly.", { tags: ["flower", "cute"] });
  I("chocolate", "Box of Chocolates", "🍫", "food", c, {}, 8, "You never know what you'll get. It's always coconut.", { heal: 6, tags: ["food", "sweet"] });
  I("cookie", "Suspiciously Large Cookie", "🍪", "food", c, {}, 5, "The size of a hubcap.", { heal: 12, tags: ["food", "sweet"] });

  /* ================= RARE ================= */
  I("longsword", "Steel Longsword", "⚔️", "weapon", r, { atk: 7 }, 25, "A real sword! Finally!");
  I("crossbow", "Crossbow of Mild Accuracy", "🏹", "weapon", r, { atk: 7, luck: -1 }, 24, "Hits the target. Or the target's neighbor.");
  I("battle_spatula", "Battle Spatula", "🥄", "weapon", r, { atk: 6, def: 2 }, 24, "Flip enemies like pancakes.");
  I("mall_katana", "Mall Katana", "🗡️", "weapon", r, { atk: 8, luck: -1 }, 26, "Folded 1000 times by a woman named Brenda.");
  I("chainsaw_lute", "Chainsaw Lute", "🎸", "weapon", r, { atk: 6, rizz: 3 }, 28, "Shreds. Literally.");
  I("mace", "Morning Star (Not a Morning Person)", "🔨", "weapon", r, { atk: 8, vibes: -1 }, 25, "Don't talk to it before coffee.");
  I("baguette_sword", "Baguette Sword", "🥖", "weapon", r, { atk: 7 }, 22, "Hard enough to kill. Soft enough to eat.", { edible: true, heal: 15, tags: ["bread", "food"] });

  I("steel_plate", "Steel Plate (Slightly Dented)", "🛡️", "armor", r, { def: 6 }, 26, "Previous owner: deceased. Dent: their fault.");
  I("dragon_hoodie", "Dragon Scale Hoodie", "🐉", "armor", r, { def: 5, rizz: 1 }, 26, "Streetwear for adventurers.");
  I("business_armor", "Business Casual Armor", "👔", "armor", r, { def: 5, luck: 1, disc: 10 }, 26, "Merchants respect the khakis.");
  I("trench", "Mysterious Trench Coat", "🧥", "armor", r, { def: 5, rizz: 2 }, 27, "Three goblins could fit in here.");

  I("cowboy", "Cowboy Hat of Yeehaw", "🤠", "hat", r, { rizz: 3 }, 22, "Yeehaw is a battle cry now.");
  I("indie_beanie", "Beanie of Indie Music", "🧢", "hat", r, { rizz: 2, luck: 1 }, 20, "You liked them before they were cool.");
  I("knight_helm", "Knight Helm with Plume", "🪖", "hat", r, { def: 4, rizz: 1 }, 24, "The plume is doing a lot of work.");

  I("regen_ring", "Ring of Regeneration", "💍", "trinket", r, { regen: 1 }, 30, "Heals you a bit with every step.", { tags: ["shiny"] });
  I("vibe_amulet", "Amulet of Good Vibes", "📿", "trinket", r, { vibes: 3, luck: 1 }, 26, "Smells like incense and validation.", { tags: ["shiny"] });
  I("earbuds_ignore", "Earbuds of Ignoring People", "🎧", "trinket", r, { def: 2, flee: 15 }, 24, "Noise cancelling. Monster cancelling.");
  I("space_rock", "Space Rock", "☄️", "trinket", r, { luck: 3 }, 25, "Fell from the sky. Still warm. Still a rock.", { tags: ["rock", "shiny"] });
  I("lucky_dice", "Lucky Dice", "🎲", "trinket", r, { luck: 3 }, 24, "Always rolls a 6. Unless you need a 6.");

  I("big_potion", "Big Health Potion", "⚗️", "potion", r, {}, 30, "A whole liter. Chug responsibly.", { heal: 60 });
  I("liquid_courage", "Liquid Courage", "🍺", "potion", r, {}, 18, "+5 Rizz for a while. Side effects: karaoke.", { eff: ["courage", 18], tags: ["drink"] });
  I("luck_elixir", "Elixir of Luck", "🧃", "potion", r, {}, 20, "+5 Luck for a while. Tastes like a slot machine.", { eff: ["lucky", 20] });
  I("holy_water", "Holy Water", "💦", "potion", r, {}, 25, "Removes curses. Also great for plants.", { use: "uncurse" });
  I("uncurse_scroll", "Scroll of Uncursing", "📜", "scroll", r, {}, 25, "Ctrl+Z for curses.", { use: "uncurse" });
  I("teleport_scroll", "Scroll of Going Home", "🏠", "scroll", r, {}, 18, "Teleports you to your apartment. Rent still due.", { use: "home" });
  I("toaster_bomb", "Throwable Toaster", "🍞", "potion", r, {}, 20, "Throw it in a fight for big damage. Toast included.", { use: "bomb" });
  I("love_potion", "Love Potion No. 10", "💘", "potion", r, {}, 28, "Gift it while talking for a big affection boost.", { use: "love", tags: ["sweet", "drink"] });
  I("mystery_potion", "Mystery Potion", "🔮", "potion", r, {}, 14, "Could be anything. Probably soup.", { use: "mystery" });
  I("bottled_wifi", "Bottled Wi-Fi", "📶", "scroll", r, {}, 20, "Reveals the map around you. 5 bars!", { use: "wifi" });
  I("sunscreen", "SPF 1000 Sunscreen", "🧴", "junk", r, {}, 15, "Vampires would kill for this. Literally.", { tags: ["vampire"] });
  I("tomato_juice", "Tomato Juice", "🥫", "food", r, {}, 10, "Red. Thick. A vampire's favorite mocktail.", { heal: 10, tags: ["vampire", "drink"] });
  I("dumbbell", "Pink Dumbbell", "🏋️", "junk", r, {}, 12, "Orcs will respect you for carrying this.", { tags: ["protein"] });
  I("romance_novel", "Spicy Romance Novel", "📕", "junk", r, {}, 12, "Title: 'The Orc Who Paid My Rent'. Witches love it.", { tags: ["book"] });
  I("yarn", "Ball of Yarn", "🧶", "junk", r, {}, 8, "For knitting. Or for cats. Or cat girls.", { tags: ["cute"] });
  I("gold_ring", "Gold Ring", "💍", "junk", r, {}, 35, "Shiny! Dragons, harpies and goblins lose their minds. Also: proposals.", { tags: ["shiny", "ring"] });
  I("mooncoin", "MoonCoin", "🌕", "junk", r, {}, 20, "Value changes every day. To the moon! (Or to zero.)", { special: "moon", tags: ["shiny"] });
  I("ticking_box", "Mysterious Ticking Box", "📦", "junk", r, {}, 10, "Tick. Tick. Tick. Something happens in a while.", { timer: 30, special: "tick" });

  /* ================= ROMANCE ================= */
  I("single_rose", "Single Red Rose", "🌹", "junk", c, {}, 8, "Classic. Every girl in every biome gets the message.", { tags: ["flower", "romance"] });
  I("love_letter", "Love Letter", "💌", "junk", c, {}, 4, "Sealed with a heart. Smells like perfume and ink.", { tags: ["romance", "book"] });
  I("mixtape", "Mixtape", "📼", "junk", r, {}, 14, "Track 1: Wonderwall. Track 2: Wonderwall (Lute Cover). It's perfect.", { tags: ["romance", "cute"] });
  I("photo_strip", "Photo Booth Strip", "🎞️", "trinket", r, { rizz: 2, luck: 1 }, 20, "Four photos of you two. In three of them she's making a face.", { tags: ["romance"] });
  I("promise_ring", "Promise Ring", "💍", "trinket", e, { rizz: 3, luck: 2 }, 70, "A promise. Also works for proposals.", { tags: ["shiny", "romance", "ring"] });
  I("heart_locket", "Heart Locket", "💝", "trinket", e, { rizz: 4, regen: 1 }, 75, "There's a tiny picture inside. It's Kevin.", { tags: ["shiny", "romance"] });

  /* ================= EPIC ================= */
  I("flaming_sword", "Flaming Sword of Overcompensation", "🔥", "weapon", e, { atk: 11 }, 60, "It's very big. And on fire. For no reason.");
  I("support_axe", "Emotional Support Battle Axe", "🪓", "weapon", e, { atk: 10, regen: 1 }, 60, "It believes in you. It whispers 'you got this'.");
  I("laser_pointer", "Laser Pointer of the Gods", "🔦", "weapon", e, { atk: 9, luck: 2 }, 55, "Cat girls cannot resist.");
  I("thunder_baguette", "Thunder Baguette", "⚡", "weapon", e, { atk: 10 }, 55, "Bread that crackles with electricity.", { edible: true, heal: 30, tags: ["bread", "food"] });
  I("electric_guitar", "Electric Guitar (Bard Edition)", "🎸", "weapon", e, { atk: 8, rizz: 5 }, 65, "One power chord and they're all yours.");

  I("mithril_onesie", "Mithril Onesie", "🦄", "armor", e, { def: 9, luck: 2 }, 65, "Legendary protection. Has a hood with a horn.");
  I("unbothered_armor", "Armor of Unbothered Energy", "🧘", "armor", e, { def: 8, vibes: 2, nostun: 1 }, 60, "You cannot be stunned. You are at peace.");
  I("glam_armor", "Glam Rock Armor", "✨", "armor", e, { def: 7, rizz: 4 }, 62, "Shoulder pads to the moon.");

  I("mc_crown", "Crown of Main Character Energy", "👑", "hat", e, { rizz: 4, atk: 2 }, 60, "Everyone else is now an NPC.", { tags: ["shiny"] });
  I("night_cap", "Sleep Mask of Infinite Naps", "😴", "hat", e, { def: 3, regen: 1, vibes: 2 }, 50, "Technically you're always resting.");

  I("aux_cord", "Aux Cord of Destiny", "🔌", "trinket", e, { rizz: 6 }, 70, "Whoever holds it controls the vibe.");
  I("fate_dice", "D20 of Fate", "🎲", "trinket", e, { luck: 5, crit: 5 }, 65, "Natural 20 energy.");
  I("gym_card", "Gym Membership Card (Unused)", "💳", "trinket", e, { atk: 3, hp: 10 }, 55, "Just owning it makes you stronger. Never go.");

  I("extra_life", "1-Up Mushroom", "🍄", "potion", e, {}, 80, "If you die while carrying this, you don't. Automatic.", { special: "oneup" });
  I("elixir", "Full Elixir", "🍾", "potion", e, {}, 60, "Full HP. Full Vibes. Full send.", { heal: 999, vibes: 99 });
  I("stat_scroll", "Scroll of Self-Improvement", "📈", "scroll", e, {}, 60, "Permanently +1 to a random stat. Like therapy, but fast.", { use: "statup" });
  I("dragon_egg", "Suspicious Egg", "🥚", "junk", e, {}, 40, "Warm. Wiggling. Hatches after a while.", { timer: 40, special: "egg" });

  /* ================= LEGENDARY ================= */
  I("chancla", "The Chancla of Ancestral Mothers", "🩴", "weapon", l, { atk: 16, luck: 3, crit: 15 }, 200, "Every monster's ancestral fear. It never misses.");
  I("excalibro", "Excalibro", "🗡️", "weapon", l, { atk: 15, rizz: 3 }, 200, "The sword of legend. It calls you 'bro'.");
  I("knockoff_hammer", "Thunder Hammer (Mall Kiosk Knockoff)", "🔨", "weapon", l, { atk: 14, def: 2 }, 180, "Only the worthy can lift it. Also anyone. It's plastic. Somehow still legendary.");
  I("toaster_cannon", "Toaster Cannon", "🍞", "weapon", l, { atk: 15, luck: 2 }, 210, "Fires toast at Mach 2. Smells like breakfast and victory.");
  I("infinity_spatula", "Infinity Spatula", "🥄", "weapon", l, { atk: 13, def: 2, rizz: 2, luck: 2 }, 190, "Snap your fingers and flip half the universe.");
  I("golden_spork", "The Golden Spork of Destiny", "🥇", "weapon", l, { atk: 20, rizz: 5, luck: 5 }, 999, "THE legendary artifact. Spoon AND fork. Destiny AND lunch.", { noRandom: true });

  I("grandma_cardigan", "Grandma's Legendary Cardigan", "🧶", "armor", l, { def: 14, luck: 3, regen: 2 }, 200, "Knitted with love and unresolved trauma.");
  I("plot_armor", "Plot Armor", "📖", "armor", l, { def: 12, plot: 1 }, 220, "You can't die. You're the main character. (Once per fight.)");
  I("drip_armor", "Ensemble of Unreasonable Drip", "💎", "armor", l, { def: 10, rizz: 8 }, 230, "The drip is so hard it counts as armor.");

  I("perfect_hair", "Halo of the Perfect Hair Day", "😇", "hat", l, { rizz: 6, luck: 3 }, 200, "Not a single frizz. Ever. The gods are jealous.");
  I("thinking_cap", "Big Brain Thinking Cap", "🧠", "hat", l, { vibes: 5, luck: 4, xpb: 25 }, 190, "+25% XP. Galaxy brain unlocked.");

  I("charger", "Phone Charger That Actually Works", "🔋", "trinket", l, { vibes: 6, vregen: 1 }, 250, "The rarest artifact in existence. Extra Vibes every step.");
  I("wifi_amulet", "Wi-Fi Password Amulet", "📶", "trinket", l, { luck: 4, scout: 2 }, 220, "Full bars everywhere. Reveals the map as you walk.");
  I("dragon_card", "Dragon's Black Credit Card", "💳", "trinket", l, { disc: 40, luck: 2 }, 250, "-40% in every shop. Bills are a future-you problem.", { tags: ["shiny"] });
  I("baby_dragon", "Baby Dragon (Pocket-Sized)", "🐲", "trinket", l, { atk: 4, def: 4, luck: 4 }, 300, "She bites. Lovingly.", { noRandom: true });
  I("landlady_key", "Landlady's Spare Key", "🗝️", "trinket", l, { def: 3, luck: 3 }, 250, "Rent-free. In her head AND in your apartment.", { noRandom: true });

  I("last_pizza", "The Last Slice of Pizza", "🍕", "food", l, {}, 150, "Full heal and +10 max HP forever. Nobody else gets it.", { use: "lastpizza", tags: ["food"] });
  I("grandma_soup", "Grandma's Soup", "🍲", "food", l, {}, 150, "Full heal. Clears all effects. +1 Rizz forever. 'You look thin.'", { use: "soup", tags: ["food"] });

  /* ================= CURSED ================= */
  // Equip them and you can't take them off. Some change the whole game. Yes it's annoying. That's the point.
  I("uwu_amulet", "UwU Amulet", "🎀", "trinket", x, { rizz: 3 }, 15, "Makes evewything so kawaii. Fowevew.", { fx: "uwu", cursed: true });
  I("vowel_ring", "Vowel-Eating Ring", "💍", "trinket", x, { luck: 2 }, 12, "It's hungry. For vowels.", { fx: "novowel", cursed: true });
  I("comic_pendant", "Comic Sans Pendant", "🔤", "trinket", x, { vibes: 2 }, 10, "Everything is now a birthday party invitation.", { fx: "comic", cursed: true });
  I("sad_glasses", "Glasses of Seasonal Depression", "👓", "trinket", x, { def: 2 }, 10, "The world is gray now. Like November.", { fx: "gray", cursed: true });
  I("night_shades", "Sunglasses at Night", "🕶️", "trinket", x, { rizz: 4 }, 14, "So cool. So dark. You can't see anything.", { fx: "dark", cursed: true });
  I("lag_stone", "Lag Stone", "🪨", "trinket", x, { def: 3 }, 10, "Ping: 999ms. Every button feels... slow.", { fx: "lag", cursed: true });
  I("chaos_dice", "Chaos Dice", "🎲", "trinket", x, { luck: 4 }, 15, "Shuffles your buttons. Every. Single. Turn.", { fx: "shuffle", cursed: true });
  I("notif_amulet", "Amulet of Notifications", "🔔", "trinket", x, { luck: 1 }, 10, "Ding. Ding. Ding. Ding.", { fx: "notif", cursed: true });
  I("kazoo", "Cursed Kazoo", "🎺", "trinket", x, { rizz: 2 }, 8, "Every button you press plays a kazoo.", { fx: "kazoo", cursed: true });
  I("mirror_compass", "Mirror Compass", "🧭", "trinket", x, { luck: 3 }, 12, "East is west. West is east. Good luck.", { fx: "swap", cursed: true });
  I("audiobook", "Cursed Audiobook", "🎧", "trinket", x, { vibes: 3 }, 10, "A sarcastic narrator comments on everything you do.", { fx: "narrator", cursed: true });
  I("hiccup_charm", "Hiccup Charm", "🫧", "trinket", x, { hp: 10 }, 10, "*hic*", { fx: "hic", cursed: true });

  I("caps_helm", "Helm of CAPS LOCK", "🪖", "hat", x, { def: 4 }, 12, "WHY IS EVERYONE YELLING.", { fx: "caps", cursed: true });
  I("upside_crown", "Upside-Down Crown", "👑", "hat", x, { rizz: 4 }, 15, "Your view of the world is now flipped.", { fx: "flip", cursed: true });
  I("propeller", "Propeller Beanie of Confusion", "🧢", "hat", x, { luck: 2 }, 8, "The propeller decides where you go. Sometimes.", { fx: "clown", cursed: true });
  I("pirate_patch", "Pirate Eyepatch", "🏴‍☠️", "hat", x, { atk: 2, luck: 2 }, 12, "Arr. Ye can't stop talkin' like this now.", { fx: "pirate", cursed: true });

  I("edge_blade", "Edgelord Blade of Darkness", "🗡️", "weapon", x, { atk: 10, rizz: -4 }, 25, "Strong. But you can only speak in lowercase now. Nobody understands you.", { fx: "edgy", cursed: true });
  I("banana", "Cursed Banana", "🍌", "weapon", x, { atk: 2 }, 3, "You slip on it. Often. In combat.", { fx: "slippery", cursed: true });
  I("screaming_sword", "Sword That Won't Stop Screaming", "⚔️", "weapon", x, { atk: 9 }, 20, "AAAAAAAAAAAAAAAAAAAAAA", { fx: "scream", cursed: true });

  I("ex_hoodie", "Your Ex's Hoodie", "🧥", "armor", x, { def: 4, rizz: -3 }, 5, "Warm. Smells like them. You can't take it off. Emotionally.", { fx: "ex", cursed: true });
  I("sponsored_cape", "Sponsored Cape", "🦸", "armor", x, { def: 4, rizz: 2 }, 12, "This cape is brought to you by ads. So many ads.", { fx: "ads", cursed: true });
  I("clown_suit", "Clown Suit", "🤡", "armor", x, { def: 3, luck: 2 }, 8, "Honk. Your shoes are huge. You trip in random directions.", { fx: "clown", cursed: true });

  /* ================= WORTHLESS BAG CURSES ================= */
  // Just carrying these makes the game worse. Some refuse to leave.
  I("kevin", "Pet Rock (Kevin)", "🪨", "junk", g, {}, 0, "This is Kevin. Kevin is family. Kevin needs attention.", { fx: "kevin", where: "bag", noDrop: true, tags: ["rock"] });
  I("emails", "Unread Emails (1,847)", "📧", "junk", g, {}, 0, "Every step, a little emotional damage.", { fx: "email", where: "bag" });
  I("wet_socks", "Wet Socks", "🧦", "junk", g, {}, 0, "You're wearing them. Somehow they're in your bag too.", { fx: "wet", where: "bag" });
  I("angry_crab", "Angry Crab", "🦀", "junk", g, {}, 1, "He pinches. Often. His name is Pinchy.", { fx: "crab", where: "bag", tags: ["food"] });
  I("anvil", "Anvil of Sentimental Value", "🔩", "junk", g, {}, 2, "Weighs 90 kg. Grandma gave it to you. Fleeing is harder.", { fx: "heavy", where: "bag" });
  I("chain_letter", "Cursed Chain Letter", "✉️", "junk", x, {}, 0, "Gift it to someone soon or get bad luck.", { fx: "chain", where: "bag", timer: 25, special: "chain", cursed: true });

  G.ITEM_LIST = L;
  G.ITEMS = {};
  L.forEach((t) => (G.ITEMS[t.id] = t));
  G.SLOTS = ["weapon", "armor", "hat", "trinket"];
  G.RARITY = {
    garbage: { n: "Garbage", c: "#9a8f86", w: 34, mult: 1 },
    common: { n: "Common", c: "#e8e2d0", w: 30, mult: 1 },
    rare: { n: "Rare", c: "#4fb3ff", w: 18, mult: 1 },
    epic: { n: "Epic", c: "#c77dff", w: 7, mult: 1 },
    legendary: { n: "Legendary", c: "#ffc93c", w: 1.6, mult: 1 },
    cursed: { n: "Cursed", c: "#ff4d5a", w: 6, mult: 1 },
  };
  G.STAT_NAMES = {
    atk: "ATK", def: "DEF", rizz: "Rizz", luck: "Luck", hp: "Max HP", vibes: "Max Vibes",
    regen: "Regen", flee: "Flee %", crit: "Crit %", disc: "Shop -%", xpb: "XP %", vregen: "Vibe Regen", scout: "Scout",
    nostun: "No-Stun", plot: "Plot Armor",
  };

  /* Random affixes give every drop a little personality. */
  G.PREFIXES = [
    { n: "Rusty", atk: -1, v: 0.7 }, { n: "Sparkly", rizz: 1, v: 1.2 }, { n: "Damp", def: -1, v: 0.8 },
    { n: "Artisanal", v: 1.6 }, { n: "Bootleg", luck: -1, v: 0.5 }, { n: "Vintage", luck: 1, v: 1.3 },
    { n: "Gluten-Free", v: 1.1 }, { n: "Limited Edition", v: 2 }, { n: "Pre-Owned", v: 0.7 },
    { n: "Haunted", atk: 1, luck: -1 }, { n: "Spicy", atk: 2, v: 1.2 }, { n: "Thicc", def: 2, v: 1.2 },
    { n: "Smol", atk: -1, luck: 2 }, { n: "Unhinged", atk: 3, def: -2 }, { n: "Slay", rizz: 2, v: 1.3 },
    { n: "Mid", v: 0.9 }, { n: "Bussin'", atk: 1, rizz: 1, v: 1.3 }, { n: "Cheugy", rizz: -1, v: 0.8 },
    { n: "Ethically Sourced", luck: 1, v: 1.4 }, { n: "Crusty", def: 1, rizz: -1 }, { n: "Feral", atk: 2, rizz: -1 },
  ];
  G.SUFFIXES = [
    { n: "of the Bear", atk: 2 }, { n: "of Questionable Origin", luck: 1, def: -1 }, { n: "of Sweaty Palms", atk: 1, rizz: -1 },
    { n: "of Wi-Fi", vibes: 1 }, { n: "of Regret", luck: -1, def: 2 }, { n: "of the Group Chat", rizz: 1 },
    { n: "of Touching Grass", hp: 6 }, { n: "of No Thoughts", luck: 2, atk: -1 }, { n: "of Main Character Energy", atk: 1, rizz: 1, luck: 1, v: 1.4 },
    { n: "of Mild Inconvenience" }, { n: "of Doom (Lowercase)", atk: 1 }, { n: "of the Situationship", rizz: 2, def: -1 },
    { n: "of Sunday Scaries", vibes: -1, def: 1 }, { n: "of Rent Money", v: 2 },
  ];

  /* Materials: what prayers turn your stuff into. */
  G.MATS = {
    cheese: {
      words: ["Cheddar", "Brie", "Gouda", "Mozzarella", "Swiss", "Feta", "Camembert", "Pepper Jack", "Parmesan", "Halloumi", "Blue Cheese", "String Cheese", "Havarti", "Muenster", "Gruyère", "Cottage Cheese"],
      icon: "🧀", tag: "cheese",
      apply(it) {
        it.edible = true;
        it.heal = Math.max(it.heal || 0, 6 + Math.round((it.value || 0) / 6));
        it.atk = Math.round(it.atk * 0.6);
        it.def = Math.round(it.def * 0.5);
        it.value = Math.round((it.value || 0) * 1.2) + 1;
      },
    },
    bread: {
      words: ["Sourdough", "Baguette", "Brioche", "Rye", "Focaccia", "Ciabatta", "Banana Bread", "Pumpernickel", "Bagel", "Garlic Bread"],
      icon: "🍞", tag: "bread",
      apply(it) {
        it.edible = true;
        it.heal = Math.max(it.heal || 0, 5 + Math.round((it.value || 0) / 8));
        it.atk = Math.max(0, it.atk - 1);
        it.def = Math.max(0, it.def - 1);
      },
    },
    duck: {
      words: ["Rubber Duck"], icon: "🦆", tag: "duck",
      apply(it) {
        G.STAT_KEYS.forEach((k) => (it[k] = 0));
        it.luck = 1;
        it.value = 1;
      },
    },
    gold: {
      words: ["Gold-Plated"], icon: "🥇", tag: "shiny",
      apply(it) {
        it.value = Math.round((it.value || 1) * 3) + 5;
        it.def = (it.def || 0) + 1;
        it.luck = (it.luck || 0) - 1;
      },
    },
    crab: {
      words: ["Crab"], icon: "🦀", tag: "crab",
      apply(it) { it.atk = (it.atk || 0) + 2; },
    },
    glitter: {
      words: ["Glitter", "Bedazzled", "Holographic"], icon: "✨", tag: "shiny",
      apply(it) { it.rizz = (it.rizz || 0) + 1; it.value = Math.round((it.value || 0) * 1.3); },
    },
    haunted: {
      words: ["Haunted", "Possessed", "Spooky"], icon: "👻", tag: "spooky",
      apply(it) {
        const k = G.R.pick(["atk", "def", "rizz", "luck"]);
        it[k] = (it[k] || 0) + G.R.pick([-2, -1, 2, 3]);
      },
    },
  };
  G.STAT_KEYS = ["atk", "def", "rizz", "luck", "hp", "vibes", "regen", "flee", "crit", "disc", "xpb", "vregen", "scout", "nostun", "plot"];
})(window.G);
