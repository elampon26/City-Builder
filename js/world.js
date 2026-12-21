// Terrain, water and sky: the untouched bay the city starts from.
import * as THREE from 'three';
import {PI} from './data.js';
import {U} from './material.js';
import {Kit} from './shapes.js';

const h2=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let a=x-i,b=z-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (h2(i,j)*(1-a)+h2(i+1,j)*a)*(1-b)+(h2(i,j+1)*(1-a)+h2(i+1,j+1)*a)*b};
const fbm=(x,z)=>vn(x,z)*.52+vn(x*2.1+7,z*2.1)*.26+vn(x*4.3,z*4.3+3)*.14+vn(x*8.7,z*8.7)*.08;
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const SEA=-3.5, OCEAN=[.62,-.78]; // direction of the open sea
export function height(x,z){
  const r=Math.hypot(x,z);
  if(r<62){const w=fbm(x*.12+40,z*.12)*3;return r<49?-.32:-.32-ss(49,59+w,r)*9}
  const n=fbm(x*.011+11,z*.011+5),c=(x*OCEAN[0]+z*OCEAN[1])/r,edge=78+n*26-13;
  let h=-9+ss(edge-10,edge+7,r)*(10.6+n*3);
  h+=ss(110,330,r)*Math.pow(fbm(x*.0085,z*.0085+20),1.5)*46;
  const ridge=1-Math.abs(fbm(x*.0042+3,z*.0042+9)*2-1);h+=ss(300,720,r)*Math.pow(ridge,2.2)*185;
  const sea=ss(.12,.62,c+(n-.5)*.7);return h*(1-sea)+(-11)*sea;
}
export function terrain(scene,mat,Batch){
  const rs=[0];for(let r=30;r<1650;r*=r<60?1.035:r<130?1.03:1.045)rs.push(r);
  const S=192,P=[],I=[];
  for(const r of rs)for(let i=0;i<S;i++){const a=i/S*2*PI,x=Math.cos(a)*r,z=Math.sin(a)*r;P.push(x,height(x,z),z)}
  for(let j=0;j<rs.length-1;j++)for(let i=0;i<S;i++){const a=j*S+i,b=j*S+(i+1)%S,c=a+S,d=b+S;I.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  g.setAttribute('part',new THREE.Float32BufferAttribute(new Float32Array(P.length/3).fill(14),1));
  const b=new Batch(g,1);b.put(0,0,0,0,1,1,0,0,0,0,[1,1,1]);b.end();b.mesh.castShadow=false;return b;
}
export const fogU={fc:{value:new THREE.Color()},fd:{value:.001}};
export function water(scene,skyU){
  const n=256,R=420,D=new Uint8Array(n*n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const h=height((i/(n-1)*2-1)*R,(j/(n-1)*2-1)*R);D[j*n+i]=Math.max(0,Math.min(255,(h-SEA+9)/18*255))}
  const t=new THREE.DataTexture(D,n,n,THREE.RedFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;
  const m=new THREE.Mesh(new THREE.RingGeometry(.1,1700,128,30).rotateX(-PI/2),new THREE.ShaderMaterial({
    uniforms:{...fogU,hz:skyU.hz,zn:skyU.zn,sd:skyU.sd,sc:skyU.sc,cg:skyU.cg,uT:U.uT,nt:U.uNight,hm:{value:t},sea:U.uSea},
    vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader:`varying vec3 w;uniform vec3 fc,hz,zn,sd,sc;uniform float fd,uT,nt,cg,sea;uniform sampler2D hm;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float wv(vec2 p){return vn(p*.22+uT*vec2(.10,.06))*1.5+vn(p*.6-uT*vec2(.16,.2))*.6+vn(p*1.6+uT*vec2(.3,-.22))*.22;}
void main(){
 vec3 v=cameraPosition-w;float d=length(v);v/=d;float fade=1./(1.+d*.006),e=.12+d*.0016;vec2 p=w.xz;
 float c0=wv(p);vec3 n=normalize(vec3((c0-wv(p+vec2(e,0)))/e*.17*fade,1.,(c0-wv(p+vec2(0,e)))/e*.17*fade));
 vec2 q=p/840.+.5;float gd=all(lessThan(abs(q-.5),vec2(.495)))?(texture2D(hm,q).r*18.-9.):-7.;float dep=clamp(sea+3.5-gd,0.,7.);
 float F=.02+.98*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);r.y=abs(r.y);
 vec3 sky=mix(hz,zn,pow(smoothstep(0.,.75,r.y),.6));
 float lum=dot(hz,vec3(.33))*.8+.05;
 vec3 deep=vec3(.008,.075,.125),shal=vec3(.07,.40,.42);vec3 body=mix(shal,deep,smoothstep(0.,4.2,dep))*(lum*1.5+.04);
 body+=vec3(.02,.12,.1)*max(c0-1.2,0.)*lum;
 vec3 c=mix(body,sky*.92,clamp(F,0.,.85));
 float s=max(dot(r,sd),0.);c+=sc*(pow(s,420.)*9.+pow(s,40.)*.22)*step(0.,sd.y+.05);
 float foam=smoothstep(1.25,.15,dep+.7*sin(dep*5.-uT*1.1+vn(p*.5)*5.)*.35)*smoothstep(.42,.72,vn(p*1.7+uT*.12));c+=vec3(.8,.86,.82)*foam*(lum*.8+.03);
 float R=length(p);vec2 to=normalize(cameraPosition.xz-p);vec2 pr=p+n.xz*2.5;float streak=smoothstep(.35,.9,vn(vec2(dot(pr,vec2(-to.y,to.x))*.55,dot(pr,to)*.06)))*(.4+.9*vn(p*1.3+uT*.5));
 c+=mix(vec3(1.,.55,.22),vec3(.2,.8,.62),vn(p*.05))*nt*cg*exp(-max(0.,R-50.)*.075)*(streak*.75+.04);
 float f=1.-exp(-fd*fd*d*d);gl_FragColor=vec4(mix(c,fc,f),0.);}`}));
  m.position.y=SEA;scene.add(m);return m;
}
export function skyDome(skyU){
  const m=new THREE.Mesh(new THREE.SphereGeometry(1800,48,28),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 sd,hz,zn,sc;uniform float nt,ud,t;
 float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){return vn(p)*.5+vn(p*2.03+3.)*.25+vn(p*4.1+7.)*.13+vn(p*8.3)*.07+vn(p*16.7)*.04;}
 void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hz,zn,pow(smoothstep(0.,.75,y),.6));
 float s=max(dot(n,sd),0.);c+=sc*pow(s,7.)*.4*(1.-nt)*(1.-y);
 float q=dot(n,normalize(vec3(.46,.62,-.64))),b=smoothstep(.02,.03,q)*smoothstep(.17,.15,q);b*=.45+.55*sin(q*210.)*sin(q*73.+1.);b=max(b,0.)*smoothstep(.02,.25,n.y);
 c+=mix(vec3(.10,.10,.08),vec3(.36,.31,.23),nt)*b;
 vec3 g=n*150.;float r=h(floor(g));c+=vec3(.9,.95,1.)*step(.9965,r)*smoothstep(.45,.1,length(fract(g)-.5))*nt*1.6*smoothstep(0.,.3,n.y);
 float disc=smoothstep(.9986,.9988,dot(n,normalize(vec3(-.55,.42,-.6))));c=mix(c,mix(zn*1.2,vec3(.95,.9,.78),.35+.6*nt),disc*.85);
 vec2 p=n.xz/(n.y+.16)*1.15+t*vec2(.006,.003);float k=fb(p*1.3),k2=fb((p+normalize(sd.xz+.001)*.10)*1.3);
 float cov=smoothstep(.53,.76,k)*smoothstep(.02,.16,n.y);float lit=clamp(.55+(k-k2)*4.5,0.,1.);
 vec3 cc=mix(mix(zn,hz,.55)*.72,hz*.55+sc*.62,lit)*(1.-.72*nt)+sc*pow(s,12.)*.35*(1.-nt);
 c+=sc*(pow(s,1400.)*14.+pow(s,60.)*.28)*(1.-cov*.85)*step(-.06,sd.y);c=mix(c,cc,cov*.88);
 gl_FragColor=vec4(mix(c,hz,ud*.92),1.);}`}));
  m.renderOrder=-1;return m;
}
// Wild trees: thick on the hills, scattered on the island.
export function wildTrees(){
  let s=99;const q=()=>(s=(s*16807)%2147483647)/2147483647,out=[];
  for(let i=0;i<16000&&out.length<2700;i++){const a=q()*2*PI,r=76+Math.pow(q(),1.4)*250,x=Math.cos(a)*r,z=Math.sin(a)*r,h=height(x,z);if(h<-1.9||h>40)continue;if(fbm(x*.03+9,z*.03)<.44+q()*.16)continue;out.push({x,y:h-.1,z,r,s:.8+q()*1.1,p:h>7+q()*7,a:q()*6,c:q()})}
  const isle=[];for(let i=0;i<4000&&isle.length<330;i++){const a=q()*2*PI,r=5+Math.sqrt(q())*43,x=Math.cos(a)*r,z=Math.sin(a)*r;if(fbm(x*.07+2,z*.07)<.47+q()*.13)continue;isle.push({x,y:-.35,z,r,s:.65+q()*.8,p:q()<.25,a:q()*6,c:q()})}
  const tufts=[],rocks=[];for(let i=0;i<1700;i++){const a=q()*2*PI,r=3+Math.sqrt(q())*45.5;tufts.push({x:Math.cos(a)*r,y:-.36,z:Math.sin(a)*r,s:.7+q()*.9,a:q()*6,c:q()})}
  for(let i=0;i<150;i++){const a=q()*2*PI,r=48.6+q()*4.2,x=Math.cos(a)*r,z=Math.sin(a)*r;rocks.push({x,y:height(x,z),z,s:.25+q()*q()*1.3,a:q()*6})}
  return{out,isle,tufts,rocks};
}
