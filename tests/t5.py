import asyncio,re
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
JS="""()=>{const out=new Set();const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const e=n.parentElement;if(!e||e.closest('[hidden]')||e.tagName==='SCRIPT')continue;if(/[가-힣]/.test(n.nodeValue))out.add(n.nodeValue.trim())}document.querySelectorAll('input').forEach(i=>{if(/[가-힣]/.test(i.placeholder))out.add('PH:'+i.placeholder)});return [...out]}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844})
    errs=[];left=set()
    pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    async def scan(tag):
      for x in await pg.evaluate(JS): left.add((tag,x))
    await pg.goto(U+'?e');await pg.wait_for_timeout(400);await pg.click('#lgen');await pg.wait_for_timeout(600)
    await scan('start');await pg.fill('#stname','Tom');await pg.click('#stgo');await pg.wait_for_timeout(300)
    await scan('tut')
    for i in range(5): await pg.click('#tutnext');await pg.wait_for_timeout(50)
    await scan('menu');print('chinfo',await pg.text_content('#chinfo'))
    await pg.click('#coachb');await pg.wait_for_timeout(200);await scan('shop')
    await pg.click('#sfree',force=True);await pg.wait_for_timeout(300);await scan('draw');await pg.click('#sresok')
    await pg.click('#coachb');await pg.wait_for_timeout(200);await scan('bag')
    await pg.click('#grid .cell:not(.empty) >> nth=0');await scan('det');print('det',await pg.text_content('#detbody'));await pg.click('#deq');await pg.wait_for_timeout(200);await pg.click('#grid .cell:not(.empty) >> nth=0')
    await pg.click('#denh');await pg.wait_for_timeout(200);await scan('enh');await pg.click('#enhgo');await pg.wait_for_timeout(2000);await scan('enh2')
    print('coach',await pg.text_content('#coacht'),await pg.text_content('#enhres'));await pg.click('#coachb');await pg.wait_for_timeout(300);await pg.click('#mfr');await scan('friends');await pg.click('#frback')
    await pg.click('#mme');await scan('me');await pg.click('#meback');await pg.click('#mrec');await scan('rec');await pg.click('#recback')
    await pg.click('#bmulti');await pg.wait_for_timeout(300);await scan('rooms');await pg.click('#mkroom');await pg.wait_for_timeout(500);await scan('lobby')
    await pg.click('#lstart');await pg.wait_for_timeout(1500);await pg.evaluate("__t.addXp(__t.G.me,30)");await pg.wait_for_timeout(300);await scan('hud')
    await pg.evaluate("__t.G.dur=__t.G.t+1");await pg.wait_for_timeout(1800);await scan('end');print('end',await pg.text_content('#end'))
    for t,x in sorted(left): print(t,'|',x)
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
