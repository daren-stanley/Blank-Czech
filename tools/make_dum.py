#!/usr/bin/env python3
"""Builds maps/dum.json: the inside of babička's house in Lhota (one screen, 10 x 9).

ground: w plank floor  X wall (top)  v wall face  O window  K stove / fireplace  A cupboards  D doormat (way out)
deco:   N family table (3 wide)  j chair  Z dresser  Y Christmas tree (appears once Pepík has brought it)
Run: python3 tools/make_dum.py
"""
import json, os

ground = ["XXXXXXXXXX",
          "XAAvOvKvOX",
          "XwwwwwwwwX",
          "XwwwwwwwwX",
          "XwwwwwwwwX",
          "XwwwwwwwwX",
          "XwwwwwwwwX",
          "XwwwwwwwwX",
          "XXXXDDXXXX"]
deco = ["          ",
        "          ",
        "       Z  ",
        "          ",
        "  jNNNj   ",
        "          ",
        "          ",
        "          ",
        "          "]
out = {
    "id": "dum", "name": "Babiččin dům", "w": 10, "h": 9, "start": {"x": 4, "y": 7, "dir": "up"},
    "ground": ground, "deco": deco, "buildings": [], "signs": [],
    # the tree stands by the window once Pepík has carried it in
    "sets": [{"flag": "ste_strom", "at": [[1, 2, "Y"]]}],
    "npcs": [
        {"id": "babicka", "x": 4, "y": 3, "dir": "down", "wander": 0, "when": "ste_ready"},
        {"id": "horakova", "x": 6, "y": 5, "dir": "left", "wander": 0, "when": "ste_ready", "gone": "ste_done"},
        {"id": "klara", "x": 7, "y": 3, "dir": "left", "wander": 0, "when": "f_done"},
        {"id": "anicka", "x": 3, "y": 6, "dir": "right", "wander": 1, "when": "f_done"}],
    "exits": [{"x": 4, "y": 8, "to": "village", "tx": 6, "ty": 8, "dir": "down"},
              {"x": 5, "y": 8, "to": "village", "tx": 6, "ty": 8, "dir": "down"}],
    "items": {
        "K": "[Sporák|A stove|sporák=stove (masculine)]. [Je teplý|It's warm|je=it is · teplý=warm (masculine, matches sporák)].",
        "O": "[Okno|A window|okno=window (neuter)]. [Venku sněží|It's snowing outside|venku=outside · sněží=it snows (sněžit)].",
        "A": "[Skříň|A cupboard|skříň=cupboard (feminine)]. [Je plná talířů|It's full of plates|je=it is · plná=full (feminine) · talířů=plates (genitive plural, after plná)].",
        "N": "[Stůl|The table|stůl=table (masculine)]. [Je prostřený|It's laid|je=it is · prostřený=laid, set (masculine, matches stůl)].",
        "Z": "[Komoda|A dresser|komoda=dresser (feminine)]. [Na komodě je svíčka a fotografie|On the dresser there's a candle and a photograph|na komodě=on the dresser (na + locative: komoda → komodě) · je=there is · svíčka=candle · a=and · fotografie=photograph]. [Je moc malá|It's too small|moc=too, very · malá=small (feminine, matches fotografie)].",
        "Y": "[Stromek|The little tree|stromek=little tree (masculine)]. [Je krásný|It's beautiful|je=it is · krásný=beautiful (masculine, matches stromek)]!"},
}
path = os.path.join(os.path.dirname(__file__), '..', 'maps', 'dum.json')
json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
