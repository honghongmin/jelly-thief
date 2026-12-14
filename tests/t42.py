import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?bs');await pg.wait_for_timeout(500)
    for d in ['easy','normal','hard']:
     for rep in range(3):
      print(await pg.evaluate("""(d=>{__t.setRun(true);__t.cfg.mode='coop';__t.cfg.diff=d;__t.cfg.n=5;__t.newGame([{pid:'me',name:'me',ch:'rabbit',local:true,st:{},look:''}]);const G=__t.G;G.players[0].bot=true;G.players[0].aggr=.5;G.players[0].bankThresh=10;
      let i=0;for(;i<30*300&&!G.over&&!G.win;i++){__t.update(1/30)}
      const b=G.boss;return d+' t='+G.t.toFixed(0)+' phase='+G.phase+' win='+!!G.win+' over='+!!G.over+' bossHp='+(b?Math.round(b.hp)+'/'+b.max:'-')+' dead='+G.players.filter(p=>p.dead).length+' lv='+G.players.map(p=>p.lv).join(',')})""",d))
    print('ERRS',errs[:3]);await b.close()
asyncio.run(main())
