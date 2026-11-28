/* =========================================================
   RIZZ QUEST — data_world.js
   Biomes, backgrounds, gods, skills, effects, shops,
   wanderers, and a mountain of flavor text.
   ========================================================= */
(function (G) {
  "use strict";
  const R = G.R;

  /* ================= BIOMES ================= */
  G.BIOMES = {
    forest: {
      n: "Forest of Mild Discomfort", sky: ["#7ec8e3", "#d8f3dc"], far: "#52796f", ground: "#6a994e", path: "#b08968", mm: "#6a994e",
      props: ["tree", "tree", "bush", "tree", "shroom", "rock"], particle: "leaf",
      spawns: { goblin: 10, elf: 5, dryad: 6, fairy: 6, werewolf: 4, slime: 4, kitsune: 3, mushroom: 3, beegirl: 4, witch: 2 },
      flavor: ["A tree sighs at you. Trees can do that here.", "Somewhere, a woodpecker is doing a drum solo.", "You step on a twig. It's very loud. Everyone heard.", "A squirrel stares at you like you owe it money.", "The trees are whispering. It's gossip. About you."],
    },
    swamp: {
      n: "Swamp of Bad Decisions", sky: ["#8a9a5b", "#d4e09b"], far: "#4a5d23", ground: "#5b6b2f", path: "#6b5b3e", mm: "#5b6b2f",
      props: ["deadtree", "reed", "shroom", "reed", "deadtree"], particle: "bubble",
      spawns: { slime: 10, witch: 6, goblin: 5, lamia: 4, zombie: 4, mushroom: 4, troll: 3 },
      flavor: ["Your boot gets stuck. You leave it. You get it back. It's wet now.", "A frog croaks something that sounds like 'loser'.", "The swamp smells like a gym bag from 2009.", "Bubbles rise from the mud. Something down there is laughing.", "You remember every bad decision you ever made. The swamp does that."],
    },
    suburbs: {
      n: "Goblin Suburbs", sky: ["#a0c4ff", "#fde2e4"], far: "#adb5bd", ground: "#80b918", path: "#ced4da", mm: "#99d98c",
      props: ["house", "fence", "house", "mailbox", "tree"], particle: null,
      spawns: { goblin: 12, kobold: 6, mousegirl: 6, imp: 4, mimic: 3, cyclops: 2 },
      flavor: ["A goblin mows her lawn. With her teeth.", "A sign reads: 'HOA RULE 14: NO ADVENTURERS'.", "Someone is having a garage sale. Everything is trash. Literally.", "A goblin kid sells lemonade. It's pond water. 2 gold.", "Two goblin moms argue about the school bake sale."],
    },
    graveyard: {
      n: "Cemetery of Unread Emails", sky: ["#3c3c58", "#7d7aa6"], far: "#2b2d42", ground: "#4a4e69", path: "#6c757d", mm: "#4a4e69",
      props: ["tomb", "tomb", "deadtree", "tomb", "cross"], particle: "wisp",
      spawns: { skeleton: 10, ghost: 9, zombie: 9, banshee: 5, vampire: 4, lich: 2 },
      flavor: ["A tombstone reads: 'Here lies Brenda. She replied-all.'", "A tombstone reads: 'Per my last email.'", "A tombstone reads: 'She was going to start the gym on Monday.'", "Something rattles. Then doots. Then rattles again.", "A crow caws. It sounds like a notification."],
    },
    castle: {
      n: "Gothic Condominiums", sky: ["#2d1b3d", "#7a3b69"], far: "#1d1220", ground: "#3d2b3d", path: "#5c4b5c", mm: "#5a3d5c",
      props: ["spire", "spire", "candle", "statue"], particle: "bat",
      spawns: { vampire: 12, gargoyle: 6, ghost: 4, darkelf: 4, skeleton: 3, lich: 2 },
      flavor: ["An organ plays somewhere. Dramatically.", "A bat flies by. It's wearing a tiny cape.", "A sign reads: 'Condo for Rent. No Sunlight. 3000 gold/month.'", "Every window has a candle. Fire hazard much.", "Someone in a tower is laughing evilly. For practice."],
    },
    highlands: {
      n: "Orc Highlands (Gym District)", sky: ["#90e0ef", "#ffe8d6"], far: "#7f5539", ground: "#a3b18a", path: "#b08968", mm: "#a3b18a",
      props: ["rock", "dumbbell", "pine", "rock", "bench"], particle: null,
      spawns: { orc: 12, minotaur: 5, troll: 5, harpy: 5, cyclops: 3, dragon: 1 },
      flavor: ["Somewhere, an orc yells 'LIGHT WEIGHT, BABY'.", "A boulder has 'LEG DAY' carved into it.", "The air smells like protein powder and ambition.", "A group of orcs jogs past. They're not even out of breath.", "Someone left a dumbbell here. It weighs 400 kg."],
    },
    mushroom: {
      n: "Mushroom Rave", sky: ["#3a0ca3", "#f72585"], far: "#560bad", ground: "#480ca8", path: "#7209b7", mm: "#7209b7",
      props: ["bigshroom", "bigshroom", "speaker", "shroom"], particle: "spore",
      spawns: { mushroom: 12, fairy: 5, imp: 5, slime: 4, mimic: 2, witch: 3 },
      flavor: ["The bass drops. A mushroom faints.", "Glowing spores dance in the air. Don't breathe too deep.", "A DJ booth made of moss is blasting music.", "Everything is neon. Your eyes hurt in a fun way.", "Someone hands you a glow stick. It's alive."],
    },
    desert: {
      n: "Desert of Dry Humor", sky: ["#ffb703", "#ffe8a3"], far: "#e09f3e", ground: "#f4d58d", path: "#e9c46a", mm: "#f4d58d",
      props: ["cactus", "cactus", "skull", "dune"], particle: "heat",
      spawns: { lamia: 9, sphinx: 6, harpy: 6, mimic: 4, skeleton: 3, dragon: 1 },
      flavor: ["It's hot. Like, really hot. Like, opinion-on-the-internet hot.", "A tumbleweed rolls by. Then another. They're racing.", "You see an oasis. It's a mirage. It's a mirage of a parking lot.", "Sand gets in your boots. Sand will be in your boots forever now.", "A cactus has a sign: 'free hugs'. Don't."],
    },
    office: {
      n: "Haunted Office Park", sky: ["#adb5bd", "#e9ecef"], far: "#6c757d", ground: "#8d99ae", path: "#ced4da", mm: "#8d99ae",
      props: ["cubicle", "plant", "printer", "cooler"], particle: null,
      spawns: { ghost: 9, zombie: 7, lich: 4, banshee: 4, imp: 3, troll: 3, mimic: 3 },
      flavor: ["A printer jams. Forever. It's haunted.", "A ghost asks if you saw her email about the quarterly report.", "Someone microwaved fish. The smell is a monster now.", "A sign reads: 'Mandatory Fun Day: Attendance Required.'", "The coffee machine whispers 'per my last email'."],
    },
    tundra: {
      n: "Tundra of Being Ghosted", sky: ["#caf0f8", "#ffffff"], far: "#90e0ef", ground: "#e9f5f9", path: "#bde0fe", mm: "#d8f0fa",
      props: ["snowpine", "icespike", "snowman", "snowpine"], particle: "snow",
      spawns: { frost: 6, werewolf: 6, ghost: 4, harpy: 3, kitsune: 3, gargoyle: 2 },
      flavor: ["It's so cold your thoughts freeze mid-sentence.", "A snowman waves at you. Snowmen can't wave.", "The wind howls. It sounds like 'seen at 3:42 PM'.", "You check your phone. Still no reply.", "Your breath forms a little cloud. It's shaped like a sad face."],
    },
    caves: {
      n: "Crystal Caves of Echo Chambers", cave: true, sky: ["#1b1b2f", "#2e2a4f"], far: "#16132b", ground: "#3a335c", path: "#5a4f8a", mm: "#3a335c",
      props: ["crystal", "crystal", "stalag", "crystal"], particle: "sparkle",
      spawns: { kobold: 9, arachne: 7, slime: 5, mimic: 4, darkelf: 5, cyclops: 2 },
      flavor: ["You say 'hello'. The cave says 'you're so right'.", "Everything you think is agreed with by an echo. Suspicious.", "Crystals hum. They're humming your favorite song.", "A drip drips. Then drips again. Forever.", "Your own opinion bounces back at you, louder."],
    },
    lava: {
      n: "Lava Fields of Hot Takes", sky: ["#370617", "#dc2f02"], far: "#6a040f", ground: "#3d0c02", path: "#9d0208", mm: "#9d0208",
      props: ["lavarock", "volcano", "lavarock", "obsidian"], particle: "ember",
      spawns: { imp: 9, dragon: 4, troll: 5, gargoyle: 4, kobold: 4, witch: 3 },
      flavor: ["Someone yells 'cereal is a soup' and the lava agrees.", "The ground is lava. Like the game. But real.", "A hot take erupts from a volcano: 'Mondays are fine actually.'", "Everything smells like burnt toast.", "Your eyebrows feel nervous here."],
    },
    beach: {
      n: "Beach of Sand Everywhere", sky: ["#48cae4", "#ade8f4"], far: "#0096c7", ground: "#ffe5b4", path: "#f6d7a7", mm: "#ffe5b4", sea: true,
      props: ["palm", "parasol", "palm", "sandcastle"], particle: null,
      spawns: { siren: 10, harpy: 5, slime: 4, mimic: 3, kitsune: 2, beegirl: 2 },
      flavor: ["A seagull steals a fry from someone. Nature is beautiful.", "Sand. Everywhere. In places sand shouldn't be.", "A crab sideways-walks past. It looks busy.", "Waves crash. Very calming. Then a siren screams. Less calming.", "Someone built a sandcastle. It has a gift shop."],
    },
    candy: {
      n: "Sugar Rush Wastes", sky: ["#ffafcc", "#cdb4db"], far: "#ffc8dd", ground: "#bde0fe", path: "#ffffff", mm: "#ffc8dd",
      props: ["lollipop", "candycane", "gumdrop", "lollipop"], particle: "sparkle",
      spawns: { fairy: 8, beegirl: 6, slime: 6, mousegirl: 5, imp: 3, cyclops: 2 },
      flavor: ["The ground is sticky. You don't want to know why.", "A gingerbread house has a 'for sale' sign. Price: 9 cookies.", "Your teeth hurt just looking around.", "A river of chocolate. Somebody fell in. They're happy.", "Everything smells like birthday cake and regret."],
    },
  };
  G.BIOME_IDS = Object.keys(G.BIOMES);

  G.FLAVOR = [
    "A flying toaster flies through the air.", "Nothing here. Just vibes. Mid vibes.", "You hear distant lute music. It's Wonderwall. Again.",
    "A sign reads: 'You are here.' Thanks, sign.", "A sign reads: 'Trespassers will be flirted with.'", "A sign reads: 'Dungeon Under New Management.'",
    "You find nothing. Not even closure.", "The narrator yawns. Even the narrator is bored.", "A cloud looks like your ex. You keep walking.",
    "A butterfly lands on you. You are chosen. For nothing.", "You feel like you're being watched. By the algorithm.",
    "A pigeon walks past with a tiny briefcase.", "You step in something. Let's not discuss it.", "The wind whispers: 'Pay your rent.'",
    "A cow moos in the distance. There are no cows here.", "Somewhere, someone just said 'it's giving'. You don't know what it's giving.",
    "You check your phone. 3% battery. Classic.", "A bush rustles. It's just a bush. Probably.", "A distant goblin yells 'YOINK'.",
    "Your stomach growls. It sounds like a monster. Is it a monster?", "A rainbow appears. Then it leaves. Like everyone.",
    "You remember something embarrassing from 2014.", "A frog wearing a crown hops past. Not your business.",
    "The sky glitches for a second. Weird.", "You find a coin! No, it's a bottle cap. No, it's a coin! It's a bottle cap.",
    "A sign reads: 'Free WiFi'. The password is a riddle. You don't solve it.", "An NPC walks in a circle forever. You let her be.",
    "You hum the battle music to yourself. Nothing happens.", "You trip over nothing. Smooth.", "A snail moves at you. Slowly. With purpose.",
    "Out of nowhere, a party horn goes off. Nobody is here.", "You see your reflection in a puddle. You look tired. Drink water.",
    "A hawk screams. Then apologizes.", "The background music changes key. Ominous.", "You feel a sudden urge to reorganize your inventory.",
    "A tumbleweed rolls past. It's not even the desert.", "Somewhere a dog barks. Then a cat. Then a mimic.",
  ];

  /* ================= BACKGROUNDS (character creation) ================= */
  G.BACKGROUNDS = [
    { id: "philo", n: "Unemployed Philosophy Major", d: "Deep thoughts. No money. Big Rizz from talking about the void.", s: { rizz: 2, atk: -1 }, gold: 10, items: ["diploma", "twig"], perk: "Poetic and nerdy flirts are stronger.", flirt: { poetic: 12, nerdy: 12 } },
    { id: "barista", n: "Barista Knight", d: "Can make 400 lattes an hour. Can't make rent.", s: { atk: 1, vibes: 2 }, gold: 20, items: ["frying_pan", "latte", "latte"], perk: "Coffee and drinks give double Vibes.", drinks: true },
    { id: "crypto", n: "Crypto Bro (Reformed)", d: "Lost it all on MoonCoin. Still has MoonCoin.", s: { luck: -1 }, gold: 60, items: ["mooncoin", "mooncoin", "mooncoin", "selfie_stick"], perk: "Shops pay 20% more when you sell.", sellBonus: 0.2 },
    { id: "influencer", n: "Influencer (12 Followers)", d: "Content first. Safety second. Rent third.", s: { rizz: 3, def: -1 }, gold: 25, items: ["selfie_stick", "cool_shades"], perk: "Bold and cheesy flirts are stronger.", flirt: { bold: 12, cheesy: 12 } },
    { id: "bard", n: "Lactose Intolerant Bard", d: "Sings beautifully. Cannot eat cheese. Lives in fear of the Cheese Goddess.", s: { rizz: 2, luck: 1 }, gold: 20, items: ["ukulele", "water"], perk: "Big rizz. But cheese hurts you.", lactose: true, flirt: { poetic: 10 } },
    { id: "gymrat", n: "Gym Rat", d: "Never skips leg day. Skips every other day.", s: { atk: 3, hp: 10, rizz: -1 }, gold: 15, items: ["club", "protein"], perk: "Orcs and minotaurs like you more.", gymBro: true },
    { id: "childstar", n: "Retired Child Actor", d: "Peaked at age 9. Has a catchphrase nobody remembers.", s: { luck: 2, rizz: 1 }, gold: 30, items: ["participation", "headshot", "pool_noodle"], perk: "Lucky. Like, suspiciously lucky.", },
    { id: "theater", n: "Theater Kid", d: "Everything is a performance. Especially fights.", s: { rizz: 2, vibes: 1 }, gold: 15, items: ["umbrella", "flowers"], perk: "Skills cost 1 less Vibe.", cheapSkills: true },
    { id: "manager", n: "Middle Manager", d: "Circles back. Touches base. Has a lanyard.", s: { def: 2 }, gold: 35, items: ["lanyard", "newspaper", "latte"], perk: "Shops are 10% cheaper.", disc: 10 },
    { id: "online", n: "Chronically Online", d: "Knows every meme. Has not seen the sun in a while.", s: { luck: 2, def: -1 }, gold: 20, items: ["spork", "energy_drink", "bottled_wifi"], perk: "Unhinged and nerdy flirts are stronger.", flirt: { unhinged: 12, nerdy: 12 } },
    { id: "plant", n: "Plant Parent", d: "Has 47 plants. Talks to them. They talk back here.", s: { hp: 5, luck: 1 }, gold: 20, items: ["twig", "flowers", "water"], perk: "Heal 1 HP every 3 steps.", regen: true },
    { id: "gapyear", n: "Gap Year Backpacker", d: "Found yourself. Lost your passport.", s: { atk: 1, def: 1, rizz: 1, luck: 1 }, gold: 15, items: ["kitchen_knife", "half_sandwich", "water"], perk: "A little bit of everything.", },
  ];

  /* ================= PLAYER SKILLS ================= */
  G.SKILLS = [
    { id: "yeet", n: "YEET", lvl: 1, cost: 3, d: "A huge hit (x1.9 damage). 25% chance to miss." },
    { id: "grass", n: "Touch Grass", lvl: 1, cost: 4, d: "Heal 35% of your max HP." },
    { id: "gaslight", n: "Gaslight", lvl: 2, cost: 3, d: "Confuse the enemy for 2 turns. 'That attack never happened.'" },
    { id: "rizzblast", n: "Rizz Blast", lvl: 3, cost: 5, d: "Damage from your Rizz. Also raises her affection." },
    { id: "doomscroll", n: "Doomscroll", lvl: 4, cost: 2, d: "Something random happens. Could be great. Could be bad." },
    { id: "mainchar", n: "Main Character Moment", lvl: 5, cost: 7, d: "Every hit is a crit for 3 turns." },
    { id: "uno", n: "Uno Reverse", lvl: 6, cost: 5, d: "Reflect her next attack back at her." },
    { id: "mom", n: "Call Your Mom", lvl: 8, cost: 8, d: "Your mom yells at the enemy. Massive damage. Emotional cost." },
  ];

  /* ================= STATUS EFFECTS (exploration) ================= */
  G.EFFECTS = {
    mercury: { n: "Mercury Retrograde", i: "☿", m: { luck: -3 }, bad: true },
    courage: { n: "Liquid Courage", i: "🍺", m: { rizz: 5 } },
    lucky: { n: "Lucky", i: "🍀", m: { luck: 5 } },
    pumped: { n: "Pumped", i: "💪", m: { atk: 3 } },
    poison: { n: "Poisoned", i: "🤢", bad: true, dot: 2 },
    frog: { n: "You Are a Frog", i: "🐸", m: { atk: -99, rizz: -3 }, bad: true },
    trippy: { n: "Seeing Colors", i: "🌈", m: { luck: 2 } },
    blessed: { n: "Blessed", i: "✨", m: { luck: 3, def: 1 } },
    downbad: { n: "Down Bad", i: "🥺", m: { rizz: 3, def: -2 } },
    ick: { n: "The Ick", i: "🤮", m: { rizz: -3 }, bad: true },
    evicted: { n: "Evicted", i: "📦", m: { def: -2, rizz: -2 }, bad: true },
    jitter: { n: "Jittery", i: "⚡", m: { atk: 1, luck: -1 } },
    hydrated: { n: "Hydrated", i: "💧", m: { regen: 1 } },
    viral: { n: "Went Viral", i: "📈", m: { rizz: 4, luck: 2 } },
    sad: { n: "Big Sad", i: "😢", m: { atk: -1, rizz: -1 }, bad: true },
    mainchar: { n: "Main Character", i: "🌟", m: { atk: 3, rizz: 3 } },
    cringe: { n: "Cringe", i: "😬", m: { rizz: -2 }, bad: true },
    kevinlove: { n: "Kevin Approves", i: "🪨", m: { luck: 2 } },
    kevinsad: { n: "Kevin Is Sad", i: "🪨", m: { luck: -2 }, bad: true },
    cheesy: { n: "Cheese Blessed", i: "🧀", m: { def: 2, regen: 1 } },
    hangry: { n: "Hangry", i: "😤", m: { atk: 2, rizz: -2 } },
    glowup: { n: "Glow Up", i: "💅", m: { rizz: 3, luck: 1 } },
  };

  /* ================= GODS (all goddesses, obviously) ================= */
  G.GODS = [
    { id: "gouda", n: "The Great Gouda", t: "Goddess of Cheese", cost: 4, d: "Turns everything in your bag into cheese." },
    { id: "duck", n: "Quackarina", t: "Goddess of Rubber Ducks", cost: 3, d: "Ducks. Everything. Ducks." },
    { id: "bread", n: "Saint Sourdough", t: "Patron of Carbs", cost: 4, d: "Everything becomes bread. Carbs are love." },
    { id: "bling", n: "Blingdora", t: "Goddess of Bling", cost: 5, d: "Gold-plates your stuff. Worth way more." },
    { id: "crab", n: "Crabigail", t: "The Crab Mother", cost: 4, d: "Everything becomes crab. Crabs pinch." },
    { id: "glitter", n: "Glitterella", t: "Goddess of Sparkle", cost: 4, d: "Bedazzles your whole bag. +Rizz." },
    { id: "haunt", n: "Spookella", t: "Goddess of Spooky", cost: 4, d: "Haunts your stuff. Stats change randomly." },
    { id: "nap", n: "Nappia", t: "Goddess of Naps", cost: 2, d: "Full heal. But you sleep 10 hours." },
    { id: "chaos", n: "Chaotica", t: "Goddess of Pure Chaos", cost: 5, d: "Rerolls your stats. Great or awful." },
    { id: "mid", n: "Mediocra", t: "Goddess of Mid", cost: 3, d: "All main stats become the average. Perfectly mid." },
    { id: "wifi", n: "Saint Wi-Fiona", t: "Patron of Signal", cost: 3, d: "Reveals the map around you." },
    { id: "karma", n: "Karmella", t: "Goddess of Karma", cost: 3, d: "Rewards lovers. Punishes fighters." },
    { id: "therapy", n: "Dr. Thera-Pyst", t: "Goddess of Therapy", cost: 2, d: "Removes curses. Charges 60 gold. 'See you next week.'" },
    { id: "void", n: "The Void", t: "She Stares Back", cost: 6, d: "Takes something. Gives something. Maybe." },
    { id: "algorithm", n: "The Algorithm", t: "She Is Watching", cost: 3, d: "Gives you what she thinks you want." },
    { id: "rent", n: "Our Lady of Rent", t: "Goddess of Housing", cost: 4, d: "Might pay some rent. Might raise it." },
    { id: "hydra", n: "Hydratia", t: "Goddess of Drinking Water", cost: 1, d: "Have you had water today? Be honest." },
    { id: "luckintern", n: "Lady Luck's Intern", t: "Unpaid Goddess", cost: 3, d: "Luck up. Or down. She's new at this." },
    { id: "rizzgod", n: "Rizzlemina", t: "Goddess of Rizz", cost: 5, d: "Blesses your Rizz. Or curses you with cringe." },
  ];

  /* ================= SHOPS ================= */
  G.SHOPS = {
    junk: { n: "Gertrude's Junk Emporium", sp: "goblin", pool: { garbage: 6, common: 3, rare: 1 }, fixed: ["rock", "bottlecap"], markup: 1, garbageBuy: 4, greet: "“Welcome to Gertrude's! Everything is 100% stolen! I also BUY garbage. For real money!”" },
    antique: { n: "Antiques & Curses", sp: "vampire", pool: { rare: 3, epic: 2, cursed: 2, legendary: 0.4 }, markup: 1.5, greet: "“Everything here is at least 300 years old. Including me. Don't touch the cursed shelf. Or do.”" },
    crypto: { n: "The Crypto Witch", sp: "witch", pool: { common: 2, rare: 1 }, fixed: ["mooncoin", "mooncoin", "mooncoin", "mystery_potion", "bottled_wifi"], markup: 1.2, greet: "“MoonCoin is going to the moon! It's also going to zero! Both! Buy now!”" },
    etsy: { n: "Handmade by Fern (Artisanal)", sp: "dryad", pool: { common: 3, rare: 2, epic: 0.6 }, types: ["trinket", "hat", "armor"], markup: 2, greet: "“Everything is handmade, small-batch, ethically sourced and costs 4x more. Thank you for supporting small business!”" },
    mlm: { n: "Boss Babe Essentials", sp: "fairy", fixed: ["essential_oil", "essential_oil", "essential_oil", "essential_oil", "essential_oil"], pool: { common: 1 }, markup: 3, mlm: true, greet: "“Hey hun!! 💕 Have you ever wanted to be your own boss? Let me tell you about an OPPORTUNITY.”" },
    thrift: { n: "Thrift Mimic", sp: "mimic", pool: { garbage: 3, common: 4, rare: 2, cursed: 1.5 }, markup: 0.6, bites: true, greet: "“Everything's cheap! Reach inside me and grab what you want! I won't bite! (I might bite.)”" },
    gym: { n: "Gains Shop", sp: "orc", pool: { common: 3, rare: 2, epic: 0.4 }, fixed: ["protein", "protein", "dumbbell"], types: ["weapon", "armor", "potion"], markup: 1, greet: "“WELCOME TO GAINS. NO PAIN NO GAIN. ALSO NO REFUNDS.”" },
    cheese: { n: "Sister Brie's Cheese Cart", sp: "mousegirl", fixed: ["cheese_wedge", "cheese_wedge", "cheese_wedge", "bread", "pizza", "cookie"], pool: { common: 1 }, markup: 1, greet: "“Squeak! Fresh cheese! Aged cheese! Cheese that's older than you!”" },
    black: { n: "Kobold Black Market", sp: "kobold", pool: { cursed: 4, legendary: 0.7, epic: 1, rare: 1 }, markup: 1.3, greet: "“Psst. Yip. You want some cursed stuff? Real cheap. Legendary sometimes. Don't tell the dragon.”" },
    potion: { n: "Bubbles & Brews", sp: "witch", fixed: ["potion", "potion", "big_potion", "smoke_bomb", "holy_water", "liquid_courage", "energy_drink", "luck_elixir"], pool: {}, markup: 1, greet: "“Potions! Elixirs! Questionable liquids! No refunds if you turn into a frog.”" },
    tavern: { n: "The Tipsy Mimic Tavern", sp: "orc", fixed: ["latte", "pizza", "water", "bubble_tea", "liquid_courage", "cold_fries", "potion"], pool: {}, markup: 1, tavern: true, greet: "“Welcome to the Tipsy Mimic! Pull up a stool. Not that one, that's a mimic.”" },
  };

  /* ================= WANDERERS (NPCs with a service) ================= */
  G.WANDERERS = {
    fortune: { n: "Madame Zoltara", t: "Fortune Teller", sp: "witch", svc: "Get your fortune read", cost: 10 },
    therapist: { n: "Dr. Wailsworth", t: "Licensed Therapist", sp: "banshee", svc: "Therapy session (removes curses)", cost: 40 },
    bard: { n: "Lyra Lutestring", t: "Wandering Bard", sp: "elf", svc: "Request a song", cost: 5 },
    trainer: { n: "Coach Brutalia", t: "Personal Trainer", sp: "orc", svc: "Training session (+1 ATK or DEF)", cost: 50 },
    nurse: { n: "Nurse Nibbles", t: "Traveling Nurse", sp: "mousegirl", svc: "Get patched up", cost: 15 },
    cartographer: { n: "Skyla Maps", t: "Cartographer", sp: "harpy", svc: "Buy a map of the area", cost: 25 },
    sphinx: { n: "The Sphinx", t: "Riddle Enjoyer", sp: "sphinx", svc: "Answer a riddle", cost: 0 },
    influencer: { n: "Brittany Glowup", t: "Influencer", sp: "elf", svc: "Do a collab", cost: 0 },
    lost: { n: "Twinkle", t: "Lost Tourist", sp: "fairy", svc: "Give directions", cost: 0 },
    cheese_nun: { n: "Sister Camembert", t: "Nun of the Holy Cheese", sp: "mousegirl", svc: "Receive a cheese blessing", cost: 5 },
    stylist: { n: "Glamora", t: "Traveling Hairstylist", sp: "kitsune", svc: "Get a glow up", cost: 30 },
  };

  G.RIDDLES = [
    { q: "What has keys but can't open locks?", a: ["A piano", "My landlord", "A goblin"], c: 0 },
    { q: "What gets wetter the more it dries?", a: ["A towel", "A slime", "My eyes during a sad movie"], c: 0 },
    { q: "What has a head and a tail but no body?", a: ["A coin", "A ghost", "My ex"], c: 0 },
    { q: "What goes up but never comes down?", a: ["Your age", "Rent", "A harpy"], c: 1, alt: "Technically both age AND rent. The sphinx accepts it." },
    { q: "The more you take, the more you leave behind. What am I?", a: ["Footsteps", "Snacks", "Emotional baggage"], c: 0 },
    { q: "What can you catch but not throw?", a: ["A cold", "Feelings", "A fish"], c: 1, alt: "Feelings. Correct. The sphinx blushes." },
    { q: "I'm always in front of you but you can't see me. What am I?", a: ["The future", "My glasses", "Your problems"], c: 0 },
  ];

  /* ================= MISC TEXT POOLS ================= */
  G.NARRATOR = [
    "Wow. Great choice. Really.", "The narrator is not impressed.", "Bold move. Stupid, but bold.", "The narrator sighs audibly.",
    "Interesting. In the worst way.", "That's one way to do it. The wrong way.", "The audience gasps. There is no audience.",
    "You're doing great, sweetie. (You're not.)", "The narrator has seen better. From goblins.", "Ah yes. The classic.",
    "This is going in the blooper reel.", "The narrator takes a long sip of tea.", "Truly. A choice was made.",
  ];
  G.NOTIFS = [
    "📱 Mom: did you eat?", "📱 Your ex viewed your story.", "📱 The Language Owl is disappointed in you.", "📱 Bank: your balance is sad.",
    "📱 Group chat: 47 new messages.", "📱 Reminder: rent is due soon.", "📱 Someone you don't know liked a photo from 2016.",
    "📱 Your screen time is up 400% this week.", "📱 Calendar: Therapy at 3pm (you missed it).", "📱 Mom: call me.", "📱 Mom: why aren't you answering",
    "📱 Weather: it's raining frogs.", "📱 New match! (It's a mimic.)", "📱 Your package was delivered to a goblin.", "📱 LinkedIn-ish: You appeared in 0 searches.",
    "📱 Low battery: 1%.", "📱 Storage full. Delete Kevin?", "📱 Your fitness ring: you stood up once today.",
  ];
  G.ADS = [
    { t: "HOT SINGLE MIMICS IN YOUR AREA", s: "They're boxes. They're lonely. They have teeth." },
    { t: "DOWNLOAD MORE RAM", s: "Free! Totally safe! 100% not a virus!" },
    { t: "LOCAL LICH DISCOVERS ONE WEIRD TRICK TO LIVE FOREVER", s: "Necromancers HATE her!" },
    { t: "Are you a goblin? You may be owed compensation.", s: "Call 555-YOINK today." },
    { t: "BUY MOONCOIN", s: "It's going to the moon. Or zero. Either way, exciting." },
    { t: "Tired of being a frog?", s: "Try Princess Kiss™. Results not guaranteed." },
    { t: "Mimic Mattress: the bed that eats you back", s: "Use code RIZZ for 10% off death." },
    { t: "You won't BELIEVE what this orc can bench", s: "Number 7 will crush you. Literally." },
    { t: "Raid: Shadow Leg Day", s: "Download the game everyone is forced to watch ads for." },
  ];
  G.KEVIN = [
    "Kevin is staring at you. He wants attention.", "Kevin feels left out.", "Kevin looks hungry. Kevin is a rock. Kevin is never hungry.",
    "Kevin just wants to be held.", "Kevin heard you say 'it's just a rock'. Kevin is hurt.",
  ];
  G.EX_LINES = ["You smell the hoodie. Mistake. Big sad.", "You remember the time they forgot your birthday.", "The hoodie whispers 'u up?'", "You wonder if they think about you. They don't."];
  G.DEATHS = {
    default: ["Died doing what they loved: making bad decisions.", "Skill issue.", "Their last words were 'watch this'.", "Respawn not found."],
    rent: ["Evicted from life itself."],
  };
  G.REST_DREAMS = [
    "You dream about a giant cheese wheel. It loves you.", "You dream you paid rent on time. A nightmare, really.", "You dream of a toaster with wings. It's a sign.",
    "You dream about being in school without pants. Classic.", "You dream about Kevin. Kevin is a rock. Even in dreams.",
    "You dream of a world where your phone is always at 100%.", "You dream about your crush. She's a slime now. Still cute.",
    "You don't dream. Just void. Restful void.", "You dream you're the Dark Queen's accountant. You wake up sweating.",
  ];
  G.FIGHT_AIR = ["You shadowbox the air. The air wins.", "You throw a punch at nothing. Nothing dodges.", "You challenge a tree to a duel. It doesn't respond. Coward.", "You flex aggressively at the horizon."];
  G.TALK_SELF = ["You talk to yourself. Great conversation.", "You tell yourself a joke. You laugh. Nobody else does.", "You practice pickup lines on a rock. The rock is unmoved.", "“Hello?” you ask the void. The void leaves you on read.", "You narrate your own life out loud. A bird looks concerned."];
  G.TRADE_NONE = ["You try to trade with a rock. The rock declines.", "You offer a squirrel 2 gold for an acorn. It runs away.", "There's no one to trade with. Capitalism pauses for a moment.", "You trade glances with a tree. No deal."];
  G.SEARCH_NOTHING = ["You find… nothing. Not even closure.", "You search carefully. You find your own sense of self-worth. Just kidding. Nothing.", "You find dirt. Premium dirt. Still dirt.", "Nothing here but a vague sense of disappointment.", "You find a note: 'Nothing here. — The Dev'.", "You search the bushes. A bird searches you back."];
})(window.G);
