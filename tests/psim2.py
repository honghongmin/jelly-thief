import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?ps2');await pg.wait_for_timeout(600)
    for ch in ['pig','rabbit']:
      for ck in ['none','psh:1','psh:2','plow:1','plow:2','phl:1','phl:2','pcd:1','pcd:2','inv2']:
        r=await pg.evaluate("""([ch,ck])=>{const T=__t;let tot=0,heal=0,cdr=0,N=8;for(let n=0;n<N;n++){T.setRun(true);T.cfg.mode='coop';T.cfg.diff='easy';T.cfg.n=1;T.newGame([{pid:'me',name:'me',ch,local:true,st:{},look:''}]);const G=T.G,p=G.players[0];
          const st={};if(ck!=='none'){const [k,l]=ck.split(':');if(k==='inv2')st.inv2=1;else st['pr_'+k]=+l}p.st=st;p.remote=true;p.local=false;p.rin={atk:1,g:G.gid,x:0,y:0};
          G.t=119.95;for(let i=0;i<3;i++)T.update(1/30);const bo=G.boss;bo.max=bo.hp=1e6;p.hp=p.mh=200;let t=0;
          for(;t<300;t+=1/30){G.mons=G.mons.filter(m=>m===bo);p.x=bo.x+(ch==='pig'?1.6:3.5)*40;p.y=bo.y;p.rin.atk=1;p.rin.g=G.gid;p.abCd=Math.max(p.abCd,0)+0;const h0=p.hp,c0=p.abCd;T.update(1/30);if(p.hp>h0)heal+=p.hp-h0;if(p.abCd<c0-0.2)cdr+=c0-p.abCd;if(p.dead||p.hp<=0)break}
          tot+=t}return ch+' '+ck+' survive '+(tot/N).toFixed(1)+'s heal/s '+(heal/tot).toFixed(2)+' cdcut/s '+(cdr/tot).toFixed(2)}""",[ch,ck])
        print(r)
    print('ERRS',errs[:3]);await b.close()
asyncio.run(main())
