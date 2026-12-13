import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    ctx=await b.new_context(viewport={'width':844,'height':390});errs=[];P=[]
    for q,n in [('?h12','방장'),('?c12','철수')]:
      pg=await ctx.new_page();pg.on('pageerror',lambda e,q=q:errs.append((q,str(e))))
      await pg.goto(U+q);await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500);await pg.fill('#stname',n);await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');await pg.click('#coachskip');P.append(pg)
    H,C=P
    print('missions',await H.evaluate("__t.ACC.ms?JSON.stringify(__t.ACC.ms.l):'-'"))
    await H.click('#mms');print('ms screen',await H.text_content('#mslist'));await H.click('#msback')
    await H.click('#bmulti');await H.click('#mkroom');await H.wait_for_timeout(500)
    await C.click('#bmulti');await C.wait_for_timeout(500);await C.click('.room');await C.wait_for_timeout(600)
    print('lobby',await H.text_content('#lplayers'))
    await H.evaluate("__t.cfg.map=1");await H.click('#lstart');await H.wait_for_timeout(1500)
    print('map host',await H.evaluate("__t.G.mapId"),'client',await C.evaluate("__t.G.mapId"),'vaults c',await C.evaluate("JSON.stringify(__t.G.vaults)"))
    await C.click('#emob');await C.click('#emop button >> nth=0');await C.wait_for_timeout(500)
    print('emote host sees',await H.evaluate("JSON.stringify(__t.G.players[1].emo)"))
    # bounty: give host bank, client hit host
    await H.evaluate("const me=__t.G.me,c=__t.G.players[1];me.bank=50;me.carry=40;c.x=me.x+30;c.y=me.y");await C.keyboard.down(' ');await C.wait_for_timeout(2500);await C.keyboard.up(' ')
    print('host carry after hits',await H.evaluate("__t.G.me.carry"),'feed',await H.text_content('#feed'))
    await H.evaluate("__t.G.dur=__t.G.t+.5");await H.wait_for_timeout(2000)
    print('titles',await H.text_content('#titles'),'| client',await C.text_content('#titles'))
    print('ms after',await H.evaluate("JSON.stringify(__t.ACC.ms.l)"),'wk',await H.evaluate("JSON.stringify(__t.ACC.wk)"))
    await H.click('#again');await H.wait_for_timeout(300);await H.click('#lleave');await H.wait_for_timeout(400)
    await H.click('#rback');await H.click('#mfr');await H.wait_for_timeout(300);print('week',await H.text_content('#frweek'))
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
