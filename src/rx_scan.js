/* =====================================================================
   PHOTOSCANS (v197): Poly Haven scans (CC0), packed by scripts/build_scans.mjs.
   - Surfaces take the place of the generated sets in rx_surface.js.
   - The game's faceted rocks and scrub become scanned ones where they stand.
   - Stumps, ferns, shrubs and trackside kit are set out round each venue
     from seeded rules, only where a plan from above shows bare ground.
   - Scanned things for the garage, in the decor catalogue.
   Loaded after the cars; until then, and on Low, the drawn shapes stand in.
   ===================================================================== */
const RXP={ready:false,busy:false,done:new Set(),src:{},geo:new Map(),wait:[],free:null};
const RXP_FILES=['cars','surfaces','nature','street','garage'].map(k=>({cars:'models/scan_cars.js',surfaces:'models/scan_surfaces.js',nature:'models/scan_nature.js',street:'models/scan_street.js',garage:'models/scan_garage.js'})[k]);
const rxImg=b=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('scan image'));i.src='data:image/jpeg;base64,'+b;});
const rxPx=(i,n)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.drawImage(i,0,0,n,n);return g.getImageData(0,0,n,n).data;};

/* ---- surfaces ---- */
async function rxScanSurface(kind,s){const N=512,[d,n,r,h]=(await Promise.all([s.d,s.n,s.r,s.h].map(rxImg))).map(i=>rxPx(i,N)),L=N*N,H=new Float32Array(L),R=new Float32Array(L),C=new Float32Array(L*3),Q=new Float32Array(L*2),lin=new Float32Array(256).map((_,i)=>Math.pow(i/255,2.2)),m=[0,0,0];let mr=0;
  for(let i=0;i<L;i++){for(let k=0;k<3;k++)m[k]+=lin[d[i*4+k]]/L;mr+=r[i*4+1]/L;}
  for(let i=0;i<L;i++){H[i]=h[i*4]/255;R[i]=r[i*4+1]/(mr||1);for(let k=0;k<3;k++)C[i*3+k]=lin[d[i*4+k]]/(m[k]||1);Q[i*2]=n[i*4]/127.5-1;Q[i*2+1]=1-n[i*4+1]/127.5;}
  const [A,B]=rxPack(N,H,null,R,C,1,Q);RXS.scan=RXS.scan||{};RXS.scan[kind]=[A,B];if(RXS.sets[kind])rxScanSet(kind,RXS.sets[kind]);}
const RX_SCAN_M={asphalt:2,grass:2.2,dirt:2.6,leaves:2,sand:2.4,redsand:3,snow:3,rock:3.5,concrete:2.6,bark:1.6,paving:3,gravel:2,crust:3.5,burnt:3,plaster:3,brick:2,tiles:2.6};
function rxScanSet(kind,S){const t=RXS.scan&&RXS.scan[kind];if(!t||S.a.value===t[0])return;S.a.value.dispose();S.b.value.dispose();S.a.value=t[0];S.b.value=t[1];S.m.value=1/RX_SCAN_M[kind];}

/* ---- props ---- */
const rxB64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);};
async function rxProp(id,s){const mats=await Promise.all(s.m.map(async m=>{if(!m)return null;if(m.glass)return Object.assign(new THREE.MeshStandardMaterial({color:0xfff0d0,emissive:0xffdc9a,emissiveIntensity:2.4,roughness:.3}),{name:'scan'});
    const tex=async(b,col)=>{const t=new THREE.Texture(await rxImg(b));t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(4,MAXANISO);t.encoding=col?THREE.sRGBEncoding:THREE.LinearEncoding;t.needsUpdate=true;return t;};
    const [d,n,r,a,e]=await Promise.all([tex(m.d,1),tex(m.n),tex(m.r),m.a&&tex(m.a),m.e&&tex(m.e,1)]),o={map:d,normalMap:n,roughnessMap:r,roughness:1,metalness:0,envMapIntensity:.6};if(!m.o){o.metalnessMap=r;o.metalness=1;}
    if(a)Object.assign(o,{alphaMap:a,alphaTest:.42,side:THREE.DoubleSide});if(e)Object.assign(o,{emissiveMap:e,emissive:new THREE.Color(1,1,1),emissiveIntensity:2.2});
    const M=new THREE.MeshStandardMaterial(o),p=rxPx(d.image,16),q=a?rxPx(a.image,16):null,v=[0,0,0];let w=1e-6;for(let i=0;i<256;i++){const k=q?q[i*4]/255:1;w+=k;for(let c=0;c<3;c++)v[c]+=Math.pow(p[i*4+c]/255,2.2)*k;}M.userData.avg=v.map(x=>x/w);M.userData.rxNoGlow=!e;M.name='scan';
    if(a){M.onBeforeCompile=piBothSides;M.customProgramCacheKey=()=>'scan-leaf';}return M;}));
  RXP.src[id]={v:s.v.map(P=>P.map(p=>{const f=([b,lo,k],n)=>{const u=rxB64(b,Uint16Array),o=new Float32Array(u.length);for(let i=0;i<u.length;i++)o[i]=lo[i%n]+u[i]*k[i%n];return o;},g=new THREE.BufferGeometry(),nn=rxB64(p.n,Int8Array);
    g.setAttribute('position',new THREE.BufferAttribute(f(p.p,3),3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(nn,x=>x/127),3));g.setAttribute('uv',new THREE.BufferAttribute(f(p.u,2),2));g.setIndex(new THREE.BufferAttribute(rxB64(p.i,Uint16Array),1));g.computeBoundingBox();if(id==='old_tyre'){const b=g.boundingBox;g.translate(0,-b.max.y/2,0);g.rotateX(-Math.PI/2);g.translate(0,b.max.z,0);g.computeBoundingBox();}/* lying down */g.computeBoundingSphere();return {g,m:mats[p.m]};})),mats};}
/* a scanned material carrying the colour the old thing had */
function rxTint(m,c,k){const t=m.clone(),a=m.userData.avg;t.onBeforeCompile=m.onBeforeCompile;t.customProgramCacheKey=m.customProgramCacheKey;if(a&&c){const f=(x,y)=>1+(Math.max(.15,Math.min(3.2,x/Math.max(y,.02)))-1)*k;t.color.setRGB(f(c.r,a[0]),f(c.g,a[1]),f(c.b,a[2]));}return t;}
/* the same shape about its middle, one metre in radius: what the faceted rocks were */
function rxUnit(id,v,flat){const k=id+v+(flat||'');let g=RXP.geo.get(k);if(!g){g=RXP.src[id].v[v][0].g.clone();const b=g.boundingBox,c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());g.translate(-c.x,-c.y,-c.z);const q=2/Math.max(s.x,s.z);g.scale(q,Math.max(q,(flat||.95)/s.y),q);g.computeVertexNormals();g.computeBoundingSphere();RXP.geo.set(k,g);}return g;}

/* ---- the old rocks and scrub ---- */
const RX_ROCKS=()=>currentTheme==='lunar'?[['moon_rock_01',0],['moon_rock_03',0]]:['forest','autumn','sakura','moor','tropic','frDay','frGold','frNight'].includes(currentTheme)?[['rock_moss_set_01',0],['rock_moss_set_01',3],['rock_moss_set_01',2],['rock_07',0]]:[['namaqualand_boulder_02',0],['namaqualand_boulder_05',0],['rock_07',0],['rock_09',0]];
function rxSwap(root){if(!RXP.ready||state.gfx==='low')return 0;const R=RX_ROCKS();let n=0;root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.userData.scan||!o.material.color)return;const g=o.geometry,p=g.parameters,m=o.material;
    const scrub=g.type==='IcosahedronGeometry'&&o.isInstancedMesh&&p.detail===0&&['canyon','desert','savanna'].includes(currentTheme);if(!scrub&&g.type!=='DodecahedronGeometry'||!p||p.radius<.2||p.radius>12||m.metalness>.4)return;
    const [id,v]=scrub?['shrub_02',n%4]:R[n%R.length];if(!RXP.src[id])return;n++;o.userData.scan=true;const base=rxUnit(id,v),k=p.radius,key=id+v+'*'+k;let q=RXP.geo.get(key);if(!q){q=base.clone();q.scale(k,k,k);q.computeBoundingSphere();RXP.geo.set(key,q);}
    o.geometry=q;o.material=rxTint(RXP.src[id].v[v][0].m,m.color,o.instanceColor?1:.75);});return n;}

/* ---- set out round the venues ----
   [prop, variant (-1 any), how many, nearest and furthest from the wall, smallest and largest scale, colour pull, how many together] */
const RX_KIT=[['old_tyre',0,7,1.4,5,1,1.1,3],['barrel_03',0,9,1.5,5,1.15,1.15,3],['barrel_01',0,8,1.5,5,1.15,1.15,2],['concrete_road_barrier_02',0,10,1.4,3,1.45,1.45,3],['concrete_road_barrier',0,8,1.4,3,1.55,1.55,3],['flood_lights',0,9,1.5,3,1.5,1.7,1],['utility_box_01',0,5,1.6,4,1.1,1.2,1],['portable_generator',0,3,1.6,3,1.2,1.2,1]];
const RX_WOOD=[['tree_stump_01',0,18,3,40,1.2,2,1],['dead_tree_trunk',0,12,3,45,1,1.6,1],['fern_02',-1,110,2,40,1,1.9,4],['shrub_02',-1,70,2,45,1,2,3],['rock_moss_set_01',-1,30,3,50,.6,1.8,2]];
const RX_DRY=[['namaqualand_boulder_02',0,24,3,50,1.3,3.6,2],['namaqualand_boulder_05',0,22,3,45,1.6,4.2,2],['shrub_02',-1,90,2,45,.9,1.9,3]];
const RX_CITY=[['street_lamp_01',0,16,2,7,1.5,1.5,1],['painted_wooden_bench',0,14,2,6,1.2,1.2,1],['metal_trash_can',0,12,2,6,1,1.1,1],['fire_hydrant',0,9,1.8,5,1.05,1.05,1],['planter_box_01',0,14,2,7,1.6,1.6,1],['utility_box_01',0,8,2,6,1.15,1.15,1],['modular_street_seating',0,6,2.4,7,1,1,1]];
const RX_SETS={forest:RX_WOOD,autumn:RX_WOOD,sakura:RX_WOOD,alpine:[RX_WOOD[0],RX_WOOD[1],RX_DRY[0]],coast:RX_DRY,tuscany:[RX_WOOD[0],RX_DRY[1],RX_DRY[2]],canyon:RX_DRY,desert:RX_DRY,lunar:[['moon_rock_01',0,26,3,60,5,22,2],['moon_rock_03',0,26,3,60,6,26,2]],volcano:RX_DRY.slice(0,2),city:RX_CITY,
  tropic:[RX_WOOD[2],RX_DRY[2]],moor:[RX_WOOD[2],RX_DRY[2]],savanna:[RX_DRY[2]],erg:[]};
{const ps=piSiteCircuit;piSiteCircuit=function(){const f=ps.apply(this,arguments);RXP.free=f;return f;};}
function rxScatter(P,R,W,open,free){if(!RXP.ready||state.gfx==='low'||!free||currentTheme==='synth')return 0;const D=state.gfx==='medium'?.5:1,taken=[],n=P.length,put=new Map(),seed=[...String(state.track)+currentTheme].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7)&0xffff;let q=0,total=0;const rnd=()=>olHash(q++,seed,197);
  const L=(open?[]:RX_KIT).concat(RX_SETS[currentTheme]||[]);
  L.forEach(([id,v0,many,near,far,s0,s1,group])=>{const S=RXP.src[id];if(!S||open&&!/fern|shrub/.test(id))return;const bs=S.v[0][0].g.boundingSphere.radius,want=Math.ceil(many*D);let made=0;
    for(let t=0;t<want*6&&made<want;t++){const i=(rnd()*n)|0,sd=rnd()<.5?-1:1,off=W+near+Math.pow(rnd(),1.6)*(far-near),p=P[i],r=R[i],nx=P[(i+1)%n],yaw=Math.atan2(nx.x-p.x,nx.z-p.z),row=/barrier/.test(id);
      for(let k=0;k<1+(group>1?(rnd()*group)|0:0)&&made<want;k++){const s=s0+rnd()*(s1-s0),rr=Math.max(.35,bs*s*.8),a=rnd()*6.28,d=k?rr*(1.5+rnd()*1.6):0,along=row?k*bs*s*2.05:Math.cos(a)*d,x=p.x+r.x*sd*(off+(row?0:Math.sin(a)*d))+Math.sin(yaw)*along,z=p.z+r.z*sd*(off+(row?0:Math.sin(a)*d))+Math.cos(yaw)*along;
        if(![[0,0],[rr,0],[-rr,0],[0,rr],[0,-rr]].every(([dx,dz])=>free(x+dx,z+dz,.5)))continue;let near2=false;for(let j=0;j<n&&!near2;j+=2){const u=P[j];if((u.x-x)**2+(u.z-z)**2<(W+1+rr)**2)near2=true;}if(near2||taken.some(u=>(u[0]-x)**2+(u[1]-z)**2<(u[2]+rr)**2*.7))continue;taken.push([x,z,rr]);made++;
        const v=v0<0?(rnd()*S.v.length)|0:v0,key=id+'|'+v,face=/bench|seating|lamp|flood|utility|planter|barrier/.test(id)?yaw+(sd>0?-Math.PI/2:Math.PI/2):rnd()*6.28;(put.get(key)||put.set(key,[]).get(key)).push([x,terrainY(x,z)-.03*s,z,face,s,id==='old_tyre']);}}});
  const m=new THREE.Matrix4(),e=new THREE.Euler(),Q=new THREE.Quaternion(),pv=new THREE.Vector3(),sv=new THREE.Vector3();
  put.forEach((L,key)=>{const [id,v]=key.split('|'),far=/rock|boulder|stump|trunk|lamp|flood/.test(id);
    /* by neighbourhood, so what's out of view costs nothing */
    const T=new Map();L.forEach(a=>{const k=Math.floor(a[0]/160)+','+Math.floor(a[2]/160);(T.get(k)||T.set(k,[]).get(k)).push(a);});
    T.forEach(A=>RXP.src[id].v[+v].forEach(({g,m:mat})=>{const tyre=A[0][5],im=new THREE.InstancedMesh(g,mat,A.length*(tyre?3:1));let j=0;A.forEach(([x,y,z,yw,s])=>{for(let k=0;k<(tyre?3:1);k++){e.set(0,yw+k,0);im.setMatrixAt(j++,m.compose(pv.set(x,y+(tyre?k*.19:0)*s,z),Q.setFromEuler(e),sv.set(s,s,s)));}});
      const b=new THREE.Sphere(),c=new THREE.Vector3();A.forEach(a=>c.add(pv.set(a[0],a[1],a[2])));c.divideScalar(A.length);let rad=0;A.forEach(a=>rad=Math.max(rad,pv.set(a[0],a[1],a[2]).distanceTo(c)+g.boundingSphere.radius*2*a[4]+1));
      /* three.js culls by the shape's own sphere: a stand-in shape shares the points and carries the group's */
      const gg=new THREE.BufferGeometry();Object.entries(g.attributes).forEach(([k,a])=>gg.setAttribute(k,a));gg.setIndex(g.index);b.set(c,rad);gg.boundingSphere=b;im.geometry=gg;im.castShadow=!/fern/.test(id);im.receiveShadow=true;im.userData.scan=true;im.name='scan '+id;world.add(im);total+=A.length;
      if(!far)ambient.push(()=>{im.visible=camera.position.distanceToSquared(c)<(rad+130)**2;});}));});return total;}

/* ---- garages ---- */
function rxInto(g,id,o){o=o||{};const S=RXP.src[id];if(!S){if(RXP.ready)return;RXP.wait.push([g,id,o]);if(!o.old){const s=o.size||.7,b=new THREE.Mesh(new THREE.BoxGeometry(s,s,s).translate(0,s/2,0),new THREE.MeshBasicMaterial({visible:false}));o.old=[b];g.add(b);}/* something to take hold of until it arrives */return;}(o.old||[]).forEach(m=>m.visible=false);S.v[o.v||0].forEach(({g:geo,m})=>{const k=new THREE.Mesh(geo,o.tint?rxTint(m,o.tint,o.pull||.9):m);k.scale.setScalar(o.s||1);k.position.set(o.x||0,o.y||0,o.z||0);k.rotation.set(o.rx||0,o.ry||0,0);k.castShadow=k.receiveShadow=true;k.userData.scan=true;g.add(k);});}
/* a scan standing where an old prop was; the old one stays until the scan is there */
function rxStead(old,id,o,g){try{if(state.gfx==='low')return;const k=new THREE.Group();(g||world).add(k);rxInto(k,id,Object.assign({old},o));}catch(e){}}
const RX_DECOR=[['toolcase','Red tool chest',1100,.4,'Six drawers and a lid that never quite shuts.','metal_tool_chest',1.1],['toolbox','Steel toolbox',900,.4,'A cantilever toolbox with years of work on it.','metal_toolbox'],['jerrycan','Jerrycan',400,.3,'Twenty liters, pressed steel.','metal_jerrycan'],['generator','Portable generator',2600,.6,'Runs the lights when the power goes.','portable_generator'],['handtruck','Hand truck',700,.5,'For moving everything else.','hand_truck'],
  ['oildrum','Oil drum',600,.4,'A dented blue-collar classic.','barrel_03'],['oildrum2','Old fuel drum',600,.4,'Rust earned honestly.','barrel_01'],['shelves','Steel shelving',1800,.8,'Bolted uprights, room for every spare.','steel_frame_shelves_01',.09],['carton','Cardboard box',50,.35,'Parts. Probably.','cardboard_box_01',1.2],
  ['wetfloor','Wet floor sign',60,.25,'Someone has just mopped.','wetfloorsign_01'],['winebarrel','Oak wine barrel',1400,.45,'Two hundred liters of Chianti, long gone.','wine_barrel_01'],['streetlamp','Street lamp',4200,.45,'Cast iron, from an old piazza.','street_lamp_01'],['parkbench','Park bench',1200,.7,'Painted slats, worn at the edges.','painted_wooden_bench',1.2],
  ['hydrant','Fire hydrant',1500,.3,'Not connected to anything.','fire_hydrant'],['floodlight','Work lights',1600,.6,'Two flood lamps on a stand.','flood_lights',1.2],['roadbarrier','Concrete barrier',900,.9,'Straight off the pit wall.','concrete_road_barrier_02',1.2],['stonerock','Garden boulder',800,1.1,'A mossy rock from the forest.','rock_moss_set_01',.6]];
RX_DECOR.forEach(([id,name,price,rr,blurb,scan,s])=>DECOR.push({id,cat:'Garage',name,price,rr,blurb,make(g){rxInto(g,scan,{s:s||1});}}));
DECOR.sort((a,b)=>DECOR_CATS.indexOf(a.cat)-DECOR_CATS.indexOf(b.cat)||a.price-b.price);
{const swap=(id,f)=>{const d=DECOR.find(x=>x.id===id);if(!d)return;const old=d.make;d.make=function(g,M,o){if(!RXP.ready||state.gfx==='low')return old.apply(this,arguments);return f(g,M,o);};};
 swap('plant',g=>rxInto(g,'potted_plant_01',{s:1.75}));}
/* free roam's rocks and benches: made by name, so the scan steps in when the name is first asked for */
{const fb=frBag;frBag=function(key,mk,opt){if(RXP.ready&&state.gfx!=='low'&&FR&&!FR.bags.has(key)){const S=key==='frrock'?['rock_moss_set_01',3]:key==='frbench'?['painted_wooden_bench',0]:null;if(S&&RXP.src[S[0]]){const src=RXP.src[S[0]].v[S[1]][0],rock=key==='frrock';opt=opt||(FR_MK[key]&&FR_MK[key][1])||{};
    mk=()=>[rock?rxUnit(S[0],S[1],1.2):src.g.clone().scale(1.3,1.1,1.1),rock?rxTint(src.m,new THREE.Color(1,1,1),1):rxTint(src.m)];}}return fb.call(this,key,mk,opt);};}

/* ---- into the game ---- */
function rxDress(open){rxTry(()=>rxSwap(world));if(!track)return;rxTry(()=>{let f=RXP.free;if(!open&&!f){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;track.pts.forEach(p=>{x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);});f=piMask(x0-60,z0-60,x1-x0+120,z1-z0+120).free;}
    if(open)f=piSiteOpen();rxScatter(track.pts,track.right,open?OLW.hw+2:WALL.track,open,f);});RXP.free=null;}
{const bt=buildTrack;buildTrack=function(def){RXP.free=null;const r=bt.apply(this,arguments);rxDress(!!def.open);return r;};}
{const bd=buildDrag;buildDrag=function(){const r=bd.apply(this,arguments);RXP.free=null;rxTry(()=>rxSwap(world));return r;};}
{const bi=buildInfinite;buildInfinite=function(){const r=bi.apply(this,arguments);if(state.mode!=='free')rxTry(()=>rxSwap(world));return r;};}
/* Low leaves the world as it was, but what's been bought for the garage still has to show */
async function rxLoadScans(){if(RXP.busy)return;RXP.busy=true;try{for(const f of RXP_FILES){const surf=f===RXP_FILES[0]||f===RXP_FILES[1];if(RXP.done.has(f)||surf&&(state.gfx==='low'||!RX.gl2))continue;await loadScript(f,180000);const G=window.SGP_SCANS||{};
      if(G.cars){await rxCarScans(G.cars);delete G.cars;}
      if(G.surfaces){for(const k in G.surfaces){await rxScanSurface(k,G.surfaces[k]);await new Promise(r=>setTimeout(r,4));}delete G.surfaces;}
      for(const k of ['nature','street','garage'])if(G[k]){for(const id in G[k]){await rxProp(id,G[k][id]);await new Promise(r=>setTimeout(r,2));}delete G[k];}RXP.done.add(f);}
    RXP.ready=true;RXP.wait.splice(0).forEach(a=>rxInto(...a));}catch(e){console.warn('scans',e);}RXP.busy=false;}
{const ag=applyGfx;applyGfx=function(){const r=ag.apply(this,arguments);if(RXP.ready)rxLoadScans();return r;};}
{const lm=loadModels;loadModels=function(){const p=lm.apply(this,arguments);p.then(()=>setTimeout(rxLoadScans,600));return p;};}
