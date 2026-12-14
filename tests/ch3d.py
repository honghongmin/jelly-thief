import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/p3.html?ch3');await pg.wait_for_timeout(600);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','캐릭');await pg.click('#stgo');await pg.wait_for_timeout(800)
    for s in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(s,timeout=800)
      except Exception: pass
    for i in range(30):
      await pg.wait_for_timeout(1000)
      if await pg.evaluate("!!(window.__kc&&__kc.KC.ok)"):break
    await pg.wait_for_timeout(1500)
    await pg.get_by_text('혼자',exact=False).first.click();await pg.wait_for_timeout(2500)
    await pg.screenshot(path='ch3d.png')
    print('ERRS',errs[:2]);await b.close()
asyncio.run(main())
