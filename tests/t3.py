import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    ctx=await b.new_context(viewport={'width':844,'height':390})
    errs=[];P=[]
    for q,n in [('?h','방장'),('?c','철수')]:
      pg=await ctx.new_page();pg.on('pageerror',lambda e,q=q:errs.append((q,str(e))))
      await pg.goto(U+q);await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500);await pg.fill('#stname',n);await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');P.append(pg)
    H,C=P
    await C.click('#bmulti');await C.wait_for_timeout(300);print('empty list:',await C.text_content('#rlist'))
    await H.click('#bmulti');await H.click('#mkroom');await H.wait_for_timeout(500)
    code=await H.text_content('#lcode');print('code',code)
    await C.wait_for_timeout(500);print('list:',await C.text_content('#rlist'))
    await C.click('.room');await C.wait_for_timeout(600)
    print('c lobby',await C.is_visible('#lobby'),await C.text_content('#lplayers'),'|',await H.text_content('#lplayers'))
    await C.click('#lchars button[data-v=octo]');await H.wait_for_timeout(300)
    await H.click('#lcnt .pill[data-v="3"]');await H.wait_for_timeout(200)
    print('lobby entry',await H.evaluate("1"))
    await H.click('#lstart');await H.wait_for_timeout(1200)
    print('modes',await H.evaluate('__t.MODE'),await C.evaluate('__t.MODE'))
    print('host players',await H.evaluate("__t.G.players.map(p=>[p.name,p.ch,p.remote,p.look,JSON.stringify(p.st)].join(' '))"))
    print('client sees looks',await C.evaluate("__t.G.players.map(p=>p.name+':'+p.look)"))
    await C.bring_to_front();x0=await H.evaluate("__t.G.players[1].x");await C.keyboard.down('d');await C.wait_for_timeout(1200);await C.keyboard.up('d')
    print('moved',x0,await H.evaluate("__t.G.players[1].x"))
    await H.evaluate("__t.addXp(__t.G.players[1],200)");await C.wait_for_timeout(600)
    print('c cards',await C.is_visible('#cards'),await C.evaluate("__t.G.me.lv"))
    await C.click('#cards .card >> nth=0');await C.wait_for_timeout(600)
    print('host sk',await H.evaluate("JSON.stringify(__t.G.players[1].sk)"))
    a0=await H.evaluate('__t.G.players[1].abCd');await C.click('#bAb',force=True);await C.wait_for_timeout(500);print('ab cd',a0,await H.evaluate('__t.G.players[1].abCd'),await C.text_content('#bAb'))
    await H.evaluate("__t.G.dur=__t.G.t+1");await H.wait_for_timeout(1800)
    print('end',await H.text_content('#endt'),await C.text_content('#endt'),await C.text_content('#reward'))
    await C.click('.chestb',force=True);print('acc fr',await C.evaluate("JSON.stringify(__t.ACC.rec.fr)"))
    await H.click('#again');await H.wait_for_timeout(700);print('lobby again',await H.is_visible('#lobby'),await C.is_visible('#lobby'))
    await H.click('#lleave');await H.wait_for_timeout(800);print('c after host leave',await C.is_visible('#rooms'),await C.text_content('#mmsg'),await C.text_content('#rlist'))
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
