import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    ctx=await b.new_context(viewport={'width':390,'height':844})
    errs=[]
    pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    await pg.goto(U+'?a');await pg.wait_for_timeout(500);await pg.click('#lgko');await pg.wait_for_timeout(500)
    print('start vis',await pg.is_visible('#start'))
    await pg.fill('#stname','테스터');await pg.click('#stgo');await pg.wait_for_timeout(400)
    print('menu',await pg.is_visible('#menu'),'tut',await pg.is_visible('#tut'))
    await pg.click('#tutskip')
    print('gold',await pg.text_content('#mgold'),await pg.text_content('#chinfo'))
    await pg.screenshot(path='/tmp/mt/m_menu.png',full_page=True)
    # 내 정보
    await pg.click('#mme');await pg.click('#meshow');print('code',await pg.text_content('#mecode'),await pg.text_content('#menickmsg'))
    await pg.click('#meback')
    # 상점
    await pg.evaluate('__t.ACC.gold=50000');await pg.click('#mshop');await pg.click('[data-draw=n][data-n="11"]');await pg.wait_for_timeout(300)
    print('draw',await pg.text_content('#sresmsg'),await pg.evaluate('document.querySelectorAll("#sres .cell").length'),await pg.text_content('#sgold'))
    await pg.screenshot(path='/tmp/mt/m_shop.png')
    await pg.click('#sresok');await pg.click('#sback')
    # 가방
    await pg.click('#mbag');await pg.wait_for_timeout(200)
    print('count',await pg.text_content('#bcount'),'stats',await pg.text_content('#estats'))
    await pg.screenshot(path='/tmp/mt/m_bag.png',full_page=True)
    await pg.click('#grid .cell >> nth=0');print('det',await pg.text_content('#detbody'))
    await pg.click('#deq');await pg.wait_for_timeout(100);print('stats2',await pg.text_content('#estats'))
    await pg.click('#grid .cell >> nth=0');await pg.click('#denh')
    print('enh',await pg.text_content('#enhinfo'),await pg.text_content('#enhrates'),await pg.text_content('#enhgo'))
    for i in range(5):
      await pg.click('#enhgo');await pg.wait_for_timeout(1100);print(' res',await pg.text_content('#enhres'))
    await pg.screenshot(path='/tmp/mt/m_enh.png')
    await pg.click('#enhback');await pg.click('#bsell');await pg.click('#sellall0');print('sell',await pg.text_content('#sellinfo'))
    await pg.click('#sellgo');print('after sell',await pg.text_content('#bcount'),await pg.text_content('#bgold'))
    await pg.click('#bfilt button[data-f=w]');print('weapons',await pg.evaluate('document.querySelectorAll("#grid .cell:not(.empty)").length'))
    await pg.click('#bback')
    # 솔로
    await pg.click('#mchars' if False else '.ch[data-ch=duck]')
    await pg.click('#bsolo');await pg.wait_for_timeout(1500)
    print('hud',await pg.is_visible('#hud'),await pg.evaluate("__t.G.players.map(p=>[p.name,p.ch,p.look,JSON.stringify(p.st)].join(' ')).slice(0,3)"))
    await pg.evaluate("__t.addXp(__t.G.me,400)");await pg.wait_for_timeout(300)
    print('lv',await pg.evaluate("__t.G.me.lv"),'cards',await pg.is_visible('#cards'),await pg.text_content('#cards'))
    for i in range(9):
      await pg.evaluate("__t.G.me.cards&&__t.act('card',0)");await pg.wait_for_timeout(50)
    print('sk',await pg.evaluate("JSON.stringify(__t.G.me.sk)"))
    await pg.keyboard.press('k');await pg.keyboard.press('l');await pg.wait_for_timeout(200)
    print('ab/ult cd',await pg.evaluate("[__t.G.me.abCd,__t.G.me.ultCd]"),await pg.text_content('#bUlt'))
    await pg.evaluate("__t.G.dur=__t.G.t+8");await pg.wait_for_timeout(9000)
    print('bots lv',await pg.evaluate("__t.G.players.map(p=>p.lv+'/'+p.bank)"))
    await pg.wait_for_timeout(500)
    print('end',await pg.is_visible('#end'),await pg.text_content('#endt'),await pg.text_content('#reward'))
    await pg.click('.chestb',force=True);await pg.wait_for_timeout(200);print('chest',await pg.text_content('#reward'))
    await pg.screenshot(path='/tmp/mt/m_end.png')
    print('acc rec',await pg.evaluate("JSON.stringify(__t.ACC.rec)"))
    await pg.click('#again');await pg.click('#mrec');print('rec',(await pg.text_content('#recbody'))[:120])
    print('ERRS',errs[:10])
    await b.close()
asyncio.run(main())
