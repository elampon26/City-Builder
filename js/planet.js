// Planets: one shader for every kind of world, with the city spreading over it.
import * as THREE from 'three';
import {TYPES,EMPIRES} from './data.js';
import {U} from './material.js';
const PI=Math.PI;
export const NOISE=`float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.03)*.25+ns(p*4.1)*.13+ns(p*8.3)*.08+ns(p*16.9)*.04;}`;
const fr=v=>v-Math.floor(v),h=(x,y,z)=>{x=fr(x*.3183+.1)*17;y=fr(y*.3183+.1)*17;z=fr(z*.3183+.1)*17;return fr(x*y*z*(x+y+z))};
const ns=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);const m=(p,q,t)=>p+(q-p)*t;return m(m(m(h(i,j,k),h(i+1,j,k),a),m(h(i,j+1,k),h(i+1,j+1,k),a),b),m(m(h(i,j,k+1),h(i+1,j,k+1),a),m(h(i,j+1,k+1),h(i+1,j+1,k+1),a),b),c)};
const fb=(x,y,z)=>ns(x,y,z)*.5+ns(x*2.03,y*2.03,z*2.03)*.25+ns(x*4.1,y*4.1,z*4.1)*.13+ns(x*8.3,y*8.3,z*8.3)*.08+ns(x*16.9,y*16.9,z*16.9)*.04;
/* seven cities start on dry land, well apart; the first faces the camera */
export const HUBS={};
export function hubs(w){
  if(HUBS[w.id])return HUBS[w.id];const t=TYPES[w.type],sd=w.id*7.31+2,out=[],front=new THREE.Vector3(.25,.3,.92).normalize();let c=[];
  for(let i=0;i<900;i++){const y=1-2*(i+.5)/900,r=Math.sqrt(1-y*y),a=i*2.39996,v=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);if(Math.abs(y)>.8)continue;const q=fb(v.x*1.7+sd,v.y*1.7+sd,v.z*1.7+sd);if(t.gas||q>t.sea+.025)c.push(v)}
  if(!c.length)c.push(front.clone());c.sort((a,b)=>b.dot(front)-a.dot(front));out.push(c[0]);
  while(out.length<7){let b=c[0],bd=-9;for(const v of c){const d=Math.min(...out.map(o=>o.angleTo(v)))*(out.length<3?1/(1+Math.abs(v.angleTo(out[0])-.75)):1);if(d>bd){bd=d;b=v}}out.push(b)}
  return HUBS[w.id]=out}
export const spread=c=>c<=0?-1:Math.acos(1-2*c/7)*1.12-.03+Math.pow(Math.max(0,c-.5),1.6)*4.4+(c>.95?(c-.95)*16:0);
export const dry=(w,v)=>TYPES[w.type].gas||fb(v.x*1.7+w.id*7.31+2,v.y*1.7+w.id*7.31+2,v.z*1.7+w.id*7.31+2)>TYPES[w.type].sea+.012;
export const V='varying vec3 p,w,e;void main(){p=position;w=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);e=normalize(cameraPosition-q.xyz);gl_Position=projectionMatrix*viewMatrix*q;}';
export const sunDir=new THREE.Vector3(.78,.32,.54).normalize();
export function planetMat(w){
  const t=TYPES[w.type],C=x=>new THREE.Color(x);
  return new THREE.ShaderMaterial({uniforms:{sd:{value:sunDir},c0:{value:C(t.col[0])},c1:{value:C(t.col[1])},c2:{value:C(t.col[2])},c3:{value:C(t.col[3])},air:{value:C(t.air)},own:{value:C('#f0c473')},hub:{value:hubs(w)},
    q:{value:w.id*7.31+2},sea:{value:t.sea},cl:{value:t.cl},at:{value:t.a},cov:{value:0},th:{value:-1},t:U.uT,det:{value:1},hot:{value:w.type==='lava'?1:0},gas:{value:t.gas?1:0},dim:{value:1}},vertexShader:V,
    fragmentShader:NOISE+`varying vec3 p,w,e;uniform vec3 sd,c0,c1,c2,c3,air,own,hub[7];uniform float q,sea,cl,at,cov,th,t,det,hot,gas,dim;
float box(vec2 a,float w){vec2 f=abs(fract(a)-.5);return smoothstep(.5-w,.5-w*.25,max(f.x,f.y));}
void main(){vec3 n=normalize(p);float day=smoothstep(-.12,.38,dot(w,sd)),lit=max(dot(w,sd),0.);vec3 c;float land=1.,hh=.5,gl=0.;
 if(gas>.5){float y=n.y*5.5+fb(n*vec3(2.2,5.,2.2)+q)*1.5+.25*fb(n*7.+vec3(t*.01,0,0));float b=.5+.5*sin(y*3.1+q);c=mix(c0,c1,b);c=mix(c,c2,smoothstep(.55,.9,ns(vec3(y*1.7,q,1.))));c=mix(c,c3,smoothstep(.7,.95,ns(vec3(y*3.3,q,4.)))*.7);}
 else{hh=fb(n*1.7+q);float d2=det>.5?fb(n*6.3+q*1.7):.5;land=smoothstep(sea-.004,sea+.006,hh+(d2-.5)*.05);float el=clamp((hh-sea)/.28,0.,1.);
  vec3 g=mix(c1,c2,smoothstep(.12,.55,el+(d2-.5)*.7));g=mix(g,c3,smoothstep(.62,.9,el+(d2-.5)*.5));g=mix(g,c3,smoothstep(.80,.95,abs(n.y)+(d2-.5)*.25)*step(hot,.5));g*=.72+.56*d2;
  vec3 s=mix(c0*1.25,c0*.55,smoothstep(0.,.13,sea-hh));if(hot>.5){float cr=smoothstep(.10,.0,abs(fb(n*4.7+q*2.)-.5));gl=max(1.-land,cr*.7)*(.6+.4*sin(t*.7+hh*30.));s=c0*.4;}c=mix(s,g,land);}
 // the city: spreads from its hubs, over land first and the sea last
 float m=0.,glow=0.;vec3 ce=vec3(0.);
 if(th>0.){float d=9.;vec3 H=hub[0];for(int i=0;i<7;i++){float a=acos(clamp(dot(n,hub[i]),-1.,1.))*(i==0?.82:1.+.05*float(i));if(a<d){d=a;H=hub[i];}}
  float f=d+(fb(n*3.1+q*3.)-.5)*.75+(1.-land)*1.1*(1.-smoothstep(.55,.92,cov));m=smoothstep(th,th-.05,f);
  if(m>.001){vec3 a=abs(n);vec2 uv=a.x>a.y&&a.x>a.z?n.yz/a.x:a.y>a.z?n.xz/a.y:n.xy/a.z;
   float L=box(uv*9.,.035),M=box(uv*36.,.09),S=box(uv*126.,.16)*det;vec2 id=floor(uv*36.),i2=floor(uv*126.);float r=h(vec3(id,q)),r2=h(vec3(i2,q+3.));
   vec3 X=normalize(cross(H,vec3(.13,.97,.2))),Y=cross(H,X);float ang=atan(dot(n,Y),dot(n,X)),dd=acos(clamp(dot(n,H),-1.,1.)),R=.10+.16*min(1.,cov*1.6);float in_=smoothstep(R,R*.92,dd);
   float ray=smoothstep(.10,.03,abs(fract(ang*3.8197)-.5)*dd*3.2/R*.35),ring=smoothstep(.012,.004,abs(fract(dd/R*3.+.5)-.5)*R*.33);
   float av=mix(max(L,M*.55),max(ray,ring),in_);
   vec3 st=mix(vec3(.46,.42,.34),vec3(.70,.65,.54),r*.6+r2*.3*det);st=mix(st,vec3(.25,.42,.37),step(.86,r)*.7);st=mix(st,vec3(.62,.42,.2),av*.8);float px=fwidth(uv.x)*126.;float fs=1.-smoothstep(.12,.45,px);st*=1.-.22*S*fs-.24*M;st*=.86+.3*r2*det;st=mix(st,vec3(.74,.55,.3),in_*.35*(1.-av));
   c=mix(c,st,m*.94);float win=step(.42,h(vec3(i2,q+9.)))*(1.-S)*(.25+.75*r2);
   glow=m*(av*1.35+win*.34*mix(1.,.6,det)+in_*.12);ce=mix(vec3(1.,.62,.26),own,.35);ce=mix(ce,vec3(.45,1.,.85),step(.93,r)*.6);}}
 vec3 rf=reflect(-sd,w);float sp=pow(max(dot(rf,e),0.),40.)*(1.-land)*(1.-m)*(1.-hot)*(1.-gas);
 vec3 o=c*(lit*1.15*vec3(1.06,1.,.90)+.035)+vec3(1.,.9,.7)*sp*.5*day+ce*glow*(.05+1.15*(1.-day));o+=vec3(1.,.32,.06)*gl*gl*1.5*(1.-m);
 if(cl>0.){float k=smoothstep(.66-cl*.28,.84-cl*.2,fb(n*2.7+vec3(t*.0045,q,-t*.003))+.12*ns(n*9.+t*.01));k*=1.-m*.45;o=mix(o,vec3(.95,.93,.88)*(lit*1.05+.02),k*.82);}
 float rim=pow(clamp(1.-dot(w,e),0.,1.),3.2);o=mix(o,air*(day*1.05+.03),rim*.75*at);if(!(o.r<20.&&o.g<20.&&o.b<20.))o=vec3(0.);gl_FragColor=vec4(clamp(o*dim,0.,4.),1.);}`});
}
export const airMat=w=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,uniforms:{sd:{value:sunDir},c:{value:new THREE.Color(TYPES[w.type].air)},k:{value:TYPES[w.type].a}},vertexShader:V,
  fragmentShader:'varying vec3 p,w,e;uniform vec3 sd,c;uniform float k;void main(){float f=pow(clamp(dot(-w,e)*-1.,0.,1.),1.);float a=max(0.,dot(w,-e));a=pow(a*2.6,2.4);gl_FragColor=vec4(c*min(a,1.1)*(.06+.95*smoothstep(-.35,.5,dot(w,sd)))*k*.75,1.);}'});
export function ringMat(w){return new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,uniforms:{sd:{value:sunDir},c:{value:new THREE.Color(TYPES[w.type].col[1])}},vertexShader:'varying vec3 p,q;void main(){p=position;q=mat3(modelMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 p,q;uniform vec3 sd,c;void main(){float r=length(p.xy),b=.6+.25*sin(r*31.)+.15*sin(r*67.+1.);b*=smoothstep(1.45,1.5,r)*smoothstep(2.2,2.1,r)*(1.-.85*smoothstep(.02,.0,abs(r-1.86)));float k=dot(q,sd)/length(q)*r;vec3 u=q/length(q)*r;float d=length(u-sd*k);float sh=k<0.?smoothstep(.96,1.03,d):1.;gl_FragColor=vec4(mix(c,vec3(.9,.8,.62),.5)*(.05+.8*sh),b*.7);}'})}
export const ringed=w=>w.id===0||w.id===7||w.id===13;
export function setCity(m,w){m.uniforms.cov.value=w.c;m.uniforms.th.value=spread(w.c);if(w.owner>=0)m.uniforms.own.value.set(EMPIRES[w.owner].c);else m.uniforms.own.value.set('#d9d2c2')}
