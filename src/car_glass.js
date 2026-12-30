/* =====================================================================
   CAR GLASS (v204). The windows were near-black metal, because most models
   are empty painted shells. Now:
   - glass is a thin clear sheet: the light it reflects is added in full, by
     angle (about 8% face on, nearly all at a glance, as two real surfaces
     do), and what lies behind shows through a light grey-green tint. Lamp
     lenses are the same sheet, clearer;
   - the inside of the bodywork is dark trim, never body colour. Each model
     is measured once: a point well inside the car's own outline is cabin,
     and so is the back of any outer panel;
   - models without an interior get one, fitted to their own screen, belt
     line and roof: seats, dash, wheel, door cards and a rear shelf.
   Cosmetic tints, sun strips and cracked glass all still apply.
   ===================================================================== */
const GLZ={T:{clear:.8,tint:.42,privacy:.13,bronze:.5,blue:.5,green:.5,iridium:.28,goldm:.22},
  /* models with seats of their own; the rest are fitted out. rear: also a back seat */
  own:new Set(['mini68','m3e46','quattro','m3e30','amggt','p930','f550','testarossa','sl300','huracansto','reventon','r8','murcielago','jesko','fordgt','gemera','chiron','miura','gt40']),rear:new Set(['civic','gle63','urus']),
  dark:new Set(['miura','gt40']),   // no lamp behind their nose glass: keep it smoked
  red:new Set(['m3e46','amggt','f550']),   // tail lamps modelled as plain glass
  recut:{centenario:'base'},        // windows filed under another part
  /* models whose panes have an inner and an outer face; the rest have one sheet standing for both */
  twin:new Set(['gle63','gallardo','fordgt','svj','carreragt','countach','revuelto','huracansto','reventon','p1gtr','gemera','chiron','veneno']),
  rig:{value:0},at:{value:new THREE.Vector3()},mat:null};
const glTri=(g,f)=>{const P=g.attributes.position.array,I=g.index&&g.index.array,n=I?I.length:P.length/3;for(let t=0;t<n;t+=3)f(I?I[t]:t,I?I[t+1]:t+1,I?I[t+2]:t+2,P,t);};

/* the car's outline: half width by height and length, and roof height by width and length, in 5 cm cells */
function glHull(parts){const S=.05,NZ=120,NY=48,NX=48,hw=new Float32Array(NZ*NY),top=new Float32Array(NZ*NX),cz=z=>Math.max(0,Math.min(NZ-1,Math.floor(z/S)+60)),cy=y=>Math.max(0,Math.min(NY-1,Math.floor(y/S))),cx=x=>Math.min(NX-1,Math.floor(Math.abs(x)/S));
  const put=(x,y,z)=>{const a=cz(z)*NY+cy(y),b=cz(z)*NX+cx(x);x=Math.abs(x);if(x>hw[a])hw[a]=x;if(y>top[b])top[b]=y;};
  parts.forEach(p=>glTri(p.geo,(a,b,c,P)=>{a*=3;b*=3;c*=3;const l=Math.max(Math.hypot(P[a]-P[b],P[a+1]-P[b+1],P[a+2]-P[b+2]),Math.hypot(P[c]-P[b],P[c+1]-P[b+1],P[c+2]-P[b+2]),Math.hypot(P[a]-P[c],P[a+1]-P[c+1],P[a+2]-P[c+2])),n=Math.min(40,Math.ceil(l/.045));
    for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v;put(P[a]*u+P[b]*v+P[c]*w,P[a+1]*u+P[b+1]*v+P[c+1]*w,P[a+2]*u+P[b+2]*v+P[c+2]*w);}}));
  /* mirrors and handles stick out for a few cells only: shave anything shorter than 45 cm */
  const R=4,er=new Float32Array(hw.length),op=new Float32Array(hw.length);
  for(let y=0;y<NY;y++){for(let z=0;z<NZ;z++){let m=9;for(let k=-R;k<=R;k++)m=Math.min(m,hw[Math.max(0,Math.min(NZ-1,z+k))*NY+y]);er[z*NY+y]=m;}for(let z=0;z<NZ;z++){let m=0;for(let k=-R;k<=R;k++)m=Math.max(m,er[Math.max(0,Math.min(NZ-1,z+k))*NY+y]);op[z*NY+y]=m;}}
  return {hw:(y,z)=>op[cz(z)*NY+cy(y)],top:(x,z)=>top[cz(z)*NX+cx(x)]};}

/* where the windscreen, side glass and roof are */
function glFit(parts,H,L){const F={wy0:9,wy1:-9,wz:-9,hz:-9,z0:9,z1:-9,belt:9,x:0},W=[],V=[];
  parts.forEach(p=>{if(p.key!=='glass')return;glTri(p.geo,(a,b,c,P)=>{a*=3;b*=3;c*=3;if(Math.max(P[a+1],P[b+1],P[c+1])<H*.62||Math.abs(P[a+2])>L*.4)return;
    const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz);if(!l)return;nx/=l;ny/=l;nz/=l;
    if(Math.abs(nx)<.55&&nz*Math.sign(ny)>.2&&Math.abs(ny)>.25&&Math.abs(P[a])<.6)[a,b,c].forEach(i=>W.push([P[i+1],P[i+2]]));else if(Math.abs(nx)>.6)[a,b,c].forEach(i=>V.push([P[i+1],P[i+2],Math.abs(P[i])]));});});
  W.forEach(q=>{if(q[1]<0||q[1]>1.5)return;F.wy0=Math.min(F.wy0,q[0]);F.wy1=Math.max(F.wy1,q[0]);F.wz=Math.max(F.wz,q[1]);});W.forEach(q=>{if(q[0]>F.wy1-.05)F.hz=Math.max(F.hz,q[1]);});
  V.forEach(q=>{F.z0=Math.min(F.z0,q[1]);F.z1=Math.max(F.z1,q[1]);F.x=Math.max(F.x,q[2]);if(Math.abs(q[1])<.35)F.belt=Math.min(F.belt,q[0]);});
  if(F.wz<0)return null;if(F.belt>2)F.belt=F.wy0+.03;if(F.z0>0)F.z0=-.7;return F;}

/* some models file bits of the cabin under a wheel, and they swung round as it turned: any piece that reaches past the tyre goes back on the body */
function glLoose(h){const add=[];h.parts.forEach(p=>{const v=h.pivots&&h.pivots[p.group];if(!v||p.key==='caliper')return;const P=p.geo.attributes.position.array,n=P.length/3,far=i=>Math.hypot(P[i*3+1],P[i*3+2])>.47;let any=false;for(let i=0;i<n&&!any;i++)any=far(i);if(!any)return;
    const up=new Int32Array(n),at=new Map(),root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;};for(let i=0;i<n;i++){const k=Math.round(P[i*3]*2e3)+'_'+Math.round(P[i*3+1]*2e3)+'_'+Math.round(P[i*3+2]*2e3);if(at.has(k))up[i]=at.get(k);else{at.set(k,i);up[i]=i;}}
    glTri(p.geo,(a,b,c)=>{a=root(a);b=root(b);up[b]=a;up[root(c)]=a;});const out=new Set();for(let i=0;i<n;i++)if(far(i))out.add(root(i));
    const keep=[],cut=[];glTri(p.geo,(a,b,c)=>{(out.has(root(a))?cut:keep).push(a,b,c);});if(!cut.length)return;
    const g=new THREE.BufferGeometry();['position','normal','uv'].forEach(k=>{const t=p.geo.attributes[k];if(!t)return;const s=t.itemSize,o=new Float32Array(cut.length*s);cut.forEach((i,j)=>{for(let q=0;q<s;q++)o[j*s+q]=t.array[i*s+q]+(k==='position'?v[q]:0);});g.setAttribute(k,new THREE.BufferAttribute(o,s));});
    p.geo.setIndex(keep);add.push({key:p.key==='chrome'?'chrome':'trim',group:'body',geo:g});});h.parts=h.parts.filter(p=>p.geo.index===null||p.geo.index.count).concat(add);}

/* measure a model once: mark what is cabin, and pull out windows filed under another part */
function glPrep(id,h){const s=String(id).replace('hd:','').split('|')[0];if(h.gl)return h;h.gl={};glLoose(h);const B=h.parts.filter(p=>p.group==='body'),hi=B.reduce((m,p)=>{if(p.key==='paint'){p.geo.computeBoundingBox();m=Math.max(m,p.geo.boundingBox.max.y);}return m;},0)||1.2,ln=B.reduce((m,p)=>{p.geo.computeBoundingBox();return Math.max(m,p.geo.boundingBox.max.z);},0)*2;
  const O=glHull(B.filter(p=>['paint','coloured','carbon','base','trim','glass','clearglass'].includes(p.key))),inside=(x,y,z,m)=>Math.abs(x)<O.hw(y,z)-m&&y<O.top(x,z)-m;
  if(GLZ.recut[s])B.filter(p=>p.key===GLZ.recut[s]).forEach(p=>{const keep=[],cut=[];glTri(p.geo,(a,b,c,P)=>{const ok=[a,b,c].every(i=>{const x=P[i*3],y=P[i*3+1],z=P[i*3+2];return y>hi*.64&&z>-.75&&z<1.5&&!inside(x,y,z,.06);});(ok?cut:keep).push(a,b,c);});
    if(cut.length){const g=new THREE.BufferGeometry();for(const k in p.geo.attributes)g.setAttribute(k,p.geo.attributes[k]);g.setIndex(cut);p.geo.setIndex(keep);const q=Object.assign({},p,{key:'glass',geo:g});h.parts.push(q);B.push(q);}});
  const F=h.gl.fit=glFit(B,hi,ln);
  B.forEach(p=>{const gl=p.key==='glass';if(!gl&&!['paint','coloured'].includes(p.key))return;const P=p.geo.attributes.position.array,N=p.geo.attributes.normal.array,n=P.length/3,A=new Uint8Array(n*4);
    for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(gl){if(GLZ.red.has(s)&&z<-ln*.41)A[i*4]=180;else if(F&&(y<F.wy0-.1||z>F.wz+.06))A[i*4]=GLZ.dark.has(s)?255:120;if(GLZ.twin.has(s))A[i*4+1]=255;}   // x: a lamp or nose glass
      else{/* some panels are stored facing the wrong way: which side is out is read off the car's middle, not trusted */
        if(!F||z>F.wz+.05||z<F.z0-.5)continue;const zc=Math.max(-ln*.3,Math.min(ln*.3,z)),d=N[i*3]*x+N[i*3+1]*(y-hi*.42)+N[i*3+2]*(z-zc),l=Math.hypot(x,y-hi*.42,z-zc)||1;const ax=Math.abs(x),up=y>F.belt-.12&&ax<F.x+.03&&z>F.z0-.15;if(d>.12*l&&(up||(y>(ax<F.x-.1?.12:.34)&&z>F.z0-.3)))A[i*4+1]=255;else if(up&&d<-.12*l)A[i*4+2]=255;
        if(y>.2&&Math.abs(x)<F.x-.03&&inside(x,y,z,.07)&&Math.abs(x)<Math.min(O.hw(y,z-.12),O.hw(y,z+.12)))A[i*4]=255;}}
    p.geo.setAttribute('glI',new THREE.BufferAttribute(A,4,true));});
  if(F&&!GLZ.own.has(s))h.gl.cabin=glCabin(F,O,GLZ.rear.has(s));return h;}
{const lm=loadModel;loadModel=function(id){const h=lm.apply(this,arguments);if(h&&h.parts&&!h.gl)try{glPrep(id,h);}catch(e){console.warn('car glass',id,e);h.gl={};}return h;};}

/* ---- the cabin: one mesh, colours in its vertices ---- */
function glCabin(F,O,rear){const pos=[],nor=[],col=[],v=new THREE.Vector3(),C={trim:[.012,.0125,.014],hide:[.03,.031,.034],lite:[.07,.072,.078],metal:[.2,.2,.21]},M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
  const add=(g,c,x,y,z,rx=0,ry=0,rz=0)=>{if(g.index)g=g.toNonIndexed();g.applyMatrix4(M.compose(v.set(x,y,z).clone(),q.setFromEuler(e.set(rx,ry,rz)),new THREE.Vector3(1,1,1)));pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)col.push(...C[c]);};
  /* a padded block: a box whose corners are rounded off */
  const pad=(w,h,d,r=.04)=>{const g=new THREE.BoxGeometry(w,h,d,4,4,4),P=g.attributes.position,N=g.attributes.normal,a=[w/2-r,h/2-r,d/2-r];for(let i=0;i<P.count;i++){const p=[P.getX(i),P.getY(i),P.getZ(i)],k=p.map((t,j)=>Math.max(-a[j],Math.min(a[j],t))),o=p.map((t,j)=>t-k[j]),l=Math.hypot(...o);if(l>1e-6){P.setXYZ(i,k[0]+o[0]/l*r,k[1]+o[1]/l*r,k[2]+o[2]/l*r);N.setXYZ(i,o[0]/l,o[1]/l,o[2]/l);}}return g;};
  const R=F.wy1,zh=Math.max(F.hz-.62,-.75),zb=rear?F.z0+.12:Math.max(F.z0+.05,zh-.42),yd=F.wy0-.035,xs=[],fl=.2,wid=(y,z)=>Math.max(.3,Math.min(F.x+.04,O.hw(y,z)||F.x)-.075);
  /* the tub: door cards to the belt line, floor, footwell and rear wall */
  const quad=(a,b,c,d,k)=>{const n=new THREE.Vector3().subVectors(b,a).cross(new THREE.Vector3().subVectors(d,a)).normalize();[a,b,c,a,c,d].forEach(p=>{pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(...C[k]);});},p3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const N=14,zf=F.wz-.1,Z=i=>zb+(zf-zb)*i/N,yb=z=>{const t=Math.max(0,Math.min(1,(z-F.hz+.2)/Math.max(.2,zf-F.hz+.2)));return (F.belt-.02)*(1-t)+(yd-.02)*t;};
  for(let i=0;i<N;i++){const a=Z(i),b=Z(i+1);for(const s of [1,-1]){const A=wid(yb(a),a)*s,Bx=wid(yb(b),b)*s,A2=Math.abs(A)*.93*s,B2=Math.abs(Bx)*.93*s,ma=yb(a)-.13,mb=yb(b)-.13;
      const f=(p,r,t,u,k)=>s>0?quad(p,r,t,u,k):quad(u,t,r,p,k);f(p3(A,yb(a),a),p3(A2,ma,a),p3(B2,mb,b),p3(Bx,yb(b),b),'hide');f(p3(A2,ma,a),p3(A2,fl,a),p3(B2,fl,b),p3(B2,mb,b),'trim');}
    const w0=wid(yb(a),a),w1=wid(yb(b),b);quad(p3(-w0,fl,a),p3(-w1,fl,b),p3(w1,fl,b),p3(w0,fl,a),'trim');}
  const wr=wid(yb(zb),zb);quad(p3(-wr,fl,zb),p3(wr,fl,zb),p3(wr,F.belt+(rear?-.02:.06),zb),p3(-wr,F.belt+(rear?-.02:.06),zb),'trim');
  {const z0=Math.max(F.z0-.35,-1.9),w0=wid(F.belt,z0+.1)*.95;quad(p3(-wr,F.belt-.03,zb+.01),p3(wr,F.belt-.03,zb+.01),p3(w0,F.belt-.03,z0),p3(-w0,F.belt-.03,z0),'trim');}   // rear shelf
  /* the dash: a top that runs to the screen, a rolled edge, a face and a binnacle ahead of the driver */
  const df=Math.max(zh+.74,F.hz-.12),wd=wid(yd,Math.min(zf,df+.1)),wf=wid(yd,zf)*.9,P=[[zf,yd-.02],[df+.1,yd],[df+.03,yd-.02],[df,yd-.07],[df+.05,yd-.2],[df+.16,yd-.36]];
  for(let i=0;i<P.length-1;i++){const w0=i?wd:wf,w1=wd;quad(p3(-w0,P[i][1],P[i][0]),p3(w0,P[i][1],P[i][0]),p3(w1,P[i+1][1],P[i+1][0]),p3(-w1,P[i+1][1],P[i+1][0]),i===3?'hide':'trim');}
  const sx=Math.min(.4,wd*.52);add(pad(.36,.075,.17,.035),'trim',sx,yd+.012,df+.085);add(pad(.24,.13,.02,.009),'lite',0,yd-.1,df-.004,-.15);
  const wy=Math.min(yd-.02,R-.33),wz=df-.13;add(new THREE.TorusGeometry(.178,.0155,8,30),'hide',sx,wy,wz,-.36);add(new THREE.CylinderGeometry(.052,.052,.035,14),'lite',sx,wy,wz+.012,Math.PI/2-.36);add(pad(.3,.03,.016,.007),'lite',sx,wy,wz+.006,-.36);add(pad(.03,.16,.016,.007),'lite',sx,wy-.08,wz+.036,-.36);add(new THREE.CylinderGeometry(.028,.034,.2,8),'trim',sx,wy-.05,wz+.11,Math.PI/2-.36);
  add(pad(.21,.2,Math.max(.4,df-zh+.2),.04),'trim',0,Math.max(fl+.1,yd-.42),(df+zh)/2);add(new THREE.SphereGeometry(.026,10,8),'metal',0,Math.max(fl+.1,yd-.42)+.19,df-.24);add(new THREE.CylinderGeometry(.007,.009,.1,6),'metal',0,Math.max(fl+.1,yd-.42)+.14,df-.24);
  /* seats: bolstered backs with a headrest, tops just under the roof lining */
  const seat=(x,z,top,w)=>{const h=Math.min(.68,top-fl-.14),y0=top-h,t=-.3,dz=y=>z-(y-y0)*.3;   // leaning back
    add(pad(w*.74,h*.76,.1,.045),'hide',x,y0+h*.38,dz(y0+h*.38),t);[-1,1].forEach(s=>add(pad(.085,h*.66,.15,.04),'trim',x+s*w*.41,y0+h*.36,dz(y0+h*.36)+.03,t));add(pad(w*.52,.17,.085,.04),'hide',x,top-.085,dz(top-.085)+.012,t);add(pad(w*.3,.04,.1,.018),'trim',x,top-.185,dz(top-.185)+.004,t);
    add(pad(w*.8,.13,.46,.05),'hide',x,y0+.02,z+.25,-.1);[-1,1].forEach(s=>add(pad(.085,.16,.42,.04),'trim',x+s*w*.44,y0+.045,z+.24,-.1));};
  const ty=R-.06;seat(sx,zh+.2,ty,.5);seat(-sx,zh+.2,ty,.5);if(rear){const rz=Math.max(F.z0+.55,zh-.72);seat(sx,rz,ty-.1,.56);seat(-sx,rz,ty-.1,.56);add(pad(.4,.42,.12,.05),'hide',0,ty-.48,rz-.05,-.3);}
  add(pad(.21,.055,.03,.014),'trim',0,R-.075,F.hz-.03,.1);   // rear-view mirror
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g;}
function glCabinMat(){return GLZ.mat||(GLZ.mat=new THREE.MeshStandardMaterial({vertexColors:true,color:0x8c8c8c,roughness:.8,metalness:0,envMapIntensity:.5,side:THREE.DoubleSide}));}

/* ---- the sheet of glass ---- */
const glHas=(m,k)=>m.customProgramCacheKey().indexOf(k)>=0;
function glChain(m,key,f){const base=THREE.Material.prototype,prev=m.onBeforeCompile,has=prev!==base.onBeforeCompile,pk=m.customProgramCacheKey!==base.customProgramCacheKey?m.customProgramCacheKey.bind(m):null;
  m.onBeforeCompile=(sh,r)=>{if(has)prev.call(m,sh,r);f(sh);};m.customProgramCacheKey=()=>(pk?pk():has?'u'+m.uuid:'')+key;m.needsUpdate=true;}
function glSheet(m,T){m.transparent=true;m.depthWrite=false;m.premultipliedAlpha=true;m.opacity=1-T;m.side=THREE.DoubleSide;
  glChain(m,'|glz',sh=>{sh.uniforms.glRig=GLZ.rig;sh.uniforms.glAt=GLZ.at;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 glI;varying vec2 vGlz;varying vec3 vGlo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGlz=glI.xy;vGlo=normal;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vGlz;varying vec3 vGlo;uniform float glRig;uniform vec3 glAt;')
      /* one path for light: reflected in full, whatever is behind dimmed by the tint and by what was reflected */
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(dot(normal,vViewPosition)<0.0)normal=-normal;').replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\n#ifdef CLEARCOAT\nif(dot(clearcoatNormal,vViewPosition)<0.0)clearcoatNormal=-clearcoatNormal;\n#endif')
      .replace('#include <tonemapping_fragment>',`{float gc=clamp(abs(dot(normalize(vViewPosition),normalize(vNormal))),0.0,1.0),gF=0.04+0.96*pow(1.0-gc,5.0),tw=step(0.5,vGlz.y);
        /* overhead strip lights of a showroom: too narrow for the live cube, so worked out here */
        if(glRig>0.0){vec3 gR=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix),gP=cameraPosition+(vec4(-vViewPosition,0.0)*viewMatrix).xyz-glAt;
          if(gR.y>0.06){vec2 h=gP.xz+gR.xz*(3.1-gP.y)/gR.y,q=vec2(abs(abs(h.x)-1.25)-0.17,abs(h.y)-2.7),w=clamp(fwidth(h),0.01,0.4);vec2 e=1.0-smoothstep(-w,w,q);gl_FragColor.rgb+=vec3(1.0,0.98,0.94)*(e.x*e.y*glRig*(tw>0.5?gF:2.0*gF/(1.0+gF)));}}
        if(tw>0.5)gl_FragColor.rgb*=0.55;else gF=2.0*gF/(1.0+gF);
        float gT=1.0-diffuseColor.a;if(gT>0.001){gT*=mix(0.86,1.0,smoothstep(0.15,0.45,abs(normalize(vGlo).z)));if(vGlz.x>0.8)gT*=0.12;else if(vGlz.x>0.6){gT*=0.45;gl_FragColor.rgb+=vec3(0.22,0.006,0.004);}else if(vGlz.x>0.3)gT=max(gT,0.9);gT=pow(gT,(tw>0.5?0.5:1.0)/max(gc,0.55));}
        gl_FragColor.a=1.0-gT*(1.0-gF);}
       #include <tonemapping_fragment>`)
      .replace('#include <fog_fragment>','vec3 glC=gl_FragColor.rgb;\n#include <fog_fragment>\ngl_FragColor.rgb=mix(glC,gl_FragColor.rgb,gl_FragColor.a);').replace('#include <premultiplied_alpha_fragment>','');});}
/* the back of a panel, or a panel inside the car, is trim */
function glLine(m){glChain(m,'|gli',sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 glI;varying vec3 vGli;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGli=glI.xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGli;')
    .replace('#include <lights_physical_fragment>',`float glK=max(smoothstep(0.45,0.55,vGli.x),smoothstep(0.08,0.2,(vGli.z-vGli.y)*dot(normalize(vNormal),normalize(vViewPosition))));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.014),glK);metalnessFactor*=1.0-glK;roughnessFactor=mix(roughnessFactor,0.85,glK);
      #include <lights_physical_fragment>
      #ifdef CLEARCOAT
      material.clearcoat*=1.0-glK;
      #endif`);});}
function glDress(g,car){if(!g||!g.traverse)return g;let cab=null;
  g.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;const m=o.material,k=o.userData.part,a=o.geometry.attributes.glI;
    if(k==='glass'&&!glHas(m,'|glz')){if(!m.userData.glT){m.userData.glT=GLZ.T.clear;m.color.setRGB(.004,.0055,.005);m.metalness=0;m.roughness=.02;m.clearcoat=1;m.clearcoatRoughness=.015;m.reflectivity=.5;m.envMapIntensity=1.1;}glSheet(m,m.userData.glT);}
    else if(k==='clearglass'&&!glHas(m,'|glz')){m.color.setRGB(.012,.013,.014);m.metalness=0;m.roughness=.03;m.envMapIntensity=1.2;glSheet(m,.92);}
    else if((k==='paint'||k==='coloured')&&a&&!glHas(m,'|gli'))glLine(m);});
  if(car&&car.model&&!g.userData.glCab&&g.userData.pivots){let h=null;try{h=MODEL_CACHE[hdModelId(car,!!g.userData.spots)]||MODEL_CACHE[car.model];}catch(e){}
    if(h&&h.gl&&h.gl.cabin){cab=new THREE.Mesh(h.gl.cabin,glCabinMat());cab.userData.part='cabin';cab.castShadow=false;cab.receiveShadow=false;(g.userData.body||g).add(cab);g.userData.glCab=cab;}}
  return g;}
{const bc=buildCar;buildCar=function(car){return glDress(bc.apply(this,arguments),car);};}
{const ac=applyCosmetics;applyCosmetics=function(mesh,car){const r=ac.apply(this,arguments);glDress(mesh,car);return r;};}
/* a tint lets less through, and colours what it lets through */
{const tc=tuneCos;tuneCos=function(m,tag,eq){tc.apply(this,arguments);if(tag!=='glass'||GLZ.T[eq.glass]===undefined)return;m.userData.glT=GLZ.T[eq.glass];
  const c={tint:0x0c0e10,privacy:0x060708,bronze:0x3c2612,blue:0x0c2a48,green:0x0e3018}[eq.glass];if(c!==undefined){m.color.set(c);m.color.convertSRGBToLinear();}};}
/* the monster truck's cab was a solid block with panes stuck on: cut it down to the sills, on pillars */
{const bm=ODD_BUILDERS.monster;if(bm)ODD_BUILDERS.monster=function(car,hex){const g=bm.apply(this,arguments),cab=g.userData.deformable[0],pm=cab.material,W=[];
  const low=new THREE.BoxGeometry(2.1,.42,1.5,8,8,8);low.translate(0,-.29,0);cab.geometry=low;g.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.parameters||{};if(o.material.isMeshPhysicalMaterial&&o.material.metalness===.5&&o.material.roughness===.05)W.push(o);else if(p.width===1.2&&p.height===.6){o.scale.y=.6;o.position.y=2.27;}});
  const par=cab.parent,bar=(w,h,d,x,y,z,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||pm);b.position.set(x,y,z);b.castShadow=true;par.add(b);return b;};
  [-1,1].forEach(s=>{bar(.09,.62,.1,s*1.0,2.76,.78);bar(.09,.62,.16,s*1.0,2.76,-.58);});W.forEach(o=>{o.userData.part='glass';o.castShadow=false;if(o.geometry.parameters.width<.1){o.scale.set(1,1.2,1.22);o.position.set(o.position.x*.95,2.75,.11);}else if(o.position.z<0){o.scale.y=1.2;o.position.y=2.76;}});
  const F={wy0:2.5,wy1:3.02,wz:.86,hz:.62,z0:-.6,z1:.6,belt:2.47,x:1.0},c=glCabin(F,{hw:()=>1.03,top:()=>3},false),t=c.attributes.position;for(let i=0;i<t.count;i++)if(t.getY(i)<2.1)t.setY(i,2.1);
  const mesh=new THREE.Mesh(c,glCabinMat());mesh.userData.part='cabin';par.add(mesh);return g;};}
/* strip lights are for indoors only */
{const gv=garageView;garageView=function(){const r=gv.apply(this,arguments);GLZ.rig.value=gview.out?0:5;if(player.mesh)player.mesh.getWorldPosition(GLZ.at.value);return r;};}
{const ur=updateRace;updateRace=function(){GLZ.rig.value=0;return ur.apply(this,arguments);};}
