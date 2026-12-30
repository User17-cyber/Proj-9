"""Build santagata-gp.html: v145 base, the old Neon Arcade code cut out, the src modules spliced in after the INT_PLANS registration line."""
import json,pathlib,re
root=pathlib.Path(__file__).resolve().parent.parent
pkg=json.loads((root/"desktop"/"package.json").read_text())
major,minor=(int(x) for x in pkg["version"].split(".")[:2])
version_tag=f"v{major*100+minor}"
s=(root/'santagata-gp.v145.html').read_text()
a=s.index('/* =====================================================================\n   NEON ARCADE: a synthwave games hall.')
b=s.index('/* =====================================================================\n   TUSCAN CANTINA:')
s=s[:a]+s[b:]
# v200, racing (src/race_fix.js holds the two functions). Grid slots are metres behind the line, not track points: six
# points were 6 m on a short circuit and 41 m on a long one, so on some you started inside a rival. The rivals drive on
# when you finish instead of stopping dead (your place is fixed as you cross the line). Rolling back over the line no longer counts as a lap in hand.
for old,new in [("const pidx=track.n-6;","const pidx=Math.floor((track.len+grid[0][1])/track.ds);"),
    ("ai.forEach(r=>r.step(dt,g.started&&!g.done,v,g.idx));","ai.forEach(r=>r.step(dt,g.started,v,g.idx));"),
    ("-(!g.crossed&&g.idx>n/2?n:0);let pos=1;ai.forEach(r=>{if(r.lap*n+r.idx>mine)pos++;r.catchUp=(mine-(r.lap*n+r.idx))*track.ds>90;});g.pos=pos;","-(g.idx>n/2&&(track.open?!g.crossed:(g.prog||0)<n*.25)?n:0),pos=racePlace(g,v);if(!g.done)g.pos=pos;")]:
    assert s.count(old)==1,old[:60]
    s=s.replace(old,new)
a=s.index("ai.forEach(r=>{const dx=v.x-r.mesh.position.x,dz=v.z-r.mesh.position.z,d=Math.hypot(dx,dz);if(d<3.4");b=s.index('/* progress in track points;',a)
s=s[:a]+"ai.forEach(r=>{const q=r.mesh.position,y=r.mesh.rotation.y;if(Math.abs((v.hy||0)-q.y)<2.5)carBump(v,q.x,q.z,y,r.v*Math.sin(y),r.v*Math.cos(y),r.car.dims);});\n    "+s[b:]
old="r.mesh.position.set(r.veh.x,0,r.veh.z);r.mesh.rotation.y=r.veh.yaw;"
assert s.count(old)==1
s=s.replace(old,old+"carBump(v,r.veh.x,r.veh.z,r.veh.yaw,r.veh.vx,r.veh.vz,r.car.dims);")
old='/* ---------- Race logic ---------- */\n'
assert s.count(old)==1
s=s.replace(old,old+(root/'src'/'race_fix.js').read_text())
# the Murcielago SV's body was built facing its own tail lamps, on wheels that face the right way (the wide pair at the back):
# turn the body only, trade the axles' places to stay under the arches, and trade the lamp colours, which were split front from rear
old="const MODEL_FLIP={gemera:true};"
assert s.count(old)==1
s=s.replace(old,"const MODEL_FLIP={gemera:true,murcisv:'body'};")
# models without texture coordinates (uo:-1, scripts/cars/slim.mjs) don't carry a block of zeros for them
old="U=new Int16Array(B,base+p.uo,n*2)"
assert s.count(old)==1
s=s.replace(old,"U=p.uo<0?new Int16Array(n*2):new Int16Array(B,base+p.uo,n*2)")
old="if(MODEL_FLIP[id]){h.parts.forEach("
assert s.count(old)==1
s=s.replace(old,"""if(MODEL_FLIP[id]==='body'){const K={clearglass:'redglass',redglass:'clearglass',light:'red',red:'light'},P=h.pivots,o={FL:'RR',FR:'RL',RL:'FR',RR:'FL'},np={};
    h.parts.forEach(p=>{if(p.group!=='body')return;p.geo.rotateY(Math.PI);p.key=K[p.key]||p.key;});for(const k in P){const q=P[o[k]];np[k]=[-q[0],P[k][1],-q[2]];}h.pivots=np;
  }else if(MODEL_FLIP[id]){h.parts.forEach(""")
# tyre stacks: thousands of tyres, each drawn into every shadow map, so they carry fewer faces
# the road's painted stones, now faint: the scanned asphalt brings real ones
for a,b in [("*38|0},.5)`;\n      else if(r<0.15)","*38|0},.12)`;\n      else if(r<0.15)"),("${108+Math.random()*48|0},.55)`","${108+Math.random()*48|0},.13)`"),("${54+Math.random()*38|0},.5)`","${54+Math.random()*38|0},.13)`"),("`rgba(${v},${v},${v},.55)`;g.fillRect(x,y,sz*size/512*1.5","`rgba(${v},${v},${v},.12)`;g.fillRect(x,y,sz*size/512*1.5")]:
    assert s.count(a)==1,a;s=s.replace(a,b)
old='new THREE.TorusGeometry(.31,.13,6,12)'
assert s.count(old)==1
s=s.replace(old,'new THREE.TorusGeometry(.31,.13,5,9)')
# v200: shaders for a race are built together behind the loading screen (src/warm.js), not one by one on a frozen page
old="function frame(now){requestAnimationFrame(frame);driveResolution(now-last);"
assert s.count(old)==1
s=s.replace(old,(root/'src'/'warm.js').read_text()+"function frame(now){requestAnimationFrame(frame);if(WARM.busy){last=now;return;}driveResolution(now-last);")
# old props at the houses that a photoscan stands in for (rx_scan.js)
for a,b in [("[[6.6,2.6,0x1e4f8a],[5.9,3.3,0xd8781e]].forEach(([x,z,c])=>gCyl(.32,.32,.9,M({color:c,roughness:.5,metalness:.5}),x,.45,z));","[[6.6,2.6,0x1e4f8a],[5.9,3.3,0xd8781e]].forEach(([x,z,c],i)=>rxStead([gCyl(.32,.32,.9,M({color:c,roughness:.5,metalness:.5}),x,.45,z)],i?'barrel_01':'barrel_03',{x,z,ry:2-i}));"),
  ("t.position.set(-6.5,.16+i*.3,3.2);world.add(t);}","t.position.set(-6.5,.16+i*.3,3.2);world.add(t);rxStead([t],'old_tyre',{x:-6.5,y:i*.215,z:3.2,ry:i,s:1.15});}"),
  ("[[0,0],[.3,.25]].forEach(([a,b],i)=>gBox(.55,.45,.55,M({color:0xa88a5a,roughness:.9}),6.05+a,.38+i*.45,5.1+b));","[[0,0],[.3,.25]].forEach(([a,b],i)=>rxStead([gBox(.55,.45,.55,M({color:0xa88a5a,roughness:.9}),6.05+a,.38+i*.45,5.1+b)],'cardboard_box_01',{x:5.93+i*.55,y:.155,z:5.05+b,ry:i*.35}));"),
  ("r.rotation.x=PI/2;r.position.y=y;g.add(r);});};\n  for(let k=0;k<7;k++){const z=-7.8+k*.95;barrel(","r.rotation.x=PI/2;r.position.y=y;g.add(r);});rxStead(g.children.slice(),'wine_barrel_01',{y:-.52,s:1.19,ry:x*9+z*7},g);};\n  for(let k=0;k<7;k++){const z=-7.8+k*.95;barrel(")]:
    assert s.count(a)==1,(s.count(a),a[:60]);s=s.replace(a,b)
# the loft stands on a city street now, not a crag
old="blurb:'Brick with steel factory windows, a painted sign, a water tower on the roof, the hill it stands on above the city.'"
assert s.count(old)==1
s=s.replace(old,"blurb:'Brick with arched steel factory windows, a painted sign and a water tower on the roof, down by the harbor.'")
# the newer cars: their model files, and their entries after the v128 supercars
old="gemera:'models/gemera.js'};"
assert s.count(old)==1
s=s.replace(old,"gemera:'models/gemera.js',\n  "+','.join(f"{k}:'models/{k}.js'" for k in ['f550','testarossa','miura','reventon','veyron','centenario','gt40','nevera','amgone','mini68','svj','civic','gle63','murcisv','m3e46','quattro','m3e30','amggt','p930','r8','sl300'])+"};")
old='const MPH=2.23694, G=9.81'
assert s.count(old)==1
s=s.replace(old,(root/'src'/'newcars.js').read_text()+old)
# a body whose look is all in one baked texture (the Roadster): the paint takes that texture as its map, so the chosen colour tints it (glTF UVs, so no flipY)
old='const MM={paint,coloured:'
assert s.count(old)==1
s=s.replace(old,'const MM={paint:T.tint?Object.assign(paint.clone(),{map:(T.tint.flipY=false,T.tint)}):paint,coloured:')
# a two-speed car spread its ratios 0.19..1 like a seven-speed one: past redline in first it landed under the downshift point in second and hunted between them at ~48 mph (Nevera, Roadster)
old='car.ratios.push(0.19*Math.pow(1/0.19,i/(n-1)))'
assert s.count(old)==1
s=s.replace(old,'car.ratios.push((n<3?.4:.19)*Math.pow(1/(n<3?.4:.19),i/(n-1)))')
# fit60: the launch the tyre fit aims at, when the car on the road comes out slower than the 1-D sim (only past ~2 s does it match; the Roadster needs 0.6 in the sim for 0.8 on the road)
old='if(sim(m)>car.zero60)'
assert s.count(old)==1
s=s.replace(old,'if(sim(m)>(car.fit60||car.zero60))')
# free roam's city colliders were endless columns (no height given), which a flying car hit in mid-air above the roofs; each now stops at its building's top
for old,new in [("{rnd:R,shop:true});frColBox(x0,z0,x1,z1);","{rnd:R,shop:true});frColBox(x0,z0,x1,z1,-2,H0+1);"),
    ("big:h>120});frColBox(mx-hw,mz-hd,mx+hw,mz+hd);","big:h>120});frColBox(mx-hw,mz-hd,mx+hw,mz+hd,-2,h+4);"),
    ("frColBox(p0,q0,p1,q1);tops.push({P:frRect(p0,q0,p1,q1),h,","frColBox(p0,q0,p1,q1,-2,h+4);tops.push({P:frRect(p0,q0,p1,q1),h,"),
    ("tileCol:tint(0xffffff,.2)});frColBox(p0,q0,p1,q1);}","tileCol:tint(0xffffff,.2)});frColBox(p0,q0,p1,q1,-2,h+4);}"),
    ("frColBox(cx-34,cz-24,cx+33,cz+24);frColBox(cx+22,cz+17,cx+31,cz+26);","frColBox(cx-34,cz-24,cx+33,cz+24,-2,60);frColBox(cx+22,cz+17,cx+31,cz+26,-2,71);"),
    ("frColBox(cx-23,cz-23,cx+23,cz+23);frColBox(B.x0+4,B.z0+4,B.x1-4,B.z1-4);FR.bigs","frColBox(cx-23,cz-23,cx+23,cz+23,-2,382);frColBox(B.x0+4,B.z0+4,B.x1-4,B.z1-4,-2,13);FR.bigs"),
    ("frColBox(bx-8,1385,bx+8,1415);","frColBox(bx-8,1385,bx+8,1415,-2,gy(bx,1400)+6);")]:
    assert s.count(old)==1,old
    s=s.replace(old,new)
# imported models looked wrinkled: the converter shrinks a model 5-15x but each surviving vertex keeps the normal it had on the dense original, which no longer matches the coarser faces it shades. The loader now rebuilds normals from the faces as loaded.
old='function loadModel(id){'
assert s.count(old)==1
s=s.replace(old,"""/* Normals from the faces as they are, not as they were before the importer thinned the mesh: each
   vertex averages the faces round its position (UV-seam copies included) that lie within 45 degrees
   of its own stored normal, so hard edges stay hard. A face takes its side from the stored normals,
   so a part with mixed winding cannot cancel itself to black. Positions match in 0.25 mm cells,
   a numeric key that is exact to 8 m from the car's centre. */
function smoothNormals(g){const P=g.attributes.position.array,N=g.attributes.normal.array,I=g.index.array,n=P.length/3;
  const canon=new Int32Array(n),seen=new Map();for(let i=0;i<n;i++){const k=(Math.round(P[i*3]*4e3)+32768)*4294967296+(Math.round(P[i*3+1]*4e3)+32768)*65536+(Math.round(P[i*3+2]*4e3)+32768);let c=seen.get(k);if(c===undefined){c=seen.size;seen.set(k,c);}canon[i]=c;}
  const T=I.length/3,F=new Float32Array(T*3),cnt=new Int32Array(seen.size+1);for(let t=0;t<T;t++)cnt[canon[I[t*3]]+1]++,cnt[canon[I[t*3+1]]+1]++,cnt[canon[I[t*3+2]]+1]++;
  for(let c=0;c<seen.size;c++)cnt[c+1]+=cnt[c];const at=cnt.slice(),list=new Int32Array(T*3);
  for(let t=0;t<T;t++){const a=I[t*3]*3,b=I[t*3+1]*3,d=I[t*3+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[d]-P[a],vy=P[d+1]-P[a+1],vz=P[d+2]-P[a+2];
    let fx=uy*vz-uz*vy,fy=uz*vx-ux*vz,fz=ux*vy-uy*vx;if(fx*(N[a]+N[b]+N[d])+fy*(N[a+1]+N[b+1]+N[d+1])+fz*(N[a+2]+N[b+2]+N[d+2])<0){fx=-fx;fy=-fy;fz=-fz;}
    F[t*3]=fx;F[t*3+1]=fy;F[t*3+2]=fz;for(let k=0;k<3;k++)list[at[canon[I[t*3+k]]]++]=t;}
  const out=new Float32Array(N.length),cs=Math.cos(Math.PI/4);
  for(let i=0;i<n;i++){const rx=N[i*3],ry=N[i*3+1],rz=N[i*3+2],rl=Math.hypot(rx,ry,rz)||1,c=canon[i];let sx=0,sy=0,sz=0;
    for(let j=cnt[c];j<cnt[c+1];j++){const t=list[j],fx=F[t*3],fy=F[t*3+1],fz=F[t*3+2],fl=Math.hypot(fx,fy,fz);if(fl>0&&(fx*rx+fy*ry+fz*rz)/(fl*rl)>=cs){sx+=fx;sy+=fy;sz+=fz;}}
    const l=Math.hypot(sx,sy,sz);if(l>0){out[i*3]=sx/l;out[i*3+1]=sy/l;out[i*3+2]=sz/l;}else{out[i*3]=rx/rl;out[i*3+1]=ry/rl;out[i*3+2]=rz/rl;}}
  N.set(out);}
function loadModel(id){""")
old='  fixWinding(h);\n  const tl=new THREE.TextureLoader();'
assert s.count(old)==1
# a part the importer kept whole (kn, from --keep) has its authored normals, which beat ones rebuilt from its uneven triangles (the GLE's panels rippled)
s=s.replace(old,'  fixWinding(h);h.parts.forEach(p=>{if(!p.kn)smoothNormals(p.geo);});\n  const tl=new THREE.TextureLoader();')
# free roam: trees on the road. The avenue's centre trees were planted where its median is left out (line 6 by blocks 6-7), and the roadside cypresses never checked for a crossing road
old="if(avenue)for(let t=a+12;t<b-10;t+=14){const [x,z]=P(t,0);"
assert s.count(old)==1
s=s.replace(old,"if(avenue&&!((ns?i:j)===6&&(ns?j:i)>=6&&(ns?j:i)<=7))for(let t=a+12;t<b-10;t+=14){const [x,z]=P(t,0);")
old="if(!dry(x,z,y)||!frFree(x,z,1))return;tree('cypress'"
assert s.count(old)==1
s=s.replace(old,"if(!dry(x,z,y)||!frFree(x,z,1)||E(x,z)<3)return;tree('cypress'")
# licensing: each credit links to its model's Sketchfab page (CC BY 4.0 asks for a link to the source), the licences are links, and a model taken down by its author says so
old="const src=c.credit?esc(c.credit):c.model?"
assert s.count(old)==1
s=s.replace(old,"const lk=(u,t)=>`<a href=\"${u}\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--accent2)\">${t}</a>`,srcs=[].concat(c.src||[]),src=c.credit?esc(c.credit)+(srcs.length?' · '+srcs.map((u,i)=>lk('https://sketchfab.com/3d-models/'+u,srcs.length>1?'source '+(i+1):'source')).join(' · '):c.gone?' · no longer online':''):c.model?")
old="CC BY 4.0: creativecommons.org/licenses/by/4.0."
assert s.count(old)==1
s=s.replace(old,"Licences: <a href=\"https://creativecommons.org/licenses/by/4.0/\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--accent2)\">CC BY 4.0</a> · <a href=\"https://creativecommons.org/licenses/by-nc/4.0/\" target=\"_blank\" rel=\"noopener\" style=\"color:var(--accent2)\">CC BY-NC 4.0</a>.")
# the launch fit gave up at 20 s, so a car slower than that to 60 (2CV, 126p) fitted nonsense grip
old="while(u<26.82&&t<20)"
assert s.count(old)==1
s=s.replace(old,"while(u<26.82&&t<60)")
# the Aventador model was a game rip; nothing uses it now, so it is no longer loaded
old="aventador:'models/aventador.js',"
assert s.count(old)==1
s=s.replace(old,'')
# a flying car may cross the sea above the water; driving into it still stops at the shore
old='if(G1.water-G1.y>.75&&!(G1.road)){blocked=1;}'
assert s.count(old)==1
s=s.replace(old,'if(G1.water-G1.y>.75&&!(G1.road)&&!(v.fly&&v.y>G1.water+.3)){blocked=1;}')
# v162: a new career starts in the Civic Type R with $5,000 (was the free Huracan EVO and $30,000); a reset hands back the Civic and its marker
for old,new in [("/* A new save starts with the Huracán EVO (the only car without a price) and $30,000. */\nconst START_MONEY=30000;","/* A new save starts with the Civic Type R (the only road car without a price) and $5,000. */\nconst START_MONEY=5000;"),
    ("econ.money=START_MONEY;econ.owned={};econ.equip={};econ.cars={};","econ.money=START_MONEY;econ.owned={};econ.equip={};econ.cars={'m3-e30':1};store.set('starterE30',1);"),
    ("selectCar(Math.max(0,CARS.findIndex(c=>c.id==='huracan-evo')));","selectCar(Math.max(0,CARS.findIndex(c=>c.id===(econ.cars['civic-type-r']?'civic-type-r':'m3-e30'))));"),
    # performance parts were never priced below half a $300K car's, so Stage 1 on a $7,000 Lada cost $6,000; they now follow the car's price all the way down (a starter with no price uses its value new), rounded to $50 under $2,000 and $100 under $5,000
    ("const perfScale=c=>clamp((c.cost||150000)/300000,.5,6);\nfunction partPrice(o,c){return o.scale&&o.p?Math.round(o.p*perfScale(c)/500)*500:o.p;}",
     "const perfScale=c=>clamp((c.cost||c.value||150000)/300000,.02,6);\nfunction partPrice(o,c){if(!(o.scale&&o.p))return o.p;const v=o.p*perfScale(c),st=v<2000?50:v<5000?100:500;return Math.max(st,Math.round(v/st)*st);}")]:
    assert s.count(old)==1,old
    s=s.replace(old,new)
# v166: save slots. The active slot (localStorage 'sgpslot:active') picks the storage prefix before anything is read: the main save keeps 'sgp:', a slot uses 'sgp~<id>:' and its own IndexedDB key, and initAccount never syncs a slot to the account
old="const LS=(()=>{"
assert s.count(old)==1
s=s.replace(old,"const SLOT=(()=>{try{const v=localStorage.getItem('sgpslot:active')||'';return /^[a-z0-9]{1,12}$/.test(v)?v:'';}catch(e){return '';}})(),SP=SLOT?'sgp~'+SLOT+':':'sgp:',IDB_SAVE=SLOT?'save~'+SLOT:'save';\n"+old,1)
for old,new in [("if(k&&k.startsWith('sgp:'))mem.set(k,","if(k&&k.startsWith(SP))mem.set(k,"),
    ("get(k,d){const v=LS.get('sgp:'+k);","get(k,d){const v=LS.get(SP+k);"),
    ("set(k,v){LS.set('sgp:'+k,JSON.stringify(v));","set(k,v){LS.set(SP+k,JSON.stringify(v));"),
    ("return LS.keys().filter(k=>k.startsWith('sgp:')&&k!=='sgp:savedAt'&&k!=='sgp:__probe');","return LS.keys().filter(k=>k.startsWith(SP)&&k!==SP+'savedAt'&&k!=='sgp:__probe');"),
    ("function localAt(){return Number(LS.get('sgp:savedAt'))||0;}","function localAt(){return Number(LS.get(SP+'savedAt'))||0;}"),
    ("lsKeys().forEach(k=>{data[k.slice(4)]=LS.get(k);});","lsKeys().forEach(k=>{data[k.slice(SP.length)]=LS.get(k);});"),
    ("if(SETTING_KEYS[k]||!acct.settled)return;LS.set('sgp:savedAt',","if(SETTING_KEYS[k]||!acct.settled)return;LS.set(SP+'savedAt',"),
    ("if(!localAt())LS.set('sgp:savedAt',","if(!localAt())LS.set(SP+'savedAt',"),
    ("!BOOT_KEYS.has('sgp:'+k)","!BOOT_KEYS.has(SP+k)"),
    ("{if(LS.get('sgp:'+k)!==v)LS.set('sgp:'+k,v);}","{if(LS.get(SP+k)!==v)LS.set(SP+k,v);}"),
    ("if(typeof v==='string')LS.set('sgp:'+k,v);});\n  LS.set('sgp:savedAt',","if(typeof v==='string')LS.set(SP+k,v);});\n  LS.set(SP+'savedAt',"),
    ("if(!e.key||!e.key.startsWith('sgp:'))return;LS.sync(e.key,e.newValue);\n  if(e.key==='sgp:savedAt')","if(!e.key||!e.key.startsWith(SP))return;LS.sync(e.key,e.newValue);\n  if(e.key===SP+'savedAt')"),
    ("LS.keys().filter(k=>k.startsWith('sgp:')).forEach(k=>LS.remove(k));","LS.keys().filter(k=>k.startsWith(SP)).forEach(k=>LS.remove(k));"),
    ("await idbSet('save',{at:s.at","await idbSet(IDB_SAVE,{at:s.at"),
    ("const s=await idbGet('save');","const s=await idbGet(IDB_SAVE);"),
    ("    if(!window.claude||typeof claude.use!=='function'){acct.status='local';return;}","    if(SLOT){acct.status='slot';return;}   // a test save never meets the account\n    if(!window.claude||typeof claude.use!=='function'){acct.status='local';return;}"),
    ("local:['Saved in this browser only.","slot:['Test save: kept in this browser only and never synced to your Claude account. Switch saves in Settings.',''],\n    local:['Saved in this browser only."),
    ('<div id="setRows"></div>','<div id="setRows"></div>\n    <div class="bk" id="slotRows" style="margin-top:14px"></div>')]:
    assert s.count(old)==1,old
    s=s.replace(old,new)
# v170: a car with `variant` builds from its model reshaped (variants.js)
old="const h=loadModel(car.model),g=new THREE.Group()"
assert s.count(old)==1
s=s.replace(old,"const h=loadModel(car.variant?car.model+'|'+car.variant:car.model),g=new THREE.Group()")
# v171: progressive steering for very grippy cars. The lock a car may use at speed grows with its grip (and its lock factor), and the wheel mapped onto it linearly, so a Jesko - more so tuned - turned twice as hard as a Chiron for the same small input and was twitchy. Past a reference grip (grip x lateral x lock = 5, about a Chiron's), the first part of the wheel's travel steers as that reference car would and the rest of the lock comes in towards full input on a cubic: small corrections stay calm, full lock still reaches everything the car can do.
old="const delta=this.steer*dmax+this.steerBias;this.delta=delta;"
assert s.count(old)==1
s=s.replace(old,"const dRef=Math.min(0.88,speedLock,wb*(5*this.surface*(this.ice||1)*G*PHYS.gripLockK)/Math.max(u*u,1)+0.1),sk=u>0&&dmax>dRef?dRef/dmax:1,sIn=this.steer;\n    const delta=dmax*(sk*sIn+(1-sk)*sIn*sIn*sIn)+this.steerBias;this.delta=delta;")
# v171: a ceiling on sideways tyre grip. At speed a car turns as hard as its tyres can push sideways (yaw = lateral g / speed), so a fully tuned Jesko (slicks, stripped) cornered at ~9.6 g at 150 mph and rotated faster than a keyboard can hold; a Chiron does 5.6 g. Sideways grip (tyre friction x lateral bonus) now stops at 6.6, about a stock Jesko Absolut's (6.55); ordinary cars sit far below it and keep their full tyre upgrades. Grip for accelerating and braking is untouched, and downforce still adds cornering grip at speed on top of the ceiling.
for old,new in [("const gripLock=wb*(c.mu*this.surface*(this.ice||1)*G*LAT*PHYS.gripLockK)/Math.max(u*u,1)+0.1;","const latCap=6.6,steerML=Math.min(c.mu*LAT,latCap),gripLock=wb*(steerML*this.surface*(this.ice||1)*G*PHYS.gripLockK)/Math.max(u*u,1)+0.1;"),
    ("const capF=Math.sqrt(Math.max(0,(mu*LAT*Fzf)**2-Fxf**2)),capR=Math.sqrt(Math.max(0,(mu*LAT*Fzr*rearL)**2-Fxr**2));","const ML=Math.min(mu*LAT,latCap*this.surface*(this.ice||1)*this.gripDmg),capF=Math.sqrt(Math.max(0,(ML*Fzf)**2-Fxf**2)),capR=Math.sqrt(Math.max(0,(ML*Fzr*rearL)**2-Fxr**2));"),
    ("wLim=mu*LAT*G/Math.max(spd,3);","wLim=ML*G/Math.max(spd,3);")]:
    assert s.count(old)==1,old
    s=s.replace(old,new)
# v172: every race description states its distance in km. A circuit's length used to be known only once it had been
# built and raced, so most tracks showed none; now each is measured at load (trackGeom, no scenery) and the blurb
# gives the lap and the whole race. Drags state theirs in km as well.
for old,new in [("blurb=`${T.km?T.km.toFixed(1)+' km · ':''}${T.laps||3} laps. ${T.blurb||''}`;","blurb=`${T.km?`${T.laps||3} laps of ${T.km.toFixed(1)} km (${(T.km*(T.laps||3)).toFixed(1)} km)`:`${T.laps||3} laps`}. ${T.blurb||''}`;"),
    ("blurb=D.blurb||`${Math.round(D.d)} m from a standing start against one rival.`;","blurb=`${(D.d/1000).toFixed(2)} km. `+(D.blurb||`${Math.round(D.d)} m from a standing start against one rival.`);")]:
    assert s.count(old)==1,old
    s=s.replace(old,new)
# v173: leaving a circuit or drag race early pays nothing. Money won mid-race (overtakes, laps led, drifts, speed traps,
# gold bulls, medals) is held until the results screen and paid there; quitting or restarting drops it, and the
# medals and gold bulls picked up in that race are put back so they can be won again.
for old,new in [("function award(amount,why){if(amount<=0)return;",
     "function award(amount,why){if(amount<=0)return;if(raceHolds()){game.held=(game.held||0)+Math.round(amount);cashPop(amount,why);return;}"),
    ("saveEcon();refreshMoney();\n  const el=$('#cash');if(el){el.textContent='+'+fmtMoney(amount)",
     "saveEcon();refreshMoney();cashPop(amount,why);}\nfunction raceHolds(){return !!(game&&(game.mode==='track'||game.mode==='drag')&&!game.resultShown&&!game.paying);}\n"
     "function forfeitRace(){if(!raceHolds())return;const s=game.snap;if(s){career.medals=s.m;career.tokens=s.t;saveCareer();}game.held=0;}\n"
     "function cashPop(amount,why){\n  const el=$('#cash');if(el){el.textContent='+'+fmtMoney(amount)"),
    ("function payRow(p){\n  award(p.total,'');",
     "function payRow(p){\n  const h=game&&game.held||0;if(h){game.held=0;p.lines.unshift(['During the race',h]);p.total+=h;}\n  if(game)game.paying=true;award(p.total,'');if(game)game.paying=false;"),
    ("bestET:store.get(bestKey(),null)};",
     "bestET:store.get(bestKey(),null),held:0,snap:JSON.parse(JSON.stringify({m:career.medals||{},t:career.tokens||{}}))};"),
    ("function toGarage(){setLook(false);","function toGarage(){forfeitRace();setLook(false);"),
    ("$('#restartBtn').onclick=()=>{startRace();};","$('#restartBtn').onclick=()=>{forfeitRace();startRace();};")]:
    assert s.count(old)==1,old
    s=s.replace(old,new)
# v175: src/metro.js adds the Sopraelevata, an Autostrada on a viaduct over a whole city.
# v174: the Autostrada changes every 4.8 km (src/autoreg*.js). A block of motorway can now be built for a region:
# its scenery (R.scene, falling back to the road's theme), its own seed, whether it has a tunnel, and whatever the
# region adds (auSceneHook). The road's theme still decides the furniture: the median, the other carriageway.
for old,new in [("function auBlock(R,gi,night){const g=new THREE.Group(),W=WALL.infinite,th=R.theme,","function auBlock(R,gi,night){const g=new THREE.Group(),W=WALL.infinite,th=R.theme,sk=R.scene||R.theme,"),
    ("let seed=31+gi*977+th.length*13;","let seed=31+gi*977+th.length*13+(R.seed||0)*7919;"),
    ("if(th==='forest'){const fh=[],rf=[],cy=[];","if(sk==='forest'){const fh=[],rf=[],cy=[];"),
    ("else if(th==='coast'){const pt=[],pc=[],cl=[];","else if(sk==='coast'){const pt=[],pc=[],cl=[];"),
    ("else if(th==='alpine'){const tr=[],sb=[],ch=[];","else if(sk==='alpine'){const tr=[],sb=[],ch=[];"),
    ("else if(th==='city'){const win=tdTex('dwin'","else if(sk==='city'){const win=tdTex('dwin'"),
    ("else if(th==='desert'){const me=[],ca=[],rk=[];","else if(sk==='desert'){const me=[],ca=[],rk=[];"),
    ("else if(th==='synth'){for(let z=60;z<AU_BL;z+=160)","else if(sk==='synth'){for(let z=60;z<AU_BL;z+=160)"),
    ("if(gi===2&&(th==='alpine'||th==='coast')){","if(gi===2&&(R.tunnel!=null?R.tunnel:(th==='alpine'||th==='coast'))){"),
    ("\n  return g;}\n\n/* ---- the far scenery that moves with you","\n  if(typeof auSceneHook==='function')auSceneHook(g,R,gi,night,rnd);\n  return g;}\n\n/* ---- the far scenery that moves with you")]:
    assert s.count(old)==1,old
    s=s.replace(old,new)
# v179: src/fr_play.js adds free-roam activities (speed traps, sprints, gold tokens, big air, drift, near misses);
#       variants.js gives the AMG ONE a WING_BOX so a fitted wing replaces its own.
# v176: open-country tracks (src/open_*.js). A circuit with `open` is raced across a heightfield with no walls: its own
# physics step (olStep: the land's grip, drag and air, the things standing on it), its own lap by checkpoint arches
# (olLaps), and no nearestIdx/wallClamp. The ground's drag and rolling resistance come from the surface when one is
# set (sDrag/sRoll), instead of the off-track penalty, and drifting pays less where the land makes sliding easy.
# With no walls, the clean-race double is for hitting nothing: no tree, rock or bank (olCollide flags those as scrapes).
for old,new in [("if(!g.everScraped&&total>0){lines.push(['No wall contact · ×2',total]);","if(!g.everScraped&&total>0){lines.push([track.open?'Nothing hit · ×2':'No wall contact · ×2',total]);"),
    ("pill('No wall contact','×2 total','bonus')","pill(T.open?'Nothing hit':'No wall contact','×2 total','bonus')"),
("  if(g.mode==='track'){g.idx=nearestIdx(v.x,v.z,g.idx);const lat=Math.abs(lateralOffset(v.x,v.z,g.idx));","  if(g.mode==='track'&&track.open){}else if(g.mode==='track'){g.idx=nearestIdx(v.x,v.z,g.idx);const lat=Math.abs(lateralOffset(v.x,v.z,g.idx));"),
    ("  const sub=3;for(let i=0;i<sub;i++)v.step(dt/sub);\n  if(g.mode==='track'){g.idx=nearestIdx(v.x,v.z,g.idx);const r=track.right[g.idx]","  const sub=3;if(g.mode==='track'&&track.open)olStep(v,g,dt,sub);else for(let i=0;i<sub;i++)v.step(dt/sub);\n  if(g.mode==='track'&&track.open){}else if(g.mode==='track'){g.idx=nearestIdx(v.x,v.z,g.idx);const r=track.right[g.idx]"),
    ("    g.prog=(g.prog||0)+((g.idx-g.lastIdx+n*1.5)%n)-n/2;","    if(track.open)olLaps(g,v,dt);else{g.prog=(g.prog||0)+((g.idx-g.lastIdx+n*1.5)%n)-n/2;"),
    ("        g.lap++;g.lapStart=g.t;if(g.lap>g.laps&&!g.done){g.done=true;finishTrack();}}}\n    g.lastIdx=g.idx;","        g.lap++;g.lapStart=g.t;if(g.lap>g.laps&&!g.done){g.done=true;finishTrack();}}}}\n    g.lastIdx=g.idx;"),
    ("drag=0.5*RHO*c.cda*this.dragDmg*spd*(this.surface<1?2.2:1),roll=0.012*m*G*(this.surface<1?3:1);","drag=0.5*RHO*c.cda*this.dragDmg*spd*(this.sDrag||(this.surface<1?2.2:1)),roll=0.012*m*G*(this.sRoll||(this.surface<1?3:1));"),
    ("if(p>40)award(Math.min(15000,Math.round(p*8/50)*50),`drift ${Math.round(p)} pts`);","if(p>40)award(Math.min(15000,Math.round(p*8*(T.open?T.open.O.drift||.5:1)/50)*50),`drift ${Math.round(p)} pts`);")]:
    assert s.count(old)==1,old
    s=s.replace(old,new)
# Pulling away on full lock: below about 4 m/s the car's sideways speed and yaw already follow the steered path
# (the kinematic blend), but the push-back from the front tyres scrubbing sideways did not. From a standstill the
# slip angle came out as the whole lock, so on most cars the scrub outweighed the drive and the car sat still with
# the wheel turned - after hitting a tree on an open track, turning away and accelerating did nothing. It now fades
# in over the same speed range.
old="const Fx=Fxf*cd-Fyf*sd*PHYS.scrub+Fxr-drag*u"
assert s.count(old)==1
s=s.replace(old,"const Fx=Fxf*cd-Fyf*sd*PHYS.scrub*Math.min(1,ua/4)+Fxr-drag*u")
# Loading the cars: all 37 model files (~92 MB) were fetched at once and the game waited for every one. On the live
# host one stalled request held the loading screen forever, and a failed one left that car as the plain built-in body.
# Now at most 4 load at a time, each gets 60 s and two retries, and the game opens once the starting car is in; the
# rest finish in the background and the showroom car is rebuilt when its own model arrives.
old="""function loadScript(src){return new Promise((res,rej)=>{const t=document.createElement('script');t.src=src;t.onload=res;t.onerror=()=>rej(new Error(src));document.head.appendChild(t);});}
async function loadModels(){
  const ids=Object.keys(MODEL_FILES);let done=0;const el=$('#loadMsg');
  const tick=()=>{if(el)el.textContent=`Loading cars · ${done}/${ids.length}`;};tick();
  await Promise.all(ids.map(id=>loadScript(MODEL_FILES[id]).catch(e=>console.warn('model failed to load',e)).then(()=>{done++;tick();})));
}"""
assert s.count(old)==1
s=s.replace(old,"""function loadScript(src,ms){return new Promise((res,rej)=>{const t=document.createElement('script');let to=0;
  const end=ok=>{clearTimeout(to);t.onload=t.onerror=null;if(ok)res();else{t.remove();rej(new Error(src));}};
  t.src=src;t.onload=()=>end(true);t.onerror=()=>end(false);if(ms)to=setTimeout(()=>end(false),ms);document.head.appendChild(t);});}
async function loadModelFile(id){const src=MODEL_FILES[id];
  for(let a=0;a<3;a++){if(typeof MODELS!=='undefined'&&MODELS[id])return;
    try{await loadScript(a?src+(src.includes('?')?'&':'?')+'r='+a:src,180000);return;}catch(e){await new Promise(r=>setTimeout(r,1500*(a+1)));}}
  console.warn('model failed to load',src);}
function loadModels(){
  const ids=Object.keys(MODEL_FILES),first=(CARS.find(c=>c.id===(econ.cars['civic-type-r']?'civic-type-r':'m3-e30'))||{}).model;let done=0;const el=$('#loadMsg');
  const tick=()=>{if(el)el.textContent=`Loading cars · ${done}/${ids.length}`;};tick();
  const queue=ids.slice().sort((a,b)=>(b===first)-(a===first));
  const after=id=>{done++;tick();if(!window.sgpOpen||state.screen!=='garage')return;const c=CARS[state.carIdx];if(c&&c.model===id&&typeof MODELS!=='undefined'&&MODELS[id])showcase();};
  const worker=async()=>{while(queue.length){const id=queue.shift();await loadModelFile(id);after(id);}};
  const all=Promise.all([0,1,2,3].map(worker));
  if(!first||!MODEL_FILES[first])return all;
  return new Promise(res=>{const t=setTimeout(res,20000);(function wait(){if(typeof MODELS!=='undefined'&&MODELS[first]){clearTimeout(t);res();}else if(done<ids.length)setTimeout(wait,100);else{clearTimeout(t);res();}})();});
}""")
# v183: P pauses and resumes a race as well as Esc; v184: G on the pause screen goes back to the garage
for old,new in [("else if(state.screen==='race')togglePause();else if(state.screen==='pause')togglePause();}","else if(state.screen==='race')togglePause();else if(state.screen==='pause')togglePause();}\n  if(e.code==='KeyP'&&(state.screen==='race'||state.screen==='pause'))togglePause();else if(e.code==='KeyG'&&state.screen==='pause')toGarage();"),
    ("<kbd>Esc</kbd> pause</span>","<kbd>Esc</kbd><kbd>P</kbd> pause</span>"),
    ("Engine idling. Esc resumes.","Engine idling. Esc or P resumes, G goes to the garage.")]:
    assert s.count(old)==1
    s=s.replace(old,new)
# v185: Cinematic graphics (src/hd_*.js). The loader reads 16-bit normals (HD models), every part's normals go through
# carNormals (angle-weighted, then smoothed within 24 degrees), the player's car uses its HD model once one has loaded,
# and every Ultra check also holds on Cinematic, which sits above Ultra in the Graphics setting.
for old,new in [("N=new Int8Array(B,base+p.no,n*3)","N=p.n16?new Int16Array(B,base+p.no,n*3):new Int8Array(B,base+p.no,n*3)"),
    ("for(let i=0;i<n*3;i++)nor[i]=N[i]/127;","for(let i=0;i<n*3;i++)nor[i]=N[i]/(p.n16?32767:127);"),
    ("fixWinding(h);h.parts.forEach(p=>{if(!p.kn)smoothNormals(p.geo);});","fixWinding(h);h.parts.forEach(p=>carNormals(p));"),
    ("const h=loadModel(car.variant?car.model+'|'+car.variant:car.model)","const h=loadModel(hdModelId(car,withLights))"),
    ("['Graphics',()=>({ultra:'Ultra',high:'High',medium:'Medium',low:'Low'})[state.gfx],()=>{applyGfx({ultra:'high',high:'medium',medium:'low',low:'ultra'}[state.gfx]);}]",
     "['Graphics',()=>({cinematic:'Cinematic',ultra:'Ultra',high:'High',medium:'Medium',low:'Low'})[state.gfx],()=>{applyGfx({cinematic:'ultra',ultra:'high',high:'medium',medium:'low',low:'cinematic'}[state.gfx]);}]")]:
    assert s.count(old)==1,old[:60]
    s=s.replace(old,new)
assert s.count("state.gfx==='ultra'")==4
s=s.replace("state.gfx==='ultra'","(state.gfx==='ultra'||state.gfx==='cinematic')")
old="loadModels().then(()=>{refreshMoney();"
assert s.count(old)==1
s=s.replace(old,"loadModels().then(()=>{window.sgpOpen=true;refreshMoney();")
mark='Object.keys(INT_PLANS).forEach(b=>intRegister(b,INT_PLANS[b]));\n'
assert s.count(mark)==1
mods=''.join((root/'src'/f).read_text().rstrip('\n')+'\n' for f in ['estates.js','azur.js','azur_rear.js','azur_luxe.js','carport_plus.js','hangar.js','contracts.js','int_themes.js','estates_tail.js','rocket.js','slots.js','rivals.js','variants.js','autoreg_scenes.js','autoreg_fx.js','autoreg.js','metro.js','open_core.js','open_props.js','open_tracks.js','fr_play.js','hd_cars.js','hd_env.js','hd_post.js','hd_world.js','car_lights.js','zfix.js','ext_more.js','props_ui.js','instancing.js','rx_light.js','rx_surface.js','rx_paint.js','rx_scan.js','rx_cars.js','ui_theme.js','ui_garage.js','ui_garage_dom.js','ui_race.js','ui_race_css.js','rh_core.js','rh_scene.js','rh_water.js','rh_green.js','rh_furniture.js','rh_build.js','rh_place.js','fx_look.js','fx_sky.js','fx_fog.js','fx_puffs.js','fx_blur.js','car_glass.js','gfx_confirm.js'])
s=s.replace(mark,mark+mods+"TRACKS.forEach(t=>{if(!t.km)try{t.km=trackGeom(t).len/1000;}catch(e){}});renderTracks();\n")
# v203: motion blur can be switched off
old="    ['Sound',()=>state.muted?'Off':'On',"
assert s.count(old)==1
s=s.replace(old,"    ['Motion blur',()=>!FXM.on?'Off':['high','ultra','cinematic'].includes(state.gfx)?'On':'On (High and up)',()=>{FXM.on=!FXM.on;store.set('mblur',FXM.on);fxmTick(0);}],\n"+old)
# v198: the menus speak in sentence case and upright type, and the accent follows the car's paint (src/ui_*.js)
s=s.replace('text-transform:uppercase','text-transform:none').replace('font-style:italic','font-style:normal').replace('rgba(255,106,19,','rgba(var(--acc),').replace('#120800','var(--ink)')
s=re.sub(r'letter-spacing:\.\d+em','letter-spacing:0',s)
for old,new in [("g.fillStyle='#ff6a13';g.fill();g.strokeStyle='#fff'","g.fillStyle=UI.liv;g.fill();g.strokeStyle='#fff'"),("Use the save file below instead","Use the save file instead")]:
    assert s.count(old)==1,old[:60]
    s=s.replace(old,new)
# v201, startup: the garage's shaders are built together behind the loading screen (warmGarage, src/warm.js)
for old,new in [("requestAnimationFrame(frame);renderSaveState();tplStipends();});","requestAnimationFrame(frame);renderSaveState();tplStipends();warmGarage();});"),
    ("if(state.screen==='garage'&&$('#loading').hidden){renderCarList();selectCar(state.carIdx);","if(state.screen==='garage'&&($('#loading').hidden||WARM.busy)){renderCarList();selectCar(state.carIdx);"),
    # races: a rival brakes for a slower car in its path from as far off as its brakes need (it looked 90 m ahead at most, and planned a
    # stop its brakes could not make), and does not move across into a car beside it
    ("const range=clamp((this.v-o.v)*1.8+14,16,90);if(o.gap<1||o.gap>range)return;",
     "const ov=Math.max(0,o.v),B=.8*aiBrake(c,this.v,this.f),range=o.range=Math.max(clamp((this.v-o.v)*1.8+14,16,90),Math.min(180,(this.v*this.v-ov*ov)/(2*B)+14));if(o.gap<1||o.gap>range)return;"),
    ("const myLat=L.off[o.idx]+this.avo;if(Math.abs(o.lat-myLat)>2.7||o.gap>best)return;",
     "const myLat=L.off[o.idx]+this.avo;if(Math.abs(o.lat-myLat)<2.4)capV=Math.min(capV,Math.sqrt(ov*ov+2*B*Math.max(0,o.gap-6.5)));if(Math.abs(o.lat-myLat)>2.7||o.gap>best)return;"),
    ("this.avo+=clamp(want-this.avo,-6.5*dt,6.5*dt);",
     """{const a0=this.avo,a1=a0+clamp(want-a0,-6.5*dt,6.5*dt);this.avo=a1;
      cars.forEach(o=>{if(o.gap<-5.5||o.gap>o.range)return;const by=o.gap<6,b=by?line:L.off[o.idx],p0=by?this.lane:b+a0,d0=Math.abs(o.lat-p0),d1=Math.abs(o.lat-b-a1);
        if(d1<2.4&&d1<d0&&(d0>=2.3||Math.abs(o.gap)<3))this.avo=clamp(p0,-AI_EDGE-1,AI_EDGE+1)-b;});}"""),
    # a wreck gives back the medals and gold bulls won in that race, as leaving early does (v173): their money is lost, so they can be won again
    ("function showWreck(){const g=game,v=player.veh,d=v.dmg;","function showWreck(){forfeitRace();const g=game,v=player.veh,d=v.dmg;"),
    # the race time ran on for the 2.5 s between the line and the results screen
    ("g.resultShown=true;state.screen='results';const total=g.t-3;","g.resultShown=true;state.screen='results';const total=(g.finishT||g.t)-3;"),
    # walls: each side's adverts run the way the road sees them (one side read backwards)
    ("const n=pts.length,pos=[],uv=[],idx=[];let d=0;\n","const n=pts.length,pos=[],uv=[],idx=[],t0=pts[1].clone().sub(pts[0]),f=offset*(t0.x*rights[0].z-t0.z*rights[0].x)>0?-1:1;let d=0;\n"),
    ("uv.push(d/64,0,d/64,1)","uv.push(f*d/64,0,f*d/64,1)"),
    # keys typed in a text box, or with a panel open, stay out of the garage behind it (Enter twice under the save panel bought a car)
    ("if(e.target&&e.target.tagName==='INPUT'){if(e.code==='Escape')e.target.blur();return;}",
     "if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)){if(e.code==='Escape')e.target.blur();return;}"),
    ("!['#raceMenu','#settings','#shop','#career','#licensing'].some(","!['#raceMenu','#settings','#savePanel','#shop','#career','#licensing'].some("),
    ("if(decPlacing){cancelPlace();}else if(!$('#career').hidden)","if(decPlacing){cancelPlace();}else if(!$('#savePanel').hidden){$('#saveClose').onclick();}else if(!$('#career').hidden)"),
    ("if(e.code==='Enter'){if($('#raceMenu').hidden)openRaceMenu();else startRace();}",
     "if(e.code==='Enter'&&!document.querySelector('.dialog:not([hidden]):not(#raceMenu)')){if($('#raceMenu').hidden)openRaceMenu();else startRace();}")]:
    assert s.count(old)==1,(s.count(old),old[:60])
    s=s.replace(old,new)
# v202, frame pacing. Auto resolution took 7 s of slow frames to settle at the start of a race: it waited for 30 of them and then cut 14%.
# Now it decides after half a second and cuts by as much as the frames are over; the slowest frame is left out, so one hitch costs no sharpness.
for old,new in [("const drs={scale:1,acc:0,n:0,","const drs={scale:1,acc:0,n:0,worst:0,"),
    ("drs.acc+=rawMs;drs.n++;if(drs.n<30)return;","drs.acc+=rawMs;drs.n++;drs.worst=Math.max(drs.worst,rawMs);if(drs.n<30&&(drs.n<6||drs.acc-drs.worst<500))return;"),
    ("const avg=drs.acc/drs.n;drs.acc=0;drs.n=0;","const avg=(drs.acc-drs.worst)/(drs.n-1);drs.acc=drs.n=drs.worst=0;"),
    ("next=Math.max(floor,drs.scale*0.86);","next=Math.max(floor,drs.scale*clamp(Math.sqrt(16.7/avg),.6,.86));"),
    # rivals stay on the road while they pass: the offset from the racing line used to carry them past its edge, and the side check then put
    # them back in one step, into the car beside them. They also hold the pass until they are clear, not for a fixed 1.2 s
    ("const myLat=L.off[o.idx]+this.avo;if(","const myLat=clamp(L.off[o.idx]+this.avo,-AI_EDGE-1,AI_EDGE+1);if("),
    ("a1=a0+clamp(want-a0,-6.5*dt,6.5*dt);this.avo=a1;","a1=clamp(line+a0+clamp(want-a0,-6.5*dt,6.5*dt),-AI_EDGE-1,AI_EDGE+1)-line;this.avo=a1;"),
    ("p0=by?this.lane:b+a0,d0=Math.abs(o.lat-p0),d1=Math.abs(o.lat-b-a1);","E=AI_EDGE+1,p0=by?this.lane:clamp(b+a0,-E,E),d0=Math.abs(o.lat-p0),d1=Math.abs(o.lat-clamp(b+a1,-E,E));"),
    ("const want=this.passT>0?this.passTo:0;","const back=o=>o.gap>-7&&(o.gap<2||o.gap<Math.max(14,(this.v-o.v)*1.8+6)&&this.v>o.v-1)&&Math.abs(o.lat-(o.gap<6?line:L.off[o.idx]))<2.7;\n    const want=this.passT>0?this.passTo:this.avo&&cars.some(back)?this.avo:0;"),
    ("#loading .version{font-family:var(--body);font-size:11px;font-weight:500;letter-spacing:0;color:var(--muted);opacity:.82}","#loading .version{font-family:var(--body);font-size:16px;font-weight:600;letter-spacing:0;color:var(--text,#f2f2f0)}")]:
    assert s.count(old)==1,(s.count(old),old[:60])
    s=s.replace(old,new)
# v205: focusing the code box scrolled Settings past the Graphics row
old="setTimeout(()=>$('#codeInput').focus(),30)"
assert s.count(old)==1
s=s.replace(old,"setTimeout(()=>$('#codeInput').focus({preventScroll:true}),30)")
assert s.count('__SGP_VERSION__')==1
s=s.replace('__SGP_VERSION__',version_tag)
(root/'santagata-gp.html').write_text(s)
print(len(s))
