/* =====================================================================
   PROPERTIES: THE HOUSES THEMSELVES, AND THE ROCK THEY STAND ON (v199)
   - Where an open scan (Poly Haven, CC0; packed by scripts/build_homes.mjs)
     really is the thing a house has, it stands in for the drawn one at its
     own real size: the brick loft's walls and arched steel windows, plank
     double doors, an iron drive gate, wall lamps, air conditioners,
     cabinets, a lantern. The rest of each house keeps its design.
   - Only the first design of a property is touched, and only fixed parts:
     finishes, roofs, tints and the other exteriors work as before.
   - The terraces stand on scanned cliffs, and boulders are scanned stones.
   - The drawn part shows until its scan is in, and on Low.
   ===================================================================== */
Object.assign(RH_SETS,{boulders:'models/scan_home_boulders.js',cliffs:'models/scan_home_cliffs.js',factory:'models/scan_home_factory.js',build:'models/scan_home_build.js'});
const RHB={stones:[],bluff:null,ext:false};
const rhM4=(x,y,z,ry,s,sy,sz)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,0)),new THREE.Vector3(s||1,sy||s||1,sz||s||1));
/* one draw for every copy of a scan's part. g: a cut-down shape of our own in place of the scan's */
function rhLay(into,P,v,L,o){o=o||{};const V=typeof v==='string'?P.v[P.k.indexOf(v)]:P.v[v||0];if(!V||!L.length)return;V.parts.forEach(({g,m})=>{const I=new THREE.InstancedMesh(o.cut?o.cut(g):g,o.mat?o.mat(m):m,L.length);L.forEach((x,i)=>I.setMatrixAt(i,x));I.castShadow=!o.flat;I.receiveShadow=true;I.frustumCulled=false;I.userData.scan=true;I.name=o.name||'scan part';into.add(I);});}
/* a few of one fitting. L: [x,y,z,turn,size] and y is its foot; wall: x and z are the wall its back is on */
const rhPut=(into,set,id,L,o)=>rhPiece(set,id).then(P=>{const d=o&&o.wall?-P.v[0].b.min.z:0;rhLay(into,P,0,L.map(([x,y,z,ry,s])=>rhM4(x+Math.sin(ry||0)*d,y,z+Math.cos(ry||0)*d,ry,s)),Object.assign({name:id},o));}).catch(e=>console.warn('homes fitting '+id,e));
/* what fn draws where hit() says goes into a group of its own, which is put away once its scan stands there */
function rhApart(K,XM,hit,fn){const grp=new THREE.Group(),K2=xKit(grp,XM),bx=K.box;K.box=function(m,w,h,d,x,y,z){return hit(x,y,z,w,h,d)?K2.box.apply(K2,arguments):bx.apply(K,arguments);};try{fn();}finally{K.box=bx;}K2.flush();K.grp.add(grp);return grp;}
/* the first design of a property, wrapped */
function rhHouse(id,f){const E=EXT_DESIGNS[id],d=E&&E[0],o=d?d.build:GARAGE_EXTERIOR[id];if(!o){console.warn('homes: no house '+id);return;}const w=function(K,XM){if(!RH.on)return o.apply(this,arguments);const a=arguments,run=()=>o.apply(this,a);let r;const done=rhTry('house '+id,()=>{f(K,XM,()=>{r=run();});return 1;});return done?r:r===undefined?run():r;};if(d)d.build=w;else GARAGE_EXTERIOR[id]=w;}

/* ---- the brick loft: walls and windows from a real factory, in its own three-metre bays ---- */
/* part of the plain brick bay, cut along its courses: w wide and h high */
const rhCutBay=(w,h)=>g=>{const p=g.attributes.position,I=g.index.array,o=[];for(let i=0;i<I.length;i+=3){const x=(p.getX(I[i])+p.getX(I[i+1])+p.getX(I[i+2]))/3,y=(p.getY(I[i])+p.getY(I[i+1])+p.getY(I[i+2]))/3;if(x>-w&&y<h)o.push(I[i],I[i+1],I[i+2]);}const q=g.clone();q.setIndex(o);return q;};
rhHouse('tpl_loft',(K,XM,draw0)=>{/* the front's brick bands take the color of the scanned walls beside them */const draw=()=>{const T=XM.T;XM.T=function(k){const m=T.apply(XM,arguments);if(k==='brick')m.color.setRGB(.3,.62,1);return m;};try{draw0();}finally{XM.T=T;}};
  const old=rhApart(K,XM,(x,y,z,w,h)=>y+h/2<=7.42&&y>=0&&(Math.abs(z+8.24)<.32&&Math.abs(x)<13.7||Math.abs(Math.abs(x)-13.24)<.32&&Math.abs(z)<8.45),draw);
  rhPiece('factory','modular_factory_facade').then(P=>{const F=new THREE.Group(),s=26.66/27,U=3*s,T=1*s,y0=-.3,y1=y0+.75*s,y2=y1+U,y3=y2+U,by={},cut={},put=(k,m)=>(by[k]=by[k]||[]).push(m),bit=(w,h,m)=>(cut[w+'|'+h]=cut[w+'|'+h]||[]).push(m);
      /* a wall from its left end as seen from outside; at(u) is the right-hand corner of the bay that starts u along */
      const wall=(ry,at,bays,pier)=>{const n=bays.length,u0=pier?T:0;for(let i=0;i<n;i++){const [lo,hi]=bays[i],u=u0+i*U,m=(y,a)=>rhM4(...at(u,y),ry,s);if(lo!=='door')put('base',m(y0));else bit(3,.75,m(y0+U));put(lo,m(lo==='door'?y0:y1));put(hi,m(y2));bit(3,1,m(y3));put('cornice',m(y3+.86*s));}
        if(pier)[0,T+n*U].forEach(u=>{const m=y=>rhM4(...at(u,y,T),ry,s);[y0,y0+U,y0+2*U-.001].forEach((y,i)=>bit(1,i===2?1.875:3,m(y)));});};
      const win=['sill','arch'];
      wall(Math.PI,(u,y)=>[13.33-u-U,y,-8.33],[win,win,win,win,['door','small'],win,win,win,win]);
      const side=[win,['small','plain'],['small','plain'],['small','plain'],win];
      wall(Math.PI/2,(u,y,w)=>[13.33,y,8.38-u-(w||U)],side,true);wall(-Math.PI/2,(u,y,w)=>[-13.33,y,-8.38+u+(w||U)],[win,win,win,win,win],true);
      for(const k in by)rhLay(F,P,k,by[k],{name:'loft '+k});for(const k in cut){const [w,h]=k.split('|').map(Number);rhLay(F,P,'plain',cut[k],{cut:rhCutBay(w,h),name:'loft brick'});}old.visible=false;K.grp.add(F);}).catch(e=>console.warn('homes loft',e));
  rhPut(K.grp,'build','industrial_wall_lamp',[[-1.5,2.35,-8.33,Math.PI],[1.5,2.35,-8.33,Math.PI]],{wall:1});rhPut(K.grp,'build','utility_box_01',[[11.6,-.28,-8.6,Math.PI]],{wall:1});rhPut(K.grp,'build','security_camera_01',[[2.6,3.7,-8.33,Math.PI]],{wall:1});});
/* it stands on the quay in the photo, not on a crag of its own */
{const f=GARAGE_EXTERIOR.tpl_loft;GARAGE_EXTERIOR.tpl_loft=function(K,XM){if(!rhPhoto())return f.apply(this,arguments);const geo=K.geo;K.geo=function(m,g){if(m.flatShading&&m.roughness===1){g.computeBoundingBox();const b=g.boundingBox;if(b.max.x-b.min.x>60)return;}return geo.apply(K,arguments);};try{return f.apply(this,arguments);}finally{K.geo=geo;K.ground(XM.T('grass'),8000,8000,0,-.33,0);}};}

/* ---- doors, gates and fittings ---- */
/* plank double doors under a low arch: the drawn leaf goes once they are hung */
const rhDoors=(K,L)=>rhPiece('build','large_castle_door').then(P=>{rhLay(K.grp,P,0,L.map(([x,y,z,ry,s])=>rhM4(x,y,z,ry,s)),{name:'plank doors'});}).catch(e=>console.warn('homes doors',e));
rhHouse('cantina',(K,XM,draw)=>{const old=rhApart(K,XM,(x,y,z,w,h)=>Math.abs(z+10.39)<.12&&Math.abs(x)<1.1&&y<2.8&&w<2.2,draw);rhDoors(K,[[0,-.02,-10.4,Math.PI,.96]]).then(()=>{old.visible=false;});});
rhHouse('tpl_castle',(K,XM,draw)=>{draw();const st=XM.T('ashlar',{roughness:.9});K.box(st,3.1,.3,.5,0,2.95,-15.5);[-1,1].forEach(s=>K.box(st,.45,3.05,.5,s*1.24,1.28,-15.5));K.box(st,3.4,.16,1.2,0,-.18,-16);rhDoors(K,[[0,-.12,-15.42,Math.PI]]);});
/* the drive comes in and goes out through a pair of gates between piers, a hedge closing the court either side */
rhHouse('mansion',(K,XM,draw)=>{draw();const ts=XM.M({color:0xe9e0cf,roughness:.5}),hg=XM.T('hedge'),z=-77;[-3.95,0,3.95].forEach(x=>{K.box(ts,.95,3.3,.95,x,1.65,z);K.box(ts,1.2,.18,1.2,x,3.39,z);K.geo(ts,new THREE.SphereGeometry(.36,20,14).translate(x,3.8,z));});[-1,1].forEach(s=>K.box(hg,34.4,1.5,1.2,s*21.8,.75,z));rhPut(K.grp,'build','large_iron_gate',[[-1.975,.04,z,Math.PI],[1.975,.04,z,Math.PI]]);});
rhHouse('service',(K,XM,draw)=>{draw();const E=K.E;rhPut(K.grp,'build','industrial_wall_lamp',[[-5.5,3.1,-10.5-E,Math.PI],[5.5,3.1,-10.5-E,Math.PI],[9.1,2.0,-10.5-E,Math.PI]],{wall:1});rhPut(K.grp,'build','security_camera_01',[[-6.4,4.2,-10.5-E,Math.PI]],{wall:1});
  rhPut(K.grp,'build','exterior_aircon_unit',[[14+E,.4,4,Math.PI/2],[14+E,.4,5.6,Math.PI/2]],{wall:1});rhPut(K.grp,'build','utility_box_02',[[14+E,.02,8.2,Math.PI/2]],{wall:1});});
rhHouse('grunge',(K,XM,draw)=>{draw();const E=K.E,z=-10-E;rhPut(K.grp,'build','industrial_wall_lamp',[[-.95,3.5,z,Math.PI],[8.95,3.5,z,Math.PI],[-15.9,3.5,z,Math.PI],[-26.2,3.5,z,Math.PI],[15.9,3.5,z,Math.PI],[26.2,3.5,z,Math.PI]],{wall:1});rhPut(K.grp,'build','security_camera_01',[[10.6,4.6,z,Math.PI]],{wall:1});rhPut(K.grp,'build','utility_box_02',[[-7.4,.02,z,Math.PI]],{wall:1});rhPut(K.grp,'build','exterior_aircon_unit',[[-4.2,2.9,z,Math.PI]],{wall:1});});
rhHouse('container',(K,XM,draw)=>{draw();rhPut(K.grp,'build','exterior_aircon_unit',[[16.5,1.2,-7,Math.PI]],{wall:1});rhPut(K.grp,'build','utility_box_01',[[15.28,.02,-6.4,-Math.PI/2]],{wall:1});rhPut(K.grp,'build','industrial_wall_lamp',[[15.28,2.0,-1.85,-Math.PI/2]],{wall:1});});
rhHouse('carport',(K,XM,draw)=>{draw();rhPut(K.grp,'build','exterior_aircon_unit',[[-9.4,.08,-7,Math.PI]],{wall:1});});
rhHouse('cabin',(K,XM,draw)=>{const E=K.E,old=rhApart(K,XM,(x,y,z)=>Math.abs(x-5.2)<.05&&Math.abs(y-2.1)<.05&&z>8,draw);K.box(XM.timber,.05,.05,.34,5.2,2.42,8+E+.17);rhPut(K.grp,'build','wooden_lantern_01',[[5.2,1.88,8+E+.26,0]]).then(()=>{old.visible=false;});});

/* ---- stones ---- */
/* [scan, its longest side in metres] */
const RH_STONES=[['namaqualand_boulder_03',3.07],['namaqualand_boulder_04',2.51],['namaqualand_boulder_02',2.51],['namaqualand_boulder_05',1.36],['namaqualand_boulder_06',1.21]];
const rhHash=(x,z)=>{const s=Math.sin(x*12.98+z*78.23)*43758.5;return s-Math.floor(s);};
/* the scans are of red-brown desert rock: greyer in green and wet country, and with snow lying on it in the mountains */
function rhRockLook(cfg){const p=cfg.p||'',snow=/stierberg/.test(p),dry=/goegap|klippad/.test(p);return m=>{const k='rock'+(snow?'s':dry?'d':'g'),L=m.userData.rhLook=m.userData.rhLook||{};if(L[k])return L[k];const n=L[k]=m.clone();n.name='scan';n.userData={rhNo:true,rxNoGlow:true,avg:m.userData.avg};n.envMapIntensity=.6;n.metalness=0;n.metalnessMap=null;
  n.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+(dry?'':'{float l=dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722));diffuseColor.rgb=mix(vec3(l),diffuseColor.rgb,0.42)*vec3(0.98,1.0,0.96)*1.12;}'))
    .replace('#include <emissivemap_fragment>',(snow?'{vec3 wn=(vec4(normal,0.0)*viewMatrix).xyz;float s=smoothstep(0.35,0.7,wn.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.72,0.77,0.84),s);}\n':'')+'#include <emissivemap_fragment>');};n.customProgramCacheKey=()=>'rh-'+k;return n;};}
/* s: the drawn stone's box; it keeps its bulk and its place, and is never more than about double or half the scanned stone */
function rhStonesLay(cfg){const X=EXT_CAM[currentRoomId]||{c:[0,0,0],r:40},S=RHB.stones.filter(q=>Math.hypot(q.c.x-X.c[0],q.c.z-X.c[2])<Math.max(170,X.r*1.6));RHB.stones=[];if(!S.length)return;const by=new Map(),mat=rhRockLook(cfg);
  S.forEach(({c,s,grp})=>{const big=Math.cbrt(s.x*s.y*s.z)*1.15,h=rhHash(c.x,c.z),fit=RH_STONES.filter(r=>big/r[1]>.45&&big/r[1]<1.7),[id,L]=fit.length?fit[Math.floor(h*fit.length)]:big>2?RH_STONES[Math.floor(h*2)]:RH_STONES[4],k=Math.min(2.6,big/L);const y=rhStoneFoot(c,big);if(y==null)return;let G=by.get(grp);if(!G)by.set(grp,G={});(G[id]=G[id]||[]).push([c.x,y,c.z,h*6.28,k]);});
  by.forEach((G,grp)=>{for(const id in G)rhPut(grp,'boulders',id,G[id],{mat});});}
{const xk=xKit;xKit=function(grp){const K=xk.apply(this,arguments),geo=K.geo;if(!RH.on||!rhStoneRoom())return K;K.geo=function(m,g){if(/Dodeca|Icosa/.test(g.type)&&g.parameters.detail===0&&!m.map&&!m.wireframe){g.computeBoundingBox();const s=g.boundingBox.getSize(new THREE.Vector3()),big=Math.max(s.x,s.y,s.z);if(big>.3&&big<16){RHB.stones.push({c:g.boundingBox.getCenter(new THREE.Vector3()),s,grp});return;}}return geo.apply(this,arguments);};return K;};}
/* the Moon has its own dust and rock */
const rhStoneRoom=()=>!/^lunar/.test(String(currentRoomId));
{const rb=rhBoulders;rhBoulders=function(){if(!rhStoneRoom())return rb.apply(this,arguments);world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible||Array.isArray(o.material)||!/Dodeca|Icosa/.test(o.geometry.type)||!o.geometry.parameters||o.geometry.parameters.detail>1||!o.material.isMeshStandardMaterial||o.material.wireframe||o.material.map||o.material.metalness>.1||o.material.roughness<.75||rhIs(o,'decor')||rhIs(o,'rhMove'))return;const c=o.material.color;if(c.g>c.r*1.2||o.material.emissive.r+o.material.emissive.g>.05)return;rhB.setFromObject(o);const s=rhB.getSize(new THREE.Vector3());if(s.x<.35||s.x>16)return;o.visible=false;RHB.stones.push({c:rhB.getCenter(new THREE.Vector3()),s,grp:world});});};}

/* ---- the terraces' banks: scanned cliffs, three makes of them, leaning back against the drawn face ---- */
{const tb=tplBluff;tplBluff=function(K,x0,x1,zb,z0){RHB.bluff={z:z0,x0,x1};return tb.apply(this,arguments);};}
/* f -1: it faces away from the drive, down to the lake behind the house */
const RH_BANK={mansion:{z:44,x0:-68,x1:68,d:29.6},panorama:{z:-24.9,x0:-45,x1:45,d:6.2,f:-1}};
/* the drawn boulders heaped on a sea cliff's face make way for the scanned rock */
function rhBankClear(b){const c=new THREE.Box3();world.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.userData.scan||Array.isArray(m.material)||m.geometry.type!=='BufferGeometry')return;const p=m.geometry.attributes.position;if(p.count>30000||!(m.material.roughness>.7))return;c.setFromObject(m);if(c.max.y>-1||c.min.y>-20||c.min.z>b.z+18||c.max.z<b.z)return;
    const I=m.geometry.index,n=I?I.count:p.count,out=[],q=k=>I?I.getX(k):k;for(let i=0;i+2<n;i+=3){const j=q(i),z=p.getZ(j)+m.position.z,x=p.getX(j)+m.position.x;if(z<b.z+20&&Math.abs(x)<150)continue;out.push(j,q(i+1),q(i+2));}m.geometry.setIndex(p.count>65535?new THREE.Uint32BufferAttribute(out,1):out);});}
function rhBank(cfg){const id=String(currentRoomId).split('~')[0],b=RHB.bluff||RH_BANK[id];RHB.bluff=null;RHB.bank=b||null;if(!b||!RH.on&&!rhOn())return;
  /* how far down the lower ground lies */
  let bot=b.d?-b.d-.4:null;if(bot==null){const rc=new THREE.Raycaster(new THREE.Vector3(3.3,-.5,b.z+34),new THREE.Vector3(0,-1,0)),L=[];world.updateMatrixWorld(true);world.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&!m.userData.scan&&m.visible&&m.geometry.attributes.position.count<60000)L.push(m);});const h=rc.intersectObjects(L,false)[0];bot=h?h.point.y:-8;}
  const F=b.f||1,at=(x,y,out,ry,k)=>rhM4(x,y,b.z+F*out,ry+(F<0?Math.PI:0),k);
  if(-bot>14)rhBankClear(b);
  const X=EXT_CAM[currentRoomId]||{c:[0,0,0]},H=Math.min(48,-.3-bot),deep=H>12,x0=Math.max(b.x0-60,X.c[0]-(deep?130:105)),x1=Math.min(b.x1+60,X.c[0]+(deep?130:105)),R=scRnd(Math.abs(Math.round(b.z*7+b.x1))+1),big=[],mid=[],low=[],rows=Math.max(1,Math.round(H/6.4)),top=-.3;
  if(b.d){b.x0=x0;b.x1=x1;}
  for(let r=0;r<rows;r++){const y=Math.max(bot-.9,top-7.35-r*6.2),k=Math.min(1.25,Math.max(.8,r===0?(top-y)/7.1:1.06)),out=r*(deep?.75:.2);for(let x=x0+(r%2)*7+R()*3;x<x1;x+=13.5*k+R()*2.5)big.push(at(x,y+(R()-.6)*.5,2.35*k+out-R()*.5,(R()-.5)*.3,k*(.95+R()*.1)));
    for(let x=x0+5+(r%2)*5;x<x1;x+=11+R()*7){const s=.85+R()*.35;(R()<.55?mid:low).push(at(x,Math.max(bot-.5,y-.2+R()*2.2),2.6*s+out+R()*.9,(R()-.5)*.55,s));}}
  if(!deep)for(let x=x0;x<x1;x+=3.2+R()*7){const h=.6+R()*1.7,w=h*(1.2+R()*.6);RHB.stones.push({c:new THREE.Vector3(x,bot+h*.36,b.z+F*(5.2+R()*3.6)),s:new THREE.Vector3(w,h,w),grp:world});}
  const mat=rhRockLook(cfg),g=new THREE.Group();g.name='bank';world.add(g);[['namaqualand_cliff_02',big],['namaqualand_cliff_01',mid],['rock_face_01',low]].forEach(([n,L])=>rhPiece('cliffs',n).then(P=>rhLay(g,P,deep?1:0,L,{mat,name:n,flat:deep})).catch(e=>console.warn('homes bank',e)));}
/* the bank lies below the windows: from inside nothing of it shows, so it isn't drawn */
{const see=()=>{const g=world.children.find(o=>o.name==='bank');if(g)g.visible=!!gview.out;};const so=setOut;setOut=function(){const r=so.apply(this,arguments);see();return r;};const rb=rhBank;rhBank=function(){const r=rb.apply(this,arguments);see();return r;};}
