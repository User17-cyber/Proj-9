/* =====================================================================
   PROPERTIES: THEIR SURROUNDINGS (v199)
   - Every property stands inside a real photographed panorama: it is the
     sky, the far hills and trees, and what lights and reflects in things.
     It is turned so its sun stands where the room's sun light comes from.
   - The ground near the house is a scanned surface at its real size; past
     the garden it fades, in the shader, into the photo's own ground, so
     there is no flat plane running off to the horizon. The drawn hills,
     mountains and far woods are put away where the photo has its own.
   - Towers keep the city built round them, under a real sky; the sea and
     the lake stay live water.
   ===================================================================== */
const RH_PANOS=['models/pano_factory_yard.js','models/pano_suburban_garden.js','models/pano_evening_field.js','models/pano_neuer_zollhof.js','models/pano_stierberg_sunrise.js','models/pano_klippad_sunrise_2.js','models/pano_goegap.js','models/pano_alps_field.js','models/pano_small_harbor_02.js','models/pano_niederwihl_forest.js','models/pano_hilly_terrain_01.js','models/pano_lilienstein.js','models/pano_wasteland_clouds_puresky.js','models/pano_ninomaru_teien.js','models/pano_belfast_sunset_puresky.js','models/pano_kloppenheim_02_puresky.js','models/pano_kloofendal_48d_partly_cloudy_puresky.js'];
/* [panorama, ground, the ground's own look, how far the garden runs (start and end of the fade), what to keep] */
const RH_VIEW={meadow:['lilienstein','lawn'],forest:['niederwihl_forest','dirt'],lake:['small_harbor_02','lawn',{keep:'water'}],desert:['goegap','redsand'],mountains:['stierberg_sunrise','snow'],ocean:['wasteland_clouds_puresky','sand',{keep:'water'}],city:['belfast_sunset_puresky',null,{keep:'all'}]};
const RH_ROOM={service:['factory_yard','pavement'],carport:['suburban_garden','lawn'],barn:['evening_field','dirt'],container:['neuer_zollhof','pavement'],grunge:['neuer_zollhof','pavement'],cabin:['stierberg_sunrise','snow'],retro:['klippad_sunrise_2','redsand'],panorama:['alps_field','lawn',{keep:'water'}],
  studio:['belfast_sunset_puresky',null,{keep:'all'}],marble:['hilly_terrain_01','lawn'],getaway:['small_harbor_02','lawn',{keep:'water'}],ranch:['stierberg_sunrise','snow'],sky:['kloofendal_48d_partly_cloudy_puresky',null,{keep:'all',clouds:1}],hyper:['belfast_sunset_puresky',null,{keep:'all',night:1}],kyoto:['ninomaru_teien','pebble'],redwood:['niederwihl_forest','dirt'],
  cantina:['hilly_terrain_01','lawn'],neonarcade:['lilienstein','lawn'],olympus:['belfast_sunset_puresky',null,{keep:'all'}],lunar:[null,'moon'],mesa:['goegap','redsand'],mansion:['belfast_sunset_puresky','lawn',{keep:'water',far:[260,700]}],tpl_apt:['belfast_sunset_puresky',null,{keep:'all'}],tpl_pent:['belfast_sunset_puresky',null,{keep:'all',night:1}],tpl_lodge:['stierberg_sunrise','snow'],
  tpl_loft:['neuer_zollhof','pavement'],tpl_beach:['wasteland_clouds_puresky','sand',{keep:'water'}],azur:['wasteland_clouds_puresky','lawn',{keep:'water'}]};
function rhCfg(){const id=currentRoomId,base=String(id).split('~')[0],G=GARAGES.find(g=>g.id===id),v=G&&G.views?tplView(id):null,C=v&&RH_VIEW[v]||RH_ROOM[base]||RH_VIEW.meadow;return {p:C[0],g:C[1],o:C[2]||{}};}

/* ---- the photo ---- */
const RHP={sd:{value:new THREE.Vector3(0,1,0)},u:{rhPn:{value:rhFlat.k},rhPu:{value:new THREE.Vector4(0,0,1,0)},rhFar:{value:new THREE.Vector2(60,150)},rhC0:{value:new THREE.Vector3()},rhWx:{value:new THREE.Vector4(0,0,0,0)},rhGc:{value:new THREE.Vector3(.2,.18,.12)}},id:null,want:null,tex:null,rot:0,data:null,env:null,
  fs:`uniform sampler2D rhPn;uniform vec4 rhPu,rhWx;uniform vec2 rhFar;uniform vec3 rhC0,rhGc;
  vec3 rhPano(vec3 d){float u=fract(atan(d.x,-d.z)*0.15915494+rhPu.x),v=min(acos(clamp(d.y,-1.0,1.0))*0.49823,1.4);vec3 c=textureLod(rhPn,vec2(u,1.0-min(v,0.9985)),0.0).rgb;c=c*(c*(c*0.305306011+0.682171111)+0.012522878);c=mix(c,rhGc,smoothstep(0.95,0.998,v))*rhPu.z;return mix(c,rhWx.rgb,rhWx.w);}`};
/* the sky dome shows it, over whatever sky the theme draws; weather greys it out */
{const m=sky.material;Object.assign(m.uniforms,RHP.u,{rhRad:{value:0},rhSd:RHP.sd});const a='if(lin>0.5)c=min(c,vec3(4.5));';if(!m.fragmentShader.includes(a))console.warn('homes: sky not fitted');
  m.fragmentShader=m.fragmentShader.replace('void main(){',RHP.fs+'uniform float rhRad;uniform vec3 rhSd;\nvoid main(){').replace(a,`if(rhPu.y>0.001){vec3 pc=rhPano(normalize(p));if(rhRad>0.5)pc*=1.0+9.0*smoothstep(0.72,1.0,dot(pc,vec3(0.3333)))*smoothstep(0.9,0.995,dot(normalize(p),rhSd));if(lin<0.5)pc=pow(max(pc,0.0),vec3(0.4545));c=mix(c,pc,rhPu.y);}\n`+a);m.needsUpdate=true;
  sky.onBeforeRender=r=>{m.uniforms.rhRad.value=r.toneMapping===THREE.NoToneMapping?1:0;m.uniformsNeedUpdate=true;};}
function rhPanoOff(){RHP.want=null;RHP.t0=0;RHP.u.rhPu.value.y=0;}
/* it comes up over a third of a second rather than all at once */
{const gv=garageView;garageView=function(){if(RHP.t0){const k=Math.min(1,(performance.now()-RHP.t0)/350);RHP.u.rhPu.value.y=k*k*(3-2*k);if(k===1)RHP.t0=0;}return gv.apply(this,arguments);};}
async function rhPanoLoad(id){RHP.want=id;if(RHP.id===id&&RHP.tex)return;const f='models/pano_'+id+'.js';await rhFile(f);if(RHP.want!==id)return;const s=window.SGP_PANO[id],img=await rhImg(s.img);if(RHP.want!==id)return;
  const t=rhTex(img,{format:THREE.RGBFormat,generateMipmaps:false,minFilter:THREE.LinearFilter,anisotropy:1,wrapT:THREE.ClampToEdgeWrapping});await rhSend(t);if(RHP.want!==id){t.dispose();return;}
  if(RHP.tex)RHP.tex.dispose();RHP.tex=t;RHP.id=id;RHP.data=s;RHP.u.rhPn.value=t;RHP.u.rhGc.value.fromArray(s.gnd);}
/* its sun over the room's own */
function rhTurn(){const s=RHP.data,d=rhV.copy(sun.position).sub(sun.target.position);if(!s)return;RHP.sd.value.copy(d).normalize();const flat=Math.hypot(d.x,d.z);RHP.u.rhPu.value.x=(flat<.5?.5:s.sun[0]/360-Math.atan2(d.x,-d.z)/(2*Math.PI))+10;}
/* what a surface reflects outside when the scene isn't captured whole (Cinematic captures it) */
function rhEnv(){const im=RHP.tex.image,W=1024,H=512,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),h=Math.round(H*115/180);g.drawImage(im,0,0,W,h);const gn=RHP.data.gnd.map(v=>Math.round(Math.pow(v,.4545)*255));g.fillStyle='rgb('+gn+')';g.fillRect(0,h-1,W,H-h+1);
  const t=rhTex(cv,{encoding:THREE.sRGBEncoding,generateMipmaps:false,minFilter:THREE.LinearFilter}),geo=new THREE.SphereGeometry(40,64,32),p=geo.attributes.position,uv=geo.attributes.uv,rot=RHP.u.rhPu.value.x;
  for(let i=0;i<p.count;i++){const col=i%65;/* the sphere's own columns run once round: keep them in step so no face spans the seam */uv.setX(i,-(col/64)+.75+rot);uv.setY(i,1-Math.acos(Math.max(-1,Math.min(1,p.getY(i)/40)))/Math.PI);}
  const es=new THREE.Scene();es.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide})));const sd=new THREE.Mesh(new THREE.SphereGeometry(3,12,12),new THREE.MeshBasicMaterial({color:0xfff0d8})),d=rhV.copy(sun.position).sub(sun.target.position).normalize();sd.position.copy(d).multiplyScalar(26);es.add(sd);
  const pm=new THREE.PMREMGenerator(renderer),e=pm.fromScene(es,.03).texture;pm.dispose();t.dispose();geo.dispose();return e;}

/* ---- the ground and what stands far off ---- */
const rhTmp={b:new THREE.Box3(),s:new THREE.Vector3(),m:new THREE.Matrix4()};
/* a quad kilometres across loses its position to rounding close to the camera and smears a scan into stripes: cut it into a
   grid, fine near the house and coarse far off, with the same lines for every quad so their edges still meet */
const RH_CUT=[0,12,25,45,80,140,240,420,750,1300,2200,3800].flatMap(v=>v?[-v,v]:[0]).sort((a,b)=>a-b);
function rhCut(m,cx,cz){const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry,p=g.attributes.position;if(m.userData.rhCut||p.count>240||p.count%6)return;const v=new THREE.Vector3(),inv=m.matrixWorld.clone().invert(),P=[],A=[];for(let i=0;i<p.count;i++)A.push(v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).toArray());
  const put=(x,y,z)=>{v.set(x,y,z).applyMatrix4(inv);P.push(v.x,v.y,v.z);};let cut=0;for(let i=0;i<p.count;i+=6){const q=A.slice(i,i+6),r=k=>[Math.min(...q.map(a=>a[k])),Math.max(...q.map(a=>a[k]))],[x0,x1]=r(0),[y0,y1]=r(1),[z0,z1]=r(2),ar=(a,b,c)=>Math.abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))/2;
    if(y1-y0>.02||Math.abs(ar(q[0],q[1],q[2])+ar(q[3],q[4],q[5])-(x1-x0)*(z1-z0))>(x1-x0)*(z1-z0)*.001){q.forEach(a=>put(...a));continue;}cut++;const ln=(a,b,c)=>[a,...RH_CUT.map(t=>t+c).filter(t=>t>a+.01&&t<b-.01),b],X=ln(x0,x1,cx),Z=ln(z0,z1,cz);
    for(let a=0;a<X.length-1;a++)for(let b=0;b<Z.length-1;b++){put(X[a],y0,Z[b]);put(X[a],y0,Z[b+1]);put(X[a+1],y0,Z[b]);put(X[a+1],y0,Z[b]);put(X[a],y0,Z[b+1]);put(X[a+1],y0,Z[b+1]);}}
  if(!cut)return;const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.computeVertexNormals();o.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));m.geometry=o;m.userData.rhCut=true;}
function rhGrounds(cfg){const b=rhTmp.b,s=rhTmp.s,X=EXT_CAM[currentRoomId]||{c:[0,0,0],r:40},cx=X.c[0],cz=X.c[2],o=cfg.o,r0=o.far?o.far[0]:Math.max(55,X.r*1.25),r1=o.far?o.far[1]:r0+100,photo=!!cfg.p&&o.keep!=='all',flat={pano:photo};
  RHP.u.rhFar.value.set(r0,r1);RHP.u.rhC0.value.set(cx,0,cz);world.updateMatrixWorld(true);const water=o.keep==='water';
  world.traverse(m=>{if(!m.isMesh||m.userData.scan||rhIs(m,'decor')||rhIs(m,'pivots'))return;const M=m.material;if(Array.isArray(M)||!M)return;
    if(m.isInstancedMesh){if(photo&&m.count>60&&m.parent===world){const A=m.instanceMatrix.array;let k=0;for(let i=0;i<m.count;i++){const j=i*16;if(Math.hypot(A[j+12]-cx,A[j+14]-cz)<r1*.8){if(k!==i)for(let q=0;q<16;q++)A[k*16+q]=A[j+q];k++;}}m.count=k;m.instanceMatrix.needsUpdate=true;}return;}
    b.setFromObject(m);b.getSize(s);const big=Math.max(s.x,s.z),dx=Math.max(b.min.x-cx,cx-b.max.x,0),dz=Math.max(b.min.z-cz,cz-b.max.z,0),near=Math.hypot(dx,dz),std=M.isMeshStandardMaterial;
    if(o.clouds&&m.geometry.type==='IcosahedronGeometry'&&big>40){m.visible=false;return;}
    if(o.clouds&&M.isMeshBasicMaterial&&s.y<2&&big>2000&&b.max.y<-5){if(b.max.y>-110){m.material=rhDeck();m.renderOrder=1;}else m.visible=false;return;}
    if(o.clouds&&M.isMeshBasicMaterial&&m.geometry.type==='CylinderGeometry'&&big>2000){m.visible=false;return;}   // the haze ring: the photo has its own horizon
    const ice=std&&s.y<2&&big>90&&M.roughness<=.18&&!M.map&&M.color.r>.35;if(ice){rhSkin(M,'snow',{pull:.4,str:.35,to:rhBlend('snow')});M.roughness=.45;return;}
    const sea=std&&s.y<2&&big>90&&M.roughness<=.18&&!M.map&&!M.transparent;if(sea){if(photo||water)rhTry('water',()=>{rhSea(m,cfg);rhCut(m,cx,cz);});return;}
    if(M.isMeshBasicMaterial&&M.transparent&&photo&&big>200&&!water){m.visible=false;return;}   // drawn fields, mist and glitter laid over the old ground
    const level=std&&big>=60&&Math.min(s.x,s.z)>=20&&(s.y<1.5||s.y<13&&big>2000||s.y<10&&m.geometry.type==='BoxGeometry'&&M.roughness>=.95&&!M.map&&Math.abs(b.max.y)<.4)&&!M.transparent;
    const fl=level&&rhDrawn(M.map),room=ROOMS[String(currentRoomId).split('~')[0]],floor=level&&big<220&&b.max.y>-.12&&(fl?!/lawn|dirt|sand|snow|rock|cliff|moon|gravel|pebble|asphalt|pavement|paving|cobble/.test(fl[0]):M.roughness<.6||M.metalness>.02||room&&Math.abs(s.x-room[0])<room[0]*.15);/* a great hall's own floor */
    if(level&&!floor&&cfg.g){const d=rhDrawn(M.map),dark=!M.map&&M.color.r+M.color.g+M.color.b<.16&&Math.min(s.x,s.z)<100,k=dark||d&&d[0]==='asphalt'&&big<1500?'asphalt':d&&['paving','cobble','dirt','pavement','gravel','pebble'].includes(d[0])&&big<1500?d[0]:cfg.g;
      if(big>500)rhTry('ground cut',()=>rhCut(m,cx,cz));m.renderOrder=Math.max(m.renderOrder,1);/* after the house, so what the house hides is never lit */rhSkin(M,k,{ground:flat,pull:k==='asphalt'?.3:k==='gravel'&&cfg.g!=='gravel'?.25:.85,str:1,to:rhBlend(k)});return;}
    if(photo&&m.parent===world&&near>r0*.9||photo&&m.geometry.type==='SphereGeometry'&&big>150||photo&&std&&M.vertexColors&&big>900){m.visible=false;m.userData.rhFar=true;}});}
/* the top of a cloud layer, seen from above it: heaped-up noise, lit from the photo's sun, running out into the photo's own horizon */
let rhDeckM=null;
function rhDeck(){if(rhDeckM)return rhDeckM;const m=rhDeckM=new THREE.MeshBasicMaterial({color:0xffffff,fog:false});m.name='clouds';m.userData.rhNo=true;m.userData.rxNoGlow=true;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,RHP.u,{rhSd:RHP.sd,rhT:RHW.t});sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRhP;').replace('#include <project_vertex>','#include <project_vertex>\nvRhP=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRhP;uniform vec3 rhSd;uniform float rhT;'+RHP.fs+`
float rhVn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.0-15.0)+10.0);vec4 k=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+vec2(1,1),vec2(127.1,311.7))))*43758.5453);return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);}
float rhHeap(vec2 p,float far){float a=0.5,s=0.0,w=0.0;for(int i=0;i<6;i++){float on=1.0-smoothstep(0.25,0.9,far*exp2(float(i))*0.0016);if(on<0.01)break;float n=rhVn(p);/* round tops, creased between */s+=a*(1.0-abs(n*2.0-1.0)*(i<2?0.55:0.8))*on+a*0.6*(1.0-on);w+=a;p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=0.5;}return s/w;}`)
     .replace('#include <map_fragment>',`float rhDl=distance(vRhP.xz,cameraPosition.xz);vec2 rhQ=vRhP.xz*0.0085+rhT*0.0015;float rhH0=rhHeap(rhQ,rhDl*0.01),rhE=0.05+rhDl*0.0001;vec2 rhG=vec2(rhHeap(rhQ+vec2(rhE,0.0),rhDl*0.01),rhHeap(rhQ+vec2(0.0,rhE),rhDl*0.01))-rhH0;vec3 rhN=normalize(vec3(-rhG.x/rhE*0.55,1.0,-rhG.y/rhE*0.55));
       float rhLt=clamp(dot(rhN,normalize(vec3(rhSd.x,max(rhSd.y,0.35),rhSd.z))),0.0,1.0);float rhDp=smoothstep(0.35,0.85,rhH0);diffuseColor.rgb=mix(vec3(0.36,0.43,0.54),vec3(0.98,0.97,0.95),clamp(rhLt*0.75+rhDp*0.45-0.12,0.0,1.0));`)
     .replace('#include <tonemapping_fragment>',`#include <tonemapping_fragment>
       {vec3 v=vRhP-cameraPosition;float dl=length(v.xz),k=smoothstep(250.0,2600.0,dl)*rhPu.y;if(k>0.0)gl_FragColor.rgb=mix(gl_FragColor.rgb,rhPano(normalize(vec3(v.x,0.015*dl,v.z))),k);}`);};
  m.customProgramCacheKey=()=>'rh-deck';return m;}
/* the scan leans toward the photo's ground so the two meet */
function rhBlend(k){const S=rhSurf(k),to=new THREE.Vector3().copy(S.mean.value);const f=()=>{to.copy(S.mean.value);const g=RHP.data&&RHP.data.gnd,air=/puresky/.test(RHP.want||'');if(k==='lawn')to.set(.108,.136,.052);if(k==='lawn'&&(air||!g));else if(g&&RHP.want&&!air){const a=.2126*to.x+.7152*to.y+.0722*to.z,b=.2126*g[0]+.7152*g[1]+.0722*g[2],q=Math.max(.6,Math.min(1.7,b/Math.max(a,.01)));to.lerp(rhV.set(g[0],g[1],g[2]).multiplyScalar(Math.max(.6,Math.min(1.7,a/b))),.55).multiplyScalar(1+(q-1)*.55);}};RHP.fit=(RHP.fit||[]);RHP.fit.push(f);f();S.wait&&S.wait.then(f);return to;}

/* where the photo has the hills, woods and fields, the drawn ones aren't built: only the lane and a few trees near the house */
const rhPhoto=()=>{if(!RH.on)return false;const c=rhCfg();return !!c.p&&c.o.keep!=='all';};
let rhLanes=0;function rhLane(){if(rhLanes++)return;for(const s of ['meadow','forest','desert','lake','mountains']){const f=XH_SET[s];if(f)XH_SET[s]=function(a){if(!rhPhoto())return f.apply(this,arguments);const {K,M,R,zb,y,hw,z0,lane}=a,tree={meadow:['round'],forest:['pine','birch'],lake:['birch','pine'],mountains:['snowpine'],desert:['cactus','sage']}[s];lane(M(s==='desert'?0xa08060:0x8a8478,{polygonOffset:true,polygonOffsetUnits:-4}),70,false,null);
  const n={forest:150,desert:90,mountains:70}[s]||46;tree.forEach((k,i)=>K.trees(k,xhScatter(R,n,zb,z0,hw,120).map(([x,z])=>[x,z,y-.05,.85+R()*.5]),1901+i));};}}
{const xh=xHinter;xHinter=function(){rhLane();return xh.apply(this,arguments);};}
{const xk=xKit;xKit=function(){const K=xk.apply(this,arguments),geo=K.geo;if(rhPhoto())K.geo=function(m,g){if(/Sphere|Lathe/.test(g.type)){g.computeBoundingBox();const b=g.boundingBox;if(b.max.x-b.min.x>70)return;}return geo.apply(this,arguments);};return K;};}
{const mo=xhMounds;xhMounds=function(K,m,list,y){return rhPhoto()?()=>y:mo.apply(this,arguments);};}

/* the lake house's lawn ended in mid-air between its two banks */
{const p=GARAGE_EXTERIOR.panorama;GARAGE_EXTERIOR.panorama=function(K,XM){const r=p.apply(this,arguments);if(RH.on)K.box(XM.rock,41,6.2,3,0,-3.15,-26.4);return r;};}

/* ---- into the garage ---- */
RHP.run=0;
function rhScene(){const run=++RHP.run;if(!rhOn()||state.screen==='race'){rhPanoOff();return;}
  const cfg=rhCfg(),T=THEMES[currentTheme]||{},show=!!cfg.p&&sky.visible;RHP.t0=0;if(RHP.id!==cfg.p||!RHP.tex)RHP.u.rhPu.value.y=0;RHP.u.rhPu.value.z=cfg.o.night?.16:1;rhLight(cfg);if(!show){RHP.want=null;return;}
  rhPanoLoad(cfg.p).then(()=>{if(run!==RHP.run||RHP.want!==cfg.p)return;rhTurn();rhWeather(cfg);if(RHP.u.rhPu.value.y<1)RHP.t0=performance.now();(RHP.fit||[]).forEach(f=>f());if(gview.out){const old=scene.environment,e=rhEnv();scene.environment=e;if(old&&old!==e&&!(HDE.env&&old===HDE.env.texture)&&old!==HDE.base)old.dispose();}HDE.key='';}).catch(e=>console.warn('homes panorama',e));}
/* the room's sun and sky, set to the strength the photo was taken in, so scanned ground and photographed ground match */
const RH_DAY={factory_yard:0xfff4e4,suburban_garden:0xfff6ea,evening_field:0xffd8a8,stierberg_sunrise:0xfff3e8,klippad_sunrise_2:0xffe6cc,goegap:0xfff2de,alps_field:0xfff4e6,small_harbor_02:0xffe4c4,niederwihl_forest:0xfff2dc,hilly_terrain_01:0xffe2ba,lilienstein:0xffeed4,wasteland_clouds_puresky:0xffe6c6,ninomaru_teien:0xfff4e6},RH_LV={factory_yard:.8,niederwihl_forest:.75,evening_field:.7,small_harbor_02:.75,klippad_sunrise_2:.8,ninomaru_teien:.9,stierberg_sunrise:.72,hilly_terrain_01:.8};
function rhLight(cfg){const c=RH_DAY[cfg.p],T0=THEMES[currentTheme],ind=gview.out?1:.55;if(!c){if(T0&&T0.sun&&(!wxLive||/clear$/.test(wxLive))){sun.intensity=T0.sun[1]*ind;RHP.lit=true;}return;}const W=WX_LOOK[wxLive?String(wxLive).split('|')[1]:'clear']||{sun:1,hemi:1},q=(RH_LV[cfg.p]||.9),e=renderer.toneMappingExposure||1,L=a=>.2126*a.r+.7152*a.g+.0722*a.b,y=Math.max(.15,rhV.copy(sun.position).sub(sun.target.position).normalize().y);if(W.aurora)return;
  sun.color.set(c).convertSRGBToLinear();sun.intensity=q*Math.min(.85/y,1.75)/(L(sun.color)*e)*W.sun*ind;hemi.color.set(0xc4d8f0).convertSRGBToLinear();hemi.groundColor.setRGB(...(RHP.gnd=RHP.data&&RHP.id===cfg.p?RHP.data.gnd:[.2,.18,.12]));hemi.intensity=q*.34/(L(hemi.color)*e)*W.hemi;RHP.lit=true;}
/* rain, snow and fog close the view in; the northern lights keep their own sky */
function rhWeather(cfg){const kind=wxLive?String(wxLive).split('|')[1]:'clear',w={clear:0,cloudy:.28,rain:.62,storm:.8,snow:.68,fog:.9,aurora:1}[kind],f=scene.fog.color,h=RHP.data.hor,u=RHP.u.rhWx.value;const k=w==null?0:w;
  u.set(Math.pow(f.r,2.2),Math.pow(f.g,2.2),Math.pow(f.b,2.2),k);if(k===0){scene.fog.color.setRGB(...h.map(v=>Math.pow(v,.4545)));scene.fog.near=Math.max(scene.fog.near,260);scene.fog.far=Math.max(scene.fog.far,3600);}RHP.u.rhPu.value.w=k;}
{const sc=showcase;showcase=function(){RH.on=rhOn();RH.now.clear();RHB.stones=[];RHB.bluff=null;RHB.bank=null;RHQ.at=null;let r;try{r=sc.apply(this,arguments);}finally{RH.on=false;}if(!rhOn())rhPanoOff();else rhTry('scene',()=>{const cfg=rhCfg();RHP.fit=[];rhGreen(cfg);rhTry('bank',()=>rhBank(cfg));rhTry('stones',()=>rhStonesLay(cfg));rhWaters(cfg);rhGrounds(cfg);rhTry('movers',()=>rhMovers(cfg));rhDress(world);rhScene();rhRest();});return r;};}
{const xl=xLook;xLook=function(on){let r;RHP.hold=true;try{r=xl.apply(this,arguments);}finally{RHP.hold=false;}if(world.children.length)rhTry('look',rhScene);return r;};}
/* the photo's own ground color only where the photo shows ground */
{const at=applyTheme;applyTheme=function(n){if(state.screen==='race'&&RHP.tex){RHP.tex.dispose();RH.now.clear();rhRest();}if(RHP.lit){currentTheme=null;RHP.lit=false;}if(!RH.on&&!RHP.hold)rhPanoOff();return at.apply(this,arguments);};}
{const ag=applyGfx;applyGfx=function(level){const was=rhOn(),r=ag.apply(this,arguments);if(was!==rhOn()&&state.screen==='garage'&&world.children.length)rhTry('graphics',()=>showcase());return r;};}
