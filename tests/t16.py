import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844});errs=[]
    pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?m16');await pg.wait_for_timeout(500);await pg.click('#lgko');await pg.wait_for_timeout(300);await pg.fill('#stname','메일');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for sel in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(sel,timeout=1500)
      except Exception: pass
    g0=await pg.evaluate("__t.ACC.gold");uid=await pg.evaluate("localStorage.getItem('?m16jelly_uid')")
    await pg.evaluate("""(async()=>{const db=window.__FAKE_NET;const u=localStorage.getItem('?m16jelly_uid');db.ref('mail/'+u+'/x1').set({gold:777,msg:'테스트 선물',items:[{t:'hammer',g:3}]});db.ref('config/live').set({gold:2,msg:'주말 골드 2배!'});db.ref('config/notice').set({title:'공지',text:'안녕하세요',at:123})})()""")
    await pg.wait_for_timeout(800)
    print('gold',g0,'->',await pg.evaluate("__t.ACC.gold"),'mail dlg',await pg.is_visible('#mdlg'),await pg.text_content('#mgot'),'event',await pg.text_content('#mevent'),'notice',await pg.is_visible('#ndlg'))
    await pg.screenshot(path='u_mail.png')
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
