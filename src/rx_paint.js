/* =====================================================================
   PAINT (v197): metal flake under the clear coat, and the world in it.
   - Flakes sit in the body's own space, each tilted its own way. Their size
     follows the pixel, so they glitter from across the garage and up close
     without turning to noise; the clear coat above stays a clean mirror.
     Fitted last, after finish, stripes and numbers, which used to replace it.
   - The live cube round your car now holds light past white, runs on High,
     and the rivals on track have a smaller one of their own.
   ===================================================================== */
const RX_FLAKE={gloss:.022,satin:.02,metallic:.12,pearl:.07,diamond:.24,chameleon:.14,chrome:0,liquid:0};
function hdFlakes(m,amt){if(!RX.gl2||m.onBeforeCompile.rxFlake)return m;amt=amt==null?.022:amt;if(!amt)return m;const prev=m.onBeforeCompile,has=prev!==THREE.Material.prototype.onBeforeCompile,pk=has?m.customProgramCacheKey.bind(m):null,U={value:amt};
  const f=(sh,r)=>{if(has)prev.call(m,sh,r);sh.uniforms.rxFl=U;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRxF;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRxF=position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vRxF;uniform float rxFl;
      vec3 rxFlk(vec3 p,float s){vec3 c=floor(p*s);c=mod(c,289.0);return fract(sin(vec3(dot(c,vec3(127.1,311.7,74.7)),dot(c,vec3(269.5,183.3,246.1)),dot(c,vec3(113.5,271.9,124.6))))*43758.5453);}`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {float px=max(length(fwidth(vRxF)),1e-6),lv=clamp(log2(0.55/px),6.0,10.4),l0=floor(lv),k=lv-l0;
       vec3 a=mix(rxFlk(vRxF,exp2(l0)),rxFlk(vRxF+7.3,exp2(l0+1.0)),step(0.5,k));float near=smoothstep(7.4,9.4,log2(0.55/px)+0.6);
       vec3 tilt=(a*2.0-1.0)*rxFl*near;normal=normalize(normal+tilt);
       float gl=pow(max(dot(normal,normalize(vViewPosition)),0.0),24.0)*step(0.94,a.x);diffuseColor.rgb*=1.0+gl*rxFl*7.0*near;}`);};
  f.rxFlake=true;m.onBeforeCompile=f;m.customProgramCacheKey=()=>(pk?pk():'')+'|rxfl';m.needsUpdate=true;return m;}
{const mt=mats;mats=function(hex){const pm=mt(hex);if(rxHi()&&state.gfx!=='cinematic')hdFlakes(pm);return pm;};}
{const ac=applyCosmetics;applyCosmetics=function(mesh,car){const r=ac.apply(this,arguments);if(rxHi()){let fin='';try{fin=equipFor(car.id).finish;}catch(e){}const seen=new Set();mesh.traverse(o=>{(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m&&m.isMeshPhysicalMaterial&&m.userData.cos==='paint'&&!seen.has(m)){seen.add(m);hdFlakes(m,RX_FLAKE[fin]);}});});}return r;};}

/* ---- live reflections ---- */
{const uc=ultraCube;ultraCube=function(){const fresh=!ULTRA.cube;uc();if(fresh&&RX.gl2&&renderer.extensions.get('EXT_color_buffer_float'))ULTRA.cube.texture.type=THREE.HalfFloatType;};}
const RXR={rivals:new WeakSet(),n:0,cube:null,cam:null,face:0};
/* the rivals' own cube, round whichever is nearest: a surface can't sample the picture it is being drawn into, and they should still show in your paint */
function rxRivalSetup(){if(!player.mesh||!ai.some(a=>a.mesh&&!RXR.rivals.has(a.mesh)))return;
  if(!RXR.cube){RXR.cube=new THREE.WebGLCubeRenderTarget(128,{type:renderer.extensions.get('EXT_color_buffer_float')?THREE.HalfFloatType:THREE.UnsignedByteType,format:THREE.RGBAFormat,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});RXR.cam=new THREE.CubeCamera(.6,4000,RXR.cube);scene.add(RXR.cam);}
  ultraCube();const main=ULTRA.cube;if(ULTRA.car!==player.mesh){ULTRA.car=player.mesh;ultraPatch(player.mesh);}
  /* cars share trim and chrome: a rival gets its own copy, or it would carry your car's cube */
  const own=new Map(),copy=m=>{if(m.envMap!==main.texture)return m;let c=own.get(m);if(!c){c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.envMap=null;own.set(m,c);}return c;};
  ai.forEach(a=>{if(!a.mesh||RXR.rivals.has(a.mesh))return;RXR.rivals.add(a.mesh);a.mesh.traverse(o=>{if(o.isMesh&&o.material)o.material=Array.isArray(o.material)?o.material.map(copy):copy(o.material);});
    ULTRA.cube=RXR.cube;try{ultraPatch(a.mesh);}finally{ULTRA.cube=main;}});}
function rxRivalCube(){const L=ai.filter(a=>a.mesh&&a.mesh.visible),p=player.mesh;if(!L.length||!p||!RXR.cube)return;
  let b=L[0],bd=1e9;L.forEach(a=>{const d=a.mesh.position.distanceToSquared(p.position);if(d<bd){bd=d;b=a;}});
  if(bd>200*200)return;const c=RXR.cam,sk=sky.material.uniforms,lin=sk.lin.value,sp=sky.position.clone(),au=renderer.shadowMap.autoUpdate,cur=renderer.getRenderTarget(),q=RX.q.value,m=[RXM.road.value,RXM.water.value];
  c.position.copy(b.mesh.position);c.position.y+=.9;c.updateMatrixWorld(true);const h=[...rxFine(),...L.map(a=>a.mesh)];h.forEach(o=>o.visible=false);renderer.shadowMap.autoUpdate=false;sk.lin.value=1;sky.position.copy(c.position);RX.q.value=RXM.road.value=RXM.water.value=0;
  try{const f=RXR.face;RXR.face=(f+1)%6;renderer.setRenderTarget(RXR.cube,f);renderer.render(scene,c.children[f]);}
  finally{renderer.setRenderTarget(cur);renderer.shadowMap.autoUpdate=au;sk.lin.value=lin;sky.position.copy(sp);RX.q.value=q;RXM.road.value=m[0];RXM.water.value=m[1];h.forEach(o=>o.visible=true);}}
/* parked cars, traffic and the rest of the garage share that trim too: they go back to the plain sky */
function rxOwnTrim(car){if(!ULTRA.on||!car)return;ultraCube();if(ULTRA.car!==car){ULTRA.car=car;ultraPatch(car);}const key=car.uuid+world.uuid+world.children.length+'|'+scene.children.length;if(RXR.key===key)return;RXR.key=key;
  const t=ULTRA.cube.texture,own=new Map(),copy=m=>{if(!m||m.envMap!==t)return m;let c=own.get(m);if(!c){c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.envMap=ULTRA.mats.get(m)||null;own.set(m,c);}return c;};
  const walk=o=>{if(o===car)return;if(o.isMesh&&o.material)o.material=Array.isArray(o.material)?o.material.map(copy):copy(o.material);o.children.forEach(walk);};walk(scene);}
{const ur=ultraReflect;ultraReflect=function(car){rxTry(()=>rxOwnTrim(car));return ur.apply(this,arguments);};}
{const up=ultraUnpatch;ultraUnpatch=function(){RXR.rivals=new WeakSet();RXR.key='';return up.apply(this,arguments);};}
function rxHighCube(faces){if(state.gfx!=='high'||!RX.gl2||!player.mesh)return;ULTRA.on=true;try{ultraReflect(player.mesh,faces);}finally{ULTRA.on=false;}}
{const ur=updateRace;updateRace=function(){if(rxHi())rxRivalSetup();const r=ur.apply(this,arguments);if(!rxHi())return r;if((RXR.n++)%2===0)rxHighCube(1);
  if(ULTRA.cube&&RXR.n%4===0)rxRivalCube();return r;};}
{const gv=garageView;garageView=function(){const r=gv.apply(this,arguments);if((RXR.n++)%2===0)rxHighCube(1);return r;};}
