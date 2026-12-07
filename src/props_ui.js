/* =====================================================================
   v194: the Properties panel (once "Garages"). It fills the left of the screen, full height: the list of
   properties on one side, and on the other everything about the one you're looking at, with its
   exterior, interior, view and name in tabs and room to read each option. The 3D view shifts over
   to sit in the space beside the panel, so whatever you pick is seen at once. Picking a property or an
   option only shows it; buying is always one press of a Buy button that says what it costs. "Full
   screen" drops the panel to a bar at the bottom with arrows to step through the options.
   Keys: Up/Down step through properties, Left/Right through options, Esc backs out.
   The older pickers still render their chips into the list; this lays them out afresh after them.
   ===================================================================== */
let ppSec=null,ppDockOn=false,ppRaf=0,ppScroll=false,ppPrev='',ppAct=null,ppBlocks={};
const PP_SECS=[['ext','Exterior','.xpick'],['int','Interior','.ipick'],['view','View','.vpick:not(.xpick):not(.ipick)'],['own','Name','.gctl']];
const ppLook=()=>garagePreview||currentGarage().id;
/* the panel's frame, built once round the old dialog's parts */
(function(){const dlg=$('#garages'),card=dlg&&dlg.querySelector('.card');if(!card)return;dlg.classList.add('pp');
  const h2=card.querySelector('h2'),sub=card.querySelector('.sub'),tabs=card.querySelector('.gtabs'),note=$('#gtNote'),list=$('#garageList'),acts=card.querySelector('.actions');
  h2.textContent='Properties';sub.textContent='Pick a property to look round it. Nothing is bought until you press Buy.';
  const tp=tabs.querySelector('[data-t=pre]'),tt=tabs.querySelector('[data-t=tpl]');if(tp)tp.textContent='Ready-made';if(tt)tt.textContent='Templates';
  const gb=$('#garagesBtn');if(gb)gb.textContent='Properties';
  const head=document.createElement('div');head.className='pphead';const x=document.createElement('button');x.className='ppx';x.title='Close (Esc)';x.setAttribute('aria-label','Close');x.textContent='×';
  x.onclick=()=>$('#garagesClose').onclick();head.append(h2,sub,x);
  const left=document.createElement('div');left.className='ppleft';left.append(tabs,note,list);
  const det=document.createElement('div');det.id='ppDetail';const dock=document.createElement('div');dock.id='ppDock';
  card.prepend(head);head.after(left);left.after(det);det.after(dock);
  if(acts){const k=document.createElement('span');k.className='ppkeys';k.textContent='↑ ↓ properties · ← → options · Esc close';acts.querySelector('.money').before(k);}
  card.addEventListener('click',e=>{const b=e.target.closest('[data-pp],[data-s]');if(!b||b.disabled)return;
    if(b.dataset.s){ppSection(b.dataset.s);return;}const a=b.dataset.pp,look=ppLook();
    if(a==='buy'){garageArmed=look;pickGarage(look);}else if(a==='move')pickGarage(look);
    else if(a==='dock')ppDock(true);else if(a==='undock')ppDock(false);
    else if(a==='out'){setOut(!gview.out);renderGarages();}
    else if(a==='sel'){if(ppAct)ppAct();}else if(a==='prev'||a==='next')ppCycle(a==='prev'?-1:1);});})();
/* what each option chip does: show it, never buy it */
const ppPick={
  ext:(look,id)=>{const L=EXT_DESIGNS[extBase(look)],S=extState(),own=id===L[0].id||!!(S.owned[look]||{})[id];if(extDesign(look)===id&&(!own||!garageOwned(look)||(S.sel[look]||L[0].id)===id))return;pickExterior(look,id);},
  int:(look,id)=>{if(!id){if(intPreview&&intPreview.g===look)pickInterior(look,'');return;}if(intPreview&&intPreview.g===look&&intPreview.d===id)return;pickInterior(look,id);},
  view:(look,id)=>{const v=VIEWS.find(x=>x.id===id),S=tplViews(),own=v.price===0||S.owned[id];if(tplView(look)===id&&(!own||!garageOwned(look)||!viewPreview))return;pickView(look,id);}};
/* the option on show in a section, and the one button that acts on it */
function ppSel(k,look){const m=econ.money+tplCredit(look),house=garageOwned(look),need=p=>({dis:true,t:'Need '+shortMoney(p-m)+' more'});
  if(k==='ext'){const L=EXT_DESIGNS[extBase(look)],id=extDesign(look),d=L.find(x=>x.id===id)||L[0],S=extState(),own=d.id===L[0].id||!!(S.owned[look]||{})[d.id];
    return {name:d.name,blurb:d.blurb,tag:own?(d.id===L[0].id?'Included':'Owned'):shortMoney(d.price),own,
      btn:own?null:!house?{dis:true,t:'Buy the house first'}:m<d.price?need(d.price):{t:'Buy '+d.name+' · '+shortMoney(d.price),a:()=>{extPreview={g:look,d:d.id};extArmed=d.id;pickExterior(look,d.id);}}};}
  if(k==='int'){const sh=intShown(look);if(!sh)return {name:'As it is',blurb:'The room as you have it now.',tag:'Showing',own:true,btn:null};
    const S=intState(),own=!!(S.owned[look]||{})[sh.id],applied=S.sel[look]===sh.id;
    return {name:sh.name,blurb:sh.blurb,tag:own?(applied?'Applied':'Owned'):shortMoney(sh.price),own,
      btn:!house?{dis:true,t:'Buy the house first'}:own?{t:(applied?'Apply again':'Apply')+' · free',a:()=>{intPreview={g:look,d:sh.id};pickInterior(look,sh.id);}}:m<sh.price?need(sh.price):{t:'Buy '+sh.name+' · '+shortMoney(sh.price),a:()=>{intPreview={g:look,d:sh.id};intArmed=sh.id;pickInterior(look,sh.id);}}};}
  if(k==='view'){const id=tplView(look),v=VIEWS.find(x=>x.id===id)||VIEWS[0],S=tplViews(),own=v.price===0||!!S.owned[v.id];
    return {name:v.name,blurb:v.blurb,tag:own?'Owned':shortMoney(v.price),own,
      btn:own?null:m<v.price?need(v.price):{t:'Buy the '+v.name+' view · '+shortMoney(v.price),a:()=>{viewPreview={g:look,v:v.id};viewArmed=v.id;pickView(look,v.id);}}};}
  return null;}
const ppEsc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const ppBtn=(b,cls)=>b?`<button class="btn ${cls||'primary'}" data-pp="sel" ${b.dis?'disabled':''}>${ppEsc(b.t)}</button>`:'';
function ppSection(k){ppSec=k;try{if(k==='ext'&&EXT_CAM[currentRoomId]&&!gview.out)setOut(true);else if(k!=='ext'&&k!=='own'&&gview.out)setOut(false);}catch(e){}renderGarages();}
/* lay the panel out from what the older renderers put in the list */
function ppLayout(ls,bs){const list=$('#garageList'),det=$('#ppDetail'),dock=$('#ppDock');if(!list||!det)return;
  const look=ppLook(),cur=currentGarage().id,g=GARAGES.find(x=>x.id===look),card=list.querySelector(`.groom[data-g="${CSS.escape(look)}"]`);
  ppBlocks={};PP_SECS.forEach(([k,,sel])=>{const el=list.querySelector(':scope > '+sel);if(el){el.remove();ppBlocks[k]=el;}});list.querySelectorAll(':scope > .vpick, :scope > .gctl').forEach(e=>e.remove());
  list.querySelectorAll('.groom').forEach(b=>{const id=b.dataset.g,gg=GARAGES.find(x=>x.id===id),em=b.querySelector('em');b.classList.remove('armed');
    if(em)em.textContent=cur===id?'Home':garageOwned(id)?'Owned':gg&&gg.price?shortMoney(gg.price):'Free';
    b.onclick=()=>{if(ppLook()!==id)pickGarage(id);};});
  list.scrollTop=ls||0;if(ppScroll&&card){card.scrollIntoView({block:'nearest'});ppScroll=false;}
  if(!g){det.innerHTML='<div class="ppempty">Pick a property on the left.</div>';dock.innerHTML='';ppAct=null;return;}
  const own=garageOwned(look),home=cur===look,cant=!own&&econ.money<g.price;
  const name=card?card.querySelector('b').innerHTML:ppEsc((gNames()[look])||g.name),meta=card&&card.querySelector('small.gmeta');
  const main=home?'<span class="pphome">You live here</span>':own?'<button class="btn primary" data-pp="move">Move in</button>':
    `<button class="btn primary" data-pp="buy" ${cant?'disabled':''}>${cant?'Need '+shortMoney(g.price-econ.money)+' more':g.price?'Buy for '+fmtMoney(g.price):'Take it · free'}</button>`;
  const ks=PP_SECS.filter(([k])=>ppBlocks[k]);if(!ks.some(([k])=>k===ppSec))ppSec=ks.length?ks[0][0]:null;
  det.innerHTML=`<div class="pptop"><div class="pptitle">${name}</div>${meta?meta.outerHTML:''}<p class="ppblurb">${ppEsc(g.blurb||'')}</p>
    <div class="ppacts">${main}${EXT_CAM[currentRoomId]?`<button class="vbtn" data-pp="out">${gview.out?'See inside':'See outside'}</button>`:''}<button class="vbtn" data-pp="dock">Full screen</button></div></div>`+
    (ks.length?`<div class="pptabs" role="tablist">${ks.map(([k,n])=>{const c=ppBlocks[k].querySelectorAll('.vchip').length;return `<button class="pptab ${k===ppSec?'on':''}" role="tab" data-s="${k}">${k==='own'&&g.tpl?'Name & copies':n}${c?` <small>${c}</small>`:''}</button>`;}).join('')}</div>`:'')+
    `<div id="ppBody">${card?'':'<div class="ppempty">This property is on the other tab. Pick one here to look at it.</div>'}</div>`;
  const body=$('#ppBody'),blk=ppSec&&ppBlocks[ppSec];ppAct=null;let sel=null;
  if(blk&&card){const k=ppSec;sel=ppSel(k,look);
    if(sel){const bar=document.createElement('div');bar.className='ppsel';bar.innerHTML=`<div class="t"><b>${ppEsc(sel.name)}</b><span>${ppEsc(sel.blurb||'')}</span></div><em class="${sel.own?'own':''}">${ppEsc(sel.tag)}</em>${ppBtn(sel.btn)}`;blk.prepend(bar);ppAct=sel.btn&&sel.btn.a||null;}
    blk.querySelectorAll('.vchip').forEach(c=>{const id='x' in c.dataset?c.dataset.x:'i' in c.dataset?c.dataset.i:c.dataset.v;c.classList.remove('armed');
      const em=c.querySelector('em'),on=c.classList.contains('on'),o=c.classList.contains('owned');
      if(em){let p=null;if(k==='ext'){const d=EXT_DESIGNS[extBase(look)].find(x=>x.id===id);p=d&&d.price;}else if(k==='int'){const d=(intList(look)||[]).find(x=>x.id===id);p=d&&d.price;}else if(k==='view'){const v=VIEWS.find(x=>x.id===id);p=v&&v.price;}
        em.textContent=k==='int'&&!id?(on?'Showing':'Back to it'):o?(on?(k==='int'&&intState().sel[look]===id?'Applied':'Showing'):k==='int'&&intState().sel[look]===id?'Applied':'Owned'):p!=null?shortMoney(p):em.textContent;}
      if(c.title&&!c.querySelector('small')){const s=document.createElement('small');s.textContent=c.title;c.append(s);}
      c.onclick=()=>ppPick[k](look,id);});
    const dup=blk.querySelector('[data-a=dup]');if(dup){const fam=tplBase(look),B=GARAGES.find(x=>x.id===fam);dup.classList.remove('armed');if(B&&!dup.disabled)dup.textContent='Buy another · '+shortMoney(B.price);dup.onclick=()=>{tplDupArmed=fam;tplBuyAnother(fam);};}
    body.append(blk);if(ppPrev===look+'|'+k)body.scrollTop=bs||0;ppPrev=look+'|'+k;}
  /* the bar at the bottom in full screen */
  const sname=(PP_SECS.find(([k])=>k===ppSec)||[])[1];
  dock.innerHTML=`<div class="ppdn"><small>${own?(home?'Your home':'Owned'):g.price?shortMoney(g.price):'Free'}</small><b>${name}</b></div>`+
    (sel?`<button class="vbtn ppar" data-pp="prev" aria-label="Previous option">‹</button><div class="ppdo"><small>${ppEsc(sname)}</small><b>${ppEsc(sel.name)}</b><em class="${sel.own?'own':''}">${ppEsc(sel.tag)}</em></div><button class="vbtn ppar" data-pp="next" aria-label="Next option">›</button>`+ppBtn(sel.btn):'')+
    (!own&&!(sel&&sel.btn&&!sel.btn.dis)?`<button class="btn primary" data-pp="buy" ${cant?'disabled':''}>${cant?'Need '+shortMoney(g.price-econ.money)+' more':'Buy house · '+shortMoney(g.price)}</button>`:'')+
    `<button class="btn" data-pp="undock">Back to menu</button>`;
  ppStart();}
{const rg=renderGarages;renderGarages=function(){const L=$('#garageList'),ls=L?L.scrollTop:0,B=$('#ppBody'),bs=B?B.scrollTop:0;const r=rg.apply(this,arguments);try{ppLayout(ls,bs);}catch(e){console.warn('properties',e);}return r;};}
/* step through the options of the open section, or the properties in the list */
function ppCycle(dir){const look=ppLook(),blk=ppSec&&ppBlocks[ppSec];if(!blk||!ppPick[ppSec])return;const cs=[...blk.querySelectorAll('.vchip')];if(!cs.length)return;
  let i=cs.findIndex(c=>c.classList.contains('on'));i=(i<0?(dir>0?-1:0):i)+dir;i=(i+cs.length)%cs.length;cs[i].click();}
function ppStep(dir){const rows=[...$('#garageList').querySelectorAll('.groom')];if(!rows.length)return;let i=rows.findIndex(r=>r.dataset.g===ppLook());
  i=i<0?(dir>0?0:rows.length-1):Math.max(0,Math.min(rows.length-1,i+dir));const id=rows[i].dataset.g;if(id!==ppLook()){ppScroll=true;pickGarage(id);}}
function ppDock(on){ppDockOn=!!on;const d=$('#garages');if(d)d.classList.toggle('dock',ppDockOn);ppCam();}
/* the 3D view, moved over to the space beside the panel */
function ppCam(){const d=$('#garages'),on=d&&!d.hidden&&!ppDockOn&&state.screen==='garage'&&typeof camera==='object'&&renderer;
  if(!on){if(camera&&camera.userData.pp!=null){camera.clearViewOffset();delete camera.userData.pp;}return;}
  const cv=renderer.domElement.getBoundingClientRect(),r=d.querySelector('.card').getBoundingClientRect(),W=cv.width,H=cv.height,P=r.right-cv.left;
  if(W<=0||H<=0||P<=0||P>W*.85){if(camera.userData.pp!=null){camera.clearViewOffset();delete camera.userData.pp;}return;}
  const z=gview.out?1+1.4*P/W:1.12,c=P+(W-P)/2,x=Math.round(W/2-c*z),y=Math.round(H/2-H/2*z),key=x+','+y+','+W+','+H;
  if(camera.userData.pp!==key){camera.setViewOffset(W,H,x,y,Math.round(W*z),Math.round(H*z));camera.userData.pp=key;}}
function ppTick(){ppRaf=0;ppCam();const d=$('#garages');if(d&&!d.hidden)ppRaf=requestAnimationFrame(ppTick);}
function ppStart(){if(!ppRaf)ppRaf=requestAnimationFrame(ppTick);}
document.addEventListener('keydown',e=>{const d=$('#garages');if(!d||d.hidden||state.screen!=='garage')return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  const k=e.key;let used=true;
  if(k==='Escape'){if(ppDockOn)ppDock(false);else $('#garagesClose').onclick();}
  else if(k==='ArrowUp'||k==='ArrowDown'){if(ppDockOn)used=false;else ppStep(k==='ArrowUp'?-1:1);}
  else if(k==='ArrowLeft'||k==='ArrowRight')ppCycle(k==='ArrowLeft'?-1:1);
  else used=false;
  if(used){e.preventDefault();e.stopImmediatePropagation();}},true);
/* opening starts on the panel, with the first section; closing puts the view back */
setTimeout(()=>{const gb=$('#garagesBtn'),gc=$('#garagesClose');
  if(gb&&gb.onclick){const ob=gb.onclick;gb.onclick=function(){ppDock(false);ppSec=null;ppPrev='';const r=ob.apply(this,arguments);ppStart();return r;};}
  if(gc&&gc.onclick){const oc=gc.onclick;gc.onclick=function(){ppDockOn=false;$('#garages').classList.remove('dock');const r=oc.apply(this,arguments);ppCam();return r;};}},0);
(function(){const s=document.createElement('style');s.id='ppCss';s.textContent=`
#garages.pp{place-items:start;background:linear-gradient(90deg,rgba(8,9,13,.5),rgba(8,9,13,0) 72%);pointer-events:none}
#garages.pp .card{pointer-events:auto;box-sizing:border-box;width:min(1040px,64vw,calc(100vw - 32px));min-width:min(720px,calc(100vw - 32px));max-width:none;height:calc(100vh - 32px);margin:16px;padding:18px 24px 14px;
  display:grid;grid-template-columns:minmax(240px,320px) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"head head" "left det" "acts acts";gap:14px 24px;background:rgba(17,19,25,.97)}
.pphead{grid-area:head;display:flex;align-items:center;gap:18px;padding-bottom:12px;border-bottom:1px solid var(--line)}
.pphead h2{margin:0;font-size:30px;line-height:1}.pphead .sub{margin:0;flex:1;font-size:14px}
.ppx{flex:none;width:38px;height:38px;padding:0;font-size:26px;line-height:1;color:var(--muted);background:transparent;border:1px solid var(--line);cursor:pointer}.ppx:hover,.ppx:focus-visible{color:var(--text);border-color:var(--muted)}
.ppleft{grid-area:left;display:flex;flex-direction:column;min-height:0}
#garages.pp .gtabs{margin:0 0 8px}
#garages.pp #garageList{flex:1;min-height:0;max-height:none;overflow-y:auto;margin:0;gap:4px;padding-right:4px}
#garages.pp #garageList .groom{padding:9px 12px;cursor:pointer}
#garages.pp #garageList .groom b{font-size:15px}#garages.pp #garageList .groom em{font-size:13px;align-self:start}
#garages.pp #garageList .groom span,#garages.pp #garageList .groom small.gmeta{display:none}
#garages.pp #garageList .groom.look{border-color:var(--accent);background:rgba(255,106,19,.1);box-shadow:inset 3px 0 0 var(--accent)}
#ppDetail{grid-area:det;display:flex;flex-direction:column;min-height:0;min-width:0}
.pptop{flex:none}
.pptitle{font-family:var(--display);font-weight:700;font-size:30px;letter-spacing:.03em;text-transform:uppercase;line-height:1.05;color:var(--text)}
.pptitle small.gtype{display:block;margin-top:4px;font-family:var(--body);font-weight:400;font-size:12px;letter-spacing:.08em;color:var(--muted)}
#ppDetail small.gmeta{display:block;margin-top:6px;font-size:13px;color:var(--muted)}#ppDetail small.gmeta .inc{font-style:normal}
.ppblurb{margin:8px 0 0;font-size:14px;line-height:1.5;color:var(--muted);max-width:75ch}
.ppacts{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:14px 0 16px}
.ppacts .vbtn{padding:8px 14px}.pphome{font-family:var(--display);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--good);padding:8px 4px}
#garages .btn[disabled]{opacity:.45;cursor:not-allowed;filter:grayscale(.6)}
.pptabs{flex:none;display:flex;gap:2px;border-bottom:1px solid var(--line)}
.pptab{font-family:var(--display);font-weight:600;font-size:15px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding:10px 18px 9px;background:transparent;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;cursor:pointer}
.pptab small{font-size:11px;opacity:.7;letter-spacing:0}.pptab:hover{color:var(--text)}.pptab.on{color:var(--text);border-bottom-color:var(--accent)}
#ppBody{flex:1;min-height:0;overflow-y:auto;padding:0 4px 8px 0;margin-top:16px}
#ppBody .vpick{margin:0;padding:0;border:0;background:none}#ppBody .vpick>.label{display:none}
.ppsel{position:sticky;top:0;z-index:2;box-shadow:0 10px 14px -8px rgba(0,0,0,.7);display:flex;align-items:center;gap:16px;padding:14px 16px;background:#1b1e26;border:1px solid var(--line);border-left:3px solid var(--accent)}
.ppsel{flex-wrap:wrap;row-gap:10px}.ppsel .t{flex:1 1 300px;min-width:0}.ppsel b{display:block;font-family:var(--display);font-weight:700;font-size:19px;letter-spacing:.03em;text-transform:uppercase}
.ppsel span{margin-top:3px;font-size:13px;line-height:1.45;color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ppsel em,.ppdo em{flex:none;font-style:normal;font-family:var(--display);font-weight:700;font-size:15px;color:var(--warn)}.ppsel em.own,.ppdo em.own{color:var(--good)}
.ppsel .btn{flex:none;white-space:nowrap}
#ppBody .vchips{grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin:14px 0 10px}
#ppBody .vchip{min-height:96px;padding:12px 14px;gap:4px;cursor:pointer;justify-content:flex-start}
#ppBody .vchip b{font-size:16px;line-height:1.15}#ppBody .vchip em{font-family:var(--display);font-weight:700;font-size:13px}
#ppBody .vchip small{font-size:12px;line-height:1.4;color:var(--muted);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
#ppBody .vchip:hover{border-color:var(--muted)}#ppBody .vchip.on{background:rgba(255,106,19,.08)}#ppBody .vchip.cant{opacity:.62}
#ppBody .vnote{font-size:13px}
#ppBody .gctl{margin:0;padding:14px 16px;border:1px solid var(--line);gap:10px}#ppBody .gctl .gname{font-size:15px;padding:8px 12px}
.ppempty{margin:40px auto;color:var(--muted);text-align:center}
#garages.pp .actions{grid-area:acts;margin:0;display:flex;align-items:center;gap:16px;padding-top:10px;border-top:1px solid var(--line)}
.ppkeys{font-size:12px;color:var(--muted);letter-spacing:.04em}
#ppDock{display:none}
body:has(#garages.pp:not([hidden])) :is(#specs,#carlist,#stageName,#stage .sub){visibility:hidden}
#garages.pp.dock{place-items:end center;background:transparent}
#garages.pp.dock .card{display:block;width:auto;max-width:calc(100vw - 32px);min-width:0;height:auto;padding:10px 14px;margin:0 0 18px}
#garages.pp.dock .card>:not(#ppDock){display:none}
#garages.pp.dock #ppDock{display:flex;align-items:center;gap:12px}
.ppdn,.ppdo{display:flex;flex-direction:column;min-width:0}.ppdn small,.ppdo small{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.ppdn b,.ppdo b{font-family:var(--display);font-weight:700;font-size:17px;letter-spacing:.03em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px}
.ppdn small.gtype{display:none}.ppdn{padding-right:12px;border-right:1px solid var(--line)}.ppdo{min-width:190px;align-items:center;text-align:center}
.ppar{font-size:22px;line-height:1;padding:6px 14px}
@media (max-width:900px){#garages.pp .card{grid-template-columns:1fr;grid-template-rows:auto minmax(0,38%) minmax(0,1fr) auto;grid-template-areas:"head" "left" "det" "acts";width:calc(100vw - 32px);min-width:0}}
`;document.head.appendChild(s);})();
