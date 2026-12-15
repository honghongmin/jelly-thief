import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?tm1');await pg.wait_for_timeout(500);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','시간');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for s in ['#cdlater','#tutskip']:
      try: await pg.click(s,timeout=1500)
      except Exception: pass
    await pg.evaluate("__t.ACC.tut=1;__t.cfg.mode='vs'");await pg.evaluate("document.getElementById('bsolo').click()");await pg.wait_for_timeout(300);await pg.evaluate("document.getElementById('pstart').click()");await pg.wait_for_timeout(2500)
    await pg.evaluate("window.__tm=[];(function f(){const e=document.getElementById('timer');__tm.push(e.className+'|'+e.textContent+'|'+getComputedStyle(e).backgroundColor);if(__tm.length<120)requestAnimationFrame(f)})()")
    await pg.wait_for_timeout(2500)
    print(await pg.evaluate("[...new Set(__tm)].slice(0,10).join('\\n')"))
    print('ERRS',errs[:3]);await b.close()
asyncio.run(main())
