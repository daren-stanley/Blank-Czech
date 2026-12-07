#!/usr/bin/env python3
"""Draws icon-192.png and icon-512.png from the game's own hero sprite. Run: python3 tools/make_icons.py"""
import base64, functools, http.server, os, socketserver, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = '''size => { const [c, x] = mk(size, size), u = size / 32;
  x.fillStyle = "#1d2740"; x.fillRect(0, 0, size, size);
  x.fillStyle = "#24304e"; x.fillRect(0, 0, size, 13 * u);
  x.fillStyle = COL.grass; x.fillRect(0, 20 * u, size, 12 * u);
  x.fillStyle = COL.grassD; for (let i = 0; i < 40; i++) x.fillRect((hash(i, 3) * 32 | 0) * u, (21 + (hash(i, 4) * 10 | 0)) * u, u, u);
  x.drawImage(SPR.T, 0, 0, 16, 24, 1 * u, 4 * u, 8 * u, 12 * u); x.drawImage(SPR.t, 0, 0, 16, 24, 23 * u, 4 * u, 8 * u, 12 * u);
  x.drawImage(charSprite("hero", HERO, "down", false), 0, 0, 16, 16, 6 * u, 6 * u, 20 * u, 20 * u);
  return c.toDataURL("image/png"); }'''
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = br.new_page(); pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/'); pg.wait_for_timeout(800)
    for s in (192, 512):
        d = pg.evaluate(JS, s)
        open(os.path.join(ROOT, f'icon-{s}.png'), 'wb').write(base64.b64decode(d.split(',')[1]))
    br.close()
srv.shutdown()
