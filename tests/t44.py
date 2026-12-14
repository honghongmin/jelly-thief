import asyncio,sys
from playwright.async_api import async_playwright
PAGE=sys.argv[1] if len(sys.argv)>1 else 'index.html'
U='http://127.0.0.1:8765/'+PAGE
LAG=int(sys.argv[2]) if len(sys.argv)>2 else 150
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    ctx=await b.new_context(viewport={'width':844,'height':390})
    errs=[];P=[]
    for q,n in [('?lh','방장'),('?lc','철수')]:
      pg=await ctx.new_page();pg.on('pageerror',lambda e,q=q:errs.append((q,str(e))))
      await pg.goto(U+q);await pg.wait_for_timeout(400);await pg.click('#lgko');await pg.wait_for_timeout(500);await pg.fill('#stname',n);await pg.click('#stgo');await pg.wait_for_timeout(300);await pg.click('#cdlater');await pg.click('#tutskip');P.append(pg)
    H,C=P
    for pg in P: await pg.evaluate(f"window.__FKLAG={LAG};window.__FKJIT={LAG//2}")
    await H.click('#bmulti');await H.click('#mkroom');await H.wait_for_timeout(800)
    await C.click('#bmulti');await C.wait_for_timeout(800);await C.click('.room');await C.wait_for_timeout(1500)
    await H.click('#lcnt .pill[data-v="4"]');await H.wait_for_timeout(300)
    await H.click('#lstart');await C.wait_for_timeout(3000)
    await C.bring_to_front()
    await C.evaluate("""(()=>{window.__trk={me:[],o:[]};const f=()=>{const G=__t.G;if(G&&G.me){__trk.me.push(G.me.x);if(!__trk.m||__trk.m.dead||G.mons.indexOf(__trk.m)<0){__trk.m=G.mons.find(m=>!m.dead&&m.k!=="b");__trk.o.push(null)}const o=__trk.m;if(o)__trk.o.push([o.x,o.y])}requestAnimationFrame(f)};requestAnimationFrame(f)})()""")
    await C.keyboard.down('d');await C.wait_for_timeout(2500);await C.keyboard.up('d');await C.wait_for_timeout(300)
    await C.keyboard.down('a');await C.wait_for_timeout(1500);await C.keyboard.up('a');await C.wait_for_timeout(1200)
    r=await C.evaluate("""(()=>{const a=__trk.me;let back=0,bigback=0;for(let i=1;i<a.length;i++){const d=a[i]-a[i-1];if(i<a.length*0.5&&d<-3)back++;if(Math.abs(d)>40)bigback++}
      const o=__trk.o;let stall=0,jump=0,steps=[];for(let i=1;i<o.length;i++){if(!o[i]||!o[i-1])continue;const d=Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]);steps.push(d)}const mv=steps.filter(d=>d>0.01);const avg=mv.reduce((x,y)=>x+y,0)/Math.max(1,mv.length);for(let i=1;i<steps.length;i++){if(steps[i]>avg*3&&steps[i]>4)jump++}
      const sd=Math.sqrt(mv.reduce((x,y)=>x+(y-avg)**2,0)/Math.max(1,mv.length));
      return 'traj '+a.filter((_,i)=>i%15==0).map(Math.round).join(',')+' | x0 '+Math.round(a[0])+' xmax '+Math.round(Math.max(...a))+' frames '+a.length+' meBackSteps '+back+' meBigJumps '+bigback+' | other: avgStep '+avg.toFixed(2)+' sd '+sd.toFixed(2)+' spikes '+jump})()""")
    print(PAGE,LAG,r)
    hc=await H.evaluate("(()=>{const p=__t.G.players.find(q=>q.remote);return [Math.round(p.x),Math.round(p.y),p.fz||0]})()");cc=await C.evaluate("[Math.round(__t.G.me.x),Math.round(__t.G.me.y)]")
    print('host sees',hc,'client',cc, 'pingtxt',await C.evaluate("(document.getElementById('ping')||{}).textContent"))
    print("FZ",await H.evaluate("JSON.stringify((window.__fzl||[]).slice(0,20))"));print('ERRS',errs[:3])
    await b.close()
asyncio.run(main())
