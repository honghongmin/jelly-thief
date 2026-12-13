import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':844,'height':390})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U+'?s');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','솔로');await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');await pg.click('#coachskip')
    await pg.click('#bsolo');await pg.wait_for_timeout(500)
    print('mons',await pg.evaluate("__t.G.mons.length"))
    await pg.wait_for_timeout(40000)
    print('t',await pg.evaluate("__t.G.t|0"),'bots',await pg.evaluate("__t.G.players.map(p=>p.name+' Lv'+p.lv+' 점수'+p.bank+' 들고'+p.carry+' 처치'+p.kills).join(' | ')"))
    print('alive mons',await pg.evaluate("__t.G.mons.filter(m=>!m.dead).length"),'ERRS',errs)
    await b.close()
asyncio.run(main())
