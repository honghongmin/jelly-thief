import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?boss');await pg.wait_for_timeout(500)
    for diff in ['easy','normal','hard']:
      r=await pg.evaluate("""(diff)=>{__t.setRun(true);__t.cfg.mode='coop';__t.cfg.diff=diff;__t.cfg.n=4;__t.newGame([{pid:'me',name:'me',ch:'turtle',local:true,st:{},look:''}]);const G=__t.G;G.players.forEach(p=>{p.bot=true});
       G.t=119;const pats={};let maxAirJump=0,prevx=null,teleports=0,lastPat=null,dmgW=0;let t=0;const hp0=G.players.map(p=>p.hp);
       while(t<120&&!G.over){__t.update(1/30);t+=1/30;const b=G.boss;if(b){if(b.lastPat!==lastPat&&b.lastPat){pats[b.lastPat]=(pats[b.lastPat]||0)+1;lastPat=b.lastPat}
         if(prevx!==null&&Math.hypot(b.x-prevx[0],b.y-prevx[1])>3*16)teleports++;prevx=[b.x,b.y]} G.players.forEach(p=>{if(p.dead&&p.life>0)p.life=1})}
       return JSON.stringify({diff,t:Math.round(t),over:G.over,win:G.win,pats,teleports,bossHp:G.boss&&Math.round(G.boss.hp/G.boss.max*100),dead:G.players.filter(p=>p.dead).length})}""",diff)
      print(r)
    print('ERRS',errs);await b.close()
asyncio.run(main())
