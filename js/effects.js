// Light in battle: beams, bolts, sparks, shield ripples and fire. Everything runs on the graphics chip from a start time.
import * as THREE from 'three';
import {U} from './material.js';
const VN='float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb2(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}';
class Pool{constructor(sc,geo,mat,names,cap){this.cap=cap;this.i=0;const g=new THREE.InstancedBufferGeometry();g.index=geo.index;g.setAttribute('position',geo.attributes.position);this.A={};for(const[n,s]of names){const a=new THREE.InstancedBufferAttribute(new Float32Array(cap*s).fill(n==='T'?-99:0),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);this.A[n]=a}g.instanceCount=cap;this.m=new THREE.Mesh(g,mat);this.m.frustumCulled=false;this.m.renderOrder=6;this.end=0;sc.add(this.m)}
  add(o){const i=this.i;this.i=(this.i+1)%this.cap;for(const n in this.A){const a=this.A[n],v=o[n],s=a.itemSize;for(let j=0;j<s;j++)a.array[i*s+j]=s===1?v:v[j];a.needsUpdate=true}const T=o.T;this.end=Math.max(this.end,T[0]+T[1]);this.m.visible=true}
  tick(){this.m.visible=this.end>U.uT.value}}
export class Fx{constructor(sc){
  const strip=new THREE.PlaneGeometry(1,2,1,1);strip.translate(.5,0,0);
  /* T: start, length in seconds, kind (0 beam, 1 bolt, 2 spark), width */
  this.b=new Pool(sc,strip,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:U.uT},vertexShader:`attribute vec3 A,B,C;attribute vec4 T;uniform float t;varying vec2 u;varying vec3 c;varying float k,kd;void main(){float q=(t-T.x)/T.y;u=vec2(position.x,position.y);c=C;kd=T.z;k=q<0.||q>1.?0.:1.-q;vec3 a=A,b=B;float w=T.w;
   if(T.z>1.5){float s=t-T.x;vec3 v=B*(1.-.35*q);a=A+v*s;b=a-B*min(s,.16)*(1.-q*.5);w*=1.-q;}else if(T.z>.5){vec3 d=B-A;float L=length(d);float f=min(1.,1.1/L);a=A+d*max(0.,q*(1.+f)-f);b=A+d*min(1.,q*(1.+f));k=q>=0.&&q<1.?1.:0.;}
   if(k<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 p=mix(a,b,position.x);vec3 V=cameraPosition-p;vec3 s2=normalize(cross(b-a+1e-5,V));float d=length(V);p+=s2*position.y*max(w,d*.0016);k*=smoothstep(1.5,6.,d);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying vec2 u;varying vec3 c;varying float k,kd;void main(){float y=abs(u.y),core=exp(-y*y*38.),gl=exp(-y*y*5.)*(1.-y);float e=kd>1.5?(1.-u.x)*k:kd>.5?smoothstep(0.,.35,u.x)*smoothstep(1.,.85,u.x)*1.25:pow(k,1.4)*smoothstep(0.,.02,u.x)*smoothstep(1.,.97,u.x);vec3 h=mix(c,vec3(1.,.97,.90),.72);gl_FragColor=vec4((h*core*3.4+c*c*gl*1.5)*e,1.);}`}),[['A',3],['B',3],['C',3],['T',4]],900);
  /* T: start, length, kind (0 fire, 1 shield, 2 muzzle), size */
  this.p=new Pool(sc,new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{t:U.uT},vertexShader:`attribute vec3 A,C,N;attribute vec4 T;uniform float t;varying vec2 u;varying vec3 c;varying float q,kd,sd;void main(){q=(t-T.x)/T.y;u=position.xy;c=C;kd=T.z;sd=fract(A.x*7.3+A.z*3.1+T.x);if(q<0.||q>1.){gl_Position=vec4(2.,2.,2.,1.);return;}float s=T.w;vec4 m;
   if(kd>.5&&kd<1.5){vec3 n=normalize(N),x=normalize(cross(n,vec3(.01,1.,.02))),y=cross(n,x);m=viewMatrix*vec4(A+(x*position.x+y*position.y)*s,1.);}else{m=viewMatrix*vec4(A,1.);float a=sd*6.3;m.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*s;m.z+=s*.25;}gl_Position=projectionMatrix*m;}`,
   fragmentShader:VN+`varying vec2 u;varying vec3 c;varying float q,kd,sd;void main(){float r=length(u);if(r>1.)discard;vec3 o=vec3(0.);float al=0.;
   if(kd<.5){float g=.24+.62*(1.-pow(1.-q,3.)),an=atan(u.y,u.x);float n=fb2(u*3.2+sd*19.+vec2(0.,q*.9)),n2=fb2(u*7.+sd*31.-q*1.5);float edge=g*(.70+.55*n);float body=smoothstep(edge,edge*.35,r);float heat=clamp((1.-q*1.25)*(1.15-r/g*.55)+(n2-.5)*.9*(1.-q),0.,1.);vec3 f=mix(vec3(.10,.055,.045),vec3(1.,.30,.07),smoothstep(.08,.42,heat));f=mix(f,vec3(1.,.80,.42),smoothstep(.38,.78,heat));f=mix(f,vec3(1.,.97,.90),smoothstep(.75,1.,heat));float life=smoothstep(1.,.45,q);al=body*life*.86;o=f*body*life*(.4+4.2*heat*heat);
    float rr=.16+.84*sqrt(q),ring=smoothstep(.055,.0,abs(r-rr*.96))*pow(1.-q,2.2);o+=(c*.5+vec3(.6,.5,.36))*ring*1.6;float fl=exp(-q*16.);o+=vec3(1.,.92,.78)*fl*(exp(-r*r*7.)*4.5+pow(max(0.,1.-abs(u.y)*7.),3.)*(1.-abs(u.x))*2.4+pow(max(0.,1.-abs(u.x)*7.),3.)*(1.-abs(u.y))*1.3);}
   else if(kd<1.5){vec2 h=u*7.;const vec2 s=vec2(1.,1.7320508);vec2 a=mod(h,s)-s*.5,b=mod(h-s*.5,s)-s*.5,g=dot(a,a)<dot(b,b)?a:b;g=abs(g);float hx=max(dot(g,s*.5),g.x);float cell=smoothstep(.40,.49,hx);float w=exp(-pow((r-q*.95)*6.,2.))*(1.-q),core=exp(-r*r*9.)*exp(-q*5.);o=c*(cell*1.5+.25)*(w*1.6+core*2.2)+vec3(1.)*core*.7;o*=smoothstep(1.,.7,r);}
   else{float e=exp(-q*3.);o=(c+vec3(.8,.72,.6))*exp(-r*r*8.)*e*2.4+c*exp(-r*r*2.6)*(1.-r)*e;}
   gl_FragColor=vec4(o,al);}`}),[['A',3],['N',3],['C',3],['T',4]],220)}
  beam(a,b,c,w=.05,d=.32){this.b.add({A:a,B:b,C:c,T:[U.uT.value,d,0,w]})}
  bolt(a,b,c,w=.045,d=.3){this.b.add({A:a,B:b,C:c,T:[U.uT.value,d,1,w]})}
  spark(p,v,c,w,d){this.b.add({A:p,B:v,C:c,T:[U.uT.value,d,2,w]})}
  boom(p,r,c,n=16){this.p.add({A:p,N:[0,1,0],C:c,T:[U.uT.value,.75+r*.30,0,r]});for(let i=0;i<n;i++){const a=Math.random()*6.3,z=Math.random()*2-1,q=Math.sqrt(1-z*z),s=r*(.9+Math.random()*2.4);this.spark(p,[Math.cos(a)*q*s,z*s,Math.sin(a)*q*s],i%3?[1,.62,.25]:[1,.86,.62],.012+r*.012,.5+Math.random()*.9)}}
  ripple(p,n,c,r=.8){this.p.add({A:p,N:n,C:c,T:[U.uT.value,.55,1,r]})}
  flash(p,c,r=.16){this.p.add({A:p,N:[0,1,0],C:c,T:[U.uT.value,.16,2,r]})}
  tick(){this.b.tick();this.p.tick()}}
