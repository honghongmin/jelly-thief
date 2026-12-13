import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    ctx=await b.new_context(viewport={'width':844,'height':390});errs=[];P=[]
    for q,n in [('?h2','방장'),('?c2','철수')]:
      pg=await ctx.new_page();pg.on('pageerror',lambda e,q=q:errs.append((q,str(e))))
      await pg.goto(U+q);await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500);await pg.fill('#stname',n);await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');await pg.click('#coachskip');P.append(pg)
    H,C=P
    await H.click('#bmulti');await H.click('#mkroom');await H.wait_for_timeout(500)
    await H.click('#lmode .pill[data-v=coop]');await H.wait_for_timeout(200);await H.click('#ldiff .pill[data-v=easy]');await H.wait_for_timeout(200)
    print('lcnt',await H.evaluate("[...document.querySelectorAll('#lcnt .pill')].map(b=>b.dataset.v+(b.disabled?'x':'')).join(',')"),'linfo',await H.text_content('#linfo'))
    await C.click('#bmulti');await C.wait_for_timeout(500);print('list',await C.text_content('#rlist'));await C.click('.room');await C.wait_for_timeout(600)
    await H.click('#lstart');await H.wait_for_timeout(1500)
    print('client coop',await C.evaluate("[__t.G.coop,__t.G.lives,__t.G.phase]"),await C.text_content('#tl'))
    await H.evaluate("__t.G.t=119");await H.wait_for_timeout(2500)
    print('client boss bar',await C.is_visible('#bossbar'),await C.text_content('#bossp'),'host boss hp',await H.evaluate("__t.G.mons.find(m=>m.k==='b').max"))
    await H.wait_for_timeout(7000);print('client warns seen',await C.evaluate("__t.G.warns.length"),'rank',await C.text_content('#rank'))
    await H.evaluate("__t.G.mons.find(m=>m.k==='b').hp=1;__t.G.dur=__t.G.t+0.5");await H.wait_for_timeout(2000)
    print('end host',await H.text_content('#endt'),'client',await C.text_content('#endt'),await C.text_content('#reward'))
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
