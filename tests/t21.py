import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for vw,vh in [(390,844),(844,390)]:
      ctx=await b.new_context(viewport={'width':vw,'height':vh},is_mobile=True,has_touch=True);errs=[]
      pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'http://127.0.0.1:8765/index.html?c{vw}');await pg.wait_for_timeout(500);await pg.click('#lgko');await pg.wait_for_timeout(300);await pg.fill('#stname','카드');await pg.click('#stgo');await pg.wait_for_timeout(500)
      for sel in ['#cdlater','#tutskip','#coachskip']:
        try: await pg.click(sel,timeout=1200)
        except Exception: pass
      await pg.click('#bsolo');await pg.click('#pstart');await pg.wait_for_timeout(1500)
      await pg.evaluate("__t.addXp(__t.G.me,60)");await pg.wait_for_timeout(600)
      info=await pg.evaluate("""(()=>{const c=document.querySelector('#cards .card');if(!c)return 'nocard cards='+JSON.stringify(!!__t.G.me.cards)+' lv'+__t.G.me.lv;const r=c.getBoundingClientRect();const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [r.x|0,r.y|0,r.width|0,e.id||e.className,e.closest('.card')?'OK':'BLOCKED by '+(e.id||e.tagName)]})()""")
      print(vw,'card',info)
      c=await pg.query_selector('#cards .card')
      if c:
        bb=await c.bounding_box();await pg.touchscreen.tap(bb['x']+bb['width']/2,bb['y']+bb['height']/2);await pg.wait_for_timeout(400)
        print('  after tap cards',await pg.evaluate("JSON.stringify(!!__t.G.me.cards)"),'sk',await pg.evaluate("Object.keys(__t.G.me.sk).join(',')"))
      for bid in ['bAtk','bAb','hset','emob','bBank']:
        r=await pg.evaluate(f"(()=>{{const c=document.getElementById('{bid}');const r=c.getBoundingClientRect();const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return (e===c||c.contains(e))?'ok':'BLOCKED '+(e.id||e.className||e.tagName)}})()")
        print(' ',bid,r)
      print('ERRS',errs);await ctx.close()
    await b.close()
asyncio.run(main())
