import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?cmp');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(400)
    await pg.fill('#stname','비교');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for s in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(s,timeout=800)
      except Exception: pass
    await pg.evaluate("""(()=>{const A=__t.ACC;A.inv={};A.eq={};const a=__t.makeItem('sneaker',3);a.lv=4;A.inv[a.id]=a;A.eq.s=a.id;const c=__t.makeItem('roller',2);A.inv[c.id]=c;window._c=c.id})()""")
    await pg.evaluate("document.getElementById('mbag').click()");await pg.wait_for_timeout(400)
    await pg.locator("#grid .cell").nth(1).click();await pg.wait_for_timeout(400)
    print(await pg.text_content('#detbody'))
    await pg.screenshot(path='cmp.png');print('ERRS',errs);await b.close()
asyncio.run(main())
