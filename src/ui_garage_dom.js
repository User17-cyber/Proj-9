/* ---- the garage's own page: moved into place once, then left to the code that already drives it (v198) ---- */
function uiBuild(){const G=$('#garage'),H=G.querySelector('header'),M=G.querySelector('main'),F=G.querySelector('footer'),mk=(t,id,html)=>{const e=document.createElement(t);if(id)e.id=id;if(html)e.innerHTML=html;return e;};
  const nav=mk('nav','uiNav');nav.setAttribute('aria-label','Menus');nav.append(mk('kbd','','Q'));
  UI_TABS.forEach(([s,name,sel])=>{let b=sel&&$(sel);if(!b){b=mk('button',sel?sel.slice(1):'');b.onclick=()=>uiGo(s);}b.className='nt'+(b.classList.contains('badge')?' badge':'');b.textContent=name;b.dataset.s=s;nav.append(b);
    if(sel&&s!=='raceMenu')b.addEventListener('click',e=>{if(uiOpenId()===s){e.stopImmediatePropagation();return;}uiCloseAll();},true);});
  nav.append(mk('kbd','','E'));const right=mk('div','uiRight');const w=H.querySelector('.wordmark');w.after(nav);right.append(...[...H.children].filter(e=>e!==w&&e!==nav),G.querySelector('.util'));H.append(right);
  right.querySelectorAll('.ubtn').forEach(b=>b.addEventListener('click',()=>uiCloseAll(),true));
  const car=mk('div','uiCar','<div id="uiMake"></div>'),st=$('#stage');car.append($('#stageName'),mk('div','uiRow'),F.querySelector('.gocol'));M.append(car,$('#specs'));
  const cam=mk('div','uiCam','<button class="vbtn" id="uiCamBtn" aria-expanded="false">Camera</button>'),vb=$('#viewbar');cam.append(vb);M.append(cam);$('#uiCamBtn').onclick=()=>{const on=cam.classList.toggle('open');$('#uiCamBtn').setAttribute('aria-expanded',on);};
  const bar=mk('div','uiBar','<div id="uiFilter" role="group" aria-label="Cars shown"><button class="vbtn" id="uiAll"></button><button class="vbtn" id="uiMine"></button></div><div id="uiKeys"><span><kbd>←</kbd><kbd>→</kbd>Change car</span><span><kbd>Enter</kbd>Race</span><span><kbd>H</kbd>Hide menus</span></div>');
  $('#uiKeysHost');F.innerHTML='';F.append(bar,$('#carlist'));bar.querySelector('#uiKeys').append($('#viewHint'));$('#carlist').classList.remove('panel');$('#specs').classList.remove('panel');
  $('#uiAll').onclick=()=>{UI.mine=false;renderCarList();};$('#uiMine').onclick=()=>{UI.mine=true;renderCarList();};
  const cl=$('#carlist');cl.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){cl.scrollLeft+=e.deltaY;e.preventDefault();}},{passive:false});
  document.body.append($('#cash'));   // the money and message line has to show in the garage as well as on track
  new MutationObserver(uiSync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']});
  document.addEventListener('keydown',uiKey,true);renderCarList();renderSpecs();uiSync();
  loadScript('models/car_pics.js',60000).then(renderCarList).catch(()=>{});}
function uiKey(e){const t=e.target,k=e.code;if(state.screen!=='garage'||!$('#loading').hidden||e.metaKey||e.ctrlKey||e.altKey||(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))||lookMode||freeCam||decPlacing)return;
  const o=uiOpenId(),stop=()=>{e.preventDefault();e.stopImmediatePropagation();};
  if((k==='Enter'||k==='Space')&&t&&t.matches&&t.matches('button:focus-visible,summary:focus-visible')&&!t.closest('#carlist')){e.stopImmediatePropagation();return;}   // the focused button, not the race
  if(k==='KeyQ'||k==='KeyE'){stop();if(!e.repeat)uiStepTab(k==='KeyE'?1:-1);return;}
  if(o==='garages')return;
  const x=k==='ArrowRight'||k==='KeyD'?1:k==='ArrowLeft'||k==='KeyA'?-1:0,y=k==='ArrowDown'||k==='KeyS'?1:k==='ArrowUp'||k==='KeyW'?-1:0;
  if(!x&&!y)return;if(o==='raceMenu'){stop();uiPickEvent(x,y);return;}if(o&&o!=='shop')return;stop();if(!e.repeat)uiStepCar(x||y);if(o==='shop')renderShop();}
setTimeout(uiBuild,0);

(function(){const s=document.createElement('style');s.id='uiGarageCss';s.textContent=`
#garage{padding:0;gap:0}
#garage::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(rgba(12,13,15,.72),rgba(12,13,15,0) 130px),linear-gradient(0deg,rgba(12,13,15,.9),rgba(12,13,15,.62) 190px,rgba(12,13,15,.3) 340px,rgba(12,13,15,0) 480px)}
body.ui-sheet #garage::before{background:linear-gradient(rgba(12,13,15,.86),rgba(12,13,15,.6) var(--nav),rgba(12,13,15,0) 130px)}#garage.look::before{display:none}
#garage header{position:relative;z-index:1;height:var(--nav);min-height:0;padding:0 28px;gap:28px;justify-content:flex-start}
#garage header .wordmark{padding:0;background:none;border:0;backdrop-filter:none;font-size:15px;white-space:nowrap}.wordmark b{color:inherit}
#uiNav{display:flex;align-items:center;gap:2px;min-width:0}#uiNav kbd{margin:0 6px}
.nt{position:relative;font-weight:500;font-size:17px;line-height:1;padding:11px 14px;border-radius:var(--r);color:var(--text);white-space:nowrap;text-shadow:0 1px 8px rgba(0,0,0,.6)}
.nt:hover{background:rgba(255,255,255,.14)}.nt.on{background:var(--plate);color:var(--onplate);text-shadow:none}
#careerBtn.badge::after{top:4px;right:3px;width:9px;height:9px;box-shadow:none}
#uiRight{margin-left:auto;display:flex;align-items:center;gap:14px}#garage .money.pill{white-space:nowrap;padding:0;background:none;border:0;backdrop-filter:none;font-size:20px;text-shadow:0 1px 8px rgba(0,0,0,.6)}#garage .money.pill small{display:none}
.util{gap:0}.ubtn{font-weight:500;font-size:15px;color:var(--text);padding:9px 11px;border-radius:var(--r)}.ubtn:hover{background:rgba(255,255,255,.14)}#garage .ubtn.on{background:var(--plate);color:var(--onplate);text-shadow:none}
#garage main{position:relative;display:block;flex:1;min-height:0}
#stage{position:fixed;inset:var(--nav) 0 0}#garage footer{position:relative;display:block;padding:0 0 18px}
#uiCar{position:absolute;left:28px;bottom:16px;max-width:min(640px,60vw);pointer-events:none}#uiCar button{pointer-events:auto}
#uiMake{font-size:18px;font-weight:500;margin-bottom:4px}
#stageName{font-family:var(--mark);font-weight:400;font-size:clamp(26px,3.3vw,46px);line-height:1.16;text-align:left;letter-spacing:-.02em;text-shadow:0 2px 20px rgba(0,0,0,.5);text-wrap:balance}
#uiRow{display:flex;flex-wrap:wrap;align-items:center;gap:6px 18px;margin:14px 0 20px;font-size:16px}
.cls{display:inline-flex;align-items:stretch;font-family:var(--mark);font-size:13px;line-height:1;border-radius:4px;overflow:hidden;background:var(--plate);color:var(--onplate)}.cls b{font-weight:400;padding:6px 8px;background:var(--k);color:#15181b!important}.cls i{font-style:normal;padding:6px 8px;color:var(--onplate)}
.gocol{flex-direction:row;align-items:center;gap:18px}
#go{font-weight:600;font-size:21px;line-height:1;padding:17px 44px;border-radius:var(--r);background:var(--accent);color:var(--ink)}#go:hover,#go.buy:hover{background:var(--accent);filter:brightness(1.1)}#go.buy{background:var(--plate);color:var(--onplate)}
.best{font-weight:500;font-size:16px;color:var(--muted);padding:0}.best b{color:var(--record);font-weight:600}
#specs{position:absolute;right:28px;bottom:16px;width:350px;max-height:none;padding:16px 18px;gap:0;border-radius:var(--r);background:rgba(18,20,23,.72);display:block;overflow:visible}
#specs dl{display:grid;gap:9px;margin:0}#specs dl>div{display:grid;grid-template-columns:1fr auto;align-items:baseline;gap:4px 12px}#specs dt{font-size:15px;color:var(--text)}#specs dd{margin:0;font-weight:600;font-size:17px;font-variant-numeric:tabular-nums}#specs dd small{font-weight:400;font-size:14px;color:rgba(255,255,255,.72)}
.ub{grid-column:1/-1;position:relative;height:4px;background:rgba(255,255,255,.2)}.ub::before{content:"";position:absolute;inset:0 auto 0 0;width:var(--w);background:var(--plate);transition:width .28s cubic-bezier(.2,.8,.2,1)}.ub s,.ref s{position:absolute;left:var(--x);top:-4px;bottom:-4px;width:3px;margin-left:-1px;background:var(--accent)}
#specs .ref{position:relative;padding-left:12px;margin-top:10px;font-size:14px;color:var(--text)}.ref s{left:1px;top:3px;bottom:3px}
#specs .bl{margin-top:12px;font-size:14px;line-height:1.45;color:var(--text);opacity:.82;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
#specs .sell{width:auto;margin-top:12px}
#uiCam{position:absolute;right:28px;top:10px;display:flex;flex-direction:column;align-items:flex-end;gap:4px;z-index:1}#uiCam .vbtn{background:rgba(24,26,29,.62)}#uiCam .vbtn:hover{background:rgba(60,64,70,.8)}#uiCam .vbtn.on{background:var(--plate)}
#viewbar{position:static;transform:none;display:none;flex-direction:column;align-items:flex-end;gap:4px}#uiCam.open #viewbar{display:flex}#viewbar .vbtn{font-size:14px;color:var(--text);text-shadow:none;padding:7px 13px}#viewbar .vbtn.on{color:var(--onplate)}
#uiBar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 28px 8px}#uiFilter{display:flex;gap:4px}#uiFilter .vbtn{padding:6px 12px}
#uiKeys{display:flex;align-items:center;gap:20px;font-size:14px;color:var(--text)}#uiKeys kbd{margin-right:7px}#uiKeys kbd+kbd{margin-left:-4px}#uiKeys .hint{margin:0;font-size:14px;color:var(--text);opacity:.75}
#carlist{flex-direction:row;gap:6px;padding:2px 28px 6px;overflow:auto hidden;scrollbar-width:none}#carlist::-webkit-scrollbar{display:none}
.car{flex:0 0 172px;display:grid;grid-template-columns:minmax(0,1fr);gap:0;padding:6px 10px 9px;border-radius:var(--r);background:rgba(38,41,45,.72);align-content:end}
.car img{width:152px;height:65px;object-fit:contain;transition:transform .18s}.car:hover{background:rgba(74,79,86,.8)}.car:not(.own) img{filter:brightness(.62) saturate(.7)}
.car b{font-weight:500;font-size:14px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cr{display:flex;align-items:center;justify-content:space-between;flex-direction:row-reverse;margin-top:5px;min-height:19px}
.car .cls{font-size:10px}.car .cls b{font-size:10px;padding:4px 6px;line-height:1}.car .cls i{width:auto;height:auto;background:none;padding:4px 6px}.car:not(.sel) .cls{background:rgba(0,0,0,.35)}.car:not(.sel) .cls i{color:var(--text)}
.car .cr{justify-content:flex-end}.car .cr em{margin-right:auto;order:2;font-weight:500;font-size:14px;color:var(--text)}
.car.sel,.car.sel:hover{background:var(--plate)}.car.sel b,.car.sel .cr em{color:var(--onplate)}.car.sel img{filter:none;transform:scale(1.06) translateY(-2px)}.car.sel .cls{background:#d9dcd8}
#garage.look :is(#uiCar,#uiCam,footer),body.ui-sheet :is(#uiCar,#specs,#garage footer),body.ui-sheet #saveNudge{display:none}
body.ui-sheet #garage footer{display:none}body:has(#raceMenu:not([hidden])) #uiCam{display:none}
#garage.look #stage{inset:0}#lookbar{gap:4px;padding:6px;border-radius:7px;background:rgba(24,26,29,.62)}#lookbar span{font-size:14px;margin:0 8px;text-shadow:none}
#saveNudge{top:calc(var(--nav) + 10px);background:var(--glass);border:0;border-radius:var(--r);padding:9px 9px 9px 16px;font-size:15px}
#cash{position:fixed;z-index:40;top:118px;font-weight:600;font-size:21px;color:var(--onplate);background:var(--plate);padding:10px 20px;border-radius:var(--r);text-shadow:none;pointer-events:none;white-space:nowrap}
@media (max-width:1240px){#uiNav kbd,#uiKeys .hint{display:none}.nt{font-size:16px;padding:10px}#garage header{gap:18px;padding:0 18px}.ubtn{padding:9px 7px}#specs{width:270px}#specs .bl{display:none}}
@media (max-width:1140px){#garage header .wordmark{display:none}#slotPill{white-space:nowrap}}
@media (max-width:900px){#garage header .wordmark{display:none}#slotPill{white-space:nowrap}#uiRight{width:100%;margin:0}.util{margin-left:auto}#garage header{flex-wrap:wrap;align-content:center;gap:6px 14px}#uiNav{order:3;width:100%;overflow-x:auto;scrollbar-width:none}#specs,#uiKeys{display:none}#uiCar{left:18px;max-width:calc(100vw - 36px)}#carlist{padding:2px 18px 6px}#uiBar{padding:0 18px 8px}}
@media (max-height:620px){#specs .bl,#specs .ref{display:none}#specs dl{gap:5px}.car img{height:44px;width:120px;margin:auto}.car{flex-basis:140px}#uiRow{margin:8px 0 12px}#go{padding:13px 34px}}
@media (hover:none){#uiKeys{display:none}}
`;document.body.appendChild(s);})();
