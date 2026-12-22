#!/usr/bin/env python3
"""Plays v2.3 in Chrome: the font picker, the restaurace opening, walking into the inn, visits with and
without mistakes, leaving the table, sleeping, and the way out. Screenshots go to /tmp/vzp_shots.
Run: python3 tools/test_restaurace.py"""
import functools, http.server, os, socketserver, sys, threading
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


def fits(page, sel):
    return page.evaluate(f'(() => {{ const e = document.querySelector("{sel}"); return e.scrollWidth <= e.clientWidth + 1; }})()')


def talk(page, pick=None):
    """click through one conversation with right answers; pick forces an answer by text"""
    while page.is_visible('#talk'):
        if page.evaluate('D.opts.length') == 1:
            page.locator('#tOpts .opt').first.click()
        else:
            i = page.evaluate('''p => { const st = D.steps[D.i], want = p && st.o.find(o => o.t === p) || st.o.find(o => o.ok);
                return D.opts.findIndex(o => o.label === want.t); }''', pick)
            page.locator('#tOpts .opt').nth(i).click()
        page.wait_for_timeout(40)


def visit(page, name, wrong=False, shots=False):
    wrongs = 0
    for n in range(120):
        page.wait_for_timeout(50)
        if not page.evaluate('!!V'):
            return
        if page.is_visible('#listek'):
            if shots:
                page.screenshot(path=f'{OUT}/{name}_r5_menu{page.evaluate("V.got.length")}.png')
            check(fits(page, '#listek'), f'{name}: the menu card fits the width')
            k = page.evaluate('''w => { const i = V.got.length, secs = [...document.querySelectorAll(".lsDish")].map(b => +b.dataset.k);
                return secs.find(k => w ? V.menu[k].d !== V.want[i] : V.menu[k].d === V.want[i]); }''', wrong)
            page.locator(f'.lsDish[data-k="{k}"]').click()
        elif page.is_visible('#talk'):
            st = page.evaluate('({n: D.opts.length, listen: !!(D.steps[D.i] || {}).listen})')
            if st['n'] == 1:
                page.locator('#tOpts .opt').first.click(); continue
            if shots and st['listen']:
                page.screenshot(path=f'{OUT}/{name}_r7_bill.png')
            if wrong and wrongs < 1:
                wrongs += 1
                i = page.evaluate('D.opts.findIndex(o => o.label === D.steps[D.i].o.find(o => !o.ok).t)')
            else:
                i = page.evaluate('D.opts.findIndex(o => o.label === D.steps[D.i].o.find(o => o.ok).t)')
            if shots:
                page.screenshot(path=f'{OUT}/{name}_r6_talk{n}.png')
            page.locator('#tOpts .opt').nth(i).click()
    check(False, f'{name}: the visit ends')


def run(p, name, w, h):
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 500 else 1.5, has_touch=True).new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(f'{name}: {m.text}'))
    page.on('pageerror', lambda e: errors.append(f'{name}: {e}'))
    page.goto(URL); page.wait_for_timeout(1200)
    page.locator('[data-lang=cs]').count() and page.locator('[data-lang=cs]').click(); page.wait_for_timeout(150)

    # fonts
    check(page.locator('.fontBtn').count() == 4, f'{name}: four fonts to pick from')
    page.screenshot(path=f'{OUT}/{name}_r1_fonts.png')
    page.locator('.fontBtn[data-font=pixel]').click(); page.wait_for_timeout(200)
    check('VzPixel' in page.evaluate('getComputedStyle(document.body).fontFamily'), f'{name}: the picked font is used')
    page.reload(); page.wait_for_timeout(1000)
    check(page.locator('.fontBtn').count() == 0 and page.evaluate('S.settings.font') == 'pixel', f'{name}: the font is remembered')
    page.evaluate('S.flags.tip = true; save()'); page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(400)
    page.locator('#btnB').click(); page.click('[data-go=settings]'); page.wait_for_timeout(150)
    page.locator('.fontBtn[data-font=clear]').click(); page.wait_for_timeout(150)
    page.screenshot(path=f'{OUT}/{name}_r2_settings.png')
    check('VzClear' in page.evaluate('getComputedStyle(document.body).fontFamily'), f'{name}: the font changes in settings')
    page.click('[data-go=main]'); page.click('[data-go=close]')

    # the innkeeper opens the restaurace and you go in
    page.evaluate('Object.assign(S.flags, {forestOpen: true, sword: true, houbyQuest: true, houbyDone: true, talked_hostinsky: true}); S.kc = 60; loadMap(MAPS.village); const n = W.npcs.find(n => n.id === "hostinsky"); n.wander = 0')
    put(page, 25, 13, 'right'); press_a(page); talk(page); page.wait_for_timeout(1200)
    check(page.evaluate('S.flags.restOpen && W.map.id === "hospoda" && !W.paused'), f'{name}: the restaurace opens and you walk in')
    page.wait_for_timeout(800)
    page.screenshot(path=f'{OUT}/{name}_r3_inside.png')

    # the taken table, then a free one
    put(page, 3, 6, 'left'); press_a(page)
    check('Obsazeno' in page.evaluate('D ? D.line : ""'), f'{name}: pan Vávra\'s table is taken'); talk(page)
    page.evaluate('S.hp = 5'); put(page, 7, 5, 'down'); press_a(page)
    check(page.evaluate('!!V && W.player.y === 6'), f'{name}: you sit down at a free table')
    visit(page, name, shots=True); page.wait_for_timeout(500)
    page.screenshot(path=f'{OUT}/{name}_r8_after.png')
    check(page.evaluate('S.kc === 70 && S.visits === 1 && S.perfect === 1 && S.hp >= 15 && !W.paused'), f'{name}: a perfect visit is free, +10 Kč, and heals')
    press_a(page); visit(page, name, wrong=True); page.wait_for_timeout(300)
    check(page.evaluate('S.kc < 70 && S.visits === 2 && S.perfect === 1'), f'{name}: mistakes and wrong dishes mean you pay')
    page.evaluate('S.kc = 1'); press_a(page); visit(page, name, wrong=True)
    check(page.evaluate('S.kc === 1 && S.visits === 3'), f'{name}: no money: you wash the dishes')
    for _ in range(12):
        press_a(page); visit(page, name); page.wait_for_timeout(260)
    check(page.evaluate('S.visits === 15 && S.perfect === 13'), f'{name}: twelve more random visits all play through')

    # known dishes lose their English; a peek costs the bonus; leave the table
    page.evaluate('DISHES.forEach(d => gain2(d.nom, 1))')
    press_a(page); talk(page); page.wait_for_timeout(150)
    check(page.locator('.lsPeek').count() == 4, f'{name}: known drinks show no English')
    page.locator('.lsPeek').first.click(); page.wait_for_timeout(100)
    page.screenshot(path=f'{OUT}/{name}_r9_known.png')
    check(page.evaluate('V.miss') == 1 and page.locator('.lsPeek').count() == 3, f'{name}: a peek shows one and costs the bonus')
    page.keyboard.press('x'); page.wait_for_timeout(200)
    check(page.evaluate('!V && !W.paused && S.visits === 15'), f'{name}: B leaves the table')
    press_a(page); page.keyboard.press('x'); page.wait_for_timeout(200)
    check(page.evaluate('!V && !W.paused'), f'{name}: B leaves mid-conversation')

    # a room, across the bar
    page.evaluate('S.kc = 50; S.hp = 5'); put(page, 2, 4, 'up'); press_a(page); talk(page, 'Chci spát.')
    check(page.evaluate('S.hp === S.maxHp && S.kc === 40'), f'{name}: a room restores HP for 10 Kč')

    # save inside, reload, walk out
    page.evaluate('save()'); page.reload(); page.wait_for_timeout(1000); page.evaluate('S.flags.tip = true; save()'); page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(300)
    check(page.evaluate('W.map.id === "hospoda" && W.player.y === 4'), f'{name}: a save inside the inn reloads there')
    put(page, 4, 7, 'down')
    page.keyboard.down('ArrowDown'); page.wait_for_timeout(330); page.keyboard.up('ArrowDown'); page.wait_for_timeout(900)
    check(page.evaluate('W.map.id === "village" && W.player.x === 25 && W.player.y >= 13 && !W.npcs.some(n => n.id === "hostinsky")'), f'{name}: the doormat leads back outside')
    put(page, 25, 13, 'up'); press_a(page); page.wait_for_timeout(900)
    check(page.evaluate('W.map.id') == 'hospoda', f'{name}: the inn door leads in')
    br.close()


with sync_playwright() as p:
    run(p, 'cover', 390, 860)
    run(p, 'unfolded', 900, 1000)
for e in errors:
    print('CONSOLE ERROR', e)
print(f'\n{len(fails)} failures, {len(errors)} console errors')
srv.shutdown()
sys.exit(1 if fails or errors else 0)
