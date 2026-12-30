/* =====================================================================
   PARTICLES (v203): tyre smoke, dust, spray and sparks.
   One mesh and one draw. The graphics card moves every particle; a frame
   only writes the new ones, over the oldest. Smoke and dust are lit by the
   venue's sun and sky, break up through a noise pattern as they age, and
   sink into the same fog as everything else.
   ===================================================================== */
const FXP={N:900,i:0,mesh:null,t:0,lo:1e9,hi:-1,due:new WeakMap(),A:null,U:null};
const FX_DUST={canyon:0xb0643c,desert:0xe6dccb,erg:0xd9b98a,savanna:0xb8683c,coast:0xd8c49a,tropic:0xdccba0,alpine:0xf2f6fc,frost:0xf2f6fc,lunar:0xa2a2a6,volcano:0x4a4442,tuscany:0x9a8a5c,forest:0x5c5238,autumn:0x7c6038,sakura:0x8c805a,moor:0x5e5640,synth:0x40305c,city:0x6c6a68,frGold:0x9a8a60,frDay:0x9a8a60,frNight:0x6a6450};
function fxPuffMesh(){if(FXP.mesh)return FXP.mesh;const N=FXP.N,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
  const at=k=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a;};FXP.A=[at('aP'),at('aV'),at('aC'),at('aK')];for(let i=0;i<N;i++)FXP.A[0].array[i*4+3]=-99;g.instanceCount=N;
  FXP.U=Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{fxFa:{value:FXF.a},fxFb:{value:FXF.b},fxFc:{value:FXF.c},t:{value:0},ns:{value:fxNoise()},sunC:{value:new THREE.Color()},skyC:{value:new THREE.Color()},sunV:{value:new THREE.Vector3(0,1,0)}});
  /* aP: place, birth. aV: speed, life. aC: colour, size. aK: kind (0 smoke, 1 spray, 2 spark), growth, lift, strength */
  const m=new THREE.ShaderMaterial({uniforms:FXP.U,fog:true,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec4 aP,aV,aC,aK;uniform float t;varying vec2 vU;varying vec4 vC;varying vec4 vK;varying float vG;
     #include <fog_pars_vertex>
     void main(){float T=t-aP.w,k=T/aV.w;vec4 mvPosition;if(k<0.0||k>=1.0){gl_Position=vec4(2.0,2.0,2.0,1.0);mvPosition=vec4(0.0,0.0,-1.0,1.0);vU=vec2(0.0);vC=vec4(0.0);vK=vec4(0.0);vG=0.0;}
      else{float dr=aK.x>1.5?0.6:1.9;vec3 c=aP.xyz+aV.xyz*(1.0-exp(-dr*T))/dr;c.y+=aK.z*T*(aK.x<0.5?1.0:T);vU=position.xy;vC=aC;vK=vec4(k,aK.x,aK.w,fract(aP.w*7.13+aP.x));
       mvPosition=viewMatrix*vec4(c,1.0);
       if(aK.x>1.5){vec3 d=(viewMatrix*vec4(aV.xyz*exp(-dr*T)+vec3(0.0,2.0*aK.z*T,0.0),0.0)).xyz;vec2 a=normalize(d.xy+vec2(1e-4)),b=vec2(a.y,-a.x);mvPosition.xyz+=vec3(a,0.0)*position.y*min(0.025+length(d)*0.0035,0.11)+vec3(b,0.0)*position.x*aC.w;}
       else{float s=aC.w*(1.0+aK.y*sqrt(k)),r=vK.w*6.28+k*(vK.w-0.5)*2.0;mat2 R=mat2(cos(r),-sin(r),sin(r),cos(r));mvPosition.xy+=position.xy*s;vU=R*position.xy;}
       vG=(c.y-aP.y)+position.y*(aC.w*(1.0+aK.y*sqrt(k)));gl_Position=projectionMatrix*mvPosition;}
      #include <fog_vertex>
     }`,
    fragmentShader:`uniform sampler2D ns;uniform vec3 sunC,skyC;varying vec2 vU;varying vec4 vC,vK;varying float vG;
     #include <common>
     #include <fog_pars_fragment>
     void main(){float r=dot(vU,vU),k=vK.x;if(r>=1.0)discard;float a;vec3 c;
      if(vK.y>1.5){a=(1.0-vU.x*vU.x)*(1.0-k);c=vC.rgb*a*(3.4-2.4*k);gl_FragColor=vec4(c*vK.z,0.0);}
      else{float n=texture2D(ns,vU*0.17+vK.w*vec2(7.0,3.0)).g*0.6+texture2D(ns,vU*0.41+vK.w*vec2(2.0,9.0)).b*0.4;
       a=(1.0-r)*(1.0-r)*smoothstep(k*0.62+0.1,k*0.62+0.42,n+(1.0-r)*0.28)*smoothstep(0.0,0.07,k)*(1.0-k)*vK.z*smoothstep(-0.05,0.3,vG);
       c=vC.rgb*(skyC+sunC*(0.45+0.4*n+0.25*vU.y));gl_FragColor=vec4(c,1.0);}
      if(a<0.004)discard;
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      #include <fog_fragment>
      if(vK.y<1.5)gl_FragColor=vec4(gl_FragColor.rgb*a,a);else gl_FragColor.a=0.0;}`});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;o.name='puffs';return FXP.mesh=o;}
/* one particle: the oldest makes room */
function fxPuff(x,y,z,vx,vy,vz,life,col,size,kind,grow,lift,str){const i=FXP.i,o=i*4,[P,V,C,K]=FXP.A.map(a=>a.array);P[o]=x;P[o+1]=y;P[o+2]=z;P[o+3]=FXP.t;V[o]=vx;V[o+1]=vy;V[o+2]=vz;V[o+3]=life;C[o]=col.r;C[o+1]=col.g;C[o+2]=col.b;C[o+3]=size;K[o]=kind;K[o+1]=grow;K[o+2]=lift;K[o+3]=str;
  FXP.i=(i+1)%FXP.N;FXP.lo=Math.min(FXP.lo,i);FXP.hi=Math.max(FXP.hi,i);}
const fxR=()=>Math.random()-.5,FXC={smoke:new THREE.Color(.82,.83,.86),spray:new THREE.Color(.74,.78,.84),dust:new THREE.Color(),spark:new THREE.Color(1,.52,.16)};
/* how many this frame, at a rate a second */
function fxRate(key,k,rate,dt){let D=FXP.due.get(key);if(!D)FXP.due.set(key,D={});const n=(D[k]||0)+rate*dt,w=Math.floor(n);D[k]=n-w;return Math.min(w,6);}
/* one car: c its place, sizes and speeds; what its tyres are doing decides what comes off them */
function fxCar(id,c,dt,near){const {x,y,z,fx,fz,lx,lz,L,W,u,vx,vz}=c,sp=Math.hypot(vx,vz),back=-L*.3,side=W*.42,at=(s,b)=>[x+lx*s+fx*b,y+.1,z+lz*s+fz*b],q=near?1:.45;
  const wheel=(n,f)=>{for(let i=0;i<n;i++)f(...at((Math.random()<.5?-1:1)*side,back+fxR()*.3));};
  if(c.wet>.3&&sp>9){wheel(fxRate(id,'w',Math.min(1,(sp-9)/38)*c.wet*95*q,dt),(X,Y,Z)=>fxPuff(X,Y,Z,vx*.62+fxR()*2.4,1+Math.random()*(1+sp*.035),vz*.62+fxR()*2.4,.55+Math.random()*.6,FXC.spray,.22+Math.random()*.2,1,3.4+sp*.05,-.9,.2+Math.min(.22,sp*.004)));return;}
  if(c.loose>0&&sp>4){wheel(fxRate(id,'d',Math.min(1,sp/24)*70*c.loose*q,dt),(X,Y,Z)=>fxPuff(X,Y,Z,vx*.3+fxR()*2.6,.6+Math.random()*1.5,vz*.3+fxR()*2.6,1.2+Math.random()*1.5,FXC.dust,.3+Math.random()*.3,0,4.6,.25,.42));return;}
  if(c.smoke>.05)wheel(fxRate(id,'s',c.smoke*80*q,dt),(X,Y,Z)=>fxPuff(X,Y,Z,vx*.18+fxR()*1.6,.35+Math.random()*.6,vz*.18+fxR()*1.6,1.1+Math.random()*1.3,FXC.smoke,.24+Math.random()*.2,0,4.4,.5,.12+.26*Math.min(1,c.smoke)));}
function fxSparks(v,dt){if(!v.scrape||Math.abs(v.u)<8)return;const f=v.fwd,l=v.left,[L,W]=v.car.dims;let s=Math.random()<.5?-1:1;if(track&&!track.open&&game.idx!=null){const r=track.right[game.idx];s=Math.sign(lateralOffset(v.x,v.z,game.idx))*Math.sign(r.x*l[0]+r.z*l[1]||1)||1;}
  const n=fxRate(v,'k',Math.min(1,Math.abs(v.u)/40)*150,dt);for(let i=0;i<n;i++){const b=fxR()*L*.9;fxPuff(v.x+l[0]*s*W*.52+f[0]*b,(v.y||v.hy||0)+.25+Math.random()*.5,v.z+l[1]*s*W*.52+f[1]*b,v.vx*(.35+Math.random()*.5)-l[0]*s*Math.random()*4,1+Math.random()*3.4,v.vz*(.35+Math.random()*.5)-l[1]*s*Math.random()*4,.3+Math.random()*.55,FXC.spark,.004+Math.random()*.005,2,0,-4.9,1);}}
function fxPuffTick(dt){const g=game;if(!g||state.screen!=='race'||state.gfx==='low'||!RX.gl2)return;const m=fxPuffMesh();if(m.parent!==world){world.add(m);RXS.small.push(m);}FXP.t+=dt;if(FXP.t>4000){FXP.t=0;for(let i=0;i<FXP.N;i++)FXP.A[0].array[i*4+3]=-99;FXP.lo=0;FXP.hi=FXP.N-1;}
  const T=THEMES[currentTheme]||{},wet=Math.max(T.wet?.6:0,HD_WET.value>.9?1:HD_WET.value*.5),open=!!(track&&track.open),v=player.veh,U=FXP.U;U.t.value=FXP.t;FXC.dust.set(FX_DUST[currentTheme]||0x9a8a6a).convertSRGBToLinear();
  U.sunC.value.copy(sun.color).multiplyScalar(sun.intensity*.3);U.skyC.value.copy(hemi.color).lerp(hemi.groundColor,.3).multiplyScalar(hemi.intensity*.42);
  if(v&&!v.air&&!v.fly){const sp=Math.hypot(v.vx,v.vz),loose=open||v.surface<.9,spin=g.started!==false&&v.throttle>0&&v.u<11&&v.u>.2?1-v.u/11:0,slide=sp>5?Math.max(0,Math.max(Math.abs(v.ar||0),Math.abs(v.af||0)*.7)-.09)*4.5:0,lock=v.brake>0&&v.u>14?.16+(v.hb?.5:0):v.hb&&sp>6?.8:0;
    fxCar(v,{x:v.x,y:v.y||v.hy||0,z:v.z,fx:v.fwd[0],fz:v.fwd[1],lx:v.left[0],lz:v.left[1],L:v.car.dims[0],W:v.car.dims[1],u:v.u,vx:v.vx,vz:v.vz,wet:loose&&!open?0:wet,loose:loose?(wet>.9?.35:1):0,smoke:Math.min(1.2,spin*.42+slide+lock)},dt,true);fxSparks(v,dt);}
  ai.forEach(a=>{const o=a.mesh;if(!o||!o.visible)return;const p=o.position,d=Math.hypot(p.x-camera.position.x,p.z-camera.position.z);if(d>140)return;const s=a.veh?a.veh.u:a.v||0,y=o.rotation.y,fx=Math.sin(y),fz=Math.cos(y),go=s>.2&&s<10?.35*(1-s/10):0;
    fxCar(a,{x:p.x,y:p.y,z:p.z,fx,fz,lx:fz,lz:-fx,L:a.car.dims[0],W:a.car.dims[1],u:s,vx:fx*s,vz:fz*s,wet,loose:open?.8:0,smoke:go},dt,d<45);});
  const R=FXP.A[0].updateRange;if(FXP.hi>=0&&R.count>=0){FXP.lo=Math.min(FXP.lo,R.offset/4);FXP.hi=Math.max(FXP.hi,(R.offset+R.count)/4-1);}   // not sent yet: a frame was skipped
  if(FXP.hi>=0){const whole=FXP.hi-FXP.lo>FXP.N*.7;FXP.A.forEach(a=>{a.updateRange.offset=whole?0:FXP.lo*4;a.updateRange.count=(whole?FXP.N:FXP.hi-FXP.lo+1)*4;a.needsUpdate=true;});FXP.lo=1e9;FXP.hi=-1;}}
{const ur=updateRace;updateRace=function(dt){const r=ur.apply(this,arguments);fxPuffTick(dt||1/60);return r;};}
{const sr=startRace;startRace=function(){const r=sr.apply(this,arguments);if(FXP.mesh&&state.screen==='race'){for(let i=0;i<FXP.N;i++)FXP.A[0].array[i*4+3]=-99;FXP.lo=0;FXP.hi=FXP.N-1;}return r;};}
