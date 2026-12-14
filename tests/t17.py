import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844});errs=[]
    pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/index.html?g17');await pg.wait_for_timeout(500);await pg.click('#lgko');await pg.wait_for_timeout(300);await pg.fill('#stname','선물');await pg.click('#stgo');await pg.wait_for_timeout(500)
    for sel in ['#cdlater','#tutskip','#coachskip']:
      try: await pg.click(sel,timeout=1500)
      except Exception: pass
    # free draw bound
    await pg.evaluate("document.getElementById('mshop').click()");await pg.wait_for_timeout(300)
    await pg.evaluate("document.getElementById('sfree').click()");await pg.wait_for_timeout(300)
    print('free grades',await pg.evaluate("Object.values(__t.ACC.inv).filter(i=>i.b).map(i=>i.g).join('')"))
    await pg.evaluate("document.getElementById('sresok')&&document.getElementById('sresok').click()")
    # make gift-eligible, add self friend, give item
    await pg.evaluate("""(()=>{const A=__t.ACC;A.created=Date.now()-5*864e5;A.rec.g=12;A.friends={[A.pub]:{name:'나자신'}};const it=__t.makeItem('crown',3);it.lv=5;A.inv[it.id]=it;window._gid=it.id;A.gold=5000})()""")
    await pg.evaluate("document.querySelectorAll('.top .back').forEach(b=>{if(b.offsetParent)b.click()});document.getElementById('mbag').click()");await pg.wait_for_timeout(400)
    await pg.evaluate("[...document.querySelectorAll('#bag .cell')].find(c=>c.querySelector('.lv')&&c.querySelector('.lv').textContent==='+5').click()");await pg.wait_for_timeout(300)
    print('gift disabled?',await pg.evaluate("document.getElementById('dgift').disabled"))
    await pg.click('#dgift');await pg.wait_for_timeout(200);print('info',await pg.text_content('#gfinfo'))
    await pg.click('#gflist button');await pg.wait_for_timeout(200);print('confirm',await pg.text_content('#cfm'),'|',await pg.text_content('#cfw'))
    await pg.click('#cfok');await pg.wait_for_timeout(1200)
    print('gold',await pg.evaluate("__t.ACC.gold"),'recv',await pg.evaluate("Object.values(__t.ACC.inv).filter(i=>i.t==='crown').map(i=>i.g+'/'+i.lv).join(',')"),'mail',await pg.text_content('#mgot'))
    await pg.screenshot(path='u_gift.png')
    # sell confirm
    await pg.evaluate("document.getElementById('mok').click();document.getElementById('cfdlg').hidden=true");
    await pg.click('#bsell');await pg.click('#sellall0');await pg.click('#sellgo');await pg.wait_for_timeout(200)
    print('sell confirm',await pg.is_visible('#cfdlg'),await pg.text_content('#cfm'))
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
