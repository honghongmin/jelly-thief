window.__FAKE_NET=(()=>{const bc=new BroadcastChannel('fk');let store={},synced=false;const ls=[],dis=[];
const segs=p=>p.split('/').filter(Boolean);
const get=p=>segs(p).reduce((o,k)=>o==null?undefined:o[k],store);
const clone=v=>v===undefined?null:JSON.parse(JSON.stringify(v));
const setL=(p,v)=>{const ks=segs(p);if(!ks.length){store=v||{};return}let o=store;for(let i=0;i<ks.length-1;i++){if(o[ks[i]]==null||typeof o[ks[i]]!=='object')o[ks[i]]={};o=o[ks[i]]}const k=ks[ks.length-1];if(v===null||v===undefined)delete o[k];else o[k]=clone(v)};
const fire=()=>{for(const l of ls.slice()){const s=JSON.stringify(get(l.p)??null);if(s!==l.last){l.last=s;const v=JSON.parse(s);l.fn({val:()=>v})}}};
bc.onmessage=e=>{const m=e.data;if(m.t==='w'){const n=performance.now(),at=Math.max(window.__fkLast||0,n+(window.__FKLAG||30)+Math.random()*(window.__FKJIT||0));window.__fkLast=at;setTimeout(()=>{for(const [p,v] of m.ops)setL(p,v);fire()},at-n)}else if(m.t==='hello'){bc.postMessage({t:'sync',store})}else if(m.t==='sync'&&!synced){synced=true;store=m.store;fire()}};
bc.postMessage({t:'hello'});
const write=ops=>{for(const [p,v] of ops)setL(p,v);bc.postMessage({t:'w',ops});setTimeout(fire,0);return Promise.resolve()};
addEventListener('pagehide',()=>{if(dis.length)bc.postMessage({t:'w',ops:dis})});
window.__fkDisconnect=()=>{if(dis.length)bc.postMessage({t:'w',ops:dis.splice(0)})};
const ref=p=>({set:v=>write([[p,v]]),update:o=>write(Object.entries(o).map(([k,v])=>[p+'/'+k,v])),remove:()=>write([[p,null]]),
 once:()=>Promise.resolve({val:()=>clone(get(p))}),
 on:(ev,fn)=>{const l={p,fn,last:undefined};ls.push(l);setTimeout(()=>{const s=JSON.stringify(get(p)??null);l.last=s;const v=JSON.parse(s);fn({val:()=>v})},0);return fn},
 off:(ev,fn)=>{const i=ls.findIndex(l=>l.p===p&&l.fn===fn);if(i>=0)ls.splice(i,1)},
 onDisconnect:()=>({remove:()=>{dis.push([p,null]);return Promise.resolve()},update:o=>{for(const [k,v] of Object.entries(o))dis.push([p+'/'+k,v]);return Promise.resolve()},set:v=>{dis.push([p,v]);return Promise.resolve()},cancel:()=>{for(let i=dis.length-1;i>=0;i--)if(dis[i][0].startsWith(p))dis.splice(i,1);return Promise.resolve()}})});
return {ref};})();
