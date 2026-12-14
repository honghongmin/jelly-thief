import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?bm');await pg.wait_for_timeout(500)
    print(await pg.evaluate("""(()=>{__t.setRun(true);__t.cfg.mode='coop';__t.cfg.diff='normal';__t.newGame([{pid:'me',name:'me',ch:'fox',local:true,st:{},look:''}]);const G=__t.G;const c=()=>G.mons.filter(m=>m.k==='n'&&!m.gone).length;const a=c();G.t=119.9;for(let i=0;i<10;i++)__t.update(1/30);return [a,c(),G.phase]})()"""))
    print('ERRS',errs);await b.close()
asyncio.run(main())
