import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844});pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    acc={"v":2,"name":"옛계정","gold":1000,"prot":0,"inv":{"a1":{"id":"a1","t":"hammer","g":3,"lv":7,"o":[["atk",5]]},"a2":{"id":"a2","t":"candy","g":1,"lv":0,"o":[]},"a3":{"id":"a3","t":"beanie","g":0,"lv":0,"o":[]}},"eq":{"w":"a1","h":"a3"},"rec":{"g":0,"w":0,"best":0,"steal":0,"kill":0,"ch":{},"fr":{}},"tut":9,"gs":3,"em":"basic","ch":"pig","created":1,"u":1,"optfix":1,"cdfix":1}
    await pg.add_init_script("localStorage.setItem('?migjelly_lang','ko');localStorage.setItem('?migjelly_uid','OLDACC1234');localStorage.setItem('?migjelly_acc_OLDACC1234',"+json.dumps(json.dumps(acc))+")")
    await pg.goto('http://127.0.0.1:8765/index.html?mig');await pg.wait_for_timeout(2500)
    print(await pg.evaluate("(()=>{const A=__t.ACC;return JSON.stringify({eqw:Object.fromEntries(Object.entries(A.eqw).map(([k,id])=>[k,A.inv[id].t+'/'+A.inv[id].g+'+'+A.inv[id].lv])),eq:A.eq,types:Object.values(A.inv).map(i=>i.t).sort()})})()"))
    print('ERRS',errs);await b.close()
asyncio.run(main())
