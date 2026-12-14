/* ===== KayKit 배경 (숲·중세 건물) ===== */
const ENV={ok:false,tried:false,m:{},static:null};
function envLoad(){
 if(ENV.tried||!window.THREE||!THREE.GLTFLoader)return;ENV.tried=true;
 const L=new THREE.GLTFLoader(),get=u=>new Promise((res,rej)=>L.load(KDIR+u+KEXT,res,undefined,rej));
 Promise.all([get('env_forest'),get('env_hex')]).then(gs=>{
  for(const g of gs)for(const n of g.scene.children){n.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(n);n.userData.b=b;ENV.m[n.name]=n;
   n.traverse(x=>{if(x.isMesh){const mp=x.material.map||null;x.material=new THREE.MeshLambertMaterial({map:mp,color:mp?0xffffff:x.material.color});x.castShadow=true;x.receiveShadow=true}})}
  ENV.ok=true;if(typeof R3!=='undefined'&&R3.ok){envStatic();r3MapDyn();for(const v of R3.vaults)R3.scene.remove(v);R3.vaults=[]}
 }).catch(e=>console.warn('배경 불러오기 실패',e));
}
// 모델 복제 + 크기 맞추기: h=높이, 또는 w/d로 바닥 크기 맞추기
function envObj(name,o){const src=ENV.m[name];if(!src)return null;const c=src.clone(true),b=src.userData.b,sz=new THREE.Vector3();b.getSize(sz);
 let sx,sy,sz2;if(o.w){sx=o.w/Math.max(.01,sz.x);sz2=o.d/Math.max(.01,sz.z);sy=o.h?o.h/Math.max(.01,sz.y):Math.min(sx,sz2)}else{const k=o.h/Math.max(.01,sz.y);sx=sy=sz2=k}
 c.scale.set(sx,sy,sz2);c.position.set(o.x-(b.min.x+sz.x/2)*sx,(o.y||0)-b.min.y*sy,o.z-(b.min.z+sz.z/2)*sz2);if(o.r){const g=new THREE.Group();g.position.set(o.x,0,o.z);c.position.x-=o.x;c.position.z-=o.z;g.add(c);g.rotation.y=o.r;return g}return c}
function envRand(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
function envStatic(){
 const s=R3.scene;if(ENV.static)s.remove(ENV.static);const g=new THREE.Group();ENV.static=g;s.add(g);
 if(R3.gc)R3.gc.visible=false;(R3.bushes||[]).forEach(b=>b.visible=false);
 const R=envRand(7),TR=['Tree_1_A','Tree_1_B','Tree_2_A','Tree_2_C','Tree_3_A','Tree_4_A','Tree_4_B'],BU=['Bush_1_A','Bush_1_C','Bush_2_A','Bush_3_A','Bush_4_A'],GR=['Grass_1_A','Grass_2_A'];
 const out=(x,z,m)=>Math.abs(x)>20.6+m||Math.abs(z)>15.6+m;
 // 숲 테두리
 for(let i=0;i<70;i++){let x,z,t=0;do{x=(R()*2-1)*31;z=(R()*2-1)*25;t++}while((!out(x,z,1.2)||(Math.abs(x)<26&&Math.abs(z)<20&&R()<.35))&&t<40);
  const o=envObj(TR[(R()*TR.length)|0],{x,z,h:2.6+R()*2.2,r:R()*6.28});if(o)g.add(o)}
 for(let i=0;i<55;i++){let x,z;do{x=(R()*2-1)*27;z=(R()*2-1)*21}while(!out(x,z,.3));const o=envObj(BU[(R()*BU.length)|0],{x,z,h:.6+R()*.6,r:R()*6.28});if(o)g.add(o)}
 for(let i=0;i<70;i++){let x,z;do{x=(R()*2-1)*26;z=(R()*2-1)*20}while(!out(x,z,.1));const o=envObj(GR[(R()*GR.length)|0],{x,z,h:.35+R()*.25,r:R()*6.28});if(o){o.traverse(m=>{if(m.isMesh)m.castShadow=false});g.add(o)}}
 // 마을 건물 (맵 바깥 모서리)
 [['building_windmill_yellow',-25,-19,4.2,.6],['building_home_A_red',-27.5,-13,2.6,1.2],['building_tower_A_blue',26,-19,4.5,0],['building_home_B_blue',27.5,-12.5,2.6,-1],['building_market_yellow',-26,18.5,2.6,2.6],['building_tavern_green',26.5,18,3,3.6],['building_well_blue',-23.5,12.5,1.6,0],['tent',24,14,1.8,2.2],['building_castle_blue',0,-24,6,0],['building_home_A_red',-8,22.5,2.6,3.1],['building_home_B_blue',9,22.5,2.6,3.3]]
  .forEach(([n,x,z,h,r])=>{const o=envObj(n,{x,z,h,r});if(o)g.add(o)});
 // 경기장 테두리 깃발
 [[-20.4,-15.4,'flag_red'],[20.4,-15.4,'flag_blue'],[-20.4,15.4,'flag_blue'],[20.4,15.4,'flag_red']].forEach(([x,z,n])=>{const o=envObj(n,{x,z,h:2.2});if(o)g.add(o)});
 // 구름 (멀리)
/*구름 제거*/ if(0)for(let i=0;i<6;i++){const o=envObj(R()<.5?'cloud_big':'cloud_small',{x:(R()*2-1)*34,z:(R()*2-1)*28,h:1.2+R(),y:7+R()*3});if(o){o.traverse(m=>{if(m.isMesh){m.castShadow=false;m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.85}});g.add(o)}}
 envSand();
}
function envSand(){
 if(!R3.sand)return;const c=document.createElement('canvas');c.width=512;c.height=384;const x=c.getContext('2d'),R=envRand(3);
 x.fillStyle='#f0cf8c';x.fillRect(0,0,512,384);
 for(let i=0;i<40;i++){const px=R()*512,py=R()*384,r=20+R()*60;const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,R()<.5?'rgba(214,170,100,.35)':'rgba(250,222,160,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
 for(let i=0;i<2600;i++){x.fillStyle=R()<.5?'rgba(170,125,70,.28)':'rgba(255,240,205,.35)';x.fillRect(R()*512,R()*384,1+R()*2,1+R()*2)}
 const t=new THREE.CanvasTexture(c);R3.sand.material=new THREE.MeshLambertMaterial({map:t});(R3.decor||[]).forEach(d=>d.visible=false)}
// 장애물 바위 · 상자 (맵이 바뀔 때마다)
const ROCKN=['Rock_1_A','Rock_1_C','Rock_1_E','Rock_1_J','Rock_2_A','Rock_2_C','Rock_3_A','Rock_3_C','Rock_3_E','Rock_3_K'];
function envRock(g0,k){const w=k.w/M,d=k.h/M,cx=wx(k.x)+w/2,cz=wz(k.y)+d/2,R=envRand(Math.round(k.x*7+k.y*13)+1);
 const n=Math.max(1,Math.round(Math.max(w,d)/Math.min(w,d)));const along=w>=d;
 for(let i=0;i<n;i++){const f=(i+.5)/n-.5,pw=along?w/n:w,pd=along?d:d/n;const o=envObj(ROCKN[(R()*ROCKN.length)|0],{x:cx+(along?f*w:0),z:cz+(along?0:f*d),w:pw*1.08,d:pd*1.08,h:.9+R()*.5});if(o){o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive=new THREE.Color(0x4a3a2a)}});g0.add(o)}}
 for(let i=0;i<2;i++){const o=envObj(R()<.5?'Bush_1_A':'Bush_2_A',{x:cx+(R()-.5)*w,z:cz+(along?(R()<.5?-1:1)*(d/2+.15):(R()-.5)*d),h:.45+R()*.25,r:R()*6.28});if(o)g0.add(o)}}
function envCrate(m){const o=envObj('crate_A_small',{x:0,z:0,h:.72});if(!o)return;m.material=m.material.clone();m.material.visible=false;m.castShadow=false;o.position.y-=.35;m.add(o);
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='bold 54px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=8;x.strokeStyle='#5a3200';x.strokeText('?',32,34);x.fillStyle='#ffd34d';x.fillText('?',32,34);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));sp.scale.set(.75,.75,1);sp.position.y=1.1;m.add(sp)}
