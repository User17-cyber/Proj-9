/* =====================================================================
   CINEMATIC LIGHT AND REFLECTIONS (v185)
   - Image-based light from the real surroundings: the scene round the car
     is rendered into a cube and pre-filtered, and that replaces the sky
     gradient as the light every surface reflects and is lit by. In a
     garage it is taken once per room (and again when the weather or the
     décor changes); on the road at the start and every 800 m.
   - The live cube round the player's car at 512 instead of 256, three faces
     a frame, so reflections in the paint are sharp and current.
   - Glossy floors in every garage: the room is drawn a second time mirrored
     in the floor, and the floor shows that reflection blurred by its own
     roughness and weighted by the Fresnel term - polished concrete, epoxy,
     marble and stone all reflect the car standing on them.
   ===================================================================== */
const HDE={pm:null,env:null,key:'',pos:new THREE.Vector3(1e9,0,0),wait:0,again:0};
const cineOn=()=>state.gfx==='cinematic';
/* The surroundings go into a float cube first (PMREM's own scene capture writes RGBE, and shader materials that
   leave alpha at 1 read back as 2^127 - the light map came out NaN and turned the whole room black). three r128's
   cube-to-PMREM step mirrors x for render-target cubes, so the world is drawn mirrored in x to cancel it. */
function hdCapture(at){const pm=HDE.pm||(HDE.pm=new THREE.PMREMGenerator(renderer));
  if(!HDE.cube){HDE.cube=new THREE.WebGLCubeRenderTarget(256,{type:renderer.capabilities.isWebGL2?THREE.HalfFloatType:THREE.UnsignedByteType,format:THREE.RGBAFormat,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});HDE.cam=new THREE.CubeCamera(.3,3000,HDE.cube);}
  /* light the capture with the theme's plain sky light, never the previous capture: room lit by its own last
     capture brightens itself every pass and runs away */
  const base=HDE.env&&scene.environment===HDE.env.texture?HDE.base:scene.environment;if(HDE.base&&HDE.base!==base)HDE.base.dispose();HDE.base=base;
  const sk=sky.material.uniforms,lin=sk.lin.value,sp=sky.position.clone(),auto=renderer.shadowMap.autoUpdate,tm=renderer.toneMapping,
    pv=player.mesh?player.mesh.visible:null,st=typeof streaks!=='undefined'&&streaks?streaks.visible:null,cur=renderer.getRenderTarget();
  let rt=null;
  try{scene.scale.x=-1;sky.position.copy(at);sk.lin.value=1;renderer.toneMapping=THREE.NoToneMapping;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
    scene.environment=base;if(pv!=null)player.mesh.visible=false;if(st!=null)streaks.visible=false;scene.updateMatrixWorld(true);
    HDE.cam.near=.3;HDE.cam.far=Math.min(camera.far,3000);HDE.cam.children.forEach(c=>{c.far=HDE.cam.far;c.updateProjectionMatrix();});
    HDE.cam.position.set(-at.x,at.y,at.z);HDE.cam.updateMatrixWorld(true);HDE.cam.update(renderer,scene);
    rt=pm.fromCubemap(HDE.cube.texture);}
  catch(e){console.warn('env capture',e);}
  finally{scene.scale.x=1;scene.updateMatrixWorld(true);sky.position.copy(sp);sk.lin.value=lin;renderer.toneMapping=tm;renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=true;
    if(pv!=null)player.mesh.visible=pv;if(st!=null)streaks.visible=st;renderer.setRenderTarget(cur);}
  if(!rt){scene.environment=HDE.env?HDE.env.texture:base;return;}if(HDE.env)HDE.env.dispose();HDE.env=rt;scene.environment=rt.texture;HDE.pos.copy(at);}
function hdEnvTick(dt){if(!cineOn())return;const garage=state.screen==='garage',key=[state.screen,currentTheme,wxLive,currentRoomId,garage?world.children.length:0,typeof hdWx!=='undefined'?hdWx.kind:''].join('|');
  const at=new THREE.Vector3();if(garage)at.set(0,1.3,0);else if(player.mesh){player.mesh.getWorldPosition(at);at.y+=1.6;}else at.copy(camera.position);
  if(key!==HDE.key){HDE.key=key;HDE.wait=.25;HDE.again=garage?1.6:1.2;return;}   // let the room or track finish building, and the car reach the grid
  if(HDE.wait>0){HDE.wait-=dt;if(HDE.wait<=0)hdCapture(at);return;}
  if(HDE.again>0){HDE.again-=dt;if(HDE.again<=0)hdCapture(at);return;}   // a second look once late models and décor are in
  if(!garage&&at.distanceTo(HDE.pos)>800)hdCapture(at);}

/* ---- the live cube: 512 and three faces a frame on Cinematic ---- */
{const ur=ultraReflect;ultraReflect=function(car,faces){if(cineOn()){ultraCube();if(ULTRA.cube.width!==512)ULTRA.cube.setSize(512,512);faces=drs.on&&drs.scale<devicePixelRatio*.9?1:2;}   /* v202: one face a frame while Auto is below the screen's own density */else if(ULTRA.cube&&ULTRA.cube.width!==256)ULTRA.cube.setSize(256,256);return ur.call(this,car,faces);};}

/* ---- glossy garage floors ---- */
const HDM={on:false,floor:null,h:0,rt:null,vcam:new THREE.PerspectiveCamera(),tm:{value:new THREE.Matrix4()},tex:{value:null},str:{value:.9},
  plane:new THREE.Plane(),n:new THREE.Vector3(0,1,0),p:new THREE.Vector3(),cp:new THREE.Vector3(),rot:new THREE.Matrix4(),look:new THREE.Vector3(),tgt:new THREE.Vector3(),view:new THREE.Vector3(),clip:new THREE.Vector4(),q:new THREE.Vector4()};
function hdFindFloor(){let best=null,area=0;const bb=new THREE.Box3();
  world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible||!o.material||Array.isArray(o.material)||o.type==='Reflector')return;const m=o.material;
    if(!(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)||m.transparent||m.roughness>.8)return;
    bb.setFromObject(o);const sx=bb.max.x-bb.min.x,sz=bb.max.z-bb.min.z,sy=bb.max.y-bb.min.y,a=sx*sz;
    if(sy<.06&&a>12&&bb.max.y>-.25&&bb.max.y<.3&&Math.abs(bb.min.x+bb.max.x)<sx&&Math.abs(bb.min.z+bb.max.z)<sz&&a>area){area=a;best=o;}});
  return best?{mesh:best,h:new THREE.Box3().setFromObject(best).max.y}:null;}
function hdFloorMat(m){const c=m.clone();c.envMapIntensity=(m.envMapIntensity||1)*.55;
  c.onBeforeCompile=sh=>{sh.uniforms.hdMirTex=HDM.tex;sh.uniforms.hdMirMat=HDM.tm;sh.uniforms.hdMirStr=HDM.str;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec4 vMirUV;uniform mat4 hdMirMat;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvMirUV=hdMirMat*modelMatrix*vec4(transformed,1.0);');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vMirUV;uniform sampler2D hdMirTex;uniform float hdMirStr;')
     .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`{vec2 muv=vMirUV.xy/vMirUV.w+normal.xz*0.015;float r=clamp(roughnessFactor,0.0,1.0);
        vec3 refl=textureLod(hdMirTex,muv,r*6.0).rgb;float fr=0.04+0.96*pow(1.0-clamp(dot(normal,geometry.viewDir),0.0,1.0),5.0);
        outgoingLight+=refl*hdMirStr*mix(fr,1.0,0.12)*pow(1.0-r,1.6);}
      gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);};
  c.customProgramCacheKey=()=>'hd-mirror';return c;}
function hdFloorSetup(){HDM.on=false;if(!cineOn()||state.screen!=='garage')return;let refl=false;world.traverse(o=>{if(o.type==='Reflector')refl=true;});if(refl||!renderer.capabilities.isWebGL2)return;
  const f=hdFindFloor();if(!f)return;
  if(!HDM.rt){HDM.rt=new THREE.WebGLRenderTarget(1024,1024,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,generateMipmaps:true});HDM.tex.value=HDM.rt.texture;}
  if(!f.mesh.userData.hdMir){f.mesh.material=hdFloorMat(f.mesh.material);f.mesh.userData.hdMir=true;}HDM.floor=f.mesh;HDM.h=f.h;HDM.on=true;}
function hdMirrorRender(){if(!HDM.on||!HDM.floor||!HDM.floor.parent||state.screen!=='garage')return;const M=HDM,v=M.vcam;
  M.p.set(camera.position.x,M.h,camera.position.z);M.cp.setFromMatrixPosition(camera.matrixWorld);M.view.subVectors(M.p,M.cp);if(M.view.dot(M.n)>0)return;
  M.view.reflect(M.n).negate().add(M.p);M.rot.extractRotation(camera.matrixWorld);M.look.set(0,0,-1).applyMatrix4(M.rot).add(M.cp);M.tgt.subVectors(M.p,M.look).reflect(M.n).negate().add(M.p);
  v.position.copy(M.view);v.up.set(0,1,0).applyMatrix4(M.rot).reflect(M.n);v.lookAt(M.tgt);v.far=camera.far;v.near=camera.near;v.updateMatrixWorld();v.projectionMatrix.copy(camera.projectionMatrix);
  M.tm.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
  M.plane.setFromNormalAndCoplanarPoint(M.n,M.p).applyMatrix4(v.matrixWorldInverse);M.clip.set(M.plane.normal.x,M.plane.normal.y,M.plane.normal.z,M.plane.constant);
  const e=v.projectionMatrix.elements;M.q.set((Math.sign(M.clip.x)+e[8])/e[0],(Math.sign(M.clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);M.clip.multiplyScalar(2/M.clip.dot(M.q));
  e[2]=M.clip.x;e[6]=M.clip.y;e[10]=M.clip.z+1-.003;e[14]=M.clip.w;
  const cur=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,sk=sky.material.uniforms,lin=sk.lin.value;HDM.floor.visible=false;renderer.shadowMap.autoUpdate=false;sk.lin.value=1;
  try{renderer.setRenderTarget(M.rt);renderer.clear();renderer.render(scene,v);}finally{renderer.setRenderTarget(cur);HDM.floor.visible=true;renderer.shadowMap.autoUpdate=auto;sk.lin.value=lin;}}
{const sc=showcase;showcase=function(){const r=sc.apply(this,arguments);HDM.on=false;HDM.floor=null;HDE.key='';setTimeout(hdFloorSetup,60);return r;};}
{const gv=garageView;garageView=function(dt){const r=gv.apply(this,arguments);if(cineOn())hdMirrorRender();return r;};}
