# Rizz Quest

A turn-based, first-person fantasy adventure for phone browsers.
You walk a random world square by square, meet monster girls, flirt, trade, fight,
pray to very specific goddesses, and try to pay rent to your landlady (a dragon).

No build step, no libraries, no image files. Everything is drawn in SVG by code.

## Play it

- **On a computer:** open `index.html` in a browser. It works straight from the file system.
- **On a phone:** host the folder anywhere static (for example GitHub Pages:
  repo Settings → Pages → deploy from branch, root folder) and open the URL.
  "Add to Home Screen" gives it an app icon and full screen.
- **One single file:** `dist/rizz-quest.html` has everything inlined. Send it to your phone and open it.
  Rebuild it after changes with `node tools/build.js`.

The game saves itself in the browser (localStorage) after every action.

## Controls

| Control | What it does |
| --- | --- |
| ▲ ◀ ▶ ▼ (or arrow keys / WASD) | Walk north, west, east, south. Each step = 2 hours. |
| Talk | Chat, **Flirt**, Compliment, Gift, Ask for rumors, Insult, use a service |
| Trade | Shop with merchants, or barter with anyone who isn't trying to kill you |
| Fight | Start a turn-based fight |
| Flee | Run from a hostile girl (luck-based) |
| Search | Look for loot, open chests, find traps and Map Fragments |
| Pray | Spend Vibes on a goddess. Results are random and often transform your whole bag |
| Bag | Equip, eat, drink, read, drop |
| Rest | Heal. Free and safe at home. Risky outside |
| In a fight | Attack, Skill, Item, Flirt, Defend, Bribe, Beg, Flee |

Tap the mini-map for the big map. Tap the log to read the whole story. Keys 1–8 press the action buttons.

## What's in it

- **35 monster girl species**, each with her own SVG model, palette, moves, likes, hates,
  pickup-line preferences, special lines and companion perk, plus silly titles ("Grizzelda Who Microwaves Fish").
- **22 personalities** on top of the species, each with her own look, pose, speech style, lines and date taste:
  the **Well-Actually Redditor** (fedora, glasses, finger raised: "Well, ACTUALLY… Source: trust me. Edit: typo."),
  Gym Rat (sportswear, dumbbells, flexing), Diva, E-Girl Gamer, Cottagecore, Goth, Influencer, Theater Kid,
  Astrology Girl, Crypto Girl (laser eyes), Cowgirl, Tsundere, Shy, Chaotic, Sarcastic, Wholesome, Delulu,
  Chronically Online, Girlboss, Eepy, Gremlin, Hopeless Romantic.
- **Detailed models:** every girl has her own proportions (shoulders, bust, waist, hips, thighs), based on one of
  8 builds (regular, petite, tall, athletic with abs, curvy, soft/plus-size, lanky, stocky) plus a random spread.
  Clothes follow her shape, with a simple covered cartoon bust and hips. Poses (flex, hand on hip, peace sign,
  "well actually" point, arms crossed, selfie, blowing a kiss, waving), held items (dumbbell, kettlebell, protein
  shaker, phone, fan, mic, book, boba, rose, wand, staff…), outfits (sportswear, tracksuit, hoodie with text,
  overalls, leather jacket, cardigan, tee + skirt, gowns, robes, armor), patterns, sneakers/boots/heels, striped socks,
  makeup (lipstick, eyeshadow, winged liner), ombre and streaked hair, and accessories (fedora, cowboy hat, cat-ear
  headphones, flower crown, sunglasses, choker, pearls, sweatband, towel, monocle…). Moods change the face and pose:
  hostile, friendly, flirty (wink), smitten (heart eyes).
- **Flirting system:** six line styles (cheesy, nerdy, bold, wholesome, unhinged, poetic), 90+ pickup lines.
  You learn what each species likes and hates; the flirt menu marks it with 💖 / 💀.
- **Romance:**
  - Relationship stages: Stranger → Mutuals → Talking Stage → Situationship → Down Bad → Smitten, with milestone moments.
  - A **dating-app profile** for every girl: age, star sign, looking for, love language, green flag, red flag, ick, anthem, a prompt.
  - **Date mini-game:** pick a spot (coffee shop, karaoke, haunted house, gym date, axe throwing…), then make three choices
    (the talk, a plot twist, the ending). Result: disaster, awkward, cute or perfect. A perfect date gives +1 Rizz forever.
  - **Partner ladder:** party member → dating → girlfriend → engaged (needs a ring) → **wife**. Deep talks, cuddles,
    date nights, gifts. Each step makes her perk stronger. Marriage gives +2 to every main stat and a wedding.
    Tap her name at the top of the screen to spend time with her.
  - Admirers write you love letters and show up again. Exes post cryptic stories and turn up with new partners.
  - Romance events: speed dating, a dating-app match, kiss cam, rizz-off with a rival, Cupid's Intern, fortune cookie soulmate.
  - Menu → 💘 Love Life shows your partner, admirers, exes and notes.
- **180+ items** in garbage, common, rare, epic, legendary and cursed tiers, with random affixes
  ("Unhinged Rusty Sword of Touching Grass") and +levels.
- **Cursed items that mess with the actual game:** UwU text, CAPS LOCK, pirate speak, vowel-eating,
  Comic Sans, grayscale, upside-down view, swapped east/west, shuffled buttons, input lag, kazoo
  on every press, pop-up ads, fake phone notifications, a sarcastic narrator.
- **Worthless junk that hurts you:** Kevin the pet rock (can't be dropped, needs attention),
  1,847 unread emails, wet socks, an angry crab, a 90 kg anvil, a chain letter, an NFT of a rock.
- **19 goddesses.** The Great Gouda turns your whole inventory (equipped stuff too) into cheese.
  Cheese is edible. Cursed cheese is edible too. Others turn everything into rubber ducks, bread,
  crabs, glitter or gold, reroll your stats, make you perfectly mid, or leave you on read.
- **~60 random events:** the flying toaster, raining frogs, a vending machine, a gacha machine,
  the sword in the stone, a tax witch, a loot goblin, a gnome strike, a dog (pet the dog), and more.
- **14 biomes** with their own scenery, colors, particles and spawns, plus a day/night cycle.
- **Shops** (junk dealer that buys garbage, crypto witch, MLM fairy, thrift mimic that bites…),
  **wanderers** (therapist banshee, fortune teller, sphinx with riddles, personal trainer…).
- **Rent** every 5 days to Landlady Drakonia: pay, flirt, beg, pay with an item, or fight her for rent-free life.
- **Goal:** find 3 Map Fragments → the Dark Queen's lair → take the Golden Spork of Destiny by force or by rizz.

## Project structure

```
index.html            page shell: HUD, scene, log, d-pad, action buttons, modal, title
css/style.css         all styling (phone first, centered "device" on wide screens)
js/core.js            shared helpers: random, seeded hash, text curses, synth audio, save/load
js/data_items.js      every item, rarities, affixes, prayer materials (cheese, duck, bread…)
js/data_monsters.js   every species: look, stats, moves, likes, lines, perks; personalities, titles
js/data_world.js      biomes, flavor text, backgrounds, skills, effects, gods, shops, wanderers, riddles
js/data_dialogue.js   pickup lines, reactions, compliments, insults, landlady, boss
js/data_personality.js personalities (look, speech, lines), species style (builds, held items, date taste)
js/data_romance.js    relationship stages, profiles, date mini-game, partner talk, proposals, letters, more lines
js/data_events.js     random events with choices
js/art.js             procedural SVG: girls (build, pose, outfit, held item, makeup, accessories), objects, scenes
js/game.js            state, stats, items, map generation, movement, time, rent, search, rest, prayers
js/combat.js          turn-based fights, skills, enemy AI, fight endings
js/social.js          talk, flirt, gifts, profiles, dates, partner romance, love life, services, shops, landlady
js/ui.js              rendering, buttons, modals, inventory, map, menus, title, game over
js/main.js            boot
tools/build.js        bundles everything into dist/rizz-quest.html
```

Scripts are plain (no modules), so the game also runs from `file://`.
Everything lives on one global object, `G`. The whole save is `G.S`.

## Adding content

- **Item:** add one `I(...)` line in `js/data_items.js`. Give it a rarity, stats, value and a joke.
  Use `fx` for a curse effect and `where: "bag"` if just carrying it should hurt.
- **Monster girl:** copy a species block in `js/data_monsters.js`, change the look palette and parts
  (hair style, eyes, mouth, ears, outfit, body, extras), then add her to a biome's `spawns` in `js/data_world.js`.
- **Event:** add an object to `G.EVENTS` in `js/data_events.js`. Each choice returns the text the player sees.
- **Goddess:** add her to `G.GODS` in `js/data_world.js` and her effect to `GOD_FX` in `js/game.js`.
- **Pickup lines:** add strings to `G.PICKUP` in `js/data_dialogue.js` or `js/data_romance.js`.
- **Personality:** copy one in `js/data_personality.js`. Set her look (accessories, pose, held item), `say` (words she adds) and lines.

## Tone

Silly, flirty, PG-13. Nobody gets explicit. Every character is a woman, including your landlady and every goddess.
