/* ───────── City plan: a sunburst of 17 wards. Sizes in world units. ───────── */
export const PI=Math.PI, G=11, MAXT=12, SEC=PI/4;
export const RINGS=[[11,1],[17,2],[23,3],[32,4],[38,5],[44,6]];
export const WARDS=[{n:'The Crown',band:0,s:0}];
export const NAMES=['Eastlight','Tallow Row','Saffron Gate','Gullwing','Westering','Lacquer Hill','Northlamp','Quillmarket','Farrow Reach','Brasswater','Sundial','Copperhythe','Vesper Side','Millrace','Highmoor','Lanternfold'];
for(let b=1;b<3;b++)for(let s=0;s<8;s++)WARDS.push({n:NAMES[(b-1)*8+s],band:b,s});
export const PLOTS=[{x:0,z:0,a:0,w:0,r:0}];
RINGS.forEach(([r,n],i)=>{for(let s=0;s<8;s++)for(let j=0;j<n;j++){
  const arc=r*SEC,a=(s+(1.2+(j+.5)*(arc-2.4)/n)/arc)*SEC;
  PLOTS.push({x:Math.cos(a)*r,z:Math.sin(a)*r,a,r,w:1+s+(i<3?0:8)});}});
PLOTS.forEach((p,i)=>(WARDS[p.w].p??=[]).push(i));
export const wardAt=(x,z)=>{const r=Math.hypot(x,z);if(r<8)return 0;if(r>48)return -1;return 1+Math.floor(((Math.atan2(z,x)+2*PI)%(2*PI))/SEC)%8+(r<26?0:8)};

/* ───────── Buildings ───────── */
export const KINDS={
 crown:{n:'Crown Tower',auto:1,h:[0,9,16,24,32],geo:['lantern'],pop:[0,.3,.8,1.6,3]},
 hab:{n:'Habitat Tower',cat:'City',auto:1,h:[0,3.5,7,13,20],geo:['setback','twin','rotunda','cross','cascade','courtyard'],pop:[0,.06,.18,.42,.8],d:'Homes. Adds the most population.'},
 exc:{ch:1,n:'Exchange',cat:'City',auto:1,h:[0,4,8,15,24],geo:['fluted','lantern','campanile','sunburst'],pop:[0,.03,.08,.18,.35],d:'Trading halls. The tallest towers.'},
 fnd:{ch:1,n:'Foundry',cat:'City',auto:1,h:[0,3,4.5,6.5,8.5],geo:['zig','silo'],pop:[0,.02,.05,.1,.2],d:'Workshops and furnaces.'},
 sun:{n:'Sunwell',cat:'Works',rh:9,power:130,d:'Gathers sunlight. Adds power.'},
 mast:{ch:1,n:'Skiff Mast',cat:'Works',rh:15,transit:120,d:'Landing rings for skiffs. Adds transit.'},
 gar:{n:'Terrace Garden',cat:'Works',rh:6,green:110,d:'Stepped parkland. Adds greenery.'},
 but:{ch:2,n:'Buttress',cat:'Works',rh:9.4,foot:8,low:1,d:'Carries weight. Each one supports eight more ward decks.'},
 grn:{ch:4,n:'Garrison',cat:'Military',rh:8,def:80,sky:1,d:'Barracks and drill halls. Defense 80.'},
 aeg:{ch:6,n:'Aegis Battery',cat:'Military',rh:8,def:160,sky:1,d:'Raises a shield over the city. Defense 160.'},
 dock:{ch:6,n:'Skydock',cat:'Military',rh:16,def:240,sky:1,d:'Launches patrol cutters. Defense 240.'},
 hel:{ch:5,n:'The Heliograph',cat:'Landmarks',rh:30,sky:1,one:1,d:'A great lamp that sweeps the night sky.'},
 orr:{ch:7,n:'The Orrery',cat:'Landmarks',rh:12,sky:1,one:1,d:'Brass rings that turn with the sun.'},
 str:{ch:7,n:'The Verdant Stair',cat:'Landmarks',rh:15,sky:1,one:1,green:250,d:'A spiral of hanging gardens.'},
 umk:{ch:3,n:'Undermarket',cat:'Lower city',rh:4,transit:90,under:1,d:'Stalls and tramways in an old district. Adds transit.'},
 geo:{ch:3,n:'Deep Furnace',cat:'Lower city',rh:7,power:110,under:1,d:'Draws heat from below. Adds power.'},
 glo:{ch:3,n:'Glow Garden',cat:'Lower city',rh:4,green:90,under:1,d:'Crops under lamplight. Adds greenery.'},
 pier:{n:'Foundation pier',rh:9.4}
};
export const CATS=['City','Works','Military','Landmarks','Lower city'];
export const RELICS=['A ticket booth with one ticket left, stamped for a line that no longer exists.','A mural of the open sky, painted by someone who expected it to be covered.','A clock still keeping noon for a district nobody has seen in sunlight.','A schoolroom. The last lesson on the board is about roots.','A brass door marked Roof. It opens onto stone.','A dry fountain full of coins from four different centuries.','The first cornerstone. The date has been polished away by passing hands.','A lamplighter’s ladder, leaning on a lamp that has not gone out.','A tailor’s shop with a coat waiting to be collected.','A piano, in tune. No one will say who tunes it.','A window box, watered this morning.','A map of the city with every edge marked Unfinished.','A lift with a button for one floor higher than the building ever had.','A letter to whoever lives above: please walk softly.'];


// Plots that touch each other, so the city spreads street by street.
export const NEAR=PLOTS.map((a,i)=>PLOTS.map((b,j)=>[Math.hypot(a.x-b.x,a.z-b.z),j]).filter(([d,j])=>j!==i&&d<(i&&j?9.6:12)).map(q=>q[1]));
