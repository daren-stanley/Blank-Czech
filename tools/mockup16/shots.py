import functools,http.server,socketserver,threading,sys,time
import os; ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT))
threading.Thread(target=srv.serve_forever,daemon=True).start()
only=sys.argv[1:] 
SET='''([map,x,y,dir,xmas])=>{ S.flags.forestOpen=true; S.flags.krystal1=false; S.hp=30;S.kc=64;S.xp=185;
 if(xmas){S.flags.ste_start=true;S.flags.ste_done=false;window.steDoneN=()=>4;} else {delete S.flags.ste_start;S.flags.ste_done=true;}
 S.x=x;S.y=y;S.dir=dir;loadMap(MAPS[map]);hud();
 const want={kocka:[5,8,"down"],pepik:[14,16,"right"],hostinsky:[24,13,"down"],kaprar:[18,15,"down"],pes:[27,14,"left"],rybar:[21,21,"down"],myslivec:[17,24,"left"]};
 for(const n of W.npcs){if(want[n.id]){n.x=want[n.id][0];n.y=want[n.id][1];n.dir=want[n.id][2]} n.wander=0;n.home={x:n.x,y:n.y};n.px=n.x*T;n.py=n.y*T}
 for(const m of W.mons)m.timer=1e9;}'''
AFTER='''([w,h,xmas])=>{ window.render=render; const m=W.map,cx=Math.round(W.cam.x*1.5),cy=Math.round(W.cam.y*1.5);
 const NP=[...W.npcs.map(n=>({x:n.x,y:n.y,sp:n.def.animal?(n.def.animal==="pes"?A16.dog:A16.cat):A16.person(n.def.look,n.dir)})),{x:W.player.x,y:W.player.y,sp:A16.person(heroLook(),W.player.dir)}];
 if(!xmas&&m.id==="village")NP.push({x:12,y:12,sp:A16.crystal,r:5});
 const b=A16.renderMap(m,NP,xmas?{snow:true,lit:true,dusk:true}:{}); const cv=b.canvas();
 const o=document.createElement("canvas");o.width=240;o.height=h;const c=o.getContext("2d");c.drawImage(cv,-cx,-cy);if(xmas)A16.snowfall(c,240,h);
 o.style.cssText="position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated";o.id="m16";view.parentNode.insertBefore(o,view.nextSibling);
 return [cx,cy,cv.width,cv.height]}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':360,'height':780},device_scale_factor=4)
    pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/');pg.wait_for_timeout(900)
    pg.locator('[data-lang=cs]').click();pg.locator('.fontBtn').nth(0).click()
    pg.evaluate('S.flags.tip=true;S.flags.ste_done=true;S.flags.opened=true;save()');pg.click('#tPlay');pg.wait_for_timeout(1200)
    pg.add_script_tag(path=ROOT+'/tools/mockup16/art16.js')
    for name,a in {'day':['village',22,14,'down',False],'eve':['village',8,8,'down',True],'forest':['forest',12,13,'down',False]}.items():
        if only and name not in only: continue
        pg.evaluate(SET,a);pg.wait_for_timeout(500);pg.screenshot(path=f'{name}_before.png')
        h=pg.evaluate('Math.round(view.height*1.5)');t=time.time();print(name,pg.evaluate(AFTER,[240,h,a[4]]),h,round(time.time()-t,1),'s')
        pg.screenshot(path=f'{name}_after.png');pg.evaluate('document.getElementById("m16").remove()')
    if not only or 'battle' in only:
        pg.evaluate('''()=>{S.hp=22;S.items.lektvar=2;S.items.napoveda=1;startBattle("hejkal",()=>{});let q,i=0;do{nextQ()}while(B.q.kind!=="mc"&&i++<99);B.combo=2;B.hp=3;bBars();}''');pg.wait_for_timeout(500);pg.screenshot(path='battle_before.png')
        pg.evaluate('''()=>{const cv=A16.battle(A16.person(heroLook(),"right")).canvas();const old=$("bArt");cv.style.cssText="display:block;width:100%;aspect-ratio:240/184;image-rendering:pixelated";old.replaceWith(cv);}''');pg.wait_for_timeout(300);pg.screenshot(path='battle_after.png')
    b.close()
