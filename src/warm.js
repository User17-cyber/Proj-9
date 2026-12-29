/* ---- Shader warm-up (v200): the first race on a computer used to freeze for up to 18 s, because three.js builds each
   shader and waits for it before asking for the next. Here the frame is first drawn dry: the shaders it wants are written down and
   nothing is compiled or drawn. They are then all handed over at once, so the driver builds them side by side while
   the page stays alive, and the real frame finds them ready. ---- */
const WARM={busy:false,seen:new Set()};
function warmList(draw){const gl=renderer.getContext(),pr=renderer.properties,L=[],src=new Map(),at=new Map(),used=new Set(),own=[],put=(k,f)=>{own.push(k);gl[k]=f;},no=()=>{};
  const known=new Set(renderer.info.programs),get=pr.get,isNew=new Set();pr.get=o=>{used.add(o);return get(o);};
  const gp=gl.getProgramParameter,use=gl.useProgram;
  put('shaderSource',(s,t)=>src.set(s,t));put('compileShader',no);put('attachShader',(p,s)=>{const a=at.get(p)||{s:[],b:[]};a.s.push(s);at.set(p,a);});
  put('bindAttribLocation',(p,i,n)=>{const a=at.get(p)||{s:[],b:[]};a.b.push([i,n]);at.set(p,a);});
  put('linkProgram',p=>{isNew.add(p);const a=at.get(p);L.push({v:src.get(a.s[0]),f:src.get(a.s[1]),b:a.b});});
  put('getProgramParameter',(p,k)=>!isNew.has(p)?gp.call(gl,p,k):k===gl.LINK_STATUS?true:0);
  put('getProgramInfoLog',()=>'');put('getShaderInfoLog',()=>'');put('getShaderParameter',()=>true);
  ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','useProgram','blitFramebuffer','readPixels'].forEach(k=>put(k,no));
  Object.getOwnPropertyNames(WebGL2RenderingContext.prototype).filter(k=>/^uniform(\d|Matrix)/.test(k)).forEach(k=>put(k,no));
  try{draw();}finally{own.forEach(k=>delete gl[k]);pr.get=get;
    const P=renderer.info.programs,bad=new Set(P.filter(p=>!known.has(p)));for(let i=P.length;i--;)if(bad.has(P[i]))P.splice(i,1);
    used.forEach(o=>{const m=get(o);if(m.programs&&[...m.programs.values()].some(p=>bad.has(p)))pr.remove(o);});
    isNew.forEach(p=>gl.deleteProgram(p));gl.useProgram(null);renderer.state.reset();renderer.setRenderTarget(null);}
  return L;}
const warmKey=o=>o.v+'\u0000'+o.f+'\u0000'+o.b;
async function warmBuild(L){const gl=renderer.getContext(),done=[];if(!gl.getExtension('KHR_parallel_shader_compile'))return ()=>{};for(const o of L){const key=warmKey(o);if(WARM.seen.has(key))continue;WARM.seen.add(key);
    const p=gl.createProgram(),mk=(t,s)=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);return h;};const a=mk(gl.VERTEX_SHADER,o.v),b=mk(gl.FRAGMENT_SHADER,o.f);o.b.forEach(([i,n])=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);done.push([p,a,b]);}
  gl.flush();const t0=performance.now();while(performance.now()-t0<30000&&done.some(d=>!gl.getProgramParameter(d[0],0x91B1)))await new Promise(r=>setTimeout(r,40));
  return ()=>done.forEach(d=>{gl.deleteShader(d[1]);gl.deleteShader(d[2]);gl.deleteProgram(d[0]);});}
/* The race waits behind the loading screen until its shaders are ready, so the countdown never starts on a frozen page.
   Once they are known (a second race, or a computer that has them stored) this takes a few frames. */
function warmDraw(){updateRace(.001);if(state.post&&composer)composer.render();else renderer.render(scene,camera);}
const warmAt=()=>player.mesh?player.mesh.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,1.6,0)):camera.position.clone();
async function warmRace(){const g=game;if(WARM.busy||!g)return;WARM.busy=true;const box=$('#loading'),msg=$('#loadMsg'),was=msg.textContent,free=[],nap=t=>new Promise(r=>setTimeout(r,t));
  try{for(let k=0;k<5&&game===g;k++){const L=warmList(()=>{for(let i=0;i<4;i++)warmDraw();if(cineOn())hdCapture(warmAt());warmDraw();}).filter(o=>!WARM.seen.has(warmKey(o)));if(!L.length)break;
      if(box.hidden){msg.textContent='Preparing the track';box.hidden=false;await nap(30);}
      free.push(await warmBuild(L));}
    if(cineOn()&&game===g){hdCapture(warmAt());HDE.wait=0;}   // the surroundings, photographed for the reflections with other shaders, used to follow .25 s into the race
    /* then real frames, until five in a row are quick: the driver finishes some of its work only at the first draw */
    const gl=renderer.getContext(),px=new Uint8Array(4);for(let i=0,ok=0;i<60&&ok<5&&game===g&&!box.hidden;i++){const t=performance.now();warmDraw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);ok=performance.now()-t<250?ok+1:0;await nap(10);}
  }catch(e){console.error('warm-up',e);}
  finally{free.forEach(f=>f());box.hidden=true;msg.textContent=was;WARM.busy=false;last=performance.now();}}
{const sr=startRace;startRace=function(){const g=game,r=sr.apply(this,arguments);if(state.screen==='race'&&game&&game!==g)warmRace();return r;};}
