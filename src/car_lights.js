/* v191: every car's headlights light the road. Only the player's car had spot lights, and opponents, traffic and
   parked cars had none, so at night they drove dark. buildCar now gives every full-size car a pool of light on
   the ground ahead (an additive fan texture). Both fade in with the dark
   (read from the fog colour, which every track and weather sets to its sky), stay off in the garage, and go out when the front is smashed (the lamps' own glow drops). */
const CL_POOL=canvasTex(128,256,(g,w,h)=>{g.clearRect(0,0,w,h);
  for(const s of [-1,1]){const cx=w/2+s*w*.16;for(let y=0;y<h;y++){const f=y/h,half=w*(.08+f*.36),a=Math.pow(1-f,1.6)*Math.min(1,f*9)*.55;
    const gr=g.createLinearGradient(cx-half,0,cx+half,0);gr.addColorStop(0,'rgba(255,240,210,0)');gr.addColorStop(.5,`rgba(255,240,210,${a})`);gr.addColorStop(1,'rgba(255,240,210,0)');
    g.fillStyle=gr;g.fillRect(cx-half,h-1-y,half*2,1);}}},1,1,true);
CL_POOL.wrapS=CL_POOL.wrapT=THREE.ClampToEdgeWrapping;
let clDark=0,clFrame=-1;
function clDarkNow(){const f=renderer.info.render.frame;if(f!==clFrame){clFrame=f;const c=scene.fog?scene.fog.color:null,lum=c?c.r*.3+c.g*.55+c.b*.15:1;clDark=Math.max(0,Math.min(1,(.42-lum)/.3));
  if(typeof state!=='undefined'&&state.screen==='garage')clDark=0;}return clDark;}
function clAttach(g,car){const L=car.dims[0],W=car.dims[1],ud=g.userData,hx=W/2-.32,hy=Math.min(.7,car.dims[2]*.48);
  const fade=(m,k)=>function(){const head=ud.head,ok=!head||head.emissiveIntensity===undefined||head.emissiveIntensity>.2;m.opacity=ok?clDarkNow()*k:0;};
  const pm=new THREE.MeshBasicMaterial({map:CL_POOL,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,toneMapped:false});
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(W*2.6,18),pm);pool.rotation.x=-Math.PI/2;pool.position.set(0,.04,L/2+8.6);pool.renderOrder=2;pool.onBeforeRender=fade(pm,.9);pool.userData.noShadow=true;
  const grp=new THREE.Group();grp.name='carLights';grp.add(pool);grp.traverse(o=>{o.castShadow=false;o.receiveShadow=false;});g.add(grp);ud.beams=grp;}
{const base=buildCar;buildCar=function(car,hex,withLights,simple){const g=base.apply(this,arguments);
  try{if(g&&car&&car.dims&&!car.forklift)clAttach(g,car);}catch(e){console.warn('car lights',e);}return g;};}
