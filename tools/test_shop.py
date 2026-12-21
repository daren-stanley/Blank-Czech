#!/usr/bin/env python3
"""Plays the v2.2 economy loop in Chrome: the shop opens, buying in Czech (accusative), the crystal under
the linden, a crystal lesson and memory, the bag, Vzpomínky and Deník pages, hint scrolls and charms.
Run: python3 tools/test_shop.py   (screenshots go to /tmp/vzp_shots)"""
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
GOOD = {'Jeden lektvar, prosím.', 'Jednu nápovědu, prosím.', 'Jedno kouzlo, prosím.', 'Jeden krystal, prosím.',
        'Tady máte.', 'Ano, mám.', 'Chci nakoupit.'}


def check(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg)
    if not cond:
        fails.append(msg)


def stand_by_npc(page, nid):
    page.evaluate(f'''() => {{ const n = W.npcs.find(n => n.id === "{nid}"); n.wander = 0; n.moving = false;
        Object.assign(W.player, {{x: n.x - 1, y: n.y, px: (n.x - 1) * 16, py: n.y * 16, dir: "right", moving: false}}); }}''')
    page.wait_for_timeout(150)


def press_a(page):
    b = page.locator('#btnA').bounding_box()
    page.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
    page.mouse.down(); page.wait_for_timeout(60); page.mouse.up(); page.wait_for_timeout(300)


def talk_good(page, wrong_first=None, shot=None):
    """Answer with the right reply each time (optionally one wrong one first)."""
    for _ in range(30):
        if not page.is_visible('#talk'):
            return
        opts = page.locator('#tOpts .opt')
        if opts.count() == 1:
            opts.first.click()
        else:
            texts = opts.all_inner_texts()
            if wrong_first and wrong_first in texts:
                page.locator('#tOpts .opt', has_text=wrong_first).first.click(); wrong_first = None
                page.wait_for_timeout(150)
                if shot:
                    page.screenshot(path=f'{OUT}/{shot}')
                continue
            t = next(t for t in texts if t in GOOD)
            page.locator('#tOpts .opt', has_text=t).first.click()
        page.wait_for_timeout(150)


def run(p, name, w, h):
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2.6 if w < 500 else 1.5, has_touch=True)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(f'{name}: {m.text}'))
    page.on('pageerror', lambda e: errors.append(f'{name}: {e}'))
    page.goto(URL); page.wait_for_timeout(1000)
    page.locator('[data-lang=cs]').count() and page.locator('[data-lang=cs]').click(); page.locator('.fontBtn').count() and page.locator('.fontBtn').first.click()
    page.evaluate('S.flags.tip = true; save()'); page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(500)
    page.evaluate('S.flags.forestOpen = true; S.flags.sword = true; S.kc = 100; loadMap(MAPS.village)')

    # the crystal under the linden: walk onto it with the d-pad
    page.evaluate('Object.assign(W.player, {x: 12, y: 14, px: 192, py: 224, dir: "up", moving: false}); W.npcs = W.npcs.filter(n => n.id !== "pepik")')
    page.wait_for_timeout(300)
    page.screenshot(path=f'{OUT}/{name}_s1_linden_crystal.png')
    b = page.locator('#dpad').bounding_box()
    page.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] * .14); page.mouse.down(); page.wait_for_timeout(380); page.mouse.up()
    page.wait_for_timeout(900)
    check(page.is_visible('#talk') and page.evaluate('S.items.krystal') == 1, f'{name}: walking onto the glint picks up a crystal')
    page.screenshot(path=f'{OUT}/{name}_s2_found.png')
    talk_good(page); page.wait_for_timeout(500)
    check(page.is_visible('#lesson'), f'{name}: the first crystal opens its lesson')
    page.screenshot(path=f'{OUT}/{name}_s3_lesson1.png')
    for i in range(4):
        page.click('#lNext'); page.wait_for_timeout(120)
        if i == 1:
            page.screenshot(path=f'{OUT}/{name}_s4_lesson_table.png')
    page.locator('.lOpts .opt', has_text='Jak se máš?').click(); page.wait_for_timeout(150)
    page.screenshot(path=f'{OUT}/{name}_s5_check_wrong.png')
    check(page.evaluate('S.items.krystal') == 1, f'{name}: a wrong check answer does not use the crystal')
    page.locator('.lOpts .opt', has_text='Jak se máte?').click(); page.wait_for_timeout(150)
    page.click('#lMem'); page.wait_for_timeout(800)
    check(page.evaluate('S.crystals') == 1 and page.evaluate('S.items.krystal') == 0, f'{name}: finishing the lesson uses the crystal')
    for _ in range(4):
        page.click('#mNext'); page.wait_for_timeout(150)
    page.wait_for_timeout(1300)
    page.screenshot(path=f'{OUT}/{name}_s6_memory.png')
    check(page.locator('.memLines p').count() == 5, f'{name}: the memory has five lines')
    page.click('#mNext'); page.wait_for_timeout(300)
    check(not page.is_visible('#lesson') and not page.evaluate('W.paused'), f'{name}: back to the village after the memory')

    # the shopkeeper opens the shop
    stand_by_npc(page, 'prodavacka'); press_a(page)
    talk_good(page); page.wait_for_timeout(300)
    check(page.is_visible('#shop') and page.evaluate('S.flags.shopOpen'), f'{name}: the shop opens')
    page.screenshot(path=f'{OUT}/{name}_s7_shop.png')
    # buy a hint scroll, one wrong (nominative) first
    page.click('.sItem[data-id=napoveda]'); page.wait_for_timeout(200)
    talk_good(page, wrong_first='Jedna nápověda, prosím.', shot=f'{name}_s8_shop_wrong.png')
    check(page.evaluate('S.items.napoveda') == 1 and page.evaluate('S.kc') == 92, f'{name}: nápověda bought for 8 Kč')
    for it in ['kouzlo', 'krystal', 'lektvar']:
        page.click(f'.sItem[data-id={it}]'); page.wait_for_timeout(200)
        if it == 'krystal':
            page.screenshot(path=f'{OUT}/{name}_s9_ask_crystal.png')
        talk_good(page)
    check(page.evaluate('S.items.kouzlo === 1 && S.items.krystal === 1 && S.items.lektvar === 1 && S.kc === 40'), f'{name}: charm, crystal and potion bought (40 Kč left)')
    page.evaluate('S.kc = 5'); page.click('.sItem[data-id=lektvar]'); page.wait_for_timeout(200)
    talk_good(page)
    check(page.evaluate('S.items.lektvar') == 1, f'{name}: no sale without enough money')
    page.screenshot(path=f'{OUT}/{name}_s10_shop_after.png')
    page.click('#sBye'); page.wait_for_timeout(200)
    check(not page.is_visible('#shop') and not page.evaluate('W.paused'), f'{name}: leaving the shop')
    # the shop door opens it too
    page.evaluate('Object.assign(W.player, {x: 23, y: 19, px: 368, py: 304, dir: "up", moving: false}); W.npcs.find(n => n.id === "prodavacka").x = 25')
    press_a(page)
    check(page.is_visible('#shop'), f'{name}: the shop door opens the shop')
    page.click('#sBye'); page.wait_for_timeout(200)

    # translation charm in a conversation
    stand_by_npc(page, 'rybar'); press_a(page)
    page.click('#tCharm'); page.wait_for_timeout(200)
    check(page.locator('#tLine .trans').count() == 1 and page.evaluate('S.items.kouzlo') == 0, f'{name}: the charm shows the English')
    page.screenshot(path=f'{OUT}/{name}_s11_charm.png')
    page.locator('#btnB').bounding_box()
    page.keyboard.press('x'); page.wait_for_timeout(200)

    # hint scroll in a battle
    page.evaluate('startBattle("bludicka", () => { W.paused = false; })'); page.wait_for_timeout(300)
    page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(200)
    page.click('#bHint'); page.wait_for_timeout(200)
    q = page.evaluate('B.q')
    gone = page.locator('#bOpts .opt.gone').count() if q['kind'] == 'mc' else len(page.evaluate('B.gone'))
    check(gone >= 1 and page.evaluate('S.items.napoveda') == 0, f'{name}: the hint scroll takes away wrong answers')
    page.screenshot(path=f'{OUT}/{name}_s12_hint.png')
    page.click('#bFlee'); page.wait_for_timeout(200)

    # menu: bag, use the bought crystal (lesson 2), memories page, journal
    page.locator('#btnB').click(); page.wait_for_timeout(200)
    page.screenshot(path=f'{OUT}/{name}_s13_menu.png')
    page.click('[data-go=bag]'); page.wait_for_timeout(200)
    page.screenshot(path=f'{OUT}/{name}_s14_bag.png')
    page.evaluate('S.hp = 10'); page.click('[data-use=lektvar]'); page.wait_for_timeout(200)
    check(page.evaluate('S.hp') == 25, f'{name}: a potion from the bag heals 15')
    page.click('[data-use=krystal]'); page.wait_for_timeout(300)
    check(page.is_visible('#lesson') and 'Být a mít' in page.inner_text('#lesson'), f'{name}: the second crystal teaches být a mít')
    for _ in range(4):
        page.click('#lNext'); page.wait_for_timeout(100)
    page.locator('.lOpts .opt', has_text='Nemám hlad.').click(); page.click('#lMem'); page.wait_for_timeout(700)
    for _ in range(5):
        page.click('#mNext'); page.wait_for_timeout(120)
    check(page.is_visible('#menu') and page.evaluate('S.crystals') == 2, f'{name}: second memory recovered, back in the menu')
    page.click('[data-go=main]'); page.click('[data-go=mem]'); page.wait_for_timeout(200)
    page.screenshot(path=f'{OUT}/{name}_s15_memories.png')
    page.click('[data-mem="0"]'); page.wait_for_timeout(600)
    check(page.is_visible('#lesson.mem'), f'{name}: a memory can be reread')
    for _ in range(5):
        page.click('#mNext'); page.wait_for_timeout(100)
    page.click('[data-go=main]'); page.click('[data-go=journal]'); page.wait_for_timeout(200)
    check(page.locator('.jBook').count() == 1, f'{name}: the journal is a notebook')
    n = 0
    for _ in range(40):
        n += page.locator('.jw').count()
        if page.locator('[data-jn="1"]').is_disabled(): break
        page.locator('[data-jn="1"]').click(); page.wait_for_timeout(60)
    check(n > 5, f'{name}: the journal pages hold the phrases met ({n})')
    page.locator('[data-jp="1"]').first.click(); page.wait_for_timeout(100); page.locator('.jToc').last.click(); page.wait_for_timeout(500)
    page.screenshot(path=f'{OUT}/{name}_s16_journal.png')

    # persistence
    page.evaluate('save()'); page.reload(); page.wait_for_timeout(1000); page.locator('[data-lang=cs]').count() and page.locator('[data-lang=cs]').click(); page.locator('.fontBtn').count() and page.locator('.fontBtn').first.click(); page.evaluate('S.flags.tip = true; save()'); page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(300)
    check(page.evaluate('S.crystals === 2 && S.flags.shopOpen && S.flags.krystal1 && S.bought.krystal === 1'), f'{name}: crystals and the shop persist after reload')
    check(page.evaluate('!pickupAt(12, 12)'), f'{name}: the linden crystal stays picked up')
    br.close()


with sync_playwright() as p:
    run(p, 'cover', 390, 860)
    run(p, 'unfolded', 900, 1000)

for e in errors:
    print('CONSOLE ERROR', e)
print(f'\n{len(fails)} failures, {len(errors)} console errors')
srv.shutdown()
sys.exit(1 if fails or errors else 0)
