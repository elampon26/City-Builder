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
const STONE=['#e3d6bb','#d8c6a6','#cfc7b2','#c9b093','#b9c2b0','#dcc3ae','#a99f8d','#7f8d86','#5f7472'].map(h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]});
const lift=new THREE.Mesh(new THREE.CylinderGeometry(.7,1.6,1400,10).translate(0,700,0),new THREE.MeshStandardMaterial({color:'#d9a55c',metalness:.9,roughness:.3,emissive:'#c07a30',emissiveIntensity:.5}));ground.add(lift);
let cur='',cars=[],W=null,R0=0;
export function init(){for(const n of [...TW,'arco','plate','far','tree'])B[n]=new Batch(ground,geoOf(n),mat,n==='far'?900:60,n!=='far');for(const n of['skiff'])B[n]=new Batch(ground,geoOf(n),mat,420);for(const n of['trade','path','ark','exch','lan0','lan1','lan2','lan3','lan4','lan5','lan6','reg0','reg1','reg2','reg3','reg4','reg5','reg6','sov0','sov1','sov2','sov3','sov4','sov5','sov6','halb0','mer0','mer1','mer2','mer3','mer4','mer5','mer6'])LAZY[n]=()=>new Batch(ground,shipGeo(n),hull,4)}
export function openSurface(w){W=w;const key=w.id+':'+Math.round(w.c*40)+':'+w.owner;if(key===cur)return;const same=cur.split(':')[0]===String(w.id);cur=key;const t=TYPES[w.type],c=w.c,sd=w.id*13.7,cap=M.isCap(w);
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
  if(['temperate','jungle','ocean'].includes(w.type)&&c<.85)for(let i=0;i<5200&&B.tree.n<620;i++){const a=h2(i,31)*2*PI,r=22+h2(i,32)*250,x=Math.cos(a)*r,z=Math.sin(a)*r;if(r+(vn(x*.045,z*.045)-.5)*46<pave+6)continue;const y=ht(x,z);if(y<-3.8||vn(x*.03+5,z*.03)<.42)continue;const g=w.type==='jungle'?[.16,.34,.10]:[.30,.40,.12];B.tree.put(x,y-.1,z,a*9,1.5+h2(i,33)*1.6,2+h2(i,34)*1.6,h2(i,35),0,0,0,g)}
  for(const n in B)if(n!=='skiff'&&n[0]!=='s'||TW.includes(n))B[n].end();
  cars=Array.from({length:Math.min(400,Math.round(40+c*420))},(_,i)=>({ax:i%2,l:(Math.floor(h2(i,7)*9)-4)*35+(i%4<2?2.6:-2.6),p:h2(i,8)*340-170,v:(9+h2(i,9)*13)*(i%4<2?1:-1),y:7+Math.floor(h2(i,10)*5)*9+h2(i,11)*1.4}));lift.visible=cap&&c>.3}
const c1=new THREE.Color(),c2=new THREE.Color(),K={n:[new THREE.Color('#14303a'),new THREE.Color('#071420')],d:[new THREE.Color('#e39a6e'),new THREE.Color('#3d5485')]},m4=new THREE.Matrix4(),v=new THREE.Vector3(),ss=THREE.MathUtils.smoothstep;
export const span=w=>105+(M.isCap(w)?200:80)*Math.pow(w.c,.6);
export function drawSurface(dt,cam,V,atm){
  openSurface(W);const t=((M.S.t/260)+.30)%1,a=(t-.25)*2*PI,e=Math.sin(a)*.95+.12,ca=Math.cos(a),dir=v.set(-.75*ca+.2,e*.85,.55*ca+.35).normalize().clone();skyU.sd.value.copy(dir);
  const day=ss(e,.02,.42),dusk=ss(e,-.26,.03)*(1-day),nt=1-ss(e,-.18,.14),air=new THREE.Color(TYPES[W.type].air),thin=TYPES[W.type].a<.3;
  c1.copy(K.n[0]).lerp(K.d[0],dusk).lerp(air.clone().multiplyScalar(.92),day);c2.copy(K.n[1]).lerp(K.d[1],dusk).lerp(air.clone().multiply(new THREE.Color(.16,.40,.66)),day);if(thin){c1.multiplyScalar(.35);c2.multiplyScalar(.08)}
  U.uNight.value=skyU.nt.value=nt;U.uDay.value=day;skyU.sc.value.setRGB(1,.5+.4*day,.2+.62*day).multiplyScalar(1-nt*.9);skyU.hz.value.copy(c1);skyU.zn.value.copy(c2);ground.fog.color.copy(c1);ground.fog.density=thin?.0004:.00105;
  if(e>-.03){sun.position.copy(dir);sun.color.setRGB(1,.62+.32*day,.36+.5*day);sun.intensity=(1.8+2.3*day)*ss(e,-.03,.12)}else{sun.position.set(-dir.x,.75,-.5).normalize();sun.color.setRGB(.5,.72,.9);sun.intensity=.8*ss(-e,.03,.25)}
  const r=Math.ceil(Math.min(190,Math.max(60,V.d*.85))/10)*10;sun.target.position.set(Math.round(V.x/4)*4,0,Math.round(V.z/4)*4);sun.position.multiplyScalar(420).add(sun.target.position);const s=sun.shadow.camera;if(s.right!==r){s.left=s.bottom=-r;s.right=s.top=r;s.near=40;s.far=800;s.updateProjectionMatrix()}
  hemi.intensity=.34+.55*day+.25*dusk;hemi.color.copy(c2).lerp(c1,.45);hemi.groundColor.setRGB(.34,.27,.19);ground.environmentIntensity=.16+.32*day+.3*dusk;sky.position.copy(cam.position);
  atm.u.mist.value=thin?0:.2+.1*nt-.09*day;atm.u.mc.value.copy(c1);atm.u.sea.value=0;atm.u.T.value=U.uT.value;atm.u.ssr.value=0;const p=cam.position.clone().addScaledVector(dir,900).project(cam);atm.u.ray.value=p.z<1&&e>-.02&&!thin?Math.max(0,Math.min(1,1.5-Math.hypot(p.x,p.y)*.7))*(1-nt):0;atm.u.sp.value.set(p.x*.5+.5,p.y*.5+.5,0);atm.u.sc.value.copy(skyU.sc.value);
  B.skiff.begin();for(let i=0;i<cars.length;i++){const q=cars[i];q.p+=q.v*dt;if(q.p>172)q.p=-172;if(q.p<-172)q.p=172;const x=q.ax?q.p:q.l,z=q.ax?q.l:q.p;if(Math.hypot(x,z)>R0+20)continue;B.skiff.put(x,q.y,z,q.ax?(q.v>0?0:PI):(q.v>0?-PI/2:PI/2),1.5,1.5,.4,.5,0,0,STONE[i%8])}B.skiff.end();
  for(const n in B)if(n[0]==='s'&&n!=='skiff'&&!TW.includes(n)&&B[n])B[n].begin();const c=col(W.owner);
  const hov=(n,x,y,z,a,s,cl=c,o=0)=>{n=modelOf(n,o);if(!B['s'+n]){B['s'+n]=LAZY[n]();B['s'+n].begin()}m4.makeRotationY(a).scale(new THREE.Vector3(s,s,s)).setPosition(x,y,z);B['s'+n]?.mat4(m4,cl,.3,.75)};
  let i=0;for(const f of M.at(W))for(const k in f.ships)for(let n=0;n<Math.min(f.ships[k],k==='lan'?6:4)&&i<16;n++,i++){const q=i*.7+f.o*2+U.uT.value*.008,r=60+(i%4)*24;hov(k,Math.cos(q)*r,(k==='mer'?190:k==='sov'?150:k==='reg'||k==='halb'?120:92)+(i%5)*9+Math.sin(U.uT.value*.4+i)*.8,Math.sin(q)*r,-q-PI/2,k==='sov'||k==='mer'?4.6:k==='reg'||k==='halb'?4:2.4,col(f.o),f.o)}
  if(W.c>.1)for(let i=0;i<4;i++){const q=U.uT.value*.03*(i%2?1:-1)+i*1.7,r=86+i*26;hov('trade',Math.cos(q)*r,64+i*13,Math.sin(q)*r,-q+(i%2?-PI/2:PI/2),4,[.9,.8,.55])}
  if(W.st.includes('exch'))hov('exch',-150,300,-220,U.uT.value*.03,16);
  for(const n in B)if(n[0]==='s'&&n!=='skiff'&&!TW.includes(n)&&B[n])B[n].end();return{nt,day,dusk}}
