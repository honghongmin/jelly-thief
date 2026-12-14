import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
    pg=await (await b.new_context(viewport={'width':844,'height':390})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U+'?co');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','솔로');await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');await pg.click('#coachskip')
    await pg.click('#bsolo');await pg.click('#modesel .pill[data-v=coop]');print('cnt pills',await pg.evaluate("[...document.querySelectorAll('#cnt .pill')].map(b=>b.dataset.v+(b.disabled?'x':'')).join(',')"),'cfg',await pg.evaluate("JSON.stringify(__t.cfg)"))
    await pg.click('#cnt .pill[data-v="3"]');await pg.click('#pstart');await pg.wait_for_timeout(800)
    print('coop',await pg.evaluate("[__t.G.coop,__t.G.dur,__t.G.vaults.length,__t.G.players.length,__t.G.mons.length]"),'tl',await pg.text_content('#tl'))
    await pg.evaluate("__t.G.t=118");await pg.wait_for_timeout(2500)
    print('boss',await pg.evaluate("(()=>{const b=__t.G.mons.find(m=>m.k==='b');return b&&[b.hp,b.max]})()"),'bar',await pg.is_visible('#bossbar'),await pg.text_content('#bossp'),'phase',await pg.evaluate("__t.G.phase"))
    await pg.wait_for_timeout(8000)
    print('warns',await pg.evaluate("__t.G.warns.length"),'players',await pg.evaluate("__t.G.players.map(p=>p.name+':'+Math.round(p.hp)+(p.dead?'X':'')+' dmg'+Math.round(p.dmgB||0)).join(' | ')"),'lives',await pg.evaluate("__t.G.lives"))
    await pg.evaluate("const b=__t.G.mons.find(m=>m.k==='b');b.hp=b.max*.45");await pg.wait_for_timeout(500)
    print('split minis',await pg.evaluate("__t.G.mons.filter(m=>m.mini).length"))
    await pg.evaluate("const b=__t.G.mons.find(m=>m.k==='b');b.hp=5;__t.G.me.x=b.x+30;__t.G.me.y=b.y");await pg.keyboard.down(' ');await pg.wait_for_timeout(300);print('mid',await pg.evaluate("JSON.stringify({sw:__t.G.me.swingT,cd:__t.G.me.atkCd,kb:!!__t.G.me.kb,stun:__t.G.me.stunT,bank:__t.G.me.bankT,d:Math.round(Math.hypot(__t.G.me.x-__t.G.mons.find(m=>m.k==='b').x,__t.G.me.y-__t.G.mons.find(m=>m.k==='b').y)),air:__t.G.mons.find(m=>m.k==='b').air,ch:__t.G.me.ch,dash:!!__t.G.me.dash})"));await pg.wait_for_timeout(3200);await pg.keyboard.up(' ')
    print('dbg',await pg.evaluate("JSON.stringify({b:__t.G.mons.filter(m=>m.k==='b').map(b=>[b.hp,b.dead,b.gone]),over:__t.G.over,run:__t.running,me:[__t.G.me.dead,Math.round(__t.G.me.hp),__t.G.me.stunT,__t.G.lives],win:__t.G.win,end:document.getElementById('end').hidden})"))
    await pg.wait_for_timeout(2500)
    print('end',await pg.is_visible('#end'),await pg.text_content('#endt'),await pg.text_content('#end table'),await pg.text_content('#reward'))
    await pg.click('.chestb',force=True);await pg.wait_for_timeout(300);print('chest',await pg.text_content('#reward'))
    print('rec',await pg.evaluate("JSON.stringify(__t.ACC.rec.coop)"))
    print('ERRS',errs)
    await b.close()
asyncio.run(main())
