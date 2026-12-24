/* ===== 운영: 원격 설정 · 공지 · 우편 · 정지 ===== */
const LIVE={gold:1,xp:1,draw:0,dmg:{},msg:''};
function lon(p,fn){const r=Net.r(p),h=s=>fn(s.val());try{r.on('value',h,()=>{})}catch(e){}}
let liveOn=false;
function liveTab(tab){const d=+LIVE.draw||0;if(!d)return tab;const t=tab.map((p,i)=>i>=2?p*(1+d):p),s=t.reduce((a,b)=>a+b,0)||1;return t.map(p=>p/s)}
function liveBoot(){
 if(liveOn||!ACC)return;liveOn=true;
 netReady().then(()=>{
  const uid=LS.get('jelly_uid');
  Net.get(`bans/${uid}`).then(b=>{if(b)liveBan(b)}).catch(()=>{});
  lon('config/live',v=>{Object.assign(LIVE,{gold:1,xp:1,draw:0,dmg:{},msg:''},v||{});liveMsg()});
  lon('config/notice',v=>{if(v&&v.text&&v.at&&ACC.noticeAt!==v.at)liveNotice(v)});
  lon(`mail/${uid}`,v=>{if(v)for(const id in v)liveClaim(id,v[id],`mail/${uid}/${id}`)});
  lon('mail/_all',v=>{if(v)for(const id in v){const m=v[id];if(m&&(m.at||0)>=(ACC.created||0))liveClaim(id,m,null)}});
 }).catch(()=>{});
}
function liveMsg(){const el=$('mevent');if(!el)return;el.hidden=!LIVE.msg;el.textContent=LIVE.msg||''}
function liveBan(b){if(b&&b.del){accWipe();return}const d=$('bandlg');$('banmsg').textContent=(b&&b.why)?`사유: ${b.why}`:'';d.hidden=false;running=false}
function liveNotice(v){$('ntxt').textContent=v.text;$('ntitle').textContent=v.title||'공지';$('ndlg').hidden=false;$('nok').onclick=()=>{$('ndlg').hidden=true;ACC.noticeAt=v.at;accSave()}}
const MAILQ=[];
function liveClaim(id,m,path){
 ACC.mailSeen=ACC.mailSeen||{};if(ACC.mailSeen[id]){if(path)Net.r(path).remove().catch(()=>{});return}
 ACC.mailSeen[id]=Date.now();
 if(m.name&&String(m.name).length>=2){ACC.name=String(m.name).slice(0,8);NICK=ACC.name}
 const e={id,msg:m.msg||'운영자 선물',at:Date.now()};for(const k of ['gold','prot','tk','ptk'])if(m[k])e[k]=+m[k]||0;
 if(Array.isArray(m.items))e.items=m.items.filter(x=>x&&(ITYPES[x.t]||OLDW[x.t])).map(x=>{const y={t:OLDW[x.t]||x.t,g:Math.max(0,Math.min(4,x.g|0))};if(x.lv)y.lv=Math.max(0,Math.min(15,x.lv|0));if(Array.isArray(x.o))y.o=x.o.filter(o=>Array.isArray(o)&&OPTW[o[0]]&&isFinite(+o[1])).slice(0,NOPT[y.g]).map(o=>[o[0],Math.max(0,Math.min(40,+o[1]))]);return y});
 const ks=Object.keys(ACC.mailSeen);if(ks.length>200){ks.sort((a,b)=>ACC.mailSeen[a]-ACC.mailSeen[b]).slice(0,ks.length-200).forEach(k=>delete ACC.mailSeen[k])}
 const sm=mbSum(e);
 if(sm.length){mbAdd(e);MAILQ.push({msg:e.msg,got:sm,box:true})}
 else{const nm=m.name&&String(m.name).length>=2?[`닉네임이 '${ACC.name}'(으)로 바뀌었어요`]:[];mailLog(e.msg,nm);MAILQ.push({msg:e.msg,got:nm,only:true})}
 accSave(true);if(path)Net.r(path).remove().catch(()=>{});liveMailShow();try{menuRefresh()}catch(e){}
}
function mbAdd(e){ACC.mbox=ACC.mbox||[];ACC.mbox.push(e);if(ACC.mbox.length>50)ACC.mbox.shift();mailBadge()}
function mbSum(e){const g=[];if(e.gold)g.push(`골드 ${e.gold>0?'+':''}${gnum(e.gold)}`);if(e.prot)g.push(`파괴방지권 ${e.prot>0?'+':''}${e.prot}`);if(e.tk)g.push(`입장권 +${e.tk}`);if(e.ptk)g.push(`고급 뽑기권 ${e.ptk>0?'+':''}${e.ptk}`);for(const x of e.items||[])g.push(`${IG[x.g].n} ${ITYPES[x.t]?ITYPES[x.t].n:''}`);if(e.gift)g.push(`${IG[e.gift.g].n} ${itemName(e.gift)}`);return g}
function mbNeed(e){return (e.items||[]).length+(e.gift?1:0)}
function mbClaim(id){const L=ACC.mbox||[],i=L.findIndex(x=>x.id===id);if(i<0)return 'gone';const e=L[i],need=mbNeed(e);if(need&&invUsed()+need>INV_MAX)return need;
 if(e.gold)ACC.gold=Math.max(0,ACC.gold+Math.round(e.gold));if(e.prot)ACC.prot=Math.max(0,(ACC.prot||0)+e.prot);if(e.tk)tkAdd(e.tk);if(e.ptk)ACC.ptk=Math.max(0,(ACC.ptk||0)+e.ptk);
 for(const x of e.items||[]){if(!ITYPES[x.t])continue;const it=makeItem(x.t,x.g);if(x.o)it.o=x.o.map(o=>o.slice());if(x.lv)it.lv=x.lv;ACC.inv[it.id]=it}
 if(e.gift&&ITYPES[e.gift.t]){const g=e.gift,it=makeItem(g.t,Math.max(0,Math.min(4,g.g|0)));it.lv=Math.max(0,Math.min(15,g.lv|0));if(Array.isArray(g.o))it.o=g.o.slice(0,3);if(g.sp)it.sp=g.sp;ACC.inv[it.id]=it}
 L.splice(i,1);mailLog(e.msg,mbSum(e));ACC.mailNew=Math.max(0,(ACC.mailNew||0)-1);accSave(true);mailBadge();try{menuRefresh()}catch(_){}return 0}
function liveMailShow(){if(!$('mdlg').hidden||!MAILQ.length)return;const q=MAILQ.shift();$('mtxt').textContent=q.msg;$('mgot').textContent=q.got.join(' · ')+(q.box?'\n📮 우편함에서 받을 수 있어요':'');$('mgot').hidden=!q.got.length;$('mok').textContent='확인';$('mdtl').textContent=q.only?'💌 운영자 메시지':'📮 우편 도착';$('mdlg').hidden=false;sfx('card');
 $('mok').onclick=()=>{$('mdlg').hidden=true;liveMailShow()}}

function mailLog(msg,got){ACC.mailLog=ACC.mailLog||[];ACC.mailLog.unshift({m:msg,g:got,at:Date.now()});ACC.mailLog=ACC.mailLog.slice(0,30);ACC.mailNew=(ACC.mailNew||0)+1;accSave();mailBadge()}
function mailBadge(){const b=$('mmailb');if(!b)return;const n=ACC&&ACC.mbox?ACC.mbox.length:0;b.hidden=!n;b.textContent=n}
function mbRender(){const l=$('mblist');l.textContent='';const P=(ACC&&ACC.mbox)||[],L=(ACC&&ACC.mailLog)||[];
 const h=document.createElement('b');h.style.cssText='font-weight:400;color:#c8264f';h.textContent=P.length?`받을 우편 ${P.length}개`:'받을 우편이 없어요';l.append(h);
 if(P.length>1){const all=document.createElement('button');all.className='sm gold';all.textContent='모두 받기';all.onclick=()=>{let fail=0;for(const e of P.slice()){const r=mbClaim(e.id);if(r>0)fail=r}sfx('chest');mbRender();if(fail)$('mbmsg').textContent='가방 자리가 부족해서 일부는 못 받았어요. 장비를 판매하고 다시 받아 주세요'};l.append(all)}
 for(const e of P.slice().reverse()){const d=document.createElement('div');d.className='mbi';d.innerHTML='<div><b style="font-weight:400"></b><br><span></span><br><small></small></div>';const w=d.firstChild;w.children[0].textContent=e.msg;w.children[2].textContent=mbSum(e).join(' · ');w.children[4].textContent=new Date(e.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
  const bt=document.createElement('button');bt.className='sm gold';bt.textContent='받기';bt.onclick=()=>{const r=mbClaim(e.id);if(r>0){$('mbmsg').textContent=`가방 자리가 ${r}칸 필요해요. 장비를 판매하고 다시 받아 주세요`;sfx('click');return}sfx('chest');$('mbmsg').textContent='받았어요!';mbRender()};d.append(bt);l.append(d)}
 const h2=document.createElement('b');h2.style.cssText='font-weight:400;color:#6b5a8a;margin-top:6px';h2.textContent='받은 기록 (최근 30개)';l.append(h2);
 if(!L.length){const d=document.createElement('div');d.textContent='아직 받은 우편이 없어요';l.append(d)}
 for(const x of L){const d=document.createElement('div');d.innerHTML='<b style="font-weight:400"></b><br><span></span><br><small></small>';d.children[0].textContent=x.m;d.children[2].textContent=(x.g||[]).join(' · ')||'-';d.children[4].textContent=new Date(x.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});l.append(d)}}
$('mmail').addEventListener('click',()=>{sfx('click');$('mbmsg').textContent='';mbRender();mailBadge();$('mbdlg').hidden=false});
$('mbclose').addEventListener('click',()=>{$('mbdlg').hidden=true});
