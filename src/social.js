/* ===== 친구 ===== */
// 경로: users/P_<친구코드> 접속 상태 · users/R_<코드>/<보낸코드> 받은 신청 · users/A_<코드>/<수락한코드> 수락 알림 · users/N_<닉네임> 닉네임 → 코드
const FR={on:null,subs:[],st:{},reqs:{}};
function genPub(){let s='';for(let i=0;i<6;i++)s+=UIDA[Math.floor(Math.random()*UIDA.length)];return s}
const nameKey=n=>'N_'+encodeURIComponent(n).replace(/\./g,'%2E');
function myPub(){if(!ACC.pub){ACC.pub=genPub();accSave()}ACC.friends=ACC.friends||{};return ACC.pub}
function presence(extra){
 if(!ACC)return;const pub=myPub();
 if(ACC.wk&&ACC.wk.k===weekKey()&&!(extra&&extra.wk))extra=Object.assign({wk:ACC.wk},extra||{});
 const v=Object.assign({name:ACC.name,ch:cfg.ch,look:myLook(),on:true,at:Date.now(),room:NET?NET.code:null},extra||{});
 netReady().then(()=>{Net.update(`users/P_${pub}`,v);if(!FR.dis){FR.dis=1;Net.r(`users/P_${pub}`).onDisconnect().update({on:false,room:null})}}).catch(()=>{});
}
function socialBoot(){
 const pub=myPub();
 netReady().then(()=>{
  Net.set(`users/${nameKey(ACC.name)}/${pub}`,true);presence();
  FR.subs.forEach(u=>{try{u()}catch(e){}});FR.subs=[];
  FR.subs.push(Net.on(`users/R_${pub}`,v=>{FR.reqs=v||{};frBadge();if(!$('friends').hidden)renderFriends()}));
  FR.subs.push(Net.on(`users/A_${pub}`,v=>{if(!v)return;let ch=false;for(const k in v){if(!ACC.friends[k]){ACC.friends[k]={name:v[k].name||'친구'};ch=true}}Net.remove(`users/A_${pub}`);if(ch){accSave();watchFriends();if(!$('friends').hidden)renderFriends()}}));
  watchFriends();
 }).catch(()=>{});
}
function watchFriends(){
 (FR.fsubs||[]).forEach(u=>{try{u()}catch(e){}});FR.fsubs=[];
 for(const k in ACC.friends)FR.fsubs.push(Net.on(`users/P_${k}`,v=>{FR.st[k]=v||null;if(v&&v.name&&ACC.friends[k]&&ACC.friends[k].name!==v.name){ACC.friends[k].name=v.name;accSave()}if(!$('friends').hidden)renderFriends()}));
}
function frBadge(){const n=Object.keys(FR.reqs||{}).length;const b=$('mfrb');b.textContent=n;b.hidden=!n}
async function sendReq(pub,quiet){
 const me=myPub();if(pub===me){fmsg('내 코드예요');return}
 if(ACC.friends[pub]){fmsg('이미 친구예요');return}
 try{await netReady();const p=await Net.get(`users/P_${pub}`);if(!p){fmsg('그 코드의 친구를 찾지 못했어요');return}
  await Net.set(`users/R_${pub}/${me}`,{name:ACC.name,ch:cfg.ch,at:Date.now()});fmsg(`${p.name}에게 친구 신청을 보냈어요`);sfx('card')}catch(e){fmsg('연결에 실패했어요')}
}
function fmsg(t){const el=$('frmsg');if(el)el.textContent=t;if(NET&&!$('lobby').hidden)mmsg(t)}
async function frSearch(){
 const q=$('frq').value.trim();const box=$('frres');box.textContent='';if(!q)return;
 const code=q.toUpperCase().replace(/[^A-Z0-9]/g,'');
 try{await netReady();
  if(code.length===6){const p=await Net.get(`users/P_${code}`);if(p){box.append(frRow(code,p,'req'));return}}
  const v=await Net.get(`users/${nameKey(q)}`)||{};const ks=Object.keys(v).filter(k=>k!==myPub());
  if(!ks.length){fmsg('그 닉네임이나 코드를 찾지 못했어요');return}
  for(const k of ks.slice(0,8)){const p=await Net.get(`users/P_${k}`);if(p)box.append(frRow(k,p,'req'))}
 }catch(e){fmsg('연결에 실패했어요')}
}
function frRow(k,p,mode){
 const d=document.createElement('div');d.className='fr';
 const im=document.createElement('img');im.alt='';im.src=charIcon(CHARS[p&&p.ch]?p.ch:'fox',(p&&p.look)||'');
 const t=document.createElement('div');t.className='frt';const n=document.createElement('b');n.textContent=(p&&p.name)||(ACC.friends[k]&&ACC.friends[k].name)||'친구';
 const s=document.createElement('small');
 if(mode==='friend'){const on=p&&p.on;s.textContent=!p?'정보 없음':on?(p.room?`방 ${p.room}에 있어요`:'접속 중'):'오프라인';if(on)s.className='on'}
 else if(mode==='got')s.textContent='친구 신청이 왔어요';else s.textContent=`친구 코드 ${k}`;
 t.append(n,s);d.append(im,t);
 const btn=(txt,cls,fn)=>{const b=document.createElement('button');b.className=cls;b.textContent=txt;b.addEventListener('click',fn);d.append(b);return b};
 if(mode==='req'){if(ACC.friends[k])s.textContent='이미 친구예요';else btn('신청','go small2',()=>sendReq(k))}
 if(mode==='got'){btn('수락','go mint small2',()=>acceptReq(k,p));btn('거절','sm',()=>{Net.remove(`users/R_${myPub()}/${k}`)})}
 if(mode==='friend'){
  if(p&&p.on&&p.room&&!NET)btn('참가','go gold small2',()=>{showScreen('rooms');joinRoom(p.room)});
  btn('삭제','sm',()=>{if(!confirmDel(k))return;delete ACC.friends[k];accSave();watchFriends();renderFriends()})}
 return d;
}
let delArm=null;
function confirmDel(k){if(delArm===k){delArm=null;return true}delArm=k;fmsg('한 번 더 누르면 친구에서 삭제돼요');setTimeout(()=>{if(delArm===k)delArm=null},3000);return false}
function acceptReq(k,p){
 ACC.friends[k]={name:(p&&p.name)||'친구'};accSave();
 Net.set(`users/A_${k}/${myPub()}`,{name:ACC.name});Net.remove(`users/R_${myPub()}/${k}`);
 watchFriends();sfx('lvl');fmsg(`${(p&&p.name)||'친구'}와 친구가 됐어요!`);renderFriends();
}
function openFriends(){presence();showScreen('friends');$('frcode').textContent=myPub();$('frmsg').textContent='';renderFriends()}
function renderFriends(){
 const g=$('frgot');g.textContent='';const rq=Object.entries(FR.reqs||{});
 $('frgoth').hidden=!rq.length;rq.forEach(([k,p])=>g.append(frRow(k,p,'got')));
 const box=$('frlist');box.textContent='';const ks=Object.keys(ACC.friends||{});
 renderWeek();
 $('frcount').textContent=`친구 ${ks.length}명`;
 if(!ks.length){const p=document.createElement('p');p.textContent='아직 친구가 없어요. 친구 코드나 닉네임으로 신청해 보세요!';box.append(p);return}
 ks.sort((a,b)=>((FR.st[b]&&FR.st[b].on)?1:0)-((FR.st[a]&&FR.st[a].on)?1:0)).forEach(k=>box.append(frRow(k,FR.st[k],'friend')));
}
$('frsearch').addEventListener('click',frSearch);
$('frq').addEventListener('keydown',e=>{if(e.key==='Enter')frSearch()});
$('frcopy').addEventListener('click',e=>copyTxt(myPub(),e.currentTarget));
$('frback').addEventListener('click',()=>{menuRefresh();showScreen('menu')});

/* ===== 처음 안내 (무료 뽑기 → 장착 → 강화) ===== */
// ACC.gs: 0 무료 뽑기 전 · 1 장착 · 2 강화 · 3 끝
function coach(text,btnTxt,fn,target){
 const c=$('coach');$('coacht').textContent=text;const b=$('coachb');b.hidden=!btnTxt;b.textContent=btnTxt||'';b.onclick=fn||null;
 c.classList.toggle('top',!$('menu').hidden);c.hidden=false;document.querySelectorAll('.hl').forEach(x=>x.classList.remove('hl'));if(target){const t=$(target);if(t)t.classList.add('hl')}
}
function coachOff(){$('coach').hidden=true;document.querySelectorAll('.hl').forEach(x=>x.classList.remove('hl'))}
function gs(){return ACC?(ACC.gs||0):3}
function guideNext(n){ACC.gs=n;accSave();guideShow()}
function guideShow(){
 const s=gs(),scr=SCREENS.find(k=>!$(k).hidden);
 if(s>=3){coachOff();return}
 if(s===0){if(scr==='shop')coach('처음 오신 기념 선물! 무료로 장비 10개를 뽑아 보세요. 에픽 1개는 확정이에요. (무료 장비는 🔒귀속이라 선물은 안 돼요)',null,null,'sfree');else coach('처음 오신 기념으로 장비 뽑기 10회가 무료예요!','무료 뽑기 받으러 가기',()=>openShop())}
 else if(s===1){if(scr==='bag')coach('좋아 보이는 장비를 누르고 [장착]을 눌러 보세요. 캐릭터 모습이 바뀌어요!',null,null,'grid');else coach('뽑은 장비를 껴 봐요.','가방 열기',()=>openBag())}
 else if(s===2){if(scr==='enh')coach('[강화하기]를 눌러 보세요. 이번 한 번은 무료예요!',null,null,'enhgo');else if(scr==='bag')coach('이제 강화를 해 봐요! 장비를 누르고 [강화]를 누르세요.',null,null,'grid');else coach('장비 강화를 한 번 해 봐요.','가방 열기',()=>openBag())}
}
$('coachskip').addEventListener('click',()=>{ACC.gs=3;accSave();coachOff()});

/* ===== 일일 미션 · 주간 기록 ===== */
const MS={play:{n:'판 3번 하기',t:3,g:300},mk:{n:'슬라임 30마리 잡기',t:30,g:300},win:{n:'대결에서 1위 하기',t:1,g:300},loot:{n:'남의 젤리 20개 챙기기',t:20,g:300},bank:{n:'금고에 젤리 100개 보관',t:100,g:300},kills:{n:'상대 3명 쓰러뜨리기',t:3,g:300},boss:{n:'킹 슬라임 잡기',t:1,g:400}};
const DAILY_BONUS=500;
const WQ={wplay:{n:'판 20번 하기',t:20,k:'play',r:{gold:3000}},wwin:{n:'대결 1위 5번',t:5,k:'win',r:{gold:3000}},wboss:{n:'킹 슬라임 3번 잡기',t:3,k:'boss',r:{prot:1}},wmk:{n:'슬라임 300마리 잡기',t:300,k:'mk',r:{gold:2000}},wdaily:{n:'일일 미션 15개 완료',t:15,k:'daily',r:{gold:5000}}};
function dayKey(d=new Date()){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function weekKey(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return dayKey(d)}
function missions(){
 const k=dayKey();if(!ACC.ms||ACC.ms.d!==k||ACC.ms.l.length!==5){const rest=Object.keys(MS).filter(x=>x!=='play'&&x!=='mk').sort(()=>Math.random()-.5).slice(0,3);ACC.ms={d:k,l:['play','mk',...rest].map(id=>({id,p:0,c:0})),b:0};accSave()}
 if(!ACC.wk||ACC.wk.k!==weekKey())ACC.wk={k:weekKey(),w:0,g:0,l:0};
 if(!ACC.wq||ACC.wq.k!==weekKey())ACC.wq={k:weekKey(),l:Object.keys(WQ).map(id=>({id,p:0,c:0}))};
 return ACC.ms.l;
}
function wqAdd(key,v){if(!v)return;for(const m of ACC.wq.l){const W=WQ[m.id];if(!W||m.c||W.k!==key)continue;m.p=Math.min(W.t,m.p+v)}}
function trackGame(st){
 const L=missions();for(const m of L){if(m.c)continue;const v=st[m.id]||0;m.p=Math.min(MS[m.id].t,m.p+v)}
 for(const k of['play','win','boss','mk'])wqAdd(k,st[k]||0);
 const W=ACC.wk;W.g++;if(st.win)W.w++;W.l+=st.loot||0;msBadge();presence({wk:W});
}
function msBadge(){if(!ACC)return;const L=missions();let n=L.filter(m=>!m.c&&m.p>=MS[m.id].t).length+ACC.wq.l.filter(m=>!m.c&&WQ[m.id]&&m.p>=WQ[m.id].t).length;if(!ACC.ms.b&&L.every(m=>m.c))n++;const b=$('mmsb');b.textContent=n;b.hidden=!n}
function rwTxt(r){return [r.gold?`${gnum(r.gold)}골드`:'',r.prot?`파괴방지권 ${r.prot}장`:''].filter(Boolean).join(' + ')}
function msRow(box,name,p,t,rw,done,ok,fn){const d=document.createElement('div');d.className='msr';
 const tt=document.createElement('div');tt.className='frt';const b=document.createElement('b');b.textContent=name;const s=document.createElement('small');s.textContent=`${p} / ${t} · 보상 ${rw}`;
 const bar=document.createElement('div');bar.className='bar';const i=document.createElement('i');i.style.width=Math.min(100,p/t*100)+'%';i.style.background='#5fd3a0';bar.append(i);tt.append(b,s,bar);d.append(tt);
 const btn=document.createElement('button');btn.className='go gold small2';btn.textContent=done?'완료':'받기';btn.disabled=done||!ok;btn.addEventListener('click',fn);d.append(btn);box.append(d)}
function openMissions(){
 const box=$('mslist');box.textContent='';const L=missions();
 for(const m of L){const M=MS[m.id];msRow(box,M.n,m.p,M.t,`${M.g}골드`,m.c,m.p>=M.t,()=>{if(m.c||m.p<M.t)return;m.c=1;ACC.gold+=M.g;wqAdd('daily',1);accSave(true);sfx('gold');openMissions();msBadge()})}
 const all=L.every(m=>m.c);msRow(box,'⭐ 오늘 미션 모두 완료',L.filter(m=>m.c).length,5,`${DAILY_BONUS}골드`,!!ACC.ms.b,all,()=>{if(ACC.ms.b||!all)return;ACC.ms.b=1;ACC.gold+=DAILY_BONUS;accSave(true);sfx('gold');openMissions();msBadge()});
 const wb=$('wqlist');wb.textContent='';
 for(const m of ACC.wq.l){const W=WQ[m.id];if(!W)continue;msRow(wb,W.n,m.p,W.t,rwTxt(W.r),m.c,m.p>=W.t,()=>{if(m.c||m.p<W.t)return;m.c=1;ACC.gold+=W.r.gold||0;ACC.prot=(ACC.prot||0)+(W.r.prot||0);accSave(true);sfx('gold');openMissions();msBadge()})}
 showScreen('missions');
}
function renderWeek(){
 const box=$('frweek');box.textContent='';const wk=weekKey();
 const rows=[[ACC.name,ACC.wk&&ACC.wk.k===wk?ACC.wk:{w:0,g:0,l:0},true]];
 for(const k in ACC.friends){const p=FR.st[k];rows.push([(p&&p.name)||ACC.friends[k].name,p&&p.wk&&p.wk.k===wk?p.wk:{w:0,g:0,l:0},false])}
 rows.sort((a,b)=>b[1].w-a[1].w||b[1].l-a[1].l||b[1].g-a[1].g);
 const t=document.createElement('table');t.innerHTML='<thead><tr><th>순위</th><th>이름</th><th>1위</th><th>약탈</th><th>판</th></tr></thead>';const bd=document.createElement('tbody');
 rows.forEach((r,i)=>{const tr=document.createElement('tr');if(r[2])tr.className='me';[i+1,r[0],r[1].w,r[1].l,r[1].g].forEach(x=>{const td=document.createElement('td');td.textContent=x;tr.append(td)});bd.append(tr)});t.append(bd);box.append(t);
}
$('msback').addEventListener('click',()=>{menuRefresh();showScreen('menu')});

/* ===== 출석체크 (7일 연속, 하루 빠지면 1일차부터) ===== */
const ATT=[{gold:1000},{gold:2000},{ptk:3},{gold:3000},{prot:2},{gold:4000},{ptk:10,big:1}];
const ATT_TAB=[0,0,.95,.05,0];
let SRVOFF=0,SRVOK=false,ATT_SHOWN='';
function kstDay(off=0){const d=new Date(Date.now()+SRVOFF+9*36e5+off*864e5);return d.getUTCFullYear()+'-'+(d.getUTCMonth()+1)+'-'+d.getUTCDate()}
function attState(){const a=ACC.att=ACC.att||{n:0,day:'',tot:0,c:0};const today=kstDay(),yest=kstDay(-1);const done=a.day===today;const slot=done?(a.n+6)%7:(a.day===yest?a.n:0);return{a,today,done,slot,streak:done?a.st||1:(a.day===yest?(a.st||0):0)}}
function attRwTxt(r){const L=[];if(r.gold)L.push(`골드 ${gnum(r.gold)}`);if(r.ptk)L.push(`고급 뽑기권 ${r.ptk}장`);if(r.prot)L.push(`파괴방지권 ${r.prot}장`);if(r.items)L.push(`장비 ${r.items}개 (에픽 이상)`);return L.join(' + ')}
function attIco(r){return r.big||r.items?'🎁':r.ptk?'🎟️':r.prot?'🛡️':'💰'}
function attBadge(){const b=$('mattb');if(!b||!ACC)return;const s=attState();b.hidden=s.done}
function attBoot(){netReady().then(()=>{Net.on('.info/serverTimeOffset',v=>{SRVOFF=+v||0;SRVOK=true;attCheck()})}).catch(()=>{SRVOK=true;attCheck()});setTimeout(()=>{if(!SRVOK){SRVOK=true;attCheck()}},4000)}
function attCheck(){if(!ACC)return;attBadge();if(!SRVOK||window.__T_NOATT)return;const s=attState();if(s.done||ATT_SHOWN===s.today)return;if($('menu').hidden||!ACC.tut)return;if([...document.querySelectorAll('.dlg')].some(d=>!d.hidden))return;ATT_SHOWN=s.today;setTimeout(openAtt,500)}
function openAtt(got){if(!ACC)return;const s=attState();const g=$('attgrid');g.textContent='';
 ATT.forEach((r,i)=>{const c=document.createElement('div');c.className='attc'+(i===6?' big':'');const stamped=s.done?i<=s.slot:i<s.slot;if(stamped)c.classList.add('ok');if(!s.done&&i===s.slot)c.classList.add('now');if(got&&i===s.slot)c.classList.add('stamp');
  const d=document.createElement('b');d.textContent=(i+1)+'일';const ic=document.createElement('i');ic.textContent=attIco(r);const t=document.createElement('small');t.textContent=attRwTxt(r);c.append(d,ic,t);if(stamped){const st=document.createElement('em');st.textContent='출석';c.append(st)}g.append(c)});
 $('attinfo').textContent=s.done?`오늘 출석 완료! 연속 ${s.streak}일 · 총 ${s.a.tot||0}일`:(s.slot===0&&(s.a.tot||0)>0&&s.a.day!==kstDay(-1)?'하루를 빠져서 1일차부터 다시 시작해요':(s.streak?`연속 ${s.streak}일째 · `:'')+`오늘 ${s.slot+1}일차 보상`);
 $('attok').hidden=s.done;$('attmsg').textContent='';const gb=$('attgot');gb.textContent='';if(got){for(const it of got.items){const c=itemCell(it);c.classList.add('pop');gb.append(c)}const p=document.createElement('p');p.textContent=got.txt;gb.append(p)}gb.hidden=!got;
 $('attdlg').hidden=false}
function attClaim(){const s=attState();if(s.done)return;const r=ATT[s.slot];if(r.items&&invList().length+r.items>INV_MAX){$('attmsg').textContent=`가방 자리가 ${r.items}칸 필요해요. 장비를 판매하고 다시 받아 주세요`;return}
 const a=s.a;if(r.gold)ACC.gold+=r.gold;if(r.ptk)ACC.ptk=(ACC.ptk||0)+r.ptk;if(r.prot)ACC.prot=(ACC.prot||0)+r.prot;const items=[];for(let i=0;i<(r.items||0);i++){const it=rollItem(ATT_TAB);ACC.inv[it.id]=it;items.push(it);if(it.g>=3)rareAnn(it)}
 a.st=(a.day===kstDay(-1)?(a.st||0):0)+1;a.n=(s.slot+1)%7;if(a.n===0)a.c=(a.c||0)+1;a.day=s.today;a.tot=(a.tot||0)+1;accSave(true);sfx(r.items||r.big?'win':'gold');
 openAtt({items,txt:attRwTxt(r)+' 받았어요!'});attBadge();try{menuRefresh()}catch(e){}}
$('attok').addEventListener('click',attClaim);
$('attclose').addEventListener('click',()=>{$('attdlg').hidden=true;try{menuRefresh()}catch(e){}});
$('matt').addEventListener('click',()=>openAtt());

/* ===== 입장권 (최대 8장, 10분에 1장 충전, 500골드 구매) ===== */
const TK_MAX=8,TK_REGEN=600e3,TK_COST=500,TK_CAP=99;
function tkNow(){return Date.now()+SRVOFF}
function tkSync(){const k=ACC.tk=ACC.tk||{n:TK_MAX,t:tkNow()};k.n=k.n|0;if(k.n>=TK_MAX){k.t=tkNow();return k}const add=Math.floor((tkNow()-k.t)/TK_REGEN);if(add>0){k.n=Math.min(TK_MAX,k.n+add);k.t+=add*TK_REGEN;if(k.n>=TK_MAX)k.t=tkNow()}return k}
function tkLeft(){const k=tkSync();return k.n>=TK_MAX?0:Math.max(0,TK_REGEN-(tkNow()-k.t))}
function tkFmt(ms){const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function tkAdd(n){const k=tkSync();k.n=Math.min(TK_CAP,k.n+n);if(k.n>=TK_MAX)k.t=tkNow()}
function tkUse(){if(!ACC)return false;const k=tkSync();if(k.n<1)return false;if(k.n>=TK_MAX)k.t=tkNow();k.n--;accSave(true);tkUI();return true}
function tkUI(){if(!ACC)return;const k=tkSync(),l=tkLeft();const t=k.n>=TK_MAX?'':' · '+tkFmt(l);const e=$('mtk');if(e){$('mtkn').textContent=`${k.n}/${TK_MAX}`;$('mtkt').textContent=t;e.classList.toggle('zero',k.n<1)}
 const p=$('ptk');if(p)p.textContent=k.n>0?`🎫 입장권 1장 사용 · 보유 ${k.n}장`:`🎫 입장권이 없어요${l?' · '+tkFmt(l)+' 뒤 1장 충전':''}`;
 const lt=$('ltk');if(lt)lt.textContent=k.n>0?`🎫 내 입장권 ${k.n}장 · 시작하면 1장 사용`:'🎫 입장권이 없어서 이번 판은 보상 없는 연습 판이에요';
 if(!$('tkdlg').hidden){$('tkcnt').textContent=`${k.n}장`;$('tknext').textContent=k.n>=TK_MAX?'가득 찼어요 (보상으로 받은 입장권은 8장을 넘어서 쌓여요)':`다음 1장 충전까지 ${tkFmt(l)}`;$('tkbuy').disabled=ACC.gold<TK_COST||k.n>=TK_CAP;$('tkgold').textContent=`보유 골드 ${gnum(ACC.gold)}`}}
let TK_GO=null;
function openTk(go){TK_GO=go||null;$('tkprac').hidden=!go;$('tkstart').hidden=true;$('tkmsg').textContent=go?'입장권이 없어요. 골드로 사거나, 보상 없는 연습 판으로 할 수 있어요':'';$('tkdlg').hidden=false;tkUI()}
$('tkbuy').addEventListener('click',()=>{if(!ACC||ACC.gold<TK_COST)return;ACC.gold-=TK_COST;tkAdd(1);accSave(true);sfx('gold');tkUI();try{menuRefresh()}catch(e){}if(TK_GO){$('tkstart').hidden=false;$('tkprac').hidden=true;$('tkmsg').textContent='입장권을 샀어요!'}});
$('tkstart').addEventListener('click',()=>{$('tkdlg').hidden=true;const f=TK_GO;TK_GO=null;if(f)f(false)});
$('tkprac').addEventListener('click',()=>{$('tkdlg').hidden=true;const f=TK_GO;TK_GO=null;if(f)f(true)});
$('tkclose').addEventListener('click',()=>{$('tkdlg').hidden=true;TK_GO=null});
$('mtk').addEventListener('click',e=>{e.stopPropagation();e.preventDefault();openTk()});
function tkGameStart(){if(!G)return;G.paid=tkUse();G.practice=!G.paid;if(G.practice)setTimeout(()=>{try{bannerAll('연습 판','입장권이 없어서 보상이 없어요')}catch(e){}},1600)}
function tkRefund(){if(G&&G.paid&&!G.rewarded&&!G.refunded&&(G.t||0)<30){G.refunded=true;tkAdd(1);accSave(true)}}
setInterval(()=>{if(ACC&&(!$('menu').hidden||!$('prep').hidden||!$('tkdlg').hidden||!$('lobby').hidden))tkUI()},1000);
