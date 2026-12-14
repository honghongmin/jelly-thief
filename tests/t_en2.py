import asyncio,json,sys
from playwright.async_api import async_playwright
COL="""(()=>{const out=new Set();const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.nodeValue.trim();if(!t||!/[가-힣]/.test(t))continue;let e=n.parentElement,vis=true;while(e){if(e.hidden||getComputedStyle(e).display==='none'){vis=false;break}e=e.parentElement}if(vis)out.add(t.slice(0,90))}
 for(const el of document.querySelectorAll('[placeholder],[title]'))for(const a of ['placeholder','title'])if(el.getAttribute(a)&&/[가-힣]/.test(el.getAttribute(a)))out.add('@'+a+':'+el.getAttribute(a));for(const o of document.querySelectorAll('option'))if(/[가-힣]/.test(o.textContent))out.add('@opt:'+o.textContent);return [...out]})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844});pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script("window.__CV=new Set();const f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,...a){if(/[가-힣]/.test(String(t)))window.__CV.add(String(t).slice(0,60));return f.call(this,t,...a)}")
    await pg.goto('http://127.0.0.1:8765/index.html?en2');await pg.wait_for_timeout(500)
    await pg.click('#lgen');await pg.wait_for_timeout(1500)
    res={}
    async def grab(name):
      try: res[name]=await pg.evaluate(COL)
      except Exception as e: res[name]=['ERR '+str(e)[:80]]
    async def ev(js,wait=400):
      try: await pg.evaluate(js)
      except Exception as e: print('EVERR',js[:60],str(e)[:100])
      await pg.wait_for_timeout(wait)
    async def clk(id,wait=400): await ev(f"(()=>{{const b=document.getElementById('{id}');if(b)b.click();if(b){{b.dispatchEvent(new PointerEvent('pointerdown',{{bubbles:true}}))}}}})()",wait)
    back="document.querySelectorAll('button.back').forEach(b=>{if(b.offsetParent)b.click()});document.querySelectorAll('.dlg').forEach(d=>d.hidden=true)"
    await grab('start')
    await pg.fill('#stname','Tester');await clk('stgo',800)
    await grab('afterlogin')
    for s in ['cdlater','tutnext','tutskip','coachskip']: await clk(s,200)
    await grab('menu')
    await ev("(()=>{const A=__t.ACC;A.gold=99999;for(const [t,g,l] of [['hammer',4,3],['crown',3,0],['vest',2,5],['boxing',1,0],['roller',0,0],['beanie',2,0],['sneaker',3,2],['plate',1,0],['mitten',4,0],['cape',0,0]]){const it=__t.makeItem(t,g);it.lv=l;A.inv[it.id]=it}})()")
    for m in ['mme','mfr','mms','mrec','mshop','mbag']:
      await ev(back);await clk(m,500);await grab('scr_'+m)
    # shop draws
    await ev(back);await clk('mshop',400)
    await ev("[...document.querySelectorAll('#shop button')].filter(b=>b.offsetParent&&!b.disabled).slice(0,6).forEach(b=>{try{b.click()}catch(e){}})",800);await grab('shop_after')
    await clk('sresok',300)
    await ev(back);await clk('mbag',400)
    await ev("document.querySelector('#bag .cell').click()",400);await grab('itemdet')
    await clk('denh',500);await grab('enh');await clk('enhgo',500);await grab('enh2')
    await ev(back);await clk('mbag',400);await ev("document.querySelector('#bag .cell').click()",300);await clk('dgift',500);await grab('gift')
    await ev(back);await clk('mbag',400);await clk('bsell',300);await clk('sellall0',300);await grab('sell');await clk('sellgo',400);await grab('sellconfirm');await clk('cfno',200)
    await clk('bsell',300);await clk('bsyn',300);await ev("[...document.querySelectorAll('#bag .cell')].slice(0,3).forEach(c=>c.click())",300);await grab('syn')
    await ev(back);await clk('mset',400);await grab('settings_menu');await clk('a2hs',400);await grab('homeguide')
    await ev(back);await clk('mmail',500);await grab('mail')
    await ev(back);await clk('mtut',500);await grab('tut');await clk('tutnext',300);await grab('tut2');await clk('tutskip',200)
    await ev(back);await clk('bmulti',800);await grab('rooms');await clk('mkroom',1500);await grab('lobby')
    await clk('lleave',800);await ev(back)
    for mode in ['vs','coop']:
      for diff in (['easy','normal','hard'] if mode=='coop' else ['x']):
        await ev(back);await clk('bsolo',400)
        await ev(f"document.querySelector('#modesel .pill[data-v={mode}]').click()",200)
        if diff!='x': await ev(f"(document.querySelector('#diffsel .pill[data-v={diff}]')||{{click(){{}}}}).click()",200)
        await grab(f'prep_{mode}_{diff}')
      await clk('pstart',1500);await grab('game_'+mode)
      await ev("__t.addXp(__t.G.me,60)",600);await grab('cards_'+mode)
      await ev("document.getElementById('emop').hidden=false;typeof chRender==='function'&&chRender()",300);await grab('chat_'+mode);await ev("document.getElementById('emop').hidden=true",100)
      await ev("__t.G.me.ultCd=0;__t.G.me.lv=6",500);await grab('ult_'+mode)
      if mode=='coop':
        await ev("__t.G.me.dead=true;__t.G.me.hp=0",600);await grab('revive');await clk('rvwait',300);await grab('revive_min')
        await ev("__t.G.players.forEach(p=>{p.dead=true;p.hp=0})",1500);await grab('wipe')
        await ev("__t.G.players.forEach(p=>{p.dead=false;p.hp=100;p.life=1})",300)
        await ev("__t.G.t=121",2000);await grab('boss')
        await ev("const b=__t.G.mons.find(m=>m.k==='b');b.hp=b.max*.4",1200);await grab('boss_split')
        await ev("const b=__t.G.mons.find(m=>m.k==='b');b.hp=b.max*.2",1200);await grab('boss_rage')
      await clk('hset',300);await grab('settings_'+mode);await clk('setclose',200)
      if mode=='vs': await ev("__t.G.t=__t.G.dur-0.2",3000)
      else: await ev("const b=__t.G.mons.find(m=>m.k==='b');b.hp=1;__t.G.me.x=b.x+30;__t.G.me.y=b.y",200);await ev("window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyK',key:'k'}))",3500)
      await grab('end_'+mode)
      await ev("[...document.querySelectorAll('.chestb')].forEach(b=>b.click())",800);await grab('end2_'+mode)
      await ev("window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyK',key:'k'}))",100)
      await ev("[...document.querySelectorAll('#end button')].filter(b=>b.offsetParent).pop()?.click()",800)
    # coop fail
    await ev(back);await clk('bsolo',400);await ev("document.querySelector('#modesel .pill[data-v=coop]').click()",200);await clk('pstart',1200)
    await ev("__t.G.players.forEach(p=>{p.dead=true;p.hp=0;p.life=0})",3000);await grab('end_coopfail')
    res['canvas']=await pg.evaluate("[...window.__CV]")
    allk={}
    for k,v in res.items():
      for t in v: allk.setdefault(t,k)
    json.dump(allk,open('/tmp/mt/en_left.json','w'),ensure_ascii=False,indent=0)
    for t,k in allk.items(): print(k,'|',t.replace('\n','⏎'))
    print('COUNT',len(allk),'ERRS',errs);await b.close()
asyncio.run(main())
