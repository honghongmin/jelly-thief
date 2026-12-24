/* ===== 화면 ===== */
const SCREENS=['start','menu','prep','me','rooms','lobby','bag','enh','shop','rec','hud','end','friends','langsel','missions'];
const BUILD='__BUILD__';
function verCheck(){if(running||!/^\d+$/.test(BUILD))return;fetch(location.pathname+'?vc='+Date.now(),{cache:'no-store'}).then(r=>r.text()).then(t=>{const m=t.match(/const BUILD='(\d+)'/);if(m&&m[1]!==BUILD&&!running){let tried='';try{tried=sessionStorage.getItem('jt_upd')}catch(e){}if(tried===m[1])return;try{sessionStorage.setItem('jt_upd',m[1])}catch(e){}location.replace(location.pathname+'?v='+m[1])}}).catch(()=>{})}
setTimeout(verCheck,4000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(verCheck,800)});
function showScreen(id){if(id==='menu'){setTimeout(verCheck,500);setTimeout(()=>{try{attCheck()}catch(e){}},800)}$('loading').hidden=true;if(id!=='game'&&!running&&SND.unlocked&&SND.bgm)bgmStart('menu');for(const k of SCREENS)$(k).hidden=k!==id;if(typeof guideShow==='function'&&ACC){if(['menu','shop','bag','enh'].includes(id))guideShow();else coachOff()}if(id!=='bag'&&typeof stopEqPrev==='function')stopEqPrev()}

/* ===== HUD ===== */
let mmT=0;function drawMini(){const n=performance.now();if(n-mmT<100)return;mmT=n;const c=$('mm');if(!c||!G)return;const x=c.getContext('2d'),W=c.width,H=c.height,sx=W/WW,sy=H/WH,me=G.me;x.clearRect(0,0,W,H);
 for(const k of ROCKS){x.fillStyle=k.w2?'rgba(80,170,255,.75)':'rgba(255,255,255,.28)';x.fillRect(k.x*sx,k.y*sy,Math.max(2,k.w*sx),Math.max(2,k.h*sy))}
 const s=G.storm;if(s){x.beginPath();x.arc(s.x*sx,s.y*sy,s.r*sx,0,Math.PI*2);x.fillStyle=s.warn>0?`rgba(255,60,60,${.18+.15*Math.sin(n/120)})`:'rgba(255,40,40,.45)';x.fill();x.strokeStyle='#ff4d4d';x.lineWidth=2;x.stroke()}
 for(const v of G.vaults){x.fillStyle='#ffc83a';x.fillRect(v.x*sx-5,v.y*sy-5,10,10);x.strokeStyle='#6a4300';x.lineWidth=1.5;x.strokeRect(v.x*sx-5,v.y*sy-5,10,10)}
 const dot=(p,col,r)=>{x.beginPath();x.arc(p.x*sx,p.y*sy,r,0,Math.PI*2);x.fillStyle=col;x.fill();x.strokeStyle='#fff';x.lineWidth=1.5;x.stroke()};
 if(G.coop){const b=G.mons.find(m=>isBoss(m)&&!m.dead);if(b){dot(b,'#ff4d4d',8);x.font='12px sans-serif';x.textAlign='center';x.fillText('👑',b.x*sx,b.y*sy-8)}
  for(const p of G.players)if(p!==me)dot(p,p.dead?'#888':'#5fe08a',4.5)}
 else{const ld=leader();if(ld&&ld!==me&&!ld.dead&&ld.bank>0){dot(ld,'#ffd166',5);x.font='13px sans-serif';x.textAlign='center';x.fillText('👑',ld.x*sx,ld.y*sy-7)}}
 if(me&&!me.dead){x.save();x.translate(me.x*sx,me.y*sy);x.rotate(me.face);x.beginPath();x.moveTo(8,0);x.lineTo(-5,-5);x.lineTo(-5,5);x.closePath();x.fillStyle='#4aa3ff';x.fill();x.strokeStyle='#fff';x.lineWidth=1.5;x.stroke();x.restore()}}
let RVW=0;
function rvPanel(me){const P=$('rvp');if(!me.dead){P.hidden=true;RVW=0;return}P.hidden=false;P.classList.toggle('min',!!RVW);const L=me.life||0,u=$('rvuse');u.disabled=L<=0;setTxt(u,L>0?'❤️ 목숨 쓰고 부활':'목숨 없음');
 const wipe=G.players.every(p=>p.dead);let t;if(wipe)t=L>0?`전멸 위기! ${Math.ceil(G.wipeT||0)}초 안에 목숨을 쓰세요`:`전멸 위기! 다른 친구가 목숨을 쓰길 기다리는 중 ${Math.ceil(G.wipeT||0)}`;else if(me.revT>0)t=`친구가 살리는 중 ${Math.min(100,Math.round(me.revT/3*100))}%`;else t=RVW?'친구를 기다리는 중…':L>0?'친구가 옆에서 3초 있으면 살아나요.\n목숨을 쓰면 바로 부활해요.':'친구가 옆에서 3초 있으면 살아나요.';setTxt($('rvt'),t);$('rvt').style.whiteSpace='pre-line'}
function partyHud(co){const box=$('party');box.hidden=!co;if(!co)return;const ps=G.players.filter(p=>p!==G.me);
 if(box.childElementCount!==ps.length){box.textContent='';for(const p of ps){const d=document.createElement('div');d.innerHTML='<span></span><div class="hb"><i></i></div>';box.append(d)}}
 ps.forEach((p,i)=>{const d=box.children[i],mh=p.mh||maxHp(p),r=p.dead?0:clamp(p.hp/mh,0,1);const t=p.dead?`💀 ${p.name}${(p.life||0)>0?' ❤️':''}${p.revT>0?` · 살리는 중 ${Math.min(100,Math.round(p.revT/3*100))}%`:' · 쓰러짐'}`:`${CHARS[p.ch]?CHARS[p.ch].name:''} ${p.name}${(p.life||0)>0?' ❤️':''} ${Math.ceil(p.hp)}`;
  const s=d.firstChild;if(s.textContent!==t)s.textContent=t;s.className=p.dead?'dn':'';const b=d.querySelector('i');b.style.width=(r*100)+'%';b.style.background=r<.3?'#ff6b6b':r<.6?'#ffd166':'#5fe08a'})}
const hudEls={};['lv','xpb','carryv','bankv','timer','rank','feed','cards','bBank','bAb','abn','abcd','i0','i1','bankbar'].forEach(k=>hudEls[k]=$(k));
function setTxt(el,s){if(el.textContent!==s)el.textContent=s}
function renderCards(){
 const me=G.me,box=hudEls.cards;box.textContent='';
 if(!me||!me.cards){box.hidden=true;return}
 box.hidden=false;
 me.cards.forEach((c,i)=>{const gr=GRADES[c.g],s=SK[c.id],cur=me.sk[c.id];const b=document.createElement('button');b.className='card'+(i===me.cardRec?' rec':'');b.style.borderColor=gr.c;
  const g=document.createElement('span');g.className='g';g.style.background=gr.c;g.textContent=gr.n+(s.c?' · 전용':'');
  const n=document.createElement('b');n.textContent=s.n+(cur?` ${cur.lv+1}단계`:'');
  const d=document.createElement('small');d.textContent=s.d(s.gv?((cur?(cur.gs!=null?cur.gs:s.gv[cur.g]):0)+s.gv[c.g]):CB*s.b*((cur?(cur.m!=null?cur.m:GRADES[cur.g].m*cur.lv):0)+gr.m));
  b.append(g,n,d);if(c.b){const x=document.createElement('small');x.className='cbon';x.textContent='+ '+c.b.map(k=>CBON[k][1](CBON[k][0])).join(' · ');b.append(x)}{const kk=document.createElement('span');kk.className='kk';kk.textContent='IOP'[i]||'';b.append(kk)}if(cur){const u=document.createElement('span');u.className='lvup';u.textContent='겹치기 (최대 3단계)';b.append(u)}
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();act('card',i)});box.append(b)});
 const t=document.createElement('div');t.id='ctime';t.append(document.createElement('i'));box.append(t);
}
function updHud(){
 if(!G.me)return;const me=G.me,rem=Math.max(0,G.dur-G.t);
 setTxt(hudEls.lv,me.lv<10?`Lv.${me.lv}`:'Lv.10 MAX');hudEls.xpb.style.width=(me.lv<10?clamp((me.xp-(TH[me.lv-1]||0))/(TH[me.lv]-(TH[me.lv-1]||0)),0,1)*100:100)+'%';
 {const cl=MODE==='client',av=cl?me.atkV:Math.round(atkDmg(me,!!G.coop)),dv=cl?me.defV:Math.round(defPct(me));setTxt($('msa'),String(av==null?'-':av));setTxt($('msd'),(dv==null?0:dv)+'%');setTxt($('msh'),`${Math.max(0,Math.ceil(me.hp))}/${Math.round(maxHp(me))}`);{const cd=cl?me.acdV:atkCdOf(me),b0=ACD[me.ch]||1.2;if(cd>0)setTxt($('msp'),`공속 +${Math.max(0,Math.round((b0/cd-1)*100))}% · 초당 ${(1/cd).toFixed(1)}회`)}}
 const co=!!G.coop;$('tlc').hidden=co;$('lives').hidden=!co;partyHud(co);drawMini();
 $('bankl2').parentElement.hidden=co;if(co){setTxt($('lives'),'내 목숨 '+((me.life||0)>0?'❤️'.repeat(me.life):'없음'));rvPanel(me);
  const b=G.mons.find(m=>isBoss(m));$('bossbar').hidden=!b;if(b){$('bossf').style.width=Math.max(0,b.hp/b.max*100)+'%';setTxt($('bossp'),`${Math.max(0,Math.ceil(b.hp)).toLocaleString()} / ${b.max.toLocaleString()} (${Math.max(0,Math.ceil(b.hp/b.max*100))}%)`)}
  else if(G.phase&&G.phase!=='boss'){}}
 else{setTxt($('bankl2'),'금고 점수');setTxt(hudEls.carryv,String(me.carry));setTxt(hudEls.bankv,String(me.bank));$('bossbar').hidden=true}
 const tv=G.coop?Math.max(0,CO_T.boss-G.t):rem;const bph=G.coop&&G.phase==='boss',bl=bph?bossLeft():0;hudEls.timer.hidden=false;hudEls.timer.classList.toggle('bers',!!(bph&&bl<=15));if(bph)setTxt(hudEls.timer,bl>0?`광폭화까지 ${Math.floor(bl/60)}:${String(Math.floor(bl%60)).padStart(2,'0')}`:'🔥 광폭화!');else setTxt(hudEls.timer,(G.coop?'보스까지 ':'')+`${Math.floor(tv/60)}:${String(Math.floor(tv%60)).padStart(2,'0')}`);if(!G.coop)$('rvp').hidden=true;if(!G.coop){const sc=Math.ceil(rem);if(rem<=10&&rem>0&&sc!==G.lastSec){G.lastSec=sc;sfx('tick')}}hudEls.timer.classList.toggle('hot',!G.coop&&rem<=30);hudEls.timer.classList.toggle('co',!!G.coop);
 const box=hudEls.rank,rows=[];
 if(co){G.players.slice().sort((a,b)=>(b.dmgB||0)-(a.dmgB||0)).forEach((p,i)=>rows.push([p.dead?'💀':'⚔️',p.name,Math.round(p.dmgB||0),p===me]))}
 else{const rk=G.players.slice().sort((a,b)=>b.bank-a.bank);rk.forEach((p,i)=>{if(i<3||p===me)rows.push([i+1,p.name,p.bank,p===me])})}
 const sig=JSON.stringify(rows);if(box.dataset.s!==sig){box.dataset.s=sig;box.textContent='';for(const r of rows){const d=document.createElement('div');if(r[3])d.className='me';const a=document.createElement('span');a.textContent=typeof r[0]==='number'?`${r[0]}. ${r[1]}`:`${r[0]} ${r[1]}`;const b=document.createElement('span');b.textContent=r[2];d.append(a,b);box.append(d)}}
 if(G.feedDirty){G.feedDirty=false;hudEls.feed.textContent='';for(const f of G.feed){const d=document.createElement('div');d.textContent=f.s;hudEls.feed.append(d)}}
 hudEls.bBank.hidden=false;const cb=canBank(me);hudEls.bBank.classList.toggle('off',!cb);hudEls.bBank.classList.toggle('go2',cb);setTxt($('bankl'),cb?'지금!':me.carry>0?'금고로':'');
 const C=CHARS[me.ch],abName=G.coop&&ABCO[me.ch]?ABCO[me.ch]:C.ab;if(hudEls.abn.textContent!==abName){setTxt(hudEls.abn,abName);const en=LANG==='en',L=Math.max(...(en?tr(abName):abName).split(' ').map(w=>w.length));hudEls.abn.className=en?(L>=9?'l2':L>=7?'l1':''):(L>=5?'l2':L>=4?'l1':'')}
 hudEls.abcd.hidden=!(me.abCd>0);if(me.abCd>0)setTxt(hudEls.abcd,Math.ceil(me.abCd)+'');
 setTxt($('abl'),'Lv'+me.lv);
 if(me.cards){const ct=$('ctime');if(ct)ct.firstChild.style.width=clamp(me.cardT/12,0,1)*100+'%'}
 {const bf=[];if(me.powT>0)bf.push(`공격력 UP ${Math.ceil(me.powT)}초`);if(me.xpT>0)bf.push(`경험치 2배 ${Math.ceil(me.xpT)}초`);const el=$('buffs');setTxt(el,bf.join(' · '));el.hidden=!bf.length}
 hudEls.bankbar.hidden=!(me.bankT>0);if(me.bankT>0)hudEls.bankbar.firstChild.style.width=(1-me.bankT/me.bankMax)*100+'%';
}

let TITLES=null;
/* ===== 칭호 ===== */
function makeTitles(){
 const P=G.players,T=[],used=new Set();
 const top=(f,min,name,desc)=>{let b=null,bv=min;for(const p of P){const v=f(p);if(v>bv){bv=v;b=p}}if(b&&!used.has(b)){used.add(b);T.push([b.name,name,desc.replace('#',Math.round(bv))])}};
 if(G.coop){top(p=>p.dmgB||0,0,'보스 킬러','보스에게 # 피해');top(p=>p.revs||0,0,'구조대','친구를 # 번 살림');top(p=>p.dmgT||0,0,'샌드백','# 피해를 받음');top(p=>p.mk||0,0,'슬라임 학살자','슬라임 # 마리');top(p=>p.pick||0,0,'젤리 청소기','젤리 # 개 주움')}
 else{top(p=>(p.loot||0)+(p.steals||0),0,'약탈왕','남의 젤리 # 개 챙김');top(p=>p.dmgT||0,0,'샌드백','# 피해를 받음');top(p=>p.mk||0,0,'슬라임 학살자','슬라임 # 마리');top(p=>p.kills||0,0,'싸움꾼','# 명 처치');top(p=>p.deaths||0,1,'불굴의 의지','# 번 쓰러짐');top(p=>p.pick||0,0,'부지런한 일꾼','젤리 # 개 주움')}
 return T.slice(0,4);
}
function showTitles(T){const box=$('titles');box.textContent='';(T||[]).forEach(([n,t,d])=>{const c=document.createElement('div');c.className='ttl';const b=document.createElement('b');b.textContent=t;const nm=document.createElement('span');nm.textContent=n;const s=document.createElement('small');s.textContent=d;c.append(b,nm,s);box.append(c)});box.hidden=!(T&&T.length)}
/* ===== 끝 ===== */
function endGame(){
 running=false;G.over=true;
 if(G.coop){const rk=G.players.slice().sort((a,b)=>(b.dmgB||0)-(a.dmgB||0));
  const rows=rk.map((p,i)=>[i+1,`${p.name} (${CHARS[p.ch].name})`,Math.round(p.dmgB||0),p.bank,p.kills,p.lv,p.pid||('bot'+p.id),p.bot?0:1,p.name]);
  COOPRES={win:!!G.win,ct:Math.round(G.clearT||0),diff:G.diff};
  TITLES=makeTitles();
  if(MODE==='host'&&NET){sendSnap();Net.update(`rooms/${NET.code}/meta`,{status:'end',res:JSON.stringify(rows),cres:JSON.stringify(COOPRES),ttl:JSON.stringify(TITLES)});Net.update(`lobby/${NET.code}`,{st:'lobby'})}
  showEnd(rows);return}
 COOPRES=null;const rk=G.players.slice().sort((a,b)=>b.bank-a.bank||b.kills-a.kills);
 const rows=rk.map((p,i)=>[i+1,`${p.name} (${CHARS[p.ch].name})`,p.bank,p.kills,p.steals,p.lv,p.pid||('bot'+p.id),p.bot?0:1,p.name]);
 TITLES=makeTitles();
 if(MODE==='host'&&NET){sendSnap();Net.update(`rooms/${NET.code}/meta`,{status:'end',res:JSON.stringify(rows),ttl:JSON.stringify(TITLES)});Net.update(`lobby/${NET.code}`,{st:'lobby'})}
 showEnd(rows);
}
function showEnd(rows){
 const mp=G&&G.me?G.me.pid:PID,myi=rows.findIndex(r=>r[6]===mp);
 const co=G&&G.coop&&COOPRES;
 if(co){G.win=COOPRES.win;G.clearT=COOPRES.ct;G.diff=COOPRES.diff;$('endt').textContent=COOPRES.win?`클리어! ${fmtT(COOPRES.ct)}`:'실패…';$('endh').textContent='';['순위','이름','보스 피해','젤리','처치','Lv'].forEach(t=>{const th=document.createElement('th');th.textContent=t;$('endh').append(th)})}
 else{$('endt').textContent=myi===0?'1위! 최고의 도둑':myi>0?`${myi+1}위`:'경기 끝';$('endh').textContent='';['순위','이름','점수','처치','훔침','Lv'].forEach(t=>{const th=document.createElement('th');th.textContent=t;$('endh').append(th)})}
 const tb=$('endb');tb.textContent='';
 rows.forEach(r=>{const tr=document.createElement('tr');if(r[6]===mp)tr.className='me';r.slice(0,6).forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td)});tb.append(tr)});
 showTitles(TITLES);
 $('again').textContent=NET?'로비로':'다시 하기';bgmStop();grantRewards(rows);showScreen('end');
}

/* ===== 루프 ===== */
const FPSW={t:0,n:0,done:false};
function autoLite(dt){if(FPSW.done||!R3.ok||R3.lite||LS.get('jelly_lite_user')==='1')return;FPSW.t+=dt;FPSW.n++;
 if(FPSW.t>=6){FPSW.done=true;const fps=FPSW.n/FPSW.t;if(fps<35){setLite(true);sndBtns();banner('그래픽을 가볍게 바꿨어요','화면이 끊겨서 자동으로 바꿨어요 · 설정에서 되돌릴 수 있어요')}}}
function mkLoop(lg){const f=ts=>{
 if(!running||G!==lg)return;
 const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 update(dt);if(!running)return;
 if(MODE==='host'){G.sendT-=dt;if(G.sendT<=0){G.sendT=.1;sendSnap()}}
 render();G.hudT-=dt;if(G.hudT<=0){G.hudT=.08;updHud()}
 autoLite(dt);
 requestAnimationFrame(f)};return f}
function beginRun(){
 showScreen('hud');$('cards').hidden=true;G.feedDirty=true;running=true;last=performance.now();
 if(!G.coop)bannerAll('젤리를 모아라!',MAPS[MAPID].n+' · 금고에 넣어야 점수가 돼요');bgmStart();requestAnimationFrame(mkLoop(G));
}
function startSolo(){
 if(!ACC.tut){showTut(startSolo);return}
 const go=prac=>{MODE='solo';NET=null;newGame([{pid:'me',name:ACC.name,ch:cfg.ch,local:true,st:modeStats(myRaw(),emEff()),look:myLook()}]);if(prac){G.practice=true;setTimeout(()=>{try{bannerAll('연습 판','입장권이 없어서 보상이 없어요')}catch(e){}},1600)}else tkGameStart();beginRun()};
 if(tkSync().n<1){openTk(go);return}go(false);
}

/* ===== 입력 ===== */
let joyId=null,jx=0,jy=0;const joy=$('joy'),knob=joy.firstChild;
addEventListener('pointerdown',e=>{if(!running||joyId!==null)return;if(e.target.closest('button,input'))return;if(e.clientX>VW*.55)return;joyId=e.pointerId;jx=e.clientX;jy=e.clientY;joy.style.left=jx+'px';joy.style.top=jy+'px';joy.hidden=false;knob.style.transform='';inp.x=inp.y=0});
addEventListener('pointermove',e=>{if(e.pointerId!==joyId)return;let dx=e.clientX-jx,dy=e.clientY-jy;const d=Math.hypot(dx,dy),mx=50;if(d>mx){dx=dx/d*mx;dy=dy/d*mx}knob.style.transform=`translate(${dx}px,${dy}px)`;inp.x=dx/mx;inp.y=dy/mx;const l=Math.hypot(inp.x,inp.y);if(l>1){inp.x/=l;inp.y/=l}if(l<.15){inp.x=inp.y=0}});
const endJoy=e=>{if(e.pointerId!==joyId)return;joyId=null;joy.hidden=true;inp.x=inp.y=0};
addEventListener('pointerup',endJoy);addEventListener('pointercancel',endJoy);
function reflow(){joyId=null;joy.hidden=true;inp.x=inp.y=0;try{scrollTo(0,0)}catch(e){}resize()}
addEventListener('orientationchange',()=>{reflow();setTimeout(reflow,250);setTimeout(reflow,700)});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>setTimeout(reflow,50));
const btn=(id,down,up)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(running)down()});if(up){b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up)}};
btn('bAtk',()=>{inp.atk=true},()=>{inp.atk=false});
btn('bAb',()=>act('ab'));btn('rvuse',()=>act('rv'));btn('rvwait',()=>{RVW=1});btn('bBank',()=>act('bank'));
btn('i0',()=>act('i0'));btn('i1',()=>act('i1'));
$('emob').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();chRender();$('emop').hidden=!$('emop').hidden});
$('emoe').querySelectorAll('button').forEach((b,i)=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();act('e'+i);$('emop').hidden=true}));
let chMode='';function chRender(){const md=G&&G.coop?'coop':'vs';if(chMode===md)return;chMode=md;const l=$('chlist');l.textContent='';
 for(const s of CHATS[md]){const b=document.createElement('button');b.textContent=s;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();act('q'+CHATF.indexOf(s));$('emop').hidden=true});l.append(b)}}
$('quit').addEventListener('click',()=>{tkRefund();if(NET)leaveRoom('');else{running=false;bgmStop();menuRefresh();showScreen('menu')}});
const keys={};
if(matchMedia('(hover:hover) and (pointer:fine)').matches)document.body.classList.add('pc');
const keyOf=e=>{const c=e.code||'';if(c.startsWith('Key'))return c.slice(3).toLowerCase();if(c==='Space')return ' ';if(c)return c.toLowerCase();return (e.key||'').toLowerCase()};
addEventListener('keydown',e=>{if(!running)return;if(e.target&&e.target.closest&&e.target.closest('input,textarea,select'))return;const k=keyOf(e);if(e.repeat&&k!=='k'){keys[k]=true;return}keys[k]=true;
 if(k==='k'){inp.atk=true;e.preventDefault()}if(k==='j')act('ab');if(k==='l')act('bank');if(k==='escape'){const d=$('setdlg');if(d&&!d.hidden)$('setclose').click();else $('hset').click()}if(k==='enter'&&typeof chRender==='function'){chRender();$('emop').hidden=!$('emop').hidden}
 const ci={i:0,o:1,p:2}[k];if(ci!==undefined)act('card',ci);updKeys()});
addEventListener('keyup',e=>{const k=keyOf(e);keys[k]=false;if(k==='k')inp.atk=false;updKeys()});
function updKeys(){inp.kx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);inp.ky=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)}
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;inp.atk=false;updKeys()});

/* ===== 메뉴 ===== */
const ABCO={fox:'암살',turtle:'도발',octo:'팀 버프'};
const CHD={
 fox:{vs:['아주 빠른 연타 (0.5초) · 때리면 젤리를 바로 훔쳐요 · 회피율 8%','연막: 1.5초 투명 + 빨라짐'],co:['아주 빠른 연타 (0.5초) · 회피율 8% · 숨었다가 기습','연막 + 암살: 1.5초 투명, 투명 후 첫 공격 피해 2배']},
 turtle:{vs:['체력 +30% · 정면 피해 20% 감소','방패 돌진: 부딪힌 적에게 평타의 70% 피해 + 밀쳐냄'],co:['체력 +30% · 정면 피해 20% 감소 · 동료를 지키는 탱커','방패 돌진 + 도발: 3초간 적이 나만 공격, 받는 피해 -30%, 보스를 잠깐 멈칫']},
 rabbit:{vs:['활로 멀리서 공격 (5m) · 체력 -10% · 쏠 때 0.6초간 이동속도 -50%','구르기 사격: 구르며 화살 3발을 부채꼴로 (발당 평타의 60%) · 맞은 적 2초간 받는 피해 +10%'],co:['활로 멀리서 공격 (5m) · 체력 -10% · 쏠 때 0.6초간 이동속도 -70% · 보스에게 주는 피해 -20%','구르기 사격: 구르며 화살 3발을 부채꼴로 (발당 평타의 60%) · 맞은 적 2초간 받는 피해 +10%']},
 pig:{vs:['빠른 공격 (0.7초) · 이동속도 +8%','돌격: 돌진하며 평타의 160% 피해'],co:['빠른 공격 (0.7초) · 이동속도 +8%','돌격: 돌진하며 평타의 160% 피해 · 보스에겐 1.5배']},
 octo:{vs:['마법 구슬로 범위 공격 (5m) · 체력 -10%','순간이동: 가까운 적 반대쪽으로 4m, 원래 자리에 2초 둔화 장판'],co:['마법 구슬로 범위 공격 (5m) · 체력 -10% · 보스에게 주는 피해 -20%','팀 버프: 주변 동료 5초간 공격력·방어·공격 속도 중 하나 UP']},
 duck:{vs:['빛 구슬로 멀리서 공격 (6m) · 피해는 평타의 70%','회복의 샘: 4초 동안 초당 최대 체력의 6% 회복 (나만)'],co:['빛 구슬로 멀리서 공격 (6m) · 피해는 평타의 70% · 보스에게 주는 피해 -20% · 동료 회복과 부활 담당','회복의 샘: 4초 동안 초당 최대 체력의 10% 회복 (동료도) · 부활 2배 빠름']}};
function chText(ch,mode){const C=CHARS[ch],t=(CHD[ch]||{})[mode==='coop'?'co':'vs']||[C.desc,ABD[ch]];const ab=String(t[1]||''),ci=ab.indexOf(': '),an=ci>0?ab.slice(0,ci):'',ad=ci>0?ab.slice(ci+2):ab;return [`${C.name} · ${C.role} (${mode==='coop'?'협동 보스전':'대결'})`,...String(t[0]||'').split(' · '),'',`[스킬] ${an||C.ab}`,...ad.split(/ · |, (?=[^)]*(?:\(|$))/)].join('\n')}
const ABD={fox:'연막: 1.5초 투명 + 빨라짐 · 협동: 암살 (투명 후 첫 공격 2배)',turtle:'방패 돌진: 부딪힌 적에게 평타의 70% 피해 + 밀쳐냄 · 협동: 도발 (3초간 적이 나만 공격, 받는 피해 -30%)',rabbit:'구르기 사격: 구르며 화살 3발을 부채꼴로 (한 명에게 1발, 발당 기본 공격의 60%) · 맞은 적 2초간 받는 피해 +10%',pig:'돌격: 돌진하며 평타의 160% 피해 · 보스에겐 1.5배',octo:'순간이동: 가까운 적 반대쪽으로 4m 순간이동, 원래 자리에 2초 둔화 장판 · 협동: 팀 버프 (주변 동료 5초간 공격력·방어·공격 속도 중 하나 UP)',duck:'회복의 샘: 4초 동안 회복 장판 · 초당 최대 체력의 6% 회복 (협동: 10%, 동료도 회복, 부활 2배 빠름)'};
const ULTD={fox:'훔치는 젤리 2배 (5초)',turtle:'받는 피해 -50%, 밀리지 않음',rabbit:'구르기 사격 쿨타임 즉시 초기화',pig:'4m 젤리 흡입 (6초)',octo:'주변 적을 모두 끌어와 기절',duck:'근처 모두의 자리를 섞음'};
const chBox=$('chars');
CH_IDS.forEach(id=>{const C=CHARS[id],b=document.createElement('button');b.className='ch';b.dataset.ch=id;
 const im=document.createElement('img');im.alt='';const n=document.createElement('b');n.textContent=C.name;const s=document.createElement('small');s.textContent=C.role;b.append(im,n,s);
 b.addEventListener('click',()=>{cfg.ch=id;if(ACC){ACC.ch=id;accSave()}sfx('click');menuChars()});chBox.append(b)});
function menuChars(){
 chBox.querySelectorAll('.ch').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ch===cfg.ch));
 $('chinfo').textContent=chText(cfg.ch,cfg.mode);$('chinfo').style.whiteSpace='pre-line';
}
function charImgs(){
 const look=ACC?myLook():'';
 chBox.querySelectorAll('.ch').forEach(b=>{const id=b.dataset.ch;b.querySelector('img').src=charIcon(id,id===cfg.ch?look:'')});
 document.querySelectorAll('#lchars img[data-ch]').forEach(im=>{im.src=charIcon(im.dataset.ch,'')});
 $('mmeimg').src=charIcon(cfg.ch,look);
}
function menuRefresh(){if(!ACC)return;try{tkUI()}catch(e){}presence();msBadge();try{attCheck()}catch(e){}$('mgold').textContent=`골드 ${gnum(ACC.gold)}`;$('mname').textContent=ACC.name;menuChars();charImgs()}
const opt=(boxId,vals,key,lab)=>{const box=$(boxId);vals.forEach(v=>{const b=document.createElement('button');b.className='pill';b.textContent=lab(v);b.dataset.v=v;b.addEventListener('click',()=>{cfg[key]=v;if(ACC&&['em','mode','diff'].includes(key)){ACC[key]=v;accSave()}optSync()});box.append(b)})};
opt('modesel',['vs','coop'],'mode',v=>v==='coop'?'협동 보스전':'대결');opt('diffsel',['easy','normal','hard'],'diff',v=>DIFF[v].n);
opt('cnt',[1,2,3,4,5,6,7,8],'n',v=>v+'명');
opt('dur',[270],'dur',v=>'4분 30초');
opt('emsolo',['basic','unl'],'em',v=>v==='unl'?'무제한':'기본 (완만한 한도)');
const VSDT={easy:'봇이 약해요 (내 전투력의 70%) · 골드 50%',normal:'봇이 내 전투력과 비슷해요 · 골드 100%',hard:'봇이 더 강하고(130%) 1등을 노려요 · 골드 150% · 1등 장비 등급 UP'};
function optSync(){try{$('chinfo').textContent=chText(cfg.ch,cfg.mode)}catch(e){}if(cfg.mode==='coop'&&cfg.n>4)cfg.n=4;if(cfg.mode!=='coop'&&cfg.n<2)cfg.n=2;if(ACC){ACC.mode=cfg.mode;ACC.diff=cfg.diff}
 [['cnt','n'],['dur','dur'],['emsolo','em'],['modesel','mode'],['diffsel','diff']].forEach(([b,k])=>$(b).querySelectorAll('.pill').forEach(x=>x.setAttribute('aria-pressed',String(cfg[k])===x.dataset.v)));
 $('cnt').querySelectorAll('.pill').forEach(x=>{const v=+x.dataset.v,off=cfg.mode==='coop'?v>4:v<2;x.disabled=off;x.style.opacity=off?.35:1});$('diffw').hidden=false;$('diffinfo').textContent=cfg.mode==='coop'?'클리어 보상: '+DIFF[cfg.diff||'normal'].rw+' · 실패해도 골드 20% · 보스 광폭화 '+fmtT(DIFF[cfg.diff||'normal'].enr)+' · 광폭화 전 처치 시 골드 +20%':VSDT[cfg.diff||'normal'];$('durinfo').textContent=+cfg.dur===150?'짧은 판: 골드 50% · 장비 40% 확률 (1등은 확정)':'긴 판: 골드 100% · 장비 확정 · 1등은 레어 이상';$('emw').hidden=cfg.mode==='coop';$('durw').hidden=cfg.mode==='coop';
 $('bsolo').querySelector('small').textContent=cfg.mode==='coop'?'봇 동료와 보스 사냥':'봇이랑 연습'}
optSync();
$('bsolo').addEventListener('click',()=>{sfx('click');menuRefresh();showScreen('prep');$('prep').scrollTop=0});
$('pstart').addEventListener('click',()=>{sfx('click');startSolo()});
$('pback').addEventListener('click',()=>{sfx('click');menuRefresh();showScreen('menu')});
$('bmulti').addEventListener('click',()=>{sfx('click');mmsg('');openRooms()});
$('mme').addEventListener('click',()=>{sfx('click');openMe()});
function openSet(){$('gexit').hidden=!running;$('setdlg').hidden=false}
$('mset').addEventListener('click',()=>{sfx('click');openSet()});
$('hset').addEventListener('click',()=>{sfx('click');openSet()});
$('setclose').addEventListener('click',()=>{sfx('click');$('setdlg').hidden=true});
$('gexit').addEventListener('click',()=>{$('setdlg').hidden=true;$('quit').click()});
$('mbag').addEventListener('click',()=>{sfx('click');openBag()});
$('mshop').addEventListener('click',()=>{sfx('click');openShop()});
$('mrec').addEventListener('click',()=>{sfx('click');openRec()});
$('mfr').addEventListener('click',()=>{sfx('click');openFriends()});
$('mms').addEventListener('click',()=>{sfx('click');openMissions()});
$('mtut').addEventListener('click',()=>{sfx('click');showTut()});
$('sfxb').addEventListener('click',()=>{SND.sfx=!SND.sfx;LS.set('jelly_sfx',SND.sfx?'1':'0');sndBtns();sfx('click')});
$('bgmb').addEventListener('click',()=>{SND.bgm=!SND.bgm;LS.set('jelly_bgm',SND.bgm?'1':'0');sndBtns();if(!SND.bgm)bgmStop();else bgmStart(running?'game':'menu')});
$('gfxb').addEventListener('click',()=>{setLite(!R3.lite);LS.set('jelly_lite_user','1');sndBtns();sfx('click')});
function sndBtns(){$('gfxb').textContent=R3.lite?'그래픽 가볍게':'그래픽 보통';$('gfxb').setAttribute('aria-pressed',!!R3.lite);$('sfxb').textContent=SND.sfx?'효과음 켜짐':'효과음 꺼짐';$('bgmb').textContent=SND.bgm?'배경음 켜짐':'배경음 꺼짐';$('sfxb').setAttribute('aria-pressed',SND.sfx);$('bgmb').setAttribute('aria-pressed',SND.bgm)}
sndBtns();

/* ===== 게임 방법 ===== */
const TUT=[
 ['움직이기','왼쪽 화면 아무 곳이나 끌면 이동해요. 빨간 공격 버튼을 누르고 있으면 가까운 상대나 슬라임을 계속 때려요.','fox'],
 ['젤리 모으고 털기','젤리를 주우면 주머니에 쌓여요. 상대를 때리면 젤리를 흘리니까 얼른 주워 가세요. 여우는 때릴 때 바로 훔쳐요!','pig'],
 ['금고에 보관','주머니 젤리는 금고에 넣어야 점수가 돼요. 금고 위에서 노란 보관 버튼을 누르세요. 맞으면 보관이 끊겨요.','turtle'],
 ['레벨업과 카드','슬라임을 잡고 젤리를 먹으면 레벨이 올라요(최대 10). 레벨마다 카드 3장 중 하나를 고르고, 캐릭터 능력도 조금씩 강해져요.','rabbit'],
 ['장비','경기가 끝나면 골드와 장비 상자를 받아요. 상점에서 뽑고, 가방에서 끼고, 강화하세요. 기본 모드에서는 장비 효과가 줄어들어 공평해요.','duck']
];
let tutI=0,tutDone=null;
function showTut(after){tutI=0;tutDone=after||null;renderTut();$('tut').hidden=false}
function renderTut(){const[t,d,c]=TUT[tutI];$('tutt').textContent=t;$('tutd').textContent=d;$('tutn').textContent=`${tutI+1} / ${TUT.length}`;$('tuti').src=charIcon(c,'');$('tutnext').textContent=tutI<TUT.length-1?'다음':'시작하기'}
function closeTut(){$('tut').hidden=true;if(ACC&&!ACC.tut){ACC.tut=1;accSave()}const f=tutDone;tutDone=null;if(f)f()}
$('tutnext').addEventListener('click',()=>{sfx('click');if(tutI<TUT.length-1){tutI++;renderTut()}else closeTut()});
$('tutskip').addEventListener('click',closeTut);

/* ===== 화면 확대 막기 (iOS 두 번 탭·핀치) ===== */
{const no=e=>e.preventDefault();
 ['gesturestart','gesturechange','gestureend'].forEach(k=>document.addEventListener(k,no,{passive:false}));
 document.addEventListener('touchmove',e=>{if(e.touches.length>1||(e.scale&&e.scale!==1))e.preventDefault()},{passive:false});
 let lastT=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-lastT<350&&!e.target.closest('input,select,textarea'))e.preventDefault();lastT=n},{passive:false});
 document.addEventListener('dblclick',no,{passive:false});
 addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});}
/* ===== 언어 ===== */
$('lgko').addEventListener('click',()=>setLang('ko'));$('lgen').addEventListener('click',()=>setLang('en'));
$('mlko').addEventListener('click',()=>{if(LANG!=='en')return;setLang('ko')});$('mlen').addEventListener('click',()=>{if(LANG==='en')return;setLang('en')});
$('mlko').setAttribute('aria-pressed',LANG!=='en');$('mlen').setAttribute('aria-pressed',LANG==='en');
/* ===== 시작 ===== */
mdlInit();initR3();sndBtns();kcLoad();envLoad();setTimeout(()=>{try{bossLoad()}catch(e){}},4000);
if(location.search.includes('dbg'))window.__t={get G(){return G},addXp};
accBoot();

let instEv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e});
$('a2hs').addEventListener('click',()=>{sfx('click');$('setdlg').hidden=true;$('hsinst').hidden=!instEv;$('hsdlg').hidden=false});
$('hsinst').addEventListener('click',async()=>{if(!instEv)return;instEv.prompt();try{await instEv.userChoice}catch(e){}instEv=null;$('hsdlg').hidden=true});
$('hsclose').addEventListener('click',()=>{$('hsdlg').hidden=true});
