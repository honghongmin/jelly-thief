
/* ---------- 소리 (Web Audio로 직접 만듦) ---------- */
const SND={kind:'',unlocked:false,ctx:null,sfx:LS.get('jelly_sfx')!=='0',bgm:LS.get('jelly_bgm')!=='0',out:null,mus:null,timer:null,step:0,next:0,last:{}};
function sndInit(){
 if(SND.ctx)return;
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=SND.ctx=new C();
  const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;comp.attack.value=.005;comp.release.value=.2;comp.connect(c.destination);
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;lp.Q.value=.5;lp.connect(comp);
  SND.out=c.createGain();SND.out.gain.value=.85;SND.out.connect(lp);
  const n=Math.floor(c.sampleRate*2.6),ir=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}
  SND.rev=c.createConvolver();SND.rev.buffer=ir;SND.revG=c.createGain();SND.revG.gain.value=.55;SND.rev.connect(SND.revG);SND.revG.connect(SND.out);
  SND.fx=c.createGain();SND.fx.gain.value=1.3;SND.fx.connect(SND.out);const fxs=c.createGain();fxs.gain.value=.18;SND.fx.connect(fxs);fxs.connect(SND.rev);
  SND.mus=c.createGain();SND.mus.gain.value=.7;SND.mus.connect(SND.out);const ms=c.createGain();ms.gain.value=.5;SND.mus.connect(ms);ms.connect(SND.rev);
  SND.dly=c.createDelay(1);SND.dly.delayTime.value=.33;const fb=c.createGain();fb.gain.value=.32;const dlp=c.createBiquadFilter();dlp.type='lowpass';dlp.frequency.value=2200;SND.dly.connect(dlp);dlp.connect(fb);fb.connect(SND.dly);const dg=c.createGain();dg.gain.value=.35;dlp.connect(dg);dg.connect(SND.mus)}catch(e){SND.ctx=null}
}
function sndUnlock(){sndInit();const c=SND.ctx;if(!c)return;if(c.state!=='running'){try{c.resume()}catch(e){}}
 if(!SND.unlocked){try{const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0)}catch(e){}SND.unlocked=true}
 if(!SND.timer&&SND.bgm&&!running)bgmStart('menu')}
for(const ev of ['pointerdown','touchend','click','keydown'])addEventListener(ev,sndUnlock,{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{const c=SND.ctx;if(!c)return;const a=SND.cur&&SND.cur.a;if(document.hidden){try{c.suspend()}catch(e){}if(a)a.pause()}else{try{c.resume()}catch(e){}if(a){const p=a.play();if(p&&p.catch)p.catch(()=>{})}}});
function tone(f,d,type,v,slide,at,dest){
 const c=SND.ctx;if(!c)return;const t=(at||c.currentTime),o=c.createOscillator(),g=c.createGain();
 o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.linearRampToValueAtTime(Math.max(40,f+slide),t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v||.2,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);
 o.connect(g);g.connect(dest||SND.fx);o.start(t);o.stop(t+d+.05);
}
function noise(d,v,at,hi){
 const c=SND.ctx;if(!c)return;const t=at||c.currentTime,n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
 const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();f.type=hi?'highpass':'lowpass';f.frequency.value=hi||900;
 s.buffer=b;g.gain.value=v||.3;s.connect(f);f.connect(g);g.connect(SND.fx);s.start(t);
}
const SFX={
 hit:()=>{tone(150,.12,'sine',.22,-70);noise(.05,.08,0,0)},
 pick:()=>tone(740+Math.random()*120,.08,'sine',.07,180),
 gold:()=>{const c=SND.ctx.currentTime;tone(784,.18,'sine',.1,0,c);tone(1175,.24,'sine',.08,0,c+.08)},
 bank:()=>{const c=SND.ctx.currentTime;[523,659,784,1046].forEach((f,i)=>tone(f,.3,'sine',.1,0,c+i*.08))},
 lvl:()=>{const c=SND.ctx.currentTime;[392,523,659,784].forEach((f,i)=>tone(f,.35,'triangle',.08,0,c+i*.09))},
 steal:()=>{tone(520,.14,'triangle',.08,260);noise(.06,.06)},
 die:()=>{tone(330,.6,'triangle',.12,-180)},
 card:()=>{const c=SND.ctx.currentTime;tone(587,.16,'sine',.08,0,c);tone(880,.22,'sine',.06,0,c+.06)},
 click:()=>tone(520,.07,'sine',.05,90),
 tick:()=>tone(880,.06,'sine',.05),
 dash:()=>noise(.16,.09),
 ult:()=>{const c=SND.ctx.currentTime;[262,330,392,523].forEach((f,i)=>tone(f,.6,'triangle',.07,0,c+i*.04))},
 heal:()=>{const c=SND.ctx.currentTime;tone(784,.3,'sine',.09,0,c);tone(1175,.4,'sine',.07,0,c+.1)},
 boom:()=>{tone(85,.4,'sine',.3,-40);noise(.3,.18)},
 win:()=>{const c=SND.ctx.currentTime;[523,659,784,1046,880,1046,1318].forEach((f,i)=>tone(f,.4,'sine',.1,0,c+i*.12))},
 lose:()=>{const c=SND.ctx.currentTime;[523,494,440,392].forEach((f,i)=>tone(f,.5,'triangle',.08,0,c+i*.18))},
 chest:()=>{const c=SND.ctx.currentTime;[659,880,1175,1568].forEach((f,i)=>tone(f,.4,'sine',.08,0,c+.05+i*.08))}
};
function sfx(n){if(!SND.sfx||!SND.ctx||SND.ctx.state!=='running')return;const now=performance.now();if(SND.last[n]&&now-SND.last[n]<45)return;SND.last[n]=now;try{SFX[n]&&SFX[n]()}catch(e){}}
function sfxAt(n,x,y){if(G&&G.me&&Math.hypot(G.me.x-x,G.me.y-y)<11*M)sfx(n);if(EMIT())G.ev.push(['S',n,Math.round(x),Math.round(y)])}
function sfxFor(p,n){if(p===G.me)sfx(n);else if(EMIT()&&p.remote)G.ev.push(['Z',p.id,n])}
/* ===== 배경음: 로파이 힐링 (Fmaj7-Em7-Dm7-Cmaj7) ===== */
const mtof=n=>440*Math.pow(2,(n-69)/12);
const BGP={chords:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],bass:[41,40,38,36],scale:[60,62,64,67,69,72,74,76,79,81]};
function bNote(f,t,d,v,type,cut,att){const c=SND.ctx,o=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter();o.type=type||'sine';o.frequency.value=f;fl.type='lowpass';fl.frequency.value=cut||1800;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(att||.01));g.gain.setTargetAtTime(0,t+Math.max(att||.01,d*.6),d*.35);o.connect(fl);fl.connect(g);g.connect(SND.mus);o.start(t);o.stop(t+d+1.5);return g}
function bKeys(n,t,d,v){bNote(mtof(n),t,d,v,'sine',2600,.006);bNote(mtof(n)*2,t,d*.5,v*.18,'sine',3000,.004);bNote(mtof(n)*3.01,t,d*.25,v*.05,'sine',3000,.003)}
function bPad(ch,t,d,v){for(const n of ch){bNote(mtof(n),t,d,v,'triangle',700,d*.35);bNote(mtof(n)*1.004,t,d,v*.6,'sawtooth',520,d*.4)}}
function bKick(t,v){const c=SND.ctx,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(SND.mus);o.start(t);o.stop(t+.35)}
function bShaker(t,v){const c=SND.ctx,n=Math.floor(c.sampleRate*.05),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=6500;f.Q.value=.8;g.gain.value=v;s.buffer=b;s.connect(f);f.connect(g);g.connect(SND.mus);s.start(t)}
function bgmBar(bar,t,beat,menu){
 const ci=bar%4,ch=BGP.chords[ci],sec=Math.floor(bar/8)%2,R=SND.rng;
 bPad(ch,t,beat*4.2,menu?.05:.04);
 bNote(mtof(BGP.bass[ci]),t,beat*1.8,menu?.16:.2,'sine',400,.02);if(!menu)bNote(mtof(BGP.bass[ci]),t+beat*2.5,beat*1.2,.14,'sine',400,.02);
 // 아르페지오 (전자피아노)
 const arp=menu?[0,1,2,3,2,1,2,3]:[0,2,1,3,2,3,1,2];for(let i=0;i<8;i++){if(menu&&i%2&&R()<.4)continue;bKeys(ch[arp[i]]+12,t+i*beat/2,beat*1.4,menu?.045:.04)}
 // 멜로디: 프레이즈 단위, 짝수 마디에 말하고 홀수 마디에 쉼
 if(sec===0&&bar%2===0||sec===1&&R()<.5){let idx=SND.mi;const rh=menu?[0,1.5,2,3]:[0,.5,1.5,2,3,3.5];for(const r of rh){if(R()<(menu?.3:.25))continue;idx=Math.max(0,Math.min(BGP.scale.length-1,idx+[-2,-1,-1,1,1,2][Math.floor(R()*6)]));let n=BGP.scale[idx];if(r===0){const tones=ch.map(x=>x+12).concat(ch.map(x=>x+24));n=tones.reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a)}bKeys(n,t+r*beat,beat*(menu?2:1.3),menu?.09:.085)}SND.mi=idx}
 if(!menu){for(let i=0;i<4;i++){if(i===0||i===2)bKick(t+i*beat,.32);bShaker(t+i*beat+beat/2,.05);if(R()<.5)bShaker(t+i*beat+beat*.75,.025)}}
}
const BGMDIR='assets/bgm/';SND.tr={};
function trackOf(kind){const c=SND.ctx;if(!c)return null;let t=SND.tr[kind];if(t)return t;try{const a=new Audio();a.src=BGMDIR+(kind==='menu'?'menu':'game')+'.m4a';a.loop=true;a.preload='auto';a.setAttribute('playsinline','');const src=c.createMediaElementSource(a),g=c.createGain();g.gain.value=0;src.connect(g);g.connect(c.destination);t=SND.tr[kind]={a,g,ok:true};a.addEventListener('error',()=>{t.ok=false;if(SND.kind===kind&&!SND.timer)bgmSynth(kind)})}catch(e){return null}return t}
function bgmStart(kind='game'){
 if(!SND.bgm)return;if(SND.kind===kind&&(SND.timer||SND.cur))return;bgmStop();SND.kind=kind;sndInit();if(!SND.ctx)return;
 const t=trackOf(kind);if(t&&t.ok!==false){SND.cur=t;const c=SND.ctx;t.g.gain.cancelScheduledValues(c.currentTime);t.g.gain.setValueAtTime(t.g.gain.value,c.currentTime);t.g.gain.linearRampToValueAtTime(.55,c.currentTime+1.5);const p=t.a.play();if(p&&p.catch)p.catch(()=>{SND.cur=null;bgmSynth(kind)});return}
 bgmSynth(kind)}
function bgmSynth(kind){if(SND.timer)return;SND.kind=kind;
 let seed=Date.now()%9973;SND.rng=()=>{seed=(seed*16807)%2147483647;return (seed%10000)/10000};SND.mi=5;
 const menu=kind==='menu',beat=60/(menu?70:86);SND.step=0;SND.next=SND.ctx.currentTime+.15;
 SND.timer=setInterval(()=>{const c=SND.ctx;if(!c||c.state!=='running'){if(c)SND.next=c.currentTime+.15;return}
  while(SND.next<c.currentTime+.5){try{bgmBar(SND.step,SND.next,beat,menu)}catch(e){}SND.step++;SND.next+=beat*4}},200);
}
function bgmStop(){if(SND.timer){clearInterval(SND.timer);SND.timer=null}const t=SND.cur;if(t&&SND.ctx){const c=SND.ctx;t.g.gain.cancelScheduledValues(c.currentTime);t.g.gain.setValueAtTime(t.g.gain.value,c.currentTime);t.g.gain.linearRampToValueAtTime(0,c.currentTime+.7);setTimeout(()=>{if(SND.cur!==t)t.a.pause()},800)}SND.cur=null;SND.kind=''}
function sndBtns(){const a=$('sfxb'),b=$('bgmb');if(a)a.textContent=SND.sfx?'효과음 켜짐':'효과음 꺼짐';if(b)b.textContent=SND.bgm?'배경음 켜짐':'배경음 꺼짐'}
