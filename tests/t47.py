import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?tk1');await pg.wait_for_timeout(500);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','입장');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for s in ['#cdlater','#tutskip']:
      try: await pg.click(s,timeout=1500)
      except Exception: pass
    await pg.evaluate("__t.ACC.tut=1");await pg.wait_for_timeout(1200)
    await pg.screenshot(path='tkmenu.png')
    J=lambda js: pg.evaluate(js)
    out=[]
    for i in range(9):
      await J("document.getElementById('bsolo').click()");await pg.wait_for_timeout(300)
      await J("document.getElementById('pstart').click()");await pg.wait_for_timeout(500)
      st=await J("JSON.stringify({tk:__t.ACC.tk,run:__t.running,dlg:!document.getElementById('tkdlg').hidden,prac:__t.G&&__t.G.practice})")
      out.append(st)
      if i==8: await pg.screenshot(path='tkdlg.png')
      if await J("__t.running"):
        await J("__t.G.t=40");await J("document.getElementById('quit').click()");await pg.wait_for_timeout(300)
    print('\n'.join(out))
    # buy + start
    g0=await J("__t.ACC.gold");await J("document.getElementById('tkbuy').click()");await pg.wait_for_timeout(200)
    print('bought', g0, await J("[__t.ACC.gold,__t.ACC.tk.n,!document.getElementById('tkstart').hidden]"))
    await J("document.getElementById('tkstart').click()");await pg.wait_for_timeout(500)
    print('started', await J("[__t.running,__t.ACC.tk.n,__t.G.practice]"))
    # early quit refund
    await J("__t.G.t=5");await J("document.getElementById('quit').click()");await pg.wait_for_timeout(300)
    print('refund', await J("__t.ACC.tk.n"))
    # regen: shift time 25 min
    await J("__t.attShift(25/1440)");await J("menuRefresh&&0");await pg.wait_for_timeout(1300)
    print('regen', await J("document.getElementById('mtkn').textContent+' '+document.getElementById('mtkt').textContent"))
    # practice path: set 0 tickets and start practice, end game -> no reward
    await J("__t.attShift(-25/1440);__t.ACC.tk.n=0;__t.ACC.tk.t=Date.now()");await J("document.getElementById('bsolo').click()");await pg.wait_for_timeout(300);await J("document.getElementById('pstart').click()");await pg.wait_for_timeout(300)
    await J("document.getElementById('tkprac').click()");await pg.wait_for_timeout(500)
    g1=await J("__t.ACC.gold");print('prac', await J("[__t.running,__t.G.practice]"));await J("__t.G.t=200;__t.G.over=true");
    print('ERRS',errs[:3]);await b.close()
asyncio.run(main())
