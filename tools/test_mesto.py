#!/usr/bin/env python3
"""Plays chapter 2, part 1 in Chrome: the road into the town, every errand, the three crystals and their lessons, the scenes, the café,
fights with the park's monsters, fainting in the town, saves across a reload. Phone and wide, both languages. Screenshots: /tmp/vzp_shots.
Run: python3 tools/test_mesto.py"""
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
READY = '''Object.assign(S.flags, {tip: true, forestOpen: true, shopOpen: true, sword: true, houseOpen: true, restOpen: true, ste_start: true, ste_cukr: true, ste_kapr: true, ste_salat: true,
  ste_strom: true, ste_ready: true, ste_done: true, rod_done: true, tat_done: true, bossOpen: true, bossDone: true, talked_horakova: true, talked_karel: true, talked_myslivec: true, krystal1: true});
  S.crystals = 6; S.maxHp = 60; S.hp = 60; S.kc = 100; S.scene = null;'''


def check(cond, msg):
    print(('PASS ' if cond else 'FAIL ') + msg)
    if not cond:
        fails.append(msg)


def wait_for(page, cond, secs=15):
    t0 = time.time()
    while time.time() - t0 < secs:
        if page.evaluate(cond):
            return True
        page.wait_for_timeout(100)
    return False


TALKING = '!document.getElementById("talk").classList.contains("hidden")'
FREE = '!W.paused && !S.scene && document.getElementById("talk").classList.contains("hidden") && document.getElementById("lesson").classList.contains("hidden")'


def talk(page, shots=None, wrong=False):
    """right answers all the way; with wrong=True, first every wrong answer to every question"""
    n = 0; asked = None; tried = 0
    while page.is_visible('#talk'):
        n += 1
        if page.evaluate('D.opts.length') == 1:
            if shots and n % 5 == 1:
                page.screenshot(path=f'{OUT}/{shots}_{n}.png')
            page.locator('#tOpts .opt').first.click()
        else:
            key = page.evaluate('D.i + D.line')
            if key != asked:
                asked = key; tried = 0
                if shots:
                    page.screenshot(path=f'{OUT}/{shots}_{n}q.png')
                box = page.evaluate('[...document.querySelectorAll("#tOpts .opt")].map(b => b.getBoundingClientRect().bottom)')
                check(max(box) <= page.viewport_size['height'] + 1 or page.evaluate('document.getElementById("talk").scrollHeight > document.getElementById("talk").clientHeight'), 'replies are reachable') if max(box) > page.viewport_size['height'] + 1 else None
            bad = page.evaluate('D.opts.map((o, i) => i).filter(i => !D.steps[D.i].o.find(o => o.t === D.opts[i].label).ok)')
            if wrong and tried < len(bad):
                texts = page.evaluate('D.steps[D.i].o.filter(o => !o.ok).map(o => o.t)')
                i = page.evaluate('t => D.opts.findIndex(o => o.label === t)', texts[tried]); tried += 1
                page.locator('#tOpts .opt').nth(i).click(); page.wait_for_timeout(30)
                if page.evaluate('document.getElementById("tNote").textContent.length') < 5:
                    check(False, f'no rule for: {texts}')
                continue
            i = page.evaluate('D.opts.findIndex(o => o.label === D.steps[D.i].o.find(o => o.ok).t)')
            page.locator('#tOpts .opt').nth(i).click()
        page.wait_for_timeout(25)
    return n


def put(page, x, y, d):
    page.evaluate(f'Object.assign(W.player, {{x: {x}, y: {y}, px: {x * 24}, py: {y * 24}, dir: "{d}", moving: false}}); S.x = {x}; S.y = {y}; W.grace = 5')
    page.wait_for_timeout(120)


def meet(page, npc, wrong=False, shots=None):
    x, y = page.evaluate(f'''(() => {{ const n = W.npcs.find(n => n.id === "{npc}"); n.wander = 0; n.timer = 99; n.moving = false;
      for (const [dx, dy, d] of [[0, 1, "up"], [-1, 0, "right"], [1, 0, "left"], [0, 2, "up"], [0, -1, "down"]]) if (!blocked(n.x + dx, n.y + dy)) {{ W._d = d; return [n.x + dx, n.y + dy]; }} return [n.x, n.y + 2]; }})()''')
    put(page, x, y, page.evaluate('W._d') or 'up')
    page.evaluate('interact()'); page.wait_for_timeout(120)
    check(page.is_visible('#talk'), f'{npc} talks')
    talk(page, shots, wrong)
    page.wait_for_timeout(150)


def lesson(page, n, tag, shot=False):
    check(wait_for(page, '!document.getElementById("lesson").classList.contains("hidden")', 6), f'{tag}: lesson {n} opens')
    for k in range(4):
        if shot:
            page.screenshot(path=f'{OUT}/{tag}_lesson{n}_{k}.png')
        page.click('#lNext')
    a = page.evaluate('X(L.def.check.a)')
    page.locator('.lOpts .opt', has_text=a).first.click() if page.locator('.lOpts .opt', has_text=a).count() == 1 else page.evaluate('a => [...document.querySelectorAll(".lOpts .opt")].find(b => b.dataset.o === a).click()', a)
    page.click('#lMem'); page.wait_for_timeout(500)
    while page.is_visible('#lesson'):
        if shot and page.locator('#mNext').inner_text() != '▼':
            page.screenshot(path=f'{OUT}/{tag}_mem{n}.png')
        page.click('#mNext'); page.wait_for_timeout(40)
    check(page.evaluate('S.crystals') == n, f'{tag}: memory {n} is back')
    page.wait_for_timeout(300)


def win(page, kind, tag):
    page.evaluate(f'S.hp = S.maxHp; W.paused = true; startBattle("{kind}", () => {{ W.paused = false; }})'); page.wait_for_timeout(250)
    page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(200)
    page.screenshot(path=f'{OUT}/{tag}_{kind}.png')
    for _ in range(60):
        if not page.is_visible('#battle'):
            break
        go = page.locator('#bOpts .opt.go:not(.check)')
        if go.count() == 1:
            go.click()
        else:
            page.evaluate('answer(true)')
        page.wait_for_timeout(30)
    check(not page.is_visible('#battle'), f'{tag}: {kind} can be beaten')


def run(p, tag, w, h, lang='cs', names=None, wrong=False, shots=False):
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 500 else 1.3, has_touch=True).new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(f'{tag}: {m.text}'))
    page.on('pageerror', lambda e: errors.append(f'{tag}: {e}'))
    page.goto(URL); page.wait_for_timeout(900)
    page.click(f'[data-lang={lang}]'); page.wait_for_timeout(1000)
    page.locator('.fontBtn').first.click(); page.click('#tPlay')
    for k, v in (names or {}).items():
        page.click(f'[data-g={k}][data-v={v}]') if k in ('hg', 'pg') else page.fill(f'#n_{k}', v)
    page.click('#nGo'); page.wait_for_timeout(300)
    wait_for(page, TALKING, 8); talk(page); wait_for(page, FREE, 6)
    sh = lambda n: page.screenshot(path=f'{OUT}/{tag}_{n}.png') if shots else None
    page.evaluate(READY + 'S.x = 14; S.y = 37; S.dir = "down"; S.map = "forest"; W.player = null; loadMap(MAPS.forest); W.grace = 99; W.mons = []')
    # the road south now leads into the town
    page.keyboard.down('ArrowDown')
    ok = wait_for(page, 'sceneRunning', 6); page.keyboard.up('ArrowDown')
    check(ok, f'{tag}: the forest road starts the chapter')
    page.wait_for_timeout(500); sh('m0_card')
    check(wait_for(page, TALKING, 10), f'{tag}: the first scene plays')
    talk(page, f'{tag}_m1' if shots else None, wrong)
    check(wait_for(page, FREE + ' && S.flags.m_arrive', 8), f'{tag}: you are free in the town')
    check(page.evaluate('W.map.id') == 'mesto', f'{tag}: the map is the town'); sh('m2_town')
    # the café stays shut until you have asked the way
    put(page, 29, 15, 'up'); page.evaluate('interact()'); page.wait_for_timeout(100)
    check(page.is_visible('#talk'), f'{tag}: the café waits until you ask the way'); talk(page)
    meet(page, 'straznik', wrong, f'{tag}_m3' if shots else None)
    check(page.evaluate('!!S.flags.m_way'), f'{tag}: the policeman shows the way')
    put(page, 29, 15, 'up'); page.evaluate('interact()')
    check(wait_for(page, 'W.map.id === "kavarna" && !W.paused', 5), f'{tag}: into the café'); page.wait_for_timeout(500); sh('m4_cafe')
    hp0 = page.evaluate('S.hp = 5, S.kc'); meet(page, 'servirka', wrong)
    check(page.evaluate('S.hp === S.maxHp') and page.evaluate('S.kc') == hp0 - 15, f'{tag}: coffee restores HP for 15')
    meet(page, 'klara'); wait_for(page, TALKING, 6); talk(page, f'{tag}_m5' if shots else None, wrong)
    lesson(page, 7, tag, shots); check(wait_for(page, FREE, 5), f'{tag}: free after the lesson')
    # out through the door, then the errands
    put(page, 4, 7, 'down'); page.keyboard.down('ArrowDown'); ok = wait_for(page, 'W.map.id === "mesto"', 5); page.keyboard.up('ArrowDown')
    check(ok, f'{tag}: out of the café'); wait_for(page, FREE, 4)
    page.evaluate('openMenu()'); page.click('[data-go=quests]'); page.wait_for_timeout(100); sh('m6_quests'); page.click('[data-go=main]'); page.click('[data-go=close]')
    meet(page, 'pekarka', wrong, f'{tag}_m7' if shots else None); check(page.evaluate('!!S.flags.m_job'), f'{tag}: the baker gives you the round')
    for b in ('radnice', 'lekarna', 'skola'):
        x, y = page.evaluate(f'W.map.buildings.find(b => b.id === "{b}").door'); put(page, x, y + 1, 'up'); page.evaluate('interact()'); page.wait_for_timeout(120)
        talk(page, f'{tag}_m8{b}' if shots else None, wrong); check(page.evaluate(f'!!S.flags.m_d_{b}'), f'{tag}: bread delivered to {b}'); page.wait_for_timeout(100)
    meet(page, 'hrackar', wrong, f'{tag}_m9' if shots else None); check(page.evaluate('!!S.flags.m_toy'), f'{tag}: the present is bought')
    kc = page.evaluate('S.kc'); meet(page, 'pekarka', wrong)
    check(page.evaluate('!!S.flags.m_bread') and page.evaluate('S.kc') == kc + 40, f'{tag}: the baker pays'); lesson(page, 8, tag, shots)
    check(wait_for(page, FREE + ' && S.flags.m_fount', 5), f'{tag}: something appears by the fountain')
    put(page, 17, 17, 'up'); page.wait_for_timeout(300); sh('m10_crystal'); put(page, 17, 16, 'up'); page.evaluate('interact()'); page.wait_for_timeout(150); talk(page); lesson(page, 9, tag, shots)
    check(page.evaluate('!!S.flags.m_ready && W.npcs.some(n => n.id === "klara")'), f'{tag}: somebody waits on the square'); sh('m11_square')
    meet(page, 'klara'); wait_for(page, TALKING, 6)
    for _ in range(4):
        talk(page, f'{tag}_m12' if shots else None, wrong)
        if wait_for(page, 'S.flags.m_ani', 2):
            break
    check(wait_for(page, FREE + ' && S.flags.m_ani', 12), f'{tag}: the part ends'); sh('m13_end')
    check(page.evaluate('W.npcs.some(n => n.id === "anicka")') and page.evaluate('W.mons.length') == 7, f'{tag}: people and monsters are in place')
    meet(page, 'anicka'); meet(page, 'klara'); meet(page, 'straznik'); meet(page, 'hrackar'); meet(page, 'pekarka'); meet(page, 'holub', shots=f'{tag}_m14' if shots else None)
    for k in ('rarasek', 'meluzina', 'plivnik'):
        win(page, k, tag)
    put(page, 16, 32, 'down'); page.evaluate('W.mons.forEach(m => m.timer = 99)'); page.wait_for_timeout(500); sh('m15_park')
    # fainting in the town wakes you in the café
    page.evaluate('S.hp = 1; W.paused = true; startBattle("rarasek", r => { if (r === "lose") wakeAtInn(); })'); page.locator('#bOpts .opt.go').click(); page.evaluate('answer(false)'); page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(80); page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(200)
    check(page.is_visible('#talk') and page.evaluate('W.map.id') == 'kavarna', f'{tag}: fainting wakes you in the café'); talk(page)
    # the road to the fields, and back to the forest
    page.evaluate('S.x = 16; S.y = 39; S.dir = "down"; W.player = null; loadMap(MAPS.mesto); W.grace = 99'); page.keyboard.down('ArrowDown'); ok = wait_for(page, '!document.getElementById("card").classList.contains("hidden")', 5); page.keyboard.up('ArrowDown'); check(ok, f'{tag}: the fields are for part 2'); wait_for(page, FREE, 6)
    page.evaluate('S.x = 16; S.y = 1; S.dir = "up"; W.player = null; loadMap(MAPS.mesto); W.grace = 99'); page.keyboard.down('ArrowUp'); ok = wait_for(page, 'W.map.id === "forest"', 5); page.keyboard.up('ArrowUp'); check(ok, f'{tag}: back up the road to the forest'); wait_for(page, FREE, 4)
    page.evaluate('openMenu()'); page.click('[data-go=mem]'); check(page.locator('[data-mem]').count() == 9, f'{tag}: nine memories to replay'); page.click('[data-go=main]')
    page.click('[data-go=journal]'); page.wait_for_timeout(400); n = page.evaluate('diaryEntries().length'); check(n >= 12, f'{tag}: the diary has new pages ({n})')
    page.evaluate('J.page = 1 + diaryEntries().length; drawJournal(document.getElementById("menu"))'); page.wait_for_timeout(100); sh('m16_diary'); page.click('[data-go=main]'); page.click('[data-go=close]')
    page.evaluate('goMap("mesto", 16, 1, "down")'); wait_for(page, FREE, 4); page.evaluate('save()'); page.reload(); page.wait_for_timeout(1300); page.click('#tPlay'); page.wait_for_timeout(500)
    check(page.evaluate('W.map.id === "mesto" && S.flags.m_ani && S.crystals === 9'), f'{tag}: it all survives a reload')
    br.close()


def resume(p):
    """closing the game in the middle of a scene picks it up again"""
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = br.new_context(viewport={'width': 390, 'height': 860}, has_touch=True).new_page()
    page.on('pageerror', lambda e: errors.append(f'resume: {e}'))
    page.goto(URL); page.wait_for_timeout(900); page.click('[data-lang=cs]'); page.wait_for_timeout(400); page.locator('.fontBtn').first.click(); page.click('#tPlay'); page.click('#nGo'); wait_for(page, TALKING, 8); talk(page); wait_for(page, FREE, 6)
    page.evaluate(READY + 'S.crystals = 9; Object.assign(S.flags, {m_arrive: true, m_way: true, m_cafe: true, m_job: true, m_bread: true, m_toy: true, krystal9: true}); S.x = 18; S.y = 16; S.map = "mesto"; S.scene = {name: "town_square", i: 2}; localStorage.setItem(KEY, JSON.stringify(S)); W.map = null; W.player = null')
    page.reload(); page.wait_for_timeout(1300); page.click('#tPlay')
    check(wait_for(page, TALKING, 8), 'resume: the scene goes on'); check(page.evaluate('W.npcs.filter(n => ["klara", "anicka"].includes(n.id)).length') == 2, 'resume: everyone is in place')
    talk(page); check(wait_for(page, FREE + ' && S.flags.m_ani', 12), 'resume: and finishes'); br.close()


with sync_playwright() as p:
    run(p, 'phone', 390, 860, shots=True, wrong=True)
    run(p, 'cover', 344, 800, names={'h': 'Hana', 'hg': 'f', 'p': 'Marek', 'pg': 'm', 'c': 'Lucie'})
    run(p, 'wide', 980, 720, shots=True)
    run(p, 'english', 390, 860, lang='en', wrong=True)
    resume(p)
print(f'{len(fails)} failures, {len(errors)} console errors')
for e in errors[:20]:
    print('ERR', e)
sys.exit(1 if fails or errors else 0)
