#!/usr/bin/env python3
"""Plays the v2.1 quest chain in Chrome: Karel's training battle, the sword, the forester's log,
the forest, winning and losing a battle, a potion, mushrooms and the inn.
Run: python3 tools/test_battle.py   (screenshots go to /tmp/vzp_shots)"""
import functools, http.server, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = '/tmp/vzp_shots'
os.makedirs(OUT, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/'
errors, fails = [], []


def check(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg)
    if not cond:
        fails.append(msg)


def place(page, x, y, d):
    page.evaluate(f'''() => {{ Object.assign(W.player, {{x: {x}, y: {y}, px: {x}* 24, py: {y}* 24, dir: "{d}", moving: false}});
        S.x = {x}; S.y = {y}; S.dir = "{d}"; W.grace = 0; }}''')
    page.wait_for_timeout(120)


def stand_by_npc(page, nid):
    page.evaluate(f'''() => {{ const n = W.npcs.find(n => n.id === "{nid}"); n.wander = 0; n.moving = false;
        Object.assign(W.player, {{x: n.x - 1, y: n.y, px: (n.x - 1) * 24, py: n.y * 24, dir: "right", moving: false}}); }}''')
    page.wait_for_timeout(150)


def press_a(page):
    b = page.locator('#btnA').bounding_box()
    page.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
    page.mouse.down(); page.wait_for_timeout(60); page.mouse.up(); page.wait_for_timeout(300)


def talk_through(page, answers):
    """Click the given replies in order; advance with the go button otherwise."""
    for _ in range(30):
        if not page.is_visible('#talk'):
            return
        go = page.locator('#tOpts .opt.go')
        if go.count() == 1 and page.locator('#tOpts .opt').count() == 1:
            go.click()
        else:
            a = answers.pop(0)
            page.locator('#tOpts .opt', has_text=a).first.click()
        page.wait_for_timeout(150)


def answer(page, right):
    q = page.evaluate('B.q')
    if q['kind'] == 'mc':
        idx = q['o'].index(q['a']) if right else next(i for i, o in enumerate(q['o']) if o != q['a'])
        page.locator('#bOpts .opt').nth(idx).click()
    else:
        words = q['ok'][0].rstrip('.').split(' ')
        if not right:
            words = list(reversed(words))
        used = []
        for w in words:
            k = next(k for k, t in enumerate(q['tiles']) if t == w and k not in used)
            used.append(k)
            page.locator(f'#bOpts .tile[data-k="{k}"]').click(); page.wait_for_timeout(40)
        page.locator('#bOpts .check').click()
    page.wait_for_timeout(150)


def fight_until(page, right, shot=None):
    page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(200)   # "Do boje!"
    n = 0
    while page.evaluate('B && !B.done'):
        answer(page, right)
        n += 1
        if shot and n == 1:
            page.screenshot(path=f'{OUT}/{shot}')
        if page.evaluate('B && !B.done'):
            page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(150)
        assert n < 40
    return n


def run(p, name, w, h):
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2.6 if w < 500 else 1.5, has_touch=True)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(f'{name}: {m.text}'))
    page.on('pageerror', lambda e: errors.append(f'{name}: {e}'))
    page.goto(URL); page.wait_for_timeout(1000)
    page.locator('[data-lang=cs]').count() and page.locator('[data-lang=cs]').click(); page.locator('.fontBtn').count() and page.locator('.fontBtn').first.click()
    page.evaluate('S.flags.tip = true; save()'); page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(500)
    check(page.evaluate('S.hp === 30 && S.kc === 0'), f'{name}: new save starts with 30 HP and 0 Kč')

    # Karel: first chat, then training
    stand_by_npc(page, 'karel'); press_a(page)
    talk_through(page, ['Já jsem Daren.', 'Ano, jsem silný!'])
    stand_by_npc(page, 'karel'); press_a(page)
    talk_through(page, ['Ano, chci!'])
    check(page.is_visible('#battle'), f'{name}: Karel starts a training battle')
    page.screenshot(path=f'{OUT}/{name}_b1_intro.png')
    # practice: one wrong answer must not hurt, then win
    page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(200)
    answer(page, False)
    check(page.evaluate('S.hp') == 30, f'{name}: practice battle does no damage')
    page.screenshot(path=f'{OUT}/{name}_b2_practice_wrong.png')
    while page.evaluate('B && !B.done'):
        if page.locator('#bOpts .opt.go:not(.check)').count():
            page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(150)
        if page.evaluate('B && !B.done && !B.answered'):
            answer(page, True)
    page.screenshot(path=f'{OUT}/{name}_b3_practice_win.png')
    page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(300)
    check(page.is_visible('#talk'), f'{name}: Karel hands over the sword')
    talk_through(page, [])
    check(page.evaluate('S.flags.sword && S.items.lektvar === 1'), f'{name}: sword and one potion received')

    # forester moves the log
    stand_by_npc(page, 'myslivec')
    page.evaluate('() => { const n = W.npcs.find(n => n.id === "myslivec"); Object.assign(W.player, {x: n.x, y: n.y - 1, px: n.x* 24, py: (n.y-1)* 24, dir: "down"}); }')
    page.wait_for_timeout(150); press_a(page)
    talk_through(page, ['Ano, mám meč.'])
    page.wait_for_timeout(300)
    check(page.evaluate('S.flags.forestOpen && W.solid[25 * W.map.w + 15] === 0'), f'{name}: the log is gone')
    page.screenshot(path=f'{OUT}/{name}_b4_log_gone.png')

    # walk into the forest
    place(page, 15, 26, 'down')
    b = page.locator('#dpad').bounding_box()
    page.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] * .86); page.mouse.down(); page.wait_for_timeout(400); page.mouse.up()
    page.wait_for_timeout(900)
    check(page.evaluate('W.map.id') == 'forest', f'{name}: the south exit leads into the forest')
    check(page.evaluate('[W.player.x, W.player.y].join()') in ('14,1', '14,2', '14,3', '14,4'), f'{name}: you arrive at the north entrance of the forest')
    page.screenshot(path=f'{OUT}/{name}_b5_forest.png')
    # and back again with the real d-pad, then in once more by the other lane
    def hold(up, ms):
        page.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] * (.14 if up else .86))
        page.mouse.down(); page.wait_for_timeout(ms); page.mouse.up(); page.wait_for_timeout(900)
    place(page, 15, 2, 'up'); hold(True, 600)
    check(page.evaluate('W.map.id') == 'village' and page.evaluate('W.player.x === 16 && W.player.y >= 24'), f'{name}: walking back north leads to the south road of the village')
    page.screenshot(path=f'{OUT}/{name}_b5b_back.png')
    y0 = page.evaluate('W.player.y'); hold(True, 600)
    check(page.evaluate('W.player.y') < y0, f'{name}: you can walk on into the village')
    place(page, 16, 25, 'down'); hold(False, 600)
    check(page.evaluate('W.map.id') == 'forest' and page.evaluate('W.player.x === 15 && W.player.y <= 4'), f'{name}: and back into the forest')
    # a v2.2 save stuck in the trees is rescued on loading
    page.evaluate("""() => { const s = JSON.parse(JSON.stringify(S)); Object.assign(s, {map: 'village', x: 15, y: 0, dir: 'right'});
        W.map = null; S = s; save(); S = null; }""")
    page.reload(); page.wait_for_timeout(1000)
    page.locator('[data-lang=cs]').count() and page.locator('[data-lang=cs]').click(); page.locator('.fontBtn').count() and page.locator('.fontBtn').first.click()
    page.evaluate('S.flags.tip = true; save()'); page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(400)
    check(page.evaluate('[W.map.id, W.player.x, W.player.y].join()') == 'village,15,15', f'{name}: a save stuck in the trees is moved to the green')
    page.screenshot(path=f'{OUT}/{name}_b5c_rescued.png')
    page.evaluate("S.x = 14; S.y = 2; S.dir = 'down'; loadMap(MAPS.forest)"); page.wait_for_timeout(200)
    check(page.evaluate('W.mons.length') == 9, f'{name}: nine monsters in the forest')

    # see each monster on the map
    for kind, shotn in [('bludicka', 'b6_bog'), ('hejkal', 'b7_deep')]:
        page.evaluate(f'''() => {{ const m = W.mons.find(m => m.kind === "{kind}");
            Object.assign(W.player, {{x: m.x, y: m.y + 2, px: m.x* 24, py: (m.y+2)* 24}}); W.mons.forEach(m => m.wander = 0); }}''')
        page.evaluate('W.grace = 99'); page.wait_for_timeout(300)
        page.screenshot(path=f'{OUT}/{name}_{shotn}.png')
    page.evaluate('W.grace = 0')

    # win a battle against a hejkal
    kc0 = page.evaluate('S.kc')
    page.evaluate('fight(W.mons.find(m => m.kind === "hejkal"))'); page.wait_for_timeout(300)
    page.screenshot(path=f'{OUT}/{name}_b8_hejkal.png')
    fight_until(page, True, shot=f'{name}_b9_right.png')
    page.screenshot(path=f'{OUT}/{name}_b10_victory.png')
    page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(300)
    check(page.evaluate('S.kc') > kc0 and page.evaluate('W.mons.length') == 8, f'{name}: victory pays koruna and removes the monster')

    # a build question, if one turns up, and a potion: fight a goblin
    pot0 = page.evaluate('S.items.lektvar')
    page.evaluate('S.hp = 12'); page.evaluate('fight(W.mons.find(m => m.kind === "skritek"))'); page.wait_for_timeout(300)
    page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(200)
    page.locator('#bPotion').click(); page.wait_for_timeout(200)
    check(page.evaluate('S.hp') == 27 and page.evaluate('S.items.lektvar') == pot0 - 1, f'{name}: a potion heals 15')
    page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(200)
    for _ in range(12):  # look for a build question to screenshot
        if page.evaluate('B.q.kind') == 'build':
            page.screenshot(path=f'{OUT}/{name}_b11_build.png'); break
        page.evaluate('B.q = makeQuestion("byt", B.recent); B.answered = false;')
        page.evaluate('(() => { const q = B.q; if (q.kind === "build") drawBuild(); })()')
    page.locator('#bFlee').click(); page.wait_for_timeout(300)
    check(not page.is_visible('#battle'), f'{name}: fleeing ends the battle')

    # lose a battle: wake at the inn
    page.evaluate('S.hp = 6; S.kc = 40')
    page.evaluate('fight(W.mons.find(m => m.kind === "bludicka"))'); page.wait_for_timeout(300)
    fight_until(page, False, shot=f'{name}_b12_wrong.png')
    page.screenshot(path=f'{OUT}/{name}_b13_fainted.png')
    page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(500)
    check(page.evaluate('W.map.id') == 'village' and page.evaluate('S.hp === S.maxHp && S.kc === 30'), f'{name}: losing wakes you at the inn with full HP, minus a quarter of the koruna')
    page.screenshot(path=f'{OUT}/{name}_b14_inn.png')
    talk_through(page, [])

    # innkeeper's mushroom errand, then pick three in the forest
    stand_by_npc(page, 'hostinsky'); press_a(page)
    talk_through(page, ['Ano, přinesu.'])
    check(page.evaluate('!!S.flags.houbyQuest'), f'{name}: mushroom errand accepted')
    page.evaluate('S.x = 14; S.y = 2; S.dir = "down"; loadMap(MAPS.forest)'); page.wait_for_timeout(200)
    for (x, y) in [(17, 11), (5, 5), (25, 6)]:
        place(page, x, y + 1, 'up'); page.evaluate('W.mons = []')
        press_a(page)
        if x == 17:
            page.screenshot(path=f'{OUT}/{name}_b15_mushroom.png')
        talk_through(page, [])
    check(page.evaluate('S.items.houby') == 3, f'{name}: three mushrooms picked')
    page.evaluate('save()'); page.reload(); page.wait_for_timeout(1000); page.locator('[data-lang=cs]').count() and page.locator('[data-lang=cs]').click(); page.locator('.fontBtn').count() and page.locator('.fontBtn').first.click(); page.evaluate('S.flags.tip = true; save()'); page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(400)
    check(page.evaluate('W.map.id') == 'forest' and page.evaluate('W.map.deco[11][17]') == ' ', f'{name}: forest position and picked mushrooms persist after reload')
    page.evaluate('S.x = 23; S.y = 13; loadMap(MAPS.village)'); page.wait_for_timeout(200)
    stand_by_npc(page, 'hostinsky'); press_a(page)
    talk_through(page, ['Ano, mám tři houby.'])
    check(page.evaluate('S.flags.houbyDone && S.items.houby === 0'), f'{name}: mushrooms handed in for 30 Kč')
    page.evaluate('S.hp = 10; S.flags.restOpen = true'); stand_by_npc(page, 'hostinsky'); press_a(page)
    talk_through(page, ['Chci spát.', 'Dobře, tady máte.'])
    check(page.evaluate('S.hp === S.maxHp'), f'{name}: a room at the inn restores HP')
    page.locator('#btnB').click(); page.click('[data-go=hero]'); page.wait_for_timeout(200)
    page.screenshot(path=f'{OUT}/{name}_b16_hero.png')
    br.close()


with sync_playwright() as p:
    run(p, 'cover', 390, 860)
    run(p, 'unfolded', 900, 1000)

for e in errors:
    print('CONSOLE ERROR', e)
print(f'\n{len(fails)} failures, {len(errors)} console errors')
srv.shutdown()
sys.exit(1 if fails or errors else 0)
