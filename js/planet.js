// The planet seen from orbit, with its rings and two unsettled neighbours.
import * as THREE from 'three';
import {U} from './material.js';
const rnd=Math.random;

/* ───────── The planet from orbit ───────── */
export const orb=new THREE.Scene(),ocam=new THREE.PerspectiveCamera(38,1,.05,200),pU={sd:{value:new THREE.Vector3(1,.3,.4)},g:{value:.1},t:U.uT};
const NOISE='float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 p){return ns(p)*.5+ns(p*2.1)*.25+ns(p*4.3)*.13+ns(p*8.9)*.07;}';
const ballV='varying vec3 p,w,v;void main(){p=position;w=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-q.xyz);gl_Position=projectionMatrix*viewMatrix*q;}';
export const planet=new THREE.Mesh(new THREE.SphereGeometry(1,96,64),new THREE.ShaderMaterial({uniforms:pU,vertexShader:ballV,fragmentShader:NOISE+`varying vec3 p,w,v;uniform vec3 sd;uniform float g,t;void main(){vec3 n=normalize(p);float l=fb(n*2.3+4.),land=smoothstep(.44,.48,l);
 float day=smoothstep(-.12,.35,dot(w,sd));float home=acos(clamp(dot(n,normalize(vec3(.3,.45,.84))),-1.,1.));
 float av=min(abs(fract(home*16.)-.5),abs(fract(atan(n.y-.45,n.x-.3)*5.093)-.5)*home*3.);
 float reach=smoothstep(g*2.6+.08,g*2.,home+fb(n*9.)*.35);float dens=land*reach;
 vec3 c=mix(vec3(.04,.17,.18),mix(mix(vec3(.13,.24,.09),vec3(.42,.36,.22),smoothstep(.4,.62,fb(n*5.+9.))),vec3(.60,.54,.44),dens*(.6+.5*fb(n*30.))),land);
 float grid=smoothstep(.5,.75,ns(n*70.))*.7+smoothstep(.09,.0,av)*reach;
 vec3 col=c*day*vec3(.62,.55,.46);col+=vec3(1.,.62,.28)*grid*dens*(1.-day)*1.5;col+=vec3(1.,.7,.35)*step(.052,g)*smoothstep(.03+g*.05,.0,home)*(1.3-day);
 float cl=smoothstep(.5,.72,fb(n*3.4+vec3(t*.006,0,t*.004)));col=mix(col,vec3(.55,.53,.5)*(.03+day),cl*.5);
 float f=pow(1.-max(dot(w,v),0.),3.);col+=vec3(.2,.42,.4)*f*(.15+day);gl_FragColor=vec4(col,1.);}`}));
const rings=new THREE.Mesh(new THREE.RingGeometry(1.45,2.15,128,1),new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,uniforms:pU,vertexShader:'varying vec3 p,q;void main(){p=position;q=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p,q;uniform vec3 sd;void main(){float r=length(p.xy),b=.6+.25*sin(r*41.)+.15*sin(r*67.+1.);b*=smoothstep(1.45,1.5,r)*smoothstep(2.15,2.08,r)*(1.-.85*smoothstep(.02,.0,abs(r-1.86)));float k=dot(q,sd),d=length(q-sd*k);float sh=k<0.?smoothstep(.96,1.03,d):1.;gl_FragColor=vec4(vec3(.62,.5,.36)*(.05+sh),b*.62);}'}));
rings.rotation.set(1.2,.35,0);orb.add(planet,rings);
const ball=(r,x,y,z,a,b)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,48,32),new THREE.ShaderMaterial({uniforms:{sd:pU.sd,a:{value:new THREE.Color(a)},b:{value:new THREE.Color(b)}},vertexShader:ballV,fragmentShader:NOISE+'varying vec3 p,w,v;uniform vec3 sd,a,b;void main(){vec3 n=normalize(p);gl_FragColor=vec4(mix(a,b,smoothstep(.35,.6,fb(n*3.+n.y*5.)))*(smoothstep(-.1,.4,dot(w,sd))+.02),1.);}'}));m.position.set(x,y,z);orb.add(m);return m};
export const worlds=[{n:'Oriel',m:ball(.32,-3.5,-1.15,-3.5,'#7d3f2c','#d9a066')},{n:'Pell',m:ball(.2,4.3,-.6,-4.4,'#33595e','#b5d3c4')}];
{const a=[],q=[];for(let i=0;i<1600;i++){const v=new THREE.Vector3().randomDirection().multiplyScalar(90);a.push(v.x,v.y,v.z);const b=.3+rnd()*.9;q.push(b,b*.97,b*.88)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('color',new THREE.Float32BufferAttribute(q,3));orb.add(new THREE.Points(g,new THREE.PointsMaterial({size:1.7,sizeAttenuation:false,vertexColors:true})));}
export const labels=(root,say)=>worlds.forEach(w=>{const b=w.b=document.createElement('button');b.className='wl';b.hidden=true;b.textContent=w.n+', unsettled';b.onclick=()=>say(`${w.n} has no landing site yet. Settling other planets comes in a later version.`,3800);root.append(b)});

