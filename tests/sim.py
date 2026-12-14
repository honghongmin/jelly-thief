import asyncio,json,sys
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
N=int(sys.argv[1]) if len(sys.argv)>1 else 30
JS="""(N)=>{
 const CH=['fox','turtle','rabbit','pig','octo','duck'];const res={};CH.forEach(c=>res[c]={l10:0,win:0,rank:0,bank:0,kills:0,deaths:0,lv:0,dmgD:0,dmgT:0,steal:0});
 __t.setRun(true);
 for(let g=0;g<N;g++){
  __t.cfg.mode='vs';__t.cfg.n=6;__t.cfg.dur=270;__t.cfg.em='basic';__t.cfg.map=g%2;
  __t.newGame([{pid:'me',name:'me',ch:'fox',local:true,st:{},look:''}]);
  const G=__t.G;const order=CH.slice().sort(()=>Math.random()-.5);
  G.players.forEach((p,i)=>{p.ch=order[i];p.bot=true;p.st={};if(p.ch==='rabbit'||p.ch==='octo'){}p.hp=Math.round((100)*(p.ch==='rabbit'||p.ch==='octo'?.9:1))});
  G.dur=1e9;let t=0;const l10={};while(t<270){__t.update(1/30);t+=1/30;if(!__t.running)__t.setRun(true);for(const p of G.players)if(p.lv>=10&&!l10[p.id])l10[p.id]=t}
  const rk=G.players.slice().sort((a,b)=>b.bank-a.bank);
  rk.forEach((p,i)=>{const r=res[p.ch];r.l10+=l10[p.id]||300;r.rank+=i+1;if(i===0)r.win++;r.bank+=p.bank;r.kills+=p.kills;r.deaths+=p.deaths||0;r.lv+=p.lv;r.dmgD+=p.dmgD||0;r.dmgT+=p.dmgT||0;r.steal+=(p.loot||0)+(p.steals||0)});
 }
 for(const c in res){for(const k in res[c])res[c][k]=Math.round(res[c][k]/N*10)/10}
 return JSON.stringify(res)}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':400,'height':400})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U+'?sim');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','sim');await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');await pg.click('#coachskip')
    r=await pg.evaluate(JS,N)
    for k,v in json.loads(r).items(): print(k,v)
    print('ERRS',errs[:3])
    await b.close()
asyncio.run(main())
