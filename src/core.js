/* ===== 공통 ===== */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),r1=v=>Math.round(v*10)/10;
const gnum=v=>Number(Math.round(v)).toLocaleString('ko-KR');
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const cv=$('cv'),ctx=cv.getContext('2d');
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};
const M=40,WW=40*M,WH=30*M,R=.45*M;
let DPR=1,VW=0,VH=0,S=1;
function resize(){DPR=Math.min(2,devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);S=clamp(Math.min(VW,VH)/420,.8,1.3)}
addEventListener('resize',resize);resize();

/* ===== 캐릭터·스킬 ===== */
const CHARS={
 fox:{name:'도적',role:'약탈',col:'#f5893a',ab:'연막',abCd:8,ult:'대도둑',desc:'아주 빠른 연타 (0.5초) · 때리면 젤리를 바로 훔쳐요 · 회피율 8%'},
 turtle:{name:'기사',role:'탱커',col:'#86d46e',ab:'방패 돌진',abCd:8,ult:'요새',desc:'체력 +30% · 정면 피해 20% 감소'},
 rabbit:{name:'레인저',role:'원거리',col:'#fff3e8',ab:'구르기 사격',abCd:8,ult:'번개',desc:'활로 멀리서 공격 (5m) · 체력 -10% · 쏠 때 0.6초간 이동속도 -50%'},
 pig:{name:'야만전사',role:'파이터',col:'#ffa6bb',ab:'돌격',abCd:8,ult:'폭식왕',desc:'빠른 공격 (0.7초) · 돌격하며 큰 피해 · 이동속도 +8%'},
 octo:{name:'마법사',role:'원거리 견제',col:'#c77dff',ab:'순간이동',abCd:8,ult:'소용돌이',desc:'마법 구슬로 범위 공격 (5m) · 체력 -10%'},
 duck:{name:'힐러',role:'회복',col:'#7dffb0',ab:'회복의 샘',abCd:12,ult:'',desc:'빛 구슬로 멀리서 공격 (6m, 평타의 70%) · 회복의 샘 (협동에선 동료도 회복)'}
};
const CH_IDS=Object.keys(CHARS);
const GRADES=[{n:'일반',m:1,c:'#9a9aa8',p:.4},{n:'레어',m:1.3,c:'#3d8fe6',p:.33},{n:'에픽',m:1.7,c:'#9b55e8',p:.2},{n:'유니크',m:2.3,c:'#e8a400',p:.05},{n:'레전드',m:3,c:'#ff4d2e',p:.02}];
const CBON={atk:[8,v=>`공격력 +${v}%`],hp:[15,v=>`체력 +${v}`],cd:[8,v=>`쿨타임 -${v}%`]},SKCAP={bankt:.5,droprd:60,tpouch:90,osuck:90};
const SK={
 spd:{n:'날쌘 발',b:5,d:v=>`이동속도 +${r1(v)}%`},
 atkcd:{n:'연타',b:6,d:v=>`공격 쿨타임 -${r1(v)}%`},
 patk:{n:'힘',b:4,d:v=>`공격력 +${r1(v)}%`},
 hp:{n:'튼튼한 몸',b:10,d:v=>`최대 체력 +${Math.round(v)}`},
 leech:{n:'흡혈',b:1,d:v=>`때릴 때마다 체력 +${r1(v)}`},
 mag:{n:'젤리 자석',b:30,d:v=>`젤리 줍는 범위 +${Math.round(v)}%`},
 bankt:{m:'vs',n:'빠른 보관',b:0.12,d:v=>`금고 보관 시간 -${r1(Math.min(.5,v))}초`},
 droprd:{m:'vs',n:'단단한 주머니',b:12,d:v=>`맞을 때 흘리는 젤리 -${Math.round(Math.min(60,v))}%`},
 loot:{m:'vs',n:'약탈 본능',b:1,d:v=>`때린 상대가 젤리 +${Math.round(v)}개 더 흘림`},
 killspd:{n:'승리의 질주',b:20,d:v=>`적·몬스터를 처치하면 3초간 이속 +${Math.round(v)}%`},
 mhunt:{n:'몬스터 사냥꾼',b:20,d:v=>`몬스터 피해·경험치 +${Math.round(v)}% (보스 제외)`},
 cboss:{m:'co',n:'보스 사냥꾼',b:12,d:v=>`보스 피해 +${Math.round(v)}%`},
 crev:{m:'co',n:'구조 전문가',b:40,d:v=>`친구 살리는 속도 +${Math.round(v)}%`},
 caura:{m:'co',n:'응원가',b:6,d:v=>`3m 안 동료 공격력 +${Math.round(v)}%`},
 fsteal:{m:'vs',n:'도둑의 손',b:1,c:'fox',d:v=>`훔치는 젤리 +${Math.round(v)}개`},
 fhide:{n:'그림자 발걸음',b:0.5,c:'fox',d:v=>`연막 은신 +${r1(v)}초`},
 fambush:{n:'기습',b:30,c:'fox',d:v=>`은신 중 첫 공격 피해 +${Math.round(v)}%`},
 tfront:{n:'철갑',b:8,c:'turtle',d:v=>`정면 피해 감소 +${Math.round(v)}%`},
 treflect:{n:'반사 갑옷',b:10,c:'turtle',d:v=>`받은 피해 ${Math.round(v)}% 반사`},
 tundy:{n:'불굴',b:15,c:'turtle',d:v=>`체력 30% 이하일 때 받는 피해 -${Math.round(v)}%`},
 thp:{n:'단단한 피부',b:6,c:'turtle',d:v=>`최대 체력 +${Math.round(v)}%`},
 tpouch:{m:'vs',n:'철벽 주머니',b:30,c:'turtle',d:v=>`정면으로 맞으면 흘리는 젤리 -${Math.round(Math.min(90,v))}%`},
 revade:{n:'잔상',b:0.4,c:'rabbit',d:v=>`구르기 후 ${r1(v)}초 무적`},
 rkick:{n:'구르기 발차기',b:40,c:'rabbit',d:v=>`구르다 부딪히면 평타의 ${Math.round(v)}% 피해`},
 rsharp:{n:'명사수',b:10,c:'rabbit',d:v=>`화살 피해 +${Math.round(v)}%`},
 prage:{n:'분노',b:20,c:'pig',d:v=>`체력 40% 이하 공격력 +${Math.round(v)}%`},
 pheal:{n:'전투 식량',b:1,gv:[.5,1,1.5,2,2.5],c:'pig',d:v=>`젤리 1개 먹을 때마다 체력 +${r1(v)} (1초에 3개까지)`},
 pram:{n:'박치기',b:20,c:'pig',d:v=>`돌격 피해 +${Math.round(v)}%`},
 oslow:{n:'끈적한 장판',b:0.8,c:'octo',d:v=>`둔화 장판 지속 +${r1(v)}초`},
 orange:{n:'먼 도약',b:1,c:'octo',d:v=>`순간이동 거리 +${r1(v)}m`},
 osuck:{m:'vs',n:'젤리 흡수',b:30,c:'octo',d:v=>`때리면 ${Math.round(Math.min(90,v))}% 확률로 젤리 1개`},
 hwide:{n:'넓은 샘',b:15,c:'duck',d:v=>`회복의 샘 크기 +${Math.round(v)}%`},
 hpow:{n:'맑은 샘물',b:20,c:'duck',d:v=>`샘 회복량 +${Math.round(v)}%`},
 hspd:{n:'바람의 축복',b:10,c:'duck',d:v=>`샘 위에서 이동속도 +${Math.round(v)}%`}
};
const ITEMS={shoes:'황금 신발',shield:'젤리 보호막',bomb:'폭탄 사탕',magnet:'젤리 자석'};
const TH=[0,17,38,64,94,128,166,208,255,305];
const JV={n:1,g:5,b:10},JCOL=['#ff6f91','#5fd3a0','#6fb7ff','#ffb347','#c98bff'];
const MAPS=[
 {n:'젤리 왕국',rocks:[[6,8,3,1.4],[31,8,1.4,3],[7.5,19,1.4,3],[24,20.5,3,1.4],[15,20,1.4,2.2],[26.5,12.5,1.4,2.2],[12.5,11,2.4,1.4],[18,23.5,1.2,1.2],[33.5,17,1.2,1.2],[4.5,4,1.6,1.2],[36,26.5,1.6,1.2]],
  pads:[[12,4],[28,4]],portals:[[3,15,1],[33,4.5,0]],boxes:[[34,9],[37,13],[37,18.5],[34,22.5],[21,8],[9,24]],vaults:[[11,26],[29,26]],v3:[20,4]},
 {n:'젤리 강',rocks:[[0,14,7,2,'w'],[10,14,8,2,'w'],[22,14,8,2,'w'],[33,14,7,2,'w'],[6,6,2.4,1.4],[31,6,1.4,2.4],[8,22,1.4,2.4],[30.5,23,2.4,1.4],[19,5,1.4,1.4],[19.5,24,1.4,1.4]],
  pads:[[4,22],[36,8]],portals:[[2,3,1],[38,27,0]],boxes:[[5,9],[35,21],[14,10],[26,20],[20,9.5],[20,20.5]],vaults:[[11,25],[29,5]],v3:[3,27]}
];
const ROCKS=[],PADS=[],PORTALS=[],BOXPOS=[];let MAPID=-1,MAPV=[];
function setMap(i){if(i===MAPID)return;MAPID=i;const m=MAPS[i];
 ROCKS.length=0;m.rocks.forEach(r=>ROCKS.push({x:r[0]*M,y:r[1]*M,w:r[2]*M,h:r[3]*M,w2:r[4]==='w'}));
 PADS.length=0;m.pads.forEach(p=>PADS.push({x:p[0]*M,y:p[1]*M}));
 PORTALS.length=0;m.portals.forEach(p=>PORTALS.push({x:p[0]*M,y:p[1]*M,to:p[2]}));
 BOXPOS.length=0;m.boxes.forEach(b=>BOXPOS.push(b));MAPV=m.vaults.map(v=>({x:v[0]*M,y:v[1]*M}));}
setMap(0);
const NAMES=LANG==='en'?['Squishy','Chewy','Mushy','Chubby','Bouncy','JellyKing','Gooey','Fluffy','Cutie']:['말랑이','쫀득이','몰랑','통통','말캉','젤리킹','꾸덕','몽글','뽀짝'];
const DECOR=[];for(let i=0;i<70;i++)DECOR.push({x:rnd(0,WW),y:rnd(0,WH),r:rnd(.3,1.1)*M,k:Math.random()});
const FLOW=[];for(let i=0;i<40;i++)FLOW.push({x:rnd(M,WW-M),y:rnd(M,WH-M),c:pick(['#fff','#ffe066','#ffd1e0'])});

/* ===== 상태 ===== */
let cfg={ch:'fox',n:6,dur:270,em:'basic',mode:'vs',diff:'normal'};
let G=null,running=false,last=0,MODE='solo',NET=null;
const PID=Math.random().toString(36).slice(2,10);
const inp={x:0,y:0,atk:false,kx:0,ky:0};
const CL={acts:{},card:{s:0,i:0},picked:0,cardSig:0,lastSend:0,lastIn:'',gid:'',snapAt:0};

/* ===== 수치 ===== */
const CB=1.5;
function sv(p,id){const s=p.sk[id];if(!s||!SK[id])return 0;if(SK[id].gv)return s.gs!=null?s.gs:SK[id].gv[s.g];return CB*SK[id].b*(s.m!=null?s.m:GRADES[s.g].m*s.lv)}
const cbon=(p,k)=>p.cbon&&p.cbon[k]||0;
function st(p,k){return (p.st&&p.st[k])||0}
function prl(p,id){return st(p,'pr_'+id)}
function procAtk(p,tg){let k=1;const a=prl(p,'p5x');if(a){p.hitN=(p.hitN||0)+1;if(!(p.hitN%(a>1?3:4))){ftxt(p.x,p.y-2.4*M,'강타!','#ffb347',true);k*=G.coop?(a>1?1.6:1.4):(a>1?1.35:1.25)}}
 const c=prl(p,'pks');if(c&&tg){const mx=tg.k?tg.max:maxHp(tg);if(mx&&tg.hp<mx*.5)k*=c>1?1.4:1.2}return k}
 function procHit(p,tg){if(!p||p.isMon||!p.st)return;const L=id=>prl(p,id),pf=Math.min(1,atkCdOf(p)/1.2),R=()=>Math.random()/pf;
  {const l=L('pcd');if(l&&p.abCd>0&&R()<(l>1?.15:.1)){p.abCd=Math.max(0,p.abCd-(l>1?1.5:1));ftxt(p.x,p.y-2.4*M,'쿨감!','#7fd8ff',true)}}
  {const l=L('phl');if(l&&p.hp<maxHp(p)&&R()<(l>1?.25:.2)){p.hp=Math.min(maxHp(p),p.hp+(l>1?14:8));ftxt(p.x,p.y-2.4*M,'흡혈!','#7dffb0',true)}}
  {const l=L('pdash');if(l&&R()<(l>1?.2:.1)){p.buffs.push({v:l>1?35:25,t:l>1?3:2});ftxt(p.x,p.y-2.4*M,'질주!','#ffe066',true)}}
  {const l=L('pslow');if(l&&tg&&R()<(l>1?.25:.15))tg.slowT=Math.max(tg.slowT||0,l>1?1.5:1)}}
function phealEat(p,show){if(!p.sk||!p.sk.pheal||p.dead)return 0;if(!(p.phW>G.t-1)){p.phW=G.t;p.phN=0}if(p.phN>=3)return 0;p.phN++;const h0=p.hp;p.hp=Math.min(maxHp(p),p.hp+sv(p,'pheal'));const d=p.hp-h0;if(show&&d>0)ftxtFor(p,p.x,p.y-1.6*M,'+'+r1(d),'#5fe08a');return d}
function procKill(att,isMon){if(!att||att.isMon||!isMon||!att.sk)return;const ks=sv(att,'killspd');if(ks)att.buffs.push({v:ks,t:3})}
const RANGED={rabbit:{r:5,sp:18,vs:.95,co:.9,k:0},octo:{r:5,sp:13,vs:.95,co:.95,k:1,aoe:1.1},duck:{r:6,sp:15,vs:.7,co:.7,k:2}};
function maxHp(p){if(p.mh)return p.mh;return Math.round((100+sv(p,'hp')+cbon(p,'hp'))*(1+st(p,'hp')/100)*(p.ch==='octo'||p.ch==='rabbit'?.9:p.ch==='turtle'?1.3:1)*(1+sv(p,'thp')/100)*(1+((p.lv||1)-1)*.03))}
function speed(p){let b=sv(p,'spd')+st(p,'spd')+(p.ch==='pig'?8:0)-(p.shootT>0?(G.coop?70:50):0);for(const f of p.buffs)b+=f.v;if(p.slowT>0)b-=30;if(p.bot&&(G.coop||G.diff==='easy'))b-=8;return 5*M*clamp(1+b/100,.5,1.5)}
function atkDmg(p,mon){let m=((p.ch==='pig'?1.1:1)*(+(LIVE.dmg&&LIVE.dmg[p.ch])||1))+st(p,'atk')/100+sv(p,'patk')/100+((p.lv||1)-1)*.03+(p.powT>0?.3:0)+(p.pkT>0?(G.coop?.1:.2):0)+(p.tbuff&&p.tbuff.k==='atk'?.2*(p.tbuff.m||1):0)+cbon(p,'atk')/100;if(G&&G.coop){if(mon)m+=.2;let au=0;for(const o of G.players)if(o!==p&&!o.dead&&dist(o,p)<3*M)au=Math.max(au,sv(o,'caura'));m+=au/100}if(p.hp<maxHp(p)*.4)m+=sv(p,'prage')/100;if(mon)m*=1+st(p,'mons')/100;return 18*m}
function defPct(p){return Math.min(60,st(p,'dmgred')+(p.inWell?20:0)+(G.coop&&p.tauntT>0?30:0)+(p.tbuff&&p.tbuff.k==='def'?20*(p.tbuff.m||1):0)+(p.ch==='turtle'&&p.uT>0?50:0))}
function atkCdOf(p){const b=sv(p,'atkcd')+st(p,'atkcd')*(p.ch==='rabbit'?2:1),fast=ACD[p.ch];if(!fast)return Math.max(.45,1.2*(p.tbuff&&p.tbuff.k==='spd'?1-.2*(p.tbuff.m||1):1)*(1-Math.min(60,b)/100));return Math.max(AMIN[p.ch],fast*(p.tbuff&&p.tbuff.k==='spd'?1-.2*(p.tbuff.m||1):1)/(1+b/100))}
function atkRange(p){const rg=RANGED[p.ch];if(rg)return rg.r*M+st(p,'range')*M;return 1.5*M+R+st(p,'range')*M}
function cdMul(p){return 1-Math.min(40,st(p,'cd'))/100}
function ccMul(p){return 1-Math.min(60,st(p,'ccres'))/100}

function freeAt(x,y,r){if(x<r||y<r||x>WW-r||y>WH-r)return false;for(const k of ROCKS)if(x>k.x-r&&x<k.x+k.w+r&&y>k.y-r&&y<k.y+k.h+r)return false;return true}
function randFree(r=R){for(let i=0;i<30;i++){const x=rnd(1.5*M,WW-1.5*M),y=rnd(1.5*M,WH-1.5*M);if(freeAt(x,y,r)&&!G.vaults.some(v=>Math.hypot(v.x-x,v.y-y)<2*M))return{x,y}}return{x:WW/2,y:WH/2}}

function mkPlayer(i,name,ch,bot){
 return{id:i,name,ch,bot,remote:false,powT:0,xpT:0,pid:'',rin:null,ra:{},cardN:0,st:{},look:'',x:0,y:0,face:0,hp:100,carry:0,bank:0,xp:0,lv:1,sk:{},atkCd:0,abCd:0,ultCd:0,dead:false,respT:0,protT:2,stunT:0,slowT:0,confT:0,ccImm:0,invisT:0,evadeT:0,ultFirst:false,uT:0,dash:null,kb:null,bankT:0,bankMax:1,items:[],shield:false,buffs:[],stealCd:{},cards:null,cardQ:0,cardT:0,kills:0,steals:0,deaths:0,swingT:0,hitFlash:0,portCd:0,lastHit:-9,moving:false,fullMsg:0,
 bankThresh:rnd(18,40),aggr:rnd(.05,.3),think:0,tgt:null,atkT:null,mode:'',flee:false,avoidT:0,avoidS:1,lx:0,ly:0,noise:rnd(0,6),fightT:0,peaceT:0}
}
function newGame(humans){
 setMap(cfg.mode==='coop'?0:(cfg.map>=0?cfg.map:Math.floor(Math.random()*MAPS.length)));
 const n=Math.max(cfg.n,humans.length),mult=n<=3?.6:n<=6?1:1.3;
 cfg.dur=270;G={t:0,dur:cfg.dur,mult,players:[],jel:[],mons:[],decoys:[],fx:[],txt:[],feed:[],boxes:[],vaults:MAPV.map(v=>({x:v.x,y:v.y})),mapId:MAPID,storm:null,rainT:0,acc:0,goldNext:cfg.dur*.39,events:[],evDone:0,leaderT:0,leaderShown:false,over:false,hudT:0,cam:{x:WW/2,y:WH/2},ev:[],sendT:0,gid:'',heals:[],healNext:8,healMax:n<=3?2:n<=6?3:4};
 if(n>=7){const v3=MAPS[MAPID].v3;G.vaults.push({x:v3[0]*M,y:v3[1]*M})}
 G.bombs=[];G.wells=[];G.slowz=[];G.shots=[];G.events=[{t:cfg.dur*.28,k:'storm'},{t:cfg.dur*.5,k:Math.random()<.5?'rain':'chest'},{t:cfg.dur*.72,k:'storm'}];
 humans.forEach((h,i)=>{const p=mkPlayer(i,h.name,h.ch,false);p.pid=h.pid;p.st=h.st||{};p.look=h.look||'';{const L=p.look.split('|'),wt=(L[0]||'').split('.')[0];if(typeof ITYPES!=='undefined'&&(!ITYPES[wt]||ITYPES[wt].c!==h.ch)){L[0]=(CLSW[h.ch]||'dagger')+'.0';p.look=L.join('|')}}if(!h.local){p.remote=true;p.rin={x:0,y:0,atk:0}}G.players.push(p);if(h.local)G.me=p});
 const used=new Set(humans.map(h=>h.name)),names=NAMES.filter(x=>!used.has(x)).sort(()=>Math.random()-.5);
 G.diff=cfg.diff||'normal';const bpw=cfg.mode==='coop'?1:(VSD[G.diff]||VSD.normal).pw,bts=myGearScore()*bpw;
 for(let i=humans.length;i<n;i++){const b=mkPlayer(i,names[i-humans.length]||('봇'+i),pick(CH_IDS),true);if(cfg.mode!=='coop'&&G.diff==='hard'){b.aggr=rnd(.45,.8);b.bankThresh*=.7}const bl=botLoadout(bts,b.ch);b.st=bl.st;b.look=bl.look;G.players.push(b)}
 G.players.forEach((p,i)=>{p.hp=maxHp(p);const a=i/n*Math.PI*2+.4;p.x=WW/2+Math.cos(a)*13*M;p.y=WH/2+Math.sin(a)*10*M;if(!freeAt(p.x,p.y,R)){const f=randFree();p.x=f.x;p.y=f.y}p.face=Math.atan2(WH/2-p.y,WW/2-p.x)});
 const nm=Math.round(22*mult);for(let i=0;i<nm;i++){const f=randFree();G.mons.push(mkMon('n',f.x,f.y))}
 G.mons.push(mkMon('e',WW/2,WH/2));if(n>=4)G.mons.push(mkMon('e',10*M,15*M));if(n>=7)G.mons.push(mkMon('e',30*M,15*M));
 BOXPOS.forEach(b=>G.boxes.push({x:b[0]*M,y:b[1]*M,on:true,t:0}));
 for(let i=0;i<Math.round(40*mult);i++)spawnRandJelly();
 if(cfg.mode==='coop')coopSetup();
 G.cam.x=G.me.x;G.cam.y=G.me.y;
}
function mkMon(k,x,y){const e=k==='e';return{k,boss:k==='b',x,y,hx:x,hy:y,hp:e?140:30,max:e?140:30,dead:false,respT:0,cd:1,hitT:0,wx:x,wy:y,wT:0,anim:0,col:k==='n'?pick([0,0,1,2]):0}}
function spawnJelly(type,x,y,vx=0,vy=0,owner=-1,fake){G.jel.push({type,x,y,vx,vy,owner,np:owner>=0?1:0,nx:owner>=0,t:rnd(0,6),col:pick(JCOL),fake:!!fake})}
function spawnRandJelly(){const f=randFree(.3*M);if(Math.hypot(f.x-WW/2,f.y-WH/2)<4*M&&Math.random()<.6)return;spawnJelly('n',f.x,f.y)}
function scatter(x,y,n,type,owner,fake){for(let i=0;i<n;i++){const a=rnd(0,7),s=rnd(2,6)*M;spawnJelly(type,x,y,Math.cos(a)*s,Math.sin(a)*s,owner,fake)}}

/* ===== 효과 (방장이면 친구들에게도 보냄) ===== */
const EMIT=()=>MODE==='host';
function ftxt(x,y,s,c='#fff',big=false,em=true){G.txt.push({x,y,s,c,t:1.1,big});if(em&&EMIT())G.ev.push(['t',Math.round(x),Math.round(y),s,c,big?1:0])}
function ftxtFor(p,x,y,s,c='#fff',big=false){if(p===G.me)ftxt(x,y,s,c,big,false);else if(EMIT()&&p.remote)G.ev.push(['T',p.id,Math.round(x),Math.round(y),s,c,big?1:0])}
function feed(s,em=true){G.feed.unshift({s,t:5});if(G.feed.length>4)G.feed.pop();G.feedDirty=true;if(em&&EMIT())G.ev.push(['f',s])}
function feedFor(p,s){if(p===G.me)feed(s,false);else if(EMIT()&&p.remote)G.ev.push(['F',p.id,s])}
let bannerT=0;
function banner(s,sub=''){const b=$('banner');b.textContent=s;if(sub){const sm=document.createElement('small');sm.textContent=sub;b.appendChild(sm)}b.style.opacity=1;bannerT=2.4}
function bannerFor(p,s,sub=''){if(p===G.me)banner(s,sub);else if(EMIT()&&p.remote)G.ev.push(['b',p.id,s,sub])}
function bannerAll(s,sub=''){banner(s,sub);if(EMIT())G.ev.push(['b',-1,s,sub])}
function sparks(x,y,c,n=8,em=true){for(let i=0;i<n;i++){const a=rnd(0,7),s=rnd(1,4)*M;G.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:rnd(.3,.6),c})}if(em&&EMIT())G.ev.push(['s',Math.round(x),Math.round(y),c,n])}
const EMO=['😂','😡','👍','🫵'];
const CHATS={lobby:['안녕하세요!','다들 왔어?','준비 완료!','잠깐만 기다려줘!','빨리 시작하자!','협동전 하자!','개인전 하자!','쉬움!','보통!','어려움!','ㅋㅋㅋㅋㅋㅋㅋ'],
 coop:['모여!','잡몹부터 잡자!','내가 어그로 끌게!','살려줘! 🆘','내가 살릴게!','힐 줄게! 💚','힐 필요해!','고마워! 🙏','나이스! 👍'],
 vs:['덤벼! 😤','1등 잡자! 👑','살려주세요~','아깝다! 😭','ㅋㅋㅋㅋ']};
const CHATF=[...CHATS.lobby,...CHATS.coop,...CHATS.vs];
function emote(p,i){const n=performance.now()/1000;if(p.emoCd>n)return;p.emoCd=n+(i>=100?2:1);p.emo={e:i,until:n+(i>=100?3:2.2)};if(i>=100&&CHATF[i-100])chatFeed(p,i);if(EMIT())G.ev.push(['E',p.id,i])}
function chatFeed(p,i){G.feed.unshift({s:`💬 ${p.name}: ${CHATF[i-100]}`,t:6});if(G.feed.length>5)G.feed.pop();G.feedDirty=true}
function shake(p,a){if(!p)return;if(p===G.me)SHAKE=Math.max(SHAKE,a);else if(EMIT()&&p.remote)G.ev.push(['K',p.id,a])}
let SHAKE=0;
function skfx(k,x,y,a=0,c=0){if(!G)return;(G.skq=G.skq||[]).push([k,x,y,a,c]);if(G.skq.length>60)G.skq.shift();if(EMIT())G.ev.push(['X',k,Math.round(x),Math.round(y),Math.round(a*100)/100,Math.round(c*100)/100])}
function ring(x,y,r,em=true){G.fx.push({ring:true,x,y,t:.4,r});if(em&&EMIT())G.ev.push(['r',Math.round(x),Math.round(y),r])}

/* ===== 이동 ===== */
function moveEnt(e,dx,dy,r=R){
 e.x+=dx;e.y+=dy;e.x=clamp(e.x,r,WW-r);e.y=clamp(e.y,r,WH-r);
 for(const k of ROCKS){const nx=clamp(e.x,k.x,k.x+k.w),ny=clamp(e.y,k.y,k.y+k.h);const ddx=e.x-nx,ddy=e.y-ny,d=Math.hypot(ddx,ddy);
  if(d<r){if(d<.01){const l=e.x-k.x,rr=k.x+k.w-e.x,t=e.y-k.y,b=k.y+k.h-e.y,m=Math.min(l,rr,t,b);if(m===l)e.x=k.x-r;else if(m===rr)e.x=k.x+k.w+r;else if(m===t)e.y=k.y-r;else e.y=k.y+k.h+r}else{e.x=nx+ddx/d*r;e.y=ny+ddy/d*r}}}
}
function enemiesOf(p){if(G.coop)return [];return G.players.filter(q=>q!==p&&!q.dead)}
function nearVault(p){let b=null,bd=1e9;for(const v of G.vaults){const d=dist(p,v);if(d<bd){bd=d;b=v}}return b}
function canBank(p){const v=nearVault(p);return p.carry>0&&!p.dead&&v&&dist(p,v)<1.6*M}
function startBank(p){if(!canBank(p)||p.bankT>0||p.stunT>0||p.dash)return;p.bankT=Math.max(.2,.8*(1-Math.min(60,st(p,'bank'))/100)-Math.min(.5,sv(p,'bankt')));p.bankMax=p.bankT}
function finishBank(p){let n=p.carry;if(n<=0)return;if(st(p,'bank5'))n=Math.round(n*1.08);p.bank+=n;p.carry=0;ftxt(p.x,p.y-1.5*M,`+${n} 보관!`,'#ffc83a',true);sparks(p.x,p.y,'#ffc83a',14);sfxFor(p,'bank');bannerFor(p,`+${n}점 보관!`)}

/* ===== 전투 ===== */
function applyCC(e,kind,dur,vx=0,vy=0){if(e.dead||e.isDecoy||e.ccImm>0||e.protT>0||e.evadeT>0)return false;dur=Math.min(1,dur*ccMul(e)*(G.coop?1:.75));
 if(kind==='stun'){e.stunT=dur;ftxt(e.x,e.y-1.6*M,'기절!','#ffe066')}else e.kb={vx,vy,t:dur};e.ccImm=dur+1.5;e.bankT=0;return true}
let HITC=null,RNGHIT=false;
function hurt(att,v,dmg,loot=true){if(G.coop&&att&&att.isMon&&v.ch==='turtle')v.supT=G.t;
 if(v.dead||v.protT>0||v.evadeT>0)return false;
 if(v.isDecoy){v.dead=true;sparks(v.x,v.y,'#ccc',10);return true}
 if(v.shield){v.shield=false;ftxt(v.x,v.y-1.6*M,'막음!','#6fb7ff');return true}
 {const ev=Math.min(30,st(v,'evade'))+(v.ch==='fox'?8:0);if(ev>0&&Math.random()*100<ev){ftxt(v.x,v.y-1.6*M,'회피!','#9a9aa6');sparks(v.x,v.y,'#ffffff',5);return false}}
 if(prl(v,'psh')&&!(v.pshCd>0)&&Math.random()<(prl(v,'psh')>1?.25:.15)){v.pshCd=prl(v,'psh')>1?6:8;ftxt(v.x,v.y-1.6*M,'젤리 방패!','#6fb7ff');sparks(v.x,v.y,'#6fb7ff',10);return true}
 if(v.vulnT>0)dmg*=1.1;
 let red=Math.min(v.ch==='turtle'?45:30,st(v,'dmgred')+(prl(v,'plow')&&v.hp<maxHp(v)*(prl(v,'plow')>1?.4:.3)?(prl(v,'plow')>1?30:20):0))+(v.inWell?20:0)+(G.coop&&v.tauntT>0?30:0)+(v.tbuff&&v.tbuff.k==='def'?20*(v.tbuff.m||1):0),front=false;
 if(v.uT>0&&v.ch==='turtle')red+=50;
 if(att&&v.ch==='turtle'){let a=Math.atan2(att.y-v.y,att.x-v.x)-v.face;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)<1.1){front=true;red+=20+sv(v,'tfront')}}
 if(v.sk&&v.sk.tundy&&v.hp<maxHp(v)*.3)red+=sv(v,'tundy');
 dmg*=1-Math.min(60,red)/100;
 if(v.shT>G.t&&v.shHp>0){const ab=Math.min(v.shHp,dmg);v.shHp-=ab;dmg-=ab;if(dmg<=.01){ftxt(v.x,v.y-1.6*M,'흡수','#6fb7ff');sparks(v.x,v.y,'#6fb7ff',5);return true}}
 v.hp-=dmg;v.dmgT=(v.dmgT||0)+dmg;if(att&&!att.isMon&&att.id!==undefined)att.dmgD=(att.dmgD||0)+dmg;v.hitFlash=.12;v.bankT=0;v.lastHit=G.t;sfxAt('hit',v.x,v.y);
 if(st(v,'flee'))v.buffs.push({v:st(v,'flee'),t:.6});
 {const l=prl(v,'pbank');if(l&&!(v.pbkCd>0)&&v.hp>0){v.pbkCd=6;v.buffs.push({v:l>1?35:25,t:l>1?3:2});ftxt(v.x,v.y-2.4*M,'회피 본능!','#ffe066',true)}}
 if(v.hp<=0&&st(v,'inv2')&&!v.undUsed&&v.id!==undefined){v.undUsed=true;v.hp=1;v.protT=2;ftxt(v.x,v.y-2.4*M,'불굴!','#ffd84a',true);sparks(v.x,v.y,'#ffd84a',18)}
 ftxt(v.x+rnd(-8,8),v.y-1.9*M,Math.round(dmg),HITC||(front?'#ffc27a':'#ff9d3a'),!!HITC);
 sparks(v.x,v.y-.4*M,HITC?'#ffb02e':'#fff6c8',HITC?12:7);shake(v,HITC?.35:.22);if(att&&!att.isMon)shake(att,HITC?.3:.1);
 if(att&&!v.kb&&!v.dash){const a=Math.atan2(v.y-att.y,v.x-att.x);v.kb={vx:Math.cos(a)*3*M,vy:Math.sin(a)*3*M,t:.07}}
 const isP=att&&!att.isMon&&att.id!==undefined;
 if(G.coop&&att&&att.isMon&&st(v,'reflect')>0){const b=G.mons.find(m=>!m.dead&&isBoss(m));if(b){const rd=dmg*st(v,'reflect')/100;b.hp-=rd;b.hitT=.12;v.dmgB=(v.dmgB||0)+rd;if(b.hp<=0&&!b.dead)bossDie(b,v)}}
 if(isP){const lh=sv(att,'leech')+st(att,'leech');if(lh>0)att.hp=Math.min(maxHp(att),att.hp+lh);
  const rf=sv(v,'treflect')+st(v,'reflect');if(rf>0){att.hp-=dmg*rf/100;att.hitFlash=.1;if(att.hp<=0)kill(v,att)}
  if(st(att,'stun5')&&Math.random()*100<st(att,'stun5'))applyCC(v,'stun',.25);
  procHit(att,v);
  if(st(att,'knock')&&!v.kb){const a=Math.atan2(v.y-att.y,v.x-att.x);v.kb={vx:Math.cos(a)*4*M,vy:Math.sin(a)*4*M,t:.15}}}
 if(v.carry>0&&loot){
  let n=clamp(Math.round(v.carry*.1),1,5)+(isP?Math.round(sv(att,'loot')+st(att,'loot1')+(G.coop?0:(prl(att,'pjl')&&Math.random()<(prl(att,'pjl')>1?.5:.3)?1:0))):0);
  let rd=sv(v,'droprd')+st(v,'drop');if(front)rd+=sv(v,'tpouch');n=Math.max(0,Math.round(n*(1-Math.min(90,rd)/100)));
  if(isP&&att.ch==='fox'&&!(att.stealCd[v.id]>0)){
   let s=1+Math.round(sv(att,'fsteal'));if(att.uT>0)s*=2;s=Math.min(s,6,Math.max(1,Math.floor(v.carry*.25)),v.carry,100-att.carry);
   if(s>0){v.carry-=s;att.carry+=s;att.steals+=s;att.stealCd[v.id]=8;sfxFor(att,'steal');sfxFor(v,'steal');ftxt(att.x,att.y-2.2*M,`+${s} 훔침!`,'#ffb347',true);feedFor(v,`${att.name}에게 젤리 ${s}개를 털렸어요!`);feedFor(att,`${v.name}의 젤리 ${s}개를 훔쳤어요!`)}}
  if(isP&&att.ch==='octo'&&sv(att,'osuck')&&Math.random()*100<Math.min(90,sv(att,'osuck'))&&v.carry>0&&att.carry<100){v.carry--;att.carry++;att.steals++}
  if(isP&&!G.coop&&v===leader()&&v.bank>0)n*=2;
  n=Math.min(n,v.carry);if(n>0){v.carry-=n;const j0=G.jel.length;scatter(v.x,v.y,n,'n',v.id);if(isP&&RNGHIT&&!G.coop)for(let i=j0;i<G.jel.length;i++){G.jel[i].kl=att.id;G.jel[i].kt=1.5}}
 }
 if(v.hp<=0)kill(att,v);
 return true;
}
function kill(att,v){
 if(v.dead)return;v.dead=true;v.deaths++;v.hp=0;v.bankT=0;v.dash=null;v.kb=null;v.stunT=0;
 const d=Math.min(20,Math.floor(v.carry*.5));if(d>0){v.carry-=d;const j0=G.jel.length;scatter(v.x,v.y,d,'n',v.id);if(att&&!att.isMon&&att!==v&&att.id!==undefined&&!G.coop)for(let i=j0;i<G.jel.length;i++){G.jel[i].kl=att.id;G.jel[i].kt=2}}
 v.respT=Math.max(.5,3-st(v,'resp'));sparks(v.x,v.y,CHARS[v.ch].col,16);sfxAt('die',v.x,v.y);
 if(att&&!att.isMon&&att!==v&&att.id!==undefined&&!G.coop&&v.bank>0&&v===leader()){scatter(v.x,v.y,8,'n',-1);bannerAll('현상금!',`${att.name}이(가) 1위를 쓰러뜨렸어요`);sparks(v.x,v.y,'#ffc83a',24)}
 if(att&&!att.isMon&&att!==v&&att.id!==undefined){att.kills++;procKill(att,false);addXp(att,Math.round(15*(v.lv>att.lv?1.5:1)));
  const ks=sv(att,'killspd')+st(att,'killspd');if(ks)att.buffs.push({v:ks,t:3});if(st(att,'killheal'))att.hp=Math.min(maxHp(att),att.hp+st(att,'killheal'));feed(`${att.name} ▸ ${v.name} 처치`)}
 else feed(`${v.name} 쓰러짐`);
 bannerFor(v,'쓰러졌다!',G.coop?'목숨을 쓰거나 친구를 기다려요':`${v.respT.toFixed(1)}초 후 부활`);
}
function respawn(p){
 const pts=[[2,2],[38,2],[2,28],[38,28],[20,1.5],[20,28.5],[1.5,15],[38.5,15]].map(a=>({x:a[0]*M,y:a[1]*M}));
 let best=pts[0],bs=-1;for(const pt of pts){let m=1e9;for(const q of G.players)if(q!==p&&!q.dead)m=Math.min(m,dist(q,pt));m+=rnd(0,4*M);if(m>bs&&freeAt(pt.x,pt.y,R)){bs=m;best=pt}}
 p.x=best.x;p.y=best.y;p.dead=false;p.hp=maxHp(p);p.protT=2;p.invisT=0;
}
function critP(p){return .15+Math.min(50,st(p,'crit')||0)/100}
function critK(p){return 1.6+(st(p,'critdmg')||0)/100}
const ACD={fox:.5,pig:.7,rabbit:.96},AMIN={fox:.1,pig:.1,rabbit:.1},HITK={fox:.35,pig:.5};
function doAttack(p){
 if(p.atkCd>0||p.stunT>0||p.bankT>0||p.dead||p.dash||p.kb)return;
 p.atkCd=atkCdOf(p);p.swingT=.22;p.protT=0;
 const rng=atkRange(p);let tg=null,bd=1e9;
 for(const q of enemiesOf(p)){if(q.protT>0)continue;const d=dist(p,q);if(d<rng&&d<bd){bd=d;tg=q}}
 for(const q of G.decoys){if(q.dead||q.owner===p)continue;const d=dist(p,q);if(d<rng&&d<bd){bd=d;tg=q}}
 for(const m of G.mons){if(m.dead||m.air>0)continue;const d=dist(p,m);if(d<rng+(m.k==='e'?.4*M:isBoss(m)?1*M:0)&&d<bd){bd=d;tg=m}}
 const rg=RANGED[p.ch];
 if(tg&&rg){if(p.ch==='rabbit')p.shootT=.6;p.face=Math.atan2(tg.y-p.y,tg.x-p.x);const cr=Math.random()<critP(p);const sp=rg.sp*M;let ax=tg.x,ay=tg.y;if(tg.moving&&!tg.k){const tt=dist(p,tg)/sp*.8,vs=speed(tg);ax+=Math.cos(tg.face)*vs*tt;ay+=Math.sin(tg.face)*vs*tt}const a=Math.atan2(ay-p.y,ax-p.x);p.face=a;G.shots.push({x:p.x+Math.cos(a)*.6*M,y:p.y+Math.sin(a)*.6*M,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:rng/sp+.25,o:p.id,cr,k:rg.k,aoe:rg.aoe||0,pm:procAtk(p,tg)});sfxAt('dash',p.x,p.y);tg=null}
 if(tg){p.face=Math.atan2(tg.y-p.y,tg.x-p.x);const r=Math.random();
  if(tg.k&&r<.08){ftxt(tg.x,tg.y-1.9*M,'MISS','#9a9aa6');sfxAt('dash',tg.x,tg.y)}
  else{const cr=r>1-critP(p);let k=1;if(cr){k=critK(p);HITC='#ff3b3b';ftxt(tg.x,tg.y-2.7*M,'크리티컬!','#ff3b3b',true);skfx('crit',tg.x,tg.y);shake(p,.12)}
   if(p.assn&&p.assnT>0){p.assn=false;k*=2;skfx('assn',tg.x,tg.y);HITC='#ff3b3b';ftxt(tg.x,tg.y-2.7*M,'암살!','#ff3b3b',true)}
   if(p.invisT>0&&sv(p,'fambush'))k*=1+sv(p,'fambush')/100;
   if(!(p.invisT>0)&&!(k>=2&&p.ch==='fox'))k*=HITK[p.ch]||1;
   k*=procAtk(p,tg);if(tg.k)hitMon(p,tg,atkDmg(p,true)*k);else hurt(p,tg,atkDmg(p)*k);HITC=null}}
 if(p.invisT>0)p.invisT=Math.min(p.invisT,.05);
}
function shotBlocked(x,y){if(x<0||y<0||x>WW||y>WH)return true;for(const k of ROCKS)if(!k.w2&&x>k.x&&x<k.x+k.w&&y>k.y&&y<k.y+k.h)return true;return false}
function shotHit(o,s,tgt){
 const rg=RANGED[o.ch]||{vs:.7,co:.95},mul=(G.coop?rg.co:rg.vs)*(s.cr?critK(o):1)*(s.pm||1)*(o.ch==='rabbit'?1+sv(o,'rsharp')/100:1);if(s.cr){HITC='#ff3b3b';ftxt(s.x,s.y-2.5*M,'크리티컬!','#ff3b3b',true);skfx('crit',s.x,s.y);shake(o,.1)}RNGHIT=true;
 const hitOne=t=>{if(t.k){if(Math.random()<.08){ftxt(t.x,t.y-1.9*M,'MISS','#9a9aa6');return}hitMon(o,t,atkDmg(o,true)*mul*(isBoss(t)?.8:1))}else hurt(o,t,atkDmg(o)*mul)};
 if(s.aoe){const R2=s.aoe*M;ring(s.x,s.y,R2);sparks(s.x,s.y,'#c98bff',12);for(const q of enemiesOf(o))if(q.protT<=0&&dist(q,s)<R2+.3*M)hitOne(q);for(const m of G.mons)if(!m.dead&&!(m.air>0)&&dist(m,s)<R2+(isBoss(m)?1.5*M:.4*M))hitOne(m)}
 else{hitOne(tgt);if(s.mk)tgt.vulnT=2;sparks(s.x,s.y,'#fff6c8',6)}
 HITC=null;RNGHIT=false;
}
function updShots(dt){
 for(const s of G.shots){s.t-=dt;const steps=2;for(let i=0;i<steps&&s.t>0;i++){s.x+=s.vx*dt/steps;s.y+=s.vy*dt/steps;
  if(shotBlocked(s.x,s.y)){s.t=0;sparks(s.x,s.y,'#ddd',4);break}
  const o=G.players.find(q=>q.id===s.o);if(!o){s.t=0;break}
  let hit=null;for(const q of enemiesOf(o))if(q.protT<=0&&!q.dead&&!(s.g&&s.g.has(q))&&dist(q,s)<.6*M){hit=q;break}
  if(!hit)for(const m of G.mons)if(!m.dead&&!(m.air>0)&&!(s.g&&s.g.has(m))&&dist(m,s)<(isBoss(m)?2*M:m.k==='e'?1*M:.7*M)){hit=m;break}
  if(hit){if(s.g)s.g.add(hit);shotHit(o,s,hit);s.t=0;break}}
  if(s.t<=0&&s.aoe&&!s.done){}}
 G.shots=G.shots.filter(s=>s.t>0);
}
function isBoss(m){return !!(m&&(m.boss||m.k==='b'))}
function hitMon(p,m,dmg){if(!isBoss(m)&&p&&p.sk&&sv(p,'mhunt'))dmg*=1+sv(p,'mhunt')/100;if(isBoss(m)&&p&&p.st&&st(p,'bossdmg'))dmg*=1+st(p,'bossdmg')/100;
 if(isBoss(m)&&p&&p.st){const j=prl(p,'pjl');if(j)dmg*=j>1?1.1:1.06;if(st(p,'bank5'))dmg*=1.1}
 if(m.vulnT>0)dmg*=1.1;
 if(isBoss(m)){if(p.st&&st(p,'stun5')&&Math.random()*100<st(p,'stun5')){m.stagT=Math.max(m.stagT||0,.3);ftxt(m.x,m.y-3*M,'멈칫!','#ffe066',true)}if(p.dash&&p.dash.kind==='pbutt')dmg*=1.5;dmg*=1+sv(p,'cboss')/100;p.dmgB=(p.dmgB||0)+dmg}
 if(G.coop&&m.k!=='b'&&m.k!=='c'){m.dmgBy=m.dmgBy||{};m.dmgBy[p.id]=(m.dmgBy[p.id]||0)+Math.max(0,Math.min(dmg,m.hp))}
 m.hp-=dmg;m.hitT=.12;m.anim=.15;ftxt(m.x,m.y-1.6*M,Math.round(dmg),HITC||'#ff9d3a',!!HITC);sparks(m.x,m.y-.3*M,HITC?'#ffb02e':'#fff6c8',HITC?12:6);shake(p,HITC?.3:.08);if(m.k!=='c'){const a=Math.atan2(m.y-p.y,m.x-p.x);moveEnt(m,Math.cos(a)*.25*M,Math.sin(a)*.25*M,m.k==='e'?.7*M:.45*M)}sfxAt('hit',m.x,m.y);
 const lh=sv(p,'leech')+st(p,'leech');if(lh>0)p.hp=Math.min(maxHp(p),p.hp+lh);
 if(p&&p.st&&!m.dead)procHit(p,m);
 if(isBoss(m)&&G.coop&&p&&!p.isMon&&p.id!==undefined&&!m.dead&&typeof bossCounter==='function')bossCounter(m,p);
 if(isBoss(m)){if(m.hp<=0&&!m.dead)bossDie(m,p);return}
 if(m.hp<=0){m.dead=true;procKill(p,true);
  if(m.mini){m.gone=true;scatter(m.x,m.y,3,'n',-1);monXp(p,m,8);return}
  if(m.k==='c'){scatter(m.x,m.y,8,'g',-1);sparks(m.x,m.y,'#ffc83a',20);feed(`${p.name}이(가) 황금 상자를 열었다!`);m.gone=true;return}
  p.mk=(p.mk||0)+1;m.respT=m.k==='e'?35:(G.coop&&G.phase==='boss'?12:4);sparks(m.x,m.y,m.k==='e'?'#b46bff':'#7be07b',12);
  const xm=1+sv(p,'mhunt')*.8/100;
  if(m.k==='e'){scatter(m.x,m.y,1,'b',-1);monXp(p,m,18*xm)}else{scatter(m.x,m.y,2,'n',-1);monXp(p,m,6*xm)}
 }
}
function monXp(k,m,X){const by=m.dmgBy;m.dmgBy=null;if(!G.coop||!by){addXp(k,Math.round(X));return}let tot=0;for(const id in by)tot+=by[id];const got={};
 for(const id in by)got[id]=X*by[id]/Math.max(1,tot);got[k.id]=(got[k.id]||0)+X*.1;
 for(const q of G.players)if(!q.dead&&(q.ch==='turtle'||q.ch==='duck')&&G.t-(q.supT==null?-99:q.supT)<=5&&dist(q,m)<6*M)got[q.id]=(got[q.id]||0)+X*.3;
 for(const q of G.players){const v=got[q.id];if(v>0){q.xpF=(q.xpF||0)+v;const n=Math.floor(q.xpF);if(n>0){q.xpF-=n;addXp(q,n)}}}}
function startDash(p,len,time,kind,dmg,ang){if(G.coop&&kind==='rabbit')p.evadeT=time+.1;const a=ang===undefined?p.face:ang;p.dash={vx:Math.cos(a)*len/time,vy:Math.sin(a)*len/time,t:time,kind,dmg,hit:new Set()};p.bankT=0}
function rollShot(p){const rg=RANGED.rabbit;let tg=null;if(G.coop){let bd=rg.r*M;for(const m of G.mons){if(m.dead||m.k==='c')continue;const d=dist(p,m);if(d<bd){bd=d;tg=m}}}else tg=nearestEnemy(p,rg.r*M);
 const a0=tg?Math.atan2(tg.y-p.y,tg.x-p.x):p.face,sp=rg.sp*M;skfx('roll',p.x,p.y,a0);const g=new Set();for(const da of[-.35,0,.35]){const a=a0+da;G.shots.push({x:p.x+Math.cos(a)*.6*M,y:p.y+Math.sin(a)*.6*M,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:rg.r*M/sp+.25,o:p.id,cr:false,k:0,aoe:0,pm:.6,mk:1,g})}}
function tauntOf(m,range){let b=null,bd=range;for(const p of G.players){if(p.dead||!(p.tauntT>0))continue;const d=dist(m,p);if(d<bd){bd=d;b=p}}return b}
function nearestEnemy(p,range){let b=null,bd=range;for(const q of enemiesOf(p)){if(q.protT>0||q.invisT>0)continue;const d=dist(p,q);if(d<bd){bd=d;b=q}}return b}
function useAbility(p){
 if(p.abCd>0||p.dead||p.stunT>0||p.bankT>0||p.dash||p.kb)return;
 const ch=p.ch,L=p.lv-1,pw=1+L*.05;let cd=CHARS[ch].abCd*(1-L*.02);
 if(ch==='fox'){skfx('smoke',p.x,p.y);p.invisT=1.5*pw+sv(p,'fhide');p.buffs.push({v:20*pw,t:p.invisT});sparks(p.x,p.y,'#ddd',10);if(G.coop){p.assn=true;p.assnT=p.invisT+1.5;ftxt(p.x,p.y-2.4*M,'암살 준비','#d9b3ff',true)}}
 else if(ch==='turtle'){startDash(p,3*M*(1+L*.03),.22,'tcharge',atkDmg(p)*.7*pw);if(st(p,'ashield')>0){p.shHp=maxHp(p)*st(p,'ashield')/100;p.shT=G.t+4;ring(p.x,p.y,1.6*M,true);ftxt(p.x,p.y-3*M,'보호막 +'+Math.round(p.shHp),'#6fb7ff',true)}skfx('shield',p.x,p.y,p.face);if(G.coop){p.tauntT=3;p.supT=G.t;skfx('taunt',p.x,p.y);ring(p.x,p.y,5*M,true);ftxt(p.x,p.y-2.4*M,'도발!','#ffd166',true)}}
 else if(ch==='rabbit'){startDash(p,3*M*(1+L*.04),.18,'rabbit',sv(p,'rkick')?atkDmg(p)*sv(p,'rkick')/100:0);rollShot(p)}
 else if(ch==='pig'){startDash(p,2.5*M*(1+L*.03),.2,'pbutt',atkDmg(p)*1.6*pw*(1+sv(p,'pram')/100));skfx('dash',p.x,p.y,p.face)}
 else if(ch==='octo'&&G.coop){const k=pick(['atk','def','spd']),r=6*M,skm=1+st(p,'skpow')/100,t=(5+L*.1)*skm,TB={atk:['공격력 UP!','#ff9d3a'],def:['방어 UP!','#6fb7ff'],spd:['공격 속도 UP!','#ffe066']}[k];for(const q of G.players){if(q.dead||dist(p,q)>r)continue;q.tbuff={k,t,m:skm};skfx('buff',q.x,q.y,0,['atk','def','spd'].indexOf(k));ftxt(q.x,q.y-2.4*M,TB[0],TB[1],true);sparks(q.x,q.y,TB[1],10)}ring(p.x,p.y,r,true);bannerFor(p,'팀 버프: '+TB[0])}
 else if(ch==='octo'){const q=nearestEnemy(p,8*M),a=q?Math.atan2(p.y-q.y,p.x-q.x):p.face,D=(4+L*.1+sv(p,'orange'))*M,ox=p.x,oy=p.y;let nx=ox,ny=oy;
  for(let d=D;d>=.5*M;d-=.25*M){const tx=ox+Math.cos(a)*d,ty=oy+Math.sin(a)*d;if(freeAt(tx,ty,R)){nx=tx;ny=ty;break}}
  p.x=nx;p.y=ny;p.dash=null;p.kb=null;if(q)p.face=a+Math.PI;const zt=(2+sv(p,'oslow'))*(1+st(p,'skpow')/100);G.slowz.push({x:ox,y:oy,r:2*M,t:zt,o:p.id});
  skfx('blink',ox,oy,a,Math.hypot(nx-ox,ny-oy)/M);skfx('slowz',ox,oy,0,zt);sparks(nx,ny,'#c77dff',14);sparks(ox,oy,'#c77dff',10)}
 else if(ch==='duck'){const r=(2.5+L*.08)*M*(1+sv(p,'hwide')/100);G.wells.push({x:p.x,y:p.y,r,t:4+L*.1,o:p.id});skfx('heal',p.x,p.y,0,r/M);ring(p.x,p.y,r,true);sparks(p.x,p.y,'#7dffb0',16);sfxAt('heal',p.x,p.y)}
 p.abCd=Math.max(CHARS[ch].abCd*.5,cd*cdMul(p)*(1-cbon(p,'cd')/100));sfxAt('dash',p.x,p.y);
}
function dashHits(p){
 const d=p.dash;
 for(const q of enemiesOf(p)){if(d.hit.has(q)||dist(p,q)>R*2.2)continue;d.hit.add(q);const a=Math.atan2(q.y-p.y,q.x-p.x);
  if(d.kind==='rabbit'){if(d.dmg>0)hurt(p,q,d.dmg)}
  else if(d.kind==='tcharge'){hurt(p,q,d.dmg,false);applyCC(q,'kb',.25,Math.cos(a)*8*M,Math.sin(a)*8*M)}
  else if(d.kind==='pbutt'){hurt(p,q,d.dmg)}}
 for(const m of G.mons){if(m.dead||d.hit.has(m)||dist(p,m)>R*(isBoss(m)?3.6:2.4))continue;d.hit.add(m);if(d.dmg>0)hitMon(p,m,d.dmg);if(isBoss(m)&&d.kind==='tcharge'&&!m.air){m.stagT=.5;ftxt(m.x,m.y-3*M,'멈칫!','#ffe066',true)}}
 for(const q of G.decoys)if(!q.dead&&q.owner!==p&&dist(p,q)<R*2.2)q.dead=true;
}
function useItem(p,i){
 const it=p.items[i];if(!it||p.dead)return;p.items.splice(i,1);
 if(it==='shoes')p.buffs.push({v:35,t:3});
 else if(it==='shield')p.shield=true;
 else if(it==='bomb'){sparks(p.x,p.y,'#ff5d5d',24);ring(p.x,p.y,2.5*M);sfxAt('boom',p.x,p.y);for(const q of enemiesOf(p))if(dist(p,q)<2.5*M)hurt(p,q,25);for(const m of G.mons)if(!m.dead&&dist(p,m)<2.5*M)hitMon(p,m,25)}
 else if(it==='magnet')p.magT=4;
 ftxt(p.x,p.y-2.2*M,ITEMS[it],'#fff',true);
}

/* ===== 성장 ===== */
function addXp(p,n){n=Math.round(n*(1+st(p,'xp')/100)*(p.xpT>0?2:1)*(+LIVE.xp||1));p.xp+=n;
 while(p.lv<10&&p.xp>=TH[p.lv]){const mh0=maxHp(p);p.lv++;if(!p.dead)p.hp=Math.min(maxHp(p),p.hp+Math.max(0,maxHp(p)-mh0));sparks(p.x,p.y,'#5fd3a0',14);ftxt(p.x,p.y-2.4*M,'레벨 업!','#5fd3a0',true);sfxFor(p,'lvl');
  if(st(p,'lvheal'))p.hp=maxHp(p);
  if(p.lv%2===0){if(p.cards)p.cardQ++;else genCards(p)}
  ftxtFor(p,p.x,p.y-3*M,`${CHARS[p.ch].ab} 강화!`,'#6fb7ff')}}
function rollGrade(){let r=Math.random(),a=0;for(let i=0;i<GRADES.length;i++){a+=GRADES[i].p;if(r<a)return i}return 0}
function genCards(p){
 const md=G.coop?'co':'vs',ok=id=>(!SK[id].c||SK[id].c===p.ch)&&(!SK[id].m||SK[id].m===md)&&(!p.sk[id]||p.sk[id].lv<3)&&!(SKCAP[id]&&sv(p,id)>=SKCAP[id]);
 const own=Object.keys(SK).filter(id=>SK[id].c===p.ch&&ok(id)).sort(()=>Math.random()-.5);
 const com=Object.keys(SK).filter(id=>!SK[id].c&&ok(id)).sort(()=>Math.random()-.5);
 const k=Math.min(own.length,Math.random()<.5?1:2);const ids=own.slice(0,k).concat(com.slice(0,3-k));
 if(!ids.length)return;
 p.cardN++;p.cards=ids.sort(()=>Math.random()-.5).map(id=>{const g=rollGrade(),c={id,g};if(g>=3)c.b=Object.keys(CBON).sort(()=>Math.random()-.5).slice(0,g>=4?2:1);return c});
 let ri=0;p.cards.forEach((c,i)=>{const s=p.cards[ri];if(c.g>s.g||(c.g===s.g&&SK[c.id].c&&!SK[s.id].c))ri=i});p.cardRec=ri;
 p.cardT=p.bot?rnd(.6,2.5):12;
 if(p===G.me)renderCards();
}
function pickCard(p,i){
 const c=p.cards&&p.cards[i];if(!c)return;const s=p.sk[c.id];
 const gm=GRADES[c.g].m,GV=SK[c.id]&&SK[c.id].gv;if(GV){if(s)s.gs=(s.gs!=null?s.gs:GV[s.g])+GV[c.g];}if(s){if(s.m==null)s.m=GRADES[s.g].m*s.lv;s.lv=Math.min(3,s.lv+1);s.g=Math.max(s.g,c.g);s.m+=gm}else{p.sk[c.id]={lv:1,g:c.g,m:gm};if(GV)p.sk[c.id].gs=GV[c.g]}
 if(c.b){p.cbon=p.cbon||{};for(const k of c.b){p.cbon[k]=(p.cbon[k]||0)+CBON[k][0];if(k==='hp')p.hp+=CBON[k][0]}}
 if(c.id==='hp')p.hp+=CB*SK.hp.b*gm;
 ftxtFor(p,p.x,p.y-2.4*M,SK[c.id].n,GRADES[c.g].c,true);
 p.cards=null;if(p.cardQ>0){p.cardQ--;genCards(p)}
 if(p===G.me)renderCards();
}

/* ===== 봇 ===== */
function botSkill(p,q,d){if(p.abCd>0||p.stunT>0||Math.random()<(G.diff==='hard'?.3:.6))return;const ch=p.ch;
 if((ch==='pig'||ch==='turtle')&&d<3*M&&d>1.2*M){p.face=Math.atan2(q.y-p.y,q.x-p.x);useAbility(p)}else if(ch==='rabbit'&&d<6*M){useAbility(p)}else if(ch==='fox'&&d<2.5*M&&p.carry<5){useAbility(p)}else if(ch==='duck'&&p.hp<maxHp(p)*.7){useAbility(p)}else if(ch==='octo'&&d<2.5*M){useAbility(p)}}
function botThink(p){
 if(G.coop){coopBotThink(p);return}
 const rem=G.dur-G.t;p.flee=false;p.atkT=null;p.mode='';
 const ens=[...enemiesOf(p).filter(q=>q.invisT<=0||dist(p,q)<1.2*M),...G.decoys.filter(q=>!q.dead&&q.owner!==p)];
 let ne=null,nd=1e9;for(const q of ens){const d=dist(p,q);if(d<nd){nd=d;ne=q}}
 if(G.storm&&dist(p,G.storm)<G.storm.r+.5*M&&Math.random()<.75){p.flee=true;p.tgt={x:G.storm.x,y:G.storm.y};return}
 const si=p.items.indexOf('shield');if(si>=0)useItem(p,si);
 const bi=p.items.indexOf('bomb');if(bi>=0&&ne&&nd<2*M)useItem(p,bi);
 if(p.cards&&p.cardT<=0)pickCard(p,Math.random()<.35?p.cardRec:Math.floor(Math.random()*p.cards.length));
 if(p.carry>0&&(p.carry>=p.bankThresh||rem<18+p.noise*2||(p.hp<maxHp(p)*.4&&p.carry>12))){p.mode='bank';p.tgt=nearVault(p);
  if(ne&&nd<2.5*M){const sh=p.items.indexOf('shoes');if(sh>=0)useItem(p,sh);if(p.ch==='rabbit'||p.ch==='fox')useAbility(p)}return}
 if(p.hp<maxHp(p)*.6){let bh=null,bhd=9*M;for(const h of G.heals){const d=dist(p,h);if(d<bhd){bhd=d;bh=h}}if(bh&&!(ne&&nd<2*M&&p.hp>maxHp(p)*.3)){p.tgt=bh;return}}
 if(p.hp<maxHp(p)*.3&&ne&&nd<3.5*M){p.flee=true;p.tgt=ne;const sh=p.items.indexOf('shoes');if(sh>=0)useItem(p,sh);return}
 if(G.diff==='hard'){let ld=null,lb=-1;for(const q of enemiesOf(p))if(!q.dead&&q.invisT<=0&&q.bank+q.carry>lb){lb=q.bank+q.carry;ld=q}if(ld&&!ld.bot&&ld.carry>3&&dist(p,ld)<7*M&&p.hp>maxHp(p)*.45){p.tgt=ld;p.atkT=ld;botSkill(p,ld,dist(p,ld));return}}
 if(ne&&nd<(4+p.aggr*3)*M&&(((ne.carry||0)>=12-p.aggr*8&&!(p.peaceT>0))||ne.isDecoy||(p.fightT>0&&ne===p.lastFoe))){if(G.diff!=='easy')botSkill(p,ne,nd);p.tgt=ne;p.atkT=ne;if(p.fightT<=0)p.fightT=rnd(2,4)+p.aggr*4;p.lastFoe=ne;return}
 if(p.fightT>0)p.peaceT=rnd(4,9);p.fightT=0;
 let bm=null,bmd=5*M;for(const m of G.mons){if(m.dead)continue;const d=dist(p,m);if(d<bmd&&(m.k!=='e'||p.lv>=4||G.players.length<4)){bmd=d;bm=m}}
 if(bm&&Math.random()<.9){p.tgt=bm;p.atkT=bm;return}
 let bj=null,bs=0,cnt=0;for(const j of G.jel){if(j.owner===p.id&&j.np>0)continue;if(j.kt>0&&j.kl!==p.id)continue;const d=dist(p,j);if(d<5*M)cnt++;const s=JV[j.type]/(d/M+2);if(s>bs){bs=s;bj=j}}
 const mi=p.items.indexOf('magnet');if(mi>=0&&cnt>=5)useItem(p,mi);
 for(const b of G.boxes){if(!b.on)continue;const d=dist(p,b);if(d<6*M&&1.5/(d/M+2)>bs){bs=9;bj=b}}
 p.tgt=bj||null;
}
function botMove(p,dt){
 p.think-=dt;if(p.think<=0){
  if(p.tgt&&!p.flee&&Math.hypot(p.x-p.lx,p.y-p.ly)<.25*M&&dist(p,p.tgt)>1.5*M){p.avoidT=.7;p.avoidS=Math.random()<.5?1:-1}
  p.lx=p.x;p.ly=p.y;const tk=G.coop?rnd(.7,1.2):rnd(.4,.7);p.think=tk;p.fightT-=tk;p.peaceT-=tk;botThink(p)}
 const t=p.tgt;if(!t||t.dead&&!t.on)return[Math.cos(p.noise+G.t*.7)*.5,Math.sin(p.noise+G.t*.6)*.5];
 let dx=t.x-p.x,dy=t.y-p.y;const d=Math.hypot(dx,dy)||1;
 if(p.atkT&&!p.atkT.dead){const rng=atkRange(p)+(p.atkT.k==='e'?.4*M:p.atkT.k==='b'?1*M:0);
  if(d<rng){if(Math.random()<(G.coop?.12:.3))doAttack(p);}
  else if(!p.atkT.k){p.face=Math.atan2(dy,dx);
   if(((p.ch==='rabbit'&&d<5*M&&d>2.5*M)||((p.ch==='pig'||p.ch==='turtle')&&d<2.8*M)||(p.ch==='octo'&&d<2.5*M)||(p.ch==='duck'&&p.hp<maxHp(p)*.6))&&Math.random()<.25)useAbility(p)}}
 if(p.ch==='fox'&&p.hp<maxHp(p)*.5&&p.lastHit>G.t-.5)useAbility(p);
 if(p.mode==='bank'){if(canBank(p)){startBank(p);return[0,0]}}
 if(p.flee){dx=-dx;dy=-dy}else if(d<.25*M)return[0,0];
 let vx=dx/d,vy=dy/d;
 if(p.avoidT>0){p.avoidT-=dt;const s=p.avoidS;const nx=vx*.35-vy*s,ny=vy*.35+vx*s;vx=nx;vy=ny}
 if(p.atkT&&d<1.2*M&&!p.atkT.k)return[vx*.2,vy*.2];
 return[vx,vy];
}

/* ===== 업데이트 ===== */
function updPlayer(p,dt){
 for(const k in p.stealCd)p.stealCd[k]-=dt;
 p.powT-=dt;p.xpT-=dt;if(!p.dead&&p.st&&p.st.regen&&p.hp<maxHp(p))p.hp=Math.min(maxHp(p),p.hp+st(p,'regen')*dt);if(p.shootT>0)p.shootT-=dt;p.pkT=(p.pkT||0)-dt;p.tauntT=(p.tauntT||0)-dt;if(p.tbuff){p.tbuff.t-=dt;if(p.tbuff.t<=0)p.tbuff=null}p.assnT=(p.assnT||0)-dt;p.vulnT=(p.vulnT||0)-dt;p.pshCd=(p.pshCd||0)-dt;p.pbkCd=(p.pbkCd||0)-dt;p.atkCd-=dt;p.abCd-=dt;p.ultCd-=dt;p.protT-=dt;p.evadeT-=dt;p.invisT-=dt;p.ccImm-=dt;p.swingT-=dt;p.hitFlash-=dt;p.portCd-=dt;p.magT-=dt;p.uT-=dt;p.fullMsg-=dt;p.slowT-=dt;p.confT-=dt;
 if(p.cards)p.cardT-=dt;
 if(p.cards&&!p.bot&&p.cardT<=0)pickCard(p,Math.floor(Math.random()*p.cards.length));
 p.buffs=p.buffs.filter(b=>(b.t-=dt)>0);
 if(p.dead){if(G.coop){coopDead(p,dt);return}p.respT-=dt;if(p.respT<=0)respawn(p);return}
 p.moving=false;
 if(p.stunT>0){p.stunT-=dt;return}
 if(p.kb){moveEnt(p,p.kb.vx*dt,p.kb.vy*dt);p.kb.t-=dt;if(p.kb.t<=0)p.kb=null;return}
 if(p.dash){moveEnt(p,p.dash.vx*dt,p.dash.vy*dt);p.moving=true;dashHits(p);if(!p.dash||p.dead)return;p.dash.t-=dt;if(p.dash.t<=0){if(p.dash.kind==='rabbit'&&p.sk.revade)p.evadeT=sv(p,'revade');p.dash=null}return}
 if(p.bankT>0){if(!canBank(p))p.bankT=0;else{p.bankT-=dt;if(p.bankT<=0)finishBank(p)}return}
 let mx,my;
 let tgt=null;if(p.bot)[mx,my]=botMove(p,dt);else if(p.remote){const r=p.rin||{};mx=+r.x||0;my=+r.y||0;if(r.px!=null&&(+r.fz||0)===(p.fz||0))tgt=r}else{mx=inp.x+inp.kx;my=inp.y+inp.ky}
 if(p.confT>0){mx=-mx;my=-my}
 const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
 if(l>.12){p.moving=true;p.face=Math.atan2(my,mx)}
 const sp=speed(p)*dt;p.walked=true;
 if(tgt){const dx=tgt.px-p.x,dy=tgt.py-p.y,d=Math.hypot(dx,dy);if(d>4*M)p.fz=(p.fz||0)+1;else if(d>.5){const s=Math.min(d,sp*1.35+1);moveEnt(p,dx/d*s,dy/d*s);if(d>2)p.moving=true}}else moveEnt(p,mx*sp,my*sp);
 if(!p.bot&&(p.remote?(p.rin&&+p.rin.atk):inp.atk))doAttack(p);
 for(const pd of PADS)if(dist(p,pd)<1.2*M&&!p.buffs.some(b=>b.pad)){p.buffs.push({v:30,t:2,pad:true});ftxtFor(p,p.x,p.y-2*M,'가속!','#6fb7ff')}
 if(p.portCd<=0)for(const pt of PORTALS)if(dist(p,pt)<.9*M){const o=PORTALS[pt.to];p.x=o.x+M*1.3;p.y=o.y;p.portCd=3;p.fz=(p.fz||0)+1;sparks(o.x,o.y,'#c98bff',14);break}
 for(const h of G.heals)if(!h.used&&dist(p,h)<.8*M&&p.hp<maxHp(p)){h.used=true;const v=Math.round(maxHp(p)*.35*(1+st(p,'heal')/100));p.hp=Math.min(maxHp(p),p.hp+v);ftxt(p.x,p.y-2.2*M,`+${v} 회복`,'#5fe08a',true);sfxFor(p,'heal');sparks(p.x,p.y,'#ff8fb1',12)}
 for(const b of G.boxes)if(b.on&&dist(p,b)<1*M){b.on=false;b.t=20;
  const r=Math.random();
  if(r<.35){scatter(b.x,b.y,4,'n',-1);ftxtFor(p,b.x,b.y-1.4*M,'젤리 +4','#ff9db5',true)}
  else if(r<.48){scatter(b.x,b.y,2,'g',-1);ftxtFor(p,b.x,b.y-1.4*M,'황금 젤리!','#ffc83a',true)}
  else if(r<.6){p.xpT=15;ftxtFor(p,p.x,p.y-2.2*M,'경험치 2배!','#5fd3a0',true);sfxFor(p,'lvl')}
  else if(r<.78){const v=40;p.hp=Math.min(maxHp(p),p.hp+v);ftxtFor(p,p.x,p.y-2.2*M,`+${v} 회복`,'#5fe08a',true);sfxFor(p,'heal')}
  else if(r<.91){p.powT=10;ftxtFor(p,p.x,p.y-2.2*M,'공격력 UP!','#ff6b6b',true);sfxFor(p,'ult')}
  else{p.buffs.push({v:30,t:6});ftxtFor(p,p.x,p.y-2.2*M,'이속 UP!','#6fb7ff',true);sfxFor(p,'dash')}
  sparks(b.x,b.y,'#c98a4a',10)}
}
function updJellies(dt){
 const ps=G.players.filter(p=>!p.dead);
 for(let i=G.jel.length-1;i>=0;i--){const j=G.jel[i];j.t+=dt;j.np-=dt;if(j.kt>0)j.kt-=dt;
  if(j.vx||j.vy){const ox=j.x,oy=j.y;j.x+=j.vx*dt;j.y+=j.vy*dt;const f=Math.pow(.02,dt);j.vx*=f;j.vy*=f;if(Math.abs(j.vx)+Math.abs(j.vy)<5){j.vx=0;j.vy=0}if(!freeAt(j.x,j.y,6)){j.x=ox;j.y=oy;j.vx=-j.vx*.5;j.vy=-j.vy*.5}}
  let taken=false;
  for(const p of ps){if(j.owner===p.id&&j.np>0)continue;if(j.kt>0&&j.kl!==p.id)continue;if(G.coop&&!j.fake&&p.hp>=maxHp(p))continue;const d=dist(p,j);
   let pr=0;if(p.ch==='pig'&&p.uT>0)pr=4*M;if(p.magT>0)pr=Math.max(pr,4*M);
   if(d<pr&&d>1&&!j.fake){const s=9*M*dt/d;j.x+=(p.x-j.x)*Math.min(1,s);j.y+=(p.y-j.y)*Math.min(1,s)}
   if(d<.6*M*(1+(sv(p,'mag')+st(p,'mag'))/100)+(j.type==='b'?.2*M:0)){
    if(j.fake){if(j.owner===p.id)continue;p.slowT=Math.max(p.slowT,.6);ftxtFor(p,p.x,p.y-2*M,'가짜 젤리!','#ff9db5',true);taken=true;break}
    const v=JV[j.type];p.pick=(p.pick||0)+v;if(j.owner>=0&&j.owner!==p.id)p.loot=(p.loot||0)+v;
    if(G.coop){p.bank+=v;sfxFor(p,j.type==='n'?'pick':'gold');{const mh=maxHp(p);let h=0;if(p.hp<mh){h=Math.min(mh-p.hp,j.type==='n'?1:j.type==='g'?2:3);p.hp+=h}h+=phealEat(p);if(h>0)ftxtFor(p,p.x,p.y-1.6*M,'+'+r1(h),'#5fe08a')}if(!j.nx)addXp(p,j.type==='n'?1:j.type==='g'?3:5);taken=true;break}
    if(p.carry+v>100){if(!p.bot&&p.fullMsg<=0){ftxtFor(p,p.x,p.y-2*M,'주머니 가득! 금고로!','#ff9db5',true);p.fullMsg=2}continue}
    p.carry+=v;sfxFor(p,j.type==='n'?'pick':'gold');if(!j.nx)addXp(p,j.type==='n'?1:j.type==='g'?3:5);phealEat(p,true);
    if(j.type!=='n')ftxt(j.x,j.y-M,`+${v}`,'#ffc83a',true);taken=true;break}}
  if(taken)G.jel.splice(i,1)}
}
function updMon(m,dt){
 if(isBoss(m)){if(!m.dead)bossUpd(m,dt);return}
 if(m.dead){if(m.gone)return;m.respT-=dt;if(m.respT<=0){m.dead=false;m.hp=m.max;if(m.k==='n'){const f=randFree();m.x=m.hx=f.x;m.y=m.hy=f.y}else{m.x=m.hx;m.y=m.hy}}return}
 m.cd-=dt;m.hitT-=dt;m.anim-=dt;m.slowT=(m.slowT||0)-dt;m.vulnT=(m.vulnT||0)-dt;if(m.k==='c')return;
 const el=m.k==='e';let tg=tauntOf(m,(el?6:5)*M),bd=tg?dist(m,tg):(el?4:3)*M;
 if(!tg)for(const p of G.players){if(p.dead||p.invisT>0||p.protT>0)continue;const d=dist(m,p);if(d<bd&&Math.hypot(p.x-m.hx,p.y-m.hy)<7*M){bd=d;tg=p}}
 let tx,ty,sp;
 if(tg){tx=tg.x;ty=tg.y;sp=(el?2.3:2.1)*M*(m.slowT>0?.5:1);m.face=Math.atan2(ty-m.y,tx-m.x);if(bd<(el?1.5:1.15)*M&&m.cd<=0){m.cd=el?1.6:1.5;m.anim=.25;hurt({isMon:true,x:m.x,y:m.y},tg,el?12:6)}}
 else{m.wT-=dt;if(m.wT<=0){m.wT=rnd(1.5,3.5);m.wx=m.hx+rnd(-2,2)*M;m.wy=m.hy+rnd(-2,2)*M}tx=m.wx;ty=m.wy;sp=.9*M}
 const dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy);if(d>(tg?.9*M:.2*M)){moveEnt(m,dx/d*sp*dt,dy/d*sp*dt,el?.7*M:.45*M);if(!tg)m.face=Math.atan2(dy,dx)}
}
function runEvent(k){
 if(k==='rain'){G.rainT=15;for(let i=0;i<20;i++)spawnRandJelly();bannerAll('젤리 폭우!','15초 동안 젤리 2배')}
 else if(k==='chest'){const c=mkMon('c',WW/2,WH/2-2*M);c.hp=c.max=70;G.mons.push(c);bannerAll('황금 상자 등장!','중앙에서 부수면 황금 젤리 8개')}
 else{let f=null,bs=-1;const ld=leader();for(let i=0;i<12;i++){const c=randFree();let n=0;for(const p of G.players)if(!p.dead&&dist(p,c)<7*M)n++;let sc=Math.min(n,3)+rnd(0,2);if(ld&&ld.bank>0&&dist(ld,c)<6*M)sc-=2;if(sc>bs){bs=sc;f=c}}G.storm={x:f.x,y:f.y,r:7*M,warn:5,act:10,bt:0};bannerAll('레드존!','빨간 구역에 폭탄이 떨어져요')}
}
function update(dt){
 G.t+=dt;const rem=G.dur-G.t;
 if(rem<=0){if(G.coop){coopEnd(false);return}endGame();return}
 if(G.coop){coopUpdate(dt);if(!running)return}
 G.acc+=G.mult*dt*(G.rainT>0?2:1);G.rainT-=dt;
 const cap=80*G.mult;let cnt=0;for(const j of G.jel)if(j.type==='n')cnt++;
 while(G.acc>=1){G.acc--;if(cnt<cap){spawnRandJelly();cnt++}}
 if(G.t>=G.goldNext){G.goldNext+=20;const n=rem<=30?5:3;for(let i=0;i<n;i++){const a=rnd(0,7),r=rnd(0,2.5)*M;spawnJelly('g',WW/2+Math.cos(a)*r,WH/2+Math.sin(a)*r*.8)}if(!G.goldMsg){G.goldMsg=true;bannerAll('황금 젤리 등장!','맵 중앙에 5점짜리')}}
 while(G.evDone<G.events.length&&G.t>=G.events[G.evDone].t){runEvent(G.events[G.evDone].k);G.evDone++}
 if(G.coop&&rem<=30&&!G.leaderShown){G.leaderShown=true;bannerAll('30초 남았어요!','서둘러 보스를 잡아요')}
 if(!G.coop&&rem<=30&&!G.leaderShown){G.leaderShown=true;G.leaderT=3;bannerAll('마지막 30초!','중앙 황금 젤리 증가 · 1위 위치 공개')}
 G.leaderT-=dt;
 if(G.storm){const s=G.storm;if(s.warn>0)s.warn-=dt;else{s.act-=dt;s.bt-=dt;
  while(s.bt<=0&&s.act>0){s.bt+=.22;const a=rnd(0,7),rr=Math.sqrt(Math.random())*s.r;G.bombs.push({x:s.x+Math.cos(a)*rr,y:s.y+Math.sin(a)*rr,t:1.1})}
  if(s.act<=0)G.storm=null}}
 for(const b of G.bombs){b.t-=dt;if(b.t<=0){const R2=1.4*M;ring(b.x,b.y,R2);sparks(b.x,b.y,'#ff7a2a',14);sfxAt('boom',b.x,b.y);
  for(const p of G.players)if(!p.dead&&dist(p,b)<R2){hurt(null,p,26);if(!p.dead&&!p.kb){const a=Math.atan2(p.y-b.y,p.x-b.x);p.kb={vx:Math.cos(a)*5*M,vy:Math.sin(a)*5*M,t:.15}}}
  for(const m of G.mons)if(!m.dead&&m.k!=='c'&&dist(m,b)<R2){m.hp-=26;m.hitT=.12;if(m.hp<=0){m.dead=true;m.respT=m.k==='e'?35:(G.coop&&G.phase==='boss'?12:4);scatter(m.x,m.y,2,'n',-1)}}}}
 G.bombs=G.bombs.filter(b=>b.t>0);
 for(const p of G.players)p.inWell=false;
 for(const w of G.wells){w.t-=dt;const o=G.players.find(q=>q.id===w.o);if(!o)continue;const hpr=(G.coop?.1:.06)*(1+(sv(o,'hpow')+st(o,'hpow'))/100);
  for(const p of G.players){if(p.dead||dist(p,w)>w.r)continue;if(p!==o&&!G.coop)continue;p.inWell=true;const h0=p.hp;p.hp=Math.min(maxHp(p),p.hp+maxHp(p)*hpr*dt);if(G.coop&&p!==o&&p.hp>h0)o.supT=G.t;p.wh=(p.wh||0)+(p.hp-h0);if(p.wh>=4){ftxt(p.x+rnd(-6,6),p.y-2.1*M,'+'+Math.round(p.wh),'#5fe08a');p.wh=0}if(p===o&&sv(o,'hspd')&&!p.buffs.some(b=>b.well))p.buffs.push({v:sv(o,'hspd'),t:.3,well:true})}}
 G.wells=G.wells.filter(w=>w.t>0);
 for(const z of G.slowz||[]){z.t-=dt;const o=G.players.find(q=>q.id===z.o);if(!o)continue;for(const q of enemiesOf(o))if(!q.dead&&dist(q,z)<z.r)q.slowT=Math.max(q.slowT,.4)}if(G.slowz)G.slowz=G.slowz.filter(z=>z.t>0);
 updShots(dt);
 for(const b of G.boxes)if(!b.on){b.t-=dt;if(b.t<=0)b.on=true}
 for(const h of G.heals)h.t-=dt;G.heals=G.heals.filter(h=>!h.used&&h.t>0);
 if(G.t>=G.healNext){G.healNext=G.t+20;if(G.heals.length<G.healMax){let f=null;for(let i=0;i<20;i++){const c=randFree();if(Math.hypot(c.x-WW/2,c.y-WH/2)>6*M&&!G.heals.some(h=>dist(h,c)<8*M)){f=c;break}}if(f)G.heals.push({x:f.x,y:f.y,t:30,used:false})}}
 for(const p of G.players){if(p.remote){procRemote(p);if(p.lx!=null){const e=Math.hypot(p.x-p.lx,p.y-p.ly);if(e>2)p.fzA=(p.fzA||0)+e}const bx=p.x,by=p.y;p.walked=false;updPlayer(p,dt);if(!p.walked)p.fzA=(p.fzA||0)+Math.hypot(p.x-bx,p.y-by);if(p.fzA>.6*M||p.dead&&p.fzA>2){p.fz=(p.fz||0)+1;p.fzA=0}else if(p.walked&&!p.kb)p.fzA=Math.max(0,(p.fzA||0)-dt*M);p.lx=p.x;p.ly=p.y}else updPlayer(p,dt)}
 const ps=G.players;for(let i=0;i<ps.length;i++)for(let k=i+1;k<ps.length;k++){const a=ps[i],b=ps[k];if(a.dead||b.dead)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<R*1.8&&d>.01){const o=(R*1.8-d)/2;moveEnt(a,-dx/d*o,-dy/d*o);moveEnt(b,dx/d*o,dy/d*o)}}
 for(const m of G.mons)updMon(m,dt);
 G.mons=G.mons.filter(m=>!m.gone);
 updJellies(dt);
 for(const f of G.fx){f.t-=dt;if(!f.ring){f.x+=f.vx*dt;f.y+=f.vy*dt}}G.fx=G.fx.filter(f=>f.t>0);
 for(const t of G.txt){t.t-=dt;t.y-=40*dt}G.txt=G.txt.filter(t=>t.t>0);
 for(const f of G.feed)f.t-=dt;const fl=G.feed.length;G.feed=G.feed.filter(f=>f.t>0);if(fl!==G.feed.length)G.feedDirty=true;
 if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').style.opacity=0}
}
function leader(){let b=null;for(const p of G.players)if(!b||p.bank>b.bank)b=p;return b}
