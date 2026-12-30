/* =====================================================================
   SURFACES (v197): PBR detail, parallax roads, mirrors on wet ground.
   - Every material kind (asphalt, grass, rock, concrete, bark, sand...)
     has a tiling set: normal, height, roughness and colour variation.
     It is laid on in world space, so anything can wear it whatever its
     shape, and it only varies the colour a thing already has. A set comes
     from a photoscan when one is bundled (window.SGP_SCANS), else it is
     generated here.
   - Roads are ray-marched through that height, so stones and worn patches
     hide what is behind them and shade themselves.
   - One planar reflection a frame, for the wet road or the water nearby.
   ===================================================================== */
const RXS={sets:{},done:new WeakSet(),roads:new Set(),wet:[],water:[],small:[],mm:new Set()};   // mm: every material that shows the mirror; small: tyres, people and the like, too fine to see in a reflection
const RXM={rt:null,h:0,on:false,kind:'',tex:{value:null},mat:{value:new THREE.Matrix4()},road:{value:0},water:{value:0},cam:new THREE.PerspectiveCamera()};

/* ---- tiling sets ---- */
function rxTile(N,F,fn){const A=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)A[y*N+x]=fn(x/N,y/N);return A;}
const rxH2=(i,j,s)=>olHash(i,j,s);
function rxVal(u,v,f,s){const x=u*f,y=v*f,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,su=a*a*(3-2*a),sv=b*b*(3-2*b),m=q=>((q%f)+f)%f,h=(p,q)=>rxH2(m(p),m(q),s);const p=h(i,j),q=h(i+1,j),r=h(i,j+1),t=h(i+1,j+1);return p+(q-p)*su+(r-p)*sv+(p-q-r+t)*su*sv;}
function rxFbm(u,v,f,o,s){let t=0,a=.5,w=0;for(let k=0;k<o;k++){t+=a*rxVal(u,v,f<<k,s+k*17);w+=a;a*=.5;}return t/w;}
/* nearest and second-nearest cell points: stones, cracks, leaves */
const RXW=[0,0,0];
function rxCell(u,v,f,s){const x=u*f,y=v*f,i=Math.floor(x),j=Math.floor(y);let d1=9,d2=9,id=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const p=((i+a)%f+f)%f,q=((j+b)%f+f)%f,dx=i+a+.1+.8*rxH2(p,q,s)-x,dy=j+b+.1+.8*rxH2(p,q,s+1)-y,d=dx*dx+dy*dy;if(d<d1){d2=d1;d1=d;id=rxH2(p,q,s+2);}else if(d<d2)d2=d;}RXW[0]=Math.sqrt(d1);RXW[1]=Math.sqrt(d2);RXW[2]=id;return RXW;}
/* each: size in metres, relief in metres, normal strength, and (u,v) -> [height, brightness, roughness], 1 = unchanged */
const RX_KINDS={
  asphalt:{m:2,d:.014,n:1.05,f:(u,v)=>{const c=rxCell(u,v,96,3),st=Math.max(0,1-c[0]*1.7),id=c[2],b=rxFbm(u,v,4,3,5),k=rxCell(u,v,3,9),cr=Math.max(0,1-(k[1]-k[0])*26)*(b>.5?1:0);const h=.3+st*(.35+.35*id)+b*.25-cr*.6;return [h,(.82+st*.3*(id>.8?1.5:id))*(1-cr*.4),1.05-st*.12+cr*.1];}},
  concrete:{m:2.5,d:.004,n:.7,f:(u,v)=>{const b=rxFbm(u,v,4,5,11),c=rxCell(u,v,26,13),hole=c[2]>.8?Math.max(0,1-c[0]*3.4):0,g=rxVal(u,v,128,15);return [.6+b*.25-hole*.6+g*.08,(.8+b*.4)*(1-hole*.35),1];}},
  rock:{m:3.2,d:.05,n:1.5,f:(u,v)=>{const c=rxCell(u,v,5,21),r=1-Math.abs(rxFbm(u,v,5,5,23)*2-1),b=rxFbm(u,v,9,4,25),e=Math.min(1,(c[1]-c[0])*3);return [.2+r*.4+b*.3+e*.12,.68+r*.3+b*.34,1];}},
  grass:{m:1.8,d:.03,n:1.1,f:(u,v)=>{let h=0;for(let k=0;k<3;k++){const w=rxVal(u,v,7,31+k)*.08,c=rxCell(u*1+w,v,26+k*0,33+k);h=Math.max(h,Math.max(0,1-c[0]*1.5)*(.5+.5*c[2]));}const b=rxFbm(u,v,3,4,37),g=rxVal(u,v,120,39);return [h*.7+g*.3,.62+h*.45+b*.3+g*.12,1];}},
  leaves:{m:1.6,d:.03,n:1.3,f:(u,v)=>{const c=rxCell(u,v,15,41),i=c[2],e=Math.max(0,1-c[0]*1.25),b=rxFbm(u,v,5,3,43);return [e*.6*(.4+.6*i)+b*.2,.55+i*.7*(.6+.4*e)+b*.15,.95];}},
  sand:{m:2.6,d:.03,n:.9,f:(u,v)=>{const w=rxFbm(u,v,4,3,51),r=.5+.5*Math.sin((v*9+w*2.2)*Math.PI*2),g=rxVal(u,v,160,53);return [r*.55+w*.3+g*.12,.88+r*.13+g*.1-.02,1];}},
  snow:{m:3,d:.03,n:.55,f:(u,v)=>{const b=rxFbm(u,v,4,4,61),g=rxVal(u,v,150,63);return [b*.8+g*.12,.94+b*.1+g*.03,.95+g*.1];}},
  gravel:{m:1.6,d:.03,n:1.5,f:(u,v)=>{const c=rxCell(u,v,22,71),a=Math.max(0,1-c[0]*1.35),i=c[2],e=rxCell(u,v,60,73),s=Math.max(0,1-e[0]*1.5)*.4,b=rxFbm(u,v,4,3,75);const h=Math.max(a*(.4+.6*i),s);return [h*.85+b*.12,.62+h*.4+i*.22+b*.12,1];}},
  crust:{m:4,d:.03,n:1.1,f:(u,v)=>{const w=rxFbm(u,v,6,3,81)*.05,c=rxCell(u+w,v+w,6,83),e=c[1]-c[0],r=Math.max(0,1-e*9),g=rxFbm(u,v,24,3,85);return [.35+r*.5+g*.2,.95+r*.08+g*.08-.05,1];}},
  bark:{m:1.4,d:.03,n:1.6,f:(u,v)=>{const w=rxFbm(u,v,4,3,91)*.12,c=rxCell(u+w,v*1,10,93),e=Math.min(1,(c[1]-c[0])*2.6),b=rxFbm(u,v,12,3,95);return [e*.7+b*.3,.5+e*.4+b*.3,1];}},
  foliage:{m:1.5,d:.03,n:1.9,f:(u,v)=>{const c=rxCell(u,v,13,101),a=Math.max(0,1-c[0]*1.2),i=c[2],e=rxCell(u,v,29,103),b=Math.max(0,1-e[0]*1.3);return [a*.6*(.5+i*.5)+b*.35,.5+a*.4*(.5+i)+b*.32,1];}},
  dirt:{m:2.4,d:.03,n:1.1,f:(u,v)=>{const b=rxFbm(u,v,5,5,111),c=rxCell(u,v,34,113),s=c[2]>.72?Math.max(0,1-c[0]*1.8):0;return [b*.6+s*.5,.75+b*.35+s*.2,1];}}};
/* scans with no drawn stand-in borrow the nearest one */
Object.assign(RX_KINDS,{redsand:RX_KINDS.sand,burnt:RX_KINDS.gravel,paving:RX_KINDS.concrete,plaster:Object.assign({},RX_KINDS.concrete,{m:3}),brick:Object.assign({},RX_KINDS.concrete,{m:2}),tiles:Object.assign({},RX_KINDS.concrete,{m:2.4})});
function rxPack(N,h,b,r,rgb,str,n){const A=new Uint8Array(N*N*4),B=new Uint8Array(N*N*4);let mb=0;if(b){for(let i=0;i<b.length;i++)mb+=b[i];mb/=b.length;}let lo=9,hi=-9;for(let i=0;i<h.length;i++){lo=Math.min(lo,h[i]);hi=Math.max(hi,h[i]);}
  const H=(x,y)=>(h[((y+N)%N)*N+(x+N)%N]-lo)/(hi-lo||1),cl=v=>Math.max(0,Math.min(255,v|0));
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;let nx,ny;if(n){nx=n[i*2];ny=n[i*2+1];}else{const k=str*5;nx=-(H(x+1,y)-H(x-1,y))*k;ny=-(H(x,y+1)-H(x,y-1))*k;const l=Math.hypot(nx,ny,1);nx/=l;ny/=l;}
    A[i*4]=cl((nx*.5+.5)*255);A[i*4+1]=cl((ny*.5+.5)*255);A[i*4+2]=cl(H(x,y)*255);A[i*4+3]=cl(r[i]*127.5);if(rgb){for(let k=0;k<3;k++)B[i*4+k]=cl(rgb[i*3+k]*127.5);}else B[i*4]=B[i*4+1]=B[i*4+2]=cl(b[i]/mb*127.5);B[i*4+3]=255;}
  return [A,B].map(D=>{const t=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,MAXANISO);t.needsUpdate=true;return t;});}
function rxSet(kind){let S=RXS.sets[kind];if(S)return S;const K=RX_KINDS[kind],N=['asphalt','rock','gravel'].includes(kind)?512:256,h=new Float32Array(N*N),b=new Float32Array(N*N),r=new Float32Array(N*N);
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){const o=K.f(x/N,y/N);h[i]=o[0];b[i]=o[1];r[i]=o[2];}
  const [A,B]=rxPack(N,h,b,r,null,K.n);S=RXS.sets[kind]={a:{value:A},b:{value:B},m:{value:1/K.m},d:{value:K.d}};
  if(typeof rxScanSet==='function')rxScanSet(kind,S);return S;}

/* ---- the shader ---- */
const RX_VS=`vec4 rxP4=vec4(transformed,1.0);vec3 rxN3=objectNormal;
  #ifdef USE_INSTANCING
   rxP4=instanceMatrix*rxP4;rxN3=mat3(instanceMatrix)*rxN3;
  #endif
  vRxW=(modelMatrix*rxP4).xyz;vRxN=mat3(modelMatrix)*rxN3;`;
const RX_FS=`varying vec3 vRxW,vRxN;uniform sampler2D rxA,rxB;uniform float rxM,rxD,rxQ,rxStr;uniform vec3 rxSunW;
  vec4 rxTA;vec3 rxTB,rxDN;float rxShade;`;
/* roads: march the view ray down through the height field, then a short way toward the sun for the stones' own shade */
const RX_POM=`vec3 rxV=normalize(cameraPosition-vRxW);float rxDist=distance(cameraPosition,vRxW);vec2 rxU=vRxW.xz*rxM,rxGx=dFdx(rxU),rxGy=dFdy(rxU);vec2 rxOff=vec2(0.0);rxShade=1.0;
  float rxFade=1.0-smoothstep(10.0,26.0,rxDist);float rxLd=max(0.0,0.5*log2(max(1e-12,min(dot(rxGx,rxGx),dot(rxGy,rxGy))*4.0))+9.0);
  if(rxQ>0.5&&rxFade>0.01){float n=floor(mix(4.0,rxQ,rxFade*clamp(1.35-rxV.y,0.35,1.0))),st=1.0/n,ry=1.0,ph=1.0,pr=1.0;vec2 dv=-rxV.xz/max(rxV.y,0.16)*rxD*rxM*rxFade*st,uv=rxU;
   for(int i=0;i<24;i++){if(float(i)>=n)break;float hh=textureLod(rxA,uv,rxLd).b;if(hh>=ry){float a=hh-ry,b=pr-ph;uv-=dv*a/max(a+b,1e-4);break;}pr=ry;ph=hh;ry-=st;uv+=dv;}
   rxOff=uv-rxU;float h0=textureLod(rxA,uv,rxLd).b;vec2 ls=rxSunW.xz/max(rxSunW.y,0.25)*rxD*rxM*0.22;float occ=0.0;
   for(int i=1;i<4;i++){occ=max(occ,textureLod(rxA,uv+ls*float(i),rxLd).b-h0-0.22*float(i)*0.6);}
   rxShade=1.0-clamp(occ*2.4,0.0,0.6)*rxFade;}
  rxTA=textureGrad(rxA,rxU+rxOff,rxGx,rxGy);rxTB=textureGrad(rxB,rxU+rxOff,rxGx,rxGy).rgb*2.0;vec2 rxT=(rxTA.xy*2.0-1.0);rxDN=vec3(rxT.x,0.0,rxT.y);`;
/* everything else: the set laid on along whichever axis the face points; ground is sampled twice at different sizes so it doesn't tile */
const RX_TRI=`vec3 rxAN=abs(normalize(vRxN+1e-5));vec2 rxU=rxAN.y>max(rxAN.x,rxAN.z)?vRxW.xz:rxAN.x>rxAN.z?vRxW.zy:vRxW.xy;vec2 rxGx=dFdx(vRxW.xz),rxGy=dFdy(vRxW.xz);
  if(rxAN.y<=max(rxAN.x,rxAN.z)){rxGx=rxAN.x>rxAN.z?dFdx(vRxW.zy):dFdx(vRxW.xy);rxGy=rxAN.x>rxAN.z?dFdy(vRxW.zy):dFdy(vRxW.xy);}
  rxU*=rxM;rxGx*=rxM;rxGy*=rxM;rxShade=1.0;rxTA=textureGrad(rxA,rxU,rxGx,rxGy);rxTB=textureGrad(rxB,rxU,rxGx,rxGy).rgb*2.0;
  #ifdef RX_GROUND
   vec2 rxU2=mat2(0.8,0.6,-0.6,0.8)*rxU*0.27;vec4 a2=textureGrad(rxA,rxU2,rxGx*0.27,rxGy*0.27);vec3 b2=textureGrad(rxB,rxU2,rxGx*0.27,rxGy*0.27).rgb*2.0;rxTA=mix(rxTA,a2,0.45);rxTB=mix(rxTB,b2,0.5);
  #endif
  #ifdef RX_BIG
   /* hills: the same scan again at some 20 and 90 m, or its repeats show from the road */
   vec2 rxU3=mat2(0.6,0.8,-0.8,0.6)*rxU;vec4 a3=textureGrad(rxA,rxU3*0.16,rxGx*0.16,rxGy*0.16),a4=textureGrad(rxA,rxU3.yx*0.037,rxGx*0.037,rxGy*0.037);vec3 b3=textureGrad(rxB,rxU3*0.16,rxGx*0.16,rxGy*0.16).rgb*2.0,b4=textureGrad(rxB,rxU3.yx*0.037,rxGx*0.037,rxGy*0.037).rgb*2.0;
   float rxNear=1.0-smoothstep(20.0,160.0,distance(cameraPosition,vRxW));rxTA=mix(mix(a3,a4,0.55),rxTA,0.12+0.5*rxNear);rxTB=mix(b3*b4,rxTB,0.12+0.5*rxNear);
  #endif
  vec2 rxT=rxTA.xy*2.0-1.0;rxDN=rxAN.y>max(rxAN.x,rxAN.z)?vec3(rxT.x,0.0,rxT.y):rxAN.x>rxAN.z?vec3(0.0,rxT.y,rxT.x):vec3(rxT.x,rxT.y,0.0);`;
const RX_MIR=`{vec4 mc=rxMirM*vec4(vRxW,1.0);vec2 muv=mc.xy/mc.w+(viewMatrix*vec4(0.0,1.0,0.0,0.0)).xy*0.0+(inverseTransformDirection(normal,viewMatrix).xz)*rxMirRip;float rr=clamp(roughnessFactor,0.0,1.0);
   vec3 mr=textureLod(rxMirT,clamp(muv,0.002,0.998),rr*5.5).rgb;mr*=0.8+0.55*min(1.0,dot(mr,vec3(0.3333)));float fr=0.03+0.97*pow(1.0-clamp(dot(normal,geometry.viewDir),0.0,1.0),5.0);
   float k=rxMirS*mix(fr,1.0,0.1)*pow(1.0-rr,1.3)*(1.0-smoothstep(0.6,3.0,abs(vRxW.y-rxMirH)));outgoingLight=outgoingLight*(1.0-k)+mr*k;}`;
RXM.hU={value:0};
function rxPatch(m,kind,o){if(RXS.done.has(m)||!RX.gl2)return m;RXS.done.add(m);o=o||{};if(o.mir)RXS.mm.add(m);const S=rxSet(kind),prev=m.onBeforeCompile,has=prev!==THREE.Material.prototype.onBeforeCompile,pk=m.customProgramCacheKey.toString()!==THREE.Material.prototype.customProgramCacheKey.toString()?m.customProgramCacheKey.bind(m):null,str={value:o.str==null?1:o.str},col=o.col==null?1:o.col,mir=o.mir,rip={value:mir==='water'?.05:.02};
  m.onBeforeCompile=(sh,r)=>{if(has)prev.call(m,sh,r);Object.assign(sh.uniforms,{rxA:S.a,rxB:S.b,rxM:S.m,rxD:S.d,rxQ:RX.q,rxStr:str,rxSunW:RX.sunW});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRxW,vRxN;').replace('#include <project_vertex>','#include <project_vertex>\n'+RX_VS);
    let f=sh.fragmentShader.replace('#include <common>','#include <common>\n'+(o.ground?'#define RX_GROUND\n':'')+(o.big?'#define RX_BIG\n':'')+RX_FS+(mir?'\nuniform sampler2D rxMirT;uniform mat4 rxMirM;uniform float rxMirS,rxMirRip,rxMirH;':''));
    const map=o.road?THREE.ShaderChunk.map_fragment.replace('texture2D( map, vUv )','textureGrad(map,rxUv,rxMx,rxMy)'):'#include <map_fragment>';
    /* how far the painted map must slide for the same shift on the ground */
    const slide=o.road?`vec2 rxUv=vUv,rxMx=dFdx(vUv),rxMy=dFdy(vUv);{vec2 wx=rxGx/rxM,wy=rxGy/rxM;float dt=wx.x*wy.y-wx.y*wy.x;if(abs(dt)>1e-9){vec2 o=rxOff/rxM;vec2 ab=vec2(o.x*wy.y-o.y*wy.x,wx.x*o.y-wx.y*o.x)/dt;rxUv+=rxMx*ab.x+rxMy*ab.y;}}\n`:'';
    f=f.replace('#include <map_fragment>',(o.road||o.pom?RX_POM:RX_TRI)+'\n'+slide+map+`\nif(rxQ>0.5)diffuseColor.rgb*=mix(vec3(1.0),rxTB,${col.toFixed(2)})*rxShade;`)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(rxQ>0.5)roughnessFactor=clamp(roughnessFactor*mix(1.0,rxTA.a*2.0,0.8),0.04,1.0);')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(rxQ>0.5)normal=normalize(normal+(viewMatrix*vec4(rxDN*rxStr,0.0)).xyz);');
    if(mir){Object.assign(sh.uniforms,{rxMirT:RXM.tex,rxMirM:RXM.mat,rxMirS:RXM[mir],rxMirRip:rip,rxMirH:RXM.hU});
      f=f.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','if(rxMirS>0.01)'+RX_MIR+'\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );');}
    sh.fragmentShader=f;};
  const tag='|rx'+(o.road?'r':o.pom?'p':'t')+(o.ground?'g':'')+(o.big?'b':'')+(mir||'')+col.toFixed(2);m.customProgramCacheKey=()=>(pk?pk():has?'u'+m.uuid:'')+tag;m.needsUpdate=true;return m;}

/* ---- who wears what ---- */
const RX_GROUNDS=()=>[[grassMat,'grass'],[meadowMat,'grass'],[GROUND.spring,'grass'],[GROUND.leaves,'leaves'],[GROUND.sand,'sand'],[GROUND.redsand,'redsand'],[GROUND.snow,'snow'],[GROUND.regolith,'gravel'],[GROUND.basalt,'burnt'],[GROUND.salt,'crust'],[GROUND.pavement,'asphalt']];
const rxRoadMaps=()=>new Set([asphaltMat,laneMat,wetAsphaltMat].map(m=>m.map).concat([ROAD.color,LANE.color]));
const rxHSL={h:0,s:0,l:0},rxC=new THREE.Color();
function rxKind(o,m){const g=o.geometry,t=g.type;if(!g.boundingSphere)g.computeBoundingSphere();let r=g.boundingSphere.radius;if(!o.isInstancedMesh)r*=Math.max(o.scale.x,o.scale.y,o.scale.z);else if(r<1.2&&t==='BoxGeometry'&&r<.88)r=9;   // unit boxes scaled per instance
  if(r<.45)return null;if(o.isInstancedMesh&&r<1.25&&r!==9&&g.attributes.position.count<200&&/Buffer|Capsule/.test(t))return null;   // people
  rxC.copy(m.color).convertLinearToSRGB().getHSL(rxHSL);const {h,s,l}=rxHSL,poly=/Dodeca|Icosa|Octa/.test(t);
  if(m.vertexColors)return s<.05&&l>.9?'foliage':null;if(poly)return (h>.16&&h<.48&&s>.12)||o.instanceColor||(l>.6&&(h>.85||h<.03)&&s>.2)?'foliage':'rock';
  if(h>.17&&h<.48&&s>.14)return 'foliage';if(h>.03&&h<.13&&s>.16&&l<.36)return 'bark';if(t==='ConeGeometry')return s<.35&&l>.8?'snow':(h<.07||h>.95)&&s>.3?'tiles':'rock';if(t==='BoxGeometry'&&(h<.06||h>.96)&&s>.25&&l>.2&&l<.55)return 'brick';if(t==='BoxGeometry'&&l>.72&&s<.6)return 'plaster';
  if(s<.2)return 'concrete';if((h<.1||h>.95)&&s>.25&&/Buffer|Cylinder/.test(t)&&l<.6)return 'rock';return 'plain';}
function rxWorld(root){if(!RX.gl2)return 0;const G=new Map(RX_GROUNDS()),R=rxRoadMaps();let n=0;RXS.wet=RXS.wet.filter(o=>o.parent);RXS.water=[];RXS.small=[];
  (root||world).traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material)||o.geometry.isInstancedBufferGeometry)return;const m=o.material;if(o.isInstancedMesh&&o.count>150&&/Torus|Lathe|Capsule/.test(o.geometry.type))RXS.small.push(o);if(!m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||m.userData.hdMir)return;
    const water=m.transparent&&m.normalMap&&m.roughness<.2;
    if(water){RXS.water.push(o);rxPatch(m,'snow',{str:0,col:0,mir:'water'});return;}
    if(R.has(m.map)||m.userData.rxRoad){RXS.wet.push(o);m.userData.rxRoad=true;if(!RXS.done.has(m)){n++;rxPatch(m,'asphalt',{road:true,str:.8,col:.85,mir:'road'});}return;}
    if(m===GROUND.pavement)RXS.wet.push(o);if(RXS.done.has(m))return;
    if(G.has(m)){n++;rxPatch(m,G.get(m),{ground:true,str:.9,col:1,mir:m===GROUND.pavement?'road':null});return;}
    const key=m.customProgramCacheKey?m.customProgramCacheKey():'';if(key==='fr-ground'){n++;rxPatch(m,'grass',{ground:true,str:.75,col:.75});return;}
    if(m.transparent&&m.map&&o.parent&&o.parent===(OLW&&OLW.grp)&&m.polygonOffset){n++;rxPatch(m,'dirt',{pom:true,str:.9,col:.8});return;}   // the open-country pistes
    if(m===wallMat){n++;rxPatch(m,'concrete',{str:.5,col:.5});return;}if(m===curbMat){n++;rxPatch(m,'concrete',{str:.7,col:.6});return;}
    if(m.transparent||m.map||m.alphaMap||m.normalMap||m.bumpMap||m.metalness>.35||m.roughness<.5||m.emissive.r+m.emissive.g+m.emissive.b>.05)return;
    const k=rxKind(o,m);if(!k)return;n++;rxPatch(m,k==='plain'?'concrete':k,{big:!o.isInstancedMesh&&(k==='rock'||k==='snow')&&o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)>45,str:k==='plain'?.35:k==='concrete'||k==='plaster'?.6:1,col:k==='plain'?.3:k==='foliage'?.7:.85});});return n;}

/* ---- the mirror ---- */
/* grass, tyres and spectators: far too fine to make out in any reflection, and most of its cost */
const rxFine=()=>[...(typeof PI!=='undefined'&&PI.on?[PI.on.grp]:[]),...RXS.small].filter(o=>o.visible);
const RXV={p:new THREE.Vector3(),c:new THREE.Vector3(),v:new THREE.Vector3(),n:new THREE.Vector3(0,1,0),r:new THREE.Matrix4(),l:new THREE.Vector3(),t:new THREE.Vector3(),pl:new THREE.Plane(),cl:new THREE.Vector4(),q:new THREE.Vector4(),sz:new THREE.Vector2()};
function rxMirPick(){const v=player.veh,M=RXM;M.on=false;M.road.value=M.water.value=0;if(!rxHi()||!(state.screen==='race'||state.screen==='pause')||!v)return;const T=THEMES[currentTheme]||{},wet=Math.max(T.wet?.95:0,HD_WET.value);
  if(wet>.05&&RXS.wet.length){M.on=true;M.kind='road';M.h=(v.air?terrainY(v.x,v.z):(v.hy||v.y||0))+.02;M.road.value=wet;return;}
  let best=null,bd=900;const c=camera.position;RXS.water.forEach(o=>{if(!o.parent||!o.visible)return;const y=o.position.y;if(c.y<y+.2)return;let near=0;if(OLW)near=olY(c.x,c.z)<y+9?0:700;else{const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();near=Math.max(0,Math.hypot(c.x-o.position.x,c.z-o.position.z)-g.boundingSphere.radius*.62);if(FR&&FR.water&&o.material===FR.water[0])near=Math.max(0,c.x+1500);}if(near<bd){bd=near;best=o;}});
  if(best&&bd<420){M.on=true;M.kind='water';M.h=best.position.y;M.water.value=.9;}}
function rxMirror(){const M=RXM,V=RXV,v=M.cam;rxMirPick();if(!M.on)return;
  renderer.getDrawingBufferSize(V.sz);const w=state.gfx==='high'?512:720,h=Math.max(256,Math.round(w*V.sz.y/V.sz.x));if(!M.rt){M.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true});M.tex.value=M.rt.texture;}else if(M.rt.width!==w||Math.abs(M.rt.height-h)>8)M.rt.setSize(w,h);
  M.hU.value=M.h;camera.updateMatrixWorld();V.p.set(camera.position.x,M.h,camera.position.z);V.c.setFromMatrixPosition(camera.matrixWorld);V.v.subVectors(V.p,V.c);if(V.v.dot(V.n)>0){M.road.value=M.water.value=0;return;}
  V.v.reflect(V.n).negate().add(V.p);V.r.extractRotation(camera.matrixWorld);V.l.set(0,0,-1).applyMatrix4(V.r).add(V.c);V.t.subVectors(V.p,V.l).reflect(V.n).negate().add(V.p);
  v.position.copy(V.v);v.up.set(0,1,0).applyMatrix4(V.r).reflect(V.n);v.lookAt(V.t);v.near=camera.near;v.far=camera.far;v.updateMatrixWorld();v.projectionMatrix.copy(camera.projectionMatrix);
  M.mat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
  V.pl.setFromNormalAndCoplanarPoint(V.n,V.p).applyMatrix4(v.matrixWorldInverse);V.cl.set(V.pl.normal.x,V.pl.normal.y,V.pl.normal.z,V.pl.constant);
  const e=v.projectionMatrix.elements;V.q.set((Math.sign(V.cl.x)+e[8])/e[0],(Math.sign(V.cl.y)+e[9])/e[5],-1,(1+e[10])/e[14]);V.cl.multiplyScalar(2/V.cl.dot(V.q));e[2]=V.cl.x;e[6]=V.cl.y;e[10]=V.cl.z+1-.002;e[14]=V.cl.w;v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
  /* by material, since roads grow as you drive: a surface can't sample the picture it is being drawn into */
  const hide=[...rxFine(),...[...RXS.mm].filter(m=>m.visible)],cur=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,sk=sky.material.uniforms,lin=sk.lin.value,sp=sky.position.clone(),q=RX.q.value;RX.q.value=0;
  hide.forEach(o=>o.visible=false);renderer.shadowMap.autoUpdate=false;sk.lin.value=1;sky.position.copy(v.position);
  try{renderer.setRenderTarget(M.rt);renderer.clear();renderer.render(scene,v);}finally{RX.q.value=q;renderer.setRenderTarget(cur);hide.forEach(o=>o.visible=true);renderer.shadowMap.autoUpdate=auto;sk.lin.value=lin;sky.position.copy(sp);}}
/* the mirror belongs to the main camera only: off while the cube round the car is drawn */
{const ur=ultraReflect;ultraReflect=function(){const a=RXM.road.value,b=RXM.water.value,q=RX.q.value,h=rxFine();RXM.road.value=RXM.water.value=RX.q.value=0;h.forEach(o=>o.visible=false);try{return ur.apply(this,arguments);}finally{h.forEach(o=>o.visible=true);RXM.road.value=a;RXM.water.value=b;RX.q.value=q;}};}
{const cr=composer&&composer.render;if(cr)composer.render=function(){rxMirror();return cr.apply(this,arguments);};}

/* ---- into the game ---- */
const rxTry=f=>{try{return f();}catch(e){console.warn('surfaces',e);}};
{const bt=buildTrack;buildTrack=function(){const r=bt.apply(this,arguments);rxTry(()=>rxWorld());return r;};}
{const bd=buildDrag;buildDrag=function(){const r=bd.apply(this,arguments);rxTry(()=>rxWorld());return r;};}
{const bi=buildInfinite;buildInfinite=function(){const r=bi.apply(this,arguments);rxTry(()=>rxWorld());return r;};}
{const sr=startRace;startRace=function(){const r=sr.apply(this,arguments);if(world.children.length&&state.screen==='race'&&state.mode==='infinite')rxTry(()=>rxWorld());return r;};}
