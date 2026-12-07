/* =====================================================================
   v194: two more exterior designs for every house. Eleven styles drawn round each house's own footprint
   (the sides its other designs wall in, its door, its height), each on the same grounds and backdrop as
   the house's other designs; the towers get two new skins, the cliff house and the hangar two new
   finishes on their own builders.
   ===================================================================== */
/* window centres along a run a..b, about `step` apart, kept clear of a door */
function xsSlots(a,b,step,margin,avoid,clear){const L=b-a-2*margin;if(L<=0)return [];const n=Math.max(1,Math.round(L/step)),out=[];
  for(let i=0;i<n;i++){const u=a+margin+(i+.5)*L/n;if(avoid!=null&&Math.abs(u-avoid)<(clear||2.4))continue;out.push(u);}return out;}
/* window rows by height: one storey, two, or three */
const xsRows=F=>F.rows||(F.H<6.2?[[.8,Math.min(2.4,F.H-1.7)]]:F.H<10?[[.8,2.2],[F.H/2+.4,Math.min(2.2,F.H/2-1.4)]]:[[1,2.6],[F.H/3+.8,2.6],[2*F.H/3+.6,2.4]]);
/* the sides this house walls in, as runs along each facade */
function xsSides(K,F){const s=arSides(K,F.x0,F.x1,F.z0,F.z1),E=K.E,d={N:[F.x0-E,F.x1+E],S:[F.x0-E,F.x1+E],W:[F.z0-.03,F.z1+.03],E:[F.z0-.03,F.z1+.03]};
  const L=['N','W','E'].filter(k=>F.sides[k]).map(k=>{const r=F.sides[k]===true?d[k]:F.sides[k];return {k,S:s[k],a:r[0],b:r[1],m:(r[0]+r[1])/2,avoid:k==='N'?F.door:null};});
  if(F.bandsS)L.push({k:'S',S:s.S,a:d.S[0],b:d.S[1],m:0,bands:F.bandsS});return L;}
function xsWall(SD,m,y0,y1){SD.forEach(s=>{if(s.bands)s.bands.forEach(([a,b])=>{const lo=Math.max(a,y0),hi=Math.min(b,y1);if(hi>lo)s.S.wall(m,s.a,s.b,lo,hi);});else s.S.wall(m,s.a,s.b,y0,y1);});}
function xsWins(SD,F,step,fn,margin){SD.filter(s=>!s.bands).forEach(s=>xsSlots(s.a,s.b,step,margin||1.6,s.avoid,2.6).forEach((u,i)=>xsRows(F).forEach(([y,h],r)=>fn(s,u,y,h,i,r))));}
/* a pitched roof along the long side (or the one asked for), gable ends where there are walls */
function xsPitch(K,F,m,wallM,o){o=o||{};const rd=F.ridge||((F.x1-F.x0)>=(F.z1-F.z0)?'x':'z'),span=(rd==='x'?F.z1-F.z0:F.x1-F.x0)/2+K.E;let rise=span*(o.k||.75);if(F.minRidge)rise=Math.max(rise,F.minRidge-F.H);
  K.pitch(F.x0,F.x1,F.z0,F.z1,F.H,rise,rd,m,o.eave==null?.5:o.eave,o.end==null?.4:o.end,o.th||.22,!!F.snow&&o.snow!==false);
  if(wallM){if(rd==='x'){if(F.sides.W)K.gableEnd(wallM,F.x0,F.x1,F.z0,F.z1,F.H,rise,'x',-1);if(F.sides.E)K.gableEnd(wallM,F.x0,F.x1,F.z0,F.z1,F.H,rise,'x',1);}
    else{if(F.sides.N)K.gableEnd(wallM,F.x0,F.x1,F.z0,F.z1,F.H,rise,'z',-1);if(!F.openS)K.gableEnd(wallM,F.x0,F.x1,F.z0,F.z1,F.H,rise,'z',1);}}
  return {rd,rise,span};}
const xsN=SD=>SD.find(s=>s.k==='N');
const XS={
 /* black boards, a steep roof with no eaves, big oak-framed picture windows, a deck, a steel flue, birches */
 scandi(K,XM,F,R){const E=K.E,bd=XM.T('cedar',{color:0x3a3a3c,roughness:.85}),oak=XM.M({color:0xb88a58,roughness:.6}),rf=arRoofM(K,XM.T('seam',{color:0x2a2c30,roughness:.45,metalness:.5})),SD=xsSides(K,F),N=xsN(SD);
  xsWall(SD,bd,F.b,F.H);xsWins(SD,F,6.5,(s,u,y,h)=>s.S.win(u,y,3,h,{frame:oak,sill:false,fw:.12}));
  if(N){N.S.door(oak,F.door,1.4,2.6,{frame:oak});N.S.bx(bd,3.2,.16,1.6,F.door,2.95,E+.8);arBox(K,oak,F.door-4.5,F.y,F.z0-E-2.6,F.door+4.5,0,F.z0-E);}
  const r=xsPitch(K,F,rf,bd,{k:.95,eave:.12,end:.1});const fx=r.rd==='x'?F.x1-3:(F.x0+F.x1)/2+3,fz=r.rd==='x'?(F.z0+F.z1)/2:F.z1-3;K.cyl(XM.steel,.22,.22,r.rise+1.8,fx,F.H+(r.rise+1.8)/2,fz,10);
  K.trees('birch',[[F.x0-5,F.z0-6],[F.x1+5,F.z0-4],[F.x0-8,F.z0+3],[F.x1+7,F.z0+5]].map(([x,z])=>[x,z,F.y,.9+R()*.3]),901);},
 /* painted clapboard, white trim, a corner turret, a porch on turned posts, tall windows with cornices */
 victorian(K,XM,F,R){const E=K.E,cb=XM.T('weather',{color:F.tint||0xa9c2b4,roughness:.7}),wt=XM.M({color:0xf6f3ea,roughness:.6}),rf=arRoofM(K,XM.T('shingle',{color:0x6a3a34,roughness:.85})),SD=xsSides(K,F),N=xsN(SD);
  xsWall(SD,cb,F.b,F.H);xsWins(SD,F,3.6,(s,u,y,h)=>arWin(s.S,{u,y,w:1.2,h:Math.min(h,2.2),frame:wt,mx:1,my:2,surround:wt,cap:'cornice',sillM:wt}));
  SD.filter(s=>!s.bands).forEach(s=>[s.a+.2,s.b-.2].forEach(u=>s.S.bx(wt,.32,F.H-F.b,.12,u,(F.H+F.b)/2,E+.06)));
  xsPitch(K,F,rf,cb,{k:1.05,eave:.45,end:.35});
  if(N){N.S.door(XM.M({color:0x7a2a2a,roughness:.5}),F.door,1.3,2.6,{frame:wt});const zf=F.z0-E,pa=F.x0+3.2,pb=F.x1-1;
    arBox(K,wt,pa,F.y,zf-3,pb,.02,zf);for(let x=pa+.3;x<=pb;x+=2.4)arColumn(K,wt,x,zf-2.8,0,2.8,.13,'tuscan');
    arRoofFaces(K,rf,[[[pa-.3,2.95,zf-3.3],[pb+.3,2.95,zf-3.3],[pb+.3,3.7,zf],[pa-.3,3.7,zf]]],.12,wt);arBalustrade(K,wt,pa,zf-2.9,F.door-1.2,zf-2.9,0,.9);arBalustrade(K,wt,F.door+1.2,zf-2.9,pb,zf-2.9,0,.9);
    if(F.y<-.5)for(let i=0;i<Math.round(-F.y/.2);i++)K.box(wt,2.2,.2,.36,F.door,-.2*(i+1)+.1,zf-3.18-.36*i);
    arTower(K,cb,{x:F.x0-E+.6,z:zf+.6,y:F.b,r:2.1,h:F.H+2.2-F.b,cap:'cone',capM:rf,steep:2.3,fin:XM.bronze,seg:8});[1,2,3].forEach(k=>K.box(XM.glow,.9,1.6,.05,F.x0-E+.6,F.H-.4+k*.0,zf+.6-2.06));
    K.trees('rose',xsSlots(pa,pb,1.6,.4,F.door,1.6).map(x=>[x,zf-3.6,F.y,.55]),902);}},
 /* board-marked concrete, deep window boxes, a heavy cantilevered roof, a stair tower */
 brutal(K,XM,F,R){const E=K.E,cc=XM.T('conc',{color:0xbdb8b0,roughness:.9}),dk=XM.dark,SD=xsSides(K,F),N=xsN(SD);xsWall(SD,cc,F.b,F.H);
  xsWins(SD,F,5.6,(s,u,y,h)=>{const w=2.6;s.S.win(u,y,w,h,{frame:dk,sill:false});s.S.bx(cc,w+.8,.4,1.1,u,y+h+.2,E+.55);s.S.bx(cc,w+.8,.4,1.1,u,y-.2,E+.55);[-1,1].forEach(t=>s.S.bx(cc,.4,h+.8,1.1,u+t*(w/2+.2),y+h/2,E+.55));});
  K.flat(F.x0,F.x1,F.z0,F.z1,F.H,1.1,[3.5,.6,2,2],cc,XM.roofTop);
  if(N){N.S.door(XM.M({color:0x5a3a24,roughness:.6}),F.door,1.6,2.8,{frame:dk});N.S.bx(cc,5,.5,3,F.door,3.25,E+1.5);
    const tx=F.door>0?F.x0+2:F.x1-2;arBox(K,cc,tx-2,F.b,F.z0-E-2.4,tx+2,F.H+4.2,F.z0+2);K.box(XM.glow,.5,F.H+2.4-F.b,.05,tx,(F.H+2.4+F.b)/2+.6,F.z0-E-2.43);}
  K.trees('grass',xScatter(R,40,(F.x0+F.x1)/2,F.z0-6,4,14,(x,z)=>z<F.z0-3.5&&Math.abs(x-F.door)>3).map(([x,z])=>[x,z,F.y,.9+R()*.4]),903);},
 /* white plaster, a band of glazed tile, horseshoe windows in stone, merlons, a domed tower, a fountain court, palms */
 moorish(K,XM,F,R){const E=K.E,pl=XM.T('limewash',{color:0xf4ede2,roughness:.9}),tl=XM.M({color:0x1f6f7a,roughness:.35,metalness:.1}),cd=XM.M({color:0x6a4426,roughness:.6}),stn=XM.T('limestone',{color:0xe8d8b8}),SD=xsSides(K,F),N=xsN(SD);
  xsWall(SD,pl,F.b,F.H+1);SD.filter(s=>!s.bands).forEach(s=>{s.S.bx(tl,s.b-s.a,.36,.06,s.m,1.1,E+.03);for(let u=s.a+.5;u<s.b-.3;u+=1.5){s.S.bx(pl,.8,.5,.36,u,F.H+1.25,E-.15);s.S.bx(pl,.4,.35,.36,u,F.H+1.67,E-.15);}});
  xsWins(SD,F,3.8,(s,u,y,h)=>arArchWin(s.S,{u,y:y+.3,w:1.4,h:Math.min(h,2.4)+.4,glass:XM.glow,frame:cd,stone:stn}));K.flat(F.x0,F.x1,F.z0,F.z1,F.H,.3,[0,0,0,0],pl,XM.roofTop);
  arTower(K,pl,{x:F.x1+E-.2,z:F.z0-E+.2,y:F.b,r:1.7,h:F.H+5.5-F.b,cap:'dome',capM:tl,fin:XM.bronze,seg:8});
  if(N){arArchWin(N.S,{u:F.door,y:0,w:2.4,h:3.6,glass:cd,stone:tl});const fz=F.z0-E-8;arFountain(K,XM,tl,F.door,fz,F.y,2.2);
    K.trees('orange',[[F.door-5,fz],[F.door+5,fz],[F.door-9,fz+2],[F.door+9,fz+2]].map(([x,z])=>[x,z,F.y,.9]),904);}
  K.palms([[F.x0-4,F.z0-6,F.y,10],[F.x1+5,F.z0-9,F.y,11],[F.x0-7,F.z0+4,F.y,9.5]]);},
 /* walls of mirror glass between black fins, a thin black roof, a reflecting pool either side of the door */
 mirror(K,XM,F,R){const E=K.E,mr=XM.M({color:0xb8c4cc,metalness:1,roughness:.03,envMapIntensity:1.5}),bk=XM.black,tv=XM.T('trav',{color:0xe8e4dc}),SD=xsSides(K,F),N=xsN(SD);
  xsWall(SD,mr,F.b,F.H);SD.filter(s=>!s.bands).forEach(s=>{for(let u=s.a+.2;u<=s.b;u+=1.5)if(s.k!=='N'||Math.abs(u-F.door)>1.3)s.S.bx(bk,.12,F.H-F.b,.35,u,(F.H+F.b)/2,E+.18);});
  K.flat(F.x0,F.x1,F.z0,F.z1,F.H,.25,[2.5,1,2.5,2.5],bk,XM.roofTop);
  if(N){N.S.bx(bk,1.8,2.8,.1,F.door,1.4,E+.06);N.S.bx(XM.alu,.06,1.2,.1,F.door+.6,1.3,E+.14);const zf=F.z0-E,zc=zf-2.4;
    [[F.x0+1,F.door-2],[F.door+2,F.x1-1]].forEach(([a,b])=>{if(b-a<2)return;arBox(K,tv,a-.3,F.y,zc-1.9,b+.3,F.y+.12,zc+1.9);K.geo(XM.water,new THREE.PlaneGeometry(b-a,3.2).rotateX(-AR_PI/2).translate((a+b)/2,F.y+.14,zc));});
    arBox(K,tv,F.door-1.6,F.y,zc-2,F.door+1.6,F.y+.1,zf);}
  K.trees('grass',xScatter(R,50,(F.x0+F.x1)/2,F.z0-8,6,16,(x,z)=>z<F.z0-6&&Math.abs(x-F.door)>2.5).map(([x,z])=>[x,z,F.y,1+R()*.4]),905);},
 /* white render on a stone plinth, teak screens in panels, a deep roof planted with sedum, palms and agave */
 tropical(K,XM,F,R){const E=K.E,wh=XM.M({color:0xf2f0ea,roughness:.7}),tk=XM.M({color:0x8a5a34,roughness:.65}),st=XM.T('ashlar',{color:0xa89a84}),SD=xsSides(K,F),N=xsN(SD);
  xsWall(SD,st,F.b,Math.max(F.b,0)+.6);xsWall(SD,wh,Math.max(F.b,0)+.6,F.H);
  SD.filter(s=>!s.bands).forEach(s=>{for(let p=s.a+.4;p<s.b-1;p+=8){const sa=p,sb=Math.min(p+4,s.b-.4);if(s.k==='N'&&sb>F.door-1.6&&sa<F.door+1.6)continue;for(let u=sa;u<=sb;u+=.32)s.S.bx(tk,.1,F.H-1.2,.12,u,(F.H+.9)/2,E+.55);
      s.S.bx(tk,sb-sa+.2,.12,.6,(sa+sb)/2,F.H-.2,E+.3);s.S.bx(tk,sb-sa+.2,.12,.6,(sa+sb)/2,.85,E+.3);const wa=sb+.4,wb=Math.min(p+8,s.b-.4);if(wb-wa>1.2)s.S.win((wa+wb)/2,.9,wb-wa-.4,F.H-1.6,{frame:tk,mx:2,sill:false});}});
  K.flat(F.x0,F.x1,F.z0,F.z1,F.H,.45,[3,1.4,3,3],tk,XM.T('sedum'));
  if(N)N.S.door(tk,F.door,1.6,2.8,{frame:XM.black});
  K.palms([[F.x0-4,F.z0-5,F.y,10],[F.x1+4,F.z0-7,F.y,11],[F.door-7,F.z0-10,F.y,9],[F.x1+6,F.z0+4,F.y,10]]);
  K.trees('agave',xScatter(R,18,F.door,F.z0-6,3,10,(x,z)=>z<F.z0-3.6&&Math.abs(x-F.door)>2.4).map(([x,z])=>[x,z,F.y,.8+R()*.3]),906);K.trees('bougain',[[F.x0-1,F.z0-1.2],[F.x1+1,F.z0-1.2]].map(([x,z])=>[x,z,F.y,.9]),907);},
 /* limestone over a rusticated base, pilasters, pedimented windows, a cornice and balustrade, a portico, cypress and urns */
 palazzo(K,XM,F,R){const E=K.E,ls=XM.T('limestone',{color:0xeadfca,roughness:.8}),rs=XM.T('ashlar',{color:0xd8ccb4}),rf=arRoofM(K,XM.T('clay',{color:0xb86a48})),SD=xsSides(K,F),N=xsN(SD);
  xsWall(SD,rs,F.b,1.6);xsWall(SD,ls,1.6,F.H);
  xsWins(SD,F,4.2,(s,u,y,h,i,r)=>{arWin(s.S,{u,y:Math.max(y,1.9),w:1.4,h:Math.min(h,2.6),frame:XM.frame,mx:2,my:3,surround:ls,cap:r%2?'cornice':'ped',sillM:ls});});
  SD.filter(s=>!s.bands).forEach(s=>{xsSlots(s.a,s.b,4.2,1.6,null).forEach((u,i,a)=>{if(i<a.length-1){const p=(u+a[i+1])/2;if(s.k!=='N'||Math.abs(p-F.door)>3)s.S.bx(ls,.6,F.H-1.6,.16,p,(F.H+1.6)/2,E+.08);}});
    s.S.bx(ls,s.b-s.a+.6,.5,.7,s.m,F.H-.25,E+.3);const A=s.S.at(s.a,E+.2),B=s.S.at(s.b,E+.2);arBalustrade(K,ls,A[0],A[1],B[0],B[1],F.H,.95);});
  arHip(K,rf,F.x0+.6,F.x1-.6,F.z0+.6,F.z1-.6,F.H,Math.max(F.minRise||0,Math.min(F.x1-F.x0,F.z1-F.z0)*.14),0);
  if(N){N.S.door(XM.M({color:0x4a3020,roughness:.55}),F.door,1.8,3.2,{frame:ls});arPortico(K,ls,{axis:'z',out:-1,face:F.z0-E,c:F.door,w:7,depth:3,h:Math.min(F.H-1,6),n:4,r:.3,kind:'ionic',ped:true,frame:ls,roof:rf});
    [[-1,1]].forEach(()=>{});[F.door-6,F.door+6].forEach(x=>arUrn(K,ls,x,F.z0-E-4.5,F.y,1.1));}
  K.trees('cypress',xsSlots(F.x0-6,F.x1+6,5,0,F.door,6).map(x=>[x,F.z0-E-7,F.y,1+R()*.15]),908);},
 /* weathering steel above a gabion plinth, tall slot windows, a steel blade by the door, planters of grass */
 corten(K,XM,F,R){const E=K.E,ct=XM.T('seam',{color:0xa0562c,roughness:.75,metalness:.25}),gb=XM.T('stone',{color:0x9a958c}),dk=XM.dark,SD=xsSides(K,F),N=xsN(SD);
  xsWall(SD,gb,F.b,1);xsWall(SD,ct,1,F.H);SD.filter(s=>!s.bands).forEach(s=>xsSlots(s.a,s.b,2.4,1.2,s.avoid,2).forEach(u=>s.S.win(u,1.3,.7,F.H-2,{frame:dk,sill:false})));
  K.flat(F.x0,F.x1,F.z0,F.z1,F.H,.3,[1.4,.4,1.2,1.2],dk,XM.roofTop);
  if(N){N.S.door(XM.M({color:0x2a2420,roughness:.6}),F.door,1.4,2.8,{frame:dk});K.box(ct,.14,3.6,3.2,F.door-1.7,1.8,F.z0-E-1.6);
    [F.door-7,F.door+5,F.door+9].forEach(x=>{arBox(K,ct,x-1.5,F.y,F.z0-E-4.2,x+1.5,F.y+.7,F.z0-E-3);K.trees('grass',[[x-.9,F.z0-E-3.6,F.y+.7,.8],[x,F.z0-E-3.6,F.y+.7,.9],[x+.9,F.z0-E-3.6,F.y+.7,.8]],909);});}},
 /* white board and batten, black windows, a black metal roof, a full-width porch, a brick chimney */
 farm(K,XM,F,R){const E=K.E,wb=XM.M({color:0xf4f2ec,roughness:.75}),bat=XM.M({color:0xe6e3da,roughness:.75}),bk=XM.black,rf=arRoofM(K,XM.T('seam',{color:0x222326,roughness:.45,metalness:.55})),br=XM.T('brick',{color:0xa86a50}),oak=XM.M({color:0x9a6a40,roughness:.65}),SD=xsSides(K,F),N=xsN(SD);
  xsWall(SD,wb,F.b,F.H);SD.filter(s=>!s.bands).forEach(s=>{for(let u=s.a+.3;u<s.b;u+=.6)s.S.bx(bat,.07,F.H-F.b,.06,u,(F.H+F.b)/2,E+.03);});
  xsWins(SD,F,3.6,(s,u,y,h)=>s.S.win(u,y,1.4,Math.min(h,2.2),{frame:bk,mx:2,my:2,sillM:wb}));
  const r=xsPitch(K,F,rf,wb,{k:1,eave:.5,end:.35});
  const cx=r.rd==='x'?F.x0+2:(F.x0+F.x1)/2-3,cz=r.rd==='x'?(F.z0+F.z1)/2:F.z0+2,ch=F.H+r.rise+1.2;K.box(br,1.1,ch-F.b,1.1,cx,(ch+F.b)/2,cz);
  if(N){N.S.door(oak,F.door,1.4,2.6,{frame:bk});const zf=F.z0-E,pa=F.x0-E,pb=F.x1+E;arBox(K,oak,pa,F.y,zf-2.8,pb,.02,zf);for(let x=pa+.2;x<=pb;x+=3)K.box(bk,.2,2.9,.2,x,1.45,zf-2.6);
    arRoofFaces(K,rf,[[[pa-.2,2.9,zf-3],[pb+.2,2.9,zf-3],[pb+.2,3.6,zf],[pa-.2,3.6,zf]]],.12,wb);if(F.y<-.5)for(let i=0;i<Math.round(-F.y/.2);i++)K.box(oak,2.2,.2,.36,F.door,-.2*(i+1)+.1,zf-2.98-.36*i);}
  K.trees('round',[[F.x0-7,F.z0-5],[F.x1+8,F.z0-8]].map(([x,z])=>[x,z,F.y,1+R()*.2]),910);K.trees('rose',xsSlots(F.x0,F.x1,1.8,.6,F.door,1.8).map(x=>[x,F.z0-E-3.3,F.y,.5]),911);},
 /* streamline: white render, round glass-banded corner towers, ribbon windows under eyebrows, speed lines, a fin over the door */
 deco(K,XM,F,R){const E=K.E,pl=XM.T('plaster',{color:0xf6f4ee,roughness:.7}),c1=XM.M({color:F.c1||0x3aa8a0,roughness:.5}),c2=XM.M({color:F.c2||0xe88a6a,roughness:.5}),bk=XM.black,SD=xsSides(K,F),N=xsN(SD);
  xsWall(SD,pl,F.b,F.H);SD.forEach(s=>s.S.bx(pl,s.b-s.a,.9,.3,s.m,F.H+.45,E-.15));K.flat(F.x0,F.x1,F.z0,F.z1,F.H,.3,[0,0,0,0],pl,XM.roofTop);
  SD.filter(s=>!s.bands).forEach(s=>{const runs=s.k==='N'?[[s.a+2.6,F.door-1.8],[F.door+1.8,s.b-2.6]]:[[s.a+2.6,s.b-2.6]];
    runs.forEach(([a,b])=>{if(b-a<2)return;xsRows(F).forEach(([y,h])=>{s.S.win((a+b)/2,y+.3,b-a,h*.7,{frame:bk,mx:Math.max(2,Math.round((b-a)/1.8)),sill:false});s.S.bx(pl,b-a+.6,.12,.8,(a+b)/2,y+.3+h*.7+.25,E+.4);});});
    [0,1,2].forEach(i=>s.S.bx(i===1?c2:c1,s.b-s.a,.09,.05,s.m,F.H-.55-i*.26,E+.03));});
  [[F.x0-E,F.z0-E],[F.x1+E,F.z0-E]].forEach(([x,z])=>{arCylT(K,pl,1.9,1.9,F.H+1.4-F.b,x,F.b,z,28);xsRows(F).forEach(([y,h])=>K.geo(XM.glow,new THREE.CylinderGeometry(1.93,1.93,h*.6,28,1,true).translate(x,y+.3+h*.35,z)));K.geo(pl,new THREE.CylinderGeometry(2.3,2.3,.14,28).translate(x,F.H+1.45,z));});
  if(N){N.S.door(XM.M({color:0x2a7a74,roughness:.4}),F.door,1.6,2.6,{frame:XM.alu});N.S.geo(XM.glow,new THREE.CircleGeometry(.45,24),F.door+2.4,1.9,E+.02);N.S.bx(pl,1.2,F.H+3.2-F.b,.7,F.door,(F.H+3.2+F.b)/2,E+.35);[0,1,2].forEach(i=>N.S.bx(c2,1.24,.12,.74,F.door,F.H+2.4-i*.4,E+.35));}
  K.palms([[F.x0-5,F.z0-5,F.y,10],[F.x1+5,F.z0-6,F.y,9.5]]);},
 /* warm stucco under a clay hip roof, green shutters, a loggia of columns at the door, cypress, olives, lavender */
 medi(K,XM,F,R){const E=K.E,st=XM.T('plaster',{color:F.tint||0xe6c49a,roughness:.85}),cl=arRoofM(K,XM.T('clay',{color:0xc06a40})),gr=XM.M({color:0x3e6a4a,roughness:.6}),stn=XM.T('limestone',{color:0xe0d0b0}),SD=xsSides(K,F),N=xsN(SD);
  xsWall(SD,st,F.b,F.H);xsWins(SD,F,3.4,(s,u,y,h)=>{const hh=Math.min(h,2.2);arWin(s.S,{u,y,w:1.2,h:hh,frame:XM.frame,mx:2,my:2,sillM:stn});[-1,1].forEach(t=>s.S.bx(gr,.6,hh,.06,u+t*.95,y+hh/2,E+.06));});
  arHip(K,cl,F.x0-E,F.x1+E,F.z0-E,F.z1+E,F.H,Math.max(F.minRise||0,Math.min(F.x1-F.x0,F.z1-F.z0)*.2),.9,st);
  if(N){N.S.door(XM.M({color:0x5a3a22,roughness:.55}),F.door,1.6,2.8,{frame:stn});const zf=F.z0-E,a=F.door-6,b=F.door+6;for(let x=a;x<=b+.01;x+=3)arColumn(K,stn,x,zf-2.6,0,3,.22,'tuscan');
    arBox(K,stn,a-.4,3,zf-2.9,b+.4,3.4,zf);arRoofFaces(K,cl,[[[a-.6,3.4,zf-3.1],[b+.6,3.4,zf-3.1],[b+.6,4.1,zf],[a-.6,4.1,zf]]],.12,st);arBox(K,stn,a-.6,F.y,zf-3.1,b+.6,.02,zf);
    [a-2,b+2].forEach(x=>arUrn(K,XM.T('clay',{color:0xb8603a}),x,zf-3.4,F.y,1));}
  K.trees('cypress',[[F.x0-5,F.z0-4],[F.x0-7,F.z0+2],[F.x1+5,F.z0-5],[F.x1+7,F.z0+1]].map(([x,z])=>[x,z,F.y,1+R()*.2]),912);K.trees('olive',[[F.door-12,F.z0-10],[F.door+12,F.z0-11]].map(([x,z])=>[x,z,F.y,.9]),913);
  K.trees('sage',xScatter(R,24,F.door,F.z0-6,3,12,(x,z)=>z<F.z0-4&&Math.abs(x-F.door)>2.6).map(([x,z])=>[x,z,F.y,.7+R()*.3]),914);}};
/* a design: the style round the house, then the house's own grounds */
function xsBuild(K,XM,gid,F,style){arTrees();const R=scRnd((F.seed||900)+style.length*97);XS[style](K,XM,F,R,gid);if(F.ground)F.ground(K,XM,gid,scRnd((F.seed||900)+7));}
/* each house: its footprint, the sides its designs wall in, its door, and its grounds (as its other designs have them) */
const XS_HOUSES={
 tpl_house:{x0:-13,x1:13,z0:-8,z1:8,H:4.6,y:-.24,b:0,sides:{N:true,W:[-8.03,2],E:true},door:-4,seed:920,
  ground:(K,XM,gid)=>xHouseGround(K,XM,gid,{seed:61,cw:30,cd:12,cx:-4,cz:-18.5,beds:[],trees:[[-19,-4],[19,-12,1.2],[-23,-19],[22,-25],[-10,-31,1.1],[8,-32],[-30,-28,1.2],[30,-4]],back:-38,hw:73,z0:15})},
 tpl_estate:{x0:-22,x1:22,z0:-22,z1:8,H:5,y:-.24,b:0,sides:{N:true,W:[-22.03,-7],E:[-22.03,-7]},door:0,seed:930,
  ground:(K,XM,gid)=>xHouseGround(K,XM,gid,{seed:67,cw:12,cd:16,cz:-41.6,beds:[],trees:[[-30,-12],[32,-16,1.2],[-36,-36,1.1],[36,-40],[-16,-50,1.2],[16,-52],[-48,-2],[48,-6,1.2]],back:-52,hw:92,z0:16})},
 tpl_glass:{x0:-20,x1:20,z0:-17,z1:9,H:4.4,y:-.24,b:0,sides:{N:true},door:0,seed:940,
  ground:(K,XM,gid)=>{const y=-.24;K.ground(XM.T('gravel',{color:0xd8ccb8}),7,40,0,y+.02,-53);arBack(K,gid,-47,90,21);}},
 tpl_beach:{x0:-14,x1:14,z0:-8,z1:8,H:4.8,y:-1.6,b:-1.6,sides:{N:true,W:true},door:-1,seed:950,
  ground:(K,XM,gid,R)=>{const GL=-1.6;K.ground(XM.T('gravel',{color:0xe8dcc0}),30,10,0,GL+.02,-17);K.trees('dune',xScatter(R,80,0,-14,14,46,(x,z)=>z<-21||Math.abs(x)>17).map(([x,z])=>[x,z,GL,.9+R()*.6]),951);K.palms([[-26,-14,GL,9],[24,-18,GL,10]]);}},
 tpl_mansion:{x0:-30,x1:30,z0:-28,z1:12,H:9,y:-.24,b:0,sides:{N:true,W:[-28.03,-10],E:[-28.03,-10]},door:0,seed:960,
  ground:(K,XM,gid)=>{const y=-.24,gv=XM.T('gravel',{color:0xd8d6d0});K.ground(gv,64,30,0,y+.03,-53);K.ground(gv,8,120,0,y+.03,-131);arBack(K,gid,-58,110,22);}},
 tpl_lodge:{x0:-10.6,x1:10.6,z0:-8.35,z1:8.35,H:4.6,y:-.24,b:0,sides:{N:true,W:true,E:true},ridge:'z',openS:true,minRidge:10.4,snow:true,door:-4,seed:970,
  ground:(K,XM,gid,R)=>{const y=-.24;K.ground(XM.T('gravel',{color:0xd8d4cc}),3,30,0,y+.02,-26);K.trees('snowpine',xScatter(R,30,0,0,16,70,(x,z)=>z<4||Math.abs(x)>28).map(([x,z])=>[x,z,y,.9+R()*.7]),971);xBack(K,0xf2f6fa,-38,-.24,70,14);}},
 tpl_loft:{x0:-13,x1:13,z0:-8,z1:8,H:7.4,y:-.3,b:0,sides:{N:true,W:true,E:true},bandsS:[[0,.9],[5.4,7.4]],door:0,seed:980,rows:[[.8,2.4],[4.2,2.4]],
  ground:(K,XM,gid,R)=>{const top=arLoftHill(K,XM);K.ground(XM.T('asphalt'),40,22,0,top+.02,-22);K.trees('round',[[-32,-30],[-38,-52],[30,-40],[36,-64],[-22,-72],[12,-78]].map(([x,z])=>[x,z,top,.9+R()*.4]),981);}},
 tpl_castle:{x0:-28,x1:28,z0:-15,z1:15,H:13,y:-.24,b:0,minRise:8.8,sides:{N:true,W:[-15.03,15.8],E:[-15.03,15.8]},door:0,seed:990,
  ground:(K,XM,gid,R)=>{const y=-.24,P=arPlace(gid);K.ground(XM.T('gravel',{color:0xc0b8a8}),66,46,0,y+.02,-40);K.ground(XM.T('gravel',{color:0xc0b8a8}),6,90,0,y+.02,-108);
   K.trees(P.tree,[[-52,-26],[54,-38],[-56,-72],[52,-78],[-32,-92],[30,-98],[-64,0],[66,-6]].map(([x,z])=>[x,z,y,(1+R()*.4)*P.ts]),991);xBack(K,viewTop(gid),-87,-.24,98,24);}},
 ranch:{x0:-15,x1:15,z0:-8,z1:8,H:4.2,y:-.24,b:0,sides:{N:true,W:true,E:true},door:-6,snow:true,seed:1000,ground:(K,XM)=>estGround(K,XM,EST_RANCH_GROUND)},
 redwood:{x0:-17,x1:17,z0:-10,z1:10,H:7,y:-.24,b:0,sides:{N:true,W:true,E:true},door:2,seed:1010,ground:(K,XM)=>estGround(K,XM,EST_RED_GROUND)},
 mesa:{x0:-26,x1:26,z0:-22,z1:12,H:8.7,y:-.24,b:0,sides:{N:true,W:true,E:true},door:0,seed:1020,rows:[[.6,3.2],[5.2,2.8]],ground:(K,XM)=>estGround(K,XM,EST_MESA_GROUND)}};
const XS_PICKS={
 tpl_house:[['scandi','Nordic Gable',720000,'Black-stained boards up to a steep black roof with no eaves, tall oak-framed picture windows, a deck at the door, a steel flue, birches.'],
  ['victorian','Painted Lady',760000,'Sage clapboard and white trim, a corner turret under a shingled cone, a porch on turned posts with a balustrade, tall windows under cornices, roses.',{tint:0xa9c2b4}]],
 tpl_estate:[['brutal','Brutalist',2700000,'Board-marked concrete, deep concrete boxes round every window, a roof slab cantilevered far over the door, a stair tower lit by one slit, grasses.'],
  ['moorish','Riad',2900000,'White limewash, a band of teal tile, horseshoe windows in stone, stepped merlons, a domed tower, a fountain court of orange trees, palms.']],
 tpl_glass:[['mirror','Mirror House',5200000,'A front of mirror glass between black fins that gives the garden back to itself, a thin black roof, a reflecting pool either side of the door.'],
  ['tropical','Tropical Modern',5600000,'White render on a stone plinth, teak screens in panels between the glass, a deep roof planted with sedum, palms, agave and bougainvillea.']],
 tpl_beach:[['medi','Riviera Villa',1700000,'Warm stucco under a clay hip roof, green shutters, a loggia of stone columns at the door, cypress, olives and lavender down to the sand.',{tint:0xecc8a0}],
  ['victorian','Seaside Gingerbread',1900000,'Pale blue clapboard and white trim, a turret on the corner, a porch on turned posts over the dunes, steps down to the beach.',{tint:0xa8c8dc}]],
 tpl_mansion:[['palazzo','Palazzo',13500000,'Limestone over a rusticated base, pilasters between pedimented windows, a cornice and balustrade, an Ionic portico, cypress and urns.'],
  ['corten','Corten & Glass',12000000,'Weathering steel over a gabion plinth, tall slot windows, a steel blade by the door, planters of grass along the court.']],
 tpl_lodge:[['farm','Mountain Farmhouse',1000000,'White board and batten, black windows, a black metal roof under snow, a porch the width of the house, a brick chimney.'],
  ['corten','Corten Cabin',1150000,'Rusted steel above a stone plinth, slot windows, a flat black roof, a steel blade by the door, grasses in steel planters.']],
 tpl_loft:[['brutal','Brutalist Block',540000,'Concrete with deep window boxes, a roof slab out over the door, a stair tower with a slit of light, grasses on the hill.'],
  ['deco','Streamline Moderne',580000,'White render, round corner towers banded in glass, ribbon windows under eyebrows, teal and coral speed lines, a fin over the door.']],
 tpl_castle:[['palazzo','Palazzo Reale',7600000,'A royal palace in limestone: rusticated base, pilasters, three tiers of pedimented windows, a balustrade, a great portico, cypress avenues.'],
  ['medi','Castello Toscano',6800000,'The great hall as a Tuscan villa: warm stucco under a steep clay hip roof, green shutters in three tiers, a loggia of stone columns, cypress and olives.',{tint:0xe2b88a}]],
 ranch:[['farm','White Farmhouse',460000,'White board and batten, black windows, a black metal roof under snow, a porch the width of the house, a brick chimney.'],
  ['scandi','Nordic Lodge',500000,'Black-stained boards, a steep roof with no eaves, oak-framed picture windows, a deck, a steel flue, birches in the snow.']],
 redwood:[['corten','Corten Retreat',1300000,'Weathering steel over a gabion plinth among the redwoods, tall slot windows, a flat roof, a steel blade at the door.'],
  ['mirror','Mirror Cabin',1700000,'Mirror glass between black fins, so the house all but disappears into the forest, a thin black roof, a reflecting pool.']],
 mesa:[['moorish','Riad',7000000,'White limewash and teal tile, horseshoe windows in two tiers, merlons, a domed tower, a fountain court of orange trees, palms.'],
  ['medi','Spanish Colonial',7500000,'Ochre stucco under a clay hip roof, shutters, a loggia of stone columns, cypress, olive and lavender in the desert.',{tint:0xd8a878}]]};
Object.entries(XS_PICKS).forEach(([base,list])=>{const L=EXT_DESIGNS[base],F=XS_HOUSES[base];if(!L||!F)return;
  list.forEach(([style,name,price,blurb,o])=>{const FF=Object.assign({},F,o||{});L.push({id:'xs_'+style,name,price,blurb,build:(K,XM,gid)=>xsBuild(K,XM,gid,FF,style)});});});
/* the towers: a concrete egg-crate or a bronze diagrid up the tower, and a crown to match */
function xsTowerSkin(K,XM,kind,bx,y0,y1,skipS){const {x0,x1,z0,z1}=bx,m=kind==='brutal'?XM.T('conc',{color:0xc8c2b8,roughness:.9}):XM.M({color:0x7a5a36,roughness:.35,metalness:.85});
  [['N',z0,-1,'x',x0,x1],['S',z1,1,'x',x0,x1],['W',x0,-1,'z',z0,z1],['E',x1,1,'z',z0,z1]].forEach(([k,p,o,ax,a,b])=>{
    const put=(u,y,len,h,d,th)=>ax==='x'?K.box(m,len,h,th,u,y,p+o*d):K.box(m,th,h,len,p+o*d,y,u),segs=skipS&&k==='S'?[[y0,skipS[0]],[skipS[1],y1]]:[[y0,y1]];
    if(kind==='brutal')segs.forEach(([ya,yb])=>{if(yb-ya<1)return;for(let u=a+1.6;u<b-1;u+=3.2)put(u,(ya+yb)/2,.45,yb-ya,.55,1.1);for(let y=ya+4.2;y<yb;y+=4.2)put((a+b)/2,y,b-a+1.2,.4,.6,1.2);});
    else segs.forEach(([ya,yb])=>{const Hd=8.4,W=(b-a)/4,A=(u,yy)=>ax==='x'?[u,yy,p+o*.35]:[p+o*.35,yy,u];for(let y=ya;y+Hd<=yb+.01;y+=Hd)for(let i=0;i<4;i++){const ua=a+i*W,ub=ua+W;arBeam(K,m,...A(ua,y),...A(ub,y+Hd),.32,.32);arBeam(K,m,...A(ub,y),...A(ua,y+Hd),.32,.32);}
      for(let y=ya;y<=yb;y+=Hd)put((a+b)/2,y,b-a+.7,.3,.35,.4);});});return m;}
function extAptSkin(kind){return (K,XM,gid)=>{arAptBody(K,XM);const m=xsTowerSkin(K,XM,kind,{x0:-19,x1:19,z0:-15,z1:7.33},-80,38.6,[-.6,4.9]);
  if(kind==='brutal'){K.box(m,40,3.4,24.4,0,40.3,-3.83);K.box(m,14,4,10,0,43.6,-3.83);[-12,12].forEach(x=>K.box(XM.glow,6,1.2,.05,x,40.3,-16.06));}
  else{K.box(XM.glow,30,5,16,0,41.2,-3.83);arBox(K,m,-15.3,38.6,-12.2,15.3,38.9,4.5);arBox(K,m,-15.3,43.6,-12.2,15.3,43.9,4.5);for(let x=-15;x<=15;x+=3)[-12,4.3].forEach(z=>K.box(m,.25,5,.25,x,41.2,z));K.cyl(m,.3,.5,14,0,50.9,-3.83,10);}
  xCityBack(K,0,-4,12,55,true);};}
function extPentSkin(kind){return (K,XM,gid)=>{const cc=XM.T('conc',{color:0xc8c2b8,roughness:.9}),bz=XM.M({color:0x7a5a36,roughness:.35,metalness:.85});
  arPentTop(K,XM,kind==='brutal'?{wall:cc,roof:false}:{});K.box(XM.cur,38.73,230,28.73,3.03,-115.35,3.03);const m=xsTowerSkin(K,XM,kind,{x0:-16.33,x1:22.4,z0:-11.33,z1:17.4},-100,-.4);
  if(kind==='brutal'){K.ring(cc,-16,16,-11,11,6.4,8.6,.4,'',.7);K.box(cc,8,3,6,-8,8.3,-6);K.box(XM.glow,6,.8,.05,-8,8.3,-9.03);}
  else{for(let x=-15.5;x<=15.5;x+=1.4)K.box(bz,.14,6.4,.3,x,3.2,-11.5);for(let z=-10.5;z<=10.5;z+=1.4)K.box(bz,.3,6.4,.14,-16.5,3.2,z);K.ring(bz,-16,16,-11,11,6.9,7.4,.3,'',.3);K.cyl(bz,.25,.4,10,0,12.4,0,10);}
  xCityBack(K,3,3,17,63,false);};}
EXT_DESIGNS.tpl_apt&&EXT_DESIGNS.tpl_apt.push({id:'xs_brutal',name:'Brutalist Tower',price:240000,blurb:'Concrete fins and floor slabs make an egg-crate up the whole tower, a heavy concrete crown with a plant room and lit slots.',build:extAptSkin('brutal')},
  {id:'xs_bronze',name:'Bronze Diagrid',price:280000,blurb:'A bronze diagrid braced across every face, two floors to a bay, crowned by a glass lantern on bronze posts and a mast.',build:extAptSkin('bronze')});
EXT_DESIGNS.tpl_pent&&EXT_DESIGNS.tpl_pent.push({id:'xs_brutal',name:'Concrete Crown',price:4300000,blurb:'Concrete fins and slabs up the tower, the penthouse walled in concrete under a thick crown with a lit plant room.',build:extPentSkin('brutal')},
  {id:'xs_bronze',name:'Bronze Lantern',price:4900000,blurb:'A bronze diagrid up the tower and bronze fins round the penthouse, a bronze band at the roof and a mast.',build:extPentSkin('bronze')});
/* the cliff house and the hangar: two new finishes on their own builders */
EXT_DESIGNS.azur&&EXT_DESIGNS.azur.push({id:'xs_sand',name:'Sandstone & Teak',price:10000000,blurb:'Honey sandstone and teak roof plates, teak fins and fascias, bronze details: the house warm against the sea.',
   build:(K,XM)=>extAzurBuild(K,XM,{wall:XM.T('limestone',{color:0xd8b88a}),roof:XM.M({color:0x6a4a32,roughness:.6}),fascia:XM.M({color:0x8a5a34,roughness:.5}),fin:XM.M({color:0x8a5a34,roughness:.5}),accent:XM.bronze})},
  {id:'xs_verd',name:'Verdigris',price:11000000,blurb:'Pale concrete under copper gone green: patinated roof plates, fins and fascias, dark slate details.',
   build:(K,XM)=>extAzurBuild(K,XM,{wall:XM.T('conc',{color:0xa6aaa2}),roof:XM.T('patina'),fascia:XM.T('patina'),fin:XM.T('patina'),accent:XM.M({color:0x2e3a34,roughness:.5})})});
EXT_DESIGNS.neonarcade&&EXT_DESIGNS.neonarcade.push({id:'xs_olive',name:'Olive Drab',price:1300000,blurb:'A wartime field hangar: olive corrugated iron over khaki render, dark steel, stencilled lettering on the gable.',
   build:(K,XM)=>hgExt(K,XM,{roof:hgCorr(XM,0x5a6040,.25),wall:XM.M({color:0xb8ac88,roughness:.85}),trim:XM.M({color:0x3a4030,roughness:.6,metalness:.3}),door:hgCorr(XM,0x6a7050),accent:XM.M({color:0x2a2c24,roughness:.6}),sign:'#e8e2c8'})},
  {id:'xs_polished',name:'Polished Aluminium',price:1800000,blurb:'Mirror-bright aluminium from the vault to the doors, deep blue steel and lettering, like an airliner fresh from the factory.',
   build:(K,XM)=>hgExt(K,XM,{roof:hgCorr(XM,0xeef2f6,.9),wall:XM.M({color:0xd8dde2,roughness:.25,metalness:.85}),trim:XM.M({color:0x1e4a8a,roughness:.4,metalness:.4}),door:hgCorr(XM,0xdfe4ea,.85),accent:XM.M({color:0x1e4a8a,roughness:.5}),sign:'#1e4a8a'})});
