import asyncio, json
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8765/index.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows'])
        ctx=await b.new_context(viewport={'width':844,'height':390},device_scale_factor=1)
        errs=[]
        pages=[]
        for i in range(3):
            pg=await ctx.new_page();pg.on('pageerror',lambda e,i=i:errs.append((i,str(e))));pg.on('console',lambda m,i=i:errs.append((i,m.text)) if m.type in('error','warning') else None)
            await pg.goto(URL);pages.append(pg);await pg.wait_for_timeout(300)
        H,C1,C2=pages
        await H.fill('#nick','방장');await H.click('#mkroom');await H.wait_for_timeout(500)
        if await H.is_visible('#tut'): await H.click('#tutskip')
        code=(await H.text_content('#lcode')).strip();print('code',code)
        for pg,n in [(C1,'철수'),(C2,'영희')]:
            await pg.fill('#nick',n);await pg.fill('#code',code);await pg.click('#join');await pg.wait_for_timeout(500)
            if await pg.is_visible('#tut'): await pg.click('#tutskip')
        print('host lobby:',await H.text_content('#lplayers'),'|',await H.text_content('#linfo'))
        print('c1 lobby wait visible:',await C1.is_visible('#lwait'),await C1.text_content('#linfo'))
        # c1 change char
        await C1.click('#lchars button[data-v=pig]');await H.wait_for_timeout(300)
        await H.click('#lcnt .pill[data-v="4"]');await H.wait_for_timeout(200)
        await H.click('#lstart');await H.wait_for_timeout(1200)
        print('modes',[await pg.evaluate('__t.MODE') for pg in pages])
        print('host players',await H.evaluate("__t.G.players.map(p=>[p.name,p.ch,p.remote,p.bot])"))
        # c1 moves right with keyboard
        x0=await H.evaluate("__t.G.players.find(p=>p.name==='철수').x")
        await C1.bring_to_front();await C1.keyboard.down('d');await C1.wait_for_timeout(1500);await C1.keyboard.up('d')
        x1=await H.evaluate("__t.G.players.find(p=>p.name==='철수').x")
        cx=await C1.evaluate("__t.G.me.x");print('c1 moved on host',x0,'->',x1,'client local',cx)
        print('c1 sees',await C1.evaluate("({n:__t.G.players.length,jel:__t.G.jel.length,mons:__t.G.mons.length,t:__t.G.t})"))
        # level up c1 on host -> cards on client
        await H.evaluate("__t.addXp(__t.G.players.find(p=>p.name==='철수'),45)");await C1.wait_for_timeout(600)
        print('c1 cards visible',await C1.is_visible('#cards'),await C1.evaluate("__t.G.me.cards&&__t.G.me.cards.map(c=>c.id)"))
        await C1.screenshot(path='/tmp/mt/c1.png')
        await C1.click('#cards .card >> nth=0');await H.wait_for_timeout(700)
        print('host c1 skills',await H.evaluate("JSON.stringify(__t.G.players.find(p=>p.name==='철수').sk)"),'cards after',await C1.evaluate("!!__t.G.me.cards"),await C1.is_visible('#cards'))
        # ability via button on client
        ab0=await H.evaluate("__t.G.players.find(p=>p.name==='철수').abCd")
        await C1.click('#bAb');await H.wait_for_timeout(500)
        print('c1 ability cd host',ab0,await H.evaluate("__t.G.players.find(p=>p.name==='철수').abCd"))
        # c2 disconnect
        await C2.evaluate("__fkDisconnect()");await C2.close();await H.wait_for_timeout(600)
        print('after drop',await H.evaluate("__t.G.players.map(p=>[p.name,p.remote,p.bot])"))
        await H.screenshot(path='/tmp/mt/host.png')
        # end
        await H.evaluate("__t.G.dur=__t.G.t+1");await H.wait_for_timeout(1800)
        print('end host',await H.is_visible('#end'),await H.text_content('#endt'),' client',await C1.is_visible('#end'),await C1.text_content('#endt'))
        print('rows c1',await C1.text_content('#endb'));print('reward',await C1.text_content('#reward'),await H.text_content('#reward'));await C1.click('.chestb',force=True);await C1.wait_for_timeout(300);print('chest',await C1.text_content('#reward'));print('save',await C1.evaluate('JSON.stringify(__t.SAVE.rec)'))
        await H.click('#again');await H.wait_for_timeout(700)
        print('after again: host lobby',await H.is_visible('#lobby'),'c1 lobby',await C1.is_visible('#lobby'),await H.text_content('#lplayers'))
        await H.click('#lstart');await H.wait_for_timeout(1200)
        print('restart modes',await H.evaluate('__t.MODE'),await C1.evaluate('__t.MODE'),await C1.evaluate("__t.G&&__t.G.me&&__t.G.me.name"))
        await H.click('#quit');await H.wait_for_timeout(800)
        print('host left: c1 menu',await C1.is_visible('#menu'),await C1.text_content('#mmsg'))
        print('ERRS',errs[:10])
        await b.close()
asyncio.run(main())
