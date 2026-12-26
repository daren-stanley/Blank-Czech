#!/usr/bin/env python3
"""Plays chapter 2, part 2 in Chrome: the textbook, the driver, the fields at noon, the farmer's things, three lessons, the boss (lost, fled, won),
the snow, the walk home, the photograph, the forester and the last scene. Also: going back in a conversation, and the notebook of starred
lesson pages in the journal and in battles. Phone, cover screen and wide, both languages. Screenshots: /tmp/vzp_shots.
Run: python3 tools/test_pole.py"""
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
  Object.assign(S.flags, {m_arrive: true, m_way: true, m_cafe: true, m_job: true, m_d_radnice: true, m_d_lekarna: true, m_d_skola: true, m_bread: true, m_toy: true, krystal9: true, m_ani: true, talked_klara: true}); S.crystals = 9; S.maxHp = 60; S.hp = 60; S.kc = 100; S.scene = null;'''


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


def back_button(page, tag, shots):
    """every earlier line can be read again, and the replies wait"""
    page.evaluate('W.paused = true; startTalk({name: "řidič", role: "x", id: "ridic"}, NPCS.pepik.first, () => { W.paused = false; })'); page.wait_for_timeout(150)
    check(not page.is_visible('#tBack'), f'{tag}: nothing to go back to on the first line')
    page.locator('#tOpts .opt').nth(page.evaluate('D.opts.findIndex(o => !D.steps[0].o.find(q => q.t === o.label).ok)')).click(); page.wait_for_timeout(60)
    note = page.inner_text('#tNote'); page.locator('#tOpts .opt').click()
    page.locator('#tOpts .opt').nth(page.evaluate('D.opts.findIndex(o => D.steps[0].o.find(q => q.t === o.label).ok)')).click(); page.wait_for_timeout(80)
    line, opts = page.inner_text('#tLine'), page.evaluate('D.opts.map(o => o.label)')
    check(len(opts) == 3 and page.is_visible('#tBack'), f'{tag}: a question has a back button')
    if shots: page.screenshot(path=f'{OUT}/{tag}_back_q.png')
    n = page.evaluate('D.hist.length'); page.click('#tBack'); page.click('#tBack'); page.wait_for_timeout(50)
    check(page.inner_text('#tNote') == note and len(note) > 5, f'{tag}: back shows the earlier line with its rule')
    if shots: page.screenshot(path=f'{OUT}/{tag}_back_rule.png')
    page.click('#tBack'); check(not page.is_visible('#tBack'), f'{tag}: and stops at the first line')
    box = page.locator('#tOpts .opt').bounding_box(); check(box['x'] + box['width'] <= page.viewport_size['width'], f'{tag}: next fits')
    for _ in range(3): page.locator('#tOpts .opt').click()
    check(page.inner_text('#tLine') == line and page.evaluate('D.opts.map(o => o.label)') == opts and page.evaluate('D.hist.length') == n, f'{tag}: forward again, the same replies wait')
    talk(page); page.wait_for_timeout(200)


def notebook(page, tag, shots, lang):
    page.evaluate('openMenu()'); page.click('[data-go=mem]'); page.wait_for_timeout(80)
    if shots: page.screenshot(path=f'{OUT}/{tag}_mem_menu.png')
    page.click('#mNotes'); check('☆' in page.inner_text('#notes'), f'{tag}: an empty notebook says how to fill it'); page.click('#nX')
    for les, card in ((1, 1), (8, 2), (6, 0)):
        page.click(f'[data-les="{les}"]')
        for _ in range(card): page.click('#lNext')
        page.click('.star'); page.wait_for_timeout(40)
        if shots and les == 1: page.screenshot(path=f'{OUT}/{tag}_star.png')
        check('★' in page.inner_text('.star'), f'{tag}: page {les}:{card} is starred')
        while page.is_visible('#lesson'): page.click('#lBack')
    page.click('#mNotes'); check(page.locator('.note').count() == 3, f'{tag}: three pages in the notebook'); page.click('#nBack')
    page.click('[data-go=main]'); page.click('[data-go=journal]'); page.wait_for_timeout(300)
    if not page.locator('.jToc').count(): page.locator('[data-jn="1"]').click()
    page.locator('.jToc', has_text='★').click(); page.wait_for_timeout(100); check(page.locator('.jNote .lt, .jNote p').count() >= 1, f'{tag}: the journal has the starred pages')
    if shots: page.screenshot(path=f'{OUT}/{tag}_journal_note.png')
    page.click('[data-go=main]'); page.click('[data-go=close]')
    page.evaluate('S.hp = S.maxHp; W.paused = true; startBattle("skritek", () => { W.paused = false; })'); page.wait_for_timeout(200); page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(100)
    if shots: page.screenshot(path=f'{OUT}/{tag}_battle_btn.png')
    q = page.inner_text('#bQ'); page.click('#bNotes'); page.wait_for_timeout(80)
    check(page.locator('.note[open]').count() == 1 and page.evaluate('X(LESSONS[1].cards[1].h)') in page.locator('.note').first.inner_text(), f'{tag}: in a battle the page for this topic is open on top')
    if shots: page.screenshot(path=f'{OUT}/{tag}_battle_notes.png')
    page.keyboard.press('Escape'); check(not page.is_visible('#notes') and page.is_visible('#battle') and page.inner_text('#bQ') == q and page.evaluate('S.hp === S.maxHp'), f'{tag}: back in the battle, same question, no cost')
    page.click('#bFlee'); page.wait_for_timeout(100)


def hints(page, tag):
    bad = page.evaluate('''() => { const out = []; for (const k in QGEN) for (let i = 0; i < 120; i++) { const q = QGEN[k](); if (q.kind !== "build") continue;
      const need = q.ok[0].replace(/[.?!]$/, "").split(" ").map(normKey).sort().join(" "); B = { def: MON.skritek, q, built: [], gone: [], hp: 1 }; S.items.napoveda = 9; useHint();
      if (q.tiles.filter((w, j) => !B.gone.includes(j)).map(normKey).sort().join(" ") !== need) out.push(q.full); B = null; } document.getElementById("battle").classList.add("hidden"); S.items.napoveda = 0; return [...new Set(out)]; }''')
    check(not bad, f'{tag}: a hint leaves every word you need {bad[:4]}')


def boss(page, tag, how):
    page.evaluate('S.hp = S.maxHp; W.grace = 5'); put(page, 14, 18, 'up'); page.evaluate('void interact()')
    check(wait_for(page, TALKING, 6), f'{tag}: she speaks first'); talk(page, f'{tag}_f_pre' if how == 'win' and tag == 'phone' else None, how == 'win')
    check(wait_for(page, '!!B', 6), f'{tag}: the battle starts'); page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(100)
    if how == 'flee': page.click('#bFlee')
    elif how == 'lose':
        page.evaluate('S.hp = 1; answer(false)'); page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(60); page.locator('#bOpts .opt.go').click(); page.wait_for_timeout(200)
        check(page.evaluate('W.map.id') == 'kavarna', f'{tag}: she sends you back to the café'); talk(page)
        page.evaluate('goMap("pole", 14, 14, "down")')
    else:
        page.screenshot(path=f'{OUT}/{tag}_boss.png'); topics = set()
        for i in range(80):
            if not page.is_visible('#battle'): break
            go = page.locator('#bOpts .opt.go:not(.check)')
            if go.count(): go.click()
            else: topics.add(page.evaluate('B.q.topic')); page.evaluate(f'answer({"false" if i == 3 else "true"})')
            page.wait_for_timeout(25)
            if i == 9: page.screenshot(path=f'{OUT}/{tag}_boss2.png')
        check(len(topics) >= 3, f'{tag}: she mixes topics {topics}')
    page.wait_for_timeout(200)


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
    # a save from v3.0, without the notebook in it
    page.evaluate(READY + 'S.x = 18; S.y = 18; S.map = "mesto"; delete S.fav; W.map = null; W.player = null; localStorage.setItem(KEY, JSON.stringify(S))')
    page.reload(); page.wait_for_timeout(1300); page.click('#tPlay'); page.wait_for_timeout(500)
    check(page.evaluate('W.map.id === "mesto" && Array.isArray(S.fav)'), f'{tag}: a v3.0 save opens')
    back_button(page, tag, shots); hints(page, tag); notebook(page, tag, shots, lang)
    meet(page, 'klara', wrong, f'{tag}_f1' if shots else None); lesson(page, 10, tag, shots); wait_for(page, FREE, 5)
    page.evaluate('openMenu()'); page.click('[data-go=quests]'); page.wait_for_timeout(80); sh('f2_quests'); page.click('[data-go=main]'); page.click('[data-go=close]')
    meet(page, 'klara'); meet(page, 'ridic', wrong, f'{tag}_f3' if shots else None); lesson(page, 11, tag, shots); check(wait_for(page, FREE + ' && S.flags.c11', 5), f'{tag}: the road to the fields is open')
    put(page, 16, 39, 'down'); page.evaluate('W.mons = []'); page.keyboard.down('ArrowDown'); ok = wait_for(page, 'sceneRunning', 6); page.keyboard.up('ArrowDown'); check(ok, f'{tag}: into the fields')
    wait_for(page, TALKING, 10); page.wait_for_timeout(300); sh('f4_fields'); talk(page, f'{tag}_f4' if shots else None); check(wait_for(page, FREE + ' && S.flags.f_arrive', 8), f'{tag}: free in the fields'); page.wait_for_timeout(600); sh('f5_pole')
    page.evaluate('W.mons.forEach(m => m.timer = 999)')
    meet(page, 'sedlak', wrong, f'{tag}_f6' if shots else None); check(page.evaluate('!!S.flags.f_job'), f'{tag}: the farmer asks for his things')
    for i, (x, y) in enumerate(((4, 10), (25, 26), (4, 27))):
        put(page, x + 1, y, 'left'); page.wait_for_timeout(200); sh(f'f7_{i}'); page.evaluate('interact()'); page.wait_for_timeout(120)
        if shots and i == 1: page.screenshot(path=f'{OUT}/{tag}_f7_found.png')
        talk(page); page.wait_for_timeout(120)
        if i == 1: meet(page, 'sedlak')
    check(page.evaluate('thingsN()') == 3, f'{tag}: all three things found')
    kc = page.evaluate('S.kc'); meet(page, 'sedlak', wrong, f'{tag}_f8' if shots else None); check(page.evaluate('S.kc') == kc + 45, f'{tag}: the farmer pays'); lesson(page, 12, tag, shots); wait_for(page, FREE, 5)
    check(page.evaluate('W.mons.some(m => m.kind === "polednice")'), f'{tag}: somebody stands at the crossroads')
    page.evaluate('W.mons.forEach(m => m.timer = 999)'); put(page, 15, 19, 'up'); page.wait_for_timeout(400); sh('f9_crossroads')
    meet(page, 'sedlak')
    for k in ('divozenka', 'ohnivec', 'klekanice'): win(page, k, tag)
    boss(page, tag, 'flee'); check(wait_for(page, FREE, 5), f'{tag}: you can run from her')
    if tag == 'phone': boss(page, tag, 'lose'); wait_for(page, FREE + ' && W.map.id === "pole"', 6); page.evaluate('W.mons.forEach(m => m.timer = 999)')
    boss(page, tag, 'win'); check(wait_for(page, TALKING, 8), f'{tag}: she has something to say'); talk(page, f'{tag}_f10' if shots else None, wrong)
    check(wait_for(page, FREE + ' && S.flags.f_boss', 10), f'{tag}: noon is over'); page.wait_for_timeout(700); sh('f11_snow')
    check(page.evaluate('snowOn() && !W.mons.some(m => m.kind === "polednice")'), f'{tag}: it snows over the fields'); meet(page, 'sedlak')
    put(page, 14, 2, 'up'); page.keyboard.down('ArrowUp'); ok = wait_for(page, 'W.map.id === "mesto"', 5); page.keyboard.up('ArrowUp'); check(ok, f'{tag}: back into the park'); wait_for(page, FREE, 4)
    meet(page, 'klara', wrong, f'{tag}_f12' if shots else None); check(page.evaluate('S.flags.f_home && !W.npcs.some(n => n.id === "klara")'), f'{tag}: they go ahead')
    page.evaluate('goMap("forest", 14, 37, "up")'); wait_for(page, FREE, 4); check(page.evaluate('W.mons.some(m => m.kind === "klekanice")'), f'{tag}: the evening bell on the forest road')
    page.evaluate('goMap("village", 15, 25, "up")'); wait_for(page, FREE, 4); check(page.evaluate('duskOn()'), f'{tag}: it is dusk in the village'); sh('f13_dusk')
    meet(page, 'klara'); meet(page, 'anicka'); meet(page, 'myslivec'); check(not page.evaluate('!!S.flags.f_trace'), f'{tag}: the forester sticks to his story')
    meet(page, 'horakova', wrong, f'{tag}_f14' if shots else None); check(page.evaluate('!!S.flags.f_photo'), f'{tag}: the photograph'); meet(page, 'klara')
    meet(page, 'myslivec', wrong, f'{tag}_f15' if shots else None); check(page.evaluate('!!S.flags.f_trace'), f'{tag}: the forester tells the truth')
    meet(page, 'klara', wrong); check(wait_for(page, TALKING, 8), f'{tag}: the walk home')
    for _ in range(5):
        talk(page, f'{tag}_f16' if shots else None, wrong)
        if wait_for(page, 'S.flags.f_done', 2): break
    page.wait_for_timeout(500); sh('f17_card'); check(wait_for(page, FREE + ' && S.flags.f_done', 12), f'{tag}: chapter 2 ends'); page.wait_for_timeout(400); sh('f18_after')
    page.evaluate('goMap("dum", 4, 7, "up")'); wait_for(page, FREE, 4); page.wait_for_timeout(500); sh('f19_house'); meet(page, 'klara'); meet(page, 'anicka'); meet(page, 'babicka')
    page.evaluate('openMenu()'); page.click('[data-go=mem]'); check(page.locator('[data-mem]').count() == 12, f'{tag}: twelve memories'); page.click('[data-go=main]'); page.click('[data-go=quests]'); sh('f20_quests'); page.click('[data-go=main]')
    page.click('[data-go=journal]'); page.wait_for_timeout(400); n = page.evaluate('diaryEntries().length'); check(n >= 20, f'{tag}: the diary goes on ({n})'); page.click('[data-go=main]'); page.click('[data-go=close]')
    page.evaluate('save()'); page.reload(); page.wait_for_timeout(1300); page.click('#tPlay'); page.wait_for_timeout(400)
    check(page.evaluate('W.map.id === "dum" && S.flags.f_done && S.crystals === 12 && S.fav.length === 3'), f'{tag}: it all survives a reload, the notebook too')
    br.close()


with sync_playwright() as p:
    todo = sys.argv[1:] or ['phone', 'cover', 'wide', 'english']
    if 'phone' in todo: run(p, 'phone', 390, 860, shots=True, wrong=True)
    if 'cover' in todo: run(p, 'cover', 344, 800, names={'h': 'Hana', 'hg': 'f', 'p': 'Marek', 'pg': 'm', 'c': 'Lucie'}, shots=True)
    if 'wide' in todo: run(p, 'wide', 980, 720, shots=True)
    if 'english' in todo: run(p, 'english', 390, 860, lang='en', wrong=True, shots=True)
print(f'{len(fails)} failures, {len(errors)} console errors')
for e in errors[:20]:
    print('ERR', e)
sys.exit(1 if fails or errors else 0)
