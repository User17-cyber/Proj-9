/* =====================================================================
   EVERY HOUSE ITS OWN DESIGNERS. Fifteen houses used to choose from the
   same eighteen interiors (Milano Modern turned up in six of them). Now
   each offers five of its own and no design appears in two houses: the
   originals stay with the house that suits them best, 57 new ones fill
   the rest. This module is where each house's list lives; the lists
   written in estates.js, azur.js and hangar.js are the old ones, read
   here once to carry saves across.
   A design owned in a house before keeps its place in the list: whoever
   bought one that moved away owns the one that took its slot, applied
   if it was the applied one.
   ===================================================================== */
/* a new design: a copy of an existing one with its own name, finishes and pieces. Objects (lounge, ceil, bed) are merged, the rest replaced */
function intTheme(id,base,name,blurb,fin,o){const S=JSON.parse(JSON.stringify(INT_STYLES[base]));S.name=name;S.blurb=blurb;
  S.fin=Object.assign({wall:'orig',floor:'orig',ceil:'orig',light:'orig'},fin);
  Object.keys(o||{}).forEach(k=>{const v=o[k],cur=S[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&cur&&typeof cur==='object'&&!Array.isArray(cur))Object.assign(cur,v);else S[k]=v;});
  INT_STYLES[id]=S;}
const ITC={L:'chandcrystal',D:'chandcrystal',B:'chandcrystal',H:'chandcrystal',K:'pendantlinear'},ITG={L:'pendantglobes',D:'pendantglobes',B:'pendantglobes',H:'pendantglobes',K:'pendantlinear'},
  ITR={L:'pendantring',D:'pendantlinear',B:'pendantring',H:'pendantring',K:'pendantlinear'},ITS={L:'chandsputnik',D:'chandsputnik',B:'pendantglobes',H:'chandsputnik',K:'pendantlinear'};
/* ---- City Apartment ---- */
intTheme('apt_brownstone','industrial','Brownstone','Bottle-green walls over walnut herringbone; a navy Chesterfield and mustard armchairs on a Persian rug, glass globes, a king bed and street prints.',
  {wall:'paint',wallC:0x34483e,floor:'herring',ceil:'paint',light:'warm'},
  {lounge:{rug:'rugpersian',sofa:'sofa',sofaT:'navy',sofaZ:-1.3,chair:'armchair',chairT:'mustard',lamp:'lampglobe'},ceil:ITG,kT:'navy',bed:{b:'bedking',lamp:'lampglobe'},tv:'tvstand',tvw:'tvframe',
   art:{big:['print','pop'],med:['print','rainp','pop','noir']}});
intTheme('apt_paris','palazzo','Paris Pied-à-terre','Cream walls, oak chevron and a moulded ceiling; a powder-blue curve, ivory club chairs, crystal, a winged bed and rain on the boulevards.',
  {wall:'paint',wallC:0xece4d6,floor:'chevron',ceil:'coffer',light:'warm'},
  {lounge:{rug:'rugsilk',sofa:'sofacurve',sofaT:'sky',chair:'armchair',chairT:'ivory'},ceil:Object.assign({},ITC,{B:'pendantglobes'}),kT:'sky',bed:{b:'bedwing',rug:'rugsilk'},
   art:{big:['rainp','p_lake'],med:['rainp','p_lake','p_goldleaf','p_snowfall']}});
intTheme('apt_tokyo','zen','Tokyo Micro','White walls, pale oak and slatted ceilings; a low daybed and beanbags, halo lights, a futon bed, bonsai, a TV that rises from its cabinet and Tokyo at night.',
  {wall:'paint',wallC:0xf2f0ea,floor:'oak',ceil:'slats',light:'orig'},
  {lounge:{chair:'beanbags'},ceil:{L:'pendantring',D:'pendantglobes',B:'pendantglobes',H:'pendantring',K:'pendantlinear'},kT:'black',
   art:{big:['p_tokyo','p_goldleaf'],med:['p_tokyo','p_goldleaf','p_geometric']}});
/* ---- House with a View ---- */
intTheme('hv_midcentury','milano','Mid-Century','Walnut panelling over terrazzo; a teal sofa, molded lounge chairs, sputnik lights, a low platform bed and geometric prints.',
  {wall:'walnut',floor:'terrazzo',ceil:'paint',light:'warm'},
  {lounge:{sofa:'sofa',sofaT:'teal',sofaZ:-1.3,lamp:'lamptripod'},ceil:Object.assign({},ITS,{D:'pendantglobes'}),kT:'teal',bed:{rug:'rugsilk'},
   acc:['bonsai','sc_form','sc_sphere','balloondog'],art:{big:['p_geometric','colorfield'],med:['p_geometric','colorfield','print']}});
intTheme('hv_farmhouse','scandi','Modern Farmhouse','White boards and wide oak under timber beams; a charcoal Chesterfield and ivory armchairs on a Persian rug, a sage kitchen, a king bed and landscapes.',
  {wall:'paint',wallC:0xf4f1ea,floor:'oak',ceil:'beams',light:'orig'},
  {lounge:{rug:'rugpersian',sofa:'sofa',sofaT:'charcoal',chair:'armchair',chairT:'ivory',lamp:'lampglobe'},ceil:Object.assign({},ITG,{D:'pendantlinear'}),kT:'sage',bed:{b:'bedking',rug:'rugpersian'},
   art:{big:['alpine','p_lake'],med:['alpine','p_lake','coastal']}});
intTheme('hv_california','coastal','California Casual','Sand limewash and oak chevron under slats; a sage sectional, rattan egg chairs, mushroom lamps, sheepskins and sunrise over the hills.',
  {wall:'limewash',wallC:0xe2c4a0,floor:'chevron',ceil:'slats',light:'warm'},
  {lounge:{rug:'rugfur',sofaT:'sage',lamp:'lampmushroom'},kT:'ivory',bed:{b:'bedplatform',lamp:'lampmushroom'},
   art:{big:['p_sunrise','desert'],med:['p_sunrise','desert','coastal']}});
intTheme('hv_hilltop','gallery','Hilltop Modern','Slate-blue lacquer and pale oak; an ivory sectional facing the view, mustard lounge chairs, halo lights, sculpture and colour fields.',
  {wall:'satin',wallC:0x56606c,floor:'oak',ceil:'orig',light:'orig'},
  {lounge:{rug:'rugsilk',sofaT:'ivory',chairT:'mustard',plant:'plant'},ceil:ITR,kT:'charcoal',bed:{b:'bedplatform'},plant:'plant',
   art:{big:['colorfield','p_lake'],med:['colorfield','p_lake','p_aurora']}});
/* ---- Warehouse Loft ---- */
intTheme('loft_soho','boho','SoHo Studio','White-painted brick and oak boards under the old beams; a red curve, beanbags, a drum kit, a floating bed and pop art.',
  {wall:'wbrick',floor:'oak',ceil:'beams',light:'warm'},
  {lounge:{rug:'rugfur',sofaT:'red',chair:'beanbags'},ceil:{L:'pendantring',D:'pendantglobes',B:'pendantglobes',H:'pendantring',K:'pendantlinear'},kT:'ivory',bed:{b:'bedfloat',rug:'rugfur'},tv:'tvstand',
   acc:['plant','balloondog','sc_form','bull'],art:{big:['pop','p_bullart'],med:['pop','p_bullart','colorfield','neon']}});
intTheme('loft_kreuzberg','neon','Kreuzberg','Raw concrete, black resin and magenta light; a black sectional, beanbags, a DJ booth and a jukebox, a steel bed and neon on the walls.',
  {wall:'concrete',floor:'epoxy',floorC:0x1a1a1e,ceil:'concrete',light:'magenta'},
  {lounge:{rug:null,sofaT:'black',plant:'plant'},ceil:{L:'pendantlinear',D:'pendantlinear',B:'pendantlinear',H:'pendantlinear',K:'pendantlinear'},bed:{b:'bedsteel',lamp:'lampneon',extra:[]},plant:'plant',
   side:[['djbooth',0,.3,0],['jukebox',-2,0,0],['lampneon',2.2,-.4,0]],acc:['sc_cube','rings','sc_cube','monolith'],
   art:{big:['neonsign','p_geometric'],med:['neonsign','p_geometric','colorfield']}});
intTheme('loft_distillery','club','Distillery','Old stone walls and walnut herringbone under a copper ceiling; an oxblood Chesterfield, a pool table, a wall of bottles and a steel bed.',
  {wall:'stone',floor:'herring',ceil:'copper',light:'warm'},
  {lounge:{sofaT:'burgundy'},ceil:{L:'pendantring',D:'chandsputnik',B:'pendantglobes',H:'pendantring',K:'pendantlinear'},kT:'burgundy',bed:{b:'bedsteel'},
   acc:['plant','engine','bull','sc_horse'],art:{big:['p_vintage','print'],med:['p_vintage','print','noir']}});
/* ---- Mountain Lodge ---- */
intTheme('lodge_hearth','alpine','Hearth & Tartan','The logs and walnut herringbone by firelight; a red Chesterfield, navy armchairs, a chess table by the hearth, a four-poster and winter scenes.',
  {wall:'orig',floor:'herring',ceil:'orig',light:'warm'},
  {lounge:{rug:'rugpersian',sofaT:'red',chairT:'navy'},kT:'red',bed:{b:'bedcanopy'},acc:['sc_chess','bull','sc_horse','bull'],
   art:{big:['p_snowfall','alpine'],med:['p_snowfall','alpine','p_vintage']}});
intTheme('lodge_fjord','scandi','Fjord','Grey limewash and pale limestone under slatted ceilings; a charcoal curve, egg chairs, sheepskins, a sauna and the northern lights.',
  {wall:'limewash',wallC:0xe6e2da,floor:'limestone',ceil:'slats',light:'orig'},
  {lounge:{sofaT:'charcoal',chair:'eggchair'},kT:'charcoal',bed:{lamp:'lamptripod'},art:{big:['p_aurora','p_lake'],med:['p_aurora','p_lake','p_snowfall']}});
intTheme('lodge_apres','club','Après-Ski','Quilted leather walls, oak chevron and beams in sunset light; an ivory sectional, sputnik chandeliers, a hot tub, a poker table and a jukebox.',
  {wall:'leather',floor:'chevron',ceil:'beams',light:'sunset'},
  {lounge:{rug:'rugfur',sofa:'sectional',sofaT:'ivory',sofaZ:-1.5,table:'coffeetable',chair:'loungechair'},ceil:ITS,kT:'charcoal',bed:{b:'bedwing',rug:'rugfur',extra:[]},
   spa:[['jacuzzi',0,0,0],['towelladder',2.2,-1.2,0],['plant',-2.4,-1,0]],game:[['pokertable',0,1.2,0],['barcart',-2.2,-.2,0],['jukebox',2.4,-.2,0]],
   art:{big:['alpine','p_snowfall'],med:['alpine','p_snowfall','print']}});
intTheme('lodge_stone','alpine','Stone Lodge','Dry-stone walls and slate under heavy beams; a green Chesterfield, burgundy armchairs, column lamps, a king bed, bronze horses and old masters.',
  {wall:'stone',floor:'slate',ceil:'beams',light:'warm'},
  {lounge:{rug:'rugpersian',sofaT:'emerald',chairT:'burgundy',lamp:'lampcolumn'},kT:'emerald',bed:{lamp:'lampcolumn'},acc:['bust','sc_horse','sc_lion','bull'],
   art:{big:['alpine','p_vintage'],med:['alpine','p_vintage','p_lake']}});
intTheme('lodge_cabin','alpine','Log Cabin Modern','The logs left bare over pale oak; a mustard sectional, molded lounge chairs, mushroom lamps, glass globes, a platform bed and lakes at dawn.',
  {wall:'orig',floor:'oak',ceil:'orig',light:'orig'},
  {lounge:{sofa:'sectional',sofaT:'mustard',sofaZ:-1.5,table:'coffeetable',chair:'loungechair',lamp:'lampmushroom'},ceil:ITG,kT:'ivory',bed:{b:'bedplatform',lamp:'lampmushroom',rug:'rugfur'},
   art:{big:['p_lake','p_sunrise'],med:['p_lake','p_sunrise','alpine']}});
/* ---- Beach House ---- */
intTheme('beach_tulum','boho','Tulum','Sand plaster and travertine under slatted wood at sunset; a low daybed, rattan egg chairs, mushroom lamps, a canopy bed and a jungle of plants.',
  {wall:'plaster',wallC:0xe9dccb,floor:'trav',ceil:'slats',light:'sunset'},
  {lounge:{rug:'rugsilk',sofa:'daybed'},art:{big:['desert','p_sunrise'],med:['desert','p_sunrise','dusk']}});
intTheme('beach_hamptons','coastal','Hamptons','White boards and whitewashed beams over oak; a navy sofa, ivory armchairs, crystal over the table, a navy kitchen and the sea in oils.',
  {wall:'paint',wallC:0xf6f5f0,floor:'oak',ceil:'beams',ceilC:0xf4f2ee,light:'orig'},
  {lounge:{sofa:'sofa',sofaT:'navy',sofaZ:-1.3,chair:'armchair',chairT:'ivory',lamp:'lampcolumn'},ceil:Object.assign({},ITG,{D:'chandcrystal'}),kT:'navy',bed:{b:'bedking',lamp:'lampcolumn',rug:'rugsilk'},
   art:{big:['p_seascape','coastal'],med:['p_seascape','coastal','p_lake']}});
intTheme('beach_miami','hollywood','Miami Deco','Mint lacquer and terrazzo; a blush curve, sky-blue chaises, halo lights, a round bed, balloon dogs and pop art.',
  {wall:'satin',wallC:0xa8dcd0,floor:'terrazzo',ceil:'orig',light:'orig'},
  {lounge:{sofa:'sofacurve',chairT:'sky'},ceil:ITR,acc:['plant','sc_sphere','balloondog','sc_sphere'],art:{big:['pop','p_goldpop'],med:['pop','p_goldpop','neon']}});
intTheme('beach_aegean','scandi','Aegean','Whitewash and white hex tile; a curve in Greek blue, blue lounge chairs, marble busts, a stone tub and the sea from every wall.',
  {wall:'paint',wallC:0xfafaf6,floor:'hex',ceil:'orig',light:'orig'},
  {lounge:{rug:'rugsilk',sofaT:'royal',chairT:'royal',lamp:'lampglobe'},kT:'royal',bed:{rug:'rugsilk'},spa:[['stonetub',0,0,0],['troughsink',2.5,-1.1,0],['plant',-2.2,-1.1,0]],
   acc:['plant','bust','sc_sphere','bust'],art:{big:['p_seascape','p_lake'],med:['p_seascape','p_lake','p_sunrise']}});
/* ---- Grand House ---- */
intTheme('est_georgian','palazzo','Georgian','Sage panelled walls and walnut herringbone under plaster coffers; an ivory sofa, burgundy armchairs, crystal, a four-poster, a grand piano and landscapes.',
  {wall:'paint',wallC:0x9eac94,floor:'herring',ceil:'coffer',light:'warm'},
  {lounge:{rug:'rugpersian',sofa:'sofa',sofaT:'ivory',chair:'armchair',chairT:'burgundy'},ceil:ITC,kT:'sage',bed:{b:'bedcanopy',rug:'rugpersian'},
   art:{big:['p_lake','p_vintage'],med:['p_lake','p_vintage','p_snowfall','p_seascape']}});
intTheme('est_manor','club','English Manor','Ochre limewash, flagstones and oak beams; a green Chesterfield, mustard armchairs, a chess table, billiards, a king bed and hunting-country oils.',
  {wall:'limewash',wallC:0xd0b070,floor:'flag',ceil:'beams',light:'warm'},
  {lounge:{table:'chesstable',chairT:'mustard'},ceil:ITS,kT:'emerald',bed:{b:'bedking',extra:[]},acc:['plant','sc_horse','bust','sc_horse'],
   art:{big:['p_aurora','alpine'],med:['alpine','p_vintage','p_lake','p_snowfall']}});
intTheme('est_chinois','deco','Chinoiserie','Teal lacquer and oak chevron under black gloss; a blush curve, gilt armchairs, bonsai, crystal, a winged bed and gold-leaf panels.',
  {wall:'satin',wallC:0x2c6c68,floor:'chevron',ceil:'gloss',light:'warm'},
  {lounge:{rug:'rugsilk',sofaT:'blush',chairT:'gold',plant:'bonsai'},ceil:Object.assign({},ITC,{D:'pendantglobes'}),kT:'teal',plant:'bonsai',acc:['bonsai','sc_horse','bonsai','sc_geode'],
   art:{big:['p_goldleaf','p_tokyo'],med:['p_goldleaf','p_tokyo','p_seascape']}});
intTheme('est_mono','gallery','Monochrome','Charcoal walls over white marble; an ivory sectional, black lounge chairs, halo lights, a steel bed, chrome sculpture and black-and-white photography.',
  {wall:'paint',wallC:0x2e3136,floor:'wmarble',ceil:'orig',light:'orig'},
  {lounge:{rug:'rugsilk',sofaT:'ivory',chairT:'black',plant:'plant'},ceil:ITR,plant:'plant',art:{big:['triptych','noir'],med:['noir','triptych','p_geometric','colorfield']}});
/* ---- Penthouse ---- */
intTheme('pent_manhattan','deco','Manhattan Night','Midnight-navy lacquer over black marble; an ivory sectional on a gold rug, gilt lounge chairs, sputnik chandeliers, a cocktail bar and the city after dark.',
  {wall:'satin',wallC:0x1c2a4a,floor:'bmarble',ceil:'gloss',light:'warm'},
  {lounge:{sofa:'sectional',sofaT:'ivory',sofaZ:-1.5,chair:'loungechair',chairT:'gold'},ceil:Object.assign({},ITS,{D:'chandcrystal'}),kT:'navy',bed:{b:'bedplatform'},
   art:{big:['noir','p_midnight'],med:['noir','p_midnight','p_goldpop','rainp']}});
intTheme('pent_skybar','neon','Sky Bar','Quilted leather, black resin and a mirror ceiling in violet light; a purple velvet curve, black chaises, a poker table, roulette and a round bed.',
  {wall:'leather',floor:'epoxy',floorC:0x101014,ceil:'mirror',light:'violet'},
  {lounge:{rug:'rugfur',sofa:'sofacurve',sofaT:'purple',chair:'chaise',chairT:'black',plant:'plant'},ceil:{L:'chandcrystal',D:'pendantring',B:'pendantring',H:'chandcrystal',K:'pendantlinear'},kT:'purple',
   bed:{b:'bedround',lamp:'lampcolumn',extra:[]},plant:'plant',side:[['pokertable',0,.6,0],['barcart',-2.6,-.6,0],['winecab',2.6,-.8,0]],
   game:[['roulette',0,1.2,0],['slots',-2.3,-.2,0],['slots',2.3,-.2,0]],art:{big:['neonsign','p_tokyo'],med:['p_tokyo','neonsign','p_midnight']}});
intTheme('pent_brutal','gallery','Brutalist','Board-formed concrete over slate in warm light; a mustard sofa, molded lounge chairs, glass globes, a steel spiral and big colour fields.',
  {wall:'concrete',wallC:0x9a968e,floor:'slate',ceil:'concrete',light:'warm'},
  {lounge:{rug:'rugfur',sofa:'sofa',sofaT:'mustard',sofaZ:-1.3,plant:'plant'},ceil:Object.assign({},ITG,{D:'pendantlinear'}),kT:'charcoal',bed:{b:'bedplatform'},plant:'plant',
   acc:['sc_cube','sc_form','sc_cube','sc_spiral'],art:{big:['colorfield','p_geometric'],med:['colorfield','p_geometric','print']}});
/* ---- Glass Villa ---- */
intTheme('glass_bauhaus','gallery','Bauhaus','White walls and oak; a red sofa, royal-blue lounge chairs, a mustard kitchen, glass globes, a steel bed, cubes and spheres in primary colours.',
  {wall:'paint',wallC:0xf2f0ea,floor:'oak',ceil:'orig',light:'orig'},
  {lounge:{rug:'rugsilk',sofa:'sofa',sofaT:'red',sofaZ:-1.3,chairT:'royal',plant:'plant'},ceil:Object.assign({},ITG,{D:'pendantlinear'}),kT:'mustard',plant:'plant',
   acc:['sc_cube','sc_sphere','sc_cube','sc_spiral'],art:{big:['p_geometric','colorfield'],med:['p_geometric','colorfield','print']}});
intTheme('glass_tropic','coastal','Tropical Modern','Travertine walls over oak chevron under slatted teak; a sage sectional, egg chairs, an aquarium, a canopy bed and palms everywhere.',
  {wall:'trav',floor:'chevron',ceil:'slats',light:'orig'},
  {lounge:{sofaT:'sage'},kT:'sage',bed:{b:'bedcanopy',rug:'rugsilk'},acc:['plant','aquarium','plant','sc_geode'],art:{big:['p_seascape','coastal'],med:['coastal','p_seascape','p_sunrise']}});
intTheme('glass_springs','hollywood','Palm Springs','Butter-yellow walls over terrazzo in a sunset glow; an orange curve, egg chairs, sputnik lights, a round bed, ping-pong and the desert at dusk.',
  {wall:'paint',wallC:0xf1e3c4,floor:'terrazzo',ceil:'paint',light:'sunset'},
  {lounge:{rug:'rugfur',sofa:'sofacurve',sofaT:'orange',chair:'eggchair',chairT:null,lamp:'lampmushroom'},ceil:Object.assign({},ITS,{D:'pendantglobes'}),kT:'orange',bed:{lamp:'lampglobe'},
   game:[['pingpong',0,1.3,0],['plant',-2.3,-.2,0]],acc:['plant','balloondog','sc_sphere','ribbon'],art:{big:['desert','p_sunrise'],med:['desert','p_sunrise','pop']}});
intTheme('glass_noir','future','Black Glass','Black lacquer over black marble under gloss; a charcoal sectional, black lounge chairs, linear lights, a floating bed, mirror-steel sculpture and noir.',
  {wall:'satin',wallC:0x16171a,floor:'bmarble',ceil:'gloss',light:'orig'},
  {lounge:{rug:'rugsilk',sofa:'sectional',sofaT:'charcoal',sofaZ:-1.5,chair:'loungechair',chairT:'black',lamp:'lamptripod'},ceil:{L:'pendantlinear',D:'pendantlinear',B:'pendantlinear',H:'pendantlinear',K:'pendantlinear'},
   kT:'black',bed:{b:'bedfloat',rug:'rugsilk'},acc:['sc_sphere','sc_cube','sc_spiral','sc_form'],art:{big:['noir','triptych'],med:['noir','triptych','p_midnight']}});
/* ---- Castle ---- */
intTheme('castle_tudor','club','Tudor','Whitewashed plaster, oak herringbone and black beams; a green Chesterfield, gilt armchairs, a banquet, a four-poster, billiards and old masters.',
  {wall:'limewash',wallC:0xece3cc,floor:'herring',ceil:'beams',light:'warm'},
  {lounge:{table:'chesstable',chairT:'gold',lamp:'lampcolumn'},dine:'banquet',dineRug:'rugpersian',kT:'emerald',acc:['bust','sc_horse','sc_lion','sc_horse'],
   art:{big:['p_vintage','p_aurora'],med:['p_vintage','p_snowfall','alpine','p_lake','p_aurora']}});
intTheme('castle_highland','hall','Highland','The castle\'s own stone over red carpet; a navy Chesterfield and mustard armchairs by the fire, a banquet, a king bed, bronze horses and glens in oils.',
  {wall:'orig',floor:'carpet',ceil:'orig',light:'warm'},
  {lounge:{sofaT:'navy',chairT:'mustard',lamp:'lampglobe'},dineRug:'rugpersian',kT:'navy',bed:{b:'bedking',lamp:'lampglobe',rug:'rugfur'},acc:['bull','sc_horse','bull','sc_horse'],
   art:{big:['alpine','p_snowfall'],med:['alpine','p_snowfall','p_lake','p_aurora']}});
intTheme('castle_gothic','palazzo','Gothic','Black marble floors and violet candlelight on the old stone; black-and-gilt velvet, burgundy chaises, crystal, a banquet, the emperor bed and marble lions.',
  {wall:'orig',floor:'bmarble',ceil:'orig',light:'violet'},
  {lounge:{rug:'rugpersian',sofaT:'black',chairT:'burgundy'},dine:'banquet',dineRug:'rugpersian',kT:'black',bed:{rug:'rugpersian'},acc:['bust','sc_lion','bust','sc_lion'],
   art:{big:['noir','p_midnight'],med:['noir','p_midnight','p_snowfall','rainp']}});
intTheme('castle_andalus','boho','Andalusian','Warm plaster, teal tile and a copper ceiling; a teal curve, mustard armchairs, a fountain, a banquet under lanterns, a canopy bed and gold leaf.',
  {wall:'plaster',wallC:0xeadbc0,floor:'hex',floorC:0x2a7a78,ceil:'copper',light:'warm'},
  {lounge:{sofaT:'teal',chair:'armchair',chairT:'mustard'},dine:'banquet',kT:'teal',side:[['sc_fountain',0,0,0]],acc:['plant','sc_geode','sc_sphere','sc_horse'],
   art:{big:['desert','p_goldleaf'],med:['desert','p_goldleaf','dusk','p_sunrise']}});
/* ---- Mansion ---- */
intTheme('man_versailles','palazzo','Versailles','Pale grey-blue panelling, parquet and coffers; gilt sky-blue velvet, ivory chaises, crystal everywhere, a banquet on gold and the emperor bed.',
  {wall:'paint',wallC:0xdde6e6,floor:'chevron',ceil:'coffer',light:'warm'},
  {lounge:{sofaT:'sky',chairT:'ivory'},dine:'banquet',dineRug:'ruggold',bed:{rug:'ruggold'},acc:['bust','sc_horse','sc_lion','statue_gold'],
   art:{big:['p_goldleaf','triptych'],med:['p_goldleaf','p_lake','triptych','p_goldpop','p_vintage']}});
intTheme('man_beverly','gallery','Beverly Hills Modern','Travertine walls over limestone; a charcoal sectional, ivory lounge chairs, halo lights, a winged bed, a hot tub, a monolith and blue-chip art.',
  {wall:'trav',floor:'limestone',ceil:'plaster',light:'orig'},
  {lounge:{rug:'rugsilk',sofaT:'charcoal',chairT:'ivory',plant:'plant'},ceil:Object.assign({},ITR,{D:'chandcrystal'}),kT:'charcoal',bed:{b:'bedwing'},plant:'plant',
   spa:[['jacuzzi',0,0,0],['bathvanity2',2.8,-1.2,0],['plant',-2.4,-1,0]],acc:['sc_form','monolith','ribbon','monolith'],
   art:{big:['colorfield','triptych'],med:['colorfield','triptych','p_geometric','p_goldpop','p_bullart']}});
intTheme('man_jaipur','hollywood','Jaipur Palace','Pink-city lacquer, white marble and a copper ceiling; purple velvet on gilt, emerald armchairs, Persian rugs, crystal, a banquet and a canopy bed.',
  {wall:'satin',wallC:0xd98c8c,floor:'wmarble',ceil:'copper',light:'warm'},
  {lounge:{rug:'rugpersian',sofaT:'purple',chair:'armchair',chairT:'emerald'},dine:'banquet',dineRug:'rugpersian',kT:'emerald',bed:{b:'bedcanopy',rug:'rugpersian'},
   acc:['plant','sc_horse','sc_lion','statue_gold'],art:{big:['p_goldleaf','p_goldpop'],med:['p_goldleaf','p_goldpop','dusk','desert']}});
/* ---- Aspen Ridge Ranch ---- */
intTheme('ranch_baron','alpine','Cattle Baron','Flagstones and the ranch\'s own timber at sundown; a saddle-leather Chesterfield, oxblood armchairs, a cowhide, a four-poster, bronze bulls and horses.',
  {wall:'orig',floor:'flag',ceil:'orig',light:'sunset'},
  {lounge:{sofaT:null,chairT:'burgundy',table:'coffeetable',lamp:'lampcolumn'},kT:'burgundy',bed:{b:'bedcanopy',lamp:'lampcolumn',rug:'rugfur'},acc:['bull','sc_horse','bull','sc_horse'],
   art:{big:['desert','p_sunrise'],med:['desert','p_sunrise','dusk']}});
intTheme('ranch_aspen','scandi','Aspen Modern','White limewash and pale oak under the beams; a charcoal sectional, ivory lounge chairs, sheepskins, a sauna and the aurora over the peaks.',
  {wall:'limewash',wallC:0xf0ede6,floor:'oak',ceil:'orig',light:'orig'},
  {lounge:{sofa:'sectional',sofaT:'charcoal',sofaZ:-1.5,chairT:'ivory'},kT:'charcoal',art:{big:['p_aurora','p_snowfall'],med:['p_aurora','p_snowfall','p_lake']}});
intTheme('ranch_trail','boho','Turquoise Trail','Adobe-red limewash over oak chevron; a turquoise Chesterfield, rattan egg chairs, layered rugs, geodes, a canopy bed and the painted desert.',
  {wall:'limewash',wallC:0xc8805a,floor:'chevron',ceil:'orig',light:'warm'},
  {lounge:{sofa:'sofa',sofaT:'teal',sofaZ:-1.3},kT:'teal',acc:['plant','sc_geode','bull','sc_geode'],art:{big:['desert','dusk'],med:['desert','dusk','p_sunrise']}});
intTheme('ranch_saloon','industrial','Saloon','Walnut panelling and plank floors under pressed tin; burgundy leather, crystal chandeliers, a poker table, a jukebox, an iron bed and old prints.',
  {wall:'walnut',floor:'oak',ceil:'tin',light:'warm'},
  {lounge:{sofa:'sofa',sofaT:'burgundy',sofaZ:-1.3,chair:'armchair',lamp:'lampglobe'},ceil:Object.assign({},ITC,{B:'pendantglobes'}),kT:'burgundy',
   side:[['pokertable',0,.6,0],['jukebox',-2.6,-.6,0],['barcart',2.6,-.6,0]],art:{big:['p_vintage','desert'],med:['p_vintage','desert','print']}});
/* ---- Redwood Retreat ---- */
intTheme('red_forest','zen','Forest Bathing','Redwood walls over slate; a low daybed, lounge chairs, mushroom lamps, ferns and bonsai, a stone tub, a low bed and still lakes.',
  {wall:'orig',floor:'slate',ceil:'orig',light:'orig'},
  {lounge:{rug:'rugfur',lamp:'lampmushroom',plant:'plant'},kT:'sage',plant:'plant',acc:['plant','bonsai','sc_geode','bonsai'],art:{big:['p_lake','p_aurora'],med:['p_lake','p_aurora','p_seascape']}});
intTheme('red_campfire','alpine','Campfire','Redwood glowing at sundown over walnut herringbone; an ember-orange curve, charcoal armchairs, a chess table, Persian rugs and mountain sunrises.',
  {wall:'orig',floor:'herring',ceil:'orig',light:'sunset'},
  {lounge:{rug:'rugpersian',sofa:'sofacurve',sofaT:'orange',chairT:'charcoal'},kT:'charcoal',art:{big:['p_sunrise','alpine'],med:['p_sunrise','alpine','dusk']}});
intTheme('red_wabi','milano','Wabi-Sabi','Clay plaster and polished concrete; an ivory curve, charcoal lounge chairs, paper-globe lights, a low bed, a stone tub, bonsai and gold leaf.',
  {wall:'plaster',wallC:0xd9cfc1,floor:'concrete',ceil:'paint',light:'orig'},
  {lounge:{sofa:'sofacurve',sofaT:'ivory',sofaZ:-1.3,chairT:'charcoal',lamp:'lampglobe',plant:'bonsai'},ceil:ITG,kT:'charcoal',bed:{b:'bedjapan',lamp:'lampglobe',rug:'rugsilk',extra:[['bonsai',2.8,-1,0]]},plant:'bonsai',
   spa:[['stonetub',0,0,0],['rainshower',2.6,-1,0],['bonsai',-2.4,-1,0]],acc:['bonsai','sc_geode','sc_sphere','sc_form'],art:{big:['p_goldleaf','p_lake'],med:['p_goldleaf','p_lake','colorfield']}});
intTheme('red_moss','deco','Moss & Copper','Moss-green lacquer, walnut herringbone and a copper ceiling; a mustard curve, egg chairs, mushroom lamps, sputnik lights and the forest at night.',
  {wall:'satin',wallC:0x3c4c34,floor:'herring',ceil:'copper',light:'warm'},
  {lounge:{rug:'rugpersian',sofaT:'mustard',chair:'eggchair',chairT:null,lamp:'lampmushroom'},ceil:Object.assign({},ITS,{D:'pendantglobes'}),kT:'sage',bed:{b:'bedking',lamp:'lampmushroom',rug:'rugpersian'},
   art:{big:['p_aurora','p_lake'],med:['p_aurora','p_lake','p_snowfall']}});
/* ---- Mesa Vista ---- */
intTheme('mesa_santafe','boho','Santa Fe','Adobe limewash and flagstones under the vigas in sunset light; an ivory sectional, turquoise armchairs, Persian rugs, a canopy bed and the desert at dusk.',
  {wall:'limewash',wallC:0xd8a47c,floor:'flag',ceil:'beams',light:'sunset'},
  {lounge:{sofa:'sectional',sofaT:'ivory',sofaZ:-1.5,chair:'armchair',chairT:'teal'},kT:'teal',acc:['plant','bull','sc_geode','bull'],art:{big:['desert','dusk'],med:['desert','dusk','p_sunrise','p_goldleaf']}});
intTheme('mesa_canyon','gallery','Canyon Modern','Rammed-earth walls over limestone; a sage sectional, molded lounge chairs, linear lights, a platform bed, a monolith and the canyon in colour fields.',
  {wall:'concrete',wallC:0xe0905a,floor:'limestone',ceil:'paint',light:'orig'},
  {lounge:{rug:'rugsilk',sofaT:'sage',plant:'plant'},kT:'charcoal',bed:{b:'bedplatform'},plant:'plant',acc:['sc_form','monolith','sc_geode','monolith'],
   art:{big:['desert','colorfield'],med:['desert','colorfield','p_geometric','dusk']}});
intTheme('mesa_oasis','coastal','Oasis','Sea-glass plaster and travertine under slatted shade; low daybeds, egg chairs, palms, aquariums, a canopy bed, a hot tub and cool water on every wall.',
  {wall:'plaster',wallC:0xb8dcd4,floor:'trav',ceil:'slats',light:'orig'},
  {lounge:{sofa:'daybed'},bed:{b:'bedcanopy'},spa:[['jacuzzi',0,0,0],['bathvanity',2.4,-1.1,0],['plant',-2.2,-1,0]],art:{big:['p_lake','p_seascape'],med:['p_lake','p_seascape','coastal','p_sunrise']}});
intTheme('mesa_night','deco','Desert Night','Indigo lacquer and slate under a ceiling of stars; a mustard curve, burgundy armchairs, glass globes, a winged bed, a cocktail bar and the desert after dark.',
  {wall:'satin',wallC:0x232e48,floor:'slate',ceil:'stars',light:'orig'},
  {lounge:{rug:'rugpersian',sofaT:'mustard',chairT:'burgundy'},ceil:ITG,kT:'navy',art:{big:['dusk','p_aurora'],med:['dusk','p_aurora','p_midnight','desert']}});
/* ---- Maison Azur: its walls keep the house's own colour, room by room, and each design brings its own set of colours (azPal, read by azur_luxe.js) ---- */
intTheme('az_belle','pacific','Belle Époque','Every room in its own pastel plaster, powder blue, celadon, lilac and peach, with brass in place of bronze; parquet underfoot, sky-blue velvet on gilt, blush chaises, crystal everywhere, canopy beds.',
  {floor:'chevron',light:'warm'},
  {lounge:{rug:'rugsilk',sofaT:'sky',chairT:'blush',plant:'plant'},ceil:Object.assign({},ITC,{K:'pendantlinear'}),kT:'sky',bed:{b:'bedcanopy',rug:'rugsilk'},plant:'plant',
   acc:['plant','bust','sc_horse','sc_lion'],pair:'bust',tvw:'tvframe',art:{big:['p_lake','rainp'],med:['p_lake','rainp','p_goldleaf','p_seascape','p_snowfall']},
   azPal:{azure:0x9fb8c8,emerald:0xa8b89a,bordeaux:0x8a4a52,oxblood:0x9a5a5a,green:0x6e8a6a,terra:0xe0b8a0,petrol:0x6a8a8a,aqua:0xbfdcd4,silk:0xd8c8d8,sky:0xc8d8e6,sage:0xc4d0b0,
     blush:0xf0d0c8,charcoal:0x8a8478,lav:0xd4c8e4,dusk:0xa8b8d0,clay:0xe4c4a8,navy:0x5a3048,graphite:0x6a6e74,mosaic:0x8ac4c0,bronze:0xc9a456,red:0xc9a456}});
intTheme('az_noir','pacific','Riviera Noir','Ink, espresso and oxblood in every room, brass trim and a warm gold glow; black marble floors, a black sectional on gold, burgundy chaises, sputnik chandeliers, a gold statue.',
  {floor:'bmarble',light:'warm'},
  {lounge:{sofa:'sectional',sofaT:'black',sofaZ:-1.5,chairT:'burgundy'},ceil:{L:'chandsputnik',D:'chandcrystal',B:'chandsputnik',H:'chandsputnik',K:'pendantlinear'},kT:'black',bed:{b:'bedwing',rug:'rugfur'},
   acc:['sc_cube','bust','rings','statue_gold'],art:{big:['noir','p_midnight'],med:['noir','p_midnight','p_tokyo','rainp','dusk']},
   azPal:{azure:0x1a1e26,emerald:0x1a2a24,bordeaux:0x3a1018,oxblood:0x4a1418,green:0x16201c,terra:0x3a2a24,petrol:0x14262a,aqua:0x2a3a3c,silk:0x2a2e36,sky:0x34404e,sage:0x3a4038,
     blush:0x5a3a3a,charcoal:0x1c1d20,lav:0x3a3448,dusk:0x262e40,clay:0x4a3428,navy:0x101218,graphite:0x18191c,mosaic:0x1a2a2c,bronze:0xc9a456,cove:0xffd08a,red:0xc9a456,quilt:[0x3a3036,0x2e3440,0x343a32,0x3a3444,0x30362e]}});
intTheme('az_tropez','pacific','Saint-Tropez','Sun-bleached sand, terracotta, olive and sea blue room by room; pale oak floors, an ivory curve, rattan egg chairs, glass globes, sheepskins, ping-pong and the coast on every wall.',
  {floor:'oak'},
  {lounge:{rug:'rugfur',sofa:'sofacurve',chair:'eggchair',chairT:null,lamp:'lampmushroom',plant:'plant'},ceil:Object.assign({},ITG,{B:'pendantring'}),dine:'dining',dineRug:null,kT:'sky',bed:{b:'bedplatform',rug:'rugfur'},plant:'plant',
   game:[['pingpong',0,1.3,0],['foosball',2.8,1.4,IP/2],['plant',-2.6,-.2,0]],acc:['plant','aquarium','sc_sphere','sc_geode'],pair:'plant',tv:'tvstand',tvw:'tvframe',
   art:{big:['coastal','p_seascape'],med:['coastal','p_sunrise','p_seascape','desert','p_lake']},
   azPal:{azure:0xe8dcc8,emerald:0x7ab0b8,bordeaux:0xb8643c,oxblood:0xc87a50,green:0x6a8a5a,terra:0xe8a070,petrol:0x3a8aa8,aqua:0x9ad8d8,silk:0xb8d4e4,sky:0x9cc8e8,sage:0xb4c49a,
     blush:0xf0c4a8,charcoal:0x7a8a96,lav:0xc4b8dc,dusk:0x8ab0d0,clay:0xd8a07a,navy:0x1c4a6a,graphite:0x5a6066,mosaic:0x2a9ac0,bronze:0xb89a72,red:0x2a6ab0}});
intTheme('az_monaco','pacific','Monte Carlo','Navy, racing green and rosso corsa room by room, brass trim, a red velvet cinema; a chequered floor, red velvet on gilt, navy chaises, a casino of roulette and slots, a silver statue.',
  {floor:'checker'},
  {lounge:{sofaT:'red',chairT:'navy'},ceil:{L:'chandcrystal',D:'chandcrystal',B:'pendantring',H:'chandsputnik',K:'pendantlinear'},kT:'red',bed:{b:'bedfloat'},
   game:[['roulette',0,1.2,0],['slots',-2.3,-.2,0],['slots',2.3,-.2,0],['pokertable',0,3.6,0]],acc:['engine','sc_cube','rings','statue_silver'],pair:'engine',
   art:{big:['track','p_vintage'],med:['track','p_vintage','p_blueprint','p_goldpop','print']},
   azPal:{azure:0x1c2a4a,emerald:0x0e4a36,bordeaux:0x6a0e14,oxblood:0xa81c1c,green:0x1a3a2a,terra:0xd8c8a8,petrol:0x1a3a5a,aqua:0x7ab8c8,silk:0x3a4a6a,sky:0x8aa8cc,sage:0x8a9a7a,
     blush:0xd8b0a8,charcoal:0x232428,lav:0x8a7ab0,dusk:0x4a5a80,clay:0xa86a50,navy:0x7a0e14,graphite:0x1a1b1e,mosaic:0x1a5a8a,bronze:0xc9a456,red:0xc81e1e,quilt:[0x8a1a22,0xd8d0c4,0xc8c4b8,0xd0c8d8,0xc8d0bc]}});
/* ---- Aviator's Hangar ---- */
intTheme('hg_jet','future','Jet Age','Brushed aluminium and pale grey resin under ice light; an ivory curve, egg chairs, sputnik lights, a round bed, VR pods and blueprints.',
  {wall:'steel',floor:'epoxy',floorC:0xd8dade,ceil:'orig',light:'ice'},
  {lounge:{sofaT:'ivory',lamp:'lampglobe'},acc:['rings','sc_sphere','engine','sc_spiral'],art:{big:['p_blueprint','p_geometric'],med:['p_blueprint','p_geometric','p_aurora']}});
intTheme('hg_barnstormer','aviator','Barnstormer','Oak boards on the walls and floor in warm light; a mustard Chesterfield, burgundy armchairs, globe lamps, a king bed, an engine on a stand and vintage posters.',
  {wall:'oakslat',floor:'oak',ceil:'orig',light:'warm'},
  {lounge:{sofaT:'mustard',chairT:'burgundy',lamp:'lampglobe'},kT:'burgundy',bed:{b:'bedking',lamp:'lampglobe'},art:{big:['p_vintage','print'],med:['p_vintage','print','p_sunrise']}});
intTheme('hg_squadron','aviator','Ready Room','Olive-drab walls and a rubber deck; a charcoal sectional, massage chairs, flight-sim rigs, bunk beds, engines on stands and squadron blueprints.',
  {wall:'paint',wallC:0x5c6448,floor:'rubber',ceil:'orig',light:'orig'},
  {lounge:{rug:null,sofa:'sectional',sofaT:'charcoal',sofaZ:-1.5,chair:'massagechair'},bed:{b:'bedbunk',rug:null,extra:[]},
   game:[['simrig',-1.2,1.2,0],['simrig',1.2,1.2,0],['toolchest',-3,-.1,0]],acc:['engine','engine','sc_cube','engine'],art:{big:['p_blueprint','track'],med:['p_blueprint','track','p_vintage']}});
intTheme('hg_pitlane','racer','Pit Lane','Carbon-fibre walls over a red resin floor; a red sectional on a chequered rug, sim rigs, tool chests, vitrines and engines, a floating bed and race posters.',
  {wall:'carbon',floor:'epoxy',floorC:0x9a1a1e,ceil:'orig',light:'orig'},
  {lounge:{sofa:'sectional',sofaT:'red',sofaZ:-1.5,table:'coffeetable',chair:'loungechair',chairT:'black',lamp:'lamptripod'},kT:'red',art:{big:['track','p_vintage'],med:['track','p_vintage','p_blueprint']}});
/* ---- each house's five, the original that suits it kept at its old place in the list ---- */
const INT_OWN={
  tpl_apt:['apt_brownstone','apt_paris','neon','apt_tokyo','future'],
  tpl_house:['hv_midcentury','hv_farmhouse','hv_california','boho','hv_hilltop'],
  tpl_loft:['racer','loft_soho','loft_kreuzberg','industrial','loft_distillery'],
  tpl_lodge:['lodge_hearth','lodge_fjord','lodge_apres','lodge_stone','lodge_cabin'],
  tpl_beach:['coastal','beach_tulum','beach_hamptons','beach_miami','beach_aegean'],
  tpl_estate:['club','est_georgian','est_manor','est_chinois','est_mono'],
  tpl_pent:['pent_manhattan','gallery','pent_skybar','deco','pent_brutal'],
  tpl_glass:['glass_bauhaus','glass_tropic','zen','glass_springs','glass_noir'],
  tpl_castle:['hall','castle_tudor','castle_highland','castle_gothic','castle_andalus'],
  tpl_mansion:['palazzo','man_versailles','man_beverly','man_jaipur','hollywood'],
  ranch:['alpine','ranch_baron','ranch_aspen','ranch_trail','ranch_saloon'],
  redwood:['scandi','red_forest','red_campfire','red_wabi','red_moss'],
  mesa:['milano','mesa_santafe','mesa_canyon','mesa_oasis','mesa_night'],
  azur:['pacific','az_belle','az_noir','az_tropez','az_monaco'],
  neonarcade:['aviator','hg_jet','hg_barnstormer','hg_squadron','hg_pitlane']};
/* the old list, slot for slot: a design that left a house hands its slot to the new one there */
const INT_MOVED={};
Object.keys(INT_OWN).forEach(b=>{const P=INT_PLANS[b];if(!P)return;const old=P.styles||[],now=INT_OWN[b],M={};
  old.forEach((sid,i)=>{if(!now.includes(sid)&&now[i]&&!old.includes(now[i]))M[sid]=now[i];});INT_MOVED[b]=M;P.styles=now.slice();});
{const S=intState();let ch=false;
  Object.keys(S.owned).forEach(gid=>{const M=INT_MOVED[extBase(gid)],o=S.owned[gid];if(!M||!o)return;Object.keys(o).forEach(sid=>{if(M[sid]){o[M[sid]]=1;delete o[sid];ch=true;}});});
  Object.keys(S.sel).forEach(gid=>{const M=INT_MOVED[extBase(gid)];if(M&&M[S.sel[gid]]){S.sel[gid]=M[S.sel[gid]];ch=true;}});
  if(ch)store.set('intdes',S);}
Object.keys(INT_OWN).forEach(b=>{if(INT_PLANS[b])intRegister(b,INT_PLANS[b]);});
