/* ---- Nine more (v153), each model checked to be its uploader's own work under CC BY 4.0. Published figures; the
   Nevera's single-speed drive is run as two ratios so the gearbox maths holds. ---- */
CARS.push(
 {id:'f550',model:'f550',cost:180000,make:'Ferrari',credit:SKF('1996 Ferrari 550 Maranello','IsaacOldton'),eng:'na',cla:.3,dims:[4.55,1.935,1.277,2.5],style:{hl:'round',tl:'round',ex:'quad',rim:'straight'},name:'550 Maranello',year:1996,handling:72,ps:485,kg:1690,zero60:4.3,top:199,gears:6,drive:'RWD',engine:'5.5 V12',cyl:12,type:'coupe',wing:0,paint:4,
  blurb:'The V12 went back to the front where Enzo always said it belonged. A long bonnet, a six-speed gated manual and a grand tourer that beat the Testarossa round Fiorano.'},
 {id:'testarossa',model:'testarossa',cost:220000,make:'Ferrari',credit:SKF('Ferrari Testarossa 84 Low Poly','kekis69'),eng:'na',cla:.25,dims:[4.485,1.976,1.13,2.55],style:{hl:'bar',tl:'bar',ex:'quad',rim:'straight'},name:'Testarossa',year:1984,handling:66,ps:390,kg:1506,zero60:5.2,top:180,gears:5,drive:'RWD',engine:'4.9 flat-12',cyl:12,type:'wedge',wing:0,paint:4,
  blurb:'The poster on every bedroom wall in 1984. Red cam covers, side strakes feeding the radiators, pop-up lights and a flat-12 behind your shoulders.'},
 {id:'miura',model:'miura',cost:1100000,credit:SKF('Lamborghini Miura','jpo1703'),eng:'na',cla:.2,dims:[4.36,1.78,1.05,2.5],style:{hl:'round',tl:'bar',ex:'quad',rim:'multi'},name:'Miura P400',year:1966,handling:62,ps:350,kg:980,zero60:6.7,top:171,gears:5,drive:'RWD',engine:'3.9 V12',cyl:12,type:'coupe',wing:0,paint:3,
  blurb:'The car that invented the supercar: a V12 mounted sideways behind the seats, eyelashes round the lamps, and a nose that goes light at speed. Built in Sant\'Agata, 1966.'},
 {id:'reventon',model:'reventon',cost:1800000,credit:SKF('Lamborghini Reventon','Leogneed'),eng:'na',cla:.7,dims:[4.7,2.058,1.135,2.665],style:{hl:'Y',tl:'hex3',ex:'center2',rim:'y5'},name:'Reventón',year:2008,handling:76,ps:650,kg:1665,zero60:3.4,top:211,gears:6,drive:'AWD',engine:'6.5 V12',cyl:12,type:'hyper',wing:0,paint:1,
  blurb:'Twenty built, styled after a stealth fighter, in matte grey with a cockpit of aircraft-style displays. A Murciélago LP640 underneath, a sharper knife on top.'},
 {id:'veyron',model:'veyron',cost:2000000,make:'Bugatti',credit:SKF('Bugatti Veyron','Joe Jobson'),eng:'turbo',cla:.6,dims:[4.462,1.998,1.204,2.71],style:{hl:'round',tl:'bar',ex:'center1hi',rim:'multi'},name:'Veyron 16.4',year:2005,handling:78,ps:1001,kg:1888,zero60:2.5,top:253,gears:7,drive:'AWD',engine:'8.0 quad-turbo W16',cyl:16,type:'hyper',wing:0,paint:2,
  blurb:'Sixteen cylinders, four turbos, ten radiators and the first production car past 250 mph. At full speed it empties the tank in twelve minutes.'},
 {id:'centenario',model:'centenario',cost:2400000,credit:SKF('( FREE ) Lamborghini Centenario LP-770','SDC PERFORMANCE'),eng:'na',cla:1.0,dims:[4.924,2.062,1.143,2.7],style:{hl:'Y',tl:'hex3',ex:'quad',rim:'y5'},name:'Centenario LP 770-4',year:2016,handling:83,ps:770,kg:1520,zero60:2.8,top:217,gears:7,drive:'AWD',engine:'6.5 V12',cyl:12,type:'hyper',wing:0,paint:6,
  blurb:'Forty built for Ferruccio Lamborghini\'s hundredth birthday: the Aventador\'s V12 at 770 PS, a carbon body cut with vents everywhere, and rear-wheel steering.'},
 {id:'gt40',model:'gt40',cost:2500000,make:'Ford',credit:SKF('Ford GT40 MK II','JEROLDINA'),eng:'na',cla:.4,dims:[4.18,1.78,1.03,2.42],style:{hl:'round',tl:'round',ex:'center2',rim:'straight'},name:'GT40 Mk II',year:1966,handling:70,ps:492,kg:1200,zero60:4.2,top:205,gears:4,drive:'RWD',engine:'7.0 V8',cyl:8,type:'wedge',wing:0,paint:5,
  blurb:'Built to beat Ferrari at Le Mans and finished one-two-three in 1966. Forty inches high, a 427 V8 behind your head, four gears and the Mulsanne Straight.'},
 {id:'nevera',model:'nevera',cost:2800000,make:'Rimac',credit:SKF('Rimac Nevera','3dblender_1'),eng:'hybrid',cla:.9,dims:[4.75,1.986,1.208,2.745],style:{hl:'bar',tl:'bar',ex:'center2',rim:'y5'},name:'Nevera',year:2022,handling:86,ps:1914,kg:2300,zero60:1.85,top:256,gears:2,drive:'AWD',engine:'four electric motors',cyl:8,type:'hyper',wing:0,paint:2,
  blurb:'Four motors, one per wheel, and torque vectoring that decides each one a hundred times a second. Silent, and quicker to sixty than anything else on the road.'},
 {id:'amg-one',model:'amgone',cost:3200000,make:'Mercedes-AMG',credit:SKF('Mercedes Amg One','3dblender_1'),eng:'hybrid',cla:1.3,dims:[4.756,2.01,1.261,2.72],style:{hl:'bar',tl:'bar',ex:'center2',rim:'y5'},name:'ONE',year:2022,handling:90,ps:1063,kg:1695,zero60:2.8,top:219,gears:7,drive:'AWD',engine:'1.6 turbo V6 hybrid',cyl:6,type:'hyper',wing:0,paint:7,
  blurb:'A Formula One power unit in a road car: the 1.6 V6 revs to 11,000, with four electric motors and an active wing. It has to idle at 1,200 rpm to stay alive.'});
/* the Tesla Roadster 2.0 (v154) was taken out in v188; noRace cars are still refused a grid */
{const sr=startRace;startRace=function(){const c=CARS[state.carIdx];
  if(c&&c.noRace&&carOwned(c)&&(state.mode==='track'||state.mode==='drag')){toast(`The ${c.name} can't race · take it to Free roam or the Autostrada`);return;}
  return sr.apply(this,arguments);};}
/* ---- Six cheap, slow everyday cars (v160; the 126p and 2CV were taken out in v165): the first things a new player can afford. Every model checked to be its
   uploader's own work under CC BY 4.0. Published figures for each car's standard spec. ---- */
CARS.push(
 {id:'lada2107',model:'lada2107',cost:7000,make:'Lada',credit:SKF('LADA 2107','tiunov.se'),eng:'na',cla:.1,dims:[4.145,1.62,1.446,2.424],style:{hl:'round',tl:'bar',ex:'side2',rim:'straight'},name:'2107',year:1990,handling:40,ps:77,kg:1030,zero60:15.5,top:94,gears:5,drive:'RWD',engine:'1.5 I4',cyl:4,type:'coupe',wing:0,paint:5,
  blurb:'A Fiat 124 rebuilt in Togliatti for Soviet roads: square, chrome-bumpered and still being made in 2012. Fix it with a hammer, tune it with a screwdriver.'},
 {id:'niva',model:'niva',cost:10000,make:'Lada',credit:SKF('Lada Niva','Greg McKechnie'),eng:'na',cla:.05,dims:[3.74,1.68,1.64,2.2],style:{hl:'round',tl:'bar',ex:'side2',rim:'straight'},name:'Niva 1600',year:1985,handling:33,ps:75,kg:1150,zero60:19,top:82,gears:4,drive:'AWD',engine:'1.6 I4',cyl:4,type:'suv',wing:0,paint:6,
  blurb:'Permanent four-wheel drive and a locking centre diff in a box barely longer than a Mini. It has been climbing mountains unchanged since 1977.'},
 {id:'volvo240',model:'volvo240',cost:14000,make:'Volvo',credit:SKF('Volvo 240 styled sedan car downloadable','Libau Media (robinmikart)'),eng:'na',cla:.1,dims:[4.79,1.71,1.43,2.64],style:{hl:'bar',tl:'bar',ex:'side2',rim:'straight'},name:'240 GL',year:1985,handling:45,ps:112,kg:1300,zero60:11.5,top:106,gears:4,drive:'RWD',engine:'2.3 I4',cyl:4,type:'coupe',wing:0,paint:2,
  blurb:'The brick. Crumple zones before anyone else had them, a gearbox that will outlive you, and plastic wheel covers that are part of the legend.'},
 {id:'mx5',model:'mx5',cost:18000,make:'Mazda',credit:SKF('Mazda Miata MX-5 NA','Lexyc16'),eng:'na',cla:.15,dims:[3.97,1.675,1.23,2.265],style:{hl:'round',tl:'bar',ex:'side2',rim:'straight'},name:'MX-5 Miata',year:1989,handling:64,ps:116,kg:955,zero60:8.6,top:116,gears:5,drive:'RWD',engine:'1.6 I4',cyl:4,type:'coupe',wing:0,paint:0,
  blurb:'Pop-up lights, a short-throw five-speed and a perfect balance: the little roadster that proved you never needed the power to have the fun.'},
 {id:'mini68',model:'mini68',cost:28000,make:'Mini',credit:SKF('Austin Mini - Mini Cooper - 1968','Márcio Meireles'),eng:'na',cla:.1,dims:[3.054,1.41,1.346,2.036],style:{hl:'round',tl:'round',ex:'side2',rim:'straight'},name:'Cooper S',year:1968,handling:62,ps:76,kg:650,zero60:10.9,top:96,gears:4,drive:'FWD',engine:'1.3 I4',cyl:4,type:'coupe',wing:0,paint:0,
  blurb:'A wheel at each corner and a rally kit bolted on. The car that beat the big Healeys and Mercedes to win Monte Carlo on ten-inch wheels.'},
 {id:'ae86',model:'ae86',cost:35000,make:'Toyota',credit:SKF('Toyota AE86 Sprinter Trueno Zenki','Martin Trafas (Bexxie, formerly TinoD2)'),eng:'na',cla:.15,dims:[4.205,1.625,1.335,2.4],style:{hl:'round',tl:'bar',ex:'side2',rim:'straight'},name:'Sprinter Trueno AE86',year:1985,handling:60,ps:130,kg:940,zero60:8.3,top:118,gears:5,drive:'RWD',engine:'1.6 I4 4A-GE',cyl:4,type:'coupe',wing:0,paint:1,
  blurb:'Pop-up lights, a twin-cam that revs to 7,600 and the last rear-drive Corolla. Cheap when new, a drift legend ever since.'});
/* ---- Honda Civic Type R (v162): the car every new career started in, with $5,000, until v195 (now the M3 E30 is the
   starter and the Civic costs $35,000). `value` is what it cost new, which performance parts are priced from. The Huracán EVO, the old free starter, now has to
   be bought. A save from before keeps its Huracán: the Civic's entry in econ.cars marks a save as made after the change. ---- */
CARS.push({id:'civic-type-r',model:'civic',cost:35000,value:35000,make:'Honda',credit:SKF('Honda Civic Type-R','shindedhirendra780'),eng:'turbo',cla:.25,dims:[4.557,1.877,1.434,2.7],style:{hl:'bar',tl:'bar',ex:'center2',rim:'y5'},name:'Civic Type R',year:2017,handling:70,ps:320,kg:1380,zero60:5.0,top:169,gears:6,drive:'FWD',engine:'2.0 turbo I4',cyl:4,type:'coupe',wing:0,paint:6,
  blurb:'Three exhaust tips, a wing you can see from space and 320 PS through the front wheels, kept in line by a helical diff. It held the front-drive Nürburgring record when it came out.'});
CARS.find(c=>c.id==='huracan-evo').cost=260000;
/* ---- Three SUVs (v163, the Defender 110 in v164), each checked to be its uploader's own work under CC BY 4.0. No clean Porsche Cayenne, GLC or GLS
   model exists yet: every free one is a game-mod rip, an AI mesh or a re-upload of a paid stock model. ---- */
CARS.push(
 {id:'defender90',model:'defender90',cost:45000,make:'Land Rover',credit:SKF('Land Rover Defender 90 Lowpoly','kekis69 (now kekomag)'),eng:'turbo',cla:.05,dims:[3.883,1.79,1.97,2.36],style:{hl:'round',tl:'bar',ex:'side2',rim:'straight'},name:'Defender 90',year:2012,handling:30,ps:122,kg:1780,zero60:14.7,top:90,gears:6,drive:'AWD',engine:'2.2 turbodiesel I4',cyl:4,type:'suv',wing:0,paint:3,
  blurb:'Aluminium panels riveted to a ladder chassis, a design that barely changed in 67 years. Short wheelbase, permanent four-wheel drive and a low-range box that will climb a wall.'},
 {id:'defender110',model:'defender110',cost:55000,make:'Land Rover',credit:SKF('Land Rover Defender 110','meeww'),eng:'turbo',cla:.05,dims:[4.639,1.79,2.035,2.794],style:{hl:'round',tl:'bar',ex:'side2',rim:'straight'},name:'Defender 110 Station Wagon',year:2015,handling:28,ps:122,kg:2075,zero60:15.8,top:90,gears:6,drive:'AWD',engine:'2.2 turbodiesel I4',cyl:4,type:'suv',wing:0,paint:7,
  blurb:'The long-wheelbase Defender: seven seats, Alpine windows in the roof and the same riveted aluminium body, built in Solihull until the last one rolled off the line in January 2016.'},
 {id:'gle63',model:'gle63',cost:120000,make:'Mercedes-AMG',credit:SKF('Mercedes-AMG GLE 63 Coupe 2022','ceron_alex'),eng:'turbo',cla:.2,dims:[4.948,2.014,1.716,2.935],style:{hl:'bar',tl:'bar',ex:'quad',rim:'y5'},name:'GLE 63 S Coupé',year:2022,handling:58,ps:612,kg:2365,zero60:3.7,top:174,gears:9,drive:'AWD',engine:'4.0 twin-turbo V8 + EQ Boost',cyl:8,type:'suv',wing:0,paint:4,
  blurb:'Two and a half tonnes of fastback SUV with a hand-built twin-turbo V8, a 48-volt starter-generator filling in the gaps and air suspension that leans into corners to stay flat.'});
/* ---- Murciélago LP670-4 SV (v169): the staged entry gets Juan_Lucas's own model (CC BY 4.0, made in Blender and left
   untextured, so the whole body takes the player's colour), a price and a handling figure beside the Reventón's. ---- */
Object.assign(CARS.find(c=>c.id==='murcielago-sv'),{model:'murcisv',cost:450000,handling:77,wing:0,credit:SKF('Lamborghini Murcielago SV (unfinished)','Juan_Lucas')});
/* ---- Jesko Attack and Chiron Super Sport (v170), built from the Jesko and Chiron models with the variant layer
   (variants.js): the Attack's wing and canards on the Jesko body, and the Chiron stretched into the Super Sport's
   longtail with louvred front wings. Credits follow their base models. ---- */
/* v193: the Jesko's model came from another game with no licence; it now runs on our own, lofted by scripts/cars/jesko.mjs. */
{const J=CARS.find(c=>c.id==='jesko'),C=CARS.find(c=>c.id==='chiron');J.variant='absolut';J.cost=13000000;J.credit='Model: built for Sant’Agata GP from published dimensions and photos';
CARS.push(
 {id:'jesko-attack',model:'jesko',variant:'attack',make:'Koenigsegg',credit:J.credit,eng:'turbo',cla:3.0,dims:[4.61,2.03,1.21,2.70],style:J.style,name:'Jesko Attack',year:2021,ps:1600,kg:1420,zero60:1.6,top:280,gears:9,drive:'RWD',engine:'5.0 twin-turbo V8',cyl:8,type:'hyper',wing:0,paint:0,noAI:true,cost:12000000,grip:1.4,pwr:1.45,muMax:3.4,lock:1.45,nosPower:2.3,nosDrain:.7,nosRefill:1.8,
  blurb:'The track Jesko: a swan-neck wing and front canards pull down over a tonne at speed. It gives up the Absolut\'s top speed for corners nothing else in the garage can follow it through.'},
 {id:'chiron-ss',model:'chiron',variant:'ss',cost:7500000,make:'Bugatti',credit:C.credit,eng:'turbo',cla:.4,dims:[4.784,2.038,1.212,2.711],style:C.style,name:'Chiron Super Sport',year:2021,handling:74,pwr:1.15,ps:1600,kg:1990,zero60:2.1,top:273,gears:7,drive:'AWD',engine:'8.0 quad-turbo W16',cyl:16,type:'hyper',wing:0,paint:6,
  blurb:'Twenty-five centimetres of extra tail to cheat the air, louvres over the front wheels to let it out of the arches, and another 100 PS. The longtail that went past 300 mph.'});}
/* ---- German cars (v182): Porsche, Mercedes, BMW and Audi, from a 1996 A4 to the 300 SL Gullwing. Each
   model checked to be its uploader's own work under CC BY 4.0; a car stays out of the garage until its model file is
   in MODEL_FILES. Published figures for each car's standard spec. ---- */
CARS.push(
 {id:'a4-b5',model:'a4b5',cost:8000,make:'Audi',credit:SKF('Audi A4 (B5)','Márcio Meireles'),eng:'turbo',cla:.1,dims:[4.479,1.733,1.415,2.617],style:{hl:'bar',tl:'bar',ex:'side2',rim:'multi'},name:'A4 1.8T',year:1996,handling:48,ps:150,kg:1300,zero60:8.2,top:138,gears:5,drive:'FWD',engine:'1.8 turbo I4 20V',cyl:4,type:'coupe',wing:0,paint:7,
  blurb:'The saloon that turned Audi into a rival for BMW: five valves a cylinder, a little turbo that loves to be tuned, and a cabin that still feels expensive thirty years on.'},
 {id:'m3-e46',model:'m3e46',cost:45000,make:'BMW',credit:SKF('BMW M3 E46','Márcio Meireles'),eng:'na',cla:.2,dims:[4.492,1.78,1.372,2.731],style:{hl:'round',tl:'bar',ex:'quad',rim:'y5'},name:'M3 (E46)',year:2001,handling:74,ps:343,kg:1495,zero60:4.8,top:155,gears:6,drive:'RWD',engine:'3.2 I6 S54',cyl:6,type:'coupe',wing:0,paint:7,
  blurb:'A straight-six that makes 108 PS a litre without a turbo and revs to 8,000, four tailpipes and a power dome. For many the best M3 there ever was.'},
 {id:'quattro',model:'quattro',cost:75000,make:'Audi',credit:SKF('1980 Audi Ur Quattro','Robert Doman (RDoman)'),eng:'turbo',cla:.1,dims:[4.404,1.723,1.344,2.524],style:{hl:'bar',tl:'bar',ex:'side2',rim:'straight'},name:'quattro',year:1980,handling:60,ps:200,kg:1290,zero60:7.1,top:137,gears:5,drive:'AWD',engine:'2.1 turbo I5',cyl:5,type:'coupe',wing:0,paint:5,
  blurb:'Four-wheel drive in a fast coupé, the idea that rewrote the World Rally Championship. A warbling turbo five, box arches and grip in the wet nothing else had.'},
 {id:'m3-e30',model:'m3e30',cost:90000,make:'BMW',credit:SKF('[FREE] BMW M3 E30','Martin Trafas (Bexxie, formerly TinoD2)'),eng:'na',cla:.25,dims:[4.345,1.68,1.37,2.562],style:{hl:'round',tl:'bar',ex:'side2',rim:'straight'},name:'M3 (E30)',year:1986,handling:70,ps:200,kg:1200,zero60:6.7,top:146,gears:5,drive:'RWD',engine:'2.3 I4 S14',cyl:4,type:'coupe',wing:0,paint:5,
  blurb:'Built so BMW could go touring-car racing, and the most successful touring car ever. Box flares, a raised boot lid and wing, and a four-cylinder that lives above 6,000 rpm.'},
 {id:'amg-gt',model:'amggt',cost:130000,make:'Mercedes-AMG',credit:SKF('Mercedes-Benz AMG-GT 2015','Márcio Meireles'),eng:'turbo',cla:.35,dims:[4.546,1.939,1.288,2.63],style:{hl:'bar',tl:'bar',ex:'quad',rim:'y5'},name:'AMG GT S',year:2015,handling:79,ps:510,kg:1570,zero60:3.7,top:193,gears:7,drive:'RWD',engine:'4.0 twin-turbo V8',cyl:8,type:'coupe',wing:0,paint:2,
  blurb:'A bonnet longer than the cabin, the V8 tucked behind the front axle with its turbos inside the vee, and a transaxle at the back. The SLS\'s successor, without the gull wings.'},
 {id:'p930',model:'p930',cost:150000,make:'Porsche',credit:SKF('FREE 1975 Porsche 911 (930) Turbo','Lionsharp Studios'),eng:'turbo',cla:.3,dims:[4.291,1.775,1.32,2.272],style:{hl:'round',tl:'bar',ex:'side2',rim:'straight'},name:'911 Turbo (930)',year:1975,handling:62,ps:260,kg:1140,zero60:5.5,top:155,gears:4,drive:'RWD',engine:'3.0 turbo flat-6',cyl:6,type:'coupe',wing:0,paint:2,
  blurb:'The widowmaker: a whale-tail wing, flared hips and a turbo that does nothing, then everything, all at once. Four gears, the engine behind the rear axle, and no forgiveness.'},
 {id:'r8',model:'r8',cost:190000,make:'Audi',credit:SKF('Audi R8','wallon (realwallon)'),eng:'na',cla:.6,dims:[4.426,1.94,1.24,2.65],style:{hl:'bar',tl:'bar',ex:'quad',rim:'y5'},name:'R8 V10 widebody',year:2016,handling:80,ps:610,kg:1555,zero60:3.2,top:205,gears:7,drive:'AWD',engine:'5.2 V10',cyl:10,type:'coupe',wing:0,paint:5,
  blurb:'The everyday supercar, built out: a Huracán\'s V10 screaming to 8,700 rpm behind the cabin, quattro drive, and a widebody kit with a vented bonnet, flared arches and a deep splitter.'},
 {id:'300sl',model:'sl300',cost:1500000,make:'Mercedes-Benz',credit:SKF('Mercedes-Benz 300 SL Gullwing','Lexyc16'),eng:'na',cla:.05,dims:[4.52,1.79,1.3,2.4],style:{hl:'round',tl:'round',ex:'side2',rim:'straight'},name:'300 SL Gullwing',year:1954,handling:52,ps:215,kg:1295,zero60:8.8,top:150,gears:4,drive:'RWD',engine:'3.0 I6, direct injection',cyl:6,type:'coupe',wing:0,paint:7,
  blurb:'A spaceframe so tall at the sills that the doors had to open upwards. The first petrol car with direct injection, and the fastest production car of its day.'});
/* ---- Where each model came from, for the Licensing page: CC BY 4.0 asks for a link to the source. Credits follow the
   licence.txt shipped with each download (accounts renamed since keep both names). A model its author has since taken
   down keeps its credit and licence, marked as no longer online. ---- */
{const SRC={'huracan-evo':'1c35a894f3b74717ad3eeab126efc40b',revuelto:'cf52245eb68f48daa909c7ad2a8deaa3',countach:'cf4e16b74ef7499abbdf591c665fc0ee',veneno:'13e3590d9cc440f28d03bc02512f37e4',
  gallardo:'e6a7d7e98f4c46ca841eb930184b0f09','p1-gtr':'d805bec04cf5407fa7c036c20c726d39',chiron:'374890e62c5a44e9a739ca638b6e0a18',urus:'914bbca2f7f54783a00062a695bae0ea',slr:'378c7f3227a24ebe9859b4f9b936b2ef',
  sesto:'d96a03102e744dccae648c381a734d1c',cc850:'a6a3561352084a0a9a32d57e4a75b478',gemera:'8bae74bd359940508717afb5c1f212a3',f550:'6933508ef0124e638b01bd93ab0fbb15',testarossa:'1786b089bfbb40ea9ecd9dc4f4e73127',
  miura:'b66505649b6944bba4e5b4f04d748eb7',reventon:'3f80473b60714a758cfe4ba66c2ecd6a',veyron:'dcd46c60fcc9416e8750aed2e04f7071',centenario:'f70732dbd53c4c9daef0b9904d51dd5a',gt40:'0be4262997c24714b377ea7144d251e4',
  nevera:'a56cbbb94174426c8011031ca6ca24ac','amg-one':'77b02e5a555d4819b490f67eeb348d22',lada2107:'31201f80892b404a8e49c272490a664c',niva:'26ebf5872bce4ff4ad2baee41882d6b2',
  volvo240:'66697669831b47cea7874fc8c4544e74',mx5:'d51fcd44b74f4daf8012c41e0400c041',mini68:'34651008e7074c03ab3aa7e1795dbd00',ae86:'a5737bf3cc9b4179a6e5ebe173ff70d9','civic-type-r':'770a5c9b025449f59769d8cd27d915bb',defender90:'88e5f30687ec4d508cebafa876e014d6',defender110:'5773ec04488b46148816b5f7a9f3f44f','murcielago-sv':'4263293f04ec4534a67be725853dc5c3','chiron-ss':'374890e62c5a44e9a739ca638b6e0a18',gle63:'ac4667c76f4e4e6c813ff3e72bc07ff8',ultimae:'784e4656aca649cca55d6b18740a19b2','aventador-svj':'784e4656aca649cca55d6b18740a19b2',
  'a4-b5':'b5861ddefcb8478b858b3150aa44cd7f','m3-e46':'f1b00ff37d504629b10031da32bc7497',
  quattro:'b9ccdd8ddc154ee99ab153794042fd07','m3-e30':'ac3c7013434e403e8faff87948caf422','amg-gt':'4d9e0a8cf9a844149bf6630da83eb97b',
  p930:'8568d9d14a994b9cae59499f0dbed21e',r8:'e17e438f076f4427a58d93aa779edaed','300sl':'505241c829c540a4921533000736904e'};
  const GONE=['carrera-gt','ford-gt','zonda-cinque','f1-lm'];
  const FIX={revuelto:SKF('Free Lamborghini Revuelto','ALIEEEN'),testarossa:SKF('Ferrari Testarossa 84 Low Poly','kekis69 (now kekomag)')};
  CARS.forEach(c=>{if(SRC[c.id])c.src=SRC[c.id];if(GONE.includes(c.id))c.gone=true;if(FIX[c.id])c.credit=FIX[c.id];});}
/* v192: the Murciélago is back, on a model of our own: scripts/cars/murcielago.mjs lofts it from published dimensions and photos. */
Object.assign(CARS.find(c=>c.id==='murcielago'),{credit:'Model: built for Sant’Agata GP from published dimensions and photos'});
/* ---- The Aventador SVJ and Ultimae drew on a model taken from a mobile racing game (no credit, no licence). Both now
   use SDC's own SVJ, CC BY 4.0. The Huracán STO and Jesko keep theirs: no clean free alternative exists yet. ---- */
CARS.forEach(c=>{if(c.id==='ultimae'||c.id==='aventador-svj'){c.model='svj';c.credit=SKF('Lamborghini Aventador SVJ SDC ( FREE )','SDC PERFORMANCE™️');}});
/* The 126p and the 2CV left the garage in v165: anyone who bought one gets back what they paid for it and its parts, once. */
const GONE_CARS={fiat126:{cost:8000,name:'126p'},citroen2cv:{cost:12000,name:'2CV'},roadster:{cost:10000000,name:'Roadster 2.0'},
  lada2107:{cost:7000,name:'2107'},'a4-b5':{cost:8000,name:'A4 1.8T'},mx5:{cost:18000,name:'MX-5 Miata'},niva:{cost:10000,name:'Niva 1600'},volvo240:{cost:14000,name:'240 GL'},golfcart:{cost:35000,name:'Fairway Fury'},
  ae86:{cost:35000,name:'Sprinter Trueno'},defender90:{cost:45000,name:'Defender 90'},defender110:{cost:55000,name:'Defender 110'},gelato:{cost:420000,name:'Gelato Express'}};
/* v191: the 2107, A4, Miata, Niva, 240 GL, Fairway Fury, Sprinter Trueno, both Defenders and the Gelato Express leave the garage (refunded above). */
['lada2107','a4-b5','mx5','niva','volvo240','golfcart','ae86','defender90','defender110','gelato'].forEach(id=>{const i=CARS.findIndex(c=>c.id===id);if(i>=0)CARS.splice(i,1);});
{const mo=migrateOwned;migrateOwned=function(){const r=mo.apply(this,arguments);
  let back=0;const left=[];for(const id in GONE_CARS){const c=GONE_CARS[id],mine=econ.owned[id];
    if(econ.cars[id]||mine)left.push(c.name);if(econ.cars[id]){back+=c.cost;delete econ.cars[id];}
    if(mine){for(const slot in mine)for(const pid in mine[slot]){const o=SHOP[slot]&&SHOP[slot].opts.find(x=>x.id===pid);if(o)back+=partPrice(o,c);}delete econ.owned[id];}
    delete econ.equip[id];}
  if(back){econ.money+=back;saveEcon();setTimeout(()=>{try{toast(`The ${left.join(' and ')} ${left.length>1?'have':'has'} left the garage · ${fmtMoney(back)} refunded`);}catch(e){}},1500);}
  /* v195: a new career starts with the BMW M3 (E30) alone. The 'starterE30' flag marks such a save, as the Civic's entry did
     for saves made from v162 to v194 (those keep their Civic); a save older than v162 still gets the Huracán and the Civic. */
  if(!econ.cars['civic-type-r']&&!store.get('starterE30',false)){if(store.get('money',null)!==null){econ.cars['huracan-evo']=1;econ.cars['civic-type-r']=1;}else{econ.cars['m3-e30']=1;store.set('starterE30',1);}saveEcon();}return r;};}
/* your only car can't be sold, or a new career could sell its starter and be left with nothing to drive */
{const sc=sellCar;sellCar=function(c){if(c&&carOwned(c)&&!CARS.some(x=>x!==c&&carOwned(x)&&!x.noRace)){try{toast(`The ${c.name} is your only car: buy another before you sell it`);}catch(e){}return;}return sc.apply(this,arguments);};}
