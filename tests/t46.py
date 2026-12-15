import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?at1');await pg.wait_for_timeout(500);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','출석');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for s in ['#cdlater','#tutskip']:
      try: await pg.click(s,timeout=1500)
      except Exception as e: print('noclick',s)
    await pg.wait_for_timeout(5500)
    print('dlg open',await pg.evaluate("!document.getElementById('attdlg').hidden"), 'tut',await pg.evaluate("__t.ACC.tut"))
    await pg.evaluate("__t.ACC.tut=1;document.querySelectorAll('.dlg').forEach(d=>d.hidden=true)")
    await pg.evaluate("document.getElementById('matt').click()");await pg.wait_for_timeout(300)
    await pg.screenshot(path='att1.png')
    g0=await pg.evaluate("__t.ACC.gold")
    res=[]
    for day in range(9):
      if day==8:
        await pg.evaluate("__t.attShift(1)")
      await pg.evaluate("document.getElementById('attok').click()");await pg.wait_for_timeout(400)
      res.append(await pg.evaluate("JSON.stringify([__t.ACC.gold,__t.ACC.ptk,__t.ACC.prot,Object.keys(__t.ACC.inv).length,__t.ACC.att])"))
      if day==6: await pg.screenshot(path='att7.png')
      await pg.evaluate("__t.attShift(1)")
    print('gold0',g0);print('\n'.join(res))
    await pg.evaluate("document.querySelectorAll('.dlg').forEach(d=>d.hidden=true)")
    await pg.evaluate("document.getElementById('mshop').click()");await pg.wait_for_timeout(400)
    g0=await pg.evaluate('__t.ACC.gold');await pg.evaluate("document.querySelector('[data-draw=p][data-n=\"1\"]').click()");await pg.wait_for_timeout(500);print('after ticket draw',await pg.evaluate("[__t.ACC.ptk,document.getElementById('sptk').textContent,__t.ACC.gold]"),'gold before',g0)
    await pg.evaluate("document.getElementById('sresbox').hidden=true");el=await pg.query_selector('#shop .shopbox');await el.screenshot(path='attshop.png')
    print('ERRS',errs[:3]);await b.close()
asyncio.run(main())
