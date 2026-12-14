import asyncio
from playwright.async_api import async_playwright
U='http://127.0.0.1:8765/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    ctx=await b.new_context(viewport={'width':844,'height':390});P=[]
    for q,n in [('?h18','방장'),('?c18','철수')]:
      pg=await ctx.new_page();await pg.goto(U+q);await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500);await pg.fill('#stname',n);await pg.click('#stgo');await pg.wait_for_timeout(300)
      for sel in ['#cdlater','#tutskip','#coachskip']:
        try: await pg.click(sel,timeout=1500)
        except Exception: pass
      P.append(pg)
    H,C=P
    await H.click('#bmulti');await H.click('#mkroom');await H.wait_for_timeout(500)
    await C.click('#bmulti');await C.wait_for_timeout(500);await C.click('.room');await C.wait_for_timeout(600)
    await H.evaluate("document.querySelectorAll('#lcnt .pill, #lnum .pill').forEach(()=>{})")
    await H.click("#lstart");await H.wait_for_timeout(8000)
    print(await H.evaluate("(()=>{const s=JSON.stringify(window.__FAKE_NET.ref('rooms').toString?0:0);return 0})()"))
    sz=await H.evaluate("""new Promise(r=>{const db=window.__FAKE_NET;const code=document.getElementById('lcode').textContent;db.ref('rooms/'+code+'/st').once('value').then(s=>r([code,(s.val()||'').length,__t.G.players.length,__t.G.mons.length,(__t.G.jel||__t.G.jellies||[]).length]))})""")
    print('snap',sz)
    tot=await H.evaluate("""new Promise(r=>{const db=window.__FAKE_NET;const code=document.getElementById('lcode').textContent;let n=0,b=0;const ref=db.ref('rooms/'+code+'/st');ref.on('value',s=>{const v=s.val()||'';n++;b+=v.length});setTimeout(()=>r([n,b]),5000)})""")
    print('5s count/bytes',tot, 'client players',await C.evaluate("__t.G.players.length+' '+__t.G.players.map(p=>p.ch).join(',')"))
    await b.close()
asyncio.run(main())
