# Vzpomínky (Memories)

A Czech-learning RPG in the style of the 16-bit classics. Daren wakes in a Czech village with no memory and no Czech, and learns the language to find his way.

**Play:** https://daren-stanley.github.io/Blank-Czech/ (install it from the browser menu to use it like an app; it works offline once loaded).

## What's new in v3.1 – chapter 2, part 2: the fields at noon

- **The story goes on** where part 1 stopped: talk to the person by the fountain, then the bus stop, the fields south of the park, and the way home. **Menu → Úkoly** shows what is next. It completes chapter 2 and carries on from your save.
- **Pole (the fields):** a new map, with a farmer who has lost three things in the wheat.
- **Three new crystals** with lessons: **Rozkaz** (commands), **Kolik je hodin?** (telling the time) and **Zdvořilost** (would and could), each with a new memory.
- **Three new monsters:** Divoženka (commands), Klekánice (time), Ohnivec (politeness). And a new boss who must be spoken to politely until the bell has struck twelve times: ty or vy, and everything else from chapter 2.
- **Back button in conversations.** ‹ next to Dál shows the previous lines, as many as you like, with their explanations. The replies wait for you. It works in story scenes too.
- **Notebook.** Tap ☆ on any lesson page (Menu → Vzpomínky → 📖) to keep it. In a battle, 📓 opens your pages, the ones for this question first; it costs nothing. They are also in the Deník under **★ My grammar notes**.
- The English version has all of it, with its own lessons: commands, telling the time, and would / could / should.
- New test: `tools/test_pole.py`.

## What's new in v3.0 – chapter 2, part 1: the market town

- **Městečko.** Once the Queen of the Wisps is beaten, walk the forest road south to its end. A whole new map: a square with a fountain and market stalls, a clock tower, a café, a bakery, a pharmacy, a school, a river and a park. It carries on from your save.
- **Errands in Czech:** ask the way, deliver bread around the town, buy a present, order in the café. **Menu → Úkoly** shows what is next.
- **Three new crystals** with lessons: **Otázky** (question words), **Kde a kam** (being there or going there) and **Minulý čas** (the past tense), each with a new memory.
- **Three new monsters** in the park: Rarášek (question words), Meluzína (kde / kam) and Plivník (past tense). The last two turn up once you have had their lesson.
- The café waitress restores your ❤ for 15 Kč, and if you faint in the town you wake up there.
- The English version has all of it too, with its own lessons: how much / how many, in / at / to, and the present perfect.
- New test: `tools/test_mesto.py`.

## What's new in v2.8 – the 16-bit anime look

- **Everything is redrawn.** You still see ten tiles across, but each has 24 × 24 pixels in place of 16 × 16: shaded roofs, cobbles, trees, water that ripples, chimney smoke, shadows. Inside, the inn and the house have proper walls, furniture and a burning fire.
- **Anime characters.** Everyone has a new village figure that walks in all four directions, and a big portrait for conversations. They smile when you answer well and look puzzled when you don't.
- **Battles** have a taller picture with you in it, sword in hand, and new monsters. A right answer makes you lunge; a wrong one knocks you back.
- **Christmas Eve:** snow settles on roofs, trees and cobbles; at dusk the lamps and windows glow.
- New title picture, and new pictures in the shop and the Deník. Your save carries on as before.

## What's new in v2.7 – full screen on a phone

- The village fills the whole screen, with see-through d-pad and A/B buttons on top. Nothing changes size when someone talks.
- v2.71: everything now fits a narrow cover screen (A was half off it); menus and the journal use the full width, with less scrolling.
- Fixed: pressing A could flash a text box that closed again straight away.

## What's new in v2.6 – learn Czech or English, your own names, a real journal

- **Text over the picture.** Conversations and story scenes now happen in the village: the picture fills the screen, the text box and replies lie over it, a speech bubble shows who is talking, and title cards are a banner across the map. Tap the picture or the box to go on.
- **Learn English (for Czech speakers).** The first screen asks what you want to learn; change it on the title screen or in Menu → Nastavení. The English version is explained in Czech and has its own village, story text, lessons, battle questions and pub menu. Each language has its own save.
- **Names.** Choose the names of the hero and two people in the story, and he or she. Czech endings (vocative, X's, gender) follow the names. Change them in Menu → Nastavení → Jména.
- **Deník** is a notebook: handwritten diary pages that appear as you play, then a page for everyone you meet with a picture and the phrases they taught you. Swipe or use the arrows.
- New test: `tools/test_english.py` reads every conversation in both languages.

## v2.5 – village quests and the first boss

- Two new family quests from babička once Christmas is over (Rodina, Tatínek), each with a small reward.
- Two new lessons for the battles: the object case (akuzativ) and calling someone (vokativ).
- The forester has a job for you once you have collected all six memory crystals.
- A first boss in the bog, a mixed-topic battle that gets tougher at half health.
- New test: `tools/test_boss.py` (phone and wide viewports).

## v2.4 – Štědrý den (Christmas Eve)
- A new game now opens with a short scene under the linden.
- Snow falls over the village once paní Horáková has asked for your help. She appears after you own two memoria crystals.
- Four errands, all in Czech: a live carp from the man on the green (hear the price and pay), things for the potato salad at the shop (accusative, numbers), the Christmas biscuits, and carrying the tree with Pepík (ty, vocative).
- The house on the green opens with your key: a family table, a dresser, a stove and the tree.
- When everything is ready, the evening begins. It is a longer scene with its own Czech phrases to answer.
- **Menu → Úkoly** shows what is left to do. Every errand gives XP, and finishing gives a reward.
- An interrupted scene picks up where it left off when you reopen the game.

## v2.3 – a clearer font and the restaurace

- **Fonts:** the old pixel font made s, z, 2, 5 and 8 look alike, so it's gone. Pick one of four the first time you open the game; change it in Menu → Nastavení.
- **Restaurace U Lípy:** bring the innkeeper his three mushrooms, then talk to him again. The inn opens and you can walk inside.
  - Sit at a free table (walk up to it, press A). You're told what you fancy; find it on the Czech **jídelní lístek**, then order it: **Dám si** + accusative (*polévku*, *svíčkovou*, *guláš*, *smaženého kapra*).
  - The menu, prices and waiter's questions change on every visit. At the end ask for the bill and listen for the price.
  - No mistakes: the meal is free and you get 10 Kč. Otherwise you pay. Either way the food restores HP.
  - Each dish shows its English until you know it. After that, **?** shows it again but costs the free meal.
  - The innkeeper is now behind the bar, where he still rents the room (10 Kč).

## v2.2 – phase 3: the shop and memoria crystals

- **Obchod (the shop):** once the forest road is open, talk to the shopkeeper and the shop opens (her or the shop door). Ask for each thing in Czech – what you ask for goes in the **accusative**: *jeden lektvar*, *jednu nápovědu*, *jedno kouzlo*, *jeden krystal*. A wrong form gets the rule in one line. Sometimes you pay with *Tady máte.*
  - 🧪 lektvar 12 Kč – heals 15, in battle or from the bag · 💡 nápověda 8 Kč – in a battle, takes wrong answers away (doesn't use your turn) · 🔮 kouzlo 15 Kč – in a conversation, shows the whole line in English · 💎 krystal 25 Kč and up (five for sale).
- **Memoria crystals:** something glints on the green under the linden. Each crystal opens a short lesson with the why (ty a vy, být a mít, rod, slovesa, akuzativ, vokativ), ends with a quick check, then gives back a memory. A crystal is only used up once you pass the check.
- **Menu:** *Batoh* (bag: use potions and crystals), *Vzpomínky* (replay any lesson or reread any memory), *Deník* (every phrase you've met, by who said it, with mastery dots; tap to hear).

## Phase 2 (v2.1): battles and the forest

- **Training yard:** after meeting Karel, talk to him again to fight the straw dummy (practice, no damage). Win to get a wooden sword and a potion.
- **The forest road:** show the sword to the forester and he clears the log. Walk south into **Les**.
- **Grammar battles:** each monster is one topic. A right answer hits it, a wrong one hurts you and shows the right answer with its rule. Three right in a row is a critical hit (×2).
  - Skřítek – být and mít · Bludička – noun gender (ten/ta/to, -ý/-á/-é) · Hejkal – present-tense verbs (-at, -it/-et, -ovat)
  - Question types: multiple choice and build-a-sentence tiles.
  - Potions (🧪) heal 15 but use your turn; you can flee. Faint and you wake at the inn, minus a quarter of your koruna.
- **Koruna (Kč), XP and levels:** wins pay coins and XP; levelling up raises max HP. Monsters come back after a couple of minutes.
- **Inn:** the innkeeper rents a room (10 Kč) to restore HP, and has a mushroom errand (pick them in the forest; they regrow daily).
- Menu → Postava shows level, HP, coins, potions and your hit rate per grammar topic.

## Phase 1 (v2.0): engine and village

- Walk around **Lhota**: the village green with its linden tree, the inn U Lípy, the shop, the chapel, the pond, the training yard and the road to the forest.
- Talk to seven villagers (and a cat and a dog). Each conversation asks you to pick the right Czech reply: **ty or vy**, **být**, **mít** and **jmenovat se**. A wrong reply confuses them, shows the rule in one line, and you try again.
- **Language fog:** phrases you don't know yet show in English. Hear and use them, and they switch to Czech. Tap any phrase to hear it and see what each word means.
- Read the signs and try the doors (everything opens in later phases).
- XP, streak and phrase progress carry over from Czech Championship.

## How to play

- **D-pad** to walk, **A** to talk or read, **B** for the menu.
- On a keyboard: arrows or WASD, Z or Enter for A, X or Esc for B.
- Menu: progress, settings (sound, voice speed, fog, text size), and a **save code** to back up or move your game.
- No Czech voice? Android: Settings → Accessibility → Text-to-speech → Google → Install voice data → Czech.

## The old course

Czech Championship is kept at `legacy/championship.html` (linked from the menu) and on the `v1-championship` branch.

## For development

Plain HTML, JavaScript and canvas, no build step. Languages and names: `js/lang.js` (how text is written and swapped), `js/en.js` and `js/en_learn.js` (the English version). Maps are built by `tools/make_village.py`, `tools/make_forest.py`, `tools/make_hospoda.py`, `tools/make_dum.py`, `tools/make_mesto.py` and `tools/make_pole.py` into `maps/*.json`. `tools/test_game.py`, `tools/test_battle.py`, `tools/test_shop.py`, `tools/test_restaurace.py`, `tools/test_stedry.py`, `tools/test_boss.py`, `tools/test_mesto.py`, `tools/test_pole.py` and `tools/test_english.py` play the game in Chrome at phone and unfolded sizes. Fonts: Atkinson Hyperlegible Next, Andika, Jersey 20, VT323 and Patrick Hand (all SIL OFL, see `fonts/`). All art is drawn in code: `js/art.js` (scenery), `js/anime.js` (people and animals), `js/monsters.js` (monsters and battle scenes). The story lives in `story/*.dat`, sealed (`tools/story.py`) – please don't decode it, it spoils the game.
