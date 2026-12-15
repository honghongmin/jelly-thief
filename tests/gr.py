import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page()
    await pg.goto('http://127.0.0.1:8765/index.html?gr');await pg.wait_for_timeout(600)
    print(await pg.evaluate("""(()=>{const T=__t;const types={w:'dagger',h:'capb',a:'life',g:'boxing',s:'roller'};const out=[];
      for(const lv of [0,10])for(let g=0;g<5;g++){const acc={};for(let r=0;r<200;r++){const its=Object.values(types).filter(t=>T.ITYPES[t]).map(t=>{const it=T.makeItem(t,g);it.lv=lv;return it});const raw=T.rawStats(its);for(const em of ['basic','unl']){const s=T.modeStats(raw,em);for(const k of ['atk','hp','spd','cd','crit']){const kk=em+'.'+k;acc[kk]=(acc[kk]||0)+(s[k]||0)/200}}}
      out.push('+'+lv+' g'+g+' VS: atk '+acc['basic.atk'].toFixed(1)+' hp '+acc['basic.hp'].toFixed(1)+' spd '+acc['basic.spd'].toFixed(1)+' cd '+acc['basic.cd'].toFixed(1)+' | COOP: atk '+acc['unl.atk'].toFixed(1)+' hp '+acc['unl.hp'].toFixed(1))}
      return Object.keys(T.ITYPES).join(',')+'\\n'+out.join('\\n')})()"""))
    await b.close()
asyncio.run(main())
