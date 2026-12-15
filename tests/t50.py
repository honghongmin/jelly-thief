import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?pt');await pg.wait_for_timeout(500)
    print(await pg.evaluate("""(()=>{const T=__t;T.setRun(true);T.cfg.mode='coop';T.cfg.diff='normal';T.cfg.n=4;T.newGame([{pid:'me',name:'me',ch:'pig',local:true,st:{},look:''}]);const G=T.G;G.t=119.95;
      const pats={},kinds={};let dmgTaken=0;for(let i=0;i<30*120;i++){G.players.forEach(p=>{p.hp=Math.max(p.hp,50);p.dead=false});const b=G.boss;if(b&&i==30*20)b.hp=b.max*.45;if(b)b.hp=Math.max(b.hp,b.max*.3);const lp=b&&b.lastPat;T.update(1/30);if(b&&b.lastPat!==lp)pats[b.lastPat]=(pats[b.lastPat]||0)+1;for(const w of G.warns)kinds[w.k||'slam']=1;if(b&&b.tok)pats['tok:'+b.tok.split(':')[0]]=1}
      return JSON.stringify({pats,kinds:Object.keys(kinds),split:G.boss.split})})()"""))
    print('ERRS',errs[:3]);await b.close()
asyncio.run(main())
