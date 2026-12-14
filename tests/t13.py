import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    ctx=await b.new_context(viewport={'width':844,'height':390});errs=[];P=[]
    for q,n in [('?h13','방장'),('?c13','철수')]:
      pg=await ctx.new_page();pg.on('pageerror',lambda e,q=q:errs.append((q,str(e))))
      await pg.goto(U+q);await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500);await pg.fill('#stname',n);await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');await pg.click('#coachskip');P.append(pg)
    H,C=P
    await H.click('#bsolo');await H.click('.ch[data-ch=duck]');await H.click('#pback');print('chinfo',await H.text_content('#chinfo'))
    await H.click('#bmulti');await H.click('#mkroom');await H.wait_for_timeout(500);await H.click('#lmode .pill[data-v=coop]');await H.wait_for_timeout(200)
    await C.click('#bmulti');await C.wait_for_timeout(500);await C.click('.room');await C.wait_for_timeout(600)
    await H.click('#lstart');await H.wait_for_timeout(1200)
    await H.evaluate("const me=__t.G.me;me.hp=20;const c=__t.G.players[1];c.x=me.x+20;c.y=me.y;c.hp=10");await H.keyboard.press('k');await H.wait_for_timeout(1500)
    print('wells host',await H.evaluate("__t.G.wells.length"),'client sees',await C.evaluate("__t.G.wells.length"),'hp me/ally',await H.evaluate("[Math.round(__t.G.me.hp),Math.round(__t.G.players[1].hp)]"))
    await H.evaluate("const c=__t.G.players[1];c.hp=1;__t.G.players[1].hp=0;"); 
    await H.evaluate("(()=>{const c=__t.G.players[1];c.dead=true;c.respT=10;c.x=__t.G.me.x+20;c.y=__t.G.me.y})()");await H.wait_for_timeout(1800)
    print('revived fast',await H.evaluate("!__t.G.players[1].dead"))
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
