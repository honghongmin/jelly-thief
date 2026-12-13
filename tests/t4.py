import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    ctx=await b.new_context(viewport={'width':390,'height':844})
    errs=[];P=[]
    for q,n in [('?h','민수'),('?c','지은')]:
      pg=await ctx.new_page();pg.on('pageerror',lambda e,q=q:errs.append((q,str(e))))
      await pg.goto(U+q);await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500);await pg.fill('#stname',n);await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');P.append(pg)
    H,C=P
    print('coach',await H.text_content('#coacht'),await H.text_content('#coachb'))
    await H.click('#coachb');await H.wait_for_timeout(200)
    print('shop coach',await H.text_content('#coacht'),'free visible',await H.is_visible('#sfree'),await H.evaluate("document.getElementById('sfree').className"))
    await H.click('#sfree',force=True);await H.wait_for_timeout(300)
    print('draw',await H.text_content('#sresmsg'),await H.text_content('#sres'))
    await H.click('#sresok');print('coach2',await H.text_content('#coacht'));await H.click('#coachb');await H.wait_for_timeout(200)
    print('bag coach',await H.text_content('#coacht'))
    # equip the first non-equipped
    await H.click('#grid .cell:not(.empty) >> nth=0');await H.click('#deq');await H.wait_for_timeout(200)
    print('coach3',await H.text_content('#coacht'))
    await H.click('#grid .cell:not(.empty) >> nth=0');await H.click('#denh');await H.wait_for_timeout(200)
    print('enh coach',await H.text_content('#coacht'),await H.text_content('#enhgo'))
    g0=await H.evaluate('__t.ACC.gold');await H.click('#enhgo');await H.wait_for_timeout(2200)
    print('res',await H.text_content('#enhres'),'gold same',g0==await H.evaluate('__t.ACC.gold'),'coach',await H.text_content('#coacht'))
    await H.click('#coachb');await H.wait_for_timeout(200);print('menu',await H.is_visible('#menu'),'coach hidden',await H.is_hidden('#coach'),'free btn after',await H.evaluate("document.getElementById('sfree').hidden"))
    # friends: C sends by code
    await H.click('#mfr');code=await H.text_content('#frcode');print('code',code)
    await C.click('#coachskip');await C.click('#mfr');await C.fill('#frq',code);await C.click('#frsearch');await C.wait_for_timeout(400)
    print('C search',await C.text_content('#frres'))
    await C.click('#frres button');await C.wait_for_timeout(500);print('C msg',await C.text_content('#frmsg'))
    print('H got',await H.text_content('#frgot'),'badge',await H.text_content('#mfrb'))
    await H.click('#frgot button:has-text("수락")');await H.wait_for_timeout(600)
    print('H list',await H.text_content('#frlist'));print('C list',await C.text_content('#frlist'))
    # name search
    await C.fill('#frq','민수');await C.click('#frsearch');await C.wait_for_timeout(400);print('name search',await C.text_content('#frres'))
    # H makes room; C sees join on friend row
    await H.click('#frback');await H.click('#bmulti');await H.click('#mkroom');await H.wait_for_timeout(600)
    await C.wait_for_timeout(400);print('C friend status',await C.text_content('#frlist'))
    await C.click('#frlist button:has-text("참가")');await C.wait_for_timeout(700);print('C in lobby',await C.is_visible('#lobby'),await H.text_content('#lplayers'))
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
