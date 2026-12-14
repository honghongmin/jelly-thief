import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?lb');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(400)
    await pg.fill('#stname','로비');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for s in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(s,timeout=800)
      except Exception: pass
    await pg.click('#bmulti');await pg.wait_for_timeout(800);await pg.click('#mkroom');await pg.wait_for_timeout(1500)
    print('vs:',await pg.text_content('#lchinfo'))
    await pg.click('#lchars button[data-v=pig]');await pg.wait_for_timeout(300);await pg.click('#lmode .pill[data-v=coop]');await pg.wait_for_timeout(500)
    print('coop:',await pg.text_content('#lchinfo'))
    await pg.locator('#lchinfo').scroll_into_view_if_needed();await pg.screenshot(path='lobby.png')
    print('ERRS',errs);await b.close()
asyncio.run(main())
