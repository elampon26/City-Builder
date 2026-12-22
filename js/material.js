import * as THREE from 'three';

/* ───────── One shader dresses everything: stone, glass, brass, foliage, streets ───────── */
export const U={uT:{value:0},uNight:{value:0},uView:{value:99},uCut:{value:999},uDay:{value:1},uUrban:{value:0},uRoom:{value:1},uSea:{value:-999},uC2:{value:new THREE.Color()},uC3:{value:new THREE.Color()},uPave:{value:60}};
export function makeMat(hull=false){
const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,metalness:0}),D=hull?'#define HULL\n':'';mat.customProgramCacheKey=()=>hull?'hull':'city';
mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>',D+`#include <common>
attribute float part;attribute vec4 aInfo;varying float vPart;varying vec4 vInfo;varying vec3 vL,vLN,vW,vE;`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));

#ifdef HULL
vL=position*3.4;
#else
vL=position*sc;
#endif
vLN=normal;vPart=part;vInfo=aInfo;vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vec3 dd=vW-cameraPosition;vE=vec3(dot(dd,instanceMatrix[0].xyz)/sc.x,dd.y,dot(dd,instanceMatrix[2].xyz)/sc.z);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',D+`#include <common>
uniform vec3 uC2,uC3;uniform float uPave;
uniform float uT,uNight,uView,uCut,uDay,uUrban,uRoom,uSea;varying float vPart;varying vec4 vInfo;varying vec3 vL,vLN,vW,vE;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float gRough,gMetal,gShade,gH;vec3 gEmit;
vec3 bump(vec3 n,vec3 p,float h,float f){vec3 a=dFdx(p),b=dFdy(p),x=cross(b,n),y=cross(n,a);float d=dot(a,x)*f;vec3 q=abs(d)*n-sign(d)*(dFdx(h)*x+dFdy(h)*y);float l=dot(q,q);return l>1e-14&&l<1e10?q/sqrt(l):n;}
vec3 dress(vec3 base){
#ifdef HULL
vec3 own=base;base=vec3(.80,.74,.63);
#endif
  int P=int(vPart+.5);float dep=clamp(vInfo.z,0.,1.),night=max(uNight,dep);
  gRough=.82;gMetal=0.;gH=0.;gEmit=vec3(0);gShade=max(.05,pow(.5,vInfo.z));
  float mood=smoothstep(.35,.65,vn(vW.xz*.055+vInfo.w*3.7));
  vec3 neon=mix(vec3(.16,.95,.78),vec3(1.,.34,.2),mood),lamp=mix(vec3(1.,.72,.4),neon,dep*.75);
  float gy=vL.y<-.01&&P<8?vL.y+11.:vL.y;float ao=mix(.5,1.,smoothstep(0.,3.5,gy));vec3 c=base;
  if(P==0){
    float u=dot(vL.xz,normalize(vec2(-vLN.z,vLN.x)+1e-5)),v=vL.y;
    vec2 g=vec2(u/.46,v/.52);vec2 fw=fwidth(g);float far=smoothstep(.35,.95,max(fw.x,fw.y)),near=1.-smoothstep(.04,.16,max(fw.x,fw.y));
    vec2 id=floor(g),f=fract(g);
    float strip=smoothstep(.2,.2+fw.x+.02,f.x)*smoothstep(.8,.8-fw.x-.02,f.x);
    float pane=strip*smoothstep(.3,.3+fw.y+.02,f.y);
    float mull=near*max(smoothstep(.05,.02,abs(f.x-.5)),smoothstep(.05,.02,abs(f.y-.66)));
    float zig=strip*(1.-smoothstep(.27,.3,f.y))*near*smoothstep(.07,.03,abs(f.y-.15-.22*(abs(f.x-.5)-.15)*2.));
    strip=mix(strip,.58,far);pane=mix(pane,.4,far);
    float big=smoothstep(.93,.99,fract(u/2.3+.5));
    float stain=vn(vec2(u*1.7+vInfo.x*40.,v*.16)),grain=vn(vec2(u*9.,v*9.)),course=near*smoothstep(.93,.98,fract(v/.26));
    c=base*(.86+.24*stain)*(1.-.10*near*grain);c=mix(c,base*vec3(.70,.67,.63),strip*.75);c=mix(c,vec3(.74,.52,.26),zig*.85);c*=1.-.2*big-.16*course*(1.-strip);
    float rnd=h21(id+vInfo.x*91.),col=h21(vec2(floor(g.x/3.),vInfo.x*37.));
    vec3 glass=mix(vec3(.045,.10,.115),vec3(.16,.27,.29),h21(id*2.3+vInfo.x*11.)*.55+.25*f.y);c=mix(c,glass,pane*.94);c=mix(c,vec3(.36,.27,.16),mull*pane);
    float on=step(1.-vInfo.y*(.45+.8*col),rnd);on=mix(on,vInfo.y*.6,far);
    float room=1.;
    if(near>.01&&uRoom>.5){ // look into the rooms when the camera is close
      vec3 N=normalize(vLN);float du=dot(vE.xz,vec2(-N.z,N.x)),dv=vE.y,dn=max(-dot(vE.xz,N.xz),.001),px=f.x*.46,py=f.y*.52;
      float tx=(du>0.?.46-px:px)/max(abs(du),1e-4),ty=(dv>0.?.52-py:py)/max(abs(dv),1e-4),tn=.55/dn,tt=min(tn,min(tx,ty));vec2 hp=vec2(px+du*tt,py+dv*tt);
      float back=step(tn,tt+1e-5),sh=back>.5?.85:(ty<=tx?(dv>0.?1.5:.32):.5);
      sh*=1.-.6*back*step(hp.y,.12+.16*h21(floor(vec2(hp.x*9.,1.))+id));sh*=1.15-.45*dn*tt/.55;room=mix(1.,sh,near);
      c=mix(c,mix(vec3(.30,.21,.13),vec3(.17,.23,.22),h21(id+3.1))*sh,pane*(1.-mull)*near*.42);
    }
    float blind=mix(1.,step(f.y,.42+.6*h21(id+7.7))*.55+.45,near);
    vec3 wl=mix(vec3(1.,.62,.29),vec3(.78,.93,.86),step(.84,h21(id*1.7+vInfo.x)));wl=mix(wl,neon*1.2,dep*.55*step(.5,h21(id.yx+3.)));
    gEmit+=wl*pane*(1.-mull*.8)*blind*room*on*night*(.3+.8*rnd);
    gRough=mix(.86,.12,pane*(1.-mull));gMetal=pane*.3+zig*.7;gH=((1.-strip)*.05-pane*.035+zig*.02+big*.03)*(1.-far)*.8;
  }else if(P==1){c=vec3(.90,.65,.33)*(.86+.2*vn(vL.xy*4.+vL.z*3.));gMetal=.94;gRough=.27;gEmit=vec3(1.,.6,.25)*.025*night;}
  else if(P==2){c=base*.78*(.84+.3*vn(vL.xz*2.+vL.y));gRough=.9;
    if(vLN.y>.7){vec2 q=vL.xz/.62+vInfo.x*9.,fq=fract(q),wq=fwidth(q);float ff=1.-smoothstep(.2,.7,max(wq.x,wq.y)),r=h21(floor(q));float ln=smoothstep(.07,.03,min(fq.x,fq.y));c*=1.-.22*ln*ff;
      float sk=step(.86,r)*step(.22,fq.x)*step(fq.x,.8)*step(.22,fq.y)*step(fq.y,.8)*ff;c=mix(c,vec3(.12,.22,.23),sk);gEmit+=lamp*sk*night*.5;gRough=mix(.9,.25,sk);c=mix(c,vec3(.36,.38,.33),step(.7,r)*step(r,.78)*.6*ff);}
    else{float cr=smoothstep(.93,.98,fract(vL.y/.4));c*=1.-.14*cr;gH=-cr*.01;}}
  else if(P==3){c=vec3(1.,.85,.6);gEmit=vec3(1.,.55,.2)*(.3+.75*night);}
  else if(P==4){float n=vn(vW.xz*2.6)+.5*vn(vW.xz*6.+vW.y);c=mix(vec3(.035,.085,.035),vec3(.17,.25,.085),n*.7);gRough=.95;gEmit=vec3(.2,.5,.2)*.02*night;}
  
#ifdef HULL
  else if(P==5){c=own;gEmit=own*own*(1.5+.4*sin(uT*3.+vInfo.x*30.));}
  else if(P==7){c=own*.62;gMetal=.65;gRough=.32;}
#endif
  else if(P==5){float bn=step(.35,fract(vL.y*1.4))*step(.12,fract((abs(vLN.x)>abs(vLN.z)?vL.z:vL.x)*1.1));c=mix(vec3(.34,.30,.24),vec3(.10,.17,.18),bn);gRough=mix(.6,.14,bn);gMetal=bn*.3;gEmit=mix(vec3(1.,.66,.32),vec3(.55,.90,.88),step(.8,vInfo.x))*bn*(.05+.85*night);}
  else if(P==6){c=vec3(1.,.5,.4);gEmit=vec3(1.,.22,.1)*(.5+.9*night);}
  else if(P==7){float k=fract(vInfo.x*7.31+vInfo.x*vInfo.x*3.7),u=atan(vLN.z,vLN.x),st=vn(vL.xz*3.+vL.y*2.),rb=abs(fract(u*3.8197)-.5),wr=fwidth(u*3.8197),rib=smoothstep(.10+wr,.02,rb)*(1.-smoothstep(.2,.6,wr)),bd=smoothstep(.06,.02,abs(fract(vL.y*.42)-.5))*(1.-smoothstep(.1,.35,fwidth(vL.y*.42)));
    if(k<.34){c=vec3(.80,.755,.66)*(.90+.14*st);gMetal=.06;gRough=.26;}else if(k<.58){c=vec3(.215,.150,.095)*(.8+.5*st);gMetal=.82;gRough=.34;}else if(k<.80){c=vec3(.80,.64,.41)*(.88+.2*st);gMetal=.90;gRough=.30;}else{c=mix(vec3(.17,.29,.265),vec3(.32,.45,.40),st)*(.9+.2*st);gMetal=.35;gRough=.52;}
    float g=max(rib,bd);c=mix(c,vec3(.86,.62,.30),g*.75);gMetal=mix(gMetal,.92,g*.75);gRough=mix(gRough,.26,g*.7);gH=-rib*.03;gEmit=c*vec3(1.,.72,.42)*night*.05;}
  else if(P==8){
    float r=length(vW.xz),s=mod(atan(vW.z,vW.x)+6.2831853,6.2831853)/.78539816;
    float rc=0.,n=0.;if(r>8.&&r<26.){float i=floor((r-8.)/6.);rc=11.+6.*i;n=i+1.;}else if(r>29.&&r<47.){float i=floor((r-29.)/6.);rc=32.+6.*i;n=4.+i;}
    float f=fract(s),arc=f*.78539816*r,side=min(f,1.-f)*.78539816*r,pad=0.,edge=0.;
    if(n>0.){float A=.78539816*rc,w=(A-2.4)/n,q=f*A-1.2,l=mod(q,w)-w*.5,d=min(w*.5-.3-abs(l),2.62-abs(r-rc));if(q>0.&&q<A-2.4){pad=smoothstep(0.,.08,d);edge=pad*(1.-smoothstep(.1,.22,d));}}
    if(r<7.2){pad=1.;edge=smoothstep(6.8,6.95,r)*smoothstep(7.2,7.1,r);float ray=abs(fract(s*2.)-.5);c=vec3(.62,.57,.47)*(.8+.25*step(.25,ray));}
    else c=mix(vec3(.15,.17,.17),vec3(.55,.51,.43)*(.9+.2*vn(vW.xz*1.3)),pad);
    c=mix(c,vec3(.72,.5,.24),edge*.8);
    float road=1.-pad,L=0.;
    if(r>8.){
      float lm=smoothstep(.16,.02,abs(side-1.05))*smoothstep(.32,.1,abs(fract(r/1.5)-.5));L+=lm*1.3;
      float rl=(smoothstep(.16,.02,abs(r-26.3))+smoothstep(.16,.02,abs(r-28.7)))*smoothstep(.32,.1,abs(fract(arc/1.5)-.5));L+=rl*1.3;
      float dir=f<.5?1.:-1.,k=fract(r*.09*dir-uT*.22+floor(s+.5)*.37);
      float car=smoothstep(.22,.04,abs(side-.42))*smoothstep(.0,.1,k)*smoothstep(.16,.1,k);
      float k2=fract(s*.9*(r<27.5?1.:-1.)-uT*.05);k2=fract(k2*3.);car+=smoothstep(.3,.05,abs(abs(r-27.5)-.5))*smoothstep(0.,.12,k2)*smoothstep(.2,.12,k2);
      gEmit+=mix(vec3(1.,.8,.5),vec3(1.,.35,.2),step(0.,dir)*.7)*car*(.2+.9*night);
    }
    gEmit+=lamp*L*(.05+.8*night)+lamp*c*road*night*.3+lamp*c*pad*night*.07;gRough=mix(.55,.8,pad);ao=1.;
  }else if(P==9){float v=vL.y;float b=smoothstep(.1,.02,abs(v+.5));float d=smoothstep(.35,.2,abs(fract((atan(vW.z,vW.x)*length(vW.xz)+vW.y*0.)/1.1)-.5));c=mix(vec3(.66,.6,.49),vec3(.7,.48,.23),step(-.16,v)+step(v,-.86));gEmit=lamp*b*d*(.1+.9*max(night,.2));ao=1.;gShade=max(gShade,.5);}
  else if(P==10){c=vec3(.2,.22,.21);vec2 q=fract(vW.xz/2.6)-.5;float l=smoothstep(.12,.04,length(q))*step(.45,h21(floor(vW.xz/2.6)));gEmit=neon*l*.9;gShade=.4;ao=1.;}
  else if(P==16){ // open ground giving way to city paving
    float r=length(vW.xz),n=vn(vW.xz*.045),n2=vn(vW.xz*.4),sl=1.-vLN.y;
    float n3=vn(vW.xz*1.7),n4=vn(vW.xz*.012+3.);vec3 lowc=mix(base,uC2,smoothstep(.35,.7,n*.6+n2*.25+n4*.2));vec3 wild=pow(lowc,vec3(1.35))*(.62+.40*n2+.18*n3);wild*=mix(.72,1.12,smoothstep(.35,.65,n4));vec3 rk=mix(base,vec3(.42,.38,.33),.7)*(.50+.45*n2+.25*n3);wild=mix(wild,rk,smoothstep(.10,.30,sl+n2*.06));wild=mix(wild,uC3,smoothstep(64.,104.,vW.y+n*26.-sl*50.)*.85);
    float pv=smoothstep(uPave+7.,uPave-7.,r+(n-.5)*46.);vec2 b=abs(fract(vW.xz/35.+.5)-.5)*35.,g=abs(fract(vW.xz/7.+.5)-.5)*7.;
    float av=smoothstep(2.6,2.3,min(b.x,b.y)),st=smoothstep(.62,.5,min(g.x,g.y)),along=b.x<b.y?vW.z:vW.x,sd=b.x<b.y?vW.x:vW.z;
    vec3 pav=mix(vec3(.50,.47,.40)*(.85+.25*n2),vec3(.13,.15,.16),max(av,st*.8));pav=mix(pav,vec3(.70,.49,.24),smoothstep(.12,.04,abs(min(b.x,b.y)-2.45)));
    c=mix(wild,pav,pv);gRough=mix(.95,.45,av*pv);ao=1.;gShade=1.;
    float ln=min(b.x,b.y),k=fract(along*.05*(fract(sd/35.+.5)>.5?1.:-1.)-uT*.35+h21(floor(vW.xz/35.+.5)));
    float car=smoothstep(.34,.1,abs(ln-1.1))*smoothstep(0.,.1,k)*smoothstep(.2,.1,k),dots=smoothstep(.22,.05,abs(ln-2.05))*smoothstep(.3,.12,abs(fract(along/2.2)-.5));
    gEmit=pv*(vec3(1.,.72,.4)*(car*(.3+1.4*night)+dots*(.1+1.1*night))+pav*vec3(1.,.6,.3)*night*.22);
    float R2=length(vW.xz),ray=smoothstep(.12,.0,abs(fract(atan(vW.z,vW.x)*3.8197)-.5)*R2*.26);if(R2<19.){c=mix(vec3(.58,.54,.45),vec3(.70,.49,.24),max(ray,smoothstep(.3,.1,abs(R2-18.3))));gEmit=vec3(1.,.66,.32)*ray*night*.5*step(8.,R2);}
    gH=n2*.25*(1.-pv);
  }
  else if(P==14){
    float r=length(vW.xz),h=vW.y,sl=1.-vLN.y,n=vn(vW.xz*.06),n2=vn(vW.xz*.45),n3=vn(vW.xz*2.4);
    c=mix(vec3(.13,.235,.075),vec3(.30,.36,.13),n*.6+n2*.4)*(.8+.3*n3);
    c=mix(c,vec3(.40,.37,.18),smoothstep(.62,.85,vn(vW.xz*.022+4.))*.7);
    float wood=smoothstep(.45,.62,vn(vW.xz*.03+9.))*smoothstep(330.,250.,r)*0.+smoothstep(230.,330.,r)*smoothstep(.42,.58,n);c=mix(c,vec3(.075,.15,.07)*(.7+.6*n2),wood*.85*smoothstep(95.,60.,h));
    c=mix(c,vec3(.36,.33,.28)*(.75+.4*n2),smoothstep(.16,.36,sl+n2*.08)+smoothstep(75.,115.,h+n*30.)*.7);
    c=mix(c,vec3(.86,.89,.9),smoothstep(100.,128.,h+n*26.-sl*40.));
    c=mix(c,vec3(.66,.57,.40)*(.85+.25*n3),smoothstep(-1.3,-2.6,h+n2*.8));
    float ur=smoothstep(uUrban+9.,uUrban-6.,r+n*22.)*step(70.,r)*smoothstep(-2.4,-1.4,h);vec2 b=abs(fract(vW.xz/9.)-.5);float rd=smoothstep(.43,.47,max(b.x,b.y));
    c=mix(c,mix(vec3(.40,.375,.32)*(.85+.3*n2),vec3(.13,.145,.145),rd),ur);gEmit=vec3(1.,.62,.3)*rd*night*ur*.45*smoothstep(.3,.7,vn(vW.xz*.5));
    gRough=.95;ao=1.;gShade=1.;gH=(n3*.12+n2*.4)*smoothstep(260.,60.,length(vViewPosition))*(1.-ur);
  }
  else if(P==15){float n=vn(vL.xz*5.+vL.y*4.+vInfo.x*20.);c=base*(.62+.7*n)*mix(.55,1.15,clamp(vL.y*.42,0.,1.));gRough=.95;ao=1.;gEmit=lamp*c*night*vInfo.y*.35;}
  else if(P==11){c=vec3(.07,.1,.1);gRough=.5;}
  else if(P==12){vec2 q=vW.xz*.35;float n=vn(q+uT*.25)*.6+vn(q*2.3-uT*.3)*.4;c=mix(vec3(.03,.13,.14),vec3(.08,.26,.26),n);gRough=.16;gMetal=.5;gEmit=lamp*pow(n,7.)*night*.2;ao=1.;gShade=1.;}
  else if(P==13){float n=vn(vW.xz*.09);vec2 b=abs(fract(vW.xz/9.)-.5);float rd=smoothstep(.44,.47,max(b.x,b.y));c=mix(vec3(.38,.36,.31),vec3(.2,.27,.25),n);c=mix(c,vec3(.12,.14,.14),rd);gEmit=vec3(1.,.66,.35)*rd*night*.5*smoothstep(.3,.7,vn(vW.xz*.5));ao=1.;}
#ifndef HULL
  if(P!=14&&P!=15&&P!=16)gEmit+=c*lamp*night*(1.-smoothstep(0.,4.,gy))*.17*step(vPart,7.5);
  gEmit+=c*neon*dep*step(vPart,9.5)*(.022+.16*(1.-smoothstep(0.,5.,gy)))*max(.3,1.-.1*vInfo.z);
  float cl=smoothstep(.36,.62,vn(vW.xz*.0105+uT*.012)*.7+vn(vW.xz*.031+uT*.02)*.3);gShade*=mix(1.,mix(.62,1.05,cl),uDay*(1.-dep));
#else
  ao=1.;
#endif
  return c*ao;
}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
if(vInfo.w>uView+.5&&vW.y>uCut&&length(vW.xz)<60.)discard;
float rv=2.;if(vInfo.x<-.5&&vInfo.y<.999){float R=length(vW.xz);rv=vL.y<-1.05?.5*(vL.y+11.)/11.:.34*vn(vW.xz*.8)+.62*(R<8.01?R/8.:fract(mod(atan(vW.z,vW.x)+6.2831853,6.2831853)/.78539816));if(rv>vInfo.y)discard;rv=vInfo.y-rv;}
diffuseColor.rgb=dress(diffuseColor.rgb);
if(rv<.05)gEmit+=vec3(1.,.55,.18)*(1.-rv/.05)*2.2;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=gRough;')
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=gMetal;')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(gH!=0.)normal=bump(normal,-vViewPosition,gH,faceDirection);')
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gEmit;')
  .replace('#include <opaque_fragment>','outgoingLight=min((outgoingLight-totalEmissiveRadiance)*gShade,vec3(1.7))+min(totalEmissiveRadiance,vec3(3.));\nif(!(outgoingLight.r<9.&&outgoingLight.g<9.&&outgoingLight.b<9.))outgoingLight=vec3(0.);\n#include <opaque_fragment>');
};
return mat;}
