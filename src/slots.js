/* ---- Save slots (v166): extra saves kept in this browser beside the main one, to play as a new player without
   touching the real career. The main save keeps its 'sgp:' keys, its IndexedDB copy and its account sync; a slot
   lives under 'sgp~<id>:' with its own IndexedDB copy and never reaches the account (initAccount stops before it).
   Switching writes the choice to 'sgpslot:active' and reloads, so nothing from one save is ever in memory with the other. ---- */
const SLOTS={list(){try{const l=JSON.parse(localStorage.getItem('sgpslot:list')||'[]');return Array.isArray(l)?l.filter(x=>x&&/^[a-z0-9]{1,12}$/.test(x.id)):[];}catch(e){return [];}},
  save(l){try{localStorage.setItem('sgpslot:list',JSON.stringify(l));return true;}catch(e){return false;}},
  go(id){if(DEV.timer)devSaveNow();clearTimeout(acct.timer);try{if(id)localStorage.setItem('sgpslot:active',id);else localStorage.removeItem('sgpslot:active');}catch(e){toast("This browser won't keep a save slot");return;}
    setTimeout(()=>location.reload(),150);},
  armed:null};
const slotEsc=t=>String(t).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[ch]);
const slotName=id=>{const s=SLOTS.list().find(x=>x.id===id);return s?s.name:'Test save';};
function slotFacts(id){const P=id?'sgp~'+id+':':'sgp:',d={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(P))d[k.slice(P.length)]=localStorage.getItem(k);}}catch(e){}
  const f=saveFacts(d),n=f.cars-(/"civic-type-r"/.test(d.cars||'')?1:0)-(/"m3-e30"/.test(d.cars||'')&&!/"civic-type-r"/.test(d.cars||'')?1:0);return `${fmtMoney(f.money)} · ${n} car${n===1?'':'s'} bought · ${f.races} race${f.races===1?'':'s'}`;}
function renderSlots(){const el=$('#slotRows');if(!el)return;const list=SLOTS.list(),cur=SLOT;
  const row=(id,name,note)=>`<div class="bksave"><div><b>${slotEsc(name)}${id===cur?' · playing':''}</b><small>${note}</small></div><div style="display:flex;gap:6px">`+
    (id===cur?'':`<button class="btn sm" data-go="${id}">Play</button>`)+(id?`<button class="btn sm${SLOTS.armed===id?' armed':''}" data-del="${id}">${SLOTS.armed===id?'Confirm delete':'Delete'}</button>`:'')+`</div></div>`;
  el.innerHTML=`<span class="label">Save slots</span><p class="bkline" style="margin:6px 0 4px">Extra saves stay in this browser and never sync to your account. The main save is untouched while you play another.</p>`+
    row('','Main save',(cur?slotFacts(''):'')+(cur?' · ':'')+'your real career, the one your Claude account keeps')+list.map(s=>row(s.id,s.name,'This browser only · '+slotFacts(s.id))).join('')+
    `<div class="codebar" style="margin-top:10px"><input id="slotName" placeholder="New save name" maxlength="24" autocomplete="off" spellcheck="false" style="flex:1;min-width:0;font:16px var(--body);background:var(--bg);border:1px solid var(--line);color:var(--text);padding:10px 14px;outline:none"><button class="btn" id="slotNew">New save</button></div>`;
  el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>SLOTS.go(b.dataset.go));
  el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const id=b.dataset.del;if(SLOTS.armed!==id){SLOTS.armed=id;renderSlots();setTimeout(()=>{if(SLOTS.armed===id){SLOTS.armed=null;renderSlots();}},4000);return;}
    SLOTS.armed=null;const P='sgp~'+id+':';try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(P))ks.push(k);}ks.forEach(k=>localStorage.removeItem(k));}catch(e){}
    idbOpen().then(db=>{try{db.transaction('kv','readwrite').objectStore('kv').delete('save~'+id);}catch(e){}}).catch(()=>{});
    SLOTS.save(SLOTS.list().filter(x=>x.id!==id));if(id===cur)SLOTS.go('');else renderSlots();});
  $('#slotNew').onclick=()=>{const list=SLOTS.list();if(list.length>=8){toast('Eight extra saves at most · delete one first');return;}
    const id=Date.now().toString(36).slice(-8),name=($('#slotName').value||'').trim().slice(0,24)||'Test save '+(list.length+1);
    list.push({id,name,at:Date.now()});if(!SLOTS.save(list)){toast("This browser won't keep a save slot");return;}SLOTS.go(id);};}
$('#settingsBtn').addEventListener('click',()=>{SLOTS.armed=null;renderSlots();});
if(SLOT){const t=document.createElement('div');t.className='money pill';t.style.color='var(--warn)';t.innerHTML=`<small>Save</small><span>${slotEsc(slotName(SLOT))}</span>`;t.title='A test save in this browser only. Switch back to the main save in Settings.';
  const m=$('#garage header .money');if(m)m.parentNode.insertBefore(t,m);}
