/* =====================================================================
   THE GARAGE SCREEN (v198). The car fills the screen; the menus are tabs along
   the top, the cars a strip along the bottom, and everything about the one on
   the turntable sits between. Q and E walk the tabs, the arrows change car.
   ===================================================================== */
const UI={liv:'#ff6a13',ref:null,mine:false,p:0,vy:.5,open:null,pics:null};
const UI_TABS=[['','Garage'],['raceMenu','Race','#uiRace'],['shop','Customize','#customise'],['garages','Properties','#garagesBtn'],['decor','Decorate','#viewDec'],['life','Lifestyle','#lifeBtn'],['career','Career','#careerBtn']];

/* ---- the accent is the car's own paint, lifted or calmed until it reads on dark glass ---- */
function uiLivery(){const P=PAINTS[state.paint]||PAINTS[0],c=new THREE.Color(P[1]),h={};c.getHSL(h);
  if(Math.max(c.r,c.g,c.b)-Math.min(c.r,c.g,c.b)<.1)c.set(h.l>.6?'#f3f4f1':h.l>.3?'#c9ced3':'#aeb6bd');
  else{const cool=h.h>.55&&h.h<.82;c.setHSL(h.h,Math.min(.92,h.s),Math.max(cool?.64:.53,Math.min(.72,h.l)));}
  const L=.2126*Math.pow(c.r,2.2)+.7152*Math.pow(c.g,2.2)+.0722*Math.pow(c.b,2.2),r=document.documentElement.style,rgb=[c.r,c.g,c.b].map(x=>Math.round(x*255)).join(',');
  UI.liv='#'+c.getHexString();r.setProperty('--accent',UI.liv);r.setProperty('--accent2',UI.liv);r.setProperty('--acc',rgb);r.setProperty('--ink',L>.2?'#15181b':'#ffffff');}

/* ---- the class plate: the same overall rating the rivals are matched on, out of 1000 ---- */
const UI_CLASS=[['X',850,'#ff4f78'],['S',700,'#ff8a3d'],['A',610,'#ffd23f'],['B',520,'#4fd08d'],['C',420,'#58b4ff'],['D',0,'#a7b0b8']];
function uiRate(c){const v=Math.min(999,Math.round(carRating(tunedCar(c))*1000)),k=UI_CLASS.find(k=>v>=k[1]);return {v,k:k[0],col:k[2]};}
const uiPlate=r=>`<span class="cls" style="--k:${r.col}"><b>${r.k}</b><i>${r.v}</i></span>`;
const uiMake=c=>c.concept?'Concept':c.make||'Lamborghini';

/* ---- the strip of cars ---- */
renderCarList=function(){const el=$('#carlist');if(!el)return;
  if(el.childElementCount!==CARS.length){el.innerHTML=CARS.map((c,i)=>`<button class="car" data-i="${i}" aria-label="${c.name}"><img alt="" loading="lazy" draggable="false"><b>${c.name}</b><span class="cr"></span></button>`).join('');
    el.querySelectorAll('.car').forEach(b=>b.onclick=()=>{if(!el._drag)selectCar(+b.dataset.i);});}
  const P=window.SGP_PICS;[...el.children].forEach((b,i)=>{const c=CARS[i],own=carOwned(c),sel=i===state.carIdx,r=uiRate(c),cr=(own?'':`<em>${shortMoney(c.cost)}</em>`)+uiPlate(r);
    b.classList.toggle('sel',sel);b.classList.toggle('own',own);b.hidden=UI.mine&&!own&&!sel;if(P&&P[c.id]&&!b._pic){b._pic=1;b.firstChild.src=P[c.id];}if(b._cr!==cr){b._cr=cr;b.lastChild.innerHTML=cr;}});
  const n=CARS.filter(carOwned).length,a=$('#uiAll'),m=$('#uiMine');if(a){a.textContent=`All ${CARS.length}`;m.textContent=`Yours ${n}`;a.classList.toggle('on',!UI.mine);m.classList.toggle('on',UI.mine);}};
function uiStepCar(d){let i=state.carIdx;for(let k=0;k<CARS.length;k++){i=(i+d+CARS.length)%CARS.length;if(!UI.mine||carOwned(CARS[i]))break;}selectCar(i);}
{const sc=selectCar;selectCar=function(){const r=sc.apply(this,arguments);const b=$('#carlist .sel'),el=$('#carlist');if(b&&el)el.scrollTo({left:b.offsetLeft-(el.clientWidth-b.offsetWidth)/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return r;};}

/* ---- figures: each bar against the garage's best, with a tick where your own car stands ---- */
function uiFigures(c){return {Power:[Math.round(c.ps*(c.pwr||1)),'PS',v=>Math.sqrt(Math.min(1,v/2400))],'0–60 mph':[+c.zero60,'s',v=>Math.min(1,Math.sqrt(1.5/v))],'Top speed':[c.top,'mph',v=>Math.min(1,v/330)],Weight:[c.kg,'kg',v=>Math.min(1,Math.sqrt(650/v))],Handling:[handlingScore(c),'',v=>v/100],Durability:[c.durability,'',v=>v/100]};}
renderSpecs=function(){const base=CARS[state.carIdx],c=tunedCar(base),own=carOwned(base);
  if(own&&UI.open!=='shop'){UI.was=UI.ref;UI.ref=base.id;}const ref=own?null:CARS.find(x=>x.id===UI.ref)||CARS.find(carOwned),A=uiFigures(c),B=ref&&uiFigures(tunedCar(ref));
  $('#specs').innerHTML='<dl>'+Object.entries(A).map(([k,[v,u,f]])=>{const w=f(v)*100,x=B?f(B[k][0])*100:null;return `<div><dt>${k}</dt><dd>${k==='0–60 mph'?v.toFixed(1):v.toLocaleString('en-US')}${u?` <small>${u}</small>`:''}</dd><i class="ub" style="--w:${w.toFixed(1)}%${x!=null?`;--x:${x.toFixed(1)}%`:''}">${x!=null?'<s></s>':''}</i></div>`;}).join('')+'</dl>'+
    (ref?`<p class="ref"><s></s>Your ${ref.name}</p>`:'')+`<p class="bl">${c.blurb}</p>`+
    (base.cost&&own?`<button class="btn sm sell ${sellArmed===base.id?'armed':''}" id="sellBtn">${sellArmed===base.id?'Confirm sale for '+fmtMoney(sellValue(base)):'Sell for '+fmtMoney(sellValue(base))}</button>`:'');
  const sb=$('#sellBtn');if(sb)sb.onclick=()=>sellCar(base);
  const m=$('#uiMake'),r=$('#uiRow');if(m){m.textContent=(base.concept?'':base.year+' ')+uiMake(base);r.innerHTML=uiPlate(uiRate(base))+[c.engine,c.gears+'-speed',c.drive,c.tuned?'Tuned':''].filter(Boolean).map(t=>`<span>${t}</span>`).join('');}
  uiLivery();};

/* ---- moving between screens ---- */
const uiOpenId=()=>{const d=[...document.querySelectorAll('.dialog')].find(d=>!d.hidden);return d?d.id:'';};
function uiCloseAll(){if(decPlacing)cancelPlace();if(!$('#life').hidden)closeLife();if(!$('#decor').hidden)closeDecor();if(!$('#garages').hidden)$('#garagesClose').onclick();if(!$('#savePanel').hidden)$('#saveClose').onclick();
  ['shop','career','settings','licensing','raceMenu','displays'].forEach(k=>{$('#'+k).hidden=true;});}
function uiGo(id){if(state.screen!=='garage'||id===uiOpenId())return;uiCloseAll();if(!id)return;const t=UI_TABS.find(t=>t[0]===id);if(id==='raceMenu'){openRaceMenu();return;}$(t[2]).click();}
function uiStepTab(d){const o=uiOpenId(),T=UI_TABS.filter(t=>t[0]!=='raceMenu'||carOwned(CARS[state.carIdx]));let i=T.findIndex(t=>t[0]===o);uiGo(T[((i<0?0:i)+d+T.length)%T.length][0]);}
function uiSync(){const o=uiOpenId();if(o!==UI.open){UI.open=o;document.querySelectorAll('#uiNav button').forEach(b=>{const on=(b.dataset.s||'')===(o==='displays'?'':o);b.classList.toggle('on',on);b.toggleAttribute('aria-current',on);});
  [['#settingsBtn','settings'],['#saveBtn','savePanel'],['#licBtn','licensing']].forEach(([k,s])=>$(k).classList.toggle('on',s===o));document.body.classList.toggle('ui-sheet',!!o);const c=$('#uiCam');if(c)c.classList.remove('open');}}

/* ---- the camera makes room: the car stands in whatever the sheet leaves, and above the strip when there is none ---- */
function uiCam(dt){const W=innerWidth,H=innerHeight,o=UI.open,d=o&&$('#'+o),card=d&&!d.hidden&&!d.classList.contains('dock')&&o!=='raceMenu'?d.querySelector('.card'):null;
  let p=card?card.getBoundingClientRect().right/W:0;if(p>.85)p=0;const bare=lookMode||freeCam||gview.win,y=bare?.5:card?.53:o&&o!=='raceMenu'?.46:.4,k=UI.snap||matchMedia('(prefers-reduced-motion:reduce)').matches?1:1-Math.exp(-dt*9);UI.snap=false;
  UI.p+=(p-UI.p)*k;UI.vy+=(y-UI.vy)*k;if(Math.abs(p-UI.p)<.0005)UI.p=p;if(Math.abs(y-UI.vy)<.0005)UI.vy=y;
  if(!UI.p&&UI.vy===.5){if(camera.view&&camera.view.enabled)camera.clearViewOffset();return;}
  const z=1+(gview.out?1.4*UI.p:bare?0:.12*UI.p-.2*(1-UI.p)*(card||garageCam&&garageCam.frame||W<H*1.2?0:1)),cx=UI.p+(1-UI.p)/2;camera.setViewOffset(W,H,W/2-cx*W*z,H/2-UI.vy*H*z,W*z,H*z);}
ppCam=function(){};
{const gv=garageView;garageView=function(dt){const r=gv.apply(this,arguments);uiCam(dt||.016);return r;};}
{const sr=startRace;startRace=function(){const was=state.screen,r=sr.apply(this,arguments);if(state.screen==='race'){if(camera.view&&camera.view.enabled)camera.clearViewOffset();if(was!=='race')UI.snap=true;}return r;};}
/*<ui-init>*/
