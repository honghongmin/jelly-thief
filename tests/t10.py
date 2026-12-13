import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U+'?cd');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','코드');await pg.click('#stgo');await pg.wait_for_timeout(400)
    print('code dlg',await pg.is_visible('#codedlg'),await pg.text_content('#cdcode'))
    await pg.click('#cdlater');await pg.click('#tutskip');await pg.click('#coachskip')
    print('gfx',await pg.text_content('#gfxb'));await pg.click('#gfxb');print('gfx2',await pg.text_content('#gfxb'))
    await pg.evaluate("__t.ACC.rec.g=2;__t.ACC.gold=6000");await pg.click('#bsolo');await pg.wait_for_timeout(600)
    await pg.evaluate("__t.G.dur=__t.G.t+.5");await pg.wait_for_timeout(2600)
    print('remind',await pg.is_visible('#codedlg'),await pg.text_content('#cdmsg'))
    await pg.click('#cdok');print('codeOk',await pg.evaluate("__t.ACC.codeOk"))
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
