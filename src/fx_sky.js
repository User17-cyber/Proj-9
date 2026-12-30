/* =====================================================================
   PHOTO SKIES (v203): races run under real skies (Poly Haven, CC0), the
   four the properties already use, so the page carries nothing new.
   - Each venue keeps its own brightness and hue: the photo is scaled and
     tinted to match the sky drawn for it, and turned so its sun stands
     where the venue's sun is.
   - The same photo lights the scene and shows in the paint, with the sun
     brought back to its real strength (a photo clips it at white).
   - The horizon melts into the haze the fog uses (fx_fog.js).
   The Moon and the neon grid keep their drawn skies. Low is untouched.
   ===================================================================== */
const FXS={key:'',cfg:null,want:null,ready:false,k:0,run:0,job:null,theme:null,gain:1,raw:new THREE.Color(),set:new THREE.Color(-1,0,0),haze:new THREE.Color(),glow:new THREE.Color(),
  tint:{value:new THREE.Vector3(1,1,1)},look:{value:new THREE.Vector4(1,1,0,0)},hz:{value:new THREE.Vector4(0,0,0,0)},gl:{value:new THREE.Vector3()}};   // look: contrast, saturation, on, stars
const FX_DAY='kloofendal_48d_partly_cloudy_puresky',FX_LOW='wasteland_clouds_puresky',FX_SET='belfast_sunset_puresky',FX_MOON='kloppenheim_02_puresky';
/* [photo, how far it takes the venue's hue, contrast, saturation, brightness, stars] */
const FX_SKIES={forest:[FX_SET,.7,1.25,1.15,1.15,.5],coast:[FX_SET,.45,1.1,1.25,1],canyon:[FX_SET,.75,1.15,1.2,1.05],riviera:[FX_SET,.55,1.1,1.25,1],harbor:[FX_SET,.6,1.15,1.2,1],volcano:[FX_SET,.85,1.5,1.1,1],frGold:[FX_SET,.4,1.1,1.25,1],
  autumn:[FX_LOW,.3,1.05,1.15,1],frost:[FX_LOW,.45,1,1,1],savanna:[FX_LOW,.35,1.1,1.1,1],moor:[FX_LOW,.7,1,.75,1],tuscany:[FX_DAY,.15,1.05,1.05,1],sakura:[FX_DAY,.35,.9,.95,1],desert:[FX_DAY,.15,1.05,1.05,1],
  erg:[FX_DAY,.2,1,1,1],tropic:[FX_DAY,.12,1.05,1.1,1],frDay:[FX_DAY,.12,1.05,1.05,1],alpine:[FX_MOON,.55,1.7,1.1,1.1,1],city:[FX_MOON,.75,1.6,1.1,1,.3],frNight:[FX_MOON,.55,1.7,1.1,1,1]};
/* rain, storm, fog and cloud: a heavy sky with the colour drained out, sunk into the murk by the last figure */
const FX_WX={overcast:[FX_SET,.9,.95,.2,1,0,.15],rain:[FX_SET,.95,1.05,.12,1,0,.3],storm:[FX_SET,.95,1.3,.12,1.1,0,.2],fog:[FX_SET,.95,.8,.1,1,0,.75]};
const fxOn=()=>state.gfx!=='low'&&RX.gl2;
const fxLum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2],fxLin=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return [c.r,c.g,c.b];},fxMix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

{const m=sky.material,a='vec3 pc=rhPano(normalize(p));';if(!m.fragmentShader.includes(a))console.warn('fx: sky not fitted');
  Object.assign(m.uniforms,{fxTint:FXS.tint,fxLook:FXS.look,fxHz:FXS.hz,fxGl:FXS.gl});
  m.fragmentShader=m.fragmentShader.replace('void main(){',`uniform vec3 fxTint,fxGl;uniform vec4 fxLook,fxHz;
  vec3 fxSky(vec3 c,vec3 d,float radiance){vec3 w=c;if(fxLook.z<0.5)return c;float l=max(dot(c,vec3(0.2126,0.7152,0.0722)),1e-4);
    c=max(mix(vec3(l),c,fxLook.y),0.0)*pow(l/0.35,fxLook.x-1.0)*fxTint;
    float s=max(dot(d,rhSd),0.0);c+=fxGl*(pow(s,9000.0)*14.0+pow(s,900.0)*1.1)*smoothstep(0.2,0.75,l);if(radiance>0.5)c*=1.0+8.0*smoothstep(0.55,1.0,l)*smoothstep(0.93,0.997,s);
    if(fxLook.w>0.01&&d.y>0.02){vec2 q=d.xz/(d.y+0.35)*210.0,i=floor(q),f=fract(q)-0.5;float h=hash(i);if(h>0.986){vec2 o=vec2(hash(i+3.1),hash(i+8.7))*0.6-0.3;c+=vec3(0.85,0.92,1.1)*(h-0.986)*70.0*exp(-dot(f-o,f-o)*90.0)*(0.75+0.25*sin(time*3.0+h*900.0))*fxLook.w*smoothstep(0.05,0.4,d.y)*0.6;}}
    c=mix(c,fxHz.rgb+fxGl*(pow(s,8.0)*0.35+pow(s,48.0)*0.45),fxHz.w*exp(-max(d.y,0.0)*16.0));return c;}
void main(){`).replace(a,'vec3 fxD=normalize(p);vec3 pc=fxSky(rhPano(fxD),fxD,rhRad);').replace('if(rhRad>0.5)pc*=','if(rhRad>0.5&&fxLook.z<0.5)pc*=');m.needsUpdate=true;}
/* the photo's direction is shared with the properties, which own it everywhere but on the road */
{const po=rhPanoOff;rhPanoOff=function(){if(!FXS.cfg)FXS.look.value.z=0;return po.apply(this,arguments);};}
function fxSkyOff(){FXS.run++;FXS.reg=null;FXS.cfg=null;FXS.want=null;FXS.key='';FXS.ready=false;FXS.k=0;FXS.job=null;FXS.look.value.z=0;FXS.set.setRGB(-1,0,0);RHP.u.rhPu.value.y=0;RHP.u.rhWx.value.w=0;}

/* on the motorways the sky changes with the region: its look stands in for the venue's */
{const sl=auSetLook;auSetLook=function(A,B,t){FXS.reg=t<.5?A:B;return sl.apply(this,arguments);};}
const fxTheme=()=>FXS.reg||THEMES[currentTheme],fxKey=()=>currentTheme+'|'+(FXS.reg?FXS.reg.base+FXS.reg.sky:'')+'|'+hdWx.kind+'|'+fxOn();
function fxPick(){const R=FXS.reg;if(!R||!R.base||R.base===currentTheme&&R.sky===THEMES[currentTheme].sky)return FX_SKIES[currentTheme];if(!FX_SKIES[R.base])return null;const c=R.cloud||{};return c.star>.5?[FX_MOON,.7,1.6,1.1,1,Math.min(1,c.star)]:c.cov>.9?FX_WX.overcast:FX_SKIES[R.base][0]===FX_DAY&&(h=>h[0]-h[2]>.4)(fxLin(R.sky[2]))?[FX_LOW,.6,1.05,1.15,1]:FX_SKIES[R.base];}
/* the venue's own sky in linear light, weather included: what the photo has to match */
function fxDrawn(){const W=hdWx.kind!=='clear'&&HD_WX_LOOK[hdWx.kind],S=(W||fxTheme()).sky.map(fxLin);return {top:S[0],mid:S[1],hor:S[2],all:S[0].map((v,i)=>v*.4+S[1][i]*.42+S[2][i]*.18)};}
function fxSkySet(){const T=THEMES[currentTheme],W=hdWx.kind!=='clear'&&FX_WX[hdWx.kind],P=T&&!T.indoor&&fxOn()?fxPick():null,cfg=P?W||P:null;FXS.key=fxKey();const run=++FXS.run;
  FXS.ready=false;FXS.theme=currentTheme;if(!cfg){FXS.cfg=null;FXS.want=null;FXS.job=null;return;}
  FXS.cfg=cfg;FXS.want=cfg[0];FXS.job=rhPanoLoad(cfg[0]).then(()=>{if(run!==FXS.run)return;if(RHP.id!==cfg[0]){FXS.want=null;return;}fxFit(cfg);FXS.ready=true;}).catch(e=>{console.warn('photo sky',e);if(run===FXS.run)FXS.want=null;});}
function fxFit(cfg){const D=fxDrawn(),P=RHP.data,u=sky.material.uniforms,ph=P.sky.map((v,i)=>v*.8+P.hor[i]*.2),lp=fxLum(ph),ld=fxLum(D.all);
  /* contrast darkens a dim photo: allow for it, then match the drawn sky's brightness and, partly, its hue */
  const g=Math.min(ld,cfg===FX_WX.overcast?.34:.5)/(lp*Math.pow(lp/.35,cfg[2]-1))*cfg[4],hue=D.all.map((v,i)=>Math.max(.45,Math.min(2.2,(v/ld)/(fxMix([lp,lp,lp],ph,cfg[3])[i]/lp))));
  const t=hue.map(h=>g*(1+(h-1)*cfg[1]));FXS.gain=g;FXS.tint.value.fromArray(t);FXS.look.value.set(cfg[2],cfg[3],1,cfg[5]||0);RHP.u.rhPu.value.z=1;
  /* its sun over the venue's, at the height it was photographed */
  const d=FXS.reg?rhV.fromArray(FXS.reg.cloud.dir):u.sunDir.value,az=Math.atan2(d.x,-d.z),el=P.sun[1]*Math.PI/180;u.sunDir.value.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));RHP.sd.value.copy(u.sunDir.value);RHP.u.rhPu.value.x=P.sun[0]/360-az/(2*Math.PI)+10;
  /* haze: the photo's own horizon, as shown; in weather, the weather's */
  const lh=Math.max(fxLum(P.hor),1e-3),hz=fxMix([lh,lh,lh],P.hor,cfg[3]).map((v,i)=>v*Math.pow(lh/.35,cfg[2]-1)*t[i]),wx=cfg[6]||0,W=hdWx.kind!=='clear'&&HD_WX_LOOK[hdWx.kind],mist=W?fxLin(W.fog[0]):hz,h=fxMix(hz,mist,W?.8:0);
  FXS.haze.setRGB(...h);RHP.u.rhWx.value.set(mist[0],mist[1],mist[2],wx);const sc=fxLin(fxTheme().cloud.sun),sk=(W||cfg===FX_WX.overcast?.12:1)*Math.min(1.2,ld*2.4+.1);FXS.glow.setRGB(sc[0]*sk,sc[1]*sk,sc[2]*sk);
  FXS.hz.value.set(h[0],h[1],h[2],W?.95:.8);FXS.gl.value.set(FXS.glow.r,FXS.glow.g,FXS.glow.b);HDE.key='';if(!cineOn())fxEnvSet();}   // Cinematic photographs the whole scene for its light instead

/* the light of that sky, sun and all, pre-filtered for every surface; the ground half takes the venue's ground light */
const FXE={mat:null,scene:null,pm:null};
function fxEnvSet(){if(!FXE.mat){FXE.mat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:Object.assign({},RHP.u,{rhSd:RHP.sd,fxTint:FXS.tint,fxLook:FXS.look,fxGl:FXS.gl,fxGd:{value:new THREE.Color()}}),vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'varying vec3 p;uniform vec3 fxTint,fxGl,fxGd,rhSd;uniform vec4 fxLook;'+RHP.fs+`void main(){vec3 d=normalize(p);vec3 c=rhPano(vec3(d.x,max(d.y,0.004),d.z));float l=max(dot(c,vec3(0.2126,0.7152,0.0722)),1e-4),s=max(dot(d,rhSd),0.0);
        c=max(mix(vec3(l),c,fxLook.y),0.0)*pow(l/0.35,fxLook.x-1.0)*fxTint;c*=1.0+6.0*smoothstep(0.55,1.0,l)*smoothstep(0.9,0.995,s);c+=fxGl*pow(s,700.0)*22.0;c=mix(c,fxGd,smoothstep(0.03,-0.06,d.y));
        gl_FragColor=linearToOutputTexel(vec4(min(c,vec3(40.0)),1.0));}`});FXE.scene=new THREE.Scene();FXE.scene.add(new THREE.Mesh(new THREE.SphereGeometry(40,48,32),FXE.mat));FXE.pm=new THREE.PMREMGenerator(renderer);}
  const T=fxTheme(),g=fxLin(T.hemi[1]),k=Math.min(.6,FXS.gain*.35);FXE.mat.uniforms.fxGd.value.setRGB(g[0]*k+.01,g[1]*k+.01,g[2]*k+.01);
  const old=scene.environment,e=FXE.pm.fromScene(FXE.scene,.012).texture;scene.environment=e;if(old&&old!==e&&!(HDE.env&&old===HDE.env.texture)&&old!==HDE.base)old.dispose();HDE.key='';}

/* the road's own changes of region, weather and quality are followed; the photo comes up over the drawn sky, never at a blink */
function fxSkyTick(dt){if(!game||state.screen!=='race')return;const key=fxKey();
  if(key!==FXS.key){if(FXS.k>.01&&FXS.cfg){FXS.k=Math.max(0,FXS.k-dt*1.5);if(FXS.k<=.01){FXS.k=0;fxSkySet();}}else fxSkySet();}
  else if(FXS.ready)FXS.k=Math.min(1,FXS.k+dt*1.2);
  const u=RHP.u.rhPu.value,k=FXS.k;u.y=k*k*(3-2*k);if(FXS.ready&&FXS.cfg)sky.material.uniforms.sunDir.value.copy(RHP.sd.value);
  const f=scene.fog.color;if(!f.equals(FXS.set))FXS.raw.copy(f);if(!FXS.cfg&&!k){return;}
  const lin=state.post&&composer;f.copy(FXS.haze);if(!lin)f.convertLinearToSRGB();f.lerp(FXS.raw,1-u.y);FXS.set.copy(f);}
{const sr=startRace;startRace=function(){fxSkyOff();const r=sr.apply(this,arguments);if(state.screen==='race'&&game)rxTry(fxSkySet);return r;};}
{const sc=showcase;showcase=function(){if(FXS.cfg||FXS.key)fxSkyOff();return sc.apply(this,arguments);};}
{const ur=updateRace;updateRace=function(dt){const r=ur.apply(this,arguments);fxSkyTick(dt||1/60);return r;};}
/* the loading screen stays up for the photo, four seconds at most; after that it fades in on the road */
async function fxSkyWait(g){if(!FXS.want||FXS.ready||WARM.busy)return fxSkyNow();WARM.busy=true;const box=$('#loading'),msg=$('#loadMsg'),was=msg.textContent;msg.textContent='Preparing the sky';box.hidden=false;
  try{await Promise.race([FXS.job,new Promise(r=>setTimeout(r,4000))]);}finally{box.hidden=true;msg.textContent=was;WARM.busy=false;last=performance.now();}if(game===g)fxSkyNow();}
function fxSkyNow(){if(FXS.ready&&FXS.k<1){FXS.k=1;fxSkyTick(0);if(cineOn()){sky.position.copy(camera.position);hdCapture(warmAt());}}}
/* fetched while the race menu is open, so it is usually there already */
{const om=openRaceMenu;openRaceMenu=function(){const r=om.apply(this,arguments);if(fxOn())[FX_DAY,FX_LOW,FX_SET,FX_MOON].reduce((p,id)=>p.then(()=>rhFile('models/pano_'+id+'.js')).catch(()=>0),Promise.resolve());return r;};}
