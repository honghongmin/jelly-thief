import asyncio,base64
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8765/p3.html?ic');
    for i in range(30):
      await pg.wait_for_timeout(1000)
      if await pg.evaluate("!!(window.__kc&&__kc.KC.ok)"):break
    print('kc',await pg.evaluate("__kc.KC.ok"))
    types=['dagger','pdagger','ksword','kshield','hbow','rbow','gaxe','haxe','staff','wand','book','fstaff','beanie','capb','wizard','crown','helmet','vest','hoodie','plate','cape','life','mitten','boxing','spiky','rubber','sneaker','boots','wing','roller']
    urls=await pg.evaluate("ts=>ts.map(t=>{try{return __kc.MDL&&typeof iconOf==='function'?iconOf(t,2):''}catch(e){return 'E'+e.message}})",types)
    from PIL import Image
    import io
    W=Image.new('RGB',(128*6,128*5),(60,40,110))
    for i,u in enumerate(urls):
      if not u.startswith('data:'):print(types[i],u[:60]);continue
      im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA');W.paste(im,((i%6)*128,(i//6)*128),im)
    W.save('/tmp/mt/icons.png')
    print('ERRS',errs[:3]);await b.close()
asyncio.run(main())
