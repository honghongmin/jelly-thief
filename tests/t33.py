import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?card');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(400)
    await pg.fill('#stname','카드');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for s in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(s,timeout=800)
      except Exception: pass
    await pg.click('#bsolo');await pg.click('#pstart');await pg.wait_for_timeout(800)
    await pg.evaluate("(()=>{const me=__t.G.me;__t.addXp(me,40)})()");await pg.wait_for_timeout(300)
    await pg.evaluate("(()=>{const me=__t.G.me;me.cards=[{id:'spd',g:4,b:['atk','cd']},{id:'spd',g:1},{id:'hp',g:3,b:['hp']}];me.cardT=12;__t.renderCards&&__t.renderCards()})()")
    await pg.wait_for_timeout(300);await pg.screenshot(path='cards.png')
    print(await pg.evaluate("[...document.querySelectorAll('#cards .card')].map(c=>c.innerText.replace(/\\n/g,' | ')).join(' ## ')"))
    await pg.wait_for_timeout(13000)
    print('auto',await pg.evaluate("[!!__t.G.me.cards,JSON.stringify(__t.G.me.sk),JSON.stringify(__t.G.me.cbon||{})]"))
    print('ERRS',errs);await b.close()
asyncio.run(main())
