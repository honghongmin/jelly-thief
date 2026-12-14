import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':390,'height':844},has_touch=True)).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?snd');await pg.wait_for_timeout(400)
    await pg.tap('#lgko');await pg.wait_for_timeout(400)
    print('after tap',await pg.evaluate("[__t.SND.ctx&&SND.ctx.state,__t.SND.kind,!!__t.SND.timer]"))
    await pg.fill('#stname','소리');await pg.tap('#stgo');await pg.wait_for_timeout(500)
    for s in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(s,timeout=800)
      except Exception: pass
    await pg.click('#bsolo');await pg.wait_for_timeout(300);await pg.click('#pstart');await pg.wait_for_timeout(800)
    await pg.wait_for_timeout(1500);print('game',await pg.evaluate("[__t.SND.ctx.state,__t.SND.kind,__t.running]"))
    await pg.evaluate("document.getElementById('hset').click()");await pg.wait_for_timeout(200);await pg.evaluate("document.getElementById('gexit').click()");await pg.wait_for_timeout(500)
    print('menu',await pg.evaluate("[__t.SND.ctx.state,__t.SND.kind]"))
    print('ERRS',errs);await b.close()
asyncio.run(main())
