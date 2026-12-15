#!/usr/bin/env python3
"""Builds maps/hospoda.json: the inside of the inn U Lípy (one screen, 10 x 9).

ground: w plank floor  X wall (top)  v wall face  O window  K fireplace  A shelves behind the bar  D doormat (way out)
deco:   B bar counter  M table  j chair  k barrel
Run: python3 tools/make_hospoda.py
"""
import json, os

ground = ["XXXXXXXXXX",
          "XAAAvOvKvX",
          "XwwwwwwwwX",
          "XwwwwwwwwX",
          "XwwwwwwwwX",
          "XwwwwwwwwX",
          "XwwwwwwwwX",
          "XwwwwwwwwX",
          "XXXXDDXXXX"]
deco = ["          ",
        "          ",
        "    k     ",
        " BBB  jMj ",
        "          ",
        "          ",
        " jMj  jMj ",
        "          ",
        "          "]
out = {
    "id": "hospoda", "name": "U Lípy", "w": 10, "h": 9, "start": {"x": 4, "y": 6, "dir": "up"},
    "ground": ground, "deco": deco, "buildings": [], "signs": [],
    "npcs": [
        {"id": "hostinsky", "x": 2, "y": 2, "dir": "down", "wander": 0},
        {"id": "cisnik", "x": 5, "y": 4, "dir": "down", "wander": 1},
        {"id": "vavra", "x": 1, "y": 6, "dir": "right", "wander": 0}],
    "exits": [{"x": 4, "y": 8, "to": "village", "tx": 25, "ty": 13, "dir": "down"},
              {"x": 5, "y": 8, "to": "village", "tx": 25, "ty": 13, "dir": "down"}],
    "items": {
        "K": "[Krb|A fireplace|krb=fireplace (masculine)]. [Je tady teplo|It's warm here|je=it is · tady=here · teplo=warm].",
        "O": "[Okno|A window|okno=window (neuter)]. [Venku je tma|It's dark outside|venku=outside · je=it is · tma=dark, darkness (feminine)].",
        "B": "[Bar|The bar|bar=bar (masculine)]. [Voní tady káva|It smells of coffee here|voní=smells nice · tady=here · káva=coffee (feminine)].",
        "k": "[Sud|A barrel|sud=barrel (masculine)]. [Je v něm pivo|There's beer in it|je=is · v něm=in it · pivo=beer]."},
}
path = os.path.join(os.path.dirname(__file__), '..', 'maps', 'hospoda.json')
json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
