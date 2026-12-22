// Aurivane: rules, drawing, camera and interface.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {PI,G,MAXT,SEC,WARDS,PLOTS,NEAR,KINDS,CATS,RELICS,wardAt} from './data.js';
import {U,mat} from './material.js';
import {SHAPES,geoOf,deckGeo} from './shapes.js';
import {height,terrain,water,skyDome,wildTrees,fogU} from './world.js';
import {AtmospherePass} from './post.js';
import {CHAPTERS,CAST,portrait} from './story.js';
import {orb,ocam,pU,planet,worlds,labels} from './planet.js';

/* ───────── Instance batches ───────── */
const scene=new THREE.Scene();
class Batch{
  constructor(geo,cap,shadow=true){this.geo=geo;this.shadow=shadow;this.n=0;this.make(cap);}
  make(cap){const old=this.mesh;this.cap=cap;const g=this.geo.clone();this.info=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);g.setAttribute('aInfo',this.info);
    const m=this.mesh=new THREE.InstancedMesh(g,mat,cap);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);m.frustumCulled=false;m.castShadow=m.receiveShadow=this.shadow;
    if(old){m.instanceMatrix.array.set(old.instanceMatrix.array);this.info.array.set(old.geometry.attributes.aInfo.array);m.instanceColor.array.set(old.instanceColor.array);scene.remove(old);old.geometry.dispose();old.dispose();}
    m.count=0;scene.add(m);}
  put(x,y,z,a,sx,sy,seed,lit,dep,tier,col){
    if(this.n>=this.cap)this.make(this.cap*2);const i=this.n++,M=this.mesh.instanceMatrix.array,o=i*16,c=Math.cos(a)*sx,s=Math.sin(a)*sx;
    M[o]=c;M[o+1]=0;M[o+2]=-s;M[o+3]=0;M[o+4]=0;M[o+5]=sy;M[o+6]=0;M[o+7]=0;M[o+8]=s;M[o+9]=0;M[o+10]=c;M[o+11]=0;M[o+12]=x;M[o+13]=y;M[o+14]=z;M[o+15]=1;
    const I=this.info.array,j=i*4;I[j]=seed;I[j+1]=lit;I[j+2]=dep;I[j+3]=tier;const C=this.mesh.instanceColor.array,k=i*3;C[k]=col[0];C[k+1]=col[1];C[k+2]=col[2];}
  begin(){this.n=0;}
  end(){const m=this.mesh;m.count=this.n;m.visible=this.n>0;m.instanceMatrix.needsUpdate=this.info.needsUpdate=m.instanceColor.needsUpdate=true;}
}
const STONE=['#e3d6bb','#d8c6a6','#cfc7b2','#c9b093','#b9c2b0','#dcc3ae','#a99f8d','#7f8d86'].map(h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]});
const B={};

/* ───────── State ───────── */
const KEY='aurivane.save.v3',OLD=['aurivane.save.v2','aurivane.save.v1'],$=i=>document.getElementById(i),rnd=Math.random,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let S,T,tops,deckY,deckR,topSm,sel=null,tool=null,view=null,undo=[],dirty=true,shapeDirty=true,stats={};
const neighbours=w=>{const W=WARDS[w];if(!w)return[1,2,3,4,5,6,7,8];const s=(W.s+1)%8,q=(W.s+7)%8;return W.band===1?[0,1+s,1+q,w+8]:[w-8,9+s,9+q]};
const mk=(k,l=4,s=rnd())=>({k,l,s,h:.01});
function fresh(mode='story'){
  S={time:.31,sun:0,pace:1,relics:0,seen:[],stew:0,snd:S?.snd||0,gfx:S?.gfx||0,vis:0,mode,ch:0,stage:'intro',done:[],fx:{},sea:0};T=[Array(PLOTS.length).fill(null)];tops=WARDS.map(()=>-1);reset();
}
function reset(){deckY=tops.map((_,w)=>Array.from({length:MAXT},(_,t)=>t*G));deckR=tops.map(()=>Array(MAXT).fill(1));topSm=tops.map(t=>Math.max(0,t));undo=[];raiseWait={};sel=null;view=null;dirty=true;for(const L of T)for(const o of L)if(o)o.h=0.01;}
const auto=p=>{if(!p)return'crown';if(S.mode==='story'&&!S.ch)return'hab';const w=PLOTS[p].w,r=rnd(),e=[.34,.18,.42,.24][w%4],f=[.1,.3,.08,.2][w%4];return r<e?'exc':r<e+f?'fnd':'hab'};
const pack=()=>JSON.stringify({v:3,S,tops,L:T.map(L=>L.map(o=>o?[o.k,o.l,Math.round(o.s*999)/999,o.r|0,o.q??-1]:0))});
function unpack(j){const d=typeof j==='string'?JSON.parse(j):j;if(![1,2,3].includes(d.v)||d.tops.length!==WARDS.length||!Array.isArray(d.L))throw 0;
  const L=d.L.map(L=>L.map(o=>{if(!o)return null;if(!KINDS[o[0]])throw 0;const q={k:o[0],l:o[1],s:o[2],h:.01};if(o[3])q.r=1;if(o[4]>=0)q.q=o[4];return q}));S=d.S;if(d.v<3)Object.assign(S,{mode:'free',ch:0,stage:'play',done:[],fx:{},sea:0});tops=d.tops;T=L;reset();}
const save=()=>{try{localStorage.setItem(KEY,pack())}catch{}};

/* ───────── Rules ───────── */
const full=w=>{const t=tops[w];if(t<0)return 0;let a=0;for(const p of WARDS[w].p){const o=T[t][p];a+=o?(KINDS[o.k].auto?o.l/4:1):0}return a/WARDS[w].p.length};
const vtop=w=>view===null?tops[w]:Math.min(view,tops[w]);
const free=()=>S.mode!=='story'||S.ch>=CHAPTERS.length-1;
const chap=()=>CHAPTERS[Math.min(S.ch,CHAPTERS.length-1)];
const open=w=>free()||chap().wards.includes(w);
const cap=()=>free()?MAXT-1:chap().cap;
const opensIn=w=>CHAPTERS.findIndex(c=>c.wards.includes(w))+1;
/* A ward may stand at most two tiers above its lowest neighbor. The lowest ward can always rise, so wards can never block each other. */
function canRaise(w){const t=tops[w];if(t<0)return'Nobody has settled this ward yet.';if(t>=MAXT-1)return'This ward has reached the highest tier.';
  if(t>=cap())return`The plan allows ${ROM[cap()+1]==='I'?'only tier I':'up to tier '+ROM[cap()+1]} for now. Finish this chapter to go higher.`;
  if(stats.load+1>stats.foot)return'The foundations are at their limit. Build a Buttress first.';
  const low=neighbours(w).filter(q=>tops[q]>=0).sort((a,b)=>tops[a]-tops[b])[0];
  if(low!==undefined&&t+1>tops[low]+2)return`${WARDS[low].n} is too far below. Raise it first.`;return''}
function tally(){
  let pop=0,load=0;const n={},X=S.fx||{},st=S.mode==='story';let power=(st?40:100)-(X.lamps?60:0)+(X.upper?60:0),transit=(st?90:100)+(X.ferries?120:0),green=(st?60:120)+(X.growers?120:0),foot=st?2:10,def=X.watch?200:0,el=0;
  T.forEach((L,t)=>L.forEach((o,p)=>{if(!o)return;const K=KINDS[o.k];n[o.k]=(n[o.k]||0)+1;
    if(K.auto){el+=o.l;pop+=K.pop[o.l]*(t<tops[PLOTS[p].w]&&!o.r&&!X.lamps?.7:1)}else{power+=K.power||0;transit+=K.transit||0;green+=K.green||0;foot+=K.foot||0;def+=K.def||0}if(o.r)n.lit=(n.lit||0)+1}));
  for(const t of tops)load+=Math.max(0,t);pop*=(X.homes?1.1:1)*(X.answer?1.1:1);const cnt=(a,b,k)=>tops.slice(a,b).filter(t=>t>=k).length;
  stats={pop,power,transit,green,foot,def,load,n,el,top:Math.max(0,...tops),wards:tops.filter(t=>t>=0).length,
    r:{Power:power/(el||1),Transit:transit/(el*.8||1),Greenery:green/(el*.5||1),Footing:load?foot/load:9},use:{Power:[power,el],Transit:[transit,el*.8],Greenery:[green,el*.5],Footing:[foot,load]},
    inner:cnt(0,9,0),inner1:cnt(0,9,1),outer:cnt(9,17,0),t1:cnt(0,17,1),t2:cnt(0,17,2),crown:Math.max(0,tops[0])};
  const q=stats.r,m=Math.min(q.Power,q.Transit,q.Greenery);stats.ok=[q.Power,q.Transit,q.Greenery].filter(v=>v>=1).length;stats.health=m>=1?1:m>=.8?.45:0;
}
const unlocked=k=>S.mode!=='story'||(KINDS[k].ch||0)<=S.ch;
function checkGoals(){if(S.mode!=='story'||S.stage!=='play')return;let hit=0;
  chap().goals.forEach((g,i)=>{if(S.done[i])return;const[h,n]=g.f(stats,S);if(h>=n){S.done[i]=1;hit=1;toast('Done: '+g.x,2600)}});if(hit)chime(2);if(hit&&chapterDone()&&tool){tool=null;cards()}goalUI()}
const chapterDone=()=>S.mode==='story'&&S.stage==='play'&&chap().close.length>0&&chap().goals.every((g,i)=>S.done[i]);
let raiseWait={},lastRaise=-99,clock=0,acc=0;const WAIT=30;
const found=w=>{tops[w]=0;deckY[w][0]=0;deckR[w][0]=.01};
function raise(w,force){
  const why=canRaise(w);if(why){if(force)toast(why);return false}
  const t=tops[w]+1;T[t]??=Array(PLOTS.length).fill(null);tops[w]=t;deckY[w][t]=t*G;deckR[w][t]=.01;const P=WARDS[w].p;
  for(const p of P){const o=T[t-1][p];if(o&&KINDS[o.k].sky){T[t][p]=o;T[t-1][p]={k:'pier',l:4,s:rnd(),h:9.4}}}
  if(!T[t-1].some((o,p)=>o?.q>=0&&PLOTS[p].w===w)&&(w%2===t%2||t<2)){const c=P.filter(p=>T[t-1][p]&&T[t-1][p].k!=='pier');if(c.length){const o=T[t-1][c[rnd()*c.length|0]];o.q=(S.relicNo=(S.relicNo||0)+1)%RELICS.length}}
  undo=[];if(sel&&PLOTS[sel.p].w===w)select(null);dirty=true;raiseWait[w]=0;lastRaise=clock;tally();dial();
  toast(`${WARDS[w].n} rises to tier ${ROM[t+1]}`,2200);chime(1);return true}
/* one building step: start a neighbor plot or add a floor, lowest floors first */
function growOne(){
  let best=[],hi=-1;for(let p=0;p<PLOTS.length;p++){const w=PLOTS[p].w,t=tops[w];if(t<0||deckR[w][t]<1)continue;const o=T[t][p];let v;
    if(!o){if(!NEAR[p].some(q=>T[t]?.[q])&&(t<1||WARDS[w].p.some(q=>T[t][q])))continue;v=2+rnd()*3}else if(KINDS[o.k].auto&&o.l<4)v=4.4-o.l+rnd()*2.4;else continue;if(v>hi){hi=v;best=p}}
  if(hi<0)return false;const t=tops[PLOTS[best].w],o=T[t][best];if(o)o.l++;else T[t][best]=mk(auto(best),1);dirty=true;return true}
const running=()=>S.pace&&!talking;
function sim(dt){
  if(!running())return;clock+=dt*S.pace;acc+=dt*S.pace*(S.mode==='story'?.75:1.6)*stats.health*(S.fx?.shops?1.25:1)*(1+stats.wards*.045);let n=Math.min(12,Math.floor(acc));acc-=Math.floor(acc);
  while(n-->0)if(!growOne())break;
}
/* the ward that will rise next, if any */
const readyWard=()=>[...WARDS.keys()].filter(w=>tops[w]>=0&&tops[w]<cap()&&full(w)>.985&&deckR[w][tops[w]]>=1).sort((a,b)=>tops[a]-tops[b]||a-b)[0];
let slow=0;
function rules(){ // four times a second
  tally();if(running()){
    slow++;if(slow%Math.max(1,Math.round(32/S.pace))===0&&stats.health===1)for(let w=0;w<17;w++)if(tops[w]<0&&open(w)&&neighbours(w).some(q=>full(q)>.6||tops[q]>0)){let c=WARDS[w].p.filter(p=>NEAR[p].some(q=>T[Math.max(0,tops[PLOTS[q].w])]?.[q]));if(!c.length)c=WARDS[w].p;found(w);const p=c[rnd()*c.length|0];T[0][p]??=mk(auto(p),1);dirty=true;toast(`People are settling ${WARDS[w].n}`);break}
    const w=readyWard();if(w!==undefined&&!canRaise(w)&&stats.health===1&&!tide){raiseWait[w]=(raiseWait[w]||0)+.25*S.pace;if(raiseWait[w]>=WAIT)raise(w)}
    if(S.stew&&slow%4===0){const R=stats.r,need=R.Power<1.05?'sun':R.Transit<1.05&&unlocked('mast')?'mast':R.Greenery<1.05?'gar':R.Footing<1.2&&unlocked('but')?'but':0;
      if(need){const spot=ok=>PLOTS.map((_,p)=>p).filter(p=>p&&tops[PLOTS[p].w]>=0&&ok(T[tops[PLOTS[p].w]][p]));let c=spot(o=>!o||o.l<3);if(!c.length)c=spot(o=>KINDS[o.k].auto);if(c.length){const p=c[rnd()*c.length|0];T[tops[PLOTS[p].w]][p]=mk(need);dirty=true}}}
  }
  checkGoals();hud();advise();if(tool)aim();if(sel)card();
}
function canPlace(k,t,p){const K=KINDS[k],w=PLOTS[p].w,o=T[t]?.[p];
  if(K.one&&stats.n[k])return`${K.n} already stands. Clear it first to move it.`;
  if(o&&KINDS[o.k].one)return`Clear ${KINDS[o.k].n} first.`;
  if(!open(w))return`${WARDS[w].n} hasn’t been surveyed yet. It opens in chapter ${opensIn(w)}.`;
  if(tops[w]<0)return K.under?'Lower city buildings go on a buried tier.':'';
  if(t===tops[w]&&deckR[w][t]<1)return'The deck is still being laid.';
  if(t<tops[w]){if(!K.under&&!K.low)return'This tier is buried. Lower city buildings and Buttresses fit here.';if(o?.k==='pier')return'This pier is holding up a building above.'}
  else if(K.under)return'Lower city buildings go on a buried tier. Pick one on the dial first.';
  if(o?.k===k&&o.l===4)return`There is already a ${K.n} here.`;return''}
function place(k,t,p){const why=canPlace(k,t,p);if(why){toast(why);return}const w=PLOTS[p].w,prev=T[t][p];
  undo.push({t,p,prev,w,was:tops[w]});if(undo.length>40)undo.shift();if(tops[w]<0)found(w);
  const o=mk(k);if(prev?.q>=0)o.q=prev.q;T[t][p]=o;dirty=true;tally();checkGoals();hud();if(K1(k)||stats.n[k]&&S.mode==='story'&&!wants(k))tool=null;cards();advise();chime(0)}
const K1=k=>KINDS[k].one;
/* keep the tool in hand while the city still needs more of it */
const wants=k=>KINDS[k].auto&&stats.health===1&&stats.n[k]>1||Object.entries(FIXES).some(([n,f])=>f===k&&stats.r[n]<1.1)||chap().goals.some((g,i)=>!S.done[i]&&g.act===k);
function doUndo(){const u=undo.pop();if(!u)return toast('Nothing to undo.');T[u.t][u.p]=u.prev;if(u.prev)u.prev.h=.01;if(u.was>=0||!WARDS[u.w].p.some(p=>T[0][p]))tops[u.w]=u.was;dirty=true;tally();cards();select(null)}

/* ───────── Renderer and scenery ───────── */
const canvas=$('view'),R=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;const MOBILE=navigator.maxTouchPoints>1;R.shadowMap.autoUpdate=false;R.toneMapping=THREE.NeutralToneMapping;
const cam=new THREE.PerspectiveCamera(38,1,1.5,2600);
const sun=new THREE.DirectionalLight(0xfff0d8,3),hemi=new THREE.HemisphereLight(0xbfe0e2,0x6b5a45,1);scene.add(sun,sun.target,hemi);
sun.castShadow=true;sun.shadow.mapSize.set(MOBILE?2048:3072,MOBILE?2048:3072);sun.shadow.bias=-.0005;sun.shadow.normalBias=.1;sun.shadow.radius=1.6;
scene.fog=new THREE.FogExp2(0xd8d6c0,.0024);
const skyU={sd:{value:new THREE.Vector3()},hz:{value:new THREE.Color()},zn:{value:new THREE.Color()},nt:{value:0},ud:{value:0},t:U.uT,sc:{value:new THREE.Color()},cg:{value:0}};
const sky=skyDome(skyU);scene.add(sky);
{ // soft studio light for the brass to reflect
  const e=new THREE.Scene();e.add(new THREE.Mesh(new THREE.SphereGeometry(10,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(vec3(.10,.10,.08),vec3(1.,.82,.58),smoothstep(-.12,.06,y));c=mix(c,vec3(.32,.5,.55),smoothstep(.05,.7,y));c+=vec3(2.6,1.9,1.2)*pow(max(dot(n,normalize(vec3(.7,.35,.4))),0.),24.);gl_FragColor=vec4(c,1.);}'})));
  const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(e,.03).texture;pm.dispose();}
Object.keys(SHAPES).forEach(n=>B[n]=new Batch(geoOf(n),n==='far'||n==='tuft'?1700:24,!['far','tuft','gull','spot','lamp'].includes(n)));
B.skiff.mesh.castShadow=false;
B.d0=new Batch(deckGeo(0,8,2*PI),16);B.d1=new Batch(deckGeo(8,26,SEC),110);B.d2=new Batch(deckGeo(26,48,SEC),110);
terrain(scene,mat,Batch);const sea=water(scene,skyU),seaY=()=>-3.5+5*(S?.sea||0);
/* the wider city: towns spread over the mainland once Aurivane is large */
const FAR=[];{let s=7;const q=()=>(s=(s*16807)%2147483647)/2147483647;while(FAR.length<1500){const a=q()*2*PI,r=82+Math.pow(q(),1.35)*330,x=Math.round(Math.cos(a)*r/7)*7,z=Math.round(Math.sin(a)*r/7)*7,y=height(x,z);const k=q(),m=Math.sin(x*.021+2)*Math.cos(z*.018)+.35*Math.sin(x*.06+z*.05);if(y<-1.6||y>24||FAR.some(f=>f.x===x&&f.z===z)){if(q()<.0005)break;continue}FAR.push({x,z,y,r:Math.hypot(x,z),h:(3+q()*7+Math.max(0,m)*17*q())*(r<120?.75:1.1),s:k,c:STONE[q()*8|0]});}FAR.sort((a,b)=>a.r-b.r)}
const WILD=wildTrees(),LEAF=['#6f8f3c','#5d8440','#83983f','#4f7a45','#9a9a45'].map(h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]}),PINE=['#3d6a45','#35603f','#48744a'].map(h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]});
B.wtree=new Batch(geoOf('tree'),2400,false);B.wpine=new Batch(geoOf('pine'),2400,false);B.wtree.mesh.castShadow=B.wpine.mesh.castShadow=false;
/* trees planted in the medians of finished streets */
const MED=[];[14,20,35,41,47.6].forEach(r=>{const n=Math.round(r*2*PI/3.1);for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI,f=(a/SEC)%1*SEC*r;if(Math.min(f,SEC*r-f)<1.9)continue;const x=Math.cos(a)*r,z=Math.sin(a)*r;MED.push({x,z,w:wardAt(x,z),a:i*1.7,s:.36+.12*((i*7)%5)/5,c:i%5})}});
/* street lamps along the avenues and the ring road */
const LAMPS=[];for(let i=0;i<8;i++)for(let r=9.5;r<47;r+=4.2)for(const o of[-1.05,1.05]){if(r>25.5&&r<29.5)continue;const a=i*SEC,x=Math.cos(a)*r-Math.sin(a)*o,z=Math.sin(a)*r+Math.cos(a)*o;LAMPS.push({x,z,w:wardAt(x,z)})}
[26.3,28.7].forEach(r=>{for(let i=0;i<40;i++){const a=(i+.5)/40*2*PI,x=Math.cos(a)*r,z=Math.sin(a)*r;LAMPS.push({x,z,w:wardAt(x,z)})}});
const GRASS=['#7f9a3e','#94a548','#6b8a3a','#a8a552'].map(h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]});let isleKey='';
function drawIsle(){const wet=seaY(),key=tops.map(t=>t<0?0:1).join('')+wet.toFixed(1);if(key===isleKey)return;isleKey=key;const dry=t=>t.y>wet-.1;
  B.itree.begin();B.ipine.begin();B.tuft.begin();B.rock.begin();
  for(const t of WILD.isle)if(tops[wardAt(t.x,t.z)]<0&&dry(t))(t.p?B.ipine:B.itree).put(t.x,t.y,t.z,t.a,t.s,t.s*1.05,t.c,0,0,0,(t.p?PINE:LEAF)[(t.p?3:5)*t.c|0]);
  for(const t of WILD.tufts){const w=wardAt(t.x,t.z);if((w<0||tops[w]<0)&&dry(t))B.tuft.put(t.x,t.y,t.z,t.a,t.s,t.s,t.c,0,0,0,GRASS[t.c*4|0])}
  for(const t of WILD.rocks)B.rock.put(t.x,t.y,t.z,t.a,t.s,t.s,.4,0,0,0,STONE[6]);
  B.itree.end();B.ipine.end();B.tuft.end();B.rock.end()}
B.itree=new Batch(geoOf('tree'),340);B.ipine=new Batch(geoOf('pine'),200);
let farN=-9,farT=0;
function drawFar(){const b=B.far,F=farT;b.begin();for(let i=0;i<FAR.length&&i<F;i++){const f=FAR[i];if(f.y<seaY()+.4)continue;const k=clamp((F-i)/70,.05,1);b.put(f.x,f.y-.6,f.z,0,1+f.s*.35,f.h*k*(1+stats.top*.1),f.s,.5,0,0,f.c)}b.end();U.uUrban.value=F>1?FAR[Math.min(FAR.length-1,F|0)].r:0;
  B.wtree.begin();B.wpine.begin();for(const t of WILD.out)if(t.r>U.uUrban.value+4&&t.y>seaY()+.3)(t.p?B.wpine:B.wtree).put(t.x,t.y,t.z,t.a,t.s,t.s*1.1,t.c,0,0,0,(t.p?PINE:LEAF)[(t.p?3:5)*t.c|0]);B.wtree.end();B.wpine.end()}
/* special moving parts */
const plain=(g,c)=>new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,metalness:.95,roughness:.28}));
const orrery=new THREE.Group();[[3.4,.09],[2.7,.08],[2,.07]].forEach(([r,q],i)=>{const m=plain(new THREE.TorusGeometry(r,q,8,64),'#d79b52');const b=plain(new THREE.SphereGeometry(.28+.08*i,12,8),i%2?'#6fb3a4':'#e8dcc0');b.position.x=r;m.add(b);orrery.add(m)});scene.add(orrery);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(7,.7,130,24,1,true).translate(0,65,0).rotateZ(-PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{n:U.uNight},vertexShader:'varying float k;void main(){k=position.x/130.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float k;uniform float n;void main(){gl_FragColor=vec4(vec3(1.,.78,.5)*pow(max(0.,1.-k),2.5)*.085*n,1.);}'}));scene.add(beam);
const shield=new THREE.Mesh(new THREE.SphereGeometry(1,64,24,0,2*PI,0,PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:U.uT,n:U.uNight},vertexShader:'varying vec3 p,v,m;void main(){p=position;m=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 p,v,m;uniform float t,n;void main(){float f=pow(1.-abs(dot(m,v)),4.);float a=atan(p.z,p.x)*12.,b=p.y*22.;float g=smoothstep(.9,1.,max(abs(sin(a+b*.25)),abs(sin(a-b*.25))));float w=pow(max(0.,sin(p.y*7.-t*.9)),18.);gl_FragColor=vec4(vec3(.25,.9,.75)*(f*.26+g*(.012+.1*w))*(.6+.1*n),1.);}'}));scene.add(shield);
const mark=new THREE.Mesh(new THREE.TorusGeometry(3.3,.11,6,4).rotateX(PI/2).rotateY(PI/4),new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.9,.8)}));mark.visible=false;scene.add(mark);
const aimer=new THREE.Group();{const m=mark.clone();m.visible=true;aimer.add(m,new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,26,24,1,true).translate(0,13,0),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:U.uT},vertexShader:'varying float k;void main(){k=position.y/26.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float k;uniform float t;void main(){gl_FragColor=vec4(vec3(1.,.66,.3)*pow(max(0.,1.-k),2.)*(.34+.12*sin(t*3.)),1.);}'})));aimer.visible=false;scene.add(aimer)}
const relicMesh=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.62),new THREE.MeshBasicMaterial({color:new THREE.Color(3,.9,.55)}),140);relicMesh.frustumCulled=false;scene.add(relicMesh);

/* ───────── Post-processing and sizing ───────── */
const comp=new EffectComposer(R,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)})),rp=new RenderPass(scene,cam),bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.4,.6,1);const atm=new AtmospherePass();atm.cam=cam;comp.addPass(rp);comp.addPass(atm);comp.addPass(bloom);comp.addPass(new OutputPass());
let pr=Math.min(devicePixelRatio||1,1.6),W=1,H=1;
function size(){W=innerWidth;H=innerHeight;R.setPixelRatio(pr);R.setSize(W,H,false);comp.setPixelRatio(pr);comp.setSize(W,H);for(const c of[cam,ocam]){c.aspect=W/H;c.fov=W<H?52:38;c.updateProjectionMatrix()}}
addEventListener('resize',size);
/* building thumbnails for the toolbar, drawn with the real models */
const THUMB={};
function thumbs(){
  const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(26,1,.5,200),k=new THREE.DirectionalLight(0xffecd0,3.6);k.position.set(5,7,8);s.add(k,new THREE.HemisphereLight(0xcfe6e4,0x5c5040,1.5));s.environment=scene.environment;s.background=new THREE.Color('#1b3f3c');
  R.setPixelRatio(1);R.setSize(116,116,false);U.uNight.value=.25;
  for(const[n,K]of Object.entries(KINDS)){if(!K.cat)continue;const g=B[K.geo?K.geo[0]:n].geo.clone(),h=K.geo?K.h[4]*.62:K.rh;g.setAttribute('aInfo',new THREE.InstancedBufferAttribute(new Float32Array([.37,.5,0,0]),4));const m=new THREE.InstancedMesh(g,mat,1);m.setMatrixAt(0,new THREE.Matrix4().makeScale(1,h,1).multiply(new THREE.Matrix4().makeScale(1,K.geo?1:1/K.rh,1)));m.setColorAt(0,new THREE.Color('#dccdb0'));m.frustumCulled=false;s.add(m);
    if(n==='orr'){orrery.position.set(0,8,0);orrery.scale.setScalar(1);s.add(orrery)}
    const d=Math.max(h*1.18,6.4)*2.35;c.position.set(d*.58,h*.5+d*.36,d*.74);c.lookAt(0,h*.5,0);R.render(s,c);THUMB[n]=canvas.toDataURL('image/png');s.remove(m,orrery);g.dispose();m.dispose()}
  scene.add(orrery);
}

/* ───────── Drawing the city ───────── */
let moving=true;const STILL=Object.keys(SHAPES).filter(n=>!['skiff','liner','cutter','far','boat','tuft','rock','gull','ship'].includes(n));
const isKeep=o=>o.k==='grn'||o.k==='aeg';
function targetH(o,t,p){const K=KINDS[o.k],bur=t<tops[PLOTS[p].w];let h=K.rh||K.h[o.l]*(.84+.34*o.s)*(p?1.16-.36*PLOTS[p].r/47:1);if(bur)h=Math.min(h,o.q>=0?6.6:9.4);return h}
function build(dt){
  const e=1-Math.exp(-dt*4.5),e2=1-Math.exp(-dt*1.5);let mv=false;
  for(let w=0;w<17;w++){const y=deckY[w];for(let t=0;t<=tops[w];t++){y[t]=t*G;if(deckR[w][t]<1){deckR[w][t]=Math.min(1,deckR[w][t]+dt/3.2);mv=true}}const d=Math.max(0,tops[w])-topSm[w];if(Math.abs(d)>.004){topSm[w]+=d*e2;mv=true}}
  if(!mv&&!moving&&!dirty)return;moving=mv;dirty=false;shapeDirty=true;
  for(const n of STILL)B[n].begin();let cr=0;B.d0.begin();B.d1.begin();B.d2.begin();
  let rn=0;const rm=new THREE.Matrix4();
  T.forEach((L,t)=>{L.forEach((o,p)=>{if(!o)return;const P=PLOTS[p],K=KINDS[o.k],h=targetH(o,t,p),d=h-o.h;if(Math.abs(d)>.02){o.h+=d*e;moving=true}else o.h=h;
    let y=deckY[P.w][t];if(K.sky){o.y??=y;if(Math.abs(y-o.y)>.02){o.y+=(y-o.y)*e2;moving=true}else o.y=y;y=o.y}const dep=Math.max(0,topSm[P.w]-t),bur=t<tops[P.w];
    const g=K.geo?K.geo[Math.floor(o.s*997)%K.geo.length]:o.k,sy=K.rh?o.h/K.rh:o.h;
    B[g].put(P.x,y,P.z,-P.a,p?1:2.15,sy,o.s,o.r?.95:bur?.2:.5,dep,t,K.rh?STONE[0]:STONE[Math.floor(o.s*8)]);
    if(K.auto&&o.l<4&&!bur&&p&&cr<46&&o.s>.35&&S.pace){cr++;B.crane.put(P.x+1.2*Math.cos(o.s*40),y+o.h*.8,P.z+1.2*Math.sin(o.s*40),o.s*50,1,1,.5,.5,dep,t,STONE[0])}
    if(o.q>=0&&bur&&!S.seen.includes(t+':'+p)&&rn<140){rm.makeTranslation(P.x,y+o.h+1.1,P.z);relicMesh.setMatrixAt(rn,rm);relicPos[rn++]={x:P.x,y:y+o.h+1.1,z:P.z,t,p}}
  })});relicPos.length=rn;
  for(let w=0;w<17;w++)for(let t=0;t<=tops[w];t++){const W=WARDS[w];B['d'+W.band].put(0,deckY[w][t],0,-W.s*SEC,1,1,-1,deckR[w][t],Math.max(0,topSm[w]-t),t,STONE[0])}
  drawIsle();const wet=seaY()>-.5;
  for(const t of MED){const k=tops[t.w];if(k>=(wet?1:0)&&deckR[t.w][k]>=1)B.tree.put(t.x,deckY[t.w][k],t.z,t.a,t.s,t.s*1.25,.5,1,Math.max(0,topSm[t.w]-k),k,LEAF[t.c])}
  for(const t of LAMPS){const k=tops[t.w];if(k>=0&&deckR[t.w][k]>=1)B.lamp.put(t.x,deckY[t.w][k],t.z,0,1.1,k||!wet?1.25:2.5,.5,1,0,k,STONE[0])}
  for(let p=0;p<PLOTS.length;p++){const P=PLOTS[p],k=Math.max(0,tops[P.w]);if(open(P.w)&&!T[k]?.[p]&&(tops[P.w]<0||tool&&!KINDS[tool].under))B.spot.put(P.x,Math.max(k*G+.05,seaY()+.12),P.z,-P.a,p?1:2.2,1,.5,.5,0,k,STONE[0])}
  for(const n of STILL)B[n].end();B.d0.end();B.d1.end();B.d2.end();
}
const relicPos=[];
/* traffic follows the avenues and ring roads, climbing as the wards rise */
const SK=Array.from({length:380},(_,i)=>({m:rnd()<.62?0:1,r:[27.5,27.5,50.5,8.6,49.2][rnd()*5|0],a:rnd()*2*PI,s:rnd()*8|0,d:8+rnd()*46,v:(5+rnd()*6)*(rnd()<.5?-1:1),o:1.6+rnd()*9,l:rnd(),y:null}));
const LN=Array.from({length:5},(_,i)=>({r:58+i*13,a:i*1.7,v:(i%2?-1:1)*(1.6+i*.2),h:17+i*8}));
function traffic(dt,cityTop){
  const b=B.skiff;b.begin();const n=Math.min(SK.length,Math.round(stats.n?.mast?14+stats.pop*4:stats.pop>.3?4:0));
  for(let i=0;i<n;i++){const q=SK[i];let x,z,a;
    if(q.m){q.a+=q.v*dt/q.r;x=Math.cos(q.a)*q.r;z=Math.sin(q.a)*q.r;a=-q.a+(q.v>0?-PI/2:PI/2)}
    else{q.d+=q.v*dt;if(q.d>58||q.d<8.2){q.v*=-1;q.d=clamp(q.d,8.2,58)}const A=q.s*SEC,o=q.v>0?.5:-.5;x=Math.cos(A)*q.d-Math.sin(A)*o;z=Math.sin(A)*q.d+Math.cos(A)*o;a=-A+(q.v>0?0:PI)}
    const w=wardAt(x,z),tp=w<0?0:Math.max(0,tops[w]),t=q.l<.45?Math.floor(q.l/.45*tp):tp,low=t<tp,ty=t*G+(low?1.2+q.o*.75:q.o);q.y??=ty;q.y+=(ty-q.y)*(1-Math.exp(-dt*1.6));
    b.put(x,q.y,z,a,1,1,.4,.5,low?1:0,low?t:tp,STONE[i%8]);}
  b.end();
  B.gull.begin();for(let i=0;i<22;i++){const g=i%3,a=U.uT.value*(.09+.02*g)+i*.21+g*2.1,r=38+g*17+3*Math.sin(i*1.7+U.uT.value*.3);B.gull.put(Math.cos(a)*r,seaY()+15+g*5+2*Math.sin(i*2.3+U.uT.value*.4),Math.sin(a)*r,-a-PI/2,1.1,1.1*Math.sin(U.uT.value*(5+i%4)+i*1.9),.5,0,0,0,[.93,.92,.88])}B.gull.end();
  B.ship.begin();for(let i=0;i<3;i++){const a=.62+i*.21,r=57.5+i*1.5;B.ship.put(Math.cos(a)*r,seaY()+.05*Math.sin(U.uT.value+i*2),Math.sin(a)*r,-a+PI/2+.1*i,1,1,.3,.6,0,0,STONE[i])}B.ship.end();
  if(S.sea>.95&&view!==0||S.sea>.95){B.boat.begin();for(let i=0;i<16;i++){const v=(i%2?-1:1)*(.8+i%3*.3),a=i*.41*PI+U.uT.value*v/27.5,w=wardAt(Math.cos(a)*27.5,Math.sin(a)*27.5);B.boat.put(Math.cos(a)*(27.5+(i%2?.6:-.6)),seaY(),Math.sin(a)*(27.5+(i%2?.6:-.6)),-a+(v>0?-PI/2:PI/2),.7,.7,.3,.5,0,0,[.95,.93,.86])}}else B.boat.begin();
  for(let i=0;i<9;i++){const r=55+(i*37%11)*.9,v=(i%2?-1:1)*(.55+i%3*.2),a=i*2.4+U.uT.value*v/r;B.boat.put(Math.cos(a)*r,seaY()+.06*Math.sin(U.uT.value*1.3+i),Math.sin(a)*r,-a+(v>0?-PI/2:PI/2),1.25,1.25,.3,.5,0,0,[.95,.93,.86])}B.boat.end();
  B.liner.begin();for(const l of LN.slice(0,stats.pop>90?5:stats.pop>40?3:stats.pop>8?1:0)){l.a+=l.v*dt/l.r;B.liner.put(Math.cos(l.a)*l.r,cityTop*.75+l.h+6,Math.sin(l.a)*l.r,-l.a+(l.v>0?-PI/2:PI/2),1,1,.3,.5,0,0,STONE[0])}B.liner.end();
  B.cutter.begin();const c=Math.min(24,(stats.n?.dock||0)*3+(stats.n?.grn?1:0));for(let i=0;i<c;i++){const f=i/3|0,r=54+f*6+(i%3)*2.4,a=U.uT.value*(.14-.008*f)*(f%2?-1:1)+f*2.1-(i%3?.06:0);B.cutter.put(Math.cos(a)*r,cityTop+20+f*3+Math.sin(U.uT.value*.7+i)*.5,Math.sin(a)*r,-a+(f%2?PI/2:-PI/2),1,1,.3,.5,0,0,STONE[6])}B.cutter.end();
}
function specials(){
  let O=0,Hh=0,A=0;T.forEach((L,t)=>L.forEach((o,p)=>{if(!o)return;if(o.k==='orr')O=[o,t,p];if(o.k==='hel')Hh=[o,t,p];if(o.k==='aeg')A++}));
  const at=(m,q,y,rh)=>{m.visible=!!q&&q[1]<=U.uView.value;if(q){const P=PLOTS[q[2]],f=q[0].h/rh;m.position.set(P.x,(q[0].y??deckY[P.w][q[1]])+y*f,P.z);m.scale.setScalar(clamp(f,.01,1))}};
  at(orrery,O,8,12);at(beam,Hh,24.8,30);beam.rotation.y=U.uT.value*.35;beam.visible&&=U.uNight.value>.05;const t=U.uT.value;orrery.children.forEach((m,i)=>m.rotation.set(1.1+i*.5,t*(.25+.12*i),t*(.5-.13*i)));
  shield.visible=A>0&&U.uView.value>50;shield.scale.set(66,Math.max(40,stats.top*G+46),66);shield.position.y=-3;
}

/* ───────── Day and night ───────── */
const C=h=>new THREE.Color(h),K0={n:[C('#1b2f3c'),C('#0a1826')],d:[C('#e39a6e'),C('#3d5485')],y:[C('#a9cbd9'),C('#1f68a6')]},c1=C(0),c2=C(0),FIX=[null,.262,.45,.735,.98],SUNN=['Auto','Dawn','Noon','Dusk','Night'];
function light(dt,topY){
  if(S.sun){let d=FIX[S.sun]-S.time;d-=Math.round(d);S.time=(S.time+d*(1-Math.exp(-dt*2.5))+1)%1}else S.time=(S.time+dt/240)%1;
  const a=(S.time-.25)*2*PI,e=Math.sin(a),ca=Math.cos(a),dir=new THREE.Vector3(-.62*ca+.27,e*.85,.78*ca+.22).normalize();skyU.sd.value.copy(dir);
  const day=THREE.MathUtils.smoothstep(e,.02,.42),dusk=THREE.MathUtils.smoothstep(e,-.26,.03)*(1-day),nt=1-THREE.MathUtils.smoothstep(e,-.18,.14);
  for(const[c,i]of[[c1,0],[c2,1]]){c.copy(K0.n[i]).lerp(K0.d[i],dusk).lerp(K0.y[i],day)}
  U.uNight.value=nt;skyU.nt.value=nt;
  const up=under;if(e>-.03){sun.position.copy(dir);sun.color.setRGB(1,.62+.32*day,.36+.5*day);sun.intensity=(1.8+2.3*day)*THREE.MathUtils.smoothstep(e,-.03,.12)+.0}
  else{sun.position.set(-dir.x*.6,.75,-.5).normalize();sun.color.setRGB(.5,.72,.9);sun.intensity=.75*THREE.MathUtils.smoothstep(-e,.03,.25)}
  sun.position.multiplyScalar(300).add(sun.target.position.set(Math.round(V.x/3)*3,topY*.4,Math.round(V.z/3)*3));
  U.uDay.value=day;skyU.sc.value.setRGB(1,.50+.4*day,.20+.62*day).multiplyScalar(1-nt*.9);skyU.cg.value=clamp(stats.pop/40,0,1);
  hemi.intensity=(.3+.5*day+.25*dusk)*(1-up*.35);hemi.color.copy(c2).lerp(c1,.5-.22*dusk);hemi.groundColor.setRGB(.34,.27,.19);scene.environmentIntensity=.14+.3*day+.3*dusk;
  const deep=C(0).setRGB(.020,.060,.062);c1.lerp(deep,up*.9);skyU.hz.value.copy(c1);skyU.zn.value.copy(c2);skyU.ud.value=up;scene.fog.color.copy(c1);fogU.fc.value.copy(c1);scene.fog.density=(.00088+.0005*nt)*(1-up)+.0085*up;
  fogU.fd.value=scene.fog.density;bloom.strength=.10+.2*nt+.12*up;R.toneMappingExposure=1.02+.12*nt+.45*up;atm.u.mist.value=(.30+.02*dusk+.12*nt-.14*day)*(1-up*.5);atm.u.mc.value.copy(c1).multiplyScalar(1.05);atm.u.T.value=U.uT.value;return dir}

/* ───────── Camera: one finger turns and tilts, two fingers move and zoom ───────── */
const V={x:0,z:0,y:6,d:128,yaw:.62,pit:.3},Q={...V},O={d:4.2,yaw:.2,pit:.25},Oq={...O};let orbit=false,under=0,swapping=false;
const ptr=new Map();let moved=0,pinch=null,tapT=0;
function setOrbit(on){if(swapping||orbit===on||talking)return;swapping=true;$('fade').style.opacity=1;setTimeout(()=>{orbit=on;rp.scene=on?orb:scene;rp.camera=on?ocam:cam;document.getElementById('ui').classList.toggle('orbit',on);if(on){O.d=2.9;Oq.d=4.3;select(null)}else{V.d=330;Q.d=150}worlds.forEach(w=>w.b.hidden=!on);dial();$('fade').style.opacity=0;swapping=false},360)}
function zoom(f,cx,cy){if(orbit){Oq.d*=f;if(Oq.d<2.3)setOrbit(false);Oq.d=clamp(Oq.d,2.3,8)}else{const o=Q.d;Q.d*=f;if(Q.d>345)setOrbit(true);Q.d=clamp(Q.d,9,345);if(cx!==undefined&&!orbit){const k=1-Q.d/o;pan((W/2-cx)*k*o/Q.d,(H/2-cy)*k*o/Q.d)}}}
function pan(dx,dy){if(orbit){Oq.yaw-=dx*.005;Oq.pit=clamp(Oq.pit+dy*.005,-1.2,1.2);return}const k=Q.d*2*Math.tan(cam.fov*PI/360)/H,c=Math.cos(Q.yaw),s=Math.sin(Q.yaw),f=dy*k/Math.max(.45,Math.sin(Q.pit));Q.x+=-dx*k*c-f*s;Q.z+=dx*k*s-f*c;const r=Math.hypot(Q.x,Q.z);if(r>58){Q.x*=58/r;Q.z*=58/r}}
function turn(a,p){if(orbit){Oq.yaw+=a;return}Q.yaw+=a;Q.pit=clamp(Q.pit+p,.06,1.48)}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button});if(ptr.size===1){moved=0;tapT=performance.now()}else moved=99;pinch=null});
canvas.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(ptr.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved>7)p.b===2||p.b===1||e.shiftKey?pan(dx,dy):orbit?pan(dx,dy):turn(-dx*.0062,dy*.0052)}
  else if(ptr.size===2){const[a,b]=[...ptr.values()],n={d:Math.hypot(a.x-b.x,a.y-b.y),a:Math.atan2(b.y-a.y,b.x-a.x),x:(a.x+b.x)/2,y:(a.y+b.y)/2};if(pinch){pan(n.x-pinch.x,n.y-pinch.y);zoom(clamp(pinch.d/Math.max(20,n.d),.7,1.4),n.x,n.y)}pinch=n}});
const up=e=>{const p=ptr.get(e.pointerId);ptr.delete(e.pointerId);pinch=null;if(e.type==='pointerup'&&p&&moved<=7&&!ptr.size&&performance.now()-tapT<600&&p.b!==2)tap(e.clientX,e.clientY)};
canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-120,120)*.0016),e.clientX,e.clientY)},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.target.tagName==='TEXTAREA')return;const k=e.key.toLowerCase();({arrowleft:()=>pan(60,0),arrowright:()=>pan(-60,0),arrowup:()=>pan(0,60),arrowdown:()=>pan(0,-60),q:()=>turn(.15,0),e:()=>turn(-.15,0),'+':()=>zoom(.85),'=':()=>zoom(.85),'-':()=>zoom(1.18),escape:()=>{tool=null;select(null);cards();$('menu').hidden=true},u:doUndo})[k]?.()});
function camera(dt){
  const e=1-Math.exp(-dt*9);
  if(orbit){for(const k in O)O[k]+=(Oq[k]-O[k])*e;if(!ptr.size)Oq.yaw+=dt*.02;ocam.position.set(Math.sin(O.yaw)*Math.cos(O.pit),Math.sin(O.pit),Math.cos(O.yaw)*Math.cos(O.pit)).multiplyScalar(O.d);ocam.lookAt(0,0,0);return}
  const w=wardAt(Q.x,Q.z),cap=w<0?0:Math.max(0,vtop(w));const near=clamp((110-Q.d)/90,0,1);Q.y=(cap*near+stats.top*.6*(1-near)*(view===null?1:Math.min(1,view/Math.max(1,stats.top))))*G+4;
  for(const k in V)V[k]+=(Q[k]-V[k])*(k==='y'?1-Math.exp(-dt*3.2):e);
  const cp=Math.cos(V.pit);const gy=Math.max(seaY(),height(V.x+Math.sin(V.yaw)*cp*V.d,V.z+Math.cos(V.yaw)*cp*V.d))+2.5;cam.position.set(V.x+Math.sin(V.yaw)*cp*V.d,V.y+Math.sin(V.pit)*V.d,V.z+Math.cos(V.yaw)*cp*V.d);if(cam.position.y<gy)cam.position.y=gy;cam.lookAt(V.x,V.y,V.z);
  const bur=view!==null&&view<stats.top&&(w<0||view<tops[w]);under+=((bur?clamp((190-V.d)/90,.25,1):0)-under)*(1-Math.exp(-dt*3));
  const hi=(stats.top+3.5)*G;const goal=view===null?hi+30:(view+1)*G-1.2;if(view===null&&U.uCut.value>=hi+25){U.uView.value=99}else U.uView.value=view??Math.max(0,Math.floor(U.uCut.value/G)-1);
  if(view!==null&&U.uCut.value>hi)U.uCut.value=hi;U.uCut.value+=(goal-U.uCut.value)*(1-Math.exp(-dt*3.4));if(view===null&&U.uCut.value>hi+24)U.uCut.value=hi+30;
}

/* ───────── Tapping ───────── */
const ray=new THREE.Raycaster();
function pick(cx,cy){
  ray.setFromCamera(new THREE.Vector2(cx/W*2-1,1-cy/H*2),cam);const o=ray.ray.origin,d=ray.ray.direction;let best=1e9,hit=null;
  const cyl=(x,z,r,y0,y1,h)=>{const ox=o.x-x,oz=o.z-z,a=d.x*d.x+d.z*d.z,b=ox*d.x+oz*d.z,c=ox*ox+oz*oz-r*r,D=b*b-a*c;if(D<0)return;const k=(-b-Math.sqrt(D))/a,y=o.y+d.y*k;let t=-1;if(k>0&&y>=y0&&y<=y1)t=k;else if(d.y<0){const q=(y1-o.y)/d.y,X=ox+d.x*q,Z=oz+d.z*q;if(q>0&&X*X+Z*Z<r*r)t=q}if(t>0&&t<best){best=t;hit=h}};
  for(const q of relicPos)if(q.t<=(view??99)&&(q.t===view||view===null))cyl(q.x,q.z,1.5,q.y-1.5,q.y+1.5,{t:q.t,p:q.p});
  PLOTS.forEach((P,p)=>{const t=Math.max(0,vtop(P.w)),b=T[t]?.[p];if(b)cyl(P.x,P.z,p?2.4:5,t*G,t*G+b.h,{t,p})});
  for(let t=0;t<=stats.top;t++){const q=(t*G-o.y)/d.y;if(q<=0||q>=best)continue;const x=o.x+d.x*q,z=o.z+d.z*q,w=wardAt(x,z);if(w<0||Math.max(0,vtop(w))!==t)continue;let m=1e9,p=0;for(const i of WARDS[w].p){const e=Math.hypot(PLOTS[i].x-x,PLOTS[i].z-z);if(e<m){m=e;p=i}}best=q;hit={t,p}}
  return hit}
function tap(x,y){if(orbit||talking)return;const h=pick(x,y);if(!h){select(null);return}
  const o=T[h.t]?.[h.p],id=h.t+':'+h.p;if(o?.q>=0&&h.t<tops[PLOTS[h.p].w]&&!S.seen.includes(id)){S.seen.push(id);S.relics++;dirty=true;chime(2);tally();checkGoals();toast(RELICS[o.q],7000);select(h);return}
  if(tool){place(tool,h.t,h.p);return}select(h)}
function select(h){sel=h;mark.visible=!!h;if(h){const P=PLOTS[h.p];mark.rotation.y=-P.a;mark.scale.setScalar(h.p?1:2.1)}card()}

/* ───────── Interface ───────── */
const ROM=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
let toastT;function toast(m,ms=2800){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms)}
let ac;function chime(k){if(!S.snd)return;try{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume();[[392],[196,294,392],[392,494,587,784]][k].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.01);g.gain.exponentialRampToValueAtTime(.0004,t+1.1);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1.2)})}catch{}}
const FIXES={Power:'sun',Transit:'mast',Greenery:'gar',Footing:'but'};
$('meters').innerHTML=Object.keys(FIXES).map(k=>`<button class="m" data-m="${k}"><span>${k}</span><i><b></b></i><em></em></button>`).join('');
$('meters').onclick=e=>{const k=e.target.closest('[data-m]')?.dataset.m;if(!k)return;const f=FIXES[k],[a,b]=stats.use[k];if(!unlocked(f))return toast(`${KINDS[f].n}s arrive in chapter ${KINDS[f].ch+1}.`);arm(f);toast(k==='Footing'?`The foundations carry ${a} decks. The city has ${b}.`:`${k}: the city makes ${Math.round(a)} and uses ${Math.round(b)}.`,3800)};
/* pick a tool and point at a good plot for it */
let rec=null;
function aim(){const K=KINDS[tool];rec=null;if(!K)return;let c=[];
  PLOTS.forEach((P,p)=>{const w=P.w,t=K.under?Math.min(view??0,tops[w]-1):tops[w];if(!open(w)||!p)return;if(K.under&&(t<0||tops[w]<1))return;const tt=Math.max(0,t),o=T[tt]?.[p];if(canPlace(tool,tt,p)||o&&!KINDS[o.k].auto)return;
    const near=NEAR[p].some(q=>T[tt]?.[q]);c.push([(o?(K.under?(o.q>=0||o.r?9:0):4+o.l*2):near||!stats.el?0:3)+(tops[w]<0&&stats.el?2:0)+Math.hypot(P.x-Q.x,P.z-Q.z)/30,tt,p])});
  c.sort((a,b)=>a[0]-b[0]);if(c.length)rec={t:c[0][1],p:c[0][2]}}
function look(p,d=62){Q.x=PLOTS[p].x*.8;Q.z=PLOTS[p].z*.8;Q.d=Math.min(Q.d,d)}
function arm(k){const K=KINDS[k];if(K.under){if(view===null)setTier(0)}else if(view!==null)setTier(null);tab=K.cat;$('dock').classList.remove('shut');select(null);tool=k;aim();if(rec)look(rec.p,95);cards()}
function show(act){
  if(KINDS[act])return arm(act);tool=null;
  if(act==='down'){setTier(0);return}
  if(act==='relight'||act==='relic'){if(view===null)setTier(0);const q=act==='relic'?relicPos.find(r=>r.t===view)||relicPos[0]:null;if(q){setTier(q.t);look(q.p,40);toast('Tap the coral light.');return}
    if(act==='relic')return toast('Every deck you raise leaves something behind. Raise another ward.');
    const p=PLOTS.findIndex((P,p)=>view<tops[P.w]&&T[view][p]&&KINDS[T[view][p].k].auto&&!T[view][p].r);if(p>=0){look(p,45);select({t:view,p})}return}
  if(view!==null)setTier(null);
  if(act==='crown'){look(0,110);select({t:tops[0],p:0});const y=canRaise(0);if(y)toast(y,3800);return}
  if(act==='need'){const k=Object.keys(FIXES).slice(0,3).find(k=>stats.r[k]<1);if(k)arm(FIXES[k]);return}
  if(act==='found'){const w=[...WARDS.keys()].find(w=>tops[w]<0&&open(w));if(w!==undefined){look(WARDS[w].p[0],90);select({t:0,p:WARDS[w].p[WARDS[w].p.length>>1]})}return}
  if(act==='raise'){const ws=[...WARDS.keys()].filter(w=>tops[w]>=0&&tops[w]<cap()&&open(w)).sort((a,b)=>tops[a]-tops[b]||full(b)-full(a)),w=ws[0];if(w===undefined)return toast('Every ward is as high as the plan allows.');look(WARDS[w].p[0],95);select({t:tops[w],p:WARDS[w].p[0]})}
}
/* the advisor: one plain sentence about what the city needs now, with a button that deals with it */
let adv=null,advKey='';
function advise(){const e=$('need');let a=null;
  if(!talking&&!orbit&&!tide&&S.stage==='play'){
    const short=['Power','Transit','Greenery'].map(k=>[k,stats.r[k],...stats.use[k]]).filter(q=>unlocked(FIXES[q[0]])).sort((a,b)=>a[1]-b[1])[0],w=readyWard(),nextGoal=S.mode==='story'?chap().goals.findIndex((g,i)=>!S.done[i]):-1;
    if(chapterDone())a={t:S.ch<CHAPTERS.length-1?`Chapter ${S.ch+1} is complete.`:'',b:chap().go||'Continue the story',f:finish,c:'good'};
    else if(stats.el&&short[1]<1)a={t:`${short[0]} is ${Math.ceil(short[3]-short[2])} short. Building has ${short[1]<.8?'stopped':'slowed'}.`,b:`Add a ${KINDS[FIXES[short[0]]].n}`,f:()=>arm(FIXES[short[0]]),c:'bad'};
    else if(!S.pace)a={t:'Growth is on hold.',b:'Resume',f:()=>{S.pace=1;pace()}};
    else if(w!==undefined&&(S.mode!=='story'||nextGoal<0||chap().goals[nextGoal].act==='raise'||chap().goals[nextGoal].act==='crown'||tool||sel||(WAIT-(raiseWait[w]||0))/S.pace<12)){const y=canRaise(w);a=/Buttress/.test(y)?{t:`${WARDS[w].n} is full, but the foundations can’t carry another deck.`,b:'Add a Buttress',f:()=>unlocked('but')?arm('but'):0,c:'bad'}:y?{t:`${WARDS[w].n} is full. ${y}`}:{t:`${WARDS[w].n} is full. A new deck rises in ${Math.max(1,Math.ceil((WAIT-(raiseWait[w]||0))/S.pace))} seconds.`,b:'Raise it now',f:()=>{look(WARDS[w].p[0],100);raise(w,1)}}}
    else if(stats.el>8&&short[1]<1.12)a={t:`${short[0]} is nearly used up.`,b:`Add a ${KINDS[FIXES[short[0]]].n}`,f:()=>arm(FIXES[short[0]])};
    else{const i=nextGoal;if(i>=0&&!tool)a={t:'Next: '+chap().goals[i].x.toLowerCase().replace(/tier (\w+)/,(m,q)=>'tier '+q.toUpperCase()).replace('aegis battery','Aegis Battery').replace('crown','Crown').replace('lower city','Lower City')+'.',b:'Show me',f:()=>show(chap().goals[i].act)}}
  }
  adv=a;const h=a?`<span>${a.t}</span>${a.b?`<button class="btn pri">${a.b}</button>`:''}`:'';e.hidden=!a;e.className='panel '+(a?.c||'');if(h!==advKey)e.innerHTML=advKey=h}
$('need').onclick=e=>{if(e.target.closest('button')){adv?.f?.();advise()}};
/* conversations */
let talking=null,tide=null;
function talk(lines,then,ask){talking={q:[...lines],then,ask};tool=null;select(null);cards();$('ui').classList.add('talk');advise();next()}
function next(){const c=talking;if(!c)return;const l=c.q.shift(),e=$('talk');
  if(l?.ev==='tide'){e.hidden=true;startTide();return}
  if(l){const p=CAST[l.who];e.innerHTML=`${portrait(l.who)}<div><b>${p.n}</b><small>${p.r}</small><p>${l.t}</p></div><button class="btn pri" data-n>${c.q.length||c.ask?'Next':'Close'}</button>`;e.hidden=false;return}
  if(c.ask){const a=c.ask;c.ask=null;e.innerHTML=`<div class="ask"><p>${a.q}</p><div class="row">${a.a.map(o=>`<button class="btn" data-k="${o.k}"><b>${o.t}</b><small>${o.d}</small></button>`).join('')}</div></div>`;e.hidden=false;return}
  e.hidden=true;talking=null;$('ui').classList.remove('talk');c.then?.()}
$('talk').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k){S.fx[b.dataset.k]=1;tally()}chime(0);next()};
function title(){const c=chap(),e=$('title');e.innerHTML=`<small>Chapter ${S.ch+1}</small><b>${c.t}</b>`;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),3400)}
function begin(){ // open the current chapter
  S.stage='intro';S.done=[];title();const got=Object.values(KINDS).filter(K=>K.ch===S.ch&&S.ch).map(K=>K.n);dirty=true;
  const go=()=>{S.stage='play';tally();goalUI();cards();advise();save();if(got.length)toast('New: '+got.join(', '),4200)};
  goalUI();setTimeout(()=>chap().open.length?talk(chap().open,go):go(),chap().open.length?1500:0)}
function finish(){if(!chapterDone())return;S.stage='outro';outro()}
function outro(){if(view!==null)setTier(null);talk(chap().close,()=>{S.ch++;chime(1);begin();save()},chap().ask)}
function startTide(){tide={t:0};S.sun=3;sunUI();Object.assign(Q,{x:0,z:0,d:132,yaw:.35,pit:.2});chime(1);$('ui').classList.add('film')}
function runTide(dt){if(!tide)return;tide.t+=dt;const k=clamp((tide.t-2)/13,0,1);S.sea=k*k*(3-2*k);Q.yaw+=dt*.028;tide.n=(tide.n||0)+dt;dirty=true;if(tide.n>.6){tide.n=0;farN=-9}
  if(tide.t>17){tide=null;S.sea=1;farN=-9;$('ui').classList.remove('film');save();next()}}
let hudKey='';
function hud(){const p=stats.pop,s=(!p?'Uninhabited':p>=100?(p/100).toFixed(2)+' million':(Math.round(p*1e3)*10).toLocaleString()+' people')+(stats.def?`<br><small>Defense ${stats.def.toLocaleString()}</small>`:'');if(s!==hudKey)$('pop').innerHTML=hudKey=s;const q=$('stat');$('goal').style.top=q.offsetTop+q.offsetHeight+8+'px';
  document.querySelectorAll('.m').forEach(m=>{const r=stats.r[m.dataset.m];const[a,b]=stats.use[m.dataset.m],d=Math.floor(a-b);m.classList.toggle('low',r<1);m.querySelector('b').style.width=(b?clamp(b/a*100,3,100):0)+'%';m.querySelector('em').textContent=d<0?'−'+-d:'+'+d})}
let goalKey='';
function goalUI(){const e=$('goal');let h;if(S.mode!=='story')h='<b>Free build</b><span>No limits and no story. Start a new city from the Menu to play the story.</span>';else{const c=chap();h=`<small>Chapter ${S.ch+1}</small><b>${c.t}</b>`+c.goals.map((g,i)=>{const[a,n]=g.f(stats,S),d=S.done[i];return`<button data-g="${i}" class="g ${d?'ok':''}"><i></i><span>${g.x}${!d&&n>1?`<u><s style="width:${clamp(a/n*100,0,100)}%"></s></u>`:''}</span>${!d&&n>1&&n<100?`<em>${Math.min(a,n)}/${n}</em>`:''}</button>`}).join('')}if(h!==goalKey)e.innerHTML=goalKey=h}
$('goal').onclick=e=>{const b=e.target.closest('[data-g]');if(b&&!S.done[+b.dataset.g]&&!talking)show(chap().goals[+b.dataset.g].act)};
function pace(){$('pace').innerHTML=[[0,'Hold'],[1,'1×'],[3,'3×'],[8,'8×']].map(([v,n])=>`<button data-v="${v}" class="${S.pace===v?'on':''}" aria-label="City growth ${n}">${n}</button>`).join('')}
$('pace').onclick=e=>{const v=e.target.dataset?.v;if(v===undefined)return;S.pace=+v;pace();toast(+v?`The city grows at ${v}×`:'Growth on hold')};
const sunUI=()=>$('sun').textContent=S.sun?SUNN[S.sun]:'Day cycle';$('sun').onclick=()=>{S.sun=(S.sun+1)%5;sunUI()};$('undo').onclick=doUndo;
function dial(){const n=stats.top||0;$('dial').innerHTML=`<button data-t="o" class="${orbit?'on':''}">Orbit</button><button data-t="s" class="${!orbit&&view===null?'on':''}">Open sky</button>`+Array.from({length:n},(_,i)=>{const t=n-1-i,q=relicPos.some(r=>r.t===t);return`<button data-t="${t}" class="${!orbit&&view===t?'on':q?'new':''}">Tier ${ROM[t+1]}</button>`}).join('')}
$('dial').onclick=e=>{const t=e.target.dataset?.t;if(t===undefined)return;if(t==='o')return setOrbit(!orbit);if(orbit)setOrbit(false);setTier(t==='s'?null:+t)};
function setTier(t){view=t;if(t!==null){S.vis=1;if(Q.d>95)Q.d=78;if(!tool||!KINDS[tool].under&&!KINDS[tool].low)tool=null;if(unlocked('umk'))tab='Lower city'}else{if(tool&&KINDS[tool].under)tool=null;if(tab==='Lower city')tab='City'}select(null);dial();cards()}
let tab='City';
function cards(){
  dirty=true;if(!tool)rec=null;
  $('tabs').innerHTML=CATS.map(c=>`<button data-c="${c}" class="${c===tab?'on':''}">${c}</button>`).join('');
  $('cards').innerHTML=Object.entries(KINDS).filter(([,K])=>K.cat===tab).map(([k,K])=>`<button data-k="${k}" class="${tool===k?'on':''} ${unlocked(k)?'':'lock'}"><img src="${THUMB[k]||''}" alt=""><span>${K.n}</span></button>`).join('');
  $('hint').textContent=tool?KINDS[tool].d+' Tap a glowing plot, or replace an older tower.':'';}
$('tabs').onclick=e=>{const c=e.target.dataset?.c;if(!c)return;if(c===tab)$('dock').classList.toggle('shut');else{tab=c;$('dock').classList.remove('shut');tool=null}cards()};
$('cards').onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;const K=KINDS[k];if(!unlocked(k))return toast(`${K.n} arrives in chapter ${K.ch+1}, “${CHAPTERS[K.ch].t}”.`);if(tool===k){tool=null;return cards()}if(K.under&&stats.top<1)return toast('Raise a deck first. These go in the streets underneath.');select(null);if(K.under&&view===null)setTier(0);tool=k;aim();cards()};
let cardKey='';
function card(){const c=$('card');if(!sel){c.hidden=true;cardKey='';return}const{t,p}=sel,w=PLOTS[p].w,o=T[t]?.[p],bur=t<tops[w],K=o&&KINDS[o.k],W=WARDS[w],f=full(w);
  const a=[];if(bur){if(o&&K.auto&&!o.r)a.push(['relight','Relight',1]);}else{if(f<.985&&open(w))a.push(['fill',tops[w]<0?'Found ward':'Finish ward',1]);if(tops[w]>=0&&tops[w]<cap()&&f>=.985)a.push(['raise','Raise deck',1])}
  if(o&&o.k!=='pier')a.push(['clear','Clear']);
  const body=o?(K.auto?(bur?(o.r?'Relit. Its windows are full again.':'Dim and half empty. Relighting it brings people back.'):`Level ${o.l} of 4.`):K.d||'Carries the building above.'):tops[w]<0?(open(w)?'Open ground. Nobody has settled here yet.':`Not surveyed yet. This ward opens in chapter ${opensIn(w)}.`):'An empty plot.';
  const h=`<button class="x" data-a="x" aria-label="Close">×</button><h2>${o?K.n:'Open plot'}</h2><p>${W.n}, tier ${ROM[t+1]}. ${body}${bur?'':` Ward ${Math.round(f*100)}% built.`}</p><div class="row">${a.map(([k,n,q])=>`<button class="btn ${q?'pri':''}" data-a="${k}">${n}</button>`).join('')}</div>`;
  c.hidden=false;if(h!==cardKey)c.innerHTML=cardKey=h}
$('card').onclick=e=>{const a=e.target.dataset?.a;if(!a||!sel)return;const{t,p}=sel,w=PLOTS[p].w,o=T[t]?.[p];
  if(a==='x')return select(null);if(a==='relight'&&o){o.r=1;dirty=true;chime(1);tally();checkGoals();hud();select(null);const i=S.mode==='story'?chap().goals.findIndex(g=>g.act==='relight'):-1;if(i>=0&&!S.done[i])show('relight');else advise();return}
  if(a==='clear'&&o){undo.push({t,p,prev:o,w,was:tops[w]});T[t][p]=null;dirty=true}
  if(a==='fill'&&tops[w]<0){found(w);const q=WARDS[w].p;T[0][q[q.length>>1]]=mk(auto(q[q.length>>1]),2);undo=[];dirty=true;chime(1)}
  else if(a==='fill'){if(stats.health<1)return toast('The crews need more to work with. Fix what the city is short of first.');for(const q of WARDS[w].p){const k=T[tops[w]][q];if(!k)T[tops[w]][q]=mk(auto(q),4);else if(KINDS[k.k].auto)k.l=4}undo=[];dirty=true;chime(1)}
  if(a==='raise'){raise(w,1);return}
  tally();checkGoals();hud();cards();card()};
$('more').onclick=()=>{const m=$('menu');m.hidden=!m.hidden;if(!m.hidden)menu()};
function menu(msg=''){const m=$('menu');m.innerHTML=`<button class="x" data-q="x" aria-label="Close">×</button><h2>Menu</h2>
<p>One finger turns and tilts the view. Two fingers move it, and pinch to zoom. Keep pinching out to reach orbit. With a mouse: drag to turn, right-drag to move, scroll to zoom.</p>
<div class="row"><button class="btn ${S.stew?'pri':''}" data-q="stew">City stewards: ${S.stew?'on':'off'}</button><button class="btn ${S.snd?'pri':''}" data-q="snd">Chimes: ${S.snd?'on':'off'}</button><button class="btn" data-q="gfx">Graphics: ${['automatic','high','light'][S.gfx||0]}</button></div>
<p>Stewards build Sunwells, Masts, Gardens and Buttresses for you when the city runs short.</p>
<p>The city saves on this device. To move it to another one, copy its code and paste it there.</p><textarea id="code" aria-label="City code" placeholder="Paste a city code here"></textarea>
<div class="row"><button class="btn" data-q="copy">Copy code</button><button class="btn" data-q="load">Load code</button><button class="btn" data-q="new">New story</button><button class="btn" data-q="free">New free build</button>${old()?'<button class="btn" data-q="old">Bring back my last city</button>':''}</div><p id="mm">${msg}</p>`}
const old=()=>{try{return OLD.map(k=>localStorage.getItem(k)).find(Boolean)}catch{return null}};
let sure=0;$('menu').onclick=e=>{const q=e.target.dataset?.q;if(!q)return;const say=t=>$('mm').textContent=t;
  if(q==='x')$('menu').hidden=true;if(q==='stew'){S.stew^=1;menu()}if(q==='snd'){S.snd^=1;menu();chime(1)}
  if(q==='copy'){const c=btoa(pack());$('code').value=c;(navigator.clipboard?.writeText(c)??Promise.reject()).then(()=>say('Copied.'),()=>{$('code').select();say('Select the code above and copy it.')})}
  if(q==='load'){try{unpack(atob($('code').value.trim()));after();$('menu').hidden=true;toast('City loaded')}catch{say('That code did not work. Check that you copied all of it.')}}
  if(q==='old')try{unpack(old());after();$('menu').hidden=true;toast('Your last city is back, as a free build')}catch{say('That city could not be read.')}
  if(q==='gfx'){S.gfx=((S.gfx||0)+1)%3;gfx();menu()}
  if(q==='new'||q==='free'){if(sure!==q){sure=q;e.target.textContent='Erase this city?';setTimeout(()=>sure=0,4000)}else{sure=0;fresh(q==='new'?'story':'free');home();after();$('menu').hidden=true}}};
const home=()=>Object.assign(Q,{x:0,z:0,d:128,yaw:.62,pit:.3});
function after(){talking=tide=null;$('talk').hidden=true;$('ui').classList.remove('talk','film');farT=0;farN=-9;isleKey='';tool=null;tab='City';if(!S.time&&S.time!==0)S.time=.3;tally();goalUI();pace();sunUI();dial();cards();card();hud();gfx();advise();if(S.mode==='story'){if(S.stage==='intro')begin();else if(S.stage==='outro')outro()}else{S.stage='play';advise()}if(S.stage!=='outro')save()}

/* ───────── Main loop ───────── */
let cheap=0;
function gfx(){const g=S.gfx||0;cheap=0;atm.u.ssr.value=g===2?0:1;atm.shared.on.value=g===2?0:1;U.uRoom.value=g===2?0:1;pr=g===1?Math.min(devicePixelRatio||1,2):g===2?1:Math.min(devicePixelRatio||1,1.5);size()}
let last=0,qt=0,st=0,fr=0,slowT=0,ft=16,stopped=false;
function step(dt){
  U.uT.value+=dt;runTide(dt);sim(dt);U.uSea.value=sea.position.y=seaY();atm.u.sea.value=seaY();qt+=dt;if(qt>.25){qt=0;rules()}st+=dt;if(st>5){st=0;save();dial()}
  build(dt);const g=clamp((stats.pop-(S.mode==='story'?14:6))*7,0,1500);farT+=(g-farT)*Math.min(1,dt*.8);if(farN<-1||Math.abs(farT-farN)>3||(Math.abs(g-farT)<1&&farN!==farT&&Math.abs(farN-farT)>.5)){farN=farT;drawFar()}
  camera(dt);const topY=stats.top*G,dir=light(dt,topY);
  if(orbit){pU.sd.value.set(Math.cos((S.time-.25)*2*PI+.5),.3,Math.sin((S.time-.25)*2*PI+.5)).normalize();pU.g.value=.05+Math.min(1,Math.sqrt(stats.pop/600))*.95;planet.rotation.y=U.uT.value*.012;atm.enabled=false;bloom.strength=.35;R.toneMappingExposure=1.05;worlds.forEach(w=>{const v=w.m.position.clone().project(ocam);w.b.style.left=(v.x*.5+.5)*W+'px';w.b.style.top=(.5-v.y*.5)*H+22+'px';w.b.style.visibility=v.z<1&&Math.abs(v.x)<.9&&Math.abs(v.y)<.9?'':'hidden'});return}
  atm.enabled=true;{const v=cam.position.clone().addScaledVector(dir,900).project(cam),on=v.z<1&&dir.y>-.04&&under<.3;atm.u.ray.value=on?clamp(1.5-Math.hypot(v.x,v.y)*.7,0,1)*(1-U.uNight.value*.8):0;atm.u.sp.value.set(v.x*.5+.5,v.y*.5+.5,0);atm.u.sc.value.copy(skyU.sc.value)}
  traffic(dt,topY);specials();sky.position.copy(cam.position);
  if(mark.visible&&sel)mark.position.set(PLOTS[sel.p].x,Math.max(sel.t*G+.25,seaY()+.2),PLOTS[sel.p].z);
  aimer.visible=!!(rec&&tool);if(aimer.visible){const P=PLOTS[rec.p];aimer.position.set(P.x,Math.max(rec.t*G+.25,seaY()+.2),P.z);aimer.rotation.y=-P.a;aimer.children[0].scale.setScalar(1+.05*Math.sin(U.uT.value*4))}
  relicMesh.count=0;if(relicPos.length&&view!==null){const m=new THREE.Matrix4();let n=0;for(const q of relicPos)if(q.t===view){m.makeRotationY(U.uT.value*1.3).setPosition(q.x,q.y+Math.sin(U.uT.value*2+q.x)*.2,q.z);relicMesh.setMatrixAt(n++,m)}relicMesh.count=n;relicMesh.instanceMatrix.needsUpdate=true}
  if(shapeDirty||fr%6===0){const c=sun.shadow.camera,r=Math.ceil(clamp(V.d*.62,30,64+topY*.45)/6)*6;if(Math.abs(c.right-r)>1){c.left=c.bottom=-r;c.right=c.top=r;c.near=60;c.far=560;c.updateProjectionMatrix()}if(fr%2===0){R.shadowMap.needsUpdate=true;shapeDirty=false}}
}
function frame(t){if(stopped)return;requestAnimationFrame(frame);const raw=t-last;last=t;if(raw<=0)return;const dt=Math.min(.05,raw/1000);fr++;step(dt);comp.render(dt);
  if(S.gfx)return;if(raw<250)ft+=(raw-ft)*.04;if(fr>90&&t-slowT>2500){const m=Math.min(devicePixelRatio||1,1.75);
    if(ft>25){slowT=t;ft=18;if(pr>1.05){pr=Math.max(1,pr*.86);size()}else if(cheap<1){cheap=1;atm.u.ssr.value=0}else if(cheap<2){cheap=2;atm.shared.on.value=0;U.uRoom.value=0}else if(pr>.75){pr*=.88;size()}}
    else if(ft<17.6&&!cheap&&pr<m-.05&&t-slowT>12000){pr=Math.min(m,pr*1.07);size();slowT=t}}}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();save();stopped=true;$('fade').style.opacity=1;$('boot').style.opacity=1;$('boot').style.pointerEvents='auto';$('bootmsg').innerHTML='The graphics stopped. Your city is saved.<br><button class="btn pri" onclick="location.reload()">Reopen</button>'});
labels($('ui'),toast);
function start(d){
  let ok=false;for(const s of[d?.save3,(()=>{try{return localStorage.getItem(KEY)}catch{}})()])if(s&&!ok)try{unpack(s);ok=true}catch{}
  if(!ok)fresh();tally();thumbs();size();R.shadowMap.needsUpdate=true;$('ui').hidden=false;after();build(.016);
  $('boot').style.opacity=0;$('fade').style.opacity=0;;
  requestAnimationFrame(t=>{last=t;requestAnimationFrame(frame)})}
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
const hot=window.claude?.hot;hot?.snapshot?.(()=>({save3:pack()}));
window.__city={stop(){stopped=true},step,render:()=>comp.render(.016),get S(){return S},get T(){return T},get tops(){return tops},get stats(){return stats},Q,V,U,KINDS,place,raise,setTier,canRaise,talk,next,finish,show,arm,advise,startTide,home,PL:PLOTS,get talking(){return talking},get tide(){return tide},get deckR(){return deckR},get view(){return view},get rec(){return rec},get tool(){return tool},setOrbit,select,tally,R,PLOTS,WARDS,run(n,dt=.05){for(let i=0;i<n;i++)step(dt)}};
hot?.ready?hot.ready(start):start(hot?.data);
if('serviceWorker' in navigator&&location.hostname.endsWith('github.io'))navigator.serviceWorker.register('../sw.js').catch(()=>{});
