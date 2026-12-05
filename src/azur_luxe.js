/* =====================================================================
   MAISON AZUR, finished to its price. Every room gets a colour of its
   own in Venetian plaster, lacquer, felt, mosaic or walnut, laid just in
   front of the white walls (a wall finish picked in Decorate still covers
   all of it): bronze skirting and dado rails, a line of light along the
   top of every wall with its glow washing down the plaster, bronze
   sconces either side of the doors, coffered ceilings over the dining
   room and the library, a star ceiling in the cinema, black marble
   chimney breasts up both sides of the great room, a brass and marble
   medallion round its turntable, a bronze edge to the gallery,
   upholstered walls behind the beds and a racing stripe round the garage.
   ===================================================================== */
/* a batch of quads and boxes per material, uvs kept (the glow under each cove needs them) */
function azlKit(){const B=new Map(),get=m=>{if(!B.has(m))B.set(m,{p:[],n:[],u:[]});return B.get(m);};
  return {
    box(m,w,h,d,x,y,z){const g=new THREE.BoxGeometry(w,h,d).translate(x,y,z).toNonIndexed(),A=get(m);
      A.p.push(...g.attributes.position.array);A.n.push(...g.attributes.normal.array);A.u.push(...g.attributes.uv.array);},
    /* a quad: a b along the bottom, c d back along the top, wound to face nv */
    quad(m,a,b,c,d,nv){const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],A=get(m),
        k=(e[1]*f[2]-e[2]*f[1])*nv[0]+(e[2]*f[0]-e[0]*f[2])*nv[1]+(e[0]*f[1]-e[1]*f[0])*nv[2],
        T=k>=0?[[a,0,0],[b,1,0],[c,1,1],[a,0,0],[c,1,1],[d,0,1]]:[[a,0,0],[c,1,1],[b,1,0],[a,0,0],[d,0,1],[c,1,1]];
      T.forEach(([p,u,v])=>{A.p.push(...p);A.n.push(...nv);A.u.push(u,v);});},
    flush(){B.forEach((A,m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A.p,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(A.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(A.u,2));
      const me=new THREE.Mesh(g,m);me.receiveShadow=!m.isMeshBasicMaterial;if(m.userData.paint)me.userData.paint=true;world.add(me);});}};}
/* the materials: Venetian plaster tinted for the reception rooms, smooth paint in the bedrooms, the claddings, the bronze, the light */
function azlMats(pal){pal=pal||{};const C=(k,d)=>pal[k]!=null?pal[k]:d,M=o=>new THREE.MeshStandardMaterial(o),P=m=>{m.userData.paint=true;m.envMapIntensity=.3;return m;},   // matt enough not to mirror the sunset down a long wall
    
    pl=(c,r)=>P(worldMat({map:finTex('plaster'),color:c,roughness:r||.42},3)),sm=c=>P(M({color:c,roughness:.62})),tx=(k,t,c,r)=>P(worldMat({map:finTex(k),color:c||0xffffff,roughness:r},t)),
    wash=new THREE.CanvasTexture((()=>{const c=document.createElement('canvas');c.width=4;c.height=128;const g=c.getContext('2d'),gr=g.createLinearGradient(0,128,0,0);
      [[0,0],[.5,8],[.75,34],[.92,96],[1,170]].forEach(([t,v])=>gr.addColorStop(t,`rgb(${v},${v},${v})`));g.fillStyle=gr;g.fillRect(0,0,4,128);return c;})());
  return {
    bronze:M({color:C('bronze',0x8a6a40),roughness:.3,metalness:.85}),brass:M({color:0xc9a456,roughness:.25,metalness:.9}),skirt:M({color:0x2e2620,roughness:.4,metalness:.6}),
    cove:basicEm(C('cove',0xffe4b8)),glow:basicEm(0xfff0d0),red:M({color:C('red',0xb01e24),roughness:.35}),white:M({color:0xf2f0ea,roughness:.4}),
    wash:new THREE.MeshBasicMaterial({map:wash,color:0x8a7656,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),
    cof:M({color:0xf2efe9,roughness:.85,emissive:0xfff8ee,emissiveIntensity:.12}),
    bmarble:worldMat({map:finTex('legacy:bmarble'),color:0xffffff,roughness:.16},2.5),
    stars:worldMat({map:finTex('stars'),emissiveMap:finTex('starsE'),color:0xffffff,emissive:0xfff4e0,emissiveIntensity:1.2,roughness:.7},2),
    quilt:c=>worldMat({map:finTex('quilt'),color:c,roughness:.8},1.2),
    azure:pl(C('azure',0x2c5e8c),.52),emerald:pl(C('emerald',0x1d5a45),.5),bordeaux:pl(C('bordeaux',0x5c1f2a)),oxblood:pl(C('oxblood',0x6e2326)),green:pl(C('green',0x22443a)),terra:pl(C('terra',0xc27a5c),.5),petrol:pl(C('petrol',0x2a5058),.4),
    aqua:sm(C('aqua',0x86c4bf)),silk:sm(C('silk',0x4a6c8c)),sky:sm(C('sky',0x7aa2cc)),sage:sm(C('sage',0x86a07e)),blush:sm(C('blush',0xd8a496)),charcoal:sm(C('charcoal',0x30333a)),lav:sm(C('lav',0x9c8ec2)),dusk:sm(C('dusk',0x5f7fa8)),clay:sm(C('clay',0xb47c62)),
    graphite:P(M({color:C('graphite',0x30353d),roughness:.45,metalness:.15})),
    navy:tx('felt',1,C('navy',0x283256),.95),trav:tx('trav',2.4,0xffffff,.4),walnut:tx('walnutp',2.4,0xffffff,.45),slats:tx('slats',1.2,0xffffff,.55),
    marble:tx('marbleW',3,0xffffff,.18),mosaic:tx('hex',.6,C('mosaic',0x3a9aa0),.2)};}
/* one face of a wall. ax 'z': it runs along x at z = at; ax 'x': along z at x = at. n: the side the room is on. u0..u1 along it, y0 up to
   top (metres, or a function of u where the ceiling slopes). holes: [centre, width, bottom, top]. low: a dado {m, h} under a bronze rail.
   The colour stands 9 mm proud, in front of the white quads already 5 mm off some walls and behind anything hung (17 mm out) */
function azlFace(L,M,f){const {ax,at,n,u0,u1,y0}=f,top=typeof f.top==='function'?f.top:()=>f.top,holes=f.holes||[],m=M[f.m],low=f.low&&{m:M[f.low[0]],h:f.low[1]},
    P=(u,y,d)=>ax==='z'?[u,y,at+n*d]:[at+n*d,y,u],nv=ax==='z'?[0,0,n]:[n,0,0],
    q=(mm,a,b,ba,bb,ta,tb,d)=>L.quad(mm,P(a,ba,d),P(b,bb,d),P(b,tb,d),P(a,ta,d),nv),
    bx=(mm,u,y,w,h,dep,off)=>{const [x,,z]=P(u,0,off+dep/2);if(ax==='z')L.box(mm,w,h,dep,x,y,z);else L.box(mm,dep,h,w,x,y,z);};
  const us=[...new Set([u0,u1,...holes.flatMap(([c,w])=>[c-w/2,c+w/2])].filter(v=>v>=u0-1e-6&&v<=u1+1e-6).map(v=>Math.round(v*1e4)/1e4))].sort((a,b)=>a-b);
  for(let i=0;i<us.length-1;i++){const a=us[i],b=us[i+1],w=b-a,c=(a+b)/2,hs=holes.filter(h=>Math.abs(c-h[0])<h[1]/2).sort((p,r)=>p[2]-r[2]),ta=top(a),tb=top(b);
    let y=y0;const segs=[];hs.forEach(h=>{if(h[2]>y+.001)segs.push([y,h[2]]);y=Math.max(y,h[3]);});segs.push([y,null]);
    segs.forEach(([ya,yb])=>{let s=ya;
      if(low&&ya<y0+low.h-.001){const lo=Math.min(y0+low.h,yb==null?99:yb);q(low.m,a,b,ya,ya,lo,lo,.009);s=lo;if(yb==null||lo<yb-.001)bx(M.bronze,c,lo,w,.05,.03,0);}
      if(yb==null)q(m,a,b,s,s,ta,tb,.009);else if(yb>s+.001)q(m,a,b,s,s,yb,yb,.009);});
    if(!hs.some(h=>h[2]<=y0+.01))bx(M.skirt,c,y0+.07,w,.14,.025,0);
    /* the line of light under the ceiling and its glow down the wall, kept clear of a door below */
    const hT=hs.reduce((v,h)=>Math.max(v,h[3]),y0)+.08,wa=Math.max(ta-1.2,hT),wb=Math.max(tb-1.2,hT);
    q(M.cove,a,b,ta-.13,tb-.13,ta-.1,tb-.1,.03);if(wa<ta-.2&&wb<tb-.2)q(M.wash,a,b,wa,wb,ta-.13,tb-.13,.013);
    if(f.stripe&&!hs.some(h=>h[2]<1.4&&h[3]>1))[[1,1.25,M.red],[1.3,1.34,M.white]].forEach(([p,r,mm])=>q(mm,a,b,p,p,r,r,.012));}
  /* bronze sconces either side of each door */
  holes.forEach(([c,w,h0])=>{if(h0>y0+.01)return;[-1,1].forEach(s=>{const u=c+s*(w/2+.6);if(u<u0+.5||u>u1-.5||holes.some(h=>Math.abs(u-h[0])<h[1]/2+.2))return;const y=y0+2.05;
    bx(M.bronze,u,y,.16,.5,.03,.009);bx(M.glow,u,y,.11,.34,.11,.04);[-1,1].forEach(e=>bx(M.bronze,u,y+e*.185,.14,.03,.14,.03));});});}
/* the house's rooms, face by face */
function azlRooms(){const W=z=>azW(z),U=AZ.UY,G=5.99,D=(c,w,h0,h1)=>[c,w,h0,h1],
    gd=c=>D(c,1.6,0,2.6),ud=c=>D(c,1.6,6.3,8.9),F=(ax,at,n,u0,u1,y0,top,m,holes,low,stripe)=>({ax,at,n,u0,u1,y0,top,m,holes,low,stripe});
  return [
    /* the great room: azure plaster behind the art on both levels, travertine up its sides to the tilted ceiling */
    F('z',-9.875,1,-20,20,0,G,'azure',[D(-10,1.8,0,2.8),D(10,1.8,0,2.8)]),F('z',-9.875,1,-20,20,U,azP(-9.875),'azure',[D(-10,1.8,6.3,8.9),D(10,1.8,6.3,8.9)]),
    F('x',-19.875,1,-10,12,0,z=>azP(z),'trav',[D(2,5,0,4),D(-8,2,6.3,8.9)]),F('x',19.875,-1,-10,12,0,z=>azP(z),'trav',[D(2,5,0,4),D(-8,2,6.3,8.9)]),
    /* west, downstairs: emerald over walnut in the dining room, bordeaux in the cellar, aqua over marble in the spa */
    F('z',-5.875,1,-50,-20,0,G,'emerald',[gd(-42.5),gd(-27.5)],['walnut',1.1]),F('x',-20.125,-1,-6,12,0,G,'emerald',[D(2,5,0,4)],['walnut',1.1]),
    F('z',-24,1,-50,-35,0,G,'bordeaux',null,['walnut',1.1]),F('x',-49.875,1,-24,-6,0,G,'bordeaux',null,['walnut',1.1]),F('x',-35.125,-1,-24,-6,0,G,'bordeaux',null,['walnut',1.1]),F('z',-6.125,-1,-50,-35,0,G,'bordeaux',[gd(-42.5)],['walnut',1.1]),
    F('z',-24,1,-35,-20,0,G,'aqua',[gd(-33)],['marble',1.3]),F('x',-34.875,1,-24,-6,0,G,'aqua',null,['marble',1.3]),F('x',-20.125,-1,-24,-6,0,G,'aqua',null,['marble',1.3]),F('z',-6.125,-1,-35,-20,0,G,'aqua',[gd(-27.5)],['marble',1.3]),
    /* east, downstairs: the cinema in navy felt, the games room oxblood over walnut, the bar petrol lacquer over oak slats */
    F('z',-5.875,1,20,50,0,G,'navy',[gd(27.5),gd(42.5)]),F('x',20.125,1,-6,12,0,G,'navy',[D(2,5,0,4)]),
    F('z',-24,1,20,35,0,G,'oxblood',null,['walnut',1.1]),F('x',20.125,1,-24,-6,0,G,'oxblood',null,['walnut',1.1]),F('x',34.875,-1,-24,-6,0,G,'oxblood',null,['walnut',1.1]),F('z',-6.125,-1,20,35,0,G,'oxblood',[gd(27.5)],['walnut',1.1]),
    F('z',-24,1,35,50,0,G,'petrol',[gd(36.6)],['slats',1.2]),F('x',35.125,1,-24,-6,0,G,'petrol',null,['slats',1.2]),F('x',49.875,-1,-24,-6,0,G,'petrol',[D(-15,4,0,3)],['slats',1.2]),F('z',-6.125,-1,35,50,0,G,'petrol',[gd(42.5)],['slats',1.2]),
    /* behind the great room: the library racing green over walnut to the top of the shelves, the salon terracotta */
    F('z',-24,1,-20,0,0,G,'green',null,['walnut',2.4]),F('x',-19.875,1,-24,-10,0,G,'green',null,['walnut',2.4]),F('x',-.125,-1,-24,-10,0,G,'green',null,['walnut',2.4]),F('z',-10.125,-1,-20,0,0,G,'green',[D(-10,1.8,0,2.8)],['walnut',2.4]),
    F('z',-24,1,0,20,0,G,'terra'),F('x',.125,1,-24,-10,0,G,'terra'),F('x',19.875,-1,-24,-10,0,G,'terra'),F('z',-10.125,-1,0,20,0,G,'terra',[D(10,1.8,0,2.8)]),
    /* upstairs west: the master suite in blue-grey silk, the dressing room blush, the study library green over walnut */
    F('z',-5.875,1,-50,-20,U,W(-5.875),'silk',[ud(-27.5)]),F('x',-20.125,-1,-6,12,U,W,'silk'),
    F('z',-24,1,-50,-35,U,W(-24),'blush'),F('x',-49.875,1,-24,-6,U,W,'blush'),F('x',-35.125,-1,-24,-6,U,W,'blush'),F('z',-6.125,-1,-50,-35,U,W(-6.125),'blush'),
    F('z',-24,1,-35,-20,U,W(-24),'green',null,['walnut',2.4]),F('x',-34.875,1,-24,-6,U,W,'green',null,['walnut',2.4]),F('x',-20.125,-1,-24,-6,U,W,'green',[D(-8,2,6.3,8.9)],['walnut',2.4]),F('z',-6.125,-1,-35,-20,U,W(-6.125),'green',[ud(-27.5)],['walnut',2.4]),
    /* upstairs east: the guest suites sky and sage, the TV lounge charcoal, the third guest room lavender */
    F('z',-5.875,1,20,35,U,W(-5.875),'sky',[ud(22.5)]),F('x',20.125,1,-6,12,U,W,'sky'),F('x',34.875,-1,-6,12,U,W,'sky'),
    F('z',-5.875,1,35,50,U,W(-5.875),'sage',[ud(47.5)]),F('x',35.125,1,-6,12,U,W,'sage'),
    F('z',-24,1,20,35,U,W(-24),'charcoal'),F('x',20.125,1,-24,-6,U,W,'charcoal',[D(-8,2,6.3,8.9)]),F('x',34.875,-1,-24,-6,U,W,'charcoal'),F('z',-6.125,-1,20,35,U,W(-6.125),'charcoal',[ud(22.5)]),
    F('z',-24,1,35,50,U,W(-24),'lav'),F('x',35.125,1,-24,-6,U,W,'lav'),F('x',49.875,-1,-24,-6,U,W,'lav'),F('z',-6.125,-1,35,50,U,W(-6.125),'lav',[ud(47.5)]),
    /* upstairs behind the gallery: two bedrooms, dusk blue and clay */
    F('z',-24,1,-20,0,U,9.6,'dusk'),F('x',-19.875,1,-24,-10,U,9.6,'dusk'),F('x',-.125,-1,-24,-10,U,9.6,'dusk'),F('z',-10.125,-1,-20,0,U,9.6,'dusk',[D(-10,1.8,6.3,8.9)]),
    F('z',-24,1,0,20,U,9.6,'clay'),F('x',.125,1,-24,-10,U,9.6,'clay'),F('x',19.875,-1,-24,-10,U,9.6,'clay'),F('z',-10.125,-1,0,20,U,9.6,'clay',[D(10,1.8,6.3,8.9)]),
    /* the pavilions: teal mosaic round the pool hall, the gym charcoal, the garden suite sage */
    F('x',-50,1,-46,-24,0,6,'aqua',null,['mosaic',2.2]),F('z',-46,1,-50,-38,0,6,'aqua',null,['mosaic',2.2]),F('z',-24.1,-1,-50,-24,0,6,'aqua',[gd(-33)],['mosaic',2.2]),
    F('z',-46,1,24,38,0,6,'charcoal'),F('x',37.875,-1,-46,-24,0,6,'charcoal',[gd(-27.5)]),F('z',-24.1,-1,24,38,0,6,'charcoal',[gd(36.6)]),
    F('x',38.125,1,-46,-24,0,6,'sage',[gd(-27.5)]),F('x',50,-1,-46,-24,0,6,'sage'),F('z',-24.1,-1,38,50,0,6,'sage'),
    /* the garage: graphite, a red stripe round it */
    F('x',56.125,1,-24,12,0,7,'graphite',[D(-15,4,0,3)],null,1),F('x',88,-1,-24,12,0,7,'graphite',null,null,1),F('z',-24,1,56,88,0,7,'graphite',null,null,1)];}
/* a coffered ceiling: beams on lines xs and zs under a flat ceiling at y, a bronze bead along each */
function azlCoffer(L,M,x0,x1,z0,z1,xs,zs,y){const d=.32,b=y-d;xs.forEach(x=>{L.box(M.cof,.3,d,z1-z0,x,y-d/2,(z0+z1)/2);L.box(M.bronze,.05,.012,z1-z0,x,b-.006,(z0+z1)/2);});
  zs.forEach(z=>{L.box(M.cof,x1-x0,d-.01,.3,(x0+x1)/2,y-d/2+.005,z);L.box(M.bronze,x1-x0,.012,.05,(x0+x1)/2,b-.002,z);});}
/* everything above, laid into the house once it's built */
/* the colours of the design on show: the one being tried, else the one applied, else the house's own */
function azlPal(){try{const id=currentRoomId&&extBase(currentRoomId)==='azur'?currentRoomId:'azur',sh=intShown(id),sid=sh?sh.id:garageOwned(id)?intState().sel[id]:EST_SIG.azur;
  return (INT_STYLES[sid]||{}).azPal||{};}catch(e){return {};}}
function azLuxe(){const pal=azlPal(),L=azlKit(),M=azlMats(pal),Kt=tplKit(),U=AZ.UY;
  azlRooms().forEach(f=>azlFace(L,M,f));
  /* coffers over the dining table and the library */
  azlCoffer(L,M,-50,-20,-6,12,[-47.7,-43.5,-39.3,-35.1,-30.9,-26.7,-22.5],[-1.8,2.4,6.6,10.8],5.99);
  azlCoffer(L,M,-20,0,-24,-10,[-18,-14,-6,-2],[-20.5,-13.5],5.99);
  /* the cinema's star ceiling */
  L.quad(M.stars,[20.1,5.982,11.9],[49.9,5.982,11.9],[49.9,5.982,-5.9],[20.1,5.982,-5.9],[0,-1,0]);
  /* upholstered walls behind the beds, a bronze cap on each */
  const Q=pal.quilt||[0xe8e0d2,0xb8c8d8,0xc0ccb4,0xc8c0d6,0xc8d0bc];[[-35,-5.875,1,U,Q[0]],[27.5,-5.875,1,U,Q[1]],[42.5,-5.875,1,U,Q[2]],[42.5,-24,1,U,Q[3]]].forEach(([x,z,n,y,c])=>{
    L.box(M.quilt(c),7.2,3.1,.06,x,y+1.55,z+n*.04);L.box(M.bronze,7.26,.04,.09,x,y+3.12,z+n*.05);});
  L.box(M.quilt(Q[4]),.06,3.1,7.2,50-.04,1.55,-35);L.box(M.bronze,.09,.04,7.26,50-.05,3.12,-35);
  /* the master suite: a long fire in black marble under the picture on its east wall */
  {const x=-20.125,y=U;L.box(M.bmarble,.24,1.5,4.4,x-.12,y+.75,4);L.box(M.bronze,.26,.05,4.5,x-.13,y+1.52,4);L.box(Kt.frame,.03,.34,3.2,x-.255,y+.62,4);
    const fl=[];for(let k=0;k<12;k++){const f=new THREE.Mesh(new THREE.ConeGeometry(.07,.26,6),new THREE.MeshBasicMaterial({color:k%2?0xff8a2a:0xffc04a,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));
      f.position.set(x-.28,y+.6,4-1.4+k*.255);world.add(f);fl.push(f);}
    let t=0;addTick(dt=>{t+=dt;fl.forEach((f,i)=>{const s=.75+.4*Math.abs(Math.sin(t*6+i*1.9));f.scale.set(1,s,1);f.position.y=y+.5+.13*s;});});gLight(x-1.4,y+.8,4,0xff9a4a,.5,8);}
  /* the great room: bronze round the openings to the wings, a bronze edge to the gallery with light under it */
  [-1,1].forEach(s=>{[-.5,4.5].forEach(z=>L.box(M.bronze,.28,4,.03,s*20,2,z+(z<2?.015:-.015)));L.box(M.bronze,.28,.03,5,s*20,3.985,2);});
  L.box(M.bronze,22,.34,.03,-9,6.15,-6.985);L.box(M.bronze,16,.34,.03,12,6.15,-6.985);L.box(M.cove,40,.02,.05,0,5.975,-7.2);
  /* black marble chimney breasts up both sides to the ceiling, a fire in each, a bronze mantel and bands */
  [-1,1].forEach(s=>{const xw=s*19.875,o=-s;estFireX(Kt,xw,-4,o,azP(-2.4)+.1,M.bmarble);
    L.box(M.bronze,.36,.07,3.5,xw+o*.88,1.42,-4);[U,U+3.2].forEach(y=>L.box(M.bronze,.03,.06,3.24,xw+o*.715,y,-4));});
  /* the medallion: brass and black marble rings round the turntable */
  [[4.45,4.55,M.brass,.011],[4.55,5.15,M.bmarble,.009],[5.15,5.25,M.brass,.011]].forEach(([r0,r1,m,y])=>{const r=new THREE.Mesh(new THREE.RingGeometry(r0,r1,144),m);r.rotation.x=-Math.PI/2;r.position.y=y;r.receiveShadow=true;world.add(r);});
  for(let k=0;k<8;k++){const a=k*Math.PI/4,r=k%2?.55:.95,g=new THREE.Mesh(new THREE.CircleGeometry(1,4),M.brass);g.rotation.set(-Math.PI/2,0,a);g.scale.set(r*.18,r,1);
    g.position.set(Math.sin(a)*(5.25+r),.011,Math.cos(a)*(5.25+r));world.add(g);}
  L.flush();Kt.flush();}
{const base=GARAGE_BUILD.azur;GARAGE_BUILD.azur=function(){const r=base.apply(this,arguments);try{azLuxe();}catch(e){console.warn('azur luxe',e);}return r;};}
