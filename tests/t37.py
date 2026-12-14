import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844},has_touch=True)).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?wb');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(400)
    await pg.fill('#stname','무기');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for s in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(s,timeout=800)
      except Exception: pass
    await pg.evaluate("""(()=>{const A=__t.ACC;const it=__t.makeItem('rbow',3);it.o=[['crit',3],['evade',1.5]];A.inv[it.id]=it;const s=__t.makeItem('staff',2);s.o=[['bossdmg',5]];A.inv[s.id]=s})()""")
    await pg.evaluate("document.getElementById('mbag').click()");await pg.wait_for_timeout(500)
    print('W',await pg.evaluate("[...document.querySelectorAll('#bagch .pill')].map(x=>Math.round(x.getBoundingClientRect().width)+':'+getComputedStyle(x).paddingLeft+':'+getComputedStyle(x).letterSpacing).join(' ')+' | '+Math.round(document.querySelector('#bagch').getBoundingClientRect().width)"))
    print('tabs',await pg.text_content('#bagch'),'weapon slot',await pg.evaluate("document.querySelector('#es_w .cell')&&document.querySelector('#es_w .cell').title"))
    await pg.screenshot(path='bag1.png')
    await pg.click('#bagch button:nth-child(3)');await pg.wait_for_timeout(300)
    print('ranger slot',await pg.evaluate("document.querySelector('#es_w .cell').title"),await pg.text_content('#esum'))
    await pg.locator('#grid .cell[title^="연사"]').first.click();await pg.wait_for_timeout(300)
    print('det',(await pg.text_content('#detbody'))[:200]);await pg.screenshot(path='bag2.png')
    await pg.click('#deq');await pg.wait_for_timeout(300)
    print('after eq',await pg.evaluate("JSON.stringify(__t.ACC.eqw)"))
    print('ERRS',errs);await b.close()
asyncio.run(main())
