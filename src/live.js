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
 ACC.mailSeen[id]=Date.now();const got=[];
 if(m.gold){ACC.gold=Math.max(0,ACC.gold+Math.round(+m.gold||0));got.push(`골드 ${m.gold>0?'+':''}${gnum(+m.gold)}`)}
 if(m.prot){ACC.prot=Math.max(0,(ACC.prot||0)+(+m.prot||0));got.push(`파괴방지권 ${m.prot>0?'+':''}${m.prot}`)}
 if(m.tk){tkAdd(+m.tk||0);got.push(`입장권 +${m.tk}`)}
 if(m.ptk){ACC.ptk=Math.max(0,(ACC.ptk||0)+(+m.ptk||0));got.push(`고급 뽑기권 ${m.ptk>0?'+':''}${m.ptk}`)}
 if(Array.isArray(m.items))for(const x of m.items){if(OLDW[x.t])x.t=OLDW[x.t];if(!ITYPES[x.t])continue;if(invList().length>=INV_MAX){ACC.gold+=200;continue}const it=makeItem(x.t,Math.max(0,Math.min(4,x.g|0)));ACC.inv[it.id]=it;got.push(`${IG[it.g].n} ${ITYPES[x.t].n}`)}
 if(m.name&&String(m.name).length>=2){ACC.name=String(m.name).slice(0,8);NICK=ACC.name;got.push(`닉네임이 '${ACC.name}'(으)로 바뀌었어요`)}
 const ks=Object.keys(ACC.mailSeen);if(ks.length>200){ks.sort((a,b)=>ACC.mailSeen[a]-ACC.mailSeen[b]).slice(0,ks.length-200).forEach(k=>delete ACC.mailSeen[k])}
 accSave(true);if(path)Net.r(path).remove().catch(()=>{});
 MAILQ.push({msg:m.msg||'운영자 선물이 도착했어요',got,only:!got.length});mailLog(m.msg||'운영자 선물',got);liveMailShow();try{menuRefresh()}catch(e){}
}
function liveMailShow(){if(!$('mdlg').hidden||!MAILQ.length)return;const q=MAILQ.shift();$('mtxt').textContent=q.msg;$('mgot').textContent=q.got.join(' · ');$('mgot').hidden=!q.got.length;$('mok').textContent=q.only?'확인':'받기';$('mdtl').textContent=q.only?'💌 운영자 메시지':'📮 우편 도착';$('mdlg').hidden=false;sfx('card');
 $('mok').onclick=()=>{$('mdlg').hidden=true;liveMailShow()}}

function mailLog(msg,got){ACC.mailLog=ACC.mailLog||[];ACC.mailLog.unshift({m:msg,g:got,at:Date.now()});ACC.mailLog=ACC.mailLog.slice(0,30);ACC.mailNew=(ACC.mailNew||0)+1;accSave();mailBadge()}
function mailBadge(){const b=$('mmailb');if(!b)return;const n=ACC&&ACC.mailNew||0;b.hidden=!n;b.textContent=n}
$('mmail').addEventListener('click',()=>{sfx('click');const l=$('mblist');l.textContent='';const L=(ACC&&ACC.mailLog)||[];
 if(!L.length){const d=document.createElement('div');d.textContent='아직 받은 우편이 없어요';l.append(d)}
 for(const x of L){const d=document.createElement('div');d.innerHTML='<b style="font-weight:400"></b><br><span></span><br><small></small>';d.children[0].textContent=x.m;d.children[2].textContent=(x.g||[]).join(' · ')||'-';d.children[4].textContent=new Date(x.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});l.append(d)}
 ACC.mailNew=0;accSave();mailBadge();$('mbdlg').hidden=false});
$('mbclose').addEventListener('click',()=>{$('mbdlg').hidden=true});
