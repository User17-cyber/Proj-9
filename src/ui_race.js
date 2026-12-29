/* =====================================================================
   PICKING AN EVENT, AND THE SCREEN WHILE YOU DRIVE IT (v198).
   ===================================================================== */
/* ---- every circuit drawn from the road itself, the way the map on track shows it ---- */
const UI_PATH={};
function uiTrackPath(T){if(UI_PATH[T.id])return UI_PATH[T.id];const p=trackGeom(T).pts;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;p.forEach(q=>{x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z);});
  const s=100/Math.max(x1-x0,z1-z0),X=q=>((x1-q.x)*s).toFixed(1),Z=q=>((z1-q.z)*s).toFixed(1);let d='';for(let i=0;i<p.length;i+=5)d+=(i?'L':'M')+X(p[i])+' '+Z(p[i]);
  return UI_PATH[T.id]={d:d+'Z',w:(x1-x0)*s,h:(z1-z0)*s,sx:X(p[0]),sz:Z(p[0])};}
function uiTrackSvg(T,cls){const t=uiTrackPath(T),m=7;return `<svg class="${cls}" viewBox="${-m} ${-m} ${(t.w+2*m).toFixed(1)} ${(t.h+2*m).toFixed(1)}" aria-hidden="true"><path d="${t.d}"/><circle cx="${t.sx}" cy="${t.sz}" r="${cls==='big'?2.6:4}"/></svg>`;}
const UI_MEDAL=['','bronze','silver','gold'];
{const rt=renderTracks;renderTracks=function(){const el=$('#tracks'),top=el?el.scrollTop:0,r=rt.apply(this,arguments);if(!el)return r;el.classList.toggle('evs',state.mode==='track');
  if(state.mode==='track'){let open=null;[...el.querySelectorAll('.trk')].forEach(b=>{const T=TRACKS.find(t=>t.id===b.dataset.t);if(!T)return;const md=career.medals[T.id]||0;
      b.innerHTML=uiTrackSvg(T,'mini')+`<b>${T.name}</b><span class="tm"><span>${T.km?T.km.toFixed(1)+' km':''}</span><span>${T.laps} laps</span>${md?`<i class="md on ${UI_MEDAL[md]}" title="${UI_MEDAL[md]} medal"></i>`:''}<em>${shortMoney(placePay(T,1))}</em></span>`;
      if(!!T.open!==open){open=!!T.open;const h=document.createElement('h3');h.textContent=open?'Open country, find your own line between checkpoints':'Circuits';b.before(h);}});}
  el.scrollTop=top;return r;};}
{const ri=renderRaceInfo;renderRaceInfo=function(){const r=ri.apply(this,arguments),m=$('#uiMore');if(!m)return r;const T=state.mode==='track'&&TRACKS.find(t=>t.id===state.track),map=$('#uiMap'),c=CARS[state.carIdx];
  map.hidden=!T;if(T)map.innerHTML=uiTrackSvg(T,'big');m.innerHTML='';document.querySelectorAll('#racePay>.bonus,#racePay>.minus,#racePay>.medal').forEach(e=>m.append(e));m.parentElement.hidden=!m.childElementCount;
  $('#raceCar').innerHTML=`<span>${c.name}</span>${uiPlate(uiRate(c))}`;const s=$('#raceMenu .trk.sel');if(s&&!$('#raceMenu').hidden)s.scrollIntoView({block:'nearest'});return r;};}
{const om=openRaceMenu;openRaceMenu=function(){const r=om.apply(this,arguments);const s=$('#raceMenu .trk.sel');if(s&&!$('#raceMenu').hidden)s.scrollIntoView({block:'nearest'});return r;};}
/* the arrows walk the events as they stand on screen */
function uiPickEvent(x,y){const L=[...document.querySelectorAll('#tracks .trk')];if(!L.length)return;let i=L.findIndex(b=>b.classList.contains('sel'));if(i<0)i=0;
  if(x){L[(i+x+L.length)%L.length].click();return;}const a=L[i],cx=a.offsetLeft;let best=null,bd=1e9;L.forEach(b=>{const dy=(b.offsetTop-a.offsetTop)*y;if(dy<=4)return;const d=dy*10+Math.abs(b.offsetLeft-cx);if(d<bd){bd=d;best=b;}});if(best)best.click();}
function uiRaceBuild(){const C=$('#raceMenu .card'),mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e;};
  const head=mk('div','rmh');head.append(C.querySelector('h2'),$('#modes'));const side=mk('div','rms'),scr=mk('div','rmscr'),map=mk('div');map.id='uiMap';
  const more=mk('details','rmm','<summary>Every way to earn here</summary><div id="uiMore"></div>');scr.append(map,$('#raceInfo'),$('#rivals'),$('#wager'),more);const car=$('#raceCar');car.className='rmcar';side.append(scr,car,C.querySelector('.actions'));
  const body=mk('div','rmb');body.append($('#tracks'),side);C.prepend(head,body);$('#raceStart').textContent='Start race';$('#raceBack').textContent='Back';
  /* pause: a plain list, with the sound switch that used to sit on the track */
  const P=$('#pause .card'),pa=P.querySelector('.actions');P.querySelector('.sub').innerHTML='<span id="uiPauseWhere"></span>';pa.append($('#mute'));$('#mute').className='btn';P.append(mk('div','keys','<span><kbd>P</kbd>Resume</span><span><kbd>G</kbd>Garage</span><span><kbd>C</kbd>Camera</span><span><kbd>R</kbd>Reset car</span>'));
  uiTachBuild();const t=mk('div');t.id='uiTower';$('#hud').append(t);renderTracks();updateBestLine();}
setTimeout(uiRaceBuild,0);
{const tp=togglePause;togglePause=function(){const w=$('#uiPauseWhere');if(w)w.textContent=$('#modeLabel').textContent;return tp.apply(this,arguments);};}

/* ---- results: the earnings as a statement, not a run-on line ---- */
payRow=function(p){const h=game&&game.held||0;if(h){game.held=0;p.lines.unshift(['During the race',h]);p.total+=h;}
  if(game)game.paying=true;award(p.total,'');if(game)game.paying=false;
  return `<div class="earn"><ul>${p.lines.map(([l,v])=>`<li><span>${l.replace(/ · /g,', ')}</span><b class="${v<0?'warn':''}">${v?(v<0?'−':'+')+fmtMoney(Math.abs(v)):''}</b></li>`).join('')}</ul><p><span>Earned</span><b>${fmtMoney(p.total)}</b></p></div>`;};
{const sr=showTrackResults;showTrackResults=function(){const r=sr.apply(this,arguments);const T=uiOrder();if(T.length)$('#resGrid').insertAdjacentHTML('afterbegin',`<ol class="fin">${T.map((o,i)=>`<li class="${o.me?'me':''}"><i>${i+1}</i><span>${o.name}</span></li>`).join('')}</ol>`);return r;};}

/* ---- the running order, with the gap to you ---- */
function uiOrder(){const g=game;if(!g||g.mode!=='track'||!track||!track.pts)return [];const n=track.n,L=ai.map(r=>({name:r.car.name,d:r.lap*n+r.idx,v:r.veh?r.veh.u:0}));L.push({me:true,name:CARS[state.carIdx].name,d:g.mine||0,v:player.veh.u});
  L.sort((a,b)=>b.d-a.d);if(g.pos){const i=L.findIndex(o=>o.me),[m]=L.splice(i,1);L.splice(g.pos-1,0,m);}return L;}
let uiTowerT=0;
function uiTower(){const el=$('#uiTower'),g=game,now=performance.now();if(!el)return;el.hidden=g.mode!=='track';if(el.hidden||now-uiTowerT<250)return;uiTowerT=now;const L=uiOrder(),me=L.find(o=>o.me);if(!me)return;
  el.innerHTML=L.map((o,i)=>{const d=(o.d-me.d)*(track.ds||1),s=Math.abs(d)/Math.max(18,d>0?me.v:o.v);return `<div class="${o.me?'me':''}"><i>${i+1}</i><span>${o.name}</span><b>${o.me||!g.started?'':(d>0?'−':'+')+(s>99?'99':s.toFixed(1))}</b></div>`;}).join('');}

/* ---- the dial: revs round the outside, nitrous inside, gear over speed ---- */
const UIT={};
const uiArc=(r,a0,a1)=>{const p=a=>[150+r*Math.cos(a*Math.PI/180),150+r*Math.sin(a*Math.PI/180)].map(v=>v.toFixed(2)).join(' ');return `M${p(a0)}A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${p(a1)}`;};
function uiTachBuild(){const c=$('#cluster');c.querySelector('svg').remove();c.insertAdjacentHTML('afterbegin','<svg id="uiTach" viewBox="0 0 300 300" aria-hidden="true"></svg>');UIT.svg=$('#uiTach');['#rpmtxt','#gmeter'].forEach(k=>$(k).hidden=true);
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='uiArcOld';g.style.display='none';['arcbg','arcred','arc'].forEach(k=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.id=k;g.append(p);});UIT.svg.append(g);}
function uiTach(v){const s=UIT.svg;if(!s)return;const red=v.car.redline,max=Math.ceil((red+300)/1000)*1000,A0=140,SW=260;
  if(UIT.key!==max+'/'+red){UIT.key=max+'/'+red;const old=s.querySelector('#uiArcOld');let h=`<circle cx="150" cy="150" r="148" fill="url(#uiDisc)"/><defs><radialGradient id="uiDisc"><stop offset=".55" stop-color="#0c0d0f" stop-opacity=".62"/><stop offset="1" stop-color="#0c0d0f" stop-opacity=".12"/></radialGradient></defs><path d="${uiArc(130,A0,A0+SW)}" class="tb"/><path d="${uiArc(130,A0+SW*red*.94/max,A0+SW)}" class="tr"/><path id="uiRev" d="${uiArc(130,A0,A0+SW)}" pathLength="1000" class="tf"/><path d="${uiArc(114,A0,A0+SW)}" class="nb"/><path id="uiNos" d="${uiArc(114,A0,A0+SW)}" pathLength="1000" class="nf"/>`;
    const step=max>12000?2:1;for(let k=0;k<=max/1000;k+=step){const a=(A0+SW*k*1000/max)*Math.PI/180,c=Math.cos(a),n=Math.sin(a);h+=`<text x="${(150+97*c).toFixed(1)}" y="${(150+97*n+4).toFixed(1)}" class="${k*1000>=red*.94?'hot':''}">${k}</text>`;}
    s.innerHTML=h;s.append(old);UIT.rev=s.querySelector('#uiRev');UIT.nos=s.querySelector('#uiNos');}
  const f=Math.max(0,Math.min(1,v.rpm/max))*1000;UIT.rev.setAttribute('stroke-dasharray',f.toFixed(0)+' 2000');UIT.nos.setAttribute('stroke-dasharray',(v.nos*10).toFixed(0)+' 2000');
  $('#cluster').classList.toggle('shift',v.rpm>red*.94);UIT.nos.classList.toggle('on',!!v.boosting);}
{const uh=updateHUD;updateHUD=function(){const r=uh.apply(this,arguments);const v=player.veh,h=$('#hud');if(h.dataset.mode!==game.mode)h.dataset.mode=game.mode;if(v){uiTach(v);uiTower();}return r;};}
{const dm=drawMap;drawMap=function(){if(!track||track.open)return dm.apply(this,arguments);const c=mapCtx,W=340,cv=c.canvas;if(cv.width!==W)cv.width=cv.height=W;c.clearRect(0,0,W,W);const p=track.pts,n=track.n;let M=UIT.map;
  if(!M||M.t!==track){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;p.forEach(q=>{x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z);});const s=(W-44)/Math.max(x1-x0,z1-z0);M=UIT.map={t:track,X:x=>22+((W-44)-(x1-x0)*s)/2+(x1-x)*s,Z:z=>22+((W-44)-(z1-z0)*s)/2+(z1-z)*s,P:new Path2D()};for(let i=0;i<n;i+=3)M.P[i?'lineTo':'moveTo'](M.X(p[i].x),M.Z(p[i].z));M.P.closePath();}
  c.lineJoin='round';c.strokeStyle='rgba(12,13,15,.7)';c.lineWidth=17;c.stroke(M.P);c.strokeStyle='#f3f4f1';c.lineWidth=7;c.stroke(M.P);
  const a=p[0],b=p[4%n],dx=M.X(b.x)-M.X(a.x),dz=M.Z(b.z)-M.Z(a.z),l=Math.hypot(dx,dz)||1;c.strokeStyle='#15181b';c.lineWidth=5;c.beginPath();c.moveTo(M.X(a.x)-dz/l*9,M.Z(a.z)+dx/l*9);c.lineTo(M.X(a.x)+dz/l*9,M.Z(a.z)-dx/l*9);c.stroke();
  const dot=(x,z,r,f)=>{c.beginPath();c.arc(M.X(x),M.Z(z),r,0,7);c.fillStyle=f;c.fill();c.lineWidth=4;c.strokeStyle='#15181b';c.stroke();};ai.forEach(q=>dot(q.mesh.position.x,q.mesh.position.z,9,'#a9afb5'));dot(player.veh.x,player.veh.z,13,UI.liv);};}
