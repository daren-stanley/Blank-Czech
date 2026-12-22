import functools,http.server,socketserver,threading,os,sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page(viewport={'width':1460,'height':1100})
    pg.on('pageerror',lambda e:print('ERR',e));pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/README.md')
    pg.set_content('<body style="margin:8px;background:#4c9a50"><style>canvas{image-rendering:pixelated;margin:2px}</style>')
    for f in ['js/art.js','tools/mockup16/art16.js','tools/mockup16/anime.js']: pg.add_script_tag(path=ROOT+'/'+f)
    pg.evaluate('''()=>{const add=(b,s)=>{const c=b.canvas();c.style.width=b.w*s+"px";document.body.append(c)};
    for(const i in ANI.CAST)add(ANI.bust(i),2.95);for(const m of["happy","hm"])for(const i of["hero","karel","horakova"])add(ANI.bust(i,m),1.5);
    document.body.append(document.createElement("br"));
    for(const i in ANI.CAST)add(ANI.sprite(i),4);add(ANI.sprite("hero","right"),4);add(ANI.sprite("pepik","left"),4)}''')
    pg.screenshot(path=sys.argv[1]);b.close()
