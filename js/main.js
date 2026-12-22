// Aurivane: The Gilded Reach. Camera, interface and the main loop.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {EMPIRES,TYPES,SHIPS,STATIONS,POLICY,TECH,CAST,ACTS,FINDS,GRADE,SECTORS,TRADES} from './data.js';
import * as M from './sim.js';
import {U} from './material.js';
import {AtmospherePass} from './post.js';
import {portrait} from './portrait.js';
import * as X from './space.js';
import {setRenderer} from './planet.js';
import {studio} from './hull.js';
import * as F from './surface.js';
const $=i=>document.getElementById(i),PI=Math.PI,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),KEY='aurivane.reach.v1',W=M.W;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(M.S))}catch{}};

/* ───────── Renderer ───────── */
const TOUCH=navigator.maxTouchPoints>1;
const canvas=$('view'),R=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
R.toneMapping=THREE.NeutralToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.shadowMap.autoUpdate=false;
const cam=new THREE.PerspectiveCamera(40,1,.3,3000),comp=new EffectComposer(R,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)})),rp=new RenderPass(X.sector,cam),atm=new AtmospherePass(),bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.4,.6,1);
{const f=bloom.setSize.bind(bloom);bloom.setSize=(w,h)=>f(w*.5,h*.5)}
atm.cam=cam;comp.addPass(rp);comp.addPass(atm);comp.addPass(bloom);comp.addPass(new OutputPass());
let view='sector';
let pr=1,Wd=1,Hd=1,cheap=0;
function size(){Wd=innerWidth;Hd=innerHeight;const q=view==='surface'&&TOUCH&&!M.S?.gfx?Math.min(pr,1):pr;R.setPixelRatio(q);R.setSize(Wd,Hd,false);comp.setPixelRatio(q);comp.setSize(Wd,Hd);cam.aspect=Wd/Hd;cam.fov=Wd<Hd?54:40;cam.updateProjectionMatrix()}
addEventListener('resize',size);
function gfx(){const g=M.S.gfx||0,d=devicePixelRatio||1;cheap=half=0;atm.shared.on.value=g===2?0:1;U.uRoom.value=g===2?0:1;pr=g===1?Math.min(d,2):g===2?1:Math.min(d,TOUCH?1.25:1.5);size()}

/* ───────── Views: the Reach, a planet, its surface ───────── */
let here=0,swap=false,sel=-1,watch=null;
const V={x:-6,z:4,d:52,yaw:.35,pit:.75},Q={...V},LIM={sector:[13,150,.18,1.5],planet:[13.4,64,-1.3,1.3],surface:[16,430,.05,1.45]};
const SPOT={sector:{d:52,yaw:.35,pit:.75},planet:{d:34,yaw:.28,pit:.22},surface:{d:150,yaw:.6,pit:.26}};
const canLand=w=>w.seen&&w.c>0;
function go(v,id=here,over={}){
  if(swap)return;const w=W(id);if(v==='planet'&&!w.seen)return toast('Nobody has charted that world yet.');if(v==='surface'&&!canLand(w))return toast('There is no city here to visit yet.');
  if(v===view&&(v==='sector'||id===here)){Object.assign(Q,over);return}
  swap=true;$('fade').style.opacity=1;setTimeout(()=>{const from=view,was=here;view=v;here=id;watch=null;
    Object.assign(Q,{x:0,z:0},SPOT[v],over);if(v==='sector'){Q.x=w.x;Q.z=w.z;if(from!=='sector')Q.d=over.d||26;rp.scene=X.sector}
    if(v==='planet'){X.openPlanet(w);rp.scene=X.over;sel=id;if(from==='surface'&&here===id&&id===was)Q.d=over.d||17}if(v==='surface'){rp.scene=F.ground;sel=id;F.openSurface(w);Q.d=over.d||F.span(w);Q.pit=w.type==='gas'?.17:.36}
    Object.assign(V,Q);V.d*=v==='sector'?.8:from==='sector'||v==='surface'?1.35:.85;document.body.dataset.view=v;if(TOUCH&&(v==='surface')!==(from==='surface'))size();lastSheet='';ladder();sheet();$('fade').style.opacity=0;swap=false},260)}
function zoom(f,cx,cy){LIM.sector[1]=[165,190,215,235,320,345,370][M.S.sec];const L=LIM[view],o=Q.d;Q.d*=f;
  if(view==='sector'&&Q.d<L[0]){const w=near();if(w&&w.seen)go('planet',w.id);Q.d=L[0]}
  else if(view==='planet'){if(Q.d>L[1])go('sector',here);else if(Q.d<L[0]&&!watch){if(canLand(W(here)))go('surface');}}
  else if(view==='surface'&&Q.d>L[1])go('planet',here);
  Q.d=cl(Q.d,watch?6:L[0],L[1]);if(cx!==undefined&&view!=='planet'){const k=(1-Q.d/o)*o/Q.d;pan((Wd/2-cx)*k,(Hd/2-cy)*k)}}
const near=()=>M.S.w.slice().sort((a,b)=>Math.hypot(a.x-Q.x,a.z-Q.z)-Math.hypot(b.x-Q.x,b.z-Q.z))[0];
function pan(dx,dy){if(view==='planet')return turn(-dx*.004,dy*.004);const k=Q.d*2*Math.tan(cam.fov*PI/360)/Hd,c=Math.cos(Q.yaw),s=Math.sin(Q.yaw),f=dy*k/Math.max(.4,Math.sin(Q.pit));Q.x+=-dx*k*c-f*s;Q.z+=dx*k*s-f*c;const m=view==='sector'?[66,88,104,112,196,200,215][M.S.sec]:170,r=Math.hypot(Q.x,Q.z);if(r>m){Q.x*=m/r;Q.z*=m/r}}
function turn(a,p){Q.yaw+=a;const L=LIM[view];Q.pit=cl(Q.pit+p,L[2],L[3])}
const ptr=new Map();let moved=0,pinch=null,tapT=0;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button});if(ptr.size===1){moved=0;tapT=performance.now()}else moved=99;pinch=null});
canvas.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(ptr.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved>7)p.b===2||p.b===1||e.shiftKey?pan(dx,dy):turn(-dx*.0058,dy*.005)}
  else if(ptr.size===2){const[a,b]=[...ptr.values()],n={d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};if(pinch){pan(n.x-pinch.x,n.y-pinch.y);zoom(cl(pinch.d/Math.max(20,n.d),.7,1.4),n.x,n.y)}pinch=n}});
const up=e=>{const p=ptr.get(e.pointerId);ptr.delete(e.pointerId);pinch=null;if(e.type==='pointerup'&&p&&moved<=7&&!ptr.size&&performance.now()-tapT<600&&p.b!==2)tap(e.clientX,e.clientY)};
canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(cl(e.deltaY,-120,120)*.0016),e.clientX,e.clientY)},{passive:false});
addEventListener('keydown',e=>{if(e.target.tagName==='TEXTAREA')return;({ArrowLeft:()=>pan(60,0),ArrowRight:()=>pan(-60,0),ArrowUp:()=>pan(0,60),ArrowDown:()=>pan(0,-60),q:()=>turn(.15,0),e:()=>turn(-.15,0),'+':()=>zoom(.85),'=':()=>zoom(.85),'-':()=>zoom(1.18),' ':()=>{M.S.speed=M.S.speed?0:1;top()},Escape:()=>{send=null;pick(-1);$('menu').hidden=true}})[e.key]?.()});
const pv=new THREE.Vector3();
function tap(x,y){if(talking||view!=='sector')return;let b=52,h=-1;for(const w of M.S.w){pv.set(w.x,X.lift(w),w.z).project(cam);if(pv.z>1)continue;const d=Math.hypot((pv.x*.5+.5)*Wd-x,(.5-pv.y*.5)*Hd-y);if(d<b){b=d;h=w.id}}
  if(send&&h>=0&&h!==send.w){target(h);return}pick(h)}
function pick(i){if(i!==sel)bring=null;sel=i;tab=i===sel?tab:'pol';lastSheet='';send=i>=0?send:null;if(i>=0&&view==='sector'){Q.x+=(W(i).x-Q.x)*.7;Q.z+=(W(i).z-Q.z)*.7}sheet()}
const focus=(i,d=30)=>{if(view!=='sector')go('sector',i,{d});else Q.d=Math.min(Q.d,d);sel=i;Q.x=W(i).x;Q.z=W(i).z;lastSheet='';sheet()};
let tilt=0;
function camera(dt){tilt+=(($('sheet').hidden?.12:1)-tilt)*Math.min(1,dt*4);
  const e=1-Math.exp(-dt*8);for(const k in V)V[k]+=(Q[k]-V[k])*e;const cp=Math.cos(V.pit),D=new THREE.Vector3(Math.sin(V.yaw)*cp,Math.sin(V.pit),Math.cos(V.yaw)*cp).multiplyScalar(V.d);let T=new THREE.Vector3(V.x,view==='sector'?1.2:view==='surface'?F.base(W(here))+Math.min(60,V.d*.17):0,V.z);
  if(view==='planet'){if(watch)T.copy(X.BC);else T.set(0,-V.d*(tilt*.17),0);}
  cam.near=view==='surface'?1.2:.3;cam.far=view==='surface'?3000:1200;cam.position.copy(T).add(D);if(view==='surface')cam.position.y=Math.max(W(here).type==='gas'?-70:3.5,cam.position.y);cam.updateProjectionMatrix();cam.lookAt(T);cam.updateMatrixWorld()}

/* ───────── Panels ───────── */
function patch(el,html){const t=document.createElement('template');t.innerHTML=html;sync(el,t.content)}
function sync(a,b){const A=[...a.childNodes],B=[...b.childNodes];for(let i=0;i<Math.max(A.length,B.length);i++){const x=A[i],y=B[i];if(!y){x.remove();continue}if(!x){a.append(y);continue}
  if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName||x.nodeType===1&&key(x)!==key(y)){x.replaceWith(y);continue}
  if(x.nodeType===3){if(x.data!==y.data)x.data=y.data;continue}for(const q of[...x.attributes])if(!y.hasAttribute(q.name)&&q.name!=='data-sure')x.removeAttribute(q.name);for(const q of y.attributes)if(x.getAttribute(q.name)!==q.value)x.setAttribute(q.name,q.value);sync(x,y)}}
const key=e=>['a','st','sh','p','t','g','n','f','m','v','go','n2','w'].map(k=>e.dataset?.[k]??'').join('|');
const ico=(p,v=24)=>`<svg viewBox="0 0 ${v} ${v}" aria-hidden="true">${p}</svg>`;
const I={food:ico('<path d="M12 21V8M12 12c-4 0-5.500-2.500-5.500-5 3 0 5.500 1.500 5.500 5zM12 12c4 0 5.500-2.500 5.500-5-3 0-5.500 1.500-5.500 5zM12 17.500c-4 0-5.500-2-5.500-4.500 3 0 5.500 1.500 5.500 4.500zM12 17.500c4 0 5.500-2 5.500-4.500-3 0-5.500 1.500-5.500 4.500zM12 7c-1.500-1.500-1.500-3.500 0-5 1.500 1.500 1.500 3.500 0 5z"/>'),
  sup:ico('<path d="M12 2.500l8.200 4.750v9.500L12 21.500l-8.200-4.750v-9.500zM3.800 7.250L12 12l8.200-4.750M12 12v9.500"/>'),sci:ico('<circle cx="12" cy="12" r="2.200"/><ellipse cx="12" cy="12" rx="9.500" ry="3.800"/><ellipse cx="12" cy="12" rx="9.500" ry="3.800" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.500" ry="3.800" transform="rotate(120 12 12)"/>'),
  sector:ico('<circle cx="12" cy="12" r="2"/><circle cx="4.500" cy="6.500" r="1.600"/><circle cx="19.500" cy="8" r="1.600"/><circle cx="7" cy="19.500" r="1.600"/><path d="M5.900 7.500L10.400 10.900M13.900 11.400l4.100-2.800M11.100 13.900l-3.300 4.200"/>'),planet:ico('<circle cx="12" cy="12" r="5.500"/><path d="M7 14.500c-3 1.700-4.700 3.200-4.200 4 .8 1.400 6.900-1 13.200-4.700S26 6.500 21.200 5.500c-1-.2-2.800.3-4.900 1.200"/>'),surface:ico('<path d="M2.500 21h19M5 21v-8h3.500v8M10.200 21V7l1.800-4.500L13.800 7v14M15.500 21V11H19v10M12 10v.01M12 13.500v.01M12 17v.01"/>'),
  soil:'<svg class="pip" viewBox="0 0 10 10"><path d="M5 .5L9.500 5 5 9.500.5 5z"/></svg>'};
const pips=n=>`<span class="pips" aria-label="${n} of 5">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}">${I.soil}</i>`).join('')}</span>`;
const TH={},WI={};let tab='pol',send=null,bring=null,lastSheet='',lastGoal='',lastNeed='',lastPlate='';
let tT;function toast(m,ms=3000){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),ms)}
let ac;function chime(k){if(!M.S.snd)return;try{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume();[[392],[196,294,392],[392,494,587,784],[147,139]][k].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.01);g.gain.exponentialRampToValueAtTime(.0004,t+1.1);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1.2)})}catch{}}
const mmss=t=>{t=Math.max(0,Math.ceil(t));return t<60?t+' s':`${t/60|0}:${String(t%60).padStart(2,'0')}`};
const war1=f=>Object.fromEntries(Object.entries(f.ships).filter(([k])=>SHIPS[k].atk));
const pm=n=>(n<0?'−':'+')+(Math.abs(n)<20?Math.abs(n).toFixed(1).replace(/\.0$/,''):Math.round(Math.abs(n)));
const sg=n=>(n<0?'−':'+')+Math.abs(Math.round(n));
const people=()=>{let p=0;for(const w of M.mine())p+=w.c*w.size*(w.pol.land==='all'?1.6:1)*62;return p<1?(p*1000|0)+' million':p.toFixed(1)+' billion'};
const arc=(r,k,c='')=>`<circle r="${r}" pathLength="100" stroke-dasharray="${cl(k*100,0,100).toFixed(1)} 100" ${c}/>`;
function plate(){const e=M.econ[0],tr=e.inc||0,p=M.S.prog[0]/M.need(0),h=`<div class="who"><b>${people()} people</b><small>${e.worlds} world${e.worlds>1?'s':''}, fleet ${Math.round(e.pow)}</small></div>
<button class="m ${e.food<0?'low':''}" data-m="food">${I.food}<span>Food<b>${sg(e.food)}</b></span></button>
<button class="crest" data-m="cap" aria-label="Aurivane is ${M.S.stats.capPct}% city"><svg viewBox="-60 -60 120 120" aria-hidden="true"><g class="rays">${Array.from({length:17},(_,i)=>`<path d="M0-47V-${i%4===0?58:i%2?51:54}" transform="rotate(${(i-8)*10})"/>`).join('')}</g><circle r="42" class="bed"/><g transform="rotate(-90)">${arc(36,1,'class="tr"')}${arc(36,M.S.stats.capPct/100,'class="val"')}</g></svg><b class="${M.S.stats.capPct>99?'full':''}">${M.S.stats.capPct}<i>%</i></b><small>Aurivane</small></button>
<button class="m ${e.free<0?'low':''}" data-m="sup">${I.sup}<span>Supply <em class="tr">${pm(tr)}/min</em><b>${e.free<0?'−'+-e.free:e.free}<i>&nbsp;free</i></b></span></button>
<button class="m" data-m="sci">${I.sci}<span>Discovery<b>${Math.floor(cl(p,0,1)*100)}%</b></span></button>`;if(h!==lastPlate)patch($('plate'),lastPlate=h)}
$('plate').onclick=e=>{const k=e.target.closest('[data-m]')?.dataset.m,q=M.econ[0];if(k==='cap')return focus(0);if(k==='sup')return $('menu').hidden||$('menu').dataset.k!=='sup'?supply():$('menu').hidden=true;if(k)toast({food:'Farms on your worlds, less what your cities eat. Below zero, no city grows. Spare food makes every city grow faster, up to 60%.',sup:``,sci:'Fills up from science. Each time it does, you choose a discovery.'}[k],6500)};
function goal(){const a=ACTS[Math.min(M.S.act,ACTS.length-1)],h=`<small>Act ${M.S.act+1}</small><b>${a.t}</b>`+(a.goals.length?a.goals.map((g,i)=>{const[x,n]=g.f(M.S.stats),d=M.S.done[i];return`<button class="g ${d?'ok':''}" data-g="${i}"><i></i><span>${g.x}</span>${!d&&n>1?`<em>${Math.min(x,n)}/${n}</em>`:''}</button>`}).join(''):'<p>No orders left to give. The Reach is yours to shape.</p>')+(M.nextSector()?`<button class="g nx" data-nx><i></i><span>${M.nextSector().n} opens</span><em>${M.S.stats.worlds>=M.nextSector().need?'soon':`${M.S.stats.worlds}/${M.nextSector().need} worlds`}</em></button>`:'');if(h!==lastGoal)patch($('goal'),lastGoal=h)}
$('goal').onclick=e=>{if(e.target.closest('[data-nx]')&&!talking)return show('sector');const b=e.target.closest('[data-g]');if(b&&!talking&&!M.S.done[+b.dataset.g])show(M.goals()[+b.dataset.g].act)};
function top(){$('pace').innerHTML=[[0,'Pause'],[1,'1×'],[2,'2×'],[4,'4×']].map(([v,n])=>`<button data-v="${v}" class="${M.S.speed===v?'on':''}">${n}</button>`).join('')}
$('pace').onclick=e=>{const v=e.target.dataset?.v;if(v!==undefined){M.S.speed=+v;top()}};
function ladder(){const i=sel>=0?sel:here;patch($('views'),[['sector','Map'],['planet','Orbit'],['surface','Surface']].map(([v,n])=>`<button data-v="${v}" class="${view===v?'on':''}" aria-label="${n}" ${v==='surface'&&!canLand(W(i))||v==='planet'&&!W(i).seen?'disabled':''}>${I[v]}<span>${n}</span></button>`).join(''))}
$('views').onclick=e=>{const v=e.target.closest('[data-v]')?.dataset.v;if(v)go(v,v==='sector'?here:sel>=0?sel:here)};
const btn=(a,n,c='',x='')=>`<button class="btn ${c}" data-a="${a}" ${x}>${n}</button>`,esc=n=>Math.round(n);
const list=s=>Object.entries(s).filter(q=>q[1]).map(([k,n])=>`${n} ${SHIPS[k].n}${n>1?'s':''}`).join(', ');
const myWar=()=>M.S.fl.filter(f=>!f.o&&f.to<0&&M.power(f.ships)>0&&!M.S.ba.some(b=>b.w===f.at));
const where=(k,to)=>M.S.fl.filter(f=>!f.o&&f.to<0&&f.ships[k]&&!M.S.ba.some(b=>b.w===f.at)).sort((a,b)=>M.eta(a,to,{[k]:1})-M.eta(b,to,{[k]:1}))[0];
const yardFor=(k,to)=>M.mine().filter(w=>!M.canBuild(w,k)).map(w=>[w,w.id===to?0:M.route(0,w.id,to,{[k]:1}).t]).sort((a,b)=>a[1]-b[1])[0]?.[0];
const coming=(k,to)=>M.S.fl.find(f=>!f.o&&f.to===to&&f.ships[k]);
function dispatch(k,to,job){let f=where(k,to);if(!f){const y=yardFor(k,to);if(!y){const c=M.mine().find(w=>w.st.includes('yard'));return toast(c?M.canBuild(c,k):'You need a Shipyard first.')}M.build(y,k);f=where(k,to)}if(f.at===to){if(job==='settle')M.settle(W(to),0);else toast(`${SHIPS[k].n} stationed at ${W(to).n}.`);return}M.send(f,to,{[k]:1},job);toast(`${SHIPS[k].n} under way to ${W(to).seen?W(to).n:'the unknown world'}.`);chime(1)}
function sheet(){
  const e=$('sheet');if(sel<0||talking){e.hidden=true;lastSheet='';return}const w=W(sel),t=TYPES[w.type],o=w.owner,b=M.S.ba.find(b=>b.w===w.id);let h='';
  if(send&&view==='sector'){h=sendSheet()}
  else if(bring&&o===0&&bring.to===w.id){h=bringSheet()}
  else if(!w.seen){const c=coming('path',w.id);h=`<header><i class="orb"></i><div><h2>Unknown world</h2><p>A faint light, not on any chart.</p></div></header><div class="row">${c?`<p>Your Pathfinder arrives in ${Math.ceil((1-c.k)*c.dur)} seconds.</p>`:btn('scout',where('path',w.id)?'Send a Pathfinder':'Build and send a Pathfinder','pri')}</div>`}
  else{
    const y=o>=0?M.yields(w):null,st=o===0?(w.fresh?'Newly taken. ':'')+(w.loy<35?'Close to revolt':w.loy<55?'Uneasy':w.loy<75?'Settled':'Loyal'):o>0?EMPIRES[o].n+(M.atWar(0,o)?', at war with you':M.trades(0,o)?', trade partner':M.pacted(0,o)?', pact signed':''):o===-2?w.reb?'In revolt, holding out on its own':'Independent':'Unclaimed';
    const y0=o===0?y:null;h=`<header><i class="orb" style="background-image:url(${WI[w.id]||''})">${w.c>0?`<svg viewBox="-50 -50 100 100"><g transform="rotate(-90)">${arc(47,w.c)}</g></svg>`:''}</i><div><h2>${w.n}</h2><p>${t.n}${M.GATES.includes(w.id)&&!w.st.includes('jump')?', gate site':''}. ${st}.${w.c>0?` ${Math.max(1,Math.floor(w.c*100))}% city.`:''}${(w.safe||0)>M.S.t&&o>=0?` Secure for ${mmss(w.safe-M.S.t)}.`:''}${w.tr&&o<=0&&o!==-1?` ${TRADES[w.tr].n}: ${o===0&&TRADES[w.tr].lan?'three Lancers joined you':TRADES[w.tr].d}.`:''}</p></div><dl><div><dt>Soil</dt><dd>${pips(M.soil(w))}<em>${GRADE[M.soil(w)]}</em></dd></div><div><dt>Ore</dt><dd>${pips(M.ore(w))}<em>${GRADE[M.ore(w)]}</em></dd></div></dl>${y0?`<ul><li>${I.food}<b>${sg(y0.food)}</b></li><li>${I.sup}<b>${pm(y0.sup)}<small>/min</small></b></li><li>${I.sci}<b>${sg(y0.sci)}</b></li></ul>`:''}</header>`;
    if(o===0&&M.S.plan?.w===w.id)h+=`<div class="row warn"><p>${EMPIRES[M.S.plan.o].n} attacks in ${mmss(M.S.plan.at-M.S.t)}. Defense here is ${esc(M.guard(w))}${M.S.fl.some(f=>!f.o&&f.to===w.id)?', with ships on the way':''}.</p>${btn('bring','Station ships here','bad')}</div>`;
    if(o===0&&w.todo){const v=M.advice(w);h+=`<div class="row todo"><p><i class="led"></i>New world, waiting for orders.</p>${btn('advice',`Use ${POLICY.focus.o[v.focus][0]} and ${POLICY.land.o[v.land][0]}`,'pri')}${btn('keep','Keep as it is')}</div>`}
    if(o===0&&w.unrest>0)h+=`<div class="row warn"><p>In revolt. It breaks away in ${mmss(90-w.unrest)} unless a warship or Bastion arrives.</p>${btn('bring','Station ships here','bad')}</div>`;
    if(b)h+=`<div class="row"><p>A battle is being fought overhead.</p>${btn('watch','Watch the battle','pri')}</div>`;
    else if(w.inv>0&&(w.by===0||o===0))h+=`<div class="row"><p>${w.by===0?'Your troops are taking the city':'Enemy troops are landing'}: ${Math.floor(w.inv*100)}%.</p><div class="bar"><s style="width:${w.inv*100}%"></s></div></div>`;
    if(o===0&&!b){h+=`<nav>${[['pol','Policy'],['orb','Orbit'],['shp','Ships']].map(([k,n])=>`<button data-t="${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</nav>`;
      if(tab==='pol'){const A={food:0,sup:0,sci:0},see=(k,v)=>{const q=M.yields(w,{...w.pol,[k]:v});return k==='land'?`${sg(q.food)} food<br>${pm(q.sup)} supply/min`:k==='focus'?v==='ind'?`${pm(q.sup)} supply/min`:v==='sci'?`${sg(q.sci)} science`:v==='gro'?'Lifts neighbors 10%':'Ships cost ⅓ less':v==='tax'?`${pm(q.sup)} supply/min`:v==='open'?'Loyal':'Orderly'};
        h+='<div class="pol">'+Object.entries(POLICY).map(([k,P])=>`<div><label>${P.n}</label><span>${Object.entries(P.o).filter(([v])=>v!=='all'||M.isCap(w)).map(([v,[n]])=>`<button data-p="${k}:${v}" class="${w.pol[k]===v?'on':''}">${n}<small>${see(k,v)}</small></button>`).join('')}</span><p>${P.o[w.pol[k]][1]}.</p></div>`).join('')+'</div>'+(M.liftOf(w)?`<p class="sub">City worlds nearby raise everything here by ${Math.round(M.liftOf(w)*100)}%.</p>`:'')}
      if(tab==='orb'){const n=w.st.filter(s=>s!=='halo').length;h+=`<p class="sub">${n} of ${M.slots(w)} orbits in use. Tap to build. Tap a station you own to take it down.${(L=>L.length?` Not possible on this kind of world: ${L.join(', ')}.`:'')(Object.keys(STATIONS).filter(k=>!STATIONS[k].cap&&!M.hosts(w).includes(k)&&!w.st.includes(k)).map(k=>STATIONS[k].n))}</p><div class="cards">`+Object.entries(STATIONS).filter(([k])=>w.st.includes(k)||(STATIONS[k].cap?M.isCap(w):M.hosts(w).includes(k))).map(([k,s])=>{const c=w.st.filter(q=>q===k).length,no=M.canStation(w,k);return card(k,s.n,c&&(k!=='bast'||no)?'In orbit':s.cost+' supply'+(c?`, ${c} built`:''),'st',c&&(k!=='bast'||no)?'has':no?'no':'',s.d)}).join('')+'</div>'}
      if(tab==='shp'){const f=M.at(w,0)[0],g=M.gunPow(w),bp=M.bastPow(w),way=M.S.fl.filter(q=>!q.o&&q.to===w.id);
        h+=`<div class="stn"><div class="here"><label>Stationed at ${w.n}</label><div class="chips">${f?Object.entries(f.ships).map(([k,n])=>`<span><img src="${TH[k]}" alt=""><b>${n}</b> ${SHIPS[k].n}${n>1?'s':''}</span>`).join(''):'<em>No ships are stationed here.</em>'}${way.map(q=>`<span class="way">${list(q.ships)} in ${mmss((1-q.k)*q.dur)}</span>`).join('')}</div>
        <p>Defense <b>${esc(M.guard(w))}</b>: ships ${esc(f?M.power(f.ships,0):0)}, city guns ${esc(g)}${bp?`, Bastions ${esc(bp)}`:''}</p></div><div class="acts">${btn('bring','Bring ships here','pri')}${f?btn('send','Move ships away'):''}</div></div>`;
        h+=w.st.includes('yard')?'<div class="cards">'+Object.entries(SHIPS).map(([k,s])=>{const no=M.canBuild(w,k);return card(k,s.n,s.need&&!M.has(0,s.need)?'Not discovered':M.shipCost(w,k)+' supply'+(M.shipCost(w,k)<s.cost?' (Navy)':''),'sh',no?'no':'',s.d)}).join('')+'</div>':`<p class="sub">Ships are built at worlds with a Shipyard, then stationed wherever you need them.</p>`}}
    if(o===-1){const c=coming('ark',w.id);h+=`<div class="row">${c?`<p>Settlers arrive in ${Math.ceil((1-c.k)*c.dur)} seconds.</p>`:btn('settle',where('ark',w.id)?'Settle with an Ark':'Build an Ark and settle','pri')+btn('fleet','Send ships')}</div>`}
    if(o===-2&&!b){const no=M.envoyOk(w);h+=`<div class="row">${w.env?`<p>Envoys are at work: ${Math.floor(w.join||0)}%. ${Math.round(M.envoyOdds(w).p*100)}% likely to say yes.</p><div class="bar"><s style="width:${w.join||0}%"></s></div>`:btn('envoy',`Send envoys (${Math.round(M.envoyOdds(w).p*100)}% likely)`,'pri')}${btn('attack','Take by force')}</div>`+(M.proud(w)?`<p class="sub ${M.envoyOdds(w).ok?'yes':'want'}">${M.envoyOdds(w).ok?'They have what they wanted. ':'A proud world. Envoys almost never work here until they get their wish. '}${M.WANTS[M.proud(w)]}</p>`:!w.env?`<p class="sub">${M.envoyOdds(w).why.slice(0,3).map(([v,t])=>`${t} (${v>0?'+':'−'}${Math.round(Math.abs(v)*100)})`).join('. ')}${M.envoyOdds(w).why.length?'. ':''}If they refuse, each new attempt is 15 points likelier.</p>`:'')+(M.guard(w)>0&&!w.env?`<p class="sub">Defense ${esc(M.guard(w))}. Joining by envoy takes about ${Math.ceil(100/(M.has(0,'voice')?2.2:1.1))} seconds, and keeps the city whole.</p>`:'')+(no&&!w.env?`<p class="sub">${no}</p>`:'')}
    if(o>0&&!b)h+=`<div class="row"><p>Guard strength ${esc(M.guard(w))}. Your fleets: ${esc(M.econ[0].pow)}.</p>${btn('talk','Talk to them')}${btn('attack',M.atWar(0,o)?'Attack':'Attack, and declare war','bad')}</div>`}
  h=`<button class="x" data-a="x" aria-label="Close">×</button>`+h;e.hidden=false;if(h!==lastSheet){lastSheet=h;patch(e,h)}}
const card=(k,n,s,g,c,d)=>`<button class="card ${c}" data-${g}="${k}"><img src="${TH[k]||''}" alt=""><b>${n}</b><small>${s}</small><span>${d}</span></button>`;
function sendSheet(){const f=send.w>=0?M.at(W(send.w),0)[0]:null;if(send.to===undefined){if(!f){send=null;return''}return`<header><div><h2>Move ships from ${W(send.w).n}</h2><p>Choose how many. Then pick where to station them below, or tap any world on the map.</p></div></header><div class="picks">${Object.entries(f.ships).map(([k,n])=>`<div><img src="${TH[k]}" alt=""><b>${SHIPS[k].n}</b><span><button data-n="${k}:-1" aria-label="Fewer">−</button><em>${send.s[k]||0}/${n}</em><button data-n="${k}:1" aria-label="More">+</button></span></div>`).join('')}</div><div class="dest">${M.mine().filter(q=>q.id!==send.w).sort((a,b)=>M.dist(a,W(send.w))-M.dist(b,W(send.w))).slice(0,8).map(q=>`<button data-go="${q.id}" ${Object.values(send.s).some(n=>n>0)?'':'disabled'}><b>${q.n}</b><small>Defense ${esc(M.guard(q))}, ${Object.values(send.s).some(n=>n>0)?mmss(M.eta(f,q.id,send.s)):'choose ships'}</small></button>`).join('')||'<p>You have no other worlds yet. Tap any world on the map.</p>'}</div>`}
  const w=W(send.to),o=w.owner,g=M.guard(w),F=myWar(),tot=F.filter(f=>send.f[f.id]).reduce((a,f)=>a+M.power(f.ships,0),0),q=tot/(g+1);
  return`<header><div><h2>${o===-2?'Take':'Attack'} ${w.n}</h2><p>Guard strength ${esc(g)}. You are sending ${esc(tot)}. ${tot?q>1.7?'You should win.':q>1.15?'You are favored, with losses.':q>.8?'It could go either way.':'You would likely lose.':''}</p></div></header><div class="picks">${F.length?F.map(f=>`<button data-f="${f.id}" class="${send.f[f.id]?'on':''}"><b>${W(f.at).n}</b><small>${list(f.ships)}</small><small>Strength ${esc(M.power(f.ships,0))}, ${Math.ceil(M.eta(f,w.id))} seconds away</small></button>`).join(''):'<p>You have no warships free. Build Lancers at a Shipyard.</p>'}</div><div class="row">${btn('launch',o>0&&!M.atWar(0,o)?'Declare war and launch':'Launch','bad',tot?'':'disabled')}${btn('cancel','Not now')}</div>`}
function target(i){const w=W(i),f=M.at(W(send.w),0)[0];if(!f)return send=null;const war=M.power(send.s)>0;if(w.seen&&(w.owner>0||w.owner===-2)&&war){attack(i,f.id);return}const g=M.send(f,i,send.s,'');send=null;if(g)toast(w.owner===0?`${list(g.ships)} will be stationed at ${w.n} in ${mmss(g.dur)}${g.legs?', by Jump gate':''}.${war&&W(g.at).owner===0&&W(g.at).id&&M.guard(W(g.at))<30?` ${W(g.at).n} is left with little defense.`:''}`:`Under way to ${w.seen?w.n:'the unknown world'}${g.legs?' by Jump gate':''}. ${mmss(g.dur)}.`,4600);pick(i)}
/* bring ships to one world from anywhere */
function bringSheet(){const w=W(bring.to),F=M.S.fl.filter(f=>!f.o&&f.to<0&&f.at!==w.id&&!M.S.ba.some(b=>b.w===f.at)).sort((a,b)=>M.eta(a,w.id)-M.eta(b,w.id));let tot=0;for(const f of F)tot+=M.power(bring.n[f.id]||{},0);const need=M.S.plan?.w===w.id?M.power(M.S.fl.filter(f=>f.o===M.S.plan.o&&f.to<0).sort((a,b)=>M.power(b.ships)-M.power(a.ships))[0]?.ships||{},M.S.plan.o):0;
  return`<header><div><h2>Station ships at ${w.n}</h2><p>Defense here is ${esc(M.guard(w))}${tot?`, and will be ${esc(M.guard(w)+tot)}`:''}.${need?` The attack is about ${esc(need)}.`:''} Choose ships from your other worlds.</p></div></header>
  <div class="src">${F.length?F.map(f=>`<div data-w="${f.id}"><b>${W(f.at).n}</b><small>${mmss(M.eta(f,w.id))} away</small>${Object.entries(f.ships).map(([k,n])=>`<span><i>${SHIPS[k].n}</i><button data-n2="${f.id}:${k}:-1" aria-label="Fewer">−</button><em>${bring.n[f.id]?.[k]||0}/${n}</em><button data-n2="${f.id}:${k}:1" aria-label="More">+</button></span>`).join('')}<button class="all" data-n2="${f.id}:*:0">All warships</button></div>`).join(''):'<p>You have no ships at other worlds.</p>'}</div>
  <div class="row">${btn('station','Station them here','pri',Object.values(bring.n).some(q=>Object.values(q).some(n=>n>0))?'':'disabled')}${btn('buildsend',`Build a Lancer for ${w.n} (3 supply)`,'',M.econ[0].free>=3?'':'disabled')}${btn('unbring','Back')}</div>`}
function attack(i,only){sel=i;const f={};for(const q of myWar())f[q.id]=only?q.id===only:M.eta(q,i)<40;send={w:-1,to:i,f,s:{}};lastSheet='';if(view!=='sector')go('sector',i);sheet()}
$('sheet').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const w=W(sel),d=b.dataset;
  if(d.t){tab=d.t}if(d.p){const[k,v]=d.p.split(':');M.policy(w,k,v);chime(0)}
  if(d.st){const k=d.st,no=M.canStation(w,k);if(b.classList.contains('has')){if(b.dataset.sure){M.scrap(w,k);toast(`${STATIONS[k].n} taken down.`)}else{b.dataset.sure=1;b.querySelector('small').textContent='Tap again to remove';return}}else if(no)toast(no);else{M.station(w,k);chime(1);toast(`${STATIONS[k].n} raised over ${w.n}.`)}}
  if(d.sh){const no=M.canBuild(w,d.sh);if(no)toast(no);else{M.build(w,d.sh);chime(1);toast(`${SHIPS[d.sh].n} launched from ${w.n}.`,1600)}}
  if(d.n){const[k,n]=d.n.split(':'),f=M.at(W(send.w),0)[0];send.s[k]=cl((send.s[k]||0)+ +n,0,f?.ships[k]||0)}
  if(d.f)send.f[d.f]=!send.f[d.f];
  if(d.go!==undefined){target(+d.go);return}
  if(d.n2){const[i,k,n]=d.n2.split(':'),f=M.S.fl.find(f=>f.id===+i);if(f){const q=bring.n[i]??={};if(k==='*'){const all=war1(f),on=Object.keys(all).every(k=>q[k]===all[k]);bring.n[i]=on?{}:all}else q[k]=cl((q[k]||0)+ +n,0,f.ships[k]||0)}}
  switch(d.a){
    case'x':send=null;pick(-1);return;case'cancel':send=null;break;case'scout':dispatch('path',sel);break;case'settle':dispatch('ark',sel,'settle');break;
    case'send':{const f=M.at(w,0)[0],war=M.power(f.ships)>0;send={w:w.id,s:Object.fromEntries(Object.entries(f.ships).map(([k,n])=>[k,war&&(k==='path'||k==='ark')?0:n]))};if(view!=='sector')go('sector',w.id,{d:46});else Q.d=Math.max(Q.d,46);break}
    case'advice':M.order(w,M.advice(w));chime(1);toast(`${w.n}: ${POLICY.focus.o[w.pol.focus][0]}, ${POLICY.land.o[w.pol.land][0]}.`);break;case'keep':w.todo=0;break;
    case'bring':{bring={to:w.id,n:{}};send=null;break}case'unbring':bring=null;tab='shp';break;
    case'station':{let n=0,t=0;for(const i in bring.n){const f=M.S.fl.find(f=>f.id===+i),g=f&&M.send(f,w.id,bring.n[i]);if(g){n+=M.count(g);t=Math.max(t,g.dur)}}bring=null;tab='shp';chime(1);toast(n?`${n} ship${n>1?'s':''} will be stationed at ${w.n} within ${mmss(t)}.`:'No ships could leave.',4200);break}
    case'buildsend':dispatch('lan',w.id,'');break;
    case'fleet':{const f=myWar().sort((a,b)=>M.eta(a,sel)-M.eta(b,sel))[0];if(!f)toast('You have no warships free.');else{send={w:f.at,s:{...f.ships,ark:0,path:0}};target(sel)}break}
    case'envoy':{const no=M.envoyOk(w);if(no)toast(no);else{w.env=1;toast(`Envoys are on their way to ${w.n}.`)}break}
    case'attack':attack(sel);break;case'talk':powers(w.owner);break;case'watch':go('planet',sel);setTimeout(()=>look(sel),300);break;
    case'launch':{const t=W(send.to);if(t.owner>0)M.war(0,t.owner);let n=0;for(const f of myWar())if(send.f[f.id]){const s={...f.ships};delete s.ark;delete s.path;if(M.send(f,send.to,s,'take'))n++}send=null;chime(3);toast(n?`The fleet is under way to ${t.n}.`:'No ships could leave.');break}}
  lastSheet='';sheet();plate()};
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('button');if(b){b.classList.add('press');const f=()=>{b.classList.remove('press');removeEventListener('pointerup',f,true);removeEventListener('pointercancel',f,true)};addEventListener('pointerup',f,true);addEventListener('pointercancel',f,true)}},true);
/* battles */
function look(i){const b=M.S.ba.find(b=>b.w===i);if(!b||view!=='planet')return;watch=b;Object.assign(Q,{d:10.5,yaw:.2,pit:.3})}
function hud(){const e=$('battle'),b=watch;if(!b||view!=='planet'){e.hidden=true;return}const s=b.o[0]===0?0:b.o[1]===0?1:0,p=q=>b.u.filter(u=>u.s===q).reduce((a,u)=>a+u.hp*(u.atk?1:0),0);b.max??=[p(0)||1,p(1)||1];for(const q of[0,1])b.max[q]=Math.max(b.max[q],p(q));const nm=o=>o>=0?EMPIRES[o].n:W(b.w).n,cd=k=>Math.ceil((b['c'+k]||0)-b.t),bt=(k,n)=>`<button class="btn" data-b="${k}" ${cd(k)>0?'disabled':''}>${cd(k)>0?n+' in '+cd(k):n}</button>`,me=b.o.includes(0);
  const h=`<div class="side"><b style="color:${s||!0?EMPIRES[Math.max(0,b.o[s])].c:''}">${nm(b.o[s])}</b><i><s style="width:${p(s)/b.max[s]*100}%;background:${EMPIRES[Math.max(0,b.o[s])].c}"></s></i></div><div class="side r"><b style="color:${b.o[1-s]>=0?EMPIRES[b.o[1-s]].c:'#d9d2c2'}">${nm(b.o[1-s])}</b><i><s style="width:${p(1-s)/b.max[1-s]*100}%;background:${b.o[1-s]>=0?EMPIRES[b.o[1-s]].c:'#d9d2c2'}"></s></i></div>${me?`<div class="row">${bt('fire','Concentrate fire')}${bt('guard','Raise shields')}${bt('help','Call reinforcements')}${s===0?'<button class="btn" data-b="run">Retreat</button>':''}</div>`:''}`;e.hidden=false;if(e._h!==h)patch(e,e._h=h)}
$('battle').onclick=e=>{const k=e.target.dataset?.b,b=watch;if(!k||!b)return;const s=b.o[0]===0?0:1;if(k==='run'){M.retreat(b);return}if(k==='fire'){b.boost[s]=5;b.cfire=b.t+22;chime(3)}if(k==='guard'){b.guard[s]=6;b.cguard=b.t+24;chime(1)}
  if(k==='help'){const f=myWar().sort((a,c)=>M.eta(a,b.w)-M.eta(c,b.w))[0];b.chelp=b.t+12;if(!f)return toast('No other warships are free.');const q={...f.ships};delete q.ark;delete q.path;const g=M.send(f,b.w,q,'take');if(g)toast(`Help from ${W(g.at).n} in ${Math.ceil(g.dur)} seconds.`)}hud()};
/* other empires */
function powers(only){const m=$('menu');m.hidden=false;m.dataset.k='pow';const L=M.foes().filter(o=>(M.S.met[o]||M.S.dead[o]===1)&&(!only||o===only));m.innerHTML=`<button class="x" data-q="x" aria-label="Close">×</button><h2>${only?EMPIRES[only].lead:'Other powers'}</h2>`+(L.length?L.map(o=>{const E=EMPIRES[o],e=M.econ[o],r=M.S.rel[0][o];if(M.S.dead[o])return`<div class="pw"><div><b>${E.n}</b><p>Gone. Its worlds have new owners.</p></div></div>`;const w=M.atWar(0,o),st=w?'At war':M.trades(0,o)?'Trade partner':M.pacted(0,o)?'Pact signed':r<-25?'Hostile':r<5?'Wary':'Friendly',B=(k,n,no,c='')=>`<button class="btn ${c}" data-d="${k}:${o}" ${no?'data-no="'+no+'"':''} ${no?'aria-disabled="true"':''}>${n}</button>`;
    return`<div class="pw" style="--c:${E.c}">${portrait({c:E.coat,hair:E.hair,hat:E.hat})}<div><b>${E.n}</b><p>${E.lead}. ${st}. ${e.worlds} world${e.worlds>1?'s':''}, fleet strength ${esc(e.pow)}.${E.fort?' Every world it holds is fortified.':''}${M.vet(o)>1?` Veteran crews, ${Math.round(M.vet(o)*100-100)}% stronger ship for ship.`:''} A treaty brings ${M.dealText(o)}.</p><i class="rel"><s style="left:${cl((r+100)/2,2,98)}%"></s></i><div class="row">${w?B('peace','Offer peace',M.odds('peace',o)):(M.trades(0,o)?'':B('tr','Open trade',M.odds('tr',o)))+(M.pacted(0,o)?'':B('pact','Sign a pact',M.odds('pact',o)))}${w?'':B('gift','Give a Lancer','')+B('war','Declare war','','bad')}</div></div></div>`}).join(''):'<p>You haven’t met anyone yet. Send a Pathfinder further out.</p>')}
/* where supply comes from, world by world */
function supply(){const m=$('menu');m.hidden=false;m.dataset.k='sup';const S=M.S,q=M.econ[0],L=M.mine().map(w=>[w,M.yields(w).sup]).sort((a,b)=>b[1]-a[1]),tr=S.tr.filter(p=>p.includes(0)).map(p=>p[0]||p[1]),old=m.scrollTop;
  m.innerHTML=`<button class="x" data-q="x" aria-label="Close">×</button><h2>Supply</h2><p><b>${pm(q.inc)} a minute</b> from ${L.length} world${L.length>1?'s':''}. It keeps coming for as long as you hold them, and it never runs back down.</p><p>${Math.floor(q.sup)} gathered so far. Ships and stations use ${q.used}, so <b>${q.free} is free</b>. When a ship is lost or a station comes down, its supply comes back.</p>
  ${L.map(([w,y])=>{const b=w.dev||0,lo=w.loy<55;return`<button class="fr sr" data-sw="${w.id}"><i class="orb" style="background-image:url(${WI[w.id]||''})"></i><div><b>${w.n}</b><small>${GRADE[M.ore(w)]} ore. ${b<.99?`Works ${Math.floor(b*100)}% built`:'Works finished'}${w.pol.focus==='ind'?'. Industry':''}${lo?'. Unhappy, so it makes less':''}</small></div><span><b>${pm(y)}</b></span></button>`}).join('')}
  ${tr.map(o=>(EMPIRES[o].deal||M.DEAL).sup?`<div class="fr"><i></i><div><b>${EMPIRES[o].n}</b><small>Trade</small></div><span><b>${pm((EMPIRES[o].deal||M.DEAL).sup)}</b></span></div>`:'').join('')}${q.levy>.05?`<div class="fr"><i></i><div><b>Emergency levy</b><small>Fades over a few minutes</small></div><span><b>${pm(q.levy)}</b></span></div>`:''}
  <p>To make more: hold more worlds, set worlds with rich ore to Industry, and keep them loyal.</p>`;m.scrollTop=old}
/* every ship you own, by where it is stationed */
function fleets(){const m=$('menu');m.hidden=false;m.dataset.k='flt';const S=M.S,at=M.mine().slice().sort((a,b)=>M.guard(b)-M.guard(a)),away=S.fl.filter(f=>!f.o&&f.to<0&&W(f.at).owner!==0),go=S.fl.filter(f=>!f.o&&f.to>=0);
  const row=(w,f)=>{const g=M.guard(w),t=S.plan?.w===w.id;return`<div class="fr ${t?'hot':''}"><i class="orb" style="background-image:url(${WI[w.id]||''})"></i><div><b>${w.n}</b><small>${f?list(f.ships):'No ships stationed'}${w.st.includes('yard')&&!w.owner?'. Shipyard':''}</small></div><span>${w.owner===0?`<small>Defense</small><b>${esc(g)}</b>`:'<small>Away</small>'}</span><div>${w.owner===0?`<button class="btn" data-fb="${w.id}">Bring ships</button>`:''}${f?`<button class="btn" data-fm="${w.id}">Move</button>`:''}</div></div>`};
  m.innerHTML=`<button class="x" data-q="x" aria-label="Close">×</button><h2>Fleets</h2><p>Ships stay stationed at a world until you move them. They defend it for as long as they are there. Every city also has guns of its own.</p>${at.map(w=>row(w,M.at(w,0)[0])).join('')}${away.map(f=>row(W(f.at),f)).join('')}${go.length?'<h3>On the way</h3>'+go.map(f=>`<p>${list(f.ships)} to <b>${W(f.to).seen?W(f.to).n:'an unknown world'}</b>, ${mmss((1-f.k)*f.dur)}</p>`).join(''):''}`}
/* menu */
function menu(msg=''){const m=$('menu');m.hidden=false;m.dataset.k='menu';const old=/github\.io$|^localhost$/.test(location.hostname);m.innerHTML=`<button class="x" data-q="x" aria-label="Close">×</button><h2>Menu</h2><p>One finger turns the view. Two fingers move it, and pinch to zoom. Pinch all the way in on a world to reach orbit, then its surface. With a mouse: drag to turn, right-drag to move, scroll to zoom.</p>
<div class="row"><button class="btn ${M.S.snd?'pri':''}" data-q="snd">Sound: ${M.S.snd?'on':'off'}</button><button class="btn" data-q="gfx">Graphics: ${['automatic','high','light'][M.S.gfx||0]}</button><button class="btn" data-q="diff">Rivals: ${M.DIFF[M.S.diff??1].n.toLowerCase()}</button></div>
<p>${['Rivals give long warnings and rest a long time between attacks.','Rivals give fair warning and rest between attacks.','Rivals are stronger, quicker to strike and slower to tire.'][M.S.diff??1]}</p>
<p>Your empire saves on this device. To move it, copy its code and paste it on the other one.</p><textarea id="code" aria-label="Empire code" placeholder="Paste an empire code here"></textarea>
<div class="row"><button class="btn" data-q="copy">Copy code</button><button class="btn" data-q="load">Load code</button><button class="btn" data-q="new">New empire</button></div>${old?'<p><a href="city/index.html">Play the original city builder</a>. Your city is still there.</p>':''}<p id="mm">${msg}</p>`}
let sure=0;$('menu').onclick=e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset.q,say=t=>$('mm').textContent=t;
  if(b.dataset.sw){$('menu').hidden=true;tab='pol';return focus(+b.dataset.sw,40)}
  if(b.dataset.fb||b.dataset.fm){const i=+(b.dataset.fb||b.dataset.fm);$('menu').hidden=true;tab='shp';if(view!=='sector')go('sector',i,{d:46});sel=i;focus(i,46);if(b.dataset.fb)bring={to:i,n:{}};else{const f=M.at(W(i),0)[0],war=M.power(f.ships)>0;send={w:i,s:Object.fromEntries(Object.entries(f.ships).map(([k,n])=>[k,war&&(k==='path'||k==='ark')?0:n]))}}lastSheet='';sheet();return}
  if(b.dataset.d){const[k,o]=b.dataset.d.split(':'),O=+o;if(b.dataset.no)return toast(b.dataset.no+' A gift helps.');if(k==='peace')M.peace(0,O);if(k==='tr'||k==='pact')M.sign(k,O);if(k==='gift')toast(M.gift(O)?`${EMPIRES[O].lead} is pleased.`:'You need a Lancer docked at Aurivane.');if(k==='war'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Are you sure?';return}M.war(0,O)}chime(1);powers();return}
  if(q==='x')$('menu').hidden=true;if(q==='snd'){M.S.snd^=1;menu();chime(1)}if(q==='diff'){M.S.diff=((M.S.diff??1)+1)%3;menu()}if(q==='gfx'){M.S.gfx=((M.S.gfx||0)+1)%3;gfx();menu()}
  if(q==='copy'){const c=btoa(JSON.stringify(M.S));$('code').value=c;(navigator.clipboard?.writeText(c)??Promise.reject()).then(()=>say('Copied.'),()=>{$('code').select();say('Select the code above and copy it.')})}
  if(q==='load')try{M.load(atob($('code').value.trim()));begun();$('menu').hidden=true;toast('Empire loaded')}catch{say('That code did not work. Check that you copied all of it.')}
  if(q==='new'){if(!sure){sure=1;b.textContent='Erase this empire?';setTimeout(()=>sure=0,4000)}else{sure=0;M.newGame();begun();$('menu').hidden=true}}};
$('more').onclick=()=>$('menu').hidden||$('menu').dataset.k!=='menu'?menu():$('menu').hidden=true;$('flts').onclick=()=>$('menu').hidden||$('menu').dataset.k!=='flt'?fleets():$('menu').hidden=true;$('pows').onclick=()=>$('menu').hidden||$('menu').dataset.k!=='pow'?powers():$('menu').hidden=true;

/* ───────── Conversations ───────── */
let talking=null;
function talk(lines,then,ask){talking={q:[...lines],then,ask};$('ui').classList.add('talk');$('menu').hidden=true;sheet();next()}
function next(){const c=talking,e=$('talk');if(!c)return;const l=c.q.shift();if(l){const p=l.p||CAST[l.who];e.innerHTML=`${portrait(p)}<div><b>${p.n}</b><small>${p.r}</small><p>${l.t}</p></div><button class="btn pri" data-n>${c.q.length||c.ask?'Next':'Close'}</button>`;e.hidden=false;return}
  if(c.ask){const a=c.ask;c.ask=null;c.pick=a.f;e.innerHTML=`<div class="ask"><p>${a.q}</p><div class="opts">${a.a.map(([t,d],i)=>`<button class="btn" data-i="${i}"><b>${t}</b><small>${d}</small></button>`).join('')}</div></div>`;e.hidden=false;return}
  e.hidden=true;talking=null;$('ui').classList.remove('talk');c.then?.();lastSheet='';sheet()}
$('talk').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i!==undefined)talking.pick?.(+b.dataset.i);chime(0);next()};
function title(a,b){const e=$('title');e.innerHTML=`<small>${a}</small><b>${b}</b>`;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),3300)}
function act(){const S=M.S;S.stage='intro';S.done=[];const a=ACTS[S.act];title('Act '+(S.act+1),a.t);goal();setTimeout(()=>talk(a.open,()=>{S.stage='play';save()}),1300)}
function chatter(){const S=M.S;if(talking||swap||watch||!$('menu').hidden)return;
  if(S.newSec){const k=S.newSec;S.newSec=0;opened(k);return}
  if(S.late){const L=S.late.filter(o=>!S.dead[o]);S.late=0;if(L.length){const w=W(M.capOf(L[0]));talk([{who:'sabine',t:`We missed something in the outer sectors. ${L.length>1?`There are ${L.length} more powers out there, each with a fleet`:`There’s another power out there, with a fleet`} and a capital kept carefully dark. ${L.length>1?'They’re':'It’s'} called ${L.map(o=>EMPIRES[o].n.replace('The ','the ')).join(' and ')}.`},{who:'oriane',t:'Better to introduce ourselves than be introduced. What they trade is worth having.'}],()=>w&&focus(w.id,60));return}}
  if(S.riseTalk){S.riseTalk=0;const L=(S.rose?.w||[]).map(W).filter(w=>w.reb);if(L.length){const n=L.map(w=>w.n),t=n.length>1?n.slice(0,-1).join(', ')+' and '+n.at(-1):n[0];S.speed=Math.min(1,S.speed||1);top();chime(3);if(view!=='sector')go('sector',L[0].id,{d:52});else focus(L[0].id,52);title(n.join(', '),'Uprising');setTimeout(()=>talk([{who:'dovan',t:[`${t} hauled your flag down this morning. No warning, no demands. Can’t say I’m astonished. Nobody asked them if they wanted to be part of all this.`,`It’s ${t}. The docks went first, then the council. They say they’ll run themselves from now on.`,`${t} ${n.length>1?'have':'has'} walked out. I know some of the people behind it. They’re not wicked. They’re tired.`][Math.random()*3|0]},{who:'sabine',t:`${n.length>1?'They’re':'It’s'} holding out alone, and nobody else will move in for five minutes. Send envoys or send me. A warship on station would have kept them steady.`}],save),1500);return}}
  if(S.hello?.length){const o=S.hello.shift(),E=EMPIRES[o];chime(2);talk([{p:{n:E.lead,r:E.n,c:E.coat,hair:E.hair,hat:E.hat},t:E.hi}]);return}
  if(S.ask!==null){const q=FINDS[S.ask];chime(2);talk([{who:'sabine',t:q.t}],null,{q:'What do we do?',a:q.a,f:i=>{M.find(i)}});return}
  if(S.offer){const o=S.offer.o,E=EMPIRES[o],k=S.offer.k;if(S.dead[o]||(k==='peace')!==M.atWar(0,o)){S.offer=null;return}talk([{p:{n:E.lead,r:E.n,c:E.coat,hair:E.hair,hat:E.hat},t:{peace:'This has gone on long enough. Call your ships home, and I’ll do the same.',tr:'We have things you need, and I suspect it runs the other way too. Shall we open the lanes?',pact:'I’d sooner not keep a fleet on your border. Put it in writing and I won’t have to.'}[k]}],null,{q:{peace:'Make peace?',tr:'Open trade?',pact:'Sign the pact?'}[k],a:[['Agree',{peace:'The war ends. Fleets go home',tr:`${M.dealText(o)[0].toUpperCase()+M.dealText(o).slice(1)} for you`,pact:'Neither side attacks the other'}[k]],['Refuse','They will remember it']],f:i=>M.answer(!i)})}}

/* a new sector joins the map: prepare its worlds behind a fade, then show it */
function opened(k){const q=SECTORS[k];$('fade').style.opacity=1;setTimeout(()=>{try{X.grow();X.faceAll(R)}finally{size()}
  if(view!=='sector'){view='sector';document.body.dataset.view='sector';rp.scene=X.sector;watch=null}send=bring=null;sel=-1;Object.assign(Q,{x:q.x,z:q.z,d:q.d||88,yaw:.2,pit:.85});Object.assign(V,Q,{d:(q.d||88)*1.4});lastSheet='';ladder();sheet();$('fade').style.opacity=0;title('A new region',q.n);chime(2);
  setTimeout(()=>talk(q.t.map((t,i)=>({who:i?'oriane':'sabine',t})),save),1500)},280)}
/* ───────── The advisor ───────── */
let adv=null;
function advise(){const S=M.S,e=M.econ[0];let a=null;
  if(!talking&&!watch){const b=S.ba.find(b=>b.o.includes(0)),inc=S.fl.filter(f=>f.o&&f.to>=0&&W(f.to).owner===0&&M.atWar(f.o,0)&&M.power(f.ships)).sort((a,b)=>(1-a.k)*a.dur-(1-b.k)*b.dur)[0],land=M.mine().find(w=>w.inv>0),cap=W(0),i=S.stage==='play'?M.goals().findIndex((g,i)=>!S.done[i]):-1;
    if(S.ready)a={t:'A discovery is ready.',b:'Choose it',f:discover,c:'good'};
    else if(b)a={t:`There is a battle over ${W(b.w).n}.`,b:'Watch',f:()=>{if(view==='planet'&&here===b.w)look(b.w);else{go('planet',b.w);setTimeout(()=>look(b.w),320)}},c:'bad'};
    else if(S.plan&&W(S.plan.w).owner===0){const p=S.plan,w=W(p.w),q=M.power(S.fl.filter(f=>f.o===p.o&&f.to<0).sort((a,b)=>M.power(b.ships)-M.power(a.ships))[0]?.ships||{},p.o),hp=M.power(S.fl.filter(f=>!f.o&&f.to===w.id).reduce((a,f)=>{for(const k in f.ships)a[k]=(a[k]||0)+f.ships[k];return a},{}),0),ok=M.guard(w)+hp>=q/1.12;a=ok?{t:`${EMPIRES[p.o].n} is eyeing ${w.n}, but its defense of ${esc(M.guard(w)+hp)}${hp?', counting ships on the way,':''} should put them off.`,b:'Look',f:()=>{tab='shp';focus(w.id)},c:'good'}:{t:`${EMPIRES[p.o].n} attacks ${w.n} in ${mmss(p.at-S.t)}. Their strength ${esc(q)}, yours there ${esc(M.guard(w)+hp)}${hp?' with ships on the way':''}.`,b:'Defend it',f:()=>{focus(w.id,40);bring={to:w.id,n:{}};lastSheet='';sheet()},c:'bad'}}
    else if(inc){const w=W(inc.to);a={t:`${EMPIRES[inc.o].n} reaches ${w.n} in ${Math.ceil((1-inc.k)*inc.dur)} seconds. Strength ${esc(M.power(inc.ships,inc.o))}, yours there ${esc(M.guard(w))}.`,b:'Send help',f:()=>{focus(w.id,40);bring={to:w.id,n:{}};lastSheet='';sheet()},c:'bad'}}
    else if(land)a={t:`Enemy troops are landing on ${land.n}.`,b:'Send help',f:()=>{focus(land.id,40);bring={to:land.id,n:{}};lastSheet='';sheet()},c:'bad'};
    else if(S.rose&&S.t-S.rose.t<300&&S.rose.w.some(i=>W(i).reb&&!W(i).env)&&(sel<0||!W(sel).reb))a={t:`${S.rose.w.filter(i=>W(i).reb).map(i=>W(i).n).join(', ')} broke away. Win them back by envoy or by fleet.`,b:'Show me',f:()=>focus(S.rose.w.find(i=>W(i).reb&&!W(i).env),46),c:'bad'};
    else if(M.actDone())a={t:`Act ${S.act+1} is complete.`,b:'Continue the story',f:()=>{S.act++;chime(2);act()},c:'good'};
    else if(e.food<0){const w=M.mine().filter(w=>w.id&&w.pol.land!=='gar').sort((a,b)=>M.soil(b)-M.soil(a))[0];a={t:`The empire is ${Math.ceil(-e.food)} short of food, so no city can grow.`,b:w?`Farm ${w.n}`:'Settle a new world',f:()=>{if(w){M.policy(w,'land','gar');focus(w.id);toast(`${w.n} is turning over to farmland.`)}else show('settle')},c:'bad'}}
    else if(M.waiting().length&&!(sel>=0&&W(sel).todo)){const L=M.waiting();a={t:L.length>1?`${L.length} worlds are waiting for orders.`:`${L[0].n} is waiting for orders.`,b:'Give orders',f:()=>{tab='pol';focus(M.waiting()[0].id,40)},c:'bad'}}
    else if(cap.owner===0&&cap.c>=M.landCap(cap)-.002&&cap.pol.land!=='all')a={t:'Aurivane has filled all the land its policy allows.',b:'Make it a world city',f:()=>{M.policy(cap,'land','all');focus(0);toast('Aurivane will keep spreading. It will need a lot more food.',4200)}};
    else if(!S.speed)a={t:'Time is paused.',b:'Resume',f:()=>{S.speed=1;top()}};
    else if(i>=0&&(sel<0||view!=='sector')&&!send)a={t:'Next: '+M.goals()[i].x+'.',b:'Show me',f:()=>show(M.goals()[i].act)}}
  adv=a;const h=a?`<span>${a.t}</span><button class="btn ${a.c==='bad'?'bad':'pri'}">${a.b}</button>`:'',n=$('need');n.hidden=!a;n.className='panel '+(a?.c||'');if(h!==lastNeed)patch(n,lastNeed=h)}
$('need').onclick=e=>{if(e.target.closest('button')){adv?.f();lastNeed='';advise()}};
function discover(){const c=M.choices();if(!c.length)return M.S.ready=0;talk([],null,{q:'Your scholars have finished. What should they bring you?',a:c.map(k=>[TECH[k][0],TECH[k][1]]),f:i=>{M.learn(c[i]);chime(2);toast(`${TECH[c[i]][0]}: ${TECH[c[i]][1]}.`,4200)}})}
const closest=f=>M.S.w.filter(f).sort((a,b)=>Math.min(...M.mine().map(q=>M.dist(q,a)))-Math.min(...M.mine().map(q=>M.dist(q,b))))[0];
function show(a){const S=M.S,open=(i,t)=>{tab=t||tab;focus(i)};
  if(a==='sector'){const n=M.nextSector();if(!n)return;if(view!=='sector')go('sector',0);pick(-1);Object.assign(Q,{x:n.x*.8,z:n.z*.8,d:n.d||95});return toast(`${n.n} opens once you hold ${n.need} worlds. You hold ${S.stats.worlds}. Settle, send envoys or conquer to get there.`,5200)}
  if(a==='chart'){const w=closest(w=>!w.seen&&!coming('path',w.id));return w?focus(w.id,40):toast('Every world is charted.')}
  if(a==='settle'){const w=M.S.w.filter(w=>w.seen&&w.owner===-1&&!coming('ark',w.id)).sort((a,b)=>M.soil(b)*1.3+M.ore(b)-M.soil(a)*1.3-M.ore(a))[0];return w?focus(w.id,40):show('chart')}
  if(a==='policy')return open(0,'pol');if(a==='cap'){open(0,'pol');return toast(W(0).pol.focus!=='gro'?'Set its purpose to Growth to spread faster.':'It is spreading. More food and higher loyalty help.',4000)}
  if(a==='farm'){const w=M.mine().filter(w=>w.id).sort((a,b)=>M.soil(b)-M.soil(a))[0];return w?(open(w.id,'pol'),toast(`${w.n} has the best soil you hold. Under Land, choose Farmland.`)):show('settle')}
  if(a==='exch'||a==='bast'||a==='halo'){const w=a==='halo'?W(0):M.mine().find(w=>!M.canStation(w,a))||W(0);return open(w.id,'orb')}
  if(a==='gate'){const w=M.mine().find(w=>!w.st.includes('jump')&&M.hosts(w).includes('jump')&&(M.gates().length||w.id===0))||M.S.w.find(w=>w.seen&&M.GATES.includes(w.id)&&w.owner!==0);if(!w)return;toast(w.owner===0?`${w.n} can hold a Jump gate. You need two for them to work.`:`${w.n} is a gate site. Hold it first.`,4500);return open(w.id,'orb')}
  if(a==='proud'){const w=closest(w=>w.seen&&M.proud(w));return w?focus(w.id,40):toast('No proud world has been charted yet. Send Pathfinders further out.',4500)}
  if(a==='mer'){if(!M.has(0,'meridian'))return toast('Meridians need a discovery. It comes after Sovereign hulls.',4500);return open(M.mine().find(w=>w.st.includes('yard'))?.id||0,'shp')}
  if(a==='sov'){if(!M.has(0,'sovereign'))return toast('Sovereigns need a discovery. Set worlds to Science, or build Observatories.',4500);return open(M.mine().find(w=>w.st.includes('yard'))?.id||0,'shp')}
  if(a==='sci'){toast('Set a world’s purpose to Science, or build an Observatory.',4200);return open(M.mine().sort((a,b)=>b.c*b.size-a.c*a.size)[1]?.id||0,'pol')}
  if(a==='indep'){const w=closest(w=>w.seen&&w.owner===-2);return w?focus(w.id,40):show('chart')}
  if(a==='talk')return S.stats.met?powers():show('chart');
  if(a==='war'){const w=M.S.w.filter(w=>w.seen&&w.owner>0).sort((a,b)=>M.guard(a)-M.guard(b))[0];return w?focus(w.id,40):show('chart')}}

/* ───────── Labels on the map ───────── */
const LB=[],SL=[];function labels(){const L=$('labels');while(LB.length<M.S.w.length){const d=document.createElement('div');L.append(d);LB.push(d)}
  if(view!=='sector'){L.hidden=true;return}L.hidden=false;const far=V.d>105;for(let i=M.S.w.length;i<LB.length;i++)LB[i].style.display='none';
  SECTORS.forEach((q,i)=>{if(!i)return;let d=SL[i];if(!d){d=SL[i]=document.createElement('div');d.className='sec';d.style.zIndex=1;L.append(d)}pv.set(q.x,1,q.z).project(cam);const shut=i>M.S.sec,on=(shut||V.d>210)&&pv.z<1&&Math.abs(pv.x)<1.05&&Math.abs(pv.y)<1.05;d.style.display=on?'':'none';if(!on)return;d.style.transform=`translate(-50%,-50%) translate(${((pv.x*.5+.5)*Wd).toFixed(1)}px,${((.5-pv.y*.5)*Hd).toFixed(1)}px)`;d._p=[(pv.x*.5+.5)*Wd,(.5-pv.y*.5)*Hd-(shut?22:13),q.n.length*4.6+6,shut?44:26];const h=`<b>${q.n}</b>${shut?`<small>${i===M.S.sec+1?`Opens at ${q.need} worlds`:'Beyond reach for now'}</small>`:''}`;if(d._h!==h)d.innerHTML=d._h=h});
  /* nearest and most urgent first; a name that would cover another waits until you zoom in */
  const bx=SL.filter(d=>d&&d.style.display!=='none'&&d._p).map(d=>d._p),rk=w=>w.id===sel?9:M.S.ba.some(b=>b.w===w.id)||M.S.plan?.w===w.id?8:w.owner===0&&w.todo?7:w.id===0?6:w.owner>0&&M.isCap(w)?5:w.reb?5:w.owner===0?3:w.owner>0?2.5:w.seen?2:1;
  for(const w of M.S.w.slice().sort((a,b)=>rk(b)-rk(a))){const d=LB[w.id];pv.set(w.x,X.lift(w)-X.rad(w)-.35,w.z).project(cam);{const X0=(pv.x*.5+.5)*Wd,Y0=(.5-pv.y*.5)*Hd,W2=w.seen?w.n.length*4.6+4:8,H2=V.d>105?17:32;if(pv.z<1&&V.d>58&&bx.some(b=>Math.abs(b[0]-X0)<b[2]+W2&&Y0<b[1]+b[3]&&b[1]<Y0+H2)){if(w.owner===0&&w.todo){d.style.display='';d.style.transform=`translate(-50%,0) translate(${X0.toFixed(1)}px,${Y0.toFixed(1)}px)`;const h='<i class="led"></i>';if(d._h!==h)d.innerHTML=d._h=h}else d.style.display='none';continue}bx.push([X0,Y0,W2,H2])}if(pv.z>1||Math.abs(pv.x)>1.1||Math.abs(pv.y)>1.1){d.style.display='none';continue}d.style.display='';d.style.transform=`translate(-50%,0) translate(${((pv.x*.5+.5)*Wd).toFixed(1)}px,${((.5-pv.y*.5)*Hd).toFixed(1)}px)`;
    const my=M.at(w,0).reduce((a,f)=>a+M.power(f.ships,0),0),b=M.S.ba.some(b=>b.w===w.id),led=w.owner===0&&w.todo?'<i class="led"></i>':'',h=!w.seen?'?':`${led}<b style="color:${w.owner>=0?EMPIRES[w.owner].c:w.owner===-2?'#d9d2c2':'#9fb0a8'}">${w.n}</b>${far?'':b?'<small class="hot">Battle</small>':M.S.plan?.w===w.id&&w.owner===0?`<small class="hot">Attack in ${mmss(M.S.plan.at-M.S.t)}</small>`:w.owner===0?`<small class="${my||w.st.includes('bast')?'':'gr'}">${my?`Ships ${M.at(w,0).reduce((a,f)=>a+M.count(f),0)}, d`:'No ships, d'}efense ${esc(M.guard(w))}</small>`:my?`<small>Fleet ${esc(my)}</small>`:w.owner>0?`<small>Guard ${esc(M.guard(w))}</small>`:w.owner===-2?`<small class="${w.reb?'hot':'gr'}">${w.reb?'Uprising':'Independent'}${w.env?`, ${Math.floor(w.join||0)}%`:''}</small>`:w.owner===-1&&V.d<60?`<small class="gr">Soil ${M.soil(w)}, ore ${M.ore(w)}</small>`:''}`;if(d._h!==h)d.innerHTML=d._h=h}}

/* ───────── Main loop ───────── */
let last=0,q4=0,sv=0,fr=0,ft=16,slowT=0,stopped=false;
function step(dt){
  const S=M.S;U.uT.value+=dt;if(!talking&&S.speed&&S.stage==='play'||S.ba.length&&!talking&&S.speed){let k=dt*S.speed;if(watch)k=Math.min(k,dt);while(k>0){M.tick(Math.min(.05,k));k-=.05}}
  if(watch&&!S.ba.includes(watch)){watch=null;Object.assign(Q,SPOT.planet)}
  camera(dt);X.territory(R);
  if(view==='sector')X.drawSector(dt,{sel,far:V.d>150,from:send&&send.to===undefined?send.w:-1});else if(view==='planet')X.drawOver(dt,W(here),watch);
  if(view==='surface'){const l=F.drawSurface(dt,cam,V,atm);atm.enabled=true;bloom.strength=.1+.24*l.nt;R.toneMappingExposure=1.02+.12*l.nt;if(fr%(cheap?12:6)===0)R.shadowMap.needsUpdate=true}else{atm.enabled=false;U.uNight.value=.62;U.uDay.value=0;bloom.strength=view==='sector'?.26:.22;R.toneMappingExposure=1.06}
  M.fx.length=0;labels();
  q4+=dt;if(q4>.25){q4=0;if(M.check())chime(2);while(M.news.length){const n=M.news.shift();if(n.k==='bad'&&/gathering a fleet|declared war/.test(n.m)&&M.S.speed>1){M.S.speed=1;top()}toast(n.m,n.k==='bad'?5600:3600);if(n.k==='bad'||n.k==='battle')chime(3);if(n.k==='good')chime(2)}chatter();plate();goal();advise();sheet();hud();if(!$('menu').hidden&&$('menu').dataset.k==='pow'&&fr%8===0&&0)powers()}
  sv+=dt;if(sv>6){sv=0;save();ladder()}}
let half=0,skip=0;
function frame(t){if(stopped)return;requestAnimationFrame(frame);if(half&&(skip^=1))return;const raw=t-last;last=t;if(raw<=0)return;const dt=Math.min(.05,raw/1000);fr++;step(dt);comp.render(dt);
  if(M.S.gfx)return;if(raw<250)ft+=(raw-ft)*.04;if(fr>45&&t-slowT>1200){const m=Math.min(devicePixelRatio||1,1.75);if(half?ft>40:ft>21){slowT=t;ft=half?33:17;if(pr>1.05){pr=Math.max(1,pr*.86);size()}else if(!cheap){cheap=1;atm.shared.on.value=0;U.uRoom.value=0}else if(!half){half=1;ft=33}else if(pr>.75){pr*=.88;size()}}else if(ft<17.6&&!cheap&&pr<m-.05&&t-slowT>9000){pr=Math.min(m,pr*1.07);size();slowT=t}}}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();save();stopped=true;$('fade').style.opacity=1;$('boot').style.opacity=1;$('boot').style.pointerEvents='auto';$('bootmsg').innerHTML='The graphics stopped. Your empire is saved.<br><button class="btn pri" onclick="location.reload()">Reopen</button>'});
function begun(){const c=M.S.w[0];send=bring=null;sel=-1;watch=null;talking=null;$('talk').hidden=true;$('ui').classList.remove('talk');M.news.length=0;Object.assign(Q,{x:c.x,z:c.z},SPOT.sector);if(view!=='sector'){view='sector';rp.scene=X.sector}Object.assign(V,Q,{d:95});here=0;gfx();top();ladder();plate();goal();lastSheet='';sheet();if(M.S.stage==='intro')act();if(M.S.relief){delete M.S.relief;setTimeout(()=>talk([{who:'sabine',t:'I’ve talked everyone into a ceasefire. Five minutes, no attacks. And I’ve brought in five Lancers from the reserve. They’re stationed at home until you say otherwise.'},{who:'sabine',t:'From here on, nobody hits us without warning. When they start gathering ships, you’ll hear it from me. Open Fleets to see where everyone’s stationed, and to move them.'}]),900)}save()}
/* prepare every scene's shaders while the title is up, so nothing stalls on first use */
function warm(){try{F.openSurface(W(0));R.compile(X.sector,cam);R.compile(X.over,cam);R.compile(F.ground,cam);for(const s of[X.over,F.ground]){rp.scene=s;R.shadowMap.needsUpdate=true;step0(s);comp.render(.016)}}catch(e){console.warn(e)}rp.scene=X.sector}
const step0=s=>{cam.position.set(0,30,60);cam.lookAt(0,0,0);cam.updateMatrixWorld();if(s===X.over)X.drawOver(.016,W(0),null);else F.drawSurface(.016,cam,V,atm)};
function start(d){
  let ok=false;for(const s of[d?.reach,(()=>{try{return localStorage.getItem(KEY)}catch{}})()])if(s&&!ok)try{M.load(s);ok=true}catch{}
  if(!ok)M.newGame();setRenderer(R);const sky=X.makeSky(R);for(const s of[X.sector,X.over])s.background=sky;
  {const t=studio(R);for(const q of[X.sector,X.over,F.ground])q.environment=t;X.sector.environmentIntensity=X.over.environmentIntensity=.8}
  X.makeSector();X.makeOver();F.init();U.uNight.value=.62;X.thumbs(R,TH,WI);X.openPlanet(W(0));warm();document.body.dataset.view='sector';$('ui').hidden=false;begun();R.shadowMap.needsUpdate=true;$('boot').style.opacity=0;$('fade').style.opacity=0;
  requestAnimationFrame(t=>{last=t;requestAnimationFrame(frame)})}
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
const hot=window.claude?.hot;hot?.snapshot?.(()=>({reach:JSON.stringify(M.S)}));
window.__g={comp,stop(){stopped=true},step,render:()=>comp.render(.016),run(n,dt=.05){for(let i=0;i<n;i++)step(dt)},M,X,F,go,look,pick,focus,show,act,Q,V,R,next,attack,powers,advise,sheet,get view(){return view},get talking(){return talking},get watch(){return watch},fleets,menu,supply,chatter,set tab(t){tab=t;lastSheet='';sheet()}};
hot?.ready?hot.ready(start):start(hot?.data);
if('serviceWorker' in navigator&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('sw.js').catch(()=>{});
