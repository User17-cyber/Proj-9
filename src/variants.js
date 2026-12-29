/* ---- Model variants (v170): a car can carry `variant` to be built from another car's model, reshaped. The base model
   loads as usual; the variant gets its own copy of every part (so the base car is untouched) and a builder below
   reshapes it or adds pieces, cached under 'model|variant'. Added pieces are plain body parts, drawn and coloured by
   their key like the model's own. Coordinates are the model's: metres, +z the nose, y up from the ground. ---- */
const VARIANTS={};
{const lm=loadModel;loadModel=function(id){const s=String(id),j=s.indexOf('|');if(j<0)return lm(id);if(MODEL_CACHE[s])return MODEL_CACHE[s];
  const b=lm(s.slice(0,j)),h={tex:b.tex,pivots:JSON.parse(JSON.stringify(b.pivots)),parts:b.parts.map(p=>Object.assign({},p,{geo:p.geo.clone()}))};
  VARIANTS[s.slice(j+1)](h);return MODEL_CACHE[s]=h;};}
const vAdd=(h,key,geo)=>{geo.computeVertexNormals();geo.computeBoundingSphere();h.parts.push({group:'body',key,geo,tris:(geo.index?geo.index.count:geo.attributes.position.count)/3});};
/* An outline in the side view (z along the car, y up), given thickness across the car and centred at x. */
function vSide(pts,t,x){const sh=new THREE.Shape(pts.map(([z,y])=>new THREE.Vector2(z,y)));const g=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false,curveSegments:1});
  g.rotateY(-Math.PI/2);g.translate(x+t/2,0,0);return g;}
/* An outline in the plan view (x across, z along), given thickness and its top at y. */
function vPlan(pts,t,y){const sh=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,z)));const g=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false,curveSegments:1});
  g.rotateX(Math.PI/2);g.translate(0,y,0);return g;}
/* Highest point of the painted body around (x,z). */
function vSurfY(h,x,z,r){let y=-1;h.parts.forEach(p=>{if(p.group!=='body'||p.key!=='paint')return;const P=p.geo.attributes.position.array;
  for(let i=0;i<P.length;i+=3)if(Math.abs(P[i]-x)<r&&Math.abs(P[i+2]-z)<r&&P[i+1]>y)y=P[i+1];});return y;}
const vBez=(a,b,c,d,t)=>{const u=1-t;return [u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]];};

/* Jesko Absolut: the shared Jesko body with its two tail fins in place of a wing. */
VARIANTS.absolut=h=>{[-.7,.7].forEach(x=>vAdd(h,'paint',vSide([[-1.55,.9],[-2.10,1.06],[-2.40,1.09],[-2.38,.82],[-1.6,.86]],.014,x)));};
/* Jesko Attack: the same body with the tail 24 cm shorter and the Attack's aero - a deep front splitter, a top-mounted
   rear wing on two swan necks, endplates, and two canards on each front corner. */
VARIANTS.attack=h=>{
  h.parts.forEach(p=>{if(p.group!=='body')return;const P=p.geo.attributes.position.array;for(let i=2;i<P.length;i+=3)if(P[i]<-1.72)P[i]=-1.72+(P[i]+1.72)*.65;p.geo.attributes.position.needsUpdate=true;p.geo.computeBoundingSphere();});
  {const nose=x=>2.18-.36*Math.pow(Math.abs(x)/.93,1.9),X=Array.from({length:21},(_,i)=>-.8+i*.08);vAdd(h,'carbon',vPlan([...X.map(x=>[x,nose(x)+.12]),...X.map(x=>[x,nose(x)-.02]).reverse()],.014,.112));}
  const z0=-1.66,c=.52,span=1.84,y0=1.17,lift=.1,up=[],lo=[];   // inverted wing: trailing edge raised
  for(let i=0;i<=12;i++){const u=i/12,zc=z0-u*c,yc=y0+u*u*lift,th=.075*(1.4845*Math.sqrt(u)-.63*u-1.758*u*u+1.4215*u*u*u-.5075*u*u*u*u);up.push([zc,yc+th*.35]);lo.push([zc,yc-th*.65]);}
  vAdd(h,'carbon',vSide(up.concat(lo.reverse()),span,0));
  const wingTop=z=>{const u=Math.min(1,Math.max(0,(z0-z)/c));return y0+u*u*lift+.075*.35*(1.4845*Math.sqrt(u)-.63*u-1.758*u*u+1.4215*u*u*u-.5075*u*u*u*u);};
  [-.42,.42].forEach(x=>{const base=[-1.42,vSurfY(h,x,-1.42,.06)-.02],A=[-1.46,1.18],B=[-1.62,1.42],tip=[-1.9,wingTop(-1.9)+.005],edge=[],back=[];
    for(let i=0;i<=16;i++){const t=i/16,[z,y]=vBez(base,A,B,tip,t),[z2,y2]=vBez(base,A,B,tip,Math.min(1,t+.01)),dz=z2-z,dy=y2-y,l=Math.hypot(dz,dy)||1,w=.035;
      edge.push([z-dy/l*w,y+dz/l*w]);back.push([z+dy/l*w,y-dz/l*w]);}
    vAdd(h,'carbon',vSide(edge.concat(back.reverse()),.022,x));});
  [-1,1].forEach(s=>vAdd(h,'carbon',vSide([[-1.6,1.07],[-2.24,1.15],[-2.25,1.38],[-1.66,1.27]],.012,s*(span/2+.006))));
  [-1,1].forEach(s=>[[.36,0],[.47,.03]].forEach(([y,dz])=>vAdd(h,'carbon',vPlan([[s*.84,2.0+dz],[s*1.0,1.95+dz],[s*1.0,1.85+dz],[s*.86,1.79+dz]],.012,y))));};

/* Chiron Super Sport: the Chiron stretched 25 cm behind the rear wheels into the longtail, and the louvred vents cut into
   the tops of the front wings. */
VARIANTS.ss=h=>{const zr=h.pivots.RL[2],a=zr-.36,b=zr-.68,d=.24,ramp=z=>{const t=Math.min(1,Math.max(0,(a-z)/(a-b)));return t*t*(3-2*t);};
  h.parts.forEach(p=>{if(p.group!=='body')return;const P=p.geo.attributes.position.array;let moved=false;
    for(let i=2;i<P.length;i+=3)if(P[i]<a){P[i]-=d*ramp(P[i]);moved=true;}
    if(moved){p.geo.attributes.position.needsUpdate=true;p.geo.computeBoundingSphere();if(!p.kn&&p.geo.index)smoothNormals(p.geo);}});
  const fz=h.pivots.FL[2],fx=Math.abs(h.pivots.FL[0]);
  [-1,1].forEach(s=>{const x=s*(fx-.1);for(let i=0;i<8;i++){const z=fz-.17+i*.05,y=vSurfY(h,x,z,.05);if(y<0)continue;
      const g=new THREE.BoxGeometry(.26,.012,.018);g.translate(x,y+.004,z);vAdd(h,'grille',g);}
    const y=vSurfY(h,x,fz,.05);if(y>0){const g=new THREE.BoxGeometry(.28,.006,.4);g.translate(x,y-.001,fz+.005);vAdd(h,'base',g);}});};

/* Toughness for the variants, which the durability table (read before they existed) left at the default. */
[['jesko-attack',47],['chiron-ss',66]].forEach(([id,d])=>{const c=CARS.find(x=>x.id===id);if(c){c.durability=d;c.dmgTaken=1/(TOUGH_MAX*Math.pow(d/100,2));}});
/* Handling is scored against the grippiest car; the Attack would take that place and knock every other car's figure
   down. The scale stays set by the rest of the garage, and the Attack tops out at 100. */
handlingTop=Math.max(...CARS.filter(c=>c.id!=='jesko-attack').map(cornerG));
{const hs=handlingScore;handlingScore=c=>Math.min(100,hs(c));}
/* Sideways grip stops at a stock Jesko Absolut's (see the ceiling in build.py): a fully tuned Jesko corners like a stock one,
   the best in the garage, and never past it, while ordinary cars, far below it, keep every bit of their tyre upgrades.
   The handling score reads the same ceiling, so the specs panel shows what the car will really do. */
{const cg=cornerG;cornerG=c=>{const ml=(c.mu||1)*PHYS.lat*(c.grip||1)*(c.tireK||1),cap=6.6;return ml>cap?cg(c)*cap/ml:cg(c);};}
handlingTop=Math.max(...CARS.filter(c=>c.id!=='jesko-attack').map(cornerG));
/* v179: the AMG ONE's own rear wing is cut away when another wing is fitted (it doubled up under active aero) */
WING_BOX['amg-one']=[{z:[-2.6,-1.9],y:[.7,1.1]}];
