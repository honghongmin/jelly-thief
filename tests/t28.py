import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?blink');await pg.wait_for_timeout(500)
    print(await pg.evaluate("""(()=>{__t.setRun(true);__t.cfg.mode='vs';__t.cfg.n=2;__t.newGame([{pid:'me',name:'me',ch:'octo',local:true,st:{},look:''}]);const G=__t.G,me=G.me,en=G.players.find(q=>q!==me);
     me.x=40*16*2/2;me.y=15*32;me.ch='octo';en.x=me.x+32;en.y=me.y;en.bot=false;const x0=me.x,y0=me.y;__t.useAbility(me);const moved=Math.hypot(me.x-x0,me.y-y0);
     en.x=x0;en.y=y0;en.slowT=0;__t.update(1/30);return JSON.stringify({moved:moved,away:me.x<x0,slowz:G.slowz.length,slowT:en.slowT,abCd:me.abCd})})()"""))
    print('ERRS',errs);await b.close()
asyncio.run(main())
