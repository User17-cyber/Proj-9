/* v194: coplanar panels. Many rooms put a detail exactly on another surface (the orange stripe under the
   pegboard, a sign on a wall, trim flush with a cabinet), and the two fight for the same depth: they
   flicker in broken stripes as the camera moves. After a room is built, every plane or box face lying
   within 2.5 mm of a different-looking face that points the same way and overlaps it is separated:
   the more compact of the two moves 4 mm out (a pegboard over a wall-long stripe, a sign on a wall),
   so the detail sits on the surface. A box caught on two opposite faces grows 8 mm on that axis
   instead. The car on the turntable is left alone. It runs again at 1.5 s and 4 s for parts that load late. */
let zfixTok=0;
/* flat faces of planes and boxes, in world space, read from each geometry's bounding box so shifted
   or rotated-in-place geometry (floors built with rotateX) is measured where it really is */
function zfixFaces(root,skip){
  const faces=[],pos=new THREE.Vector3(),quat=new THREE.Quaternion(),scl=new THREE.Vector3();
  root.updateMatrixWorld(true);
  const walk=o=>{if(o===skip||o.visible===false)return;
    const g=o.geometry,t=g&&g.type;
    if(o.isMesh&&!o.isInstancedMesh&&(t==='PlaneGeometry'||t==='BoxGeometry')&&!Array.isArray(o.material)){
      if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox,sz=bb.getSize(new THREE.Vector3()),ctr=bb.getCenter(new THREE.Vector3());
      o.matrixWorld.decompose(pos,quat,scl);
      const ax=[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)].map(v=>v.applyQuaternion(quat));
      const c0=ctr.clone().applyMatrix4(o.matrixWorld),h=[sz.x/2*Math.abs(scl.x),sz.y/2*Math.abs(scl.y),sz.z/2*Math.abs(scl.z)];
      const add=(i,sg,box)=>{const j=(i+1)%3,k=(i+2)%3;if(h[j]*h[k]*4<.004)return;const n=ax[i].clone().multiplyScalar(sg),c=c0.clone().addScaledVector(n,box?h[i]:0);
        faces.push({o,n,c,d:n.dot(c),u:ax[j],v:ax[k],uh:h[j],vh:h[k],i,sg,box});};
      if(t==='PlaneGeometry'){const i=[sz.x,sz.y,sz.z].findIndex(v=>v<1e-6),nr=g.attributes.normal;
        if(i>=0&&nr)add(i,Math.sign(nr.array[i])||1,false);}
      else{const P=g.parameters,a=[P.width,P.height,P.depth].sort((x,y)=>x-y),b=[sz.x,sz.y,sz.z].sort((x,y)=>x-y);
        if(a.every((v,n)=>Math.abs(v-b[n])<1e-4))for(let i=0;i<3;i++){add(i,1,true);add(i,-1,true);}}}
    for(const ch of o.children)walk(ch);};
  walk(root);return faces;
}
const zfixLook=x=>{const t=x.material;return t?(t.type+(t.color?t.color.getHexString():'')+(t.map?t.map.uuid:'')+(t.emissive?t.emissive.getHexString():'')+t.opacity):'';};
/* pairs of faces that would fight: same facing, within gap, overlapping, looking different */
function zfixPairs(faces,gap){
  const key=(f,dd)=>Math.round(f.n.x*50)+','+Math.round(f.n.y*50)+','+Math.round(f.n.z*50)+'|'+(Math.round(f.d*200)+dd);
  const B=new Map(),out=[],tmp=new THREE.Vector3();faces.forEach(f=>{const k=key(f,0);if(!B.has(k))B.set(k,[]);f.bi=B.get(k).push(f)-1;});
  faces.forEach(a=>{for(const dd of [0,1]){const list=B.get(key(a,dd));if(!list)continue;
    for(const b of list){if(b.o===a.o||(dd===0&&b.bi<=a.bi))continue;
      if(a.n.dot(b.n)<.999||Math.abs(b.d-a.d)>gap)continue;
      if(a.o.material===b.o.material||zfixLook(a.o)===zfixLook(b.o))continue;
      tmp.subVectors(b.c,a.c);const du=Math.abs(tmp.dot(a.u)),dv=Math.abs(tmp.dot(a.v));
      const bu=Math.abs(b.u.dot(a.u))*b.uh+Math.abs(b.v.dot(a.u))*b.vh,bv=Math.abs(b.u.dot(a.v))*b.uh+Math.abs(b.v.dot(a.v))*b.vh;
      const ou=Math.min(a.uh,du+bu)-Math.max(-a.uh,du-bu),ov=Math.min(a.vh,dv+bv)-Math.max(-a.vh,dv-bv);if(ou<=.005||ov<=.005)continue;
      out.push([a,b,ou*ov]);}}});
  return out;
}
function zfixRoom(root,skip){
  const pushes=new Map();
  zfixPairs(zfixFaces(root,skip),.0025).forEach(([a,b])=>{
    const ea=Math.max(a.uh,a.vh),eb=Math.max(b.uh,b.vh),mv=Math.abs(ea-eb)>.01?(ea<eb?a:b):(a.uh*a.vh<b.uh*b.vh?a:b);
    if(!pushes.has(mv.o))pushes.set(mv.o,new Map());pushes.get(mv.o).set(mv.i+':'+mv.sg,mv);});
  pushes.forEach((ps,o)=>{const move=new THREE.Vector3(),grow=new THREE.Vector3(1,1,1);
    for(const f of ps.values()){const opp=f.box&&ps.get(f.i+':'+(-f.sg));
      if(opp){if(f.sg>0)grow.setComponent(f.i,1+.008/Math.max(.01,f.c.distanceTo(opp.c)));}
      else move.addScaledVector(f.n,.004);}
    o.scale.multiply(grow);
    if(move.lengthSq()>0&&o.parent){const wp=o.getWorldPosition(new THREE.Vector3()).add(move);o.parent.worldToLocal(wp);o.position.copy(wp);}
    o.updateMatrixWorld(true);});
  return pushes.size;
}
{const sc=showcase;showcase=function(){const r=sc.apply(this,arguments),tok=++zfixTok;
  const run=()=>{if(tok!==zfixTok||state.screen!=='garage')return;try{zfixRoom(world,player&&player.mesh);}catch(e){console.warn('zfix',e);}};
  run();setTimeout(run,1500);setTimeout(run,4000);return r;};}
