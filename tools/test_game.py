#!/usr/bin/env python3
"""Smoke test: serves the repo, plays it in Chrome at cover-screen and unfolded sizes.
Run: python3 tools/test_game.py   (screenshots go to /tmp/vzp_shots)"""
import functools, http.server, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = '/tmp/vzp_shots'
os.makedirs(OUT, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{port}/'
errors, fails = [], []


def check(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg)
    if not cond:
        fails.append(msg)


def center(page, sel):
    b = page.locator(sel).bounding_box()
    return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2, b


def hold_dir(page, d, ms):
    x, y, b = center(page, '#dpad')
    off = {'up': (0, -.36), 'down': (0, .36), 'left': (-.36, 0), 'right': (.36, 0)}[d]
    page.mouse.move(x + off[0] * b['width'], y + off[1] * b['height'])
    page.mouse.down(); page.wait_for_timeout(ms); page.mouse.up(); page.wait_for_timeout(300)


def press(page, sel):
    x, y, _ = center(page, sel)
    page.mouse.move(x, y); page.mouse.down(); page.wait_for_timeout(60); page.mouse.up(); page.wait_for_timeout(250)


def fold_closed(p):
    """Daren's cover screen: a 325 px phone that reports a much wider page."""
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = br.new_context(viewport={'width': 1240, 'height': 2735}, screen={'width': 325, 'height': 717}, device_scale_factor=.8, has_touch=True)
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(f'fold: {e}'))
    page.goto(URL); page.wait_for_timeout(1200)
    page.locator('[data-lang=cs]').click(); page.locator('.fontBtn').nth(2).click()
    page.evaluate('S.flags.tip = true; save()'); page.click('#tPlay'); page.wait_for_timeout(600)
    for sel in ['#dpad', '#btnA', '#btnB']:
        b = page.locator(sel).bounding_box()
        check(b['x'] >= 0 and b['x'] + b['width'] <= 1240, f'fold closed: {sel} is fully on screen')
    press(page, '#btnB')
    over = lambda: page.evaluate('$("menu").scrollHeight - $("menu").clientHeight')
    check(over() <= 0, 'fold closed: the menu fits without scrolling')
    page.click('[data-go=journal]'); page.wait_for_timeout(500)
    check(over() <= 0, 'fold closed: the journal buttons stay on screen')
    br.close()


def run(p, name, w, h):
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2.6 if w < 500 else 1.5, has_touch=True)
    page = ctx.new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(f'{name}: {m.text}'))
    page.on('pageerror', lambda e: errors.append(f'{name}: {e}'))
    page.goto(URL); page.wait_for_timeout(1200)
    page.screenshot(path=f'{OUT}/{name}_1_title.png')
    page.locator('[data-lang=cs]').count() and page.locator('[data-lang=cs]').click(); page.locator('.fontBtn').count() and page.locator('.fontBtn').first.click()
    page.evaluate('S.flags.tip = true; save()'); page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(700)
    page.screenshot(path=f'{OUT}/{name}_2_village.png')
    # controls size
    for sel in ['#btnA', '#btnB']:
        b = page.locator(sel).bounding_box()
        check(b['width'] >= 48 and b['height'] >= 48, f'{name}: {sel} is at least 48 px ({b["width"]:.0f})')
    b = page.locator('#dpad').bounding_box()
    check(b['width'] / 3 >= 48, f'{name}: d-pad arms at least 48 px ({b["width"]/3:.0f})')
    # movement
    start = page.evaluate('[W.player.x, W.player.y]')
    hold_dir(page, 'up', 700)
    after = page.evaluate('[W.player.x, W.player.y]')
    check(after[1] < start[1], f'{name}: d-pad up moves the hero {start} -> {after}')
    hold_dir(page, 'left', 450)
    after2 = page.evaluate('[W.player.x, W.player.y]')
    check(after2[0] < after[0], f'{name}: d-pad left moves the hero {after} -> {after2}')
    # walls block: try to walk into the well area repeatedly
    page.screenshot(path=f'{OUT}/{name}_3_moved.png')
    # talk to paní Horáková: stand left of her, face right
    page.evaluate('''() => { const n = W.npcs.find(n => n.id === "horakova");
        Object.assign(W.player, {x: n.x - 1, y: n.y, px: (n.x - 1) * 24, py: n.y * 24, dir: "right", moving: false}); }''')
    page.wait_for_timeout(300)
    page.screenshot(path=f'{OUT}/{name}_4_facing.png')
    press(page, '#btnA')
    check(page.is_visible('#talk'), f'{name}: A opens dialogue')
    # a finger tap on A must not also tap the box that opens under it (it used to flash and close)
    page.evaluate('''() => { endTalk(false); const s = W.map.signs[0];
        Object.assign(W.player, {x: s.x, y: s.y + 1, px: s.x * 24, py: (s.y + 1) * 24, dir: "up", moving: false}); }''')
    page.wait_for_timeout(300)
    x, y, _ = center(page, '#btnA'); page.touchscreen.tap(x, y); page.wait_for_timeout(600)
    check(page.is_visible('#talk'), f'{name}: a sign stays open after a finger tap on A')
    page.evaluate('''() => { endTalk(false); const n = W.npcs.find(n => n.id === "horakova");
        Object.assign(W.player, {x: n.x - 1, y: n.y, px: (n.x - 1) * 24, py: n.y * 24, dir: "right", moving: false}); }''')
    page.wait_for_timeout(300); press(page, '#btnA')
    check(page.is_visible('#duoL') and page.is_visible('#duoR'), f'{name}: both faces show in a conversation')
    page.screenshot(path=f'{OUT}/{name}_5_talk.png')
    # pick a wrong answer first (Ahoj!), then retry and answer correctly
    page.locator('#tOpts .opt', has_text='Ahoj!').click(); page.wait_for_timeout(300)
    check(page.inner_text('#tNote').strip() != '', f'{name}: wrong reply shows a rule')
    page.screenshot(path=f'{OUT}/{name}_6_wrong.png')
    page.click('#tOpts .opt.go'); page.wait_for_timeout(200)
    answers = ['Dobrý den!', 'Mám se dobře, děkuju. A vy?', 'Ano, jsem nový.', 'Jmenuju se Daren.']
    for a in answers:
        page.locator('#tOpts .opt', has_text=a).first.click(); page.wait_for_timeout(200)
    # tap a fog chunk -> gloss
    chunk = page.locator('#tLine .ck').first
    chunk.click(); page.wait_for_timeout(200)
    check(page.is_visible('#gloss'), f'{name}: tapping a phrase shows its meaning')
    page.screenshot(path=f'{OUT}/{name}_7_gloss.png')
    page.mouse.click(5, 5); page.wait_for_timeout(150)
    for _ in range(4):
        if page.is_visible('#talk'):
            page.click('#tOpts .opt.go'); page.wait_for_timeout(200)
    check(not page.is_visible('#talk') and not page.is_visible('#duo'), f'{name}: dialogue closes at the end')
    xp = page.evaluate('S.xp')
    check(page.evaluate('!!S.flags.talked_horakova') and xp >= 10, f'{name}: finishing a conversation saves the flag and XP ({xp})')
    page.wait_for_timeout(2600)
    page.screenshot(path=f'{OUT}/{name}_8_after.png')
    # menu
    press(page, '#btnB')
    check(page.is_visible('#menu'), f'{name}: B opens the menu')
    page.click('[data-go=hero]'); page.wait_for_timeout(200)
    page.screenshot(path=f'{OUT}/{name}_9_hero.png')
    page.click('[data-go=main]'); page.click('[data-go=code]'); page.wait_for_timeout(200)
    code = page.input_value('#cOut')
    check(code.startswith('VZP1:'), f'{name}: save code exported')
    page.click('[data-go=main]'); page.click('[data-go=close]')
    # persistence
    pos = page.evaluate('[W.player.x, W.player.y]')
    page.evaluate('save()')
    page.reload(); page.wait_for_timeout(1200)
    page.locator('[data-lang=cs]').count() and page.locator('[data-lang=cs]').click(); page.locator('.fontBtn').count() and page.locator('.fontBtn').first.click()
    page.evaluate('S.flags.tip = true; save()'); page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(500)
    pos2 = page.evaluate('[W.player.x, W.player.y]')
    check(pos == pos2 and page.evaluate('!!S.flags.talked_horakova'), f'{name}: save persists across reload {pos} == {pos2}')
    # second talk uses the short lines
    page.evaluate('''() => { const n = W.npcs.find(n => n.id === "horakova");
        Object.assign(W.player, {x: n.x - 1, y: n.y, px: (n.x - 1) * 24, py: n.y * 24, dir: "right", moving: false}); }''')
    press(page, '#btnA')
    check(page.locator('#tOpts .opt.go').count() == 1, f'{name}: second talk is a short greeting')
    page.click('#tOpts .opt.go'); page.wait_for_timeout(200)
    # import the save code into a fresh page
    page.evaluate('localStorage.clear()'); page.reload(); page.wait_for_timeout(1000)
    page.locator('[data-lang=cs]').count() and page.locator('[data-lang=cs]').click(); page.locator('.fontBtn').count() and page.locator('.fontBtn').first.click()
    page.evaluate('S.flags.tip = true; save()'); page.click('#tPlay'); page.locator('#nGo').count() and page.locator('#nGo').click(); page.wait_for_timeout(300)
    press(page, '#btnB'); page.click('[data-go=code]')
    page.fill('#cIn', code); page.click('#cLoad'); page.wait_for_timeout(300)
    check(page.evaluate('!!S.flags.talked_horakova'), f'{name}: save code restores progress')
    page.click('[data-go=main]'); page.click('[data-go=settings]'); page.wait_for_timeout(200)
    page.screenshot(path=f'{OUT}/{name}_10_settings.png')
    br.close()


with sync_playwright() as p:
    fold_closed(p)
    run(p, 'cover', 390, 860)
    run(p, 'unfolded', 900, 1000)
    run(p, 'desktop', 1280, 800)

for e in errors:
    print('CONSOLE ERROR', e)
print(f'\n{len(fails)} failures, {len(errors)} console errors')
srv.shutdown()
sys.exit(1 if fails or errors else 0)
