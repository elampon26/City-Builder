// Down among the towers: a skyline built from the planet's type and how much of it is city.
import * as THREE from 'three';
import {TYPES,EMPIRES} from './data.js';
import * as M from './sim.js';
import {U,makeMat} from './material.js';
import {geoOf} from './models.js';
import {Batch,col} from './space.js';
import {hull} from './hull.js';
import {shipGeo,modelOf} from './ships.js';
import {skyDome} from './sky.js';
const PI=Math.PI;
export const ground=new THREE.Scene();export const mat=makeMat(false);
const TW=['blade','helios','prow','needle','gate','setback','fluted','lantern','sunburst','cascade','rotunda'];
const B={},LAZY={};let land=null;
export const sun=new THREE.DirectionalLight(0xfff0d8,3),hemi=new THREE.HemisphereLight(0xbfe0e2,0x6b5a45,.8);ground.add(sun,sun.target,hemi);
sun.castShadow=true;sun.shadow.mapSize.set(navigator.maxTouchPoints>1?1536:2048,navigator.maxTouchPoints>1?1536:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.14;sun.shadow.radius=1.6;
ground.fog=new THREE.FogExp2(0xffffff,.002);
export const skyU={sd:{value:new THREE.Vector3()},hz:{value:new THREE.Color()},zn:{value:new THREE.Color()},nt:{value:0},ud:{value:0},t:U.uT,sc:{value:new THREE.Color()},cg:{value:0}};
const sky=skyDome(skyU);ground.add(sky);
const h2=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)},vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let a=x-i,b=z-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return(h2(i,j)*(1-a)+h2(i+1,j)*a)*(1-b)+(h2(i,j+1)*(1-a)+h2(i+1,j+1)*a)*b};
const STONE=['#f0e8d6','#e8dcc4','#ded8ca','#dcc9aa','#d3d3c8','#eadccb','#b8b0a2','#8d9593','#5b666a'].map(h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]});
const lift=new THREE.Mesh(new THREE.CylinderGeometry(.7,1.6,1400,10).translate(0,700,0),new THREE.MeshStandardMaterial({color:'#e9cf9f',metalness:.85,roughness:.32,emissive:'#d79a50',emissiveIntensity:.14}));ground.add(lift);
let cur='',cars=[],W=null,R0=0,aloft=false;
/* the sky under a floating city: a solid deck far below, and two torn layers above it that slide past each other */
const deckU={t:U.uT,sd:skyU.sd,hz:skyU.hz,nt:skyU.nt,lo:{value:new THREE.Color()},hi:{value:new THREE.Color()},md:{value:new THREE.Color()}};
const decks=[[-330,1],[-235,.9],[-165,.72]].map(([y,k],i)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(2600,72).rotateX(-PI/2),new THREE.ShaderMaterial({transparent:i>0,depthWrite:i===0,uniforms:{...deckU,k:{value:k},q:{value:i*37.7},s:{value:[.0026,.0036,.0052][i]},v:{value:[.004,.009,.016][i]}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:`varying vec3 w;uniform vec3 sd,hz,lo,hi,md;uniform float t,nt,k,q,s,v;float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=0.,b=.5;for(int i=0;i<5;i++){a+=b*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;b*=.5;}return a;}
void main(){vec2 p=w.xz*s*vec2(.55,1.)+q+vec2(t*v,0.);float wr=fb(p*.7+t*v*.5);vec2 u=p+vec2(wr*1.5,wr*.6);float d=fb(u),d2=fb(u+normalize(sd.xz+1e-4)*.16);float pf=1.-abs(2.*fb(u*2.3+9.)-1.);d+=(pf-.6)*.16;float lit=clamp(.42+(d-d2)*4.6+(d-.5)*2.1,0.,1.);
 float band=.5+.5*sin(w.z*s*3.1+wr*5.+q);vec3 c=mix(lo,md,smoothstep(.15,.75,lit));c=mix(c,hi,smoothstep(.5,.95,lit)*(.6+.4*band));c*=mix(.42,1.,smoothstep(.25,.62,d));float up=clamp(sd.y*1.6+.12,0.,1.);
 c*=mix(vec3(1.,.62,.42),vec3(1.),smoothstep(.05,.45,sd.y))*(.10+1.15*up);c+=lo*.05+vec3(.02,.03,.05)*nt;float ds=length(w-cameraPosition);c=mix(hz,c,exp(-pow(ds*.00068,1.8)));
 float a=k<1.?smoothstep(.50,.70,d)*k*smoothstep(2500.,900.,length(w.xz)):1.;gl_FragColor=vec4(c,a);}`}));m.position.y=y;m.visible=false;m.renderOrder=i;ground.add(m);return m});
/* cloud banks standing around the city, always facing the camera */
const banks=(()=>{const c=document.createElement('canvas');c.width=256;c.height=160;const x=c.getContext('2d');let q=7;const r=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<90;i++){const u=r(),X=28+u*200,H=Math.sin(u*PI),Y=132-r()*92*H,Q=9+r()*25*(.4+H*.7),g=x.createRadialGradient(X-Q*.25,Y-Q*.35,0,X,Y,Q),k=Math.round(150+105*(1-Y/150));g.addColorStop(0,`rgba(${k},${k},${k},.95)`);g.addColorStop(.6,`rgba(${k-22},${k-22},${k-22},.55)`);g.addColorStop(1,`rgba(${k-40},${k-40},${k-40},0)`);x.fillStyle=g;x.beginPath();x.arc(X,Y,Q,0,7);x.fill()}
  const t=new THREE.CanvasTexture(c),n=46,g=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,.62)),o=[];for(let i=0;i<n;i++){const a=i*2.399,R=330+i*31,S=190+((i*73)%100)*2.6;o.push(Math.cos(a)*R,-205+((i*37)%100)*1.25,Math.sin(a)*R,S)}g.setAttribute('o',new THREE.InstancedBufferAttribute(new Float32Array(o),4));g.instanceCount=n;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...deckU,T:{value:t}},vertexShader:'attribute vec4 o;varying vec2 u;varying float d;uniform float t;void main(){u=uv;float a=t*.0012,c=cos(a),s=sin(a);vec3 p=vec3(o.x*c-o.z*s,o.y,o.x*s+o.z*c);vec4 v=viewMatrix*vec4(p,1.);d=-v.z;v.xy+=position.xy*o.w*vec2(1.5,1.);gl_Position=projectionMatrix*v;}',
   fragmentShader:'varying vec2 u;varying float d;uniform sampler2D T;uniform vec3 sd,hz,lo,hi,md;uniform float nt;void main(){vec4 k=texture2D(T,u);if(k.a<.01)discard;float up=clamp(sd.y*1.6+.12,0.,1.);vec3 c=mix(lo*.8,hi,smoothstep(.45,.95,k.r+(u.y-.5)*.35))*mix(vec3(1.,.60,.40),vec3(1.),smoothstep(.05,.45,sd.y))*(.10+1.2*up)+vec3(.02,.03,.05)*nt;c=mix(hz,c,exp(-pow(d*.0007,1.8)));gl_FragColor=vec4(c,k.a*.92*smoothstep(60.,260.,d));}'}));m.frustumCulled=false;m.visible=false;m.renderOrder=4;ground.add(m);return m})();
/* terraces on a honeycomb, nearest the middle first */
const HEX=62,CELLS=(()=>{const L=[];for(let q=-3;q<=3;q++)for(let r=-3;r<=3;r++)if(Math.abs(q+r)<=3)L.push({q,r,x:HEX*(q+r/2),z:HEX*.8660254*r});return L.sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z)||Math.atan2(a.z,a.x)-Math.atan2(b.z,b.x))})();
const hexIn=(x,z,r)=>{x=Math.abs(x);z=Math.abs(z);return x<r*.866&&x*.5+z*.866<r*.866};
function floating(w){const c=w.c,sd=w.id*13.7,cap=M.isCap(w),n=Math.max(1,Math.min(CELLS.length,Math.round(1+c*(cap?44:30)))),T=CELLS.slice(0,n).map((p,i)=>({...p,y:i?(h2(p.q*3+sd,p.r*5)-.5)*13-Math.hypot(p.x,p.z)*.035:0})),at=(q,r)=>T.find(t=>t.q===q&&t.r===r);
  const own=w.owner>=0?col(w.owner):[.85,.8,.7],mix=k=>STONE[0].map((v,i)=>v*(1-k)+own[i]*k);const top=(cap?30:17)+(cap?70:44)*Math.pow(c,.7);
  for(const t of T){B.terrace.put(t.x,t.y,t.z,0,1,1,h2(t.q,t.r+sd),.6,0,0,STONE[1]);const mid=Math.exp(-(t.x*t.x+t.z*t.z)/(9000+22000*c));
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=i*7.1+(j%2?1.8:-1.8),z=j*6.6;if(!hexIn(x,z,20.5))continue;const k=h2(i+t.q*7+sd,j+t.r*11),e=h2(j*3+t.r+sd,i*5+t.q);if(k<.20+.22*(1-c)){if(k<.12)for(let g=0;g<3;g++)B.tree.put(t.x+x+(h2(g,k*99)-.5)*4,t.y-.1,t.z+z+(h2(k*77,g)-.5)*4,g*2.1,1.3+e,1.8+e,k,0,0,0,[.13,.21,.06]);continue}
      const h=(4+top*(.16+.84*mid)*(.35+.65*Math.exp(-(x*x+z*z)/210))*(.55+.7*e))*1.02,q=h>24?TW[Math.floor(k*97)%5]:TW[Math.floor(k*97)%TW.length];B[q].put(t.x+x,t.y-.05,t.z+z,Math.floor(e*4)*PI/2,1.22+.14*e,h*(q==='needle'?1.3:1),k,.6,0,0,STONE[Math.floor(e*9)])}
    for(const[a,b]of[[1,0],[0,1],[-1,1]]){const u=at(t.q+a,t.r+b);if(!u)continue;const dx=u.x-t.x,dz=u.z-t.z,l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l,A=new THREE.Vector3(t.x+ux*23.7,t.y-.3,t.z+uz*23.7),C=new THREE.Vector3(u.x-ux*23.7,u.y-.3,u.z-uz*23.7),D=C.clone().sub(A),L=D.length();const X=D.clone().normalize(),Z=new THREE.Vector3().crossVectors(X,new THREE.Vector3(0,1,0)).normalize(),Y=new THREE.Vector3().crossVectors(Z,X);m4.makeBasis(X.multiplyScalar(L),Y,Z).setPosition(A.add(C).multiplyScalar(.5));B.span.mat4(m4,STONE[1],.4,.6)}}
  /* a lobe in every other gap of the honeycomb, wherever a terrace needs holding up */
  const seen=new Set();for(const t of T)for(let i=0;i<6;i++){if(i%2)continue;const a=PI/6+i*PI/3,x=t.x+Math.cos(a)*35.8,z=t.z+Math.sin(a)*35.8,k=Math.round(x)+','+Math.round(z);if(seen.has(k))continue;seen.add(k);const near=T.filter(u=>Math.hypot(u.x-x,u.z-z)<38),y=near.reduce((q,u)=>q+u.y,0)/near.length;B.lobe.put(x,y+9+h2(x,z)*5,z,a,.80,.95,h2(x,sd),.6,0,0,mix(.10))}
  R0=Math.max(...T.map(t=>Math.hypot(t.x,t.z)))+40;return n}
export function init(){for(const n of [...TW,'arco','plate','far','tree'])B[n]=new Batch(ground,geoOf(n),mat,n==='far'?900:60,n!=='far');for(const n of['skiff'])B[n]=new Batch(ground,geoOf(n),mat,420);for(const n of['terrace','lobe','span'])B[n]=new Batch(ground,geoOf(n),mat,20,true);for(const n of['trade','path','ark','exch','lan0','lan1','lan2','lan3','lan4','lan5','lan6','reg0','reg1','reg2','reg3','reg4','reg5','reg6','sov0','sov1','sov2','sov3','sov4','sov5','sov6','halb0','mer0','mer1','mer2','mer3','mer4','mer5','mer6','lan7','lan8','reg7','reg8','sov7','sov8','mer7','mer8','lan9','reg9','sov9','mon'])LAZY[n]=()=>new Batch(ground,shipGeo(n),hull,4)}
export function openSurface(w){W=w;const key=w.id+':'+Math.round(w.c*40)+':'+w.owner;if(key===cur)return;const same=cur.split(':')[0]===String(w.id);cur=key;const t=TYPES[w.type],c=w.c,sd=w.id*13.7,cap=M.isCap(w);
  aloft=!!t.gas;for(const d of decks)d.visible=aloft;banks.visible=aloft;if(land&&aloft){ground.remove(land.mesh);if(land.sea)ground.remove(land.sea.mesh);land.mesh.geometry.dispose();land.geo.dispose();land=null}
  if(aloft){U.uPave.value=9999;deckU.lo.value.set(t.col[0]).multiplyScalar(.75);deckU.md.value.set(t.col[1]);deckU.hi.value.set(t.col[2]).lerp(new THREE.Color('#fff6e6'),.35);for(const n in B)B[n].begin();const n=floating(w);for(const n in B)if(n!=='skiff'&&(n[0]!=='s'||n==='span'||TW.includes(n)))B[n].end();cars=Array.from({length:Math.min(300,40+n*12)},(_,i)=>({ax:i%2,l:(Math.floor(h2(i,7)*9)-4)*31+(i%4<2?2.6:-2.6),p:h2(i,8)*340-170,v:(9+h2(i,9)*13)*(i%4<2?1:-1),y:9+Math.floor(h2(i,10)*6)*9+h2(i,11)*2}));lift.visible=false;return}
  const pave=R0=c<=0?-60:30+170*Math.pow(c,.55)+(c>.85?260:0);U.uPave.value=pave;U.uC2.value.set(t.col[2]);U.uC3.value.set(t.col[3]);
  const ht=(x,z)=>{const r=Math.hypot(x,z),o=Math.max(0,Math.min(1,(r-pave-6)/90)),n=vn(x*.018+sd,z*.018)*.65+vn(x*.05,z*.05+sd)*.25+vn(x*.13+sd,z*.13)*.1;let h=o*o*(n*62-(t.sea>.4?21:9))*(t.gas?.2:1);h+=Math.max(0,Math.min(1,(r-330)/300))*Math.pow(vn(x*.007+sd,z*.007+3),2)*210*(c>.85?0:1);return h-.05};
  const rs=[0];for(let r=16;r<1500;r*=1.055)rs.push(r);const N=150,P=[],I=[];for(const r of rs)for(let i=0;i<N;i++){const a=i/N*2*PI,x=Math.cos(a)*r,z=Math.sin(a)*r;P.push(x,ht(x,z),z)}for(let j=0;j<rs.length-1;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;I.push(a,b,a+N,b,b+N,a+N)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.setAttribute('part',new THREE.Float32BufferAttribute(new Float32Array(P.length/3).fill(16),1));if(land){ground.remove(land.mesh,land.sea?.mesh);land.mesh.geometry.dispose();land.geo.dispose()}
  const q=new THREE.Color(t.col[1]);land=new Batch(ground,g,mat,1,true);land.begin();land.put(0,0,0,0,1,1,0,0,0,0,[q.r,q.g,q.b]);land.end();land.mesh.castShadow=false;
  if(t.sea>.4){const k=new THREE.CircleGeometry(1500,64).rotateX(-PI/2).toNonIndexed();k.deleteAttribute('uv');k.setAttribute('part',new THREE.Float32BufferAttribute(new Float32Array(k.attributes.position.count).fill(w.type==='lava'?6:12),1));land.sea=new Batch(ground,k,mat,1,true);land.sea.begin();land.sea.put(0,-4.5,0,0,1,1,.5,.5,0,0,[1,1,1]);land.sea.end();land.sea.mesh.castShadow=false}
  for(const n in B)B[n].begin();
  // towers on a street grid, tallest around a few centers
  const Cn=[[0,0,1],[62,-48,.75],[-70,38,.7],[40,78,.62],[-52,-74,.66],[118,30,.5],[-124,-22,.5]],top=(cap?26:15)+(cap?100:42)*Math.pow(c,.75);let nT=0;
  for(let i=-24;i<=24;i++)for(let j=-24;j<=24;j++){const x=i*7,z=j*7,r=Math.hypot(x,z);if(((i%5)+5)%5===0||((j%5)+5)%5===0||r<21)continue;const k=h2(i+sd,j),edge=r+(vn(x*.045,z*.045)-.5)*46;if(edge>pave-10||r>172||(k<.10+.2*(1-c)))continue;
    let m=0;for(const[a,b,s]of Cn)m=Math.max(m,s*Math.exp(-((x-a)**2+(z-b)**2)/(900+2600*c)));const h=(3.5+top*(.10+.9*m)*(.45+.75*h2(j,i+sd)))*(1-.35*Math.max(0,edge/pave-.5)),a=(Math.floor(k*4))*PI/2,s=h2(i*3+1,j*7+sd);
    if(s<.05&&h>16&&c>.25){B.arco.put(x,0,z,a,1.15,h*.8,s,.6,0,0,STONE[Math.floor(k*9)]);nT++;continue}const tall=h>26,n=tall?TW[Math.floor(k*97)%5]:TW[Math.floor(k*97)%TW.length];B[n].put(x,-.05,z,a,1.28+.12*s,h*(n==='needle'?1.35:1),k,.58,0,0,STONE[Math.floor(s*9)]);nT++}
  if(c>.42)for(let i=0;i<Math.round(46*(c-.3));i++){const x=(Math.floor(h2(i,sd)*9)-4)*35,z=(Math.floor(h2(sd,i)*9)-4)*35;if(Math.hypot(x,z)<24)continue;for(let y=20+Math.floor(h2(i,i)*3)*17,n=0;n<(cap?2:1);n++,y+=26)B.plate.put(x,y,z,0,1.15,1.5,.4,.6,0,0,STONE[1])}
  let f=0;for(let i=0;i<4000&&f<620&&c>.2;i++){const a=h2(i,1+sd)*2*PI,r=178+Math.pow(h2(i,2),1.3)*560,x=Math.round(Math.cos(a)*r/11)*11,z=Math.round(Math.sin(a)*r/11)*11;if(r+(h2(i,5)-.5)*80>pave)continue;const y=ht(x,z);B.far.put(x,y-.5,z,0,1.4+h2(i,3)*.7,(7+top*.55*Math.pow(h2(i,4),2)*(1+vn(x*.012,z*.012))),h2(i,6),.5,0,0,STONE[i%9]);f++}
  if(['temperate','jungle','ocean'].includes(w.type)&&c<.85)for(let i=0;i<5200&&B.tree.n<620;i++){const a=h2(i,31)*2*PI,r=22+h2(i,32)*250,x=Math.cos(a)*r,z=Math.sin(a)*r;if(r+(vn(x*.045,z*.045)-.5)*46<pave+6)continue;const y=ht(x,z);if(y<-3.8||vn(x*.03+5,z*.03)<.42)continue;const g=w.type==='jungle'?[.055,.15,.045]:[.12,.19,.055];B.tree.put(x,y-.1,z,a*9,1.5+h2(i,33)*1.6,2+h2(i,34)*1.6,h2(i,35),0,0,0,g)}
  for(const n in B)if(n!=='skiff'&&n[0]!=='s'||n==='span'||TW.includes(n))B[n].end();
  cars=Array.from({length:Math.min(400,Math.round(40+c*420))},(_,i)=>({ax:i%2,l:(Math.floor(h2(i,7)*9)-4)*35+(i%4<2?2.6:-2.6),p:h2(i,8)*340-170,v:(9+h2(i,9)*13)*(i%4<2?1:-1),y:7+Math.floor(h2(i,10)*5)*9+h2(i,11)*1.4}));lift.visible=cap&&c>.3}
const c1=new THREE.Color(),c2=new THREE.Color(),K={n:[new THREE.Color('#14303a'),new THREE.Color('#071420')],d:[new THREE.Color('#dba587'),new THREE.Color('#27396a')]},m4=new THREE.Matrix4(),v=new THREE.Vector3(),ss=THREE.MathUtils.smoothstep;
export const base=w=>TYPES[w.type].gas?-14:6;export const span=w=>TYPES[w.type].gas?190+150*Math.pow(w.c,.6):105+(M.isCap(w)?200:80)*Math.pow(w.c,.6);
export function drawSurface(dt,cam,V,atm){
  openSurface(W);const t=((M.S.t/260)+.30)%1,a=(t-.25)*2*PI,e=Math.sin(a)*.95+.12,ca=Math.cos(a),dir=v.set(-.75*ca+.2,e*.85,.55*ca+.35).normalize().clone();skyU.sd.value.copy(dir);
  const day=ss(e,.02,.42),dusk=ss(e,-.26,.03)*(1-day),nt=1-ss(e,-.18,.14),air=new THREE.Color(TYPES[W.type].air),thin=TYPES[W.type].a<.3;
  c1.copy(K.n[0]).lerp(K.d[0],dusk).lerp(air.clone().lerp(new THREE.Color('#dfe3dc'),.42).multiplyScalar(.94),day);c2.copy(K.n[1]).lerp(K.d[1],dusk).lerp(air.clone().multiply(new THREE.Color(.16,.40,.66)),day);if(thin){c1.multiplyScalar(.35);c2.multiplyScalar(.08)}
  U.uNight.value=skyU.nt.value=nt;U.uDay.value=day;skyU.sc.value.setRGB(1,.5+.4*day,.2+.62*day).multiplyScalar(1-nt*.9);skyU.hz.value.copy(c1);skyU.zn.value.copy(c2);ground.fog.color.copy(c1);ground.fog.density=thin?.0004:aloft?.0007:.00165-.00055*dusk;if(aloft)c1.lerp(deckU.hi.value,.30*day+.12*dusk);
  if(e>-.03){sun.position.copy(dir);sun.color.setRGB(1,.62+.32*day,.36+.5*day);sun.intensity=(2.2+2.7*day)*ss(e,-.03,.12)}else{sun.position.set(-dir.x,.75,-.5).normalize();sun.color.setRGB(.5,.72,.9);sun.intensity=.8*ss(-e,.03,.25)}
  const r=Math.ceil(Math.min(190,Math.max(60,V.d*.85))/10)*10;sun.target.position.set(Math.round(V.x/4)*4,0,Math.round(V.z/4)*4);sun.position.multiplyScalar(420).add(sun.target.position);const s=sun.shadow.camera;if(s.right!==r){s.left=s.bottom=-r;s.right=s.top=r;s.near=40;s.far=800;s.updateProjectionMatrix()}
  hemi.intensity=.26+.36*day+.22*dusk;hemi.color.copy(c2).lerp(c1,.45);hemi.groundColor.setRGB(.34,.27,.19);ground.environmentIntensity=.30+.42*day+.34*dusk;sky.position.copy(cam.position);
  atm.u.mist.value=thin?0:.2+.1*nt-.09*day;atm.u.mc.value.copy(c1);atm.u.sea.value=0;atm.u.T.value=U.uT.value;atm.u.ssr.value=0;const p=cam.position.clone().addScaledVector(dir,900).project(cam);atm.u.ray.value=p.z<1&&e>-.02&&!thin?Math.max(0,Math.min(1,1.5-Math.hypot(p.x,p.y)*.7))*(1-nt):0;atm.u.sp.value.set(p.x*.5+.5,p.y*.5+.5,0);atm.u.sc.value.copy(skyU.sc.value);
  B.skiff.begin();for(let i=0;i<cars.length;i++){const q=cars[i];q.p+=q.v*dt;if(q.p>172)q.p=-172;if(q.p<-172)q.p=172;const x=q.ax?q.p:q.l,z=q.ax?q.l:q.p;if(Math.hypot(x,z)>R0+20)continue;B.skiff.put(x,q.y,z,q.ax?(q.v>0?0:PI):(q.v>0?-PI/2:PI/2),1.5,1.5,.4,.5,0,0,STONE[i%8])}B.skiff.end();
  for(const n in B)if(n[0]==='s'&&n!=='skiff'&&n!=='span'&&!TW.includes(n)&&B[n])B[n].begin();const c=col(W.owner);
  const hov=(n,x,y,z,a,s,cl=c,o=0)=>{n=modelOf(n,o);if(!B['s'+n]){if(!LAZY[n])return;B['s'+n]=LAZY[n]();B['s'+n].begin()}m4.makeRotationY(a).scale(new THREE.Vector3(s,s,s)).setPosition(x,y,z);B['s'+n]?.mat4(m4,cl,.3,.75)};
  let i=0;for(const f of M.at(W))for(const k in f.ships)for(let n=0;n<Math.min(f.ships[k],k==='lan'?6:4)&&i<16;n++,i++){const q=i*.7+f.o*2+U.uT.value*.008,r=60+(i%4)*24;hov(k,Math.cos(q)*r,(k==='mer'?190:k==='sov'?150:k==='reg'||k==='halb'?120:92)+(i%5)*9+Math.sin(U.uT.value*.4+i)*.8,Math.sin(q)*r,-q-PI/2,k==='sov'||k==='mer'?4.6:k==='reg'||k==='halb'?4:2.4,col(f.o),f.o)}
  if(W.c>.1)for(let i=0;i<4;i++){const q=U.uT.value*.03*(i%2?1:-1)+i*1.7,r=86+i*26;hov('trade',Math.cos(q)*r,64+i*13,Math.sin(q)*r,-q+(i%2?-PI/2:PI/2),4,[.9,.8,.55])}
  if(W.st.includes('exch'))hov('exch',-150,300,-220,U.uT.value*.03,16);
  for(const n in B)if(n[0]==='s'&&n!=='skiff'&&n!=='span'&&!TW.includes(n)&&B[n])B[n].end();return{nt,day,dusk}}
