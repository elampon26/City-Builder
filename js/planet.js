// Worlds. Each surface is painted once into a small cube texture, then only looked up, so it can be detailed and still fast.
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
/* deep, shelf, shore, low, mid, high, peak */
const PAL={
 temperate:['#04182c','#235f6c','#e2cf9c','#4f7f3a','#7d9148','#a88a5c','#f4f1e8'],ocean:['#041d3a','#256f7e','#f0dfae','#3f9468','#7fb06a','#b9a878','#ffffff'],
 jungle:['#06292f','#2f7a70','#cdbb78','#1f6b34','#3d8636','#7a9a3e','#dfe3a6'],desert:['#6a3a26','#a8623a','#e8c48c','#d79a5a','#c57e48','#a85f3c','#f7e4c0'],
 ice:['#12384e','#76aebd','#e6f2f4','#c9dfe6','#e4eef0','#a9c4d0','#ffffff'],barren:['#4c4641','#6b635a','#8d8376','#7b7267','#9a8f80','#b5a996','#ded3c0'],
 lava:['#ff5a14','#ff8a2a','#241a19','#2c2322','#40312e','#5b4540','#8a6e60'],gas:['#8c4f30','#d79a62','#f3ddb8','#b9744a','#e9c593','#fff0d2','#6f3f2c']};
const SEA={temperate:.5,ocean:.6,jungle:.46,desert:.24,ice:.47,barren:.0,lava:.43,gas:0},KINDS=Object.keys(PAL);
const land=(w,v)=>{const s=w.id*7.31+2,x=v.x*1.45+s,y=v.y*1.45+s,z=v.z*1.45+s,a=fb(x*.9+4,y*.9,z*.9),b=fb(x*.9,y*.9+7,z*.9);return fb(x+(a-.5)*1.5,y+(b-.5)*1.5,z+(a-b)*1.2)};
export const dry=(w,v)=>w.type==='gas'||land(w,v)>SEA[w.type]+.012;
/* seven cities start on dry land, well apart; the first faces the camera */
export const HUBS={};
export function hubs(w){
  if(HUBS[w.id])return HUBS[w.id];const out=[],front=new THREE.Vector3(.25,.3,.92).normalize();let c=[];
  for(let i=0;i<700;i++){const y=1-2*(i+.5)/700,r=Math.sqrt(1-y*y),a=i*2.39996,v=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);if(Math.abs(y)<.78&&dry(w,v))c.push(v)}
  if(!c.length)c.push(front.clone());c.sort((a,b)=>b.dot(front)-a.dot(front));out.push(c[0]);
  while(out.length<7){let b=c[0],bd=-9;for(const v of c){const d=Math.min(...out.map(o=>o.angleTo(v)))*(out.length<3?1/(1+Math.abs(v.angleTo(out[0])-.7)):1);if(d>bd){bd=d;b=v}}out.push(b)}
  return HUBS[w.id]=out}
export const spread=c=>c<=0?-1:Math.acos(1-2*c/7)*1.12-.03+Math.pow(Math.max(0,c-.5),1.6)*4.4+(c>.95?(c-.95)*16:0);
export const sunDir=new THREE.Vector3(.78,.32,.54).normalize();
const V='varying vec3 p,w,e;void main(){p=position;w=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);e=normalize(cameraPosition-q.xyz);gl_Position=projectionMatrix*viewMatrix*q;}';

/* ── painting a surface ── */
let R=null;const bakeScene=new THREE.Scene(),cc={},bakeMat=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{c:{value:Array.from({length:7},()=>new THREE.Color())},hub:{value:Array.from({length:7},()=>new THREE.Vector3())},q:{value:0},sea:{value:.5},K:{value:0},pass:{value:0}},
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NOISE+`varying vec3 d;uniform vec3 c[7],hub[7];uniform float q,sea,pass;uniform int K;
vec2 crater(vec3 p,float s){p*=s;vec3 i=floor(p);float o=0.,rim=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=i+vec3(x,y,z);float r=h(g+q);if(r<.42)continue;vec3 k=g+.2+.6*vec3(h(g+1.3),h(g+2.7),h(g+5.1));float R=.16+.3*fract(r*7.3),t=length(p-k)/R;o=min(o,-smoothstep(1.,.35,t)*R*1.6);rim=max(rim,smoothstep(1.45,1.02,t)*smoothstep(.78,1.,t)*R*1.7);}return vec2(o,rim);}
float arc(vec3 n,vec3 a,vec3 b){vec3 x=normalize(cross(a,b));float m=dot(a,b);return dot(n,a)>m&&dot(n,b)>m-.02?abs(dot(n,x)):9.;}
void main(){vec3 n=normalize(d);float H=.5,wet=0.,cl=0.;vec3 o;
 if(K==7){ // gas giant: sheared bands and storms
  float s1=fb(n*vec3(1.6,5.,1.6)+q),s2=fb(n*vec3(4.,13.,4.)+q*2.);float y=n.y+(s1-.5)*.20+(s2-.5)*.05;
  for(int i=0;i<5;i++){float a=float(i)*2.4+q,la=(h(vec3(i,q,1.))-.5)*1.1;vec3 k=normalize(vec3(cos(a),la,sin(a)));float R=.07+.13*h(vec3(q,i,2.));vec3 u=n-k;float t=length(u*vec3(1.,1.9,1.))/R;y+=smoothstep(1.7,.2,t)*.10*sin(t*7.-atan(u.y,dot(u,cross(k,vec3(0,1,0))))*2.);}
  float b=.5+.5*sin(y*21.+q),b2=.5+.5*sin(y*47.+q*3.);o=mix(c[0],c[1],smoothstep(.1,.7,b));o=mix(o,c[2],smoothstep(.55,.95,b)*.9);o=mix(o,c[3],smoothstep(.6,.95,b2)*.5);o=mix(o,c[5],smoothstep(.75,1.,ns(vec3(y*13.,q,2.)))*.7);o=mix(o,c[6],smoothstep(.72,1.,abs(n.y))*.6);o*=.9+.2*s2;H=.5+(s2-.5)*.25;}
 else{vec3 p=n*1.45+q;float a=fb(p*.9+vec3(4,0,0)),b=fb(p*.9+vec3(0,7,0));H=fb(p+vec3(a-.5,b-.5,(a-b)*.8)*1.5);float m=fb(n*7.+q*1.3),f=fb(n*22.+q);
  float L=H+(m-.5)*.045,el=clamp((L-sea)/.26,0.,1.),rg=1.-abs(2.*fb(n*4.3+q*2.+a)-1.);
  wet=smoothstep(sea+.003,sea-.003,L);float hill=smoothstep(.12,.7,el)*rg*rg;
  o=mix(c[3],c[4],smoothstep(.25,.62,m*.6+el*.7));o=mix(o,c[5],smoothstep(.30,.72,hill+el*.35+(f-.5)*.3));o=mix(o,c[6],smoothstep(.62,.80,hill+el*.42+(f-.5)*.16));o=mix(c[2],o,smoothstep(.0,.035,L-sea+(f-.5)*.012));
  float cap=smoothstep(.80,.88,abs(n.y)+(m-.5)*.22);if(K<3||K==4){o=mix(o,vec3(.93,.96,.97),cap);wet*=1.-cap;}
  vec3 s=mix(c[1],c[0],smoothstep(.0,.085,sea-L));o=mix(o*(.86+.28*f),s,wet);H=mix(.42+el*.34+hill*.30+(f-.5)*.05,.42,wet);
  if(K==3){float du=.5+.5*sin((n.x*3.+n.z*2.+m*3.)*24.+fb(n*5.)*14.);o*=.93+.12*du*(1.-wet);H+=du*.018;}
  if(K==5||K==4){vec2 k=crater(n,3.)+crater(n,7.)*.55+crater(n,16.)*.28;float am=K==5?1.:.4*(1.-wet);H+=(k.x*.55+k.y*.5)*am;o*=1.+(k.x*.55+k.y*.65)*am;}
  if(K==4){float cr=smoothstep(.035,.0,abs(fb(n*3.1+q*3.)-.5))+.6*smoothstep(.022,.0,abs(fb(n*6.7+q)-.5));o=mix(o,c[1]*.8,cr*.55*(1.-wet));H-=cr*.05;}
  if(K==6){float cr=smoothstep(.030,.0,abs(fb(n*3.6+q*2.)-.5))+.7*smoothstep(.018,.0,abs(fb(n*8.3+q)-.5));wet=max(wet,cr*(1.-hill));o=mix(o,mix(c[0],c[1],f),wet);H-=cr*.06;}}
 if(pass<.5){gl_FragColor=vec4(sqrt(clamp(o,0.,1.)),wet);return;}
 vec3 w1=n*2.2+q*2.;float t=fb(w1*vec3(1.,1.7,1.)+vec3(fb(w1+3.),0.,fb(w1+8.))*1.6);cl=smoothstep(.40,.78,t)*(.8+.4*fb(n*13.+q));
 float f=9.;vec3 N=hub[0];for(int i=0;i<7;i++){float a=acos(clamp(dot(n,hub[i]),-1.,1.))*(i==0?.82:1.+.05*float(i));if(a<f){f=a;N=hub[i];}}f+=(fb(n*3.1+q*3.)-.5)*.62+wet*1.0;
 float av=9.;for(int i=1;i<7;i++){av=min(av,arc(n,hub[0],hub[i]));av=min(av,arc(n,hub[i],hub[i==6?1:i+1]));}
 float dd=acos(clamp(dot(n,N),-1.,1.));vec3 X=normalize(cross(N,vec3(.13,.97,.2))),Y=cross(N,X);float an=atan(dot(n,Y),dot(n,X));
 for(int i=1;i<5;i++)av=min(av,abs(dd-float(i)*.062));if(dd<.25&&dd>.03)av=min(av,abs(fract(an*2.5465+.5)-.5)*.3927*dd);if(dd<.03)av=min(av,abs(dd-.022));
 gl_FragColor=vec4(clamp(f/3.2,0.,1.),clamp(H,0.,1.),clamp(cl,0.,1.),clamp(av/.045,0.,1.));}`});
bakeScene.add(new THREE.Mesh(new THREE.SphereGeometry(1,32,20),bakeMat));
export const setRenderer=r=>{R=r};
export function bake(w,size,old){
  const u=bakeMat.uniforms;PAL[w.type].forEach((x,i)=>u.c.value[i].set(x));hubs(w).forEach((v,i)=>u.hub.value[i].copy(v));u.q.value=w.id*7.31+2;u.sea.value=SEA[w.type];u.K.value=KINDS.indexOf(w.type);
  const o=old||[0,1].map(()=>new THREE.WebGLCubeRenderTarget(size,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthBuffer:false}));const tm=R.toneMapping;R.toneMapping=THREE.NoToneMapping;
  o.forEach((t,i)=>{u.pass.value=i;(cc[i]??=new THREE.CubeCamera(.1,4,t)).renderTarget=t;cc[i].update(R,bakeScene)});R.toneMapping=tm;return o}

/* ── showing it ── */
export const shareNoise={value:null};
export function planetMat(w,tex,fine=0){
  const t=TYPES[w.type];return new THREE.ShaderMaterial({defines:fine?{FINE:1}:{},uniforms:{tA:{value:tex[0].texture},tB:{value:tex[1].texture},N3:shareNoise,sd:{value:sunDir},so:{value:new THREE.Vector3()},air:{value:new THREE.Color(t.air)},own:{value:new THREE.Color('#f0c473')},cl:{value:t.cl},at:{value:t.a},cov:{value:0},th:{value:-1},t:U.uT,hot:{value:w.type==='lava'?1:0},ice:{value:w.type==='ice'?1:0},gas:{value:t.gas?1:0},dim:{value:1},shine:{value:w.type==='desert'||w.type==='barren'?0:1},fine:{value:fine},ring:{value:0},rn:{value:new THREE.Vector3(0,1,0)}},vertexShader:V,
    fragmentShader:'precision highp sampler3D;\n'+NOISE+`varying vec3 p,w,e;uniform samplerCube tA,tB;uniform sampler3D N3;uniform vec3 sd,so,air,own,rn;uniform float cl,at,cov,th,t,hot,ice,gas,dim,fine,ring,shine;uniform mat4 modelMatrix;
vec3 c3(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
/* one layer of buildings. Returns height, how far from the street, and a number for each building */
vec3 lots(vec2 u,float k,float s){vec2 q=u*k,i=floor(q),f=q-i;float r=h2(i+s);if(r<.30){f.x*=2.;i.x+=.5*floor(f.x);f.x=fract(f.x);}else if(r<.60){f.y*=2.;i.y+=.5*floor(f.y);f.y=fract(f.y);}else if(r<.74){f*=2.;i+=.5*floor(f);f=fract(f);}vec2 g=min(f,1.-f);float a=h2(i*1.7+s+3.1);return vec3(a*a*a,min(g.x,g.y),h2(i*2.3+s+7.7));}
/* the city: districts, each with streets that run their own way */
void city(vec3 n,float d0,float edge,float av,out vec3 col,out float glow,out vec3 gc,out float keep){
 vec3 q=n*7.5,i=floor(q);float b1=9.,b2=9.;vec3 C=n;vec3 id=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=i+vec3(x,y,z),k=(g+.15+.7*c3(g))/7.5;k/=length(k);float d=distance(k,n);if(d<b1){b2=b1;b1=d;C=k;id=g;}else if(d<b2)b2=d;}
 vec3 r=c3(id+5.);float seam=(b2-b1)*.5;vec3 X=normalize(cross(C,vec3(r.x-.5,1.,r.y-.5))),Y=cross(C,X);vec2 u=vec2(dot(n,X),dot(n,Y));float a=r.z*3.14;u=mat2(cos(a),sin(a),-sin(a),cos(a))*u;float s=r.x*17.;
 vec2 su=vec2(dot(so,X),dot(so,Y));su=mat2(cos(a),sin(a),-sin(a),cos(a))*su;float up=max(dot(n,so),.0);
 float dens=clamp(1.15-d0*1.6,.18,1.)*(.55+.75*r.y),px=length(fwidth(u));
 vec3 L1=lots(u,50.,s),L2=lots(u,165.,s+2.);float v1=1.-smoothstep(.10,.34,px*50.),v2=1.-smoothstep(.10,.34,px*165.);
 float H=L1.x*.55*dens+L2.x*.45*dens*v2,sh=1.;
#ifdef FINE
 vec3 L3=lots(u,520.,s+4.);float v3=1.-smoothstep(.10,.34,px*520.);H+=L3.x*.30*dens*v3;
 for(float k=1.;k<4.;k++){vec2 z=u+su*k*.0030;float h1=lots(z,50.,s).x*.55*dens+lots(z,165.,s+2.).x*.45*dens*v2;sh*=1.-.42*smoothstep(.02,.16,h1-H-k*.05*up);}
#else
 vec3 L3=vec3(.3);float v3=0.;H+=.22*dens*(1.-v1)+.12*dens*(1.-v2);
#endif
 /* stone, bronze, slate and a little gold, leaning one way in each district */
 float pk=mix(L1.z,L2.z,.65*v2);float core=smoothstep(.34,.0,d0);vec3 c=mix(vec3(.36,.32,.265),vec3(.66,.60,.50),smoothstep(.2,.8,pk));c=mix(c,vec3(.86,.77,.62),core*.55);c=mix(c,vec3(.20,.25,.26),smoothstep(.62,.72,fract(pk*3.7+r.y))*.75);c=mix(c,vec3(.33,.22,.13),smoothstep(.80,.88,fract(pk*5.3+r.x))*.8);c=mix(c,vec3(.92,.66,.30),smoothstep(.945-.06*core,.965-.05*core,fract(pk*7.9))*.9);c*=mix(vec3(1.02,.98,.92),vec3(.86,.95,1.),r.y);
 float park=smoothstep(.975,.98,h2(floor(u*50.)+s+9.))+smoothstep(.93,.95,r.x)*smoothstep(.55,.65,L1.z)*.9;c=mix(c,vec3(.075,.125,.080)*(.8+.5*L2.z),clamp(park,0.,1.)*v1);H*=1.-clamp(park,0.,1.);
 c*=.50+1.15*min(H*1.9,.85);
 float st=1.;st*=1.-.62*smoothstep(.055+px*20.,.0,L1.y/1.)*v1;st*=1.-.50*smoothstep(.10+px*50.,.0,L2.y)*v2;
#ifdef FINE
 st*=1.-.36*smoothstep(.16,.0,L3.y)*v3;c*=mix(1.,.80+.40*L3.z,v3);
#endif
 float belt=smoothstep(.0045+px,.0015,seam);c*=mix(1.,.45,belt);
 float A1=smoothstep(.0036+px*.8,.0016,av),A2=smoothstep(.009+px,.004,av)*(1.-A1);c=mix(c,vec3(.74,.60,.38),A2*.42);c=mix(c,vec3(.10,.10,.105),A1*.8);
#ifndef FINE
 c=mix(c,vec3(.70,.60,.44)*(.55+.6*pk),.45)*1.35;
#endif
 col=c*st*mix(1.,sh,smoothstep(0.,.25,up));
 float lit=step(.42,L2.z)*(.35+L2.z)*v2+(1.-v2)*(.12+.55*L1.z*L1.z);
#ifdef FINE
 lit*=mix(1.,step(.4,L3.z)*1.5,v3);
#endif
 glow=dens*(.030+.62*lit*(1.-.5*(1.-st))*(.35+1.1*r.y))+A1*1.7+A2*.26+belt*.22+(1.-st)*.10;gc=mix(vec3(1.,.60,.26),vec3(1.,.80,.52),L2.z);gc=mix(gc,mix(own,vec3(.45,.95,.95),.5),smoothstep(.90,.93,fract(L2.z*9.1+r.y))*.8);gc=mix(gc,vec3(1.,.74,.42),max(A1,A2));
 keep=max(step(h2(floor(u*165.)*.5+s),edge*1.35-.12),max(A1,smoothstep(.55,.8,edge)));}
void main(){vec3 n=normalize(p),W=normalize(w),E=normalize(e);vec4 A=textureCube(tA,n),B=textureCube(tB,n);vec3 c=A.rgb*A.rgb;float wet=A.a;
#ifdef FINE
 {vec2 g=texture(N3,n*3.1).rg,g2=texture(N3,n*9.7+.3).rg;float k=(g.r+g2.r*.6+g2.g*.4-1.)*.55*(1.-gas);c*=mix(1.+k*1.1,1.+k*.35,wet);}
#endif
 vec3 T=normalize(cross(vec3(0.,1.,.001),n)),Bt=cross(n,T);float k=.006,hx=0.,hy=0.;if(wet<.99&&dot(W,sd)>-.12){hx=textureCube(tB,n+T*k).g-B.g;hy=textureCube(tB,n+Bt*k).g-B.g;}
 float m=0.,glow=0.;vec3 ce=vec3(0.);float f=B.r*3.2,av=B.a*.045;
 if(th>0.){m=smoothstep(th+.012,th-.05,f);if(m>.001){vec3 cc,gc;float g,keep;city(n,max(f,0.)*.55,m,av,cc,g,gc,keep);float over=mix(1.,.30,wet);m=smoothstep(.0,.25,m)*keep;c=mix(c,cc,m);wet*=1.-m;hx*=1.-m;hy*=1.-m;glow=m*g;ce=gc;}}
 vec3 N=normalize(W-(mat3(modelMatrix)*(T*hx+Bt*hy))/length(modelMatrix[0].xyz)*(gas>.5?1.2:3.6)*(1.-wet));float nl=dot(N,sd),g=dot(W,sd),lit=max(nl,0.)*smoothstep(-.06,.12,g),day=smoothstep(-.16,.24,g);
 float sh=1.;if(ring>.5){float dn=dot(sd,rn);if(abs(dn)>.02){float s=-dot(W,rn)/dn;if(s>0.){float r=length(W+sd*s);sh=1.-.55*smoothstep(1.45,1.5,r)*smoothstep(2.2,2.1,r)*(.65+.35*sin(r*41.));}}}
 if(dim<.2){gl_FragColor=vec4(max(c*lit*dim*1.3,0.),1.);return;}float a=t*.0035,ca=cos(a),sa=sin(a);vec3 nc=vec3(n.x*ca-n.z*sa,n.y,n.x*sa+n.z*ca),sc=vec3(so.x*ca-so.z*sa,so.y,so.x*sa+so.z*ca);float C=0.,Cs=0.,Cl=1.;
 if(cl>.01){float F=textureCube(tB,nc).b,lo=.60-cl*.42,hi=1.08-cl*.36;
#ifdef FINE
  /* thin, torn edges and a lit side */
  vec2 q1=texture(N3,nc*2.6+vec3(0.,a*.6,0.)).rg,q2=texture(N3,nc*7.9).rg,q3=texture(N3,nc*21.).rg;float dt=(q1.r-.5)*.46+(q2.g-.5)*.26+(q3.r-.5)*.13;C=smoothstep(lo,hi+.10,F+dt);
  float F2=textureCube(tB,normalize(nc+sc*.018)).b+(texture(N3,(nc+sc*.018)*2.6+vec3(0.,a*.6,0.)).r-.5)*.46+(texture(N3,(nc+sc*.012)*7.9).g-.5)*.26;Cl=clamp(1.-(smoothstep(lo,hi+.1,F2)-C)*1.5-C*.16+(q1.g-.5)*.22+(q2.r-.5)*.34*C,.40,1.08);
  Cs=smoothstep(lo,hi,textureCube(tB,normalize(nc+sc*.026)).b+(texture(N3,(nc+sc*.026)*2.6+vec3(0.,a*.6,0.)).r-.5)*.46);
#else
  C=smoothstep(lo+.02,hi,F);
#endif
 }
 C*=1.-m*.62;Cs*=1.-m*.5;
 vec3 warm=mix(vec3(1.,.55,.30),vec3(1.05,1.,.93),smoothstep(-.02,.36,g));
 vec3 o=c*(lit*1.28*warm*sh*(1.-Cs*.55)+vec3(.018,.026,.032)*(.4+.6*day));
 vec3 hv=normalize(sd+E);float wv=1.;
#ifdef FINE
 wv=.80+.4*texture(N3,n*6.+vec3(t*.003)).r;
#endif
 float hd=max(dot(W,hv),0.),sp=(pow(hd,140.)*.42+pow(hd,18.)*.055)*wv;o+=warm*sp*wet*shine*(1.-hot)*(1.-gas)*day*(1.-C)*sh;o+=air*.035*wet*shine*(1.-hot)*day;
 o+=ce*glow*(.012+1.35*(1.-day))*(1.-C*.55);o+=c*wet*hot*(1.4+.5*sin(t*.8+B.g*40.));
 o=mix(o,mix(vec3(.50,.58,.68),vec3(.97,.95,.91),Cl)*(max(g,0.)*1.02*warm*sh+.018),C*.93);
 float fr=1.-max(dot(W,E),0.);o=mix(o,air*warm*(day*1.05+.012),clamp(pow(fr,3.6)*1.05+pow(fr,1.6)*.10,0.,1.)*at);
 if(!(o.r<20.&&o.g<20.&&o.b<20.))o=vec3(0.);gl_FragColor=vec4(clamp(o*dim,0.,4.),1.);}`});
}
export const airMat=w=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,uniforms:{sd:{value:sunDir},c:{value:new THREE.Color(TYPES[w.type].air)},k:{value:TYPES[w.type].a}},vertexShader:V,
  fragmentShader:'varying vec3 p,w,e;uniform vec3 sd,c;uniform float k;void main(){float a=clamp(dot(normalize(w),-normalize(e)),0.,1.),g=dot(normalize(w),sd);a=pow(a*2.35,3.);vec3 o=mix(vec3(1.,.5,.26),c,smoothstep(-.12,.3,g))*min(a,1.)*smoothstep(-.32,.42,g)*k*.8;gl_FragColor=vec4(clamp(o,0.,2.),1.);}'});
export function ringMat(w){return new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,uniforms:{sd:{value:sunDir},c:{value:new THREE.Color(PAL[w.type][w.type==='gas'?2:5])},q:{value:w.id*3.7}},vertexShader:'varying vec3 p,q;void main(){p=position;q=mat3(modelMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NOISE+`varying vec3 p,q;uniform vec3 sd,c;uniform float q_;void main(){float r=length(p.xy),x=fwidth(r)*60.;float b=.35+.65*ns(vec3(r*16.,1.,3.));b*=.75+.25*mix(ns(vec3(r*70.,2.,5.)),.5,smoothstep(.4,1.4,x));b*=smoothstep(1.45,1.475,r)*smoothstep(2.2,2.17,r)*(1.-.92*smoothstep(.022,.014,abs(r-1.88)))*(1.-.7*smoothstep(.010,.004,abs(r-1.66)));
   vec3 u=normalize(q)*r;float k=dot(u,sd),d=length(u-sd*k),sh=k<0.?smoothstep(.97,1.03,d):1.;gl_FragColor=vec4(mix(c,vec3(.98,.88,.70),.45)*(.03+.95*sh),clamp(b,0.,1.)*.86);}`.replace('uniform float q_;','')})}
export const ringed=w=>w.id===0||w.id===7||w.id===13;
export function setCity(m,w,mesh){const u=m.uniforms;u.cov.value=w.c;u.th.value=w.type==='gas'?-1:spread(w.c);if(w.owner>=0)u.own.value.set(EMPIRES[w.owner].c);else u.own.value.set('#d9d2c2');mesh.updateWorldMatrix(true,false);u.so.value.copy(sunDir).transformDirection(new THREE.Matrix4().copy(mesh.matrixWorld).invert())}
