import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?opt');await pg.wait_for_timeout(500)
    print(await pg.evaluate("""(()=>{const out=[];for(let g=0;g<5;g++){const it=__t.makeItem('roller',g);out.push([g,JSON.stringify(__t.rawStats([it])),it.o.length])}
     for(let g=0;g<5;g++){const it=__t.makeItem('hoodie',g);out.push(['hoodie',g,JSON.stringify(__t.rawStats([it]))])}return out.map(x=>x.join(' ')).join('\\n')})()"""))
    print('ERRS',errs);await b.close()
asyncio.run(main())
