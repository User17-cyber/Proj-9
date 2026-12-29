(function(){const s=document.createElement('style');s.id='uiRaceCss';s.textContent=`
/* ---- the event screen ---- */
#raceMenu{background:none}#raceMenu .card{width:100vw;padding:20px 28px 16px;background:rgba(24,26,29,.93)}
.rmh{display:flex;align-items:center;gap:32px;flex:none;margin-bottom:18px}.rmh h2{margin:0}
#modes{display:flex;gap:4px;margin:0}.mode{display:block;padding:10px 18px;background:none}.mode b{font-size:17px;font-weight:500}.mode span{display:none}
.rmb{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(360px,430px);gap:32px}
#raceMenu #tracks{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));align-content:start;gap:8px;max-height:none;min-height:0;margin:0;overflow-y:auto;padding:2px 8px 8px 2px}
#tracks h3{grid-column:1/-1;margin:14px 0 2px;font-weight:600;font-size:17px}#tracks h3:first-child{margin-top:0}
#raceMenu .trk{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:12px 14px;font-size:17px;font-weight:600;letter-spacing:0}
#raceMenu .trk>b{font-weight:600;font-size:16px;line-height:1.25}#raceMenu .trk small{font-size:14px;line-height:1.4}
.trk .mini{align-self:center;width:100%;height:84px;margin:2px 0 8px}.mini path,.big path{fill:none;stroke:currentColor;stroke-width:3px;stroke-linejoin:round;vector-effect:non-scaling-stroke}.mini circle,.big circle{fill:var(--accent)}.trk.sel .mini circle{fill:var(--onplate)}
.trk .tm{display:flex;align-items:center;gap:10px;width:100%;font-size:14px;font-weight:400;color:var(--muted)}.trk .tm em{margin-left:auto;font-style:normal;font-weight:500;color:var(--text)}
#raceMenu .trk.sel :is(.tm,.tm span){color:var(--dimplate)}#raceMenu .trk.sel .tm em{color:var(--onplate)}
.rms{display:flex;flex-direction:column;min-height:0}.rmscr{flex:1;min-height:0;overflow-y:auto;padding-right:6px}
#uiMap{height:min(150px,18vh);margin-bottom:12px}.big{width:100%;height:100%}.big path{stroke-width:4px;stroke:var(--text)}
#raceInfo{padding:0;background:none;border:0;gap:6px;margin:0 0 18px;min-height:0}#raceInfo b{font-family:var(--mark);font-weight:400;font-size:22px;line-height:1.3}#raceInfo span{font-size:15px;line-height:1.5}#raceInfo #raceBest{color:var(--muted)}#raceBest b{font-family:var(--body)!important;font-weight:600!important;font-size:16px!important;color:var(--record)}
#racePay{gap:0;display:flex;margin:8px 0 4px}#racePay i,#uiMore i{background:none;border:0;padding:0;font-size:17px;font-weight:600;color:var(--text)}#racePay i{flex:1 1 auto}#racePay i small,#uiMore i small{font-size:14px;font-weight:400;color:var(--muted)}
.rmm{margin:4px 0 16px}.rmm summary{cursor:pointer;font-size:15px;font-weight:500;padding:8px 0;border-radius:var(--r)}#uiMore{display:grid;gap:7px;padding:4px 0}#uiMore i{display:flex;flex-direction:row-reverse;justify-content:space-between;gap:16px;font-size:15px;font-weight:500;font-style:normal}#uiMore i.minus{color:var(--danger)}
#rivals,#wager{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:0 0 16px}#wager{grid-template-columns:repeat(5,1fr)}#rivals .label,#wager .label{grid-column:1/-1;font-size:15px;font-weight:600;color:var(--text);margin-bottom:2px}
.riv{padding:10px 12px;gap:3px}.riv b{font-size:15px;gap:6px}.riv small{font-size:13px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#wager .riv b{flex-direction:column;gap:1px}#wager .riv small{display:none}#wager .riv em{font-weight:400;font-size:14px}
.rmcar{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:17px!important;font-weight:500;color:var(--text)!important;margin:12px 0 0!important}
#raceMenu .actions{padding-top:12px}#raceStart{flex:1;font-size:20px;padding:16px 24px}#raceMenu .actions .btn:not(.primary){padding:16px 16px}#dmgToggle{margin-left:0!important}
#raceMenu .keys,#pause .keys{flex:none;margin:14px 0 0;padding:0;border:0;gap:6px 20px;font-size:14px;color:var(--text)}.keys kbd{margin-right:6px}.keys kbd+kbd{margin-left:-3px}
@media (max-width:980px){.rmb{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) minmax(0,1.1fr);gap:14px}#uiMap,#raceMenu .keys{display:none!important}.rmh{gap:12px;flex-wrap:wrap}.mode{padding:9px 12px}#raceMenu #tracks{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}.trk .mini{height:56px}}

/* ---- on track ---- */
#hud::before{content:"";position:absolute;inset:0 0 auto;height:170px;background:linear-gradient(rgba(12,13,15,.6),rgba(12,13,15,0))}
#hud{text-shadow:0 1px 6px rgba(0,0,0,.65)}#hint{display:none}
#topbar{left:28px;top:20px;transform:none;gap:30px;align-items:flex-end}#topbar div{flex:none;background:none;padding:0;text-align:left;min-width:0}
#topbar .label,#side .label{font-size:14px;color:var(--text);opacity:.85}#topbar b{font-family:var(--mark);font-weight:400;font-size:20px;line-height:1.3;color:var(--text)!important}#topbar b small{font-size:.62em}
#topbar div:first-child b{font-size:30px;line-height:1.2}#hud[data-mode=track] #topbar div:first-child b{font-size:44px;line-height:1.1}
#side{top:20px;right:28px;bottom:auto;width:230px;gap:5px}#side .row{background:none;padding:0}#side .row b{font-weight:600;font-size:18px}#side .row b.acc{color:var(--text)}:is([data-mode=track],[data-mode=drag]) #side .row b.acc{color:var(--record)}#side .row b.dim{color:var(--text)}
#uiTower{position:absolute;left:28px;top:112px;width:250px;display:grid;gap:2px;text-shadow:none}#uiTower div{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;gap:8px;padding:6px 10px;background:rgba(18,20,22,.72);border-radius:3px;font-size:15px}#uiTower i{font-style:normal;font-weight:600}#uiTower span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#uiTower b{font-weight:500;font-variant-numeric:tabular-nums}#uiTower .me{background:var(--plate);color:var(--onplate)}
#map,#map.fr:not(.big){left:24px;right:auto;top:auto;bottom:22px;width:196px;height:196px;background:none;border:0}#map.fr:not(.big){border-radius:50%}#map.fr.big{bottom:auto}
#cluster{left:auto;right:24px;bottom:18px;width:272px;height:272px}#cluster svg{inset:0}
.tb,.tr,.tf{fill:none;stroke-width:13}.tb{stroke:rgba(255,255,255,.2)}.tr{stroke:rgba(255,95,85,.75)}.tf{stroke:var(--accent)}.nb,.nf{fill:none;stroke-width:4}.nb{stroke:rgba(255,255,255,.12)}.nf{stroke:#5cc8ff}.nf.on{stroke:#d6f1ff;stroke-width:7}
#uiTach text{fill:var(--text);font:500 12px var(--body);text-anchor:middle}#uiTach .hot{fill:var(--danger)}#cluster.shift .tf{stroke:var(--danger)}#cluster.shift #gear{color:var(--onplate);background:var(--plate)}
#gear{left:50%;right:auto;top:62px;transform:translateX(-50%);width:44px;height:38px;background:none;border:0;border-radius:var(--r);clip-path:none;font-family:var(--mark);font-weight:400;font-size:25px;text-shadow:none}#gear.red{color:inherit}
#speed{top:102px;font-family:var(--mark);font-weight:400;font-size:52px;line-height:1.2;letter-spacing:-.04em}#unit{top:168px;font-size:15px;color:var(--text)}
#nos{left:auto;right:24px;bottom:34px;width:272px;justify-content:center;gap:6px;background:none;padding:0;text-shadow:0 1px 6px rgba(0,0,0,.65)}#nos .bar{display:none}#nos .label{font-size:14px;color:#a9e2ff}#nos.empty .label{color:var(--danger)}
#dmgbar{display:none!important}#dmg{right:306px;bottom:34px;background:none;padding:0;flex-direction:column;gap:5px}#dmg .car{flex:none;display:block;padding:0;width:30px;height:58px;background:rgba(18,20,22,.72)}#dmg .label{color:var(--text)}
#status{bottom:40px;font-weight:600;font-size:17px;color:var(--onplate);background:var(--warn);padding:8px 16px;border-radius:var(--r);text-shadow:none}#hud:has(#frHome:not([hidden])) #status{bottom:128px}
#center .big{font-family:var(--mark);font-weight:400;font-size:clamp(54px,9.5vw,128px)}#center .big.go,#center .big.acc{color:var(--text)}
#frBanner b{font-family:var(--mark);font-weight:400;font-size:clamp(20px,2.6vw,34px)}#frBanner small{font-weight:500;font-size:16px;color:var(--text)}
#tree{border:0;border-radius:var(--r);background:rgba(18,20,22,.8)}#rkHud{top:30%;border:0;border-radius:var(--r);background:rgba(18,20,22,.78)}#rkHud .st{font-weight:600;font-size:17px;color:var(--text)}#rkHud .k{border:0;border-radius:3px}
@media (max-width:1000px){#cluster,#nos{transform:none}#cluster{width:220px;height:220px}#gear{top:44px}#speed{top:78px;font-size:42px}#unit{top:134px}#nos{width:220px;bottom:26px}#dmg{right:246px}#side{transform:none;width:170px}#map,#map.fr:not(.big){width:140px;height:140px}#uiTower{width:200px}#topbar{gap:18px}#hud[data-mode] #topbar div:first-child b{font-size:26px}}
@media (max-width:620px){#side{display:none}#uiTower{width:180px;top:96px}#map,#map.fr:not(.big){width:110px;height:110px}#dmg{right:auto;left:24px;bottom:150px}#cash{top:260px}.mode{padding:9px}.mode b{font-size:15px}}
@media (max-height:560px){#uiTower{display:none!important}}

/* ---- pause and results ---- */
body:has(:is(#pause,#results):not([hidden])) #hud{visibility:hidden}
#pause,#results{background:linear-gradient(90deg,rgba(12,13,15,.72),rgba(12,13,15,.15) 80%)}#pause .card{width:min(420px,100vw);justify-content:center}#pause h2{font-size:34px}
#pause .actions{flex-direction:column;align-items:stretch;gap:6px;margin:14px 0 0;padding:0}#pause .btn,#mute.btn{position:static;text-align:left;font-size:20px;padding:15px 20px;color:var(--text);font-weight:600;border:0;background:rgba(255,255,255,.1)}#pause .btn:hover{background:rgba(255,255,255,.2)}#pause .btn.primary{background:var(--accent);color:var(--ink)}#pause .keys{margin-top:26px}
#results .card{width:min(620px,100vw);padding-top:34px}#results h2{font-size:44px}#results .sub{font-size:17px;color:var(--text)}
.results{grid-template-columns:repeat(3,1fr);overflow-y:auto;gap:3px;align-content:start;margin:0;flex:0 1 auto}.results div{padding:11px 16px;border-radius:3px}.results b{font-weight:600;font-size:22px}.results b.acc{color:var(--record)}
.fin{grid-column:1/-1;list-style:none;margin:0 0 12px;padding:0;display:grid;gap:3px}.fin li{display:flex;gap:16px;padding:10px 16px;background:var(--well);border-radius:3px;font-size:17px}.fin i{font-style:normal;font-weight:600;width:16px}.fin .me{background:var(--plate);color:var(--onplate);font-weight:600}
.results .earn{grid-column:1/-1;background:none;padding:12px 0 0}.earn ul{list-style:none;margin:0;padding:0 16px;display:grid;gap:6px}.earn li,.earn p{display:flex;justify-content:space-between;gap:16px;font-size:16px}.earn li b{font-size:16px;font-weight:500}.earn p{margin:14px 0 0;padding:14px 16px;background:var(--plate);color:var(--onplate);border-radius:var(--r);align-items:baseline;font-size:17px;font-weight:600}.earn p b{font-family:var(--mark);font-weight:400;font-size:22px}
#results .actions{padding-top:20px;margin-top:0}#againBtn{flex:1}
`;document.body.appendChild(s);})();
