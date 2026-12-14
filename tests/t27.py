import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?xp');await pg.wait_for_timeout(500)
    print(await pg.evaluate("""(()=>{__t.setRun(true);__t.cfg.mode='coop';__t.cfg.diff='normal';__t.cfg.n=5;__t.newGame([{pid:'me',name:'me',ch:'fox',local:true,st:{},look:''}]);const G=__t.G;
     const ps=G.players;const CH=['rabbit','pig','turtle','duck','octo'];ps.forEach((p,i)=>{p.ch=CH[i];p.xp=0;p.lv=1;p.st={}});
     const m=G.mons.find(x=>x.k==='n');ps.forEach(p=>{p.x=m.x+40;p.y=m.y});ps[4].x=m.x+3000;
     ps[2].supT=G.t;ps[3].supT=-50;
     m.hp=30;__t.hitMon(ps[0],m,20);__t.hitMon(ps[1],m,15);
     return JSON.stringify(ps.map(p=>p.ch+':'+p.xp+'+'+(p.xpF||0).toFixed(2)))})()"""))
    print('ERRS',errs);await b.close()
asyncio.run(main())
