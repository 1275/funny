/* =========================================================
   RIZZ QUEST — data_dialogue.js
   Pickup lines, reactions, insults, compliments, dates.
   Styles: cheesy nerdy bold wholesome unhinged poetic
   ========================================================= */
(function (G) {
  "use strict";

  G.STYLES = {
    cheesy: { n: "Cheesy", i: "🧀", c: "#ffc93c" },
    nerdy: { n: "Nerdy", i: "🤓", c: "#4fb3ff" },
    bold: { n: "Bold", i: "🔥", c: "#ff5a3c" },
    wholesome: { n: "Wholesome", i: "🌸", c: "#ff8fc7" },
    unhinged: { n: "Unhinged", i: "🌀", c: "#b07cff" },
    poetic: { n: "Poetic", i: "🌙", c: "#7be0c3" },
  };

  G.PICKUP = {
    cheesy: [
      "Are you Wi-Fi? Because I'm feeling a connection.",
      "Do you have a map? I keep getting lost in your eyes. Also literally, I'm lost.",
      "Are you a parking ticket? Because you've got FINE written all over you.",
      "If you were a vegetable you'd be a cute-cumber.",
      "Do you believe in love at first sight, or should I walk past again? It's a grid. I can do that.",
      "Are you a loot chest? Because I want to open up to you.",
      "Is your name Google? Because you're everything I've been searching for.",
      "You must be tired, because you've been running through my mind all game.",
      "Are you a {sp}? Because you just stole my heart.",
      "I must be a potion, because I'm hopelessly brewing for you.",
      "Are you a critical hit? Because you just did 999 damage to my heart.",
      "Is it hot in here or is it just the lava biome? No, it's you.",
    ],
    nerdy: [
      "You must be the square root of -1, because you can't be real.",
      "Are you a 404 error? Because I can't find anyone like you.",
      "You're like a rare drop. 0.01% chance and I still got you.",
      "Are you a semicolon? Because without you my life throws errors.",
      "Is your stat block public? Because I want to study it.",
      "You're the save point I've been looking for.",
      "My love for you is like pi. Irrational and never-ending.",
      "Are you made of copper and tellurium? Because you're Cu-Te.",
      "I'd min-max my whole build just for you.",
      "You've got more hit points than my heart can handle.",
      "If you were a sorting algorithm, you'd be bubble sort. Slow and sweet. Wait, that sounds bad.",
    ],
    bold: [
      "I'm not saying you're the best monster here, but I'd lose a fight to you on purpose.",
      "Let's skip the battle music and go straight to the romance subplot.",
      "Hit me with your best shot. Literally. Then dinner?",
      "I'm the main character and you're my love interest. It's canon now.",
      "You look like you could beat me up. Please consider it.",
      "I don't usually flirt with monsters. That's a lie. I always do. But you're special.",
      "I'd let you take my last health potion. That's love.",
      "Forget the treasure. You're what I came here for.",
      "One date. If you hate it, you can eat me. Deal?",
      "I'm here, I'm cute, and I'm not leaving until you smile.",
    ],
    wholesome: [
      "You seem like you'd give really good hugs. Like, structurally.",
      "I like your vibe. Not in a weird way. Okay, a little weird.",
      "Hey, drink some water today. You deserve to be hydrated.",
      "You have a really nice energy. Like a warm loaf of bread.",
      "Do you want to hold hands and just walk north for a while?",
      "I'd share my snacks with you. And I NEVER share my snacks.",
      "You make this dungeon feel like a cozy coffee shop.",
      "I think you're neat. That's it. That's the line.",
      "If you were a cloud, you'd be the fluffy kind. The best kind.",
      "I'd knit you a scarf. I can't knit. I'd learn.",
    ],
    unhinged: [
      "I would let you steal my identity. Take my credit score too, it's a 540.",
      "If you kill me I'll respawn just to see you again.",
      "I'd eat a mushroom off the ground for you. I'd eat it anyway. But for you specially.",
      "Marry me and we split rent. Do you know how bad rent is? PLEASE.",
      "I'm not like other adventurers. I'm worse.",
      "My therapist says I should stop flirting with monsters. My therapist isn't here.",
      "You're giving final boss and I'm giving 'never saved the game'.",
      "I'd fight a goose for you. Two geese. That's my limit. Three geese.",
      "Let's commit crimes together. Small ones. Like jaywalking.",
      "I've already told my mom about you. She's concerned.",
      "I'd let you put me in your hoard.",
      "Step on me. Respectfully. With love.",
    ],
    poetic: [
      "Your eyes are like two moons. Two… monster moons.",
      "Shall I compare thee to a summer's day? No. A summer's day can't bench press me.",
      "I wandered lonely as a cloud. Then I saw you and the cloud said 'damn'.",
      "Your beauty makes the very dungeon walls weep. That might be the damp though.",
      "Roses are red, violets are blue, I'm bad at poems, but I'm good for you.",
      "If stars could talk, they'd say your name. And then something about fusion.",
      "In a world of goblins, you're the… well, you might be a goblin. Still beautiful.",
      "My heart is a haunted house, and you're the only ghost I want.",
      "You are the sunrise after a long night of grinding XP.",
    ],
  };

  /* Reactions for any species, layered with species lines */
  G.REACT = {
    crit: ["Her jaw drops. Her face goes full tomato.", "She covers her face with both hands. Critical rizz!", "She literally swoons. Like in a movie. Hearts everywhere.", "“…Okay. OKAY. Who taught you that?!”"],
    win: ["She giggles and looks away.", "“Heh. Okay, that was kinda cute.”", "She blushes and pretends to be busy.", "“Stop. …Don't stop.”", "Her ears go red. Do all her ears go red? Yes."],
    meh: ["She tilts her head. “…What?”", "She stares at you. Blink. Blink.", "“I've heard worse. Not much worse.”", "She gives you a polite thumbs up."],
    fail: ["“Ew.”", "She makes a face like she smelled a goblin.", "“Did you get that from a cereal box?”", "She fake-laughs. It's worse than a real no.", "“That's the most cringe thing I've heard this century.”"],
    hated: ["She physically recoils. That style is NOT her thing.", "“Never say that to me again. Or anyone. Ever.”"],
  };
  G.COMPLIMENTS = [
    { t: "Compliment her outfit", like: ["vampire", "darkelf", "witch", "elf", "lich", "dragon", "kitsune", "sphinx"], txt: "“Love the fit. Very main character.”" },
    { t: "Compliment her strength", like: ["orc", "minotaur", "troll", "frost", "cyclops", "werewolf", "dragon"], txt: "“You look like you could carry me. And my emotional baggage.”" },
    { t: "Compliment her eyes", like: ["medusa", "cyclops", "arachne", "siren", "fairy", "lamia"], txt: "“Your eyes are incredible. All of them.”" },
    { t: "Compliment her vibe", like: ["mushroom", "slime", "ghost", "dryad", "beegirl", "mousegirl", "banshee"], txt: "“You have the best vibe in this whole biome.”" },
    { t: "Compliment her collection", like: ["goblin", "mimic", "harpy", "kobold", "dragon"], txt: "“Your stuff is so shiny. You have great taste.”" },
    { t: "Compliment her chaos", like: ["imp", "goblin", "troll", "witch", "kitsune"], txt: "“You're a menace and I respect that deeply.”" },
    { t: "Compliment her bones", like: ["skeleton", "zombie", "lich"], txt: "“You have great bone structure. Like, visibly.”" },
  ];
  G.INSULTS = [
    "“You look like you'd lose a fight to a goose.”", "“Your outfit is giving 'clearance bin'.”", "“You're the reason they put instructions on shampoo.”",
    "“You're mid. Aggressively mid.”", "“Your vibe is a wet sock.”", "“I've seen better faces on a potato.”", "“You're the human version of a loading screen.”",
    "“Your energy is 'replied-all to the whole company'.”", "“You have the charisma of a damp rock.”",
  ];
  G.INSULT_REACT = {
    angry: ["She gasps. Then she cracks her knuckles. Uh oh.", "“Oh. Oh you're DEAD.”", "Her eye twitches. That's the 'fight' twitch."],
    cry: ["She bursts into tears and runs away. You feel like a monster. You ARE the monster now.", "Her lip wobbles. She leaves. You made a monster cry."],
    likes: ["“HAH! You've got a mouth on you. I like that.”", "She roasts you back. It's way better. You're both laughing."],
  };

  G.DATES = [
    "You go for coffee. She orders a 'Venti Blood Moon Frappe'. You split a croissant. It's adorable.",
    "You go bowling. She throws the bowling ball through a wall. You both run. Best date ever.",
    "You go to a picnic. Ants invade. She eats the ants. You pretend that's normal.",
    "You watch the sunset on a hill. She says nothing. You say nothing. It's perfect.",
    "You go to karaoke. She sings a power ballad. Three windows break. You cry a little.",
    "You go to an escape room. She eats the escape room. You escape.",
    "You go to a farmers market. She buys 40 cheeses. You carry them.",
    "You go stargazing. She names a star after you. It's 'Snack'.",
    "You go thrift shopping. She tries on 30 hats. Every hat is a 10/10.",
    "You go to a pottery class. You both make an ugly bowl. It's your bowl now.",
    "You go to a haunted house. She IS the scariest thing in it. Both of you scream anyway.",
    "You go for tacos. She eats 14. You eat 3. Respect.",
  ];
  G.SMITTEN = [
    "{n} is officially down bad for you.",
    "{n} looks at you like you're the last slice of pizza.",
    "{n} has hearts in her eyes. Literally. You can see them.",
    "{n} is fully smitten. Absolutely gone. Brain empty, only you.",
  ];
  G.JEALOUS = [
    "{c} saw that. {c} is not happy.", "{c} coughs very loudly behind you.", "{c} mutters something about 'situationships'.",
    "{c} crosses her arms. You'll hear about this later.",
  ];
  G.BREAKUP = [
    "{c} leaves you on read. And leaves. She took the snacks.",
    "{c} says “It's not me, it's you.” Then she leaves.",
    "{c} changed her status to 'single'. In front of you. Then left.",
  ];

  /* Landlady Drakonia: the dragon who wants her rent */
  G.LANDLADY = {
    n: "Landlady Drakonia", t: "Owner of Your Apartment",
    greet: [
      "A shadow covers the sun. Wings. Big wings. Your landlady lands in front of you. “Rent. Is. DUE.”",
      "“Hello, tenant~” Your landlady smiles. Her teeth are swords. “Rent day!”",
      "A dragon lands. She has glasses and a clipboard. “Unit 0,0. You owe me.”",
    ],
    pay: ["“Pleasure doing business~” She flies off counting coins.", "She bites a coin to check it. Then eats it. “Thank you, tenant.”"],
    flirtWin: ["She blushes. Smoke comes out of her nose. “Fine. Two more days. Don't tell the other tenants.”", "“Oh, you're SMOOTH. Two extra days. And fix your sink.”"],
    flirtFail: ["“Flirting doesn't pay rent. Rent is now 50% higher. For emotional damages.”", "She stares. “That line just cost you 50% extra.”"],
    beg: ["She sighs a cloud of smoke. “ONE day. Because I'm nice. I'm not nice.”"],
  };

  /* Dark Queen boss */
  G.BOSS = {
    intro: "A throne made of unpaid invoices. On it: **Queen Malvina, Supreme Overlady of Mild Inconvenience**. She holds the **Golden Spork of Destiny**.",
    lines: ["“You've been flirting with my whole army. Do you know how hard it is to get good help?”", "“The Spork is mine. Destiny is mine. Lunch is MINE.”"],
  };
})(window.G);
