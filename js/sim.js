// Empire rules. No drawing here, so it can be tested on its own.
import {EMPIRES,TYPES,WORLDS,SHIPS,STATIONS,TECH,ACTS,FINDS,SOIL,ORE,GROUND,SECTORS,TRADES,DEAL,HOSTS,GATES,PROUD,WANTS,PIR,VS,RANKXP,TCOST,TPART,SCOST,SPART,TRAITS,CAPTAINS,NAMES,DEF,RIG,BELT,SITES,ZONES,RELIC} from './data.js';
export const soil=w=>GROUND[w.id]?.soil??TYPES[w.type]?.soil??1,ore=w=>GROUND[w.id]?.ore??TYPES[w.type]?.ore??1;
export let S=null;export {DEAL,GATES,PIR,WANTS};
const R=Math.random,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),pick=a=>a[R()*a.length|0];
export const news=[];               // messages for the interface: {m, w, k}
export const fx=[];                 // battle flashes for the view
const say=(m,w,k='')=>news.push({m,w,k});
/* worlds are numbered from 0, belts and moons from 1000 */
export const W=i=>i>=1000?S.x[i-1000]:S.w[i],E=o=>EMPIRES[o],ty=w=>TYPES[w.type];
export const isSite=w=>w.id>=1000;
export const sites=o=>S.x.filter(s=>s.sec<=S.sec&&(o===undefined||s.owner===o));
export const places=()=>[...S.w,...sites()],holds=(o=0)=>[...mine(o),...sites(o)];
export const moonOf=w=>isSite(w)?null:S.x.find(s=>s.of===w.id&&s.sec<=S.sec)||null;
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const capOf=o=>S.caps[o]??-1,isCap=w=>w.owner>=0&&capOf(w.owner)===w.id;
/* every other power that has appeared so far */
export const foes=()=>S.caps.map((_,o)=>o).slice(1);
export const mine=(o=0)=>S.w.filter(w=>w.owner===o);
export const has=(o,t)=>!!S.tech[o]?.includes(t);
export const slots=w=>(isCap(w)?4:2)+(has(w.owner,'dock')?1:0);

export const DIFF=[{n:'Calm',muster:75,rest:300,sup:.75,odds:1.5,raid:420},{n:'Balanced',muster:50,rest:170,sup:1,odds:1.3,raid:270},{n:'Fierce',muster:30,rest:90,sup:1.35,odds:1.12,raid:170}];
export const diff=()=>DIFF[S.diff??1];
const make=([n,type,x,z,size,owner,c,tr,st],id)=>({id,n,type,x,z,size,owner,c,loy:owner===-2?80:75,sc:0,inv:0,st:st?[...st]:[],seen:owner===0?1:0,env:0,dev:0,...(tr?{tr}:{}),pol:{focus:'gro',land:id===0?'cit':'gar',rule:'open'}});
const makeSite=(d,i)=>{let{x,z}=d;if(d.k==='moon'){const w=WORLDS[d.of],a=d.of*2.4;x=w[2]+Math.cos(a)*(2.6+w[4]);z=w[3]+Math.sin(a)*(2.6+w[4])}return{id:1000+i,k:d.k,n:d.n,x,z,sec:d.sec,rich:d.rich,...(d.of===undefined?{}:{of:d.of}),size:.4,c:0,owner:-1,loy:80,st:[],seen:0,inv:0,rig:0,pol:{focus:'ind',land:'gar',rule:'open'}}};
/* ── regions: the map grows as you do, and each new one stretches the rivals thinner ── */
export const secOf=w=>isSite(w)?w.sec:SECTORS.findIndex(q=>w.id<q.end);
export const PACE=[1,.75,.6,.5,.42,.36,.32,.28,.25],pace=(o=1)=>PACE[Math.max(0,S.sec-(E(o).sec||0))];
export const nextSector=()=>SECTORS[S.sec+1];
export function openSector(){const q=nextSector();if(!q)return;S.sec++;S.secT[S.sec]=S.t;for(let i=S.w.length;i<q.end;i++)S.w.push(make(WORLDS[i],i));S.newSec=S.sec;S.off=Math.max(S.off,S.t+150);for(let o=S.caps.length;E(o)?.sec<=S.sec;o++)arise(o);people(S.sec);tally()}
/* who holds each belt and moon when its region opens */
function people(sec){for(const s of S.x)if(s.sec===sec&&!s.set){s.set=1;const d=SITES[s.id-1000];s.owner=d.o==='p'?PIR:d.o===null?W(s.of).owner:d.o;s.def=null;defs(s);if(s.owner===PIR)crewNest(s)}}
const crewNest=s=>S.fl.push(fleet(PIR,s.id,{lan:2+Math.min(4,s.sec),...(s.sec?{reg:Math.min(5,s.sec)}:{}),...(s.sec>3?{sov:Math.min(3,s.sec-3)}:{})}));
/* ── what defends a place ── */
export function defs(w){if(w.def)return w.def;const s=Math.max(0,secOf(w)),o=w.owner,cap=o>0&&isCap(w),P=o>0?E(o):null;if(o===0||o===-1)return w.def={sh:0,gn:0,ms:0};
  if(isSite(w))return w.def=o===PIR?{sh:0,gn:Math.min(3,1+(s>>1)),ms:0}:{sh:Math.min(3,s>>1),gn:Math.min(3,1+(s>>1)),ms:s>1?1:0};
  if(o===-2){const p=PROUD[w.id]?1:0;return w.def={sh:Math.min(5,[0,1,1,2,2,3,3,3,4][s]+p),gn:Math.min(5,[1,1,2,2,3,3,3,3,4][s]+p),ms:Math.min(6,[0,1,1,2,2,3,3,3,3][s]+p)}}
  const b=(P.sec?1+(P.sec>>1):0)+(P.fort?1:0);return w.def={sh:Math.min(5,b+(cap?1:0)),gn:Math.min(5,b+(cap?1:0)),ms:Math.min(6,(P.sec?1:0)+(P.fort?2:0)+(cap?1:0))}}
export const defMax=(w,k)=>k==='ms'?Math.min(6,(isSite(w)?2:2+(w.size>=1?1:0))+(isCap(w)?2:0)+(!isSite(w)&&w.pol.focus==='nav'?2:0)):isSite(w)?3:5;
export const defCost=(w,k)=>{const l=defs(w)[k],c=DEF[k].cost[l];return c===undefined?0:Math.round(c*(isSite(w)?.8:1))};
export const canDef=(w,k)=>defs(w)[k]>=defMax(w,k)?'Fully built.':S.ba.some(b=>b.w===w.id)?'Not during a battle.':S.flow<defCost(w,k)?`Needs ${defCost(w,k)} supply.`:'';
export function invest(w,k){if(canDef(w,k))return false;S.flow-=defCost(w,k);w.def[k]++;S.f.def=1;tally();return true}
export const RIGC=RIG;
export const canRig=w=>w.rig>=3?'Fully built.':S.flow<RIG[w.rig]?`Needs ${RIG[w.rig]} supply.`:'';
export function rigUp(w){if(canRig(w))return false;S.flow-=RIG[w.rig];w.rig++;tally();return true}
export const siteYield=s=>BELT[s.rich]*(1+.5*s.rig)*(s.k==='moon'?.6:1)*((s.loot||0)>S.t?.3:1);
/* a power that was here all along: it takes its home world, with a fleet in keeping with how strong you have become */
function arise(o){const P=E(o),lo=SECTORS[P.sec-1].end,free=S.w.filter(w=>w.id>=lo&&w.id<SECTORS[P.sec].end&&w.owner<0&&w.env!==1&&!w.siege&&!S.ba.some(b=>b.w===w.id)),c=free.find(w=>w.id===P.cap)||free.filter(w=>w.owner===-1).sort((a,b)=>b.size-a.size)[0]||free.sort((a,b)=>b.size-a.size)[0];
  S.age[o]=0;S.met[o]=0;S.tech[o]=['regent','facet'];S.prog[o]=0;S.cool[o]=S.t+360;if(!c){S.caps[o]=-1;S.dead[o]=3;return}
  const q=[[110,260],[230,520],[480,1000],[160,420],[240,560],[900,2200],[1200,2900],[520,1200],[1500,3600]],i=o===11?3:P.sec-1+(o===8?1:P.sec>4?1:0),[mn,mx]=o===7?q[3]:o===8?q[4]:o===9?q[5]:o===10?q[6]:o===11?q[4]:o===12?q[7]:o===13?q[8]:q[P.sec-1],b=S.base[o]=Math.round(cl(navyValue()*(P.fort?.75:.4),mn,mx));
  if(P.sec>1)S.tech[o].push('sovereign','arc');if(P.sec>2)S.tech[o].push('meridian');if(P.sec>4)S.tech[o].push('arc2','facet2');
  S.caps[o]=c.id;S.peak[o]=0;const take=(w,k)=>{w.owner=o;w.c=Math.max(w.c,P.cov*k);w.loy=88;w.sc=0;w.env=0;w.join=0;w.def=null;w.pol={focus:P.bias,land:'cit',rule:'open'}};take(c,1);c.st=['yard','bast',...(P.sec>1?['bast']:[]),...(P.fort?['bast']:[])];
  for(const i of(P.worlds||[]).slice(1)){const w=free.find(w=>w.id===i);if(!w)continue;take(w,.6);w.st=P.fort?['bast','bast']:['bast'];S.peak[o]++}
  for(const w of mine(o))defs(w);const f=at(c,0)[0];if(f)home(f);S.fl.push(fleet(o,c.id,muster0(b*.75,o)));if(c.seen)meet(o)}
/* spend b supply on a sensible mix of ships */
function muster0(b,o){const s={},put=(k,n)=>{n=Math.floor(n);if(n>0){s[k]=n;b-=n*SHIPS[k].cost}};if(has(o,'meridian'))put('mer',Math.min(5,b*.42/220));if(has(o,'sovereign'))put('sov',Math.min(6,b*.45/90));if(has(o,'regent'))put('reg',Math.min(9,b*.72/26));put('lan',cl(b/8,2,7));return s}
/* older rivals stay out of a new region at first and hold one world there at most. Its own power stops at three */
const roam=(w,o)=>{const s=secOf(w),native=E(o).sec===s,n=S.w.filter(q=>q.owner>0&&secOf(q)===s&&(native?q.owner===o:E(q.owner).sec!==s)).length;return!s||(native?n<(E(o).hold||3):S.t-S.secT[s]>420&&n<1)};
/* a capital stays sealed while its power still holds more than half of its other worlds */
export function sealed(w){if(!(w.owner>0)||!isCap(w))return 0;const n=mine(w.owner).length-1,p=Math.max(S.peak[w.owner]||0,n);return Math.max(0,n-Math.floor(p/2))}
const rels=()=>EMPIRES.map((_,i)=>EMPIRES.map((_,j)=>i===j?100:i&&j?-5:0));
export function newGame(){
  S={v:1,rule:4,caps:[0,10,13,15],age:[0,0,0,0],base:[0,0,0,0],peak:[0,0,0,0],diff:S?.diff??1,t:0,off:0,cool:[0,0,0,0],plan:null,speed:1,w:WORLDS.slice(0,SECTORS[0].end).map(make),x:SITES.map(makeSite),sec:0,secT:[0],rt:0,flow:36,
    fl:[],nf:1,ns:1,nv:{},cpt:[{i:0,xp:0}],parts:0,rel3:{},ba:[],rel:rels(),war:[],tr:[],pact:[],met:[1,0,0,0],dead:[],tech:EMPIRES.map(()=>[]),prog:EMPIRES.map(()=>0),offer:null,lost:[],
    act:0,stage:'intro',done:[],f:{wins:0},ask:null,ai:0,bonus:{},snd:0,gfx:0,nav:'safe'};
  W(0).st=['yard'];
  for(const[o,c]of[[1,10],[2,13],[3,15]]){W(c).st=['yard','bast'];W(c).pol={focus:E(o).bias,land:'cit',rule:'open'};S.fl.push(fleet(o,c,{lan:3}))}
  people(0);for(const w of S.w)defs(w);S.fl.push(fleet(0,0,{path:1,ark:1}));for(let i=0;i<2;i++)christen('lan',0);tally();return S}
export const load=j=>{const d=typeof j==='string'?JSON.parse(j):j;if(d.v!==1||d.w.length!==SECTORS[d.sec||0]?.end)throw 0;S=d;S.sec??=0;S.secT??=[0];S.rt??=S.t;for(const w of S.w)w.dev??=w.owner===0?.4:0;S.ba=S.ba||[];S.cool=S.cool||[0,0,0,0];S.off=Math.max(S.off||0,S.t+75);
  S.caps??=[0,10,13,15];S.age??=[0,S.rt,S.rt,S.rt];S.base??=[0,0,0,0];S.peak??=[];{const r=rels();for(let i=0;i<r.length;i++)for(let j=0;j<r.length;j++)if(S.rel[i]?.[j]!==undefined)r[i][j]=S.rel[i][j];S.rel=r;while(S.tech.length<EMPIRES.length)S.tech.push([]);while(S.prog.length<EMPIRES.length)S.prog.push(0)}
  if((S.rule||1)<4)convert();else for(let i=S.x.length;i<SITES.length;i++)S.x.push(makeSite(SITES[i],i));
  tally();for(let q=S.caps.length;E(q)?.sec<=S.sec;q++){arise(q);S.late=(S.late||[]).concat(q)}for(let i=0;i<=S.sec;i++)people(i);for(const w of S.w)defs(w);tally();return S};
/* ── from the old rules, where supply became ships without end, to named ships in a few fleets. Nothing is thrown away: what no longer fits is built into the defenses of the empire ── */
function convert(){
  const OC={path:2,ark:4,lan:3,reg:8,halb:14,sov:20,mer:50},OS={yard:4,exch:3,bast:6,obs:3,jump:10,halo:25},had=S.flow??60;let used=0;
  for(const b of S.ba)for(const u of b.u)if(u.o>=0&&OC[u.k]){let f=S.fl.find(f=>f.o===u.o&&f.to<0&&f.at===(S.caps[u.o]??0));if(!f){f={id:S.nf++,o:u.o,at:S.caps[u.o]??0,ships:{},to:-1,k:0};S.fl.push(f)}f.ships[u.k]=(f.ships[u.k]||0)+1}S.ba=[];
  for(const w of S.w)if(w.owner===0)for(const s of w.st)used+=OS[s]||0;const mineAt=[];
  for(const f of S.fl)if(f.o===0){for(const k in f.ships){used+=(OC[k]||0)*f.ships[k];if(k!=='path'&&k!=='ark'){for(let i=0;i<f.ships[k];i++)mineAt.push([k,f.at]);delete f.ships[k]}}f.sh=[];delete f.legs}
  let spare=Math.max(0,had-used);S.rule=4;S.ns=1;S.nv={};S.cpt=[{i:0,xp:0}];S.parts=0;S.rel3={};S.lost=[];S.nav='safe';S.levy=0;S.x=SITES.map(makeSite);S.plan=null;S.siege=null;S.off=S.t+300;S.cool=S.cool.map(()=>S.t+300);
  for(const w of S.w){w.def=null;defs(w);w.inv=0;delete w.siege}for(let i=0;i<=S.sec;i++)people(i);
  for(const o of foes()){S.peak[o]=Math.max(0,mine(o).length-1);const F=S.fl.filter(f=>f.o===o);let room=11;for(const f of F)for(const k of['mer','sov','halb','reg','lan']){if(!f.ships[k])continue;f.ships[k]=Math.min(f.ships[k],{mer:3,sov:4,halb:2,reg:5,lan:4}[k],room);room-=f.ships[k];if(f.ships[k]<=0)delete f.ships[k]}}
  S.fl=S.fl.filter(f=>f.o===0||count(f)>0);for(const f of S.fl){delete f.legs;if(f.to>=0){f.to=-1;f.k=0}}
  econ=EMPIRES.map(()=>({sup:0,free:0,food:0}));S.sold=0;const ord=['mer','sov','halb','reg','lan'];mineAt.sort((a,b)=>ord.indexOf(a[0])-ord.indexOf(b[0]));let kept=0,extra=0;const big={mer:0,sov:0};
  for(const[k,a]of mineAt){const cap={mer:Math.ceil(fleetMax()/2),sov:fleetMax()+1}[k]??99;if((big[k]??0)<cap&&freeFleet(SHIPS[k].pts)>=0){christen(k,W(a)?.owner===0?a:0,1);if(k in big)big[k]++;kept++}else{extra++;spare+=OC[k]*2}}
  /* the rest goes into Monitors, shields and guns, most exposed worlds first */
  const my=mine().sort((a,b)=>Math.min(99,...S.w.filter(w=>w.owner>0).map(w=>dist(w,a)))-Math.min(99,...S.w.filter(w=>w.owner>0).map(w=>dist(w,b))));let mon=0;
  let ups=spare*.4;for(let l=0;l<4;l++)for(const q of Object.values(S.nv))for(const k of['w','a'])if(q[k]===l&&l<Math.min(4,levelCap(k))&&ups>upCost(q,k)){const c=upCost(q,k);ups-=c;spare-=c;q[k]++}
  for(let r=0;r<5;r++)for(const w of my)for(const k of['ms','gn','sh'])if(w.def[k]<Math.min(defMax(w,k),r+1)&&spare>defCost(w,k)+60){spare-=defCost(w,k);w.def[k]++;if(k==='ms')mon++}
  S.flow=Math.round(Math.min(spare,120+my.length*8));S.moved={kept,extra,mon}}

/* ── your navy: every warship is somebody ── */
const fleet=(o,at,ships)=>({id:S.nf++,o,at,ships:{...ships},...(o===0?{sh:[]}:{}),to:-1,k:0});
export const count=f=>Object.values(f.ships).reduce((a,b)=>a+b,0);
const recount=f=>{if(f.o)return f;const{path,ark}=f.ships;f.ships={};if(path)f.ships.path=path;if(ark)f.ships.ark=ark;for(const i of f.sh)f.ships[S.nv[i].k]=(f.ships[S.nv[i].k]||0)+1;return f};
export const fleetMax=()=>1+[1,2,3,5].filter(s=>S.sec>=s).length,fleetSize=()=>4+(has(0,'wing')?1:0)+(has(0,'wing2')?1:0);
export const crew=i=>Object.values(S.nv).filter(s=>s.fl===i),roomIn=i=>fleetSize()-crew(i).reduce((a,s)=>a+SHIPS[s.k].pts,0);
const freeFleet=p=>{for(let i=0;i<fleetMax();i++)if(roomIn(i)>=p)return i;return-1};
export const roomFor=k=>freeFleet(SHIPS[k].pts)>=0;
function christen(k,at_,quiet){const used=new Set(Object.values(S.nv).map(s=>s.n)),free=NAMES.filter(n=>!used.has(n)&&!S.lost.some(l=>l.n===n)),id=S.ns++,s={id,k,n:free.length?pick(free):pick(NAMES)+' '+(id%90+10),hp:1,xp:mine().some(w=>w.tr==='mil')&&!quiet?6:0,w:0,a:0,sp:'',sl:0,rl:0,fl:Math.max(0,freeFleet(SHIPS[k].pts)),kills:0};S.nv[id]=s;const w=W(at_);let f=at(w,0)[0];if(!f){f=fleet(0,at_,{});S.fl.push(f)}f.sh.push(id);recount(f);return s}
export const groupOf=id=>S.fl.find(f=>f.o===0&&f.sh.includes(id));
export const rank=s=>{let r=0;while(r<4&&s.xp>=RANKXP[r+1])r++;return r};
export const capt=i=>{const c=S.cpt[i];if(!c)return null;const[n,t]=CAPTAINS[c.i],lv=1+[2,5,10,18].filter(q=>c.xp>=q).length,v=TRAITS[t].v;return{n,t,lv,v:v[0]+v[1]*(lv-1),i:c.i}};
export function shipStat(s){const q=SHIPS[s.k],r=1+.06*rank(s),c=capt(s.fl),rl=s.rl,sp=k=>s.sp===k?s.sl:0,mu={s:1,m:1,l:1,f:1};
  mu.f*=1+.5*sp('siege');mu.s*=1+.5*sp('flak');if(rl===6)mu.l*=1.5;if(rl===10)mu.f*=1.6;if(c?.t==='siege')mu.f*=1+c.v/100;if(c?.t==='hunter')mu.l*=1+c.v/100;if(c?.t==='screen')mu.s*=1+c.v/100;
  return{atk:q.atk*(1+.22*s.w)*r*(has(0,'arc')?1.25:1)*(has(0,'arc2')?1.3:1)*(rl===1?1.2:1)*(rl===13?1.25:1),hp:q.hp*(1+.22*s.a)*r*(has(0,'facet')?1.25:1)*(has(0,'facet2')?1.3:1)*(rl===3?1.3:1)*(rl===13?1.25:1),mu,
    df:(1-.12*sp('shield'))*(c?.t==='guard'?1-c.v/100:1),mend:.004*sp('crew')+(rl===2?.006:0),aura:.002*sp('crew'),land:q.land+12*sp('troop'),spd:q.spd*(1+.2*sp('drive'))*(rl===7?1.4:1)*(c?.t==='swift'?1+c.v/100:1),haz:Math.max(0,1-sp('drive')/3)*(c?.t==='swift'?.5:1)*(has(0,'pilot')?.5:1),neb:rl===12,flee:rl===11?.4:c?.t==='guard'?2.5:5}}
export const shipPow=s=>{const t=shipStat(s);return Math.sqrt(t.atk*t.hp)*Math.sqrt(s.hp)};
export const invested=s=>{let c=SHIPS[s.k].cost;for(const k of['w','a'])for(let i=0;i<s[k];i++)c+=SHIPS[s.k].cost*TCOST[i];for(let i=0;i<s.sl;i++)c+=SHIPS[s.k].cost*SCOST[i];return Math.round(c)};
export const navyValue=()=>Object.values(S.nv||{}).reduce((a,s)=>a+invested(s),0);
export const levelCap=k=>k==='w'?has(0,'arc2')?5:has(0,'arc')?4:2:has(0,'facet2')?5:has(0,'facet')?4:2;
const navYard=s=>{const g=groupOf(s.id);return g&&g.to<0&&W(g.at).owner===0&&!isSite(W(g.at))&&W(g.at).pol.focus==='nav'?.67:1};
export const upCost=(s,k)=>Math.round(SHIPS[s.k].cost*TCOST[s[k]]*navYard(s)),upParts=(s,k)=>(TPART[s[k]]||0)*SHIPS[s.k].pts,spCost=s=>Math.round(SHIPS[s.k].cost*SCOST[s.sl]*navYard(s)),spParts=s=>SPART[s.sl]*SHIPS[s.k].pts;
/* a yard can machine its own parts, at a price */
export const PARTS=5,PARTC=75;export function buyParts(){if(S.flow<PARTC)return false;S.flow-=PARTC;S.parts+=PARTS;tally();return true}
const docked=s=>{const g=groupOf(s.id);return!g?'It is in a battle.':g.to>=0?'It is under way.':!W(g.at).st.includes('yard')||W(g.at).owner?'It must be at a world with a Shipyard.':''};
export const canUp=(s,k)=>{const l=s[k];if(l>=5)return'As good as it gets.';if(l>=levelCap(k))return`Needs the discovery ${TECH[k==='w'?l>=4?'arc2':'arc':l>=4?'facet2':'facet'][0]}.`;const d=docked(s);if(d)return d;if(S.parts<upParts(s,k))return`Needs ${upParts(s,k)} salvage. Win battles, or buy some under Fleets.`;return S.flow<upCost(s,k)?`Needs ${upCost(s,k)} supply.`:''};
export function upgrade(s,k){if(canUp(s,k))return false;S.flow-=upCost(s,k);S.parts-=upParts(s,k);s[k]++;S.f.up=1;tally();return true}
export const canSpec=(s,k)=>{if(s.sp&&s.sp!==k)return'A ship can have only one specialty.';if(s.sl>=3)return'As good as it gets.';const d=docked(s);if(d)return d;if(S.parts<spParts(s))return`Needs ${spParts(s)} salvage. Win battles, or buy some under Fleets.`;return S.flow<spCost(s)?`Needs ${spCost(s)} supply.`:''};
export function spec(s,k){if(canSpec(s,k))return false;S.flow-=spCost(s);S.parts-=spParts(s);s.sp=k;s.sl++;S.f.up=1;tally();return true}
export const dropSpec=s=>{s.sp='';s.sl=0;tally()};
export function fit(s,o){if(docked(s))return false;if(s.rl)S.rel3[s.rl]=(S.rel3[s.rl]||0)+1;s.rl=0;if(o&&S.rel3[o]>0){S.rel3[o]--;s.rl=o}tally();return true}
export function assign(s,i){if(i===s.fl)return'';if(roomIn(i)<SHIPS[s.k].pts)return'That fleet is full.';s.fl=i;return''}
export function retire(s){const g=groupOf(s.id);if(!g||g.to>=0)return false;if(s.rl)S.rel3[s.rl]=(S.rel3[s.rl]||0)+1;S.flow+=Math.round(invested(s)*.5);delete S.nv[s.id];g.sh=g.sh.filter(i=>i!==s.id);recount(g);if(!count(g))S.fl.splice(S.fl.indexOf(g),1);tally();return true}
export const mendCost=s=>Math.ceil((1-s.hp)*SHIPS[s.k].cost*.35);
export function mend(s){const g=groupOf(s.id);if(!g||g.to>=0||W(g.at).owner||S.flow<mendCost(s))return false;S.flow-=mendCost(s);s.hp=1;tally();return true}
/* captains */
export const captainDue=()=>S.cpt.length<fleetMax();
export function captains(){if(S.cpk)return S.cpk;const L=CAPTAINS.map((_,i)=>i).filter(i=>i&&!S.cpt.some(c=>c.i===i)),o=[];while(o.length<3&&L.length)o.push(L.splice(R()*L.length|0,1)[0]);return S.cpk=o}
export function hire(i){S.cpt.push({i,xp:0});S.cpk=null}

/* ── strength ── */
export const power=(s,o)=>Object.entries(s).reduce((a,[k,n])=>a+n*Math.sqrt(SHIPS[k].atk*SHIPS[k].hp),0)*(o===undefined?1:(has(o,'arc')?1.12:1)*(has(o,'facet')?1.12:1)*(has(o,'arc2')?1.14:1)*(has(o,'facet2')?1.14:1)*vet(o));
export const fp=f=>f.o===0?f.sh.reduce((a,i)=>a+shipPow(S.nv[i]),0):power(f.ships,f.o);
/* how much harder this power's crews fight than anyone else's. It rises with time */
export const vet=o=>o===PIR?1+.12*S.sec:o>0?(E(o).vet||1)*(1+.08*Math.min(5,Math.floor((S.age[o]||0)/700))):o===-2?1:1;
export const BAST={atk:11,hp:190},GUN={atk:4.6,hp:62};
const tough=w=>w.owner===-2?1+.1*Math.max(0,secOf(w)):vet(w.owner);
export const guns=w=>{if(w.owner===-1)return 0;const g=(isSite(w)?1:Math.min(3,1+Math.floor(w.c*w.size*4))+(isCap(w)?1:0))+defs(w).gn,nav=!isSite(w)&&w.pol.focus==='nav',f=w.owner>0&&E(w.owner).fort;return Math.min(12,Math.round(g*(nav?1.5:1)*(f?1.2:1)))};
const gunK=w=>1+.25*defs(w).gn;
/* ships stationed over a Navy world fight harder in its defense */
const NAV=1.5,navy=w=>!w.owner&&!isSite(w)&&w.pol.focus==='nav'?NAV:1;
export const zones=()=>ZONES.filter(z=>z.sec<=S.sec);
export const zpos=z=>z.w?{x:z.x+Math.cos(S.t*.012+z.x)*z.w*.7,z:z.z+Math.sin(S.t*.012+z.x)*z.w*.7}:z;
export const dusty=w=>zones().some(z=>z.k==='neb'&&dist(z,w)<z.r);
export const shieldOf=w=>w.owner===-1||dusty(w)?0:defs(w).sh;
export const bastPow=w=>w.st.filter(s=>s==='bast').length*Math.sqrt(BAST.atk*BAST.hp)*(has(Math.max(0,w.owner),'aegis')&&w.owner>=0?1.4:1)*tough(w);
export const gunPow=w=>guns(w)*Math.sqrt(GUN.atk*GUN.hp)*gunK(w)*tough(w),monPow=w=>w.owner===-1?0:defs(w).ms*Math.sqrt(SHIPS.mon.atk*SHIPS.mon.hp)*tough(w);
export const moonHelp=w=>{const m=moonOf(w);return m&&w.owner!==-1&&m.owner===w.owner?m:null},moonPow=w=>{const m=moonHelp(w);return m?(1+defs(m).gn)*Math.sqrt(GUN.atk*GUN.hp)*gunK(m)*tough(w):0};
export const fixed=w=>(bastPow(w)+gunPow(w)+monPow(w)+moonPow(w))*(1+.24*shieldOf(w));
export const guard=w=>S.fl.filter(f=>f.at===w.id&&f.to<0&&f.o===w.owner).reduce((a,f)=>a+fp(f),0)*navy(w)+(w.owner===-1?0:fixed(w));
export const at=(w,o)=>S.fl.filter(f=>f.at===w.id&&f.to<0&&(o===undefined||f.o===o));
/* do we know what is there? */
export const scouted=w=>w.owner===0||w.owner===-1||(w.spy||-1e9)>S.t-600||at(w,0).length>0||!dusty(w)&&mine().some(q=>q.st.includes('obs')&&dist(q,w)<26);

/* ── economy ── */
export let econ=[];
/* player supply is income: every figure is supply a minute, for as long as the place is held */
export const works=w=>(isCap(w)?1.8:.62)*Math.pow(ORE[ore(w)],.6)*(w.dev||0)*(w.pol.focus==='ind'?2.6:1)*(w.pol.rule==='tax'?1.2:1);
/* City worlds lift the player's other worlds within reach */
export const HUB=25;let lifts={};const setLifts=()=>{lifts={};const my=mine(),C=my.filter(w=>w.pol.focus==='gro');for(const w of my){let n=0;for(const c of C)if(c!==w&&dist(c,w)<=HUB)n++;lifts[w.id]=Math.min(3,n)*.1}};
export const liftOf=w=>lifts[w.id]||0;
export function yields(w,p=w.pol){const t=ty(w),a=w.c*w.size*100,a2=Math.pow(w.c,.62)*w.size*100,o=w.owner,lo=.5+w.loy/200,B=o===0?S.bonus:{},T=o===0&&TRADES[w.tr]||{},m0=o===0,H=m0?1+(lifts[w.id]||0):1,LX=m0?{gar:1,cit:1.25,all:1.4}[p.land]:1,lt=(w.loot||0)>S.t?.5:1;
  return{
    food:H*a*SOIL[soil(w)]*({gar:m0?2.4:1.75,cit:.62,all:.06}[p.land])*(has(o,'farm')?1.25:1)*lo-a*({gar:.3,cit:.75,all:1.8}[p.land])+(w.st.includes('exch')?12:0)+(w.st.includes('halo')?60:0)+(isCap(w)?22:2)+(T.food||0),
    sup:lt*((m0?.042*H*LX:1)*(a2*ORE[ore(w)]*(p.focus==='ind'?(m0?.95:.62):.3)*(p.rule==='tax'?(m0?1.4:1.25):1)*(B.barren&&w.type==='barren'?1.33:1)*(has(o,'forge')?1.25:1)*lo)+(m0?(isCap(w)?6:.6)+(w.st.includes('halo')?6:0)+H*LX*works({...w,pol:p})+(T.sup||0):(isCap(w)?17:3)+(w.st.includes('halo')?60:0))),
    sci:H*LX*a*(t.sci||1)*(p.focus==='sci'?(m0?1.55:1):.22)*(has(o,'ears')?1.4:1)*(B.lume?1.2:1)*lo+(w.st.includes('obs')?9:0)+(T.sci||0)}}
export function tally(){setLifts();const V=navyValue(),bt={};for(const b of S.ba)for(const u of b.u)if(u.o>0&&!u.fix&&u.k!=='mon'&&SHIPS[u.k])(bt[u.o]??={})[u.k]=(bt[u.o][u.k]||0)+1;
  econ=EMPIRES.map((e,o)=>{const q={food:0,sup:0,sci:0,used:0,worlds:0,sites:0,cov:0,pow:0,ships:{...(bt[o]||{})},st:{}};for(const w of mine(o)){const y=yields(w);q.food+=y.food;q.sup+=y.sup;q.sci+=y.sci;q.worlds++;for(const s of w.st)q.st[s]=(q.st[s]||0)+1}
    for(const s of sites(o)){q.sites++;q.sup+=siteYield(s)*(o?1.6:1)}
    if(o===0){for(const s of Object.values(S.nv)){q.ships[s.k]=(q.ships[s.k]||0)+1;q.pow+=shipPow(s)}for(const f of S.fl)if(!f.o)for(const k of['path','ark'])if(f.ships[k])q.ships[k]=(q.ships[k]||0)+f.ships[k];
      for(const p of S.tr)if(p.includes(0)){const d=E(p[0]||p[1]).deal||DEAL;q.food+=d.food||0;q.sup+=d.sup||0;q.sci+=d.sci||0}q.levy=S.levy>S.t?Math.max(6,q.sup*.5)*Math.min(1,(S.levy-S.t)/150):0;q.inc=q.sup+q.levy;q.sup=S.flow;q.free=Math.floor(S.flow);return q}
    for(const f of S.fl)if(f.o===o)for(const k in f.ships)q.ships[k]=(q.ships[k]||0)+f.ships[k];for(const k in q.ships)q.used+=q.ships[k]*SHIPS[k].cost;q.pow=power(q.ships,o);q.n=Object.entries(q.ships).reduce((a,[k,n])=>a+(SHIPS[k].atk?n:0),0);
    const t=S.tr.filter(p=>p.includes(o)).length,age=S.age[o]||0;q.food+=t*10;q.sup=Math.max(((q.sup+t*10)*(1+Math.min(.5,age/4500))+6+age/70)*.75+(S.base[o]||0),V*(E(o).fort?.7:E(o).sec?.38:.3))*diff().sup;q.free=Math.floor(q.sup-q.used);return q});
  const e=econ[0];S.stats={...e,sec:S.sec,seen:S.w.filter(w=>w.seen).length,met:S.met.filter((m,i)=>i&&m).length,capPct:W(0).owner===0?Math.floor(W(0).c*100+.01):0,treaties:S.tr.filter(p=>p.includes(0)).length+S.pact.filter(p=>p.includes(0)).length,f:S.f,tech:S.tech[0].length,
    settled:foes().filter(o=>S.dead[o]||treaty(S.tr,0,o)).length,foes:foes().length}}
const treaty=(L,a,b)=>L.some(p=>p.includes(a)&&p.includes(b));
export const atWar=(a,b)=>a!==b&&(a===PIR||b===PIR)||treaty(S.war,a,b),trades=(a,b)=>treaty(S.tr,a,b),pacted=(a,b)=>treaty(S.pact,a,b);
const drop=(L,a,b)=>{const i=L.findIndex(p=>p.includes(a)&&p.includes(b));if(i>=0)L.splice(i,1)};
export const landCap=w=>({gar:.3,cit:.6,all:1})[w.pol.land];
export function rate(w){ // coverage gained per second
  const e=econ[w.owner];if(!e)return 0;const c=w.c/landCap(w);if(c>=1)return 0;
  return .00019*(isCap(w)?(w.owner?2.7:2.1):1.5)*(w.pol.focus==='gro'?(w.owner?2:3):1)*(isCap(w)?1:.55+.17*soil(w))*(has(w.owner,'vert')?1.35:1)*(.3+w.loy/110)*(e.food<0?.0:w.owner?1:1+Math.min(.6,e.food/900))*(w.owner?pace(w.owner):1)*(1.12-Math.pow(c,3))*(w.owner?1:1.05)}

/* ── getting there. Dust slows a fleet, storms and wreckage hurt it, currents carry it, and nothing passes a black hole ── */
export const gates=()=>mine().filter(w=>w.st.includes('jump'));
export const pt=a=>Array.isArray(a)?{x:a[0],z:a[1]}:W(a);
const segD=(p,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=cl(((p.x-a.x)*dx+(p.z-a.z)*dz)/l,0,1);return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t)};
function walk(A,B,v,q,Z){const L=dist(A,B),n=Math.max(4,Math.min(30,Math.ceil(L/2.5))),dx=(B.x-A.x)/(L||1),dz=(B.z-A.z)/(L||1);let t=0,haz=0;const by=new Set();
  for(let i=0;i<n;i++){const k=(i+.5)/n,p={x:A.x+(B.x-A.x)*k,z:A.z+(B.z-A.z)*k};let m=1;for(const z of Z){if(z.k==='flow'){if(segD(p,z,{x:z.x2,z:z.z2})<4.5){const l=Math.hypot(z.x2-z.x,z.z2-z.z),d=((z.x2-z.x)*dx+(z.z2-z.z)*dz)/l;if(d>.6){m*=2.4;by.add(z.n)}else if(d<-.6)m*=.75}continue}
      const d=dist(p,z.p);if(z.k==='hole'){if(d<z.r)return{t:1e6,haz:9,by};if(d<z.r*1.7)m*=.6;continue}if(d>z.r)continue;by.add(z.n);if(z.k==='neb')m*=q.neb;else if(z.k==='storm'){m*=.85;haz+=L/n*.013}else{m*=.7;haz+=L/n*.008}}
    t+=L/n/(v*m)}return{t,haz,by}}
function course(a,b,v,q,Z,depth){const A=pt(a),B=pt(b),base=walk(A,B,v,q,Z);let best={...base,p:[a,b],c:base.t+base.haz*q.fear};if(!depth)return best;const L=dist(A,B)||1,nx=-(B.z-A.z)/L,nz=(B.x-A.x)/L,via=[];
  for(const z of Z){if(z.k==='flow'){if(L>16&&segD(z,A,B)<34)via.push([[z.x,z.z],[z.x2,z.z2]]);continue}if(segD(z.p,A,B)<z.r*(z.k==='hole'?1.1:1))for(const s of[1,-1]){const r=z.r*(z.k==='hole'?1.5:1.12)+1.5;via.push([[z.p.x+nx*r*s,z.p.z+nz*r*s]])}}
  for(const V of via){const P=[a,...V,b];let t=0,haz=0,p=[a],by=new Set();for(let i=0;i<P.length-1;i++){const q1=course(P[i],P[i+1],v,q,Z,V.length>1?0:depth-1);t+=q1.t;haz+=q1.haz;p.push(...q1.p.slice(1));for(const n of q1.by)by.add(n)}const c=t+haz*q.fear;if(c<best.c-.4)best={t,haz,p,by,c}}return best}
let memo=new Map(),memoT=-1;
export function route(o,from,to,ships,ids,mode=S.nav){if(from===to)return{t:0,haz:0,legs:[],by:[]};const st=(ids||[]).map(i=>shipStat(S.nv[i])),sp=[...Object.keys(ships||{}).filter(k=>ships[k]>0&&(o||k==='path'||k==='ark'||!ids)).map(k=>SHIPS[k].spd),...st.map(s=>s.spd)],v=2.1*Math.min(...(sp.length?sp:[1]))*(has(o,'slip')?1.4:1),neb=st.length&&st.every(s=>s.neb)?1:has(o,'pilot')?.75:.5,fear=o?0:mode==='fast'?25:420;
  const T=Math.floor(S.t);if(T!==memoT){memo.clear();memoT=T}const key=[o,from,to,v.toFixed(3),neb,fear].join();const hit=memo.get(key);if(hit)return hit;
  const Z=zones().map(z=>({...z,p:zpos(z)})),q={neb,fear},done=c=>({t:1+c.t,haz:c.haz,by:[...c.by],legs:lay(c.p,v,q,Z)}),A=W(from),B=W(to);let r=done(course(from,to,v,q,Z,dist(A,B)>70?1:2));
  if(!o){const G=gates();if(G.length>1){const nr=(w,i)=>G.map(g=>[g,g===w?{t:0,haz:0,p:[w.id],by:new Set(),c:0}:i?course(g.id,w.id,v,q,Z,1):course(w.id,g.id,v,q,Z,1)]).sort((a,b)=>a[1].c-b[1].c)[0],[a,x]=nr(A,0),[b,y]=nr(B,1);if(a!==b&&x.c+y.c+3<r.t-1+r.haz*fear)r={t:4+x.t+y.t,haz:x.haz+y.haz,by:[...x.by,...y.by],hop:1,legs:[...lay(x.p,v,q,Z),[a.id,b.id,3,1],...lay(y.p,v,q,Z)]}}}
  memo.set(key,r);return r}
const lay=(p,v,q,Z)=>p.slice(1).map((b,i)=>[p[i],b,walk(pt(p[i]),pt(b),v,q,Z).t,0]).filter(l=>l[2]>0);
export const eta=(f,to,ships=f.ships,ids=f.sh)=>route(f.o,f.at,to,ships,ids).t;
/* where a traveling fleet is: between which two points, how far along, and whether it is mid-jump */
export function leg(f){if(!f.legs?.length)return{a:f.at,b:f.to,k:f.k,hop:0};const D=f.legs.reduce((a,l)=>a+l[2],0);let t=f.k*D;for(const l of f.legs){const[a,b,d,hop]=l;if(t<d||l===f.legs.at(-1))return{a,b,k:Math.min(1,t/d),hop};t-=d}}
function launch(g,to,job){g.to=to;const r=route(g.o,g.at,to,g.ships,g.sh);g.dur=r.t;g.legs=r.legs;g.haz=r.haz;g.k=0;g.job=job;return g}
export function send(f,to,ships,job='',ids){
  ships=ships||{...f.ships};ids=f.o?null:ids??(ships===f.ships?f.sh:Object.keys(ships).some(k=>k!=='path'&&k!=='ark'&&ships[k]>0)?f.sh.filter(i=>ships[S.nv[i].k]>0):[]);if(f.to>=0||f.at===to||S.ba.some(b=>b.w===f.at))return null;const g=fleet(f.o,f.at,{});
  for(const k in ships){if(!f.o&&k!=='path'&&k!=='ark')continue;const n=Math.min(ships[k]||0,f.ships[k]||0);if(n>0){g.ships[k]=n;f.ships[k]-=n;if(!f.ships[k])delete f.ships[k]}}
  if(!f.o){g.sh=ids.filter(i=>f.sh.includes(i));f.sh=f.sh.filter(i=>!g.sh.includes(i));recount(f);recount(g)}
  if(!count(g))return null;S.fl.push(g);if(!count(f))S.fl.splice(S.fl.indexOf(f),1);launch(g,to,job);
  if(g.o&&W(to).owner===0&&atWar(g.o,0)&&power(g.ships))say(g.o===PIR?`Pirates are heading for ${W(to).n}.`:`${E(g.o).n} is sending a fleet to ${W(to).n}.`,to,'bad');return g}
/* send chosen warships from wherever they are */
export function sail(ids,to,job=''){const out=[];for(const f of[...S.fl])if(!f.o&&f.to<0&&f.at!==to){const m=f.sh.filter(i=>ids.includes(i));if(m.length){const g=send(f,to,{},job,m);if(g)out.push(g)}}const T=Math.max(...out.map(g=>g.dur));for(const g of out)g.dur=T;return out} // slower ships set the pace, so everyone arrives together
export const shipCost=(w,k)=>Math.max(1,Math.round(SHIPS[k].cost*(!w.owner&&w.pol.focus==='nav'?.67:1)));
export function canBuild(w,k){const s=SHIPS[k];if(!w.st.includes('yard'))return'Needs a Shipyard in orbit.';if(s.need&&!has(w.owner,s.need))return`Needs the discovery ${TECH[s.need][0]}.`;if(!w.owner&&s.atk&&!roomFor(k))return s.pts>1&&roomFor('lan')?`Takes ${s.pts} places in a fleet, and no fleet has that much room.`:'Your fleets are full. Upgrade the ships you have, or retire one.';if(econ[w.owner].free<shipCost(w,k))return`Needs ${shipCost(w,k)} supply.`;if(S.ba.some(b=>b.w===w.id))return'Not during a battle.';return''}
export function build(w,k){if(canBuild(w,k))return false;if(!w.owner){S.flow-=shipCost(w,k);if(SHIPS[k].atk){const s=christen(k,w.id);tally();return s}}let f=at(w,w.owner)[0];if(!f){f=fleet(w.owner,w.id,{});S.fl.push(f)}f.ships[k]=(f.ships[k]||0)+1;tally();return true}
export const hosts=w=>isSite(w)?[]:isCap(w)?['yard','exch','bast','obs','jump','halo']:[...HOSTS[w.type],...(GATES.includes(w.id)?['jump']:[])];
export function canStation(w,k){const s=STATIONS[k];if(!hosts(w).includes(k)&&!s.cap)return k==='jump'?'Only gate sites can hold a Jump gate.':`A ${ty(w).n.toLowerCase()} can’t hold one.`;if(w.st.includes(k)&&k!=='bast')return'Already in orbit.';if(s.cap&&!isCap(w))return'Only over the capital.';if(k==='halo'&&w.c<.6)return'Needs 60% of the capital built.';if(k!=='halo'&&w.st.filter(q=>q!=='halo').length>=slots(w))return'Every orbit here is taken.';if(econ[w.owner].free<s.cost)return`Needs ${s.cost} supply.`;return''}
export function station(w,k){if(canStation(w,k))return false;w.st.push(k);if(!w.owner)S.flow-=STATIONS[k].cost;if(k==='obs'&&!w.owner)for(const q of places())if(dist(q,w)<26)see(q);tally();return true}
export const scrap=(w,k)=>{const i=w.st.lastIndexOf(k);if(i>=0){w.st.splice(i,1);S.flow+=STATIONS[k].cost*.5}tally()};
/* new worlds wait for orders. A sensible set, if you'd rather not think about it */
export const waiting=()=>mine().filter(w=>w.todo);
export function advice(w){const o=ore(w),d=soil(w),near=S.w.some(q=>q.owner>0&&dist(q,w)<24&&!pacted(0,q.owner)&&!trades(0,q.owner)),hungry=econ[0].food<40,city=!mine().some(q=>q!==w&&q.pol.focus==='gro'&&dist(q,w)<=HUB)&&mine().filter(q=>q!==w&&dist(q,w)<=HUB).length>1;
  return{focus:near&&w.c>.1&&!isCap(w)&&hosts(w).includes('bast')?'nav':ty(w).sci?'sci':city?'gro':o>=3?'ind':d>=4?'gro':'sci',land:d>=4||hungry&&d>=3?'gar':'cit',rule:'open'}}
export function order(w,p){Object.assign(w.pol,p);w.todo=0;S.f.policy=1;if(p.land==='gar'&&w.id)S.f.farm=1;tally()}
export function policy(w,k,v){if(k==='land'&&v==='all'&&!isCap(w))return false;w.pol[k]=v;w.todo=0;if(!w.owner){S.f.policy=1;if(k==='land'&&v==='gar'&&w.id)S.f.farm=1}tally();return true}
export function settle(w,o){const f=at(w,o).find(f=>f.ships.ark);if(!f||w.owner!==-1)return false;f.ships.ark--;if(!f.ships.ark)delete f.ships.ark;if(!count(f))S.fl.splice(S.fl.indexOf(f),1);if(isSite(w)){claim(w,o);if(!o)say(`${w.n} is yours: ${siteYield(w).toFixed(1)} supply a minute.`,w.id,'good');return true}own(w,o,.035,82);if(!o){say(`${w.n} is settled.`,w.id,'good');if(w.pol.land==='gar')S.f.farm=1}return true}
function claim(w,o){w.owner=o;w.inv=0;w.def={sh:0,gn:0,ms:0};w.safe=S.t+120;tally()}
function own(w,o,c,loy){w.owner=o;w.c=Math.max(w.c,c);w.loy=loy;w.inv=0;w.env=0;w.dev=0;w.reb=0;w.tries=0;w.todo=o?0:1;w.pol={focus:o?E(o).bias:'gro',land:'gar',rule:'open'};if(o&&R()<.5)w.pol.land='cit';w.sc=0;const m=moonOf(w);if(m&&(m.owner===-1||m.owner===-2))m.owner=o;if(o>0)S.peak[o]=Math.max(S.peak[o]||0,mine(o).length-1);tally()}
export function see(w){w.spy=S.t;if(w.seen)return;w.seen=1;const m=moonOf(w);if(m)see(m);for(const s of sites())if(!s.seen&&dist(s,w)<11)see(s);if(isSite(w))return;if(w.owner>0)meet(w.owner);if(FINDS[w.id]&&w.owner===-1&&!S.ask)S.ask=w.id}
export function meet(o){if(o===PIR||S.met[o]||S.dead[o])return;S.met[o]=1;S.hello=(S.hello||[]).concat(o)}
export function find(i){const e=FINDS[S.ask]?.a[i]?.[2],w=W(S.ask);S.ask=null;const B=S.bonus;
  if(e==='sup15')S.flow+=20;if(e==='sci')S.prog[0]+=need(0)*.8;if(e==='barren')B.barren=1;if(e==='lume')B.lume=1;if(e==='kind')for(const o of foes())S.rel[0][o]=S.rel[o][0]=cl(S.rel[0][o]+15,-100,100);
  if(e==='lan2'){if(freeFleet(2)>=0){christen('lan',0);christen('lan',0)}else S.flow+=20}if(e==='loyal')for(const q of mine())q.sc=0,q.loy=Math.min(100,q.loy+20);
  if(e==='colony'&&w.owner===-1)own(w,0,.035,90);tally()}
/* ── diplomacy ── */
export const dealText=o=>{const d=E(o).deal||DEAL,L=[];if(d.food)L.push(`${d.food} food`);if(d.sci)L.push(`${d.sci} science`);if(d.sup)L.push(`${d.sup} supply a minute`);return L.length>1?L.slice(0,-1).join(', ')+' and '+L.at(-1):L[0]};
export function war(a,b){if(a===PIR||b===PIR||atWar(a,b)||a===b)return;S.war.push([a,b]);drop(S.tr,a,b);drop(S.pact,a,b);S.rel[a][b]=S.rel[b][a]=Math.min(S.rel[a][b],-50);if(!a||!b){const o=a||b;meet(o);say(a?`${E(a).n} has declared war on you.`:`You are at war with ${E(o).n}.`,capOf(o),'bad')}tally()}
export function peace(a,b){drop(S.war,a,b);S.rel[a][b]=S.rel[b][a]=Math.max(S.rel[a][b],-15);S.calm=S.calm||{};S.calm[a+'-'+b]=S.calm[b+'-'+a]=S.t+240;if(!a||!b)say(`Peace with ${E(a||b).n}.`,-1,'good');
  for(const f of S.fl)if((f.o===a||f.o===b)&&f.to>=0&&W(f.to).owner===(f.o===a?b:a)&&fp(f)){f.ret=1}
  for(const f of [...S.fl])if((f.o===a||f.o===b)&&f.to<0&&W(f.at).owner===(f.o===a?b:a))home(f);if(S.lg&&!S.lg.m.some(o=>atWar(0,o)))S.lg=null;tally()}
export function sign(k,o){const L=k==='tr'?S.tr:S.pact;if(!treaty(L,0,o))L.push([0,o]);S.rel[0][o]=S.rel[o][0]=cl(S.rel[0][o]+12,-100,100);say(k==='tr'?`Trade opens with ${E(o).n}: ${dealText(o)}.`:`${E(o).n} will not attack you while the pact holds.`,-1,'good');tally()}
export function odds(k,o){ // would they agree?
  const r=S.rel[0][o],m=Math.min(3,econ[0].pow/(econ[o].pow+8));if(S.lg?.m.includes(o)&&k!=='peace')return'They have joined a league against you.';if(k==='tr')return atWar(0,o)?'You are at war.':r+m*8>=8?'':'They don’t trust you enough yet.';if(k==='pact')return atWar(0,o)?'You are at war.':r+m*12>=16?'':'They don’t trust you enough yet.';
  if(k==='peace')return m>.8||S.f['hit'+o]?'':'They think they’re winning.';return''}
export const GIFT=20;
export function gift(o){if(S.flow<GIFT)return false;S.flow-=GIFT;S.rel[0][o]=S.rel[o][0]=cl(S.rel[0][o]+18,-100,100);tally();return true}
const wants=(k,w)=>k==='sci'?S.tech[0].length>=8:k==='sci2'?S.tech[0].length>=14:k==='mer'?(econ[0].ships.mer||0)>0:k==='war'?!S.war.some(p=>p.includes(0)):k==='gate'?gates().some(g=>secOf(g)===secOf(w)):k==='trty'?S.tr.filter(p=>p.includes(0)).length>2:k==='halo'?W(0).owner===0&&W(0).st.includes('halo'):true;
export const proud=w=>w.owner===-2&&!w.reb&&PROUD[w.id];
/* how likely a free world is to say yes, and the reasons worth showing */
export function envoyOdds(w){const my=mine(),lo=my.reduce((a,q)=>a+q.loy,0)/my.length,L=[];let p=.62;const add=(v,t)=>{if(Math.abs(v)<.025)return;p+=v;L.push([v,t])};
  const pr=PROUD[w.id];if(pr&&!w.reb){const ok=wants(pr,w);return{p:cl((ok?.62:.05)+(w.tries||0)*(ok?.1:.01),.03,.9),why:[],proud:pr,ok}}
  add(secOf(w)?0:.2,'They know you well');add(has(0,'voice')?.15:0,'Your envoy college');add(cl((lo-70)/100,-.2,.1),lo>70?'Your worlds speak well of you':'Your worlds are unhappy');add(Math.min(.45,(w.tries||0)*.15),'They’ve heard you out before');
  add(-Math.max(0,w.c*w.size-.12)*.6,'A big city with little to gain');add(-Math.min(.25,(S.f.force||0)*.05),'You’ve taken free worlds by force');add(w.reb?-.15:0,'They only just left');
  return{p:cl(p,.2,.95),why:L.sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]))}}
export const envoyMax=()=>has(0,'voice')?3:2;
export const envoyOk=w=>w.owner!==-2?'':w.env!==1&&(w.wait||0)>S.t?`${w.n} won’t receive envoys for another ${Math.ceil(w.wait-S.t)} seconds.`:w.env!==1&&S.w.filter(q=>q.env===1).length>=envoyMax()?`All ${envoyMax()} of your envoys are busy. They’ll be free once a world joins.`:mine().some(q=>q.st.includes('exch')&&dist(q,w)<30)||mine().some(q=>q.st.includes('exch'))&&gates().some(g=>dist(g,w)<34)?'':(n=>n&&dist(n,w)<30?`Build an Exchange over ${n.n} first. Envoys leave from there.`:'Too far for envoys. Hold a world closer to it first.')(mine().filter(q=>!canStation(q,'exch')||dist(q,w)<30&&hosts(q).includes('exch')).sort((a,b)=>dist(a,w)-dist(b,w))[0]);
/* the nearest safe harbor. Damaged ships look for a Shipyard */
const harbor=(o,from,yard)=>holds(o).filter(w=>w.id!==from.id&&!S.ba.some(b=>b.w===w.id)).sort((a,b)=>dist(a,from)-(yard&&a.st.includes('yard')?14:0)+(isSite(a)?6:0)-dist(b,from)+(yard&&b.st.includes('yard')?14:0)-(isSite(b)?6:0))[0];
function home(f){const h=harbor(f.o,W(f.at),!f.o);if(h)send(f,h.id);else if(f.o)S.fl.splice(S.fl.indexOf(f),1)}

/* ── battles ── */
const hostile=(o,w)=>w.owner===-2?false:w.owner>=0&&w.owner!==o&&atWar(o,w.owner);
const FIX={bast:1,gun:1,shl:1};export const clsOf=k=>FIX[k]?'f':SHIPS[k].cls;
const arena=(w,o,job)=>({w:w.id,u:[],t:0,o:[o,w.owner],boost:[0,0],guard:[0,0],n:0,job,kd:[],q0:[0,0]});
function hold(b,w){for(const f of at(w,w.owner))units(b,f,1);if(w.owner===-1)return;const o=w.owner,V=tough(w),d=defs(w),sh=shieldOf(w);
  w.st.filter(s=>s==='bast').forEach((_,i)=>unit(b,1,'bast',o,i,{V:V*(o>=0&&has(o,'aegis')?1.4:1)}));for(let i=0;i<guns(w);i++)unit(b,1,'gun',o,i,{V:V*gunK(w)});const m=moonHelp(w);if(m)for(let i=0;i<1+defs(m).gn;i++)unit(b,1,'gun',o,i,{V:V*gunK(m),moon:1});
  for(let i=0;i<d.ms;i++)unit(b,1,'mon',o,i,{V});if(sh)unit(b,1,'shl',o,0,{hp:DEF.sh.hp[sh]*V})}
function units(b,f,s){const w=W(b.w),m=s&&f.o===w.owner?navy(w):1;if(!f.o)for(const i of f.sh)unit(b,s,S.nv[i].k,0,i,{ship:S.nv[i],m});for(const k in f.ships)if(f.o||k==='path'||k==='ark')for(let i=0;i<f.ships[k];i++)unit(b,s,k,f.o,i,{V:vet(f.o),m})}
function unit(b,s,k,o,i,{V=1,m=1,ship,hp,moon}={}){const q=k==='bast'?BAST:k==='gun'?GUN:k==='shl'?{atk:0,hp}:SHIPS[k],d=s?1:-1,fix=FIX[k],M2=Math.sqrt(m);let atk=q.atk*V*M2,mx=k==='shl'?hp:q.hp*V*M2;const u={i:b.n++,s,k,o,fix:fix?1:0,vx:0,vy:0,vz:0,cd:R()*1.4,ph:R()*6.3};
  if(ship){const t=shipStat(ship);atk=t.atk*M2;mx=t.hp*M2;Object.assign(u,{sid:ship.id,mu:t.mu,df:t.df,mend:t.mend,aura:t.aura,fl:t.flee,rl:ship.rl,hp:mx*ship.hp});if(ship.rl===5)u.cd=0;if(ship.rl===9)u.wall=120}else if(!fix&&o>0){atk*=(has(o,'arc')?1.25:1)*(has(o,'arc2')?1.3:1);mx*=(has(o,'facet')?1.25:1)*(has(o,'facet2')?1.3:1)}
  u.atk=atk;u.mx=mx;u.hp??=mx;b.q0[s]+=atk?mx:0;
  Object.assign(u,k==='bast'?{x:d*6.5,y:(R()-.5)*3,z:(i-1)*5.5}:k==='gun'?moon?{x:d*12,y:4+(i%2)*1.2,z:(i-2)*2.4}:{x:d*(8.5+(i%2)*2),y:-1.5+(i%3)*1.4,z:(i-2.5)*3.2}:k==='shl'?{x:d*9,y:0,z:0}:k==='mon'?{x:d*(5+R()),y:(R()-.5)*2,z:(i-1.5)*3.4}:{x:d*(13+R()*4),y:(R()-.5)*5,z:(R()-.5)*12});b.u.push(u);return u}
function startBattle(w,att){
  let b=S.ba.find(b=>b.w===w.id);if(!b){b=arena(w,att.o,att.job);S.ba.push(b);hold(b,w);for(const f of at(w,w.owner))S.fl.splice(S.fl.indexOf(f),1)}
  units(b,att,b.o[0]===att.o?0:1);S.fl.splice(S.fl.indexOf(att),1);b.me=b.o[0]===0?0:b.o[1]===0?1:-1;if(b.me>=0)say(att.o?`${w.n} is under attack.`:`Battle over ${w.n}.`,w.id,'battle');return b}
/* one step of a fight. Returns the winning side, or -1. dry: only a rehearsal, so nothing outside b may change */
function fight(b,dt,dry){b.t+=dt;const live=[[],[]],arm=[[],[]];let shl=null;for(const u of b.u){live[u.s].push(u);if(u.atk)arm[u.s].push(u);if(u.k==='shl')shl=u}
  for(let s=0;s<2;s++){b.boost[s]=Math.max(0,b.boost[s]-dt);b.guard[s]=Math.max(0,b.guard[s]-dt);const au=live[s].reduce((a,u)=>a+(u.aura||0),0);if(au)for(const u of live[s])if(!u.fix)u.hp=Math.min(u.mx,u.hp+u.mx*au*dt)}
  for(const u of b.u){if(u.mend)u.hp=Math.min(u.mx,u.hp+u.mx*u.mend*dt);const foe=arm[1-u.s].length?arm[1-u.s]:live[1-u.s];
    if(u.flee){u.flee-=dt;u.vx+=((u.s?1:-1)*7-u.vx)*dt*1.6;u.vy*=1-dt;u.vz*=1-dt*.5;u.x+=u.vx*dt;u.z+=u.vz*dt;continue}
    if(!foe.length)continue;let g=foe.find(q=>q.i===u.tg)||(shl&&u.tg===shl.i?shl:null);
    if(!g){const sg=u.k==='halb'||u.mu?.f>1.4;if(sg&&!u.s&&shl)g=shl;else{const M3=VS[u.k],best=foe.filter(q=>M3?.[clsOf(q.k)]>=1.2),fx=sg&&!u.s?foe.filter(q=>q.fix):R()<.7?best:foe;g=pick(fx.length?fx:foe)}u.tg=g.i}
    if(!u.fix&&!dry){const K=u.k,big=K==='mer'?10:K==='sov'?8:K==='lan'?3.4:5.6,a=b.t*(K==='lan'?.9:.35)*(u.i%2?1:-1)+u.ph,sf=u.atk?0:u.s?9:-9,tx=K==='mon'?5+Math.sin(a*.6)*1.4:u.atk?g.x+Math.cos(a)*big-(u.s?-1:1)*big*.6:sf*1.7,ty=u.atk&&K!=='mon'?g.y+Math.sin(a*1.3)*big*.35:0,tz=K==='mon'?u.z+Math.cos(a)*1.2:u.atk?g.z+Math.sin(a)*big:u.z,m=K==='lan'?2.4:K==='reg'||K==='halb'?1.1:K==='mer'?.4:.6;
      u.vx+=((tx-u.x)*m-u.vx*1.5)*dt;u.vy+=((ty-u.y)*m-u.vy*1.5)*dt;u.vz+=((tz-u.z)*m-u.vz*1.5)*dt;const v=Math.hypot(u.vx,u.vy,u.vz),mv=K==='lan'?6:K==='reg'||K==='halb'?3:K==='mer'?1.1:K==='mon'?.8:1.7;if(v>mv){u.vx*=mv/v;u.vy*=mv/v;u.vz*=mv/v}u.x+=u.vx*dt;u.y+=u.vy*dt;u.z+=u.vz*dt}
    if(!u.fix&&!dry&&b.u.length<70)for(const q of b.u)if(q!==u&&!q.fix){const dx=u.x-q.x,dy=u.y-q.y,dz=u.z-q.z,R1=(clsOf(u.k)==='l'?2.6:clsOf(u.k)==='m'?1.6:.9)+(clsOf(q.k)==='l'?2.6:clsOf(q.k)==='m'?1.6:.9),d=dx*dx+dy*dy+dz*dz;if(d<R1*R1&&d>1e-4){const l=Math.sqrt(d),f=(R1-l)*2.2*dt/l;u.vx+=dx*f;u.vy+=dy*f*.6;u.vz+=dz*f}}
    u.cd-=dt;if(u.atk&&u.cd<=0&&b.t>1.6&&(dry||Math.hypot(g.x-u.x,g.z-u.z)<14||b.t>5)){u.cd+=(u.k==='mer'?.42:u.k==='sov'?.55:u.k==='bast'?.9:1.1)*(.8+R()*.4);if(u.cd<0)u.cd=0;const c=clsOf(g.k);
      let n=u.atk*(u.rl===5?1.2:.75+R()*.5)*(b.boost[u.s]?1.7:1)*(b.guard[g.s]?.45:1)*(u.k==='sov'?.6:u.k==='mer'?.5:1)*(VS[u.k]?.[c]??1)*(u.mu?.[c]??1)*(g.df??1)*(g.rl===4&&clsOf(u.k)==='s'?.6:1)*(shl&&g.s&&(g.fix||g.k==='mon')&&g!==shl?.35:1)*.40;
      if(g.wall>0){const q=Math.min(g.wall,n);g.wall-=q;n-=q}g.hp-=n;if(!dry)fx.push({w:b.w,k:'shot',a:u.i,b:g.i,s:u.s,o:u.o,big:u.k!=='lan'&&u.k!=='gun',c:u.k,sh:g.k==='shl'||shl&&g.s&&g.fix?1:0});
      if(g.hp<=0&&!g.dead){g.dead=1;if(g===shl)shl=null;if(!dry){fx.push({w:b.w,k:'boom',x:g.x,y:g.y,z:g.z,r:g.k==='shl'?7:g.k==='mer'?6:g.k==='sov'?4:g.k==='lan'||g.k==='gun'?1.2:2.4});b.kd.push({k:g.k,o:g.o,s:g.s});if(u.sid&&S.nv[u.sid]){const q=S.nv[u.sid];q.xp+={s:1,m:2,l:4,f:1}[c];q.kills++}if(g.sid)sink(g.sid,b.w)}}}
    if(u.sid&&S.auto&&!u.flee&&u.hp<u.mx*.28)u.flee=u.fl}
  const out=b.u.filter(u=>u.flee!==undefined&&u.flee<=0&&u.hp>0);b.u=b.u.filter(u=>u.hp>0&&!(u.flee<=0));if(dry)b.fled=(b.fled||0)+out.length;else if(out.length)slip(b,out);
  if(!dry&&b.o[0]>0&&b.t>8&&!b.run){const h=s=>b.u.reduce((a,u)=>a+(u.s===s&&u.atk?u.hp:0),0);if(h(0)<b.q0[0]*.3&&h(1)>b.q0[1]*.5){b.run=1;for(const u of b.u)if(!u.s)u.flee=4}}
  let A=0,D=0;for(const u of b.u)if(u.atk&&!(u.flee!==undefined))u.s?D++:A++;let af=0,df=0;for(const u of b.u)if(u.flee!==undefined&&u.atk)u.s?df++:af++;return D+df===0?0:A+af===0?1:-1}
function sink(id,w){const s=S.nv[id];if(!s)return;delete S.nv[id];S.lost.push({n:s.n,k:s.k,w,t:S.t});if(S.lost.length>40)S.lost.shift();say(`The ${s.n} is lost over ${W(w).n}.`,w,'bad')}
/* ships that got clear make for the nearest harbor */
function slip(b,L){const by={};for(const u of L){if(u.sid&&S.nv[u.sid])S.nv[u.sid].hp=cl(u.hp/u.mx,.03,1);(by[u.o]??=[]).push(u)}for(const o in by){const g=fleet(+o,b.w,{});for(const u of by[o])if(u.sid)g.sh.push(u.sid);else g.ships[u.k]=(g.ships[u.k]||0)+1;recount(g);const h=harbor(+o,W(b.w),1);S.fl.push(g);if(!h){if(+o)S.fl.splice(S.fl.indexOf(g),1);continue}launch(g,h.id,'limp');const m=S.fl.find(f=>f!==g&&f.o===g.o&&f.job==='limp'&&f.at===g.at&&f.to===g.to&&f.k<.25);if(m){if(!g.o)m.sh.push(...g.sh);for(const k in g.ships)if(g.o||k==='path'||k==='ark')m.ships[k]=(m.ships[k]||0)+g.ships[k];recount(m);S.fl.splice(S.fl.indexOf(g),1)}}}
export const pull=(b,sid)=>{const u=b.u.find(u=>u.sid===sid);if(u&&u.flee===undefined){u.flee=u.fl;return true}return false};
export const retreat=b=>{let n=0;for(const u of b.u)if(u.o===0&&!u.fix&&u.k!=='mon'&&u.flee===undefined){u.flee=u.fl??3;n++}return n};
export const canFlee=b=>!!harbor(0,W(b.w));
/* rehearse the fight a few times and report how it tends to go */
export function forecast(w,ids,n=7,haz=0){const b0=arena(w,0,'take');hold(b0,w);for(const i of ids){const s=S.nv[i];if(s){const u=unit(b0,0,s.k,0,i,{ship:s});if(haz)u.hp=Math.max(u.mx*.06,u.hp-u.mx*haz)}}const mine0=ids.length;let win=0,lost=0,hp=0;const L={};for(let r=0;r<n;r++){const b={...b0,boost:[0,0],guard:[0,0],u:b0.u.map(u=>({...u,cd:R()*1.4,tg:undefined}))};let e=-1,k=0;while(e<0&&k++<900)e=fight(b,.25,1);if(e===0)win++;const left=new Set(b.u.filter(u=>u.sid).map(u=>u.sid));for(const i of ids)if(!left.has(i)){L[i]=(L[i]||0)+1;lost++}for(const u of b.u)if(u.sid)hp+=u.hp/u.mx}
  return{win:win/n,lost:lost/n,hp:hp/n/Math.max(1,mine0),risk:L,n}}
function finishBattle(b,win){const w=W(b.w);S.ba.splice(S.ba.indexOf(b),1);
  for(const s of[0,1]){const by={};for(const u of b.u)if(u.s===s&&!u.fix&&u.k!=='mon'&&u.o>=0){if(u.sid){if(S.nv[u.sid]){const q=S.nv[u.sid];q.hp=cl(u.hp/u.mx,.03,1);q.xp+=win===s?2:1;(by[u.o]??={sh:[],c:{}}).sh.push(u.sid)}}else{const t=(by[u.o]??={sh:[],c:{}}).c;t[u.k]=(t[u.k]||0)+1}}
    for(const o in by){const f=fleet(+o,b.w,by[o].c);if(!+o){f.sh=by[o].sh;recount(f)}f.job=b.job;S.fl.push(f);if(win!==s)home(f)}}
  const bl=b.u.filter(u=>u.k==='bast').length;w.st=w.st.filter(s=>s!=='bast').concat(Array(bl).fill('bast'));if(w.def)w.def.ms=b.u.filter(u=>u.k==='mon').length;
  const me=b.me;if(me>=0){const won=me===win;if(won){S.f.wins++;for(const i of new Set(b.u.filter(u=>u.sid).map(u=>S.nv[u.sid]?.fl)))if(S.cpt[i])S.cpt[i].xp++;salvage(b,1-me)}if(won&&b.o[1-me]>0)S.f['hit'+b.o[1-me]]=1;if(won||b.o[0]!==PIR)say(won?`Victory over ${w.n}.${b.won?` Salvage: ${b.won}.`:''}`:`Defeat over ${w.n}.`,b.w,won?'good':'bad')}
  if(b.o[0]===PIR&&win===0&&w.owner===0)loot(w);if(win===0&&w.owner===-2)w.siege=b.o[0];tally()}
/* salvage: parts from every wreck, and now and then something only that power knows how to make */
function salvage(b,s){let p=0;const V={lan:.6,reg:1.4,halb:1.8,sov:4,mer:9,mon:1,bast:1.6,gun:.2,shl:1};let k=1;for(const u of b.u)if(u.sid){const q=S.nv[u.sid];if(q?.rl===14)k=Math.max(k,1.5)}for(let i=0;i<S.cpt.length;i++){const c=capt(i);if(c?.t==='picker'&&b.u.some(u=>u.sid&&S.nv[u.sid]?.fl===i))k*=1+c.v/100}
  for(const d of b.kd)if(d.s===s)p+=V[d.k]||0;p=Math.round(p*k);if(p){S.parts+=p;b.won=`${p} part${p>1?'s':''}`}
  for(const d of b.kd)if(d.s===s&&d.o>0&&RELIC[d.o]&&R()<({mer:.45,sov:.16,reg:.03}[d.k]||0)*(d.o===PIR?1.6:1)){relic(d.o);break}}
function relic(o){S.rel3[o]=(S.rel3[o]||0)+1;S.found=(S.found||[]).concat(o)}
function loot(w){const n=Math.min(60,Math.round(S.flow*.12));S.flow-=n;w.loot=S.t+120;say(`Pirates have raided ${w.n}${n?` and taken ${n} supply`:''}. It makes less for two minutes.`,w.id,'bad')}
function conquer(w,o){const old=w.owner,reb=w.reb;for(const f of at(w,o))f.job='';if(isSite(w)){const d=defs(w);w.owner=o;w.inv=0;w.def={sh:Math.max(0,d.sh-1),gn:Math.max(0,d.gn-1),ms:0};w.rig=Math.max(0,w.rig-1);w.safe=S.t+150;delete w.siege;if(!o){say(old===PIR?`The nest at ${w.n} is cleared, and ${w.k==='moon'?'the moon':'the belt'} is yours.`:`${w.n} is yours.`,w.id,'good');if(old===PIR){S.f.nest=(S.f.nest||0)+1;S.parts+=4+2*w.sec;if(R()<.35)relic(PIR)}}else if(!old){say(o===PIR?`Pirates have taken ${w.n}.`:`${w.n} has fallen to ${E(o).n}.`,w.id,'bad');S.off=S.t+diff().rest}tally();return}
  const d=defs(w);own(w,o,.02,o&&w.id!==capOf(o)?45:30);w.c*=.92;w.loy=has(o,'hearth')?68:52;w.fresh=1;w.dev=.2;w.unrest=0;w.safe=S.t+180;w.join=0;w.def={sh:Math.max(0,d.sh-1),gn:Math.max(0,d.gn-1),ms:0};S.cool[o]=S.t+diff().rest;if(old>=0)S.cool[old]=Math.max(S.cool[old]||0,S.t+90);if(!old){S.off=S.t+diff().rest*1.5;S.levy=S.t+240;S.flow+=20;S.plan=null;S.sue={o,t:S.t+25}}if(w.id===capOf(o))w.loy=80;delete w.siege;
  if(!o){S.f.taken=(S.f.taken||0)+(old>0?1:0);if(old===-2&&!reb&&PROUD[w.id])S.f.proud=(S.f.proud||0)+1;if(old===-2&&!reb){S.f.indep=(S.f.indep||0)+1;S.f.force=(S.f.force||0)+1}if(old>0&&RELIC[old]&&R()<(w.id===capOf(old)?1:.3))relic(old);say(`${w.n} is yours. Rivals will not contest it for 3 minutes.`,w.id,'good');for(const e of foes())if(e!==old)S.rel[0][e]=S.rel[e][0]=cl(S.rel[0][e]-(old===-2?10:5),-100,100)}else if(!old)say(`${w.n} has fallen to ${E(o).n}. The empire rallies: 20 supply at once, and more each minute for a while.`,w.id,'bad');else if(w.seen)say(`${E(o).n} has taken ${w.n}.`,w.id);
  if(old>0&&!mine(old).length){S.dead[old]=1;S.fl=S.fl.filter(f=>f.o!==old);for(const s of sites(old))s.owner=o;for(const L of[S.war,S.tr,S.pact])for(let i=L.length;i--;)if(L[i].includes(old))L.splice(i,1);say(`${E(old).n} is no more. Its last outposts have surrendered.`,w.id,'good')}tally()}

/* ── discoveries ── */
export const need=o=>{const n=S.tech[o].length;return 70*Math.pow(1.33,Math.min(n,9))*Math.pow(1.17,Math.max(0,n-9))};
const NOAI=['wing','wing2','pilot','dock'];
export function choices(){if(S.pick)return S.pick;const c=Object.keys(TECH).filter(k=>!has(0,k)&&(!TECH[k][2]||has(0,TECH[k][2])));if(!c.length)return[];const out=[],n=S.tech[0].length,must=k=>{if(c.includes(k)&&!out.includes(k)&&out.length<2)out.push(k)};if(n)must('regent');if(n>2)must('wing');if(n>3)must('halberd');if(n>4)must('sovereign');if(n>7)must('wing2');if(S.sec>1)must('meridian');while(out.length<Math.min(3,c.length)){const k=pick(c);if(!out.includes(k))out.push(k)}return S.pick=out}
export function learn(k){S.tech[0].push(k);S.pick=null;S.ready=0;if(k==='voice')for(const o of foes())S.rel[0][o]=S.rel[o][0]=cl(S.rel[0][o]+20,-100,100);tally()}

/* ── rivals ── */
/* what the player leans on, so rivals can build against it */
const lean=()=>{const n={s:0,m:0,l:0};for(const s of Object.values(S.nv))n[SHIPS[s.k].cls]+=SHIPS[s.k].cost;return n.l>n.m*1.4?'l':n.m>=n.s?'m':'s'};
const limit=o=>Math.min(24,5+2*Math.min(5,mine(o).length)+(E(o).fort?6:0)+(E(o).sec?2:0));
function think(o){
  if(S.dead[o])return;const e=econ[o],P=E(o),ws=mine(o),cap=W(capOf(o))?.owner===o?W(capOf(o)):ws[0];if(!cap)return;
  if(!cap.st.includes('yard')&&cap.st.length<slots(cap))cap.st.push('yard');
  for(const w of ws){w.pol.land=e.food<8?'gar':w===cap?'cit':w.pol.land;if(w!==cap&&e.free<10)w.pol.focus='ind';else if(w===cap)w.pol.focus=e.free<4?'ind':P.bias}
  if(e.food>30&&cap.c>.55)cap.pol.land='cit';
  const yards=ws.filter(w=>w.st.includes('yard')),y=yards[0],busy=S.fl.filter(f=>f.o===o&&f.to>=0),war0=S.war.some(p=>p.includes(o)),big=S.t>300;
  const grab=S.w.filter(w=>w.owner===-1&&roam(w,o)).map(w=>[w,Math.min(...ws.map(q=>dist(q,w)))]).filter(q=>q[1]<30).sort((a,b)=>a[1]-b[1])[0];
  const arks=S.fl.filter(f=>f.o===o&&f.ships.ark),slowly=S.age[o]>150+ws.length*170;
  if(y&&grab&&slowly&&!arks.length&&ws.length<6&&!war0)build(y,'ark');
  for(const f of arks)if(f.to<0){if(W(f.at).owner===-1&&!isSite(W(f.at)))settle(W(f.at),o);else if(grab)send(f,grab[0].id,{ark:1},'settle')}
  if(R()<.10){const s=sites(-1).find(s=>ws.some(w=>dist(w,s)<20)&&(secOf(s)===0||P.sec===secOf(s)));if(s){claim(s,o);if(s.seen)say(`${P.n} has claimed ${s.n}.`,s.id)}}
  if(R()<.13*pace(o)){const L=[...ws,...sites(o)],w=pick(L),d=defs(w),k=pick(['sh','gn','ms']),mx=Math.min(defMax(w,k),1+Math.floor(S.age[o]/900)+(P.fort?2:0)+(P.sec?1+(P.sec>>2):0)+(isCap(w)?1:0));if(d[k]<mx)d[k]++}
  if(y&&(e.n||0)<limit(o)){const c=lean(),t=k=>has(o,SHIPS[k].need||'')||!SHIPS[k].need,go=k=>t(k)&&e.free>=SHIPS[k].cost&&build(y,k);if(!((e.ships.mer||0)<(P.fort?4:2)&&c!=='s'&&go('mer'))&&!((e.ships.sov||0)<5&&(c==='m'||R()<.3)&&go('sov'))){if(has(0,'halberd')&&Object.values(S.nv).filter(s=>s.k==='halb').length>1&&(e.ships.lan||0)<5)go('lan');else if(!(R()<.8&&go('reg'))&&e.free<26+8)go('lan')}}
  if(R()<.06){const w=pick(ws);if(w.st.length<slots(w)&&e.sup>90)w.st.push(w.st.filter(s=>s==='bast').length<(isCap(w)?2:1)?'bast':'exch')}
  const idle=S.fl.filter(f=>f.o===o&&f.to<0&&power(f.ships)&&!S.ba.some(b=>b.w===f.at)&&W(f.at).owner===o),main=idle.sort((a,b)=>power(b.ships)-power(a.ships))[0];
  for(const f of idle)if(f!==main&&f.at!==main.at&&R()<.4)send(f,main.at);
  const threat=holds(o).find(w=>S.ba.some(b=>b.w===w.id)||S.fl.some(f=>f.to===w.id&&atWar(f.o,o)&&fp(f)));
  if(threat&&main&&main.at!==threat.id&&dist(W(main.at),threat)<26&&!isSite(threat)){send(main,threat.id);return}
  if(!main||busy.some(f=>power(f.ships))||S.plan?.o===o||S.cool[o]>S.t||R()>.3*P.agg)return;const mp=power(main.ships,o),lg=S.lg?.m.includes(o),need=diff().odds/Math.sqrt(P.agg)*(lg?.85:1);
  const calm=q=>((S.calm||{})[o+'-'+q]||0)>S.t;let best=null,bs=0;
  for(const w of places()){const q=w.owner,site=isSite(w);if(q===o||q===-1||q===PIR||(w.safe||0)>S.t||site&&q===-2)continue;const d=Math.min(...ws.map(a=>dist(a,w)));if(d>(lg?40:27))continue;if(q>=0&&(pacted(o,q)||trades(o,q)||calm(q)))continue;
    if(q===0){if(isCap(w)||S.t<720||S.act<2||S.off>S.t||S.plan||under())continue;if(!atWar(o,0)&&(S.rel[o][0]>6||S.war.some(p=>p.includes(0))))continue}
    if(q===-2&&!roam(w,o)||q===-2&&R()>pace(o))continue;if(q>0&&(isCap(w)&&(S.t<1500||sealed(w))||!atWar(o,q)&&(S.rel[o][q]>-3||!big)))continue;if(q===-2&&S.t<900)continue;
    const ratio=Math.min(4,mp/(guard(w)+6));if(ratio<need)continue;const s=ratio*(site?.5+w.rich*.12:1+w.c*w.size)/(d+8)*(atWar(o,Math.max(0,q))?1.6:1);if(s>bs){bs=s;best=w}}
  if(!best)return;if(best.owner===0){const fresh=!atWar(o,0);if(fresh)war(o,0);S.plan={o,w:best.id,at:S.t+diff().muster*(isSite(best)?.7:1)+(fresh?30:0),from:main.at};say(`${P.n} is gathering a fleet to attack ${best.n}. You have ${Math.round(S.plan.at-S.t)} seconds before it leaves.`,best.id,'bad');return}
  if(best.owner>=0&&!atWar(o,best.owner)){war(o,best.owner);return}S.cool[o]=S.t+110;send(main,best.id,null,'take')
}
/* is any hostile fleet already on its way to you, fighting you or landing on you? */
export const under=()=>S.fl.some(f=>f.o&&f.o!==PIR&&f.to>=0&&W(f.to).owner===0&&atWar(f.o,0)&&power(f.ships))||S.ba.some(b=>b.o[1]===0&&b.o[0]!==PIR)||mine().some(w=>w.inv>0);
function muster(){const p=S.plan;if(!p)return;const w=W(p.w),lg=S.lg?.m.includes(p.o)?.45:1,end=m=>{S.plan=null;S.off=S.t+diff().rest*lg;S.cool[p.o]=S.t+diff().rest;if(m)say(m,p.w,'good')};
  if(S.dead[p.o]||w.owner!==0||!atWar(p.o,0))return end();if(S.t<p.at)return;const f=S.fl.filter(f=>f.o===p.o&&f.to<0&&power(f.ships)&&W(f.at).owner===p.o&&!S.ba.some(b=>b.w===f.at)).sort((a,b)=>power(b.ships)-power(a.ships))[0];
  if(!f||power(f.ships,p.o)<guard(w)*1.02)return end(`${E(p.o).n} has called off its attack on ${w.n}. It is too well defended.`);send(f,p.w,null,'take');end()}
/* ── leagues: get too far ahead, and rivals stop fighting each other and start on you ── */
function league(){S.lgAt??=S.t+1500;if(S.lg||S.t<S.lgAt)return;const n=mine().length,L=foes().filter(o=>!S.dead[o]&&S.met[o]),top_=Math.max(0,...L.map(o=>mine(o).length));if(n<16||n<top_*3){S.lgAt=S.t+60;return}
  const c=L.filter(o=>!trades(0,o)&&!pacted(0,o)).sort((a,b)=>mine(b).length-mine(a).length||econ[b].pow-econ[a].pow).slice(0,n>30?3:2);if(c.length<2){S.lgAt=S.t+240;return}
  S.lg={m:c,t:S.t};S.lgAt=S.t+2100/diff().sup;for(const a of c)for(const b of c)if(a<b){drop(S.war,a,b);if(!pacted(a,b))S.pact.push([a,b]);S.rel[a][b]=S.rel[b][a]=20}for(const o of c)if(!atWar(0,o)){S.war.push([0,o]);S.rel[0][o]=S.rel[o][0]=-50}S.lgTalk=1;S.off=Math.max(S.off,S.t+60);tally()}
/* ── pirates: they nest in belts, raid whatever is weakest, and come back if you leave belts lying empty ── */
function pirates(){S.pr??=S.t+540;if(S.t<S.pr)return;S.pr=S.t+diff().raid*(.75+R()*.6);if(S.t<240)return;const N=sites(PIR);
  if(N.length<Math.max(1,S.sec)&&R()<.5){const c=sites(-1).filter(s=>s.k==='belt'&&!at(s,0).length);if(c.length){const s=pick(c);s.owner=PIR;s.def=null;defs(s);crewNest(s);if(s.seen)say(`Pirates have moved into ${s.n}.`,s.id,'bad');return}}
  if(!N.length)return;const s=pick(N);let f=at(s,PIR)[0];if(!f||count(f)<3+s.sec){crewNest(s);const L=at(s,PIR);if(L.length>1){const[a,b]=L;for(const k in b.ships)a.ships[k]=Math.min(6,(a.ships[k]||0)+b.ships[k]);S.fl.splice(S.fl.indexOf(b),1)}f=at(s,PIR)[0]}
  const raid={};for(const k in f.ships)raid[k]=Math.max(k==='lan'?2:0,Math.ceil(f.ships[k]*.65));const p=power(raid,PIR),T=places().filter(w=>w.owner>=0&&w.owner!==PIR&&dist(w,s)<42&&!isCap(w)&&!(w.of!==undefined&&isCap(W(w.of)))&&(w.safe||0)<S.t&&!S.ba.some(b=>b.w===w.id)&&(w.owner||w.seen)).map(w=>[w,guard(w)]).filter(([w,g])=>g<p*1.25).sort((a,b)=>(a[0].owner?30:0)+a[1]+R()*20-((b[0].owner?30:0)+b[1]+R()*20));if(T.length)send(f,T[0][0].id,raid,'take')}
/* ── uprisings: rare, sudden, and never on top of an attack ── */
const RISE=[1500,1080,780],nextRise=()=>S.t+RISE[S.diff??1]*(.8+R()*.6);
function free(w){const o=w.owner;for(const f of at(w,o))home(f);w.owner=-2;w.reb=1;w.loy=80;w.unrest=0;w.inv=0;w.env=0;w.join=0;w.tries=0;w.wait=S.t+45;w.safe=S.t+300;w.pol={focus:'gro',land:'cit',rule:'open'}}
export const restless=w=>w.owner>=0&&!isCap(w)&&(w.safe||0)<S.t&&!S.ba.some(b=>b.w===w.id)&&at(w,w.owner).reduce((a,f)=>a+fp(f),0)<25&&defs(w).ms<2;
export function rise(o){const ws=mine(o),L=ws.filter(restless);if(!L.length)return null;let t=0;for(const w of L)t+=112-w.loy;let r=R()*t,a=L[0];for(const w of L){r-=112-w.loy;if(r<=0){a=w;break}}
  const n=o?1:ws.length<12?1+(R()<.5):ws.length<20?2:2+(R()<.5),out=[a,...L.filter(w=>w!==a&&dist(w,a)<34).sort((x,y)=>dist(x,a)-dist(y,a)).slice(0,n-1)];out.forEach(free);tally();return out}
function unruly(){S.up??=nextRise();if(S.t>S.up){if(mine().length<8||S.act<3||S.plan||under()||S.off-S.t>200)S.up=S.t+60;else{const L=rise(0);S.up=nextRise();if(L){S.rose={w:L.map(w=>w.id),t:S.t};S.riseTalk=1}}}
  S.upR??=nextRise();if(S.t>S.upR){S.upR=S.t+(nextRise()-S.t)*.6;const c=foes().filter(o=>!S.dead[o]&&mine(o).length>3);if(c.length){const o=pick(c),L=rise(o);if(L&&L[0].seen)say(`${L[0].n} has thrown out ${E(o).n} and stands alone.`,L[0].id)}}}
function moods(){const n=S.caps.length;for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){if(S.dead[a]||S.dead[b])continue;let r=S.rel[a][b],t=trades(a,b)?45:pacted(a,b)?25:atWar(a,b)?-60:a?-8:2-(econ[0].worlds>7?14:0);r+=(t-r)*.02;S.rel[a][b]=S.rel[b][a]=r;
    if(atWar(a,b)&&a&&R()<.02)peace(a,b);if(!a&&atWar(0,b)&&!S.lg?.m.includes(b)&&R()<.03&&!S.offer&&(econ[0].pow>econ[b].pow*1.5||S.f['hit'+b])&&S.t>(S.f['ask'+b]||0)){S.offer={o:b,k:'peace'};S.f['ask'+b]=S.t+180}
    if(!a&&S.met[b]&&!atWar(0,b)&&!S.offer&&R()<.012&&S.t>(S.f['ask'+b]||0)&&r>4){const k=!trades(0,b)?'tr':!pacted(0,b)?'pact':0;if(k){S.offer={o:b,k};S.f['ask'+b]=S.t+300}}}if(S.lg&&S.t-S.lg.t>540&&R()<.01){const o=S.lg.m.find(o=>atWar(0,o));if(o)peace(0,o);else S.lg=null}}
export function answer(yes){const q=S.offer;S.offer=null;if(!q)return;if(yes){if(q.k==='peace')peace(0,q.o);else sign(q.k,q.o)}else S.rel[0][q.o]=S.rel[q.o][0]=S.rel[0][q.o]-6}

/* ── the clock ── */
let slow=0;
export function tick(dt){
  S.t+=dt;for(const o of foes())S.age[o]+=dt*pace(o);S.flow+=(econ[0].inc||0)*dt/60;
  for(const w of S.w){if(w.owner<0)continue;w.c=Math.min(landCap(w)>w.c?landCap(w):w.c,w.c+rate(w)*dt);w.sc+=dt;if(!w.owner&&w.loy>30&&w.dev<1)w.dev=Math.min(1,(w.dev||0)+dt/400);const p=w.pol,goal=cl(62+(p.rule==='open'?18:p.rule==='tax'?-14:-4)+(w.st.includes('exch')?10:0)+(isCap(w)?12:0)-(econ[w.owner].food<0?26:0)-(w.fresh?14:0),0,100);
    w.loy+=(goal-w.loy)*dt*(w.fresh&&!has(w.owner,'hearth')?.004:.012);if(p.rule==='mar')w.loy=Math.max(w.loy,42);if(w.fresh&&w.loy>58)w.fresh=0}
  /* ships mend in port: quickly at a Shipyard, slowly at any other place you hold */
  for(const f of S.fl)if(!f.o&&f.to<0){const w=W(f.at),y=w.owner===0?w.st.includes('yard')?.016:.0045:0;for(const i of f.sh){const s=S.nv[i];if(s.hp<1){const c=capt(s.fl),k=(c?.t==='smith'?Math.max(y,.0045)*(1+c.v/100):y)*(s.rl===8?3:1);s.hp=Math.min(1,s.hp+k*dt)}}}
  for(const f of [...S.fl])if(f.to>=0){f.k+=dt/f.dur;if(f.k>=1){const w=W(f.to);f.at=f.to;f.to=-1;delete f.legs;if(!f.o){if(f.haz)for(const i of f.sh){const s=S.nv[i];s.hp=Math.max(.06,s.hp-f.haz*shipStat(s).haz)}see(w)}f.haz=0;arrive(f,w)}}
  for(const b of [...S.ba]){const e=fight(b,dt);if(e>=0)finishBattle(b,e)}
  for(const w of places()){if(w.inv>0&&S.ba.some(b=>b.w===w.id))continue;const s=S.fl.filter(f=>f.at===w.id&&f.to<0&&f.o!==w.owner&&fp(f)&&(!f.o||f.job==='take'&&(w.safe||0)<=S.t)&&(hostile(f.o,w)||w.siege===f.o));if(!s.length||S.ba.some(b=>b.w===w.id)){if(w.inv>0)w.inv=Math.max(0,w.inv-dt*.05);continue}
    const o=s[0].o;if(o===PIR&&!isSite(w))continue;w.by=o;if(isSite(w)){w.inv+=dt/6;if(w.inv>=1)conquer(w,o);continue}
    const land=s.reduce((a,f)=>a+(f.o?Object.entries(f.ships).reduce((q,[k,n])=>q+n*SHIPS[k].land,0):f.sh.reduce((q,i)=>q+shipStat(S.nv[i]).land,0)),0)*(has(o,'corps')?2:1),hold=(14+w.c*w.size*110)*(isCap(w)?1.6:1)*(w.pol.rule==='mar'?1.6:1)*(w.pol.focus==='nav'?1.5:1);w.inv+=dt*Math.min(o?1/45:1/14,.16*land/hold);if(w.inv>=1)conquer(w,o)}
  S.prog[0]+=(3+econ[0].sci)*dt*.034;if(!S.ready&&S.prog[0]>=need(0)&&choices().length){S.prog[0]-=need(0);S.ready=1}
  for(const o of foes())if(!S.dead[o]){S.prog[o]+=econ[o].sci*dt*.02*pace(o);if(S.prog[o]>=need(o)){S.prog[o]=0;const c=Object.keys(TECH).filter(k=>!NOAI.includes(k)&&!has(o,k)&&(!TECH[k][2]||has(o,TECH[k][2])));if(c.length)S.tech[o].push(c.includes('regent')&&S.tech[o].length>1?'regent':pick(c))}}
  slow+=dt;if(slow<1)return;slow=0;tally();
  if(nextSector()&&S.stage==='play'&&mine().length>=nextSector().need&&S.t-S.secT[S.sec]>=(S.sec?150:0)&&!under()&&!S.plan)openSector();
  for(const f of[...S.fl])if(f.o&&f.to<0&&W(f.at).owner>=0&&W(f.at).owner!==f.o&&!S.ba.some(b=>b.w===f.at)&&(f.o===PIR&&!isSite(W(f.at))||!atWar(f.o,W(f.at).owner)||f.job!=='take'||(W(f.at).safe||0)>S.t))home(f);S.ai=(S.ai+1)%16;if(S.ai%2===1)for(const o of[1+(S.ai>>1),9+(S.ai>>1)])if(o<S.caps.length)think(o);moods();muster();unruly();pirates();league();if(S.sue&&S.t>S.sue.t){const q=S.sue;S.sue=null;if(atWar(0,q.o)&&!S.offer&&!S.dead[q.o]&&!S.lg?.m.includes(q.o))S.offer={o:q.o,k:'peace'}}
  for(const w of S.w){if(w.owner===-2&&w.env===1){if(envoyOk(w))w.env=0;else{w.join=(w.join||0)+(has(0,'voice')?2.2:1.1);if(w.join>=100&&R()>envoyOdds(w).p){w.env=0;w.join=0;w.tries=(w.tries||0)+1;w.wait=S.t+45;say(`${w.n} has turned your envoys away. They’ll listen more closely next time.`,w.id,'bad')}else if(w.join>=100){if(proud(w))S.f.proud=(S.f.proud||0)+1;if(!w.reb)S.f.indep=(S.f.indep||0)+1;own(w,0,w.c,85);w.dev=.5;w.st=w.st.filter(s=>s==='bast');say(`${w.n} has joined Aurivane, defenses and all.${w.tr?` It brings ${TRADES[w.tr].d}.`:''}`,w.id,'good')}}}
    if(w.owner>=0&&!isCap(w)){const kept=at(w,w.owner).some(f=>fp(f))||w.st.includes('bast')||defs(w).ms>0;if(w.loy<20&&!kept&&S.t>(w.safe||0)){w.unrest=(w.unrest||0)+1;if(w.unrest>=90){const o=w.owner;w.owner=-2;w.join=0;w.env=0;w.loy=80;w.unrest=0;if(!o)say(`${w.n} has broken away from the empire.`,w.id,'bad');tally()}}else w.unrest=Math.max(0,(w.unrest||0)-2)}
    if(!w.owner&&w.loy<30&&!w.warned){w.warned=1;say(`${w.n} is close to revolt. Station a warship there, or change its rule to Open.`,w.id,'bad')}if(w.loy>45)w.warned=0}
}
function arrive(f,w){
  const o=f.o;if(f.ret){f.ret=0;return home(f)}
  if(!o&&f.job==='scout'){f.job='';say(`${w.n} is scouted.`,w.id);if(w.owner!==0&&w.owner!==-1)return home(f)}
  if(w.owner===o||w.owner===-1){const g=at(w,o).find(g=>g!==f);if(g){for(const k in f.ships)if(o||k==='path'||k==='ark')g.ships[k]=(g.ships[k]||0)+f.ships[k];if(!o){g.sh.push(...f.sh);recount(g)}S.fl.splice(S.fl.indexOf(f),1);if(f.job==='settle')g.job='settle';f=g}if(f.job==='settle'&&w.owner===-1)settle(w,o);f.job='';if(!o&&f.sh.length&&S.ba.length){}return tally()}
  if(o&&w.owner>=0&&w.owner!==o&&(f.job!=='take'||(w.safe||0)>S.t))return home(f); // rivals only fight where they set out to attack
  if(!fp(f)){if(atWar(o,Math.max(0,w.owner))&&w.owner>=0)return home(f);return} // scouts may look
  if(f.job==='take'&&w.owner===-2||hostile(o,w)){if(sealed(w)){if(!o)say(`${w.n} is sealed. Take ${sealed(w)} more of its power’s worlds first.`,w.id,'bad');return home(f)}if(guard(w)>0||at(w,w.owner).length||S.ba.some(b=>b.w===w.id))startBattle(w,f);else if(w.owner===-2)w.siege=o;return}
  home(f)}
export const goals=()=>ACTS[Math.min(S.act,ACTS.length-1)].goals;
export function check(){if(S.stage!=='play')return 0;let n=0;goals().forEach((g,i)=>{const[a,b]=g.f(S.stats);if(!S.done[i]&&a>=b){S.done[i]=1;n++}});return n}
export const actDone=()=>S.stage==='play'&&goals().length&&goals().every((g,i)=>S.done[i]);
