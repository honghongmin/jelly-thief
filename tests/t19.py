import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844});errs=[]
    pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?s19');await pg.wait_for_timeout(500);await pg.click('#lgko');await pg.wait_for_timeout(300);await pg.fill('#stname','합성');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for sel in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(sel,timeout=1500)
      except Exception: pass
    await pg.evaluate("""(()=>{const A=__t.ACC;A.gold=99999;for(let i=0;i<3;i++){const it=__t.makeItem('pan',2);A.inv[it.id]=it}const u=__t.makeItem('crown',3);A.inv[u.id]=u;window._u=u})()""")
    print('unique proc',await pg.evaluate("_u.pr"), 'raw', await pg.evaluate("JSON.stringify(__t.rawStats([_u]))"))
    await pg.click('#mbag');await pg.wait_for_timeout(300);await pg.click('#bsyn')
    await pg.evaluate("[...document.querySelectorAll('#grid .cell')].find(c=>c.style.getPropertyValue('--gc')==='#9b55e8').click()");await pg.wait_for_timeout(100)
    await pg.click('#synauto');print('info',await pg.text_content('#syninfo'))
    await pg.click('#syngo');await pg.wait_for_timeout(100);print('cf',await pg.text_content('#cfm'));await pg.click('#cfok');await pg.wait_for_timeout(300)
    print('result',await pg.text_content('#cft'),await pg.text_content('#cfm'),'epics',await pg.evaluate("Object.values(__t.ACC.inv).filter(i=>i.t==='pan').length"))
    # pity
    await pg.evaluate("__t.ACC.pity={u:49,l:0}");await pg.evaluate("document.querySelectorAll('.dlg').forEach(d=>d.hidden=true);document.querySelectorAll('.top .back').forEach(b=>{if(b.offsetParent)b.click()})")
    await pg.click('#mshop');await pg.wait_for_timeout(200);print('pity',await pg.text_content('#pity'))
    await pg.click('[data-draw="p"][data-n="1"]');await pg.wait_for_timeout(300);print('pity draw g',await pg.evaluate("Math.max(...Object.values(__t.ACC.inv).map(i=>i.g))"),await pg.evaluate("JSON.stringify(__t.ACC.pity)"))
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
