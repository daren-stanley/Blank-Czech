#!/usr/bin/env python3
"""Builds maps/forest.json (the forest south of Lhota) as JSON tile grids.

ground chars: . forest floor  = path  ~ water  # bridge planks
deco chars:   T tree  t pine  b bush  r rock  u stump  e fern  R reeds
              m mushroom (pickable)  o brambles  s sign
Run: python3 tools/make_forest.py   (checks that everything is reachable)
"""
import json, os, random
from collections import deque

W, H = 30, 40
random.seed(11)
ground = [['.'] * W for _ in range(H)]
deco = [[' '] * W for _ in range(H)]


def rect(layer, x0, y0, x1, y1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            layer[y][x] = ch


# paths
rect(ground, 14, 0, 15, 10, '=')        # from the village
rect(ground, 5, 13, 15, 13, '=')        # west to the bog
rect(ground, 5, 13, 5, 18, '=')
rect(ground, 14, 10, 15, 38, '=')       # south through the woods
rect(ground, 16, 30, 24, 30, '=')       # east into the deep wood
# the stream with a bridge
rect(ground, 0, 24, 29, 25, '~')
rect(ground, 14, 24, 15, 25, '#')
# the bog: small ponds
for (x0, y0, x1, y1) in [(2, 20, 4, 21), (7, 19, 9, 20), (3, 16, 3, 17), (9, 15, 10, 16), (6, 22, 7, 22)]:
    rect(ground, x0, y0, x1, y1, '~')

# open areas to keep free of trees
keep = set()
def keep_rect(x0, y0, x1, y1):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            keep.add((x, y))
keep_rect(9, 9, 20, 15)     # the clearing
keep_rect(2, 14, 11, 23)    # the bog
keep_rect(17, 27, 27, 36)   # the deep wood glade
keep_rect(4, 3, 12, 7)      # goblin hollow
keep_rect(19, 3, 26, 8)     # goblin dell
keep_rect(3, 28, 11, 34)    # south-west glade

# tree border, open at the north entrance; south end closed by brambles
for y in range(H):
    for x in range(W):
        if x < 2 or x > W - 3 or y < 1 or y > H - 3:
            if not (14 <= x <= 15 and y <= 1) and not (14 <= x <= 15 and y >= H - 3):
                deco[y][x] = 't' if (x * 3 + y) % 4 == 0 else 'T'
for x in (14, 15):
    deco[H - 2][x] = 'o'; deco[H - 1][x] = ' '; ground[H - 1][x] = '='   # the thorns (a gate: they wither after the first boss) and the road behind them

# dense woods everywhere else, thinner near paths
for y in range(1, H - 2):
    for x in range(2, W - 2):
        if ground[y][x] != '.' or (x, y) in keep or deco[y][x] != ' ':
            continue
        near = any(0 <= y + dy < H and 0 <= x + dx < W and ground[y + dy][x + dx] in '=#'
                   for dy in (-1, 0, 1) for dx in (-1, 0, 1))
        r = random.random()
        if near:
            deco[y][x] = random.choice('eeb ') if r < 0.35 else ' '
        else:
            deco[y][x] = ('T' if y < 24 else 't') if r < 0.55 else ('t' if r < 0.7 else random.choice('beerru '))

# details in the open areas
for (x, y, ch) in [(12, 11, 'u'), (18, 14, 'r'), (10, 14, 'e'), (19, 10, 'b'), (11, 9, 'e'),
                   (2, 18, 'R'), (4, 19, 'R'), (6, 21, 'R'), (10, 18, 'R'), (8, 21, 'R'), (11, 21, 'R'), (5, 23, 'R'),
                   (18, 33, 'u'), (26, 28, 'r'), (22, 35, 'b'), (25, 33, 'e'), (19, 28, 'e'),
                   (6, 4, 'u'), (11, 6, 'r'), (24, 4, 'e'), (20, 7, 'b'), (5, 31, 'u'), (9, 33, 'e')]:
    if ground[y][x] == '.':
        deco[y][x] = ch

mushrooms = [(5, 5), (25, 6), (17, 11), (3, 15), (11, 22), (26, 34), (4, 33), (20, 27), (10, 30)]
for (x, y) in mushrooms:
    deco[y][x] = 'm'

signs = [
    {"x": 13, "y": 8, "say": "[Les|Forest|les=forest (masculine)] · [Lhota|Lhota] ↑"},
    {"x": 6, "y": 12, "say": "[Bažina|The bog|bažina=bog, marsh (feminine)] ↓ · [Pozor, bludičky|Careful, will-o'-the-wisps|pozor=careful! watch out · bludičky=will-o'-the-wisps (plural of bludička)]!"},
    {"x": 13, "y": 23, "say": "[Potok|Stream|potok=stream, brook (masculine)]"},
    {"x": 13, "y": 36, "say": "[Do městečka|To the market town|do=to, into (+ genitive) · městečka=little town (městečko → městečka after do)] ↓"},
]
for s in signs:
    deco[s["y"]][s["x"]] = 's'

monsters = [
    {"kind": "skritek", "x": 8, "y": 5, "wander": 2},
    {"kind": "skritek", "x": 22, "y": 5, "wander": 2},
    {"kind": "skritek", "x": 17, "y": 13, "wander": 2},
    {"kind": "bludicka", "x": 5, "y": 20, "wander": 2},
    {"kind": "bludicka", "x": 9, "y": 17, "wander": 2},
    {"kind": "bludicka", "x": 4, "y": 22, "wander": 1},
    {"kind": "hejkal", "x": 21, "y": 32, "wander": 2},
    {"kind": "hejkal", "x": 25, "y": 29, "wander": 2},
    {"kind": "hejkal", "x": 7, "y": 31, "wander": 2},
    {"kind": "kralovna", "x": 8, "y": 18, "wander": 0, "boss": True, "when": "bossOpen", "gone": "bossDone"},   # Queen of the Wisps, in the bog
    {"kind": "klekanice", "x": 16, "y": 34, "wander": 2, "when": "f_home"},   # evening on the road home
    {"kind": "klekanice", "x": 17, "y": 30, "wander": 2, "when": "f_home"},
]
start = {"x": 14, "y": 1, "dir": "down"}
for m in monsters + [start]:
    deco[m["y"]][m["x"]] = ' '

SOLID = set('TtbrumoFs')
def walk(x, y):
    return 0 <= x < W and 0 <= y < H and ground[y][x] not in '~' and deco[y][x] not in SOLID

# reachability check from the entrance
seen = {(14, 1)}; q = deque([(14, 1)])
while q:
    x, y = q.popleft()
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        n = (x + dx, y + dy)
        if n not in seen and walk(*n):
            seen.add(n); q.append(n)
bad = [m for m in monsters if (m["x"], m["y"]) not in seen]
bad += [p for p in mushrooms + [(s["x"], s["y"]) for s in signs]
        if not any((p[0] + dx, p[1] + dy) in seen for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
assert not bad, f"unreachable: {bad}"

out = {
    "id": "forest", "name": "Les", "theme": "forest", "w": W, "h": H, "start": start,
    "ground": [''.join(r) for r in ground],
    "deco": [''.join(r) for r in deco],
    "buildings": [], "signs": signs, "npcs": [], "monsters": monsters,
    "exits": [{"x": 14, "y": 0, "to": "village", "tx": 15, "ty": 26, "dir": "up"},
              {"x": 15, "y": 0, "to": "village", "tx": 16, "ty": 26, "dir": "up"},
              {"x": 14, "y": H - 1, "to": "mesto", "tx": 16, "ty": 1, "dir": "down", "first": {"flag": "m_arrive", "scene": "town_arrive"}},   # the first time, a scene
              {"x": 15, "y": H - 1, "to": "mesto", "tx": 17, "ty": 1, "dir": "down", "first": {"flag": "m_arrive", "scene": "town_arrive"}}],
    "gates": [{"flag": "bossDone", "clear": [[14, H - 2], [15, H - 2]]}],
    "items": {
        "o": "[Trní|Brambles|trní=thorns, brambles (neuter)]. [Tudy zatím ne|Not this way yet|tudy=this way · zatím=for now · ne=not]."
    },
}
path = os.path.join(os.path.dirname(__file__), '..', 'maps', 'forest.json')
with open(path, 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print('\n'.join(a + '  ' + b for a, b in zip(out['ground'], out['deco'])))
