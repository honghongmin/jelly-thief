import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?gs1');await pg.wait_for_timeout(500);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','점수');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for s in ['#cdlater','#tutskip']:
      try: await pg.click(s,timeout=1500)
      except Exception: pass
    await pg.evaluate("document.querySelectorAll('.dlg').forEach(d=>d.hidden=true);document.getElementById('mbag').click()");await pg.wait_for_timeout(800)
    el=await pg.query_selector('#bgs');await el.scroll_into_view_if_needed();print(await pg.evaluate("document.getElementById('bgs').textContent"))
    await pg.screenshot(path='bgs.png')
    print('ERRS',errs[:3]);await b.close()
asyncio.run(main())
