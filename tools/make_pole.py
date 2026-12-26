#!/usr/bin/env python3
"""Builds maps/pole.json (the fields south of the market town) as a JSON tile grid.

ground chars: . dry grass  = dirt path
deco chars:   as in make_village.py, plus  i standing wheat  I wayside shrine
Run: python3 tools/make_pole.py   (checks that everything is reachable)
"""
import json, os, random
from collections import deque

W, H = 30, 34
random.seed(12)
ground = [['.'] * W for _ in range(H)]
deco = [['i'] * W for _ in range(H)]          # wheat everywhere, then lanes and clearings are cut


def cut(x0, y0, x1, y1, path=False):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            deco[y][x] = ' '
            if path:
                ground[y][x] = '='


cut(14, 0, 15, 24, True)                      # the road from the town, to the scarecrow
cut(4, 17, 25, 18, True)                      # the crossroads
cut(16, 6, 21, 6, True); cut(20, 4, 26, 8)    # to the farmer's tree
cut(6, 10, 13, 10, True); cut(3, 8, 8, 13)    # the west clearing
cut(5, 19, 5, 24, True); cut(3, 24, 10, 30)   # the south-west clearing
cut(24, 19, 24, 23, True); cut(19, 23, 26, 29)  # the south-east clearing
cut(12, 15, 17, 20)                           # room round the shrine
cut(11, 28, 18, 28)                           # a gap between the two southern clearings
for (x, y, ch) in [(23, 4, 'T'), (26, 5, 'h'), (25, 8, 'h'), (12, 16, 'I'), (14, 25, 'x'), (3, 8, 'h'), (8, 13, 'b'), (3, 30, 'r'), (10, 24, 'h'), (26, 23, 'h'), (19, 29, 'r'), (17, 20, '*'), (12, 20, '*'),
                   (5, 9, '*'), (7, 12, '*'), (4, 12, '*'), (8, 26, '*'), (4, 28, '*'), (9, 30, '*'), (21, 25, '*'), (25, 28, '*'), (22, 29, '*'), (21, 8, '*'), (25, 4, '*'), (13, 28, '*'), (16, 28, '*')]:
    deco[y][x] = ch
deco[25][15] = 'i'

signs = [{"x": 16, "y": 2, "say": "[Pole|The fields|pole=field (neuter)] · [Městečko|The market town|městečko=little town (neuter)] ↑"}]
deco[2][16] = 's'
npcs = [{"id": "sedlak", "x": 23, "y": 5, "dir": "down", "wander": 0}]
deco[4][23] = 'T'
monsters = [
    {"kind": "divozenka", "x": 6, "y": 11, "wander": 2},
    {"kind": "divozenka", "x": 7, "y": 28, "wander": 2},
    {"kind": "divozenka", "x": 22, "y": 27, "wander": 2},
    {"kind": "ohnivec", "x": 9, "y": 18, "wander": 2, "when": "c12"},
    {"kind": "ohnivec", "x": 21, "y": 17, "wander": 2, "when": "c12"},
    {"kind": "klekanice", "x": 15, "y": 28, "wander": 2, "when": "f_boss"},
    {"kind": "polednice", "x": 14, "y": 17, "wander": 0, "boss": True, "when": "c12", "gone": "f_boss"},
]
pickups = [
    {"id": "klobouk", "x": 4, "y": 10, "flag": "f_klobouk", "when": "f_job", "pic": "hat", "done": "fFound",
     "say": "[Klobouk|A hat|klobouk=hat (masculine)]! [Leží v trávě|It's lying in the grass|leží=lies (ležet · on) · v trávě=in the grass (locative: tráva → trávě)]."},
    {"id": "vidle", "x": 25, "y": 26, "flag": "f_vidle", "when": "f_job", "pic": "fork", "done": "fFound",
     "say": "[Vidle|A pitchfork|vidle=pitchfork (always plural in Czech, like scissors)]! [Jsou těžké|It's heavy|jsou=they are (vidle is plural) · těžké=heavy (plural)]."},
    {"id": "dzban", "x": 4, "y": 27, "flag": "f_dzban", "when": "f_job", "pic": "jug", "done": "fFound",
     "say": "[Džbán|A jug|džbán=jug (masculine)]! [Něco je uvnitř|There's something inside|něco=something · je=is · uvnitř=inside]."},
]
start = {"x": 14, "y": 1, "dir": "down"}
for m in monsters + npcs + pickups + [start]:
    deco[m["y"]][m["x"]] = ' '

SOLID = set('TtbrhxsiI')
walk = lambda x, y: 0 <= x < W and 0 <= y < H and deco[y][x] not in SOLID
seen = {(14, 1)}; q = deque(seen)
while q:
    x, y = q.popleft()
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        n = (x + dx, y + dy)
        if n not in seen and walk(*n):
            seen.add(n); q.append(n)
bad = [m for m in monsters + npcs + pickups if (m["x"], m["y"]) not in seen] + [p for p in [(14, 0), (15, 0)] if p not in seen]
assert not bad, f"unreachable: {bad}"

pole = {
    "id": "pole", "name": "Pole", "theme": "field", "w": W, "h": H, "start": start,
    "ground": [''.join(r) for r in ground], "deco": [''.join(r) for r in deco],
    "buildings": [], "signs": signs, "npcs": npcs, "monsters": monsters, "pickups": pickups,
    "exits": [{"x": 14, "y": 0, "to": "mesto", "tx": 16, "ty": 40, "dir": "up"}, {"x": 15, "y": 0, "to": "mesto", "tx": 17, "ty": 40, "dir": "up"}],
    "items": {
        "i": "[Pšenice|Wheat|pšenice=wheat (feminine)]. [Je vyšší než já|It's taller than me|je=it is · vyšší=taller (vysoký → vyšší) · než já=than me].",
        "I": "[Boží muka|A wayside shrine|boží muka=wayside shrine (always plural, literally 'God's torments')]. [Lidé tady odpočívají|People rest here|lidé=people · tady=here · odpočívají=they rest (odpočívat · oni)].",
        "x": "[Strašák|A scarecrow|strašák=scarecrow (strašit = to scare)]. [Nikoho neděsí|He doesn't frighten anyone|nikoho=nobody (accusative) · neděsí=doesn't frighten (a double negative)].",
        "h": "[Seno|Hay|seno=hay (neuter)]. [Je suché a teplé|It's dry and warm|je=it is · suché=dry · teplé=warm (both neuter, matching seno)]."},
}
json.dump(pole, open(os.path.join(os.path.dirname(__file__), '..', 'maps', 'pole.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('\n'.join(a + '  ' + b for a, b in zip(pole['ground'], pole['deco'])))
