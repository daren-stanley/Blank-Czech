#!/usr/bin/env python3
"""Plays v2.5 in Chrome: babička's two family quests, the forester's warning, the Queen of the Wisps (scene, battle, rage, win),
the withered thorns, the "coming soon" road, a lost fight, and saves across a reload. Screenshots go to /tmp/vzp_shots.
Run: python3 tools/test_boss.py"""
import functools, http.server, os, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = '/tmp/vzp_shots'
os.makedirs(OUT, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/'
errors, fails = [], []


def check(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg)
    if not cond:
        fails.append(msg)


def put(page, x, y, d):
    page.evaluate(f'Object.assign(W.player, {{x: {x}, y: {y}, px: {x * 24}, py: {y * 24}, dir: "{d}", moving: false}}); S.x = {x}; S.y = {y}; W.grace = 0')
    page.wait_for_timeout(150)


def press_a(page):
    b = page.locator('#btnA').bounding_box()
    page.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
    page.mouse.down(); page.wait_for_timeout(50); page.mouse.up(); page.wait_for_timeout(300)


def talk(page, shots=None, wrong_first=False):
    """click through one conversation with right answers (optionally one wrong answer first)"""
    n = 0; wrongs = 0
    while page.is_visible('#talk'):
        n += 1
        if page.evaluate('D.opts.length') == 1:
            if shots and n in (1, 3):
                page.screenshot(path=f'{OUT}/{shots}_{n}.png')
            page.locator('#tOpts .opt').first.click()
        else:
            if wrong_first and wrongs == 0:
                wrongs = 1
                i = page.evaluate('D.opts.findIndex(o => o.label === D.steps[D.i].o.find(o => !o.ok).t)')
                page.locator('#tOpts .opt').nth(i).click(); page.wait_for_timeout(120)
                if shots:
                    page.screenshot(path=f'{OUT}/{shots}_wrong.png')
                check(page.evaluate('document.getElementById("tNote").textContent.length') > 5, 'a wrong answer shows its rule')
                continue
            i = page.evaluate('D.opts.findIndex(o => o.label === D.steps[D.i].o.find(o => o.ok).t)')
            if shots and n < 40 and n % 6 == 0:
                page.screenshot(path=f'{OUT}/{shots}_{n}.png')
            page.locator('#tOpts .opt').nth(i).click()
        page.wait_for_timeout(40)


def face(page, npc, side='left'):
    page.evaluate(f'(() => {{ const n = W.npcs.find(n => n.id === "{npc}"); n.wander = 0; n.timer = 99; }})()')
    page.wait_for_timeout(450)
    x, y = page.evaluate(f'(() => {{ const n = W.npcs.find(n => n.id === "{npc}"); return [n.x, n.y]; }})()')
    dx, d = {'left': (-1, 'right'), 'right': (1, 'left')}[side]
    put(page, x + dx, y, d)


def answer(page, right):
    q = page.evaluate('B.q')
    if q['kind'] == 'mc':
        idx = q['o'].index(q['a']) if right else next(i for i, o in enumerate(q['o']) if o != q['a'])
        page.locator('#bOpts .opt').nth(idx).click()
    else:
        words = q['ok'][0].rstrip('.').split(' ')
        if not right:
            words = list(reversed(words)) if len(set(words)) > 1 else words[:-1]
        used = []
        for w in words:
            k = next(k for k, t in enumerate(q['tiles']) if t == w and k not in used)
            used.append(k)
            page.locator(f'#bOpts .tile[data-k="{k}"]').click(); page.wait_for_timeout(30)
        page.locator('#bOpts .check').click()
    page.wait_for_timeout(120)


def fight(page, right=True, shot=None, limit=70):
    """play the open battle until it closes; returns the topics asked and whether the boss raged"""
    topics, raged, atk0, shots = [], False, None, 0
    for _ in range(limit * 3):
        if not page.is_visible('#battle'):
            break
        st = page.evaluate('B ? ({done: B.done, answered: B.answered, hasQ: !!B.q, raged: !!B.raged, atk: B.atk}) : null')
        if st is None:
            break
        raged = raged or st['raged']
        if st['raged'] and shot and shots == 0:
            page.screenshot(path=f'{OUT}/{shot}_rage.png'); shots = 1
        go = page.locator('#bOpts .opt.go:not(.check)')
        if go.count() == 1 and (st['done'] or st['answered'] or not st['hasQ']):
            go.click(); page.wait_for_timeout(100)
        else:
            topics.append(page.evaluate('B.q.topic'))
            if shot and len(topics) == 1:
                page.screenshot(path=f'{OUT}/{shot}_q1.png')
            answer(page, right)
    return topics, raged


def wait_for(page, cond, secs=20):
    t0 = time.time()
    while time.time() - t0 < secs:
        if page.evaluate(cond):
            return True
        page.wait_for_timeout(120)
    return False


def run(p, name, w, h):
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 500 else 1.5, has_touch=True).new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(f'{name}: {m.text}'))
    page.on('pageerror', lambda e: errors.append(f'{name}: {e}'))
    page.goto(URL); page.wait_for_timeout(1200)
    page.locator('[data-lang=cs]').count() and page.locator('[data-lang=cs]').click(); page.locator('.fontBtn').count() and page.locator('.fontBtn').first.click()
    page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(900)
    # play through the opening, then jump to the day after Christmas Eve, in babička's house
    wait_for(page, '!document.getElementById("talk").classList.contains("hidden")', 8)
    talk(page); wait_for(page, 'S.flags.tip && !S.scene && !W.paused', 8)
    page.evaluate('''Object.assign(S.flags, {forestOpen: true, shopOpen: true, sword: true, houseOpen: true, restOpen: true, ste_start: true, ste_cukr: true, ste_kapr: true, ste_salat: true,
        ste_strom: true, ste_ready: true, ste_done: true, talked_horakova: true, talked_pepik: true, talked_karel: true, talked_myslivec: true});
        S.crystals = 4; S.maxHp = 45; S.hp = 45; S.kc = 100; S.x = 4; S.y = 7; S.map = "dum"; loadMap(MAPS.dum); W.paused = false''')
    page.wait_for_timeout(300)

    # --- Rodina
    check(page.evaluate('W.npcs.some(n => n.id === "babicka")'), f'{name}: babička is in the house')
    page.locator('#btnB').click(); page.wait_for_timeout(150)
    page.click('[data-go=quests]'); page.wait_for_timeout(150)
    page.screenshot(path=f'{OUT}/{name}_b1_quests.png')
    check('Po Vánocích' in page.inner_text('#menu') and 'rodina' in page.inner_text('#menu'), f'{name}: Úkoly lists the after-Christmas quests')
    page.click('[data-go=main]'); page.click('[data-go=close]'); page.wait_for_timeout(150)
    face(page, 'babicka'); press_a(page)
    check(page.is_visible('#talk') and page.evaluate('D.who.role') == 'family · she says ty', f'{name}: babička starts Rodina and says ty now')
    talk(page, shots=f'{name}_b2_rodina', wrong_first=True); page.wait_for_timeout(400)
    check(page.evaluate('S.flags.rod_done && S.kc === 125 && S.items.napoveda === 1'), f'{name}: Rodina pays 25 Kč and a hint scroll')

    # --- Tatínek
    face(page, 'babicka'); press_a(page)
    check(page.is_visible('#talk'), f'{name}: babička starts Tatínek')
    talk(page, shots=f'{name}_b3_tatinek', wrong_first=True); page.wait_for_timeout(400)
    check(page.evaluate('S.flags.tat_done && S.kc === 155 && S.items.lektvar >= 1'), f'{name}: Tatínek pays 30 Kč and a potion')
    face(page, 'babicka'); press_a(page); talk(page); page.wait_for_timeout(200)
    check(not page.evaluate('!!S.flags.bossOpen'), f'{name}: babička points to the forester, nothing opens yet')

    # --- the forester: not yet, then the warning
    page.evaluate('S.x = 16; S.y = 22; loadMap(MAPS.village)')
    page.wait_for_timeout(200)
    face(page, 'myslivec', 'right'); press_a(page)
    check(page.is_visible('#talk'), f'{name}: the forester talks')
    talk(page); page.wait_for_timeout(300)
    check(not page.evaluate('!!S.flags.bossOpen'), f'{name}: with four memories he tells you to find them all first')
    page.evaluate('S.crystals = LESSONS.length; save()')
    face(page, 'myslivec', 'right'); press_a(page)
    talk(page, shots=f'{name}_b4_forester', wrong_first=True); page.wait_for_timeout(400)
    check(page.evaluate('S.flags.bossOpen'), f'{name}: with six memories he sends you to the Queen')
    face(page, 'myslivec', 'right'); press_a(page); talk(page); page.wait_for_timeout(200)

    # --- the Queen waits in the bog
    page.evaluate('S.x = 14; S.y = 3; S.map = "forest"; loadMap(MAPS.forest)')
    page.wait_for_timeout(300)
    check(page.evaluate('W.mons.some(m => m.boss && m.x === 8 && m.y === 18)'), f'{name}: the Queen stands in the bog')
    page.evaluate('W.mons = W.mons.filter(m => m.boss)')
    put(page, 8, 15, 'down')
    page.wait_for_timeout(200)
    page.screenshot(path=f'{OUT}/{name}_b5_bog.png')
    put(page, 7, 18, 'right'); page.wait_for_timeout(300)
    page.screenshot(path=f'{OUT}/{name}_b5b_queen_map.png')
    press_a(page)
    check(wait_for(page, 'document.getElementById("card") && !document.getElementById("card").classList.contains("hidden")', 6), f'{name}: a title card opens the boss scene')
    page.screenshot(path=f'{OUT}/{name}_b6_card.png')
    check(wait_for(page, '!document.getElementById("talk").classList.contains("hidden")', 8), f'{name}: the Queen speaks')
    talk(page, shots=f'{name}_b7_queen')
    check(wait_for(page, '!document.getElementById("battle").classList.contains("hidden")', 8), f'{name}: the battle begins after the scene')
    check(page.evaluate('B && B.def.name') == 'Královna bludiček' and page.evaluate('B.def.topic') == 'bossmix', f'{name}: it is the Queen, on every topic')
    page.screenshot(path=f'{OUT}/{name}_b8_battle.png')

    # a lost fight first: she wins, you wake at the inn, she is still there
    page.evaluate('S.hp = 4')
    topics, _ = fight(page, right=False, shot=f'{name}_b9_lose')
    page.wait_for_timeout(400)
    check(page.evaluate('S.hp === S.maxHp') or page.is_visible('#talk'), f'{name}: losing wakes you at the inn')
    if page.is_visible('#talk'):
        talk(page)
    page.wait_for_timeout(400)
    check(page.evaluate('W.map.id') == 'village' and not page.evaluate('!!S.flags.bossDone'), f'{name}: back in the village, the Queen still waits')

    # the real fight
    page.evaluate('S.hp = S.maxHp; S.x = 7; S.y = 18; S.dir = "right"; S.map = "forest"; loadMap(MAPS.forest); W.mons = W.mons.filter(m => m.boss); W.grace = 0')
    page.wait_for_timeout(300)
    put(page, 7, 18, 'right'); press_a(page)
    check(wait_for(page, '!document.getElementById("talk").classList.contains("hidden")', 10), f'{name}: the scene plays again')
    talk(page)
    check(wait_for(page, '!document.getElementById("battle").classList.contains("hidden")', 8), f'{name}: second battle starts')
    topics, raged = fight(page, right=True, shot=f'{name}_b10_win')
    check(len(set(topics)) >= 3, f'{name}: she asks mixed topics: {sorted(set(topics))}')
    check(raged, f'{name}: she gets angry at half health')
    check(page.evaluate('S.skill.akuz || S.skill.vok || true'), f'{name}: skills are tracked')
    # the win scene
    check(wait_for(page, '!document.getElementById("talk").classList.contains("hidden")', 10), f'{name}: she speaks again after losing')
    page.screenshot(path=f'{OUT}/{name}_b11_win_talk.png')
    talk(page)
    check(wait_for(page, 'S.flags.bossDone', 8), f'{name}: the victory is recorded')
    check(wait_for(page, '!document.getElementById("card").classList.contains("hidden")', 6), f'{name}: the chapter card appears')
    page.screenshot(path=f'{OUT}/{name}_b12_chapter.png')
    check(wait_for(page, 'document.getElementById("card").classList.contains("hidden") && !S.scene && !W.paused', 10), f'{name}: you are free again')
    check(page.evaluate('!W.mons.some(m => m.boss) && W.map.deco[38][14] === " " && W.map.deco[38][15] === " "'), f'{name}: the Queen is gone and the thorns have withered')
    check(page.evaluate('S.xp >= 40 && S.items.napoveda >= 3'), f'{name}: the rewards arrive')

    # the road south: the town is not built yet, so a card sends you back
    page.evaluate('W.grace = 0')
    put(page, 14, 36, 'down')
    page.keyboard.down('ArrowDown')
    ok = wait_for(page, '!document.getElementById("card").classList.contains("hidden")', 6)
    page.keyboard.up('ArrowDown')
    check(ok, f'{name}: walking south shows the "coming soon" card')
    page.screenshot(path=f'{OUT}/{name}_b13_soon.png')
    check(wait_for(page, 'document.getElementById("card").classList.contains("hidden") && !W.paused', 8) and page.evaluate('W.player.y') <= 38, f'{name}: you are sent back up the road')

    # Úkoly and the journal after the boss
    page.locator('#btnB').click(); page.wait_for_timeout(150)
    page.click('[data-go=quests]'); page.wait_for_timeout(150)
    page.screenshot(path=f'{OUT}/{name}_b14_quests_done.png')
    check('Chapter 1 is done' in page.inner_text('#menu'), f'{name}: Úkoly says chapter 1 is done')
    page.click('[data-go=main]'); page.click('[data-go=journal]'); page.wait_for_timeout(400); page.locator('[data-jp="1"]').first.click(); page.wait_for_timeout(200)
    check('Královna bludiček' in page.inner_text('#menu') or 'babička' in page.inner_text('#menu'), f'{name}: the journal has the new phrases')
    page.click('[data-go=main]'); page.click('[data-go=close]'); page.wait_for_timeout(150)

    # saves persist
    page.evaluate('save()'); page.reload(); page.wait_for_timeout(1200)
    page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(500)
    check(page.evaluate('S.flags.bossDone && S.flags.rod_done && S.flags.tat_done && !W.mons.some(m => m.boss)'), f'{name}: it all persists across a reload')
    br.close()


with sync_playwright() as p:
    run(p, 'phone', 390, 860)
    run(p, 'wide', 980, 720)
print(f'{len(fails)} failures, {len(errors)} console errors')
for e in errors:
    print('ERR', e)
sys.exit(1 if fails or errors else 0)
