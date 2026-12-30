/* =====================================================================
   SHADOWS AND FILM LOOK (v203)
   - Shadows round the car are crisp where a thing touches the ground and
     soften with the height of what casts them. The map is searched for what
     stands in the way first, so open sunlight costs less than it did.
     A clouded sky or the city's glow gives broad ones, a clear sun tight.
   - The last pass gets film's shoulder: brights roll off with their colour
     instead of clipping, shadows lean cool and lights warm, by venue.
   High and above for the shadows; the garages keep their own image.
   ===================================================================== */
const FXL={sh:new Float32Array(4)};   // samples to search, samples to blur, softness, on
{const add={fxSh:{value:FXL.sh}};Object.values(THREE.ShaderLib).forEach(L=>{if(L.uniforms&&L.uniforms.directionalShadowMap)Object.assign(L.uniforms,add);});
  const old='getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0])';
  rxCap('lights_fragment_begin',old,`(fxSh.w>0.5?fxSoft(directionalShadowMap[0],vDirectionalShadowCoord[0].xyz+vec3(0.0,0.0,directionalLightShadows[0].shadowBias),fxGr):${old})`);
  rxCap('lights_fragment_begin','{getDirectionalDirectLightIrradiance(directionalLights[0],geometry,directLight);',`{vec3 fxDx=dFdx(vDirectionalShadowCoord[0].xyz),fxDy=dFdy(vDirectionalShadowCoord[0].xyz);float fxDt=fxDx.x*fxDy.y-fxDx.y*fxDy.x;
   vec2 fxGr=abs(fxDt)<1e-14?vec2(0.0):clamp(vec2(fxDy.y*fxDx.z-fxDx.y*fxDy.z,fxDx.x*fxDy.z-fxDy.x*fxDx.z)/fxDt,-0.6,0.6);
   getDirectionalDirectLightIrradiance(directionalLights[0],geometry,directLight);`);
  /* 30 m across, 180 m deep: the map's units turned into metres. g is how the surface itself slopes, so a wide blur never shadows it with itself */
  rxCap('shadowmap_pars_fragment','float rxFar(',`uniform vec4 fxSh;
	float fxSoft(sampler2D m,vec3 q,vec2 g){if(q.z>1.0)return 1.0;float a0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))*6.2832,sum=0.0,n=0.0,R=clamp(fxSh.z*0.2,0.003,0.016);
		for(int i=0;i<8;i++){if(float(i)>=fxSh.x)break;float r=sqrt((float(i)+0.5)/fxSh.x)*R,a=a0+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*r;float d=unpackRGBAToDepth(texture2D(m,q.xy+o)),z=q.z+dot(o,g)-r*0.02;if(d<z){sum+=z-d;n+=1.0;}}
		if(n<0.5)return texture2DCompare(m,q.xy,q.z);
		float w=clamp(sum/n*6.0*fxSh.z,0.0007,R),s=0.0;
		for(int i=0;i<16;i++){if(float(i)>=fxSh.y)break;float r=sqrt((float(i)+0.5)/fxSh.y)*w,a=a0+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*r;s+=texture2DCompare(m,q.xy+o,q.z+dot(o,g)-r*0.02);}
		return s/fxSh.y;}
	float rxFar(`);}
const FX_SOFT={overcast:.16,rain:.16,storm:.16,fog:.18};
function fxShadowTick(){const race=state.screen==='race'||state.screen==='pause',hi=rxHi()&&RXC.on,big=state.gfx!=='high';FXL.sh[0]=big?8:6;FXL.sh[1]=big?16:10;FXL.sh[2]=race?FX_SOFT[hdWx.kind]||(rxDark()>.9?.1:rxDark()>.4?.055:.04):.06;FXL.sh[3]=hi?1:0;}

/* ---- film ---- [shadows rgb] [lights rgb] amount */
const FX_FILM={def:[[.92,1,1.07],[1.05,1.01,.94],.7],city:[[.9,.96,1.12],[1.05,.98,1.02],.7],synth:[[.95,.94,1.1],[1.04,.98,1.04],.6],alpine:[[.88,.98,1.12],[1,1.02,1.03],.7],frost:[[.9,.99,1.1],[1.03,1.01,.98],.7],lunar:[[.96,1,1.05],[1.01,1,.99],.5],
  volcano:[[.94,.97,1.06],[1.08,.99,.9],.8],coast:[[.9,.98,1.1],[1.07,1,.9],.8],forest:[[.9,1,1.08],[1.07,1,.91],.8],canyon:[[.9,1,1.1],[1.06,1,.93],.8],frNight:[[.88,.97,1.13],[1.05,1,.95],.7]};
const fxFv=new THREE.Vector3();
function fxFilm(k){const F=RXG.film;if(!F)return;const race=state.screen!=='garage'&&state.gfx!=='low',D=FX_FILM[currentTheme]||FX_FILM.def,a=race?D[2]:0,big=state.gfx==='ultra'||state.gfx==='cinematic';
  RXG.shT.value.lerp(fxFv.set(1+(D[0][0]-1)*a,1+(D[0][1]-1)*a,1+(D[0][2]-1)*a),k);RXG.hiT.value.lerp(fxFv.set(1+(D[1][0]-1)*a,1+(D[1][1]-1)*a,1+(D[1][2]-1)*a),k);F.value.x+=((race?1:0)-F.value.x)*k;F.value.y+=((race?big?.07:.2:0)-F.value.y)*k;}
{const rg=rxGrade;rxGrade=function(k){const r=rg.apply(this,arguments);fxFilm(k);fxShadowTick();return r;};}
