/* ===== 3D 모델 (캐릭터·장비·슬라임) ===== */
const MDL={ok:false,icons:{}};
let ANIMS=null;
function regAnim(f){if(ANIMS)ANIMS.push(f)}
const GRC=['#c9c9d4','#3d8fe6','#9b55e8','#ffc61a','#ff4d2e'],GRG=[null,null,'#b56bff','#ffe066','#ff8a3a'];
function mdlInit(){
 if(!window.THREE)return false;
 try{
 const T=THREE;MDL.T=T;
 MDL.SP=new T.SphereGeometry(1,20,14);MDL.CONE=new T.ConeGeometry(1,1,14);MDL.CYL=new T.CylinderGeometry(1,1,1,18);MDL.HEMI=new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2);MDL.TOR=new T.TorusGeometry(1,.25,8,24);MDL.BOX=new T.BoxGeometry(1,1,1);MDL.OCT=new T.OctahedronGeometry(1);
 MDL.caps={};
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);MDL.halo=new T.CanvasTexture(c);
 const sh=new T.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/2,rr=i%2?.42:1;i?sh.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):sh.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}
 MDL.STAR=new T.ExtrudeGeometry(sh,{depth:.4,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:2});MDL.STAR.center();
 const pts=[[0,0],[.42,.02],[.52,.14],[.52,.3],[.44,.48],[.3,.62],[.15,.74],[.05,.86],[0,.9]].map(p=>new T.Vector2(p[0],p[1]));MDL.DROP=new T.LatheGeometry(pts,28);
 MDL.ok=true;return true}catch(e){console.warn(e);return false}
}
function cap(r,l){const k=r+'_'+l;return MDL.caps[k]||(MDL.caps[k]=new MDL.T.CapsuleGeometry(r,l,6,12))}
const lam=c=>new MDL.T.MeshLambertMaterial({color:c});
const shiny=(c,e)=>new MDL.T.MeshPhongMaterial({color:c,shininess:80,specular:0x666666,emissive:e||0x000000});
function gm(g){const c=GRC[g],T=MDL.T;
 if(g===0)return lam(c);
 if(g===1)return new T.MeshPhongMaterial({color:c,shininess:12,specular:0x222222});
 return new T.MeshPhongMaterial({color:c,shininess:[0,0,60,90,110][g],specular:[0,0,0x888888,0xbbbbbb,0xdddddd][g],emissive:new T.Color(c).multiplyScalar(g===4?.35:.18)})}
/* 등급별 덧댐: 일반=천, 레어=가죽, 에픽=쇠 장식, 유니크=판금+금테, 레전드=중갑 */
const IRON='#9aa3b0',DARK='#5a606c',LEATH='#8a5a34',GOLDC='#ffc61a';
function metal(c){return new MDL.T.MeshPhongMaterial({color:c,shininess:100,specular:0xeeeeee})}
function armorTier(o,part,g){
 if(g<1)return;const T=MDL.T,le=new T.MeshLambertMaterial({color:LEATH}),ir=metal(g>=4?DARK:IRON),gd=metal(GOLDC),trim=g>=3?gd:ir;
 if(part==='h'){
  o.add(Mh(MDL.TOR,g===1?le:trim,0,.02,0,.335,.335,g>=3?.32:.22,Math.PI/2));
  if(g>=2)for(let i=0;i<6;i++){const a=i/6*Math.PI*2;o.add(Mh(MDL.SP,ir,Math.cos(a)*.335,.03,Math.sin(a)*.335,.025))}
  if(g>=3){o.add(Mh(MDL.BOX,trim,0,.12,.3,.05,.22,.04));o.add(Mh(MDL.BOX,ir,0,.3,0,.05,.12,.4))}
  if(g>=4)for(const sd of[-1,1])o.add(Mh(MDL.CONE,metal('#e8e2d0'),sd*.3,.26,0,.06,.24,.06,0,0,-sd*.7));
 }else if(part==='a'){
  o.add(Mh(MDL.TOR,le,0,-.13,0,.235,.235,.22,Math.PI/2));
  o.add(Mh(MDL.BOX,g>=2?trim:le,0,-.13,.235,.07,.06,.02));
  if(g===1)o.add(Mh(MDL.BOX,le,0,.02,.22,.04,.42,.02,0,0,.6));
  if(g>=2)for(const sd of[-1,1])o.add(Mh(MDL.HEMI,ir,sd*.22,.17,0,.13,.1,.13,0,0,-sd*.5));
  if(g>=3){o.add(Mh(MDL.SP,ir,0,.02,.12,.2,.2,.14));o.add(Mh(MDL.TOR,gd,0,.02,.13,.17,.17,.12,0,0,0));for(const sd of[-1,1])o.add(Mh(MDL.TOR,gd,sd*.22,.17,0,.12,.12,.15,Math.PI/2,0,-sd*.5))}
  if(g>=4)for(const sd of[-1,1]){o.add(Mh(MDL.HEMI,ir,sd*.24,.22,0,.15,.11,.15,0,0,-sd*.5));for(let k=0;k<2;k++)o.add(Mh(MDL.CONE,metal('#e8e2d0'),sd*(.27+k*.05),.32-k*.03,0,.025,.09,.025,0,0,-sd*.6))}
 }else if(part==='g'){
  o.add(Mh(MDL.CYL,g===1?le:trim,0,.07,0,.075,.04,.075));
  if(g>=2)o.add(Mh(MDL.BOX,ir,0,.02,.07,.1,.04,.04));
  if(g>=3)o.add(Mh(MDL.SP,ir,0,.05,0,.1,.06,.1));
  if(g>=4)for(let i=0;i<3;i++)o.add(Mh(MDL.CONE,metal('#e8e2d0'),(i-1)*.035,.04,.1,.012,.04,.012,Math.PI/2));
 }else if(part==='s'){
  o.add(Mh(MDL.TOR,g===1?le:trim,0,.08,.0,.08,.08,.12,Math.PI/2));
  if(g>=2)o.add(Mh(MDL.SP,ir,0,.04,.14,.08,.05,.05));
  if(g>=3)o.add(Mh(MDL.CYL,ir,0,.17,.02,.085,.14,.07));
  if(g>=4){o.add(Mh(MDL.CYL,gd,0,.24,.02,.088,.02,.074));o.add(Mh(MDL.CONE,metal('#e8e2d0'),0,.2,.1,.02,.06,.02,Math.PI/2))}
 }else if(part==='w'){
  o.add(Mh(MDL.CYL,le,0,.08,0,.034,.12,.034));
  if(g>=2)for(const y of[.2,.3])o.add(Mh(MDL.CYL,ir,0,y,0,.036,.02,.036));
  if(g>=3)o.add(Mh(MDL.BOX,gd,0,.15,0,.16,.03,.05));
  if(g>=4)o.add(Mh(MDL.OCT,metal('#ff4d2e'),0,.15,.03,.035));
 }
}
function Mh(g,m,x,y,z,sx,sy,sz,rx,ry,rz){const o=new MDL.T.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.scale.set(sx||1,sy===undefined?(sx||1):sy,sz===undefined?(sx||1):sz);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;return o}
function glowFx(parent,g,size,y){
 const T=MDL.T,col=GRG[g];if(!col)return;
 const L=g===4,s=new T.Sprite(new T.SpriteMaterial({map:MDL.halo,color:col,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.7}));s.scale.set(size*(L?1.25:1),size*(L?1.25:1),1);s.position.y=y||0;parent.add(s);
 regAnim(t=>{s.material.opacity=L?.85+Math.sin(t*3+size*7)*.12:.5+Math.sin(t*4+size*7)*.2});
 if(L){const c2=new T.Sprite(new T.SpriteMaterial({map:MDL.halo,color:'#ffd9a0',blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.6}));c2.scale.set(size*.6,size*.6,1);c2.position.y=y||0;parent.add(c2)}
 if(g===3){const n=g===4?5:3;for(let i=0;i<n;i++){const sp=new T.Sprite(new T.SpriteMaterial({map:MDL.halo,color:g===4?'#ffb35c':'#fff4b0',blending:T.AdditiveBlending,transparent:true,depthWrite:false}));sp.scale.set(size*.2,size*.2,1);parent.add(sp);const ph=i/n*Math.PI*2;
  regAnim(t=>{const a=t*2+ph;sp.position.set(Math.cos(a)*size*.42,(y||0)+Math.sin(t*3+ph)*size*.22,Math.sin(a)*size*.42);sp.material.opacity=.5+Math.sin(t*6+ph)*.5})}}
}
function flameFx(parent,size,y){
 const T=MDL.T,f1=new T.MeshBasicMaterial({color:'#ff7a2a',transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}),f2=new T.MeshBasicMaterial({color:'#ffd23a',transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false});
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2,f=Mh(MDL.CONE,i%2?f2:f1,Math.cos(a)*size*.33,y,Math.sin(a)*size*.33,size*.15,size*.45,size*.15);f.castShadow=false;parent.add(f);regAnim(t=>{const k=1+Math.sin(t*14+i*1.7)*.25;f.scale.y=size*.45*k;f.position.y=y+size*.22*k})}
}
/* ----- 장비 외형 ----- */
const IMDL={
 hammer:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.CYL,lam('#8a5a2a'),0,.18,0,.025,.46,.025));o.add(Mh(MDL.SP,gm(g),0,.44,0,.15,.11,.11,0,0,Math.PI/2));o.add(Mh(MDL.TOR,lam('#ffffff'),0,.44,0,.08,.08,.05,0,Math.PI/2));return[o,.44]},
 pan:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.CYL,lam('#3a2a20'),0,.15,0,.025,.32,.025));o.add(Mh(MDL.CYL,lam('#3b3b44'),0,.42,0,.17,.035,.17,Math.PI/2));o.add(Mh(MDL.TOR,gm(g),0,.42,0,.17,.17,.12));return[o,.42]},
 fish:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.CYL,lam('#6b4a2b'),0,.08,0,.03,.16,.03));o.add(Mh(MDL.SP,shiny('#9fc3d6'),0,.38,0,.07,.24,.045));o.add(Mh(MDL.CONE,gm(g),0,.64,0,.08,.12,.03,Math.PI));o.add(Mh(MDL.SP,lam('#1d1d1d'),.03,.25,.04,.015));o.add(Mh(MDL.CONE,gm(g),0,.4,-.05,.03,.12,.05,-.4));return[o,.4]},
 toy:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.CYL,lam('#ffd23a'),0,.18,0,.03,.44,.03));o.add(Mh(MDL.CYL,lam('#ff4d6d'),0,.45,0,.1,.26,.1,0,0,Math.PI/2));for(const s of[-1,1])o.add(Mh(MDL.CYL,gm(g),s*.14,.45,0,.105,.04,.105,0,0,Math.PI/2));return[o,.45]},
 candy:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.CYL,lam('#ffffff'),0,.2,0,.02,.48,.02));o.add(Mh(MDL.CYL,gm(g),0,.5,0,.15,.04,.15,Math.PI/2));o.add(Mh(MDL.TOR,lam('#ffffff'),0,.5,.025,.09,.09,.06));o.add(Mh(MDL.TOR,lam('#ffffff'),0,.5,.025,.04,.04,.06));return[o,.5]},
 beanie:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.HEMI,gm(g),0,0,0,.33,.26,.33));o.add(Mh(MDL.TOR,lam('#ffffff'),0,.01,0,.31,.31,.3,Math.PI/2));o.add(Mh(MDL.SP,lam('#ffffff'),0,.27,0,.07));return[o,.15]},
 capb:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.HEMI,gm(g),0,0,0,.33,.24,.33));o.add(Mh(MDL.CYL,gm(g),0,.02,.2,.24,.02,.22));o.add(Mh(MDL.SP,lam('#ffffff'),0,.23,0,.04));return[o,.12]},
 wizard:g=>{const o=new MDL.T.Group(),m=gm(g);o.add(Mh(MDL.CYL,m,0,.02,0,.42,.03,.42));o.add(Mh(MDL.CONE,m,0,.27,-.03,.25,.5,.25,-.25));o.add(Mh(MDL.OCT,shiny('#ffe066',0x554400),0,.3,.14,.05));return[o,.25]},
 crown:g=>{const o=new MDL.T.Group(),gold=shiny('#ffc61a',0x443300);const r=Mh(new MDL.T.CylinderGeometry(.25,.27,.13,24,1,true),gold,0,.06,0);r.material.side=MDL.T.DoubleSide;o.add(r);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;o.add(Mh(MDL.CONE,gold,Math.cos(a)*.24,.19,Math.sin(a)*.24,.05,.14,.05));o.add(Mh(MDL.SP,gm(Math.max(1,g)),Math.cos(a)*.26,.06,Math.sin(a)*.26,.035))}return[o,.15]},
 helmet:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.HEMI,shiny('#a7b0bd'),0,-.02,0,.35,.3,.35));o.add(Mh(MDL.BOX,gm(g),0,.2,0,.05,.16,.38));o.add(Mh(MDL.TOR,gm(g),0,0,0,.34,.34,.25,Math.PI/2));return[o,.15]},
 vest:g=>{const o=new MDL.T.Group();o.add(Mh(cap(.225,.2),gm(g),0,0,0,1,1,.9));o.add(Mh(MDL.TOR,lam('#ffffff'),0,-.12,0,.22,.22,.2,Math.PI/2));return[o,0]},
 hoodie:g=>{const o=new MDL.T.Group();o.add(Mh(cap(.23,.2),gm(g),0,0,0,1,1,.92));o.add(Mh(MDL.TOR,gm(g),0,.2,-.08,.17,.17,.5,Math.PI/2.4));o.add(Mh(MDL.BOX,lam('#ffffff'),0,-.08,.2,.18,.08,.02));return[o,0]},
 plate:g=>{const o=new MDL.T.Group(),m=shiny('#b8c0cc');o.add(Mh(cap(.23,.2),m,0,0,0,1,1,.9));for(const s of[-1,1])o.add(Mh(MDL.SP,gm(g),s*.23,.15,0,.12,.08,.12));o.add(Mh(MDL.STAR,gm(g),0,.04,.21,.07,.07,.07));return[o,0]},
 cape:g=>{const o=new MDL.T.Group();o.add(Mh(cap(.215,.2),lam('#3a3a4a'),0,0,0,1,1,.9));const cm=gm(g);cm.side=MDL.T.DoubleSide;const c=Mh(new MDL.T.PlaneGeometry(.44,.6,1,6),cm,0,-.12,-.21,1,1,1,.12);o.add(c);regAnim(t=>{c.rotation.x=.12+Math.sin(t*3)*.08});o.add(Mh(MDL.SP,shiny('#ffc61a'),0,.17,.17,.04));return[o,0]},
 life:g=>{const o=new MDL.T.Group();o.add(Mh(cap(.235,.18),lam('#ff7a1a'),0,0,0,1,1,.95));for(const y of[-.06,.08])o.add(Mh(MDL.TOR,gm(g),0,y,0,.23,.23,.15,Math.PI/2));return[o,0]},
 mitten:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.SP,gm(g),0,0,0,.095,.09,.095));o.add(Mh(MDL.CYL,lam('#ffffff'),0,.07,0,.07,.03,.07));return[o,0]},
 boxing:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.SP,gm(g),0,-.01,.01,.12,.11,.12));o.add(Mh(MDL.CYL,lam('#ffffff'),0,.08,0,.08,.05,.08));return[o,0]},
 spiky:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.SP,lam('#3a3a44'),0,0,0,.095,.09,.095));for(let i=0;i<4;i++)o.add(Mh(MDL.CONE,gm(g),(i-1.5)*.035,-.01,.09,.017,.05,.017,Math.PI/2));o.add(Mh(MDL.CYL,gm(g),0,.07,0,.07,.03,.07));return[o,0]},
 rubber:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.SP,gm(g),0,0,0,.09,.09,.09));o.add(Mh(MDL.CYL,gm(g),0,.1,0,.065,.14,.065));return[o,0]},
 sneaker:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.SP,gm(g),0,.045,.03,.1,.07,.15));o.add(Mh(MDL.CYL,lam('#ffffff'),0,.005,.03,.1,.02,.15));o.add(Mh(MDL.TOR,lam('#ffffff'),0,.08,.06,.04,.04,.03,Math.PI/2.4));return[o,.05]},
 boots:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.SP,gm(g),0,.04,.04,.1,.06,.15));o.add(Mh(MDL.CYL,gm(g),0,.12,0,.09,.18,.09));o.add(Mh(MDL.CYL,lam('#3a2a20'),0,.005,.03,.1,.02,.15));return[o,.08]},
 wing:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.SP,gm(g),0,.045,.03,.1,.07,.15));o.add(Mh(MDL.CYL,lam('#ffffff'),0,.005,.03,.1,.02,.15));for(const s of[-1,1]){const w=Mh(MDL.SP,shiny('#ffffff'),s*.11,.09,-.04,.015,.05,.08,0,0,s*.6);o.add(w);regAnim(t=>{w.rotation.z=s*(.6+Math.sin(t*10)*.25)})}return[o,.05]},
 roller:g=>{const o=new MDL.T.Group();o.add(Mh(MDL.SP,gm(g),0,.07,.03,.1,.07,.15));o.add(Mh(MDL.BOX,lam('#ffffff'),0,.025,.03,.16,.03,.3));for(const z of[-.08,.13])for(const x of[-.06,.06])o.add(Mh(MDL.CYL,lam('#ff4d6d'),x,-.005,z,.035,.03,.035,0,0,Math.PI/2));return[o,.05]}
};
function makeItemModel(type,g){
 const f=IMDL[type];if(!f)return new MDL.T.Group();
 const [o,gy]=f(g);
 const part=ITYPES[type].p,size={w:.9,h:1.1,a:1,g:.45,s:.45}[part];
 armorTier(o,part,g);glowFx(o,g,size,gy);
 return o;
}
/* ----- 캐릭터 ----- */
const CSKIN={fox:{skin:'#f5893a',shirt:'#4a3a8a',pants:'#2d2650'},turtle:{skin:'#86d46e',shirt:'#86d46e',pants:'#3f9a52'},rabbit:{skin:'#fff3e8',shirt:'#4aa3ff',pants:'#2a5fa8'},pig:{skin:'#ffa6bb',shirt:'#ffffff',pants:'#8a5a3a'},octo:{skin:'#c77dff',shirt:'#2ec4b6',pants:'#1f7a72'},duck:{skin:'#ffe066',shirt:'#ffffff',pants:'#2a5fa8'}};
function eyes3(h,y,z,sp){const k=lam('#1d1d1d'),w=new MDL.T.MeshBasicMaterial({color:'#ffffff'});for(const s of[-1,1]){h.add(Mh(MDL.SP,k,s*(sp||.11),y,z,.045,.06,.03));h.add(Mh(MDL.SP,w,s*(sp||.11)+.015,y+.022,z+.022,.014))}}
function parseLook(s){const o={};if(!s)return o;String(s).split('|').forEach((x,i)=>{if(!x||x==='-')return;const[t,g]=x.split('.');o['whags'[i]]={t,g:+g||0}});return o}
function makeChar(ch,look){
 if(KC.ok&&KCLS[ch])return makeKChar(ch,look);
 const T=MDL.T,C=CSKIN[ch]||CSKIN.fox,L=typeof look==='string'?parseLook(look):(look||{});
 const anims=[];const prev=ANIMS;ANIMS=anims;
 const root=new T.Group(),body=new T.Group();root.add(body);const A={};
 const skin=lam(C.skin),shirt=lam(C.shirt),pants=lam(C.pants);
 A.legs=[];
 for(const s of[-1,1]){const leg=new T.Group();leg.position.set(s*.11,.32,0);body.add(leg);leg.add(Mh(cap(.085,.14),pants,0,-.11,0));A.legs.push(leg);
  const f=new T.Group();f.position.set(0,-.32,.02);leg.add(f);
  if(L.s)f.add(makeItemModel(L.s.t,L.s.g));else f.add(Mh(MDL.SP,lam(ch==='duck'?'#ff9a3c':ch==='turtle'||ch==='octo'?C.skin:'#5a4636'),0,.045,.03,.1,.065,.14))}
 const tor=new T.Group();tor.position.y=.55;body.add(tor);
 tor.add(Mh(cap(.2,.2),shirt,0,0,0,1,1,.85));
 if(ch==='turtle'){tor.add(Mh(MDL.SP,lam('#ffe08a'),0,-.01,.12,.15,.2,.09));tor.add(Mh(MDL.HEMI,lam('#3f9a52'),0,.04,-.12,.27,.2,.3,-Math.PI/2));tor.add(Mh(MDL.TOR,lam('#ffd34d'),0,.04,-.13,.27,.3,.12))}
 if(ch==='pig'){for(const s of[-1,1])tor.add(Mh(MDL.CYL,pants,s*.1,.05,.155,.03,.28,.012,-.15));tor.add(Mh(cap(.205,.06),pants,0,-.12,0,1,1,.86))}
 if(ch==='duck')tor.add(Mh(MDL.BOX,lam('#2a5fa8'),0,.17,-.17,.34,.16,.02,.3));
 if(ch==='fox')tor.add(Mh(MDL.TOR,lam('#e2364a'),0,.2,0,.17,.17,.22,Math.PI/2));
 if(L.a)tor.add(makeItemModel(L.a.t,L.a.g));
 A.arms=[];
 for(const s of[-1,1]){const arm=new T.Group();arm.position.set(s*.25,.68,0);body.add(arm);arm.add(Mh(cap(.065,.18),ch==='turtle'?skin:shirt,0,-.12,0));const hand=new T.Group();hand.position.set(0,-.27,.02);arm.add(hand);arm.rotation.z=s*.28;A.arms.push(arm);
  if(L.g)hand.add(makeItemModel(L.g.t,L.g.g));else hand.add(Mh(MDL.SP,skin,0,0,0,.075));
  if(s===1&&L.w){const w=makeItemModel(L.w.t,L.w.g);w.rotation.x=.9;w.position.set(0,-.02,.04);hand.add(w)}}
 const head=new T.Group();head.position.y=1.03;body.add(head);A.head=head;
 head.add(Mh(MDL.SP,skin,0,0,0,.33,ch==='octo'?.38:.31,.31));
 if(ch==='fox'){head.add(Mh(MDL.SP,lam('#fff8f0'),0,-.1,.2,.18,.13,.13));head.add(Mh(MDL.SP,lam('#1d1d1d'),0,-.06,.33,.04,.035,.035));for(const s of[-1,1]){head.add(Mh(MDL.CONE,skin,s*.24,.3,0,.11,.27,.08,0,0,-s*.5));head.add(Mh(MDL.CONE,lam('#6a3214'),s*.24,.29,.03,.055,.17,.03,0,0,-s*.5))}eyes3(head,.03,.28);
  body.add(Mh(MDL.SP,skin,0,.42,-.3,.14,.14,.3,-.7));body.add(Mh(MDL.SP,lam('#fff8f0'),0,.62,-.52,.1,.1,.11))}
 if(ch==='turtle'){eyes3(head,.04,.29,.12);head.add(Mh(MDL.SP,lam('#ff8fa3'),0,-.11,.28,.06,.02,.03))}
 if(ch==='rabbit'){for(const s of[-1,1]){head.add(Mh(cap(.06,.3),skin,s*.1,.45,0,1,1,.7,0,0,-s*.12));head.add(Mh(cap(.03,.24),lam('#ffb3c6'),s*.1,.45,.035,1,1,.5,0,0,-s*.12))}eyes3(head,.03,.28);head.add(Mh(MDL.SP,lam('#ff7f9b'),0,-.06,.31,.035,.028,.03));head.add(Mh(MDL.BOX,lam('#ffffff'),0,-.13,.29,.05,.05,.01));body.add(Mh(MDL.SP,lam('#ffffff'),0,.4,-.22,.1))}
 if(ch==='pig'){head.add(Mh(MDL.CYL,lam('#ff8aa5'),0,-.07,.3,.1,.08,.08,Math.PI/2));for(const s of[-1,1]){head.add(Mh(MDL.SP,lam('#a33b5a'),s*.035,-.07,.345,.02,.03,.01));head.add(Mh(MDL.CONE,skin,s*.2,.24,.06,.09,.16,.06,.6,0,-s*.5))}eyes3(head,.07,.27,.12);body.add(Mh(MDL.TOR,skin,0,.45,-.2,.05,.05,.05))}
 if(ch==='octo'){for(let i=0;i<5;i++){const a=i/5*Math.PI*2;head.add(Mh(MDL.SP,lam('#e2b0ff'),Math.cos(a)*.2,.18+Math.sin(i)*.05,Math.sin(a)*.2,.05,.04,.05))}
  for(let i=0;i<4;i++){const a=Math.PI+(i-1.5)*.45,t=Mh(cap(.045,.22),skin,Math.sin(a)*.24,-.32,Math.cos(a)*.18,1,1,1,Math.cos(a)*.4,0,-Math.sin(a)*.4);head.add(t);regAnim(tt=>{t.rotation.x=Math.cos(a)*.4+Math.sin(tt*3+i)*.15})}eyes3(head,0,.29,.12)}
 if(ch==='duck'){head.add(Mh(MDL.SP,lam('#ff9a3c'),0,-.07,.3,.15,.055,.12));for(let i=0;i<3;i++)head.add(Mh(MDL.SP,skin,(i-1)*.05,.33,-.02,.03,.08,.03,0,0,(i-1)*.4));eyes3(head,.05,.28,.12)}
 if(ch!=='octo'&&ch!=='duck')for(const s of[-1,1])head.add(Mh(MDL.SP,lam('#ffb3c6'),s*.2,-.08,.24,.05,.03,.02));
 if(L.h){const h=makeItemModel(L.h.t,L.h.g);h.position.y=ch==='octo'?.28:.23;if(ch==='rabbit')h.scale.setScalar(.9);head.add(h)}
 body.traverse(o=>{if(o.isMesh)o.castShadow=true});
 ANIMS=prev;
 return{root,body,A,anims};
}
function poseChar(o,t,moving,swing){
 if(o.kk)return poseKChar(o,t,moving,swing,o.st);
 const A=o.A,ph=t*11;
 if(moving){A.legs[0].rotation.x=Math.sin(ph)*.7;A.legs[1].rotation.x=-Math.sin(ph)*.7;A.arms[0].rotation.x=-Math.sin(ph)*.6;A.arms[1].rotation.x=Math.sin(ph)*.6;o.body.position.y=Math.abs(Math.sin(ph))*.05}
 else{A.legs[0].rotation.x=A.legs[1].rotation.x=0;A.arms[0].rotation.x=Math.sin(t*2)*.08;A.arms[1].rotation.x=-.2+Math.sin(t*2)*.08;o.body.position.y=Math.abs(Math.sin(t*2.2))*.02}
 if(swing>0){const k=swing/.22;A.arms[1].rotation.x=-2.2*k+.6*(1-k)}
 for(const f of o.anims)f(t);
}
/* ----- 슬라임 ----- */
const SLC=['#7be07b','#6fb7ff','#ff9ec7'];
function slimeGeo(){if(MDL.SLB)return MDL.SLB;const g=new MDL.T.SphereGeometry(1,40,28),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>=0)p.setY(i,y*.85);else{const t=-y;p.setY(i,-.42*(t<.9?Math.sin(t/.9*Math.PI/2):1))}}
 g.computeVertexNormals();return MDL.SLB=g}
function slimeCrown(sz,gem){const T=MDL.T,g=new T.Group(),gold=shiny('#ffc83a',0x5a3a00);
 const band=new T.Mesh(new T.CylinderGeometry(.42,.38,.22,20,1,true),gold);band.material.side=T.DoubleSide;g.add(band);
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2;g.add(Mh(MDL.CONE,gold,Math.cos(a)*.4,.24,Math.sin(a)*.4,.1,.3,.1));g.add(Mh(MDL.SP,gold,Math.cos(a)*.4,.4,Math.sin(a)*.4,.055))}
 g.add(Mh(MDL.OCT,shiny(gem,new T.Color(gem).multiplyScalar(.3).getHex()),0,0,.41,.09,.09,.045));g.scale.setScalar(sz);return g}
function makeSlime(k,col){
 const T=MDL.T,root=new T.Group(),b=new T.Group();root.add(b);
 if(k==='c'){const m=shiny('#ffc83a',0x5a3a00);b.add(Mh(MDL.BOX,m,0,.4,0,1.1,.8,.8));b.add(Mh(MDL.BOX,lam('#ffe08a'),0,.86,0,1.14,.22,.84));b.add(Mh(MDL.BOX,lam('#8a5a00'),0,.55,.42,.18,.28,.05));return{root,b,mats:[m]}}
 const el=k==='e',boss=k==='b',r=(el||boss)?1.1:.72,c=boss?'#6fb4ff':el?'#c77dff':SLC[col||0];
 const s=new T.Group();s.scale.setScalar(r*.6/1.05);b.add(s);
 const m=new T.MeshPhongMaterial({color:c,shininess:120,specular:0xffffff,emissive:0x111111});
 const body=new T.Mesh(slimeGeo(),m);body.position.y=.42;body.scale.set(1.05,1,1.05);s.add(body);
 const wh=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.85});
 s.add(Mh(MDL.SP,wh,-.5,.95,.68,.2,.11,.07,0,0,.6));s.add(Mh(MDL.SP,wh,-.18,1.12,.6,.07));
 const face=new T.Group();face.position.set(0,.5,1.0);s.add(face);
 const k1=new T.MeshPhongMaterial({color:'#1d1430',shininess:60}),w=new T.MeshBasicMaterial({color:'#ffffff'});
 for(const sd of[-1,1]){const e=new T.Group();e.position.set(sd*.26,.06,0);e.rotation.y=sd*.25;face.add(e);
  e.add(Mh(MDL.SP,k1,0,0,0,.13,.17,.07));e.add(Mh(MDL.SP,w,-.04,.07,.07,.055));e.add(Mh(MDL.SP,w,.045,-.06,.07,.025));
  const bl=new T.Mesh(new T.CircleGeometry(.1,16),new T.MeshBasicMaterial({color:'#ff7aa2',transparent:true,opacity:.55}));bl.scale.y=.6;bl.position.set(sd*.45,-.12,-.01);bl.rotation.y=sd*.5;face.add(bl)}
 face.add(Mh(new T.TorusGeometry(.07,.02,6,14,Math.PI),k1,0,-.1,.06,1,1,1,0,0,Math.PI));
 if(el){const cr=slimeCrown(.55,'#5fb8ff');cr.position.set(.28,1.19,0);cr.rotation.z=-.25;s.add(cr)}
 if(boss){const cr=slimeCrown(.95,'#ff3b5c');cr.position.set(0,1.24,0);s.add(cr)}
 b.traverse(o=>{if(o.isMesh)o.castShadow=true});
 return{root,b,mats:[m],r};
}
/* ----- 아이콘 ----- */
function iconOf(type,g){
 const key=type+g;if(MDL.icons[key])return MDL.icons[key];if(!MDL.ok)return '';
 if(typeof KC!=='undefined'&&KC.ok){try{return MDL.icons[key]=kcIcon(type,g)}catch(e){}}
 try{
  const T=MDL.T;if(!MDL.iren){MDL.iren=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});MDL.iren.setSize(128,128,false);MDL.iscene=new T.Scene();MDL.iscene.add(new T.HemisphereLight(0xffffff,0x8a78b8,.7));const d=new T.DirectionalLight(0xffffff,.6);d.position.set(2,3,4);MDL.iscene.add(d);MDL.icam=new T.PerspectiveCamera(30,1,.01,50)}
  const prev=ANIMS;ANIMS=[];const o=makeItemModel(type,g);const an=ANIMS;ANIMS=prev;for(const f of an)f(1);
  o.traverse(x=>{if(x.isSprite)x.visible=false});
  const part=ITYPES[type].p;if(part==='w')o.rotation.z=-.7;if(part==='h')o.rotation.x=.35;if(part==='s'||part==='g')o.rotation.y=-.6;
  MDL.iscene.add(o);const box=new T.Box3().setFromObject(o),c=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()).length();
  MDL.icam.position.set(c.x,c.y+sz*.15,c.z+sz*1.45);MDL.icam.lookAt(c);
  MDL.iren.render(MDL.iscene,MDL.icam);const url=MDL.iren.domElement.toDataURL();MDL.iscene.remove(o);
  return MDL.icons[key]=url;
 }catch(e){return ''}
}
function charIcon(ch,look){
 const key='c_'+ch+'_'+(look||'');if(MDL.icons[key])return MDL.icons[key];if(!MDL.ok)return '';
 try{const T=MDL.T;if(typeof icRen==='function'&&typeof THREE!=='undefined')icRen();else iconOf('dagger',0);
  const prev=ANIMS;ANIMS=[];const o=makeChar(ch,look||'');const an=ANIMS;ANIMS=prev;for(const f of an)f(1);
  o.root.traverse(x=>{if(x.isSprite)x.visible=false});o.root.rotation.y=-.35;
  MDL.iscene.add(o.root);MDL.icam.position.set(0,1.05,3.1);MDL.icam.lookAt(0,.72,0);
  MDL.iren.render(MDL.iscene,MDL.icam);const url=MDL.iren.domElement.toDataURL();MDL.iscene.remove(o.root);
  return MDL.icons[key]=url}catch(e){return ''}
}
