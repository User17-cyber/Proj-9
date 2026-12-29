/* =====================================================================
   PROPERTIES: EVERYTHING STANDS SOMEWHERE THAT MAKES SENSE (v199)
   Before a plant or a stone is set down, the ground under it is looked up:
   it is put on that ground, stepped aside off a road, a path, a pool or a
   terrace, and left out where it would grow into a building. Potted trees
   stay under their ceilings. Vines and bamboo get real leaves.
   ===================================================================== */
const RHQ={at:null};
/* things that move (trains, boats, tumbleweeds) are no ground to stand on */
{const vr=vxRun;vxRun=function(g){g.userData.rhMove=1;return vr.apply(this,arguments);};}
/* every level or sloping face near the house, filed by the four-metre square it covers */
function rhSurvey(){const X=EXT_CAM[currentRoomId]||{c:[0,0,0],r:40},cx=X.c[0],cz=X.c[2],R=Math.max(180,X.r*2),C=4,N=Math.ceil(R*2/C),cell=new Map(),wide=[],a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),meshes=[];
  /* boats and balloons are built at the middle of the house and go to their places on the first tick */if(garageTick)try{garageTick(.001);}catch(e){}
  world.updateMatrixWorld(true);world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible||o.userData.scan||/Dodeca|Icosa|Sphere|Cone/.test(o.geometry.type)||o===player.mesh||rhIs(o,'decor')||rhIs(o,'pivots')||rhIs(o,'rhMove'))return;const M=[].concat(o.material)[0],p=o.geometry.attributes&&o.geometry.attributes.position;if(!M||!p||M.visible===false||p.count>260000||M.transparent&&M.opacity<.6||M.isMeshBasicMaterial&&M.transparent||M.isShaderMaterial)return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const s=o.geometry.boundingSphere;a.copy(s.center).applyMatrix4(o.matrixWorld);if(Math.hypot(a.x-cx,a.z-cz)-s.radius*o.matrixWorld.getMaxScaleOnAxis()>R)return;
    const d=rhDrawn(M.map),q=M.color,wet=!M.map&&M.isMeshStandardMaterial&&M.roughness<=.18&&q.b>q.r*1.15&&q.b>=q.g*.8&&M.metalness<.6,k=wet?'water':d?d[0]:/Plane/.test(o.geometry.type)&&M.roughness>=.9||M.vertexColors?'earth':M.roughness>.85&&(q.g>q.r*1.05&&q.g>q.b*1.2)?'lawn':'built',e=o.matrixWorld.elements,I=o.geometry.index,t=I?I.count:p.count,id=meshes.push({k,o})-1;
    const fetch=i=>I?I.getX(i):i;for(let i=0;i+2<t;i+=3){a.fromBufferAttribute(p,fetch(i)).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(p,fetch(i+1)).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(p,fetch(i+2)).applyMatrix4(o.matrixWorld);const D=(b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z);if(Math.abs(D)<1e-4)continue;
      const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x),z0=Math.min(a.z,b.z,c.z),z1=Math.max(a.z,b.z,c.z);if(x1<cx-R||x0>cx+R||z1<cz-R||z0>cz+R)continue;const f=[a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,D,id],i0=Math.max(0,Math.floor((x0-cx+R)/C)),i1=Math.min(N,Math.floor((x1-cx+R)/C)),j0=Math.max(0,Math.floor((z0-cz+R)/C)),j1=Math.min(N,Math.floor((z1-cz+R)/C));
      if((i1-i0+1)*(j1-j0+1)>60)wide.push(f);else for(let u=i0;u<=i1;u++)for(let v=j0;v<=j1;v++){const w=u*4096+v;(cell.get(w)||cell.set(w,[]).get(w)).push(f);}}});
  RHQ.at=(x,z)=>{const u=Math.floor((x-cx+R)/C),v=Math.floor((z-cz+R)/C),out=[];for(const L of [cell.get(u*4096+v)||[],wide])for(const f of L){const s=((x-f[0])*(f[8]-f[2])-(f[6]-f[0])*(z-f[2]))/f[9],t=((f[3]-f[0])*(z-f[2])-(x-f[0])*(f[5]-f[2]))/f[9];if(s<-1e-4||t<-1e-4||s+t>1.0001)continue;out.push({y:f[1]+s*(f[4]-f[1])+t*(f[7]-f[1]),k:meshes[f[10]].k});}return out.sort((p,q)=>q.y-p.y);};}
const RH_EARTH=/^(earth|lawn|dirt|sand|redsand|snow|rock|cliff|moon|gravel|pebble)$/,RH_ROAD=/^(asphalt|water|pooltile|deck|paving|cobble|pavement|flag|terracotta|polished|parquet|planks)$/;
/* street trees and yard trees may stand in paving */
const rhTown=()=>/^(service|container|grunge|tpl_loft|studio|sky|hyper|olympus|tpl_apt|tpl_pent)/.test(String(currentRoomId));
/* [ground height, what it is] in the open at a spot, or null under a roof */
function rhOpen(x,z,y,H){const S=RHQ.at(x,z),t=S[0];if(!t)return null;if(RH_EARTH.test(t.k)||t.y<=y+.9)return [t.y,t.k];const over=S.filter(s=>s.y>y+.9).pop(),g=S.find(s=>s.y<=y+.9);return over&&g&&over.y-g.y>H*1.05?[g.y,g.k]:null;}
/* L: [x,y,z,scale,yaw]; h: the plant's height at scale 1 */
function rhSettle(L,h,kind){if(!RHQ.at)return L;const b=RHB.bluff,X=EXT_CAM[currentRoomId]||{c:[0,0,0]},town=rhTown(),out=[];
  for(const t of L){let [x,y,z,s,yaw]=t,H=h*s;if(y>.6&&y<60){out.push(t);continue;}/* a roof garden or a planter: set out by hand */
    const bad=k=>/^(asphalt|water|pooltile|deck)$/.test(k)||!town&&H>1.6&&RH_ROAD.test(k);let g=rhOpen(x,z,y,H);
    if(!g||bad(g[1])){let q=null;for(let r=1.5;r<=9&&!q;r+=1.5)for(let i=0;i<8&&!q;i++){const a=i*Math.PI/4+Math.PI/2,x2=x+Math.cos(a)*r,z2=z+Math.sin(a)*r,g2=rhOpen(x2,z2,y,H);if(g2&&!bad(g2[1])){q=g2;x=x2;z=z2;}}if(!q)continue;g=q;}
    /* the crown needs air: not within a third of its height of a wall */
    if(H>2.4){const r=H*.3;let in0=0;for(let i=0;i<6;i++){const a=i*Math.PI/3;if(RHQ.at(x+Math.cos(a)*r,z+Math.sin(a)*r).some(q=>!RH_EARTH.test(q.k)&&!RH_ROAD.test(q.k)&&q.y>g[0]+1.6&&q.y<g[0]+H+6))in0++;}if(in0>1)continue;}
    /* below the terrace, nothing grows inside the rock or up into the view */
    if(g[0]<-3&&b&&z>b.z-1&&z<b.z+6.5)z=b.z+6.5+(i=>i-Math.floor(i))(Math.abs(x)*.37)*3;
    if(g[0]<-3&&b&&z>b.z&&z<b.z+70&&Math.abs(x-X.c[0])<48){const m=-g[0]-1.2;if(H>m)s*=m/H;if(m<2.4)continue;}
    out.push([x,g[0]-.03,z,s,yaw]);}return out;}
/* stones: on the ground and a little into it, never on a road, and not where the scanned bank already stands */
function rhStoneFoot(c,H){if(!RHQ.at)return c.y-H*.5;const S=RHQ.at(c.x,c.z),t=S.find(q=>q.y<c.y+Math.max(1.2,H))||null,b=RHB.bank;if(b&&c.y<-1&&c.z>b.z-3&&c.z<b.z+4.6)return null;if(S[0]&&!RH_EARTH.test(S[0].k)&&S[0].y>c.y+1.2)return null;if(!t)return c.y-H*.5;if(/^(asphalt|water|pooltile|deck|paving|pavement|cobble)$/.test(t.k)&&!(t.k==='water'&&H>.5))return null;return Math.abs(t.y-c.y)>6?null:t.y-H*.14;}

/* ---- leaves for what has no trunk: a vine over a pergola, the tops of bamboo ---- */
/* m: spheres of foliage [x,y,z,r]; vine: broad leaves, bamboo: long thin ones in sprays */
function rhLeaves(m,vine){const R=scRnd(m.length*31+7),P=[],I=[],C=[];let v=0;const d=new THREE.Vector3(),u=new THREE.Vector3(),w=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  m.forEach(([x,y,z,r])=>{const n=Math.round((vine?260:300)*Math.min(3,r*r+.3));for(let i=0;i<n;i++){const a=R()*6.283,e=Math.acos(2*R()-1),q=r*(.55+.5*R());let px=x+Math.sin(e)*Math.cos(a)*q,py=y+Math.cos(e)*q*(vine?.55:1),pz=z+Math.sin(e)*Math.sin(a)*q;const sh=.7+.6*R();
      if(vine){const L=.055+.045*R();d.set(Math.cos(a),-.5-R()*.6,Math.sin(a)).normalize();w.crossVectors(d,up).normalize();u.crossVectors(w,d);const pts=[[0,0],[.55,.25],[1,.1],[.7,.75],[.62,1.25],[0,1.75]],k=v;P.push(px,py,pz);C.push(sh,sh,sh*.8);v++;for(const s of [1,-1])for(let j=1;j<6;j++){if(s<0&&j===5)continue;const [f,g]=pts[j],bend=-f*f*.25;P.push(px+(w.x*f*s+d.x*g+u.x*bend)*L,py+(w.y*f*s+d.y*g+u.y*bend)*L,pz+(w.z*f*s+d.z*g+u.z*bend)*L);C.push(sh,sh,sh*.75);v++;}
        for(let j=1;j<5;j++)I.push(k,k+j,k+j+1);I.push(k,k+6,k+7,k,k+7,k+8,k,k+8,k+9,k,k+9,k+5);}
      else{for(let j=0;j<4;j++){const b=a+(j-1.5)*.45,L=.1+.08*R();d.set(Math.cos(b),-.55-R()*.7,Math.sin(b)).normalize();w.crossVectors(d,up).normalize().multiplyScalar(.009);P.push(px,py,pz,px+d.x*L*.35+w.x,py+d.y*L*.35+w.y,pz+d.z*L*.35+w.z,px+d.x*L*.35-w.x,py+d.y*L*.35-w.y,pz+d.z*L*.35-w.z,px+d.x*L,py+d.y*L-.01,pz+d.z*L);for(let q2=0;q2<4;q2++)C.push(sh,sh,sh*.7);I.push(v,v+1,v+2,v+1,v+3,v+2);v+=4;}}}});
  if(!v)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(v>65535?new THREE.Uint32BufferAttribute(I,1):I);g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++){d.fromBufferAttribute(N,i);if(d.y<0)d.negate();d.y+=.4;d.normalize();N.setXYZ(i,d.x,d.y,d.z);}
  const M=new THREE.MeshStandardMaterial({color:vine?0x4a6a2a:0x6a8a3a,roughness:.62,side:THREE.DoubleSide,vertexColors:true});M.name='scan';M.userData.rhNo=true;M.onBeforeCompile=piBothSides;M.customProgramCacheKey=()=>'scan-leaf-c';const o=new THREE.Mesh(g,M);o.castShadow=true;o.userData.scan=true;o.name='leaves';world.add(o);}

/* ---- trees drawn piece by piece: stacks of cones are conifers, rings of flat blades on a pole are palms ---- */
function rhOdds(far,X){const b=new THREE.Box3(),p=new THREE.Vector3(),up=new THREE.Vector3(),cones=[],blades=[],poles=[];
  world.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible||Array.isArray(o.material)||!o.material.isMeshStandardMaterial||rhIs(o,'decor')||rhIs(o,'pivots')||rhIs(o,'rhMove'))return;const c=o.material.color,t=o.geometry.type,G=o.geometry.parameters||{},gr=c.g>c.r*1.3&&c.g>c.b*1.1,wh=Math.min(c.r,c.g,c.b)>.55;
    if(t==='ConeGeometry'&&!o.material.map&&(gr||wh)&&G.radius>.5&&G.radius<9){up.set(0,1,0).transformDirection(o.matrixWorld);if(up.y<.99)return;b.setFromObject(o);p.setFromMatrixPosition(o.matrixWorld);let h=cones.find(q=>Math.hypot(q.x-p.x,q.z-p.z)<.15);if(!h)cones.push(h={x:p.x,z:p.z,t:-1e9,b:1e9,o:[],g:0,w:0});h.t=Math.max(h.t,b.max.y);h.b=Math.min(h.b,b.min.y);h.o.push(o);if(gr)h.g++;else h.w++;}
    else if(t==='PlaneGeometry'&&gr&&G.height>2.5&&G.width>.3&&G.width<1.4&&o.material.side===THREE.DoubleSide){p.setFromMatrixPosition(o.matrixWorld);let h=blades.find(q=>Math.abs(q.y-p.y)<.05&&Math.hypot(q.x/q.o.length-p.x,q.z/q.o.length-p.z)<G.height);if(!h)blades.push(h={x:0,z:0,y:p.y,o:[]});h.x+=p.x;h.z+=p.z;h.o.push(o);}
    else if(/Cylinder|Tube/.test(t)&&!wh){b.setFromObject(o);if(b.max.y-b.min.y>.8&&b.max.x-b.min.x<2.4)poles.push({o,b:b.clone()});}});
  const pole=(x,z,top)=>poles.filter(q=>Math.hypot((q.b.min.x+q.b.max.x)/2-x,(q.b.min.z+q.b.max.z)/2-z)<.9&&q.b.min.y<top);
  const P={pine:[],snowpine:[]},put=q=>{q.o.visible=false;return q.b.min.y;};
  cones.forEach((h,i)=>{if(!h.g||h.t-h.b<2)return;h.o.forEach(o=>o.visible=false);if(Math.hypot(h.x-X.c[0],h.z-X.c[2])>far)return;const y=Math.min(h.b,...pole(h.x,h.z,h.b+.5).map(put)),k=h.w?'snowpine':'pine';P[k].push([h.x,y,h.z,(h.t-y)/RH_KIND[k].h,i*2.4]);});
  for(const k in P)rhPlant(k,rhSettle(P[k],RH_KIND[k].h));
  const L=[];blades.forEach(h=>{const n=h.o.length,x=h.x/n,z=h.z/n,T=n>5?pole(x,z,h.y-2):[];if(!T.length)return;h.o.forEach(o=>o.visible=false);L.push([x,z,Math.min(...T.map(put)),0]);L[L.length-1][3]=h.y-L[L.length-1][2]+.2;});if(L.length){const on=RH.on;RH.on=true;try{tplPalms(L);}finally{RH.on=on;}}}

/* what moves out where the photo now is: sails and rotors whose towers were put away, trains, tractors and herds on fields that aren't drawn.
   Birds, balloons and planes stay up, and boats stay where there is water for them */
function rhMovers(cfg){const o=cfg.o;if(!cfg.p||o.keep==='all'||!garageTick)return;const X=EXT_CAM[currentRoomId]||{c:[0,0,0],r:40},r0=Math.max(55,X.r*1.25)*.9,b=new THREE.Box3(),M=world.children.filter(g=>g.userData.rhMove&&g.visible),at=M.map(g=>g.position.clone());
  try{garageTick(.4);}catch(e){}M.forEach((g,i)=>{b.setFromObject(g);if(b.isEmpty())return;const near=Math.hypot(Math.max(b.min.x-X.c[0],X.c[0]-b.max.x,0),Math.max(b.min.z-X.c[2],X.c[2]-b.max.z,0));if(near<r0)return;const goes=g.position.distanceTo(at[i])>.02;if(!goes||b.min.y<8&&o.keep!=='water')g.visible=false;});}
