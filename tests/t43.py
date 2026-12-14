import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?bt');await pg.wait_for_timeout(500)
    for d in ['easy','normal','hard']:
     for hn in [1,3]:
      print(await pg.evaluate("""([d,hn])=>{__t.setRun(true);__t.cfg.mode='coop';__t.cfg.diff=d;__t.cfg.n=5;const hs=[];for(let i=0;i<hn;i++)hs.push({pid:'h'+i,name:'h'+i,ch:['rabbit','fox','turtle'][i],local:i==0,st:{},look:''});__t.newGame(hs);const G=__t.G;
      // put everyone at boss with level 7, perfect dodge (invuln to warns), measure dps time & damage taken
      G.t=119.95;G.players.forEach(p=>{p.bot=true;p.lv=7;p.aggr=.6});let taken=0;const hp0={};
      for(let i=0;i<30*200&&!G.win;i++){G.players.forEach(p=>{if(!p.dead){hp0[p.id]=p.hp}});__t.update(1/30);G.players.forEach(p=>{if(hp0[p.id]>p.hp)taken+=hp0[p.id]-p.hp;p.hp=Math.max(p.hp,1);p.dead=false})}
      const b=G.boss;return d+' humans='+hn+' bossMax='+(b?b.max:'-')+' left='+(b?Math.round(Math.max(0,b.hp)):'-')+' win='+!!G.win+' t='+(G.t-120).toFixed(0)+' dmgTakenTotal='+Math.round(taken)}""",[d,hn]))
    print('ERRS',errs[:3]);await b.close()
asyncio.run(main())
