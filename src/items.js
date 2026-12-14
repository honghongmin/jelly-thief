/* ===== 장비 데이터 ===== */
const PARTS=[{k:'w',n:'무기',main:'atk'},{k:'h',n:'모자',main:'cd'},{k:'a',n:'갑옷',main:'hp'},{k:'g',n:'장갑',main:'drop'},{k:'s',n:'신발',main:'spd'}];
const PART_EMO={w:'🗡️',h:'🎩',a:'🦺',g:'🧤',s:'👟'};
const PART=Object.fromEntries(PARTS.map(p=>[p.k,p]));
const IG=[{n:'일반',c:'#a9a9b6'},{n:'레어',c:'#3d8fe6'},{n:'에픽',c:'#9b55e8'},{n:'유니크',c:'#ffc61a'},{n:'레전드',c:'#ff4d2e'}];
const ITYPES={
 hammer:{p:'w',n:'젤리 망치',sig:{loot1:1}},pan:{p:'w',n:'프라이팬',sig:{stun5:5}},fish:{p:'w',n:'생선 검',sig:{range:.3}},toy:{p:'w',n:'뿅망치',sig:{knock:1}},candy:{p:'w',n:'사탕 지팡이',sig:{leech:2}},
 beanie:{p:'h',n:'털모자',sig:{hp:8}},capb:{p:'h',n:'야구모자',sig:{spd:3}},wizard:{p:'h',n:'마법사 모자',sig:{xp:10}},crown:{p:'h',n:'왕관',sig:{gold:20}},helmet:{p:'h',n:'헬멧',sig:{ccres:20}},
 vest:{p:'a',n:'조끼',sig:{drop:8}},hoodie:{p:'a',n:'후드티',sig:{heal:30}},plate:{p:'a',n:'판금 갑옷',sig:{dmgred:6}},cape:{p:'a',n:'망토',sig:{flee:20}},life:{p:'a',n:'구명조끼',sig:{resp:.8}},
 mitten:{p:'g',n:'벙어리장갑',sig:{mag:15}},boxing:{p:'g',n:'권투장갑',sig:{atkcd:6}},spiky:{p:'g',n:'가시장갑',sig:{reflect:8}},rubber:{p:'g',n:'고무장갑',sig:{bank:20}},
 sneaker:{p:'s',n:'운동화',sig:{cd:15}},boots:{p:'s',n:'장화',sig:{ccres:30}},wing:{p:'s',n:'날개 신발',sig:{killspd:20}},roller:{p:'s',n:'롤러스케이트',sig:{spd:8,hp:-5}}
};
const STN={atk:['공격력','%'],spd:['이동속도','%'],hp:['최대 체력','%'],cd:['스킬 쿨타임 감소','%'],atkcd:['공격 속도','%'],drop:['맞을 때 흘리는 젤리 감소','%'],mag:['젤리 줍는 범위','%'],bank:['보관 속도','%'],mons:['몬스터 피해','%'],xp:['경험치','%'],leech:['때릴 때 체력 회복','',''],killheal:['처치 시 체력 회복',''],
 loot1:['때리면 젤리 더 흘림','개'],stun5:['때릴 때 기절 확률','%'],range:['공격 사거리','m'],knock:['때리면 밀쳐냄',''],ultcd:['궁극 쿨타임 감소','%'],gold:['경기 보상 골드','%'],ccres:['기절·둔화 저항','%'],heal:['힐팩 회복량','%'],dmgred:['받는 피해 감소','%'],flee:['맞으면 잠깐 이속','%'],resp:['부활 시간 감소','초'],reflect:['피해 반사','%'],killspd:['처치하면 이속','%'],
 inv2:['부활 직후 무적 2배',''],bank5:['보관 점수 +5%',''],lvheal:['레벨업하면 체력 전부 회복','']};
const OPTR={atk:[2,4],spd:[2,4],hp:[3,6],cd:[2,4],atkcd:[2,4],drop:[3,6],mag:[5,10],bank:[5,10],mons:[5,10],xp:[3,6],leech:[1,2],killheal:[5,10]};
const GMUL=[1,1.15,1.3,1.5,1.7],MAINB=[3,4,5,6,8],NOPT=[0,1,2,3,3],SPECIALS=['inv2','bank5','lvheal'];
const PCT=['atk','spd','hp','cd','atkcd','drop','mag','bank','mons','xp','gold','ultcd','ccres','heal','dmgred','reflect','killspd','flee'];
const ENH=[null,[100,0,0],[100,0,0],[100,0,0],[80,20,0],[80,20,0],[80,20,0],[60,35,5],[60,35,5],[60,35,5],[40,50,10],[40,50,10],[40,50,10],[25,60,15],[25,60,15],[25,60,15]];
const INV_MAX=80,DRAW={n:{c:500,p:[.55,.28,.13,.03,.01],n:'일반 뽑기'},p:{c:2000,p:[0,.55,.37,.06,.02],n:'고급 뽑기'}},PROT_COST=3000;
const uid6=()=>Math.random().toString(36).slice(2,8);
function makeItem(type,g){
 const it={id:uid6()+Date.now().toString(36).slice(-3),t:type,g,lv:0,o:[]};
 const keys=Object.keys(OPTR).sort(()=>Math.random()-.5).slice(0,NOPT[g]);
 for(const k of keys){const[a,b]=OPTR[k];it.o.push([k,r1(rnd(a,b)*GMUL[g])])}
 if(g===4)it.sp=pick(SPECIALS);
 return it;
}
function rollItem(tab){tab=liveTab(tab);const r=Math.random();let a=0,g=0;for(let i=0;i<5;i++){a+=tab[i];if(r<a){g=i;break}}return makeItem(pick(Object.keys(ITYPES)),g)}
function mainVal(it){return r1(MAINB[it.g]*(1+it.lv*.1))}
function itemRaw(it){const o={},add=(k,v)=>o[k]=r1((o[k]||0)+v);const P=PART[ITYPES[it.t].p];add(P.main,mainVal(it));for(const k in ITYPES[it.t].sig)add(k,ITYPES[it.t].sig[k]);for(const[k,v]of it.o)add(k,v);if(it.sp)o[it.sp]=1;return o}
function rawStats(items){const o={};for(const it of items){if(!it)continue;const r=itemRaw(it);for(const k in r)o[k]=r1((o[k]||0)+r[k])}return o}
function modeStats(raw,em){const o={};for(const k in raw){let v=raw[k];if(em!=='unl'){if(PCT.includes(k))v=v>10?Math.min(20,10+(v-10)/2):v;else if(!['knock','inv2','bank5','lvheal'].includes(k))v=v*.7}o[k]=r1(v)}return o}
function emEff(){return cfg.mode==='coop'?'unl':cfg.em}
function gearScore(items){let s=0;for(const it of items){if(it)s+=[10,20,35,55,80][it.g]*(1+it.lv*.12)}return Math.round(s)}
function fmtStat(k,v){const n=STN[k]||[k,''];if(['knock','inv2','bank5','lvheal'].includes(k))return n[0];const sign=v<0?'':'+';return `${n[0]} ${sign}${r1(v)}${n[1]}`}
function itemName(it){return `${ITYPES[it.t].n}${it.lv?' +'+it.lv:''}`}
function sellPrice(it){return [50,120,300,800,2000][it.g]+it.lv*it.lv*20}
function enhCost(it){if(ACC&&gs()===2)return 0;return Math.round(100*(it.lv+1)*(1+it.g*.5))}
function lookOf(eq){return 'whags'.split('').map(k=>{const it=eq[k];return it?`${it.t}.${it.g}`:'-'}).join('|')}
function botLoadout(){const eq={};for(const P of PARTS){const ts=Object.keys(ITYPES).filter(t=>ITYPES[t].p===P.k);const it=makeItem(pick(ts),Math.random()<.8?0:1);it.lv=Math.floor(rnd(0,3));eq[P.k]=it}return{st:modeStats(rawStats(Object.values(eq)),cfg.em),look:lookOf(eq)}}

/* ===== 계정 ===== */
let ACC=null,accTimer=null;
const UIDA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function genUid(){let s='';for(let i=0;i<10;i++)s+=UIDA[Math.floor(Math.random()*UIDA.length)];return s}
function fmtUid(u){return u?u.slice(0,5)+'-'+u.slice(5):''}
function normUid(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
function newAcc(name){
 const a={v:2,name,nameAt:0,gold:3000,prot:0,inv:{},eq:{},rec:{g:0,w:0,best:0,steal:0,kill:0,ch:{},fr:{}},tut:0,em:'basic',ch:'fox',created:Date.now(),u:Date.now()};
 [['hammer'],['beanie'],['vest'],['mitten'],['sneaker']].forEach(([t])=>{const it=makeItem(t,0);a.inv[it.id]=it;a.eq[ITYPES[t].p]=it.id});
 return a;
}
function accFix(a){a.inv=a.inv||{};a.eq=a.eq||{};a.rec=a.rec||{g:0,w:0,best:0,steal:0,kill:0,ch:{},fr:{}};a.rec.ch=a.rec.ch||{};a.rec.fr=a.rec.fr||{};for(const id in a.inv){const it=a.inv[id];it.o=it.o||[];it.id=id}for(const k in a.eq)if(!a.inv[a.eq[k]])delete a.eq[k];return a}
function accSave(now){
 if(!ACC)return;ACC.u=Date.now();const uid=LS.get('jelly_uid');LS.set('jelly_acc_'+uid,JSON.stringify(ACC));
 clearTimeout(accTimer);const push=()=>{netReady().then(()=>Net.set(`users/${uid}`,ACC)).catch(()=>{})};
 if(now)push();else accTimer=setTimeout(push,700);
}
function invList(){return Object.values(ACC.inv)}
function eqItems(){const o={};for(const P of PARTS){const id=ACC.eq[P.k];if(id&&ACC.inv[id])o[P.k]=ACC.inv[id]}return o}
function myRaw(){return rawStats(Object.values(eqItems()))}
function myLook(){return lookOf(eqItems())}
async function accBoot(){
 const uid=LS.get('jelly_uid');
 if(uid){try{ACC=accFix(JSON.parse(LS.get('jelly_acc_'+uid)||'null'))}catch(e){ACC=null}
  try{await netReady();const r=await Net.get(`users/${uid}`);if(r&&(!ACC||(r.u||0)>(ACC.u||0))){ACC=accFix(r);LS.set('jelly_acc_'+uid,JSON.stringify(ACC))}else if(ACC&&!r)accSave(true)}catch(e){}
  if(ACC){afterLogin();return}}
 if(!LANG){showScreen('langsel');return}
 showScreen('start');
}
function afterLogin(){setTimeout(liveBoot,0);cfg.em=ACC.em||'basic';cfg.ch=ACC.ch||'fox';cfg.mode=ACC.mode||'vs';cfg.diff=ACC.diff||'normal';optSync();NICK=ACC.name;myPub();menuRefresh();showScreen('menu');socialBoot();if(!ACC.tut)showTut(guideShow)}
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
let bagFilter='all',bagSort='g',sellMode=false,sellSel=new Set(),detId=null;
function itemCell(it,opts={}){
 const b=document.createElement('button');b.className='cell';b.style.setProperty('--gc',IG[it.g].c);
 const src=iconOf(it.t,it.g);if(src){const im=document.createElement('img');im.src=src;im.alt='';b.append(im)}else{const sp=document.createElement('span');sp.className='ab';sp.textContent=ITYPES[it.t].n.slice(0,2);b.append(sp)}
 {const pt=document.createElement('i');pt.className='pt';pt.textContent=PART_EMO[ITYPES[it.t].p];pt.title=PART[ITYPES[it.t].p].n;b.append(pt)}
 if(it.lv){const l=document.createElement('i');l.className='lv';l.textContent='+'+it.lv;b.append(l)}
 if(opts.eq){const e=document.createElement('i');e.className='eqm';e.textContent='E';b.append(e)}
 if(opts.sel){b.classList.add('sel')}
 b.title=itemName(it);return b;
}
function openBag(){sellMode=false;sellSel.clear();renderBag();showScreen('bag');eqPreview()}
function renderBag(){
 $('bgold').textContent=gnum(ACC.gold);$('bprot').textContent=ACC.prot||0;
 const eq=eqItems();
 for(const P of PARTS){const box=$('es_'+P.k);box.textContent='';const it=eq[P.k];
  if(it){const c=itemCell(it);c.addEventListener('click',()=>openDet(it.id));box.append(c)}else{const e=document.createElement('div');e.className='cell empty';e.textContent=P.n;box.append(e)}}
 const tot=modeStats(myRaw(),emEff()),sl=$('estats');sl.textContent='';
 Object.keys(tot).filter(k=>tot[k]).forEach(k=>{const s=document.createElement('span');s.textContent=fmtStat(k,tot[k]);sl.append(s)});
 if(!sl.childNodes.length)sl.textContent='장비 효과 없음';
 const em=document.createElement('small');em.textContent=`장비 점수 ${gearScore(Object.values(eqItems()))} · `+(cfg.mode==='coop'?'(협동: 장비 효과 100%)':cfg.em==='unl'?'(대결 무제한 기준)':'(대결 기본: +10%까지 그대로, 넘는 건 절반, 최대 +20%)');sl.append(em);
 let list=invList();if(bagFilter!=='all')list=list.filter(it=>ITYPES[it.t].p===bagFilter);
 const eqIds=new Set(Object.values(ACC.eq));
 list.sort((a,b)=>bagSort==='g'?(b.g-a.g||b.lv-a.lv):bagSort==='lv'?(b.lv-a.lv||b.g-a.g):0);
 if(bagSort==='new')list.reverse();
 $('bcount').textContent=`${invList().length} / ${INV_MAX}`;
 const grid=$('grid');grid.textContent='';
 list.forEach(it=>{const c=itemCell(it,{eq:eqIds.has(it.id),sel:sellSel.has(it.id)});c.addEventListener('click',()=>{if(sellMode){if(eqIds.has(it.id))return;sellSel.has(it.id)?sellSel.delete(it.id):sellSel.add(it.id);renderBag()}else openDet(it.id)});grid.append(c)});
 for(let i=list.length;i<(bagFilter==='all'?INV_MAX:Math.max(10,list.length));i++){const e=document.createElement('div');e.className='cell empty';grid.append(e)}
 $('sellbar').hidden=!sellMode;$('bsell').textContent=sellMode?'판매 취소':'판매하기';
 if(sellMode){let g=0;sellSel.forEach(id=>g+=sellPrice(ACC.inv[id]));$('sellinfo').textContent=`${sellSel.size}개 선택 · ${gnum(g)}골드`;$('sellgo').disabled=!sellSel.size}
 document.querySelectorAll('#bfilt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===bagFilter));
}
function openDet(id){
 const it=ACC.inv[id];if(!it)return;detId=id;const box=$('detbody');box.textContent='';
 const top=document.createElement('div');top.className='dtop';top.append(itemCell(it));
 const tt=document.createElement('div');const nm=document.createElement('b');nm.textContent=itemName(it);nm.style.color=IG[it.g].c;const gr=document.createElement('span');gr.className='gtag';gr.style.background=IG[it.g].c;gr.textContent=`${IG[it.g].n} · ${PART[ITYPES[it.t].p].n}`;tt.append(nm,gr);top.append(tt);box.append(top);
 const ul=document.createElement('ul');
 const li=(t,cls)=>{const l=document.createElement('li');l.textContent=t;if(cls)l.className=cls;ul.append(l)};
 li('주 옵션 · '+fmtStat(PART[ITYPES[it.t].p].main,mainVal(it)),'main');
 for(const k in ITYPES[it.t].sig)li('고유 · '+fmtStat(k,ITYPES[it.t].sig[k]),'sig');
 for(const[k,v]of it.o)li('추가 · '+fmtStat(k,v));
 if(it.sp)li('레전드 특수 · '+fmtStat(it.sp,1),'sp');
 box.append(ul);
 const note=document.createElement('p');note.className='small';note.textContent=`판매가 ${gnum(sellPrice(it))}골드 · 기본 모드에서는 효과가 줄어 적용돼요`;box.append(note);
 const eqd=ACC.eq[ITYPES[it.t].p]===id;$('deq').textContent=eqd?'장착 해제':'장착';$('dsell').disabled=eqd;
 $('det').hidden=false;
}
$('deq').addEventListener('click',()=>{const it=ACC.inv[detId];if(!it)return;const p=ITYPES[it.t].p;if(ACC.eq[p]===detId)delete ACC.eq[p];else{ACC.eq[p]=detId;if(gs()===1){ACC.gs=2}}accSave();presence();sfx('card');$('det').hidden=true;renderBag();guideShow();eqPreview()});
$('denh').addEventListener('click',()=>{$('det').hidden=true;openEnh(detId)});
$('dsell').addEventListener('click',()=>{const it=ACC.inv[detId];if(!it||Object.values(ACC.eq).includes(detId))return;ACC.gold+=sellPrice(it);delete ACC.inv[detId];accSave();sfx('gold');$('det').hidden=true;renderBag()});
$('dclose').addEventListener('click',()=>{$('det').hidden=true});
$('bsell').addEventListener('click',()=>{sellMode=!sellMode;sellSel.clear();renderBag()});
$('sellgo').addEventListener('click',()=>{let g=0;sellSel.forEach(id=>{const it=ACC.inv[id];if(it&&!Object.values(ACC.eq).includes(id)){g+=sellPrice(it);delete ACC.inv[id]}});ACC.gold+=g;sellSel.clear();sellMode=false;accSave();sfx('gold');renderBag()});
$('sellall0').addEventListener('click',()=>{const eqIds=new Set(Object.values(ACC.eq));invList().forEach(it=>{if(it.g===0&&!it.lv&&!eqIds.has(it.id))sellSel.add(it.id)});renderBag()});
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
 $('enhinfo').textContent=`+${it.lv} → +${it.lv+1} · 주 옵션 ${r1(mainVal(it))} → ${r1(MAINB[it.g]*(1+(it.lv+1)*.1))}${[5,10,15].includes(it.lv+1)?' · 추가 옵션 하나 강화!':''}`;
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
  if(out==='bad'){const eqk=Object.keys(ACC.eq).find(k=>ACC.eq[k]===it.id);if(eqk)delete ACC.eq[eqk];delete ACC.inv[it.id]}
  accSave();enhBusy=false;renderEnh();
  res.className=out==='ok'?'rok':out==='bad'||out==='drop'?'rbad':'rno';
  res.textContent=out==='ok'?`성공! +${it.lv}`:out==='no'?'실패… 단계는 그대로예요':out==='saved'?'방지권이 지켜 줬어요!':out==='drop'?`실패… 1단계 내려갔어요 (+${it.lv})`:'파괴… 장비가 사라졌어요';
  sfx(out==='ok'?'lvl':out==='bad'?'die':'lose');
  if(gs()===2){ACC.gs=3;accSave();setTimeout(()=>coach('강화 성공! +4부터는 실패, +7부터는 단계가 내려가고, +13부터는 파괴될 수도 있어요. 상점의 방지권으로 장비를 지킬 수 있어요.','튜토리얼 끝!',()=>{coachOff();menuRefresh();showScreen('menu')}),900)}
  if(out==='bad'){$('enhgo').disabled=true;$('enhcard').textContent=''}}},280);
});
$('enhback').addEventListener('click',()=>openBag());

/* ===== 상점 ===== */
function openShop(){renderShop();showScreen('shop')}
function showDraw(got,n){
 const box=$('sres');box.textContent='';got.sort((a,b)=>b.g-a.g).forEach((it,i)=>{const w=document.createElement('div');w.className='dr';const c=itemCell(it);c.style.animationDelay=(i*.06)+'s';c.classList.add('pop');const s=document.createElement('small');s.textContent=ITYPES[it.t].n;s.style.color=IG[it.g].c;w.append(c,s);box.append(w)});
 const best=got[0].g;$('sresmsg').textContent=best>=3?`${IG[best].n} 등장!`:`${n}개 획득`;$('sresmsg').style.color=IG[best].c;$('sresbox').hidden=false;sfx(best>=3?'win':'chest');
}
function renderShop(){$('sfree').hidden=!!ACC.gfree;$('sgold').textContent=gnum(ACC.gold);$('sprot').textContent=ACC.prot||0;$('sinv').textContent=`가방 ${invList().length}/${INV_MAX}`;
 document.querySelectorAll('[data-draw]').forEach(b=>{const D=DRAW[b.dataset.draw],n=+b.dataset.n,c=D.c*(n===11?10:1);b.disabled=ACC.gold<c;b.querySelector('small').textContent=`${gnum(c)}골드`})}
document.querySelectorAll('[data-draw]').forEach(b=>b.addEventListener('click',()=>{
 const D=DRAW[b.dataset.draw],n=+b.dataset.n,c=D.c*(n===11?10:1);
 if(ACC.gold<c)return;if(invList().length+n>INV_MAX){$('smsg').textContent='가방이 가득 차요. 먼저 장비를 팔아 주세요';return}
 ACC.gold-=c;const got=[];for(let i=0;i<n;i++){const it=rollItem(D.p);ACC.inv[it.id]=it;got.push(it)}accSave();$('smsg').textContent='';
 showDraw(got,n);renderShop();
}));
$('sresok').addEventListener('click',()=>{$('sresbox').hidden=true;guideShow()});
$('sfree').addEventListener('click',()=>{
 if(ACC.gfree)return;if(invList().length+10>INV_MAX){$('smsg').textContent='가방 자리가 10칸 필요해요';return}
 ACC.gfree=1;if(gs()===0)ACC.gs=1;const got=[];for(let i=0;i<10;i++){const it=rollItem(DRAW.n.p);ACC.inv[it.id]=it;got.push(it)}accSave(true);
 showDraw(got,10);renderShop();coachOff();
});
$('sbuyprot').addEventListener('click',()=>{if(ACC.gold<PROT_COST)return;ACC.gold-=PROT_COST;ACC.prot=(ACC.prot||0)+1;accSave();sfx('gold');renderShop()});
$('sback').addEventListener('click',()=>{menuRefresh();showScreen('menu')});

/* ===== 경기 보상·기록 ===== */
function grantRewards(rows){
 const box=$('reward');box.hidden=true;box.textContent='';
 if(!G||G.rewarded||!G.me||!ACC)return;G.rewarded=true;
 const mp=G.me.pid,i=rows.findIndex(r=>r[6]===mp);if(i<0)return;
 const me=G.me,stt={play:1,loot:(me.loot||0)+(me.steals||0),mk:me.mk||0,kills:me.kills||0,bank:G.coop?0:me.bank,win:!G.coop&&i===0?1:0,boss:G.coop&&G.win?1:0};trackGame(stt);
 if(G.coop){const{gold,it}=coopRewards(rows);accSave(true);codeRemind();sfx(G.win?'win':'lose');
  const g=document.createElement('div');g.className='rwg';g.textContent=`골드 +${gnum(gold)}`;box.append(g);
  if(it){const b=document.createElement('button');b.className='chestb';b.textContent='보상 상자 열기';
   b.addEventListener('click',()=>{const card=document.createElement('div');card.className='rwc';card.style.borderColor=IG[it.g].c;card.append(itemCell(it));const n=document.createElement('b');n.textContent=ITYPES[it.t].n;const s=document.createElement('small');s.textContent=`${IG[it.g].n} · 가방에 들어갔어요`;card.append(n,s);b.replaceWith(card);sfx('chest')},{once:true});box.append(b)}
  box.hidden=false;return}
 const rank=i+1,row=rows[i];let gold=150+(rank===1?300:rank<=3?150:0);gold=Math.round(gold*(1+(st(G.me,'gold')||0)/100)*(+LIVE.gold||1));ACC.gold+=gold;
 let it=null,ref=0;if(invList().length<INV_MAX){it=rollItem(DRAW.n.p);ACC.inv[it.id]=it}else{ref=200;ACC.gold+=ref}
 const R=ACC.rec;R.g++;if(rank===1)R.w++;R.best=Math.max(R.best,row[2]);R.steal+=row[4];R.kill+=row[3];
 const c=G.me.ch;R.ch[c]=R.ch[c]||[0,0];R.ch[c][0]++;if(rank===1)R.ch[c][1]++;
 rows.forEach((r,k)=>{if(k===i||!r[7])return;const f=R.fr[r[8]]=R.fr[r[8]]||[0,0];f[0]++;if(i<k)f[1]++});
 accSave(true);sfx(rank===1?'win':'lose');codeRemind();
 const g=document.createElement('div');g.className='rwg';g.textContent=`골드 +${gnum(gold)}`;box.append(g);
 const b=document.createElement('button');b.className='chestb';b.textContent='보상 상자 열기';
 b.addEventListener('click',()=>{const card=document.createElement('div');card.className='rwc';
  if(it){card.style.borderColor=IG[it.g].c;card.append(itemCell(it));const n=document.createElement('b');n.textContent=ITYPES[it.t].n;const s=document.createElement('small');s.textContent=`${IG[it.g].n} · 가방에 들어갔어요`;card.append(n,s)}
  else{const n=document.createElement('b');n.textContent=`골드 +${ref}`;const s=document.createElement('small');s.textContent='가방이 가득 차서 골드로 받았어요';card.append(n,s)}
  b.replaceWith(card);sfx('chest')},{once:true});
 box.append(b);box.hidden=false;
}
function openRec(){
 const R=ACC.rec,box=$('recbody');box.textContent='';
 const sum=document.createElement('div');sum.className='recsum';
 [['경기',R.g],['1위',R.w],['승률',R.g?Math.round(R.w/R.g*100)+'%':'-'],['최고 점수',R.best],['총 처치',R.kill],['총 훔침',R.steal]].forEach(([a,b])=>{const d=document.createElement('div');const s=document.createElement('small');s.textContent=a;const v=document.createElement('b');v.textContent=b;d.append(v,s);sum.append(d)});
 box.append(sum);
 {const t0=document.createElement('h3');t0.textContent='협동 보스전 (킹 슬라임)';box.append(t0);const tb=document.createElement('table');tb.innerHTML='<thead><tr><th>난이도</th><th>도전</th><th>클리어</th><th>최단</th></tr></thead>';const bd=document.createElement('tbody');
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
