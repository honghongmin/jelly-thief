import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?bz');await pg.wait_for_timeout(500)
    for d in ['easy','normal','hard']:
      print(await pg.evaluate("""(d=>{__t.setRun(true);__t.cfg.mode='coop';__t.cfg.diff=d;__t.cfg.n=5;__t.newGame([{pid:'me',name:'me',ch:'rabbit',local:true,st:{},look:''}]);const G=__t.G;
      G.t=119.95;let dash=0,seen=new Set(),bersAt=-1,maxStep=0,txt='';for(let i=0;i<30*140;i++){G.players.forEach(p=>{p.hp=p.maxHp||999;p.dead=false});const b=G.boss;const ox=b?b.x:0,oy=b?b.y:0;__t.update(1/30);if(!G.boss)continue;const bb=G.boss;if(bb.hp<bb.max*.5)bb.hp=bb.max*.6;if(bb.dash)dash++;maxStep=Math.max(maxStep,Math.hypot(bb.x-ox,bb.y-oy));if(bb.bers&&bersAt<0){bersAt=(G.t-120).toFixed(1);}if(i==30*30)txt=document.getElementById('timer').textContent}
      return d+' dashFrames='+dash+' bersAt='+bersAt+' timer@30s='+txt+' boss hp '+Math.round(G.boss.hp)})""",d))
    print('ERRS',errs[:3]);await b.close()
asyncio.run(main())
