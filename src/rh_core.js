/* =====================================================================
   PROPERTIES, PHOTOSCANNED (v199): what every house is built of.
   - Each scan (Poly Haven, CC0; packed by scripts/build_homes.mjs) is its
     own small file, loaded the first time a property shows it. Until it
     arrives, and on Low, the drawn surface stands.
   - rhSkin lays a scanned surface on a material at its real size, on
     whichever axis the face points, in the color the thing already had:
     finishes, tints and themes keep working.
   - What a surface is made of comes from the drawing it wore (RH_KEY,
     RH_DRAWN) or, where it was a plain color, from its color and shape.
   ===================================================================== */
const RH_FILES=['models/surf_asphalt.js','models/surf_lawn.js','models/surf_dirt.js','models/surf_sand.js','models/surf_redsand.js','models/surf_snow.js','models/surf_rock.js','models/surf_cliff.js','models/surf_moon.js','models/surf_gravel.js','models/surf_pebble.js','models/surf_paving.js','models/surf_pavement.js','models/surf_cobble.js',
  'models/surf_concrete.js','models/surf_stucco.js','models/surf_trav.js','models/surf_stone.js','models/surf_stacked.js','models/surf_castle.js','models/surf_ashlar.js','models/surf_brick.js','models/surf_whitebrick.js','models/surf_deck.js','models/surf_siding.js','models/surf_boards.js','models/surf_clay.js','models/surf_slate.js','models/surf_shingle.js',
  'models/surf_corrugated.js','models/surf_ribbed.js','models/surf_container.js','models/surf_shutter.js','models/surf_pooltile.js','models/surf_mosaic.js','models/surf_bark.js','models/surf_plaster.js','models/surf_polished.js','models/surf_oakfloor.js','models/surf_parquet.js','models/surf_planks.js','models/surf_oak.js','models/surf_walnut.js',
  'models/surf_leather.js','models/surf_linen.js','models/surf_velvet.js','models/surf_carpet.js','models/surf_fur.js','models/surf_terracotta.js','models/surf_flag.js','models/surf_terrazzo.js','models/surf_tatami.js','models/surf_hinoki.js','models/surf_onyx.js','models/surf_subway.js','models/surf_metal.js'];
const RH={surf:{},skin:new WeakSet(),kind:new WeakMap(),queue:Promise.resolve(),file:{},mean:new WeakMap(),now:new Set()};
const rhOn=()=>RX.gl2&&!RH.off&&state.gfx!=='low';
const rhTry=(w,f)=>{try{return f();}catch(e){console.warn('homes '+w,e);}};
const rhFile=f=>RH.file[f]||(RH.file[f]=loadScript(f,120000));
const rhImg=async(b,fmt)=>{const i=new Image();i.src='data:image/webp;base64,'+b;await i.decode();return i;};
/* pictures go up to the graphics card one at a time, so none of them stalls a frame for long */
const rhSend=t=>(RH.queue=RH.queue.then(()=>new Promise(r=>{try{renderer.initTexture(t);}catch(e){}setTimeout(r,6);})));
function rhTex(img,o){const t=new THREE.Texture(img);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(6,MAXANISO);t.encoding=THREE.LinearEncoding;t.format=THREE.RGBAFormat;Object.assign(t,o||{});t.needsUpdate=true;return t;}
const rhFlat=(()=>{const f=(r,g,b)=>{const t=new THREE.DataTexture(new Uint8Array([r,g,b,255]),1,1,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t;};return {d:f(188,188,188),n:f(128,128,128),k:f(0,0,0)};})();   // 188 is mid gray in linear light
/* a property needs a dozen of the fifty: the others leave the graphics card until something asks for them again */
function rhRest(){for(const k in RH.surf){const S=RH.surf[k];if(S.ok.value&&!RH.now.has(k)){S.d.value.dispose();S.n.value.dispose();}}}
function rhSurf(k){RH.now.add(k);let S=RH.surf[k];if(S)return S;S=RH.surf[k]={d:{value:rhFlat.d},n:{value:rhFlat.n},m:{value:.5},mean:{value:new THREE.Vector3(.5,.5,.5)},r:{value:.5},ok:{value:0}};const f='models/surf_'+k+'.js';if(!RH_FILES.includes(f)){console.warn('homes: no surface '+k);return S;}
  S.wait=(async()=>{await rhFile(f);const s=window.SGP_SURF[k];delete window.SGP_SURF[k];const [d,n]=(await Promise.all([rhImg(s.d),rhImg(s.n)])).map(i=>rhTex(i));await rhSend(d);await rhSend(n);S.d.value=d;S.n.value=n;S.m.value=1/s.s;S.mean.value.fromArray(s.m);S.r.value=s.r;S.ok.value=1;})().catch(e=>console.warn('homes surface '+k,e));return S;}

/* ---- the shader ---- */
const RH_LIN='vec3 rhLin(vec3 c){return c*(c*(c*0.305306011+0.682171111)+0.012522878);}';
const RH_MAP=`{vec3 gx=dFdx(vRhP),gy=dFdy(vRhP),an=abs(normalize(cross(gx,gy)+1e-12));/* the face itself, not its shaded normal: drawn banks and walls often carry a wrong one */
  vec2 U,X,Y;bool fy=an.y>max(an.x,an.z),fx=an.x>an.z;if(fy){U=vRhP.xz;X=gx.xz;Y=gy.xz;}else if(fx){U=vRhP.zy;X=gx.zy;Y=gy.zy;}else{U=vRhP.xy;X=gx.xy;Y=gy.xy;}
  #ifdef RH_TURN
   U=U.yx;X=X.yx;Y=Y.yx;
  #endif
  U*=rhM*rhSz;X*=rhM*rhSz;Y*=rhM*rhSz;vec3 t=rhLin(rhT(rhD,U,X,Y).rgb);vec3 q=rhT(rhNr,U,X,Y).rgb;
  #ifdef RH_GROUND
   mat2 R=mat2(0.8,0.6,-0.6,0.8);vec2 U3=R*U*0.043;float w=smoothstep(0.3,0.7,rhT(rhNr,U3,R*X*0.043,R*Y*0.043).b*0.6+rhT(rhD,U3*2.1,R*X*0.09,R*Y*0.09).g*0.5),dd=smoothstep(8.0,60.0,length(vRhP-cameraPosition));
   #ifndef RH_LAID
    /* a second look at the same patch, turned and at its true size, hides the repeat; only well away from the eye does a wider one take over */
    vec2 U2=R*U*0.87+7.3;vec3 t2=rhLin(rhT(rhD,U2,R*X*0.87,R*Y*0.87).rgb),q2=rhT(rhNr,U2,R*X*0.87,R*Y*0.87).rgb;float mk=smoothstep(0.25,0.75,w);t=mix(t,t2,mk);q=mix(q,q2,mk);
    t=mix(t,rhLin(rhT(rhD,U2*0.31,R*X*0.27,R*Y*0.27).rgb),dd*0.45);
   #endif
   t*=0.86+0.28*w;
  #endif
  vec3 base=mix(diffuseColor.rgb*rhBase,rhTo,rhPull);const vec3 LW=vec3(0.2126,0.7152,0.0722);float lt=dot(t,LW)/max(dot(rhMean,LW),1e-3),s=min(dot(base,LW)/max(dot(rhMean,LW),1e-3),1.6);
  diffuseColor.rgb=mix(diffuseColor.rgb*rhBase,max(base*mix(1.0,lt,rhDet)+(t-lt*rhMean)*s*rhDet,0.0),rhOk);rhRo=q.b;vec2 g=(q.rg*2.0-1.0)*rhStr;
  #ifdef RH_TURN
   g=g.yx;
  #endif
  rhDn=fy?vec3(g.x,0.0,g.y):fx?vec3(0.0,g.y,g.x):vec3(g.x,g.y,0.0);}`;
/* slabs, setts and tarmac are laid on one line: turning or widening them would show as odd-sized paving */
const RH_LAID=/^(pavement|paving|cobble|asphalt)$/;
/* flat ground never changes direction, so it can use the plain (much faster) lookup */
const RH_VAR='uniform sampler2D rhD,rhNr;uniform float rhM,rhR,rhStr,rhPull,rhSz,rhDet,rhOk;uniform vec3 rhMean,rhBase,rhTo;varying vec3 vRhP;';
/* o: base (the color the drawing averaged), pull (0 keeps the thing's own color, 1 takes the scan's), str (relief), size (repeat), det (how much of the scan shows), obj (moves with its object), ground, turn, keep (leave its drawing on) */
function rhSkin(m,kind,o){o=o||{};if(RH.skin.has(m)&&!o.again)return m;RH.skin.add(m);RH.kind.set(m,[kind,o]);const S=rhSurf(kind),g=o.ground,tags='|rh'+(o.obj?'o':'w')+(g?RH_LAID.test(kind)?'gl':'g':'')+(o.turn?'t':'')+(g&&g.pano?'p':'');
  if(!o.keep){if(m.map&&!o.base)o.base=rhMean(m.map);m.map=null;}m.normalMap=m.bumpMap=m.roughnessMap=null;if(g&&g.pano)m.fog=false;
  const chain=o.chain?m.onBeforeCompile:null,ck=o.chain?m.customProgramCacheKey.bind(m):null,U={rhD:S.d,rhNr:S.n,rhM:S.m,rhR:S.r,rhOk:S.ok,rhMean:S.mean,rhStr:{value:o.str==null?1:o.str},rhPull:{value:o.pull||0},rhSz:{value:1/(o.size||1)},rhDet:{value:o.det==null?1:o.det},rhBase:{value:o.base||new THREE.Vector3(1,1,1)},rhTo:o.to?{value:o.to}:S.mean};m.userData.rhU=undefined;
  m.onBeforeCompile=(sh,r)=>{if(chain)chain.call(m,sh,r);Object.assign(sh.uniforms,U);if(g&&g.pano)Object.assign(sh.uniforms,RHP.u);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRhP;').replace('#include <project_vertex>',`#include <project_vertex>
     {vec4 p4=vec4(transformed,1.0);
     #ifdef USE_INSTANCING
      p4=instanceMatrix*p4;
     #endif
     ${o.obj?'vRhP=p4.xyz*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));':'vRhP=(modelMatrix*p4).xyz;'}}`);
    let f=sh.fragmentShader.replace('#include <common>','#include <common>\n'+(g?'#define RH_GROUND\n'+(RH_LAID.test(kind)?'#define RH_LAID\n':''):'')+(o.turn?'#define RH_TURN\n':'')+(g?'#define rhT(s,u,x,y) texture(s,u)\n':'#define rhT textureGrad\n')+RH_LIN+RH_VAR+(o.obj?'uniform mat3 normalMatrix;':'')+(g&&g.pano?RHP.fs:'')+'vec3 rhDn;float rhRo;')
     .replace('#include <map_fragment>','#include <map_fragment>\n'+RH_MAP)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*mix(1.0,rhRo/max(rhR,0.05),0.85*rhOk*rhDet),0.04,1.0);')
     .replace('#include <aomap_fragment>',(g?'':'reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(0.32));\n')+'#include <aomap_fragment>')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+'+(o.obj?'normalMatrix*rhDn':'(viewMatrix*vec4(rhDn,0.0)).xyz')+');');
    if(g&&g.pano)f=f.replace('#include <clipping_planes_fragment>','if(rhPu.y>=1.0&&length(vRhP.xz-rhC0.xz)>=rhFar.y){gl_FragColor=vec4(rhPano(normalize(vRhP-cameraPosition)),1.0);return;}/* all photo out here: no need to light it */\n#include <clipping_planes_fragment>').replace('#include <tonemapping_fragment>','#include <tonemapping_fragment>\n{vec3 v=vRhP-cameraPosition;float k=smoothstep(rhFar.x,rhFar.y,length(vRhP.xz-rhC0.xz))*rhPu.y;if(k>0.0)gl_FragColor.rgb=mix(gl_FragColor.rgb,rhPano(normalize(v)),k);}');
    sh.fragmentShader=f;};
  m.customProgramCacheKey=()=>(ck?ck():'')+tags;m.needsUpdate=true;return m;}
/* the average color of a drawing, in linear light */
function rhMean(t){const im=t.image;let v=RH.mean.get(im);if(v)return v.clone();v=new THREE.Vector3(1,1,1);try{const d=rxPx(im,16);v.set(0,0,0);for(let i=0;i<256;i++){v.x+=Math.pow(d[i*4]/255,2.2);v.y+=Math.pow(d[i*4+1]/255,2.2);v.z+=Math.pow(d[i*4+2]/255,2.2);}v.multiplyScalar(1/256);}catch(e){}RH.mean.set(im,v);return v.clone();}

/* ---- what each drawing stands for ---- */
const RH_KEY={xt_trav:'trav',xt_cedar:'siding',xt_weather:'siding',xt_conc:'concrete',xt_seam:'corrugated',xt_ribbed:'ribbed',xt_stone:'stone',xt_hedge:['lawn',{str:2.2}],xt_grass:'lawn',xt_gravel:'gravel',xt_paving:'paving',xt_cobble:'cobble',xt_asphalt:'asphalt',xt_shutter:'shutter',xt_staves:'siding',xt_block:'castle',xt_brick:'brick',xt_logs:'boards',
  ft_plaster:'stucco',ft_limewash:'plaster',ft_brickN:'brick',ft_brickW:'whitebrick',ft_slats:'siding',ft_walnutp:'walnut',ft_subway:'subway',ft_marbleW:'trav',ft_ashlar:'ashlar',ft_flag:'flag',ft_limestone:'trav',ft_felt:'linen',ft_chevron:'parquet',ft_terrazzo:'terrazzo',ft_hex:'mosaic',ft_slateF:'flag',ft_rubber:'asphalt',ft_beams:['planks',{keep:1}],ft_seamL:'corrugated',ft_slateR:'slate',ft_clay:'clay',ft_shingle:'shingle',ft_patina:'corrugated',ft_sedum:'lawn',ft_quilt:['linen',{keep:1}],ft_tin:['metal',{keep:1,det:.5}],
  tplOak:'parquet',tplPale:'oakfloor',tplPlanks:'planks',tplMarble:'trav',tplLogs:'boards',tplBrick:'brick',tplBoards:'siding',hgCorr:'ribbed',onyxBlack:'onyx',onyxCol:'onyx',onyxFlute:['walnut',{keep:1}],b2weave:'linen',castleFlag:'flag'};
const RH_DRAWN=[["c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;",'pooltile'],["'#4f93a8'",'pebble',{pull:.25}],['${136+v|0},${88','siding'],["'#ece4d7'",'trav'],["'#ece5d8'",'plaster',{keep:1}],["'#d9ccb5'",'trav'],["'#f1ebe0'",'plaster',{keep:1}],["'#dad1c2'",'carpet'],["'#a07c58'",'parquet'],["'#6a6056'",'cliff'],["'#2c2a28'",'linen',{keep:1}],["'#4a7a32'",'lawn'],["'#3a3b3f'",'asphalt'],["'#b8b4ac'",'concrete'],["'#8a9096'",'corrugated'],["'#a8c4d8'",'siding'],['${120+v|0},${44','siding',{turn:1}],["'#7a6244'",'dirt'],["'#c89a48'",'lawn'],["'#6a6a68'",'pavement'],
  ["'#5a3a22'",'boards'],['${150+v|0},${108','planks'],["'#4a4a46'",'polished'],["'#5a5a54'",'castle'],["'#3a3c3e'",'corrugated'],["'#5a5e60'",'shutter'],["'#f3e6c8'",'subway',{keep:1}],["'#141414':'#d8d4ca'",'terrazzo',{keep:1,det:.7}],["'#4a3020'",'walnut'],["'#f4f2ee'",'trav'],["'#f6f3ee'",'trav'],["'#b58a5a'",'oak'],["'#6b4630'",'walnut',{keep:1}],["'#b08458'",'oakfloor'],["'#050506'",'onyx'],["'#0d0d0f'",'onyx'],["'#0e6a80'",'pooltile'],
  ['${62+v|0},${40','oakfloor'],["'#b89a72'",'hinoki'],["'#c4b678'",'tatami'],["'#d8d4ca';g.fillRect(0,0,w,h);g.strokeStyle",'pebble',{keep:1,str:.6}],['${176+v|0},${150','bark',{keep:1,det:.5}],["'#8a6a4a'",'terracotta'],["'#e6e9ee'",'metal',{keep:1,det:.35}],["'#e9ecf0'",'metal',{keep:1,det:.35}],["'#6a8a3c'",'lawn'],["'#22262d'",'concrete',{keep:1}],["'#3d424b'",'shutter',{keep:1}],["g.fillRect(x,0,8,h);g.fillStyle='rgba(0,0,0,.25)'",'container']];
{const ct=canvasTex;canvasTex=function(w,h,draw){const t=ct.apply(this,arguments),s=String(draw),d=RH_DRAWN.find(r=>s.includes(r[0]));if(d)t.image.rh=[d[1],d[2]];return t;};}
{const cc=concreteTex;concreteTex=function(){const t=cc.apply(this,arguments);t.image.rh=['polished'];return t;};}
let rhKeys=0,rhKeyN=0;
function rhDrawn(map){const im=map&&map.image;if(!im)return null;if(Object.keys(dtex).length!==rhKeyN){rhKeyN=Object.keys(dtex).length;for(const k in dtex){const v=RH_KEY[k]||(/^castle(?!Ban)/.test(k)?'castle':/^rug/.test(k)?['carpet',{keep:1}]:null);if(v&&dtex[k].image&&!dtex[k].image.rh)dtex[k].image.rh=[].concat(v);}}return im.rh||null;}
/* a plain color, read for what it most likely is */
const rhHSL={h:0,s:0,l:0},rhC=new THREE.Color(),rhB=new THREE.Box3(),rhV=new THREE.Vector3();
function rhGuess(m,size,ext){rhC.copy(m.color).convertLinearToSRGB().getHSL(rhHSL);const {h,s,l}=rhHSL,met=m.metalness,ro=m.roughness,big=Math.max(size.x,size.y,size.z),flat=size.y<.35&&Math.min(size.x,size.z)>1;
  if((m.flatShading||m.userData.rhRock)&&ro>.7&&!met)return ['rock',{}];if(met>.45)return ro<.2||big<.4?null:['metal',{str:.35,det:.45}];if(ro<.16)return null;
  if(h>.18&&h<.45&&s>.12&&ro>.75)return ['lawn',{str:flat?1:2,pull:.25}];
  if(l<.07)return ro>.75&&big>2?['asphalt',{str:.5,det:.6}]:null;
  if(h>.03&&h<.125&&s>.18&&l<.62)return ro>.95?['dirt',{}]:[l>.38?'oak':'walnut',{str:.6,pull:.12}];
  if(h>.08&&h<.15&&s>.3&&l>=.62&&flat&&ro>.9)return ['sand',{}];
  if(s<.35&&l>.72)return ext?['stucco',{str:.8}]:['plaster',{str:.8}];
  if(s<.3)return ro<.5?['polished',{str:.3,det:.6}]:['concrete',{str:.7}];
  return ['plaster',{str:.6,det:.8}];}
const rhIs=(o,k)=>{for(let p=o;p&&p!==world;p=p.parent)if(p.userData&&p.userData[k])return true;return false;};
/* everything the room, its fittings and its outside are made of */
function rhDress(root,obj){if(!rhOn())return 0;let n=0;const car=player.mesh,ext=[];(root||world).updateMatrixWorld(true);
  const go=o=>{if(o===car||o.userData.scan||o.type==='Reflector'||o.userData.pivots)return;if(o.isMesh&&!o.isSkinnedMesh)[].concat(o.material).forEach(m=>{if(!m||!m.isMeshStandardMaterial||RH.skin.has(m)||m.userData.rhNo||m.name==='scan'||m.transmission)return;
      const e=m.emissive,lit=e&&(e.r+e.g+e.b)*m.emissiveIntensity>.12&&!(e.r+e.g+e.b<=3&&m.emissiveIntensity<=.2);if(m.isMeshPhysicalMaterial&&(m.transparent||m.clearcoat>.5)||m.emissiveMap||lit)return;
      const isObj=obj||rhIs(o,'decor'),d=rhDrawn(m.map);if(m.transparent&&!(d&&m.opacity>.4&&m.depthWrite!==false))return;
      if(m.map&&!d)return;const g=o.geometry;if(!g.attributes||!g.attributes.normal||g.isInstancedBufferGeometry)return;
      rhB.setFromObject(o);rhB.getSize(rhV);if(o.isInstancedMesh){if(!g.boundingBox)g.computeBoundingBox();g.boundingBox.getSize(rhV);}
      let k=d||(Math.max(rhV.x,rhV.y,rhV.z)<(isObj?.12:.5)?null:rhGuess(m,rhV,rhIs(o,'exterior')));if(!k)return;n++;if(/^(rock|dirt|cliff)$/.test(k[0])&&Math.max(rhV.x,rhV.y,rhV.z)>14)k=[k[0]==='dirt'?'dirt':'cliff',Object.assign({ground:{pano:k[0]!=='dirt'&&!!rhCfg().p&&rhCfg().o.keep!=='all'}},k[1])];const chain=m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile&&!m.map;
      rhSkin(m,k[0],Object.assign({obj:isObj,chain:chain&&!!m.customProgramCacheKey},k[1]));});
    o.children.forEach(go);};go(root||world);return n;}
/* the glossy floor is a copy of the room's floor made a moment later: it wears the same scan under its reflection */
{const hf=hdFloorMat;hdFloorMat=function(m){const c=hf(m),k=RH.kind.get(m);if(k)rhSkin(c,k[0],Object.assign({},k[1],{chain:true,base:k[1].base}));return c;};}
{const bd=buildDecor;buildDecor=function(it){const g=bd.apply(this,arguments);if(rhOn())rhTry('decor',()=>rhDress(g,true));return g;};}
