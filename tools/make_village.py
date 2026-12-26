#!/usr/bin/env python3
"""Builds maps/village.json (the village of Lhota) as JSON tile grids.

ground chars: . grass  = dirt path  : cobbles  ~ water
deco chars:   T tree  t pine  b bush  * flowers  r rock  f fence  n bench
              l lamp  x dummy  h haystack  k barrel  c crate  W well
              L linden (2x2, top-left)  F fallen log  g gate (open fence gap)
Run: python3 tools/make_village.py
"""
import json, os, random

W, H = 32, 28
random.seed(7)
ground = [['.'] * W for _ in range(H)]
deco = [[' '] * W for _ in range(H)]


def rect(layer, x0, y0, x1, y1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            layer[y][x] = ch


# roads
rect(ground, 15, 2, 16, 27, '=')        # main north-south road
rect(ground, 3, 13, 28, 14, '=')        # main east-west road
rect(ground, 4, 20, 28, 20, '=')        # south lane
rect(ground, 11, 10, 20, 17, ':')       # náves (village green, cobbled)
rect(ground, 6, 8, 6, 12, '=')          # family house path
rect(ground, 24, 7, 24, 7, '=')         # chapel path
rect(ground, 23, 19, 23, 19, '=')       # shop path
rect(ground, 6, 15, 6, 15, '=')         # yard gate path
rect(ground, 21, 22, 28, 25, '~')       # pond
rect(ground, 22, 26, 27, 26, '~')
rect(ground, 20, 23, 20, 24, '~')

# tree border, leaving the south exit open
for y in range(H):
    for x in range(W):
        edge = x < 2 or x > W - 3 or y < 2 or y > H - 3
        if edge and not (15 <= x <= 16 and y >= 22):
            deco[y][x] = 'T' if (x + y) % 3 else 't'
for x in range(2, 30):
    if deco[2][x] == ' ' and ground[2][x] == '.' and random.random() < 0.5:
        deco[2][x] = 'T'

# family house garden fence (house occupies x4-9, y3-7)
for x in range(3, 11):
    deco[9][x] = 'f'
for y in range(3, 10):
    deco[y][3] = 'f'
    deco[y][10] = 'f'
deco[9][6] = 'g'
deco[8][4] = '*'; deco[8][5] = '*'; deco[8][8] = '*'; deco[8][9] = 'b'

# training yard (fenced x3-10, y16-19, gate at x6 y16)
for x in range(3, 11):
    deco[16][x] = 'f'
    deco[19][x] = 'f'
for y in range(16, 20):
    deco[y][3] = 'f'
    deco[y][10] = 'f'
deco[16][6] = 'g'
deco[17][8] = 'x'; deco[17][9] = 'x'; deco[18][4] = 'h'

# náves: linden, well, benches, lamps, flowers
deco[10][12] = 'L'
deco[11][18] = 'W'
deco[16][12] = 'n'; deco[16][19] = 'n'
deco[10][20] = 'l'; deco[17][11] = 'l'
deco[12][11] = '*'; deco[15][20] = '*'

# hospoda yard
deco[12][29 - 0] = ' '
deco[11][21] = 'k'; deco[12][21] = 'k'
# shop crates
deco[18][27] = 'c'; deco[17][27] = 'c'
# pond side
deco[22][29] = 'r'; deco[25][20] = 'b'; deco[21][29] = 'b'
# south exit: fallen log blocks the forest road
deco[25][15] = 'F'; deco[25][16] = 'F'
deco[23][13] = 'b'; deco[24][18] = 'b'
# scatter
for (x, y) in [(12, 4), (13, 6), (19, 5), (20, 7), (8, 22), (11, 23), (5, 24), (12, 21),
               (18, 22), (27, 17), (29, 9), (20, 2), (9, 12), (2, 15), (13, 24)]:
    if deco[y][x] == ' ' and ground[y][x] == '.':
        deco[y][x] = random.choice('Tb*r')
for (x, y) in [(3, 22), (7, 24), (10, 21), (4, 11), (27, 21), (19, 19)]:
    if deco[y][x] == ' ' and ground[y][x] == '.':
        deco[y][x] = '*'

buildings = [
    {"id": "dum", "kind": "house", "x": 4, "y": 3, "w": 6, "h": 5, "door": [6, 7],
     "roof": "red", "wall": "white",
     "door_say": "[Zamčeno|Locked|zamčeno=locked]."},
    {"id": "kaple", "kind": "chapel", "x": 22, "y": 2, "w": 5, "h": 5, "door": [24, 6],
     "roof": "grey", "wall": "white",
     "door_say": "[Kaple je zavřená|The chapel is closed|kaple=chapel (feminine) · je=is · zavřená=closed (feminine, matches kaple)]."},
    {"id": "hospoda", "kind": "inn", "x": 22, "y": 8, "w": 7, "h": 5, "door": [25, 12],
     "roof": "red", "wall": "yellow", "sign": "U Lípy",
     "door_say": "[Zavřeno|Closed|zavřeno=closed (neuter: 'it is closed')]. [Otevíráme brzy|We open soon|otevíráme=we open (otevírat · my) · brzy=soon]."},
    {"id": "obchod", "kind": "shop", "x": 21, "y": 15, "w": 6, "h": 4, "door": [23, 18],
     "roof": "brown", "wall": "white", "sign": "Obchod",
     "door_say": "[Zavřeno|Closed|zavřeno=closed (neuter: 'it is closed')]."},
]

signs = [
    {"x": 17, "y": 3, "say": "[Lhota|Lhota (the village)|Lhota=a common Czech village name]"},
    {"x": 5, "y": 15, "say": "[Cvičiště|Training yard|cvičit=to practise · -iště=place for it]"},
    {"x": 17, "y": 23, "say": "[Do lesa|To the forest|do=to, into (+ genitive) · lesa=forest (les → lesa after do)] ↓"},
    {"x": 20, "y": 12, "say": "[Náves|Village green|náves=the green at the heart of a Czech village (feminine)]"},
    {"x": 19, "y": 21, "say": "[Rybník|Pond|rybník=fish pond, from ryba 'fish' (masculine)]"},
]
for s in signs:
    deco[s["y"]][s["x"]] = 's'

npcs = [
    {"id": "horakova", "x": 17, "y": 12, "dir": "down", "wander": 0},
    {"id": "pepik", "x": 14, "y": 15, "dir": "down", "wander": 2},
    {"id": "hostinsky", "x": 26, "y": 13, "dir": "down", "wander": 1, "gone": "restOpen"},
    {"id": "prodavacka", "x": 24, "y": 19, "dir": "down", "wander": 0},
    {"id": "karel", "x": 7, "y": 18, "dir": "down", "wander": 1},
    {"id": "rybar", "x": 22, "y": 21, "dir": "down", "wander": 0, "gone": "f_done"},
    {"id": "myslivec", "x": 16, "y": 24, "dir": "up", "wander": 0,
     "moved": {"flag": "forestOpen", "x": 17, "y": 24, "dir": "left"}},
    {"id": "kocka", "x": 8, "y": 8, "dir": "down", "wander": 0},
    {"id": "pes", "x": 28, "y": 14, "dir": "down", "wander": 1},
    {"id": "kaprar", "x": 18, "y": 15, "dir": "down", "wander": 0, "when": "ste_start"},   # the carp stall, Christmas Eve only
    {"id": "klara", "x": 14, "y": 12, "dir": "down", "wander": 0, "when": "f_home", "gone": "f_done"},
    {"id": "anicka", "x": 13, "y": 13, "dir": "down", "wander": 1, "when": "f_home", "gone": "f_done"},
]

# sanity: nothing solid on NPC tiles or start
for n in npcs:
    deco[n["y"]][n["x"]] = ' '
start = {"x": 15, "y": 15, "dir": "down"}
deco[start["y"]][start["x"]] = ' '

out = {
    "id": "village", "name": "Lhota", "w": W, "h": H, "start": start,
    "ground": [''.join(r) for r in ground],
    "deco": [''.join(r) for r in deco],
    "buildings": buildings, "signs": signs, "npcs": npcs,
    "exits": [{"x": 15, "y": 27, "to": "forest", "tx": 14, "ty": 1, "dir": "down"},
              {"x": 16, "y": 27, "to": "forest", "tx": 15, "ty": 1, "dir": "down"}],
    "gates": [{"flag": "forestOpen", "clear": [[15, 25], [16, 25]]}],
    # things that appear with the story: two tubs of live carp beside the stall
    "sets": [{"flag": "ste_start", "at": [[17, 15, "q"], [19, 15, "q"]]}],
    "pickups": [{"id": "krystal1", "x": 12, "y": 12, "flag": "krystal1", "item": "krystal"}],
    "items": {"F": "[Kmen|A tree trunk|kmen=trunk, log (masculine)]. [Tudy ne|Not this way|tudy=this way · ne=no]."},
}
path = os.path.join(os.path.dirname(__file__), '..', 'maps', 'village.json')
with open(path, 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print('\n'.join(a + '  ' + b for a, b in zip(out['ground'], out['deco'])))
