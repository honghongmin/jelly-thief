/* ===== 장비 데이터 ===== */
const PARTS=[{k:'w',n:'무기',main:'atk'},{k:'h',n:'모자',main:'cd'},{k:'a',n:'갑옷',main:'hp'},{k:'g',n:'장갑',main:'drop'},{k:'s',n:'신발',main:'spd'}];
const PART_EMO={w:'🗡️',h:'🎩',a:'🦺',g:'🧤',s:'👟'};
const PART=Object.fromEntries(PARTS.map(p=>[p.k,p]));
const IG=[{n:'일반',c:'#a9a9b6'},{n:'레어',c:'#3d8fe6'},{n:'에픽',c:'#9b55e8'},{n:'유니크',c:'#ffc61a'},{n:'레전드',c:'#ff4d2e'}];
const ITYPES={
 dagger:{p:'w',c:'fox',n:'단검',sig:{crit:4}},pdagger:{p:'w',c:'fox',n:'독 단검',sig:{atkcd:4}},ksword:{p:'w',c:'turtle',n:'한손검',sig:{dmgred:2}},kshield:{p:'w',c:'turtle',n:'기사 방패',sig:{hp:3}},
 hbow:{p:'w',c:'rabbit',n:'사냥꾼 활',sig:{crit:3}},rbow:{p:'w',c:'rabbit',n:'연사 활',sig:{atkcd:2.5}},gaxe:{p:'w',c:'pig',n:'양손 도끼',sig:{stun5:5}},haxe:{p:'w',c:'pig',n:'한손 도끼',sig:{atkcd:2.5}},
 staff:{p:'w',c:'octo',n:'지팡이',sig:{bossdmg:8}},wand:{p:'w',c:'octo',n:'마법봉',sig:{cd:1.5}},book:{p:'w',c:'duck',n:'마법서',sig:{heal:30}},fstaff:{p:'w',c:'duck',n:'요정 지팡이',sig:{spd:1.5}},
 beanie:{p:'h',n:'털모자',sig:{hp:2.5}},capb:{p:'h',n:'야구모자',sig:{spd:1.5}},wizard:{p:'h',n:'마법사 모자',sig:{xp:10}},crown:{p:'h',n:'왕관',sig:{gold:20}},helmet:{p:'h',n:'헬멧',sig:{ccres:20}},
 vest:{p:'a',n:'조끼',sig:{drop:8}},hoodie:{p:'a',n:'후드티',sig:{heal:30}},plate:{p:'a',n:'판금 갑옷',sig:{dmgred:2}},cape:{p:'a',n:'망토',sig:{flee:20}},life:{p:'a',n:'구명조끼',sig:{resp:.8}},
 mitten:{p:'g',n:'벙어리장갑',sig:{mag:15}},boxing:{p:'g',n:'권투장갑',sig:{atkcd:2.5}},spiky:{p:'g',n:'가시장갑',sig:{reflect:8}},rubber:{p:'g',n:'고무장갑',sig:{bank:20}},
 sneaker:{p:'s',n:'운동화',sig:{cd:1.5}},boots:{p:'s',n:'장화',sig:{ccres:30}},wing:{p:'s',n:'날개 신발',sig:{killspd:20}},roller:{p:'s',n:'롤러스케이트',sig:{spd:2}}
};
const OLDW={hammer:'gaxe',pan:'ksword',fish:'dagger',candy:'staff',toy:'fstaff'},CLSW={fox:'dagger',turtle:'ksword',rabbit:'hbow',pig:'gaxe',octo:'staff',duck:'book'};
const STN={evade:['회피율','%'],crit:['치명타율','%'],bossdmg:['보스 추가 피해','%'],atk:['공격력','%'],spd:['이동속도','%'],hp:['최대 체력','%'],cd:['스킬 쿨타임 감소','%'],atkcd:['공격 속도','%'],drop:['맞을 때 흘리는 젤리 감소','%'],mag:['젤리 줍는 범위','%'],bank:['보관 속도','%'],mons:['몬스터 피해','%'],xp:['경험치','%'],leech:['때릴 때 체력 회복','',''],killheal:['처치 시 체력 회복',''],
 loot1:['때리면 젤리 더 흘림','개'],stun5:['때릴 때 기절 확률','%'],range:['공격 사거리','m'],skpow:['스킬 강화','%'],hpow:['샘 회복량','%'],revive:['부활 속도','%'],critdmg:['치명타 피해','%'],regen:['초당 체력 회복',''],ashield:['방패 돌진 보호막(최대 체력의)','%'],knock:['때리면 밀쳐냄',''],gold:['경기 보상 골드','%'],ccres:['기절·둔화 저항','%'],heal:['힐팩 회복량','%'],dmgred:['받는 피해 감소','%'],flee:['맞으면 잠깐 이속','%'],resp:['부활 시간 감소','초'],reflect:['피해 반사','%'],killspd:['처치하면 이속','%'],
 inv2:['불굴: 한 판에 한 번 쓰러질 때 체력 1로 버팀',''],bank5:['대결 보관 점수 +8% · 협동 보스 피해 +10%',''],lvheal:['레벨업하면 체력 전부 회복','']};
const OPTR={atk:[2,4],spd:[2,4],hp:[3,6],cd:[2,4],atkcd:[2,4],drop:[3,6],mag:[5,10],bank:[5,10],mons:[5,10],xp:[3,6],leech:[1,2],killheal:[5,10]};/*옛 기준 (이전 장비 변환용)*/
const OPTW={evade:.45,crit:.6,bossdmg:1.6,atk:1,spd:.5,hp:1.2,cd:.5,atkcd:1.2,drop:1.2,mag:2,bank:2,mons:2,xp:1.5,leech:.4,killheal:1.2,stun5:.75,dmgred:.4,reflect:.8,ashield:3,ccres:2,critdmg:2,regen:.06,skpow:2,hpow:2.5,revive:3},OLDG=[1,1.25,1.5,1.8,2.2];
const AOPT=['evade','crit','bossdmg','atk','spd','hp','cd','atkcd','drop','mag','bank','mons','xp','leech','killheal'],WOPT={pig:['atk','atkcd','hp','leech','stun5'],turtle:['dmgred','hp','ashield','ccres','regen'],fox:['atkcd','evade','crit','critdmg','spd'],rabbit:['atkcd','crit','critdmg','spd','bossdmg'],octo:['cd','skpow','bossdmg','atk','atkcd'],duck:['hpow','cd','atkcd','spd','revive']};
function optVal(k,g,f=rnd(.45,.55)){return r1(f*OPTB[g]*OPTW[k])}
function sigOf(it){const o={};if(it.g<1)return o;const S=ITYPES[it.t].sig;for(const k in S){const v=S[k];o[k]=SIGFLAG.includes(k)||v<0?v:r1(v*SIGM[it.g])}return o}
const GMUL=[1,1.25,1.5,1.8,2.2],MAINB=[3,8,16,30,50],OPTB=[2,5,9,15,24],OPTB0=[3,5,8,11,15],SPDB=[2,5,8,12,18],CDB=[2,4,8,12,18],NOPT=[0,0,1,2,3],SIGM=[0,1,1.4,2,2.8],SPECIALS=['inv2','bank5','lvheal'],SIGFLAG=['knock','loot1'];
const PROCS={w:['p5x','pks'],a:['psh','plow'],s:['pdash','pbank'],h:['pcd','phl'],g:['pslow','pjl']};
const PRN={p5x:['연타 강타',l=>`${l>1?3:4}번째 공격마다 피해 ${l>1?1.6:1.4}배 (대결 ${l>1?1.35:1.25}배)`],pks:['추격자',l=>`체력 50% 이하인 적·보스에게 피해 +${l>1?40:20}%`],psh:['젤리 방패',l=>`맞을 때 ${l>1?25:15}% 확률로 보호막 (재사용 ${l>1?6:8}초)`],plow:['버티기',l=>`체력 ${l>1?40:30}% 이하일 때 받는 피해 -${l>1?30:20}%`],pdash:['질주 본능',l=>`공격이 맞으면 ${l>1?20:10}% 확률로 ${l>1?3:2}초간 이속 +${l>1?35:25}%`],pbank:['회피 본능',l=>`맞으면 ${l>1?3:2}초간 이속 +${l>1?35:25}% (재사용 6초)`],pcd:['영감',l=>`공격이 맞으면 ${l>1?15:10}% 확률로 스킬 쿨타임 ${l>1?1.5:1}초 감소`],phl:['흡혈',l=>`공격이 맞으면 ${l>1?25:20}% 확률로 체력 ${l>1?14:8} 회복`],pslow:['끈적이',l=>`공격이 맞으면 ${l>1?25:15}% 확률로 ${l>1?1.5:1}초 둔화 (보스 포함)`],pjl:['털이범',l=>`대결: ${l>1?50:30}% 확률로 젤리 1개 더 흘림 · 협동: 보스 피해 +${l>1?10:6}%`]};
const PCT=['evade','crit','bossdmg','atk','spd','hp','cd','atkcd','drop','mag','bank','mons','xp','gold','skpow','hpow','revive','ashield','critdmg','ccres','heal','dmgred','reflect','killspd','flee'];
const ENH=[null,[100,0,0],[100,0,0],[100,0,0],[80,20,0],[80,20,0],[80,20,0],[60,35,5],[60,35,5],[60,35,5],[40,50,10],[40,50,10],[40,50,10],[25,60,15],[25,60,15],[25,60,15]];
const FREE_TAB=[.6,.3,.1,0,0],RANK1_TAB=[0,.7,.27,.025,.005],PITY_U=50,PITY_L=200,GIFT_DAYS=3,GIFT_GAMES=10,INV_MAX=150,DRAW={n:{c:500,p:[.62,.28,.09,.009,.001],n:'일반 뽑기'},p:{c:2000,p:[0,.6,.365,.03,.005],n:'고급 뽑기'}},PROT_COST=3000;
const uid6=()=>Math.random().toString(36).slice(2,8);
function makeItem(type,g){
 const it={id:uid6()+Date.now().toString(36).slice(-3),t:type,g,lv:0,o:[]};
 const wc=ITYPES[type].p==='w'&&ITYPES[type].c,keys=(wc&&WOPT[wc]?WOPT[wc].slice():AOPT.slice()).sort(()=>Math.random()-.5).slice(0,NOPT[g]);
 for(const k of keys)it.o.push([k,optVal(k,g)])
 if(g===4)it.sp=pick(SPECIALS);
 if(g>=3)it.pr=pick(PROCS[ITYPES[type].p]);
 return it;
}
function rollItem(tab){tab=liveTab(tab);const r=Math.random();let a=0,g=0;for(let i=0;i<5;i++){a+=tab[i];if(r<a){g=i;break}}const pk=pick(PARTS).k;return makeItem(pick(Object.keys(ITYPES).filter(t=>ITYPES[t].p===pk)),g)}
function mainVal(it,lv=it.lv){const m=PART[ITYPES[it.t].p].main;return r1((m==='spd'?SPDB:m==='cd'?CDB:m==='drop'?OPTB:MAINB)[it.g]*(1+lv*.05))}
function itemRaw(it){const o={},add=(k,v)=>o[k]=r1((o[k]||0)+v);const P=PART[ITYPES[it.t].p];add(P.main,mainVal(it));{const S=sigOf(it);for(const k in S)add(k,S[k])}for(const[k,v]of it.o)add(k,v);if(it.sp)o[it.sp]=1;if(it.pr&&it.g>=3)o['pr_'+it.pr]=Math.max(o['pr_'+it.pr]||0,it.g>=4?2:1);return o}
function rawStats(items){const o={};for(const it of items){if(!it)continue;const r=itemRaw(it);for(const k in r)o[k]=r1((o[k]||0)+r[k])}return o}
function modeStats(raw,em){const o={};for(const k in raw){let v=raw[k];if(k.startsWith('pr_')){o[k]=v;continue}if(em!=='unl'){if(k==='atkcd'){}else if(PCT.includes(k))v=v>30?Math.min(60,30+(v-30)/2):v;else if(!['knock','inv2','bank5','lvheal'].includes(k))v=v*.7}if(k==='spd')v=Math.min(25,v);if(k==='evade')v=Math.min(35,v);if(k==='crit')v=Math.min(50,v);o[k]=r1(v)}return o}
function emEff(){return cfg.mode==='coop'?'unl':cfg.em}
function gearScore(items){let s=0;for(const it of items){if(it)s+=[10,20,35,55,80][it.g]*(1+it.lv*.06)}return Math.round(s)}
function fmtStat(k,v){const n=STN[k]||[k,''];if(['knock','inv2','bank5','lvheal'].includes(k))return n[0];const sign=v<0?'':'+';return `${n[0]} ${sign}${r1(v)}${n[1]}`}
function itemName(it){return `${ITYPES[it.t].n}${it.lv?' +'+it.lv:''}`}
function sellPrice(it){return [50,120,300,800,2000][it.g]+it.lv*it.lv*20}
function enhCost(it){if(ACC&&gs()===2)return 0;const t=it.lv+1;return Math.round(100*t*(1+it.g*.5)*(t>=13?3:t>=10?2:1))}
function lookOf(eq){return 'whags'.split('').map(k=>{const it=eq[k];return it?`${it.t}.${it.g}`:'-'}).join('|')}
const VSD={easy:{gold:.5,pw:.7},normal:{gold:1,pw:1},hard:{gold:1.5,pw:1.3}};
function myGearScore(){try{return ACC?gearScore(Object.values(eqItems())):50}catch(e){return 50}}
function botLoadout(target,ch){const eq={},B=[10,20,35,55,80],per=target?target/5:0;for(const P of PARTS){const ts=Object.keys(ITYPES).filter(t=>ITYPES[t].p===P.k&&(P.k!=='w'||!ch||ITYPES[t].c===ch));let g,lv;
 if(!per){g=Math.random()<.8?0:1;lv=Math.floor(rnd(0,3))}else{const t=per*rnd(.8,1.2);g=0;for(let i=4;i>=0;i--)if(B[i]<=t){g=i;break}lv=Math.max(0,Math.min(15,Math.round((t/B[g]-1)/.12)))}
 const it=makeItem(pick(ts),g);it.lv=lv;eq[P.k]=it}return{st:modeStats(rawStats(Object.values(eq)),cfg.em),look:lookOf(eq)}}

/* ===== 계정 ===== */
let ACC=null,accTimer=null;
const UIDA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function genUid(){let s='';for(let i=0;i<10;i++)s+=UIDA[Math.floor(Math.random()*UIDA.length)];return s}
function fmtUid(u){return u?u.slice(0,5)+'-'+u.slice(5):''}
function normUid(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
function newAcc(name){
 const a={v:2,name,nameAt:0,gold:3000,prot:0,inv:{},eq:{},rec:{g:0,w:0,best:0,steal:0,kill:0,ch:{},fr:{}},tut:0,em:'basic',ch:'fox',created:Date.now(),u:Date.now()};
 a.eqw={};[['beanie'],['vest'],['mitten'],['sneaker']].forEach(([t])=>{const it=makeItem(t,0);it.b=1;a.inv[it.id]=it;a.eq[ITYPES[t].p]=it.id});
 for(const c in CLSW){const it=makeItem(CLSW[c],0);it.b=1;a.inv[it.id]=it;a.eqw[c]=it.id}a.wfix=1;
 return a;
}
function accFix(a){a.inv=a.inv||{};a.eq=a.eq||{};a.box=a.box||{};a.mbox=a.mbox||[];if(!a.optv2){for(const id in a.inv){const it=a.inv[id];if(!it||!it.o||!(it.g>=0))continue;for(const o of it.o){const f=OPTB[it.g]/OPTB0[it.g]*(o[0]==='atkcd'?1.5:1);o[1]=r1(o[1]*f)}}a.optv2=1}a.ptk=a.ptk|0;
 if(!a.wfix){a.eqw=a.eqw||{};for(const id in a.inv){const it=a.inv[id];if(it&&OLDW[it.t])it.t=OLDW[it.t]}const ow=a.eq.w&&a.inv[a.eq.w];if(ow&&ITYPES[ow.t]&&ITYPES[ow.t].c)a.eqw[ITYPES[ow.t].c]=ow.id;delete a.eq.w;
  for(const c in CLSW){const it=makeItem(CLSW[c],0);it.b=1;a.inv[it.id]=it;let best=null;for(const id in a.inv){const x=a.inv[id];if(x&&ITYPES[x.t]&&ITYPES[x.t].c===c&&(!best||itemPow(x)>itemPow(best)))best=x}a.eqw[c]=best?best.id:it.id}a.wfix=1}
 for(const id in a.inv){const it=a.inv[id];if(!it||!ITYPES[it.t])delete a.inv[id]}if(!a.optfix){for(const id in a.inv){const it=a.inv[id];if(!it||!it.o||!(it.g>=0))continue;it.o=it.o.filter(o=>OPTW[o[0]]).slice(0,NOPT[it.g]);for(const o of it.o){const R=o[0]==='cd'&&a.cdfix?[1,2]:OPTR[o[0]],old=(R[0]+R[1])/2*OLDG[it.g];o[1]=optVal(o[0],it.g,.45*o[1]/old)}}a.optfix=1;a.cdfix=1}for(const id in a.inv){const it=a.inv[id];if(it&&it.g>=3&&!it.pr&&ITYPES[it.t])it.pr=pick(PROCS[ITYPES[it.t].p])}a.eq=a.eq||{};a.rec=a.rec||{g:0,w:0,best:0,steal:0,kill:0,ch:{},fr:{}};a.rec.ch=a.rec.ch||{};a.rec.fr=a.rec.fr||{};for(const id in a.inv){const it=a.inv[id];it.o=it.o||[];it.id=id}for(const k in a.eq)if(!a.inv[a.eq[k]])delete a.eq[k];return a}
let ACCDEL=false;
function accWipe(){ACCDEL=true;clearTimeout(accTimer);const u=LS.get('jelly_uid');if(u)LS.del('jelly_acc_'+u);LS.del('jelly_uid');ACC=null;running=false;const d=$('deldlg');if(d)d.hidden=false}
function accSave(now){
 if(!ACC||ACCDEL)return;ACC.u=Date.now();const uid=LS.get('jelly_uid');LS.set('jelly_acc_'+uid,JSON.stringify(ACC));
 clearTimeout(accTimer);const push=()=>{netReady().then(()=>Net.set(`users/${uid}`,ACC)).catch(()=>{})};
 if(now)push();else accTimer=setTimeout(push,700);
}
function invList(){return Object.values(ACC.inv)}
/* ----- 장비 상자 ----- */
const BOXMAX=20,BOXT={co_easy:{n:'쉬움 보스 상자',c:'#3d8fe6',tab:()=>DIFF.easy.tab},co_normal:{n:'보통 보스 상자',c:'#9b55e8',tab:()=>DIFF.normal.tab},co_hard:{n:'어려움 보스 상자',c:'#ff4d2e',tab:()=>DIFF.hard.tab},vs1:{n:'대결 1등 상자',c:'#ffc61a',tab:()=>RANK1_TAB},vs1h:{n:'대결 1등 상자 (어려움)',c:'#ff8a1a',tab:()=>[0,.55,.38,.06,.01]},vs:{n:'대결 상자',c:'#a9a9b6',tab:()=>DRAW.n.p}};
function boxN(t){return (ACC.box&&ACC.box[t])|0}
function boxSlots(b){b=b||ACC.box||{};let s=0;for(const t in b)if(b[t]>0)s+=Math.ceil(b[t]/BOXMAX);return s}
function invUsed(){return invList().length+boxSlots()}
function canBox(t){const n=boxN(t);return (n>0&&n%BOXMAX!==0)||invUsed()<INV_MAX}
function giveBox(t){if(!BOXT[t]||!canBox(t))return false;ACC.box=ACC.box||{};ACC.box[t]=boxN(t)+1;return true}
function boxMaxOpen(t){const n=boxN(t);let best=0;for(let k=1;k<=n;k++){const b=Object.assign({},ACC.box);b[t]=n-k;if(invList().length+k+boxSlots(b)<=INV_MAX)best=k;else break}return best}
function openBox(t,k){k=Math.min(k,boxMaxOpen(t));if(k<1)return null;const got=[],tab=BOXT[t].tab();for(let i=0;i<k;i++){const x=rollItem(tab);ACC.inv[x.id]=x;got.push(x);if(x.g>=3)rareAnn(x)}ACC.box[t]=boxN(t)-k;if(ACC.box[t]<=0)delete ACC.box[t];accSave(true);return got}
function boxCell(t,n){const b=document.createElement('button');b.className='cell boxc';b.style.setProperty('--gc',BOXT[t].c);const e=document.createElement('span');e.className='bxe';e.textContent='📦';const nm=document.createElement('small');nm.className='bxn';nm.textContent=BOXT[t].n.replace(' 상자','').replace(' (어려움)','·어');const c=document.createElement('i');c.className='bxc';c.textContent='×'+n;b.append(e,nm,c);b.addEventListener('click',()=>{if(sellMode||synMode)return;boxDlg(t)});return b}
let boxCur=null,boxK=1;
function boxDlg(t){boxCur=t;boxK=Math.max(1,Math.min(boxK,boxN(t)));boxUpd();$('boxdlg').hidden=false;sfx('click')}
function boxUpd(){const t=boxCur,n=boxN(t),mx=boxMaxOpen(t);if(!n){$('boxdlg').hidden=true;return}boxK=Math.max(1,Math.min(boxK,n));$('boxt').textContent='📦 '+BOXT[t].n;const tb=BOXT[t].tab(),pc=tb.map((p,i)=>p>0?`${IG[i].n} ${r1(p*100)}%`:'').filter(Boolean).join(' · ');$('boxinfo').textContent=`가진 개수 ${n}개 · 한 개 열면 장비 1개\n${pc}`;$('boxn').textContent=boxK;$('boxmsg').textContent=mx<1?'가방에 빈칸이 없어요. 장비를 먼저 팔아 주세요':boxK>mx?`가방 빈칸이 부족해요 (지금 최대 ${mx}개)`:'';$('boxgo').disabled=mx<1||boxK>mx}
$('boxm').addEventListener('click',()=>{boxK--;boxUpd()});$('boxp').addEventListener('click',()=>{boxK++;boxUpd()});
$('boxmax').addEventListener('click',()=>{boxK=Math.max(1,boxMaxOpen(boxCur)||boxN(boxCur));boxUpd()});
$('boxx').addEventListener('click',()=>{$('boxdlg').hidden=true});
$('boxgo').addEventListener('click',()=>{const got=openBox(boxCur,boxK);if(!got)return boxUpd();$('boxdlg').hidden=true;renderBag();showDraw(got,got.length)});
function eqItems(ch=cfg.ch){const o={};for(const P of PARTS){const id=P.k==='w'?(ACC.eqw||{})[ch]:ACC.eq[P.k];if(id&&ACC.inv[id])o[P.k]=ACC.inv[id]}return o}
function allEq(){return Object.values(ACC.eq).concat(Object.values(ACC.eqw||{}))}
function eqSlot(it){const T=ITYPES[it.t];return T.p==='w'?(ACC.eqw||{})[T.c]:ACC.eq[T.p]}
function setEq(it,on){const T=ITYPES[it.t];if(T.p==='w'){ACC.eqw=ACC.eqw||{};if(on)ACC.eqw[T.c]=it.id;else delete ACC.eqw[T.c]}else{if(on)ACC.eq[T.p]=it.id;else delete ACC.eq[T.p]}}
const clsName=c=>CHARS[c]?CHARS[c].name:'';
function myRaw(){return rawStats(Object.values(eqItems()))}
function myLook(){return lookOf(eqItems())}
async function accBoot(){
 const uid=LS.get('jelly_uid');
 if(uid){try{ACC=accFix(JSON.parse(LS.get('jelly_acc_'+uid)||'null'))}catch(e){ACC=null}
  const TO=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),ms))]);
  try{await TO(netReady(),8000);const bn=await TO(Net.get(`bans/${uid}`),5000).catch(()=>null);if(bn&&bn.del){accWipe();return}const r=await TO(Net.get(`users/${uid}`),6000);if(r&&(!ACC||(r.u||0)>(ACC.u||0))){ACC=accFix(r);LS.set('jelly_acc_'+uid,JSON.stringify(ACC))}else if(ACC&&!r)accSave(true)}catch(e){}
  if(ACC){afterLogin();return}}
 if(!LANG){showScreen('langsel');return}
 showScreen('start');
}
function afterLogin(){setTimeout(()=>{liveBoot();giftBoot();annBoot();mailBadge();attBoot()},0);cfg.em=ACC.em||'basic';cfg.ch=ACC.ch||'fox';cfg.mode=ACC.mode||'vs';cfg.diff=ACC.diff||'normal';optSync();NICK=ACC.name;myPub();menuRefresh();showScreen('menu');socialBoot();if(!ACC.tut)showTut(guideShow)}
$('stgo').addEventListener('click',()=>{
 const n=$('stname').value.trim().slice(0,8);if(n.length<2){$('stmsg').textContent='닉네임은 2~8글자로 정해 주세요';return}
 const uid=genUid();LS.set('jelly_uid',uid);ACC=newAcc(n);accSave(true);sfx('lvl');afterLogin();showCode(true);
});
$('stload').addEventListener('click',async()=>{
 const u=normUid($('stcode').value);if(u.length!==10){$('stmsg').textContent='계정 코드 10자리를 입력하세요';return}
 $('stmsg').textContent='불러오는 중…';
 try{await netReady();const r=await Net.get(`users/${u}`);if(!r){$('stmsg').textContent='그 코드의 계정을 찾지 못했어요';return}
  LS.set('jelly_uid',u);ACC=accFix(r);LS.set('jelly_acc_'+u,JSON.stringify(ACC));afterLogin()}catch(e){$('stmsg').textContent='연결에 실패했어요. 잠시 후 다시 해 주세요'}
});
$('sthave').addEventListener('click',()=>{$('stloadbox').hidden=false;$('sthave').hidden=true});
let NICK='';
/* 내 정보 */
function openMe(){
 $('mename').textContent=ACC.name;$('mecode').textContent='●●●●●-●●●●●';$('meshow').textContent='코드 보기';
 const left=7*864e5-(Date.now()-(ACC.nameAt||0));
 $('menick').disabled=left>0;$('menickmsg').textContent=left>0?`닉네임은 ${Math.ceil(left/864e5)}일 뒤에 바꿀 수 있어요`:'닉네임은 1주일에 한 번 바꿀 수 있어요';
 $('mecodemsg').textContent='';showScreen('me');
}
$('meshow').addEventListener('click',()=>{const sh=$('mecode').textContent.includes('●');$('mecode').textContent=sh?fmtUid(LS.get('jelly_uid')):'●●●●●-●●●●●';$('meshow').textContent=sh?'코드 숨기기':'코드 보기'});
$('mecopy').addEventListener('click',e=>copyTxt(fmtUid(LS.get('jelly_uid')),e.currentTarget));
$('menick').addEventListener('click',()=>{const n=$('menewname').value.trim().slice(0,8);if(n.length<2){$('menickmsg').textContent='2~8글자로 정해 주세요';return}
 if(Date.now()-(ACC.nameAt||0)<7*864e5)return;ACC.name=n;ACC.nameAt=Date.now();NICK=n;accSave(true);netReady().then(()=>Net.set(`users/${nameKey(n)}/${myPub()}`,true)).catch(()=>{});presence();sfx('card');openMe()});
$('meload').addEventListener('click',async()=>{const u=normUid($('meother').value);if(u.length!==10){$('mecodemsg').textContent='계정 코드 10자리를 입력하세요';return}
 if(u===LS.get('jelly_uid')){$('mecodemsg').textContent='지금 쓰고 있는 계정이에요';return}
 try{await netReady();const r=await Net.get(`users/${u}`);if(!r){$('mecodemsg').textContent='그 코드의 계정을 찾지 못했어요';return}LS.set('jelly_uid',u);ACC=accFix(r);LS.set('jelly_acc_'+u,JSON.stringify(ACC));afterLogin()}catch(e){$('mecodemsg').textContent='연결에 실패했어요'}});
$('meback').addEventListener('click',()=>{menuRefresh();showScreen('menu')});

/* ===== 가방·장비창 ===== */
let bagFilter='all',bagSort='g',sellMode=false,sellSel=new Set(),detId=null,synMode=false,synSel=[];
function itemCell(it,opts={}){
 const b=document.createElement('button');b.className='cell';b.style.setProperty('--gc',IG[it.g].c);
 const src=iconOf(it.t,it.g);if(src){const im=document.createElement('img');im.src=src;im.alt='';b.append(im)}else{const sp=document.createElement('span');sp.className='ab';sp.textContent=LANG==='en'?tr(ITYPES[it.t].n).split(' ')[0].slice(0,6):ITYPES[it.t].n.slice(0,2);b.append(sp)}
 {const pt=document.createElement('i');pt.className='pt';pt.textContent=PART_EMO[ITYPES[it.t].p];pt.title=PART[ITYPES[it.t].p].n;b.append(pt)}
 if(it.lv){const l=document.createElement('i');l.className='lv';l.textContent='+'+it.lv;b.append(l)}
 if(opts.eq){const e=document.createElement('i');e.className='eqm';e.textContent='E';b.append(e)}
 if(it.b){const e=document.createElement('i');e.className='bound';e.textContent='🔒';b.append(e)}
 if(ITYPES[it.t].c){const e=document.createElement('i');e.className='clsb';e.textContent=clsName(ITYPES[it.t].c);b.append(e)}
 if(opts.sel){b.classList.add('sel')}
 b.title=itemName(it);return b;
}
function renderBagCh(){const box=$('bagch');if(!box)return;box.textContent='';for(const c of CH_IDS){const b=document.createElement('button');b.className='pill';b.setAttribute('aria-pressed',String(c===cfg.ch));b.textContent=CHARS[c].name;b.addEventListener('click',()=>{if(cfg.ch===c)return;cfg.ch=c;ACC.ch=c;accSave();presence();sfx('click');renderBag();eqPreview()});box.append(b)}}
function openBag(){sellMode=false;sellSel.clear();synMode=false;synSel=[];$('brief').hidden=true;renderBag();showScreen('bag');eqPreview()}
function renderBag(){
 $('bgold').textContent=gnum(ACC.gold);$('bprot').textContent=ACC.prot||0;
 const eq=eqItems();
 for(const P of PARTS){const box=$('es_'+P.k);box.textContent='';const it=eq[P.k];
  if(it){const c=itemCell(it);c.addEventListener('click',()=>openDet(it.id));box.append(c)}else{const e=document.createElement('div');e.className='cell empty';e.textContent=P.n;box.append(e)}}
 renderBagCh();
 const tot=modeStats(myRaw(),emEff()),sl=$('estats');sl.textContent='';
 {const gsv=gearScore(Object.values(eqItems())),be=$('bgs');be.textContent='⚔️ 장비 점수';const bb=document.createElement('b');bb.textContent=gsv;be.append(bb);}
 {const ch=cfg.ch||'fox',g=k=>tot[k]||0,box=$('esum');box.textContent='';
  const hp=Math.round(100*(1+g('hp')/100)*(ch==='octo'||ch==='rabbit'?.9:ch==='turtle'?1.3:1)),atk=Math.round(18*((ch==='pig'?1.1:1)+g('atk')/100)*10)/10;
  const T=[['❤️','체력',hp,g('hp')],['⚔️','공격력',atk,g('atk')],['👟','이동속도',`+${r1(Math.min(25,g('spd'))+(ch==='pig'?8:0))}%`,0],['⏱️','스킬 쿨타임',`-${r1(Math.min(40,g('cd')))}%${g('cd')>40?' (최대)':''}`,0],['⚡','공격 속도',(()=>{let cd=1.2;try{cd=atkCdOf({ch,st:tot,sk:{}})}catch(e){}const b0=ACD[ch]||1.2;return `+${Math.max(0,Math.round((b0/cd-1)*1000)/10)}%<br><small style="font-size:12px;opacity:.85">초당 ${(1/cd).toFixed(1)}회</small>`})(),0],['🧲','젤리 자석',`+${r1(g('mag'))}%`,0],['💨','회피율',`${r1(Math.min(35,g('evade'))+(ch==='fox'?8:0))}%`,0],['💥','치명타율',`${r1(15+Math.min(50,g('crit')))}%`,0],['👑','보스 추가 피해',`+${r1(g('bossdmg'))}%`,0]];
  for(const[i,n,v,pc]of T){const d=document.createElement('div');d.innerHTML=`<i>${i}</i><small>${n}</small><b>${v}</b>`;if(pc)d.title=`+${r1(pc)}%`;box.append(d)}
  const ps=Object.keys(tot).filter(k=>k.startsWith('pr_'));if(ps.length){const d=document.createElement('p');d.className='small';d.style.cssText='grid-column:1/-1;margin:0;color:#ffd166';d.textContent='발동 효과: '+ps.map(k=>PRN[k.slice(3)]?PRN[k.slice(3)][0]:'').join(' · ');box.append(d)}}
 Object.keys(tot).filter(k=>tot[k]).forEach(k=>{const s=document.createElement('span');s.textContent=fmtStat(k,tot[k]);sl.append(s)});
 if(!sl.childNodes.length)sl.textContent='장비 효과 없음';
 const em=document.createElement('small');em.textContent=`장비 점수 ${gearScore(Object.values(eqItems()))} · `+(cfg.mode==='coop'?'(협동: 장비 효과 100%)':cfg.em==='unl'?'(대결 무제한 기준)':'(대결 기본: +20%까지 그대로, 넘는 건 절반, 최대 +40%)');sl.append(em);
 let list=invList();if(bagFilter==='box')list=[];else if(bagFilter!=='all')list=list.filter(it=>ITYPES[it.t].p===bagFilter);
 const eqIds=new Set(allEq());
 list.sort((a,b)=>bagSort==='g'?(b.g-a.g||b.lv-a.lv):bagSort==='lv'?(b.lv-a.lv||b.g-a.g):0);
 if(bagSort==='new')list.reverse();
 $('bcount').textContent=`${invUsed()} / ${INV_MAX}`;
 const grid=$('grid');grid.textContent='';let bxs=0;
 if(bagFilter==='all'||bagFilter==='box')for(const t of Object.keys(BOXT)){let n=boxN(t);while(n>0){const k=Math.min(BOXMAX,n);grid.append(boxCell(t,k));n-=k;bxs++}}
 list.forEach(it=>{const c=itemCell(it,{eq:eqIds.has(it.id),sel:sellSel.has(it.id)});if(synMode&&synSel.includes(it.id)){const t=document.createElement('i');t.className='base';t.textContent=synSel[0]===it.id?'기준':'재료';c.append(t);c.classList.add('sel')}c.addEventListener('click',()=>{if(sellMode||synMode)showBrief(it);if(sellMode){if(eqIds.has(it.id))return;sellSel.has(it.id)?sellSel.delete(it.id):sellSel.add(it.id);renderBag()}else if(synMode){synPick(it.id)}else openDet(it.id)});grid.append(c)});
 for(let i=list.length+bxs;i<(bagFilter==='all'?INV_MAX:Math.max(10,list.length+bxs));i++){const e=document.createElement('div');e.className='cell empty';grid.append(e)}
 $('sellbar').hidden=!sellMode;$('bsell').textContent=sellMode?'판매 취소':'판매하기';$('synbar').hidden=!synMode;if(!sellMode&&!synMode)$('brief').hidden=true;$('bsyn').textContent=synMode?'합성 취소':'합성';if(synMode)synInfo();
 if(sellMode){let g=0;sellSel.forEach(id=>g+=sellPrice(ACC.inv[id]));$('sellinfo').textContent=`${sellSel.size}개 선택 · ${gnum(g)}골드`;$('sellgo').disabled=!sellSel.size}
 document.querySelectorAll('#bfilt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===bagFilter));
}
function openDet(id){
 const it=ACC.inv[id];if(!it)return;detId=id;const box=$('detbody');box.textContent='';
 const top=document.createElement('div');top.className='dtop';top.append(itemCell(it));
 const tt=document.createElement('div');const nm=document.createElement('b');nm.textContent=itemName(it);nm.style.color=IG[it.g].c;const gr=document.createElement('span');gr.className='gtag';gr.style.background=IG[it.g].c;gr.textContent=`${IG[it.g].n} · ${PART[ITYPES[it.t].p].n}${ITYPES[it.t].c?' · '+clsName(ITYPES[it.t].c)+' 전용':''}`;tt.append(nm,gr);top.append(tt);box.append(top);
 const ul=document.createElement('ul');
 const li=(t,cls)=>{const l=document.createElement('li');l.textContent=t;if(cls)l.className=cls;ul.append(l)};
 li('주 옵션 · '+fmtStat(PART[ITYPES[it.t].p].main,mainVal(it)),'main');
 {const S=sigOf(it);for(const k in S)li('고유 · '+fmtStat(k,S[k]),'sig')}
 for(const[k,v]of it.o)li('추가 · '+fmtStat(k,v));
 if(it.sp)li('레전드 특수 · '+fmtStat(it.sp,1),'sp');
 if(it.pr&&PRN[it.pr])li(`발동 · ${PRN[it.pr][0]}: ${PRN[it.pr][1](it.g>=4?2:1)}`,'sp');
 box.append(ul);
 const note=document.createElement('p');note.className='small';note.textContent=`판매가 ${gnum(sellPrice(it))}골드 · 기본 모드에서는 효과가 줄어 적용돼요`;box.append(note);
 if(it.b){const nb=document.createElement('p');nb.className='small';nb.style.color='#c8264f';nb.textContent='🔒 귀속 장비 · 선물할 수 없어요';box.append(nb)}
 {const pk=ITYPES[it.t].p,cur=eqSlot(it)&&ACC.inv[eqSlot(it)];
  if(cur&&cur.id!==id){const cw=document.createElement('div');cw.className='dcmp';const h=document.createElement('div');h.className='dcmph';h.append(itemCell(cur,{eq:true}));
   const hn=document.createElement('div');const t1=document.createElement('small');t1.textContent='지금 착용 중';const t2=document.createElement('b');t2.textContent=itemName(cur);t2.style.color=IG[cur.g].c;const t3=document.createElement('span');t3.className='gtag';t3.style.background=IG[cur.g].c;t3.textContent=IG[cur.g].n;hn.append(t1,t2,t3);h.append(hn);cw.append(h);
   const cl=document.createElement('ul');cl.className='dcmps';const cli=t=>{const l=document.createElement('li');l.textContent=t;cl.append(l)};
   cli('주 옵션 · '+fmtStat(PART[pk].main,mainVal(cur)));{const S=sigOf(cur);for(const k in S)cli('고유 · '+fmtStat(k,S[k]))}for(const[k,v]of cur.o)cli('추가 · '+fmtStat(k,v));if(cur.pr&&PRN[cur.pr])cli('발동 · '+PRN[cur.pr][0]);cw.append(cl);
   const eq=eqItems(ITYPES[it.t].c||cfg.ch),a=rawStats(Object.values(eq));eq[pk]=it;const b=rawStats(Object.values(eq));
   const dl=document.createElement('ul');dl.className='dcmpl';let n=0;
   for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(k.startsWith('pr_')||!STN[k])continue;const d=r1((b[k]||0)-(a[k]||0));if(!d)continue;const l=document.createElement('li');l.textContent=`${STN[k][0]} ${d>0?'+':''}${d}${STN[k][1]} ${d>0?'▲':'▼'}`;l.className=d>0?'up':'dn';dl.append(l);n++}
   const prl2=(x,t,c)=>{const l=document.createElement('li');l.textContent=t;l.className=c;dl.append(l);n++};if(cur.pr!==it.pr){if(cur.pr&&PRN[cur.pr])prl2(0,`${PRN[cur.pr][0]} 사라짐 ▼`,'dn');if(it.pr&&PRN[it.pr])prl2(0,`${PRN[it.pr][0]} 생김 ▲`,'up')}
   if(!n){const l=document.createElement('li');l.textContent='능력치 변화 없음';dl.append(l)}
   const cap=document.createElement('small');cap.className='dcmpc';cap.textContent='이 장비로 바꾸면';cw.append(cap,dl);box.append(cw)}}
 const eqd=eqSlot(it)===id;$('deq').textContent=eqd?'장착 해제':'장착';$('dsell').disabled=eqd;$('dgift').disabled=eqd||!!it.b;
 $('det').hidden=false;
}
$('deq').addEventListener('click',()=>{const it=ACC.inv[detId];if(!it)return;if(eqSlot(it)===detId)setEq(it,false);else{setEq(it,true);if(ITYPES[it.t].c&&ITYPES[it.t].c!==cfg.ch){cfg.ch=ITYPES[it.t].c;ACC.ch=cfg.ch}if(gs()===1){ACC.gs=2}}accSave();presence();sfx('card');$('det').hidden=true;renderBag();guideShow();eqPreview()});
$('denh').addEventListener('click',()=>{$('det').hidden=true;openEnh(detId)});
function confirmBox(t,m,w,ok,fn){$('cft').textContent=t;$('cfm').textContent=m;$('cfw').textContent=w||'';$('cfw').hidden=!w;$('cfok').textContent=ok||'확인';$('cfdlg').hidden=false;$('cfok').onclick=()=>{$('cfdlg').hidden=true;fn()};$('cfno').onclick=()=>{$('cfdlg').hidden=true}}
function sellWarn(its){const hi=its.filter(it=>it.g>=2).length,en=its.filter(it=>it.lv>0).length;return [hi?`에픽 이상 ${hi}개`:'',en?`강화된 장비 ${en}개`:''].filter(Boolean).join(', ')+(hi||en?' 포함! 되돌릴 수 없어요':'')}
$('dsell').addEventListener('click',()=>{const it=ACC.inv[detId];if(!it||allEq().includes(detId))return;const id=detId;
 confirmBox('판매할까요?',`${itemName(it)} → ${gnum(sellPrice(it))}골드`,sellWarn([it]),'판매',()=>{const x=ACC.inv[id];if(!x||allEq().includes(id))return;ACC.gold+=sellPrice(x);delete ACC.inv[id];accSave();sfx('gold');$('det').hidden=true;renderBag()})});
$('dclose').addEventListener('click',()=>{$('det').hidden=true});
function showToast(t){let d=$('toast');if(!d){d=document.createElement('div');d.id='toast';d.style.cssText='position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 90px);transform:translateX(-50%);background:rgba(30,16,56,.92);color:#fff;padding:10px 16px;border-radius:14px;font-size:15px;z-index:90;pointer-events:none;white-space:nowrap;transition:opacity .3s';document.body.append(d)}d.textContent=t;d.style.opacity='1';clearTimeout(d._t);d._t=setTimeout(()=>d.style.opacity='0',1800)}
function itemPow(it){return [10,20,35,55,80][it.g]*(1+it.lv*.06)+(it.o?it.o.length:0)*.5+(it.pr?1:0)}
$('bauto').addEventListener('click',()=>{if(sellMode||synMode)return;let n=0;const slots=PARTS.filter(P=>P.k!=='w').map(P=>[P.k,null]).concat(Object.keys(CLSW).map(c=>['w',c]));for(const[pk,c]of slots){let best=null;for(const it of invList()){const T=ITYPES[it.t];if(T.p!==pk||(c&&T.c!==c))continue;if(!best||itemPow(it)>itemPow(best))best=it}if(best&&eqSlot(best)!==best.id){setEq(best,true);n++}}
 if(gs()===1)ACC.gs=2;if(n){accSave();presence();sfx('card')}renderBag();showToast(n?`${n}개 부위를 가장 좋은 장비로 바꿨어요`:'이미 가장 좋은 장비를 끼고 있어요')});
$('bsell').addEventListener('click',()=>{sellMode=!sellMode;sellSel.clear();synMode=false;synSel=[];renderBag()});
$('sellgo').addEventListener('click',()=>{const its=[...sellSel].map(id=>ACC.inv[id]).filter(Boolean);if(!its.length)return;const tot=its.reduce((a,it)=>a+sellPrice(it),0);confirmBox('판매할까요?',`${its.length}개 → ${gnum(tot)}골드`,sellWarn(its),'판매',sellDo)});
function sellDo(){let g=0;sellSel.forEach(id=>{const it=ACC.inv[id];if(it&&!allEq().includes(id)){g+=sellPrice(it);delete ACC.inv[id]}});ACC.gold+=g;sellSel.clear();sellMode=false;accSave();sfx('gold');renderBag()}
function selG(g){const eqIds=new Set(allEq());invList().forEach(it=>{if(it.g===g&&!it.lv&&!eqIds.has(it.id))sellSel.add(it.id)});renderBag()}
$('sellall0').addEventListener('click',()=>selG(0));$('sellall1').addEventListener('click',()=>selG(1));$('sellall2').addEventListener('click',()=>selG(2));$('sellnone').addEventListener('click',()=>{sellSel.clear();renderBag()});
document.querySelectorAll('#bfilt button').forEach(b=>b.addEventListener('click',()=>{bagFilter=b.dataset.f;renderBag()}));
$('bsort').addEventListener('change',e=>{bagSort=e.target.value;renderBag()});
$('bback').addEventListener('click',()=>{stopEqPrev();menuRefresh();showScreen('menu')});
/* 장비창 3D */
const EP={};
function eqPreview(){
 if(!MDL.ok)return;const T=MDL.T;
 if(!EP.ren){EP.ren=new T.WebGLRenderer({canvas:$('eqcv'),antialias:true,alpha:true});EP.ren.setPixelRatio(Math.min(2,devicePixelRatio||1));EP.scene=new T.Scene();EP.scene.add(new T.HemisphereLight(0xffffff,0x8a78b8,.6));const d=new T.DirectionalLight(0xfff2e0,.7);d.position.set(2,4,4);EP.scene.add(d);EP.cam=new T.PerspectiveCamera(30,1,.1,50);EP.cam.position.set(0,1.05,3.4);EP.cam.lookAt(0,.7,0);
  const gd=new T.Mesh(new T.CircleGeometry(.7,32),new T.MeshBasicMaterial({color:'#5a36a0'}));gd.rotation.x=-Math.PI/2;EP.scene.add(gd)}
 if(EP.o)EP.scene.remove(EP.o.root);EP.o=makeChar(cfg.ch,myLook());EP.scene.add(EP.o.root);
 const r=$('eqcv').getBoundingClientRect();EP.ren.setSize(r.width,r.height,false);EP.cam.aspect=r.width/Math.max(1,r.height);EP.cam.updateProjectionMatrix();
 if(!EP.run){EP.run=true;const t0=performance.now();const f=()=>{if(!EP.run)return;const t=(performance.now()-t0)/1000;EP.o.root.rotation.y=Math.sin(t*.6)*.6;poseChar(EP.o,t,false,0);EP.ren.render(EP.scene,EP.cam);requestAnimationFrame(f)};f()}
}
function stopEqPrev(){EP.run=false}

/* ===== 강화 ===== */
let enhId=null,enhBusy=false;
function openEnh(id){enhId=id;renderEnh();showScreen('enh')}
function renderEnh(){
 const it=ACC.inv[enhId];const box=$('enhcard');box.textContent='';$('enhres').textContent='';$('enhres').className='';
 if(!it){$('enhgo').disabled=true;return}
 box.append(itemCell(it));const n=document.createElement('b');n.textContent=itemName(it);n.style.color=IG[it.g].c;box.append(n);
 $('egold').textContent=gnum(ACC.gold);$('eprotn').textContent=ACC.prot||0;
 if(it.lv>=15){$('enhinfo').textContent='최대 강화(+15)예요';$('enhrates').textContent='';$('enhgo').disabled=true;return}
 const[s,f,d]=ENH[it.lv+1],cost=enhCost(it);
 $('enhinfo').textContent=`+${it.lv} → +${it.lv+1} · 주 옵션 ${r1(mainVal(it))} → ${r1(mainVal(it,it.lv+1))}${[5,10,15].includes(it.lv+1)&&it.o.length?' · 추가 옵션 하나 강화!':''}`;
 const rr=$('enhrates');rr.textContent='';[['성공',s,'ok'],['실패',f,'no'],[it.lv+1>=13?'파괴':'1단계 하락',d,'bad']].forEach(([a,b,c])=>{const sp=document.createElement('span');sp.className=c;const big=document.createElement('b');big.textContent=b+'%';sp.append(big,document.createTextNode(a));rr.append(sp)});
 $('eprot').disabled=!(ACC.prot>0)||d===0;if($('eprot').disabled)$('eprot').checked=false;
 $('enhgo').textContent=cost?`강화하기 · ${gnum(cost)}골드`:'강화하기 · 무료!';$('enhgo').disabled=ACC.gold<cost||enhBusy;
}
$('enhgo').addEventListener('click',()=>{
 const it=ACC.inv[enhId];if(!it||enhBusy||it.lv>=15)return;const cost=enhCost(it);if(ACC.gold<cost)return;
 const[s,f,d]=ENH[it.lv+1],useP=$('eprot').checked&&d>0&&ACC.prot>0;
 ACC.gold-=cost;if(useP)ACC.prot--;enhBusy=true;$('enhgo').disabled=true;
 const res=$('enhres');res.className='ham';res.textContent='뚝딱…';sfx('click');
 let k=0;const iv=setInterval(()=>{sfx('hit');if(++k>=3){clearInterval(iv);
  const r=Math.random()*100;let out;
  if(r<s){it.lv++;if([5,10,15].includes(it.lv)&&it.o.length){const o=pick(it.o);o[1]=r1(o[1]*1.3)}out='ok'}
  else if(r<s+f)out='no';else if(useP)out='saved';else if(it.lv+1>=13)out='bad';else{it.lv=Math.max(0,it.lv-1);out='drop'}
  if(out==='bad'){if(eqSlot(it)===it.id)setEq(it,false);delete ACC.inv[it.id]}
  accSave();enhBusy=false;renderEnh();
  res.className=out==='ok'?'rok':out==='bad'||out==='drop'?'rbad':'rno';
  res.textContent=out==='ok'?`성공! +${it.lv}`:out==='no'?'실패… 단계는 그대로예요':out==='saved'?'파괴방지권이 지켜 줬어요!':out==='drop'?`실패… 1단계 내려갔어요 (+${it.lv})`:'파괴… 장비가 사라졌어요';
  sfx(out==='ok'?'lvl':out==='bad'?'die':'lose');
  if(gs()===2){ACC.gs=3;accSave();setTimeout(()=>coach('강화 성공! +4부터는 실패, +7부터는 단계가 내려가고, +13부터는 파괴될 수도 있어요. 상점의 파괴방지권으로 장비를 지킬 수 있어요.','튜토리얼 끝!',()=>{coachOff();menuRefresh();showScreen('menu')}),900)}
  if(out==='bad'){$('enhgo').disabled=true;$('enhcard').textContent=''}}},280);
});
$('enhback').addEventListener('click',()=>openBag());

/* ===== 상점 ===== */
function openShop(){renderShop();showScreen('shop')}
function showDraw(got,n){
 const box=$('sres');box.textContent='';got.sort((a,b)=>b.g-a.g).forEach((it,i)=>{const w=document.createElement('div');w.className='dr';const c=itemCell(it);c.style.animationDelay=(i*.06)+'s';c.classList.add('pop');const s=document.createElement('small');s.textContent=ITYPES[it.t].n;s.style.color=IG[it.g].c;w.append(c,s);box.append(w)});
 const best=got[0].g;$('sresmsg').textContent=best>=3?`${IG[best].n} 등장!`:`${n}개 획득`;$('sresmsg').style.color=IG[best].c;$('sresbox').hidden=false;sfx(best>=3?'win':'chest');
}
function renderShop(){$('sfree').hidden=!!ACC.gfree;$('sfreenote').hidden=!!ACC.gfree;$('sgold').textContent=gnum(ACC.gold);$('sprot').textContent=ACC.prot||0;$('sptk').textContent=ACC.ptk||0;$('sptkp').hidden=!(ACC.ptk>0);$('sinv').textContent=`가방 ${invList().length}/${INV_MAX}`;
 document.querySelectorAll('[data-draw]').forEach(b=>{const D=DRAW[b.dataset.draw],n=+b.dataset.n,c=D.c*(n===11?10:1),tc=n===11?10:1,tk=D===DRAW.p&&(ACC.ptk||0)>=tc;b.disabled=!tk&&ACC.gold<c;b.querySelector('small').textContent=tk?`🎟️ 뽑기권 ${tc}장`:`${gnum(c)}골드`});const P=ACC.pity||{u:0,l:0};$('pity').textContent=`천장: 유니크 이상 확정까지 ${PITY_U-P.u}회 · 레전드 확정까지 ${PITY_L-P.l}회`}
document.querySelectorAll('[data-draw]').forEach(b=>b.addEventListener('click',()=>doDraw(b.dataset.draw,+b.dataset.n)));
function doDraw(k,n){
 const D=DRAW[k],c=D.c*(n===11?10:1),tc=n===11?10:1,tk=D===DRAW.p&&(ACC.ptk||0)>=tc;
 if(tk?(ACC.ptk||0)<tc:ACC.gold<c)return;if(invUsed()+n>INV_MAX){$('smsg').textContent='가방이 가득 차요. 먼저 장비를 팔아 주세요';return}
 if(tk)ACC.ptk-=tc;else ACC.gold-=c;const got=[];for(let i=0;i<n;i++){let it;if(D===DRAW.p){const P=ACC.pity=ACC.pity||{u:0,l:0};P.u++;P.l++;if(P.l>=PITY_L)it=makeItem(pick(Object.keys(ITYPES)),4);else if(P.u>=PITY_U)it=makeItem(pick(Object.keys(ITYPES)),3);else it=rollItem(D.p);if(it.g>=3)P.u=0;if(it.g>=4)P.l=0}else it=rollItem(D.p);ACC.inv[it.id]=it;got.push(it);if(it.g>=3)rareAnn(it)}accSave();$('smsg').textContent='';
 showDraw(got,n);renderShop();
}
$('sresok').addEventListener('click',()=>{$('sresbox').hidden=true;guideShow()});
$('sfree').addEventListener('click',()=>{
 if(ACC.gfree)return;if(invUsed()+10>INV_MAX){$('smsg').textContent='가방 자리가 10칸 필요해요';return}
 ACC.gfree=1;if(gs()===0)ACC.gs=1;const got=[];for(let i=0;i<10;i++){const it=i===9&&!got.some(x=>x.g>=2)?makeItem(pick(Object.keys(ITYPES)),2):rollItem(FREE_TAB);it.b=1;ACC.inv[it.id]=it;got.push(it)}accSave(true);
 showDraw(got,10);renderShop();coachOff();
});
$('sbuyprot').addEventListener('click',()=>{if(ACC.gold<PROT_COST)return;ACC.gold-=PROT_COST;ACC.prot=(ACC.prot||0)+1;accSave();sfx('gold');renderShop()});
$('sback').addEventListener('click',()=>{menuRefresh();showScreen('menu')});

/* ===== 경기 보상·기록 ===== */
function rwBox(t,n){const w=document.createElement('div');w.style.cssText='display:flex;align-items:center;gap:8px;justify-content:center';const c=boxCell(t,n);c.style.width='56px';c.onclick=null;const tx=document.createElement('div');tx.style.textAlign='left';const b=document.createElement('b');b.textContent=`${BOXT[t].n} ×${n}`;const sm=document.createElement('small');sm.style.display='block';sm.textContent='가방에 들어갔어요 · 가방에서 언제든 열 수 있어요';tx.append(b,sm);w.append(c,tx);sfx('chest');return w}
function grantRewards(rows){
 const box=$('reward');box.hidden=true;box.textContent='';
 if(!G||G.rewarded||!G.me||!ACC)return;G.rewarded=true;
 if(G.practice){const g=document.createElement('div');g.className='rwg';g.textContent='연습 판이라 보상이 없어요';box.append(g);const q=document.createElement('small');q.style.cssText='display:block;opacity:.8;margin-top:2px';q.textContent='입장권은 10분에 1장씩 충전되고, 메뉴에서 골드로 살 수도 있어요';box.append(q);box.hidden=false;return}
 const mp=G.me.pid,i=rows.findIndex(r=>r[6]===mp);if(i<0)return;
 const me=G.me,stt={play:1,loot:(me.loot||0)+(me.steals||0),mk:me.mk||0,kills:me.kills||0,bank:G.coop?0:me.bank,win:!G.coop&&i===0?1:0,boss:G.coop&&G.win?1:0};trackGame(stt);
 if(G.coop){const{gold,bx,ref,cut,fast,dayN}=coopRewards(rows);accSave(true);codeRemind();sfx(G.win?'win':'lose');
  const g=document.createElement('div');g.className='rwg';g.textContent=`골드 +${gnum(gold)}`;box.append(g);
  if(fast){const q=document.createElement('small');q.style.cssText='display:block;color:#ffd84a;margin-top:2px';q.textContent='⚡ 광폭화 전에 처치! 골드 +20%';box.append(q)}
  if(G.win){const q=document.createElement('small');q.style.cssText='display:block;opacity:.8;margin-top:2px';q.textContent=cut?`오늘 ${COOP_FULL}판을 넘겨서 골드가 절반이에요 (장비는 그대로)`:`오늘 골드 전부 받는 판 ${Math.min(dayN,COOP_FULL)}/${COOP_FULL}`;box.append(q)}
  if(bx>0){const card=document.createElement('div');card.className='rwc';card.append(rwBox('co_'+G.diff,bx));box.append(card)}
  if(G.win&&ref>0){const q=document.createElement('small');q.style.cssText='display:block;opacity:.8;margin-top:2px';q.textContent=`가방이 가득 차서 상자 대신 골드 +${ref}`;box.append(q)}
  box.hidden=false;return}
 const rank=i+1,row=rows[i],short=G.dur<200;let gold=200+(rank===1?300:rank<=3?150:0);gold=Math.round(gold*(short?.5:1)*((VSD[G.diff]||VSD.normal).gold)*(1+(st(G.me,'gold')||0)/100)*(+LIVE.gold||1));ACC.gold+=gold;
 let bt=null,ref=0,miss=false;if(short&&rank>1&&Math.random()>.4)miss=true;else{const t=!short&&rank===1?(G.diff==='hard'?'vs1h':'vs1'):'vs';if(giveBox(t))bt=t;else{ref=200;ACC.gold+=ref}}
 const R=ACC.rec;R.g++;if(rank===1)R.w++;R.best=Math.max(R.best,row[2]);R.steal+=row[4];R.kill+=row[3];
 const c=G.me.ch;R.ch[c]=R.ch[c]||[0,0];R.ch[c][0]++;if(rank===1)R.ch[c][1]++;
 rows.forEach((r,k)=>{if(k===i||!r[7])return;const f=R.fr[r[8]]=R.fr[r[8]]||[0,0];f[0]++;if(i<k)f[1]++});
 accSave(true);sfx(rank===1?'win':'lose');codeRemind();
 const g=document.createElement('div');g.className='rwg';g.textContent=`골드 +${gnum(gold)}`;box.append(g);
 {const card=document.createElement('div');card.className='rwc';
  if(bt){card.append(rwBox(bt,1))}
  else if(miss){const n=document.createElement('b');n.textContent='이번엔 꽝!';const s=document.createElement('small');s.textContent='짧은 판은 40% 확률 (1등은 확정) · 긴 판은 장비 확정';card.append(n,s)}
  else{const n=document.createElement('b');n.textContent=`골드 +${ref}`;const s=document.createElement('small');s.textContent='가방이 가득 차서 골드로 받았어요';card.append(n,s)}
  box.append(card)}
 box.hidden=false;
}
function openRec(){
 const R=ACC.rec,box=$('recbody');box.textContent='';
 const sum=document.createElement('div');sum.className='recsum';
 [['경기',R.g],['1위',R.w],['승률',R.g?Math.round(R.w/R.g*100)+'%':'-'],['최고 점수',R.best],['총 처치',R.kill],['총 훔침',R.steal]].forEach(([a,b])=>{const d=document.createElement('div');const s=document.createElement('small');s.textContent=a;const v=document.createElement('b');v.textContent=b;d.append(v,s);sum.append(d)});
 box.append(sum);
 {const t0=document.createElement('h3');t0.textContent='협동 보스전 (악마 군주)';box.append(t0);const tb=document.createElement('table');tb.innerHTML='<thead><tr><th>난이도</th><th>도전</th><th>클리어</th><th>최단</th></tr></thead>';const bd=document.createElement('tbody');
  ['easy','normal','hard'].forEach(d=>{const c=(R.coop||{})[d]||{p:0,c:0,best:0},tr=document.createElement('tr');[DIFF[d].n,c.p,c.c,c.best?fmtT(c.best):'-'].forEach(x=>{const td=document.createElement('td');td.textContent=x;tr.append(td)});bd.append(tr)});tb.append(bd);box.append(tb)}
 const t1=document.createElement('h3');t1.textContent='캐릭터별';box.append(t1);
 const tb=document.createElement('table');tb.innerHTML='<thead><tr><th>캐릭터</th><th>경기</th><th>1위</th><th>승률</th></tr></thead>';const bd=document.createElement('tbody');
 CH_IDS.forEach(c=>{const v=R.ch[c]||[0,0],tr=document.createElement('tr');[CHARS[c].name,v[0],v[1],v[0]?Math.round(v[1]/v[0]*100)+'%':'-'].forEach(x=>{const td=document.createElement('td');td.textContent=x;tr.append(td)});bd.append(tr)});
 tb.append(bd);box.append(tb);
 const t2=document.createElement('h3');t2.textContent='친구별 (같이 한 판 · 내가 앞선 판)';box.append(t2);
 const fr=Object.entries(R.fr).sort((a,b)=>b[1][0]-a[1][0]).slice(0,12);
 if(!fr.length){const p=document.createElement('p');p.textContent='아직 친구랑 한 판이 없어요.';box.append(p)}
 else{const t=document.createElement('table');t.innerHTML='<thead><tr><th>친구</th><th>같이 한 판</th><th>내가 앞섬</th></tr></thead>';const b2=document.createElement('tbody');
  fr.forEach(([n,v])=>{const tr=document.createElement('tr');[n,v[0],v[1]].forEach(x=>{const td=document.createElement('td');td.textContent=x;tr.append(td)});b2.append(tr)});t.append(b2);box.append(t)}
 showScreen('rec');
}
$('recback').addEventListener('click',()=>{menuRefresh();showScreen('menu')});

/* ===== 계정 코드 저장 안내 ===== */
function showCode(first){
 $('cdcode').textContent=fmtUid(LS.get('jelly_uid'));
 $('cdmsg').textContent=first?'이 코드가 있으면 폰을 바꾸거나 기록을 지워도 계정을 되찾을 수 있어요. 메모장이나 사진으로 꼭 저장해 두세요!':'골드와 장비가 쌓였어요! 계정 코드를 아직 저장 안 했다면 지금 저장해 두세요.';
 $('codedlg').hidden=false;
}
function codeRemind(){
 if(!ACC||ACC.codeOk)return;const games=(ACC.rec.g||0)+Object.values(ACC.rec.coop||{}).reduce((a,c)=>a+(c.p||0),0);
 const lv=games>=3?(ACC.gold>=5000?2:1):0;if(lv>(ACC.codeAsk||0)){ACC.codeAsk=lv;accSave();setTimeout(()=>showCode(false),1200)}
}
$('cdcopy').addEventListener('click',e=>copyTxt(fmtUid(LS.get('jelly_uid')),e.currentTarget));
$('cdok').addEventListener('click',()=>{ACC.codeOk=1;accSave();$('codedlg').hidden=true});
$('cdlater').addEventListener('click',()=>{$('codedlg').hidden=true});

/* ----- 선물 ----- */
function giftFee(it){return Math.max(100,Math.round(sellPrice(it)/2))}
function giftBlock(){const days=(Date.now()-(ACC.created||0))/864e5,g=(ACC.rec&&ACC.rec.g)||0;if(days<GIFT_DAYS)return `가입 ${GIFT_DAYS}일 뒤부터 선물할 수 있어요 (${Math.ceil(GIFT_DAYS-days)}일 남음)`;if(g<GIFT_GAMES)return `경기를 ${GIFT_GAMES}판 해야 선물할 수 있어요 (${GIFT_GAMES-g}판 남음)`;return ''}
$('dgift').addEventListener('click',()=>{const it=ACC.inv[detId];if(!it||it.b||allEq().includes(detId))return;
 const blk=giftBlock();const fr=Object.entries(ACC.friends||{});const box=$('gflist');box.textContent='';
 const fee=giftFee(it);$('gfinfo').textContent=blk||`수수료 ${gnum(fee)}골드${it.lv?` · 강화 +${it.lv} → +${it.lv-1}`:''}`;
 if(!blk){if(!fr.length){const p=document.createElement('p');p.className='small';p.style.color='var(--ink)';p.textContent='친구가 없어요. 메뉴의 친구 창에서 먼저 친구를 추가해 주세요.';box.append(p)}
  for(const[k,f]of fr){const b=document.createElement('button');b.textContent=`🎁 ${f.name||'친구'}`;b.addEventListener('click',()=>giftAsk(detId,k,f.name||'친구'));box.append(b)}}
 $('gfdlg').hidden=false});
$('gfclose').addEventListener('click',()=>{$('gfdlg').hidden=true});
function giftAsk(id,pub,fname){const it=ACC.inv[id];if(!it)return;const fee=giftFee(it);
 if(ACC.gold<fee){$('gfinfo').textContent=`골드가 부족해요 (수수료 ${gnum(fee)}골드)`;return}
 confirmBox('선물할까요?',`${fname}에게 ${itemName(it)}\n수수료 ${gnum(fee)}골드`,it.lv?`강화 수치가 +${it.lv} → +${it.lv-1}로 1 내려가요`:'','선물하기',async()=>{
  const x=ACC.inv[id];if(!x||x.b||allEq().includes(id)||ACC.gold<fee)return;
  try{await netReady();const send={t:x.t,g:x.g,lv:Math.max(0,(x.lv||0)-1),o:x.o||[],sp:x.sp||null};
   await Net.r(`gift/${pub}/${Date.now().toString(36)+Math.random().toString(36).slice(2,6)}`).set({from:ACC.name,fp:myPub(),it:send,at:Date.now()});
   ACC.gold-=fee;delete ACC.inv[id];accSave(true);sfx('card');$('gfdlg').hidden=true;$('det').hidden=true;renderBag();
   confirmBox('선물을 보냈어요!',`${fname}에게 ${ITYPES[x.t].n}${send.lv?' +'+send.lv:''}를 보냈어요`,'','확인',()=>{})}
  catch(e){$('gfinfo').textContent='보내기에 실패했어요. 잠시 후 다시 해 주세요'}})}
let giftOn=false;
function giftBoot(){if(giftOn||!ACC)return;giftOn=true;netReady().then(()=>{const r=Net.r(`gift/${myPub()}`);r.on('value',s=>{const v=s.val();if(!v)return;
 for(const id in v){const m=v[id];if(!m||!m.it||!ITYPES[m.it.t])continue;ACC.giftSeen=ACC.giftSeen||{};if(ACC.giftSeen[id]){Net.r(`gift/${myPub()}/${id}`).remove().catch(()=>{});continue}
  const gi={t:m.it.t,g:Math.max(0,Math.min(4,m.it.g|0)),lv:Math.max(0,Math.min(15,m.it.lv|0))};if(Array.isArray(m.it.o))gi.o=m.it.o.slice(0,3);if(m.it.sp)gi.sp=m.it.sp;
  const e={id:'g'+id,msg:`🎁 ${m.from}님의 선물`,at:Date.now(),gift:gi};mbAdd(e);ACC.giftSeen[id]=Date.now();accSave(true);Net.r(`gift/${myPub()}/${id}`).remove().catch(()=>{});
  MAILQ.push({msg:`🎁 ${m.from}님이 선물을 보냈어요`,got:mbSum(e),box:true});liveMailShow()}},()=>{})}).catch(()=>{})}

/* ----- 희귀 장비 획득 알림 ----- */
function rareAnn(it){netReady().then(()=>Net.r(`ann/${Date.now().toString(36)+Math.random().toString(36).slice(2,5)}`).set({n:ACC.name,t:it.t,g:it.g,at:Date.now()}).catch(()=>{})).catch(()=>{})}
let annOn=false;function annBoot(){if(annOn)return;annOn=true;const t0=Date.now();netReady().then(()=>{Net.r('ann').limitToLast?Net.r('ann').limitToLast(5).on('child_added',s=>{const v=s.val();if(!v||v.at<t0-5000||!ITYPES[v.t])return;annShow(`${v.n}님이 ${IG[v.g].n} '${ITYPES[v.t].n}'을(를) 얻었어요!`,IG[v.g].c)},()=>{}):0}).catch(()=>{})}
function annShow(t,c){const d=$('annbar');if(!d)return;d.textContent=t;d.style.borderColor=c;d.hidden=false;d.classList.remove('on');void d.offsetWidth;d.classList.add('on');clearTimeout(annShow.tm);annShow.tm=setTimeout(()=>{d.hidden=true},5000)}

/* ----- 합성: 같은 등급 3개 → 기준 장비 옵션 새로 (낮은 확률로 등급업) ----- */
const SYN=[{up:.35,c:100},{up:.15,c:300},{up:.05,c:1000},{up:.02,c:3000},{up:0,c:5000}];
$('bsyn').addEventListener('click',()=>{synMode=!synMode;synSel=[];sellMode=false;sellSel.clear();renderBag();if(synMode)$('syninfo').textContent='먼저 옵션을 바꿀 기준 장비를 고르세요'});
function synPick(id){const it=ACC.inv[id];if(!it)return;if(allEq().includes(id)){$('syninfo').textContent='장착 중인 장비는 넣을 수 없어요';return}
 const i=synSel.indexOf(id);if(i>=0){synSel.splice(i,1);renderBag();return}
 if(synSel.length&&ACC.inv[synSel[0]]&&ACC.inv[synSel[0]].g!==it.g){$('syninfo').textContent='같은 등급끼리만 합성할 수 있어요';return}
 if(synSel.length>=3)return;synSel.push(id);renderBag()}
function synInfo(){const el=$('syninfo');synSel=synSel.filter(id=>ACC.inv[id]);if(!synSel.length){el.textContent='먼저 옵션을 바꿀 기준 장비를 고르세요';$('syngo').disabled=true;return}
 const b=ACC.inv[synSel[0]],S=SYN[b.g];const up=S.up?` · ${S.up*100}% 확률로 ${IG[b.g+1].n} 등급업`:'';
 el.textContent=`기준: ${IG[b.g].n} ${itemName(b)} · 재료 ${synSel.length-1}/2 · 비용 ${gnum(S.c)}골드${up}`;$('syngo').disabled=synSel.length<3||ACC.gold<S.c}
$('synnone').addEventListener('click',()=>{synSel=[];renderBag()});
$('synauto').addEventListener('click',()=>{if(!synSel.length){$('syninfo').textContent='먼저 기준 장비를 고르세요';return}const b=ACC.inv[synSel[0]];const eq=new Set(allEq());
 const c=invList().filter(it=>it.g===b.g&&!synSel.includes(it.id)&&!eq.has(it.id)).sort((x,y)=>(x.lv-y.lv)||(ITYPES[x.t].p===ITYPES[b.t].p?1:0)-(ITYPES[y.t].p===ITYPES[b.t].p?1:0));
 while(synSel.length<3&&c.length)synSel.push(c.shift().id);if(synSel.length<3)$('syninfo').textContent='같은 등급 장비가 부족해요';renderBag()});
$('syngo').addEventListener('click',()=>{if(synSel.length<3)return;const its=synSel.map(id=>ACC.inv[id]);if(its.some(x=>!x))return;const b=its[0],S=SYN[b.g];if(ACC.gold<S.c)return;
 const mats=its.slice(1),lost=mats.filter(x=>x.lv>0).length;const w=[lost?`재료의 강화 수치(+${mats.map(x=>x.lv).filter(Boolean).join(', +')})는 사라져요`:'',S.up&&b.lv?`등급업에 성공하면 기준 장비 강화 +${b.lv}는 0이 돼요`:'',its.some(x=>x.b)?'귀속 장비가 섞여 결과물도 🔒귀속이 돼요':''].filter(Boolean).join('\n');
 confirmBox('합성할까요?',`기준: ${itemName(b)}\n재료 2개가 사라지고 기준 장비의 옵션이 새로 바뀌어요${S.up?`\n${S.up*100}% 확률로 ${IG[b.g+1].n} 등급업!`:''}\n비용 ${gnum(S.c)}골드`,w,'합성',()=>synDo(its))});
function synDo(its){const b=its[0],S=SYN[b.g];if(ACC.gold<S.c)return;for(const x of its)if(!ACC.inv[x.id]||allEq().includes(x.id))return;
 ACC.gold-=S.c;const bound=its.some(x=>x.b);for(const x of its.slice(1))delete ACC.inv[x.id];let res,msg;
 if(S.up&&Math.random()<S.up){delete ACC.inv[b.id];res=makeItem(b.t,b.g+1);ACC.inv[res.id]=res;msg=`🎉 등급업! ${IG[res.g].n} ${ITYPES[res.t].n}`;sfx('lvl');if(res.g>=3)rareAnn(res)}
 else if(b.g===0){delete ACC.inv[b.id];res=makeItem(pick(Object.keys(ITYPES).filter(t=>t!==b.t)),0);ACC.inv[res.id]=res;msg=`${IG[0].n} ${ITYPES[res.t].n}(으)로 바뀌었어요`;sfx('card')}
 else{const n=makeItem(b.t,b.g);b.o=n.o;if(n.sp)b.sp=n.sp;if(n.pr)b.pr=n.pr;res=b;msg=`${itemName(b)} 옵션이 새로 바뀌었어요`;sfx('card')}
 if(bound)res.b=1;synSel=[res.id];accSave(true);renderBag();
 confirmBox(res.g>b.g?'등급업 성공!':'합성 완료',msg,'','확인',()=>{});setTimeout(()=>{if(res.id)openDet(res.id)},0)}

function showBrief(it){const P=PART[ITYPES[it.t].p],b=$('brief');const parts=[`${IG[it.g].n} ${itemName(it)}`,fmtStat(P.main,mainVal(it))];
 {const S=sigOf(it);for(const k in S)parts.push(fmtStat(k,S[k]))}
 for(const[k,v]of it.o)parts.push(fmtStat(k,v));if(it.sp)parts.push('특수 '+fmtStat(it.sp,1));if(it.pr&&PRN[it.pr])parts.push('발동 '+PRN[it.pr][0]);if(it.b)parts.push('🔒귀속');
 b.textContent=parts.join(' · ');b.style.borderColor=IG[it.g].c;b.hidden=false}
