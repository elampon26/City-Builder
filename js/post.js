// Screen-space ambient shadow, sun shafts and a light grade, in one pass after the scene.
import * as THREE from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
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
    this.u={...D,tC:{value:null},tA:{value:this.rt.texture},hp:{value:new THREE.Vector2()},sp:{value:new THREE.Vector3()},sc:{value:new THREE.Color()},ray:{value:0}};
    this.mix=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:this.u,depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:`
varying vec2 u;uniform sampler2D tC,tA,tD;uniform mat4 ip;uniform vec2 hp;uniform vec3 sp,sc;uniform float ray,on;
float Z(vec2 q){float z=texture2D(tD,q).r;vec4 p=ip*vec4(0.,0.,z*2.-1.,1.);return p.z/p.w;}
void main(){vec3 c=texture2D(tC,u).rgb;float raw=texture2D(tD,u).r;
 if(on>.5&&raw<.99999){float z=Z(u),s=0.,w=.0001;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 q=u+(vec2(float(i),float(j))-1.5)*hp;float k=1./(.03+abs(Z(q)-z)/(-z)*12.);s+=texture2D(tA,q).r*k;w+=k;}
  float ao=mix(s/w,1.,smoothstep(120.,420.,-z));float lum=dot(c,vec3(.3,.55,.15));c*=mix(mix(vec3(.10,.12,.15),vec3(1.),ao),vec3(1.),smoothstep(.75,1.6,lum));}
 if(ray>.01){vec2 d=(sp.xy-u)/18.;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.067,.0058)))),a=0.;for(int i=0;i<18;i++){vec2 q=u+d*(float(i)+j);a+=step(.99999,texture2D(tD,q).r)*step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);}
  float f=exp(-length((sp.xy-u)*vec2(1.5,1.))*2.4);c+=sc*a/18.*f*ray*.34;}
 vec2 v=u-.5;c*=1.-dot(v,v)*.42;float l=dot(c,vec3(.25,.6,.15));c=mix(vec3(l),c,1.1);gl_FragColor=vec4(max(c,0.),1.);}`}));
  }
  setSize(w,h){const a=Math.ceil(w/2),b=Math.ceil(h/2);this.rt.setSize(a,b);this.shared.px.value.set(1/a,1/b);this.u.hp.value.set(1/a,1/b)}
  render(R,wb,rb){this.shared.tD.value=rb.depthTexture;this.u.tC.value=rb.texture;const c=this.cam;this.shared.ip.value.copy(c.projectionMatrixInverse);this.shared.pj.value=c.projectionMatrix.elements[5]*.5;
    if(this.shared.on.value){R.setRenderTarget(this.rt);this.ao.render(R)}R.setRenderTarget(this.renderToScreen?null:wb);this.mix.render(R)}
}
