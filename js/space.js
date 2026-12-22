// The star map and the view over a single planet, including battles.
import * as THREE from 'three';
import {EMPIRES,TYPES,SHIPS,WORLDS,SECTORS} from './data.js';
import * as M from './sim.js';
import {U} from './material.js';
import {hull} from './hull.js';
import {shipGeo,modelOf,MODELS} from './ships.js';
import {NOISE,planetMat,airMat,ringMat,ringed,setCity,hubs,spread,dry,sunDir,bake} from './planet.js';
const PI=Math.PI,rnd=Math.random,COL=EMPIRES.map(e=>{const c=new THREE.Color(e.c);return[c.r,c.g,c.b]}),GREY=[.62,.6,.55];
export const col=o=>o>=0?COL[o]:GREY;
const GEO={},geo=(n,q=1)=>GEO[n+q]??=shipGeo(n,q);
export class Batch{
  constructor(scene,geo,mat,cap=16,sh=false){this.scene=scene;this.geo=geo;this.mat=mat;this.sh=sh;this.n=0;this.make(cap)}
  make(cap){const old=this.mesh;this.cap=cap;const g=this.geo.clone();this.info=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);g.setAttribute('aInfo',this.info);const m=this.mesh=new THREE.InstancedMesh(g,this.mat,cap);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);m.frustumCulled=false;m.castShadow=m.receiveShadow=this.sh;
    if(old){m.instanceMatrix.array.set(old.instanceMatrix.array);this.info.array.set(old.geometry.attributes.aInfo.array);m.instanceColor.array.set(old.instanceColor.array);this.scene.remove(old);old.geometry.dispose();old.dispose()}m.count=0;this.scene.add(m)}
  begin(){this.n=0}
  mat4(M4,c,seed=.3,lit=.6,dep=0,tier=0){if(this.n>=this.cap)this.make(this.cap*2);const i=this.n++;M4.toArray(this.mesh.instanceMatrix.array,i*16);const I=this.info.array;I[i*4]=seed;I[i*4+1]=lit;I[i*4+2]=dep;I[i*4+3]=tier;const C=this.mesh.instanceColor.array;C[i*3]=c[0];C[i*3+1]=c[1];C[i*3+2]=c[2]}
  put(x,y,z,a,sx,sy,seed,lit,dep,tier,c){if(this.n>=this.cap)this.make(this.cap*2);const i=this.n++,m=this.mesh.instanceMatrix.array,o=i*16,q=Math.cos(a)*sx,s=Math.sin(a)*sx;m[o]=q;m[o+1]=0;m[o+2]=-s;m[o+3]=0;m[o+4]=0;m[o+5]=sy;m[o+6]=0;m[o+7]=0;m[o+8]=s;m[o+9]=0;m[o+10]=q;m[o+11]=0;m[o+12]=x;m[o+13]=y;m[o+14]=z;m[o+15]=1;const I=this.info.array;I[i*4]=seed;I[i*4+1]=lit;I[i*4+2]=dep;I[i*4+3]=tier;const C=this.mesh.instanceColor.array;C[i*3]=c[0];C[i*3+1]=c[1];C[i*3+2]=c[2]}
  end(){const m=this.mesh;m.count=this.n;m.visible=this.n>0;m.instanceMatrix.needsUpdate=this.info.needsUpdate=m.instanceColor.needsUpdate=true}
}
const KEYS=MODELS.filter(k=>k!=='halo'&&k!=='spike');
/* engine plumes: soft cones of light behind every nozzle */
const plumeMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:U.uT},vertexShader:'varying float k,q;varying vec3 c,n,v;void main(){k=-position.x;c=instanceColor;vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);v=normalize(-m.xyz);q=instanceMatrix[3].x;gl_Position=projectionMatrix*m;}',fragmentShader:'varying float k,q;varying vec3 c,n,v;uniform float t;void main(){float z=clamp(1.-k,0.,1.);float f=pow(clamp(abs(dot(normalize(n+1e-5),normalize(v))),0.,1.),1.6)*pow(z,1.7)*(.85+.15*sin(t*31.+q*50.));gl_FragColor=vec4((c*c*1.3+vec3(.5,.42,.32)*pow(z,5.))*f*1.5,1.);}'});
const plumeGeo=(()=>{const g=new THREE.CylinderGeometry(.10,1,1,18,1,true);g.translate(0,-.5,0);g.rotateZ(-PI/2);g.scale(1,1,1);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,-Math.abs(p.getX(i)));for(let i=0;i<p.count;i++){const x=p.getX(i),r=x<-.5?.12:1,l=Math.hypot(p.getY(i),p.getZ(i))||1;p.setY(i,p.getY(i)/l*r);p.setZ(i,p.getZ(i)/l*r)}g.computeVertexNormals();return g})();
class Fleet{constructor(sc,q=1){this.q=q;this.b=Object.fromEntries(KEYS.map(k=>[k,null]));this.sc=sc;this.pm=new THREE.InstancedMesh(plumeGeo,plumeMat,420);this.pm.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(1260),3);this.pm.frustumCulled=false;sc.add(this.pm);this.n=0}
  begin(){for(const k in this.b)this.b[k]?.begin();this.n=0}
  /* draw a ship. m is its placement, o its owner, burn how hard the engines run */
  add(k,m,o,c=col(o),burn=1,seed=.3){const n=modelOf(k,o),q=this.low&&k!=='bast'&&k!=='jump'?(k==='sov'||k==='mer'?(this.low>1?.34:.5):this.low>1?.25:.34):k==='aero'?.45:this.q,b=this.b[n+(q===this.q?'':'~'+q)]??=new Batch(this.sc,geo(n,q),hull,8);b.mat4(m,c,seed,1);if(burn>0)for(const[x,y,z,r]of geo(n,this.q).userData.jets){if(this.n>=420)break;jm.makeScale(r*(5+7*burn),r*.80,r*.80).setPosition(x,y,z).premultiply(m);this.pm.setMatrixAt(this.n,jm);this.pm.instanceColor.setXYZ(this.n++,c[0],c[1],c[2])}}
  end(){for(const k in this.b)this.b[k]?.end();this.pm.count=this.n;this.pm.visible=this.n>0;this.pm.instanceMatrix.needsUpdate=this.pm.instanceColor.needsUpdate=true}}
const jm=new THREE.Matrix4();
/* shared night sky, drawn once into a cube */
export let skyTex=null;
export function makeSky(R){
  const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(50,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:NOISE+`varying vec3 d;void main(){vec3 n=normalize(d);float a=fb(n*2.1+3.),b=fb(n*3.3+vec3(a*2.2,9.,a)),band=exp(-pow(abs(dot(n,normalize(vec3(.35,.86,-.36)))+(b-.5)*.5)*3.1,2.));
   vec3 c=mix(vec3(.0035,.0085,.016),vec3(.004,.017,.024),smoothstep(-.6,.8,n.y));c+=vec3(.010,.050,.062)*smoothstep(.42,.85,b)*(.18+.9*band);c+=vec3(.17,.082,.040)*pow(band,2.4)*smoothstep(.40,.72,a)*.75;c+=vec3(.05,.022,.055)*smoothstep(.56,.86,fb(n*2.7+20.))*(1.-band)*.45;c*=1.-.82*smoothstep(.47,.62,fb(n*5.2+40.))*band;
   for(int i=0;i<3;i++){float k=float(i),sc=95.+k*95.;vec3 g=n*sc,id=floor(g);float r=h(id+k*17.),mg=pow(h(id+9.),6.);c+=mix(vec3(1.,.84,.66),vec3(.74,.90,1.),h(id+5.))*step(.9966-band*.006,r)*smoothstep(.30,.03,length(fract(g)-.5))*(.35+2.2*mg)*(1.3-k*.3);}
   gl_FragColor=vec4(c,1.);}`})));
  const rt=new THREE.WebGLCubeRenderTarget(1024,{type:THREE.HalfFloatType}),cc=new THREE.CubeCamera(.1,100,rt);cc.update(R,s);skyTex=rt.texture;return skyTex}
const lights=sc=>{const l=new THREE.DirectionalLight(0xfff0d8,2.7);l.position.copy(sunDir).multiplyScalar(50);const b=new THREE.DirectionalLight(0x7fd0e0,.55);b.position.set(-40,8,-30);sc.add(l,b,new THREE.HemisphereLight(0x8fc3c4,0x2a1c14,.32))};
const line=(sc,n)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*6),3));const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));l.frustumCulled=false;sc.add(l);l.set=(a)=>{const P=g.attributes.position,C=g.attributes.color;let i=0;for(const[x,y,z,X,Y,Z,c,k,k2]of a){if(i>=n*2)break;P.setXYZ(i,x,y,z);C.setXYZ(i++,c[0]*k,c[1]*k,c[2]*k);P.setXYZ(i,X,Y,Z);C.setXYZ(i++,c[0]*k2,c[1]*k2,c[2]*k2)}g.setDrawRange(0,i);P.needsUpdate=C.needsUpdate=true};return l};
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);const disc=(r,a)=>{const q=g.createRadialGradient(0,0,0,0,0,r);for(const[p,v]of a)q.addColorStop(p,v);g.fillStyle=q;g.fillRect(-128,-128,256,256)};disc(126,[[0,'rgba(255,214,150,.42)'],[.16,'rgba(255,190,110,.13)'],[.5,'rgba(255,170,90,.03)'],[1,'rgba(255,160,80,0)']]);g.globalCompositeOperation='lighter';
  for(let i=0;i<16;i++){const L=i%4===0?122:i%2===0?74:44,w=i%4===0?3.4:2.2,q=g.createLinearGradient(0,0,L,0);q.addColorStop(0,'rgba(255,236,204,.85)');q.addColorStop(1,'rgba(255,190,110,0)');g.save();g.rotate(i*PI/8);g.fillStyle=q;g.beginPath();g.moveTo(8,-w);g.lineTo(L,0);g.lineTo(8,w);g.fill();g.restore()}disc(26,[[0,'#fff'],[.55,'#fff6e4'],[.8,'rgba(255,226,170,.5)'],[1,'rgba(255,200,120,0)']]);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
const star=(s,k=1)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,color:new THREE.Color(k,k*.86,k*.66)}));m.scale.setScalar(s);return m};

/* ───────── The star map ───────── */
const NW=WORLDS.length,NE=EMPIRES.length;
export const sector=new THREE.Scene();lights(sector);
const nodes=[],SB=new Fleet(sector,.34),ln=line(sector,900);export let floor;
export const rad=w=>(w.type==='gas'?1.5:1.25)*Math.sqrt(w.size);
export const lift=w=>1.7+((w.id*37)%7)*.22;
const uni={nd:{value:[]},cs:{value:EMPIRES.map(e=>new THREE.Color(e.c))},t:U.uT,nn:{value:0},sel:{value:new THREE.Vector3(0,0,-1)}};
function addNode(w){const o=w.id>=19,g=new THREE.Group(),m=new THREE.Mesh(new THREE.SphereGeometry(rad(w),o?44:56,o?28:36),planetMat(w,bake(w,w.id>=52?112:o?144:192)));g.position.set(w.x,lift(w),w.z);g.add(m);const a=new THREE.Mesh(new THREE.SphereGeometry(rad(w)*1.14,28,18),airMat(w));g.add(a);if(ringed(w)){const r=new THREE.Mesh(new THREE.RingGeometry(1.45,2.2,72,1),ringMat(w));r.scale.setScalar(rad(w));r.rotation.set(1.25,.3,0);g.add(r);m.material.uniforms.ring.value=1;m.material.uniforms.rn.value.set(0,0,1).applyEuler(r.rotation)}
    const s=star(3.4,1.5);s.position.copy(sunDir).multiplyScalar(4.4);s.position.y+=.3;g.add(s);sector.add(g);nodes.push({g,m,a,w,st:s,hi:m.geometry,lo:new THREE.SphereGeometry(rad(w),22,14)});}
export function makeSector(){
  for(let i=0;i<NW;i++)uni.nd.value.push(new THREE.Vector4());
  for(const w of M.S.w)addNode(w);
  const VS='varying vec2 u;varying vec2 w;void main(){u=uv;w=(uv-.5)*vec2(420.,-420.);gl_Position=vec4(position.xy,0.,1.);}';
  terr={rt:new THREE.WebGLRenderTarget(2048,2048,{type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}),s:new THREE.Scene(),c:new THREE.OrthographicCamera(-1,1,1,-1,0,1),k:''};
  terr.s.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:uni,depthTest:false,depthWrite:false,blending:THREE.NoBlending,toneMapped:false,vertexShader:VS,fragmentShader:`varying vec2 w;uniform vec4 nd[${NW}];uniform int nn;uniform vec3 cs[${NE}];
void main(){vec2 p=w;float I[${NE}];vec2 G[${NE}];for(int i=0;i<${NE};i++){I[i]=0.;G[i]=vec2(0.);}for(int i=0;i<${NW};i++){if(i>=nn)break;vec2 q=p-nd[i].xy;float d=dot(q,q)+7.,v=nd[i].w/d;vec2 g=-2.*q*v/d;int o=int(nd[i].z+.5);for(int k=0;k<${NE};k++)if(k==o){I[k]+=v;G[k]+=g;}}
 int A=0;for(int k=1;k<${NE};k++)if(I[k]>I[A])A=k;float a=I[A],e=(a-1.)/max(length(G[A]),1e-3);for(int k=0;k<${NE};k++)if(k!=A)e=min(e,(a-I[k])/max(length(G[A]-G[k]),1e-3));vec3 c=vec3(0.);for(int k=0;k<${NE};k++)if(k==A)c=cs[k];
 gl_FragColor=vec4(c,clamp(e,-9.,9.));}`})));
  floor=new THREE.Mesh(new THREE.PlaneGeometry(620,620).rotateX(-PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...uni,T:{value:terr.rt.texture}},vertexShader:'varying vec2 w;void main(){w=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 w;uniform sampler2D T;uniform vec3 sel;uniform float t;void main(){vec4 tt=texture2D(T,clamp(vec2(w.x/420.+.5,.5-w.y/420.),0.,1.));float e=tt.a,s=max(.07,fwidth(e)*.8),L=smoothstep(.13+s,.13-s,abs(e-.16))*min(1.,.20/s+.25),L2=smoothstep(.045+s,.045-s,abs(e-.62))*.55*min(1.,.1/s),f=smoothstep(-s,s,e),tw=fwidth((w.x+w.y)*.5),tick=mix(smoothstep(.09,.03,abs(fract((w.x+w.y)*.5)-.5)),.12,smoothstep(.12,.4,tw))*smoothstep(3.4,.62,e)*step(.62,e);
    vec3 o=tt.rgb*max(max(L,L2)*.95,f*(.030+.10*tick+.10*smoothstep(3.,0.,e)))*step(max(abs(w.x),abs(w.y)),209.);vec2 q=w-vec2(-6.,4.);float R=length(q),x=fwidth(R/12.),A=atan(q.y,q.x+1e-4)*5.7296,af=fwidth(A);float fd=1.-smoothstep(150.,300.,R);
    o+=vec3(.30,.52,.50)*.085*smoothstep(x*1.5,0.,abs(fract(R/12.+.5)-.5))*fd;if(af<.5)o+=vec3(.30,.52,.50)*.04*smoothstep(af*1.5,0.,abs(fract(A)-.5))*smoothstep(6.,20.,R)*fd;
    if(sel.z>0.){vec2 s=w-sel.xy;float d=length(s),an=atan(s.y,s.x+1e-4)+t*.25;float tk=smoothstep(.06,.02,abs(fract(an*3.8197)-.5)*d*.26);o+=vec3(1.,.80,.50)*(smoothstep(.055,.015,abs(d-3.3))*1.3+smoothstep(.03,.008,abs(d-3.62))*.6+tk*step(3.62,d)*step(d,3.62+(fract(an*.95493)<.125?.65:.3))*.9);}
    gl_FragColor=vec4(o,1.);}`}));floor.renderOrder=-1;sector.add(floor);
  /* an engraved brass ring under each world, one mesh for all */
  rings=new THREE.InstancedMesh(new THREE.RingGeometry(2.22,2.3,96).rotateX(-PI/2),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),NW*2);rings.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NW*6),3);rings.frustumCulled=false;sector.add(rings)}
let terr=null,rings=null;
export function territory(R){const S=M.S,k=S.w.map(w=>w.owner+(w.seen?'s':'')+Math.round(w.c*(w.owner<0?0:16))).join();if(k===terr.k)return;terr.k=k;let i=0,n=0;for(const w of S.w){const o=w.seen||w.owner===0?w.owner:-1;if(o>=0)uni.nd.value[n++].set(w.x,w.z,o,42+w.c*w.size*40);const c=col(w.seen?w.owner:-1),d=w.seen?.62:.18;for(const s of[1,1.34]){m4.makeScale(s,1,s).setPosition(w.x,.02,w.z);rings.setMatrixAt(i,m4);rings.instanceColor.setXYZ(i++,c[0]*d/s/s,c[1]*d/s/s,c[2]*d/s/s)}}uni.nn.value=n;rings.count=i;rings.instanceMatrix.needsUpdate=rings.instanceColor.needsUpdate=true;R.setRenderTarget(terr.rt);R.render(terr.s,terr.c);R.setRenderTarget(null)}
const m4=new THREE.Matrix4(),qx=new THREE.Quaternion(),v1=new THREE.Vector3(),v2=new THREE.Vector3(),v3=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),FX=new THREE.Vector3(1,0,0);
const pose=(p,dir,s,roll=0)=>{const x=v2.copy(dir).normalize(),z=v3.crossVectors(x,UP).normalize(),y=new THREE.Vector3().crossVectors(z,x);m4.makeBasis(x,y,z);if(roll)m4.multiply(new THREE.Matrix4().makeRotationX(roll));m4.scale(new THREE.Vector3(s,s,s));m4.setPosition(p);return m4};
export const biggest=s=>['mer','sov','halb','reg','lan','ark','path'].find(k=>s[k]);
const SZ={mer:.105,halb:.18,sov:.13,reg:.19,lan:.34,ark:.24,path:.34};
export const fleetPos=(f,o=new THREE.Vector3())=>{const a=M.W(f.at);if(f.to<0){const n=nodes[a.id],an=f.o*1.6+U.uT.value*.16+a.id,r=rad(a)+1.15+f.o*.12;return o.set(a.x+Math.cos(an)*r,lift(a)+.15,a.z+Math.sin(an)*r)}const g=M.leg(f),A=M.W(g.a),b=M.W(g.b),k=g.k*g.k*(3-2*g.k);return o.set(A.x+(b.x-A.x)*k,lift(A)+(lift(b)-lift(A))*k+Math.sin(k*PI)*(g.hop?.4:1.6),A.z+(b.z-A.z)*k)};
const known=f=>f.o===0||M.W(f.at).seen||(f.to>=0&&M.W(f.to).seen);
/* faint points of light where a sector is still closed */
let hz=null;function haze(){hz??=WORLDS.map((w,i)=>{if(i<19)return null;const q=star(1.5,.42);q.position.set(w[2],2.2,w[3]);sector.add(q);return q});for(let i=19;i<NW;i++)hz[i].visible=i>=M.S.w.length}
export function drawSector(dt,ui){
  const S=M.S;if(nodes.length<S.w.length)addNode(S.w[nodes.length]);haze();
  for(let i=0;i<nodes.length;i++){const n=nodes[i],w=S.w[i];n.g.visible=!!w;if(!w)continue;n.w=w;{const f=ui.far;if(n.f!==f){n.f=f;n.m.geometry=f?n.lo:n.hi;n.st.visible=!f}}n.m.rotation.y+=dt*.05;setCity(n.m.material,w,n.m);n.m.material.uniforms.dim.value=w.seen?1:.12;n.a.visible=!!w.seen&&!ui.far;}
  uni.sel.value.set(ui.sel>=0?S.w[ui.sel].x:0,ui.sel>=0?S.w[ui.sel].z:0,ui.sel>=0?1:-1);
  SB.begin();const L=[];
  for(const f of S.fl){if(!known(f))continue;const k=biggest(f.ships);if(!k)continue;fleetPos(f,v1);const c=col(f.o);
    if(f.to>=0){const G=M.leg(f),a=M.W(G.a),b=M.W(G.b);const d=new THREE.Vector3(b.x-a.x,(lift(b)-lift(a))*.6+Math.cos(G.k*PI)*1.4,b.z-a.z);SB.add(k,pose(v1,d,SZ[k]*1.35),f.o,c,1.5);const n=Math.min(4,Math.ceil(M.count(f)/2));for(let i=1;i<n;i++){const s=(i%2?1:-1)*Math.ceil(i/2)*.7,q=v1.clone();const nx=-d.z,nz=d.x,l=Math.hypot(nx,nz)||1;q.x+=nx/l*s-d.x/l*Math.abs(s)*.9;q.z+=nz/l*s-d.z/l*Math.abs(s)*.9;SB.add('lan',pose(q,d,.22),f.o,c,1.3)}
      if(G.hop){const q=v1.clone(),l=d.clone().normalize();for(let i=0;i<5;i++)L.push([q.x,q.y+(i-2)*.05,q.z,q.x-l.x*(5+i*3),q.y+(i-2)*.05,q.z-l.z*(5+i*3),[.75,.95,1],1.6-i*.25,0])}
      let past=1;for(const[p,q,,hop]of f.legs||[[f.at,f.to]]){const A=M.W(p),Z=M.W(q),now=p===G.a&&q===G.b,n=hop?1:14;let P=null;if(now)past=0;for(let i=0;i<=n;i++){const t=i/n,t2=t*t*(3-2*t),x=A.x+(Z.x-A.x)*t2,y=lift(A)+(lift(Z)-lift(A))*t2+(hop?0:Math.sin(t2*PI)*1.6),z=A.z+(Z.z-A.z)*t2,k=now?t>G.k?.75:.2:past?.2:.75;if(P&&(i%2||hop))L.push([P[0],P[1],P[2],x,y,z,hop?[.6,.85,1]:c,k,k]);P=[x,y,z]}}}
    else{const an=f.o*1.6+U.uT.value*.16+f.at;SB.add(k,pose(v1,new THREE.Vector3(-Math.sin(an),0,Math.cos(an)),SZ[k]),f.o,c,.12)}}
  for(const w of S.w)if(w.seen){L.push([w.x,0,w.z,w.x,lift(w)-rad(w),w.z,col(w.owner),.5,.15]);w.st.forEach((s,i)=>{if(s==='halo')return;const a=i*2.1+U.uT.value*.1+1,r=rad(w)+.55;SB.add(s,m4.makeRotationY(-a).scale(new THREE.Vector3(.075,.075,.075)).setPosition(w.x+Math.cos(a)*r,lift(w)-.1+.18*(i%2),w.z+Math.sin(a)*r),w.owner,col(w.owner),0)})}
  if(ui.from!==undefined&&ui.from>=0){const a=S.w[ui.from];for(const w of S.w)if(w.id!==a.id&&(ui.sel<0||ui.sel===w.id))L.push([a.x,lift(a),a.z,w.x,lift(w),w.z,COL[0],.10+(ui.sel===w.id?.8:0),.25+(ui.sel===w.id?.8:0)])}
  {const g=M.gates(),h=g[0];for(const w of g){if(w!==h){const k=.10+.05*Math.sin(U.uT.value*1.5);L.push([h.x,lift(h),h.z,w.x,lift(w),w.z,[.55,.82,1],k,k])}}}
  for(const[a,b]of S.tr){const p=S.w[M.capOf(a)],q=S.w[M.capOf(b)];if(p?.seen&&q?.seen)for(let i=0;i<3;i++){const k=(U.uT.value*.035+i/3)%1;v1.set(p.x+(q.x-p.x)*k,lift(p)+Math.sin(k*PI)*1.2,p.z+(q.z-p.z)*k);SB.add('trade',pose(v1,new THREE.Vector3(q.x-p.x,0,q.z-p.z),.22),0,[.9,.8,.55],.8)}}
  for(const b of S.ba){const w=S.w[b.w];if(!w.seen)continue;for(let i=0;i<9;i++){const a=rnd()*6.3,r=rad(w)+.5+rnd()*1.2,y=lift(w)+rnd()*1.4-.7,q=rnd()*6.3,r2=rad(w)+.5+rnd()*1.2;if(rnd()<.55)L.push([w.x+Math.cos(a)*r,y,w.z+Math.sin(a)*r,w.x+Math.cos(q)*r2,y+rnd()-.5,w.z+Math.sin(q)*r2,rnd()<.5?col(b.o[0]):col(b.o[1]),2.2,.5])}}
  SB.end();ln.set(L)}

/* ───────── Over one planet: radius 10 ───────── */
export const over=new THREE.Scene();lights(over);
const OB=new Fleet(over),spikes=new Batch(over,geo('spike'),hull,1500),halo=new Batch(over,geo('halo'),hull,1),ln2=line(over,260);
const booms=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),60);booms.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(180),3);booms.frustumCulled=false;over.add(booms);
const traffic=new THREE.Points(new THREE.BufferGeometry(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:U.uT,n:{value:0},px:{value:2}},vertexShader:'attribute vec3 a,b;attribute vec3 k;uniform float t,n,px;varying float v;void main(){float q=fract(t*k.x+k.y),h=length(b)-10.;vec3 p=normalize(mix(a,normalize(b),q))*(10.06+(h>1.?h*q*q:0.)+sin(q*3.1416)*k.z);v=k.y<n?1.:0.;v*=smoothstep(0.,.06,q)*smoothstep(1.,.94,q);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=px*(1.+k.z*.3);}',fragmentShader:'varying float v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.78,.48)*v*smoothstep(.5,.1,d)*1.6,1.);}'}));traffic.frustumCulled=false;over.add(traffic);
export const bigSun=star(74,1.7);bigSun.position.copy(sunDir).multiplyScalar(190);over.add(bigSun);
const lift1=new THREE.Mesh(new THREE.CylinderGeometry(.045,.075,1,8),new THREE.MeshBasicMaterial({color:new THREE.Color(1.7,1.15,.55)}));over.add(lift1);
let P=null,Pid=-1;export const spinner=new THREE.Group();over.add(spinner);
let moon=null,big=null;export function makeOver(){moon=new THREE.Mesh(new THREE.SphereGeometry(1.5,48,32),planetMat({id:21,type:'barren'},bake({id:21,type:'barren'},256)));over.add(moon)}
const shield=new THREE.Mesh(new THREE.SphereGeometry(10.9,64,40),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:U.uT,c:{value:new THREE.Color()},k:{value:0}},vertexShader:'varying vec3 p,v,m;void main(){p=position/10.9;m=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 p,v,m;uniform float t,k;uniform vec3 c;void main(){float f=pow(1.-abs(dot(m,v)),3.);float w=pow(max(0.,sin(p.y*9.-t*1.4)),20.);gl_FragColor=vec4(c*(f*.55+w*.25)*k,1.);}'}));over.add(shield);
export function openPlanet(w){
  if(Pid===w.id)return;Pid=w.id;spinner.clear();spinner.rotation.set(0,0,0);big=bake(w,innerWidth<900?512:768,big);P=new THREE.Mesh(new THREE.SphereGeometry(10,128,84),planetMat(w,big,1));spinner.add(P);const a=new THREE.Mesh(new THREE.SphereGeometry(11.35,64,40),airMat(w));spinner.add(a);
  if(ringed(w)){const r=new THREE.Mesh(new THREE.RingGeometry(1.45,2.2,160,1),ringMat(w));r.scale.setScalar(10*1.06);r.rotation.set(1.32,.22,0);P.material.uniforms.ring.value=1;P.material.uniforms.rn.value.set(0,0,1).applyEuler(r.rotation);r.userData.ring=1;spinner.add(r)}
  moon.visible=w.type!=='gas'&&w.id%3!==1;
  const H=hubs(w),A=[],B=[],K=[];for(let i=0;i<520;i++){const p=H[(i*i)%7].clone().add(new THREE.Vector3().randomDirection().multiplyScalar(.12)).normalize(),up=i%3===0,q=up?new THREE.Vector3().setFromSphericalCoords(15.6,PI/2-.02,i*.9):H[(i*3+1)%7].clone().add(new THREE.Vector3().randomDirection().multiplyScalar(.15)).normalize();A.push(p.x,p.y,p.z);B.push(q.x,q.y,q.z);K.push(.02+rnd()*.035,rnd(),up?0:.25+rnd()*.5)}
  const g=traffic.geometry;g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setAttribute('a',new THREE.Float32BufferAttribute(A,3));g.setAttribute('b',new THREE.Float32BufferAttribute(B,3));g.setAttribute('k',new THREE.Float32BufferAttribute(K,3));
  spikePts=[];for(let i=0;i<(w.type==='gas'?0:5200);i++){const v=new THREE.Vector3().randomDirection();let d=9;for(let j=0;j<7;j++)d=Math.min(d,Math.acos(Math.min(1,Math.max(-1,v.dot(H[j]))))*(j?1+.05*j:.82));if(d<1.5)spikePts.push({v,d:d+rnd()*.16,s:rnd(),l:dry(w,v)})}spikePts.sort((a,b)=>a.d-b.d);lastC=-1}
let spikePts=[],lastC=-1;
/* where the floating cities of a gas giant ride, richest near its seven hubs */
const AERO={};const aeros=w=>AERO[w.id]??=Array.from({length:34},(_,i)=>{const r=n=>{const s=Math.sin(i*91.7+w.id*13.1+n*47.3)*43758.5;return s-Math.floor(s)},H=hubs(w)[(i*3)%7],v=H.clone().add(new THREE.Vector3(r(1)-.5,(r(2)-.5)*.7,r(3)-.5).multiplyScalar(i<7?.10:.95)).normalize();return{v,s:(i<7?.29:.17+.10*r(4))*(i?1:1.35),h:10.42+r(5)*.35,a:r(6)*6.28}});
export const slotPos=(i,o=new THREE.Vector3())=>{const a=.55+i*1.21+U.uT.value*.012,r=14.4+(i%2)*1.1;return o.set(Math.sin(a)*r,1.1-(i%3)*1.35,Math.cos(a)*r)};
export const BC=new THREE.Vector3(1.5,2.4,18.5),BS=.36;
const beams=[],bms=[];
const SO={mer:.155,halb:.21,sov:.17,reg:.21,lan:.30,ark:.25,path:.28};
export function drawOver(dt,w,watch){
  setCity(P.material,w,P);P.rotation.y=0;spinner.rotation.y+=watch?0:dt*.012;moon.position.set(Math.sin(U.uT.value*.02+2)*34,6,Math.cos(U.uT.value*.02+2)*34);
  traffic.rotation.y=spinner.rotation.y;traffic.material.uniforms.n.value=w.owner>=0||w.owner===-2?Math.min(1,.12+w.c*1.1):0;
  if(Math.abs(w.c-lastC)>.004||lastC<0){lastC=w.c;spikes.begin();const th=spread(w.c)*.86,n=Math.min(1500,120+w.c*2400);const pool=[];for(const s of spikePts){if(s.d>th)break;pool.push(s)}const stp=Math.max(1,pool.length/n);for(let q=0;q<pool.length&&spikes.n<n;q+=stp){const s=pool[q|0];if(s.d>th)break;if(w.c<.62&&!s.l)continue;m4.makeTranslation(0,0,0);qx.setFromUnitVectors(UP,s.v);const k=(.10+.12*s.s)*(1+.7*Math.max(0,1-s.d*3)),h=(.12+.40*s.s*s.s)*(1+1.8*Math.max(0,1-s.d*3.4))*(.6+w.c*.8);m4.compose(v1.copy(s.v).multiplyScalar(9.97),qx,v2.set(k,h,k));spikes.mat4(m4,col(w.owner),s.s,.7)}spikes.end()}
  const hl=w.st.includes('halo');for(const c of spinner.children)if(c.userData.ring)c.visible=!hl;P.material.uniforms.ring.value=ringed(w)&&!hl?1:0;
  spikes.mesh.rotation.y=spinner.rotation.y;
  const cap=M.isCap(w);lift1.visible=w.c>.3&&cap&&w.type!=='gas';if(lift1.visible){const q=hubs(w)[0].clone().applyAxisAngle(UP,spinner.rotation.y);lift1.scale.y=6.5;lift1.position.copy(q).multiplyScalar(13.2);lift1.quaternion.setFromUnitVectors(UP,q)}
  {const n=watch?watch.u.length:M.at(w).reduce((a,f)=>a+M.count(f),0);OB.low=n>40?2:n>11?1:0}OB.begin();halo.begin();const L=[],c=col(w.owner);
  w.st.forEach((s,i)=>{if(s==='halo'){m4.makeRotationFromEuler(new THREE.Euler(.32,U.uT.value*.01,.1)).scale(v2.set(.385,.385,.385));halo.mat4(m4,c,.3,.8);return}if(watch&&s==='bast')return;slotPos(i,v1);const a=Math.atan2(v1.x,v1.z);m4.makeRotationY(a+(s==='exch'?U.uT.value*.05:0)).scale(v2.set(.3,.3,.3)).setPosition(v1);if(s==='exch'){m4.makeRotationFromEuler(new THREE.Euler(.35,U.uT.value*.06,.15)).scale(v2.set(.3,.3,.3)).setPosition(v1)}OB.add(s,m4,w.owner,c,0,.2+i*.17)});
  if(w.type==='gas'&&w.c>0){const n=Math.min(34,Math.round(1+w.c*(M.isCap(w)?52:42)));for(const q of aeros(w).slice(0,n)){v1.copy(q.v).applyAxisAngle(UP,spinner.rotation.y);qx.setFromUnitVectors(UP,v1).multiply(new THREE.Quaternion().setFromAxisAngle(UP,q.a+U.uT.value*.01));v1.multiplyScalar(q.h+Math.sin(U.uT.value*.3+q.a)*.02);OB.add('aero',m4.compose(v1,qx,v2.set(q.s,q.s,q.s)),w.owner<0?0:w.owner,c,0,q.a/6.3)}}
  if(watch){for(const u of watch.u){const cl=col(u.o);v1.set(u.x,u.y,u.z).multiplyScalar(BS).add(BC);if(u.k==='bast'){OB.add('bast',m4.makeRotationY(b0(u)).scale(v2.set(.3,.3,.3)).setPosition(v1),u.o,cl,0,.4);continue}if(u.k==='gun'){OB.add('bast',m4.makeRotationY(b0(u)*2).scale(v2.set(.11,.11,.11)).setPosition(v1),u.o,cl,0,.4);continue}const d=new THREE.Vector3(u.vx,u.vy*.6,u.vz);if(d.lengthSq()<.01)d.set(u.s?-1:1,0,0);u.fd=u.fd?new THREE.Vector3(u.fd.x,u.fd.y,u.fd.z).lerp(d.normalize(),Math.min(1,dt*2.5)):d.normalize();OB.add(u.k,pose(v1,u.fd,SO[u.k]*.85,u.k==='lan'?Math.max(-.7,Math.min(.7,(u.fd.x*u.vz-u.fd.z*u.vx)*.25)):0),u.o,cl,1.2)}
    for(const e of M.fx)if(e.w===w.id){if(e.k==='shot'){const a=watch.u.find(u=>u.i===e.a),b=watch.u.find(u=>u.i===e.b);if(a&&b)beams.push({a:[a.x,a.y,a.z],b:[b.x+rnd()-.5,b.y+rnd()-.5,b.z+rnd()-.5],c:col(e.o),t:.28,m:.28,big:e.big})}else bms.push({x:e.x,y:e.y,z:e.z,r:e.r,t:0})}}
  else{let i=0;for(const f of M.at(w))for(const k of['mer','sov','halb','reg','ark','lan','path'])for(let n=0;n<(f.ships[k]||0)&&i<64;n++,i++){const own=f.o===w.owner||w.owner<0,row=i%14,lay=i/14|0,a=(own?.12:1.5)-row*.125-lay*.06+U.uT.value*.006,r=13.3+lay*.9+(k==='mer'?2.4:k==='sov'?1.4:0),y=3.4+lay*.75+(row%2)*.35-row*.16;v1.set(Math.sin(a)*r,y,Math.cos(a)*r);OB.add(k,pose(v1,new THREE.Vector3(Math.cos(a),0,-Math.sin(a)),SO[k]),f.o,col(f.o),.22)}
    for(const e of M.fx)if(e.w===w.id&&e.k==='boom')bms.push({x:e.x,y:e.y,z:e.z,r:e.r,t:0})}
  for(let i=beams.length;i--;){const b=beams[i];b.t-=dt;if(b.t<=0||!watch){beams.splice(i,1);continue}const k=b.t/b.m*(b.big?5:3),q=x=>[x[0]*BS+BC.x,x[1]*BS+BC.y,x[2]*BS+BC.z],A=q(b.a),B=q(b.b);L.push([...A,...B,b.c,k,k*.7]);if(b.big)for(const d of[.02,-.02])L.push([A[0],A[1]+d,A[2],B[0],B[1]+d,B[2],b.c,k,k*.7])}
  let n=0;for(let i=bms.length;i--;){const b=bms[i];b.t+=dt*1.5;if(b.t>1){bms.splice(i,1);continue}if(n>58)continue;const s=b.r*BS*(.25+1.1*Math.sqrt(b.t)),k=Math.pow(1-b.t,2);for(const[z,c]of[[1,[1.6,.62,.2]],[.55,[4,2.8,1.6]]]){m4.makeScale(s*z,s*z,s*z).setPosition(b.x*BS+BC.x,b.y*BS+BC.y,b.z*BS+BC.z);booms.setMatrixAt(n,m4);booms.instanceColor.setXYZ(n++,c[0]*k,c[1]*k,c[2]*k)}}
  booms.count=n;booms.instanceMatrix.needsUpdate=booms.instanceColor.needsUpdate=true;
  const sh=shield.material.uniforms;sh.k.value+=((w.st.includes('bast')||w.inv>0?.8:0)-sh.k.value)*dt*2;shield.visible=sh.k.value>.02;if(w.inv>0)sh.c.value.set('#ff5a30');else sh.c.value.setRGB(...c);
  if(w.inv>0){const at=hubs(w);for(let i=0;i<7;i++)if(rnd()<.3){const q=at[i].clone().applyAxisAngle(UP,spinner.rotation.y).multiplyScalar(10.05),z=q.clone().normalize().multiplyScalar(13.4);L.push([z.x,z.y,z.z,q.x,q.y,q.z,col(w.by),1.4,2.6])}}
  OB.end();halo.end();ln2.set(L)}
const b0=u=>u.ph+U.uT.value*.1;
/* pictures of each ship and station for the panels */
export function thumbs(R,out,worlds){const s=new THREE.Scene();lights(s);s.environment=sector.environment;s.environmentIntensity=.8;const c=new THREE.PerspectiveCamera(22,1.5,.1,400);R.setPixelRatio(1);R.setSize(264,176,false);R.setClearColor(0,0);
  for(const k of['path','ark','lan0','reg0','halb0','sov0','mer0','yard','exch','bast','obs','jump','halo']){const b=new Batch(s,geo(k),hull,1);b.begin();b.mat4(m4.identity(),COL[0],.3,1);b.end();b.geo.computeBoundingSphere();const r=b.geo.boundingSphere.radius*(k==='halo'?.80:['yard','exch','bast','obs','jump'].includes(k)?.80:.66),o=b.geo.boundingSphere.center,st=['yard','exch','bast','obs','jump','halo'].includes(k);c.position.set(o.x+r*(st?2.6:2.7),o.y+r*(k==='halo'?2.7:1.7),o.z+r*(st?4:3.7));c.lookAt(o);R.clear();R.render(s,c);out[k.replace('0','')]=R.domElement.toDataURL('image/png');s.remove(b.mesh)}
faces={s,c,worlds};for(const n of nodes)face(R,n)}
let faces=null;function face(R,n){const{s,c,worlds}=faces;R.setPixelRatio(1);R.setSize(150,150,false);R.setClearColor(0,0);c.aspect=1;c.updateProjectionMatrix();const m=n.m.clone();m.position.set(0,0,0);s.add(m);const a=n.a.clone();a.position.set(0,0,0);s.add(a);const r=rad(n.w);n.m.material.uniforms.dim.value=1;n.m.material.uniforms.th.value=-1;c.position.set(r*1.2,r*1.3,r*6);c.lookAt(0,0,0);R.clear();R.render(s,c);worlds[n.w.id]=R.domElement.toDataURL('image/png');s.remove(m,a)}
export const grow=()=>{while(nodes.length<M.S.w.length)addNode(M.S.w[nodes.length]);nodes.forEach((n,i)=>{if(M.S.w[i])n.w=M.S.w[i]});haze()};
/* any world on the map that has no picture yet */
export const faceless=()=>faces?nodes.filter(n=>n.w&&!faces.worlds[n.w.id]):[];export const faceAll=R=>{for(const n of faceless())face(R,n)};
