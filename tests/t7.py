import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await (await b.new_context(viewport={'width':844,'height':390})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U+'?r');await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500)
    await pg.fill('#stname','솔로');await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');await pg.click('#coachskip')
    await pg.click('#bsolo');await pg.wait_for_timeout(500)
    print('bank btn visible',await pg.is_visible('#bBank'),await pg.evaluate("document.getElementById('bBank').className"),'items hidden',await pg.is_hidden('#items'))
    print('events',await pg.evaluate("JSON.stringify(__t.G.events)"))
    await pg.evaluate("__t.G.t=__t.G.events[0].t-.1");await pg.wait_for_timeout(7000)
    print('storm',await pg.evaluate("JSON.stringify(__t.G.storm&&{r:__t.G.storm.r,act:__t.G.storm.act})"),'bombs',await pg.evaluate("__t.G.bombs.length"),'banner',await pg.text_content('#banner'))
    hp=await pg.evaluate("__t.G.players.map(p=>Math.round(p.hp)+(p.dead?'X':''))");print('hp',hp)
    # box test: move me onto box
    await pg.evaluate("const b=__t.G.boxes[0];b.on=true;__t.G.me.x=b.x;__t.G.me.y=b.y");await pg.wait_for_timeout(300)
    print('txt',await pg.evaluate("__t.G.txt.map(t=>t.s).join(',')"),'pow',await pg.evaluate("__t.G.me.powT"))
    print('cards grade test',await pg.evaluate("(()=>{const c=[0,0,0,0,0];for(let i=0;i<2700;i++){__t.genCards(__t.G.players[1]);for(const x of __t.G.players[1].cards)c[x.g]++;__t.G.players[1].cards=null}return c})()"))
    await pg.wait_for_timeout(6000);print('after',await pg.evaluate("__t.G.bombs.length"),'ERRS',errs)
    await b.close()
asyncio.run(main())
