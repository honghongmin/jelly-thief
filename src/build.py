import subprocess
order=['i18n.js','core.js','models.js','chars.js','env.js','live.js','items.js','social.js','coop.js','snd.js','r3d.js','net2.js','ui.js']
js='\n'.join(open(f,encoding='utf-8').read() for f in order)
js='{\n'+js+'\n}'
open('/tmp/all.js','w',encoding='utf-8').write(js)
r=subprocess.run(['node','--check','/tmp/all.js'],capture_output=True,text=True)
print(r.stderr or 'syntax ok')
import time as _t
_g=_t.gmtime(_t.time()+9*3600);BUILD=_t.strftime('%m%d%H%M',_g);BTXT=_t.strftime('%m.%d %H:%M',_g)
h=open('shell.html',encoding='utf-8').read().replace('/*JS*/',js).replace('버전 __BUILD__','버전 '+BTXT).replace('__BUILD__',BUILD)
open('index.html','w',encoding='utf-8').write(h)
print(len(h))
# test build
hook="""
window.__T_NOATT=!/^\?at/.test(location.search);window.__t={attShift(d){SRVOFF+=d*864e5},get G(){return G},get MODE(){return MODE},get NET(){return NET},get ACC(){return ACC},get cfg(){return cfg},addXp,ITYPES,makeItem,rawStats,modeStats,genCards,pickCard,act,accSave,botLoadout,get running(){return running},newGame,update,hitMon,useAbility,tr,SND,renderCards,bgmBar,SFX,sndInit,get LANG(){return LANG},CHARS,setRun(v){running=v},leader};
"""
tj=js.replace("const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};",
 "const LS={get(k){try{return localStorage.getItem(NS+k)}catch(e){return null}},set(k,v){try{localStorage.setItem(NS+k,v)}catch(e){}},del(k){try{localStorage.removeItem(NS+k)}catch(e){}}};")
assert tj!=js
tj='{\nconst NS=location.search;'+tj[2:-2]+hook+'\n}'
th=open('shell.html',encoding='utf-8').read().replace('<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js"></script>','<script src="fake.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js"></script>').replace('/*JS*/',tj)
assert 'fake.js' in th
th=th.replace("KEXT='.glb'","KEXT='.json'")
open('/tmp/mt/index.html','w',encoding='utf-8').write(th)
