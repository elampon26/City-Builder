// The star map and the view over a single planet, including battles.
import * as THREE from 'three';
import {EMPIRES,TYPES,SHIPS} from './data.js';
import * as M from './sim.js';
import {U,makeMat} from './material.js';
import {geoOf} from './models.js';
import {NOISE,planetMat,airMat,ringMat,ringed,setCity,hubs,spread,dry,sunDir} from './planet.js';
const PI=Math.PI,rnd=Math.random,COL=EMPIRES.map(e=>{const c=new THREE.Color(e.c);return[c.r,c.g,c.b]}),GREY=[.62,.6,.55];
export const col=o=>o>=0?COL[o]:GREY;
export const hull=makeMat(true);
export class Batch{
  constructor(scene,geo,mat,cap=16,sh=false){this.scene=scene;this.geo=geo;this.mat=mat;this.sh=sh;this.n=0;this.make(cap)}
  make(cap){const old=this.mesh;this.cap=cap;const g=this.geo.clone();this.info=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);g.setAttribute('aInfo',this.info);const m=this.mesh=new THREE.InstancedMesh(g,this.mat,cap);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);m.frustumCulled=false;m.castShadow=m.receiveShadow=this.sh;
    if(old){m.instanceMatrix.array.set(old.instanceMatrix.array);this.info.array.set(old.geometry.attributes.aInfo.array);m.instanceColor.array.set(old.instanceColor.array);this.scene.remove(old);old.geometry.dispose();old.dispose()}m.count=0;this.scene.add(m)}
  begin(){this.n=0}
  mat4(M4,c,seed=.3,lit=.6,dep=0,tier=0){if(this.n>=this.cap)this.make(this.cap*2);const i=this.n++;M4.toArray(this.mesh.instanceMatrix.array,i*16);const I=this.info.array;I[i*4]=seed;I[i*4+1]=lit;I[i*4+2]=dep;I[i*4+3]=tier;const C=this.mesh.instanceColor.array;C[i*3]=c[0];C[i*3+1]=c[1];C[i*3+2]=c[2]}
  put(x,y,z,a,sx,sy,seed,lit,dep,tier,c){if(this.n>=this.cap)this.make(this.cap*2);const i=this.n++,m=this.mesh.instanceMatrix.array,o=i*16,q=Math.cos(a)*sx,s=Math.sin(a)*sx;m[o]=q;m[o+1]=0;m[o+2]=-s;m[o+3]=0;m[o+4]=0;m[o+5]=sy;m[o+6]=0;m[o+7]=0;m[o+8]=s;m[o+9]=0;m[o+10]=q;m[o+11]=0;m[o+12]=x;m[o+13]=y;m[o+14]=z;m[o+15]=1;const I=this.info.array;I[i*4]=seed;I[i*4+1]=lit;I[i*4+2]=dep;I[i*4+3]=tier;const C=this.mesh.instanceColor.array;C[i*3]=c[0];C[i*3+1]=c[1];C[i*3+2]=c[2]}
  end(){const m=this.mesh;m.count=this.n;m.visible=this.n>0;m.instanceMatrix.needsUpdate=this.info.needsUpdate=m.instanceColor.needsUpdate=true}
}
const KEYS=['path','ark','lan','reg','sov','trade','yard','exch','bast','obs'];
const fleetBatches=sc=>Object.fromEntries(KEYS.map(k=>[k,new Batch(sc,geoOf(k),hull)]));
/* shared night sky, drawn once into a cube */
export let skyTex=null;
export function makeSky(R){
  const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(50,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:NOISE+`varying vec3 d;void main(){vec3 n=normalize(d);float a=fb(n*2.1+3.),b=fb(n*3.3+vec3(a*2.2,9.,a)),band=exp(-pow(abs(dot(n,normalize(vec3(.35,.86,-.36)))+(b-.5)*.5)*3.1,2.));
   vec3 c=vec3(.004,.011,.017);c+=vec3(.012,.085,.09)*smoothstep(.38,.8,b)*(.35+band);c+=vec3(.19,.075,.035)*pow(band,2.)*smoothstep(.42,.75,a)*.8;c+=vec3(.10,.035,.075)*smoothstep(.55,.85,fb(n*2.7+20.))*(1.-band)*.6;c*=1.-.75*smoothstep(.5,.62,fb(n*5.2+40.))*band;
   for(int i=0;i<3;i++){float k=float(i),sc=90.+k*85.;vec3 g=n*sc,id=floor(g);float r=h(id+k*17.);c+=mix(vec3(1.,.82,.6),vec3(.75,.92,1.),h(id+5.))*step(.9958-band*.006,r)*smoothstep(.42,.05,length(fract(g)-.5))*(1.5-k*.42);}
   gl_FragColor=vec4(c,1.);}`})));
  const rt=new THREE.WebGLCubeRenderTarget(1024,{type:THREE.HalfFloatType}),cc=new THREE.CubeCamera(.1,100,rt);cc.update(R,s);skyTex=rt.texture;return skyTex}
const lights=sc=>{const l=new THREE.DirectionalLight(0xfff0d8,3.3);l.position.copy(sunDir).multiplyScalar(50);sc.add(l,new THREE.HemisphereLight(0x8fc3c4,0x3a2a22,.55))};
const line=(sc,n)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*6),3));const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));l.frustumCulled=false;sc.add(l);l.set=(a)=>{const P=g.attributes.position,C=g.attributes.color;let i=0;for(const[x,y,z,X,Y,Z,c,k,k2]of a){if(i>=n*2)break;P.setXYZ(i,x,y,z);C.setXYZ(i++,c[0]*k,c[1]*k,c[2]*k);P.setXYZ(i,X,Y,Z);C.setXYZ(i++,c[0]*k2,c[1]*k2,c[2]*k2)}g.setDrawRange(0,i);P.needsUpdate=C.needsUpdate=true};return l};
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.12,'rgba(255,236,200,.85)');r.addColorStop(.35,'rgba(255,190,110,.22)');r.addColorStop(1,'rgba(255,160,80,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
const star=(s,k=1)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,color:new THREE.Color(k,k*.86,k*.66)}));m.scale.setScalar(s);return m};

/* ───────── The star map ───────── */
export const sector=new THREE.Scene();lights(sector);
const nodes=[],SB=fleetBatches(sector),ln=line(sector,220);export let floor;
export const rad=w=>(w.type==='gas'?1.5:1.25)*Math.sqrt(w.size);
export const lift=w=>1.7+((w.id*37)%7)*.22;
const uni={nd:{value:[]},cs:{value:EMPIRES.map(e=>new THREE.Color(e.c))},t:U.uT,sel:{value:new THREE.Vector3(0,0,-1)}};
export function makeSector(){
  for(const w of M.S.w){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.SphereGeometry(rad(w),40,28),planetMat(w));m.material.uniforms.det.value=0;g.position.set(w.x,lift(w),w.z);g.add(m);const a=new THREE.Mesh(new THREE.SphereGeometry(rad(w)*1.18,32,20),airMat(w));g.add(a);if(ringed(w)){const r=new THREE.Mesh(new THREE.RingGeometry(1.45,2.2,72,1),ringMat(w));r.scale.setScalar(rad(w));r.rotation.set(1.25,.3,0);g.add(r)}
    const s=star(2.1,2.2);s.position.copy(sunDir).multiplyScalar(4.4);s.position.y+=.3;g.add(s);sector.add(g);nodes.push({g,m,a,w});uni.nd.value.push(new THREE.Vector4())}
  floor=new THREE.Mesh(new THREE.PlaneGeometry(320,320).rotateX(-PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:uni,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
   fragmentShader:`varying vec3 w;uniform vec4 nd[19];uniform vec3 cs[4],sel;uniform float t;
void main(){vec2 p=w.xz;float I[4];for(int i=0;i<4;i++)I[i]=0.;float md=1e4;vec4 mn=nd[0];for(int i=0;i<19;i++){float d=dot(p-nd[i].xy,p-nd[i].xy);if(d<md){md=d;mn=nd[i];}int o=int(nd[i].z);if(o>=0&&o<4){float v=nd[i].w/(d+7.);if(o==0)I[0]+=v;else if(o==1)I[1]+=v;else if(o==2)I[2]+=v;else I[3]+=v;}}
 float a=I[0],b=0.;vec3 c=cs[0];if(I[1]>a){b=a;a=I[1];c=cs[1];}else b=I[1];if(I[2]>a){b=a;a=I[2];c=cs[2];}else b=max(b,I[2]);if(I[3]>a){b=a;a=I[3];c=cs[3];}else b=max(b,I[3]);
 float T=1.,fw=fwidth(a)*1.3+.004,f=smoothstep(T-.02,T+.05,a),edge=smoothstep(fw*2.2,fw*.6,abs(a-T-.02)),bd=f*smoothstep(fw*2.4,fw*.6,abs(a-b));
 md=sqrt(md);vec2 dv=p-mn.xy+1e-4;float ang=atan(dv.y,dv.x),aw=min(fwidth(ang*5.7296),.4);
 float ray=smoothstep(.09+aw,.02,abs(fract(ang*5.7296)-.5))*smoothstep(7.5,3.,md)*step(2.4,md);
 vec3 o=c*(f*(.050+.05*ray)+edge*.75+bd*.6);
 float g1=smoothstep(.05,.0,abs(md-2.3)-.02)*.5+smoothstep(.04,.0,abs(md-3.)-.01)*.22;vec3 nc=mn.z>=0.&&mn.z<4.?cs[int(mn.z)]:vec3(.5,.52,.48);o+=nc*g1*(mn.w<0.?.4:1.);
 float R=length(p-vec2(-6.,4.)),rf=fwidth(R/12.);o+=vec3(.35,.5,.45)*.07*smoothstep(rf*1.6,0.,abs(fract(R/12.+.5)-.5))*(1.-smoothstep(60.,110.,R));
 float A=atan(p.y-4.0001,p.x+6.0001)*5.7296,af=fwidth(A);if(af<.5)o+=vec3(.35,.5,.45)*.035*smoothstep(af*1.6,0.,abs(fract(A)-.5))*smoothstep(6.,20.,R)*(1.-smoothstep(60.,110.,R));
 if(sel.z>0.){float d=length(p-sel.xy);o+=vec3(1.,.75,.4)*smoothstep(.12,.03,abs(d-3.5-.12*sin(t*4.)))*1.6;}
 float al=max(o.r,max(o.g,o.b));gl_FragColor=vec4(o*1.15,clamp(al*1.4,0.,.95));}`}));floor.renderOrder=-1;sector.add(floor)}
const m4=new THREE.Matrix4(),qx=new THREE.Quaternion(),v1=new THREE.Vector3(),v2=new THREE.Vector3(),v3=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),FX=new THREE.Vector3(1,0,0);
const pose=(p,dir,s,roll=0)=>{const x=v2.copy(dir).normalize(),z=v3.crossVectors(x,UP).normalize(),y=new THREE.Vector3().crossVectors(z,x);m4.makeBasis(x,y,z);if(roll)m4.multiply(new THREE.Matrix4().makeRotationX(roll));m4.scale(new THREE.Vector3(s,s,s));m4.setPosition(p);return m4};
export const biggest=s=>['sov','reg','lan','ark','path'].find(k=>s[k]);
const SZ={sov:.17,reg:.21,lan:.36,ark:.27,path:.38};
export const fleetPos=(f,o=new THREE.Vector3())=>{const a=M.W(f.at);if(f.to<0){const n=nodes[a.id],an=f.o*1.6+U.uT.value*.16+a.id,r=rad(a)+1.15+f.o*.12;return o.set(a.x+Math.cos(an)*r,lift(a)+.15,a.z+Math.sin(an)*r)}const b=M.W(f.to),k=f.k*f.k*(3-2*f.k);return o.set(a.x+(b.x-a.x)*k,lift(a)+(lift(b)-lift(a))*k+Math.sin(k*PI)*1.6,a.z+(b.z-a.z)*k)};
const known=f=>f.o===0||M.W(f.at).seen||(f.to>=0&&M.W(f.to).seen);
export function drawSector(dt,ui){
  const S=M.S;for(const n of nodes){const w=n.w=S.w[nodes.indexOf(n)];n.m.rotation.y+=dt*.05;setCity(n.m.material,w);n.m.material.uniforms.dim.value=w.seen?1:.12;n.a.visible=!!w.seen;const o=w.seen||w.owner===0?w.owner:-1;uni.nd.value[w.id].set(w.x,w.z,o<0?-1:o,o<0?(w.seen?0:-1):42+w.c*w.size*40)}
  uni.sel.value.set(ui.sel>=0?S.w[ui.sel].x:0,ui.sel>=0?S.w[ui.sel].z:0,ui.sel>=0?1:-1);
  for(const k of KEYS)SB[k].begin();const L=[];
  for(const f of S.fl){if(!known(f))continue;const k=biggest(f.ships);if(!k)continue;fleetPos(f,v1);const c=col(f.o);
    if(f.to>=0){const a=M.W(f.at),b=M.W(f.to);const d=new THREE.Vector3(b.x-a.x,(lift(b)-lift(a))*.6+Math.cos(f.k*PI)*1.4,b.z-a.z);SB[k].mat4(pose(v1,d,SZ[k]*1.35),c,.3,.8);const n=Math.min(4,Math.ceil(M.count(f)/2));for(let i=1;i<n;i++){const s=(i%2?1:-1)*Math.ceil(i/2)*.7,q=v1.clone();const nx=-d.z,nz=d.x,l=Math.hypot(nx,nz)||1;q.x+=nx/l*s-d.x/l*Math.abs(s)*.9;q.z+=nz/l*s-d.z/l*Math.abs(s)*.9;SB.lan.mat4(pose(q,d,.24),c,.3,.8)}
      let P=null;for(let i=0;i<=14;i++){const t=i/14,t2=t*t*(3-2*t),x=a.x+(b.x-a.x)*t2,y=lift(a)+(lift(b)-lift(a))*t2+Math.sin(t2*PI)*1.6,z=a.z+(b.z-a.z)*t2;if(P&&i%2)L.push([P[0],P[1],P[2],x,y,z,c,t>f.k?.75:.2,t>f.k?.75:.2]);P=[x,y,z]}}
    else{const an=f.o*1.6+U.uT.value*.16+f.at;SB[k].mat4(pose(v1,new THREE.Vector3(-Math.sin(an),0,Math.cos(an)),SZ[k]),c,.3,.8)}}
  for(const w of S.w)if(w.seen){L.push([w.x,0,w.z,w.x,lift(w)-rad(w),w.z,col(w.owner),.5,.15]);w.st.forEach((s,i)=>{if(s==='halo')return;const a=i*2.1+U.uT.value*.1+1,r=rad(w)+.55;SB[s].mat4(m4.makeRotationY(-a).scale(new THREE.Vector3(.085,.085,.085)).setPosition(w.x+Math.cos(a)*r,lift(w)-.1+.18*(i%2),w.z+Math.sin(a)*r),col(w.owner),.3,.8)})}
  if(ui.from!==undefined&&ui.from>=0){const a=S.w[ui.from];for(const w of S.w)if(w.id!==a.id&&(ui.sel<0||ui.sel===w.id))L.push([a.x,lift(a),a.z,w.x,lift(w),w.z,COL[0],.10+(ui.sel===w.id?.8:0),.25+(ui.sel===w.id?.8:0)])}
  for(const[a,b]of S.tr){const p=S.w[EMPIRES[a].cap],q=S.w[EMPIRES[b].cap];if(p.seen&&q.seen)for(let i=0;i<3;i++){const k=(U.uT.value*.035+i/3)%1;v1.set(p.x+(q.x-p.x)*k,lift(p)+Math.sin(k*PI)*1.2,p.z+(q.z-p.z)*k);SB.trade.mat4(pose(v1,new THREE.Vector3(q.x-p.x,0,q.z-p.z),.24),[.9,.8,.55],.3,.8)}}
  for(const b of S.ba){const w=S.w[b.w];if(!w.seen)continue;for(let i=0;i<9;i++){const a=rnd()*6.3,r=rad(w)+.5+rnd()*1.2,y=lift(w)+rnd()*1.4-.7,q=rnd()*6.3,r2=rad(w)+.5+rnd()*1.2;if(rnd()<.55)L.push([w.x+Math.cos(a)*r,y,w.z+Math.sin(a)*r,w.x+Math.cos(q)*r2,y+rnd()-.5,w.z+Math.sin(q)*r2,rnd()<.5?col(b.o[0]):col(b.o[1]),2.2,.5])}}
  for(const k of KEYS)SB[k].end();ln.set(L)}

/* ───────── Over one planet: radius 10 ───────── */
export const over=new THREE.Scene();lights(over);
const OB=fleetBatches(over),spikes=new Batch(over,geoOf('spike'),hull,1500),halo=new Batch(over,geoOf('halo'),hull,1),ln2=line(over,260);
const booms=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),60);booms.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(180),3);booms.frustumCulled=false;over.add(booms);
const traffic=new THREE.Points(new THREE.BufferGeometry(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:U.uT,n:{value:0},px:{value:2}},vertexShader:'attribute vec3 a,b;attribute vec3 k;uniform float t,n,px;varying float v;void main(){float q=fract(t*k.x+k.y),h=length(b)-10.;vec3 p=normalize(mix(a,normalize(b),q))*(10.06+(h>1.?h*q*q:0.)+sin(q*3.1416)*k.z);v=k.y<n?1.:0.;v*=smoothstep(0.,.06,q)*smoothstep(1.,.94,q);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=px*(1.+k.z*.3);}',fragmentShader:'varying float v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.78,.48)*v*smoothstep(.5,.1,d)*1.6,1.);}'}));traffic.frustumCulled=false;over.add(traffic);
export const bigSun=star(46,1.6);bigSun.position.copy(sunDir).multiplyScalar(190);over.add(bigSun);
const lift1=new THREE.Mesh(new THREE.CylinderGeometry(.045,.075,1,8),new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,1.15,.55)}));over.add(lift1);
let P=null,Pid=-1;export const spinner=new THREE.Group();over.add(spinner);
const moon=new THREE.Mesh(new THREE.SphereGeometry(1.5,40,28),planetMat({id:21,type:'barren'}));moon.material.uniforms.hub.value=hubs({id:21,type:'barren'});over.add(moon);
const shield=new THREE.Mesh(new THREE.SphereGeometry(10.9,64,40),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:U.uT,c:{value:new THREE.Color()},k:{value:0}},vertexShader:'varying vec3 p,v,m;void main(){p=position/10.9;m=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 p,v,m;uniform float t,k;uniform vec3 c;void main(){float f=pow(1.-abs(dot(m,v)),3.);float w=pow(max(0.,sin(p.y*9.-t*1.4)),20.);gl_FragColor=vec4(c*(f*.55+w*.25)*k,1.);}'}));over.add(shield);
export function openPlanet(w){
  if(Pid===w.id)return;Pid=w.id;spinner.clear();spinner.rotation.set(0,0,0);P=new THREE.Mesh(new THREE.SphereGeometry(10,128,84),planetMat(w));spinner.add(P);const a=new THREE.Mesh(new THREE.SphereGeometry(11.35,64,40),airMat(w));spinner.add(a);
  if(ringed(w)){const r=new THREE.Mesh(new THREE.RingGeometry(1.45,2.2,160,1),ringMat(w));r.scale.setScalar(16);r.rotation.set(1.32,.22,0);r.userData.ring=1;spinner.add(r)}
  moon.visible=w.type!=='gas'&&w.id%3!==1;
  const H=hubs(w),A=[],B=[],K=[];for(let i=0;i<520;i++){const p=H[(i*i)%7].clone().add(new THREE.Vector3().randomDirection().multiplyScalar(.12)).normalize(),up=i%3===0,q=up?new THREE.Vector3().setFromSphericalCoords(15.6,PI/2-.02,i*.9):H[(i*3+1)%7].clone().add(new THREE.Vector3().randomDirection().multiplyScalar(.15)).normalize();A.push(p.x,p.y,p.z);B.push(q.x,q.y,q.z);K.push(.02+rnd()*.035,rnd(),up?0:.25+rnd()*.5)}
  const g=traffic.geometry;g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setAttribute('a',new THREE.Float32BufferAttribute(A,3));g.setAttribute('b',new THREE.Float32BufferAttribute(B,3));g.setAttribute('k',new THREE.Float32BufferAttribute(K,3));
  spikePts=[];for(let i=0;i<9000;i++){const v=new THREE.Vector3().randomDirection();let d=9;for(let j=0;j<7;j++)d=Math.min(d,Math.acos(Math.min(1,Math.max(-1,v.dot(H[j]))))*(j?1+.05*j:.82));if(d<1.5)spikePts.push({v,d:d+rnd()*.16,s:rnd(),l:dry(w,v)})}spikePts.sort((a,b)=>a.d-b.d);lastC=-1}
let spikePts=[],lastC=-1;
export const slotPos=(i,o=new THREE.Vector3())=>{const a=.55+i*1.21+U.uT.value*.012,r=14.4+(i%2)*1.1;return o.set(Math.sin(a)*r,1.1-(i%3)*1.35,Math.cos(a)*r)};
export const BC=new THREE.Vector3(1.5,2.4,18.5),BS=.36;
const beams=[],bms=[];
const SO={sov:.21,reg:.24,lan:.34,ark:.28,path:.32};
export function drawOver(dt,w,watch){
  setCity(P.material,w);P.rotation.y=0;spinner.rotation.y+=watch?0:dt*.012;moon.position.set(Math.sin(U.uT.value*.02+2)*34,6,Math.cos(U.uT.value*.02+2)*34);
  traffic.rotation.y=spinner.rotation.y;traffic.material.uniforms.n.value=w.owner>=0||w.owner===-2?Math.min(1,.12+w.c*1.1):0;
  if(Math.abs(w.c-lastC)>.004||lastC<0){lastC=w.c;spikes.begin();const th=spread(w.c)*.86,n=Math.min(1500,120+w.c*2400);const pool=[];for(const s of spikePts){if(s.d>th)break;pool.push(s)}const stp=Math.max(1,pool.length/n);for(let q=0;q<pool.length&&spikes.n<n;q+=stp){const s=pool[q|0];if(s.d>th)break;if(w.c<.62&&!s.l)continue;m4.makeTranslation(0,0,0);qx.setFromUnitVectors(UP,s.v);const k=(.10+.13*s.s)*(1+.6*Math.max(0,1-s.d*3)),h=(.16+.5*s.s*s.s)*(1+1.9*Math.max(0,1-s.d*3.4))*(.6+w.c*.8);m4.compose(v1.copy(s.v).multiplyScalar(9.97),qx,v2.set(k,h,k));spikes.mat4(m4,col(w.owner),s.s,.7)}spikes.end()}
  spikes.mesh.rotation.y=spinner.rotation.y;
  const cap=M.isCap(w);lift1.visible=w.c>.3&&cap&&w.type!=='gas';if(lift1.visible){const q=hubs(w)[0].clone().applyAxisAngle(UP,spinner.rotation.y);lift1.scale.y=6.5;lift1.position.copy(q).multiplyScalar(13.2);lift1.quaternion.setFromUnitVectors(UP,q)}
  for(const k of KEYS)OB[k].begin();halo.begin();const L=[],c=col(w.owner);
  w.st.forEach((s,i)=>{if(s==='halo'){m4.makeRotationFromEuler(new THREE.Euler(.32,U.uT.value*.01,.1)).scale(v2.set(.385,.385,.385));halo.mat4(m4,c,.3,.8);return}if(watch&&s==='bast')return;slotPos(i,v1);const a=Math.atan2(v1.x,v1.z);m4.makeRotationY(a+(s==='exch'?U.uT.value*.05:0)).scale(v2.set(.3,.3,.3)).setPosition(v1);if(s==='exch'){m4.makeRotationFromEuler(new THREE.Euler(.35,U.uT.value*.06,.15)).scale(v2.set(.3,.3,.3)).setPosition(v1)}OB[s].mat4(m4,c,.2+i*.17,.8)});
  if(watch){for(const u of watch.u){const cl=col(u.o);v1.set(u.x,u.y,u.z).multiplyScalar(BS).add(BC);if(u.k==='bast'){OB.bast.mat4(m4.makeRotationY(b0(u)).scale(v2.set(.3,.3,.3)).setPosition(v1),cl,.4,.8);continue}const d=new THREE.Vector3(u.vx,u.vy*.6,u.vz);if(d.lengthSq()<.01)d.set(u.s?-1:1,0,0);u.fd=u.fd?new THREE.Vector3(u.fd.x,u.fd.y,u.fd.z).lerp(d.normalize(),Math.min(1,dt*2.5)):d.normalize();OB[u.k].mat4(pose(v1,u.fd,SO[u.k]*.85,u.k==='lan'?Math.max(-.7,Math.min(.7,(u.fd.x*u.vz-u.fd.z*u.vx)*.25)):0),cl,.3,.9)}
    for(const e of M.fx)if(e.w===w.id){if(e.k==='shot'){const a=watch.u.find(u=>u.i===e.a),b=watch.u.find(u=>u.i===e.b);if(a&&b)beams.push({a:[a.x,a.y,a.z],b:[b.x+rnd()-.5,b.y+rnd()-.5,b.z+rnd()-.5],c:col(e.o),t:.28,m:.28,big:e.big})}else bms.push({x:e.x,y:e.y,z:e.z,r:e.r,t:0})}}
  else{let i=0;for(const f of M.at(w))for(const k of['sov','reg','ark','lan','path'])for(let n=0;n<(f.ships[k]||0)&&i<64;n++,i++){const own=f.o===w.owner||w.owner<0,row=i%14,lay=i/14|0,a=(own?.12:1.5)-row*.125-lay*.06+U.uT.value*.006,r=13.3+lay*.9+(k==='sov'?1.4:0),y=3.4+lay*.75+(row%2)*.35-row*.16;v1.set(Math.sin(a)*r,y,Math.cos(a)*r);OB[k].mat4(pose(v1,new THREE.Vector3(Math.cos(a),0,-Math.sin(a)),SO[k]),col(f.o),.3,.85)}
    for(const e of M.fx)if(e.w===w.id&&e.k==='boom')bms.push({x:e.x,y:e.y,z:e.z,r:e.r,t:0})}
  for(let i=beams.length;i--;){const b=beams[i];b.t-=dt;if(b.t<=0||!watch){beams.splice(i,1);continue}const k=b.t/b.m*(b.big?5:3),q=x=>[x[0]*BS+BC.x,x[1]*BS+BC.y,x[2]*BS+BC.z],A=q(b.a),B=q(b.b);L.push([...A,...B,b.c,k,k*.7]);if(b.big)for(const d of[.02,-.02])L.push([A[0],A[1]+d,A[2],B[0],B[1]+d,B[2],b.c,k,k*.7])}
  let n=0;for(let i=bms.length;i--;){const b=bms[i];b.t+=dt*1.5;if(b.t>1){bms.splice(i,1);continue}if(n>58)continue;const s=b.r*BS*(.25+1.1*Math.sqrt(b.t)),k=Math.pow(1-b.t,2);for(const[z,c]of[[1,[1.6,.62,.2]],[.55,[4,2.8,1.6]]]){m4.makeScale(s*z,s*z,s*z).setPosition(b.x*BS+BC.x,b.y*BS+BC.y,b.z*BS+BC.z);booms.setMatrixAt(n,m4);booms.instanceColor.setXYZ(n++,c[0]*k,c[1]*k,c[2]*k)}}
  booms.count=n;booms.instanceMatrix.needsUpdate=booms.instanceColor.needsUpdate=true;
  const sh=shield.material.uniforms;sh.k.value+=((w.st.includes('bast')||w.inv>0?.8:0)-sh.k.value)*dt*2;shield.visible=sh.k.value>.02;if(w.inv>0)sh.c.value.set('#ff5a30');else sh.c.value.setRGB(...c);
  if(w.inv>0){const at=hubs(w);for(let i=0;i<7;i++)if(rnd()<.3){const q=at[i].clone().applyAxisAngle(UP,spinner.rotation.y).multiplyScalar(10.05),z=q.clone().normalize().multiplyScalar(13.4);L.push([z.x,z.y,z.z,q.x,q.y,q.z,col(w.by),1.4,2.6])}}
  for(const k of KEYS)OB[k].end();halo.end();ln2.set(L)}
const b0=u=>u.ph+U.uT.value*.1;
/* pictures of each ship and station for the panels */
export function thumbs(R,out){const s=new THREE.Scene();lights(s);s.environment=sector.environment;s.environmentIntensity=.8;s.background=new THREE.Color('#123230');const c=new THREE.PerspectiveCamera(24,1.5,.1,300);R.setPixelRatio(1);R.setSize(216,144,false);
  for(const k of [...KEYS,'halo']){const b=new Batch(s,geoOf(k),hull,1);b.begin();b.mat4(m4.identity(),COL[0],.3,.8);b.end();b.geo.computeBoundingSphere();const r=b.geo.boundingSphere.radius*(k==='halo'?.8:1),o=b.geo.boundingSphere.center,st=['yard','exch','bast','obs','halo'].includes(k);c.position.set(o.x+r*(st?2.6:2.5),o.y+r*(k==='halo'?2.6:1.5),o.z+r*(st?3.6:3.4));c.lookAt(o);R.render(s,c);out[k]=R.domElement.toDataURL('image/png');s.remove(b.mesh)}}
