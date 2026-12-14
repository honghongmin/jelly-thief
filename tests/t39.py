import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?bgm');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(400)
    await pg.fill('#stname','음악');await pg.click('#stgo');await pg.wait_for_timeout(600)
    for s in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(s,timeout=800)
      except Exception: pass
    await pg.wait_for_timeout(1500)
    st="(()=>{const S=__t.SND,t=S.cur;return [S.kind,!!t,t&&t.a.src.split('/').pop(),t&&!t.a.paused,t&&+t.a.currentTime.toFixed(1),!!S.timer,S.ctx&&S.ctx.state]})()"
    print('menu',await pg.evaluate(st))
    await pg.click('#bsolo');await pg.click('#pstart');await pg.wait_for_timeout(2500)
    print('game',await pg.evaluate(st))
    await pg.click('#hset');await pg.click('#gexit');await pg.wait_for_timeout(1500)
    print('back',await pg.evaluate(st))
    print('ERRS',errs);await b.close()
asyncio.run(main())
