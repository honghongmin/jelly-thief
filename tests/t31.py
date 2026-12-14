import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?del');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(400)
    await pg.fill('#stname','탈퇴');await pg.click('#stgo');await pg.wait_for_timeout(600)
    for s in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(s,timeout=800)
      except Exception: pass
    uid=await pg.evaluate("(()=>{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.endsWith('jelly_uid'))return localStorage.getItem(k)}})()");print('uid',uid)
    # message-only mail
    await pg.evaluate(f"window.__FAKE_NET.ref('mail/{uid}/m1').set({{msg:'안녕 테스트',at:Date.now(),only:1}})");await pg.wait_for_timeout(800)
    print('mail',await pg.is_visible('#mdlg'),await pg.text_content('#mdtl'),await pg.text_content('#mtxt'),await pg.is_visible('#mgot'),await pg.text_content('#mok'))
    await pg.click('#mok')
    await pg.evaluate(f"window.__FAKE_NET.ref('bans/{uid}').set({{del:1,why:'탈퇴 처리'}})");await pg.wait_for_timeout(300)
    h=await pg.context.new_page();await h.goto('http://127.0.0.1:8765/index.html?del');await h.wait_for_timeout(800)
    await h.wait_for_timeout(1500);print('holder deldlg',await h.is_visible('#deldlg'))
    await pg.reload();await pg.wait_for_timeout(2500)
    print('deldlg',await pg.is_visible('#deldlg'),await pg.evaluate("[document.getElementById('deldlg').hidden,!!document.getElementById('deldlg'),document.getElementById('loading').hidden]"),'uid after',await pg.evaluate("(()=>{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.endsWith('jelly_uid'))return localStorage.getItem(k)}return null})()"))
    print('ERRS',errs);await b.close()
asyncio.run(main())
