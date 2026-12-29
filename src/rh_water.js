/* =====================================================================
   PROPERTIES: POOLS AND WATER (v199)
   Water can't be scanned, so it is worked out, over a basin of scanned
   tile. For every point of the surface the shader bends the view ray into
   the water, finds where it meets the basin's walls or its sloping floor,
   and lights that tile: sun through the ripples (caustics), the shade of
   the near wall, underwater lamps after dark, and the color lost along the
   way. On top go the ripples' own reflections, with the house in them
   outside. Fountains, ponds, reflecting pools, the lake and the sea are
   the same water with other settings.
   ===================================================================== */
const RHW={t:{value:0},sun:{value:new THREE.Vector3(.4,.8,.3)},sunC:{value:new THREE.Vector3(1,1,1)},amb:{value:new THREE.Vector3(.4,.45,.5)},glow:{value:0},mir:{value:0},list:[],cur:null};
const RHW_FS=`varying vec3 vRhP;uniform sampler2D rhD,rhNr;uniform float rhM,rhT,rhGlow,rhMirK,rhMs;uniform vec3 rhSun,rhSunC,rhAmb,rhAbs,rhSct,rhMean,rhTint;uniform vec4 rhBox;uniform vec4 rhDp;uniform sampler2D hdMirTex;uniform mat4 hdMirMat;
float rhF;
vec2 rhH(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453)*2.0-1.0;}
float rhGn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f);return mix(mix(dot(rhH(i),f),dot(rhH(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(rhH(i+vec2(0,1)),f-vec2(0,1)),dot(rhH(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float rhWave(vec2 p){float t=rhT;return rhGn(p*0.9+vec2(t*0.22,t*0.13))*0.55+rhGn(p*2.1+vec2(-t*0.31,t*0.27))*0.3+rhGn(p*4.7+vec2(t*0.5,-t*0.41))*0.13;}
/* a point on the ripples and its slope */
vec2 rhSlope(vec2 p,float far){float e=0.04+far*0.02;float a=rhWave(p);return vec2(rhWave(p+vec2(e,0.0))-a,rhWave(p+vec2(0.0,e))-a)/e;}
vec2 rhSea(vec2 p,float far){float t=rhT;vec2 s=vec2(0.0);float k=0.35,a=1.0;for(int i=0;i<5;i++){float an=float(i)*2.4+0.6;vec2 d=vec2(cos(an),sin(an));vec2 q=p*k+d*t*(0.5+0.3*float(i));float f0=1.0-smoothstep(18.0,90.0,far*k*0.6);if(f0>0.01){float n0=rhGn(q);s+=vec2(rhGn(q+vec2(0.08,0.0))-n0,rhGn(q+vec2(0.0,0.08))-n0)*12.5*k*a*f0;}k*=2.3;a*=0.4;}return s;}
/* light gathered into bright threads: two fields of moving lines folded on themselves */
float rhCaust(vec2 p){float t=rhT*0.5+23.0;vec2 q=mod(p*2.4,6.2831853)-250.0,i=q;float c=1.0;for(int n=0;n<4;n++){float tt=t*(1.0-3.5/float(n+1));i=q+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1.0/length(vec2(q.x*0.005/sin(i.x+tt),q.y*0.005/cos(i.y+tt)));}c=1.17-pow(c/4.0,1.4);return min(pow(abs(c),8.0),2.6);}
vec3 rhLin(vec3 c){return c*(c*(c*0.305306011+0.682171111)+0.012522878);}
vec3 rhBasin(vec3 V,vec3 N){vec3 r=refract(-V,N,0.75);vec2 h=rhBox.zw,p=vRhP.xz-rhBox.xy;float axis=h.x>h.y?1.0:0.0,L=max(h.x,h.y);
  /* the floor: shallow at one end, deep at the other */
  float d0=rhDp.x,d1=rhDp.y,sl=(d1-d0)/(2.0*L),a=axis>0.5?p.x:p.y,ra=axis>0.5?r.x:r.z,mid=0.5*(d0+d1);float tf=(mid+sl*a)/max(-r.y-sl*ra,1e-3);
  float tw;vec3 n=vec3(0.0,1.0,0.0);vec3 wn;
  if(rhDp.z>0.5){vec2 e=p/h,g=r.xz/h;float A=dot(g,g)+1e-6,B=dot(e,g),C=dot(e,e)-1.0;tw=(-B+sqrt(max(B*B-A*C,0.0)))/A;vec2 q=(e+g*tw)/h;wn=-normalize(vec3(q.x,0.0,q.y));}
  else{vec2 g=r.xz+vec2(1e-5);vec2 tt=(sign(g)*h-p)/g;tw=min(tt.x,tt.y);wn=tt.x<tt.y?vec3(-sign(g.x),0.0,0.0):vec3(0.0,0.0,-sign(g.y));}
  bool wall=tw<tf;float s=max(wall?tw:tf,0.0);if(wall)n=wn;vec3 q=vec3(p.x,0.0,p.y)+r*s;
  vec2 uv=(!wall?q.xz:abs(wn.x)>abs(wn.z)?q.zy:q.xy)*rhM;vec2 gx=dFdx(vRhP.xz)*rhM*1.3,gy=dFdy(vRhP.xz)*rhM*1.3;vec3 c=rhLin(textureGrad(rhD,uv,gx,gy).rgb);vec2 bn=textureGrad(rhNr,uv,gx,gy).rg*2.0-1.0;
  c=c/max(dot(rhMean,vec3(0.3333)),0.05)*rhTint;if(!wall)n=normalize(vec3(bn.x*0.6,1.0,bn.y*0.6));
  /* sunlight comes in bent too; where it would have come through the wall it's in the wall's shade */
  vec3 ls=normalize(vec3(rhSun.x*0.75,sqrt(max(1.0-0.5625*(1.0-rhSun.y*rhSun.y),0.05)),rhSun.z*0.75));float up=-q.y/ls.y;vec2 o=q.xz+ls.xz*up;float in0=rhDp.z>0.5?1.0-smoothstep(0.93,1.03,length(o/h)):(1.0-smoothstep(h.x-0.12,h.x+0.1,abs(o.x)))*(1.0-smoothstep(h.y-0.12,h.y+0.1,abs(o.y)));
  float cs=mix(1.0,mix(0.72+1.1*rhCaust((o+rhBox.xy)*0.42),0.86,smoothstep(6.0,34.0,distance(vRhP,cameraPosition))),clamp(up*1.4,0.15,1.0));float lam=max(dot(n,ls),0.0);
  vec3 li=rhSunC*lam*in0*cs*exp(-rhAbs*up)+rhAmb*(wall?0.55:0.8)*(1.0-0.35*smoothstep(0.0,mid+0.6,-q.y));
  /* lamps in the long walls */
  float along=axis>0.5?q.x:q.z,acr=axis>0.5?q.z:q.x,sh=min(h.x,h.y),st=3.2,ph=fract(along/st+0.5)-0.5;vec2 lp=vec2(ph*st,sh-abs(acr));float dl=length(vec3(lp,q.y+0.6));li+=rhGlow*vec3(0.75,0.95,1.0)*(1.5/(0.35+dl*dl)+0.28);
  return c*li*exp(-rhAbs*s)+rhSct*(rhAmb*0.9+rhSunC*0.45*rhSun.y+rhGlow*vec3(0.5,0.75,0.85))*(1.0-exp(-s*0.55));}`;
/* o: box [cx,cz,hx,hz], d [shallow, deep], round, lining, tint, abs and sct (what the water takes and gives back), sea */
function rhWaterMat(o){const S=o.sea?{d:{value:rhFlat.d},n:{value:rhFlat.n},m:{value:1},mean:{value:new THREE.Vector3(.5,.5,.5)}}:rhSurf(o.lining||'pooltile'),v=a=>({value:new THREE.Vector3(...a)});
  const m=new THREE.MeshStandardMaterial({color:0x000000,roughness:o.sea?.1:.03,metalness:0,envMapIntensity:o.sea?1:1.15});m.name='water';m.userData.rhNo=true;m.userData.rxNoGlow=true;
  const U={rhD:S.d,rhNr:S.n,rhM:S.m,rhMean:S.mean,rhT:RHW.t,rhGlow:RHW.glow,rhMirK:{value:0},rhMs:{value:o.mirror==null?1:o.mirror},rhSun:RHW.sun,rhSunC:RHW.sunC,rhAmb:RHW.amb,rhAbs:v(o.abs||[.36,.075,.05]),rhSct:v(o.sct||[.005,.05,.07]),rhTint:v(o.tint||[.36,.58,.68]),rhBox:{value:new THREE.Vector4(...(o.box||[0,0,1,1]))},rhDp:{value:new THREE.Vector4((o.d||[1.1,2])[0],(o.d||[1.1,2])[1],o.round?1:0,o.rip==null?1:o.rip)},hdMirTex:HDM.tex,hdMirMat:HDM.tm};
  m.userData.mir=null;m.rhMirK=U.rhMirK;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);if(o.sea)Object.assign(sh.uniforms,RHP.u);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRhP;').replace('#include <project_vertex>','#include <project_vertex>\nvRhP=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+RHW_FS+(o.sea?RHP.fs:''))
     .replace('#include <normal_fragment_maps>',`float rhDs=distance(vRhP,cameraPosition);vec2 rhSl=${o.sea?'rhSea(vRhP.xz,rhDs)*0.11':'rhSlope(vRhP.xz*1.25,min(rhDs*0.04,3.0))*0.085*(1.0-0.75*smoothstep(12.0,70.0,rhDs))'}*rhDp.w;vec3 rhWn=normalize(vec3(-rhSl.x,1.0,-rhSl.y));normal=normalize((viewMatrix*vec4(rhWn,0.0)).xyz);`)
     .replace('#include <emissivemap_fragment>',`vec3 rhV=normalize(cameraPosition-vRhP);`)
     .replace('#include <lights_fragment_begin>',`float rhC=clamp(dot(rhWn,rhV),0.0,1.0);rhF=0.02+0.98*pow(1.0-rhC,5.0);totalEmissiveRadiance=${o.sea?'(rhSct*(rhAmb*1.1+rhSunC*0.5*rhSun.y)*(0.75+0.5*rhC))':'rhBasin(rhV,rhWn)'}*(1.0-rhF);\n#include <lights_fragment_begin>`)
     .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`if(rhMirK>0.01){vec4 mc=hdMirMat*vec4(vRhP,1.0);vec2 mu=mc.xy/mc.w+rhWn.xz*0.22;float k=rhMirK*rhMs*smoothstep(0.0,0.03,mu.x)*smoothstep(1.0,0.97,mu.x)*smoothstep(0.0,0.03,mu.y)*smoothstep(1.0,0.97,mu.y);
       vec3 em=totalEmissiveRadiance,mr=textureLod(hdMirTex,clamp(mu,0.0,1.0),0.6).rgb;vec3 rest=outgoingLight-em;outgoingLight=em+mix(rest,mr*rhF*1.05+min(rest,vec3(6.0))*0.12,k);}\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );`);
    if(o.sea)sh.fragmentShader=sh.fragmentShader.replace('#include <tonemapping_fragment>','#include <tonemapping_fragment>\n{vec3 v=vRhP-cameraPosition;float dl=length(v.xz),k=smoothstep(500.0,3600.0,dl)*rhPu.y*0.85;if(k>0.0)gl_FragColor.rgb=mix(gl_FragColor.rgb,rhPano(normalize(vec3(v.x,max(v.y,0.004*dl),v.z))),k);}');};
  m.customProgramCacheKey=()=>'rh-water'+(o.sea?'s':'');if(o.sea)m.fog=false;return m;}
/* the shape of a pool, read from its outline */
function rhPoolOf(g,type,o){if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,hx=(b.max.x-b.min.x)/2,hz=(b.max.z-b.min.z)/2,s=Math.min(hx,hz),deep=s>3?[1.1,2.2]:s>1.6?[1,1.5]:[.45,.55];return Object.assign({box:[(b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2,hx,hz],d:deep,round:/Circle|Ring/.test(type)},o||{});}
/* what kind of water a property has */
function rhWaterKind(){const b=String(currentRoomId).split('~')[0];
  if(['kyoto','ranch','getaway','redwood','cabin'].includes(b))return {lining:'pebble',tint:[.17,.17,.13],abs:[.6,.3,.42],sct:[.008,.02,.013],rip:.7};
  if(['tpl_castle','cantina','marble'].includes(b))return {lining:'mosaic',tint:[.3,.44,.46],abs:[.4,.12,.12],sct:[.008,.034,.032]};
  if(['hyper','tpl_pent','olympus'].includes(b))return {lining:'mosaic',tint:[.4,.55,.62]};return {lining:'pooltile'};}
/* the lake and the sea */
function rhSea(m,cfg){const deep=cfg.p==='small_harbor_02'||cfg.p==='alps_field',mt=rhWaterMat({sea:1,sct:deep?[.012,.034,.036]:[.006,.036,.05],rip:deep?.55:1,mirror:0});m.material=mt;m.receiveShadow=false;m.userData.rhWater='sea';}
/* the kit's own pools: each becomes a mesh of its own, since each has its own basin */
{const xk=xKit;xKit=function(grp,XM){const K=xk.apply(this,arguments);if(!RH.on)return K;const water=(g,type)=>{const me=new THREE.Mesh(g,XM.water);me.userData.rhPool=type;me.receiveShadow=true;grp.add(me);};
    const geo=K.geo,ground=K.ground,disc=K.disc;K.geo=function(m,g){return m===XM.water?water(g,g.type):geo(m,g);};
    K.ground=function(m,w,d,x,y,z){return m===XM.water?water(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(x,y,z),'Plane'):ground.apply(K,arguments);};
    /* a fountain's water lay a finger under its own solid basin and never showed: lift it clear and give the basin a rim */
    let cy=null;const cyl=K.cyl;K.cyl=function(m){cy=m;return cyl.apply(K,arguments);};
    K.disc=function(m,r,x,y,z,seg){if(m!==XM.water)return disc.apply(K,arguments);const f=y>-.2&&r<8&&cy&&y!==.02;if(f){y+=.05;K.geo(cy,new THREE.TorusGeometry(r+.1,.13,10,56).rotateX(Math.PI/2).scale(1,.8,1).translate(x,y+.03,z));}return water(new THREE.CircleGeometry(r,seg||40).rotateX(-Math.PI/2).translate(x,y,z),'Circle');};return K;};}
/* the pools drawn as glowing sheets inside and on terraces: known by their color and polish */
const rhPooly=(m,s,y)=>{const c=m.color;return m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&m.roughness<=.06&&c.b>c.r*2&&c.g>c.r*1.5&&c.g+c.b>.015&&s.y<.35&&Math.min(s.x,s.z)>1.2&&y>-20&&(!m.transparent||s.x*s.z>30);};
function rhWaters(cfg){RHW.list=[];world.updateMatrixWorld(true);const b=new THREE.Box3(),K=rhWaterKind();
  world.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const m=o.material;let t=o.userData.rhPool;if(!t&&(!m.isMeshStandardMaterial||m.roughness>.06||rhIs(o,'decor')))return;b.setFromObject(o);if(!t){if(!rhPooly(m,b.getSize(rhV),b.max.y))return;t=o.geometry.type;}
    const hx=(b.max.x-b.min.x)/2,hz=(b.max.z-b.min.z)/2,y=b.max.y-b.min.y;if(y>.5)return;/* a wet lip: left as it is */const s=Math.min(hx,hz),big=Math.max(hx,hz);
    if(/^(grunge)$/.test(currentRoomId)&&b.max.y<.1){o.material=rhWaterMat({box:[(b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2,hx,hz],round:1,d:[.015,.03],lining:'asphalt',tint:[.05,.05,.05],rip:.25});return;}const o2=Object.assign({},K,{box:[(b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2,hx,hz],round:/Circle/.test(t),d:s>3?[1.1,2.3]:s>1.9?[1.1,1.7]:s>1?[.9,1.2]:[.4,.45]});if(/Ring/.test(t))Object.assign(o2,{d:[.45,.5]});
    if(big>28&&s>12)Object.assign(o2,{lining:'pebble',tint:[.26,.27,.22],abs:[.5,.2,.26],sct:[.01,.034,.026],d:[1.2,2.6]});
    o.material=rhWaterMat(o2);o.userData.rhWater='pool';o.renderOrder=0;RHW.list.push({o,y:b.max.y,a:hx*hz,s});});
  }
/* pools the player digs: a real basin in scanned tile, under water that ripples, and hides more the lower you look across it */
function rhDig(g){g.traverse(o=>{const m=o.material;if(!o.isMesh||!m||Array.isArray(m)||!m.isMeshStandardMaterial||m.roughness>.05||RH.skin.has(m)||m.color.b<m.color.r*2||m.color.g<m.color.r*1.4)return;RH.skin.add(m);m.userData.rhNo=true;m.metalness=0;m.envMapIntensity=1.1;const op=m.transparent?.5:.86;m.transparent=true;m.opacity=1;m.emissiveIntensity*=.35;m.color.multiplyScalar(.55);
    m.onBeforeCompile=sh=>{sh.uniforms.rhT=RHW.t;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRhP;').replace('#include <project_vertex>','#include <project_vertex>\nvRhP=(modelMatrix*vec4(transformed,1.0)).xyz;');const i=RHW_FS.indexOf('vec2 rhH('),j=RHW_FS.indexOf('vec2 rhSea(');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRhP;uniform float rhT;\n'+RHW_FS.slice(i,j)).replace('#include <normal_fragment_maps>','vec2 rhSl=rhSlope(vRhP.xz*1.6,1.0)*0.09;vec3 rhWn=normalize(vec3(-rhSl.x,1.0,-rhSl.y));normal=normalize((viewMatrix*vec4(rhWn,0.0)).xyz);')
        .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','{float c=clamp(dot(rhWn,normalize(cameraPosition-vRhP)),0.0,1.0),F=0.02+0.98*pow(1.0-c,5.0);gl_FragColor=vec4(outgoingLight*(1.0+F),mix('+op.toFixed(2)+',1.0,F));}');};m.customProgramCacheKey=()=>'rh-dig'+op;m.needsUpdate=true;});}
{const bd=buildDecor;buildDecor=function(it){const g=bd.apply(this,arguments);if(rhOn()&&/^pool_|spa|jacuzzi|tub|fountain/.test(it.id))rhTry('dug pool',()=>{rhDig(g);});return g;};}
/* the light in the water follows the room's */
function rhWaterTick(dt){RHW.t.value=(RHW.t.value+Math.min(dt||.016,.05))%600;}
function rhWaterLight(){const T=THEMES[currentTheme]||{},ex=1,c=sun.color,k=sun.intensity*.95*ex,h=hemi.color,hi=hemi.intensity;RHW.sun.value.copy(sun.position).sub(sun.target.position).normalize();RHW.sun.value.y=Math.max(.12,RHW.sun.value.y);const in0=!gview.out&&T.indoor?.35:1;
  RHW.sunC.value.set(c.r,c.g,c.b).multiplyScalar(k*in0*Math.min(1,RHW.sun.value.y*1.8));RHW.amb.value.set(h.r,h.g,h.b).multiplyScalar(hi*.55).addScalar(.06);RHW.glow.value=(XGLOW[currentTheme]||.04)*.9;}
const rhMirRT=()=>{HDM.rt=new THREE.WebGLRenderTarget(1024,1024,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,generateMipmaps:true});HDM.tex.value=HDM.rt.texture;};
/* outside, the floor's mirror is lent to the nearest large pool, so the house stands in its water */
{const mr=hdMirrorRender;hdMirrorRender=function(){let P=null;if(RHW.list.length){let best=1e9;RHW.list.forEach(p=>{p.o.material.rhMirK.value=0;if(!p.o.parent||p.a<6||camera.position.y<p.y+.1)return;const u=p.o.material,d=rhV.copy(camera.position).setY(p.y).distanceTo(p.c||(p.c=new THREE.Box3().setFromObject(p.o).getCenter(new THREE.Vector3())))/Math.sqrt(p.a);if((gview.out||!HDM.on)&&d<best){best=d;P=p;}});}
    if(!P)return mr.apply(this,arguments);if(!HDM.rt)rhMirRT();const s=[HDM.on,HDM.floor,HDM.h,HDM.str.value];HDM.on=true;HDM.floor=P.o;HDM.h=P.y;try{mr.apply(this,arguments);}finally{HDM.on=s[0];HDM.floor=s[1];HDM.h=s[2];}HDM.str.value=0;P.o.material.rhMirK.value=1;RHW.lent=true;};}
/* while the mirror is being drawn nothing may read it: other pools and the hall floor get a blank picture for that moment */
{const mr=hdMirrorRender,blank=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat);blank.needsUpdate=true;hdMirrorRender=function(){const T=HDM.tex.value;HDM.tex.value=blank;try{return mr.apply(this,arguments);}finally{HDM.tex.value=HDM.rt?HDM.rt.texture:T;}};}
{const gv=garageView;garageView=function(dt){rhTry('water light',rhWaterLight);rhWaterTick(dt);if(RHW.lent&&!gview.out){HDM.str.value=.9;RHW.lent=false;RHW.list.forEach(p=>p.o.material.rhMirK.value=0);}return gv.apply(this,arguments);};}
