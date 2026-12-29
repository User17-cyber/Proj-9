/* =====================================================================
   PROCEDURAL INSTANCING (v196).
   Ground cover: grass, wildflowers and stones grown round the camera
   from seeded rules. The land is split into cells; what stands in a cell
   depends only on its coordinates, so it is the same every time you come
   back, and nothing is stored. Three draw calls in all.
   ===================================================================== */
const PI_CELL=16;
const PI_Q={low:[40,.3],medium:[60,.55],high:[80,.8],ultra:[100,1],cinematic:[112,1.15]};   // reach in metres, density
/* what grows where: g/f/s = grass, flowers, stones per cell; gc/fc/sc their colours; gs/ss sizes */
const PI_BIOME={
  forest:{g:120,f:10,s:3,gc:[0x6a9a42,0x5a8a3a,0x86a648],fc:[0xffffff,0xf2d44a,0xb9a0e8],sc:[0x7c7b74,0x66675e],gs:1},
  coast:{g:60,f:7,s:7,gc:[0x7a9a4a,0x9aa458,0xb8ac68],fc:[0xe86a9a,0xffffff],sc:[0xc8b896,0xa89a80],gs:.95},
  autumn:{g:95,f:4,s:4,gc:[0xb0a848,0xc89848,0x98a848],fc:[0xd8622a,0xf0c040],sc:[0x7a7468],gs:1},
  tuscany:{g:125,f:16,s:3,gc:[0xb8a050,0xd0b860,0x9a9a44],fc:[0xd8321e,0xd8321e,0xf4e8c0,0x7a6ad0],sc:[0xb0a488],gs:1.1},
  sakura:{g:120,f:14,s:4,gc:[0x5a9a3a,0x6aaa4a,0x7ab050],fc:[0xffb0cc,0xffffff],sc:[0x74767a],gs:.9},
  alpine:{g:16,f:0,s:9,gc:[0xa89c78,0xc8c4b0],fc:[0xffffff],sc:[0x6c7078,0x8a8e96],gs:.75},
  canyon:{g:26,f:2,s:14,gc:[0x9a8a48,0x7a7440],fc:[0xe8b040],sc:[0x9a5236,0xb06a48,0x7a4028],gs:.9},
  desert:{g:7,f:0,s:12,gc:[0xb8a468],fc:[0xffffff],sc:[0xc8b48a,0xa89470],gs:.8},
  volcano:{g:0,f:0,s:20,gc:[0],fc:[0],sc:[0x1e1816,0x2c2420],gs:1},
  lunar:{g:0,f:0,s:16,gc:[0],fc:[0],sc:[0x74726e,0x5c5a56],gs:1},
  meadow:{g:120,f:14,s:2,gc:[0x6f8f3a,0x86a044,0x9aa850],fc:[0xffffff,0xf2d44a,0xd8321e],sc:[0x8a867a],gs:1},
  heather:{g:95,f:26,s:4,gc:[0x6a5a48,0x7a7448,0x5c6a3a],fc:[0x9a5a9a,0x8a4a88,0xb07ab0],sc:[0x6e6e6a],gs:.85},
  savanna:{g:115,f:1,s:3,gc:[0xc8b070,0xb8a058,0xa89850],fc:[0xf0d060],sc:[0x9a6a48],gs:1.35},
  dirt:{g:14,f:0,s:12,gc:[0xa89a5a],fc:[0xffffff],sc:[0x8a7a68,0x9a8a74],gs:.8}};
const PI={R:0,on:null,cells:0,U:{piT:{value:0},piR:{value:80},piC:{value:new THREE.Vector3()}},geo:null};

/* ---- shapes ---- */
function piGeos(){if(PI.geo)return PI.geo;
  const pack=(P,N,C,U)=>{const g=new THREE.BufferGeometry();[['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]].forEach(([k,a,n])=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,n)));return g;};
  const cards=(n,w,h)=>{const P=[],N=[],C=[],U=[];for(let r=0;r<n;r++){const a=r*Math.PI/n,cx=Math.cos(a)*w/2,cz=Math.sin(a)*w/2;
    [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]].forEach(([s,v])=>{P.push(cx*s,h*v,cz*s);N.push(0,1,0);const k=.62+.45*v;C.push(k,k,k);U.push(s*.5+.5,v);});}   // lit like the ground, darker at the root
    return pack(P,N,C,U);};
  /* a flower: a thin stem and a four-petal head; the stem stays green whatever the petals are */
  const bloom=(()=>{const P=[],N=[],C=[],U=[],v=(x,y,z,c)=>{P.push(x,y,z);N.push(0,1,0);C.push(...c);U.push(.5,.5);},G=[.12,.3,.06],W=[1,1,1],D=[.75,.75,.75];
    [[0,0],[.16,.1]].forEach(([ox,oz],i)=>{const h=.26+i*.06;v(ox-.008,0,oz,G);v(ox+.008,0,oz,G);v(ox,h,oz,G);
      for(let k=0;k<4;k++){const a=k*Math.PI*.5+i,b=a+1.2;v(ox,h-.012,oz,D);v(ox+Math.cos(b)*.085,h+.028,oz+Math.sin(b)*.085,W);v(ox+Math.cos(a)*.085,h+.028,oz+Math.sin(a)*.085,W);}});
    return pack(P,N,C,U);})();
  const stone=(()=>{const g=new THREE.IcosahedronGeometry(.17,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.75+.45*olHash(Math.round(x*90),Math.round(y*90),Math.round(z*90));p.setXYZ(i,x*k*1.2,y*k*.62+.03,z*k);}
    g.computeVertexNormals();g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(p.count*3).fill(1),3));return g;})();
  return PI.geo={g:cards(3,.8,.5),f:bloom,s:stone};}

/* Each instance is 20 bytes: x,y,z,size, then its colour and turn. The vertex shader does the
   rest: turn, wind, and sinking into the ground at the edge of the ring so nothing pops in. */
function piMat(wind,opt){const m=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:1,metalness:0,envMapIntensity:.3},opt));
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,PI.U);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 piP;attribute vec4 piA;uniform float piT,piR;uniform vec3 piC;')
      .replace('#include <color_vertex>','#include <color_vertex>\nif(color.g<=color.r*1.5)vColor*=piA.rgb;')
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nfloat piS=sin(piA.w*6.2832),piK=cos(piA.w*6.2832);objectNormal.xz=mat2(piK,piS,-piS,piK)*objectNormal.xz;')
      .replace('#include <begin_vertex>',`float piF=1.0-smoothstep(piR*0.72,piR*0.97,distance(piP.xz,piC.xz));
        vec3 transformed=position*piP.w*vec3(1.0,piF,1.0);transformed.xz=mat2(piK,piS,-piS,piK)*transformed.xz;
        ${wind?`float piW=position.y*position.y*piP.w*piF;float piG=sin(piT*1.7+piP.x*0.11+piP.z*0.07)*0.6+sin(piT*4.3+piP.x*0.9+piP.z*0.7)*0.25;transformed.xz+=vec2(0.8,0.45)*(piG+0.25)*piW;`:''}
        if(piF<0.004||piP.w<0.001)transformed=vec3(0.0,-1e4,0.0);transformed+=piP.xyz;`);
    if(wind)piBothSides(sh);};
  m.customProgramCacheKey=()=>'pi-'+(wind?1:0);return m;}
/* both sides of a blade are lit like the ground it grows from; three.js would light the backs from below, nearly black */
function piBothSides(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);geometryNormal=normal;');}
function piOldTufts(){world.traverse(o=>{const m=o.material;if(o.isInstancedMesh&&m&&m.alphaMap&&m.alphaMap===detailTex('tuft')&&!m.userData.pi){m.userData.pi=true;m.onBeforeCompile=piBothSides;m.customProgramCacheKey=()=>'pi-tuft';m.needsUpdate=true;}});}

/* ---- where things may grow ----
   A site function answers for one point: false for "nothing here", else it fills PI_S. */
const PI_S={y:0,b:null,k:1,r:.4,g:.4,bl:.2};
const piLin=h=>new THREE.Color(h).convertSRGBToLinear();
function piAverage(m){const c=new THREE.Color(.5,.5,.5);try{const cv=document.createElement('canvas');cv.width=cv.height=8;const g=cv.getContext('2d');g.drawImage(m.map.image,0,0,8,8);const d=g.getImageData(0,0,8,8).data;let r=0,gg=0,b=0;
    for(let i=0;i<256;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2];}c.setRGB(r/16320,gg/16320,b/16320).convertSRGBToLinear();}catch(e){}return m.color?c.multiply(m.color):c;}
/* A plan of the circuit from above: ground black, everything built on it white. Roads, stands,
   slabs and water are all found this way, with no list to keep up to date. */
function piMask(x0,z0,w,h){const px=Math.max(1,Math.max(w,h)/2048),W=Math.ceil(w/px),H=Math.ceil(h/px),sc=new THREE.Scene(),blk=new THREE.MeshBasicMaterial({color:0,side:THREE.DoubleSide}),wht=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
  const gnd=new Set([grassMat,meadowMat,...Object.values(GROUND)]);let gm=null;blk.fog=wht.fog=blk.toneMapped=wht.toneMapped=false;world.updateMatrixWorld(true);
  world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible||o.geometry.isInstancedBufferGeometry)return;const mt=Array.isArray(o.material)?o.material[0]:o.material,isG=gnd.has(mt);if(isG&&!gm)gm=mt;
    const c=new THREE.Mesh(o.geometry,isG?blk:wht);c.matrixAutoUpdate=false;c.matrix.copy(o.matrixWorld);sc.add(c);});
  const cam=new THREE.OrthographicCamera(-w/2,w/2,h/2,-h/2,1,3000);cam.position.set(x0+w/2,1500,z0+h/2);cam.up.set(0,0,-1);cam.lookAt(x0+w/2,0,z0+h/2);
  const rt=new THREE.WebGLRenderTarget(W,H),old=renderer.getRenderTarget(),cc=renderer.getClearColor(new THREE.Color()).clone(),ca=renderer.getClearAlpha(),sh=renderer.shadowMap.enabled,buf=new Uint8Array(W*H*4),A=new Uint8Array(W*H);
  renderer.shadowMap.enabled=false;renderer.setClearColor(0xffffff,1);renderer.setRenderTarget(rt);renderer.clear();renderer.render(sc,cam);renderer.readRenderTargetPixels(rt,0,0,W,H,buf);
  renderer.setRenderTarget(old);renderer.setClearColor(cc,ca);renderer.shadowMap.enabled=sh;rt.dispose();blk.dispose();wht.dispose();
  for(let r=0;r<H;r++)for(let q=0;q<W;q++)A[r*W+q]=buf[((H-1-r)*W+q)*4]>127?1:0;   // rows come back bottom first
  const free=(x,z)=>{const q=Math.floor((x-x0)/px),r=Math.floor((z-z0)/px);if(q<1||r<1||q>=W-1||r>=H-1)return false;const i=r*W+q;return !(A[i]||A[i-1]||A[i+1]||A[i-W]||A[i+W]);};
  return {free,gm};}
function piSlope(f,x,z,y){return Math.hypot(f(x+1.5,z)-y,f(x,z+1.5)-y)/1.5;}
function piSiteCircuit(theme,x0,z0,w,h){const b=PI_BIOME[theme];if(!b)return null;const M=piMask(x0,z0,w,h),c=M.gm?piAverage(M.gm):piLin(b.gc[0]);
  return (x,z)=>{if(!M.free(x,z))return false;const y=terrainY(x,z);PI_S.y=y;PI_S.b=b;PI_S.k=Math.max(0,1.3-piSlope(terrainY,x,z,y));PI_S.r=c.r;PI_S.g=c.g;PI_S.bl=c.b;return true;};}
/* open country: the ground says what it is */
function piSiteOpen(){const W=OLW,O=W.O,B=PI_BIOME,by={0:B.dirt,1:B.meadow,3:B.dirt,9:B.desert,10:B.savanna,12:B.dirt,13:B.heather},c=new THREE.Color();
  return (x,z)=>{const d=olDist(x,z);if(d<W.hw+1.2)return false;const k=olKind(x,z),b=by[k];if(!b)return false;const y=olY(x,z);if(W.water!=null&&y<W.water+.25)return false;
    const s=piSlope(olY,x,z,y);if(s>1.1)return false;O.col(c,k,y,x,z,s,d);c.convertSRGBToLinear();PI_S.y=y;PI_S.b=b;PI_S.k=1.2-s;PI_S.r=c.r;PI_S.g=c.g;PI_S.bl=c.b;return true;};}
/* free roam: the six biomes of the land, by their weights */
function piSiteRoam(){const F=FR.F,N=FR_N,B=[null,PI_BIOME.meadow,PI_BIOME.forest,PI_BIOME.alpine,PI_BIOME.canyon,PI_BIOME.coast],H=(x,z)=>frGridH(F.H,x,z);
  return (x,z,u)=>{if(Math.abs(x)>FR_EDGE||Math.abs(z)>FR_EDGE||!frFree(x,z,0))return false;const y=H(x,z);if(y<frWaterY(x,z)+.4||frRoadNear(x,z,2))return false;
    if(FR.home&&frHomeDist(x,z)<6)return false;
    for(let k=0;k<FR.plat.length;k++){const p=FR.plat[k];if(x>p.x0-1&&x<p.x1+1&&z>p.z0-1&&z<p.z1+1)return false;}
    const i=Math.round((z+FR_H)/FR_C)*N+Math.round((x+FR_H)/FR_C);let t=u*255,k=0;for(;k<5&&(t-=F.BW[i*6+k])>0;k++);const b=B[k];if(!b)return false;const s=piSlope(H,x,z,y);if(s>1)return false;
    PI_S.y=y;PI_S.b=b;PI_S.k=1.2-s;PI_S.r=F.C[i*3];PI_S.g=F.C[i*3+1];PI_S.bl=F.C[i*3+2];return true;};}

/* ---- the ring of cells ---- */
function piCover(site,biomes){if(!site)return;const [R,D]=PI_Q[state.gfx]||PI_Q.high,
  /* room per cell for the thickest growth this place can have, so few slots stand empty */
  top={g:0,f:0,s:0};biomes.forEach(b=>{for(const k in top)top[k]=Math.max(top[k],b[k]);});const cap={g:Math.min(130,top.g*1.3),f:Math.min(26,top.f*1.6),s:Math.min(20,top.s*1.3)};
  const n=2*Math.ceil(R/PI_CELL)+1,NC=n*n,G=piGeos(),grp=new THREE.Group();grp.name='ground cover';PI.U.piR.value=R;
  const L=[['g',Math.round(cap.g*D),piMat(true,{alphaMap:detailTex('tuft'),alphaTest:.45,side:THREE.DoubleSide})],['f',Math.round(cap.f*D),piMat(true,{side:THREE.DoubleSide})],['s',Math.ceil(cap.s*D),piMat(false,{flatShading:true})]].map(([k,per,mat],li)=>{if(!per){mat.dispose();return null;}
    const g=new THREE.InstancedBufferGeometry();Object.entries(G[k].attributes).forEach(([a,v])=>g.setAttribute(a,v));if(G[k].index)g.setIndex(G[k].index);
    const P=new THREE.InstancedBufferAttribute(new Float32Array(NC*per*4),4),A=new THREE.InstancedBufferAttribute(new Uint8Array(NC*per*4),4,true);P.setUsage(THREE.DynamicDrawUsage);A.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('piP',P);g.setAttribute('piA',A);g.instanceCount=NC*per;const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;grp.add(m);return {k,per,P,A,li,g,mat};}).filter(Boolean);
  const have=new Array(NC).fill(null),pal=new Map(),cols=h=>{let c=pal.get(h);if(!c)pal.set(h,c=piLin(h));return c;};
  const fill=(slot,cx,cz)=>{for(const l of L){const p=l.P.array,a=l.A.array;for(let j=0;j<l.per;j++){const o=(slot*l.per+j)*4,s=l.li*4000+j*7,h=q=>olHash(cx,cz,s+q);p[o+3]=0;
      const x=(cx+h(1))*PI_CELL,z=(cz+h(2))*PI_CELL;if(!site(x,z,h(3)))continue;const b=PI_S.b;
      const nz=olNoise(x*.07,z*.07,51),patch=l.k==='f'?Math.max(0,olNoise(x*.045,z*.045,77)-.45)*4:l.k==='g'?.35+nz*1.1:.6+nz*.8;   // grass thins and thickens, flowers keep to drifts
      if(h(4)>b[l.k]/cap[l.k]*patch*(l.k==='s'?1:PI_S.k))continue;
      p[o]=x;p[o+1]=PI_S.y-.02;p[o+2]=z;p[o+3]=l.k==='s'?.45+Math.pow(h(5),4)*3.2:(b.gs||1)*(.6+h(5)*.65)*(l.k==='g'?.8+nz*.4:1.15);
      const t=cols(b[l.k+'c'][(h(6)*b[l.k+'c'].length)|0]),mx=l.k==='g'?.28:l.k==='s'?.3:0,v=.85+h(0)*.3,q=(c,g)=>Math.min(255,(c*(1-mx)+g*mx)*v*255);   // part ground colour, so it belongs
      a[o]=q(t.r,PI_S.r);a[o+1]=q(t.g,PI_S.g);a[o+2]=q(t.b,PI_S.bl);a[o+3]=(olHash(cx,cz,s+9)*255)|0;}}};
  const mod=v=>((v%n)+n)%n,half=(n-1)/2;let first=true;
  const tick=dt=>{PI.U.piT.value+=dt;const C=PI.U.piC.value.copy(camera.position),c0=Math.floor(C.x/PI_CELL),r0=Math.floor(C.z/PI_CELL),todo=[];
    if(!first&&tick.c0===c0&&tick.r0===r0&&!tick.left)return;tick.c0=c0;tick.r0=r0;
    for(let r=r0-half;r<=r0+half;r++)for(let c=c0-half;c<=c0+half;c++){const sl=mod(r)*n+mod(c),h=have[sl];if(!h||h[0]!==c||h[1]!==r)todo.push([(c-c0)**2+(r-r0)**2,c,r,sl]);}
    todo.sort((a,b)=>a[0]-b[0]);const now=first||todo.length>NC*.6?todo.length:Math.min(4,todo.length);let lo=1e9,hi=-1;
    for(let i=0;i<now;i++){const [,c,r,sl]=todo[i];fill(sl,c,r);have[sl]=[c,r];lo=Math.min(lo,sl);hi=Math.max(hi,sl);}
    tick.left=todo.length-now;
    if(hi>=0)L.forEach(l=>[l.P,l.A].forEach(at=>{if(first){at.updateRange.count=-1;}else{at.updateRange.offset=lo*l.per*4;at.updateRange.count=(hi-lo+1)*l.per*4;}at.needsUpdate=true;}));first=false;};
  world.add(grp);ambient.push(tick);PI.on={grp,L,tick};}
function piDrop(){if(PI.on){PI.on.L.forEach(l=>{l.g.dispose();l.mat.dispose();});PI.on=null;}}

/* ---- into the game ---- */
function piTry(f){try{f();}catch(e){console.warn('instancing',e);}}
{const cw=clearWorld;clearWorld=function(){piDrop();return cw.apply(this,arguments);};}
{const bt=buildTrack;buildTrack=function(def){const r=bt.apply(this,arguments);piTry(piOldTufts);
  piTry(()=>{if(def.open){piCover(piSiteOpen(),[PI_BIOME.dirt,PI_BIOME.meadow,PI_BIOME.savanna,PI_BIOME.heather]);return;}let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;track.pts.forEach(p=>{x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);});const m=140;piCover(piSiteCircuit(def.theme,x0-m,z0-m,x1-x0+2*m,z1-z0+2*m),[PI_BIOME[def.theme]]);});
  return r;};}
{const bd=buildDrag;buildDrag=function(D){const r=bd.apply(this,arguments);piTry(()=>piCover(piSiteCircuit(D.theme,-130,-140,260,D.d+1100),[PI_BIOME[D.theme]]));return r;};}
{const fa=frAttach;frAttach=function(){const r=fa.apply(this,arguments);piTry(()=>piCover(piSiteRoam(),[PI_BIOME.meadow,PI_BIOME.forest,PI_BIOME.canyon]));return r;};}
