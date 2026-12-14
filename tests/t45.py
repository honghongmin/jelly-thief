import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    ctx=await b.new_context(viewport={'width':844,'height':390})
    errs=[];P=[]
    for q,n in [('?ah','방장'),('?ac','철수')]:
      pg=await ctx.new_page();pg.on('pageerror',lambda e,q=q:errs.append((q,str(e))))
      await pg.goto(U+q);await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500);await pg.fill('#stname',n);await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');P.append(pg)
    H,C=P
    for pg in P: await pg.evaluate("window.__FKLAG=200;window.__FKJIT=60")
    await H.click('#bmulti');await H.click('#mkroom');await H.wait_for_timeout(800)
    await C.click('#bmulti');await C.wait_for_timeout(800);await C.click('.room');await C.wait_for_timeout(1500)
    await H.click('#lcnt .pill[data-v="2"]');await H.wait_for_timeout(300)
    await H.click('#lstart');await C.wait_for_timeout(3000);await C.bring_to_front()
    # put a jelly monster next to client on host
    await H.evaluate("(()=>{const G=__t.G,p=G.players.find(q=>q.remote),m=G.mons.find(m=>!m.dead);m.x=p.x+30;m.y=p.y;m.hp=9999;m.max=9999})()")
    await C.wait_for_timeout(1200)
    await C.evaluate("window.__sw=[];(function f(){__sw.push([performance.now(),__t.G.me.swingT>0?1:0]);if(__sw.length<200)requestAnimationFrame(f)})()")
    t0=await C.evaluate("performance.now()");await C.keyboard.down('k');await C.wait_for_timeout(700);print('dbg',await H.evaluate("(()=>{const G=__t.G,p=G.players.find(q=>q.remote),m=G.mons.find(m=>m.max===9999);return JSON.stringify({atk:p.rin&&p.rin.atk,d:m?Math.round(Math.hypot(m.x-p.x,m.y-p.y)):-1,acd:p.atkCd,dead:p.dead,prot:p.protT})})()"),await C.evaluate('JSON.stringify({atk:1,cd:__t.G.me.swingT})'));await C.wait_for_timeout(800);await C.keyboard.up('k');await C.wait_for_timeout(500)
    r=await C.evaluate(f"(()=>{{const s=__sw.filter(a=>a[0]>{t0});const first=s.find(a=>a[1]);let rises=0;for(let i=1;i<s.length;i++)if(s[i][1]&&!s[i-1][1])rises++;return 'firstSwingMs '+(first?Math.round(first[0]-{t0}):'none')+' swings '+rises}})()")
    print(r, 'hostHits', await H.evaluate("(()=>{const m=__t.G.mons.find(m=>m.max===9999);return m?9999-Math.round(m.hp):-1})()"))
    print('ERRS',errs[:3]);await b.close()
asyncio.run(main())
