/* Suburban Carport, detailed: the roof gets purlins, fascia, a gutter and downpipe and a
   light; the posts base plates and knee braces; the house wall a step, a mat, a meter, a
   hose bib, a pegboard of tools and a ledger board; along the back a steel shelf of boxes
   and paint, a lawn mower and a bike; an AC unit on the lawn; control joints in the
   concrete, a basketball, chalk on the drive; at the street a hydrant, a storm drain and a
   streetlight; flowers along the fence. Draws only where the exterior kit doesn't. */
function cpPlus(){const M=o=>new THREE.MeshStandardMaterial(o);let seed=71;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const white=M({color:0xf4f2ee,roughness:.55}),steel=M({color:0x8a9096,metalness:.6,roughness:.4}),dark=M({color:0x2a2c30,metalness:.5,roughness:.5}),
    galv=M({color:0xb8bec4,metalness:.7,roughness:.35}),wood=M({color:0x9a7a52,roughness:.85}),rubber=M({color:0x1a1a1c,roughness:.9});
  const roofY=z=>3.55-z*.04;
  // roof: purlins under the tin, fascia at both ends, a gutter along the low edge and a downpipe
  for(let z=-3.4;z<=3.4;z+=1.7){const p=gBox(7.5,.1,.06,steel,0,roofY(z)-.09,z);p.rotation.x=.04;}
  [4.5,-4.5].forEach(z=>{const f=gBox(7.9,.2,.04,white,0,roofY(z)-.06,z+Math.sign(z)*.02);f.rotation.x=.04;});
  [-3.95,3.95].forEach(x=>{const f=gBox(.04,.16,9.05,white,x,3.5,0);f.rotation.x=.04;});
  gBox(8,.1,.13,galv,0,roofY(4.5)-.14,4.6);gBox(8,.03,.02,galv,0,roofY(4.5)-.08,4.67);
  gCyl(.045,.045,3.1,galv,3.9,1.72,4.62,10);const elb=gCyl(.045,.045,.3,galv,3.9,.16,4.75,10);elb.rotation.x=Math.PI/2.6;
  gBox(.3,.05,.6,M({color:0xa8a49c,roughness:.9}),3.9,.025,5.1);
  // a ledger board where the roof meets the house, and a light under the roof
  gBox(.08,.24,9,white,-4.36,3.3,0);
  gCyl(.04,.04,.25,dark,0,roofY(0)-.25,.2,8);const shade=new THREE.Mesh(new THREE.ConeGeometry(.26,.16,20,1,true),M({color:0x2a4a3a,metalness:.4,roughness:.4,side:THREE.DoubleSide}));shade.position.set(0,roofY(0)-.42,.2);world.add(shade);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.06,12,10),new THREE.MeshBasicMaterial({color:0xfff0c8}));bulb.position.set(0,roofY(0)-.5,.2);world.add(bulb);gLight(0,roofY(0)-.7,.2,0xffe4b0,.25,9);
  // posts: base plates, bolts and knee braces
  [[3.7,4.2],[-3.7,4.2],[3.7,-4.2],[-3.7,-4.2]].forEach(([x,z])=>{gBox(.28,.02,.28,dark,x,.01,z);[[-1,-1],[1,1],[-1,1],[1,-1]].forEach(([a,b])=>gCyl(.012,.012,.03,dark,x+a*.1,.03,z+b*.1,6));
    const bx=gBox(.07,.6,.07,white,x-Math.sign(x)*.22,3.1,z);bx.rotation.z=Math.sign(x)*.75;});
  // the house wall: a step, a mat, a meter, an outlet, a hose bib and the reel's hose
  gBox(.5,.16,1.3,M({color:0xb0aca4,roughness:.9}),-4.15,.08,1.8);gBox(.42,.015,.8,M({color:0x6a4a2a,roughness:1}),-3.7,.008,1.8);
  gBox(.12,.46,.3,M({color:0x8a8e90,metalness:.5,roughness:.5}),-4.34,1.55,.55);const dial=gCyl(.09,.09,.1,M({color:0xd8e4ec,roughness:.1,transparent:true,opacity:.7}),-4.27,1.6,.55,16);dial.rotation.z=Math.PI/2;
  gBox(.04,.12,.08,white,-4.37,.45,.9);gCyl(.02,.02,.12,MAT.chrome,-4.33,.75,-.4,8).rotation.z=Math.PI/2;
  for(let i=0;i<4;i++){const h=new THREE.Mesh(new THREE.TorusGeometry(.2-i*.015,.018,6,20),M({color:0x2a8a3a,roughness:.6}));h.position.set(-3.81+i*.005,.45,-.4);h.rotation.y=Math.PI/2;world.add(h);}
  // a pegboard of tools between the window and the back corner
  const peg=canvasTex(64,64,(g,w,h)=>{g.fillStyle='#b89870';g.fillRect(0,0,w,h);g.fillStyle='#5a4030';for(let y=4;y<h;y+=8)for(let x=4;x<w;x+=8)g.fillRect(x,y,2,2);},2,2);
  gPlane(1.2,1.1,M({map:peg,roughness:.9}),-4.36,1.6,-3.6,Math.PI/2);
  [[-3.3,1.85,.05,.4,0xc83a2a],[-3.5,1.8,.04,.32,0x2a5ac8],[-3.7,1.85,.03,.42,0xe8c020],[-3.9,1.75,.05,.28,0x3a3a3a],[-3.35,1.35,.03,.3,0xc83a2a],[-3.75,1.4,.06,.22,0x6a6a6a]].forEach(([z,y,w,h,c])=>{gBox(.04,h*.45,w,M({color:c,roughness:.5}),-4.32,y-h*.25,z);gBox(.04,h*.55,.025,steel,-4.32,y+h*.25,z);});
  const coil=new THREE.Mesh(new THREE.TorusGeometry(.16,.025,6,18),M({color:0xe86a1a,roughness:.6}));coil.position.set(-4.3,1.3,-4.0);coil.rotation.y=Math.PI/2;world.add(coil);
  // a steel shelf along the back with boxes, paint tins and a cooler
  const sx=-2.4,sz=-3.95;[-.85,.85].forEach(o=>[-.2,.2].forEach(d=>gBox(.04,1.8,.04,steel,sx+o,.9,sz+d)));
  [.1,.65,1.2,1.75].forEach(y=>gBox(1.75,.03,.45,steel,sx,y,sz));
  const box=(x,y,w,h,c)=>gBox(w,h,.36,M({color:c,roughness:.9}),x,y+h/2+.015,sz);
  box(-3.0,.1,.5,.38,0xb08a5a);box(-2.45,.1,.45,.3,0xa8845a);box(-1.85,.1,.5,.4,0x2a4a8a);box(-2.9,.65,.6,.32,0xb8925e);box(-2.3,1.2,.4,.28,0x9a7a50);box(-1.9,1.75,.5,.2,0xc8a070);
  for(let i=0;i<4;i++){const c=[0xe8e4dc,0xc83a2a,0x3a7ac8,0xe8c020][i];gCyl(.1,.1,.16,M({color:c,roughness:.4,metalness:.3}),-2.0-i*.22,.75,sz,14);}
  gBox(.6,.36,.36,M({color:0x2a6ac8,roughness:.5}),-1.9,.83,sz);gBox(.62,.05,.38,white,-1.9,1.03,sz);
  [[-3.1,1.3],[-2.75,1.3]].forEach(([x,y])=>gCyl(.08,.08,.18,M({color:0x8a2a2a,roughness:.5}),x,y,sz,12));
  // a lawn mower and a bike by the bins
  const mx=1.6,mz=-3.55;gBox(.55,.22,.65,M({color:0xc82a1e,roughness:.45,metalness:.3}),mx,.25,mz);gCyl(.16,.18,.2,dark,mx,.45,mz,14);
  [[-.25,-.27],[.25,-.27],[-.25,.27],[.25,.27]].forEach(([a,b])=>{const w=gCyl(.09,.09,.05,rubber,mx+a+Math.sign(a)*.04,.09,mz+b,14);w.rotation.z=Math.PI/2;});
  [-.22,.22].forEach(a=>{const h=gBox(.025,.95,.025,dark,mx+a,.62,mz+.55);h.rotation.x=-.5;});gBox(.5,.03,.03,dark,mx,1.03,mz+.77);
  const bike=new THREE.Group(),bf=M({color:0x1a8ac8,roughness:.4,metalness:.4});[-.52,.52].forEach(z=>{const w=new THREE.Mesh(new THREE.TorusGeometry(.32,.025,6,24),rubber);w.position.set(0,.34,z);w.rotation.y=Math.PI/2;bike.add(w);});
  [[0,.55,0,1.0,0,1.25],[0,.45,-.28,.55,0,.35],[0,.5,.3,.55,0,-.4]].forEach(([x,y,z,l,a,r])=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,l,6),bf);t.position.set(x,y,z);t.rotation.x=r;bike.add(t);});
  const seat=new THREE.Mesh(new THREE.BoxGeometry(.08,.04,.2),rubber);seat.position.set(0,.84,-.25);bike.add(seat);const bar=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.45,6),dark);bar.rotation.z=Math.PI/2;bar.position.set(0,.88,.45);bike.add(bar);
  bike.position.set(3.45,0,-1.6);bike.rotation.z=-.08;bike.traverse(o=>{o.castShadow=true;});world.add(bike);
  // an AC condenser on a pad behind the house corner
  gBox(.9,.06,.9,M({color:0xa8a49c,roughness:.9}),-3.9,.03,-5.2);gBox(.75,.7,.75,M({color:0xb8bcb4,roughness:.6,metalness:.2}),-3.9,.41,-5.2);
  const fan=new THREE.Mesh(new THREE.CircleGeometry(.3,24),dark);fan.rotation.x=-Math.PI/2;fan.position.set(-3.9,.77,-5.2);world.add(fan);gCyl(.02,.02,.9,M({color:0x3a3a3a}),-4.3,.5,-4.82,6).rotation.x=Math.PI/2;
  // concrete control joints, a ball and chalk on the drive
  const jM=M({color:0x6e6a62,roughness:1}),jl=(w,d,x,z)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),jM);p.rotation.x=-Math.PI/2;p.position.set(x,.008,z);world.add(p);};
  jl(7.4,.025,0,0);jl(.025,8.6,0,0);[7.5,11,14.5].forEach(z=>jl(4.2,.025,0,z));for(let x=-30;x<=30;x+=1.8)jl(.025,1.8,x,17.2);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.12,18,14),M({color:0xd8641e,roughness:.7}));ball.position.set(2.3,.12,13.6);ball.castShadow=true;world.add(ball);
  const chalk=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.lineWidth=5;g.lineCap='round';
    [['#f070b0',[[40,40,70,60],[40,100,70,60],[130,100,70,60],[85,160,70,60]]]].forEach(([c,rs])=>{g.strokeStyle=c;rs.forEach(r=>g.strokeRect(...r));});
    g.fillStyle='#70c8f0';g.font='bold 40px sans-serif';g.fillText('1',62,82);g.fillText('2',62,142);g.fillText('3',152,142);g.fillText('4',108,202);
    g.strokeStyle='#f0e050';g.beginPath();g.arc(200,46,22,0,7);g.stroke();for(let a=0;a<8;a++){g.beginPath();g.moveTo(200+Math.cos(a*.785)*30,46+Math.sin(a*.785)*30);g.lineTo(200+Math.cos(a*.785)*42,46+Math.sin(a*.785)*42);g.stroke();}},1,1);
  const ch=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.4),M({map:chalk,transparent:true,opacity:.8,roughness:1,depthWrite:false}));ch.rotation.x=-Math.PI/2;ch.rotation.z=.1;ch.position.set(-.6,.009,9.5);world.add(ch);
  // the street: a hydrant, a storm drain in the curb, a streetlight
  const hyd0=world.children.length,hyd=M({color:0xd82a1e,roughness:.45,metalness:.2});gCyl(.14,.16,.6,hyd,6.4,.33,17.5,14);gCyl(.17,.17,.08,hyd,6.4,.62,17.5,14);const cap=new THREE.Mesh(new THREE.SphereGeometry(.13,14,8,0,Math.PI*2,0,Math.PI/2),hyd);cap.position.set(6.4,.66,17.5);world.add(cap);
  [-1,1].forEach(s=>{const n=gCyl(.05,.05,.12,hyd,6.4+s*.18,.4,17.5,10);n.rotation.z=Math.PI/2;});const nf=gCyl(.07,.07,.12,hyd,6.4,.4,17.68,10);nf.rotation.x=Math.PI/2;rxStead(world.children.slice(hyd0),'fire_hydrant',{x:6.4,z:17.5});
  gBox(.9,.02,.5,dark,-5,.012,18.4);for(let i=0;i<6;i++)gBox(.02,.025,.46,M({color:0x101012}),-5.35+i*.14,.014,18.4);gBox(.9,.14,.03,M({color:0x101012}),-5,.08,18.16);
  const pole=M({color:0x4a4e52,metalness:.6,roughness:.45});gCyl(.07,.1,6.2,pole,-7.5,3.1,17.6,10);const arm=gBox(1.4,.06,.06,pole,-6.85,6.1,17.6);
  gBox(.6,.12,.3,pole,-6.2,6.05,17.6);const lens=new THREE.Mesh(new THREE.PlaneGeometry(.5,.22),new THREE.MeshBasicMaterial({color:0xfff2d0}));lens.rotation.x=Math.PI/2;lens.position.set(-6.2,5.985,17.6);world.add(lens);
  // flowers along the picket fence
  const fl=[0xe8406a,0xf0c030,0xf4f0f8,0xa050d8,0xf07030];for(let z=-7.5;z<15.5;z+=.35){const r=rnd();if(r<.25)continue;
    const h=.2+rnd()*.25;gCyl(.012,.012,h,M({color:0x3a7a2a}),7.6+rnd()*.25,h/2,z,4);const b=new THREE.Mesh(new THREE.IcosahedronGeometry(.06+rnd()*.04,0),M({color:fl[(rnd()*fl.length)|0],roughness:.7}));b.position.set(7.6+rnd()*.25,h,z);world.add(b);}
  { const soil=new THREE.Mesh(new THREE.PlaneGeometry(.7,23),M({color:0x4a3624,roughness:1}));soil.rotation.x=-Math.PI/2;soil.position.set(7.6,.004,4);world.add(soil);}
  // a garden gnome by the shrubs, because it's the suburbs
  const gn=new THREE.Group();const add=(geo,c,y)=>{const m=new THREE.Mesh(geo,M({color:c,roughness:.6}));m.position.y=y;gn.add(m);return m;};
  add(new THREE.CylinderGeometry(.07,.09,.16,10),0x2a5ac8,.08);add(new THREE.SphereGeometry(.06,10,8),0xf0c8a8,.2);add(new THREE.ConeGeometry(.04,.07,8),0xf4f4f4,.18).rotation.x=Math.PI;add(new THREE.ConeGeometry(.065,.18,10),0xd82a1e,.32);
  gn.position.set(-3.2,0,6.4);gn.rotation.y=1.2;world.add(gn);
}
{const base=GARAGE_BUILD.carport;GARAGE_BUILD.carport=function(){const r=base.apply(this,arguments);try{cpPlus();}catch(e){console.warn('carport plus',e);}return r;};}
