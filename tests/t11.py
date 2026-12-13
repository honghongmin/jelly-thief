import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':844,'height':390})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U+'?s11');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','솔로');await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');await pg.click('#coachskip')
    await pg.click('#modesel .pill[data-v=coop]');await pg.click('#cnt .pill[data-v="4"]');await pg.click('#bsolo');await pg.wait_for_timeout(500)
    await pg.evaluate("""(()=>{window.__log=[];const G=__t.G;G.t=119;})()""");await pg.wait_for_timeout(1500)
    for i in range(6):
      await pg.wait_for_timeout(5000)
      print(await pg.evaluate("__t.G.players.map(p=>p.name+'('+p.ch+') Lv'+p.lv+' dmg'+Math.round(p.dmgB||0)+(p.dead?'X':'')).join(' | ')+' boss '+Math.round(__t.G.mons.find(m=>m.k==='b').hp)"))
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
