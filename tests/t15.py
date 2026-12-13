import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':844,'height':390})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U+'?d15');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','솔로');await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');await pg.click('#coachskip')
    await pg.click('#modesel .pill[data-v=coop]');await pg.click('#cnt .pill[data-v="1"]');await pg.click('#bsolo');await pg.wait_for_timeout(500)
    await pg.evaluate("__t.G.t=119.5");await pg.wait_for_timeout(1200)
    for i in range(8):
      r=await pg.evaluate("""(()=>{const G=__t.G,b=G.mons.find(m=>m.k==='b');if(!b)return 'noboss';const me=G.me;if(i0){}me.x=b.x+30;me.y=b.y;me.hp=100;__t.act('ab');return JSON.stringify({hp:Math.round(b.hp),air:b.air,dead:b.dead,me:[me.dead,me.atkCd.toFixed(2),!!me.kb,me.stunT,me.bankT,!!me.dash,me.swingT.toFixed(2)]})})()""".replace("if(i0){}",""))
      print(r)
      await pg.keyboard.down(' ');await pg.wait_for_timeout(500);await pg.keyboard.up(' ')
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
