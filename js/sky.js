// Sky over a planet's surface.
import * as THREE from 'three';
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
