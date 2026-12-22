#!/usr/bin/env python3
"""Plays v2.4 in Chrome: the opening, the four Christmas Eve errands, the Úkoly page, the evening in the house,
snow and dusk, resuming a scene after a reload. Screenshots go to /tmp/vzp_shots.
Run: python3 tools/test_stedry.py"""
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
    page.evaluate(f'Object.assign(W.player, {{x: {x}, y: {y}, px: {x * 24}, py: {y * 24}, dir: "{d}", moving: false}})')
    page.wait_for_timeout(120)


def press_a(page):
    b = page.locator('#btnA').bounding_box()
    page.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
    page.mouse.down(); page.wait_for_timeout(50); page.mouse.up(); page.wait_for_timeout(250)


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
            st = page.evaluate('({ask: !!D.steps[D.i].ask})')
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
    """stand beside an NPC and face them"""
    page.evaluate(f'(() => {{ const n = W.npcs.find(n => n.id === "{npc}"); n.wander = 0; n.timer = 99; }})()')
    page.wait_for_timeout(450)
    x, y = page.evaluate(f'(() => {{ const n = W.npcs.find(n => n.id === "{npc}"); return [n.x, n.y]; }})()')
    dx, d = {'left': (-1, 'right'), 'right': (1, 'left')}[side]
    put(page, x + dx, y, d)


def run(p, name, w, h):
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 500 else 1.5, has_touch=True).new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(f'{name}: {m.text}'))
    page.on('pageerror', lambda e: errors.append(f'{name}: {e}'))
    page.goto(URL); page.wait_for_timeout(1200)
    page.locator('[data-lang=cs]').count() and page.locator('[data-lang=cs]').click(); page.locator('.fontBtn').count() and page.locator('.fontBtn').first.click()

    # --- the opening (a brand new game)
    page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(900)
    check(page.is_visible('#card'), f'{name}: a title card opens the story')
    page.screenshot(path=f'{OUT}/{name}_s1_card.png')
    page.wait_for_timeout(2400)
    check(page.is_visible('#talk'), f'{name}: the opening narration starts')
    check(page.evaluate('W.player.x === 13 && W.player.y === 12'), f'{name}: you wake under the linden')
    page.keyboard.press('x'); page.wait_for_timeout(150)
    check(page.is_visible('#talk'), f'{name}: B does not skip the story')
    talk(page, shots=f'{name}_s2_open'); page.wait_for_timeout(500)
    check(page.evaluate('S.flags.tip && !S.scene && !W.paused'), f'{name}: the opening ends and you can walk')

    # --- the first errand: paní Horáková
    page.evaluate('Object.assign(S.flags, {forestOpen: true, shopOpen: true, talked_horakova: true, talked_pepik: true, talked_prodavacka: true}); S.crystals = 2; S.kc = 0; S.hp = 30; loadMap(MAPS.village)')
    face(page, 'horakova'); press_a(page)
    check(page.is_visible('#talk'), f'{name}: paní Horáková has something to say')
    talk(page, shots=f'{name}_s3_intro', wrong_first=True); page.wait_for_timeout(700)
    check(page.evaluate('S.flags.ste_start && S.flags.ste_cukr && S.kc === 50 && S.flags.houseOpen'), f'{name}: you get 50 Kč, the key and the biscuits')
    check(page.evaluate('W.npcs.some(n => n.id === "kaprar") && W.map.deco[15][17] === "q"'), f'{name}: the carp stall appears on the green')
    page.wait_for_timeout(500)
    page.screenshot(path=f'{OUT}/{name}_s4_snow.png')
    check(page.evaluate('W.flakes && W.flakes.length > 20'), f'{name}: it snows')

    # --- carp
    face(page, 'kaprar'); press_a(page); talk(page, shots=f'{name}_s5_carp'); page.wait_for_timeout(500)
    check(page.evaluate('S.flags.ste_kapr && S.kc === 22'), f'{name}: the carp costs 28 Kč')
    # --- the shop
    face(page, 'prodavacka'); press_a(page); talk(page, shots=f'{name}_s6_salat', wrong_first=True); page.wait_for_timeout(500)
    check(page.evaluate('S.flags.ste_salat && S.kc === 3'), f'{name}: the salad things cost 19 Kč')
    # a shop with no money still never locks up the carp quest or the shop
    # --- Pepík
    face(page, 'pepik'); press_a(page); talk(page, shots=f'{name}_s7_pepik'); page.wait_for_timeout(500)
    check(page.evaluate('S.flags.ste_strom && steDoneN() === 4'), f'{name}: Pepík and the tree make four')
    check(page.evaluate('S.xp >= 60'), f'{name}: each errand gives XP')

    # --- Úkoly page
    page.locator('#btnB').click(); page.wait_for_timeout(150)
    page.click('[data-go=quests]'); page.wait_for_timeout(150)
    page.screenshot(path=f'{OUT}/{name}_s8_quests.png')
    check('4/4' in page.inner_text('#menu'), f'{name}: the Úkoly page shows 4/4')
    page.click('[data-go=main]'); page.click('[data-go=close]'); page.wait_for_timeout(150)
    page.evaluate('S.hp = 30')
    # dusk once everything is ready
    page.wait_for_timeout(300)
    page.screenshot(path=f'{OUT}/{name}_s9_dusk.png')
    check(page.evaluate('duskOn()'), f'{name}: dusk falls when everything is ready')

    # --- the evening
    face(page, 'horakova'); press_a(page); talk(page); page.wait_for_timeout(600)
    check(page.evaluate('S.flags.ste_ready'), f'{name}: Horáková calls you into the house')
    t0 = time.time(); shot = 0
    while not page.evaluate('S.flags.ste_done') and time.time() - t0 < 120:
        if page.is_visible('#card') and shot < 8:
            page.screenshot(path=f'{OUT}/{name}_s10_card{shot}.png'); shot += 1; page.wait_for_timeout(600)
        elif page.is_visible('#talk'):
            if page.evaluate('W.map.id') == 'dum' and shot < 12 and page.evaluate('D.i') == 2:
                page.screenshot(path=f'{OUT}/{name}_s11_house{shot}.png'); shot += 1
            talk(page, shots=f'{name}_s12_eve' if shot < 100 else None)
        else:
            page.wait_for_timeout(150)
    check(page.evaluate('S.flags.ste_done'), f'{name}: the evening plays through to the end')
    page.wait_for_timeout(500)
    check(page.evaluate('!W.paused && !S.scene && W.map.id === "dum"'), f'{name}: you are free again, in the house')
    check(page.evaluate('S.xp >= 120 && S.items.lektvar >= 2'), f'{name}: the reward arrives')
    check(page.evaluate('W.npcs.some(n => n.id === "babicka") && !W.npcs.some(n => n.id === "horakova")'), f'{name}: Horáková has gone home, the lady stays')
    page.screenshot(path=f'{OUT}/{name}_s13_after.png')
    # talk to her afterwards
    face(page, 'babicka', 'left'); press_a(page)
    check(page.is_visible('#talk'), f'{name}: she talks to you afterwards'); talk(page); page.wait_for_timeout(200)
    # the way out and back in
    put(page, 4, 7, 'down'); page.keyboard.down('ArrowDown'); page.wait_for_timeout(500); page.keyboard.up('ArrowDown'); page.wait_for_timeout(700)
    check(page.evaluate('W.map.id') == 'village', f'{name}: the doormat leads back to the village')

    # --- saves persist, and a scene resumes after a reload
    page.evaluate('save()'); page.reload(); page.wait_for_timeout(1200)
    page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(500)
    check(page.evaluate('S.flags.ste_done && S.flags.houseOpen && !S.scene'), f'{name}: Christmas Eve progress persists across reload')
    page.evaluate('S.flags.ste_done = false; S.flags.ste_ready = true; S.scene = {name: "evening", i: 3}; S.x = 4; S.y = 6; S.dir = "up"; loadMap(MAPS.dum); save()')
    page.reload(); page.wait_for_timeout(1200)
    page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(2200)
    check(page.is_visible('#talk') and page.evaluate('W.map.id') == 'dum', f'{name}: a half-seen scene resumes after a reload')
    page.screenshot(path=f'{OUT}/{name}_s14_resume.png')
    br.close()


with sync_playwright() as p:
    run(p, 'phone', 390, 860)
    run(p, 'wide', 980, 720)
print(f'{len(fails)} failures, {len(errors)} console errors')
for e in errors:
    print('ERR', e)
sys.exit(1 if fails or errors else 0)
