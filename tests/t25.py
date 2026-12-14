import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?jh');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','회복');await pg.click('#stgo');await pg.wait_for_timeout(300)
    for s in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(s,timeout=1000)
      except Exception: pass
    await pg.click('#bsolo');await pg.click('#modesel .pill[data-v=coop]');await pg.click('#cnt .pill[data-v="1"]');await pg.click('#pstart');await pg.wait_for_timeout(800)
    print(await pg.evaluate("(async()=>{const G=__t.G,me=G.me;me.hp=50;for(const t of ['n','g','b'])G.jel.push({type:t,x:me.x,y:me.y,vx:0,vy:0,owner:-1,np:0,nx:false,t:0,col:'#f00',fake:false});await new Promise(r=>setTimeout(r,500));return me.hp})()"))
    print('ERRS',errs);await b.close()
asyncio.run(main())
