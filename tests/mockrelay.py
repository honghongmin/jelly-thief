import asyncio,base64,hashlib,struct,urllib.parse,sys
rooms={}  # code -> {'host':set,'client':set}
stats={'h':0,'c':0}
async def send(w,data):
    b=data.encode() if isinstance(data,str) else data
    n=len(b);hdr=bytes([0x81])
    hdr+= bytes([n]) if n<126 else (bytes([126])+struct.pack('>H',n) if n<65536 else bytes([127])+struct.pack('>Q',n))
    try: w.write(hdr+b); await w.drain()
    except Exception: pass
async def handle(r,w):
    req=await r.readuntil(b'\r\n\r\n');lines=req.decode().split('\r\n');path=lines[0].split(' ')[1]
    hd={l.split(':',1)[0].strip().lower():l.split(':',1)[1].strip() for l in lines[1:] if ':' in l}
    u=urllib.parse.urlparse(path);q=urllib.parse.parse_qs(u.query);code=u.path.split('/')[-1];role=q.get('role',['client'])[0];pid=q.get('pid',['x'])[0]
    acc=base64.b64encode(hashlib.sha1((hd['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').encode()).digest()).decode()
    w.write(('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+acc+'\r\n\r\n').encode());await w.drain()
    rm=rooms.setdefault(code,{'host':set(),'client':set()});rm[role].add(w)
    try:
        while True:
            h=await r.readexactly(2);op=h[0]&0xf;ln=h[1]&0x7f
            if ln==126: ln=struct.unpack('>H',await r.readexactly(2))[0]
            elif ln==127: ln=struct.unpack('>Q',await r.readexactly(8))[0]
            mk=await r.readexactly(4) if h[1]&0x80 else b'\0\0\0\0';pl=bytearray(await r.readexactly(ln))
            for i in range(ln): pl[i]^=mk[i%4]
            if op==8: break
            if op!=1: continue
            t=pl.decode()
            if role=='host':
                stats['h']+=1
                for o in list(rm['client']): await send(o,t)
            else:
                stats['c']+=1
                for o in list(rm['host']): await send(o,pid+'|'+t)
    except Exception: pass
    finally:
        rm[role].discard(w)
async def rep():
    while True:
        await asyncio.sleep(2);open('/tmp/mt/relaystats.txt','w').write(str(stats))
async def main():
    s=await asyncio.start_server(handle,'127.0.0.1',8788);asyncio.create_task(rep())
    async with s: await s.serve_forever()
asyncio.run(main())
