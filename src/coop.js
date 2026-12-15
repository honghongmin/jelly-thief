/* ===== 협동 보스전 (악마 군주) ===== */
const BOSSN='악마 군주';
function bAct(m,n,t){m.actN=(m.actN||0)+1;m.tok=n+':'+m.actN;m.actT=t||1}
const DIFF={easy:{n:'쉬움',hp:4000,dmg:1.7,slam:4.5,warn:1,spd:2.6,enr:150,gold:1000,items:2,tab:[0,.65,.32,.025,.005],rw:'골드 1,000 · 장비 2개 (레어 이상 확정)'},normal:{n:'보통',hp:6000,dmg:2.2,slam:3.7,warn:.8,spd:3,enr:180,gold:2000,items:2,tab:[0,.42,.5,.07,.01],rw:'골드 2,000 · 장비 2개 (레어 이상, 에픽 50%)'},hard:{n:'어려움',hp:8000,dmg:2.8,slam:2.9,warn:.6,spd:3.4,enr:210,gold:4000,items:3,tab:[0,0,.9,.08,.02],rw:'골드 4,000 · 장비 3개 (에픽 이상 확정, 유니크 8%)'}};
const COOP_FULL=3;
const CO_T={elite:75,boss:120};const bossLeft=()=>DIFF[G.diff].enr-(G.t-CO_T.boss);
let COOPRES=null;
function coopSetup(){
 G.coop=true;G.diff=cfg.diff||'normal';G.dur=1e7;G.vaults=[];G.events=[];G.wipeT=0;G.players.forEach(p=>{p.life=1;p.deadT=0});G.phase='hunt';G.warns=[];G.goldNext=1e9;
 G.mons=G.mons.filter(m=>m.k!=='e');
 bannerAll('협동 보스전!','슬라임을 잡고 레벨을 올려 두세요');
}
function coopUpdate(dt){
 if(G.phase==='hunt'&&G.t>=CO_T.elite){G.phase='elite';for(let i=0;i<3;i++){const a=i/3*Math.PI*2;G.mons.push(mkMon('e',WW/2+Math.cos(a)*9*M,WH/2+Math.sin(a)*7*M))}G.boxes.forEach(b=>{b.on=true});bannerAll('엘리트 슬라임 등장!','상자도 다시 채워졌어요')}
 if(G.phase==='elite'&&G.t>=CO_T.boss){G.phase='boss';G.mons=G.mons.filter(m=>m.k!=='e'||!m.dead);const hn=G.players.filter(p=>!p.bot).length,bn=G.players.length-hn,D=DIFF[G.diff];
  const hp=Math.round(D.hp*(1+.5*(Math.max(1,hn)-1)));const b=mkMon('b',WW/2,WH/2);b.hp=b.max=hp;b.st=3;b.air=0;b.stagT=0;b.split=false;b.rage=false;G.mons.push(b);G.boss=b;{const ns=G.mons.filter(m=>m.k==='n'&&!m.mini&&!m.gone);ns.sort(()=>Math.random()-.5).slice(0,Math.floor(ns.length/2)).forEach(m=>{if(!m.dead)sparks(m.x,m.y,'#7be07b',8);m.dead=true;m.gone=true})}
  bannerAll(BOSSN+' 등장!','빨간 표시가 뜨면 피하세요');shakeAll(.5);b.air=1.2;b.airT=1.2;b.jx=b.x;b.jy=b.y-6*M;b.tx=b.x;b.ty=b.y;G.warns.push({x:b.x,y:b.y,r:3*M,t:1.2,T:1.2,dmg:0,k:'land'})}
 for(const w of G.warns){w.t-=dt}
 G.bwaves=G.bwaves||[];for(const w of G.bwaves){w.t+=dt;if(w.t<0)continue;w.r=w.t*w.spd;for(const p of G.players){if(p.dead||w.hit.has(p.id)||p.protT>0)continue;const d=dist(p,w);if(Math.abs(d-w.r)<.55*M){w.hit.add(p.id);hurt({isMon:true,x:w.x,y:w.y},p,w.dmg);if(!p.dead){const a=Math.atan2(p.y-w.y,p.x-w.x);p.kb={vx:Math.cos(a)*5*M,vy:Math.sin(a)*5*M,t:.15}}}}}G.bwaves=G.bwaves.filter(w=>w.r<11*M);
 const done=G.warns.filter(w=>w.t<=0);G.warns=G.warns.filter(w=>w.t>0);
 for(const w of done)slamHit(w);
 // 부활
 for(const p of G.players){if(!p.dead)continue;
  let near=false;for(const q of G.players)if(q!==p&&!q.dead&&dist(p,q)<1.6*M&&(!q.bot||q.rescue===p))near=true;
  let rate=1;for(const q of G.players)if(q!==p&&!q.dead&&dist(p,q)<1.6*M)rate=Math.max(rate,(q.ch==='duck'?2:1)*(1+sv(q,'crev')/100+st(q,'revive')/100));
  if(near){p.revT=(p.revT||0)+dt*rate;if(p.revT>=3){p.revT=0;coopRevive(p,false);for(const q of G.players)if(q!==p&&!q.dead&&dist(p,q)<1.6*M)q.revs=(q.revs||0)+1}}else p.revT=Math.max(0,(p.revT||0)-dt)}
 if(G.players.every(p=>p.dead)){if(!G.players.some(p=>p.life>0)){coopEnd(false);return}if(!(G.wipeT>0)){G.wipeT=10;bannerAll('전멸 위기!','10초 안에 목숨을 쓰면 다시 싸울 수 있어요')}G.wipeT-=dt;if(G.wipeT<=0){coopEnd(false);return}}else G.wipeT=0;
}
function shakeAll(a){for(const p of G.players)shake(p,a)}
function coopDead(p,dt){
 p.deadT=(p.deadT||0)+dt;p.respT=0;
 if(p.bot&&p.life>0){const alive=G.players.some(q=>!q.dead);if(!alive||p.deadT>12)coopUseLife(p)}
}
function coopUseLife(p){if(!G||!G.coop||!p.dead||!(p.life>0))return;p.life--;p.dead=false;p.hp=maxHp(p);p.protT=2.5;p.revT=0;p.deadT=0;sparks(p.x,p.y,'#ff5d7a',22);ring(p.x,p.y,2*M,true);sfxAt('heal',p.x,p.y);feed(`${p.name} 목숨 사용, 부활!`)}
function coopRevive(p,auto){
 if(auto){respawn(p)}else{p.dead=false;p.hp=Math.round(maxHp(p)*.5);p.protT=2;sparks(p.x,p.y,'#7dffb0',16);feed(`${p.name} 부활!`)}
 p.noLife=0;p.revT=0;p.deadT=0;
}
function slamHit(w){
 const b=G.boss;
 if(w.k==='nova'){ring(w.x,w.y,w.r);sparks(w.x,w.y,'#ff5533',30);sfxAt('boom',w.x,w.y);shakeAll(.3);for(const p of G.players)if(!p.dead&&dist(p,w)<w.r){hurt({isMon:true,x:w.x,y:w.y},p,w.dmg);const a=Math.atan2(p.y-w.y,p.x-w.x);if(!p.dead)p.kb={vx:Math.cos(a)*9*M,vy:Math.sin(a)*9*M,t:.2}}return}
 if(w.k==='hell0'){sparks(w.x,w.y,'#ff7a2e',14);return}
 if(w.k==='hellt'){if(Math.random()<.5)sparks(w.x+rnd(-w.r,w.r)*.6,w.y+rnd(-w.r,w.r)*.6,'#ff7a2e',4);for(const p of G.players)if(!p.dead&&dist(p,w)<w.r)hurt({isMon:true,x:w.x,y:w.y},p,w.dmg,false);return}
 if(w.k==='rain'||w.k==='dash'||w.k==='stab'){sparks(w.x,w.y,w.k==='rain'?'#ff9a2e':'#ff5566',10);skfx('crit',w.x,w.y);sfxAt('hit',w.x,w.y);for(const p of G.players)if(!p.dead&&dist(p,w)<w.r&&!(w.k==='stab'&&p.stabHit===w.sid)){if(w.k==='stab')p.stabHit=w.sid;hurt({isMon:true,x:w.x,y:w.y},p,w.dmg);shake(p,.2);if(w.k==='stab'&&!p.dead&&b){const a=Math.atan2(p.y-b.y,p.x-b.x);p.kb={vx:Math.cos(a)*7*M,vy:Math.sin(a)*7*M,t:.18}}}return}
 ring(w.x,w.y,w.r);sparks(w.x,w.y,'#ff5533',22);sfxAt('boom',w.x,w.y);shakeAll(.25);skfx('taunt',w.x,w.y);
 if(b&&!b.dead){b.x=w.x;b.y=w.y;b.air=0;b.airT=0;if(b.chain>0){b.chain--;b.st=.45}else if(b.st>50)b.st=DIFF[G.diff].slam*(b.rage?.7:1)}
 for(const p of G.players)if(!p.dead&&dist(p,w)<w.r){const was=p.hp;hurt({isMon:true,x:w.x,y:w.y},p,w.dmg);if(!p.dead){const a=Math.atan2(p.y-w.y,p.x-w.x);p.kb={vx:Math.cos(a)*7*M,vy:Math.sin(a)*7*M,t:.2}}shake(p,.45)}
}
function bossUpd(m,dt){
 const D=DIFF[G.diff];m.cd-=dt;m.hitT-=dt;m.anim-=dt;m.stagT-=dt;
 m.actT=(m.actT||0)-dt;if(m.actT<=0&&m.tok)m.tok='';
 if(!m.split&&m.hp<m.max*.5){m.split=true;m.st=Math.min(m.st,.8);bannerAll('지옥불이 타오른다!','바닥 불 장판을 피하세요');sparks(m.x,m.y,'#ff5533',30)}
 if(!m.bers&&bossLeft()<=0){m.bers=true;m.st=Math.min(m.st,1);bannerAll(BOSSN+' 광폭화!','더 빠르고 아프게 때려요');shakeAll(.4);sparks(m.x,m.y,'#ff3355',30)}
 if(!m.rage&&m.hp<m.max*.25){m.rage=true;bannerAll(BOSSN+'이(가) 분노했다!','더 빨라지고 패턴이 잦아져요')}
 m.slowT=(m.slowT||0)-dt;m.vulnT=(m.vulnT||0)-dt;
 if(m.air>0){m.air-=dt;if(m.airT){const u=clamp(1-m.air/m.airT,0,1),e=u<.15?0:(u-.15)/.85,k=e*e*(3-2*e);m.x=m.jx+(m.tx-m.jx)*k;m.y=m.jy+(m.ty-m.jy)*k}return}
 {m.novaCd=(m.novaCd||0)-dt;let hot=false;for(const p of G.players){if(p.dead)continue;if(dist(m,p)<2.5*M&&!(m.air>0))p.melT=(p.melT||0)+dt;else p.melT=Math.max(0,(p.melT||0)-dt*2);if(p.melT>=3)hot=true}
  if(hot&&m.novaCd<=0&&!(m.air>0)&&!m.dash){const D=DIFF[G.diff],wt=D.warn*.65+.25;m.novaCd=6;for(const p of G.players)p.melT=0;G.warns.push({x:m.x,y:m.y,r:3*M,t:wt,T:wt,dmg:Math.round(26*D.dmg*(m.bers?2:1)),k:'nova'});m.stagT=Math.max(m.stagT||0,wt+.3);bAct(m,'Punch',1);ftxt(m.x,m.y-3.2*M,'화염 폭발!','#ff5533',true);sfxAt('dash',m.x,m.y)}}
 if(m.dash){const q=m.dash;q.t+=dt;if(q.t>=0){const k=clamp(q.t/q.T,0,1);m.x=q.x0+(q.x1-q.x0)*k;m.y=q.y0+(q.y1-q.y0)*k;if(k>=1)m.dash=null}return}
 if(m.stagT>0)return;
 let tg=tauntOf(m,1e9),bd=1e9;if(!tg)for(const p of G.players){if(p.dead||p.invisT>0)continue;const d=dist(m,p);if(d<bd){bd=d;tg=p}}
 if(!tg)return;
 m.face=Math.atan2(tg.y-m.y,tg.x-m.x);
 m.st-=dt;
 if(m.st<=0){const chaining=m.chain>0;m.st=chaining?99:D.slam*(m.rage?.7:1)*(m.bers?.6:1)+rnd(-.5,.5);const BX=m.bers?2:1;
  let pat='jump';if(!chaining){const opts=[['stab',3],['jump',3],['multi',G.diff==='easy'?1:2],['rain',2],['wave',2],['dash',G.players.filter(p=>!p.dead).length>0?2:0],['hell',m.split?3:0]].filter(o=>o[0]!==m.lastPat);let sum=opts.reduce((a,o)=>a+o[1],0),r=Math.random()*sum;for(const o of opts){r-=o[1];if(r<=0){pat=o[0];break}}m.lastPat=pat}
  if(pat==='multi'){m.chain=2;m.st=99;pat='jump';bannerAll('연속 내려찍기!','계속 따라와요')}
  if(pat==='stab'){const a=Math.atan2(tg.y-m.y,tg.x-m.x),wt=D.warn*.9+.35,sid=(m.sid=(m.sid||0)+1);for(let i=1;i<=6;i++){const x=clamp(m.x+Math.cos(a)*1.05*M*i,M,WW-M),y=clamp(m.y+Math.sin(a)*1.05*M*i,M,WH-M);G.warns.push({x,y,r:1*M,t:wt,T:wt,dmg:Math.round(28*D.dmg*BX),k:'stab',sid})}m.face=a;m.stagT=wt+.35;setTimeout(()=>{if(G&&G.boss===m&&!m.dead)bAct(m,'Weapon',.9)},Math.max(0,(wt-.35)*1000));sfxAt('dash',m.x,m.y);return}
  if(pat==='hell'){const q=G.players.filter(p=>!p.dead).sort(()=>Math.random()-.5);const wt=D.warn+.4;for(let i=0;i<3;i++){const c=q[i%Math.max(1,q.length)];const x=clamp((c?c.x:m.x)+rnd(-1.5,1.5)*M,M,WW-M),y=clamp((c?c.y:m.y)+rnd(-1.5,1.5)*M,M,WH-M);G.warns.push({x,y,r:1.9*M,t:wt,T:wt,dmg:0,k:'hell0'});for(let j=1;j<=8;j++)G.warns.push({x,y,r:1.9*M,t:wt+j*.5,T:.5,dmg:Math.round(5*D.dmg*BX),k:'hellt'})}bAct(m,'Wave',1.2);m.stagT=.9;bannerAll('지옥불 장판!','불 위에 서 있지 마세요');sfxAt('boom',m.x,m.y);return}
  if(pat==='jump'){const wt=(chaining?.85:1)*D.warn*(m.rage?.85:1)+.25;G.warns.push({x:tg.x,y:tg.y,r:2.6*M,t:wt,T:wt,dmg:Math.round(30*D.dmg*BX)});m.air=wt;m.airT=wt;m.jx=m.x;m.jy=m.y;m.tx=tg.x;m.ty=tg.y;m.anim=.35;sfxAt('dash',m.x,m.y);return}
  
  if(pat==='rain'){const n=G.diff==='hard'?10:G.diff==='easy'?6:8;for(let i=0;i<n;i++){const q=G.players.filter(p=>!p.dead);const c=i<q.length?q[i]:null;const a=Math.random()*6.28,d=c?rnd(0,1.5)*M:rnd(1,8)*M,bx=c?c.x:m.x,by=c?c.y:m.y;const x=clamp(bx+Math.cos(a)*d,M,WW-M),y=clamp(by+Math.sin(a)*d,M,WH-M),wt=D.warn+.25+i*.06;G.warns.push({x,y,r:1.3*M,t:wt,T:wt,dmg:Math.round(16*D.dmg*BX),k:'rain'})}m.anim=.4;bAct(m,'Wave',1.2);bannerAll('불꽃 비!','작은 빨간 원을 피하세요');sfxAt('dash',m.x,m.y);return}
  if(pat==='dash'){const pool=G.players.filter(p=>!p.dead);const far=pool[Math.floor(Math.random()*pool.length)],fd=dist(m,far);const a=Math.atan2(far.y-m.y,far.x-m.x),L=Math.min(fd+3*M,16*M),st=1.15*M,n=Math.max(3,Math.ceil(L/st)),wt=D.warn*.75+.25;let x1=m.x,y1=m.y;for(let i=1;i<=n;i++){const x=clamp(m.x+Math.cos(a)*st*i,M,WW-M),y=clamp(m.y+Math.sin(a)*st*i,M,WH-M);x1=x;y1=y;G.warns.push({x,y,r:1.15*M,t:wt+i*.035,T:wt+i*.035,dmg:Math.round(24*D.dmg*BX),k:'dash'})}m.face=a;m.dash={x0:m.x,y0:m.y,x1,y1,t:-wt,T:n*.035+.05};m.anim=.5;setTimeout(()=>{if(G&&G.boss===m&&!m.dead)bAct(m,'Run',.6)},Math.max(0,wt*1000-100));bannerAll('돌진!','빨간 줄에서 벗어나세요');sfxAt('dash',m.x,m.y);return}
  if(pat==='wave'){const n=m.rage||G.diff==='hard'?3:2;for(let i=0;i<n;i++)G.bwaves.push({x:m.x,y:m.y,r:0,t:-i*.7,spd:5.5*M,hit:new Set(),dmg:Math.round(14*D.dmg*BX)});m.anim=.5;m.stagT=.6+n*.7;bAct(m,'Punch',1);skfx('taunt',m.x,m.y);sfxAt('boom',m.x,m.y);bannerAll('불꽃 고리!','링이 지나갈 때 피하세요');for(let i=0;i<n;i++)skfx('bwave',m.x,m.y,i*.7,5.5);return}}
 const sp=D.spd*(m.rage?1.25:1)*(m.bers?1.4:1)*M*(m.slowT>0?.6:1);
 if(bd>1.9*M)moveEnt(m,Math.cos(m.face)*sp*dt,Math.sin(m.face)*sp*dt,1.1*M);
 else if(m.cd<=0){m.cd=1.3;m.anim=.25;bAct(m,'Weapon',.7);hurt({isMon:true,x:m.x,y:m.y},tg,Math.round(14*D.dmg*(m.bers?2:1)))}
}
// 원거리 반격: 2m 넘게 떨어진(원거리) 공격자에서 때린 사람에게 불꽃탄 (사람마다 2.5초에 한 번)
function bossCounter(m,p){if(p.dead||dist(m,p)<2*M||dist(m,p)>7.5*M||p.rbT>G.t)return;const D=DIFF[G.diff];p.rbT=G.t+2.5;const a=Math.atan2(p.y-m.y,p.x-m.x),L=dist(m,p)+1.5*M,st=1.1*M,n=Math.ceil(L/st),wt=D.warn*.8+.25;
 for(let i=2;i<=n;i++){const x=clamp(m.x+Math.cos(a)*st*i,M,WW-M),y=clamp(m.y+Math.sin(a)*st*i,M,WH-M);G.warns.push({x,y,r:.85*M,t:wt+i*.03,T:wt+i*.03,dmg:Math.round(14*D.dmg*(m.bers?2:1)),k:'rain'})}
 ftxt(m.x,m.y-3.2*M,'반격!','#ff7a2e',true);if(!m.tok)bAct(m,'Wave',.6)}
function bossDie(m,p){
 m.dead=true;m.gone=true;scatter(m.x,m.y,12,'g',-1);sparks(m.x,m.y,'#ffc83a',40);ring(m.x,m.y,4*M);sfxAt('boom',m.x,m.y);shakeAll(.5);
 bannerAll(BOSSN+' 처치!','클리어!');setTimeout(()=>{if(G&&G.coop&&!G.over)coopEnd(true)},1800);G.clearT=G.t-CO_T.boss;
}
function coopEnd(win){
 if(G.over)return;G.win=win;endGame();
}
/* 봇: 일부러 서툴게 */
function coopBotThink(p){
 p.flee=false;p.atkT=null;p.mode='';p.rescue=null;
 if(p.lost>0){p.lost-=.5;return}
 if(Math.random()<.25){p.lost=rnd(1,3);const f=randFree();p.tgt={x:f.x,y:f.y};return}
 for(const w of G.warns)if(dist(p,w)<w.r+.5*M&&Math.random()<.35){p.flee=true;p.tgt={x:w.x,y:w.y};return}
 const down=G.players.find(q=>q.dead&&dist(p,q)<8*M);if(down&&Math.random()<.4){p.rescue=down;p.tgt=down;return}
 if(p.hp<maxHp(p)*.35){let bh=null,bhd=10*M;for(const h of G.heals){const d=dist(p,h);if(d<bhd){bhd=d;bh=h}}if(bh){p.tgt=bh;return}}
 let bm=null,bmd=1e9;for(const m of G.mons){if(m.dead)continue;let d=dist(p,m);if(isBoss(m))d*=.7;if(d<bmd){bmd=d;bm=m}}
 if(bm){p.tgt=bm;p.atkT=bm;return}
 let bj=null,bs=0;for(const j of G.jel){const d=dist(p,j);const s=1/(d/M+2);if(s>bs){bs=s;bj=j}}p.tgt=bj;
}
function coopRewards(rows){
 const D=DIFF[G.diff],team=G.players.reduce((a,p)=>a+p.bank,0);let gold,it=null;
 const its=[];if(G.win){gold=D.gold;for(let k=0;k<D.items;k++){if(invList().length<INV_MAX){const x=rollItem(D.tab);ACC.inv[x.id]=x;its.push(x);if(x.g>=3)rareAnn(x)}else gold+=200}it=its[0]||null}
 else gold=Math.round(D.gold*.2);
 const fast=!!(G.win&&G.clearT<D.enr);if(fast)gold=Math.round(gold*1.2);
 let cut=false;if(G.win){const dk=dayKey();if(!ACC.coopDay||ACC.coopDay.d!==dk)ACC.coopDay={d:dk,n:0};ACC.coopDay.n++;if(ACC.coopDay.n>COOP_FULL){gold=Math.round(gold*.5);cut=true}}
 gold=Math.round(gold*(1+(st(G.me,'gold')||0)/100)*(+LIVE.gold||1));ACC.gold+=gold;
 const R=ACC.rec;R.coop=R.coop||{};const c=R.coop[G.diff]=R.coop[G.diff]||{p:0,c:0,best:0};c.p++;if(G.win){c.c++;const t=Math.round(G.clearT||0);if(!c.best||t<c.best)c.best=t}
 return{gold,it,its,cut,fast,dayN:ACC.coopDay?ACC.coopDay.n:0};
}
const fmtT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
