/* =====================================================================
   MOTION BLUR (v203)
   - Ultra and Cinematic: every pixel is traced back to where it was one
     frame ago, from the depth of the scene and the camera's last place, and
     smeared along that path. Cars carry their own movement: yours holds
     still in the picture and stays sharp, a rival blurs only by how fast it
     moves against you.
   - High has no depth to read: the edges of the picture streak outward with
     speed, and the car is left alone.
   - The length follows time, not frames, so it looks the same at any frame
     rate. A camera cut never blurs. Off in Settings, and off to begin with
     for anyone whose computer asks for reduced motion.
   ===================================================================== */
const FXM={N:6,on:store.get('mblur',!matchMedia('(prefers-reduced-motion: reduce)').matches),dt:0,has:false,mat:null,quad:null,cars:new WeakMap(),pv:new THREE.Matrix4(),pc:new THREE.Vector3(),pf:new THREE.Vector3(),T:new THREE.Matrix4(),U:new THREE.Matrix4(),v:new THREE.Vector3(),f:new THREE.Vector3()};
function fxmMat(){const M=n=>({value:Array.from({length:n},()=>new THREE.Matrix4())});
  const m=new THREE.ShaderMaterial({uniforms:{tDepth:{value:null},pInv:{value:new THREE.Matrix4()},tC:{value:null},vRot:{value:new THREE.Matrix4()},was:{value:new THREE.Matrix4()},inv:M(FXM.N),mov:M(FXM.N),box:{value:Array.from({length:FXM.N},()=>new THREE.Vector3())},len:{value:0},aspect:{value:1}},vertexShader:ULTRA_VS,
    fragmentShader:ULTRA_COMMON+`uniform sampler2D tC;uniform mat4 vRot,was,inv[${FXM.N}],mov[${FXM.N}];uniform vec3 box[${FXM.N}];uniform float len,aspect;
    bool isIn(vec4 q,vec3 b){return b.x>0.0&&abs(q.x)<b.x&&abs(q.z)<b.z&&q.y>0.03&&q.y<b.y;}
    vec4 at(vec2 uv){return vec4((vRot*vec4(vpos(uv),0.0)).xyz,1.0);}
    void main(){vec4 c=texture2D(tC,vUv);gl_FragColor=c;if(len<=0.0)return;vec4 w=at(vUv),o=w;
     for(int i=0;i<${FXM.N};i++){if(isIn(inv[i]*w,box[i])){if(i==0)return;o=mov[i]*w;break;}}
     vec4 q=was*o;if(q.w<=0.05)return;vec2 v=(vUv-(q.xy/q.w*0.5+0.5))*len;float l=length(v*vec2(aspect,1.0));if(l<0.0012)return;v*=min(1.0,0.05/l);
     float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))),n=1.0;vec3 s=c.rgb;
     for(int i=0;i<9;i++){vec2 u=vUv+v*((float(i)+j)/9.0-0.5);if(u.x<0.0||u.x>1.0||u.y<0.0||u.y>1.0)continue;if(isIn(inv[0]*at(u),box[0]))continue;s+=min(texture2D(tC,u).rgb,vec3(6.0));n+=1.0;}
     gl_FragColor=vec4(s/n,c.a);}`});m.depthTest=m.depthWrite=false;return m;}
/* where things were, and how much of that path the shutter saw */
function fxmFrame(){const M=FXM,race=state.screen==='race'&&!!game&&!!player.mesh,u=M.mat.uniforms,dt=M.dt;M.dt=0;const cp=M.v.setFromMatrixPosition(camera.matrixWorld),cf=camera.getWorldDirection(M.f),jump=cp.distanceTo(M.pc),ok=race&&M.has&&dt>0&&jump<Math.max(3,dt*220)&&cf.dot(M.pf)>.94;
  u.len.value=ok?Math.min(1,.0105/dt):0;const cam=M.T.makeTranslation(cp.x,cp.y,cp.z);
  u.was.value.copy(M.pv).multiply(cam);u.vRot.value.extractRotation(camera.matrixWorld);u.pInv.value.copy(camera.projectionMatrixInverse);
  const near=race?ai.filter(a=>a.mesh&&a.mesh.visible).map(a=>[a.mesh.position.distanceToSquared(cp),a]).sort((a,b)=>a[0]-b[0]).slice(0,M.N-1).map(a=>a[1]):[];
  for(let i=0;i<M.N;i++){const a=i?near[i-1]:race?player:null,b=u.box.value[i];if(!a){b.set(0,0,0);continue;}const o=a.mesh,car=i?a.car:player.veh.car;o.updateMatrixWorld();let was=M.cars.get(o);const D=car.dims;b.set(D[1]/2+.16,D[2]+.15,D[0]/2+.16);
    const inv=u.inv.value[i].copy(o.matrixWorld).invert();inv.multiply(cam);if(!was)M.cars.set(o,was=o.matrixWorld.clone());
    M.U.makeTranslation(-cp.x,-cp.y,-cp.z);u.mov.value[i].copy(M.U).multiply(was).multiply(inv);was.copy(o.matrixWorld);}
  M.pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);M.pc.copy(cp);M.pf.copy(cf);M.has=race;}
{const pr=UltraPass.prototype,rn=pr.render,sz=pr.setSize;
  pr.setSize=function(w,h){sz.apply(this,arguments);if(this.fxmRT)this.fxmRT.setSize(w,h);};
  pr.render=function(r,wb,rb){if(!FXM.on||state.screen!=='race'&&!WARM.all||this.renderToScreen){FXM.has=false;return rn.apply(this,arguments);}
    if(!FXM.mat){FXM.mat=fxmMat();FXM.quad=new THREE.FullScreenQuad(FXM.mat);}
    if(!this.fxmRT)this.fxmRT=new THREE.WebGLRenderTarget(rb.width,rb.height,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:rb.texture.type,depthBuffer:false});
    fxmFrame();const u=FXM.mat.uniforms;if(u.len.value<=0&&!WARM.all)return rn.apply(this,arguments);
    rn.call(this,r,this.fxmRT,rb);u.tC.value=this.fxmRT.texture;u.tDepth.value=rb.depthTexture;u.aspect.value=rb.width/rb.height;r.setRenderTarget(wb);FXM.quad.render(r);};}
/* High: the streak at the edges, in the last pass */
function fxmTick(dt){FXM.dt+=dt;const v=player.veh,go=FXM.on&&state.gfx==='high'&&state.screen==='race'&&v&&!camRev;RXG.rad.value=go?.024*Math.min(1,Math.max(0,(Math.abs(v.u)-14)/60)):0;}
{const ur=updateRace;updateRace=function(dt){const r=ur.apply(this,arguments);fxmTick(dt||1/60);return r;};}
{const sc=showcase;showcase=function(){RXG.rad.value=0;return sc.apply(this,arguments);};}
