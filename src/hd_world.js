/* =====================================================================
   CINEMATIC (v185): the top graphics level, above Ultra. Everything Ultra
   has, plus the car surfaces, light, reflections and image of hd_*.js, and:
   - roads drawn at 2048 with real normal maps (each stone of the aggregate,
     every crack and joint catches the light) instead of 1024 bump maps;
   - weather on the road (every level): some races run in rain, a storm,
     fog or under cloud. Rain falls as lit streaks that move with the wind
     and the car, the asphalt darkens and turns glossy, and puddles mirror
     the sky; fog closes the horizon in. Garages get the same rain.
   ===================================================================== */
GFX.cinematic={pr:3,minPr:.85,shadow:4096,post:true,botModels:true,far:4000,ss:true};

/* ---- 2K roads with normal maps ---- */
function hdNormalFromBump(bt,str){const cv=bt.image,w=cv.width,h=cv.height,src=cv.getContext('2d').getImageData(0,0,w,h).data,out=document.createElement('canvas');out.width=w;out.height=h;
  const og=out.getContext('2d'),od=og.createImageData(w,h),D=od.data,H=(x,y)=>src[(((y+h)%h)*w+((x+w)%w))*4]/255;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(H(x+1,y-1)+2*H(x+1,y)+H(x+1,y+1))-(H(x-1,y-1)+2*H(x-1,y)+H(x-1,y+1)),dy=(H(x-1,y+1)+2*H(x,y+1)+H(x+1,y+1))-(H(x-1,y-1)+2*H(x,y-1)+H(x+1,y-1));
    let nx=-dx*str,ny=dy*str,nz=1;const l=Math.hypot(nx,ny,nz);const i=(y*w+x)*4;D[i]=(nx/l*.5+.5)*255;D[i+1]=(ny/l*.5+.5)*255;D[i+2]=(nz/l*.5+.5)*255;D[i+3]=255;}
  og.putImageData(od,0,0);const t=new THREE.CanvasTexture(out);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=MAXANISO;t.encoding=THREE.LinearEncoding;return t;}
let HD_ROADS=false;
function hdRoads(){if(HD_ROADS)return;HD_ROADS=true;
  [[asphaltMat,roadLayers(2048,'dash',true)],[laneMat,roadLayers(2048,'solid',false)]].forEach(([m,L])=>{m.map=L.color;m.roughnessMap=L.rough;m.normalMap=hdNormalFromBump(L.bump,2.2);m.normalScale=new THREE.Vector2(.85,.85);m.bumpMap=null;m.needsUpdate=true;});}

/* ---- wet surfaces: one uniform drives every road, kerb and pavement material ---- */
const HD_WET={value:0},HD_RIP={value:new THREE.Vector2(0,0)};   // rain on standing water: time, how hard it falls
function hdWetMat(m){if(!m||m.userData.hdWet)return;m.userData.hdWet=true;const prev=m.onBeforeCompile,pk=m.customProgramCacheKey&&m.customProgramCacheKey!==THREE.Material.prototype.customProgramCacheKey?m.customProgramCacheKey.bind(m):null;
  m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);sh.uniforms.hdWet=HD_WET;sh.uniforms.hdRip=HD_RIP;
    if(!/varying vec3 vWetW;/.test(sh.vertexShader))sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWetW;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWetW=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vWetW;uniform float hdWet;uniform vec2 hdRip;
      float wetN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);float a=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(12.99,78.23)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(12.99,78.23)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(12.99,78.23)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
      /* rings spreading from each drop, two sizes, a new place every time */
      vec2 wetRip(vec2 p){vec2 s=vec2(0.0);for(int k=0;k<2;k++){vec2 q=p*(k==0?2.6:4.3)+float(k)*17.3,i=floor(q),f=fract(q)-0.5;float h=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5),t=hdRip.x*1.4+h,a=fract(t),h1=fract(sin(dot(i+floor(t),vec2(39.35,11.14)))*24634.6);
        vec2 o=f-(vec2(h1,fract(h1*57.3))-0.5)*0.5;float r=length(o),w=r-a*0.32;s+=o/max(r,0.001)*sin(w*60.0)*smoothstep(0.08,0.0,abs(w))*(1.0-a);}return s;}`)
     .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      float hdPud=0.0;if(hdWet>0.0){hdPud=smoothstep(0.55,0.72,wetN(vWetW.xz*0.11)*0.7+wetN(vWetW.xz*0.37)*0.3)*hdWet;
        diffuseColor.rgb*=mix(1.0,0.52,hdWet);roughnessFactor=mix(roughnessFactor,mix(0.32,0.04,hdPud),hdWet);}`)
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,normalize((viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz),hdPud*0.85));if(hdRip.y>0.0){float rd=smoothstep(45.0,10.0,length(vViewPosition));if(rd>0.0){vec2 rp=wetRip(vWetW.xz)*rd*hdRip.y*mix(0.05,0.2,hdPud);normal=normalize(normal+(viewMatrix*vec4(rp.x,0.0,rp.y,0.0)).xyz);}}');};
  m.customProgramCacheKey=()=>(pk?pk():'')+'|hdwet';m.needsUpdate=true;}

/* ---- GPU rain: streaks on camera-facing quads, wrapped round the camera, skipped inside up to three dry boxes ---- */
function hdRainMesh(n,opt){const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));q.setIndex([0,1,2,0,2,3]);
  const off=new Float32Array(n*3);for(let i=0;i<n*3;i++)off[i]=Math.random();q.setAttribute('off',new THREE.InstancedBufferAttribute(off,3));q.instanceCount=n;
  const U={cam:{value:new THREE.Vector3()},t:{value:0},R:{value:opt.R||26},H:{value:opt.H||22},spd:{value:opt.spd||20},slant:{value:new THREE.Vector2(opt.sx||.08,opt.sz||0)},len:{value:opt.len||.9},wid:{value:opt.wid||.011},
    op:{value:opt.op||.33},col:{value:new THREE.Color(opt.col||0xc8d2de)},low:{value:opt.low==null?-1e4:opt.low},dryA:{value:[0,1,2].map(()=>new THREE.Vector4(0,-1,0,-1))},dryT:{value:[0,0,0]}};
  (opt.dry||[]).slice(0,3).forEach((b,k)=>{U.dryA.value[k].set(b[0],b[1],b[2],b[3]);U.dryT.value[k]=b[4];});
  const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:false,
    vertexShader:`attribute vec3 off;uniform vec3 cam;uniform float t,R,H,spd,len,wid,low;uniform vec2 slant;uniform vec4 dryA[3];uniform float dryT[3];varying vec2 vU;varying float vA;
     void main(){float S=R*2.0;vec3 dir=normalize(vec3(slant.x,-1.0,slant.y));float ph=off.y;
      float fall=mod(ph*H+t*spd*(0.85+off.x*0.3),H);vec3 p=vec3(cam.x+mod(off.x*S-cam.x-dir.x*t*spd,S)-R,max(low,cam.y-H*0.35)+H-fall,cam.z+mod(off.z*S-cam.z-dir.z*t*spd,S)-R);
      float hide=0.0;for(int k=0;k<3;k++){vec4 b=dryA[k];if(p.x>b.x&&p.x<b.y&&p.z>b.z&&p.z<b.w&&p.y<dryT[k])hide=1.0;}
      vec3 vd=normalize(p-cameraPosition),side=normalize(cross(dir,vd));vec3 w=p-dir*len*position.y+side*wid*(position.x-0.5);
      vU=position.xy;vA=(1.0-hide)*smoothstep(R,R*0.6,length(p.xz-cam.xz));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0);}`,
    fragmentShader:`uniform vec3 col;uniform float op;varying vec2 vU;varying float vA;
     void main(){float a=vA*op*smoothstep(0.0,0.35,vU.y)*smoothstep(1.0,0.6,vU.y)*(1.0-abs(vU.x-0.5)*2.0);if(a<0.003)discard;gl_FragColor=vec4(col,a);}`});
  const mesh=new THREE.Mesh(q,m);mesh.frustumCulled=false;mesh.renderOrder=5;mesh.userData.U=U;return mesh;}

/* ---- race weather ---- */
const HD_WX_LOOK={overcast:{sky:[0x5a6470,0x7a848e,0x9aa2aa],fog:[0x9aa2aa,180,1400],sun:.35,hemi:1.05,exp:.95,cov:1.05,col:0x8a929a,env:[0xb0b6bc,0x8a9096,0x3a3e42],wet:0},
  rain:{sky:[0x3a424c,0x56606a,0x6e7882],fog:[0x6a747e,60,700],sun:.18,hemi:.85,exp:.9,cov:1.3,col:0x5a626c,env:[0x8a949e,0x5a6068,0x2a2e34],wet:1,drops:9000,spd:22,op:.3},
  storm:{sky:[0x0e1218,0x1e242c,0x2e3640],fog:[0x2a3038,40,520],sun:.08,hemi:.6,exp:.8,cov:1.7,col:0x262c34,env:[0x4a525c,0x30343a,0x101216],wet:1,drops:14000,spd:28,op:.36,bolts:true},
  fog:{sky:[0x8a929a,0xa4acb4,0xb4bcc4],fog:[0xb4bcc4,8,230],sun:.4,hemi:1.0,exp:.95,cov:1.6,col:0xb8c0c8,env:[0xc0c6cc,0xa0a6ac,0x60666c],wet:.35}};
const hdWx={kind:'clear',theme:null,rain:null,bolt:0};
function hdWxRoll(){const T=THEMES[currentTheme]||{};if(T.indoor||T.skyMode||T.wet||['lunar','synth','volcano','desert','canyon'].includes(currentTheme))return 'clear';
  const r=Math.random();return r<.6?'clear':r<.76?'rain':r<.83?'storm':r<.91?'fog':'overcast';}
function hdWxApply(kind){if(kind==='clear'&&hdWx.kind!=='clear'&&hdWx.theme===currentTheme)applyTheme(currentTheme);   // weather clearing: lay the region's own sky back
  hdWx.kind=kind;hdWx.theme=currentTheme;if(hdWx.rain){hdWx.rain.parent&&hdWx.rain.parent.remove(hdWx.rain);hdWx.rain=null;}
  const W=HD_WX_LOOK[kind];HD_WET.value=W?W.wet:0;HD_RIP.value.y=W&&W.drops?1:0;if(!W)return;const T=THEMES[currentTheme],u=sky.material.uniforms;
  u.top.value.set(W.sky[0]);u.mid.value.set(W.sky[1]);u.hor.value.set(W.sky[2]);u.cov.value=W.cov;u.cloudCol.value.set(W.col);u.starAmt.value=0;u.sunPow.value=Math.max(u.sunPow.value,4000);
  scene.fog.color.set(W.fog[0]);scene.fog.near=W.fog[1];scene.fog.far=Math.min(T.fog[2],W.fog[2]);sun.intensity=T.sun[1]*W.sun;hemi.intensity=T.hemi[2]*W.hemi;renderer.toneMappingExposure=T.exposure*W.exp;
  const E=T.env||T.sky;buildEnv(hexMix(E[0],W.env[0],.7),hexMix(E[1],W.env[1],.7),hexMix(E[2],W.env[2],.7));
  if(W.drops){const n=state.gfx==='low'?W.drops/3:state.gfx==='medium'?W.drops/1.6:W.drops;hdWx.rain=hdRainMesh(n|0,{spd:W.spd,op:W.op,R:28,H:24,sx:.1,col:kind==='storm'?0x9aa6b6:0xc8d2de});world.add(hdWx.rain);}}
function hdWxTick(dt){if(hdWx.kind==='clear')return;
  if(hdWx.kind!=='clear'&&hdWx.theme!==currentTheme)hdWxApply(hdWx.kind);   // a new region re-laid the sky: lay the weather back over it
  const r=hdWx.rain;if(r){const U=r.userData.U;U.t.value+=dt;HD_RIP.value.x=(HD_RIP.value.x+dt)%1000;U.cam.value.copy(camera.position);const v=player.veh;if(v&&isFinite(v.u)){const k=.6/U.spd.value,vx=v.u*Math.sin(v.yaw||0),vz=v.u*Math.cos(v.yaw||0);U.slant.value.set(Math.max(-1.5,Math.min(1.5,.1-vx*k)),Math.max(-1.5,Math.min(1.5,-vz*k)));}
    if(typeof rainSound==='function')rainSound(hdWx.kind==='storm'?.1:.06);}
  const W=HD_WX_LOOK[hdWx.kind];if(W&&W.bolts){hdWx.bolt-=dt;const u=sky.material.uniforms;if(hdWx.bolt<0){hdWx.bolt=4+Math.random()*9;hdWx.flash=.35;}
    if(hdWx.flash>0){hdWx.flash-=dt;const f=hdWx.flash>.2||(hdWx.flash>.08&&hdWx.flash<.14)?1:0;hemi.intensity=(THEMES[currentTheme].hemi[2]*W.hemi)*(1+f*2.5);}}}
{const sr=startRace;startRace=function(){const r=sr.apply(this,arguments);if(state.screen==='race'||game){hdWxApply(hdWxRoll());}return r;};}
{const ur=updateRace;updateRace=function(dt){const r=ur.apply(this,arguments);hdWxTick(dt||1/60);return r;};}
{const sc=showcase;showcase=function(){hdWx.kind='clear';hdWx.rain=null;HD_WET.value=0;HD_RIP.value.y=0;return sc.apply(this,arguments);};}
/* every road, kerb and lane picks up the wet look */
[asphaltMat,laneMat,curbMat].forEach(hdWetMat);

/* ---- garage rain on Cinematic: the same lit streaks, kept out of the room ---- */
{const pf=precipFx;precipFx=function(cfg,W,kind){if(state.gfx!=='cinematic'||!W.drops)return pf.apply(this,arguments);
  const mesh=hdRainMesh(W.drops,{spd:kind==='storm'?26:19,op:kind==='storm'?.34:.28,R:24,H:30,sx:kind==='storm'?.22:.07,low:cfg.low,dry:cfg.dry,col:kind==='storm'?0x9aa6b6:0xc8d2de});world.add(mesh);
  const quiet=cfg.low<-10?.5:1;addTick(dt=>{const U=mesh.userData.U;U.t.value+=dt;U.cam.value.copy(camera.position);rainSound((kind==='storm'?.1:.06)*quiet);});};}
{const ag=applyGfx;applyGfx=function(level){ag.apply(this,arguments);if(state.gfx==='cinematic')hdRoads();};}
