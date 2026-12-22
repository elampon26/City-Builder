// Screen-space ambient shadow, sun shafts and a light grade, in one pass after the scene.
import * as THREE from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class AtmospherePass extends Pass{
  constructor(){super();
    this.rt=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});
    const D=this.shared={tD:{value:null},ip:{value:new THREE.Matrix4()},px:{value:new THREE.Vector2()},pj:{value:1},on:{value:1}};
    this.ao=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:D,depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:`
varying vec2 u;uniform sampler2D tD;uniform mat4 ip;uniform vec2 px;uniform float pj;
vec3 P(vec2 q){float z=texture2D(tD,q).r;vec4 p=ip*vec4(vec3(q,z)*2.-1.,1.);return p.xyz/p.w;}
void main(){float z=texture2D(tD,u).r;if(z>.99999){gl_FragColor=vec4(1.);return;}
 vec3 p=P(u),l=p-P(u-vec2(px.x,0)),r=P(u+vec2(px.x,0))-p,d=p-P(u-vec2(0,px.y)),t=P(u+vec2(0,px.y))-p;
 vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(t.z)?d:t));
 float R=2.6,rad=clamp(R*pj/-p.z,.004,.14),o=0.;float a=6.283*fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));
 for(int i=0;i<11;i++){float f=(float(i)+.6)/11.;float b=a+float(i)*2.4;vec2 q=u+vec2(cos(b)*px.x/px.y,sin(b))*rad*f;vec3 v=P(q)-p;float k=length(v);o+=max(0.,dot(v,n)/(k+.02)-.12)*smoothstep(R*1.5,0.,k);}
 gl_FragColor=vec4(vec3(clamp(1.-o/11.*2.3,0.,1.)),1.);}`}));
    this.u={...D,tC:{value:null},tA:{value:this.rt.texture},hp:{value:new THREE.Vector2()},sp:{value:new THREE.Vector3()},sc:{value:new THREE.Color()},ray:{value:0},ssr:{value:1},sea:{value:-3.5},mist:{value:.3},mc:{value:new THREE.Color()},T:{value:0},vi:{value:new THREE.Matrix4()},vm:{value:new THREE.Matrix4()},pm:{value:new THREE.Matrix4()}};
    this.mix=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:this.u,depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:`
varying vec2 u;uniform sampler2D tC,tA,tD;uniform mat4 ip;uniform vec2 hp;uniform vec3 sp,sc;uniform float ray,on,ssr,sea,mist,T;uniform vec3 mc;uniform mat4 vi,vm,pm;
vec3 P(vec2 q){float z=texture2D(tD,q).r;vec4 p=ip*vec4(vec3(q,z)*2.-1.,1.);return p.xyz/p.w;}
float hh(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float Z(vec2 q){float z=texture2D(tD,q).r;vec4 p=ip*vec4(0.,0.,z*2.-1.,1.);return p.z/p.w;}
void main(){vec4 c4=texture2D(tC,u);vec3 c=c4.rgb;float raw=texture2D(tD,u).r;bool wet=c4.a<.5&&raw<.99999;
 if(on>.5&&raw<.99999&&!wet){float z=Z(u),s=0.,w=.0001;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 q=u+(vec2(float(i),float(j))-1.5)*hp;float k=1./(.03+abs(Z(q)-z)/(-z)*12.);s+=texture2D(tA,q).r*k;w+=k;}
  float ao=mix(s/w,1.,smoothstep(120.,420.,-z));float lum=dot(c,vec3(.3,.55,.15));c*=mix(mix(vec3(.10,.12,.15),vec3(1.),ao),vec3(1.),smoothstep(.75,1.6,lum));}
 if(raw<.99999){vec3 vp=P(u),wp=(vi*vec4(vp,1.)).xyz,eye=vi[3].xyz;float D=length(vp);
  if(wet&&ssr>.5&&D<420.){ // the city mirrored in the water
   vec3 v=(wp-eye)/D;vec2 q=wp.xz;float s=.035+D*.0001,a=vn(q*vec2(.9,.9)+T*.5),b=vn(q*2.3-T*.6);vec3 n=normalize(vec3((a-.5)*s*2.+(b-.5)*s,1.,(vn(q*.9+37.-T*.45)-.5)*s*3.));
   vec3 r=reflect(v,n);r.y=max(r.y,.02);vec3 rv=mat3(vm)*r;float t=.7,st=.55,f=0.;vec3 hit=vec3(0.);float j=hh(gl_FragCoord.xy);t+=st*j;
   for(int i=0;i<30;i++){vec3 p=vp+rv*t;vec4 cp=pm*vec4(p,1.);vec2 su=cp.xy/cp.w*.5+.5;if(su.x<0.||su.x>1.||su.y<0.||su.y>1.||p.z>-.5)break;
    float dz=P(su).z-p.z;if(dz>0.&&dz<st*2.2+1.){for(int k=0;k<4;k++){st*=.5;vec3 m=vp+rv*(t-st);vec4 cm=pm*vec4(m,1.);vec2 sm=cm.xy/cm.w*.5+.5;if(P(sm).z-m.z>0.){t-=st;su=sm;}}
     vec4 h=texture2D(tC,su);if(h.a>.5){hit=h.rgb;vec2 e=smoothstep(vec2(0.),vec2(.07),su)*smoothstep(vec2(0.),vec2(.07),1.-su);f=e.x*e.y;}break;}
    st*=1.13;t+=st;}
   float F=.10+.9*pow(1.-max(dot(n,-v),0.),3.2);c=mix(c,min(hit,vec3(3.))*vec3(.86,.95,.96),f*clamp(F,0.,.82)*smoothstep(420.,300.,D));}
  float h=max(wp.y-sea,0.),m=(1.-exp(-max(D-25.,0.)*.0075))*exp(-h*.16)*mist*(.55+.9*vn(wp.xz*.021+T*.05));c=mix(c,mc,clamp(m,0.,.7));}
 if(ray>.01){vec2 d=(sp.xy-u)/18.;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.067,.0058)))),a=0.;for(int i=0;i<18;i++){vec2 q=u+d*(float(i)+j);a+=step(.99999,texture2D(tD,q).r)*step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);}
  float f=exp(-length((sp.xy-u)*vec2(1.5,1.))*2.4);c+=sc*a/18.*f*ray*.34;}
 vec2 v=u-.5;c*=1.-dot(v,v)*.42;float l=dot(c,vec3(.25,.6,.15));c=mix(vec3(l),c,1.1);gl_FragColor=vec4(max(c,0.),1.);}`}));
  }
  setSize(w,h){const a=Math.ceil(w/2),b=Math.ceil(h/2);this.rt.setSize(a,b);this.shared.px.value.set(1/a,1/b);this.u.hp.value.set(1/a,1/b)}
  render(R,wb,rb){this.shared.tD.value=rb.depthTexture;this.u.tC.value=rb.texture;const c=this.cam;this.shared.ip.value.copy(c.projectionMatrixInverse);this.u.vi.value.copy(c.matrixWorld);this.u.vm.value.copy(c.matrixWorldInverse);this.u.pm.value.copy(c.projectionMatrix);this.shared.pj.value=c.projectionMatrix.elements[5]*.5;
    if(this.shared.on.value){R.setRenderTarget(this.rt);this.ao.render(R)}R.setRenderTarget(this.renderToScreen?null:wb);this.mix.render(R)}
}

/* the last step: a little sharpness, tone, a warm and teal grade, darker corners, and fine grain so dark skies never band */
export class FinishPass extends OutputPass{constructor(){super();Object.assign(this.uniforms,{px:{value:new THREE.Vector2(.001,.001)},vig:{value:.5},T:{value:0}});const m=this.material;let f=m.fragmentShader;
  f=f.replace('uniform sampler2D tDiffuse;','uniform sampler2D tDiffuse;uniform vec2 px;uniform float vig,T;float hf(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}');
  f=f.replace(/gl_FragColor = texture2D\( tDiffuse, vUv \);/,`gl_FragColor=texture2D(tDiffuse,vUv);{vec3 c=gl_FragColor.rgb,a=texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb,b=texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb,d=texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb,e=texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb;vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));gl_FragColor.rgb=clamp(c+(c*4.-a-b-d-e)*.16,lo,hi);vec2 v=(vUv-.5)*vec2(1.,.92);float r=dot(v,v);gl_FragColor.rgb*=1.-vig*smoothstep(.10,.52,r);}`);
  const i=f.lastIndexOf('}');f=f.slice(0,i)+`{vec3 c=clamp(gl_FragColor.rgb,0.,1.);float l=dot(c,vec3(.25,.62,.13));c=mix(c,c*c*(3.-2.*c),.16);c+=vec3(-.004,.006,.010)*(1.-smoothstep(0.,.42,l));c*=mix(vec3(1.),vec3(1.022,1.004,.968),smoothstep(.35,.95,l));c=mix(vec3(l),c,1.05);vec2 g=gl_FragCoord.xy+fract(T)*61.7;float n=hf(g)+hf(g+17.3)-1.;gl_FragColor.rgb=c+n*(.0045+.010*(1.-l)*smoothstep(0.,.25,l));}\n}`;m.fragmentShader=f;m.needsUpdate=true}
  setSize(w,h){this.uniforms.px.value.set(1/w,1/h)}}
