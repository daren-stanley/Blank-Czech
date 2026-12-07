# Vzpomínky (Memories)

A Czech-learning RPG in the style of the 16-bit classics. Daren wakes in a Czech village with no memory and no Czech, and learns the language to find his way.

**Play:** https://daren-stanley.github.io/Blank-Czech/ (install it from the browser menu to use it like an app; it works offline once loaded).

## What's playable (v2.0 – phase 1: engine and village)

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

Plain HTML, JavaScript and canvas, no build step. The map is built by `tools/make_village.py` into `maps/village.json`. `tools/test_game.py` plays the game in Chrome at phone and unfolded sizes. Font: Pixelify Sans (SIL OFL, see `fonts/`). All art is drawn in code.
