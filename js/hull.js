// The finish on every ship and station: ivory enamel, polished gold, colored livery, dark glass and lit windows.
import * as THREE from 'three';
import {U} from './material.js';
export const PART={enamel:0,gold:1,livery:2,glass:3,windows:4,glow:5,steel:6,garden:7,lamp:8};
export const hull=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.4,metalness:0});
hull.customProgramCacheKey=()=>'gilded-hull';
hull.onBeforeCompile=s=>{
  s.uniforms.uT=U.uT;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float part;attribute vec4 aInfo;varying float vPart;varying vec4 vI;varying vec3 vP,vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPart=part;vI=aInfo;vP=position;vO=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uT;varying float vPart;varying vec4 vI;varying vec3 vP,vO;float gR,gM;vec3 gE;
float hh(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float seam(float c,float p){float q=c/p,x=fwidth(q);return smoothstep(.012+x,.004,abs(fract(q)-.5))*(1.-smoothstep(.06,.22,x));}
vec3 finish(vec3 own){
  int P=int(vPart+.5);vec3 a=abs(vO);float side=a.z>a.y?vP.y:vP.z;vec3 c=vec3(.86,.815,.72);gR=.30;gM=.0;gE=vec3(0.);
  float pl=floor(vP.x/.74+.5),pr=floor(side/.46+.5),tn=hh(vec2(pl,pr)+vI.x*7.);float sm=max(seam(vP.x,.74),seam(side+hh(vec2(pl,2.))*.2,.46));
  if(P==0){c*=.95+.08*tn;c*=1.-.20*sm;gR=.22+.14*tn;}
  else if(P==1){c=vec3(1.,.70,.34);gM=1.;gR=.24;gE=c*vec3(.13,.115,.09);}
  else if(P==2){c=own*own*.50+own*.05;c*=.92+.12*tn;c*=1.-.24*sm;gR=.22;gM=.35;gE=c*.05;}
  else if(P==3){c=vec3(.012,.045,.055);gR=.05;gM=.35;float f=smoothstep(.45,.0,abs(fract(vP.x*1.9)-.5));gE=vec3(1.,.62,.28)*.05*f;}
  else if(P==4){vec2 q=vec2((a.x>.7?vP.z:vP.x)/.105,(a.y>.8?vP.z:vP.y)/.125),i=floor(q),f=fract(q),x=fwidth(q);float fr=1.-smoothstep(.3,.8,max(x.x,x.y));float w=step(.2,f.x)*step(f.x,.8)*step(.25,f.y)*step(f.y,.78),on=step(.34,hh(i+vI.x*31.));c=vec3(.05,.065,.07);gR=.35;gM=.4;gE=mix(vec3(1.,.70,.38),vec3(.62,.95,.92),step(.86,hh(i*1.7+2.)))*mix(.20,w*on*(.55+.75*hh(i+4.)),fr)*1.15;}
  else if(P==5){c=own;gE=(own*own*1.5+vec3(.35))*(1.15+.15*sin(uT*4.+vI.x*40.));}
  else if(P==6){c=vec3(.115,.125,.13)*(.85+.4*tn);c*=1.-.4*sm;gM=.75;gR=.40;}
  else if(P==7){float n=hh(floor(vP.xz*9.))*.5+hh(floor(vP.xz*4.))*.5;c=mix(vec3(.05,.15,.05),vec3(.20,.36,.11),n);gR=.9;gE=c*.12;}
  else{c=vec3(1.,.8,.5);gE=vec3(1.,.60,.26)*1.5;}
  return c;}`)
  .replace('#include <color_fragment>','diffuseColor.rgb=finish(vColor.rgb);').replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;')
  .replace('#include <opaque_fragment>','float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.5);outgoingLight=min(outgoingLight-totalEmissiveRadiance,vec3(2.2))+min(totalEmissiveRadiance,vec3(3.))+vec3(.16,.34,.38)*rim*.26;\nif(!(outgoingLight.r<9.&&outgoingLight.g<9.&&outgoingLight.b<9.))outgoingLight=vec3(0.);\n#include <opaque_fragment>');
};
/* a dark studio with long soft lights, so gold and enamel have something elegant to reflect */
export function studio(R){const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(10,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;float bar(vec3 n,vec3 c,vec3 u,float a,float b){vec3 r=normalize(cross(u,c)),v=cross(c,r);float z=dot(n,c);vec2 q=vec2(dot(n,r),dot(n,v))/max(z,.001);return z>0.?smoothstep(a,a*.72,abs(q.x))*smoothstep(b,b*.72,abs(q.y)):0.;}
  void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.020,.035,.045),vec3(.07,.14,.17),smoothstep(-.4,.9,n.y));c+=vec3(.34,.20,.10)*smoothstep(.35,-.7,n.y)*.6;
  c+=vec3(1.,.93,.82)*3.6*bar(n,normalize(vec3(.72,.55,.42)),vec3(0.,1.,0.),.55,.34);c+=vec3(.55,.85,.95)*1.5*bar(n,normalize(vec3(-.8,.25,-.4)),vec3(0.,1.,0.),.16,1.1);c+=vec3(1.,.80,.55)*1.2*bar(n,normalize(vec3(.1,.35,1.)),vec3(0.,1.,0.),1.6,.05);c+=vec3(.7,.85,.9)*.9*bar(n,normalize(vec3(0.,1.,-.1)),vec3(1.,0.,0.),.20,1.4);gl_FragColor=vec4(c,1.);}`})));
  const pm=new THREE.PMREMGenerator(R),t=pm.fromScene(s,.015).texture;pm.dispose();return t}
