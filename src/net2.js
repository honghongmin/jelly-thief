
/* ---------- 화면 전환 ---------- */
function mmsg(t){$('mmsg').textContent=t||''}

/* ---------- 행동 (방장이면 바로, 참가자면 방장에게 보냄) ---------- */
function act(k,i){
 const me=G&&G.me;if(!me||!running)return;
 if(MODE==='client'){
  if(k==='card'){if(!me.cards)return;sfx('card');CL.picked=CL.cardSig;me.cards=null;renderCards();CL.card={s:CL.card.s+1,i}}
  else CL.acts[k]=(CL.acts[k]||0)+1;
  sendInput(true);return}
 if(k[0]==='e'&&k.length===2){emote(me,+k[1]);return}
 if(k[0]==='q'){emote(me,100+(+k.slice(1)));return}
 if(k==='rv'){coopUseLife(me);return}
 if(k==='ab')useAbility(me);else if(k==='bank')startBank(me);
 else if(k==='i0')useItem(me,0);else if(k==='i1')useItem(me,1);else if(k==='card'){if(me.cards)sfx('card');pickCard(me,i)}
}
function procRemote(p){
 const r=p.rin;if(!r)return;const a=r.a||{},L=p.ra;
 const F={e0:()=>emote(p,0),e1:()=>emote(p,1),e2:()=>emote(p,2),e3:()=>emote(p,3),...Object.fromEntries(CHATF.map((_,j)=>['q'+j,()=>emote(p,100+j)])),rv:()=>coopUseLife(p),ab:()=>useAbility(p),bank:()=>startBank(p),i0:()=>useItem(p,0),i1:()=>useItem(p,1)};
 for(const k in F){const v=+a[k]||0;if(v>(L[k]||0)){L[k]=v;F[k]()}}
 const c=r.c;if(c&&+c.s>(L.c||0)){L.c=+c.s;if(p.cards)pickCard(p,+c.i||0)}
}

/* ---------- 방장 → 참가자: 게임 상태 ---------- */
function snap(){
 G.snapN=(G.snapN||0)+1;const full=G.snapN%10===1,S=v=>full?v:null;
 const r=Math.round,f1=v=>Math.round(Math.max(0,v)*10)/10;
 const P=G.players.map(p=>[p.id,r(p.x),r(p.y),Math.round(p.face*100)/100,Math.max(0,r(p.hp)),r(maxHp(p)),p.carry,p.bank,p.lv,p.xp,
  (p.dead?1:0)|(p.invisT>0?2:0)|(p.protT>0?4:0)|(p.stunT>0?8:0)|(p.shield?16:0)|(p.hitFlash>0?64:0)|((p.moving||p.dash)?128:0)|(p.slowT>0?256:0)|(p.confT>0?512:0)|(p.uT>0?1024:0)|(p.evadeT>0?2048:0)|((p.dash||p.stunT>0||p.bankT>0)?4096:0),
  S(p.ch),S(p.name),S(p.pid||''),S(p.kills),S(p.steals),S(Object.keys(p.sk).map(k=>[k,p.sk[k].lv,p.sk[k].g])),
  p.cards&&p.remote?[p.cardN,p.cards.map(c=>[c.id,c.g,c.b||0])]:0,S(p.cardRec||0),f1(p.cardT),p.items,f1(p.abCd),f1(p.ultCd),f1(p.bankT),f1(p.bankMax||1),f1(p.respT),r(speed(p)),f1(p.swingT),S(p.look||''),Math.round(p.dmgB||0),f1(p.revT||0),p.life||0,p.fz||0]);
 const J=G.jel.map(j=>[j.type==='n'?0:j.type==='g'?1:2,r(j.x),r(j.y)]),Js=JSON.stringify(J),jch=full||Js!==G.lastJ;G.lastJ=Js;
 return JSON.stringify({t:f1(G.t),n:G.snapN,d:G.dur,P,
  J:jch?J:undefined,
  Mo:G.mons.map(m=>[m.k,r(m.x),r(m.y),r(Math.max(0,m.hp)),m.max,(m.dead?1:0)|(m.hitT>0?2:0)|(m.anim>0?4:0),r(m.hx),f1(m.air||0),m.mini?1:0,m.col||0,f1(m.airT||0),m.k==='b'?(m.tok||''):0,m.k==='b'?Math.round((m.face||0)*100)/100:0,m.k==='b'?((m.rage?1:0)|(m.bers?2:0)):0]),CO:G.coop?[G.phase,f1(G.wipeT||0),G.diff]:0,Mp:full?G.mapId:undefined,Va:full?G.vaults.map(v=>[r(v.x),r(v.y)]):undefined,W:(G.warns||[]).map(w=>[r(w.x),r(w.y),r(w.r),f1(w.t),f1(w.T)]),
  Hl:G.heals.map(h=>[r(h.x),r(h.y),f1(h.t)]),Wl:(G.wells||[]).map(w=>[r(w.x),r(w.y),r(w.r),f1(w.t)]),Sh:(G.shots||[]).map(s=>[r(s.x),r(s.y),r(s.vx),r(s.vy),s.k]),Bx:G.boxes.map(b=>b.on?1:0),
  Dc:G.decoys.map(q=>[r(q.x),r(q.y),Math.round(q.face*100)/100,q.owner.name]),
  St:G.storm?[r(G.storm.x),r(G.storm.y),G.storm.r,G.storm.warn>0?1:0]:0,Bm:G.bombs.map(b=>[r(b.x),r(b.y),f1(b.t)]),Pw:G.players.filter(p=>p.powT>0||p.xpT>0).map(p=>[p.id,f1(p.powT),f1(p.xpT)]),L:G.leaderT>0?1:0,V:G.vaults.length,ev:G.ev});
}
/* ---------- 실시간 중계 서버 (Cloudflare) · 실패하면 Firebase로 ---------- */
// 한국 회선이 Cloudflare LA(LAX)로 연결돼 Firebase(싱가포르)보다 느려서 꺼 둠. 켜려면 주소를 넣으면 됨
const RELAY='';//'wss://hongr-relay.guguoil2.workers.dev/room/'
const RL={ws:null,ok:false,code:'',host:false,retry:0,tmr:null};
function rlOpen(code,host){rlClose();RL.code=code;RL.host=host;RL.retry=0;rlConnect()}
function rlConnect(){if(!RELAY||!NET||NET.code!==RL.code||typeof WebSocket==='undefined')return;let ws;try{ws=new WebSocket(RELAY+encodeURIComponent(RL.code)+'?role='+(RL.host?'host':'client')+'&pid='+encodeURIComponent(PID))}catch(e){return}RL.ws=ws;
 ws.onopen=()=>{if(RL.ws!==ws)return;RL.ok=true;RL.retry=0};
 ws.onmessage=e=>{if(RL.ws!==ws)return;const d=e.data;if(typeof d!=='string')return;if(RL.host){const i=d.indexOf('|');if(i<0)return;let o;try{o=JSON.parse(d.slice(i+1))}catch(x){return}rlInput(d.slice(0,i),o)}else if(MODE==='client')applySnap(d)};
 ws.onclose=()=>{if(RL.ws!==ws)return;RL.ok=false;RL.ws=null;if(NET&&NET.code===RL.code&&RL.retry<20){RL.retry++;RL.tmr=setTimeout(rlConnect,Math.min(8000,1000*RL.retry))}};
 ws.onerror=()=>{try{ws.close()}catch(e){}}}
function rlClose(){clearTimeout(RL.tmr);RL.code='';const w=RL.ws;RL.ws=null;RL.ok=false;if(w)try{w.close()}catch(e){}}
function rlSend(s){if(RL.ok&&RL.ws&&RL.ws.readyState===1){try{RL.ws.send(s);return true}catch(e){}}return false}
function rlInput(pid,o){if(!NET)return;NET.inputs[pid]=o;if(MODE==='host'&&G)for(const p of G.players)if(p.remote&&p.pid===pid&&o.g===G.gid){p.rin=o;p.rinRl=performance.now()}}
function sendSnap(){if(!NET)return;const s=snap(),now=performance.now(),viaRl=rlSend(s);
 const allRl=viaRl&&G.players.every(p=>!p.remote||p.bot||(p.rinRl&&now-p.rinRl<1500));
 if(!allRl||now-(G.fbAt||0)>1000){G.fbAt=now;Net.set(`rooms/${NET.code}/st`,s)}G.ev=[]}

/* ---------- 참가자: 상태 받기 ---------- */
function clientG(){return{t:0,dur:270,mult:1,players:[],jel:[],mons:[],decoys:[],fx:[],txt:[],feed:[],ev:[],
 boxes:BOXPOS.map(b=>({x:b[0]*M,y:b[1]*M,on:true})),vaults:[],storm:null,bombs:[],wells:[],shots:[],heals:[],leaderT:0,hudT:0,cam:{x:WW/2,y:WH/2},me:null}}
function applySnap(str){
 if(!str||MODE!=='client'||!G)return;let s;try{s=JSON.parse(str)}catch(e){return}
 if(s.n&&CL.lastN&&s.n<=CL.lastN&&CL.lastN-s.n<5000)return;if(s.n)CL.lastN=s.n;
 {const n0=performance.now();if(CL.snapAt){const di=n0-CL.snapAt;CL.iv=(CL.iv||110)*.8+Math.max(50,Math.min(400,di))*.2}CL.snapAt=n0}G.t=s.t;G.dur=s.d;G.leaderT=s.L?1:0;
 if(s.V>=3&&G.vaults.length<3)G.vaults.push({x:20*M,y:4*M});
 const seen=new Set();
 for(const a of s.P||[]){
  let p=G.players.find(q=>q.id===a[0]);
  if(!p){if(a[11]==null)continue;p=mkPlayer(a[0],a[12],a[11],true);p.x=a[1];p.y=a[2];G.players.push(p)}
  seen.add(p);const f=a[10];
  p.ax=p.x;p.ay=p.y;p.sx=a[1];p.sy=a[2];p.sface=a[3];p.hp=a[4];p.mh=a[5];p.carry=a[6];p.bank=a[7];p.lv=a[8];p.xp=a[9];
  p.dead=!!(f&1);p.invisT=f&2?1:0;p.protT=f&4?1:0;p.stunT=f&8?1:0;p.shield=!!(f&16);p.hitFlash=f&64?.1:0;p.smove=!!(f&128);p.slowT=f&256?1:0;p.confT=f&512?1:0;p.uT=f&1024?1:0;p.evadeT=f&2048?1:0;p.forced=!!(f&4096);p.sfz=a[32]||0;
  if(a[11]!=null){p.ch=a[11];p.name=a[12];p.pid=a[13];p.kills=a[14];p.steals=a[15];p.sk={};for(const k of a[16]||[])p.sk[k[0]]={lv:k[1],g:k[2]};p.cardRec=a[18];p.look=a[28]||''}
  p.cardsRaw=a[17];p.cardT=a[19];p.items=a[20]||[];p.abCd=a[21];p.ultCd=a[22];p.bankT=a[23];p.bankMax=a[24];p.respT=a[25];p.spd=a[26];if(!(p===G.me&&CL.predT>0))p.swingT=a[27];p.dmgB=a[29]||0;p.revT=a[30]||0;p.life=a[31]||0;
 }
 G.players=G.players.filter(p=>seen.has(p));
 if(!G.me){G.me=G.players.find(p=>p.pid===PID)||null;if(G.me){G.me.x=G.me.sx;G.me.y=G.me.sy;G.cam.x=G.me.x;G.cam.y=G.me.y;G.feedDirty=true}}
 const me=G.me;
 if(me){
  const raw=me.cardsRaw;
  if(!raw){if(me.cards){me.cards=null;renderCards()}CL.cardSig=0}
  else if(raw[0]!==CL.picked&&raw[0]!==CL.cardSig){me.cards=raw[1].map(c=>({id:c[0],g:c[1],b:c[2]||null}));CL.cardSig=raw[0];renderCards()}
 }
 if(s.J)G.jel=s.J.map(a=>({type:a[0]===0?'n':a[0]===1?'g':'b',x:a[1],y:a[2],t:((a[1]*13+a[2]*7)%60)/10,col:JCOL[(a[1]+a[2])%5]}));
 const om=G.mons;
 G.mons=(s.Mo||[]).map((a,i)=>{const o=om[i]&&om[i].k===a[0]&&om[i].hx===a[6]?om[i]:{x:a[1],y:a[2]};
  return Object.assign(o,{ax:o.x,ay:o.y,k:a[0],sx:a[1],sy:a[2],hp:a[3],max:a[4],dead:!!(a[5]&1),hitT:a[5]&2?.1:0,anim:a[5]&4?.1:0,hx:a[6],air:a[7]||0,mini:a[8]||0,col:a[9]||0,airT:a[10]||0,tok:a[11]||'',face:a[0]==='b'?a[12]:o.face,rage:!!(a[13]&1),bers:!!(a[13]&2)})});
 if(s.Mp!==undefined&&s.Mp!==MAPID){setMap(s.Mp);G.boxes=BOXPOS.map(b=>({x:b[0]*M,y:b[1]*M,on:true}))}G.mapId=MAPID;if(s.Va)G.vaults=s.Va.map(a=>({x:a[0],y:a[1]}));
 G.wells=(s.Wl||[]).map(a=>({x:a[0],y:a[1],r:a[2],t:a[3]}));G.shots=(s.Sh||[]).map(a=>({x:a[0],y:a[1],vx:a[2],vy:a[3],k:a[4]}));
 G.coop=!!s.CO;if(s.CO){G.phase=s.CO[0];G.wipeT=s.CO[1];G.diff=s.CO[2];G.vaults=[]}G.warns=(s.W||[]).map(a=>({x:a[0],y:a[1],r:a[2],t:a[3],T:a[4]}));
 G.heals=(s.Hl||[]).map(a=>({x:a[0],y:a[1],t:a[2]}));
 (s.Bx||[]).forEach((v,i)=>{if(G.boxes[i])G.boxes[i].on=!!v});
 G.decoys=(s.Dc||[]).map(a=>({x:a[0],y:a[1],face:a[2],owner:{name:a[3]}}));
 G.storm=s.St?{x:s.St[0],y:s.St[1],r:s.St[2],warn:s.St[3]?1:0}:null;
 G.bombs=(s.Bm||[]).map(a=>({x:a[0],y:a[1],t:a[2]}));for(const p of G.players){const w=(s.Pw||[]).find(a=>a[0]===p.id);p.powT=w?w[1]:0;p.xpT=w?w[2]:0}
 for(const e of s.ev||[])playEv(e);
}
function playEv(e){
 const mid=G.me?G.me.id:-9;
 switch(e[0]){
  case't':ftxt(e[1],e[2],e[3],e[4],!!e[5],false);break;
  case'X':(G.skq=G.skq||[]).push([e[1],e[2],e[3],e[4],e[5]]);if(G.skq.length>60)G.skq.shift();break;
  case'T':if(e[1]===mid)ftxt(e[2],e[3],e[4],e[5],!!e[6],false);break;
  case's':sparks(e[1],e[2],e[3],e[4],false);break;
  case'r':ring(e[1],e[2],e[3],false);break;
  case'b':if(e[1]===-1||e[1]===mid)banner(e[2],e[3]);break;
  case'f':feed(e[1],false);break;
  case'F':if(e[1]===mid)feed(e[2],false);break;
  case'S':if(e[1]==='hit'&&CL.hitPA&&performance.now()-CL.hitPA<350){CL.hitPA=0;break}if(G.me&&Math.hypot(G.me.x-e[2],G.me.y-e[3])<11*M)sfx(e[1]);break;
  case'Z':if(e[1]===mid)sfx(e[2]);break;
  case'E':{const p=G.players.find(q=>q.id===e[1]);if(p){p.emo={e:e[2],until:performance.now()/1000+(e[2]>=100?3:2.2)};if(e[2]>=100&&p!==G.me)chatFeed(p,e[2])}}break;
  case'K':if(e[1]===mid)SHAKE=Math.max(SHAKE,e[2]);break;
 }
}
function clientTick(dt){
 const me=G.me,nw=performance.now(),u=Math.min(1,Math.max(0,(nw-(CL.snapAt||0))/(CL.iv||110))),el=Math.min(.12,Math.max(0,(nw-(CL.snapAt||0))/1000)),ivs=(CL.iv||110)/1000;const ip=e=>{if(e.ax===undefined||Math.hypot(e.sx-e.ax,e.sy-e.ay)>3*M){e.x=e.sx;e.y=e.sy;e.evx=e.evy=0;e.lsx=e.sx;e.lsy=e.sy;e.sid=CL.snapAt;return}
  if(e.sid!==CL.snapAt){let vx=0,vy=0;if(e.lsx!==undefined){const dx=e.sx-e.lsx,dy=e.sy-e.lsy;if(Math.hypot(dx,dy)<2*M){vx=dx/ivs;vy=dy/ivs;const sp=Math.hypot(vx,vy);if(sp>14*M){vx*=14*M/sp;vy*=14*M/sp}}}e.evx=vx;e.evy=vy;e.lsx=e.sx;e.lsy=e.sy;e.sid=CL.snapAt}
  const tx=e.sx+(e.evx||0)*el,ty=e.sy+(e.evy||0)*el;e.x=e.ax+(tx-e.ax)*u;e.y=e.ay+(ty-e.ay)*u};
 for(const p of G.players){
  if(p===me||p.sx===undefined)continue;
  if(p.dead)p.x=p.sx,p.y=p.sy;else ip(p);
  p.face=p.sface;p.moving=p.smove;p.swingT-=dt;p.hitFlash-=dt;
 }
 for(const m of G.mons){if(m.sx===undefined)continue;if(m.dead){m.x=m.sx;m.y=m.sy}else ip(m);m.hitT-=dt;m.anim-=dt}
 for(const h of G.heals)h.t-=dt;for(const b of G.bombs)b.t-=dt;for(const s of G.shots||[]){s.x+=s.vx*dt;s.y+=s.vy*dt}for(const w of G.warns||[])w.t-=dt;if(G.me){G.me.powT-=dt;G.me.xpT-=dt}
 if(me){
  let mx=inp.x+inp.kx,my=inp.y+inp.ky;const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
  const can=!me.dead&&!me.stunT&&!(me.bankT>0)&&!me.forced,mv=can&&l>.12;
  if(me.confT>0){mx=-mx;my=-my}
  if(mv){me.face=Math.atan2(my,mx);const sp=(me.spd||5*M)*dt;moveEnt(me,mx*sp,my*sp)}else if(!(CL.predT>.4))me.face=me.sface;
  const d=Math.hypot(me.sx-me.x,me.sy-me.y);
  if(me.dead||me.forced){if(d>2.5*M){me.x=me.sx;me.y=me.sy}else{me.x+=(me.sx-me.x)*.35;me.y+=(me.sy-me.y)*.35}CL.fz=me.sfz}
  else if(CL.fz!==me.sfz){me.x=me.sx;me.y=me.sy;CL.fz=me.sfz}else if(d>6*M){me.x=me.sx;me.y=me.sy}
  me.moving=mv;me.swingT-=dt;CL.atkCd=(CL.atkCd||0)-dt;CL.predT=(CL.predT||0)-dt;
  if(inp.atk&&!me.dead&&!me.stunT&&!(me.bankT>0)&&!me.forced&&CL.atkCd<=0){const rng=atkRange(me);let tg=null,bd=1e9;for(const q of enemiesOf(me)){if(q.protT>0||q.invisT>0)continue;const dd=dist(me,q);if(dd<rng&&dd<bd){bd=dd;tg=q}}for(const m of G.mons){if(m.dead||m.air>0)continue;const dd=dist(me,m);if(dd<rng+(m.k==='e'?.4*M:isBoss(m)?1*M:0)&&dd<bd){bd=dd;tg=m}}
   if(tg){CL.atkCd=atkCdOf(me);CL.predT=.7;me.swingT=.22;me.face=Math.atan2(tg.y-me.y,tg.x-me.x);if(!RANGED[me.ch]){if(G.mons.includes(tg))tg.hitT=.12;else tg.hitFlash=.12;sparks(tg.x,tg.y-.3*M,'#fff6c8',6);sfx('hit');CL.hitPA=performance.now()}}}me.hitFlash-=dt;me.abCd-=dt;me.ultCd-=dt;me.cardT-=dt;me.respT-=dt;if(me.bankT>0)me.bankT-=dt;
 }
 for(const f of G.fx){f.t-=dt;if(!f.ring){f.x+=f.vx*dt;f.y+=f.vy*dt}}G.fx=G.fx.filter(f=>f.t>0);
 for(const t of G.txt){t.t-=dt;t.y-=40*dt}G.txt=G.txt.filter(t=>t.t>0);
 for(const f of G.feed)f.t-=dt;const fl=G.feed.length;G.feed=G.feed.filter(f=>f.t>0);if(fl!==G.feed.length)G.feedDirty=true;
 if(me){let tx=me.x,ty=me.y;const hw=VW/2/S,hh=VH/2/S;tx=WW>2*hw?clamp(tx,hw-M,WW-hw+M):WW/2;ty=WH>2*hh?clamp(ty,hh-M,WH-hh+M):WH/2;G.cam.x+=(tx-G.cam.x)*Math.min(1,dt*8);G.cam.y+=(ty-G.cam.y)*Math.min(1,dt*8)}
 if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').style.opacity=0}
 if(CL.snapAt&&performance.now()-CL.snapAt>5000&&bannerT<=0)banner('방장 연결 기다리는 중…','방장 화면이 꺼져 있으면 멈춰요');
 sendInput(false);
}
function sendInput(force){
 if(!NET)return;const now=performance.now(),q=v=>Math.round(v*10)/10;
 let mx=inp.x+inp.kx,my=inp.y+inp.ky;const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
 const me=G&&G.me,o={g:CL.gid,x:q(mx),y:q(my),atk:inp.atk?1:0,a:CL.acts,c:CL.card};if(me&&CL.fz!==undefined){o.px=Math.round(me.x);o.py=Math.round(me.y);o.fz=CL.fz}if(RL.ok&&!RL.host){if(!force&&now-(CL.rlAt||0)<60)return;CL.rlAt=now;o.rl=1;if(rlSend(JSON.stringify(o))){if(now-(CL.fullAt||0)>1000){CL.fullAt=now;CL.lastSend=now;CL.lastObj=null;Net.set(`rooms/${NET.code}/in/${PID}`,o)}return}}
 if(!force&&now-CL.lastSend<50)return;
 const L=CL.lastObj,full=force||!L||L.g!==o.g||now-(CL.fullAt||0)>3000,df={};if(!full)for(const k in o){if(JSON.stringify(o[k])!==JSON.stringify(L[k]))df[k]=o[k]}
 if(!full&&!Object.keys(df).length)return;
 CL.lastSend=now;CL.lastObj=JSON.parse(JSON.stringify(o));const path=`rooms/${NET.code}/in/${PID}`;if(full){CL.fullAt=now;Net.set(path,o)}else Net.update(path,df);
}
function mkClientLoop(lg){const f=ts=>{
 if(!running||G!==lg||MODE!=='client')return;
 const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 clientTick(dt);render();G.hudT-=dt;if(G.hudT<=0){G.hudT=.08;updHud()}
 requestAnimationFrame(f)};return f}

/* ---------- 파이어베이스 ---------- */
const FBV='https://www.gstatic.com/firebasejs/10.12.2/';
const Net={db:null,
 r(p){return this.db.ref(p)},
 set(p,v){return this.r(p).set(v).catch(netErr)},
 update(p,v){return this.r(p).update(v).catch(netErr)},
 remove(p){return this.r(p).remove().catch(netErr)},
 get(p){return this.r(p).once('value').then(s=>s.val())},
 on(p,fn){const ref=this.r(p),h=s=>fn(s.val());ref.on('value',h,netErr);return()=>ref.off('value',h)}};
function netErr(e){console.warn(e);const t='서버 오류: '+(e&&e.message||e);mmsg(t);if(running)banner('서버 오류','잠시 후 다시 해 주세요')}
const FB0={apiKey:"AIzaSyAc5jGj-q_uJxJgrnA4R2tLhFNxK_Xyy68",authDomain:"jelly-thief.firebaseapp.com",databaseURL:"https://jelly-thief-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"jelly-thief",appId:"1:183247009150:web:5e22ef6fccd3e483a1ef2f"};
function getFb(){return FB0}
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('파이어베이스를 불러오지 못했어요'));document.head.append(s)})}
let netP=null;
function netReady(){
 if(Net.db)return Promise.resolve();
 if(window.__FAKE_NET){Net.db=window.__FAKE_NET;return Promise.resolve()}
 const c=getFb();if(!c)return Promise.reject(new Error('nocfg'));
 if(!netP)netP=loadScript(FBV+'firebase-app-compat.js').then(()=>Promise.all([loadScript(FBV+'firebase-database-compat.js'),loadScript(FBV+'firebase-auth-compat.js').catch(()=>{})])).then(()=>{if(!firebase.apps.length)firebase.initializeApp(c);Net.db=firebase.database();if(!firebase.auth)return;const a=firebase.auth();if(a.currentUser)return;return Promise.race([new Promise(r=>{const u=a.onAuthStateChanged(x=>{if(x){u();r()}})}).then(()=>{}),a.signInAnonymously().then(()=>{}),new Promise(r=>setTimeout(r,5000))]).catch(e=>console.warn('auth',e))});
 return netP.catch(e=>{netP=null;throw e});
}
function shareLink(code){return location.origin+location.pathname+(code?'#r='+code:'')}
function copyTxt(t,b){const o=b.textContent,done=()=>{b.textContent='복사됨!';setTimeout(()=>b.textContent=o,1500)};
 const fb=()=>{const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();try{document.execCommand('copy');done()}catch(e){}x.remove()};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fb);else fb()}
/* ---------- 방 ---------- */
function genCode(){const A='ABCDEFGHJKMNPQRSTUVWXYZ';let s='';for(let i=0;i<4;i++)s+=A[Math.floor(Math.random()*A.length)];return s}
function myName(){return (ACC&&ACC.name)||NICK||'나'}
function myPl(){return{gs:gearScore(Object.values(eqItems())),pub:myPub(),name:myName(),ch:cfg.ch,on:true,at:Date.now(),rst:myRaw(),look:myLook(),uid:LS.get('jelly_uid')||''}}
function needNet(e){mmsg('연결 실패: '+(e&&e.message||e))}
let busy=false;
async function createRoom(){
 if(busy)return;busy=true;mmsg('연결 중…');
 try{await netReady();
  let code=genCode();for(let i=0;i<5;i++){const m=await Net.get(`rooms/${code}/meta`);if(!m||m.status==='closed')break;code=genCode()}
  const name=myName();
  await Net.set(`rooms/${code}`,{meta:{host:PID,status:'lobby',n:cfg.n,dur:cfg.dur,em:cfg.em,mode:cfg.mode,diff:cfg.diff,at:Date.now()},players:{[PID]:myPl()}});
  Net.r(`rooms/${code}/meta`).onDisconnect().update({status:'closed'});
  if(cfg.mode==='coop'&&cfg.n>4)cfg.n=4;if(cfg.mode!=='coop'&&cfg.n<2)cfg.n=2;
  await Net.set(`lobby/${code}`,{host:name,ch:cfg.ch,cnt:1,n:cfg.n,st:'lobby',mode:cfg.mode,at:Date.now()});
  Net.r(`lobby/${code}`).onDisconnect().remove();
  mmsg('');stopRoomList();enterLobby(code,true);
 }catch(e){needNet(e)}finally{busy=false}
}
async function joinRoom(c0){
 if(busy)return;const code=(typeof c0==='string'?c0:$('code').value).trim().toUpperCase();if(code.length!==4){mmsg('방 코드 4자리를 입력하세요');return}
 busy=true;mmsg('연결 중…');
 try{await netReady();
  const m=await Net.get(`rooms/${code}/meta`);
  if(!m||m.status==='closed'){mmsg('그런 방이 없어요. 코드를 확인해 주세요');return}
  if(m.status!=='lobby'){mmsg('이미 게임 중이에요. 끝나면 다시 참가해 주세요');return}
  const pl=await Net.get(`rooms/${code}/players`)||{};
  if(Object.entries(pl).filter(([k,p])=>p&&p.on!==false&&k!==PID).length>=(m.mode==='coop'?4:8)){mmsg(m.mode==='coop'?'방이 꽉 찼어요 (협동은 최대 4명)':'방이 꽉 찼어요 (최대 8명)');return}
  const name=myName();
  await Net.set(`rooms/${code}/players/${PID}`,myPl());
  Net.r(`rooms/${code}/players/${PID}`).onDisconnect().update({on:false});
  mmsg('');stopRoomList();enterLobby(code,false);
 }catch(e){needNet(e)}finally{busy=false}
}
function netOn(p,fn){NET.unsubs.push(Net.on(p,fn))}
function enterLobby(code,host){
 NET={code,host,unsubs:[],players:{},meta:null,inputs:{}};
 netOn(`rooms/${code}/players`,v=>{if(!NET)return;NET.players=v||{};renderLobby();if(MODE==='host'&&G&&running)checkDrops()});
 netOn(`rooms/${code}/meta`,onMeta);
 $('llog').textContent='';netOn(`rooms/${code}/chat`,v=>{const box=$('llog');box.textContent='';const ls=Object.values(v||{}).sort((a,b)=>a.at-b.at).slice(-8);for(const m of ls){if(!CHATF[m.i])continue;const d=document.createElement('div');d.textContent=`${m.n}: ${CHATF[m.i]}`;box.append(d)}box.scrollTop=1e6;if(ls.length&&ls[ls.length-1].at>Date.now()-3000&&ls[ls.length-1].p!==PID)sfx('card')});
 rlOpen(code,host);NET.unsubs.push(rlClose);
 if(host)netOn(`rooms/${code}/in`,v=>{if(!NET)return;const now=performance.now();for(const k in (v||{}))if(!(MODE==='host'&&G&&G.players.some(p=>p.pid===k&&p.rinRl&&now-p.rinRl<1500)))NET.inputs[k]=v[k];if(MODE==='host'&&G)for(const p of G.players)if(p.remote&&!(p.rinRl&&now-p.rinRl<1500)){const r=v&&v[p.pid];if(r&&r.g===G.gid)p.rin=r}});
 else netOn(`rooms/${code}/st`,s=>{if(MODE==='client')applySnap(s)});
 showLobby();presence();
}
function humans(){return Object.entries(NET.players||{}).filter(([k,p])=>p&&p.on!==false).sort((a,b)=>(a[1].at||0)-(b[1].at||0))}
function showLobby(){$('lcode').textContent=NET.code;renderLobby();showScreen('lobby')}
function renderLobby(){
 if(!NET)return;const hs=humans(),box=$('lplayers'),m=NET.meta;box.textContent='';
 hs.forEach(([k,p])=>{const d=document.createElement('div');d.className='lp'+(k===PID?' me':'');
  const c=document.createElement('img');c.alt='';c.src=charIcon(CHARS[p.ch]?p.ch:'fox',p.look||'');
  const n=document.createElement('span');n.textContent=p.name+(m&&k===m.host?' · 방장':'')+(p.gs?` · ⚔${p.gs}`:'');d.append(c,n);
  if(k!==PID&&p.pub&&p.pub!==myPub()&&!ACC.friends[p.pub]){const b=document.createElement('button');b.className='addf';b.textContent='친구 추가';b.addEventListener('click',()=>{sendReq(p.pub);b.textContent='신청함';b.disabled=true});d.append(b)}
  box.append(d)});
 if(NET.host&&cfg.n<hs.length){cfg.n=hs.length;Net.update(`rooms/${NET.code}/meta`,{n:cfg.n})}
 if(NET.host&&NET.lcnt!==hs.length+'/'+cfg.n){NET.lcnt=hs.length+'/'+cfg.n;Net.update(`lobby/${NET.code}`,{cnt:hs.length,n:Math.max(cfg.n,hs.length)})}
 const total=Math.max(m?m.n:cfg.n,hs.length),bots=total-hs.length;
 const mmode=(m&&m.mode)||cfg.mode,mdiff=(m&&m.diff)||cfg.diff;
 $('linfo').textContent=mmode==='coop'?`${hs.length}명 접속 · 전체 ${total}명 · 협동 보스전 · ${DIFF[mdiff].n} (보상: ${DIFF[mdiff].rw}) · 장비 ${((m&&m.em)||cfg.em)==='unl'?'무제한':'기본'}`:`${hs.length}명 접속 · 전체 ${total}명 · ${(m?m.dur:cfg.dur)===150?'2분 30초':'4분 30초'} · 장비 ${((m&&m.em)||cfg.em)==='unl'?'무제한':'기본'}`;
 $('ldurw').hidden=mmode==='coop';$('lemw').hidden=mmode==='coop';$('ldiffw').hidden=false;
 $('lmode').querySelectorAll('.pill').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===cfg.mode));$('ldiff').querySelectorAll('.pill').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===cfg.diff));
 $('lbots').textContent=bots>0?`빈자리 ${bots}개는 봇이 채워요`:'봇 없이 사람끼리!';
 $('lhost').hidden=!NET.host;$('lwait').hidden=NET.host;
 $('lcnt').querySelectorAll('.pill').forEach(b=>{const v=+b.dataset.v,off=v<hs.length||(cfg.mode==='coop'?v>4:v<2);b.disabled=off;b.style.opacity=off?.35:1;b.setAttribute('aria-pressed',v===cfg.n)});
 $('ldur').querySelectorAll('.pill').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===cfg.dur));
 $('lem').querySelectorAll('.pill').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===cfg.em));
 $('lchars').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===cfg.ch));$('lchinfo').textContent=chText(cfg.ch,mmode);
}
function onMeta(m){
 if(!NET)return;NET.meta=m;
 if(!m){if(!NET.host)leaveRoom('방이 없어졌어요');return}
 if(!NET.host){
  if(m.status==='closed'){leaveRoom('방장이 방을 닫았어요');return}
  if(m.status==='play'&&m.gid&&!(MODE==='client'&&CL.gid===m.gid))startClient(m.gid);
  else if(m.status==='end'&&MODE==='client'&&running){running=false;let rows=[];try{rows=JSON.parse(m.res||'[]')}catch(e){}try{COOPRES=m.cres?JSON.parse(m.cres):null}catch(e){COOPRES=null}try{TITLES=m.ttl?JSON.parse(m.ttl):null}catch(e){TITLES=null}showEnd(rows)}
  else if(m.status==='lobby'&&MODE==='client'){running=false;MODE='solo';G=null;showLobby()}
 }
 renderLobby();
}
function startHost(){
 const hs=humans();if(!hs.length)return;MODE='host';
 newGame(hs.map(([k,p])=>({pid:k,name:p.name,ch:CHARS[p.ch]?p.ch:'fox',local:k===PID,st:modeStats(p.rst||{},emEff()),look:p.look||''})));tkGameStart();
 G.gid=Math.random().toString(36).slice(2,8);
 const c=NET.code;Net.remove(`rooms/${c}/in`);Net.remove(`rooms/${c}/st`);
 Net.update(`lobby/${c}`,{st:'play'});
 Net.update(`rooms/${c}/meta`,{status:'play',gid:G.gid,n:Math.max(cfg.n,hs.length),dur:cfg.dur,em:cfg.em,mode:cfg.mode,diff:cfg.diff,res:null,cres:null});
 beginRun();
}
function checkDrops(){for(const p of G.players)if(p.remote){const pl=NET.players[p.pid];if(!pl||pl.on===false){p.remote=false;p.bot=true;feed(`${p.name} 연결 끊김 · 봇이 대신 해요`)}}}
function startClient(gid){
 MODE='client';G=clientG();Object.assign(CL,{acts:{},card:{s:0,i:0},picked:0,cardSig:0,lastSend:0,lastIn:'',gid,snapAt:0,lastObj:null,fullAt:0,fz:undefined,iv:110,atkCd:0,predT:0,lastN:0,rlAt:0});
 tkGameStart();showScreen('hud');$('cards').hidden=true;G.feedDirty=true;running=true;last=performance.now();
 Net.get(`rooms/${NET.code}/st`).then(s=>{if(MODE==='client'&&s)applySnap(s)}).catch(()=>{});
 bgmStart();requestAnimationFrame(mkClientLoop(G));
}
function leaveRoom(msg){try{tkRefund()}catch(e){}
 running=false;bgmStop();
 if(NET){const c=NET.code,host=NET.host;NET.unsubs.forEach(u=>{try{u()}catch(e){}});
  if(host){Net.r(`rooms/${c}/meta`).onDisconnect().cancel();Net.r(`lobby/${c}`).onDisconnect().cancel();Net.remove(`lobby/${c}`);Net.update(`rooms/${c}/meta`,{status:'closed'}).then(()=>Net.remove(`rooms/${c}`))}
  else{Net.r(`rooms/${c}/players/${PID}`).onDisconnect().cancel();Net.update(`rooms/${c}/players/${PID}`,{on:false})}}
 NET=null;MODE='solo';G=null;presence({room:null});openRooms();mmsg(msg);
}
$('mkroom').addEventListener('click',createRoom);
$('join').addEventListener('click',()=>joinRoom());
$('code').addEventListener('keydown',e=>{if(e.key==='Enter')joinRoom()});
$('lstart').addEventListener('click',()=>{if(NET&&NET.host)startHost()});
$('lleave').addEventListener('click',()=>leaveRoom(''));
$('linvite').addEventListener('click',e=>{if(NET)copyTxt(shareLink(NET.code),e.currentTarget)});
$('again').addEventListener('click',()=>{
 if(!NET){menuRefresh();showScreen('menu');return}
 if(NET.host){Net.update(`lobby/${NET.code}`,{st:'lobby'});MODE='solo';G=null;running=false;Net.remove(`rooms/${NET.code}/st`);Net.update(`rooms/${NET.code}/meta`,{status:'lobby',res:null,gid:null})}
 else{MODE='solo';G=null;running=false}
 showLobby();
});
{
 const mk=(box,vals,key,lab)=>vals.forEach(v=>{const b=document.createElement('button');b.className='pill';b.dataset.v=v;b.textContent=lab(v);
  b.addEventListener('click',()=>{if(!NET||!NET.host||b.disabled)return;cfg[key]=v;const up={[key]:v};
   if(key==='mode'){const hn=humans().length;if(v==='coop'&&cfg.n>4){cfg.n=Math.max(4,hn);up.n=cfg.n}if(v==='vs'&&cfg.n<2){cfg.n=2;up.n=2}Net.update(`lobby/${NET.code}`,{mode:v})}
   Net.update(`rooms/${NET.code}/meta`,up);renderLobby()});$(box).append(b)});
 mk('lcnt',[1,2,3,4,5,6,7,8],'n',v=>v+'명');mk('lmode',['vs','coop'],'mode',v=>v==='coop'?'협동 보스전':'대결');mk('ldiff',['easy','normal','hard'],'diff',v=>DIFF[v].n);mk('lem',['basic','unl'],'em',v=>v==='unl'?'무제한':'기본 (완만한 한도)');mk('ldur',[270],'dur',v=>'4분 30초');
 CH_IDS.forEach(id=>{const b=document.createElement('button');b.dataset.v=id;const c=document.createElement('img');c.alt='';c.dataset.ch=id;
  const n=document.createElement('span');n.textContent=CHARS[id].name;b.append(c,n);
  b.addEventListener('click',()=>{cfg.ch=id;if(ACC){ACC.ch=id;accSave()}if(NET)Net.update(`rooms/${NET.code}/players/${PID}`,{ch:id,rst:myRaw(),look:myLook(),gs:gearScore(Object.values(eqItems()))});renderLobby()});$('lchars').append(b)});
 const h=location.hash.slice(1);
 if(h){const q=new URLSearchParams(h),c=q.get('c'),r=q.get('r');
  if(r)INVITE=r.toUpperCase().slice(0,4);
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
}

/* ---------- 방 목록 ---------- */
let INVITE='',roomUnsub=null;
function stopRoomList(){if(roomUnsub){try{roomUnsub()}catch(e){}roomUnsub=null}}
function openRooms(){
 showScreen('rooms');renderRooms(null);
 netReady().then(()=>{stopRoomList();if(!$('rooms').hidden)roomUnsub=Net.on('lobby',renderRooms)}).catch(e=>{$('rlist').textContent='';mmsg('연결 실패: '+(e&&e.message||e))});
 if(INVITE){const c=INVITE;INVITE='';mmsg(`초대받은 방 ${c}에 들어가는 중…`);joinRoom(c)}
}
function renderRooms(v){
 const box=$('rlist');box.textContent='';
 if(v===null){const p=document.createElement('p');p.textContent='방 목록 불러오는 중…';box.append(p);return}
 const now=Date.now(),list=Object.entries(v||{}).filter(([k,r])=>r&&now-(r.at||0)<6*3600e3).sort((a,b)=>(a[1].st==='play')-(b[1].st==='play')||(b[1].at||0)-(a[1].at||0));
 if(!list.length){const p=document.createElement('p');p.textContent='열린 방이 없어요. 방을 만들어 친구를 불러 보세요!';box.append(p);return}
 for(const[code,r]of list){const b=document.createElement('button');b.className='room';
  const im=document.createElement('img');im.alt='';im.width=44;im.height=44;im.src=charIcon(CHARS[r.ch]?r.ch:'fox','');
  const t=document.createElement('b');t.textContent=`${r.host||'친구'}의 방`;
  const s=document.createElement('small');s.textContent=(r.mode==='coop'?'협동 · ':'대결 · ')+(r.st==='play'?'게임 중':`${r.cnt||1}명 / ${r.n||r.cnt||1}명`);
  const c=document.createElement('span');c.className='rc';c.textContent=code;
  b.append(im,t,s,c);if(r.st==='play')b.disabled=true;
  b.addEventListener('click',()=>joinRoom(code));box.append(b)}
}
$('rback').addEventListener('click',()=>{stopRoomList();mmsg('');menuRefresh();showScreen('menu')});
$('rrefresh').addEventListener('click',()=>{stopRoomList();openRooms()});
$('code').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase()});

(function(){const sel=$('lsel');for(const s of CHATS.lobby){const o=document.createElement('option');o.value=CHATF.indexOf(s);o.textContent=s;sel.append(o)}})();
let lchatT=0;$('lsend').addEventListener('click',()=>{if(!NET)return;const n=Date.now();if(n-lchatT<1500)return;lchatT=n;const i=+$('lsel').value;
 Net.r(`rooms/${NET.code}/chat/${n.toString(36)+PID.slice(0,3)}`).set({n:myName(),i,p:PID,at:n}).catch(()=>{});
 Net.get(`rooms/${NET.code}/chat`).then(v=>{const ks=Object.keys(v||{}).sort();if(ks.length>20)ks.slice(0,ks.length-20).forEach(k=>Net.r(`rooms/${NET.code}/chat/${k}`).remove().catch(()=>{}))}).catch(()=>{})});

$('minv').addEventListener('click',async e=>{sfx('click');const url=shareLink(''),t=`🎮 홍알 같이 하자! 젤리 뺏고 보스 잡는 게임이야\n${url}`,b=e.currentTarget;
 if(navigator.share){try{await navigator.share({title:'홍알 HONG-R',text:'🎮 홍알 같이 하자! 젤리 뺏고 보스 잡는 게임이야',url});return}catch(err){if(err&&err.name==='AbortError')return}}
 const lbl=b.lastChild;const o=lbl.textContent;const done=()=>{lbl.textContent='복사됨!';setTimeout(()=>lbl.textContent=o,1500)};
 try{await navigator.clipboard.writeText(t);done()}catch(err){const ta=document.createElement('textarea');ta.value=t;document.body.append(ta);ta.select();try{document.execCommand('copy');done()}catch(e2){}ta.remove()}});
