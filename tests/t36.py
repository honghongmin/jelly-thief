import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?vd');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(400)
    await pg.fill('#stname','난이도');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for s in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(s,timeout=800)
      except Exception: pass
    await pg.click('#bsolo');await pg.click('#modesel .pill[data-v=vs]');await pg.click('#diffsel .pill[data-v=hard]');await pg.wait_for_timeout(200)
    print('vs',await pg.is_visible('#diffw'),await pg.text_content('#diffinfo'))
    await pg.screenshot(path='prep_vs.png')
    await pg.click('#pstart');await pg.wait_for_timeout(800)
    print(await pg.evaluate("JSON.stringify([__t.G.diff,__t.G.players.filter(p=>p.bot).map(p=>[p.aggr.toFixed(2),Math.round(__t.G.players.indexOf(p))])])"))
    print('ERRS',errs);await b.close()
asyncio.run(main())
