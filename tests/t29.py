import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844});errs=[]
    pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?au');await pg.wait_for_timeout(500);await pg.click('#lgko');await pg.wait_for_timeout(300);await pg.fill('#stname','자동');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for sel in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(sel,timeout=1500)
      except Exception: pass
    await pg.evaluate("""(()=>{const A=__t.ACC;A.inv={};A.eq={};const add=(t,g,lv)=>{const it=__t.makeItem(t,g);it.lv=lv;A.inv[it.id]=it;return it};
      window._w=[add('hammer',1,0),add('pan',3,0),add('fish',2,9)];add('beanie',0,0);window._h=add('crown',2,0);add('vest',1,3);window._eq0=add('hammer',0,0);A.eq.w=window._eq0.id})()""")
    await pg.evaluate("document.getElementById('mbag').click()");await pg.wait_for_timeout(400)
    await pg.click('#bauto');await pg.wait_for_timeout(300)
    print(await pg.evaluate("JSON.stringify(Object.fromEntries(Object.entries(__t.ACC.eq).map(([k,id])=>[k,__t.ACC.inv[id].t+'/'+__t.ACC.inv[id].g+'+'+__t.ACC.inv[id].lv])))"),await pg.text_content('#toast'))
    await pg.click('#bauto');await pg.wait_for_timeout(300);print(await pg.text_content('#toast'))
    await pg.screenshot(path='bag.png');print('ERRS',errs);await b.close()
asyncio.run(main())
