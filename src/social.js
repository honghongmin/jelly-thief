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
const MS={play:{n:'판 3번 하기',t:3,g:300},win:{n:'대결에서 1위 하기',t:1,g:300},loot:{n:'남의 젤리 30개 챙기기',t:30,g:300},mk:{n:'슬라임 40마리 잡기',t:40,g:300},bank:{n:'금고에 젤리 150개 보관',t:150,g:300},boss:{n:'킹 슬라임 잡기',t:1,g:500},kills:{n:'상대 5명 쓰러뜨리기',t:5,g:300}};
function dayKey(d=new Date()){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function weekKey(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return dayKey(d)}
function missions(){
 const k=dayKey();if(!ACC.ms||ACC.ms.d!==k){const ids=Object.keys(MS).sort(()=>Math.random()-.5).slice(0,3);ACC.ms={d:k,l:ids.map(id=>({id,p:0,c:0}))};accSave()}
 if(!ACC.wk||ACC.wk.k!==weekKey())ACC.wk={k:weekKey(),w:0,g:0,l:0};
 return ACC.ms.l;
}
function trackGame(st){
 const L=missions();for(const m of L){if(m.c)continue;const v=st[m.id]||0;m.p=Math.min(MS[m.id].t,m.p+v)}
 const W=ACC.wk;W.g++;if(st.win)W.w++;W.l+=st.loot||0;msBadge();presence({wk:W});
}
function msBadge(){if(!ACC)return;const n=missions().filter(m=>!m.c&&m.p>=MS[m.id].t).length;const b=$('mmsb');b.textContent=n;b.hidden=!n}
function openMissions(){
 const box=$('mslist');box.textContent='';
 for(const m of missions()){const M=MS[m.id],d=document.createElement('div');d.className='msr';
  const t=document.createElement('div');t.className='frt';const b=document.createElement('b');b.textContent=M.n;const s=document.createElement('small');s.textContent=`${m.p} / ${M.t} · 보상 ${M.g}골드`;
  const bar=document.createElement('div');bar.className='bar';const i=document.createElement('i');i.style.width=Math.min(100,m.p/M.t*100)+'%';i.style.background='#5fd3a0';bar.append(i);t.append(b,s,bar);d.append(t);
  const btn=document.createElement('button');btn.className='go gold small2';btn.textContent=m.c?'완료':'받기';btn.disabled=m.c||m.p<M.t;
  btn.addEventListener('click',()=>{if(m.c||m.p<M.t)return;m.c=1;ACC.gold+=M.g;accSave(true);sfx('gold');openMissions();msBadge()});d.append(btn);box.append(d)}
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
