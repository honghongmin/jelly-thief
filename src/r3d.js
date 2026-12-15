/* ===== 게임 3D 화면 ===== */
const R3={ok:false};
const wx=x=>x/M-20,wz=y=>y/M-15;
const bas=(c,o)=>new MDL.T.MeshBasicMaterial(Object.assign({color:c},o||{}));
function mk(g,m,x,y,z,sx,sy,sz){const o=new MDL.T.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.scale.set(sx||1,sy||sx||1,sz||sx||1);return o}
function flat(o){o.rotation.x=-Math.PI/2;return o}
function initR3(){
 if(!MDL.ok)return false;
 try{
  const T=MDL.T,ren=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});
  const lite=LS.get('jelly_lite')==='1';ren.setPixelRatio(lite?1:Math.min(1.5,devicePixelRatio||1));ren.setSize(VW,VH,false);ren.shadowMap.enabled=!lite;ren.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene();scene.background=new T.Color('#5ea845');
  const cam=new T.PerspectiveCamera(38,VW/VH,.5,200);
  scene.add(new T.HemisphereLight(0xffffff,0xa8b880,.5));
  const sun=new T.DirectionalLight(0xfff4e0,.62);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  const sc=sun.shadow.camera;sc.left=-15;sc.right=15;sc.top=15;sc.bottom=-15;sc.near=1;sc.far=70;sc.updateProjectionMatrix();sun.shadow.bias=-.0006;
  scene.add(sun);scene.add(sun.target);
  Object.assign(R3,{ok:true,lite,T,ren,scene,cam,sun,pm:new Map(),mm:new Map(),vaults:[],boss:[],heals:[],rings:[],v:new T.Vector3(),D:new T.Object3D(),col:new T.Color(),tx:0,tz:0,w:VW,h:VH,G:null});
  r3Map();r3Pools();return true;
 }catch(e){console.warn('3D 초기화 실패',e);R3.ok=false;return false}
}
function r3Map(){
 const T=R3.T,s=R3.scene,D=R3.D,lamb=c=>new T.MeshLambertMaterial({color:c});
 const grass=flat(mk(new T.PlaneGeometry(200,200),lamb('#6cb84f')));grass.position.y=-.03;grass.receiveShadow=true;s.add(grass);
 const sand=flat(mk(new T.PlaneGeometry(40,30),lamb('#eecb86')));sand.receiveShadow=true;s.add(sand);R3.sand=sand;
 const curb=lamb('#ddb072');[[0,-15.2,40.8,.4],[0,15.2,40.8,.4],[-20.2,0,.4,30],[20.2,0,.4,30]].forEach(([x,z,w,d])=>{const b=mk(new T.BoxGeometry(w,.18,d),curb,x,.09,z);b.receiveShadow=true;b.castShadow=true;s.add(b)});
 const pg=new T.CircleGeometry(1,24),pm=[lamb('#e2bd80'),lamb('#f6e0b2')];
 R3.decor=[];for(const d of DECOR){if(d.x<M||d.y<M||d.x>WW-M||d.y>WH-M)continue;const m=flat(mk(pg,pm[d.k<.5?0:1],wx(d.x),.004,wz(d.y),d.r/M,d.r/M*.7,1));m.receiveShadow=true;s.add(m);R3.decor.push(m)}
 s.add(flat(mk(new T.CircleGeometry(5,48),bas('#d97a50',{transparent:true,opacity:.18,depthWrite:false}),0,.008,0)));
 s.add(flat(mk(new T.RingGeometry(4.85,5.05,64),bas('#c8502f',{transparent:true,opacity:.5,depthWrite:false}),0,.01,0)));
 const fl=new T.InstancedMesh(new T.SphereGeometry(.07,6,5),bas('#ffffff'),FLOW.length*3);let i=0;
 for(const f of FLOW)for(let k=0;k<3;k++){D.position.set(wx(f.x)+Math.cos(k*2.1)*.09,.05,wz(f.y)+Math.sin(k*2.1)*.09);D.scale.set(1,.5,1);D.updateMatrix();fl.setMatrixAt(i,D.matrix);fl.setColorAt(i,R3.col.set(f.c));i++}
 s.add(fl);
 const gc=new T.InstancedMesh(new T.ConeGeometry(.16,.55,5),lamb('#4f9a3a'),260);
 for(let k=0;k<260;k++){let x,z;do{x=rnd(-30,30);z=rnd(-24,22)}while(Math.abs(x)<20.6&&Math.abs(z)<15.6);D.position.set(x,.25,z);D.rotation.set(rnd(-.2,.2),0,rnd(-.2,.2));const q=rnd(.7,1.4);D.scale.set(q,q,q);D.updateMatrix();gc.setMatrixAt(k,D.matrix)}
 gc.castShadow=true;s.add(gc);R3.gc=gc;D.rotation.set(0,0,0);R3.bushes=[];
 const bush=lamb('#58a842');[[-22.5,-12],[22.8,10],[-23,9],[22.5,-13],[-8,-17.2],[9,17.4],[0,-17.4]].forEach(([x,z])=>{for(let k=0;k<3;k++){const b=mk(MDL.SP,bush,x+k*.7-.7,.5,z+(k%2)*.3,.75,.6,.7);b.castShadow=true;s.add(b);R3.bushes.push(b)}});
 if(ENV.ok)envStatic();
 r3MapDyn();
}
function r3MapDyn(){
 const T=R3.T,lamb=c=>new T.MeshLambertMaterial({color:c});
 if(R3.mapG)R3.scene.remove(R3.mapG);const g0=new T.Group();R3.mapG=g0;R3.scene.add(g0);R3.mapId=MAPID;
 const side=lamb('#c9683f'),top=lamb('#f2a26c');
 const wat=new T.MeshPhongMaterial({color:'#5ab8f0',shininess:90,specular:0xffffff,transparent:true,opacity:.9}),bank=lamb('#9be0ff');
 for(const k of ROCKS){const w=k.w/M,d=k.h/M;if(k.w2){const b=mk(new T.BoxGeometry(w,.08,d),wat,wx(k.x)+w/2,.03,wz(k.y)+d/2);b.receiveShadow=true;g0.add(b);g0.add(mk(new T.BoxGeometry(w,.06,.12),bank,wx(k.x)+w/2,.05,wz(k.y)));g0.add(mk(new T.BoxGeometry(w,.06,.12),bank,wx(k.x)+w/2,.05,wz(k.y)+d));continue}
  if(ENV.ok){envRock(g0,k);continue}
  const b=mk(new T.BoxGeometry(w,.9,d),[side,side,top,side,side,side],wx(k.x)+w/2,.45,wz(k.y)+d/2);b.castShadow=true;b.receiveShadow=true;g0.add(b)}
 if(MAPID===1){const br=lamb('#c98a4a');[[7,10],[18,22],[30,33]].forEach(([a,c])=>{const w=c-a;g0.add(mk(new T.BoxGeometry(w,.12,2.6),br,wx(a*M)+w/2,.06,wz(15*M)));for(const sd of[-1,1])g0.add(mk(new T.BoxGeometry(w,.3,.12),lamb('#8a5a2a'),wx(a*M)+w/2,.2,wz(15*M)+sd*1.3))})}
 R3.pads=PADS.map(p=>{const g=new T.Group();g.position.set(wx(p.x),0,wz(p.y));g.add(flat(mk(new T.CircleGeometry(1.2,32),lamb('#4aa3ff'),0,.012,0)));
  const sh=new T.Shape();sh.moveTo(-.38,.12);sh.lineTo(0,-.22);sh.lineTo(.38,.12);sh.lineTo(.38,.3);sh.lineTo(0,-.04);sh.lineTo(-.38,.3);
  const cg=new T.ShapeGeometry(sh),cm=bas('#d6ecff');g.userData.ch=[0,1].map(()=>{const m=flat(mk(cg,cm,0,.02,0));g.add(m);return m});g0.add(g);return g});
 R3.portals=PORTALS.map(p=>{const g=new T.Group();g.position.set(wx(p.x),0,wz(p.y));g.add(flat(mk(new T.CircleGeometry(.9,32),bas('#6a2fd0'),0,.015,0)));
  const t=mk(new T.TorusGeometry(.75,.09,8,32),new T.MeshLambertMaterial({color:'#c48bff',emissive:'#3a1070'}),0,.12,0);t.rotation.x=-Math.PI/2;g.add(t);
  const sw=flat(mk(new T.RingGeometry(.2,.55,24,1,0,4),bas('#e3c6ff',{transparent:true,opacity:.8,side:T.DoubleSide}),0,.03,0));g.add(sw);g.userData.sw=sw;g0.add(g);return g});
 const qc=document.createElement('canvas');qc.width=qc.height=64;const q=qc.getContext('2d');q.fillStyle='#c98a4a';q.fillRect(0,0,64,64);q.strokeStyle='#8a5a2a';q.lineWidth=6;q.strokeRect(3,3,58,58);q.fillStyle='#fff';q.font='bold 40px sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('?',32,35);
 const qm=new T.MeshLambertMaterial({map:new T.CanvasTexture(qc)});
 R3.boxes=BOXPOS.map(b=>{const m=mk(new T.BoxGeometry(.7,.7,.7),qm,wx(b[0]*M),.35,wz(b[1]*M));m.castShadow=true;g0.add(m);if(ENV.ok)envCrate(m);return m});
}
function r3Pools(){
 const T=R3.T,s=R3.scene;
 R3.jn=new T.InstancedMesh(new T.SphereGeometry(.17,14,10),new T.MeshPhongMaterial({color:'#ffffff',shininess:80}),260);R3.jn.castShadow=true;for(let i=0;i<260;i++)R3.jn.setColorAt(i,R3.col.set(JCOL[i%5]));R3.jn.count=0;s.add(R3.jn);
 R3.jg=new T.InstancedMesh(new T.OctahedronGeometry(.27),new T.MeshLambertMaterial({color:'#ffc83a',emissive:'#8a5a00'}),80);R3.jg.castShadow=true;R3.jg.count=0;s.add(R3.jg);
 R3.px=new T.InstancedMesh(new T.SphereGeometry(.08,6,5),bas('#ffffff'),320);for(let i=0;i<320;i++)R3.px.setColorAt(i,R3.col.set('#ffffff'));R3.px.count=0;s.add(R3.px);
 R3.storm=flat(mk(new T.CircleGeometry(1,48),bas('#ff3c5a',{transparent:true,opacity:.25,depthWrite:false}),0,.02,0));R3.storm.visible=false;s.add(R3.storm);
 R3.stormEdge=flat(mk(new T.RingGeometry(.97,1,64),bas('#ff2244',{transparent:true,opacity:.8,depthWrite:false}),0,.025,0));R3.stormEdge.visible=false;s.add(R3.stormEdge);
 R3.bombs=[];R3.rng=flat(mk(new T.RingGeometry(.96,1,64),bas('#ffffff',{transparent:true,opacity:.35,depthWrite:false}),0,.03,0));s.add(R3.rng);
}
function r3Vault(v){
 const T=R3.T,g=new T.Group();g.position.set(wx(v.x),0,wz(v.y));
 const glow=flat(mk(new T.CircleGeometry(1.6,40),bas('#ffc83a',{transparent:true,opacity:.35,depthWrite:false}),0,.014,0));g.add(glow);
 g.add(flat(mk(new T.RingGeometry(1.5,1.62,48),bas('#e8a400'),0,.016,0)));
 const st=typeof ENV!=='undefined'&&ENV.ok?envObj('building_market_yellow',{x:0,z:-.25,w:1.9,d:1.6,h:1.9}):null;if(st){st.traverse(m=>{if(m.isMesh)m.castShadow=true});g.add(st);const coin=mk(new T.CylinderGeometry(.32,.32,.07,24),new T.MeshLambertMaterial({color:'#ffd23a',emissive:'#8a5a00'}),0,2.35,0);coin.rotation.order='YXZ';coin.rotation.x=Math.PI/2;g.add(coin);g.userData.coin=coin;g.userData.glow=glow;R3.scene.add(g);return g}
 const box=mk(new T.BoxGeometry(.95,.95,.95),new T.MeshLambertMaterial({color:'#ffc83a',emissive:'#5a3a00'}),0,.48,0);box.castShadow=true;g.add(box);
 const door=mk(new T.CylinderGeometry(.22,.22,.06,20),new T.MeshLambertMaterial({color:'#8a5a00'}),0,.5,.49);door.rotation.x=Math.PI/2;g.add(door);
 g.add(mk(new T.BoxGeometry(1.02,.1,1.02),new T.MeshLambertMaterial({color:'#b37a10'}),0,.96,0));
 g.userData.glow=glow;R3.scene.add(g);return g;
}
function r3Reset(){for(const e of R3.sk||[])R3.scene.remove(e.o);R3.sk=[];for(const mp of[R3.pm,R3.mm]){for(const o of mp.values()){R3.scene.remove(o.root);if(o.slash)R3.scene.remove(o.slash)}mp.clear()}for(const v of R3.vaults)R3.scene.remove(v);R3.vaults=[]}
function proj(x,y,h){const v=R3.v.set(wx(x),h,wz(y)).project(R3.cam);return[(v.x+1)/2*VW,(1-v.y)/2*VH,v.z<1]}
function render(){
 if(!R3.ok){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,VW,VH);ctx.fillStyle='#fff';ctx.font='18px Jua,sans-serif';ctx.textAlign='center';ctx.fillText('3D를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.',VW/2,VH/2);return}
 if(R3.mapId!==MAPID)r3MapDyn();
 if(R3.G!==G){r3Reset();R3.G=G;if(G&&G.me){R3.tx=wx(G.me.x);R3.tz=wz(G.me.y)}}
 if(R3.w!==VW||R3.h!==VH){R3.w=VW;R3.h=VH;R3.ren.setSize(VW,VH,false);R3.cam.aspect=VW/VH;R3.cam.updateProjectionMatrix()}
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,VW,VH);
 const me=G.me;
 if(!me){R3.ren.render(R3.scene,R3.cam);ctx.fillStyle='#fff';ctx.font='22px Jua,sans-serif';ctx.textAlign='center';ctx.fillText('방장 화면에 연결 중…',VW/2,VH/2);return}
 const t=G.t,D=R3.D,now=performance.now()/1000;
 R3.tx+=(wx(me.x)-R3.tx)*.14;R3.tz+=(wz(me.y)-R3.tz)*.14;
 const pt=VH>VW*1.1,H=pt?15:11.5,Dz=pt?12:9.5;
 const dtR=Math.min(.05,now-(R3.lastNow||now));R3.lastNow=now;SHAKE=Math.max(0,SHAKE-dtR*2.2);const sx=SHAKE>0?(Math.random()-.5)*SHAKE*.9:0,sz=SHAKE>0?(Math.random()-.5)*SHAKE*.9:0;
 R3.cam.position.set(R3.tx+sx,H,R3.tz+Dz+sz);R3.cam.lookAt(R3.tx+sx*.5,0,R3.tz-.5+sz*.5);
 R3.sun.position.set(R3.tx+7,17,R3.tz+9);R3.sun.target.position.set(R3.tx,0,R3.tz);
 if(R3.vaults.length!==G.vaults.length){for(const v of R3.vaults)R3.scene.remove(v);R3.vaults=G.vaults.map(r3Vault)}
 const nv=canBank(me)?nearVault(me):null;R3.vaults.forEach((g,i)=>{if(g.userData.coin)g.userData.coin.rotation.y=now*2;g.userData.glow.material.opacity=G.vaults[i]===nv?.6+Math.sin(now*8)*.15:.3});
 R3.pads.forEach(g=>g.userData.ch.forEach((c,k)=>{c.position.z=-(((now*1.2+k*.5)%1)-.5)*.9}));
 R3.portals.forEach(g=>{g.userData.sw.rotation.z=now*3});
 G.boxes.forEach((b,i)=>{const m=R3.boxes[i];if(m){m.visible=b.on;m.rotation.y=Math.sin(now*1.5+i)*.15}});
 let n=0,ng=0;const boss=[];
 for(const j of G.jel){const bob=Math.sin(j.t*4)*.06;
  if(j.type==='n'){if(n>=260)continue;D.position.set(wx(j.x),.2+bob,wz(j.y));D.rotation.set(0,0,0);D.scale.set(1,.9,1);D.updateMatrix();R3.jn.setMatrixAt(n,D.matrix);R3.jn.setColorAt(n,R3.col.set(j.col));n++}
  else if(j.type==='g'){if(ng>=80)continue;D.position.set(wx(j.x),.42+bob,wz(j.y));D.rotation.set(0,now*2+j.t,0);D.scale.set(1,1.15,1);D.updateMatrix();R3.jg.setMatrixAt(ng,D.matrix);ng++}
  else boss.push(j)}
 R3.jn.count=n;R3.jn.instanceMatrix.needsUpdate=true;if(R3.jn.instanceColor)R3.jn.instanceColor.needsUpdate=true;
 R3.jg.count=ng;R3.jg.instanceMatrix.needsUpdate=true;
 while(R3.boss.length<boss.length){const g=new R3.T.Group();const o=mk(MDL.SP,new R3.T.MeshLambertMaterial({color:'#b46bff',emissive:'#3a1a6a'}),0,.38,0,.32);o.castShadow=true;g.add(o);g.add(mk(new R3.T.CylinderGeometry(.16,.2,.14,8,1,true),new R3.T.MeshLambertMaterial({color:'#ffc83a'}),0,.76,0));R3.scene.add(g);R3.boss.push(g)}
 R3.boss.forEach((g,i)=>{const j=boss[i];g.visible=!!j;if(j){g.position.set(wx(j.x),Math.sin(j.t*4)*.06,wz(j.y));g.rotation.y=now}});
 while(R3.heals.length<G.heals.length){const T=R3.T,sh=new T.Shape();sh.moveTo(0,-.36);sh.bezierCurveTo(-.6,.02,-.36,.42,0,.16);sh.bezierCurveTo(.36,.42,.6,.02,0,-.36);
  const hg=new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2,curveSegments:10});hg.center();
  const g=new T.Group(),h=mk(hg,new T.MeshLambertMaterial({color:'#ff5d8f',emissive:'#6a1030'}),0,.6,0);h.castShadow=true;g.add(h);g.add(flat(mk(new T.CircleGeometry(.45,20),bas('#ff5d8f',{transparent:true,opacity:.25,depthWrite:false}),0,.015,0)));g.userData.h=h;R3.scene.add(g);R3.heals.push(g)}
 R3.heals.forEach((g,i)=>{const h=G.heals[i];g.visible=!!h&&!(h.t<5&&Math.floor(h.t*6)%2);if(h){g.position.set(wx(h.x),0,wz(h.y));g.userData.h.rotation.y=now*2;g.userData.h.position.y=.6+Math.sin(now*3+i)*.08}});
 const sm=G.storm;R3.stormEdge.visible=!!sm;if(sm){R3.stormEdge.position.set(wx(sm.x),.025,wz(sm.y));R3.stormEdge.scale.set(sm.r/M,sm.r/M,1)}
 r3Bombs(now);r3Warns(now);r3Sk(now);
 {const T=R3.T,S=G.shots||[];R3.sh=R3.sh||[];while(R3.sh.length<S.length){const g=new T.Group();
   const ar=new T.Group();const sh=mk(new T.CylinderGeometry(.03,.03,.9,6),new T.MeshLambertMaterial({color:'#a8743a'}),0,0,0);sh.rotation.z=Math.PI/2;ar.add(sh);const tip=mk(new T.ConeGeometry(.07,.2,6),new T.MeshLambertMaterial({color:'#e8eef5'}),.52,0,0);tip.rotation.z=-Math.PI/2;ar.add(tip);ar.add(mk(new T.BoxGeometry(.18,.12,.02),bas('#ffffff'),-.42,0,0));
   const orb=mk(new T.SphereGeometry(.22,14,10),new T.MeshBasicMaterial({color:'#e3c6ff'}),0,0,0);const halo=mk(new T.SphereGeometry(.38,14,10),bas('#b46bff',{transparent:true,opacity:.35,depthWrite:false}),0,0,0);
   g.add(ar,orb,halo);g.userData={ar,orb,halo};R3.scene.add(g);R3.sh.push(g)}
  R3.sh.forEach((g,i)=>{const s=S[i];g.visible=!!s;if(!s)return;g.position.set(wx(s.x),.9,wz(s.y));const isO=s.k>=1;if(g.userData.kk!==s.k){g.userData.kk=s.k;if(isO){g.userData.orb.material.color.set(s.k===2?'#fffbd0':'#e3c6ff');g.userData.halo.material.color.set(s.k===2?'#7dffb0':'#b46bff')}}g.userData.ar.visible=!isO;g.userData.orb.visible=g.userData.halo.visible=isO;g.rotation.y=-Math.atan2(s.vy,s.vx);if(isO)g.userData.halo.scale.setScalar(1+.15*Math.sin(now*20))})}
 {const T=R3.T,W=G.wells||[];R3.wl=R3.wl||[];while(R3.wl.length<W.length){const g=new T.Group();const d=flat(mk(new T.CircleGeometry(1,40),bas('#5fe39a',{transparent:true,opacity:.28,depthWrite:false}),0,.035,0));const e=flat(mk(new T.RingGeometry(.94,1,48),bas('#b8ffd4',{transparent:true,opacity:.9,depthWrite:false}),0,.04,0));g.add(d,e);g.userData={d,e};R3.scene.add(g);R3.wl.push(g)}
  R3.wl.forEach((g,i)=>{const w=W[i];g.visible=!!w;if(!w)return;g.position.set(wx(w.x),0,wz(w.y));const s=w.r/M*(w.t<.4?w.t/.4:1);g.scale.set(s,1,s);g.userData.d.material.opacity=.22+.08*Math.sin(now*4)})}
 const ar=atkRange(me)/M;R3.rng.visible=!me.dead;R3.rng.position.set(wx(me.x),.03,wz(me.y));R3.rng.scale.set(ar,ar,1);R3.rng.material.opacity=me.atkCd>0?.2:.4;R3.rng.material.color.set(me.powT>0?'#ff6b6b':'#ffffff');
 R3.storm.visible=!!sm;if(sm){R3.storm.position.set(wx(sm.x),.02,wz(sm.y));R3.storm.scale.set(sm.r/M,sm.r/M,1);R3.storm.material.opacity=sm.warn>0?.14+Math.sin(now*10)*.06:.38}
 // 슬라임
 const mons=G.mons.filter(m=>!m.dead);const seenM=new Set();
 if(G.coop&&!BOSSM.ok)bossLoad();
 for(const m of mons){let o=R3.mm.get(m);const dm=m.k==='b'&&BOSSM.ok;const key=m.k+(m.col||0)+(m.mini?'m':'')+(dm?'D':'');if(o&&o.key!==key){R3.scene.remove(o.root);o=null}if(!o){o=dm?makeDemon():makeSlime(m.k,m.k==='b'?0:m.col);if(dm){o.key=key;R3.scene.add(o.root);R3.mm.set(m,o)}}if(o.demon){seenM.add(m);o.root.position.set(wx(m.x),m.air>0?(m.airT?Math.max(0,Math.sin(Math.max(0,(1-m.air/m.airT-.15)/.85)*Math.PI))*5:Math.sin(Math.min(1,m.air/1.2)*Math.PI)*4.5):0,wz(m.y));if(m.face!==undefined)o.root.rotation.y=Math.PI/2-m.face;poseDemon(o,m,now);continue}if(!o.key){o.key=key;if(m.k==='b')o.root.scale.setScalar(2.3);if(m.mini)o.root.scale.setScalar(1.25);R3.scene.add(o.root);R3.mm.set(m,o)}seenM.add(m);
  o.root.position.set(wx(m.x),m.k==='b'&&m.air>0?(m.airT?Math.max(0,Math.sin(Math.max(0,(1-m.air/m.airT-.15)/.85)*Math.PI))*4.5:Math.sin(Math.min(1,m.air/1.2)*Math.PI)*4):0,wz(m.y));const sq=1+Math.sin(now*6+m.hx)*.07+(m.anim>0?.18:0);o.b.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));
  if(m.face!==undefined&&m.k!=='c')o.b.rotation.y=Math.sin(Math.PI/2-m.face)*.9;
  for(const mt of o.mats)mt.emissive.setHex(m.hitT>0?0x888888:(m.k==='c'?0x5a3a00:0x111111))}
 for(const[k,o]of R3.mm)if(!seenM.has(k)){R3.scene.remove(o.root);R3.mm.delete(k)}
 // 플레이어
 const seenP=new Set();
 for(const p of G.players){let o=R3.pm.get(p);const key=p.ch+'#'+p.look+KC.v;if(o&&o.key!==key){R3.scene.remove(o.root);o=null}if(!o){o=makeChar(p.ch,p.look);o.key=key;o.root.scale.setScalar(1.1);
   o.ring=flat(mk(new R3.T.RingGeometry(.5,.64,36),bas('#ffe066',{transparent:true,opacity:.9,depthWrite:false}),0,.025,0));o.root.add(o.ring);
   o.shield=mk(MDL.SP,bas('#6fb7ff',{transparent:true,opacity:.25,depthWrite:false}),0,.7,0,.85);o.shield.visible=false;o.root.add(o.shield);
   o.slash=new R3.T.Group();{const sg=new R3.T.RingGeometry(.55,1,20,1,-Math.PI*.42,Math.PI*.84);const sm=new R3.T.Mesh(sg,new R3.T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false,side:R3.T.DoubleSide,blending:R3.T.AdditiveBlending}));sm.rotation.x=-Math.PI/2;sm.position.y=.55;o.slash.add(sm);o.slash.userData.m=sm}R3.scene.add(o.slash);
   o.stun=new R3.T.Group();o.stun.position.y=1.55;for(let k=0;k<3;k++)o.stun.add(mk(MDL.SP,bas('#ffe066'),Math.cos(k*2.1)*.35,0,Math.sin(k*2.1)*.35,.07));o.stun.visible=false;o.root.add(o.stun);
   o.mats=[];o.root.traverse(x=>{if(x.isMesh&&x.material&&x.material.isMeshLambertMaterial||x.isMesh&&x.material&&x.material.isMeshPhongMaterial){x.material=x.material.clone();x.material.transparent=true;o.mats.push(x.material)}});
   R3.scene.add(o.root);R3.pm.set(p,o)}
  seenP.add(p);
  const corpse=p.dead&&G.coop;const vis=(!p.dead||corpse)&&!(p.invisT>0&&p!==me);o.root.visible=vis;if(!vis)continue;
  if(o.kk)o.dead=corpse;else o.body.rotation.x=corpse?-Math.PI/2:0;if(o.body&&!o.kk)o.body.position.z=corpse?-.5:0;
  o.root.position.set(wx(p.x),0,wz(p.y));o.root.rotation.y=Math.PI/2-p.face;
  if(o.ring)o.ring.visible=!corpse;
  if(o.kk){const ab=p.abCd>(o.lcd||0)+.5;o.lcd=p.abCd;o.st={ab,hit:p.hitFlash>0}}
  poseChar(o,now+p.id,p.moving||!!p.dash,p.swingT);
  const op=p.invisT>0?.45:p.protT>0?.55+.3*Math.sin(now*20):1,fl=p.hitFlash>0;
  if(o.op!==op||o.fl!==fl){for(const m of o.mats){m.opacity=op;m.depthWrite=op>.99;if(m.emissive&&!m.userData.e0)m.userData.e0=m.emissive.getHex();if(m.emissive)m.emissive.setHex(fl?0x888888:m.userData.e0||0)}o.op=op;o.fl=fl}
  o.ring.material.color.set(p===me?'#ffe066':'#ff5d5d');o.shield.visible=!!p.shield;o.stun.visible=p.stunT>0;if(o.stun.visible)o.stun.rotation.y=now*6}
 for(const[k,o]of R3.pm)if(!seenP.has(k)){R3.scene.remove(o.root);R3.scene.remove(o.slash);R3.pm.delete(k)}
 for(const[p,o]of R3.pm){const sw=p.swingT>0&&!p.dead&&!(p.invisT>0&&p!==me)&&!RANGED[p.ch];o.slash.visible=sw;if(sw){const k=1-p.swingT/.22,r=atkRange(p)/M*.95;o.slash.position.set(wx(p.x),0,wz(p.y));o.slash.rotation.y=-p.face;o.slash.scale.setScalar(r*(.75+.35*k));const m=o.slash.userData.m.material;m.opacity=(1-k)*.85;m.color.set(p.powT>0?'#ff8a8a':'#ffffff')}}
 let np=0;
 let fi=0;for(const f of G.fx){if(f.ring)continue;if(np>=(R3.lite?120:320))break;if(R3.lite&&(fi++&1))continue;const q=clamp(f.t*2,0,1);D.position.set(wx(f.x),.5+(.6-f.t)*1.2,wz(f.y));D.rotation.set(0,0,0);D.scale.set(q,q,q);D.updateMatrix();R3.px.setMatrixAt(np,D.matrix);R3.px.setColorAt(np,R3.col.set(f.c));np++}
 R3.px.count=np;R3.px.instanceMatrix.needsUpdate=true;if(R3.px.instanceColor)R3.px.instanceColor.needsUpdate=true;
 const rf=G.fx.filter(f=>f.ring);
 while(R3.rings.length<rf.length){const r=flat(mk(new R3.T.RingGeometry(.85,1,40),bas('#ff5d5d',{transparent:true,depthWrite:false}),0,.05,0));R3.scene.add(r);R3.rings.push(r)}
 R3.rings.forEach((r,i)=>{const f=rf[i];r.visible=!!f;if(f){const k=(1.2-f.t)*f.r/M;r.position.set(wx(f.x),.05,wz(f.y));r.scale.set(k,k,1);r.material.opacity=f.t/.4}});
 R3.ren.render(R3.scene,R3.cam);
 overlay();
}
function r3Warns(now){
 const T=R3.T,W=G.warns||[];R3.warns=R3.warns||[];
 while(R3.warns.length<W.length){const g=new T.Group();const edge=flat(mk(new T.RingGeometry(.95,1,48),bas('#ff2244',{transparent:true,opacity:.9,depthWrite:false}),0,.05,0));const fill=flat(mk(new T.CircleGeometry(1,48),bas('#ff2244',{transparent:true,opacity:.35,depthWrite:false}),0,.045,0));g.add(edge,fill);g.userData={fill};R3.scene.add(g);R3.warns.push(g)}
 R3.warns.forEach((g,i)=>{const w=W[i];g.visible=!!w;if(!w)return;g.position.set(wx(w.x),0,wz(w.y));g.scale.set(w.r/M,1,w.r/M);const k=1-Math.max(0,w.t)/Math.max(.1,w.T);g.userData.fill.scale.set(k,k,1);g.userData.fill.material.opacity=.25+.25*Math.sin(now*18)})
}
function r3Bombs(now){
 const T=R3.T;while(R3.bombs.length<G.bombs.length){const g=new T.Group();const tg=flat(mk(new T.RingGeometry(.75,1,32),bas('#ff2244',{transparent:true,opacity:.8,depthWrite:false}),0,.04,0));g.add(tg);
  const b=mk(MDL.SP,new T.MeshLambertMaterial({color:'#2b2b33'}),0,0,0,.28);b.castShadow=true;g.add(b);g.userData={tg,b};R3.scene.add(g);R3.bombs.push(g)}
 R3.bombs.forEach((g,i)=>{const b=G.bombs[i];g.visible=!!b;if(!b)return;g.position.set(wx(b.x),0,wz(b.y));const k=Math.max(0,b.t)/1.1;g.userData.tg.scale.setScalar(1.4*(.4+.6*k));g.userData.tg.material.opacity=.5+.4*Math.sin(now*20);g.userData.b.position.y=.3+k*9})
}
function hpBar(x,y,f,c){const w=40*S;ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(x-w/2-1,y-1,w+2,7*S+2);ctx.fillStyle=c;ctx.fillRect(x-w/2,y,w*clamp(f,0,1),7*S)}
function overlay(){
 const me=G.me;ctx.textAlign='center';
 for(const v of G.vaults){const[x,y,ok]=proj(v.x,v.y,0);if(!ok)continue;ctx.font=`${13*S}px Jua,sans-serif`;ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.45)';ctx.strokeText('금고',x,y+26*S);ctx.fillStyle='#fff3c4';ctx.fillText('금고',x,y+26*S)}
 for(const m of G.mons){if(m.dead||m.hp>=m.max||m.k==='b')continue;const[x,y,ok]=proj(m.x,m.y,m.k==='e'?1.6:m.k==='c'?1.2:1);if(ok)hpBar(x,y,m.hp/m.max,m.k==='c'?'#ffc83a':'#ff5d5d')}
 if(G.coop){for(const p of G.players)if(p.dead){const[x,y,ok]=proj(p.x,p.y,.3);if(ok){ctx.font=`${14*S}px Jua,sans-serif`;ctx.fillStyle='#ff9db5';ctx.fillText('도와줘!',x,y)}}const b=G.mons.find(m=>m.k==='b'&&!m.dead);if(b&&b!==me)arrow(b.x,b.y,'#7be07b','보스')}
 const ld=!G.coop?leader():null;const ldOk=ld&&ld.bank>0;
 for(const p of G.players){if(p.dead||(p.invisT>0&&p!==me))continue;const[x,y,ok]=proj(p.x,p.y,p.ch==='rabbit'?1.85:1.6);if(!ok)continue;const isMe=p===me;
  ctx.font=`${Math.max(11,13*S)}px Jua,sans-serif`;ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(p.name,x,y-12*S);ctx.fillStyle=isMe?'#ffe066':'#fff';ctx.fillText(p.name,x,y-12*S);
  hpBar(x,y-6*S,p.hp/maxHp(p),isMe?'#5fd3a0':'#ff5d5d');
  if(p.carry>0){const s=`${p.carry}`,w=ctx.measureText(s).width+14*S;ctx.fillStyle='#ff5d8f';ctx.beginPath();ctx.roundRect(x+22*S,y-19*S,w,16*S,8*S);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(s,x+22*S+w/2,y-6.5*S)}
  ctx.fillStyle='#2d1b4e';ctx.beginPath();ctx.arc(x-28*S,y-8*S,8*S,0,7);ctx.fill();ctx.fillStyle='#ffc83a';ctx.font=`${Math.max(9,10*S)}px Jua,sans-serif`;ctx.fillText(p.lv,x-28*S,y-4.5*S);
  if(p.emo&&p.emo.until>performance.now()/1000){const k=p.emo.until-performance.now()/1000;if(p.emo.e>=100){const t=CHATF[p.emo.e-100]||'';ctx.font=`${15*S}px Jua,sans-serif`;const w=ctx.measureText(t).width+18*S,bx=x-w/2,by=y-58*S,bh=26*S;ctx.fillStyle='rgba(255,250,240,.95)';ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,w,bh,12*S):ctx.rect(bx,by,w,bh);ctx.fill();ctx.beginPath();ctx.moveTo(x-6*S,by+bh);ctx.lineTo(x,by+bh+8*S);ctx.lineTo(x+6*S,by+bh);ctx.fill();ctx.fillStyle='#2b1d14';ctx.fillText(t,x,by+bh*.72)}else{ctx.font=`${34*S*(k>1.9?1+(k-1.9)*2:1)}px sans-serif`;ctx.fillText(EMO[p.emo.e],x+(ldOk&&ld===p?30*S:0),y-34*S)}}
  if(ldOk&&ld===p){ctx.font=`${22*S}px sans-serif`;ctx.fillText('👑',x,y-28*S)}}
 for(const t of G.txt){const[x,y,ok]=proj(t.x,t.y,1.6);if(!ok)continue;ctx.globalAlpha=clamp(t.t*1.5,0,1);const pop=1+Math.max(0,t.t-.9)*3;ctx.font=`${(t.big?20:15)*S*pop}px Jua,sans-serif`;ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(t.s,x,y);ctx.fillStyle=t.c;ctx.fillText(t.s,x,y)}ctx.globalAlpha=1;
 if(me.carry>=20&&G.vaults.length){const v=nearVault(me);arrow(v.x,v.y,'#ffc83a','금고')}

 if(!me.dead&&me.hp<maxHp(me)*.4&&G.heals.length){let b=null,bd=1e9;for(const h of G.heals){const d=dist(me,h);if(d<bd){bd=d;b=h}}arrow(b.x,b.y,'#ff5d8f','힐팩')}
 if(ldOk&&ld!==me&&G.leaderT>0)arrow(ld.x,ld.y,'#ff5d8f','1위');
 if(me.dead){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,VW,VH);ctx.fillStyle='#fff';ctx.font='26px Jua,sans-serif';ctx.fillText(`부활까지 ${Math.max(0,me.respT).toFixed(1)}초`,VW/2,VH/2+60)}
}
function arrow(tx,ty,col,label){
 const[x,y,ok]=proj(tx,ty,.5);if(ok&&x>20&&x<VW-20&&y>60&&y<VH-20)return;
 const cx=VW/2,cy=VH/2;let a=Math.atan2(y-cy,x-cx);if(!ok)a+=Math.PI;
 const m=Math.min((VW/2-36)/Math.abs(Math.cos(a)||1e-3),(VH/2-50)/Math.abs(Math.sin(a)||1e-3)),ax=cx+Math.cos(a)*m,ay=cy+Math.sin(a)*m;
 ctx.save();ctx.translate(ax,ay);ctx.rotate(a);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-8,-11);ctx.lineTo(-8,11);ctx.fill();ctx.restore();
 ctx.font='12px Jua,sans-serif';ctx.textAlign='center';ctx.fillStyle=col;ctx.fillText(label,ax-Math.cos(a)*24,ay-Math.sin(a)*24+4);
}

function setLite(on){
 LS.set('jelly_lite',on?'1':'0');R3.lite=on;if(!R3.ok)return;R3.ren.setPixelRatio(on?1:Math.min(1.5,devicePixelRatio||1));R3.ren.setSize(VW,VH,false);R3.ren.shadowMap.enabled=!on;
 R3.scene.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)}});
}

/* ===== 스킬 이펙트 ===== */
const SKG={};
function skGeo(k){if(SKG[k])return SKG[k];const T=R3.T;let g;
 if(k==='sph')g=new T.SphereGeometry(1,10,8);else if(k==='ring')g=new T.RingGeometry(.8,1,40);else if(k==='cyl')g=new T.CylinderGeometry(1,1,1,24,1,true);else if(k==='disc')g=new T.CircleGeometry(1,28);else if(k==='plane')g=new T.PlaneGeometry(1,1);else g=new T.TorusGeometry(1,.1,6,28);
 return SKG[k]=g}
function skAdd(geo,col,life,upd,op=.85,add=true){const T=R3.T,m=new T.Mesh(skGeo(geo),new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide}));m.renderOrder=6;m.frustumCulled=false;R3.scene.add(m);const e={o:m,t:0,life,upd,op};R3.sk.push(e);upd(e,0);return e}
const skFade=(e,u,p=.5)=>{e.o.material.opacity=e.op*(u<p?1:1-(u-p)/(1-p))};
function skFlat(e){e.o.rotation.x=-Math.PI/2}
function skSpawn(k,x,y,a,c){
 const X=wx(x),Z=wz(y),ca=Math.cos(a),sa=Math.sin(a),lite=R3.lite,R=Math.random;
 const dust=(n,col)=>{for(let i=0;i<(lite?n/2|0:n);i++){const ox=(R()-.5)*1.4,oz=(R()-.5)*1.4,s0=.15+R()*.15;skAdd('sph',col,.5+R()*.3,(e,u)=>{const s=s0+u*.35;e.o.scale.set(s,s,s);e.o.position.set(X+ox,.15+u*.4,Z+oz);skFade(e,u,.2)},.5,false)}};
 if(k==='smoke'){for(let i=0;i<(lite?6:12);i++){const an=R()*6.3,d=.3+R()*1.5,s0=.35+R()*.3,ry=R()*.4;skAdd('sph','#c9c4d6',1.1+R()*.5,(e,u)=>{const s=s0+u*1.1;e.o.scale.set(s,s*.8,s);e.o.position.set(X+Math.cos(an)*d*(.5+u),.4+ry+u*.7,Z+Math.sin(an)*d*(.5+u));skFade(e,u,.35)},.55,false)}}
 else if(k==='shield'){skAdd('disc','#6fb7ff',.42,(e,u)=>{const d=.9+u*3.2;e.o.position.set(X+ca*d,.8,Z+sa*d);e.o.rotation.set(0,Math.PI/2-a,0);const s=.75+u*.15;e.o.scale.set(s,s,s);skFade(e,u,.55)},.6);
  for(let i=0;i<3;i++)skAdd('disc','#9fd0ff',.5,(e,u)=>{const d=.9+i*.9;e.o.position.set(X+ca*d,.8,Z+sa*d);e.o.rotation.set(0,Math.PI/2-a,0);e.o.scale.set(.7,.7,.7);e.o.material.opacity=u<i*.12?0:.3*(1-u)},.3);
  skAdd('ring','#6fb7ff',.45,(e,u)=>{skFlat(e);const s=.5+u*2;e.o.scale.set(s,s,s);e.o.position.set(X,.05,Z);skFade(e,u,.2)},.7);dust(6,'#b8a58a')}
 else if(k==='taunt'){skAdd('cyl','#ffd166',.7,(e,u)=>{const r=.6+u*4.6;e.o.scale.set(r,.9*(1-u*.5),r);e.o.position.set(X,.45,Z);skFade(e,u,.3)},.5);
  skAdd('ring','#ffd166',.7,(e,u)=>{skFlat(e);const r=.6+u*4.8;e.o.scale.set(r,r,r);e.o.position.set(X,.06,Z);skFade(e,u,.3)},.8)}
 else if(k==='roll'){dust(8,'#c9a26b');for(const da of[-.35,0,.35]){const b=a+da,cb=Math.cos(b),sb=Math.sin(b);skAdd('plane','#fff2a8',.3,(e,u)=>{const L=6.5*Math.min(1,u*3);e.o.scale.set(L,.09,1);e.o.position.set(X+cb*(.6+L/2),.6,Z+sb*(.6+L/2));e.o.rotation.set(-Math.PI/2,0,-b);skFade(e,u,.3)},.5)}}
 else if(k==='dash'){skAdd('plane','#ff5a3a',.5,(e,u)=>{const L=.6+Math.min(1,u*2.5)*2.6;e.o.scale.set(L,1,1);e.o.position.set(X+ca*L/2,.08,Z+sa*L/2);e.o.rotation.set(-Math.PI/2,0,-a);skFade(e,u,.3)},.6);
  for(let i=0;i<3;i++)skAdd('sph','#ff7a4a',.35,(e,u)=>{const d=u*2.5-i*.5;e.o.visible=d>0;const s=.55-i*.12;e.o.scale.set(s,s,s);e.o.position.set(X+ca*d,.6,Z+sa*d);skFade(e,u,.2)},.35);dust(8,'#a8916f')}
 else if(k==='pull'){skAdd('tor','#b46bff',.55,(e,u)=>{e.o.rotation.set(Math.PI/2,0,u*9);const s=1.5-u*1.1;e.o.scale.set(s,s,s);e.o.position.set(X,.5,Z);skFade(e,u,.4)},.9);
  skAdd('plane','#d9a6ff',.4,(e,u)=>{const L=c*Math.min(1,u*4);e.o.scale.set(Math.max(.01,L),.28,1);e.o.position.set(X+ca*L/2,.7,Z+sa*L/2);e.o.rotation.set(-Math.PI/2,0,-a);skFade(e,u,.4)},.8)}
 else if(k==='buff'){const col=['#ff9d3a','#6fb7ff','#ffe066'][c|0]||'#fff';skAdd('cyl',col,.9,(e,u)=>{const h=Math.min(1,u*3)*3;e.o.scale.set(.85,h,.85);e.o.position.set(X,h/2,Z);skFade(e,u,.4)},.45);
  skAdd('ring',col,.9,(e,u)=>{skFlat(e);const s=.7+u*.6;e.o.scale.set(s,s,s);e.o.position.set(X,.06,Z);skFade(e,u,.3)},.8)}
 else if(k==='heal'){const r=c||2.5;skAdd('cyl','#7dffb0',1,(e,u)=>{const h=Math.min(1,u*2.5)*2.6;e.o.scale.set(r*.95,h,r*.95);e.o.position.set(X,h/2,Z);skFade(e,u,.35)},.3);
  for(let i=0;i<(lite?8:16);i++){const an=R()*6.3,d=R()*r*.9,s=.07+R()*.07,dl=R()*.4;skAdd('sph','#b6ffd0',1.2,(e,u)=>{const v=Math.max(0,u-dl/1.2);e.o.visible=v>0;e.o.scale.set(s,s,s);e.o.position.set(X+Math.cos(an)*d,.1+v*3,Z+Math.sin(an)*d);skFade(e,u,.5)},.9)}}
 else if(k==='assn'){for(const r0 of[Math.PI/4,-Math.PI/4])skAdd('plane','#ff3b3b',.45,(e,u)=>{const L=2.4*Math.min(1,u*5);e.o.scale.set(L,.18,1);e.o.position.set(X,.9,Z);e.o.rotation.set(-Math.PI/2*.55,0,r0);skFade(e,u,.45)},.95);
  skAdd('sph','#ff6b6b',.3,(e,u)=>{const s=.3+u*1.1;e.o.scale.set(s,s,s);e.o.position.set(X,.8,Z);skFade(e,u,.1)},.5)}
 else if(k==='blink'){const ex=X+ca*c,ez=Z+sa*c;for(const[px,pz]of[[X,Z],[ex,ez]])skAdd('sph','#c77dff',.4,(e,u)=>{const s=.4+u*1.1;e.o.scale.set(s,s*1.4,s);e.o.position.set(px,.8,pz);skFade(e,u,.1)},.8);
  skAdd('plane','#e0b8ff',.35,(e,u)=>{e.o.scale.set(Math.max(.05,c),.35,1);e.o.position.set(X+ca*c/2,.7,Z+sa*c/2);e.o.rotation.set(-Math.PI/2,0,-a);skFade(e,u,.2)},.6)}
 else if(k==='slowz'){const T=c||2;skAdd('disc','#8a3dd6',T,(e,u)=>{skFlat(e);e.o.scale.set(2,2,2);e.o.position.set(X,.03,Z);e.o.material.opacity=.32*(u<.85?1:(1-u)/.15)*(.85+.15*Math.sin(e.t*8))},.32,false);
  skAdd('ring','#c77dff',T,(e,u)=>{skFlat(e);e.o.scale.set(2,2,2);e.o.position.set(X,.04,Z);e.o.rotation.z=e.t*1.5;skFade(e,u,.85)},.8)}
 else if(k==='bwave'){const sp=c||5.5,dl=a||0;skAdd('ring','#ff6b6b',dl+2.1,(e,u)=>{const t=e.t-dl;e.o.visible=t>0;skFlat(e);const r=Math.max(.01,t*sp);e.o.scale.set(r,r,r);e.o.position.set(X,.08,Z);e.o.material.opacity=.85*(1-Math.min(1,r/11))},.85);return}
 else if(k==='crit'){skAdd('sph','#fff3b0',.22,(e,u)=>{const s=.35+u*1.2;e.o.scale.set(s,s,s);e.o.position.set(X,.8,Z);skFade(e,u,.1)},.9);
  skAdd('ring','#ffd166',.3,(e,u)=>{e.o.rotation.set(-Math.PI/2*.6,0,0);const s=.4+u*1.6;e.o.scale.set(s,s,s);e.o.position.set(X,.8,Z);skFade(e,u,.2)},.9)}
}
function r3Sk(now){R3.sk=R3.sk||[];const dt=Math.min(.05,Math.max(0,now-(R3.skN||now)));R3.skN=now;
 const q=G.skq||[];G.skq=[];if(R3.sk.length<220)for(const e of q)try{skSpawn(...e)}catch(_){}
 for(let i=R3.sk.length-1;i>=0;i--){const e=R3.sk[i];e.t+=dt;const u=e.t/e.life;if(u>=1){R3.scene.remove(e.o);e.o.material.dispose();R3.sk.splice(i,1);continue}e.upd(e,u)}}
