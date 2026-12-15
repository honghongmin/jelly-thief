/* ===== KayKit 직업 캐릭터 (glb) ===== */
const KC={ok:false,v:'',base:{},clips:{},weap:{},tried:false};
const KSZ={h:1.1,hy:.5,a:1.45,ay:-.08,g:.9,s:.9};window.__kc={KC,KSZ,mk:(c,l)=>makeKChar(c,l),get R3(){return typeof R3!=='undefined'?R3:null},get MDL(){return MDL},rebuild(){if(typeof R3!=='undefined'){for(const[k,o]of R3.pm){R3.scene.remove(o.root);R3.scene.remove(o.slash)}R3.pm.clear()}MDL.icons={}}};
const KDIR='assets/kk/',KEXT='.glb';
const KCLS={
 fox:{m:'Rogue',r:['dagger'],l:['dagger'],atk:'Melee_Dualwield_Attack_Slice',hide:[]},
 turtle:{m:'Knight',r:['sword_1handed'],l:['shield_badge_color'],atk:'Melee_1H_Attack_Slice_Diagonal',hide:['Knight_Helmet','Knight_HelmetVisor']},
 rabbit:{m:'Ranger',r:[],l:['bow_withString'],atk:'Ranged_Bow_Release',run:'Running_HoldingBow',hide:[]},
 pig:{m:'Barbarian',r:['axe_2handed'],l:[],atk:'Melee_2H_Attack_Chop',hide:['Barbarian_BearHat']},
 octo:{m:'Mage',r:['staff'],l:[],atk:'Ranged_Magic_Shoot',hide:['Mage_Hat']},
 duck:{m:'Rogue_Hooded',r:['wand'],l:['spellbook_open'],atk:'Ranged_Magic_Shoot',hide:[],tint:1}
};
const KABIL={fox:'Dodge_Forward',turtle:'Melee_Block',rabbit:'Dodge_Forward',pig:'Melee_2H_Attack_Spin',octo:'Ranged_Magic_Raise',duck:'Ranged_Magic_Spellcasting'};
function kcLoad(){
 if(KC.tried||!window.THREE||!THREE.GLTFLoader)return;KC.tried=true;
 const L=new THREE.GLTFLoader(),get=u=>new Promise((res,rej)=>L.load(KDIR+u,res,undefined,rej));
 const ms=['Knight','Barbarian','Rogue','Rogue_Hooded','Mage','Ranger'],as=['a_gen','a_move','a_adv','a_melee','a_ranged','a_sim'];
 const ws=[...new Set(Object.values(KCLS).flatMap(c=>c.r.concat(c.l)).concat(['axe_1handed','shield_round_barbarian']))];
 Promise.all([...ms.map(n=>get(n+KEXT).then(g=>KC.base[n]=g.scene)),...as.map(n=>get(n+KEXT).then(g=>{for(const c of g.animations)KC.clips[c.name]=c})),...ws.map(n=>get('w_'+n+KEXT).then(g=>KC.weap[n]=g.scene))])
 .then(()=>{kcPrep();KC.ok=true;KC.v='k';MDL.icons={};if(typeof menuRefresh==='function')try{menuRefresh()}catch(e){}})
 .catch(e=>{console.warn('캐릭터 불러오기 실패',e)});
}
function kcMat(m,tint){
 const T=THREE;let map=m.map||null;
 if(tint&&map&&map.image){map=kcTint(map)}
 const n=new T.MeshLambertMaterial({color:0xffffff,map});if(map)map.encoding=m.map?m.map.encoding:map.encoding;return n}
function kcTint(tex){
 if(KC.tintTex)return KC.tintTex;
 const im=tex.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
 const d=x.getImageData(0,0,c.width,c.height),a=d.data;
 for(let i=0;i<a.length;i+=4){let r=a[i]/255,g=a[i+1]/255,b=a[i+2]/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,s=mx===mn?0:(l>.5?(mx-mn)/(2-mx-mn):(mx-mn)/(mx+mn));
  let h=0;if(mx!==mn){h=mx===r?(g-b)/(mx-mn)+(g<b?6:0):mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;h*=60}
  const skin=h>8&&h<45&&l>.45;if(skin||s<.12)continue;
  const nh=(h>=180&&h<330)?150:h;const nl=Math.min(.85,l*1.15+.06);const ns=Math.min(1,s*.9);
  const q=nl<.5?nl*(1+ns):nl+ns-nl*ns,p=2*nl-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};
  a[i]=f(nh/360+1/3)*255;a[i+1]=f(nh/360)*255;a[i+2]=f(nh/360-1/3)*255}
 x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.flipY=tex.flipY;t.encoding=tex.encoding;t.magFilter=tex.magFilter;t.minFilter=tex.minFilter;return KC.tintTex=t}
function kcPrep(){
 for(const n in KC.base){const s=KC.base[n];s.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(s);KC.base[n].userData.h=b.max.y-b.min.y||2}
}
function kcClone(src){return THREE.SkeletonUtils?THREE.SkeletonUtils.clone(src):src.clone(true)}
function kcFind(o,name){let r=null;o.traverse(x=>{if(!r&&x.name===name)r=x});return r}
function kcAttach(bone,obj,size,model){ // size: 원하는 월드 크기 배율
 if(!bone)return;const ws=new THREE.Vector3();model.updateMatrixWorld(true);bone.getWorldScale(ws);obj.scale.multiplyScalar(size/(ws.x||1));bone.add(obj)}
const KPRE={Knight:'Knight',Barbarian:'Barbarian',Rogue:'Rogue',Rogue_Hooded:'RogueHooded',Mage:'Mage',Ranger:'Ranger'};
const KHATS=['Knight_Helmet','Knight_HelmetVisor','Mage_Hat','Barbarian_BearHat'];
const OUTF={beanie:{hat:['Barbarian',['Barbarian_BearHat']]},wizard:{hat:['Mage',['Mage_Hat']]},helmet:{hat:['Knight',['Knight_Helmet','Knight_HelmetVisor']]},crown:{crown:1},capb:{cap:1},
 plate:{body:'Knight',cape:'Knight'},hoodie:{body:'Rogue_Hooded',cape:'Rogue_Hooded'},vest:{body:'Ranger'},cape:{cape:'Mage'},life:{tint:[['Body'],0xff8a3d]},
 spiky:{arms:'Knight'},mitten:{arms:'Barbarian'},boxing:{tint:[['ArmLeft','ArmRight'],0xff5a5a]},rubber:{tint:[['ArmLeft','ArmRight'],0xffd84a]},
 boots:{legs:'Knight'},sneaker:{legs:'Rogue'},roller:{legs:'Ranger'},wing:{legs:'Mage'}};
function kcGraft(m,srcN,names){
 const base=KC.base[srcN];if(!base)return[];const src=kcClone(base);const tb={};m.traverse(x=>{if(x.isBone)tb[x.name]=x});
 let anchor=null;m.traverse(x=>{if(!anchor&&x.isSkinnedMesh)anchor=x});
 const got=[];src.traverse(x=>{if(x.isMesh&&names.includes(x.name))got.push(x)});
 for(const g of got){g.material=kcMat(g.material,0);g.castShadow=true;g.frustumCulled=false;
  if(g.isSkinnedMesh&&anchor){const bones=g.skeleton.bones.map(b=>tb[b.name]||b),bm=g.bindMatrix.clone(),inv=g.skeleton.boneInverses;if(g.parent)g.parent.remove(g);anchor.parent.add(g);g.bind(new THREE.Skeleton(bones,inv),bm)}
  else{const pb=g.parent&&tb[g.parent.name];if(pb){const p=g.position.clone(),q=g.quaternion.clone(),s=g.scale.clone();g.parent.remove(g);pb.add(g);g.position.copy(p);g.quaternion.copy(q);g.scale.copy(s)}}}
 return got}
function kcTintM(o,hex){const c=new THREE.Color(hex);o.material.color.lerp(c,.55);o.material.emissive=c.clone().multiplyScalar(.28)}
function kcOutfit(m,C,L,sc){
 const pre=KPRE[C.m],own=n=>{let r=null;m.traverse(x=>{if(!r&&x.isMesh&&x.name===pre+'_'+n)r=x});return r},hide=n=>{const o=own(n);if(o)o.visible=false};
 const part=(k,src,names)=>{if(!src||src===C.m)return;for(const n of names)hide(n);kcGraft(m,src,names.map(n=>KPRE[src]+'_'+n))};
 const H=L.h&&OUTF[L.h.t];if(H){if(H.hat||H.bare||H.crown||H.cap){m.traverse(x=>{if(x.isMesh&&KHATS.includes(x.name))x.visible=false})}
  if(H.hat&&H.hat[0]!==C.m)kcGraft(m,H.hat[0],H.hat[1]);else if(H.hat){for(const n of H.hat[1]){let r=null;m.traverse(x=>{if(!r&&x.name===n)r=x});if(r)r.visible=true}}
  if(H.cap){const head=kcFind(m,'head');if(head){const T=THREE,g=new T.Group(),mt=new T.MeshLambertMaterial({color:0x3d7bff});const dome=new T.Mesh(new T.SphereGeometry(.42,18,10,0,Math.PI*2,0,Math.PI/2),mt);g.add(dome);const brim=new T.Mesh(new T.CylinderGeometry(.3,.3,.04,18,1,false,-Math.PI/2,Math.PI),new T.MeshLambertMaterial({color:0x2a5ad6}));brim.position.set(0,.02,.28);brim.scale.set(1,1,1.3);g.add(brim);const bt=new T.Mesh(new T.SphereGeometry(.05,8,6),new T.MeshLambertMaterial({color:0xffffff}));bt.position.y=.42;g.add(bt);g.userData.it=1;kcAttach(head,g,sc,m);g.position.y=KSZ.cy2||.72;g.scale.multiplyScalar(1.35)}}
  if(H.crown){const head=kcFind(m,'head');if(head){const T=THREE,g=new T.Group(),mt=new T.MeshLambertMaterial({color:0xffc83a,emissive:0x6a4a00});const band=new T.Mesh(new T.CylinderGeometry(.3,.33,.16,14,1,true),mt);band.material.side=T.DoubleSide;g.add(band);for(let i=0;i<6;i++){const a=i/6*Math.PI*2,c=new T.Mesh(new T.ConeGeometry(.07,.16,6),mt);c.position.set(Math.cos(a)*.3,.15,Math.sin(a)*.3);g.add(c)}g.userData.it=1;kcAttach(head,g,sc,m);g.position.y=KSZ.cy||1.0;g.scale.multiplyScalar(KSZ.cs||1.3)}}}
 const A=L.a&&OUTF[L.a.t];if(A){if(A.body)part('a',A.body,['Body']);if(A.cape){hide('Cape');if(A.cape!==C.m||!own('Cape'))kcGraft(m,A.cape,[KPRE[A.cape]+'_Cape']);else{const o=own('Cape');if(o)o.visible=true}}if(A.tint)for(const n of A.tint[0]){const o=own(n);if(o)kcTintM(o,A.tint[1])}}
 const G2=L.g&&OUTF[L.g.t];if(G2){if(G2.arms)part('g',G2.arms,['ArmLeft','ArmRight']);if(G2.tint)for(const n of G2.tint[0]){const o=own(n);if(o)kcTintM(o,G2.tint[1])}}
 const S=L.s&&OUTF[L.s.t];if(S&&S.legs)part('s',S.legs,['LegLeft','LegRight']);
}
const WICON={dagger:['dagger'],pdagger:['dagger',0x7dff9a],ksword:['sword_1handed'],kshield:['shield_badge_color',0x8fc4ff],hbow:['bow_withString'],rbow:['bow_withString',0xffd36a],gaxe:['axe_2handed'],haxe:['axe_1handed'],staff:['staff'],wand:['wand',0xe0a8ff],book:['spellbook_open'],fstaff:['staff',0xff7ad0]};
function icRen(){const T=THREE;if(!MDL.iren){MDL.iren=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});MDL.iren.setSize(256,256,false);MDL.iscene=new T.Scene();MDL.iscene.add(new T.HemisphereLight(0xffffff,0x8a78b8,.75));const d=new T.DirectionalLight(0xffffff,.6);d.position.set(2,3,4);MDL.iscene.add(d);MDL.icam=new T.PerspectiveCamera(30,1,.01,50)}}
function kcIcon(type,g){
 const T=THREE,P=ITYPES[type]&&ITYPES[type].p;if(!P)return '';
 icRen();
 let o,c,sz;
 if(P==='w'){const W=WICON[type]||['dagger'];o=kcClone(KC.weap[W[0]]);o.traverse(x=>{if(x.isMesh){x.material=kcMat(x.material,0);if(W[1])x.material.color.setHex(W[1])}});if(W[0]==='bow_withString')o.rotation.set(Math.PI/2,0,-.7);else o.rotation.set(0,.6,-.75);const g0=new T.Group();g0.add(o);o=g0;MDL.iscene.add(o);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o);c=b.getCenter(new T.Vector3());sz=b.getSize(new T.Vector3()).length()*.62}
 else{const look=['-','-','-','-','-'];look['whags'.indexOf(P)]=type+'.'+g;const k=makeKChar(P==='a'||P==='h'?'fox':'fox',look.join('|'));o=k.root;o.rotation.y=type==='cape'?2.9:P==='a'?.35:P==='h'?.3:0;const OF=OUTF[type]||{},RX={h:/^(Knight_Helmet|Knight_HelmetVisor|Mage_Hat|Barbarian_BearHat)$/,a:OF.tint?/_Body$/:OF.body&&OF.cape?/_(Body|Cape)$/:OF.cape?/_Cape$/:/_Body$/,g:/_Arm(Left|Right)$/,s:/_Leg(Left|Right)$/}[P];const vis=[];o.traverse(x=>{if(x.isMesh){let par=x.parent,it=!!x.userData.it;while(par&&!it){it=!!par.userData.it;par=par.parent}const ok=x.visible&&(RX.test(x.name)||(P==='h'&&it));if(!ok&&!(it&&P==='h'))x.visible=false;else vis.push(x)}});
  MDL.iscene.add(o);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),H=b.max.y-b.min.y;c=new T.Vector3((b.min.x+b.max.x)/2,b.min.y+H*.5,(b.min.z+b.max.z)/2);sz=H*1.05}
 MDL.icam.position.set(c.x,c.y+sz*.12,c.z+sz*2.1);MDL.icam.lookAt(c);
 MDL.iren.render(MDL.iscene,MDL.icam);MDL.iscene.remove(o);return icCrop(MDL.iren.domElement)}
function icCrop(cv){const W=cv.width,Hh=cv.height,t=document.createElement('canvas');t.width=W;t.height=Hh;const x=t.getContext('2d');x.drawImage(cv,0,0);const d=x.getImageData(0,0,W,Hh).data;let x0=W,y0=Hh,x1=-1,y1=-1;for(let y=0;y<Hh;y++)for(let i=0;i<W;i++)if(d[(y*W+i)*4+3]>10){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)return cv.toDataURL();const sd=Math.max(x1-x0,y1-y0)*1.14+4,cx=(x0+x1)/2,cy=(y0+y1)/2,o=document.createElement('canvas');o.width=o.height=128;o.getContext('2d').drawImage(t,cx-sd/2,cy-sd/2,sd,sd,0,0,128,128);return o.toDataURL()}
function makeKChar(ch,look){
 const T=THREE,C=KCLS[ch]||KCLS.fox,L=typeof look==='string'?parseLook(look):(look||{});
 const anims=[];const prev=ANIMS;ANIMS=anims;
 const root=new T.Group(),body=new T.Group();root.add(body);
 const src=KC.base[C.m];const m=kcClone(src);const H=1.42,sc=H/(src.userData.h||2.4);m.scale.setScalar(sc);body.add(m);
 m.traverse(x=>{if(x.isMesh){x.material=kcMat(x.material,C.tint);x.castShadow=true;x.frustumCulled=false;}});
 const hr=kcFind(m,'handslotr'),hl=kcFind(m,'handslotl'),head=kcFind(m,'head'),chest=kcFind(m,'chest'),fl=kcFind(m,'footl'),fr=kcFind(m,'footr'),wl=kcFind(m,'handl'),wr=kcFind(m,'handr');
 try{kcOutfit(m,C,L,sc)}catch(e){console.warn('outfit',e)}
 const wg=L.w?L.w.g:0,WTC={pdagger:0x7dff9a,kshield:0x8fc4ff,rbow:0xffd36a,wand:0xe0a8ff,fstaff:0xa8ffd6},wtc=L.w&&WTC[L.w.t];const wtint=w=>{if(wtc)w.traverse(x=>{if(x.isMesh&&x.material&&x.material.color)x.material.color.setHex(wtc)})};
 for(const n0 of C.r){const n=L.w&&L.w.t==='haxe'&&n0==='axe_2handed'&&KC.weap.axe_1handed?'axe_1handed':n0;const w=kcClone(KC.weap[n]);w.traverse(x=>{if(x.isMesh){x.material=kcMat(x.material,C.tint&&0);x.castShadow=true}});if(!(L.w&&L.w.t==='kshield'))wtint(w);if(wg>=2)glowFx(w,wg,.6,.4);kcAttach(hr,w,sc,m)}
 for(const n of C.l){const w=kcClone(KC.weap[n]);w.traverse(x=>{if(x.isMesh){x.material=kcMat(x.material,0);x.castShadow=true}});if(!C.r.length||L.w&&L.w.t==='kshield')wtint(w);if(wg>=2&&!C.r.length)glowFx(w,wg,.6,.4);kcAttach(hl,w,sc,m)}
 // 모자·갑옷·장갑·신발은 KayKit 모델 고유 외형을 유지 (등급은 무기 빛으로 표시)
 ANIMS=prev;
 const mix=new T.AnimationMixer(m),acts={};
 const act=n=>{if(acts[n])return acts[n];const c=KC.clips[n];if(!c)return null;const a=mix.clipAction(c);acts[n]=a;return a};
 const o={root,body,A:{},anims,kk:1,mix,act,C,ch,cur:null,lt:null,sw:0};
 kcPlay(o,'Idle_A',0);mix.update(.01);
 return o;
}
function kcPlay(o,n,fade,once){
 const a=o.act(n);if(!a)return;
 if(o.cur===n&&!once)return;
 const p=o.cur&&o.act(o.cur);
 a.reset();a.enabled=true;a.setEffectiveWeight(1);a.setEffectiveTimeScale(1);
 if(once){a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true}else a.setLoop(THREE.LoopRepeat);
 a.play();if(p&&p!==a&&fade)p.crossFadeTo(a,fade,false);else if(p&&p!==a)p.stop();
 o.cur=n;o.once=!!once;o.onceT=once?a.getClip().duration:0;
}
function poseKChar(o,t,moving,swing,st){
 const dt=o.lt===null?0:Math.max(0,Math.min(.1,t-o.lt));o.lt=t;
 st=st||{};
 if(o.dead){if(o.cur!=='Death_A'){kcPlay(o,'Death_A',.1,true);o.onceT=99}o.mix.update(dt);return}
 if(o.cur==='Death_A'){o.once=false}
 if(st.ab&&!o.abPrev){const n=KABIL[o.ch];if(n){kcPlay(o,n,.08,true);o.onceT=Math.min(o.onceT,.7)}}
 o.abPrev=st.ab;
 if(swing>0&&o.sw<=0){kcPlay(o,o.C.atk,.06,true);const a=o.act(o.C.atk);if(a){const d=a.getClip().duration;a.setEffectiveTimeScale(Math.max(1,d/.42));o.onceT=d/Math.max(1,d/.42)}}
 o.sw=swing;
 if(st.hit&&!o.hitPrev&&!o.once){kcPlay(o,'Hit_A',.05,true);o.onceT=.35}
 o.hitPrev=st.hit;
 if(o.once){o.onceT-=dt;if(o.onceT<=0)o.once=false}
 if(!o.once){const run=moving?(o.C.run||'Running_A'):'Idle_A';kcPlay(o,run,.15)}
 o.mix.update(dt);
 for(const f of o.anims)f(t);
}

/* ===== 보스 모델 (악마 군주 · Quaternius Ultimate Monsters, CC0) ===== */
const BOSSM={ok:false,tried:false,g:null,SC:1.2};
function bossLoad(){if(BOSSM.tried||!window.THREE||!THREE.GLTFLoader)return;BOSSM.tried=true;new THREE.GLTFLoader().load(KDIR.replace('kk/','boss/')+'demon.glb',g=>{BOSSM.g=g;BOSSM.ok=true},undefined,e=>{console.warn('보스 불러오기 실패',e);BOSSM.tried=false})}
function makeDemon(){
 const T=THREE,root=new T.Group(),m=kcClone(BOSSM.g.scene);m.scale.setScalar(BOSSM.SC);root.add(m);const mats=[];
 m.traverse(x=>{if(x.isMesh){x.castShadow=true;x.frustumCulled=false;const om=x.material;x.material=new T.MeshLambertMaterial({map:om.map||null,color:0xffffff,side:T.DoubleSide});if(x.material.map)x.material.map.encoding=om.map.encoding;mats.push(x.material)}});
 const aura=new T.Mesh(new T.CircleGeometry(2.6,40),new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.22,depthWrite:false}));aura.rotation.x=-Math.PI/2;aura.position.y=.03;root.add(aura);
 const mix=new T.AnimationMixer(m),acts={};const clip=n=>BOSSM.g.animations.find(a=>a.name===n||a.name.split('|').pop()===n);
 const o={root,b:m,mats,aura,demon:1,mix,acts,cur:null,lt:null,once:false,onceT:0,tok:'',air:false,px:null,pz:null,mv:0};
 o.act=n=>{if(acts[n])return acts[n];const c=clip(n);if(!c)return null;return acts[n]=mix.clipAction(c)};
 demonPlay(o,'Idle',0);mix.update(.01);return o}
function demonPlay(o,n,fade,once,speed){const a=o.act(n);if(!a)return;if(o.cur===n&&!once)return;const p=o.cur&&o.act(o.cur);
 a.reset();a.enabled=true;a.setEffectiveWeight(1);a.setEffectiveTimeScale(speed||1);if(once){a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true}else a.setLoop(THREE.LoopRepeat);
 a.play();if(p&&p!==a){if(fade)p.crossFadeTo(a,fade,false);else p.stop()}o.cur=n;o.once=!!once;o.onceT=once?a.getClip().duration/(speed||1):0}
function poseDemon(o,m,t){
 const dt=o.lt===null?0:Math.max(0,Math.min(.1,t-o.lt));o.lt=t;
 const x=o.root.position.x,z=o.root.position.z;if(o.px!==null){const sp=Math.hypot(x-o.px,z-o.pz)/Math.max(dt,1e-3);o.mv=o.mv*.8+(sp>.6?1:0)*.2}o.px=x;o.pz=z;
 const air=m.air>0;
 if(air&&!o.air)demonPlay(o,'Jump',.08,true,1.4);
 if(!air&&o.air){demonPlay(o,'Jump_Land',.05,true,1.2)}
 o.air=air;
 const tk=m.tok||'';if(tk&&tk!==o.tok&&!air){const n=tk.split(':')[0];demonPlay(o,n,.08,true,n==='Weapon'?1.3:1.1)}o.tok=tk;
 if(o.once){o.onceT-=dt;if(o.onceT<=0)o.once=false}
 if(!o.once){if(air)demonPlay(o,'Jump_Idle',.1);else demonPlay(o,o.mv>.5?(m.rage?'Run':'Walk'):'Idle',.2)}
 o.mix.update(dt);
 const hot=m.bers||m.rage;for(const mt of o.mats)mt.emissive.setHex(m.hitT>0?0x664444:hot?(Math.sin(t*8)>0?0x6a1010:0x3a0808):0x2a1010);
 o.aura.material.opacity=hot?.3+Math.sin(t*6)*.1:.18;
}
