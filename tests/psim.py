import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?ps');await pg.wait_for_timeout(600)
    for ch in ['rabbit','octo','fox']:
      for cfgk in ['none','p5x:1','p5x:2','pks:1','pks:2','pjl:1','pjl:2','bank5']:
        r=await pg.evaluate("""([ch,ck])=>{const T=__t;let tot=0,N=6;for(let n=0;n<N;n++){T.setRun(true);T.cfg.mode='coop';T.cfg.diff='normal';T.cfg.n=1;T.newGame([{pid:'me',name:'me',ch,local:true,st:{},look:''}]);const G=T.G,p=G.players[0];
          const st={};if(ck!=='none'){const [k,l]=ck.split(':');if(k==='bank5')st.bank5=1;else st['pr_'+k]=+l}p.st=st;p.remote=true;p.local=false;p.rin={atk:1,g:G.gid,x:0,y:0};
          G.t=119.95;for(let i=0;i<3;i++)T.update(1/30);const bo=G.boss;bo.max=bo.hp=4000;let t=0;
          for(;t<300&&bo.hp>0;t+=1/30){G.mons=G.mons.filter(m=>m===bo);bo.stagT=99;bo.air=0;G.warns=[];p.hp=999;p.x=bo.x+(ch==='pig'?1.6:3.5)*40;p.y=bo.y;p.dead=false;p.rin.atk=1;p.rin.g=G.gid;T.update(1/30);if(!G.boss)break}
          tot+=t}return ch+' '+ck+' killTime '+(tot/N).toFixed(1)+'s'}""",[ch,cfgk])
        print(r)
    print('ERRS',errs[:3]);await b.close()
asyncio.run(main())
