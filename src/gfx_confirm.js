/* =====================================================================
   GRAPHICS, CONFIRMED (v205). Each press of the Graphics button used to
   apply the next level on the spot, so getting from Cinematic to Low loaded
   and rebuilt three levels nobody asked for, on a frozen page. Now a choice
   is only a choice until Apply is pressed; then it is made once, behind the
   loading screen, with its files and shaders ready before the garage returns.
   ===================================================================== */
const GFXC={level:null,auto:null,busy:false,names:{low:'Low',medium:'Medium',high:'High',ultra:'Ultra',cinematic:'Cinematic'}};
const gfxcReset=()=>{GFXC.level=state.gfx;GFXC.auto=drs.on;};
const gfxcChanged=()=>GFXC.level!==state.gfx||GFXC.auto!==drs.on;
{const rs=renderSettings;renderSettings=function(){const r=rs.apply(this,arguments);if(GFXC.level===null)gfxcReset();
  const el=$('#setRows'),rows=el.children,gfx=rows[0],res=rows[1],low=GFXC.level==='low',ch=gfxcChanged();
  gfx.classList.add('gfxrow');gfx.innerHTML='<span class="label">Graphics</span><div class="gfxpick">'+Object.keys(GFXC.names).map(k=>`<button class="setbtn${k===GFXC.level?' on':''}" data-g="${k}" aria-pressed="${k===GFXC.level}">${GFXC.names[k]}</button>`).join('')+'</div>';
  gfx.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{GFXC.level=b.dataset.g;renderSettings();$(`#setRows [data-g="${b.dataset.g}"]`).focus();});
  const b=res.querySelector('.setbtn');b.textContent=low?'Fixed':!GFXC.auto?'Full':drs.on&&!ch?'Auto · '+renderer.getPixelRatio().toFixed(2)+'x':'Auto';b.disabled=low;b.onclick=()=>{GFXC.auto=!GFXC.auto;renderSettings();};
  if(ch){const d=document.createElement('div');d.className='gfxbar';d.innerHTML=`<span>${GFXC.level!==state.gfx?`Still on ${GFXC.names[state.gfx]}. ${GFXC.names[GFXC.level]} loads when you apply it.`:'The new resolution starts when you apply it.'}</span><button class="setbtn" id="gfxNo">Cancel</button><button class="setbtn on" id="gfxYes">Apply</button>`;
    res.after(d);$('#gfxNo').onclick=()=>{gfxcReset();renderSettings();};$('#gfxYes').onclick=gfxcApply;}
  return r;};}
async function gfxcApply(){if(GFXC.busy||WARM.busy||!gfxcChanged())return;GFXC.busy=true;const box=$('#loading'),msg=$('#loadMsg'),was=msg.textContent,nap=t=>new Promise(r=>setTimeout(r,t)),level=GFXC.level,
    hold=e=>{e.stopPropagation();e.preventDefault();};addEventListener('keydown',hold,true);   // keys wait, as clicks do under the loading screen
  msg.textContent='Applying '+GFXC.names[level]+' graphics';box.hidden=false;await nap(60);   // let the screen show before the page gets busy
  WARM.busy=true;   // no frames until the shaders are ready: one drawn now would build them one by one, on a frozen page
  try{drs.on=GFXC.auto;store.set('drs',drs.on);applyGfx(level);
    /* files this level needs, so the garage isn't rebuilt a second time after it is back */
    for(let i=0;i<150&&(RXP.busy||Object.values(HD_STATE).includes('loading'));i++)await nap(80);
    WARM.busy=false;await warmGarage();
  }catch(e){console.error('graphics',e);}
  finally{removeEventListener('keydown',hold,true);WARM.busy=false;box.hidden=true;msg.textContent=was;gfxcReset();GFXC.busy=false;last=performance.now();if(!$('#settings').hidden)renderSettings();}}
/* a choice left unapplied is dropped the next time Settings opens */
$('#settingsBtn').addEventListener('click',()=>{if(!GFXC.busy)gfxcReset();},true);
{const s=document.createElement('style');s.textContent=`.gfxrow{flex-wrap:wrap}.gfxpick{display:flex;flex-wrap:wrap;gap:6px}.gfxpick .setbtn{min-width:0;padding:8px 12px}.setbtn:disabled{opacity:.5;cursor:default}
.gfxbar{display:flex;align-items:center;gap:8px;padding:11px 0;border-bottom:1px solid var(--line)}.gfxbar span{flex:1;font-size:14px;line-height:1.35}.gfxbar .setbtn{min-width:0}`;document.body.appendChild(s);}
