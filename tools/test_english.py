#!/usr/bin/env python3
"""The English version (Czech speaker learns English), chosen names, the journal and the overlay text box.
Collects every conversation in the game and checks it has English replies and no leftovers, then plays part of it.
Run: python3 tools/test_english.py [dump-file]"""
import functools, http.server, os, re, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))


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


# every step list in the game: each quest function under several states of the story, plus the sealed scenes
COLLECT = '''async () => {
  const keep = JSON.stringify(S.flags), out = [], seen = new Set();
  const F = ["talked_karel","sword","forestOpen","shopOpen","houbyQuest","houbyDone","restOpen","talked_horakova","talked_pepik","ste_start","ste_kapr","ste_salat","ste_strom","ste_cukr","ste_ready","ste_done","rod_done","tat_done","bossOpen","bossDone","m_arrive","m_way","m_cafe","m_job","m_d_radnice","m_d_lekarna","m_d_skola","m_toy","m_bread","m_fount","m_ready","m_ani","f_plan","f_driver","f_job","f_klobouk","f_vidle","f_dzban","f_things","f_boss","f_home","f_photo","f_trace","f_done"];
  const line = (src, l) => { if (!l) return; const p = parseLine(l); out.push({ src, a: p.map(q => q.t != null ? q.t : q.cz).join(""), b: p.map(q => q.t != null ? q.t : q.en).join(""), gl: p.map(q => q.gl || "").join(" | "), target: p.filter(q => q.cz).map(q => q.cz) }); };
  const walk = (src, steps) => { for (const s0 of steps || []) { const key = src + JSON.stringify(s0); if (seen.has(key)) continue; seen.add(key);
    const s = adaptStep(s0); line(src, s.s || s.ask || s.listen);
    if (s.o) { out.push({ src, opts: s.o.map(o => (o.ok ? "✓ " : "✗ ") + o.t), n: s.o.filter(o => o.ok).length, bad: s.o.filter(o => !o.ok).length, rules: s.o.map(o => o.rule || "") });
      for (const o of s.o) { if (o.react) line(src + " react", o.react); walk(src, o.then); } } } };
  for (let i = 0; i <= F.length; i++) for (const cr of [0, 2, 6]) for (const hb of [0, 3]) {
    S.flags = {}; F.slice(0, i).forEach(f => S.flags[f] = true); S.crystals = cr; S.items.houby = hb; S.hp = hb ? 30 : 10;
    for (const id in NPCS) { const n = NPCS[id]; walk(id, n.first); for (const a of (n.againFn ? n.againFn() : n.again) || []) walk(id, a.map(s => ({ s }))); const q = n.quest && n.quest(); if (q) walk(id, q); } }
  for (const q of [...SEAT_Q, ...Object.values(DRINK_Q), ...MID_Q, BILL_Q]) walk("waiter", [q]);
  for (const g of GOODS) walk("shop", [{ ask: "[Co si přejete|What would you like]?", x: EN, o: askOptions(g) }]);
  for (const f of ["scenes1", "scenes2", "scenes3", "scenes4"]) { const sc = await loadSealed(sealedName(f)); for (const n in sc) for (const a of sc[n]) walk(n, a.steps); }
  for (const [id, st] of Object.values(DOORS)) walk(id, st());
  for (const n of [1, 2]) (await loadChapter(n)).fragments.forEach(f => f.lines.forEach(l => line("memory", l)));
  const di = (await loadSealed("diary"))[LANG]; di.forEach(e => { line("diary", e.t); line("diary", e.x); });
  for (const m of Object.values(MAPS)) for (const l of [...m.signs.map(s => s.say), ...Object.values(m.items), ...m.buildings.map(b => b.door_say), ...(m.pickups || []).map(p => p.say), ...m.exits.map(x => x.need && x.need.say)]) line("map", l);
  S.flags = JSON.parse(keep); return out;
}'''


def start(p, lang, w=390, h=860, names=None):
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = br.new_context(viewport={'width': w, 'height': h}, has_touch=True).new_page()
    page.on('console', lambda m: m.type == 'error' and errors.append(f'{lang}: {m.text}'))
    page.on('pageerror', lambda e: errors.append(f'{lang}: {e}'))
    page.goto(URL); page.wait_for_timeout(900)
    page.click(f'[data-lang={lang}]'); page.wait_for_timeout(1100)
    page.locator('.fontBtn').first.click(); page.click('#tPlay'); page.wait_for_timeout(150)
    for k, v in (names or {}).items():
        page.click(f'[data-g={k}][data-v={v}]') if k in ('hg', 'pg') else page.fill(f'#n_{k}', v)
    page.click('#nGo'); page.wait_for_timeout(300)
    return br, page


def talk(page):
    while page.is_visible('#talk'):
        i = page.evaluate('D.opts.length === 1 ? 0 : D.opts.findIndex(o => o.label === D.steps[D.i].o.find(o => o.ok).t)')
        page.locator('#tOpts .opt').nth(i).click(); page.wait_for_timeout(30)


with sync_playwright() as p:
    dump = []
    for lang, names in [('en', {'h': 'Eva', 'hg': 'f', 'p': 'Peter', 'pg': 'm', 'c': 'Lucy'}), ('en', None), ('cs', {'h': 'Hana', 'hg': 'f', 'p': 'Marek', 'pg': 'm', 'c': 'Lucie'}), ('cs', None)]:
        tag = f'{lang}{" + names" if names else ""}'
        br, page = start(p, lang, names=names)
        page.wait_for_timeout(3000); talk(page)
        rows = page.evaluate(COLLECT)
        lines = [r for r in rows if 'a' in r]; asks = [r for r in rows if 'opts' in r]
        text = lambda r: ' '.join([r.get('a', ''), r.get('b', ''), r.get('gl', ''), *r.get('opts', []), *r.get('rules', [])])
        left = [text(r)[:140] for r in rows if re.search(r'[{}~\[\]]|undefined|null', text(r))]
        check(not left, f'{tag}: no unfilled markup in {len(lines)} lines {left[:3]}')
        check(all(r['n'] >= 1 for r in asks), f'{tag}: every one of {len(asks)} questions has a right reply')
        thin = [r['opts'] for r in asks if not r['bad']]
        check(len(thin) <= 3, f'{tag}: questions keep their wrong replies {thin}')
        if lang == 'en':
            cz_left = [(r['src'], x) for r in lines for x in r['target'] if re.search(r'[ěščřžýáíéúůňťď]', x.replace('café', ''), re.I)] + [(r['src'], o) for r in asks for o in r['opts'] if re.search(r'[ěščřžýáíéúůňťď]', o.replace('café', ''), re.I)]
            check(not cz_left, f'{tag}: the English side has no Czech in it {cz_left[:6]}')
            paren = [x for r in lines for x in r['target'] if '(' in x or re.search(r'Czech', x) and 'Christmas' not in x and 'Republic' not in x and x != 'Not in Czech']
            check(not paren, f'{tag}: no notes about Czech grammar left {paren[:6]}')
        else:
            shown = ' '.join(text(r) for r in rows if r.get('src') != 'x')
            if names:
                for w in ('Daren', 'Klára', 'Klář', 'Anič'):
                    check(w not in shown, f'{tag}: no "{w}" left once names are chosen')
                check('Markova manželka' in shown and 'jsem nová' in shown and 'Hano' in shown and 'můj manžel' in shown, f'{tag}: Czech forms follow the names')
        qs = page.evaluate('''() => { const o = []; for (const k in QGEN) for (let i = 0; i < 150; i++) { const q = QGEN[k](); o.push([k, q.kind, q.kind === "mc" ? q.o.includes(q.a) && new Set(q.o).size === q.o.length : q.ok[0].replace(/[.?!]$/, "").split(" ").every(w => q.tiles.some(t => normKey(t) === normKey(w)))]); } return o; }''')
        check(all(q[2] for q in qs), f'{tag}: battle questions are well formed')
        dump += [f'##### {tag}'] + [f"{r['src']}: {r['a']}\n      {r['b']}   «{r['gl']}»" if 'a' in r else '   ' + ' / '.join(r['opts']) + '\n      ' + ' · '.join(r['rules']) for r in rows]
        # the text box lies over the map; the village stays in sight
        page.evaluate('W.paused = false; const n = W.npcs.find(n => n.id === "horakova"); Object.assign(W.player, {x: n.x - 1, y: n.y, px: (n.x - 1) * 24, py: n.y * 24, dir: "right", moving: false}); interact()'); page.wait_for_timeout(500)
        v, b = page.locator('#view').bounding_box(), page.locator('#tBox').bounding_box()
        check(b['y'] > v['y'] + 150 and v['y'] + v['height'] >= b['y'] + b['height'], f'{tag}: the text box is over the picture')
        talk(page); page.wait_for_timeout(300)
        check(page.is_visible('#btnA') and page.is_visible('#dpad'), f'{tag}: the controls come back')
        page.evaluate('W.paused = false; openMenu()'); page.click('[data-go=journal]'); page.wait_for_timeout(500)
        check((names or {}).get('h', 'Adam' if lang == 'en' else 'Daren') in page.inner_text('.jCover'), f'{tag}: the journal belongs to the hero')
        page.locator('[data-jn="1"]').click(); page.locator('[data-jn="1"]').click(); page.wait_for_timeout(100)
        check(page.locator('.jInk').count() >= 1, f'{tag}: diary pages open')
        page.click('[data-go=main]')
        # the other language has its own save, and a save code finds its way home
        code = page.evaluate('save(); saveCode()'); xp = page.evaluate('S.xp')
        page.evaluate(f'setLang("{"cs" if lang == "en" else "en"}")'); page.wait_for_timeout(1200)
        check(page.evaluate('S.xp') == 0 and page.evaluate('LANG') != lang, f'{tag}: switching language starts a separate save')
        page.evaluate(f'loadCode({code!r})'); page.wait_for_timeout(1200)
        check(page.evaluate('LANG') == lang and page.evaluate('S.xp') == xp, f'{tag}: a save code switches back to its own language')
        br.close()
    if len(sys.argv) > 1:
        open(sys.argv[1], 'w').write('\n'.join(dump))
for e in errors:
    print('ERR', e)
print(f'{len(fails)} failures, {len(errors)} console errors')
sys.exit(1 if fails or errors else 0)
