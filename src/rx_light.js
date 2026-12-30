/* =====================================================================
   LIGHT (v197): cascaded shadows, HDR bloom, colour grading.
   - Three shadow maps instead of one: fine round the car, medium for the
     corner ahead, wide for the hills. Two extra black lights own the outer
     maps; the shader picks the finest map that covers each point.
   - Bright things keep their brightness past white, in half-float buffers,
     so lamps, neon and sun glints bloom and a sunlit wall doesn't.
   - LED strips along the barriers, brighter lamps and windows after dark.
   - Every venue has its own grade: lift, gamma, gain, saturation, contrast.
   High and above; Medium keeps the grade, Low is untouched.
   ===================================================================== */
const RX={gl2:renderer.capabilities.isWebGL2,t:{value:0},q:{value:0},sunW:{value:new THREE.Vector3(.5,.8,.3)}};
const rxHi=()=>RX.gl2&&['high','ultra','cinematic'].includes(state.gfx);
const rxCap=(k,a,b)=>{const s=THREE.ShaderChunk[k];if(!s.includes(a))throw new Error('rx chunk '+k);THREE.ShaderChunk[k]=s.replace(a,b);};

/* ---- cascades ---- */
const RXC={on:null,L:[sun],half:[15,58,230],dist:[90,220,620],n:0,f:new THREE.Vector3(),d:new THREE.Vector3(),r:new THREE.Vector3(),u:new THREE.Vector3(),fw:new THREE.Vector3()};
(()=>{const s=THREE.ShaderChunk.lights_fragment_begin,a=s.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),b=s.indexOf('#pragma unroll_loop_end',a),e=s.indexOf('#endif',b)+6;if(a<0||b<0)return;const old=s.slice(a,e);
  /* the outer maps are soft already: four samples for the middle one, one for the hills */
  const co=i=>`vDirectionalShadowCoord[${i}].xyz+vec3(0.0,0.0,directionalLightShadows[${i}].shadowBias)`;
  const get=i=>i===2?`rxFar(directionalShadowMap[2],${co(2)})`:i===1?`rxMid(directionalShadowMap[1],${co(1)})`:`getShadow(directionalShadowMap[${i}],directionalLightShadows[${i}].shadowMapSize,directionalLightShadows[${i}].shadowBias,directionalLightShadows[${i}].shadowRadius,vDirectionalShadowCoord[${i}])`;
  THREE.ShaderChunk.lights_fragment_begin=s.slice(0,a)+`#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 3 && defined( RE_Direct )
  {getDirectionalDirectLightIrradiance(directionalLights[0],geometry,directLight);
   if(directLight.visible&&receiveShadow){vec2 c0=abs(vDirectionalShadowCoord[0].xy-0.5),c1=abs(vDirectionalShadowCoord[1].xy-0.5),c2=abs(vDirectionalShadowCoord[2].xy-0.5);
    float e0=max(c0.x,c0.y),e1=max(c1.x,c1.y),e2=max(c2.x,c2.y),rs=1.0;
    if(e0<0.48){rs=${get(0)};if(e0>0.42)rs=mix(rs,${get(1)},smoothstep(0.42,0.48,e0));}
    else if(e1<0.48){rs=${get(1)};if(e1>0.42)rs=mix(rs,${get(2)},smoothstep(0.42,0.48,e1));}
    else if(e2<0.5)rs=mix(${get(2)},1.0,smoothstep(0.42,0.49,e2));
    directLight.color*=rs;}
   RE_Direct(directLight,geometry,material,reflectedLight);
   #if NUM_DIR_LIGHTS > 3
   #pragma unroll_loop_start
   for ( int i = 3; i < NUM_DIR_LIGHTS; i ++ ) {
    getDirectionalDirectLightIrradiance( directionalLights[ i ], geometry, directLight );
    RE_Direct( directLight, geometry, material, reflectedLight );
   }
   #pragma unroll_loop_end
   #endif
  }
#else
${old}
#endif`+s.slice(e);})();
rxCap('shadowmap_pars_fragment','float getShadow(',`float rxFar(sampler2D m,vec3 q){return q.z>1.0?1.0:texture2DCompare(m,q.xy,q.z);}
	float rxMid(sampler2D m,vec3 q){if(q.z>1.0)return 1.0;vec2 t=vec2(0.75/2048.0);return 0.25*(texture2DCompare(m,q.xy-t,q.z)+texture2DCompare(m,q.xy+t,q.z)+texture2DCompare(m,q.xy+vec2(t.x,-t.y),q.z)+texture2DCompare(m,q.xy+vec2(-t.x,t.y),q.z));}
	float getShadow(`);
function rxCascades(on){if(on===RXC.on)return;RXC.on=on;
  if(on&&RXC.L.length<3)for(let i=1;i<3;i++){const l=new THREE.DirectionalLight(0,1);l.color.setRGB(0,0,0);l.shadow.mapSize.set(2048,2048);l.shadow.autoUpdate=false;scene.add(l,l.target);RXC.L.push(l);}
  RXC.L.forEach((l,i)=>{if(i){l.visible=l.castShadow=on;}});
  if(!on){const sc=sun.shadow.camera,e=ULTRA.on?42:24;sc.left=sc.bottom=-e;sc.right=sc.top=e;sc.far=190;sc.updateProjectionMatrix();sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;return;}
  RXC.L.forEach((l,i)=>{const c=l.shadow.camera,h=RXC.half[i];c.left=c.bottom=-h;c.right=c.top=h;c.near=1;c.far=RXC.dist[i]*2;c.updateProjectionMatrix();l.shadow.bias=-[.05,.09,.3][i]/c.far;l.shadow.normalBias=[.02,.06,.25][i];});
  const s=2048;if(sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}}
/* each map follows the action in whole texels, so shadow edges hold still while the car moves */
function rxPlace(){RX.sunW.value.copy(sun.position).sub(sun.target.position).normalize();if(!RXC.on)return;const C=RXC,race=state.screen==='race'||state.screen==='pause';C.d.copy(RX.sunW.value);
  C.r.set(0,1,0).cross(C.d).normalize();C.u.crossVectors(C.d,C.r);camera.getWorldDirection(C.fw);C.fw.y=0;C.fw.normalize();C.n++;const base=race&&player.mesh?player.mesh.position:sun.target.position,bx=base.x,by=base.y,bz=base.z;
  C.L.forEach((l,i)=>{if(i===1&&C.n%3||i===2&&C.n%8!==1)return;const a=race?[2,34,150][i]:0,t=2*C.half[i]/l.shadow.mapSize.x;C.f.set(bx,by,bz).addScaledVector(C.fw,a);
    const x=C.f.dot(C.r),y=C.f.dot(C.u);C.f.addScaledVector(C.r,Math.round(x/t)*t-x).addScaledVector(C.u,Math.round(y/t)*t-y);
    l.target.position.copy(C.f);l.position.copy(C.f).addScaledVector(C.d,C.dist[i]);if(i)l.shadow.needsUpdate=true;});}
/* on the circuits the shadows now fall away from the sun you can see */
function rxSunDir(){if(!game||game.mode==='free'||state.screen!=='race'||!rxHi())return;const d=sky.material.uniforms.sunDir.value,e=Math.max(.62,d.y),l=Math.hypot(d.x,d.z)||1,k=Math.sqrt(1-Math.min(.98,e*e)),v=player.veh;if(!v)return;
  sun.position.set(v.x+d.x/l*k*90,(v.hy||0)+e*90,v.z+d.z/l*k*90);sun.target.position.set(v.x,v.hy||0,v.z);}

/* ---- brightness past white: what the film curve clips is kept, and only that blooms ---- */
rxCap('tonemapping_fragment','gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );',`vec3 rxHdr=gl_FragColor.rgb*toneMappingExposure;gl_FragColor.rgb=toneMapping(gl_FragColor.rgb);

  #ifdef STANDARD
   /* lamps glow in full; the sun's glint on paint and wet road only softly */
   float rxLm=smoothstep(0.3,1.2,max(totalEmissiveRadiance.r,max(totalEmissiveRadiance.g,totalEmissiveRadiance.b)));gl_FragColor.rgb+=min(max(rxHdr-3.0,0.0)*mix(0.12,0.45,rxLm),mix(0.35,2.5,rxLm));
  #else
   gl_FragColor.rgb+=min(max(rxHdr-3.0,0.0)*0.45,2.5);
  #endif`);
/* the sky keeps its own colours: only the sun's disc runs past white, and gently */
if(!sky.material.fragmentShader.includes('gl_FragColor=vec4(c,1.0);'))console.warn('sky not fitted');
sky.material.fragmentShader=sky.material.fragmentShader.replace('gl_FragColor=vec4(c,1.0);','if(lin>0.5)c=min(c,vec3(4.5));else c=clamp(c,0.0,1.0)+min(max(c-1.7,0.0)*0.25,0.5);gl_FragColor=vec4(c,1.0);');sky.material.needsUpdate=true;
const RXB={pass:null,set:false};
function rxHdrTargets(){if(!composer||RXB.set||!RX.gl2||!renderer.extensions.get('EXT_color_buffer_float'))return;RXB.set=true;RXB.pass=composer.passes.find(p=>p instanceof THREE.UnrealBloomPass);
  const hf=rt=>{rt.texture.type=THREE.HalfFloatType;rt.dispose();};[composer.renderTarget1,composer.renderTarget2].forEach(hf);if(RXB.pass){const ss=RXB.pass.setSize.bind(RXB.pass);RXB.pass.setSize=(w,h)=>ss(w/2,h/2);RXB.pass.setSize(composer.renderTarget1.width,composer.renderTarget1.height);}
  if(RXB.pass)[RXB.pass.renderTargetBright,...RXB.pass.renderTargetsHorizontal,...RXB.pass.renderTargetsVertical].forEach(hf);}

/* ---- the grade, in the last pass ---- */
const RXG={lift:{value:new THREE.Vector3()},gam:{value:new THREE.Vector3(1,1,1)},gain:{value:new THREE.Vector3(1,1,1)},sc:{value:new THREE.Vector2(1,1)},film:{value:new THREE.Vector2(0,0)},rad:{value:0},shT:{value:new THREE.Vector3(1,1,1)},hiT:{value:new THREE.Vector3(1,1,1)}};   // film, shT, hiT: src/fx_look.js
/* [lift rgb] [gamma rgb] [gain rgb] saturation contrast */
const RX_GRADE={
  forest:[[.012,.004,.02],[1,1,.98],[1.05,1,.94],1.1,1.05],alpine:[[0,.008,.024],[1,1.01,1.05],[.97,1,1.05],1.06,1.06],coast:[[.016,.006,.02],[1.02,1,.98],[1.05,1.01,.95],1.12,1.04],
  city:[[.003,.002,.013],[.98,1,1.05],[1.02,.99,1.06],1.2,1.1],autumn:[[.014,.004,0],[1.03,1,.95],[1.06,1,.92],1.12,1.05],canyon:[[.014,0,.012],[1.02,1,.98],[1.05,.99,.95],1.05,1.06],
  tuscany:[[.012,.006,0],[1.03,1.01,.96],[1.03,1,.92],1.08,1.05],volcano:[[.01,0,.008],[1,.98,.98],[1.08,.98,.93],1.12,1.12],sakura:[[.01,.004,.014],[.98,.96,.98],[.98,.95,.97],1.16,1.1],
  lunar:[[0,0,.01],[1,1,1.02],[1,1,1.02],.9,1.14],synth:[[.02,0,.03],[1,.98,1.04],[1.04,.97,1.08],1.24,1.1],desert:[[.012,.004,0],[1.02,1,.97],[1.04,1,.94],1.06,1.05],
  frGold:[[.014,.004,.016],[1.02,1,.98],[1.05,1,.93],1.1,1.05],frDay:[[0,.004,.01],[1,1,1.01],[1,1,1],1.1,1.05],frNight:[[0,.004,.026],[.98,1,1.05],[.98,1,1.07],1.12,1.08],
  erg:[[.014,.004,0],[1.02,1,.96],[1.05,1,.92],1.08,1.05],frost:[[0,.01,.026],[1,1.01,1.05],[.97,1,1.05],1.05,1.06],savanna:[[.012,.004,0],[1.03,1,.95],[1.05,1,.92],1.1,1.06],
  tropic:[[0,.008,.014],[1,1.01,1.02],[1.02,1.01,.98],1.16,1.05],moor:[[.004,.006,.014],[1,1,1.02],[.98,1,1.02],1.02,1.07],
  garage:[[.004,.004,.008],[1,1,1],[1.02,1,.98],1.05,1.04]};
function rxGradeInit(){const m=sharpen&&sharpen.material;if(!m||m.userData.rx)return;m.userData.rx=true;Object.assign(m.uniforms,{rxLift:RXG.lift,rxGam:RXG.gam,rxGain:RXG.gain,rxSC:RXG.sc,fxFilm:RXG.film,fxRad:RXG.rad,fxShT:RXG.shT,fxHiT:RXG.hiT});
  m.fragmentShader=m.fragmentShader.replace('varying vec2 vUv;','varying vec2 vUv;uniform vec3 rxLift,rxGam,rxGain,fxShT,fxHiT;uniform vec2 rxSC,fxFilm;uniform float fxRad;')
   .replace('vec3 toSRGB(vec3 c){c=max(c,0.0);','vec3 toSRGB(vec3 c){c=max(c,0.0);c=mix(min(c,1.0),min(c,vec3(0.7))+0.3*(1.0-exp(-max(c-0.7,0.0)/0.4)),fxFilm.x);')
   .replace(/gl_FragColor=vec4\(clamp\((.*?),0\.0,1\.0\),c0\.a\);/,`c=clamp($1,0.0,1.0);
    if(fxRad>0.001){vec2 fd=vUv-vec2(0.5,0.56);float fk=fxRad*smoothstep(0.2,0.62,length(fd*vec2(1.15,1.0)))*max(smoothstep(0.24,0.38,abs(fd.x)),step(0.0,fd.y));if(fk>0.001){vec3 fs=c;float fj=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))));for(int i=0;i<6;i++)fs+=tap(-fd*fk*4.0*(float(i)+fj)/6.0);c=fs/7.0;}}
    c=pow(clamp(c*rxGain+rxLift*(1.0-c),0.0,1.0),1.0/rxGam);float l=dot(c,vec3(0.2126,0.7152,0.0722));c=mix(vec3(l),c,rxSC.x);
    c=(c-0.5)*rxSC.y+0.5;c*=mix(fxShT,fxHiT,smoothstep(0.08,0.75,l));vec2 vq=vUv-0.5;c*=1.0-fxFilm.y*smoothstep(0.12,0.62,dot(vq,vq)*1.4);gl_FragColor=vec4(clamp(c,0.0,1.0),c0.a);`);
  if(!/rxGain\+/.test(m.fragmentShader))console.warn('grade not fitted');m.needsUpdate=true;}
const rxV=new THREE.Vector3();
function rxGrade(k){const G=RX_GRADE[state.screen==='garage'?'garage':currentTheme]||RX_GRADE.garage,wx=typeof hdWx!=='undefined'&&hdWx.kind!=='clear'&&state.screen!=='garage';   // rain and fog pull the colour back
  RXG.lift.value.lerp(rxV.fromArray(G[0]),k);RXG.gam.value.lerp(rxV.fromArray(G[1]),k);RXG.gain.value.lerp(rxV.fromArray(G[2]),k);RXG.sc.value.x+=((wx?1+(G[3]-1)*.3:G[3])-RXG.sc.value.x)*k;RXG.sc.value.y+=(G[4]-RXG.sc.value.y)*k;}

/* ---- lamps, neon and windows ---- */
const rxDark=()=>{const T=THEMES[currentTheme]||{};if(['city','synth','frNight'].includes(currentTheme))return 1;if(['alpine','volcano','lunar'].includes(currentTheme))return .7;if(['forest','coast','autumn','canyon','moor','frGold'].includes(currentTheme))return .5;return T.sun&&T.sun[1]<1.5?.7:.12;};
function rxGlow(){const k=rxDark(),seen=new Set();world.traverse(o=>{if(!o.isMesh||!o.material)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(seen.has(m)||!m.color||m.userData.rxNoGlow)return;seen.add(m);
    if(m.isMeshBasicMaterial){if(m.transparent||m.vertexColors||m.toneMapped===false)return;const b=m.userData.rxC||(m.userData.rxC=[m.color.r,m.color.g,m.color.b]);if(Math.max(...b)<.5)return;m.color.setRGB(...b).multiplyScalar(1+k*(m.map?.5:2.6));}
    else if(m.emissive&&m.emissiveIntensity>=.5&&m.emissive.r+m.emissive.g+m.emissive.b>.25){const b=m.userData.rxE||(m.userData.rxE=m.emissiveIntensity);m.emissiveIntensity=b*(1+k*(m.emissiveMap?1:2.2));}});});}
/* a light strip along the inside of both barriers, with a slow run of brightness down it */
const RX_LED={city:[0x2fe8ff,0xff2fa0],synth:[0xff2fa0,0x2fe8ff],alpine:[0x5be3c8,0x9a7cff],volcano:[0xff5a14,0xffa020],lunar:[0x9ad0ff,0xffffff],forest:[0xffa040,0xff6a13],coast:[0x2fe8ff,0xffa050],autumn:[0xffb040,0xff6a13],canyon:[0xff8a30,0xffd060]};
function rxLeds(pts,right,W,closed){const C=RX_LED[currentTheme];if(!C)return;const n=pts.length,P=[],U=[],K=[],I=[],c=new THREE.Color();let v=0;
  [-1,1].forEach((s,k)=>{c.set(C[k]).convertSRGBToLinear();let d=0;const m=closed?n+1:n;for(let i=0;i<m;i++){const p=pts[i%n],r=right[i%n],q=pts[(i+n-1)%n];if(i)d+=p.distanceTo(q);const x=p.x+r.x*s*(W-.05),z=p.z+r.z*s*(W-.05);
      P.push(x,p.y+.86,z,x,p.y+.96,z);U.push(d,0,d,1);K.push(c.r,c.g,c.b,c.r,c.g,c.b);if(i<m-1){I.push(v,v+1,v+2,v+1,v+3,v+2);}v+=2;}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);
  const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});m.userData.rxNoGlow=true;const amp={value:1.2+rxDark()*2.8};
  m.onBeforeCompile=sh=>{sh.uniforms.rxT=RX.t;sh.uniforms.rxAmp=amp;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float rxS;').replace('#include <begin_vertex>','#include <begin_vertex>\nrxS=uv.x;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float rxS;uniform float rxT,rxAmp;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=rxAmp*(0.45+0.9*pow(0.5+0.5*sin(rxS*0.07-rxT*2.6),6.0))*step(0.06,fract(rxS*0.25));');};
  m.customProgramCacheKey=()=>'rx-led';const o=new THREE.Mesh(g,m);o.name='led';o.frustumCulled=false;world.add(o);ambient.push(()=>{amp.value=1.2+rxDark()*2.8;});}

/* ---- into the game ---- */
function rxLightLevel(){rxCascades(rxHi()&&renderer.shadowMap.enabled);RX.q.value=!RX.gl2?0:state.gfx==='cinematic'?16:state.gfx==='ultra'?12:state.gfx==='high'?8:0;
  if(composer){if(rxHi())rxHdrTargets();rxGradeInit();}}
{const ag=applyGfx;applyGfx=function(level){const r=ag.apply(this,arguments);RXC.on=null;rxLightLevel();return r;};}
{const bt=buildTrack;buildTrack=function(def){const r=bt.apply(this,arguments);try{if(!def.open)rxLeds(track.pts,track.right,WALL.track,true);rxGlow();}catch(e){console.warn('glow',e);}rxGrade(1);return r;};}
{const bd=buildDrag;buildDrag=function(D){const r=bd.apply(this,arguments);try{const P=[],R=[];for(let z=-60;z<=D.d+600;z+=20){P.push(new THREE.Vector3(0,0,z));R.push(new THREE.Vector3(1,0,0));}rxLeds(P,R,WALL.drag,false);rxGlow();}catch(e){console.warn('glow',e);}rxGrade(1);return r;};}
{const bi=buildInfinite;buildInfinite=function(){const r=bi.apply(this,arguments);if(state.mode!=='free')try{rxGlow();}catch(e){console.warn('glow',e);}rxGrade(1);return r;};}
/* free roam sets its own lamp levels for the hour; the lit things go further past white as it gets dark */
{const at=frApplyTime;frApplyTime=function(n){const r=at.apply(this,arguments);if(FR.cm)FR.cm.night.forEach(([m])=>{m.emissiveIntensity*=1+n*1.8;});[FR.carLightMat,FR.wheelBulbs&&FR.wheelBulbs.material,FR.lightMat,...(FR.neon||[])].forEach(m=>{if(m&&m.color)m.color.multiplyScalar(1+n*2);});return r;};}
{const ur=updateRace;updateRace=function(dt){const r=ur.apply(this,arguments);rxSunDir();RX.t.value=(RX.t.value+(dt||1/60))%1000;return r;};}
{const cr=composer&&composer.render;if(cr)composer.render=function(){rxPlace();rxGrade(.04);if(RXB.pass){const g=state.screen==='garage'&&!(gview.out&&rhOn()),dk=rxDark();/* out of doors at a property counts as outdoors: a sunlit white roof must not glow */RXB.pass.threshold=RXB.set&&!g&&rxHi()?1.02:.85;RXB.pass.strength=RXB.set&&!g&&rxHi()?.5+.45*dk:.42;RXB.pass.radius=g?.5:.62;}return cr.apply(this,arguments);};}
rxLightLevel();
