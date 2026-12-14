
/* ---------- 소리 (Web Audio로 직접 만듦) ---------- */
const SND={kind:'',unlocked:false,ctx:null,sfx:LS.get('jelly_sfx')!=='0',bgm:LS.get('jelly_bgm')!=='0',out:null,mus:null,timer:null,step:0,next:0,last:{}};
function sndInit(){
 if(SND.ctx)return;
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;SND.ctx=new C();SND.out=SND.ctx.createGain();SND.out.gain.value=.45;SND.out.connect(SND.ctx.destination);SND.mus=SND.ctx.createGain();SND.mus.gain.value=.1;SND.mus.connect(SND.out)}catch(e){SND.ctx=null}
}
function sndUnlock(){sndInit();const c=SND.ctx;if(!c)return;if(c.state!=='running'){try{c.resume()}catch(e){}}
 if(!SND.unlocked){try{const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0)}catch(e){}SND.unlocked=true}
 if(!SND.timer&&SND.bgm&&!running)bgmStart('menu')}
for(const ev of ['pointerdown','touchend','click','keydown'])addEventListener(ev,sndUnlock,{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{const c=SND.ctx;if(!c)return;if(document.hidden){try{c.suspend()}catch(e){}}else{try{c.resume()}catch(e){}}});
function tone(f,d,type,v,slide,at,dest){
 const c=SND.ctx;if(!c)return;const t=(at||c.currentTime),o=c.createOscillator(),g=c.createGain();
 o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.linearRampToValueAtTime(Math.max(40,f+slide),t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v||.2,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+d);
 o.connect(g);g.connect(dest||SND.out);o.start(t);o.stop(t+d+.05);
}
function noise(d,v,at,hi){
 const c=SND.ctx;if(!c)return;const t=at||c.currentTime,n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
 const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();f.type=hi?'highpass':'lowpass';f.frequency.value=hi||1800;
 s.buffer=b;g.gain.value=v||.3;s.connect(f);f.connect(g);g.connect(SND.out);s.start(t);
}
const SFX={
 hit:()=>{noise(.07,.35);tone(170,.08,'square',.12,-70)},
 pick:()=>tone(900+Math.random()*250,.06,'sine',.12,350),
 gold:()=>{const c=SND.ctx.currentTime;tone(1046,.09,'triangle',.18,0,c);tone(1568,.14,'triangle',.18,0,c+.07)},
 bank:()=>{const c=SND.ctx.currentTime;[523,659,784,1046].forEach((f,i)=>tone(f,.14,'triangle',.2,0,c+i*.07))},
 lvl:()=>{const c=SND.ctx.currentTime;[392,523,659,784,1046].forEach((f,i)=>tone(f,.12,'square',.12,0,c+i*.06))},
 steal:()=>{tone(500,.12,'sawtooth',.12,500);noise(.05,.15,0,3000)},
 die:()=>{tone(330,.45,'sawtooth',.18,-260);noise(.2,.2)},
 card:()=>tone(660,.08,'square',.12,330),
 click:()=>tone(520,.04,'square',.08),
 tick:()=>tone(1100,.05,'sine',.14),
 dash:()=>noise(.18,.22,0,900),
 ult:()=>{const c=SND.ctx.currentTime;tone(220,.35,'sawtooth',.15,660,c);tone(330,.35,'square',.08,660,c+.05)},
 heal:()=>{const c=SND.ctx.currentTime;tone(784,.12,'sine',.18,0,c);tone(1175,.18,'sine',.18,0,c+.08)},
 boom:()=>{noise(.35,.5);tone(90,.3,'sine',.3,-50)},
 win:()=>{const c=SND.ctx.currentTime;[523,659,784,1046,784,1046,1318].forEach((f,i)=>tone(f,.18,'triangle',.2,0,c+i*.11))},
 lose:()=>{const c=SND.ctx.currentTime;[523,466,415,349].forEach((f,i)=>tone(f,.25,'triangle',.18,0,c+i*.16))},
 chest:()=>{const c=SND.ctx.currentTime;noise(.15,.25,c,1200);[659,880,1175,1568].forEach((f,i)=>tone(f,.16,'triangle',.18,0,c+.12+i*.06))}
};
function sfx(n){if(!SND.sfx||!SND.ctx||SND.ctx.state!=='running')return;const now=performance.now();if(SND.last[n]&&now-SND.last[n]<45)return;SND.last[n]=now;try{SFX[n]&&SFX[n]()}catch(e){}}
function sfxAt(n,x,y){if(G&&G.me&&Math.hypot(G.me.x-x,G.me.y-y)<11*M)sfx(n);if(EMIT())G.ev.push(['S',n,Math.round(x),Math.round(y)])}
function sfxFor(p,n){if(p===G.me)sfx(n);else if(EMIT()&&p.remote)G.ev.push(['Z',p.id,n])}
const BGMM={bass:[0,0,5,5,7,7,5,5,3,3,5,5,7,7,0,0],mel:[7,-1,12,-1,10,-1,7,-1,5,-1,7,-1,3,-1,-1,-1,7,-1,12,-1,15,-1,14,-1,12,-1,10,-1,7,-1,-1,-1]};
const BGM={bass:[0,0,7,7,5,5,3,3,0,0,7,7,10,10,7,5],mel:[12,-1,15,17,19,-1,17,15,12,-1,10,12,15,-1,12,-1,19,-1,22,19,17,-1,15,17,19,-1,17,15,12,-1,-1,-1]};
function bgmStart(kind='game'){
 if(!SND.bgm)return;if(SND.timer&&SND.kind===kind)return;bgmStop();SND.kind=kind;sndInit();if(!SND.ctx)return;SND.step=0;SND.next=SND.ctx.currentTime+.1;const menu=kind==='menu',T=menu?BGMM:BGM;
 SND.timer=setInterval(()=>{const c=SND.ctx;if(!c||c.state!=='running'){if(c)SND.next=c.currentTime+.1;return}const sp=60/(menu?100:138)/2;
  while(SND.next<c.currentTime+.25){const s=SND.step,root=menu?196:220;
   if(s%2===0){const b=T.bass[(s/2)%16];tone(root/2*Math.pow(2,b/12),sp*1.8,'triangle',.5,0,SND.next,SND.mus)}
   const m=T.mel[s%32];if(m>=0)tone(root*Math.pow(2,m/12),sp*(menu?1.6:.9),menu?'triangle':'square',menu?.28:.18,0,SND.next,SND.mus);
   if(!menu&&s%4===2){tone(1800,.03,'square',.08,0,SND.next,SND.mus)}
   SND.step++;SND.next+=sp}},90);
}
function bgmStop(){if(SND.timer){clearInterval(SND.timer);SND.timer=null}SND.kind=''}
function sndBtns(){const a=$('sfxb'),b=$('bgmb');if(a)a.textContent=SND.sfx?'효과음 켜짐':'효과음 꺼짐';if(b)b.textContent=SND.bgm?'배경음 켜짐':'배경음 꺼짐'}
