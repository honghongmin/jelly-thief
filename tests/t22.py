import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U+'?rv');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','부활');await pg.click('#stgo');await pg.wait_for_timeout(300)
    for s in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(s,timeout=1000)
      except Exception: pass
    await pg.click('#bsolo');await pg.click('#modesel .pill[data-v=coop]');await pg.click('#cnt .pill[data-v="3"]');await pg.click('#pstart');await pg.wait_for_timeout(800)
    print('lives',await pg.evaluate("__t.G.players.map(p=>p.life)"),'timer',await pg.is_visible('#timer'),await pg.text_content('#timer'),await pg.text_content('#lives'))
    await pg.evaluate("(()=>{const me=__t.G.me;me.hp=0;me.dead=true})()");await pg.wait_for_timeout(600)
    print('panel',await pg.is_visible('#rvp'),await pg.text_content('#rvt'))
    await pg.screenshot(path='rv1.png')
    await pg.click('#rvwait');await pg.wait_for_timeout(300);print('min',await pg.evaluate("document.querySelector('#rvp').className"),await pg.is_visible('#rvwait'))
    await pg.screenshot(path='rv2.png')
    print("dbg",await pg.evaluate("[__t.G.me.dead,__t.G.me.life,document.querySelector(\"#rvuse\").disabled,document.querySelector(\"#rvp\").hidden,JSON.stringify(document.querySelector(\"#rvuse\").getBoundingClientRect())]"));await pg.click("#rvuse",timeout=3000);await pg.wait_for_timeout(400)
    print('after use',await pg.evaluate("[__t.G.me.dead,__t.G.me.life,__t.G.me.hp]"),await pg.is_visible('#rvp'),await pg.text_content('#lives'))
    # wipe: kill all, nobody life except bots
    await pg.evaluate("__t.G.players.forEach(p=>{p.hp=0;p.dead=true})");await pg.wait_for_timeout(1500)
    print('wipe',await pg.evaluate("[__t.G.players.map(p=>(p.dead?'X':'O')+p.life).join(','),__t.G.wipeT]"))
    await pg.evaluate("__t.G.players.forEach(p=>{p.hp=0;p.dead=true;p.life=0})");await pg.wait_for_timeout(1500)
    print('end',await pg.evaluate("__t.running"),await pg.is_visible('#end'))
    await pg.evaluate("__t.G.t=125");print('ERRS',errs)
    await b.close()
asyncio.run(main())
