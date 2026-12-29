/* =====================================================================
   CAR SURFACES (v187). Models are converted with the paint and glass at
   full source detail and their normals baked from that full surface with
   crisp creases (converter --crease, header flag nt): thinning a body,
   however its normals were made, crumpled the panels like shrink-wrap in
   the clear coat. Parts without baked normals (thinned trim, wheels, and
   the few cars whose source is not to hand) get the same treatment here
   from their own faces: auto-smooth within 40 degrees, a vertex on a
   sharper edge split so both sides stay crisp, then the normal field
   lightly smoothed within 12-20 degrees.
   ===================================================================== */
function cnTopo(g){const P=g.attributes.position.array,I=g.index.array,n=P.length/3,canon=new Int32Array(n),seen=new Map();
  for(let i=0;i<n;i++){const k=(Math.round(P[i*3]*4e3)+32768)*4294967296+(Math.round(P[i*3+1]*4e3)+32768)*65536+(Math.round(P[i*3+2]*4e3)+32768);let c=seen.get(k);if(c===undefined){c=seen.size;seen.set(k,c);}canon[i]=c;}
  const C=seen.size,cnt=new Int32Array(C+1);for(let t=0;t<I.length;t++)cnt[canon[I[t]]+1]++;for(let c=0;c<C;c++)cnt[c+1]+=cnt[c];
  const at=cnt.slice(0,C),list=new Int32Array(I.length);for(let t=0;t<I.length;t++)list[at[canon[I[t]]]++]=t;   // corners grouped by position
  return {canon,cnt,list};}
/* angle-weighted normals, averaged only across faces within 45 degrees of the vertex's own stored normal */
function cnRebuild(g,T){const P=g.attributes.position.array,N=g.attributes.normal.array,I=g.index.array,n=P.length/3,F=new Float32Array(I.length),A=new Float32Array(I.length);
  const ang=(ax,ay,az,bx,by,bz)=>{const la=Math.hypot(ax,ay,az),lb=Math.hypot(bx,by,bz);if(!la||!lb)return 0;return Math.acos(Math.max(-1,Math.min(1,(ax*bx+ay*by+az*bz)/(la*lb))));};
  for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
    let fx=uy*vz-uz*vy,fy=uz*vx-ux*vz,fz=ux*vy-uy*vx;const l=Math.hypot(fx,fy,fz);if(!l)continue;
    if(fx*(N[a]+N[b]+N[c])+fy*(N[a+1]+N[b+1]+N[c+1])+fz*(N[a+2]+N[b+2]+N[c+2])<0){fx=-fx;fy=-fy;fz=-fz;}
    F[t]=fx/l;F[t+1]=fy/l;F[t+2]=fz/l;
    A[t]=ang(ux,uy,uz,vx,vy,vz);A[t+1]=ang(P[a]-P[b],P[a+1]-P[b+1],P[a+2]-P[b+2],P[c]-P[b],P[c+1]-P[b+1],P[c+2]-P[b+2]);A[t+2]=Math.PI-A[t]-A[t+1];}
  const out=new Float32Array(N.length),cs=Math.cos(Math.PI/4);
  for(let i=0;i<n;i++){const rx=N[i*3],ry=N[i*3+1],rz=N[i*3+2],rl=Math.hypot(rx,ry,rz)||1,c=T.canon[i];let sx=0,sy=0,sz=0;
    for(let j=T.cnt[c];j<T.cnt[c+1];j++){const k=T.list[j],t=k-k%3,w=A[k];if(!w)continue;const fx=F[t],fy=F[t+1],fz=F[t+2];if((fx*rx+fy*ry+fz*rz)/rl>=cs){sx+=fx*w;sy+=fy*w;sz+=fz*w;}}
    const l=Math.hypot(sx,sy,sz);if(l>0){out[i*3]=sx/l;out[i*3+1]=sy/l;out[i*3+2]=sz/l;}else{out[i*3]=rx/rl;out[i*3+1]=ry/rl;out[i*3+2]=rz/rl;}}
  N.set(out);}
/* Laplacian smoothing of the normal field: each normal moves toward the mean of its neighbours that lie within `deg` of it */
function cnDenoise(g,T,deg,iters,lam){const N=g.attributes.normal.array,I=g.index.array,n=N.length/3,cs=Math.cos(deg*Math.PI/180);let cur=Float32Array.from(N);
  for(let it=0;it<iters;it++){const nx=new Float32Array(cur.length);
    for(let i=0;i<n;i++){const x=cur[i*3],y=cur[i*3+1],z=cur[i*3+2],c=T.canon[i];let sx=0,sy=0,sz=0,m=0;
      for(let j=T.cnt[c];j<T.cnt[c+1];j++){const k=T.list[j],t=k-k%3;for(let q=0;q<3;q++){const v=I[t+q];if(v===i)continue;const vx=cur[v*3],vy=cur[v*3+1],vz=cur[v*3+2];if(vx*x+vy*y+vz*z>=cs){sx+=vx;sy+=vy;sz+=vz;m++;}}}
      let ox=x,oy=y,oz=z;if(m){ox+=lam*(sx/m-x);oy+=lam*(sy/m-y);oz+=lam*(sz/m-z);}const l=Math.hypot(ox,oy,oz)||1;nx[i*3]=ox/l;nx[i*3+1]=oy/l;nx[i*3+2]=oz/l;}
    cur=nx;}
  N.set(cur);g.attributes.normal.needsUpdate=true;}
/* Auto-smooth from the shape itself (v187). The stored normals of several source models are wrong - smoothed
   across door gaps and body lines, or bent by the thinning - and that is what crumpled the doors and made bodies
   look shrink-wrapped. Every corner now takes the faces round its point that lie within `deg` of its own face,
   weighted by corner angle; a vertex whose corners disagree sits on a crease and is split so each side keeps a
   crisp edge. Corners within 6 degrees of each other share one normal, so curved panels stay seamless. */
function cnCrease(g,T,deg){const P=g.attributes.position.array,N=g.attributes.normal.array,UV=g.attributes.uv&&g.attributes.uv.array,I=g.index.array,nT=I.length,n=P.length/3,F=new Float32Array(nT),A=new Float32Array(nT);
  const ang=(ax,ay,az,bx,by,bz)=>{const la=Math.hypot(ax,ay,az),lb=Math.hypot(bx,by,bz);if(!la||!lb)return 0;return Math.acos(Math.max(-1,Math.min(1,(ax*bx+ay*by+az*bz)/(la*lb))));};
  for(let t=0;t<nT;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
    let fx=uy*vz-uz*vy,fy=uz*vx-ux*vz,fz=ux*vy-uy*vx;const l=Math.hypot(fx,fy,fz);if(!l)continue;
    if(fx*(N[a]+N[b]+N[c])+fy*(N[a+1]+N[b+1]+N[c+1])+fz*(N[a+2]+N[b+2]+N[c+2])<0){fx=-fx;fy=-fy;fz=-fz;}   // stored normals only say which side is out
    F[t]=fx/l;F[t+1]=fy/l;F[t+2]=fz/l;
    A[t]=ang(ux,uy,uz,vx,vy,vz);A[t+1]=ang(P[a]-P[b],P[a+1]-P[b+1],P[a+2]-P[b+2],P[c]-P[b],P[c+1]-P[b+1],P[c+2]-P[b+2]);A[t+2]=Math.max(0,Math.PI-A[t]-A[t+1]);}
  const cs=Math.cos(deg*Math.PI/180),CN=new Float32Array(nT*3);
  for(let k=0;k<nT;k++){const t=k-k%3,fx=F[t],fy=F[t+1],fz=F[t+2],c=T.canon[I[k]];let sx=0,sy=0,sz=0;
    if(fx||fy||fz)for(let j=T.cnt[c];j<T.cnt[c+1];j++){const q=T.list[j],u=q-q%3,w=A[q];if(!w)continue;if(F[u]*fx+F[u+1]*fy+F[u+2]*fz>=cs){sx+=F[u]*w;sy+=F[u+1]*w;sz+=F[u+2]*w;}}
    let l=Math.hypot(sx,sy,sz);if(!l){const v=I[k]*3;sx=N[v];sy=N[v+1];sz=N[v+2];l=Math.hypot(sx,sy,sz)||1;}CN[k*3]=sx/l;CN[k*3+1]=sy/l;CN[k*3+2]=sz/l;}
  /* group each vertex's corners by normal; the first group keeps the vertex, others get copies */
  const cnt=new Int32Array(n+1);for(let k=0;k<nT;k++)cnt[I[k]+1]++;for(let i=0;i<n;i++)cnt[i+1]+=cnt[i];const at=cnt.slice(0,n),lst=new Int32Array(nT);for(let k=0;k<nT;k++)lst[at[I[k]]++]=k;
  const mc=Math.cos(6*Math.PI/180),newI=new Uint32Array(nT),src=[],nrm=[];let extra=0;const vN=new Float32Array(n*3);
  for(let i=0;i<n;i++){const gs=[];for(let j=cnt[i];j<cnt[i+1];j++){const k=lst[j],x=CN[k*3],y=CN[k*3+1],z=CN[k*3+2];let G=null;
      for(const h of gs){if(h.x*x+h.y*y+h.z*z>=mc){G=h;break;}}if(!G){G={x,y,z,sx:0,sy:0,sz:0,ks:[]};gs.push(G);}G.sx+=x;G.sy+=y;G.sz+=z;G.ks.push(k);}
    gs.forEach((G,gi)=>{const l=Math.hypot(G.sx,G.sy,G.sz)||1,v=gi===0?i:n+extra++;if(gi>0){src.push(i);nrm.push(G.sx/l,G.sy/l,G.sz/l);}else{vN[i*3]=G.sx/l;vN[i*3+1]=G.sy/l;vN[i*3+2]=G.sz/l;}G.ks.forEach(k=>newI[k]=v);});
    if(!gs.length){vN[i*3]=N[i*3];vN[i*3+1]=N[i*3+1];vN[i*3+2]=N[i*3+2];}}
  const m=n+extra,pos=new Float32Array(m*3),nor=new Float32Array(m*3),uv=UV?new Float32Array(m*2):null;pos.set(P);nor.set(vN);if(uv)uv.set(UV);
  for(let e=0;e<extra;e++){const s=src[e],d=n+e;pos[d*3]=P[s*3];pos[d*3+1]=P[s*3+1];pos[d*3+2]=P[s*3+2];nor[d*3]=nrm[e*3];nor[d*3+1]=nrm[e*3+1];nor[d*3+2]=nrm[e*3+2];if(uv){uv[d*2]=UV[s*2];uv[d*2+1]=UV[s*2+1];}}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(uv)g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setIndex(new THREE.BufferAttribute(m>65535?newI:Uint16Array.from(newI),1));return extra;}
const CN_SURF=new Set(['paint','glass','trim','carbon','coloured','clearglass','chrome','base','light','plate','grille','redglass','orangeglass']);
function carNormals(p){const g=p.geo;if(!g||!g.index||p.nt)return;   // nt: baked by the converter from the full-detail body
  cnCrease(g,cnTopo(g),40);
  if(CN_SURF.has(p.key))cnDenoise(g,cnTopo(g),p.n16?12:20,2,.5);}

/* ---- HD models: the downloadable build lists them in HD_FILES; each loads when its car is first shown ---- */
const HD_FILES=window.SGP_HD_FILES||{},HD_STATE={};
function hdModelId(car,withLights){const base=car.model,v=car.variant?'|'+car.variant:'';
  if(withLights!==false&&HD_FILES[base]){if(MODELS['hd:'+base])return 'hd:'+base+v;hdFetch(base);}
  return base+v;}
function hdFetch(id){if(HD_STATE[id])return;HD_STATE[id]='loading';
  loadScript(HD_FILES[id],180000).then(()=>{HD_STATE[id]='ready';if(MODEL_FLIP[id])MODEL_FLIP['hd:'+id]=true;
    if(window.sgpOpen&&state.screen==='garage'){const c=CARS[state.carIdx];if(c&&c.model===id)showcase();}}).catch(()=>{HD_STATE[id]='failed';});}
{const lm=loadModel;loadModel=function(id){const s=String(id),fresh=s.indexOf('|')<0&&!MODEL_CACHE[s],h=lm(id);
  if(fresh&&MODEL_CACHE[s]&&MODELS[s]&&MODELS[s].data)MODELS[s].data='';   // decoded once and cached: free the base64 text (full-detail models run to 12 MB each)
  return h;};}

/* ---- Cinematic paint: a tighter base coat and clear coat; the flake itself is in rx_paint.js ---- */
{const mt=mats;mats=function(hex){const pm=mt(hex);if(state.gfx==='cinematic'){pm.roughness=.26;pm.clearcoatRoughness=.015;pm.envMapIntensity=1.2;hdFlakes(pm);}return pm;};}
