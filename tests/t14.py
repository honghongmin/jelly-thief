import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    ctx=await b.new_context(viewport={'width':844,'height':390});errs=[];P=[]
    for q,n in [('?h14','방장'),('?c14','철수')]:
      pg=await ctx.new_page();pg.on('pageerror',lambda e,q=q:errs.append((q,str(e))))
      await pg.goto(U+q);await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500);await pg.fill('#stname',n);await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');await pg.click('#coachskip');P.append(pg)
    H,C=P
    await H.click('#bsolo');await H.click('.ch[data-ch=rabbit]');await H.click('#pback')
    await H.click('#bmulti');await H.click('#mkroom');await H.wait_for_timeout(500)
    await C.click('#bmulti');await C.wait_for_timeout(500);await C.click('.room');await C.wait_for_timeout(500);await C.click('#lchars button[data-v=octo]')
    await H.click('#lcnt .pill[data-v="2"]');await H.click('#lstart');await H.wait_for_timeout(1200)
    print('range rabbit',await H.evaluate("Math.round(__t.G.me.x)"),await H.evaluate("(()=>{const me=__t.G.me,c=__t.G.players[1];c.x=me.x+200;c.y=me.y;c.carry=30;return Math.round(c.hp)})()"))
    await H.bring_to_front();await H.keyboard.down(' ');await H.wait_for_timeout(250)
    print('shots host',await H.evaluate("__t.G.shots.length"),'client',await C.evaluate("__t.G.shots.length"))
    await H.wait_for_timeout(2500);await H.keyboard.up(' ')
    print('victim hp/carry',await H.evaluate("(()=>{const c=__t.G.players[1];return [Math.round(c.hp),c.carry]})()"))
    # client octo shoots host
    await H.evaluate("(()=>{const me=__t.G.me,c=__t.G.players[1];c.x=me.x+160;c.y=me.y;})()");await C.bring_to_front();await C.keyboard.down(' ');await C.wait_for_timeout(2500);await C.keyboard.up(' ')
    print('host hp after orbs',await H.evaluate("Math.round(__t.G.me.hp)"),'maxhp',await H.evaluate("[__t.G.me.mh||0]"))
    print('vs cards',await H.evaluate("(()=>{const s=new Set();for(let i=0;i<300;i++){__t.genCards(__t.G.me);__t.G.me.cards.forEach(c=>s.add(c.id));__t.G.me.cards=null}return [...s].join(',')})()"))
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
