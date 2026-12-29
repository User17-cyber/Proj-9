/* =====================================================================
   CAR SURFACES FROM SCANS (v198). No openly licensed scan exists of most of
   these cars, and a raw one is a single shell that can't be repainted, steer
   or roll. So every car wears scanned surfaces instead (Poly Haven, CC0):
   - tyres: the tread and sidewall of a scanned tyre, wrapped round each wheel;
   - trim, cabin and underbody: the grain of a scanned hide;
   - brakes, wheels, engine, grilles: scanned worn steel;
   - paint, glass and carbon: that steel's wear, in the clear coat's shine
     only. It never touches a normal, so panels stay smooth.
   ===================================================================== */
const RXK={tex:null,geo:new WeakSet()};
/* one scanned set as two textures: normal.xy + gloss, and colour as a multiplier. wrap: fade the ends into each other */
function rxCarTex(s,I){const {w,h}=s,px=i=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(i,0,0,w,h);return g.getImageData(0,0,w,h).data;},[d,n,r]=I.map(px),L=w*h;
  const f=[new Float32Array(L*3),new Float32Array(L*3)],lin=x=>Math.pow(x/255,2.2);let m=[0,0,0],mr=0;
  for(let i=0;i<L;i++){for(let k=0;k<3;k++){f[0][i*3+k]=lin(d[i*4+k]);m[k]+=f[0][i*3+k]/L;}f[1][i*3]=n[i*4]/127.5-1;f[1][i*3+1]=1-n[i*4+1]/127.5;f[1][i*3+2]=r[i*4+1]/255;mr+=f[1][i*3+2]/L;}
  /* the scan's own bend across the strip isn't wanted: only what departs from each row's average */
  for(let y=0;y<h;y++){let a=0,b=0;for(let x=0;x<w;x++){a+=f[1][(y*w+x)*3]/w;b+=f[1][(y*w+x)*3+1]/w;}for(let x=0;x<w;x++){f[1][(y*w+x)*3]-=a;f[1][(y*w+x)*3+1]-=s.keep?0:b;}}
  if(s.wrap)f.forEach(A=>{const e=Math.round(w*.08);for(let y=0;y<h;y++)for(let x=0;x<e;x++){const t=.5+.5*x/e,i=(y*w+x)*3,j=(y*w+w-1-x)*3;for(let k=0;k<3;k++){const a=A[i+k],b=A[j+k];A[i+k]=a*t+b*(1-t);A[j+k]=b*t+a*(1-t);}}});
  const grey=(m[0]+m[1]+m[2])/3,mk=q=>{const D=new Uint8Array(L*4);for(let i=0;i<L;i++)q(D,i);const t=new THREE.DataTexture(D,w,h,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,MAXANISO);t.needsUpdate=true;return t;},cl=v=>Math.max(0,Math.min(255,v));
  return {a:mk((D,i)=>{D[i*4]=cl((f[1][i*3]*.5+.5)*255);D[i*4+1]=cl((f[1][i*3+1]*.5+.5)*255);D[i*4+2]=cl(f[1][i*3+2]/mr*127.5);D[i*4+3]=255;}),
    b:mk((D,i)=>{const g=(f[0][i*3]+f[0][i*3+1]+f[0][i*3+2])/3/grey;for(let k=0;k<3;k++)D[i*4+k]=cl((g*.65+f[0][i*3+k]/m[k]*.35)*127.5);D[i*4+3]=255;})};}
const RXK_U={};['tread','wall','grain','metal'].forEach(k=>RXK_U[k]={a:{value:null},b:{value:null}});
async function rxCarScans(C){for(const k in C){const s=C[k],T=rxCarTex(s,await Promise.all([s.d,s.n,s.r].map(rxImg)));RXK_U[k].a.value=T.a;RXK_U[k].b.value=T.b;await new Promise(r=>setTimeout(r,4));}
  RXK.tex=true;scene.traverse(o=>{if(o.userData&&o.userData.pivots)rxCarDress(o);});if(typeof ai!=='undefined'&&player.mesh)rxCarDress(player.mesh);}

/* which scan each part wears. m: repeat in metres, n: relief, c: colour, r: gloss, wear: clear coat only */
const RXK_P={tire:{tyre:1},fused:{tyre:1,fused:1},base:{s:'grain',m:.42,n:.55,c:.5,r:.8},trim:{s:'grain',m:.3,n:.3,c:.35,r:.7},engine:{s:'metal',m:.5,n:.8,c:.5,r:.8},grille:{s:'metal',m:.4,n:.4,c:.35,r:.6},plate:{s:'metal',m:.4,n:.3,c:.4,r:.5},
  disc:{s:'metal',m:.3,n:.3,c:.22,r:.55},caliper:{s:'metal',m:.24,n:.5,c:.1,r:.4},rim:{s:'metal',m:.55,n:.08,c:.12,r:.4},chrome:{s:'metal',m:.8,n:0,c:.08,r:.35},badge:{s:'metal',m:.2,n:.1,c:.2,r:.4},
  paint:{s:'metal',m:1.3,wear:.05},coloured:{s:'metal',m:1.3,wear:.05},carbon:{s:'metal',m:1.1,wear:.07},glass:{s:'metal',m:1.7,wear:.03}};
const RXK_FN=`uniform sampler2D rxCA,rxCB;
 /* tilt the normal by a tangent-space slope, the frame taken from how uv runs across the screen */
 vec3 rxTilt(vec3 N,vec3 P,vec2 s,vec2 ux,vec2 uy){vec3 q0=dFdx(P),q1=dFdy(P);float dt=ux.x*uy.y-ux.y*uy.x;if(abs(dt)<1e-12)return N;vec3 T=(q0*uy.y-q1*ux.y)*sign(dt),B=(q1*ux.x-q0*uy.x)*sign(dt);float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));return normalize(N+(T*s.x-B*s.y)*k);}`;
const RXK_BOX=`vec2 rcU,rcX,rcY;{vec3 an=abs(vRxCn);vec3 dx=dFdx(vRxC),dy=dFdy(vRxC);if(an.x>max(an.y,an.z)){rcU=vRxC.zy;rcX=dx.zy;rcY=dy.zy;}else if(an.y>an.z){rcU=vRxC.xz;rcX=dx.xz;rcY=dy.xz;}else{rcU=vRxC.xy;rcX=dx.xy;rcY=dy.xy;}}
 rcU*=RCM;rcX*=RCM;rcY*=RCM;vec4 rcA=textureGrad(rxCA,rcU,rcX,rcY);`;
/* round the wheel: angle along, then across the tread or up the sidewall. The angle's slope is worked out, so there is no seam */
const RXK_TYRE=`vec2 rcU,rcX,rcY;vec4 rcA;vec3 rcC;{vec2 p=vRxT.xy;float r2=max(dot(p,p),1e-5),an=atan(p.y,p.x)/6.2831853;vec2 dx=dFdx(p),dy=dFdy(p);vec2 da=vec2(p.x*dx.y-p.y*dx.x,p.x*dy.y-p.y*dy.x)/r2/6.2831853;
  float tr=smoothstep(0.86,0.93,vRxT.w);vec2 dl=vec2(dFdx(vRxT.z),dFdy(vRxT.z))*0.5,dr=vec2(dFdx(vRxT.w),dFdy(vRxT.w));
  vec2 uT=vec2(an*2.0,vRxT.z*0.5+0.5),uW=vec2(an*4.0,clamp(vRxT.w,0.02,0.98));vec4 aT=textureGrad(rxCA,uT,vec2(da.x*2.0,dl.x),vec2(da.y*2.0,dl.y)),aW=textureGrad(rxWA,uW,vec2(da.x*4.0,dr.x),vec2(da.y*4.0,dr.y));
  rcA=mix(aW,aT,tr);rcC=mix(textureGrad(rxWB,uW,vec2(da.x*4.0,dr.x),vec2(da.y*4.0,dr.y)).rgb,textureGrad(rxCB,uT,vec2(da.x*2.0,dl.x),vec2(da.y*2.0,dl.y)).rgb,tr)*2.0;
  rcX=mix(vec2(da.x*4.0,dr.x*0.6),vec2(da.x*2.0,dl.x*0.35),tr);rcY=mix(vec2(da.y*4.0,dr.y*0.6),vec2(da.y*2.0,dl.y*0.35),tr);}`;
const rxCarOk=m=>m&&(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)&&!m.userData.hdMir&&m.customProgramCacheKey().indexOf('|rxc')<0;
const rxAfter=(src,inc,code)=>src.replace(inc,inc+'\n'+code);
function rxCarPatch(m,key){const K=RXK_P[key];if(!K||!rxCarOk(m))return;
  const base=THREE.Material.prototype,prev=m.onBeforeCompile,has=prev!==base.onBeforeCompile,pk=m.customProgramCacheKey!==base.customProgramCacheKey?m.customProgramCacheKey.bind(m):null,U=K.tyre?RXK_U.tread:RXK_U[K.s],F=x=>x.toFixed(4);
  const vary=K.tyre?'varying vec4 vRxT;':'varying vec3 vRxC,vRxCn;',head=K.tyre?RXK_TYRE:RXK_BOX.replace(/RCM/g,F(1/K.m));
  m.onBeforeCompile=(sh,r)=>{if(has)prev.call(m,sh,r);const u=sh.uniforms;u.rxCA=U.a;u.rxCB=U.b;if(K.tyre){u.rxWA=RXK_U.wall.a;u.rxWB=RXK_U.wall.b;}
    sh.vertexShader=rxAfter(rxAfter(sh.vertexShader,'#include <common>',(K.tyre?'attribute vec4 rxT;':'')+vary),'#include <begin_vertex>',K.tyre?'vRxT=rxT;':'vRxC=position;vRxCn=normal;');
    let f=rxAfter(sh.fragmentShader,'#include <common>',vary+(K.tyre?'uniform sampler2D rxWA,rxWB;':'')+RXK_FN).replace('#include <map_fragment>',head+'\n#include <map_fragment>');
    if(K.wear)f=rxAfter(f,'#include <lights_physical_fragment>',`{float w=smoothstep(0.85,1.35,rcA.b*2.0)*${F(K.wear)};material.specularRoughness=min(1.0,material.specularRoughness+w*0.5);
#ifdef CLEARCOAT
material.clearcoatRoughness=min(1.0,material.clearcoatRoughness+w);
#endif
}`);
    else{f=rxAfter(f,'#include <color_fragment>',K.fused?`float rcK=smoothstep(0.02,0.14,vRxT.w)*(1.0-smoothstep(0.03,0.12,dot(diffuseColor.rgb,vec3(0.3333))));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.019)*mix(vec3(1.0),rcC,0.45),rcK);`:K.tyre?'diffuseColor.rgb*=mix(vec3(1.0),rcC,0.45);':`diffuseColor.rgb*=mix(vec3(1.0),textureGrad(rxCB,rcU,rcX,rcY).rgb*2.0,${F(K.c)});`);
      f=rxAfter(f,'#include <roughnessmap_fragment>',K.fused?'roughnessFactor=mix(roughnessFactor,clamp(0.92*mix(1.0,rcA.b*2.0,0.7),0.04,1.0),rcK);':`roughnessFactor=clamp(roughnessFactor*mix(1.0,rcA.b*2.0,${F(K.tyre?.7:K.r)}),0.04,1.0);`);
      const n=K.tyre?2.0:K.n;if(n)f=rxAfter(f,'#include <normal_fragment_maps>',`normal=rxTilt(normal,-vViewPosition,(rcA.xy*2.0-1.0)*${F(n)}${K.fused?'*rcK':''},rcX,rcY);`);}
    sh.fragmentShader=f;};
  m.customProgramCacheKey=()=>(pk?pk():has?'u'+m.uuid:'')+'|rxc'+key;m.needsUpdate=true;}

/* where each point of a tyre sits on its wheel: (y, z) round the axle, across (-1..1), and from bead (0) to tread (1) */
function rxWheelMap(spin){const T=[];spin.traverse(o=>{if(o.isMesh&&(o.userData.part==='tire'||o.material===MAT.tire||o.material.userData.rxTyre))T.push(o);});const fused=!T.length;
  /* a few models carry tyre and rim as one mesh: take the widest, and let the shader find the rubber */
  if(fused){let b=null,bw=0;spin.traverse(o=>{if(!o.isMesh||!['rim','wheel','base','trim','coloured'].includes(o.userData.part))return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const d=o.geometry.boundingBox,w=d.max.y-d.min.y;if(w>bw){bw=w;b=o;}});if(!b)return T;b.userData.rxFused=true;T.push(b);}
  spin.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(spin.matrixWorld).invert(),v=new THREE.Vector3(),L=T.map(o=>{const M=inv.clone().multiply(o.matrixWorld),P=o.geometry.attributes.position,q=new Float32Array(P.count*4);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);q[i*4]=v.y;q[i*4+1]=v.z;q[i*4+2]=v.x;q[i*4+3]=Math.hypot(v.y,v.z);}return q;});
  let R=0,r0=9,x0=9,x1=-9;L.forEach(q=>{for(let i=0;i<q.length;i+=4){R=Math.max(R,q[i+3]);r0=Math.min(r0,q[i+3]);x0=Math.min(x0,q[i+2]);x1=Math.max(x1,q[i+2]);}});r0=fused?R*.7:Math.min(Math.max(r0,R*.55),R*.8);
  L.forEach((q,k)=>{for(let i=0;i<q.length;i+=4){q[i+2]=((q[i+2]-x0)/(x1-x0||1))*2-1;q[i+3]=Math.max(0,(q[i+3]-r0)/(R-r0));}const g=T[k].geometry;if(!RXK.geo.has(g)){RXK.geo.add(g);g.setAttribute('rxT',new THREE.BufferAttribute(q,4));}});return T;}
/* dress a finished car. Cars built before the scans land are dressed when they do */
function rxCarDress(g){if(!RXK.tex||!RX.gl2||state.gfx==='low'||!g)return g;const tyres=new Set();(g.userData.wheels||[]).forEach(w=>rxWheelMap(w).forEach(o=>tyres.add(o)));
  const own=new Map();g.traverse(o=>{if(!o.isMesh||!o.material)return;let key=o.userData.rxFused?'fused':tyres.has(o)?'tire':o.userData.part;if(key==='fused'&&!Array.isArray(o.material)&&o.material.customProgramCacheKey().indexOf('|rxcfused')<0)o.material=o.material.clone();
    if(tyres.has(o)&&o.material===MAT.tire){let t=RXK.tyre;if(!t){t=RXK.tyre=MAT.tire.clone();t.userData.rxTyre=true;t.color.setScalar(.019);}o.material=t;}   // the plain rubber stays for tyres that aren't on a car
    [].concat(o.material).forEach(m=>{const tag=m&&m.userData&&m.userData.cos,k=key||(tag==='paint'?'paint':tag==='glass'?'glass':tag==='rim'?'rim':tag==='caliper'?'caliper':m===MAT.black||m===MAT.liner?'base':m===MAT.chrome?'chrome':m===MAT.disc?'disc':m===MAT.carbon?'carbon':m===MAT.mesh?'grille':null);if(k&&(k!=='tire'||tyres.has(o)))rxCarPatch(m,k);});});return g;}
{const bc=buildCar;buildCar=function(){return rxCarDress(bc.apply(this,arguments));};}
{const ac=applyCosmetics;applyCosmetics=function(mesh){const r=ac.apply(this,arguments);rxTry(()=>rxCarDress(mesh));return r;};}
