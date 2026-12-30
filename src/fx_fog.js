/* =====================================================================
   VOLUMETRIC FOG (v203), for the country far behind the race.
   - Air has height: haze lies in the low ground and thins upward, so hills
     and towers stand out of it, and it glows round the sun. Worked out
     per pixel for every material, Medium and above.
   - On Ultra and Cinematic, banks of mist drift through the distance. They
     are marched along each ray at quarter size, lit by the sun through the
     shadow map, so ridges and trees throw shafts into them.
   - Nothing starts closer than the car ahead: the road stays clear.
   ===================================================================== */
const FXF={a:new Float32Array(4),b:new Float32Array(4),c:new Float32Array(4),base:null,t:0,amt:0};   // a: sun, on. b: glow, falloff. c: floor, density, start
{const add={fxFa:{value:FXF.a},fxFb:{value:FXF.b},fxFc:{value:FXF.c}};Object.values(THREE.ShaderLib).forEach(L=>{if(L.uniforms&&L.uniforms.fogColor)Object.assign(L.uniforms,add);});
  THREE.ShaderChunk.fog_pars_vertex=THREE.ShaderChunk.fog_pars_vertex.replace('varying float fogDepth;','varying float fogDepth;varying vec3 fxFw;');
  THREE.ShaderChunk.fog_vertex=THREE.ShaderChunk.fog_vertex.replace('fogDepth = - mvPosition.z;','fogDepth = - mvPosition.z;fxFw=vec3(dot(viewMatrix[0].xyz,mvPosition.xyz),dot(viewMatrix[1].xyz,mvPosition.xyz),dot(viewMatrix[2].xyz,mvPosition.xyz));');
  THREE.ShaderChunk.fog_pars_fragment=THREE.ShaderChunk.fog_pars_fragment.replace('varying float fogDepth;','varying float fogDepth;varying vec3 fxFw;uniform vec4 fxFa,fxFb,fxFc;');
  rxCap('fog_fragment','gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',`vec3 fxCol=fogColor;
	if(fxFa.w>0.0){float fxL=length(fxFw);vec3 fxR=fxFw/max(fxL,0.001);float fxK=fxR.y*fxFb.w,fxT=clamp(fxK*fxL,-5.0,40.0),fxI=abs(fxT)<0.001?fxL:(1.0-exp(-fxT))/fxK;
	 float fxO=fxFc.y*exp(-clamp((cameraPosition.y-fxFc.x)*fxFb.w,-1.0,8.0))*max(fxI,0.0)*smoothstep(fxFc.z*0.25,fxFc.z,fxL);fogFactor=1.0-(1.0-fogFactor)*exp(-fxO*fxFa.w);
	 float fxM=max(dot(fxR,fxFa.xyz),0.0);fxCol+=fxFb.rgb*(pow(fxM,8.0)*0.35+pow(fxM,48.0)*0.45)*fxFa.w;}
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fxCol, fogFactor );`);}

/* how thick the air is: [haze per km at the floor, metres it takes to thin by e, drifting banks] */
const FX_AIR={forest:[.9,55,1.3],alpine:[.7,70,1],coast:[.55,60,.7],city:[.8,60,.8],autumn:[.8,50,1.2],canyon:[.6,70,.8],tuscany:[.5,55,1],volcano:[1,60,1.3],sakura:[.6,45,1],lunar:[0,60,0],synth:[.4,50,.6],desert:[.45,60,.5],
  erg:[.4,60,.5],frost:[.7,55,1.1],savanna:[.5,50,.8],tropic:[.4,60,.6],moor:[1,50,1.6],frGold:[.45,70,.7],frDay:[.25,80,.35],frNight:[.4,70,.5]};
const FX_AIR_WX={overcast:1.3,rain:1.8,storm:1.8,fog:2.6};

/* ---- the drifting banks: a ray march at quarter size, laid under the glare in the Ultra pass ---- */
const FXV={rt:null,mat:null,quad:null,on:{value:0},tex:{value:null},texel:{value:new THREE.Vector2()},smp:null,none:null};
function fxNoise(){if(FXV.smp)return FXV.smp;const N=128,D=new Uint8Array(N*N*4);for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i+=4){const u=x/N,v=y/N;D[i]=rxFbm(u,v,4,5,301)*255;D[i+1]=rxFbm(u,v,7,4,331)*255;D[i+2]=rxFbm(u,v,10,4,351)*255;D[i+3]=255;}
  const t=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return FXV.smp=t;}
function fxVolMat(){const U={tDepth:{value:null},pInv:{value:new THREE.Matrix4()},vInv:{value:new THREE.Matrix4()},cam:{value:new THREE.Vector3()},sd:{value:new THREE.Vector3(0,1,0)},sc:{value:new THREE.Color()},hz:{value:new THREE.Color()},ns:{value:fxNoise()},t:{value:0},air:{value:new THREE.Vector4()},sm:{value:null},smM:{value:new THREE.Matrix4()},smOn:{value:0}};
  const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:ULTRA_VS,fragmentShader:ULTRA_COMMON+`uniform mat4 vInv,smM;uniform vec3 cam,sd,sc,hz;uniform sampler2D ns,sm;uniform float t,smOn;uniform vec4 air;
   float shd(vec3 p){if(smOn<0.5)return 1.0;vec4 q=smM*vec4(p,1.0);vec2 e=abs(q.xy-0.5);if(max(e.x,e.y)>0.49||q.z>1.0)return 1.0;vec4 s=textureLod(sm,q.xy,0.0);return step(q.z-0.004,dot(s,vec4(255.0/256.0/16777216.0,255.0/256.0/65536.0,255.0/256.0/256.0,255.0/256.0)));}
   void main(){vec3 v=vpos(vUv);vec3 w=(vInv*vec4(v,0.0)).xyz;float L=length(w);vec3 rd=w/max(L,0.001);float far=min(texture2D(tDepth,vUv).x>0.99999?1600.0:L,1600.0),near=air.w,T=1.0;vec3 S=vec3(0.0);
    if(far>near&&(rd.y<0.35||cam.y>air.x+90.0)){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))),mu=max(dot(rd,sd),0.0),ph=0.35+1.5*pow(mu,6.0)+2.2*pow(mu,40.0),lr=log(far/near),a=near;
     for(int i=0;i<14;i++){float b=near*exp(lr*(float(i)+1.0)/14.0),s=mix(a,b,j);vec3 p=cam+rd*s;float h=(p.y-air.x)/air.y;
      if(h<6.0){vec2 q=p.xz*0.0011+vec2(t*0.0021,t*0.0008);float n=textureLod(ns,q,0.0).r*0.65+textureLod(ns,q*3.7+vec2(p.y*0.004-t*0.003,0.3),0.0).g*0.35;
       float d=air.z*exp(-max(h,0.0))*smoothstep(0.42,0.68,n)*smoothstep(near,near*2.5,s);
       if(d>1e-6){float e=1.0-exp(-d*(b-a));S+=T*e*(hz*0.95+sc*ph*shd(p));T*=1.0-e;}}
      a=b;if(T<0.03)break;}}
    gl_FragColor=vec4(S,T);}`});m.depthTest=m.depthWrite=false;return m;}
/* the composite: four neighbours, those at the pixel's own depth counting most */
UltraShader.uniforms.fxVol={value:null};UltraShader.uniforms.fxVt={value:null};UltraShader.uniforms.fxVo={value:0};
{const a='if(glare>0.0){float vis';if(!UltraShader.fragmentShader.includes(a))console.warn('fx: fog not fitted');
  UltraShader.fragmentShader=UltraShader.fragmentShader.replace('uniform sampler2D tDiffuse,tAO;','uniform sampler2D tDiffuse,tAO,fxVol;uniform vec2 fxVt;uniform float fxVo;')
   .replace(a,`if(fxVo>0.5){float z0=-vpos(vUv).z,w=0.0;vec4 s=vec4(0.0);for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.0):vec2(i<3?-0.9:0.9,(i==1||i==3)?-0.9:0.9)*fxVt;float zi=-vpos(vUv+o).z,wi=1.0/(0.03+abs(zi-z0)/max(z0,1.0));s+=texture2D(fxVol,vUv+o)*wi;w+=wi;}s/=w;c=c*s.a+s.rgb;}
   `+a);}
{const pr=UltraPass.prototype,rn=pr.render,sz=pr.setSize;
  pr.setSize=function(w,h){sz.apply(this,arguments);const q=2.5,a=Math.max(1,Math.ceil(w/q/1.4)),b=Math.max(1,Math.ceil(h/q/1.4));if(!this.fxRT)this.fxRT=new THREE.WebGLRenderTarget(a,b,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:RX.gl2&&renderer.extensions.get('EXT_color_buffer_float')?THREE.HalfFloatType:THREE.UnsignedByteType,depthBuffer:false});else this.fxRT.setSize(a,b);
    const u=this.mat.uniforms;u.fxVol.value=this.fxRT.texture;u.fxVt.value=new THREE.Vector2(1/a,1/b);};
  pr.render=function(r,wb,rb){const u=this.mat.uniforms;if(u.fxVo.value>.5&&this.fxRT){if(!FXV.mat){FXV.mat=fxVolMat();FXV.quad=new THREE.FullScreenQuad(FXV.mat);}const m=FXV.mat.uniforms,l=RXC.on&&RXC.L[2];
      m.tDepth.value=rb.depthTexture;m.pInv.value.copy(camera.projectionMatrixInverse);m.vInv.value.copy(camera.matrixWorld);m.cam.value.setFromMatrixPosition(camera.matrixWorld);m.sd.value.set(FXF.a[0],FXF.a[1],FXF.a[2]);m.t.value=FXF.t;
      const ok=l&&l.shadow.map&&l.shadow.map.texture;m.smOn.value=ok?1:0;m.sm.value=ok||fxNoise();if(ok)m.smM.value.copy(l.shadow.matrix);
      r.setRenderTarget(this.fxRT);FXV.quad.render(r);}
    return rn.apply(this,arguments);};}

/* ---- every frame: the venue's air, sun and floor ---- */
function fxFogTick(dt){const T=THEMES[currentTheme]||{},race=state.screen==='race'||state.screen==='pause',A=FX_AIR[currentTheme],p=ULTRA.pass,u=p&&p.mat.uniforms;if(!race||!A||T.indoor||!fxOn()){FXF.a[3]=0;FXF.base=null;FXF.amt=0;if(u)u.fxVo.value=0;return;}
  FXF.t=(FXF.t+dt)%100000;const v=player.veh,y=v?(v.y||v.hy||0):0,s=sky.material.uniforms.sunDir.value,wx=FX_AIR_WX[hdWx.kind]||1;
  FXF.base=FXF.base==null?y-4:FXF.base+(y-4-FXF.base)*Math.min(1,dt*.15);FXF.amt+=(1-FXF.amt)*Math.min(1,dt*2);const l=Math.hypot(s.x,s.y,s.z)||1;
  FXF.a[0]=s.x/l;FXF.a[1]=s.y/l;FXF.a[2]=s.z/l;FXF.a[3]=FXF.amt;const g=FXS.cfg?FXS.glow:null,k=RHP.u.rhPu.value.y;FXF.b[0]=g?g.r*k:0;FXF.b[1]=g?g.g*k:0;FXF.b[2]=g?g.b*k:0;FXF.b[3]=1/A[1];
  FXF.c[0]=FXF.base;FXF.c[1]=A[0]*wx/1000;FXF.c[2]=140;
  if(u){const on=p.enabled&&A[2]>0&&(state.gfx==='ultra'||state.gfx==='cinematic')&&!!FXS.cfg&&(k>.02||WARM.all);u.fxVo.value=on?1:0;if(on){if(!FXV.mat){FXV.mat=fxVolMat();FXV.quad=new THREE.FullScreenQuad(FXV.mat);}const m=FXV.mat.uniforms;m.air.value.set(FXF.base,A[1]*.55,A[2]*wx*.0032*k,85);m.hz.value.copy(FXS.haze);m.sc.value.copy(FXS.glow).multiplyScalar(.55);}}}
{const ur=updateRace;updateRace=function(dt){const r=ur.apply(this,arguments);fxFogTick(dt||1/60);return r;};}
{const gv=garageView;garageView=function(){if(FXF.a[3]||FXF.base!=null)fxFogTick(0);return gv.apply(this,arguments);};}
/* the old sun haze and the new glow are the same light: one of them is enough */
{const up=ultraPre;ultraPre=function(){const r=up.apply(this,arguments),p=ULTRA.pass;if(p&&p.enabled&&p.mat.uniforms.fxVo.value>.5&&p.mat.uniforms.haze)p.mat.uniforms.haze.value=.1;return r;};}
