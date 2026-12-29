/* =====================================================================
   THE LOOK OF THE MENUS (v198). The car is the picture, so the screens stay
   out of its way: smoked glass over the room, and one enamel-white plate for
   whatever is selected. The accent is the paint of the car on the turntable
   (uiLivery). Times follow the timing screens: purple is a record, green a
   gain, yellow a warning. Names and figures are set in Michroma, a revival of
   Microgramma (Nebiolo, Turin, 1952), the lettering of half the dashboards here.
   ===================================================================== */
(function(){const s=document.createElement('style');s.id='uiThemeCss';s.textContent=`
:root{--bg:#17191c;--surface:#26292d;--surface2:rgba(255,255,255,.075);--line:rgba(255,255,255,.13);--text:#f3f4f1;--muted:#a9afb5;
 --accent:#ff6a13;--accent2:#ff8c42;--acc:255,106,19;--ink:#15181b;--warn:#ffd23f;--danger:#ff5f55;--good:#55d98a;--record:#b792ff;
 --plate:#f3f4f1;--onplate:#15181b;--dimplate:#5b6268;--glass:rgba(24,26,29,.9);--well:rgba(0,0,0,.26);
 --display:'Barlow','Helvetica Neue',Arial,sans-serif;--body:'Barlow','Helvetica Neue',Arial,sans-serif;--mark:'Michroma','Barlow',sans-serif;--nav:64px;--r:5px}
.label{font-weight:500;font-size:14px;color:var(--muted);letter-spacing:0}
.hex,.chamfer{clip-path:none}
button:focus-visible,.car:focus-visible,input:focus-visible,select:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid var(--plate);outline-offset:2px}
kbd{font-family:var(--body);font-weight:600;font-size:12px;background:rgba(255,255,255,.14);border:0;border-radius:3px;padding:2px 7px;color:var(--text)}
.money{font-weight:600;font-size:18px;color:var(--text)}.money small{font-size:14px;font-weight:400;margin-right:8px}
#loading{background:var(--bg)}#loading .wordmark{font-size:26px}

/* buttons: the livery only ever marks the one main action */
.btn{font-weight:600;font-size:16px;padding:11px 20px;background:rgba(255,255,255,.1);border:0;border-radius:var(--r);transition:background .12s}
.btn:hover{background:rgba(255,255,255,.2)}
.btn.primary,.btn.primary:hover{background:var(--accent);color:var(--ink)}.btn.primary:hover{filter:brightness(1.1)}
.btn.sm{font-size:14px;padding:7px 14px}
.vbtn,.dcat{font-weight:500;font-size:14px;padding:7px 13px;color:var(--text);background:rgba(255,255,255,.1);border:0;border-radius:var(--r)}
.vbtn:hover,.dcat:hover{background:rgba(255,255,255,.2)}.vbtn.on,.dcat.on{background:var(--plate);color:var(--onplate)}
.setbtn{font-weight:600;font-size:15px;padding:8px 16px;background:rgba(255,255,255,.1);border:0;border-radius:var(--r)}.setbtn:hover{background:rgba(255,255,255,.2)}.setbtn.on{background:var(--plate);color:var(--onplate)}
.linkbtn{color:var(--text)}

/* every other screen is a sheet down the left, with the room still live beside it */
.dialog,#life,#decor,#displays{top:var(--nav);place-items:stretch start;background:linear-gradient(90deg,rgba(12,13,15,.5),rgba(12,13,15,0) 78%);backdrop-filter:none;pointer-events:none}
#garage[hidden]~.dialog{top:0}
.dialog>.card,#settings .card,#savePanel .card,#licensing .card,#shop .card,#career .card,#life .card,#decor .card,#displays .card{pointer-events:auto;display:flex;flex-direction:column;width:min(600px,100vw);min-width:0;max-width:none;height:100%;max-height:none;margin:0;padding:22px 28px 20px;background:var(--glass);border:0;overflow:hidden}
#career .card{width:min(760px,100vw)}#life .card,#decor .card,#displays .card{width:min(500px,100vw)}
#settings .card,#savePanel .card{overflow-y:auto}
.card h2,.card h2.acc{font-family:var(--mark);font-weight:400;font-size:26px;line-height:1.25;color:var(--text);margin:0 0 6px}
.card .sub{font-size:15px;line-height:1.45;margin:0 0 16px;max-width:62ch}
.dialog .actions{margin-top:auto;padding-top:16px;align-items:center;flex:none}
.dialog .actions .money{margin-left:auto}
#shopSlots,#careerBody,#licRows,#lifeRows,#decRows,#dispRows{flex:1;min-height:0;max-height:none;margin-bottom:0;overflow-y:auto;padding-right:8px}
.dialog ::-webkit-scrollbar{width:8px;height:8px}.dialog ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.2);border-radius:4px}.dialog ::-webkit-scrollbar-track{background:transparent}

/* section tabs */
.shoptabs,#garages .gtabs,.pptabs{gap:4px;border:0;background:none;padding:0;margin:0 0 16px}
.shoptabs{background:rgba(27,29,32,.98);padding-bottom:8px;margin-bottom:8px}
.gtab,.pptab{flex:0 1 auto;font-weight:500;font-size:15px;padding:8px 14px;color:var(--muted);border:0;border-radius:var(--r);margin:0}
.gtab:hover,.pptab:hover{color:var(--text);background:rgba(255,255,255,.08)}.gtab.on,.pptab.on{background:var(--plate);color:var(--onplate)}
.dtabs{gap:4px;margin-bottom:12px}

/* selectable tiles: glass at rest, an enamel plate once chosen */
.chip,.riv,.trk,.mode,.vchip,.groom,.ccard,.drow,.cdaily,.gctl{background:var(--surface2);border:0;border-radius:var(--r)}
.chip:hover,.riv:hover,.trk:hover,.mode:hover,.vchip:hover,.groom:hover{background:rgba(255,255,255,.15)}
.chip b,.riv b,.trk,.mode b,.vchip b,.groom b,.drow b,#decPlace b{font-weight:600;font-size:16px;line-height:1.2;color:var(--text)}
.chip span,.riv small,.trk small,.mode span,.vchip em,.vchip small,.groom small.gmeta,.groom .gtype{font-size:13px;color:var(--muted)}
.chip.on,.riv.sel,.trk.sel,.mode.sel,.vchip.on,.groom.on,#garages.pp #garageList .groom.look,#ppBody .vchip.on{background:var(--plate);box-shadow:none;border:0}
.mode.sel::before{display:none}
:is(.chip.on,.riv.sel,.mode.sel,.vchip.on,.groom.on,.groom.look) b,.trk.sel,.groom.on .gname{color:var(--onplate)}
:is(.chip.on,.riv.sel,.trk.sel,.mode.sel,.vchip.on,.groom.on,#garages.pp .groom.look) :is(span,small,em,.gmeta,.gtype,.inc,.lock){color:var(--dimplate)}
.chip{padding:9px 13px;min-width:96px}.chip i{height:5px;border-radius:3px;margin-top:5px}.chip.cant,.vchip.cant,#ppBody .vchip.cant{opacity:.62}
.chip.owned span,.vchip.owned em,.groom.owned em{color:var(--good)}.chip.on.owned span,.vchip.on.owned em,.groom.on.owned em,#garages.pp .groom.look.owned em{color:#14713b}
.riv em,.groom em,.ppsel em,.ppdo em,.crow em,.cmile small{color:var(--text);font-weight:600}
.groom.cant em{color:var(--muted)}.groom.armed,.vchip.armed,.sell.armed{box-shadow:inset 0 0 0 2px var(--warn)}
.groom.earned{box-shadow:inset 0 0 0 1px rgba(255,210,63,.5)}
.slot{grid-template-columns:1fr;gap:8px}.slot>.label{padding-top:0;font-size:15px;font-weight:600;color:var(--text)}#shopSlots{gap:20px}
#shopSlots h3.grp,#careerBody h3.grp,#lifeRows h3.grp,#decRows h3.grp{font-weight:600;font-size:17px;color:var(--text);margin:18px 0 8px}
.tint,.fsw{border:0;box-shadow:inset 0 0 0 1px rgba(255,255,255,.25)}.tints .tint{width:32px;height:32px}.tints{gap:8px}
.tint:hover,.fsw:hover{box-shadow:inset 0 0 0 1px rgba(255,255,255,.25),0 0 0 2px rgba(255,255,255,.45)}.tint.on,.fsw.on{box-shadow:0 0 0 2px #1b1d20,0 0 0 5px var(--plate)}

/* rows, wells and fields */
.setrow{padding:11px 0;border-bottom:1px solid var(--line)}.setrow .label{font-size:16px;color:var(--text)}
.results div,.cstats div,.licrow,#raceInfo{background:var(--well)}.licrow{border-left:0;border-radius:var(--r);margin-bottom:2px}.licrow.sel{background:var(--plate)}.licrow.sel b{color:var(--onplate)}.licrow.sel :is(span,small){color:var(--dimplate)}.licrow.sel a{color:#1a4fb8!important}.licrow b{font-weight:600;font-size:16px}
.cstats b{font-weight:600;font-size:22px}.ccard{padding:14px 16px}.ccard .sp{font-weight:600;font-size:13px;border-radius:3px}.ccard p,.cmile .ml b{font-size:15px}.ccard.done,.cdaily.ready{box-shadow:inset 0 0 0 2px var(--good)}
.cdaily b{font-weight:600;font-size:17px}.cdaily span{font-size:14px}.cinc{font-size:15px}.cinc b{color:var(--text)}.cm{font-size:15px}.md{width:14px;height:14px}
.dsearch,.dsel,.gctl .gname,#sfText{background:var(--well);border:1px solid var(--line);border-radius:var(--r);font-size:15px}
#codeInput,#bkInput{font-weight:600;font-size:18px;letter-spacing:.04em;background:var(--well);border:1px solid var(--line);border-radius:var(--r)}#codeInput::placeholder,#bkInput::placeholder{letter-spacing:0;text-transform:none}
#codeInput:focus,#bkInput:focus,.dsearch:focus,.dsel:focus,.gctl .gname:focus{border-color:var(--plate)}
#bkCode{font-weight:600;color:var(--text);letter-spacing:.06em}.disprow select{font-weight:500;font-size:15px;background:var(--surface);border:0;border-radius:var(--r);padding:9px 10px}
#decPlace{border:0;border-radius:var(--r);background:rgba(var(--acc),.2);padding:14px}#decPlace span{font-size:14px}
.dstar{font-size:18px}.dstar:hover{border-color:transparent}

#lifeRows .lnote,#decRows .lnote,.lock,.svsec p.svnote,.bksave small,.bkline,#sfMsg,#bkMsg,#codeMsg,.ok,.muted,.disprow .now,.vnote,.gtnote,.ppkeys{font-size:14px;line-height:1.45}.groom.locked span .lock{font-size:14px}.inc.lock{color:var(--muted)}

/* Properties keeps its two columns */
#garages.pp{background:linear-gradient(90deg,rgba(12,13,15,.5),rgba(12,13,15,0) 82%)}
#garages.pp .card{display:grid;width:min(1000px,66vw,100vw);min-width:min(720px,100vw);height:100%;margin:0;padding:22px 28px 16px;background:var(--glass)}
.pphead{border:0;padding:0}.pphead h2{font-family:var(--mark);font-size:26px}.pphead .sub{font-size:15px}.ppx{border:0;border-radius:var(--r);background:rgba(255,255,255,.1);color:var(--text)}
.pptitle{font-family:var(--mark);font-weight:400;font-size:22px;line-height:1.3}.pptitle small.gtype{font-size:14px}.ppblurb{font-size:15px}
#garages.pp #garageList:has(.groom.look) .groom.on:not(.look){background:var(--surface2)}#garages.pp #garageList:has(.groom.look) .groom.on:not(.look) b{color:var(--text)}#garages.pp #garageList:has(.groom.look) .groom.on:not(.look) em{color:var(--good)}
#garages.pp .actions{border:0}.ppsel{background:#2b2e33;border:0;border-radius:var(--r)}.ppsel b{font-weight:600;font-size:18px}.ppsel span{font-size:14px}
.pphome{font-weight:600}#garages.pp.dock .card{border-radius:var(--r);margin:0 0 22px;padding:12px 18px}
#garages.pp.dock #ppDock{gap:16px}.ppdn b,.ppdo b{font-weight:600}
@media (max-width:900px){:root{--nav:100px}#garages.pp .card{width:100vw}.dialog>.card{padding:16px 16px 14px!important}}
`;document.body.appendChild(s);})();
