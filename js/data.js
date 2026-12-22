// The Gilded Reach: worlds, empires, ships, stations, policies, discoveries and story.
export const EMPIRES=[
 {n:'Aurivane',s:'Aurivane',c:'#f0c473',cap:0},
 {n:'The Cinder Compact',s:'Compact',c:'#ff7a5c',cap:10,lead:'Overseer Hald Brenning',agg:1.25,bias:'ind',hair:'#3a3432',hat:4,coat:'#8c3a2c',
  hi:'You’ll have seen our furnaces from orbit. The Compact buys, sells and takes, in that order. Which would you like to start with?'},
 {n:'The Pelagic Choir',s:'Choir',c:'#5fd6c6',cap:13,lead:'Cantor Ysmene',agg:.7,bias:'sci',hair:'#cfe3df',hat:2,coat:'#2f7f7a',
  hi:'We heard your engines long before we saw you. The Choir has sung alone for a very long time. Come and be heard.'},
 {n:'The Thornwright League',s:'League',c:'#b99af0',cap:15,lead:'Warden Osric Thane',agg:1,bias:'gro',hair:'#6b4a2f',hat:3,coat:'#5d4a86',
  hi:'Every world here was a rock until we planted it. We’d rather you didn’t build a street over one of ours.'},
 // powers native to the outer sectors. They appear when their sector opens. deal: what a treaty with them is worth
 {n:'The Patina Court',s:'Court',c:'#a4d65e',cap:28,sec:1,cov:.4,vet:1.2,lead:'Margravine Odette Verrin',agg:.75,bias:'ind',hair:'#e9e2d2',hat:5,coat:'#4d7a3a',deal:{sup:4},
  hi:'We kept a court out here when your city was a fishing town. You’re very welcome, of course. Do mind the gardens.'},
 {n:'The Lamplit Order',s:'Order',c:'#7aa2ff',cap:39,sec:2,cov:.46,vet:1.45,lead:'Prior Ansgar Wray',agg:.95,bias:'sci',hair:'#4a4038',hat:6,coat:'#34508c',deal:{sci:12,food:5},
  hi:'Every lamp you can see, somebody stays up to tend. We don’t ask for much. Just don’t stand in the light.'},
 {n:'The Crown Perpetual',s:'Crown',c:'#ff8cc3',cap:41,sec:3,cov:.55,vet:1.75,lead:'Ottoline the Ninth',agg:1.25,bias:'nav',hair:'#2c2230',hat:7,coat:'#93406c',deal:{food:25,sup:2},
  hi:'There have been nine of me. Eight of them outlived an empire that wanted this sector. What did you say yours was called?'},
 /* the far regions: some hold a world or three, some hold many and have dug in. worlds: what they start with, capital first. str: [least, most, share of your supply]. fam: whose ship designs they fly */
 {n:'The Kestrel Free Port',s:'Free Port',c:'#dfe7ee',cap:56,sec:4,cov:.5,vet:1.15,agg:.4,bias:'ind',worlds:[56],hold:1,str:[50,100,.10],fam:3,lead:'Harbormistress Tamsin Roke',hair:'#5a3a2a',hat:4,coat:'#5b6b78',deal:{sup:6,food:10},
  hi:'Everything’s for sale except the port. Mind the edge when you dock. It’s a long way down, and nobody’s found the bottom.'},
 {n:'The Sisters of Ambrel',s:'Sisters',c:'#ffc9a3',cap:60,sec:4,cov:.44,vet:1.35,agg:.6,bias:'gro',worlds:[60,63,55],hold:3,str:[90,200,.16],fam:2,lead:'Mother Ilsabet',hair:'#d8cfc4',hat:6,coat:'#a5673f',deal:{food:30},
  hi:'There are three of us and three worlds, and we do not take turns. Sit down. You look as if nobody has fed you.'},
 {n:'The Ninefold Wall',s:'the Wall',c:'#e8345a',cap:74,sec:5,cov:.5,vet:1.6,agg:.7,bias:'nav',worlds:[74,70,72,75,76],hold:6,fort:1,mer:1,str:[260,900,.22],fam:7,lead:'Castellan Brannic Holt',hair:'#3b3330',hat:3,coat:'#7a1f34',deal:{sup:5},
  hi:'Nobody has ever set foot on Rampart that we didn’t allow. You may stand where you are.'},
 {n:'The Long Regency',s:'Regency',c:'#8fe4ff',cap:85,sec:6,cov:.6,vet:1.9,agg:1.15,bias:'sci',worlds:[85,83,87,89,90],hold:7,fort:1,mer:2,str:[340,1300,.24],fam:8,lead:'Lord Regent Caius Amory',hair:'#cfd6da',hat:5,coat:'#2f6a80',deal:{sci:20,sup:3},
  hi:'The throne has been empty for four hundred years. We keep it warm. I’m told you use the same title. How interesting.'},
 {n:'The Hermitage',s:'Hermitage',c:'#d0d27a',cap:82,sec:6,cov:.3,vet:2.2,agg:.3,bias:'sci',worlds:[82],hold:1,str:[90,170,.08],fam:5,lead:'Keeper Wystan',hair:'#b9b1a2',hat:3,coat:'#6d6f35',deal:{sci:15},
  hi:'Oh! Visitors. I’m so sorry about the guns. They’re older than I am and they don’t like surprises.'}
];
export const DEAL={food:10,sup:2};
export const TYPES={
 temperate:{n:'Temperate world',soil:3,ore:3,sea:.47,a:.9,cl:.55,col:['#0e4a5c','#4d7038','#a08a4e','#ece9de'],air:'#9fd0e0'},
 ocean:{n:'Ocean world',soil:4,ore:2,sea:.585,a:1,cl:.6,col:['#0b3f66','#4f8a63','#c8b57c','#eef0ea'],air:'#8fc8ea'},
 jungle:{n:'Jungle world',soil:5,ore:2,sea:.42,a:1,cl:.5,col:['#154a4c','#2f6b2c','#6f8a34','#c9c48a'],air:'#b4dca8'},
 desert:{n:'Desert world',soil:2,ore:4,sea:.2,a:.7,cl:.15,col:['#7a4a2c','#c08a4e','#dcb878','#f0dcb0'],air:'#f0c89a'},
 ice:{n:'Ice world',soil:1,ore:3,sea:.44,a:.7,cl:.35,col:['#3d7490','#b8ced8','#dfe9ec','#ffffff'],air:'#cfe6f2',sci:1.7},
 barren:{n:'Barren world',soil:1,ore:5,sea:.05,a:.12,cl:0,col:['#4a4540','#7d756b','#a59b8c','#cfc7b8'],air:'#b8b0a4'},
 lava:{n:'Furnace world',soil:1,ore:5,sea:.4,a:.6,cl:.25,col:['#ff5a1c','#3a2c2a','#5c443a','#8c6a54'],air:'#ff9a6a'},
 gas:{n:'Gas giant',soil:2,ore:4,sea:0,a:1,cl:0,col:['#a8683c','#e0b880','#f2dcb4','#7f4c34'],air:'#f2cf9c',gas:1}
};
// name, type, x, z, size, owner (-1 unclaimed, -2 independent), starting coverage
export const WORLDS=[
 ['Aurivane','temperate',-6,4,1.25,0,.13],['Oriel','desert',-19,-3,.85,-1,0],['Pell','ocean',4,17,.95,-1,0],['Tamber','jungle',-15,17,1,-1,0],['Lume','ice',9,-6,.8,-1,0],
 ['Wend','barren',-3,-15,.7,-1,0],['Corriden','temperate',21,8,1,-2,.22],['Nerith','gas',-31,10,1.6,-1,0],['Ashlar','desert',-26,-18,.9,-1,0],['Sollace','temperate',12,-21,.95,-2,.2],
 ['Brask','lava',33,-9,1.1,1,.3],['Vantry','desert',42,6,.9,1,.12],['Quillon','barren',26,-27,.75,-1,0],['Ondine','ocean',11,37,1.15,2,.28],['Kellamere','ice',-9,34,.85,2,.1],
 ['Isaura','jungle',-46,-4,1.15,3,.3],['Morrowmere','temperate',-43,-23,1,3,.12],['Halcyon','ocean',-36,27,1,-1,0],['Dray','gas',30,26,1.5,-1,0],
 // The Verdigris Shoals. For worlds past the Reach: trade they practise, stations they start with
 ['Selvane','ocean',4,-42,.95,-2,.18,'gran'],['Harrowick','temperate',19,-46,.9,-2,.2,'dock'],['Dunmere','barren',-11,-50,.75,-2,.16,'dock'],['Corvale','jungle',-26,-44,1,-2,.2,'gran',['bast']],['Anselm','temperate',34,-44,.95,-2,.22,'acad'],
 ['Pirouet','desert',10,-60,.85,-2,.18,'arts'],['Tidewell','ocean',-20,-66,1.05,-2,.2,'mil'],['Brannoch','ice',28,-62,.85,-2,.18,'acad',['bast']],['Saffrine','desert',-4,-72,.9,-1,0],['Umberly','jungle',44,-58,1.05,-1,0],['Gaunt','gas',14,-78,1.5,-1,0],
 // The Lantern Deeps
 ['Oriflam','lava',50,34,1,-2,.24,'dock',['bast']],['Maribel','ocean',64,26,1,-2,.24,'gran'],['Wickford','temperate',40,48,.95,-2,.26,'arts'],['Tallow','desert',58,50,.9,-2,.22,'mil',['bast']],['Esker','ice',76,40,.85,-2,.2,'acad'],
 ['Juniper','jungle',48,64,1.05,-2,.26,'gran',['bast']],['Marrable','barren',70,62,.8,-2,.22,'dock'],['Vesperin','temperate',86,54,1.1,-2,.28,'arts',['bast']],['Hollin','jungle',34,62,.95,-1,0],['Cinderby','lava',60,76,1,-1,0],['Ambrose','gas',82,74,1.6,-1,0],
 // The Quiet Crown
 ['Regalia','temperate',-50,40,1.15,-2,.32,'arts',['bast','bast']],['Thistledown','jungle',-34,44,1,-2,.28,'gran'],['Argentry','ice',-20,50,.9,-2,.26,'acad',['bast']],['Coronel','desert',-64,50,.95,-2,.28,'mil',['bast']],['Sabline','ocean',-46,58,1.05,-2,.28,'gran',['bast']],
 ['Opaline','ice',-28,62,.85,-2,.24,'acad'],['Merrowin','ocean',-12,66,1,-2,.28,'arts',['bast']],['Gildersome','temperate',-76,64,1.1,-2,.3,'dock',['bast','bast']],['Fennimore','jungle',-60,70,1.05,-2,.28,'gran',['bast']],['Nocturne','barren',-40,76,.85,-1,0],['Pumice','lava',-20,82,.95,-2,.26,'dock',['bast']],
 // The Amber Drift. Gas giants, and cities that float in them
 ['Waystone','barren',110,-3,.8,-1,0],['Honeymere','gas',119,-25,1.5,-2,.34,'gran'],['Quince','desert',130,6,.9,-2,.26,'mil',['bast']],['Linden','temperate',128,-46,.95,-2,.3,'arts'],['Kestrel','gas',135,-14,1.6,-2,.4,'dock'],
 ['Marigold','temperate',154,20,1,-2,.3,'arts',['bast']],['Bellwether','gas',154,-28,1.45,-2,.36,'dock',['bast']],['Larkspur','jungle',157,-2,1,-2,.28,'gran'],['Ambrel','ocean',157,-53,1.1,-2,.34,'gran'],['Pennant','gas',173,-19,1.65,-2,.44,'acad',['bast','bast']],
 ['Drover','barren',182,10,.8,-2,.24,'dock'],['Sorrel','jungle',177,-50,1,-2,.28,'gran'],['Saltire','ice',193,-7,.85,-2,.24,'acad',['bast']],
 // The Broken Stair
 ['Landing','temperate',-110,-14,.9,-1,0],['Lowlight','ocean',-109,-39,1,-2,.28,'arts'],['Ninepins','desert',-130,-1,.85,-2,.26,'mil',['bast']],['Foxglove','jungle',-131,-28,1.05,-2,.3,'gran'],['Thrale','ice',-123,-54,.95,-2,.36,'acad',['bast','bast']],
 ['Postern','desert',-151,-16,.95,-2,.3,'mil',['bast']],['Greywater','ocean',-156,4,1,-2,.28,'gran',['bast']],['Merlon','ice',-151,-42,.9,-2,.28,'acad',['bast']],['Obelin','barren',-142,-66,1.1,-2,.42,'dock',['bast','bast']],['Rampart','lava',-171,-30,1.2,-2,.4,'dock',['bast','bast']],
 ['Bulwark','barren',-176,1,.95,-2,.3,'dock',['bast']],['Keepfast','temperate',-172,-56,1,-2,.3,'arts',['bast']],['Fallowmere','jungle',-192,-13,1.05,-2,.28,'gran'],
 // The Far Shore
 ['Threshold','barren',-7,-145,.85,-1,0],['Seaglass','ocean',28,-146,1,-2,.3,'gran'],['Wintergreen','jungle',-30,-158,1,-2,.3,'gran',['bast']],['Farrow','desert',11,-166,.9,-2,.28,'mil',['bast']],['Solitaire','ice',39,-164,.8,-2,.3,'acad'],
 ['Cantle','jungle',-10,-179,1.05,-2,.3,'gran',['bast']],['Evenmere','ocean',-41,-179,1.15,-2,.46,'arts',['bast','bast']],['Sovrane','temperate',13,-189,1.25,-2,.5,'arts',['bast','bast']],['Lastlight','gas',47,-186,1.5,-2,.34,'acad',['bast']],['Ottery','ocean',-33,-200,1,-2,.3,'gran',['bast']],
 ['Hindmost','barren',38,-204,.85,-2,.26,'dock',['bast']],['Diapason','gas',-14,-209,1.55,-2,.36,'dock',['bast']],['Tremolo','ice',13,-210,.9,-2,.28,'acad',['bast']]
];
/* what each kind of world can hold in orbit. A capital can hold anything. Gate sites can also hold a Jump gate */
export const HOSTS={temperate:['yard','exch','bast'],ocean:['yard','exch','obs'],jungle:['exch','bast'],desert:['yard','exch','bast'],ice:['obs','bast'],barren:['yard','bast'],lava:['yard','bast'],gas:['yard','exch','obs']};
export const GATES=[20,27,32,38,42,50,52,59,65,68,78,81];
/* proud worlds: envoys almost never work until they get what they want */
export const PROUD={37:'sci',44:'mer',48:'war',61:'gate',69:'trty',73:'halo',84:'sci2'};
export const WANTS={sci:'They respect learning. Make 8 discoveries.',sci2:'They respect learning. Make 14 discoveries.',mer:'They respect strength. Own a Meridian.',war:'They won’t join an empire at war. Be at peace with everyone.',gate:'They’re tired of being remote. Hold a Jump gate in their region.',trty:'They judge you by your friends. Hold three trade treaties.',halo:'They want proof you build to last. Raise the Halo.'};
/* sectors open one after another. end: how many worlds are on the map once it opens; need: worlds you must hold */
export const SECTORS=[{n:'The Gilded Reach',end:19},
 {n:'The Verdigris Shoals',end:30,need:5,x:9,z:-59,t:['There’s a way through the dust to the north. Eleven more worlds, and eight of them have been running themselves for centuries without asking anybody.','Somebody else is up there, too. I’ve seen green running lights, and they weren’t surprised to see me. The powers we already know are stretched thin. This will slow them down.']},
 {n:'The Lantern Deeps',end:41,need:11,x:61,z:54,t:['South and east, past Dray. You can see it from here now: a whole field of lamps. Eleven worlds, eight of them free.','Lamps don’t light themselves. There’s an order of some kind that tends them, and they have warships. The old rivals are spread thinner still.']},
 {n:'The Quiet Crown',end:52,need:18,x:-41,z:62,t:['The oldest cities in the dark, and not one of them ever lost a war. Nine are free worlds. One of them isn’t, and it’s the biggest thing out here.','She calls herself the Ninth. I’d have her as a friend if we can. The other powers can barely keep up now.']},
 {n:'The Amber Drift',end:65,need:25,x:152,z:-16,d:112,t:['East, a long way past Vantry. Gas giants, big ones, with cities hanging in the clouds. You’ll want to see it for yourself. Settle Waystone first and put a gate over it, or you’ll spend your life traveling.','Two small powers live out there. A port that trades with anyone, and three sisters who share three worlds. Neither can hurt us much. Both would be good to know.']},
 {n:'The Broken Stair',end:78,need:33,x:-150,z:-28,d:112,t:['West. Five of those worlds belong to one power, and they’ve spent a very long time putting guns on them. Bring Halberds, or don’t bring anything.','They call it the Ninefold Wall. They haven’t attacked anyone in living memory. I’d like to keep it that way.']},
 {n:'The Far Shore',end:91,need:42,x:4,z:-178,d:112,t:['That’s the last of it. North of here the stars just stop.','There’s a regency holding a throne for somebody who died four hundred years ago. Five worlds, all fortified. And one old man on a ball of ice with more guns than sense.']}];
/* what a free world brings with it for as long as you hold it */
export const TRADES={dock:{n:'Shipwrights',d:'2.5 supply a minute',sup:2.5},gran:{n:'Granaries',d:'20 food',food:20},acad:{n:'Academy',d:'10 science',sci:10},arts:{n:'Artisans',d:'1.5 supply a minute and 10 food',sup:1.5,food:10},mil:{n:'Militia',d:'three Lancers when it joins you',lan:3}};
/* five grades of ground. The top is worth many times the bottom, so where you farm and where you mine matters */
export const SOIL=[0,.18,.55,1.15,2,3.1],ORE=[0,.32,.6,1,1.6,2.5],GRADE=['','Barren','Poor','Fair','Rich','Superb'];
export const GROUND={3:{soil:5},17:{soil:5},2:{soil:4},6:{soil:4},16:{soil:4},8:{ore:5},9:{ore:4},1:{ore:4}};
export const SHIPS={
 path:{n:'Pathfinder',cost:2,atk:0,hp:14,spd:2,land:0,d:'Fast and unarmed. Charts unknown worlds.'},
 ark:{n:'Ark',cost:4,atk:0,hp:26,spd:1,land:0,d:'Carries settlers. Used up when it founds a colony.'},
 lan:{n:'Lancer',cost:3,atk:3,hp:24,spd:1.35,land:1,d:'Quick escort. Cheap and good in numbers.'},
 reg:{n:'Regent',cost:8,atk:9,hp:84,spd:1.1,land:3,need:'regent',d:'Line cruiser. The backbone of a fleet.'},
 halb:{n:'Halberd',cost:14,atk:13,hp:120,spd:1,land:7,need:'halberd',d:'Siege cruiser. Triple damage to Bastions and city guns.'},
 sov:{n:'Sovereign',cost:20,atk:27,hp:270,spd:.85,land:9,need:'sovereign',d:'A flagship the size of a district.'},
 mer:{n:'Meridian',cost:50,atk:80,hp:860,spd:.75,land:25,need:'meridian',d:'The largest ship anyone has built. Worth three Sovereigns in a fight.'}
};
export const STATIONS={
 yard:{n:'Shipyard',cost:4,d:'Builds ships over this world.'},
 exch:{n:'Exchange',cost:3,d:'Trade wheel. 12 food, happier people, and envoys to independent worlds nearby.'},
 bast:{n:'Bastion',cost:6,d:'Armed fortress. Fights anything that attacks this world.'},
 obs:{n:'Observatory',cost:3,d:'More science, and a view of every world nearby.'},
 jump:{n:'Jump gate',cost:10,d:'Fleets pass between any two of your gates in 3 seconds. Envoys can use them too.'},
 halo:{n:'The Halo',cost:25,cap:1,d:'A city in a ring around the capital. 6 supply a minute, 60 food.'}
};
export const POLICY={
 focus:{n:'Purpose',o:{gro:['City','Spreads three times as fast. Your worlds nearby make 10% more of everything, up to 30%'],ind:['Industry','About three times the supply. Best on rich ore'],sci:['Science','Seven times the science. Best on ice'],nav:['Navy','Ships built here cost a third less. Twice the guns. Ships stationed here fight 50% harder']}},
 land:{n:'Land',o:{gar:['Farmland','Four times the food of Cities. Stops at 30% built'],cit:['Cities','A quarter more supply and science. Stops at 60% built'],all:['World city','40% more supply and science. No limit, very hungry. Capital only']}},
 rule:{n:'Rule',o:{open:['Open','Happier people'],tax:['Levies','40% more supply, less loyalty'],mar:['Martial','Order kept by force. Hard to invade']}}
};
export const TECH={
 regent:['Regent hulls','Unlocks the Regent cruiser'],arc:['Arc lances','Ships hit 25% harder'],facet:['Faceted shields','Ships take 25% more punishment'],slip:['Slipstream','Fleets travel 40% faster'],
 farm:['Sky farms','25% more food everywhere'],forge:['Moon foundries','25% more supply everywhere'],vert:['Vertical law','Cities spread 35% faster'],ears:['Long listening','40% more science'],
 dock:['Orbital terraces','One more station slot over every world'],corps:['Landing corps','Invasions take half the time'],voice:['Envoy college','Independent worlds join twice as fast. Rivals think better of you'],
 halberd:['Halberd hulls','Unlocks the Halberd siege cruiser. Triple damage to Bastions and city guns','regent'],arc2:['Sunlances','Ships hit another 30% harder','arc'],facet2:['Mirrored hulls','Ships take another 30% more punishment','facet'],meridian:['Meridian hulls','Unlocks the Meridian, worth three Sovereigns','sovereign'],
 sovereign:['Sovereign hulls','Unlocks the Sovereign flagship','regent'],aegis:['Aegis grid','Bastions are twice as strong'],hearth:['Common hearth','Conquered worlds settle down much faster']
};
export const CAST={
 sabine:{n:'Sabine Renn',r:'Fleet captain',c:'#35597e',hair:'#8c3f2a',hat:4},
 ilario:{n:'Ilario Morrow',r:'Master builder',c:'#b3683f',hair:'#d9d2c2',hat:2},
 oriane:{n:'Oriane Oake',r:'Envoy',c:'#5f8f86',hair:'#5a3524',hat:1},
 dovan:{n:'Dovan Vey',r:'Speaks for the Lower City',c:'#7a5a86',hair:'#2a2422',hat:3}
};
const T=(who,t)=>({who,t});
// goal: x label, f(stats) -> [have, need], act for Show me
export const ACTS=[
 {t:'First light',open:[T('ilario','Three hundred years ago the sea rose, and this city climbed on its own shoulders to get clear of it. We’ve been climbing ever since. Now there’s nothing left above us but the dark.'),
   T('sabine','Not quite dark. I count nine worlds in easy reach, and a Pathfinder fueled at the dock. Say where, and we’ll go and look.')],
  goals:[{x:'Chart 2 unknown worlds',f:s=>[s.seen-1,2],act:'chart'},{x:'Set a purpose for Aurivane',f:s=>[s.f.policy?1:0,1],act:'policy'},{x:'Settle your first colony',f:s=>[s.worlds,2],act:'settle'}]},
 {t:'The hungry city',open:[T('ilario','Here’s the trouble with a city the size of a world, Regent. It doesn’t grow a single turnip. Every district we add has to be fed from somewhere else.'),
   T('dovan','People down my way eat last. So I’ll say it plainly: find black soil and farm it. One good jungle world is worth five balls of ice.')],
  goals:[{x:'Set a colony to Farmland',f:s=>[s.f.farm?1:0,1],act:'farm'},{x:'Build an Exchange',f:s=>[s.st.exch||0,1],act:'exch'},{x:'Hold 4 worlds',f:s=>[s.worlds,4],act:'settle'},{x:'Cover 30% of Aurivane',f:s=>[s.capPct,30],act:'cap'}]},
 {t:'Other voices',open:[T('oriane','We’re not alone out here. Three other powers, each with a capital, each quite sure the Reach belongs to them. And two small worlds that would like to belong to nobody.'),
   T('sabine','Talk to them, by all means. I’ll be building Lancers while you do.')],
  goals:[{x:'Meet a rival empire',f:s=>[s.met,1],act:'chart'},{x:'Sign a treaty, or win a battle',f:s=>[s.treaties+s.f.wins,1],act:'talk'},{x:'Bring in an independent world',f:s=>[s.f.indep||0,1],act:'indep'},{x:'Build a Bastion',f:s=>[s.st.bast||0,1],act:'bast'}]},
 {t:'The Reach',open:[T('sabine','Somebody is going to run this place. I’ve seen the way the others do it.'),
   T('oriane','There’s more than one way to take a world. But I won’t pretend you can do it all with letters.')],
  goals:[{x:'Take a world from a rival',f:s=>[s.f.taken||0,1],act:'war'},{x:'Hold 7 worlds',f:s=>[s.worlds,7],act:'settle'},{x:'Cover 60% of Aurivane',f:s=>[s.capPct,60],act:'cap'},{x:'Make 4 discoveries',f:s=>[s.tech,4],act:'sci'}]},
 {t:'World city',open:[T('ilario','From orbit you can’t see the old sea anymore. Give me the food and the time, and by the end there won’t be a hill or a beach on Aurivane that isn’t somebody’s street.'),
   T('dovan','They’re saying the Lower City goes all the way round now. You can walk under the whole world and never see the sun. Don’t forget which end of it you came from.')],
  goals:[{x:'Raise the Halo over Aurivane',f:s=>[s.st.halo||0,1],act:'halo'},{x:'Launch a Sovereign',f:s=>[s.ships.sov||0,1],act:'sov'},{x:'Cover all of Aurivane',f:s=>[s.capPct,100],act:'cap'}]},
 {t:'The Gilded Reach',open:[T('dovan','I took the lift up, the whole way, to see it from the Halo. One city, pole to pole, all lit. My grandmother’s grandmother rowed to school.'),
   T('sabine','One city. Now finish the map.')],
  goals:[{x:'Hold 12 worlds',f:s=>[s.worlds,12],act:'war'},{x:'Every rival a friend, or gone',f:s=>[s.settled,s.foes],act:'talk'}]},
 {t:'Past the edge',open:[T('sabine','The map we started with is full. The one we’ve got now isn’t.'),
   T('oriane','Most of those worlds have never answered to anyone. If they come in, I’d like it to be because they wanted to.')],
  goals:[{x:'Open three outer regions',f:s=>[s.sec,3],act:'sector'},{x:'Bring in 8 independent worlds',f:s=>[s.f.indep||0,8],act:'indep'},{x:'Hold 24 worlds',f:s=>[s.worlds,24],act:'settle'},{x:'Launch a Meridian',f:s=>[s.ships.mer||0,1],act:'mer'}]},
 {t:'The long dark',open:[T('sabine','Past here the charts are mostly guesses. It’s a long haul between lights, so we’ll need gates.'),
   T('ilario','Cities in the clouds, they tell me. No ground at all. I’ve been building downward my whole life, and somebody went and did it the other way.')],
  goals:[{x:'Link two worlds by Jump gate',f:s=>[s.st.jump||0,2],act:'gate'},{x:'Win over a proud world',f:s=>[s.f.proud||0,1],act:'proud'},{x:'Open the last region',f:s=>[s.sec,6],act:'sector'},{x:'Hold 45 worlds',f:s=>[s.worlds,45],act:'settle'}]},
 {t:'An empire at rest',open:[T('oriane','There’s nobody left to argue with, Regent. I’m not sure what to do with my afternoons.'),T('ilario','I am. There’s always another floor.')],goals:[]}
];
// what a Pathfinder may find: text, then two choices with an effect name
export const FINDS={
 1:{t:'Half buried in the dunes of Oriel is a ship from the first fleet, its lamps still burning. Its hold is full.',a:[['Strip it for parts','15 supply at once','sup15'],['Ask its log what it saw','A discovery is nearly finished','sci']]},
 5:{t:'Wend is hollow. Someone mined it long before us and left the galleries swept clean.',a:[['Move in','Colonies on barren worlds yield a third more','barren'],['Study the workings','A discovery is nearly finished','sci']]},
 4:{t:'Under the ice of Lume, a light answers every signal we send, always one beat late.',a:[['Keep answering','20% more science for good','lume'],['Leave it be','Rivals hear of our restraint. Relations improve','kind']]},
 8:{t:'Ashlar’s canyons are full of wrecks. A battle nobody remembers, and some of the hulls still hold air.',a:[['Refit two of them','Two Lancers join the fleet','lan2'],['Bury the dead','Every world’s loyalty rises','loyal']]},
 27:{t:'Saffrine’s dunes have buried a shipyard whole. The cranes still turn if you clear the sand off them.',a:[['Dig it out','15 supply at once','sup15'],['Refit what’s inside','Two Lancers join the fleet','lan2']]},
 28:{t:'Somebody planted Umberly in straight rows, a very long time ago, and then left it to grow.',a:[['Settle among the rows','A free colony on Umberly','colony'],['Work out who did it','A discovery is nearly finished','sci']]},
 38:{t:'Every tree on Hollin has a name carved in it. None of them are in a language we know.',a:[['Leave them standing','Every world’s loyalty rises','loyal'],['Copy the names down','A discovery is nearly finished','sci']]},
 50:{t:'Nocturne has never had a sunrise. There are stairs cut into the dark side, going down.',a:[['Follow them','15 supply at once','sup15'],['Settle at the top','A free colony on Nocturne','colony']]},
 17:{t:'Halcyon’s sea sings at dusk. The crew has asked to stay.',a:[['Let them settle','A free colony on Halcyon','colony'],['Bring the song home','Every world’s loyalty rises','loyal']]}
};
