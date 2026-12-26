#!/usr/bin/env python3
"""Builds maps/mesto.json (the market town) and maps/kavarna.json (its café) as JSON tile grids.

ground chars: . grass  = dirt path  : cobbles  ~ river  # bridge planks
deco chars:   as in make_village.py, plus  V fountain (2x2)  S market stall (2 wide)  H bus stop  p flower tub
Run: python3 tools/make_mesto.py   (checks that everything is reachable)
"""
import json, os, random
from collections import deque

W, H = 34, 42
random.seed(23)
ground = [['.'] * W for _ in range(H)]
deco = [[' '] * W for _ in range(H)]


def rect(layer, x0, y0, x1, y1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            layer[y][x] = ch


# roads and the square
rect(ground, 16, 0, 17, 9, '=')           # from the forest
rect(ground, 18, 2, 33, 3, '=')           # the bus road, off to the east
rect(ground, 8, 9, 25, 21, ':')           # náměstí, the square
rect(ground, 3, 14, 8, 15, ':')           # past the bakery
rect(ground, 3, 20, 8, 21, ':')           # past the school
rect(ground, 25, 15, 31, 16, ':')         # past the café
rect(ground, 25, 21, 31, 22, ':')         # past the post office
rect(ground, 25, 9, 30, 10, ':')          # past the bookshop
rect(ground, 16, 22, 17, 41, '=')         # over the bridge, through the park, out to the fields
rect(ground, 0, 25, W - 1, 26, '~')       # the river
rect(ground, 16, 25, 17, 26, '#')
rect(ground, 6, 31, 16, 31, '=')          # park paths
rect(ground, 17, 34, 27, 34, '=')
rect(ground, 6, 31, 6, 36, '=')
rect(ground, 22, 29, 25, 31, '~')         # duck pond
rect(ground, 23, 28, 25, 28, '~')

# tree border, open to the north, the east (bus road) and the south
for y in range(H):
    for x in range(W):
        if ground[y][x] != '.':
            continue
        if x < 2 or x > W - 3 or y < 2 or y > H - 3:
            deco[y][x] = 'T' if (x + y) % 3 else 't'
for y in (2, 3):
    deco[y][W - 1] = 'b'                  # the road goes on, but you do not

buildings = [
    {"id": "radnice", "kind": "chapel", "clock": True, "mark": "crown", "x": 8, "y": 3, "w": 7, "h": 5, "door": [11, 7], "roof": "grey", "wall": "cream",
     "door_say": "[Radnice|The town hall|radnice=town hall (feminine)]. [Je zavřená|It's closed|je=it is · zavřená=closed (feminine, matches radnice)]."},
    {"id": "lekarna", "kind": "house", "mark": "cross", "x": 19, "y": 4, "w": 5, "h": 4, "door": [21, 7], "roof": "red", "wall": "mint",
     "door_say": "[Lékárna|The pharmacy|lékárna=pharmacy (feminine)]. [Je zavřená|It's closed|je=it is · zavřená=closed (feminine, matches lékárna)]."},
    {"id": "knihy", "kind": "house", "mark": "book", "x": 25, "y": 5, "w": 5, "h": 4, "door": [27, 8], "roof": "brown", "wall": "pink",
     "door_say": "[Knihkupectví|The bookshop|knihkupectví=bookshop (neuter)]. [Otevřeme po Novém roce|We'll open after New Year|otevřeme=we'll open (otevřít · my) · po Novém roce=after New Year (po + locative)]."},
    {"id": "pekarna", "kind": "shop", "mark": "bread", "x": 2, "y": 10, "w": 6, "h": 4, "door": [5, 13], "roof": "brown", "wall": "yellow",
     "door_say": "[Pekárna|The bakery|pekárna=bakery (feminine)]. [Voní chlebem|It smells of bread|voní=smells nice (vonět · ona) · chlebem=of bread (instrumental: chléb → chlebem)]."},
    {"id": "skola", "kind": "house", "mark": "abc", "x": 2, "y": 16, "w": 6, "h": 4, "door": [4, 19], "roof": "red", "wall": "blue",
     "door_say": "[Škola|The school|škola=school (feminine)]. [Děti mají prázdniny|The children are on holiday|děti=children · mají=have (mít · oni) · prázdniny=school holidays (always plural)]."},
    {"id": "kavarna", "kind": "shop", "mark": "cup", "x": 26, "y": 11, "w": 6, "h": 4, "door": [29, 14], "roof": "red", "wall": "pink",
     "door_say": "[Kavárna|The café|kavárna=café (feminine)]. You promised to ask the way first. The policeman is by the bridge."},
    {"id": "posta", "kind": "house", "mark": "letter", "x": 26, "y": 17, "w": 6, "h": 4, "door": [28, 20], "roof": "grey", "wall": "yellow",
     "door_say": "[Pošta|The post office|pošta=post office (feminine)]. [Dnes je zavřeno|It's closed today|dnes=today · je zavřeno=it's closed]."},
]

deco_at = {
    # the square
    (16, 13): 'V', (17, 13): 'V', (16, 14): 'V', (17, 14): 'V',
    (10, 17): 'S', (11, 17): 'S', (20, 17): 'S', (21, 17): 'S', (10, 12): 'S', (11, 12): 'S',
    (12, 17): 'c', (22, 17): 'c', (12, 12): 'k',
    (9, 9): 'l', (24, 9): 'l', (9, 21): 'l', (24, 21): 'l', (14, 22): 'l', (19, 22): 'l',
    (14, 13): 'n', (19, 13): 'n', (14, 9): 'p', (19, 9): 'p', (22, 12): 'p', (13, 20): 'p', (20, 20): 'p',
    # beside the buildings
    (8, 13): 'p', (25, 14): 'p', (25, 20): 'p', (8, 19): 'p',
    # the bus stop
    (20, 1): 'H', (22, 1): 'n',
    # by the river
    (12, 24): 'n', (21, 24): 'n', (10, 24): 'b', (23, 24): 'b', (5, 24): 'T', (28, 24): 'T',
    # the park
    (15, 30): 'l', (18, 33): 'l', (9, 30): 'n', (12, 30): 'n', (21, 33): 'n', (24, 33): 'n', (8, 33): 'u', (12, 35): 'r', (21, 31): 'R', (26, 30): 'R', (26, 28): 'b',
    (9, 36): '*', (13, 28): '*', (20, 36): '*', (24, 36): '*', (28, 32): '*', (4, 29): '*',
}
for (x, y), ch in deco_at.items():
    deco[y][x] = ch
# trees in the park, clear of the paths and the glades where things wander
for (x, y) in [(4, 28), (7, 28), (10, 27), (14, 27), (19, 28), (29, 28), (31, 30), (3, 32), (3, 35), (9, 34), (14, 34), (14, 38), (10, 38), (6, 38), (3, 38), (19, 31), (20, 38), (24, 38), (28, 38), (30, 36), (29, 34), (19, 36), (31, 33)]:
    if deco[y][x] == ' ' and ground[y][x] == '.':
        deco[y][x] = random.choice('TTtb')
for (x, y) in [(6, 5), (3, 6), (5, 8), (3, 4), (31, 7), (31, 9), (15, 5), (2, 22), (5, 22), (31, 24), (2, 24), (6, 3), (24, 4)]:
    if deco[y][x] == ' ' and ground[y][x] == '.':
        deco[y][x] = random.choice('Tb*')

signs = [
    {"x": 15, "y": 2, "say": "[Městečko|The market town|městečko=little town (město + -ečko, neuter)]"},
    {"x": 15, "y": 11, "say": "[Náměstí|The square|náměstí=town square (neuter)]"},
    {"x": 18, "y": 23, "say": "[Do parku|To the park|do=to, into (+ genitive) · parku=park (park → parku after do)] ↓"},
    {"x": 15, "y": 38, "say": "[Do polí|To the fields|do=to, into (+ genitive) · polí=fields (genitive plural of pole)] ↓"},
]
for s in signs:
    deco[s["y"]][s["x"]] = 's'

npcs = [
    {"id": "straznik", "x": 15, "y": 20, "dir": "down", "wander": 0},
    {"id": "pekarka", "x": 6, "y": 14, "dir": "down", "wander": 0},
    {"id": "hrackar", "x": 20, "y": 18, "dir": "down", "wander": 0},
    {"id": "klara", "x": 19, "y": 15, "dir": "left", "wander": 0, "when": "m_ready", "gone": "f_home"},
    {"id": "anicka", "x": 16, "y": 17, "dir": "up", "wander": 1, "when": "m_ani", "gone": "f_home"},
    {"id": "holub", "x": 12, "y": 14, "dir": "down", "wander": 2},
    {"id": "ridic", "x": 21, "y": 2, "dir": "down", "wander": 0, "when": "m_ani"},
]
monsters = [
    {"kind": "rarasek", "x": 11, "y": 32, "wander": 2},
    {"kind": "rarasek", "x": 20, "y": 30, "wander": 1},
    {"kind": "rarasek", "x": 5, "y": 34, "wander": 2},
    {"kind": "meluzina", "x": 26, "y": 35, "wander": 2, "when": "c8"},
    {"kind": "meluzina", "x": 28, "y": 30, "wander": 2, "when": "c8"},
    {"kind": "plivnik", "x": 11, "y": 36, "wander": 2, "when": "c9"},
    {"kind": "plivnik", "x": 22, "y": 36, "wander": 2, "when": "c9"},
    {"kind": "klekanice", "x": 13, "y": 32, "wander": 2, "when": "c11"},
]
start = {"x": 16, "y": 1, "dir": "down"}
for m in monsters + npcs + [start]:
    deco[m["y"]][m["x"]] = ' '

SOLID = set('TtbrnlfxhkcWsFuVSHp')
blocked = {(x, y) for b in buildings for y in range(b["y"], b["y"] + b["h"]) for x in range(b["x"], b["x"] + b["w"])}
def walk(x, y):
    return 0 <= x < W and 0 <= y < H and ground[y][x] != '~' and deco[y][x] not in SOLID and (x, y) not in blocked

seen = {(16, 1)}; q = deque(seen)
while q:
    x, y = q.popleft()
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        n = (x + dx, y + dy)
        if n not in seen and walk(*n):
            seen.add(n); q.append(n)
near = lambda x, y: any((x + dx, y + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
bad = [m for m in monsters + npcs if (m["x"], m["y"]) not in seen]
bad += [s for s in signs if not near(s["x"], s["y"])] + [b["id"] for b in buildings if (b["door"][0], b["door"][1] + 1) not in seen]
bad += [p for p in [(16, 0), (16, 41), (17, 41)] if p not in seen]
assert not bad, f"unreachable: {bad}"

# the fields: open once the third-last lesson of the chapter is done; the first time, a scene
SOUTH = {"y": 41, "to": "pole", "ty": 1, "dir": "down", "first": {"flag": "f_arrive", "scene": "field_arrive"},
         "need": {"flag": "c11", "say": "Beyond the last tree the air shakes with heat, in December. Every hair on your arms stands up. [Ještě ne|Not yet|ještě=yet · ne=not]."}}
mesto = {
    "id": "mesto", "name": "Městečko", "w": W, "h": H, "start": start,
    "ground": [''.join(r) for r in ground], "deco": [''.join(r) for r in deco],
    "buildings": buildings, "signs": signs, "npcs": npcs, "monsters": monsters,
    "exits": [{"x": 16, "y": 0, "to": "forest", "tx": 14, "ty": 38, "dir": "up"}, {"x": 17, "y": 0, "to": "forest", "tx": 15, "ty": 38, "dir": "up"},
              {**SOUTH, "x": 16, "tx": 14}, {**SOUTH, "x": 17, "tx": 15}],
    "pickups": [{"id": "krystal9", "x": 17, "y": 15, "flag": "krystal9", "item": "krystal", "when": "m_fount", "use": True}],
    "items": {
        "V": "[Kašna|The fountain|kašna=town fountain (feminine)]. [Voda nikdy nespí|Water never sleeps|voda=water · nikdy=never · nespí=doesn't sleep (a double negative is normal in Czech)].",
        "S": "[Stánek|A market stall|stánek=stall (masculine)]. [Je plný věcí|It's full of things|je=it is · plný=full (masculine, matches stánek) · věcí=of things (genitive plural)].",
        "H": "[Zastávka|The bus stop|zastávka=stop (feminine)]. [Autobus jede jednou denně|The bus goes once a day|autobus=bus · jede=goes (jet · on) · jednou denně=once a day].",
        "p": "[Květiny|Flowers|květiny=flowers (feminine plural)]. [V zimě|In winter|v zimě=in winter (locative: zima → zimě)]!"},
}

kavarna = {
    "id": "kavarna", "name": "Kavárna", "w": 10, "h": 9, "start": {"x": 4, "y": 7, "dir": "up"},
    "ground": ["XXXXXXXXXX", "XAAvOvOvOX", "XwwwwwwwwX", "XwwwwwwwwX", "XwwwwwwwwX", "XwwwwwwwwX", "XwwwwwwwwX", "XwwwwwwwwX", "XXXXDDXXXX"],
    "deco": ["          ", "          ", "          ", " BB   jMj ", "          ", "          ", " jMj  jMj ", "          ", "          "],
    "buildings": [], "signs": [],
    "npcs": [{"id": "servirka", "x": 2, "y": 2, "dir": "down", "wander": 0},
             {"id": "klara", "x": 8, "y": 3, "dir": "left", "wander": 0, "when": "m_arrive", "gone": "m_ready"}],
    "exits": [{"x": 4, "y": 8, "to": "mesto", "tx": 29, "ty": 15, "dir": "down"}, {"x": 5, "y": 8, "to": "mesto", "tx": 29, "ty": 15, "dir": "down"}],
    "items": {
        "O": "[Okno|A window|okno=window (neuter)]. [Vidím náměstí|I can see the square|vidím=I see (vidět · já) · náměstí=square (neuter, so the accusative looks the same)].",
        "A": "[Hrnky|Cups|hrnky=mugs (plural of hrnek)]. [Jsou čisté|They're clean|jsou=they are · čisté=clean (plural)].",
        "M": "[Stůl|A table|stůl=table (masculine)]. [Je volný|It's free|je=it is · volný=free (masculine, matches stůl)]."},
}
for m in (mesto, kavarna):
    json.dump(m, open(os.path.join(os.path.dirname(__file__), '..', 'maps', m["id"] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('\n'.join(a + '  ' + b for a, b in zip(mesto['ground'], mesto['deco'])))
