/* =========================================================
   RIZZ QUEST — data_romance.js
   Relationship stages, dating-app profiles, the date
   mini-game, partner talk, proposals, love letters.
   ========================================================= */
(function (G) {
  "use strict";

  /* Affection → stage (shown on every girl) */
  G.STAGES = [
    { min: 0, n: "Stranger", i: "👤" },
    { min: 15, n: "Mutuals", i: "🤝" },
    { min: 35, n: "Talking Stage", i: "💬" },
    { min: 55, n: "Situationship", i: "😳" },
    { min: 75, n: "Down Bad", i: "🥺" },
    { min: 100, n: "Smitten", i: "💘" },
  ];
  G.stageOf = (aff) => G.STAGES.filter((s) => aff >= s.min).pop();
  G.MILESTONES = {
    15: ["She followed you back.", "She laughed at your joke. A real laugh.", "She remembered your name. Wrong, but close."],
    35: ["She saved your contact as '{e}'.", "She's texting her group chat about you. You can feel it.", "She's doing the hair flip thing."],
    55: ["She's started using your inside jokes. You have inside jokes now.", "She stole a snack from you. That's flirting in monster.", "Her friends 'accidentally' leave you two alone."],
    75: ["She's planning your wedding. Silently. In great detail.", "She's wearing your hoodie. You don't own a hoodie. Where did she get it?", "She looks at you like you're the last slice of pizza."],
  };
  G.CONTACT_NAMES = ["Hot Adventurer 🔥", "Do Not Answer (Answer)", "💘💘💘", "Future Ex?", "The One (probably)", "Snack 🍕", "Main Character ✨", "Rent Splitter 🏠"];

  /* Partner status (companion romance ladder) */
  G.COMP_STATUS = {
    party: { n: "Party Member", i: "🤝", mult: 1 },
    dating: { n: "Dating", i: "💕", mult: 1.25 },
    official: { n: "Girlfriend", i: "💖", mult: 1.5 },
    engaged: { n: "Engaged", i: "💍", mult: 1.75 },
    married: { n: "Wife", i: "👰", mult: 2 },
  };

  /* ================= DATING-APP PROFILES ================= */
  G.AGES = {
    goblin: "22 (goblin years)", vampire: "612", orc: "27", slime: "3 weeks", harpy: "24", lamia: "29", mimic: "unknown, she's a box", ghost: "dead since 1987",
    werewolf: "26 (or 4 in dog years)", medusa: "2,500", darkelf: "340", dragon: "900 (24 in dragon years)", mushroom: "she's a fungus, it's complicated", skeleton: "rude to ask",
    zombie: "28 + 40 undead", fairy: "19 (fairy years)", kobold: "15 (kobold adult)", imp: "666 (she thinks that's funny)", arachne: "31", siren: "25", minotaur: "28",
    witch: "300 (looks 29, skincare)", troll: "online since 2009", gargoyle: "800", banshee: "unclear, she's been screaming since 1300", kitsune: "1,000 (looks 23)", frost: "4 meters",
    lich: "3,000. She's tired.", cyclops: "26", beegirl: "2 months (old for a bee)", elf: "400", mousegirl: "21", sphinx: "4,000", dryad: "300 (tree rings)", darkqueen: "None of your business",
  };
  G.PROFILE = {
    signs: ["Aries ♈", "Taurus ♉", "Gemini ♊ (be careful)", "Cancer ♋", "Leo ♌", "Virgo ♍", "Libra ♎", "Scorpio ♏ (run)", "Sagittarius ♐", "Capricorn ♑", "Aquarius ♒", "Pisces ♓", "Ophiuchus (she won't stop talking about it)"],
    hobbies: [
      "collecting bottle caps", "competitive napping", "hating Mondays", "true crime podcasts", "crocheting tiny hats for frogs", "speedrunning dungeons",
      "arguing online", "baking sourdough", "haunting a microwave", "deadlifting carriages", "pottery (badly)", "rating sunsets out of 10", "stealing spoons",
      "karaoke (aggressive)", "thrifting", "forest raves", "writing fanfic", "skincare", "drawing on goblins while they sleep", "learning the ukulele (year 6)",
      "bird watching (to eat)", "tarot", "lifting", "making playlists for her moods (she has 400)", "doom scrolling", "picnics", "running a crypto scam", "reading 3 books at once",
    ],
    green: [
      "tips her bard", "texts back within an hour", "remembers your birthday", "shares her fries", "pets every dog", "apologizes to furniture",
      "has a skincare routine AND a therapist", "will fight your enemies", "sends memes, not paragraphs", "says thank you to the bus driver (a dragon)",
      "makes great soup", "will hold your bag at the gym", "cleans up after her own crimes", "carries snacks for you", "actually reads the lore",
    ],
    red: [
      "says 'I'm not like other girls'", "still talks to her ex (he's a ghost)", "has 400 unread messages", "eats the last slice", "claps when the plane lands",
      "has a podcast", "replies 'k'", "pronounces it 'expresso'", "is in a pyramid scheme", "owns 9 swords, no plates", "uses Comic Sans unironically",
      "keeps a list of everyone who wronged her (you're on it)", "thinks the earth is a cube", "puts pineapple on everything", "chews ice loudly",
      "is 'not a morning person' at 3 PM", "has a 'Live Laugh Loot' sign", "named her sword after her ex", "reads your texts out loud in a voice",
    ],
    icks: [
      "people who chew loudly", "socks with sandals", "when you run up stairs", "slow walkers", "when you say 'yummers'", "clapping at movies",
      "people who reply-all", "low battery anxiety", "cargo shorts", "wet sleeves", "when your sword squeaks", "untied boots", "people who say 'adventure' with a French accent",
    ],
    love: [
      "Words of affirmation", "Acts of service (killing your enemies)", "Physical touch (headbutts)", "Gift giving (shiny rocks)", "Quality time (staring at you while you sleep)",
      "Sending memes at 3 AM", "Stealing your hoodie", "Roasting you", "Sharing her snacks (a huge deal)", "Parallel play: we both doomscroll, together",
    ],
    looking: [
      "Something casual", "Someone to split rent with", "My 7th spouse", "A gym partner", "Someone who won't ghost me (I'm a ghost)", "A co-op partner",
      "Long-term, short-term, mid-term, any term", "Someone to carry my bags (I have 900 bags)", "Not you. Unless?", "A sugar adventurer",
      "A plus-one for my cousin's goblin wedding", "My soulmate (or a snack)", "Vibes. Only vibes.", "A villain arc partner",
    ],
    prompts: [
      ["My most irrational fear:", ["geese", "being perceived", "ducks that look at me too long", "running out of snacks", "the number 7", "rent day", "mirrors (vampire problems)"]],
      ["The way to win me over:", ["bring snacks", "fight someone for me", "know all the lore", "a good playlist", "let me win at cards", "compliment my horns", "pet my familiar"]],
      ["I'm weirdly attracted to:", ["people who can parallel park a carriage", "confidence", "a nice sword", "nerds", "people who are bad at flirting", "people who smell like bread"]],
      ["Unpopular opinion:", ["cereal is a soup", "goblins are the main characters", "rent is a scam", "sleeping is a hobby", "wizards are overrated", "pineapple belongs on pizza"]],
      ["My toxic trait:", ["I think I can fight a dragon", "I leave people on read for fun", "I name every rock", "I start drama for content", "I say 'one more run' 40 times"]],
      ["Together, we could:", ["rob a bank (legally)", "start a podcast", "adopt 6 cats", "take over a small kingdom", "open a bakery", "split rent and live forever"]],
      ["I geek out on:", ["mushrooms", "ancient curses", "bridge architecture", "lore", "skincare ingredients", "medieval tax law", "gym splits"]],
    ],
    anthems: ["Wonderwall (Lute Cover)", "Goblin Girl Summer", "Rent Is Due (Remix)", "Situationship Blues", "Down Bad Ballad", "Hot Single Mimics", "Main Character Theme", "Ode to Cheese", "Slay All Day", "Haunted (Taylor's Ghost Version)"],
  };

  /* ================= THE DATE MINI-GAME ================= */
  G.DATE_SPOTS = [
    { id: "coffee", n: "Cozy coffee shop", i: "☕", tags: ["cozy"], cost: 6, intro: "You grab a corner table. The barista is a slime. She writes your name as 'Snack'." },
    { id: "bowling", n: "Bowling alley", i: "🎳", tags: ["active", "chaotic"], cost: 8, intro: "Rental shoes. Neon lights. A goblin is bowling with a rock." },
    { id: "stars", n: "Stargazing on a hill", i: "🌌", tags: ["cozy", "nerdy"], cost: 0, intro: "You lie on a blanket. The stars are out. So are the mosquitoes." },
    { id: "karaoke", n: "Karaoke bar", i: "🎤", tags: ["chaotic", "fancy"], cost: 10, intro: "The song list is 90% Wonderwall. The other 10% is also Wonderwall." },
    { id: "picnic", n: "Meadow picnic", i: "🧺", tags: ["cozy"], cost: 4, intro: "Checkered blanket. Sandwiches. A bee is already interested." },
    { id: "haunted", n: "Haunted house", i: "👻", tags: ["spooky", "chaotic"], cost: 8, intro: "The ghosts here are unionized. They jump-scare on schedule." },
    { id: "gym", n: "Gym date", i: "🏋️", tags: ["active"], cost: 5, intro: "Romance is spotting each other. Romance is shared pre-workout." },
    { id: "arcade", n: "Retro arcade", i: "🕹️", tags: ["nerdy", "chaotic"], cost: 7, intro: "Token machines. Sticky floors. A claw machine full of mimics." },
    { id: "museum", n: "Museum of Ancient Stuff", i: "🏛️", tags: ["nerdy", "fancy"], cost: 9, intro: "Old pots. Older swords. A painting of a frog in a crown." },
    { id: "rooftop", n: "Rooftop dinner", i: "🌃", tags: ["fancy"], cost: 30, intro: "Candles. Fancy napkins. The menu has no prices. That's bad." },
    { id: "thrift", n: "Thrift store crawl", i: "👗", tags: ["chaotic", "cozy"], cost: 5, intro: "Racks of cursed sweaters. You find a hat with a hat on it." },
    { id: "pottery", n: "Pottery class", i: "🏺", tags: ["cozy", "nerdy"], cost: 12, intro: "Clay everywhere. The teacher is a gargoyle. She's very judgemental." },
    { id: "bonfire", n: "Beach bonfire", i: "🔥", tags: ["active", "cozy"], cost: 0, intro: "Waves. Marshmallows. A siren is singing badly in the distance." },
    { id: "graveyard", n: "Midnight graveyard picnic", i: "🪦", tags: ["spooky", "cozy"], cost: 0, intro: "Candles on tombstones. The skeletons nearby wave politely." },
    { id: "trivia", n: "Tavern trivia night", i: "🧠", tags: ["nerdy", "chaotic"], cost: 6, intro: "Your team name is 'Quiz Khalifa'. The other team is three liches." },
    { id: "axe", n: "Axe throwing", i: "🪓", tags: ["active", "chaotic"], cost: 10, intro: "Safety goggles on. Axes in hand. Nothing could go wrong." },
  ];
  /* Beat 1: what you talk about. Each answer has a flirt style. */
  G.DATE_TALK = {
    wholesome: ["Ask about her hopes and dreams", "Tell her she's easy to talk to", "Ask about her favorite childhood memory"],
    cheesy: ["Tell your best dad joke", "Do finger guns and say 'so, come here often?'", "Make a pun about her species"],
    nerdy: ["Explain your favorite lore theory", "Rank every potion by flavor", "Debate which sword is best, with charts"],
    unhinged: ["Confess a small crime", "Tell her about your rock, Kevin, in great detail", "Ask if she'd still like you if you were a worm"],
    poetic: ["Describe the night sky in her eyes", "Quote an old ballad, badly", "Say something deep about the moon"],
    bold: ["Tell her straight up she's gorgeous", "Hold her hand without asking (she can let go)", "Say 'I'm having the best time with you'"],
  };
  /* Beat 2: something happens */
  G.DATE_MOMENTS = [
    { t: "A waiter trips and spills soup on her.", a: { wholesome: "Give her your jacket", cheesy: "“Soup-er clumsy, huh?”", nerdy: "Explain the physics of the spill", unhinged: "Lick the soup off the table", poetic: "“Even soup can't dim your light.”", bold: "Challenge the waiter to a duel" } },
    { t: "Her ex walks in. With a hotter date.", a: { wholesome: "Squeeze her hand and smile", cheesy: "Make a joke so she laughs loudly", nerdy: "Quietly list her ex's stat weaknesses", unhinged: "Fake a medieval proposal to her right there", poetic: "Tell her the past is just a draft", bold: "Kiss her hand dramatically, in full view" } },
    { t: "It starts raining frogs.", a: { wholesome: "Hold your cloak over her head", cheesy: "“Looks like it's raining… ribbit-ing!”", nerdy: "Explain the meteorology of frog rain", unhinged: "Catch one and propose to it", poetic: "Dance in the frog rain with her", bold: "Pick her up and run for cover" } },
    { t: "A bard walks up and starts playing a love song. At you.", a: { wholesome: "Tip the bard and blush", cheesy: "Sing along. Off-key. On purpose", nerdy: "Correct the bard's chord progression", unhinged: "Steal the lute and play it yourself", poetic: "Write her a verse on a napkin", bold: "Ask her to dance. Right there" } },
    { t: "The bill arrives. It's huge.", a: { wholesome: "Offer to split it", cheesy: "“I'll pay with my charm. Do you take charm?”", nerdy: "Calculate a 23.4% tip precisely", unhinged: "Dine and dash. Together", poetic: "“Some things are worth every coin.”", bold: "Slap your gold down. “I got this.”" } },
    { t: "A goose attacks your table.", a: { wholesome: "Feed the goose so it calms down", cheesy: "“What the duck?!”", nerdy: "Explain geese are basically dinosaurs", unhinged: "Fight the goose. Win", poetic: "Write an elegy for the goose", bold: "Step in front of her. Face the goose" } },
    { t: "She gets something stuck in her teeth.", a: { wholesome: "Tell her quietly and kindly", cheesy: "“You've got a little spinach. And a lot of cute.”", nerdy: "Explain the history of the toothpick", unhinged: "Stick spinach in your own teeth too. Solidarity", poetic: "Say even imperfection looks good on her", bold: "Gently fix it for her" } },
    { t: "A fortune teller walks by and reads your palms.", a: { wholesome: "Ask what the future holds for HER", cheesy: "“Does it say I'm lucky? Because I'm with you.”", nerdy: "Argue palm reading has no peer-reviewed evidence", unhinged: "Ask when you'll die. Excitedly", poetic: "Say you'd rather write your own fate", bold: "“Does it say we end up together?”" } },
    { t: "Your stomach growls. Loudly.", a: { wholesome: "Laugh at yourself and share your snack", cheesy: "“That's my heart. It's hungry for you.”", nerdy: "Explain borborygmi (the word for it)", unhinged: "Growl back at your stomach", poetic: "“Even my body sings when you're near.”", bold: "“Let's get food. My treat.”" } },
    { t: "She trips. You both nearly fall.", a: { wholesome: "Catch her gently", cheesy: "“Falling for me already?”", nerdy: "Blame gravity, then explain gravity", unhinged: "Fall too, on purpose, laughing", poetic: "Say it felt like slow motion", bold: "Catch her. Dip her. Hold eye contact" } },
  ];
  /* Beat 3: how it ends */
  G.DATE_END = {
    wholesome: "Walk her home and say goodnight",
    cheesy: "Finger guns. “See ya later, alligator.”",
    nerdy: "Explain your favorite show for 2 hours",
    unhinged: "Invite her to commit a light crime",
    poetic: "Recite a poem under the moon",
    bold: "Lean in for a kiss (on the cheek, she decides the rest)",
  };
  G.DATE_REACT = {
    great: ["Her eyes light up.", "She laughs so hard she snorts. Then laughs about the snort.", "She leans closer.", "“Okay, you're actually fun.”", "She's smiling at you like an idiot. A cute idiot."],
    ok: ["She smiles politely.", "“Ha. Okay.”", "She nods. It's fine. It's a date.", "She checks her phone. Just once."],
    bad: ["She physically cringes.", "“…Why would you say that.”", "A tumbleweed rolls past. Indoors.", "She looks at the exit. Then back at you. Then the exit."],
  };
  G.DATE_RESULTS = {
    disaster: ["The date was a DISASTER. {n} leaves early. She takes the breadsticks.", "{n} fakes an emergency call. From her mom. Who is a dragon. Who is here. Waving.", "It's so bad that {n} blocks you. In real life. She builds a wall."],
    awkward: ["Awkward. {n} says “this was… nice?” with a question mark.", "{n} gives you a firm handshake goodbye. Ouch.", "Not terrible. Not good. {n} says she'll “text you”. She has no phone."],
    cute: ["Cute date! {n} smiles the whole walk back.", "{n} says she had a really good time. She means it.", "{n} hugs you goodbye. It lasts a bit too long. In a good way."],
    perfect: ["PERFECT DATE. {n} kisses your cheek and runs away giggling.", "{n} says “best date of my life” and immediately texts all her friends.", "Fireworks go off. Real ones. Nobody planned them. {n} is holding your hand."],
  };

  /* ================= PARTNER (COMPANION) TALK ================= */
  G.DEEP_TALK = [
    "She tells you about her childhood. It involved a lot of swamp.", "She admits she's scared of being forgotten. You promise to remember.",
    "You talk about your dreams. Hers is a cottage. Yours is paying rent.", "She asks what your favorite season is. Then explains why it's wrong. Lovingly.",
    "You both rank every monster you've met. You agree on the top 3.", "She tells you her real name. It's 47 syllables. You learn it.",
    "She confesses she practiced talking to you in a puddle's reflection.", "You talk until the stars come out. Then you talk about the stars.",
    "She shows you her secret: a tiny collection of every snack wrapper from your adventure.",
  ];
  G.CUDDLE = [
    "You cuddle under a tree. She's warm. You both fall asleep for 10 minutes.", "She uses you as a pillow. You let her. Heroic.",
    "Cuddle puddle. A squirrel joins. Nobody minds.", "She wraps her {part} around you. It's cozy. It's a little crushing. It's love.",
  ];
  G.ASK_OFFICIAL = {
    yes: ["“YES. Finally! I already changed my status two days ago.”", "She screams. Then hugs you. Then screams again. That's a yes.", "“I thought you'd never ask. I was about to ask YOU. With a sword.”"],
    no: ["“I like you! I'm just… not ready. Ask me again later?”", "“Let's keep it chill for now. But don't stop being cute.”"],
  };
  G.PROPOSAL = {
    yes: ["She cries. You cry. A nearby goblin cries. “YES. YES. A THOUSAND TIMES YES.”", "She tackles you. You both fall over. “That's a yes, idiot.”"],
    no: ["“Whoa. Too fast. Ask me again when we've fought more monsters together.”"],
  };
  G.WEDDING = [
    "The wedding is held in a meadow. Every girl you've ever met shows up. Some of them object. Loudly. It's fine.",
    "The flying toaster officiates. It's a beautiful ceremony. Everyone gets toast.",
    "Your landlady caters the wedding. She charges rent for the chairs.",
    "Kevin is the ring bearer. Kevin does a great job. Kevin is a rock.",
  ];

  /* ================= ADMIRERS + EXES ================= */
  G.LETTERS = [
    "💌 A letter from {n}: “Thinking about you. Here's something I found. Don't make it weird.”",
    "💌 {n} sent a pigeon: “u up?” Attached: a small gift.",
    "💌 A note from {n}: “Our date was the best. I'm keeping the napkin forever.”",
    "💌 {n} wrote you a poem. It rhymes 'adventure' with 'rent-sure'. Also, a gift.",
    "💌 A package from {n}. It contains a gift and 400 heart stickers.",
  ];
  G.EX_EVENTS = [
    "📱 Your ex {n} posted a cryptic story: “some people never change.” It's about you.",
    "📱 {n} viewed your story 14 times.",
    "📱 {n} liked a photo of you from 3 months ago. On purpose.",
    "📱 {n} has a new partner. She's a slime. Good for her. You're fine. -1 Vibe.",
  ];
  G.ADMIRER_VISIT = ["{n} shows up “by coincidence”. She's been following you for three squares.", "{n} is here! She brought snacks. She “happened to be in the area”.", "{n} found you. She's pretending to be surprised. She is not surprised."];

  /* More pickup lines for every style */
  const more = {
    cheesy: [
      "Are you a goblin? Because you just stole the show.", "If you were a potion, you'd be a potion of 'come here'.", "Are you rent? Because I can't stop thinking about you.",
      "You must be a legendary drop, because I've been grinding for you all day.", "Is your name Wi-Fi? Because I'd climb a tower for one bar of you.",
      "Are we in a dungeon? Because I'm trapped in your eyes. And this dungeon.",
    ],
    nerdy: [
      "You're the only quest I'd never skip the dialogue for.", "Our compatibility score is 97%. I did the math. In a spreadsheet.",
      "You raise my stats just by existing.", "Let's form a party. A party of two. Optimal synergy.", "You're my favorite random encounter. Statistically improbable.",
    ],
    bold: [
      "I'm going to be honest: you're the best thing on this map.", "Let's skip the small talk. Dinner. Tonight. Bring your weapon.",
      "Rent is due, but I'd rather spend my gold on you.", "I don't flirt with everyone. I flirt with you. Specifically. Right now.",
      "I'd walk 500 squares for you. And 500 more.",
    ],
    wholesome: [
      "I'd share my last health potion with you. Not even a joke.", "You make every biome feel like home.", "Can I walk you home? It's dangerous out here. Mostly because of me. I'm clumsy.",
      "I saved you the good snack.", "If you ever need someone to fight a goose for you, I'm here.",
    ],
    unhinged: [
      "I've already named our goose.", "Let's get matching cursed rings and never take them off.", "I'd let you haunt me. Professionally.",
      "Would you still love me if I was a mimic? I might be a mimic.", "I'd pay your rent. Not mine. Yours.", "I'd fight the flying toaster for you. I'd lose. But I'd fight.",
    ],
    poetic: [
      "You are the moonlight on my sword, the cheese on my bread.", "Even the dungeon dark looks like starlight when you're near.",
      "I'd write your name in the sky, but the harpies would steal the letters.", "You make my heart beat in 3/4 time.", "If love were a quest, I'd never fast-travel.",
    ],
  };
  Object.keys(more).forEach((k) => { G.PICKUP[k] = G.PICKUP[k].concat(more[k]); });
})(window.G);
