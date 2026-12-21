// The Long Tide: chapters, people, goals and choices.
// A goal's f(stats, save) returns [have, need]. act says what "Show me" does.
const all=n=>Array.from({length:n},(_,i)=>i);
export const CAST={
  tamsin:{n:'Tamsin Oake',r:'Surveyor',c:'#5f8f86',hair:'#5a3524',hat:1},
  halia:{n:'Halia Morrow',r:'Chief engineer',c:'#b3683f',hair:'#d9d2c2',hat:2},
  dorran:{n:'Dorran Vey',r:'Lamplighter',c:'#7a5a86',hair:'#2a2422',hat:3},
  renn:{n:'Ysolde Renn',r:'Harbor captain',c:'#3f6388',hair:'#8c3f2a',hat:4}
};
const T=(who,t)=>({who,t});
export const CHAPTERS=[
 {t:'Landfall',wards:[0,1,2,3],cap:0,
  open:[T('tamsin','Eleven weeks at sea, and there it is. Fresh water, stone, and nobody’s flag. The ships want to know where to put the first street, Architect.'),
        T('tamsin','I’ve staked out four wards on this side of the island. The glowing outlines are plots. Put a Habitat Tower on one and people will build outward from it by themselves.')],
  goals:[{x:'Place a Habitat Tower',f:s=>[s.n.hab||0,1],act:'hab'},{x:'Build a Sunwell for power',f:s=>[s.n.sun||0,1],act:'sun'},{x:'Plant a Terrace Garden',f:s=>[s.n.gar||0,1],act:'gar'},{x:'House 60,000 people',f:s=>[s.pop*1e4,6e4],act:'hab'}],
  close:[T('tamsin','Lamps in the windows. I’d forgotten what that looks like from the shore. The last families are off the ships.')]},
 {t:'Nine wards',wards:all(9),cap:0,
  open:[T('halia','Halia Morrow, engineer. I’ve read your power figures. A city eats power, transit and greenery, and it eats more with every floor.'),
        T('halia','Watch the numbers beside each bar. When one falls below zero, building slows. If it falls far enough, it stops until you fix it. Five more wards are staked out. Keep them fed.')],
  goals:[{x:'Build a Skiff Mast for transit',f:s=>[s.n.mast||0,1],act:'mast'},{x:'Open 3 Exchanges',f:s=>[s.n.exc||0,3],act:'exc'},{x:'Open 3 Foundries',f:s=>[s.n.fnd||0,3],act:'fnd'},{x:'Found all nine wards',f:s=>[s.inner,9],act:'found'},{x:'House 250,000 people',f:s=>[s.pop*1e4,25e4],act:'hab'}],
  close:[T('halia','Every ward inside the ring road is lit. More ships are waiting past the headland. They’ll take whatever we give them.')],
  ask:{q:'What should the newcomers build first?',a:[{k:'homes',t:'Homes',d:'10% more people in every tower'},{k:'shops',t:'Workshops',d:'Towers go up 25% faster'}]}},
 {t:'Higher ground',wards:all(9),cap:1,
  open:[T('tamsin','Come and look at this. Shells in the cliff, twice my height above the beach. And a line, dead level, all the way around the bay.'),
        T('halia','It’s a tide line. The rings pull the sea up, once in a few lifetimes, and by my sums it’s our turn. We can’t move the island. So we build the city again, on top of itself.'),
        T('halia','A full ward can take a new deck, if there’s a Buttress to carry it. The old streets stay where they are, underneath.')],
  goals:[{x:'Build a Buttress',f:s=>[s.n.but||0,1],act:'but'},{x:'Raise your first deck',f:s=>[s.t1,1],act:'raise'},{x:'Raise 5 wards to tier II',f:s=>[s.t1,5],act:'raise'}],
  close:[T('tamsin','I walked up to the new street this morning and it was sunny. Then I looked over the edge. There are still people living down there.')]},
 {t:'What lies beneath',wards:all(9),cap:1,
  open:[T('dorran','You’ll be the Architect. Dorran Vey. I light the lamps on tier one. Used to be we had a sun for that.'),
        T('dorran','I’m not here to complain. Come down and see it, that’s all. Use the tier dial. Some of these towers only want their lamps back, and there’s room for a market if you’ll give us one.')],
  goals:[{x:'Go down to tier I',f:(s,S)=>[S.vis?1:0,1],act:'down'},{x:'Relight 4 old towers',f:s=>[s.n.lit||0,4],act:'relight'},{x:'Open an Undermarket',f:s=>[s.n.umk||0,1],act:'umk'},{x:'Find something left behind',f:(s,S)=>[S.relics,1],act:'relic'}],
  close:[T('dorran','They’re calling it the Lower City now, like it’s a place and not a mistake. One thing more, and then I’ll leave you be.')],
  ask:{q:'Dorran asks for a power line to keep every old tower lit for good.',a:[{k:'lamps',t:'Give him the line',d:'Buried towers keep all their people. Costs 60 power'},{k:'upper',t:'Send it to the top',d:'60 more power for the new decks'}]}},
 {t:'The Long Tide',wards:all(9),cap:1,
  open:[T('renn','Captain Renn, harbor watch. The water’s been coming in for two days and it hasn’t gone out. You’ve got as long as you need to get ready, but not a day more after you ring that bell.'),
        T('halia','All nine wards have to be on tier two before it comes. Everything below will be standing in water.'),
        T('renn','Give me a Garrison and I’ll have every boat in the bay on a line and every stair on tier one watched.')],
  goals:[{x:'Raise all nine wards to tier II',f:s=>[s.inner1,9],act:'raise'},{x:'Build a Garrison',f:s=>[s.n.grn||0,1],act:'grn'},{x:'Meet every need',f:s=>[s.ok,3],act:'need'}],
  go:'Ring the tide bell',
  close:[T('renn','That’s everyone up. Ring it.'),{ev:'tide'},
         T('dorran','It stopped at the first-floor windows. Nobody lost. The lamps are still lit, and there’s a boy down here rowing to school.'),
         T('halia','We built for it and it held. Write that down somewhere.')]},
 {t:'Lights on the water',wards:all(17),cap:2,
  open:[T('tamsin','The outer wards are under a few feet of water, and people are asking for plots there anyway. Canals instead of streets. I’ve staked out all eight.'),
        T('renn','Ships keep coming to see if we drowned. Give them a light to steer by.')],
  goals:[{x:'Build the Heliograph',f:s=>[s.n.hel||0,1],act:'hel'},{x:'Found 4 canal wards',f:s=>[s.outer,4],act:'found'},{x:'Convert 3 old buildings in the Lower City',f:s=>[(s.n.umk||0)+(s.n.geo||0)+(s.n.glo||0),3],act:'geo'},{x:'House 900,000 people',f:s=>[s.pop*1e4,9e5],act:'hab'}],
  close:[T('dorran','The canals run right under my window. Two crowds have come to me about them, and I said I’d ask you.')],
  ask:{q:'Who gets the canals?',a:[{k:'ferries',t:'The ferry crews',d:'120 more transit'},{k:'growers',t:'The growers',d:'120 more greenery'}]}},
 {t:'A light from Oriel',wards:all(17),cap:4,
  open:[T('renn','The Heliograph picked something up. Three flashes, a gap, three flashes. It’s coming from Oriel. Nobody lives on Oriel.'),
        T('halia','Somebody does now. I’d like us to be able to answer, and I’d like a shield over the city before we do.')],
  goals:[{x:'Build an Aegis Battery',f:s=>[s.n.aeg||0,1],act:'aeg'},{x:'Build a Skydock',f:s=>[s.n.dock||0,1],act:'dock'},{x:'Reach defense 600',f:s=>[s.def,600],act:'grn'},{x:'Raise the Crown to tier IV',f:s=>[s.crown+1,4],act:'crown'}],
  close:[T('renn','Cutters are up and the shield’s holding. The light from Oriel hasn’t stopped. It’s your call, Architect.')],
  ask:{q:'How do you answer Oriel?',a:[{k:'answer',t:'Signal back',d:'Newcomers arrive. 10% more people'},{k:'watch',t:'Stay dark and watch',d:'200 more defense'}]}},
 {t:'The city above',wards:all(17),cap:7,
  open:[T('tamsin','They were ours, you know. The light on Oriel. A ship from the same fleet, blown off course the year we landed. They thought they were the only ones left.'),
        T('halia','They want to see what we’ve made of the place. Let’s finish it, then.')],
  goals:[{x:'Build the Orrery',f:s=>[s.n.orr||0,1],act:'orr'},{x:'Build the Verdant Stair',f:s=>[s.n.str||0,1],act:'str'},{x:'Raise every ward to tier III',f:s=>[s.t2,17],act:'raise'},{x:'House 4 million people',f:s=>[s.pop*1e4,4e6],act:'hab'}],
  close:[T('dorran','I climbed all the way up to have a look at your sky. It’s very good. I’m going home now. You know where I am.'),
         T('tamsin','That’s the survey finished, Architect. No more stakes. Build wherever you like, as high as it’ll go.')]},
 {t:'Open city',wards:all(17),cap:11,
  open:[],
  goals:[{x:'Raise a ward to tier VIII',f:s=>[s.top+1,8],act:'raise'},{x:'Find 10 relics',f:(s,S)=>[S.relics,10],act:'relic'},{x:'House 8 million people',f:s=>[s.pop*1e4,8e6],act:'hab'},{x:'Raise a ward to tier XII',f:s=>[s.top+1,12],act:'raise'}],close:[]}
];
export function portrait(k){
  const p=CAST[k],hat={1:'<path d="M17 25q15-9 30 0l3 3H14z" fill="#d8b06a"/><path d="M22 25q1-13 10-13t10 13z" fill="#c99a50"/>',
    2:'<path d="M20 26q0-14 12-14t12 14q-3-6-12-6t-12 6z" fill="'+p.hair+'"/><circle cx="26" cy="21" r="4" fill="#16302f" stroke="#e2b96f" stroke-width="1.6"/><circle cx="38" cy="21" r="4" fill="#16302f" stroke="#e2b96f" stroke-width="1.6"/>',
    3:'<path d="M19 27q0-15 13-15t13 15q-4-4-6-9-8 4-20 9z" fill="'+p.hair+'"/><path d="M23 38q9 11 18 0v5q-9 8-18 0z" fill="'+p.hair+'"/>',
    4:'<path d="M18 24h28l-3-9H21z" fill="#26445f"/><path d="M18 24h28v3H18z" fill="#e2b96f"/>'}[p.hat];
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M0 0h64v64H0z" fill="#214a47"/><path d="M32 64L4 0h12zM32 64L24 0h16zM32 64L48 0h12z" fill="#2b5b56"/><path d="M8 64q2-17 24-17t24 17z" fill="${p.c}"/><path d="M27 40h10v9q-5 5-10 0z" fill="#c08a66"/>${p.hat===1||p.hat===4?`<path d="M20 26q-2 14 2 20l20 0q4-6 2-20z" fill="${p.hair}"/>`:''}<path d="M22 26q0-9 10-9t10 9v6q0 11-10 11t-10-11z" fill="#d9a27c"/><path d="M27 31h2M35 31h2" stroke="#3a2620" stroke-width="2" stroke-linecap="round"/><path d="M29 38q3 1.6 6 0" stroke="#8a4a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/>${hat}<path d="M22 49l10 9 10-9" fill="none" stroke="#e2b96f" stroke-width="1.6"/></svg>`;
}
