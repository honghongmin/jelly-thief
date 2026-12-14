import asyncio,base64
from playwright.async_api import async_playwright
JS="""async ([kind,secs])=>{
 const S=__t.SND;S.ctx=null;const sr=44100;const OAC=window.OfflineAudioContext;
 const AC=window.AudioContext;window.AudioContext=function(){return new OAC(2,sr*secs,sr)};window.webkitAudioContext=undefined;
 __t.sndInit();window.AudioContext=AC;const c=S.ctx;
 if(kind==='sfx'){const names=['click','click','hit','hit','pick','gold','card','bank','heal','lvl','steal','chest','win'];let t=.3;for(const n of names){const ct=Object.getOwnPropertyDescriptor;const real=c.currentTime;
   // currentTime fixed 0 in offline; emulate by temporary override
   Object.defineProperty(c,'currentTime',{configurable:true,get:()=>t});__t.SFX[n]();t+=n==='win'?2:.7}}
 else{let seed=7;S.rng=()=>{seed=(seed*16807)%2147483647;return (seed%10000)/10000};S.mi=5;const menu=kind==='menu',beat=60/(menu?70:86);let t=.2,bar=0;while(t<secs-1){__t.bgmBar(bar,t,beat,menu);bar++;t+=beat*4}}
 const buf=await c.startRendering();const n=buf.length,L=buf.getChannelData(0),R=buf.getChannelData(1);
 const ab=new ArrayBuffer(44+n*4),dv=new DataView(ab);const ws=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
 ws(0,'RIFF');dv.setUint32(4,36+n*4,true);ws(8,'WAVE');ws(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);ws(36,'data');dv.setUint32(40,n*4,true);
 let mx=0;for(let i=0;i<n;i++)mx=Math.max(mx,Math.abs(L[i]),Math.abs(R[i]));
 for(let i=0;i<n;i++){dv.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i]))*32767,true);dv.setInt16(46+i*4,Math.max(-1,Math.min(1,R[i]))*32767,true)}
 let s='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return [btoa(s),mx]}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for kind,secs in [('menu',40),('game',40),('sfx',12)]:
      pg=await (await b.new_context()).new_page()
      await pg.goto('http://127.0.0.1:8765/index.html?au');await pg.wait_for_timeout(500)
      d,mx=await pg.evaluate(JS,[kind,secs]);open(f'/tmp/mt/{kind}.wav','wb').write(base64.b64decode(d));print(kind,'peak',round(mx,3))
    await b.close()
asyncio.run(main())
