import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context()).new_page()
    await pg.add_init_script("localStorage.setItem('?lits'+'jelly_lang','en')")
    await pg.goto('http://127.0.0.1:8765/index.html?lits');await pg.wait_for_timeout(800)
    L=json.load(open('/tmp/mt/lits.json'))
    left=await pg.evaluate("L=>{const ns=typeof NS!=='undefined'?NS:'';return L.filter(s=>/[가-힣]/.test(__t.tr(s)))}",L)
    print("LANG",await pg.evaluate("__t.LANG"))
    json.dump(left,open('/tmp/mt/lits_left.json','w'),ensure_ascii=False,indent=0)
    print(len(left));await b.close()
asyncio.run(main())
