/* =====================================================================
   CINEMATIC IMAGE (v185), folded into Ultra's full-screen composite so it
   costs no extra pass and reads the scene's own depth:
   - light shafts: where the sun is in shot, the sky seen between trees,
     stands and buildings is smeared toward the lens in rays;
   - sun haze: distant scenery toward the sun picks up its warm glow;
   - a gentle film grade (deeper shadows, a little warmth in the light and
     colour), the faintest chromatic fringe at the frame's edges, and grain.
   ===================================================================== */
UltraShader.uniforms=Object.assign({},UltraShader.uniforms,{cine:{value:0},sunV:{value:new THREE.Vector3(0,0,-1)},shaft:{value:0},haze:{value:0},hdTime:{value:0}});
UltraShader.fragmentShader=UltraShader.fragmentShader
 .replace('uniform sampler2D tDiffuse,tAO;','uniform sampler2D tDiffuse,tAO;uniform float cine,shaft,haze,hdTime;uniform vec3 sunV;')
 .replace('void main(){vec4 src=texture2D(tDiffuse,vUv);vec3 c=src.rgb;float d=texture2D(tDepth,vUv).x;',
 `float hdRand(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec4 src=texture2D(tDiffuse,vUv);vec3 c=src.rgb;float d=texture2D(tDepth,vUv).x;`)
 .replace('   vec2 vv=(vUv-0.5)*vec2(aspect,1.0);c*=1.0-vig',
 `   if(cine>0.5){
     if(haze>0.0&&d<0.99999){vec3 P=vpos(vUv);float dist=length(P),mu=max(dot(normalize(P),sunV),0.0);
      c+=sunCol*(pow(mu,6.0)*0.6+pow(mu,40.0)*0.8)*haze*(1.0-exp(-dist/700.0));}
     if(shaft>0.0&&glare>0.0){vec2 dv=sunUV-vUv;float sh=0.0,j=hdRand(gl_FragCoord.xy+hdTime);
      for(int i=0;i<24;i++){vec2 q=vUv+dv*((float(i)+j)/24.0)*0.85;sh+=(q.x>0.0&&q.x<1.0&&q.y>0.0&&q.y<1.0&&texture2D(tDepth,q).x>0.99999)?1.0:0.0;}
      float fall=exp(-length(dv*vec2(aspect,1.0))*2.2);c+=sunCol*(sh/24.0)*fall*shaft*glare;}
     float l=dot(c,vec3(0.2126,0.7152,0.0722));c=mix(vec3(l),c,1.07);
     c*=mix(vec3(0.96,0.98,1.04),vec3(1.04,1.01,0.96),smoothstep(0.05,0.6,l));
     vec3 cc=clamp(c,0.0,1.0);c=cc*cc*(3.0-2.0*cc)*0.18+c*0.82;
     vec2 e=(vUv-0.5);float ca=dot(e,e)*0.006;c.r=mix(c.r,texture2D(tDiffuse,vUv-e*ca*4.0).r*min(c.r/max(src.r,0.01),2.0),0.5);
     c+=(hdRand(gl_FragCoord.xy+fract(hdTime)*91.0)-0.5)*0.012;}
   vec2 vv=(vUv-0.5)*vec2(aspect,1.0);c*=1.0-vig`);
/* glare and shafts lighten the picture up to white, never past it: only what was already brighter blooms */
UltraShader.fragmentShader=UltraShader.fragmentShader.replace('gl_FragColor=vec4(c,src.a);','gl_FragColor=vec4(min(c,max(src.rgb,vec3(1.0))),src.a);');
const HDP={t:0,last:performance.now()};
{const up=ultraPre;ultraPre=function(){up.apply(this,arguments);const p=ULTRA.pass;if(!p||!p.enabled)return;const u=p.mat.uniforms,on=state.gfx==='cinematic';u.cine.value=on?1:0;if(!on)return;
  const now=performance.now(),dt=Math.min(.1,(now-HDP.last)/1000);HDP.last=now;u.hdTime.value=(u.hdTime.value+dt)%1000;
  const T=THEMES[currentTheme]||{},garage=state.screen==='garage';   // no depth of field: the garage stays sharp behind the car (v188)
  u.sunV.value.copy(sky.material.uniforms.sunDir.value).normalize().transformDirection(camera.matrixWorldInverse);
  u.haze.value=T.indoor||garage?0:.35*(typeof hdWx!=='undefined'&&hdWx.kind!=='clear'?.3:1);u.shaft.value=T.indoor?0:.55;
  if(typeof hdEnvTick==='function')hdEnvTick(dt);};}
