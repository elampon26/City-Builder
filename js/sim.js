// Empire rules. No drawing here, so it can be tested on its own.
import {EMPIRES,TYPES,WORLDS,SHIPS,STATIONS,TECH,ACTS,FINDS,SOIL,ORE,GROUND,SECTORS,TRADES,DEAL,HOSTS,GATES,PROUD,WANTS} from './data.js';
export const soil=w=>GROUND[w.id]?.soil??TYPES[w.type].soil,ore=w=>GROUND[w.id]?.ore??TYPES[w.type].ore;
export let S=null;export {DEAL,GATES};
const R=Math.random,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),pick=a=>a[R()*a.length|0];
export const news=[];               // messages for the interface: {m, w, k}
export const fx=[];                 // battle flashes for the view
const say=(m,w,k='')=>news.push({m,w,k});
export const W=i=>S.w[i],E=o=>EMPIRES[o],ty=w=>TYPES[w.type];
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const capOf=o=>S.caps[o]??-1,isCap=w=>w.owner>=0&&capOf(w.owner)===w.id;
/* every other power that has appeared so far */
export const foes=()=>S.caps.map((_,o)=>o).slice(1);
export const mine=(o=0)=>S.w.filter(w=>w.owner===o);
export const has=(o,t)=>S.tech[o].includes(t);
export const slots=w=>(isCap(w)?4:2)+(has(w.owner,'dock')?1:0);

export const DIFF=[{n:'Calm',muster:75,rest:300,sup:1,odds:1.6},{n:'Balanced',muster:50,rest:170,sup:1.4,odds:1.35},{n:'Fierce',muster:30,rest:90,sup:2,odds:1.15}];
export const diff=()=>DIFF[S.diff??1];
const make=([n,type,x,z,size,owner,c,tr,st],id)=>({id,n,type,x,z,size,owner,c,loy:owner===-2?80:75,sc:0,inv:0,st:st?[...st]:[],seen:owner===0?1:0,env:0,dev:0,...(tr?{tr}:{}),pol:{focus:'gro',land:id===0?'cit':'gar',rule:'open'}});
/* ── sectors: the map grows as you do, and each new one stretches the rivals thinner ── */
export const secOf=w=>SECTORS.findIndex(q=>w.id<q.end);
export const PACE=[1,.6,.4,.25,.2,.17,.14],pace=(o=1)=>PACE[Math.max(0,S.sec-(E(o).sec||0))];
export const nextSector=()=>SECTORS[S.sec+1];
export function openSector(){const q=nextSector();if(!q)return;S.sec++;S.secT[S.sec]=S.t;for(let i=S.w.length;i<q.end;i++)S.w.push(make(WORLDS[i],i));S.newSec=S.sec;S.off=Math.max(S.off,S.t+150);for(let o=S.caps.length;E(o)?.sec<=S.sec;o++)arise(o);tally()}
/* a power that was here all along: it takes its home world, with a fleet in keeping with how strong you have become */
function arise(o){const P=E(o),lo=SECTORS[P.sec-1].end,free=S.w.filter(w=>w.id>=lo&&w.id<SECTORS[P.sec].end&&w.owner<0&&w.env!==1&&!w.siege&&!S.ba.some(b=>b.w===w.id)),c=free.find(w=>w.id===P.cap)||free.filter(w=>w.owner===-1).sort((a,b)=>b.size-a.size)[0]||free.sort((a,b)=>b.size-a.size)[0];
  S.age[o]=0;S.met[o]=0;S.tech[o]=['regent','facet'];S.prog[o]=0;S.cool[o]=S.t+360;if(!c){S.caps[o]=-1;S.dead[o]=3;return}
  const have=econ[0]?.sup||60,q=P.str||[[26,90,.3],[70,220,.34],[130,420,.38]][P.sec-1],mr=P.mer??(P.sec===3?1:0),b=S.base[o]=Math.round(Math.max(q[0],Math.min(q[1],have*q[2])));if(P.sec>1)S.tech[o].push('sovereign','arc');if(mr)S.tech[o].push('meridian');if(P.sec>4)S.tech[o].push('arc2','facet2');
  S.caps[o]=c.id;c.owner=o;c.c=Math.max(c.c,P.cov);c.loy=88;c.sc=0;c.env=0;c.join=0;c.st=['yard','bast','bast',...(P.sec>1?['bast']:[])];c.pol={focus:P.bias,land:'cit',rule:'open'};
  for(const i of(P.worlds||[]).slice(1)){const w=free.find(w=>w.id===i);if(!w)continue;w.owner=o;w.c=Math.max(w.c,P.cov*.6);w.loy=85;w.sc=0;w.env=0;w.join=0;w.st=P.fort?['bast','bast']:['bast'];w.pol={focus:P.bias,land:'cit',rule:'open'}}
  const heavy=P.fort,mz=heavy?Math.max(mr,Math.min(12,Math.floor(b*.5/50))):mr,sv=P.sec>=3&&b>100?Math.max(1,Math.min(18,Math.floor(b*.3/20))):0,rg=Math.max(1,Math.min(24,Math.floor(b*(heavy?.15:.4)/8))),f=at(c,0)[0];if(f)home(f);S.fl.push(fleet(o,c.id,{lan:Math.max(3,Math.min(14,Math.floor(b*.2/3))),reg:rg,...(sv?{sov:sv}:{}),...(mz?{mer:mz}:{})}));if(c.seen)meet(o)}
/* older rivals stay out of a new sector at first and hold one world there at most. Its own power stops at three */
const roam=(w,o)=>{const s=secOf(w),native=E(o).sec===s,n=S.w.filter(q=>q.owner>0&&secOf(q)===s&&(native?q.owner===o:E(q.owner).sec!==s)).length;return!s||(native?n<(E(o).hold||3):S.t-S.secT[s]>420&&n<1)};
const rels=()=>EMPIRES.map((_,i)=>EMPIRES.map((_,j)=>i===j?100:i&&j?-5:0));
export function newGame(){
  S={v:1,rule:3,caps:[0,10,13,15],age:[0,0,0,0],base:[0,0,0,0],diff:S?.diff??1,t:0,off:0,cool:[0,0,0,0],plan:null,speed:1,w:WORLDS.slice(0,SECTORS[0].end).map(make),sec:0,secT:[0],rt:0,flow:45,
    fl:[],nf:1,ba:[],rel:rels(),war:[],tr:[],pact:[],met:[1,0,0,0],dead:[],tech:EMPIRES.map(()=>[]),prog:[0,0,0,0],offer:null,
    act:0,stage:'intro',done:[],f:{wins:0},ask:null,ai:0,bonus:{},snd:0,gfx:0};
  W(0).st=['yard'];
  for(const[o,c]of[[1,10],[2,13],[3,15]]){W(c).st=['yard','bast','bast'];W(c).pol={focus:E(o).bias,land:'cit',rule:'open'};S.fl.push(fleet(o,c,{lan:3}))}
  S.fl.push(fleet(0,0,{path:1,ark:1,lan:2}));tally();return S}
export const load=j=>{const d=typeof j==='string'?JSON.parse(j):j;if(d.v!==1||d.w.length!==SECTORS[d.sec||0]?.end)throw 0;S=d;S.sec??=0;S.secT??=[0];S.rt??=S.t;for(const w of S.w)w.dev??=w.owner===0?.4:0;S.ba=S.ba||[];S.cool=S.cool||[0,0,0,0];S.off=Math.max(S.off||0,S.t+75);
  S.caps??=[0,10,13,15];S.age??=[0,S.rt,S.rt,S.rt];S.base??=[0,0,0,0];{const r=rels();for(let i=0;i<r.length;i++)for(let j=0;j<r.length;j++)if(S.rel[i]?.[j]!==undefined)r[i][j]=S.rel[i][j];S.rel=r;while(S.tech.length<EMPIRES.length)S.tech.push([]);while(S.prog.length<EMPIRES.length)S.prog.push(0)}
  const was=S.rule||1;if(was<3){S.rule=3;S.levy=0;const n=S.flow;S.flow=n??0;tally();S.flow=Math.max(n||0,econ[0].used+(n===undefined||n===null?45:15));S.trend=0}
  if(was<2){S.diff=1;S.plan=null;S.off=S.t+300;S.cool=S.cool.map(()=>S.t+300);S.calm={};for(const a of[1,2,3]){if(atWar(0,a))drop(S.war,0,a);S.calm[a+'-0']=S.calm['0-'+a]=S.t+300}for(const f of[...S.fl])if(f.o&&(f.to>=0&&W(f.to).owner===0||f.to<0&&W(f.at).owner===0)){f.to=-1;f.at=(mine(f.o)[0]||W(f.at)).id}
    for(const w of mine()){w.inv=0;w.loy=Math.max(w.loy,70);w.unrest=0}const h=mine()[0];if(h){const g=at(h,0)[0]||(S.fl.push(fleet(0,h.id,{})),S.fl.at(-1));g.ships.lan=(g.ships.lan||0)+5;if(has(0,'regent'))g.ships.reg=(g.ships.reg||0)+1}S.relief=1}
  tally();for(let q=S.caps.length;E(q)?.sec<=S.sec;q++){arise(q);S.late=(S.late||[]).concat(q)}tally();return S};
const fleet=(o,at,ships)=>({id:S.nf++,o,at,ships:{...ships},to:-1,k:0});
export const count=f=>Object.values(f.ships).reduce((a,b)=>a+b,0);
export const power=(s,o)=>Object.entries(s).reduce((a,[k,n])=>a+n*Math.sqrt(SHIPS[k].atk*SHIPS[k].hp),0)*(o===undefined?1:(has(o,'arc')?1.12:1)*(has(o,'facet')?1.12:1)*(has(o,'arc2')?1.14:1)*(has(o,'facet2')?1.14:1)*vet(o));
/* how much harder this power's crews fight than anyone else's */
export const vet=o=>o>0&&E(o).vet||1;
export const bastPow=w=>w.st.filter(s=>s==='bast').length*42*(has(Math.max(0,w.owner),'aegis')&&w.owner>=0?1.5:1)*vet(w.owner);
export const guns=w=>{if(w.owner===-1)return 0;const g=Math.min(6,1+Math.floor(w.c*w.size*5)+(isCap(w)?1:0)),nav=w.pol.focus==='nav',f=w.owner>0&&E(w.owner).fort;return Math.min(12,Math.round(g*(nav?2:1)*(f?1.5:1)))};
/* ships stationed over a Navy world fight harder in its defense */
const NAV=1.5,navy=w=>!w.owner&&w.pol.focus==='nav'?NAV:1;
export const GUN={atk:3,hp:40},gunPow=w=>guns(w)*Math.sqrt(GUN.atk*GUN.hp)*vet(w.owner);
export const guard=w=>S.fl.filter(f=>f.at===w.id&&f.to<0&&f.o===w.owner).reduce((a,f)=>a+power(f.ships,f.o),0)*navy(w)+bastPow(w)+gunPow(w);
export const at=(w,o)=>S.fl.filter(f=>f.at===w.id&&f.to<0&&(o===undefined||f.o===o));

/* ── economy: capacities, never a pile of coins to wait for ── */
export let econ=[];
/* player supply is income: every figure is supply a minute, for as long as the world is held */
export const works=w=>(isCap(w)?3:1.7)*Math.pow(ORE[ore(w)],.6)*(w.dev||0)*(w.pol.focus==='ind'?2.6:1)*(w.pol.rule==='tax'?1.2:1);
/* City worlds lift the player's other worlds within reach */
export const HUB=25;let lifts={};const setLifts=()=>{lifts={};const my=mine(),C=my.filter(w=>w.pol.focus==='gro');for(const w of my){let n=0;for(const c of C)if(c!==w&&dist(c,w)<=HUB)n++;lifts[w.id]=Math.min(3,n)*.1}};
export const liftOf=w=>lifts[w.id]||0;
export function yields(w,p=w.pol){const t=ty(w),a=w.c*w.size*100,a2=Math.pow(w.c,.62)*w.size*100,o=w.owner,lo=.5+w.loy/200,B=o===0?S.bonus:{},T=o===0&&TRADES[w.tr]||{},m0=o===0,H=m0?1+(lifts[w.id]||0):1,LX=m0?{gar:1,cit:1.25,all:1.4}[p.land]:1;
  return{
    food:H*a*SOIL[soil(w)]*({gar:m0?2.4:1.75,cit:.62,all:.06}[p.land])*(has(o,'farm')?1.25:1)*lo-a*({gar:.3,cit:.75,all:1.8}[p.land])+(w.st.includes('exch')?12:0)+(w.st.includes('halo')?60:0)+(isCap(w)?22:2)+(T.food||0),
    sup:(m0?.14*H*LX:1)*(a2*ORE[ore(w)]*(p.focus==='ind'?(m0?.95:.62):.3)*(p.rule==='tax'?(m0?1.4:1.25):1)*(B.barren&&w.type==='barren'?1.33:1)*(has(o,'forge')?1.25:1)*lo)+(m0?(isCap(w)?3.5:1)+(w.st.includes('halo')?6:0)+H*LX*works({...w,pol:p})+(T.sup||0):(isCap(w)?17:3)+(w.st.includes('halo')?60:0)),
    sci:H*LX*a*(t.sci||1)*(p.focus==='sci'?(m0?1.55:1):.22)*(has(o,'ears')?1.4:1)*(B.lume?1.2:1)*lo+(w.st.includes('obs')?9:0)+(T.sci||0)}}
export function tally(){setLifts();
  econ=EMPIRES.map((e,o)=>{const q={food:0,sup:0,sci:0,used:0,worlds:0,cov:0,pow:0,ships:{},st:{}};for(const w of mine(o)){const y=yields(w);q.food+=y.food;q.sup+=y.sup;q.sci+=y.sci;q.worlds++;for(const s of w.st){q.used+=STATIONS[s].cost;q.st[s]=(q.st[s]||0)+1}}
    for(const f of S.fl)if(f.o===o)for(const k in f.ships){const n=f.ships[k];q.ships[k]=(q.ships[k]||0)+n;q.used+=n*SHIPS[k].cost}q.pow=power(q.ships,o);
    if(o){const t=S.tr.filter(p=>p.includes(o)).length,age=S.age[o]||0;q.food+=t*10;q.sup+=t*10;q.sup=(q.sup*(1+Math.min(.5,age/4500))+4+age/160+(S.base[o]||0))*diff().sup}
    else{for(const p of S.tr)if(p.includes(0)){const d=E(p[0]||p[1]).deal||DEAL;q.food+=d.food||0;q.sup+=d.sup||0;q.sci+=d.sci||0}
      q.levy=S.levy>S.t?Math.max(8,q.sup*.6)*Math.min(1,(S.levy-S.t)/150):0;q.inc=q.sup+q.levy;q.sup=S.flow}
    q.free=Math.floor(q.sup-q.used);return q});
  const e=econ[0];S.stats={...e,sec:S.sec,seen:S.w.filter(w=>w.seen).length,met:S.met.filter((m,i)=>i&&m).length,capPct:W(0).owner===0?Math.floor(W(0).c*100+.01):0,treaties:S.tr.filter(p=>p.includes(0)).length+S.pact.filter(p=>p.includes(0)).length,f:S.f,tech:S.tech[0].length,
    settled:foes().filter(o=>S.dead[o]||treaty(S.tr,0,o)).length,foes:foes().length}}
const treaty=(L,a,b)=>L.some(p=>p.includes(a)&&p.includes(b));
export const atWar=(a,b)=>treaty(S.war,a,b),trades=(a,b)=>treaty(S.tr,a,b),pacted=(a,b)=>treaty(S.pact,a,b);
const drop=(L,a,b)=>{const i=L.findIndex(p=>p.includes(a)&&p.includes(b));if(i>=0)L.splice(i,1)};
export const landCap=w=>({gar:.3,cit:.6,all:1})[w.pol.land];
export function rate(w){ // coverage gained per second
  const e=econ[w.owner];if(!e)return 0;const c=w.c/landCap(w);if(c>=1)return 0;
  return .00019*(isCap(w)?(w.owner?2.7:2.1):1.5)*(w.pol.focus==='gro'?(w.owner?2:3):1)*(isCap(w)?1:.55+.17*soil(w))*(has(w.owner,'vert')?1.35:1)*(.3+w.loy/110)*(e.food<0?.0:w.owner?1:1+Math.min(.6,e.food/900))*(w.owner?pace(w.owner):1)*(1.12-Math.pow(c,3))*(w.owner?1:1.05)}

/* ── orders ── */
/* the quickest way there: straight across, or by way of two of your Jump gates */
export const gates=()=>mine().filter(w=>w.st.includes('jump'));
export function route(o,from,to,ships){const v=2.1*Math.min(...Object.keys(ships).filter(k=>ships[k]>0).map(k=>SHIPS[k].spd))*(has(o,'slip')?1.4:1),A=W(from),B=W(to),leg=(a,b)=>a===b?0:1.5+dist(a,b)/v,t=3+dist(A,B)/v;if(o)return{t};
  const G=gates();if(G.length<2)return{t};const nr=w=>G.reduce((b,g)=>{const d=leg(w,g);return d<b[1]?[g,d]:b},[null,1e9]),[a,ta]=nr(A),[b,tb]=nr(B),T=ta+tb+3;if(a===b||T>=t)return{t};
  return{t:T,legs:[[from,a.id,ta,0],[a.id,b.id,3,1],[b.id,to,tb,0]].filter(l=>l[2]>0)}}
export const eta=(f,to,ships=f.ships)=>route(f.o,f.at,to,ships).t;
/* where a traveling fleet is: between which two worlds, how far along, and whether it is mid-jump */
export function leg(f){if(!f.legs)return{a:f.at,b:f.to,k:f.k,hop:0};let t=f.k*f.dur;for(const[a,b,d,hop]of f.legs){if(t<d||f.legs.at(-1)[1]===b)return{a,b,k:Math.min(1,t/d),hop};t-=d}}
export function send(f,to,ships,job=''){
  ships=ships||{...f.ships};if(f.to>=0||f.at===to||S.ba.some(b=>b.w===f.at))return null;const g=fleet(f.o,f.at,{});
  for(const k in ships){const n=Math.min(ships[k]||0,f.ships[k]||0);if(n>0){g.ships[k]=n;f.ships[k]-=n;if(!f.ships[k])delete f.ships[k]}}
  if(!count(g))return null;g.to=to;{const r=route(g.o,g.at,to,g.ships);g.dur=r.t;if(r.legs)g.legs=r.legs}g.k=0;g.job=job;S.fl.push(g);if(!count(f))S.fl.splice(S.fl.indexOf(f),1);
  if(g.o&&W(to).owner===0&&atWar(g.o,0)&&power(g.ships))say(`${E(g.o).n} is sending a fleet to ${W(to).n}.`,to,'bad');return g}
export const shipCost=(w,k)=>Math.max(1,Math.round(SHIPS[k].cost*(!w.owner&&w.pol.focus==='nav'?.67:1)));
export function canBuild(w,k){const s=SHIPS[k];if(!w.st.includes('yard'))return'Needs a Shipyard in orbit.';if(s.need&&!has(w.owner,s.need))return`Needs the discovery ${TECH[s.need][0]}.`;if(econ[w.owner].free<shipCost(w,k))return'Not enough supply. Settle worlds, or set one to Industry.';if(S.ba.some(b=>b.w===w.id))return'Not during a battle.';return''}
export function build(w,k){if(canBuild(w,k))return false;let f=at(w,w.owner)[0];if(!f){f=fleet(w.owner,w.id,{});S.fl.push(f)}f.ships[k]=(f.ships[k]||0)+1;if(!w.owner)S.flow+=SHIPS[k].cost-shipCost(w,k);tally();return true}
export const hosts=w=>isCap(w)?['yard','exch','bast','obs','jump','halo']:[...HOSTS[w.type],...(GATES.includes(w.id)?['jump']:[])];
export function canStation(w,k){const s=STATIONS[k];if(!hosts(w).includes(k)&&!s.cap)return k==='jump'?'Only gate sites can hold a Jump gate.':`A ${ty(w).n.toLowerCase()} can’t hold one.`;if(w.st.includes(k)&&k!=='bast')return'Already in orbit.';if(s.cap&&!isCap(w))return'Only over the capital.';if(k==='halo'&&w.c<.6)return'Needs 60% of the capital built.';if(k!=='halo'&&w.st.filter(q=>q!=='halo').length>=slots(w))return'Every orbit here is taken.';if(econ[w.owner].free<s.cost)return'Not enough supply.';return''}
export function station(w,k){if(canStation(w,k))return false;w.st.push(k);if(k==='obs'&&!w.owner)for(const q of S.w)if(dist(q,w)<24)see(q);tally();return true}
export const scrap=(w,k)=>{const i=w.st.lastIndexOf(k);if(i>=0)w.st.splice(i,1);tally()};
/* new worlds wait for orders. A sensible set, if you'd rather not think about it */
export const waiting=()=>mine().filter(w=>w.todo);
export function advice(w){const o=ore(w),d=soil(w),near=S.w.some(q=>q.owner>0&&dist(q,w)<24&&!pacted(0,q.owner)&&!trades(0,q.owner)),hungry=econ[0].food<40,city=!mine().some(q=>q!==w&&q.pol.focus==='gro'&&dist(q,w)<=HUB)&&mine().filter(q=>q!==w&&dist(q,w)<=HUB).length>1;
  return{focus:near&&w.c>.1&&!isCap(w)&&hosts(w).includes('bast')?'nav':ty(w).sci?'sci':city?'gro':o>=3?'ind':d>=4?'gro':'sci',land:d>=4||hungry&&d>=3?'gar':'cit',rule:'open'}}
export function order(w,p){Object.assign(w.pol,p);w.todo=0;S.f.policy=1;if(p.land==='gar'&&w.id)S.f.farm=1;tally()}
export function policy(w,k,v){if(k==='land'&&v==='all'&&!isCap(w))return false;w.pol[k]=v;w.todo=0;if(!w.owner){S.f.policy=1;if(k==='land'&&v==='gar'&&w.id)S.f.farm=1}tally();return true}
export function settle(w,o){const f=at(w,o).find(f=>f.ships.ark);if(!f||w.owner!==-1)return false;f.ships.ark--;if(!f.ships.ark)delete f.ships.ark;if(!count(f))S.fl.splice(S.fl.indexOf(f),1);own(w,o,.035,82);if(!o){say(`${w.n} is settled.`,w.id,'good');if(w.pol.land==='gar')S.f.farm=1}return true}
function own(w,o,c,loy){w.owner=o;w.c=Math.max(w.c,c);w.loy=loy;w.inv=0;w.env=0;w.dev=0;w.reb=0;w.tries=0;w.todo=o?0:1;w.pol={focus:o?E(o).bias:'gro',land:'gar',rule:'open'};if(o&&R()<.5)w.pol.land='cit';w.sc=0;tally()}
export function see(w){if(w.seen)return;w.seen=1;if(w.owner>0)meet(w.owner);if(FINDS[w.id]&&w.owner===-1&&!S.ask)S.ask=w.id}
export function meet(o){if(S.met[o]||S.dead[o])return;S.met[o]=1;S.hello=(S.hello||[]).concat(o)}
export function find(i){const e=FINDS[S.ask]?.a[i]?.[2],w=W(S.ask);S.ask=null;const B=S.bonus;
  if(e==='sup15')S.flow+=15;if(e==='sci')S.prog[0]+=need(0)*.8;if(e==='barren')B.barren=1;if(e==='lume')B.lume=1;if(e==='kind')for(const o of foes())S.rel[0][o]=S.rel[o][0]=cl(S.rel[0][o]+15,-100,100);
  if(e==='lan2'){const h=W(0);let f=at(h,0)[0];if(!f){f=fleet(0,0,{});S.fl.push(f)}f.ships.lan=(f.ships.lan||0)+2}if(e==='loyal')for(const q of mine())q.sc=0,q.loy=Math.min(100,q.loy+20);
  if(e==='colony'&&w.owner===-1)own(w,0,.035,90);tally()}
/* ── diplomacy ── */
export const dealText=o=>{const d=E(o).deal||DEAL,L=[];if(d.food)L.push(`${d.food} food`);if(d.sci)L.push(`${d.sci} science`);if(d.sup)L.push(`${d.sup} supply a minute`);return L.length>1?L.slice(0,-1).join(', ')+' and '+L.at(-1):L[0]};
export function war(a,b){if(atWar(a,b)||a===b)return;S.war.push([a,b]);drop(S.tr,a,b);drop(S.pact,a,b);S.rel[a][b]=S.rel[b][a]=Math.min(S.rel[a][b],-50);if(!a||!b){const o=a||b;meet(o);say(a?`${E(a).n} has declared war on you.`:`You are at war with ${E(o).n}.`,capOf(o),'bad')}tally()}
export function peace(a,b){drop(S.war,a,b);S.rel[a][b]=S.rel[b][a]=Math.max(S.rel[a][b],-15);S.calm=S.calm||{};S.calm[a+'-'+b]=S.calm[b+'-'+a]=S.t+240;if(!a||!b)say(`Peace with ${E(a||b).n}.`,-1,'good');
  for(const f of S.fl)if((f.o===a||f.o===b)&&f.to>=0&&W(f.to).owner===(f.o===a?b:a)&&power(f.ships)){f.ret=1}
  for(const f of [...S.fl])if((f.o===a||f.o===b)&&f.to<0&&W(f.at).owner===(f.o===a?b:a))home(f);tally()}
export function sign(k,o){const L=k==='tr'?S.tr:S.pact;if(!treaty(L,0,o))L.push([0,o]);S.rel[0][o]=S.rel[o][0]=cl(S.rel[0][o]+12,-100,100);say(k==='tr'?`Trade opens with ${E(o).n}: ${dealText(o)}.`:`${E(o).n} will not attack you while the pact holds.`,-1,'good');tally()}
export function odds(k,o){ // would they agree?
  const r=S.rel[0][o],m=econ[0].pow/(econ[o].pow+8);if(k==='tr')return atWar(0,o)?'You are at war.':r+m*8>=8?'':'They don’t trust you enough yet.';if(k==='pact')return atWar(0,o)?'You are at war.':r+m*12>=16?'':'They don’t trust you enough yet.';
  if(k==='peace')return m>.8||S.f['hit'+o]?'':'They think they’re winning.';return''}
export function gift(o){const f=at(W(0),0).find(f=>f.ships.lan);if(!f)return false;f.ships.lan--;if(!f.ships.lan)delete f.ships.lan;if(!count(f))S.fl.splice(S.fl.indexOf(f),1);S.rel[0][o]=S.rel[o][0]=cl(S.rel[0][o]+22,-100,100);tally();return true}
const wants=(k,w)=>k==='sci'?S.tech[0].length>=8:k==='sci2'?S.tech[0].length>=14:k==='mer'?(econ[0].ships.mer||0)>0:k==='war'?!S.war.some(p=>p.includes(0)):k==='gate'?gates().some(g=>secOf(g)===secOf(w)):k==='trty'?S.tr.filter(p=>p.includes(0)).length>2:k==='halo'?W(0).owner===0&&W(0).st.includes('halo'):true;
export const proud=w=>w.owner===-2&&!w.reb&&PROUD[w.id];export {WANTS};
/* how likely a free world is to say yes, and the reasons worth showing */
export function envoyOdds(w){const my=mine(),lo=my.reduce((a,q)=>a+q.loy,0)/my.length,L=[];let p=.62;const add=(v,t)=>{if(Math.abs(v)<.025)return;p+=v;L.push([v,t])};
  const pr=PROUD[w.id];if(pr&&!w.reb){const ok=wants(pr,w);return{p:cl((ok?.62:.05)+(w.tries||0)*(ok?.1:.01),.03,.9),why:[],proud:pr,ok}}
  add(secOf(w)?0:.2,'They know you well');add(has(0,'voice')?.15:0,'Your envoy college');add(cl((lo-70)/100,-.2,.1),lo>70?'Your worlds speak well of you':'Your worlds are unhappy');add(Math.min(.45,(w.tries||0)*.15),'They’ve heard you out before');
  add(-Math.max(0,w.c*w.size-.12)*.6,'A big city with little to gain');add(-Math.min(.25,(S.f.force||0)*.05),'You’ve taken free worlds by force');add(w.reb?-.15:0,'They only just left');
  return{p:cl(p,.2,.95),why:L.sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]))}}
export const envoyMax=()=>has(0,'voice')?3:2;
export const envoyOk=w=>w.owner!==-2?'':w.env!==1&&(w.wait||0)>S.t?`${w.n} won’t receive envoys for another ${Math.ceil(w.wait-S.t)} seconds.`:w.env!==1&&S.w.filter(q=>q.env===1).length>=envoyMax()?`All ${envoyMax()} of your envoys are busy. They’ll be free once a world joins.`:mine().some(q=>q.st.includes('exch')&&dist(q,w)<30)||mine().some(q=>q.st.includes('exch'))&&gates().some(g=>dist(g,w)<34)?'':(n=>n&&dist(n,w)<30?`Build an Exchange over ${n.n} first. Envoys leave from there.`:'Too far for envoys. Hold a world closer to it first.')(mine().filter(q=>!canStation(q,'exch')||dist(q,w)<30&&hosts(q).includes('exch')).sort((a,b)=>dist(a,w)-dist(b,w))[0]);
function home(f){const o=f.o,h=mine(o).filter(w=>w.id!==f.at).sort((a,b)=>dist(a,W(f.at))-dist(b,W(f.at)))[0];if(h)send(f,h.id);else S.fl.splice(S.fl.indexOf(f),1)}
export const retreat=b=>{for(const u of b.u)if(u.s===0)u.flee=1;finishBattle(b,1)};

/* ── battles ── */
const hostile=(o,w)=>w.owner===-2?false:w.owner>=0&&w.owner!==o&&atWar(o,w.owner);
function startBattle(w,att){
  let b=S.ba.find(b=>b.w===w.id);if(!b){b={w:w.id,u:[],t:0,o:[att.o,w.owner],boost:[0,0],guard:[0,0],n:0,job:att.job};S.ba.push(b);for(const f of at(w,w.owner))enlist(b,f,1);w.st.filter(s=>s==='bast').forEach((_,i)=>unit(b,1,'bast',w.owner,i));for(let i=0;i<guns(w);i++)unit(b,1,'gun',w.owner,i)}
  enlist(b,att,b.o[0]===att.o?0:1);if(!att.o||!w.owner)say(att.o?`${w.n} is under attack.`:`Battle over ${w.n}.`,w.id,'battle');return b}
function enlist(b,f,s){const w=W(b.w),m=s&&f.o===w.owner?navy(w):1;for(const k in f.ships)for(let i=0;i<f.ships[k];i++)unit(b,s,k,f.o,i,m);S.fl.splice(S.fl.indexOf(f),1)}
function unit(b,s,k,o,i,mul=1){const q=k==='bast'?{atk:11,hp:190*(o>=0&&has(o,'aegis')?2:1)}:k==='gun'?GUN:SHIPS[k],d=s?1:-1,fix=k==='bast'||k==='gun',V=vet(o)*Math.sqrt(mul),H=q.hp*(o>=0&&has(o,'facet')?1.25:1)*(o>=0&&has(o,'facet2')?1.3:1)*V;b.u.push({i:b.n++,s,k,o,hp:H,mx:H,atk:q.atk*(o>=0&&has(o,'arc')?1.25:1)*(o>=0&&has(o,'arc2')?1.3:1)*V,x:d*(k==='bast'?6.5:k==='gun'?8.5+(i%2)*2:13+R()*4),y:k==='gun'?-1.5+(i%3)*1.4:(R()-.5)*5,z:k==='gun'?(i-2.5)*3.2:(R()-.5)*(fix?6:12),vx:0,vy:0,vz:0,cd:R()*1.4,ph:R()*6.3})}
function fight(b,dt){b.t+=dt;const live=[b.u.filter(u=>!u.s),b.u.filter(u=>u.s)],arm=live.map(L=>L.filter(u=>u.atk));
  for(let s=0;s<2;s++){b.boost[s]=Math.max(0,b.boost[s]-dt);b.guard[s]=Math.max(0,b.guard[s]-dt)}
  for(const u of b.u){const foe=arm[1-u.s].length?arm[1-u.s]:live[1-u.s];if(!foe.length)continue;let g=foe.find(q=>q.i===u.tg);if(!g){const fx=u.k==='halb'?foe.filter(q=>q.k==='bast'||q.k==='gun'):foe;g=pick(fx.length?fx:foe);u.tg=g.i}
    if(u.k!=='bast'&&u.k!=='gun'){const big=u.k==='mer'?8.5:u.k==='sov'?6.5:u.k==='lan'?2.8:4.6,a=b.t*(u.k==='lan'?.9:.35)*(u.i%2?1:-1)+u.ph,sf=u.atk?0:u.s?9:-9,tx=u.atk?g.x+Math.cos(a)*big-(u.s?-1:1)*big*.6:sf*1.7,ty=u.atk?g.y+Math.sin(a*1.3)*big*.35:0,tz=u.atk?g.z+Math.sin(a)*big:u.z,m=u.k==='lan'?2.4:u.k==='reg'||u.k==='halb'?1.1:u.k==='mer'?.4:.6;
      u.vx+=((tx-u.x)*m-u.vx*1.5)*dt;u.vy+=((ty-u.y)*m-u.vy*1.5)*dt;u.vz+=((tz-u.z)*m-u.vz*1.5)*dt;const v=Math.hypot(u.vx,u.vy,u.vz),mv=u.k==='lan'?6:u.k==='reg'||u.k==='halb'?3:u.k==='mer'?1.1:1.7;if(v>mv){u.vx*=mv/v;u.vy*=mv/v;u.vz*=mv/v}u.x+=u.vx*dt;u.y+=u.vy*dt;u.z+=u.vz*dt}
    u.cd-=dt;if(u.atk&&u.cd<=0&&b.t>1.6&&Math.hypot(g.x-u.x,g.z-u.z)<13){u.cd=(u.k==='mer'?.42:u.k==='sov'?.55:u.k==='bast'?.9:1.1)*(.8+R()*.4);const n=u.atk*(.75+R()*.5)*(b.boost[u.s]?2:1)*(b.guard[g.s]?.4:1)*(u.k==='sov'?.6:u.k==='mer'?.5:1)*(u.k==='halb'&&(g.k==='bast'||g.k==='gun')?3:1)*.8;g.hp-=n;fx.push({w:b.w,k:'shot',a:u.i,b:g.i,s:u.s,o:u.o,big:u.k!=='lan'});if(g.hp<=0){fx.push({w:b.w,k:'boom',x:g.x,y:g.y,z:g.z,r:g.k==='mer'?6:g.k==='sov'?4:g.k==='reg'||g.k==='halb'||g.k==='bast'?2.4:1.2})}}}
  b.u=b.u.filter(u=>u.hp>0);const A=b.u.filter(u=>!u.s),D=b.u.filter(u=>u.s);
  if(!D.some(u=>u.atk))finishBattle(b,0);else if(!A.some(u=>u.atk))finishBattle(b,1)}
function finishBattle(b,win){const w=W(b.w);S.ba.splice(S.ba.indexOf(b),1);
  const back=(s,keep)=>{const by={};for(const u of b.u)if(u.s===s&&u.k!=='bast'&&u.k!=='gun'&&u.o>=0)(by[u.o]??={})[u.k]=(by[u.o][u.k]||0)+1;for(const o in by){const f=fleet(+o,b.w,by[o]);f.job=b.job;S.fl.push(f);if(!keep)home(f)}};
  back(0,win===0);back(1,win===1);const bl=b.u.filter(u=>u.k==='bast').length;w.st=w.st.filter(s=>s!=='bast').concat(Array(bl).fill('bast'));
  const me=b.o.indexOf(0);if(me>=0){const won=me===win;if(won)S.f.wins++;if(won&&b.o[1-me]>0)S.f['hit'+b.o[1-me]]=1;say(won?`Victory over ${w.n}.`:`Defeat over ${w.n}.`,b.w,won?'good':'bad')}
  if(win===0&&w.owner===-2)w.siege=b.o[0];for(const q of S.w)if(q.owner>=0)q.sc=0;tally()}
function conquer(w,o){const old=w.owner,reb=w.reb;own(w,o,.02,o&&w.id!==capOf(o)?45:30);w.c*=.92;w.loy=has(o,'hearth')?68:52;w.fresh=1;w.dev=.2;w.unrest=0;w.safe=S.t+180;w.join=0;S.cool[o]=S.t+diff().rest;if(old>=0)S.cool[old]=Math.max(S.cool[old],S.t+90);if(!old){S.off=S.t+diff().rest*1.5;S.levy=S.t+240;S.flow+=12;S.plan=null;S.sue={o,t:S.t+25}}if(w.id===capOf(o))w.loy=80;delete w.siege;
  if(!o){S.f.taken=(S.f.taken||0)+(old>0?1:0);if(old===-2&&!reb&&PROUD[w.id])S.f.proud=(S.f.proud||0)+1;if(old===-2&&!reb){S.f.indep=(S.f.indep||0)+1;S.f.force=(S.f.force||0)+1}say(`${w.n} is yours. Your fleet is stationed there. Rivals will not contest it for 3 minutes.`,w.id,'good');for(const e of foes())if(e!==old)S.rel[0][e]=S.rel[e][0]=cl(S.rel[0][e]-(old===-2?10:5),-100,100)}else if(!old)say(`${w.n} has fallen to ${E(o).n}. The empire rallies: 12 supply at once, and more each minute for a while.`,w.id,'bad');else if(w.seen)say(`${E(o).n} has taken ${w.n}.`,w.id);
  if(old>0&&!mine(old).length){S.dead[old]=1;S.fl=S.fl.filter(f=>f.o!==old);for(const L of[S.war,S.tr,S.pact])for(let i=L.length;i--;)if(L[i].includes(old))L.splice(i,1);say(`${E(old).n} is no more.`,w.id,'good')}tally()}

/* ── discoveries ── */
export const need=o=>{const n=S.tech[o].length;return 70*Math.pow(1.33,Math.min(n,9))*Math.pow(1.17,Math.max(0,n-9))};
export function choices(){if(S.pick)return S.pick;const c=Object.keys(TECH).filter(k=>!has(0,k)&&(!TECH[k][2]||has(0,TECH[k][2])));if(!c.length)return[];const out=[];if(c.includes('regent')&&S.tech[0].length)out.push('regent');if(c.includes('sovereign')&&S.tech[0].length>2)out.push('sovereign');if(c.includes('meridian')&&S.sec>0)out.push('meridian');else if(c.includes('halberd')&&S.tech[0].length>3)out.push('halberd');while(out.length<Math.min(3,c.length)){const k=pick(c);if(!out.includes(k))out.push(k)}return S.pick=out}
export function learn(k){S.tech[0].push(k);S.pick=null;S.ready=0;if(k==='voice')for(const o of foes())S.rel[0][o]=S.rel[o][0]=cl(S.rel[0][o]+20,-100,100);tally()}

/* ── rivals ── */
function think(o){
  if(S.dead[o])return;const e=econ[o],P=E(o),ws=mine(o),cap=W(capOf(o))?.owner===o?W(capOf(o)):ws[0];if(!cap)return;
  if(!cap.st.includes('yard')&&e.free>=4&&cap.st.length<slots(cap))station(cap,'yard');
  for(const w of ws){w.pol.land=e.food<8?'gar':w===cap?'cit':w.pol.land;if(w!==cap&&e.sup<e.used+4)w.pol.focus='ind';else if(w===cap)w.pol.focus=e.free<4?'ind':P.bias}
  if(e.food>30&&cap.c>.55)cap.pol.land='cit';
  const yards=ws.filter(w=>w.st.includes('yard')),y=yards[0],busy=S.fl.filter(f=>f.o===o&&f.to>=0),war0=S.war.some(p=>p.includes(o)),big=S.t>300;
  const grab=S.w.filter(w=>w.owner===-1&&roam(w,o)).map(w=>[w,Math.min(...ws.map(q=>dist(q,w)))]).filter(q=>q[1]<30).sort((a,b)=>a[1]-b[1])[0];
  const arks=S.fl.filter(f=>f.o===o&&f.ships.ark),slowly=S.age[o]>150+ws.length*170;
  if(y&&grab&&slowly&&!arks.length&&ws.length<6&&!war0)build(y,'ark');
  for(const f of arks)if(f.to<0){if(W(f.at).owner===-1)settle(W(f.at),o);else if(grab)send(f,grab[0].id,{ark:1},'settle')}
  if(y&&e.free>=6){if(has(o,'meridian')&&e.free>=50&&!(e.ships.mer>(P.fort?11:2)))build(y,'mer');else if(has(o,'regent')&&e.free>=8&&R()<.6)build(y,'reg');else if(has(o,'sovereign')&&e.free>=20)build(y,'sov');else build(y,'lan')}
  if(e.free>14&&R()<.3){const w=pick(ws);if(w.st.length<slots(w))station(w,w.st.filter(s=>s==='bast').length<(isCap(w)?3:1)?'bast':'exch')}
  const idle=S.fl.filter(f=>f.o===o&&f.to<0&&power(f.ships)&&!S.ba.some(b=>b.w===f.at)&&W(f.at).owner===o),main=idle.sort((a,b)=>power(b.ships)-power(a.ships))[0];
  for(const f of idle)if(f!==main&&f.at!==main.at&&R()<.4)send(f,main.at);
  const threat=ws.find(w=>S.ba.some(b=>b.w===w.id)||S.fl.some(f=>f.to===w.id&&atWar(f.o,o)&&power(f.ships)));
  if(threat&&main&&main.at!==threat.id&&dist(W(main.at),threat)<26){send(main,threat.id);return}
  if(!main||busy.some(f=>power(f.ships))||S.plan?.o===o||S.cool[o]>S.t||R()>.3*P.agg)return;const mp=power(main.ships,o),need=diff().odds/Math.sqrt(P.agg);
  const calm=q=>((S.calm||{})[o+'-'+q]||0)>S.t;let best=null,bs=0;
  for(const w of S.w){const q=w.owner;if(q===o||q===-1||(w.safe||0)>S.t)continue;const d=Math.min(...ws.map(a=>dist(a,w)));if(d>27)continue;if(q>=0&&(pacted(o,q)||trades(o,q)||calm(q)))continue;
    if(q===0){if(isCap(w)||S.t<720||S.act<2||S.off>S.t||S.plan||under())continue;if(!atWar(o,0)&&(S.rel[o][0]>6||S.war.some(p=>p.includes(0))))continue}
    if(q===-2&&!roam(w,o)||q===-2&&R()>pace(o))continue;if(q>0&&(isCap(w)&&S.t<1500||!atWar(o,q)&&(S.rel[o][q]>-3||!big)))continue;if(q===-2&&S.t<900)continue;
    const ratio=mp/(guard(w)+6);if(ratio<need)continue;const s=ratio*(1+w.c*w.size)/(d+8)*(atWar(o,Math.max(0,q))?1.6:1);if(s>bs){bs=s;best=w}}
  if(!best)return;if(best.owner===0){const fresh=!atWar(o,0);if(fresh)war(o,0);S.plan={o,w:best.id,at:S.t+diff().muster+(fresh?30:0),from:main.at};say(`${P.n} is gathering a fleet to attack ${best.n}. You have ${Math.round(S.plan.at-S.t)} seconds before it leaves.`,best.id,'bad');return}
  if(best.owner>=0&&!atWar(o,best.owner)){war(o,best.owner);return}S.cool[o]=S.t+110;send(main,best.id,null,'take')
}
/* is any hostile fleet already on its way to you, fighting you or landing on you? */
export const under=()=>S.fl.some(f=>f.o&&f.to>=0&&W(f.to).owner===0&&atWar(f.o,0)&&power(f.ships))||S.ba.some(b=>b.o[1]===0)||mine().some(w=>w.inv>0);
function muster(){const p=S.plan;if(!p)return;const w=W(p.w),end=m=>{S.plan=null;S.off=S.t+diff().rest;S.cool[p.o]=S.t+diff().rest;if(m)say(m,p.w,'good')};
  if(S.dead[p.o]||w.owner!==0||!atWar(p.o,0))return end();if(S.t<p.at)return;const f=S.fl.filter(f=>f.o===p.o&&f.to<0&&power(f.ships)&&W(f.at).owner===p.o&&!S.ba.some(b=>b.w===f.at)).sort((a,b)=>power(b.ships)-power(a.ships))[0];
  if(!f||power(f.ships,p.o)<guard(w)*1.12)return end(`${E(p.o).n} has called off its attack on ${w.n}. It is too well defended.`);send(f,p.w,null,'take');end()}
/* ── uprisings: rare, sudden, and never on top of an attack ── */
const RISE=[1500,1080,780],nextRise=()=>S.t+RISE[S.diff??1]*(.8+R()*.6);
function free(w){const o=w.owner;for(const f of at(w,o))home(f);w.owner=-2;w.reb=1;w.loy=80;w.unrest=0;w.inv=0;w.env=0;w.join=0;w.tries=0;w.wait=S.t+45;w.safe=S.t+300;w.pol={focus:'gro',land:'cit',rule:'open'}}
export const restless=w=>w.owner>=0&&!isCap(w)&&(w.safe||0)<S.t&&!S.ba.some(b=>b.w===w.id)&&at(w,w.owner).reduce((a,f)=>a+power(f.ships),0)<55;
export function rise(o){const ws=mine(o),L=ws.filter(restless);if(!L.length)return null;let t=0;for(const w of L)t+=112-w.loy;let r=R()*t,a=L[0];for(const w of L){r-=112-w.loy;if(r<=0){a=w;break}}
  const n=o?1:ws.length<12?1+(R()<.5):ws.length<20?2:2+(R()<.5),out=[a,...L.filter(w=>w!==a&&dist(w,a)<34).sort((x,y)=>dist(x,a)-dist(y,a)).slice(0,n-1)];out.forEach(free);tally();return out}
function unruly(){S.up??=nextRise();if(S.t>S.up){if(mine().length<8||S.act<3||S.plan||under()||S.off-S.t>200)S.up=S.t+60;else{const L=rise(0);S.up=nextRise();if(L){S.rose={w:L.map(w=>w.id),t:S.t};S.riseTalk=1}}}
  S.upR??=nextRise();if(S.t>S.upR){S.upR=S.t+(nextRise()-S.t)*.6;const c=foes().filter(o=>!S.dead[o]&&mine(o).length>3);if(c.length){const o=pick(c),L=rise(o);if(L&&L[0].seen)say(`${L[0].n} has thrown out ${E(o).n} and stands alone.`,L[0].id)}}}
function moods(){const n=S.caps.length;for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){if(S.dead[a]||S.dead[b])continue;let r=S.rel[a][b],t=trades(a,b)?45:pacted(a,b)?25:atWar(a,b)?-60:a?-8:2-(econ[0].worlds>7?14:0);r+=(t-r)*.02;S.rel[a][b]=S.rel[b][a]=r;
    if(atWar(a,b)&&a&&R()<.02)peace(a,b);if(!a&&atWar(0,b)&&R()<.03&&!S.offer&&(econ[0].pow>econ[b].pow*1.5||S.f['hit'+b])&&S.t>(S.f['ask'+b]||0)){S.offer={o:b,k:'peace'};S.f['ask'+b]=S.t+180}
    if(!a&&S.met[b]&&!atWar(0,b)&&!S.offer&&R()<.012&&S.t>(S.f['ask'+b]||0)&&r>4){const k=!trades(0,b)?'tr':!pacted(0,b)?'pact':0;if(k){S.offer={o:b,k};S.f['ask'+b]=S.t+300}}}}
export function answer(yes){const q=S.offer;S.offer=null;if(!q)return;if(yes){if(q.k==='peace')peace(0,q.o);else sign(q.k,q.o)}else S.rel[0][q.o]=S.rel[q.o][0]=S.rel[0][q.o]-6}

/* ── the clock ── */
let slow=0;
export function tick(dt){
  S.t+=dt;for(const o of foes())S.age[o]+=dt*pace(o);S.flow+=(econ[0].inc||0)*dt/60;
  for(const w of S.w){if(w.owner<0)continue;w.c=Math.min(landCap(w)>w.c?landCap(w):w.c,w.c+rate(w)*dt);w.sc+=dt;if(!w.owner&&w.loy>30&&w.dev<1)w.dev=Math.min(1,(w.dev||0)+dt/400);const p=w.pol,goal=cl(62+(p.rule==='open'?18:p.rule==='tax'?-14:-4)+(w.st.includes('exch')?10:0)+(isCap(w)?12:0)-(econ[w.owner].food<0?26:0)-(w.fresh?14:0),0,100);
    w.loy+=(goal-w.loy)*dt*(w.fresh&&!has(w.owner,'hearth')?.004:.012);if(p.rule==='mar')w.loy=Math.max(w.loy,42);if(w.fresh&&w.loy>58)w.fresh=0}
  for(const f of [...S.fl])if(f.to>=0){f.k+=dt/f.dur;if(f.k>=1){const w=W(f.to);f.at=f.to;f.to=-1;delete f.legs;if(!f.o)see(w);arrive(f,w)}}
  for(const b of [...S.ba])fight(b,dt);
  for(const w of S.w){const s=S.fl.filter(f=>f.at===w.id&&f.to<0&&f.o!==w.owner&&power(f.ships)&&(!f.o||f.job==='take'&&(w.safe||0)<=S.t)&&(hostile(f.o,w)||w.siege===f.o));if(!s.length||S.ba.some(b=>b.w===w.id)){if(w.inv>0)w.inv=Math.max(0,w.inv-dt*.05);continue}
    const o=s[0].o,land=s.reduce((a,f)=>a+Object.entries(f.ships).reduce((q,[k,n])=>q+n*SHIPS[k].land,0),0)*(has(o,'corps')?2:1),hold=(9+w.c*w.size*120)*(isCap(w)?1.6:1)*(w.pol.rule==='mar'?1.6:1)*(w.pol.focus==='nav'?2:1);w.inv+=dt*Math.min(o?1/45:1/14,.22*land/hold);w.by=o;if(w.inv>=1)conquer(w,o)}
  S.prog[0]+=(3+econ[0].sci)*dt*.034;if(!S.ready&&S.prog[0]>=need(0)&&choices().length){S.prog[0]-=need(0);S.ready=1}
  for(const o of foes())if(!S.dead[o]){S.prog[o]+=econ[o].sci*dt*.02*pace(o);if(S.prog[o]>=need(o)){S.prog[o]=0;const c=Object.keys(TECH).filter(k=>!has(o,k)&&(!TECH[k][2]||has(o,TECH[k][2])));if(c.length)S.tech[o].push(c.includes('regent')&&S.tech[o].length>1?'regent':pick(c))}}
  slow+=dt;if(slow<1)return;slow=0;tally();
  if(nextSector()&&S.stage==='play'&&mine().length>=nextSector().need&&S.t-S.secT[S.sec]>=(S.sec?150:0)&&!under()&&!S.plan)openSector();
  for(const f of[...S.fl])if(f.o&&f.to<0&&W(f.at).owner>=0&&W(f.at).owner!==f.o&&!S.ba.some(b=>b.w===f.at)&&(!atWar(f.o,W(f.at).owner)||f.job!=='take'||(W(f.at).safe||0)>S.t))home(f);S.ai=(S.ai+1)%12;if(S.ai%2===1)for(const o of[1+(S.ai>>1),7+(S.ai>>1)])if(o<S.caps.length)think(o);moods();muster();unruly();if(S.sue&&S.t>S.sue.t){const q=S.sue;S.sue=null;if(atWar(0,q.o)&&!S.offer&&!S.dead[q.o])S.offer={o:q.o,k:'peace'}}
  for(const w of S.w){if(w.owner===-2&&w.env===1){if(envoyOk(w))w.env=0;else{w.join=(w.join||0)+(has(0,'voice')?2.2:1.1);if(w.join>=100&&R()>envoyOdds(w).p){w.env=0;w.join=0;w.tries=(w.tries||0)+1;w.wait=S.t+45;say(`${w.n} has turned your envoys away. They’ll listen more closely next time.`,w.id,'bad')}else if(w.join>=100){if(proud(w))S.f.proud=(S.f.proud||0)+1;if(!w.reb)S.f.indep=(S.f.indep||0)+1;own(w,0,w.c,85);w.dev=.5;w.st=w.st.filter(s=>s==='bast');if(TRADES[w.tr]?.lan)S.fl.push(fleet(0,w.id,{lan:TRADES[w.tr].lan}));say(`${w.n} has joined Aurivane.${w.tr?` It brings ${TRADES[w.tr].d}.`:''}`,w.id,'good')}}}
    if(w.owner>=0&&!isCap(w)){const kept=at(w,w.owner).some(f=>power(f.ships))||w.st.includes('bast');if(w.loy<20&&!kept&&S.t>(w.safe||0)){w.unrest=(w.unrest||0)+1;if(w.unrest>=90){const o=w.owner;w.owner=-2;w.join=0;w.env=0;w.loy=80;w.unrest=0;if(!o)say(`${w.n} has broken away from the empire.`,w.id,'bad');tally()}}else w.unrest=Math.max(0,(w.unrest||0)-2)}
    if(!w.owner&&w.loy<30&&!w.warned){w.warned=1;say(`${w.n} is close to revolt. Station a warship there, or change its rule to Open.`,w.id,'bad')}if(w.loy>45)w.warned=0}
}
function arrive(f,w){
  const o=f.o;if(f.ret){f.ret=0;return home(f)}
  if(w.owner===o||w.owner===-1){const g=at(w,o).find(g=>g!==f);if(w.owner===o||g){if(g){for(const k in f.ships)g.ships[k]=(g.ships[k]||0)+f.ships[k];S.fl.splice(S.fl.indexOf(f),1);f=g}}if(f.job==='settle'&&w.owner===-1)settle(w,o);f.job='';return tally()}
  if(o&&w.owner>=0&&w.owner!==o&&(f.job!=='take'||(w.safe||0)>S.t))return home(f); // rivals only fight where they set out to attack
  if(!power(f.ships)){if(atWar(o,Math.max(0,w.owner))&&w.owner>=0)return home(f);return} // scouts may look
  if(f.job==='take'&&w.owner===-2||hostile(o,w)){if(guard(w)>0||at(w,w.owner).length)startBattle(w,f);else if(w.owner===-2)w.siege=o;return}
  home(f)}
export const goals=()=>ACTS[Math.min(S.act,ACTS.length-1)].goals;
export function check(){if(S.stage!=='play')return 0;let n=0;goals().forEach((g,i)=>{const[a,b]=g.f(S.stats);if(!S.done[i]&&a>=b){S.done[i]=1;n++}});return n}
export const actDone=()=>S.stage==='play'&&goals().length&&goals().every((g,i)=>S.done[i]);
