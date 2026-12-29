/* ---- Contact between two cars (v200): their outlines, not a 3.4 m circle, so cars a door's width apart no longer
   crash into thin air. The rival is a box at (rx,rz) heading ry; yours is pushed out by the shorter way and loses the
   speed it closed at. Used on circuits and, new, on the drag strip, where the two cars used to pass through each other. ---- */
function carBump(v,rx,rz,ry,rvx,rvz,dims){const s=Math.sin(ry),c=Math.cos(ry),dx=v.x-rx,dz=v.z-rz,lon=dx*s+dz*c,lat=dx*c-dz*s,q=v.yaw-ry,ca=Math.abs(Math.cos(q)),sa=Math.abs(Math.sin(q)),[L,W]=v.car.dims;
  const pl=(dims[0]+L*ca+W*sa)/2-Math.abs(lon),pw=(dims[1]+W*ca+L*sa)/2-Math.abs(lat);if(pl<=0||pw<=0)return false;
  const side=pw<pl,k=side?(lat<0?-1:1):(lon<0?-1:1),nx=(side?c:s)*k,nz=(side?-s:c)*k,p=side?pw:pl;v.x+=nx*p;v.z+=nz*p;
  const rel=(v.vx-rvx)*nx+(v.vz-rvz)*nz;if(rel<0){const f=v.fwd,l=v.left,h=Math.abs(nx*f[0]+nz*f[1])*L/2+Math.abs(nx*l[0]+nz*l[1])*W/2;
    impact(v,player.mesh,new THREE.Vector3(v.x-nx*h,(v.hy||0)+.5,v.z-nz*h),-rel);v.setVel(v.vx-rel*nx*1.1,v.vz-rel*nz*1.1);}
  return true;}
/* Your place, from distance covered to the metre. Two cars side by side used to swap places every frame, and each swap
   paid an overtake; now a place changes hands once a car is a metre clear. */
function racePlace(g,v){const {n,ds,pts,tan}=track,p=pts[g.idx],t=tan[g.idx],me=g.mine+((v.x-p.x)*t.x+(v.z-p.z)*t.z)/ds,h=1/ds;let pos=1;
  ai.forEach(r=>{const d=r.lap*n+r.s/ds-me;if(r.ahead==null)r.ahead=d>0;else if(d>h)r.ahead=true;else if(d<-h)r.ahead=false;if(r.ahead)pos++;r.catchUp=-d*ds>90;});return pos;}
