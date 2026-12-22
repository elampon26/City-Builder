import * as THREE from 'three';
import {PI,G,SEC} from './data.js';

/* ───────── Geometry kit. Each face carries a part number the shader reads. ───────── */
export class Kit{
  p=[];n=[];k=[];
  add(g,part,top=part,smooth=false){
    if(g.index)g=g.toNonIndexed();const Q=g.attributes.normal?.array.slice();g.computeVertexNormals();const P=g.attributes.position.array,N=g.attributes.normal.array;
    for(let i=0;i<P.length;i+=9){if(isNaN(N[i])||!(N[i]||N[i+1]||N[i+2]))continue;const up=N[i+1]>.7,q=up?top:part,W=smooth&&Q&&(!up||smooth===2)?Q:N;for(let j=0;j<9;j++){this.p.push(P[i+j]);this.n.push(W[i+j]);}this.k.push(q,q,q);}
    return this;}
  box(x,y,z,w,h,d,part=0,top=2,tp=1,m){const g=new THREE.BoxGeometry(w,h,d),a=g.attributes.position;
    if(tp!==1)for(let i=0;i<a.count;i++)if(a.getY(i)>0)a.setXYZ(i,a.getX(i)*tp,a.getY(i),a.getZ(i)*tp);
    g.translate(0,h/2,0);if(m)g.applyMatrix4(m);g.translate(x,y,z);return this.add(g,part,top);}
  cyl(x,y,z,r0,r1,h,s=12,part=0,top=2){const g=new THREE.CylinderGeometry(r1,r0,h,s);g.translate(x,y+h/2,z);return this.add(g,part,top,part!==0&&s>=10);}
  sph(x,y,z,r,part=3,sy=1,s=10){const g=new THREE.SphereGeometry(r,s,Math.ceil(s*.7));g.scale(1,sy,1);g.translate(x,y,z);return this.add(g,part,part,2);}
  ring(x,y,z,R,r,part=1,rx=PI/2,rz=0){const g=new THREE.TorusGeometry(R,r,5,28);g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);return this.add(g,part,part,2);}
  done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('part',new THREE.Float32BufferAttribute(this.k,1));return g;}
}
export const rotY=a=>new THREE.Matrix4().makeRotationY(a),around=(n,f,o=0)=>{for(let i=0;i<n;i++){const a=i/n*2*PI+o;f(Math.cos(a),Math.sin(a),a,i);}};
export const SHAPES={
 /* growing towers: height runs 0..1 and is stretched to size */
 setback(k){k.box(0,0,0,4.4,.42,4.4).box(0,.42,0,3.5,.24,3.5).box(0,.66,0,2.5,.18,2.5).box(0,.84,0,1.5,.09,1.5,7,7,.7).cyl(0,.93,0,.2,.03,.22,6,1);
  [[.41,4.56],[.65,3.64],[.83,2.62]].forEach(([y,w])=>k.box(0,y,0,w,.011,w,1,1));
  around(4,(c,s,a)=>{k.box(c*2.2,0,s*2.2,.36,.52,1,2,1,1,rotY(-a)).box(c*1.75,.42,s*1.75,.3,.3,.7,2,1,1,rotY(-a)).box(c*1.25,.66,s*1.25,.24,.23,.44,1,1,1,rotY(-a));});},
 twin(k){k.box(0,0,0,4.6,.15,4.4).box(0,.15,0,4.7,.01,4.5,1,1);[-1,1].forEach(q=>k.box(q*1.25,.15,0,1.6,.7,3.6).box(q*1.25,.85,0,1.2,.08,2.6).box(q*1.25,.93,0,.7,.07,1.5,7,7,.6).box(q*1.25,.845,0,1.75,.01,3.75,1,1).box(q*2.08,.15,0,.16,.78,.7,1,1));
  k.box(0,.15,0,1,.6,2.4,7,7).box(0,.42,0,1.1,.02,2.8,3,3).box(0,.68,0,1.1,.02,2.8,3,3);},
 rotunda(k){k.cyl(0,0,0,2.25,2.25,.38,20).cyl(0,.38,0,1.8,1.8,.26,20).cyl(0,.64,0,1.3,1.3,.18,16).cyl(0,.82,0,1.05,.7,.06,16,7,7).cyl(0,.88,0,.7,.2,.06,16,7,7).cyl(0,.94,0,.1,.02,.2,6,1);
  [[.37,2.36],[.63,1.9],[.81,1.4]].forEach(([y,r])=>k.cyl(0,y,0,r,r,.012,20,1,1));around(8,(c,s,a)=>k.box(c*2.2,0,s*2.2,.34,.46,.3,2,1,1,rotY(-a)));},
 fluted(k){k.box(0,0,0,4.5,.12,4.5).box(0,.12,0,4.6,.01,4.6,1,1).box(0,.12,0,3.3,.72,3.3).box(0,.84,0,2.4,.07,2.4).box(0,.91,0,1.5,.05,1.5,7,7).cyl(0,.96,0,.13,.02,.24,6,1);
  around(4,(c,s,a)=>{for(let j=-2;j<3;j++)k.box(c*1.68-s*j*.7,.12,s*1.68+c*j*.7,.32,.74-Math.abs(j)*.05,.2,2,1,1,rotY(-a));});},
 lantern(k){k.cyl(0,0,0,2.45,2.45,.1,8).cyl(0,.1,0,2.52,2.52,.01,8,1,1).cyl(0,.1,0,1.85,1.75,.56,8).cyl(0,.66,0,2,2,.012,8,1,1);
  let r=1.62;for(let i=0;i<5;i++){const y=.67+i*.05;k.cyl(0,y,0,r,r*.93,.035,8,7,7).cyl(0,y+.035,0,r*.86,r*.86,.016,8,3,3);r*=.76;}
  k.cyl(0,.92,0,.24,.02,.3,8,1);around(8,(c,s,a)=>k.box(c*1.84,.1,s*1.84,.26,.6,.26,2,1,1,rotY(-a)),PI/8);},
 cross(k){k.box(0,0,0,4.5,.1,4.5).box(0,.1,0,4.6,.01,4.6,1,1).box(0,.1,0,4.3,.5,2).box(0,.1,0,2,.5,4.3).box(0,.6,0,3.3,.2,1.6).box(0,.6,0,1.6,.2,3.3).box(0,.1,0,2.7,.78,2.7).box(0,.88,0,1.9,.06,1.9).box(0,.94,0,1.2,.09,1.2,7,7,.35).cyl(0,1.02,0,.09,.02,.16,6,1);
  [[.6,4.4,2.1],[.8,3.4,1.7]].forEach(([y,a,b])=>k.box(0,y,0,a,.011,b,1,1).box(0,y,0,b,.011,a,1,1));k.box(0,.88,0,2.8,.011,2.8,1,1);
  around(4,(c,s,a)=>k.box(c*2.16,.1,s*2.16,.14,.54,.6,1,1,1,rotY(-a)).box(c*1.4,.6,s*1.4,.16,.3,.5,1,1,1,rotY(-a)));},
 cascade(k){[[4.5,.3,0],[3.7,.24,.3],[2.9,.2,.54],[2.1,.16,.74]].forEach(([w,h,y],i)=>{const o=(4.5-w)*.32;k.box(-o,y,-o,w,h,w,0,i<3?4:2).box(-o,y+h-.012,-o,w+.12,.012,w+.12,1,i<3?4:1);});k.box(-.76,.9,-.76,1.3,.07,1.3,7,7,.6).cyl(-.76,.97,-.76,.07,.02,.12,6,1);
  [[1.7,.3,1.7],[1.75,.3,.4],[.4,.3,1.75],[1.2,.54,.9],[.9,.54,1.25]].forEach(([x,y,z])=>k.box(x,y,z,.5,.035,.5,4,4,.6));},
 campanile(k){k.box(0,0,0,4.5,.2,4.5).box(0,.2,0,4.6,.01,4.6,1,1).box(0,.2,0,2.5,.52,2.5).box(0,.72,0,2.75,.014,2.75,1,1).box(0,.734,0,2.3,.1,2.3,2).box(0,.834,0,2.6,.012,2.6,1,1).box(0,.846,0,1.9,.05,1.9).box(0,.896,0,1.8,.15,1.8,7,7,.06).cyl(0,1.03,0,.07,.02,.14,6,1);
  around(4,(c,s,a)=>{const m=rotY(-a);const g=new THREE.CylinderGeometry(1,1,.08,20);g.rotateZ(PI/2);g.scale(1,.036,.8);g.applyMatrix4(m);g.translate(c*1.17,.786,s*1.17);k.add(g,3);for(let j=-1;j<2;j++)k.box(c*1.28-s*j*.95,.2,s*1.28+c*j*.95,.2,.5,.24,2,1,1,m);});},
 sunburst(k){k.box(0,0,0,4.5,.14,4.5).box(0,.14,0,4.6,.01,4.6,1,1).box(0,.14,0,3.6,.5,2.5).box(0,.14,0,2.6,.6,3.3).box(0,.64,0,3.75,.011,2.65,1,1).box(0,.74,0,2.75,.011,3.45,1,1);
  /* stepped half-round crown: flat fan plates, widest at the back, with a thin lit edge on each */
  [[1.7,.215,1.1,2],[1.32,.17,1.7,7],[.94,.125,2.3,2],[.56,.08,2.8,7]].forEach(([r,h,d,p])=>[[r,h,d,p],[r+.05,h+.004,d-.5,3]].forEach(([r,h,d,p])=>{const a=new THREE.Shape();a.moveTo(-r,0);for(let i=0;i<=24;i++){const t=PI-i/24*PI;a.lineTo(Math.cos(t)*r,Math.sin(t)*h)}a.lineTo(-r,0);const g=new THREE.ExtrudeGeometry(a,{depth:d,bevelEnabled:false});g.translate(0,.74,-d/2);k.add(g,p,p)}));
  for(let i=1;i<8;i++){const a=i/8*PI,c=Math.cos(a),q=Math.sin(a);[-1,1].forEach(z=>{const g=new THREE.BoxGeometry(.09,1,.09);g.translate(0,.5,0);g.scale(1,1.6,1);g.rotateZ(a-PI/2);g.scale(1,.127,1);g.translate(0,.74,z*.57);k.add(g,1)})}
  k.cyl(0,.98,0,.12,.02,.22,6,1);around(4,(c,q,a)=>{for(let j=-1;j<2;j++)k.box(c*(j?1.3:1.66)-q*j*1.05,.14,q*(j?1.3:1.66)+c*j*1.05,.26,.5,.22,2,1,1,rotY(-a))});},
 courtyard(k){[[0,1.65,4.6,1.3],[0,-1.65,4.6,1.3],[1.65,0,1.3,2],[-1.65,0,1.3,2]].forEach(([x,z,w,d],i)=>k.box(x,0,z,w,i<2?.62:.48,d).box(x,i<2?.62:.48,z,w+.14,.014,d+.14,1,1));
  [[1.65,1.65],[-1.65,1.65],[1.65,-1.65],[-1.65,-1.65]].forEach(([x,z],i)=>{const h=i?.8:1;k.box(x,0,z,1.5,h*.9,1.5).box(x,h*.9,z,1.64,.014,1.64,1,1).box(x,h*.9+.014,z,1.2,.12,1.2,7,7,.12);});
  k.box(0,0,0,2,.05,2,4,4).cyl(0,.05,0,.42,.42,.02,12,12,12);[[.6,.6],[-.6,.6],[.6,-.6],[-.6,-.6]].forEach(([x,z])=>k.sph(x,.14,z,.3,4,.32,7));},
 zig(k){k.box(0,0,0,4.7,.36,4.7).box(0,.36,0,4.8,.02,4.8,1,1).box(0,.36,0,3.7,.24,3.7).box(0,.6,0,2.7,.16,2.7,7,7,.8);[[-1,-1],[1,-1],[0,1.1]].forEach(([x,z])=>k.cyl(x,.3,z,.42,.3,.68,10,2,11).cyl(x,.97,z,.36,.36,.035,10,6,6));},
 silo(k){k.box(0,0,0,4.6,.2,4.6);[[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]].forEach(([x,z],i)=>k.cyl(x,.2,z,.95,.95,.5+i*.07,12,2,7).cyl(x,.7+i*.07,z,.95,.2,.1,12,7,7).cyl(x,.5,z,1,1,.03,12,1,1));k.box(0,.2,0,.8,.7,.8,0).box(0,.9,0,.5,.1,.5,6,6);},
 /* works, military, landmarks: true size */
 sun(k){k.cyl(0,0,0,2.4,2.1,1.1,16).cyl(0,1.1,0,2.2,2.2,.12,16,1,1).cyl(0,1.2,0,.5,.35,3.6,10,1).sph(0,5.6,0,1.05,3,1,14).ring(0,5.6,0,1.45,.07);around(10,(c,s,a)=>k.box(c*1.7,1.2,s*1.7,.12,6.2,.75,1,1,.45,rotY(-a).multiply(new THREE.Matrix4().makeRotationZ(-.16))));},
 mast(k){k.cyl(0,0,0,2.2,1.9,.9,12).cyl(0,.9,0,.95,.4,11.5,8,0).cyl(0,12.4,0,.3,.03,2.6,8,1);[4.2,7.4,10.4].forEach((y,i)=>{const r=2.3-i*.4;k.cyl(0,y,0,.6,r,.45,16,7,2).ring(0,y+.45,0,r,.08,5);});},
 gar(k){[[4.8,0,1.1],[3.8,1.1,1.1],[2.7,2.2,1.1],[1.6,3.3,1]].forEach(([w,y,h])=>k.box(0,y,0,w,h,w,0,4).box(0,y+h-.12,0,w+.12,.13,w+.12,1,4));around(10,(c,s,a,i)=>k.sph(c*(i%2?2.1:1.65),i%2?1.35:2.45,s*(i%2?2.1:1.65),.36,4,1.25,6));k.cyl(0,4.3,0,.9,.9,.1,12,12,12).sph(0,5.1,0,.7,4,1.2,7);},
 but(k){k.cyl(0,0,0,2.45,1.15,4.4,8,2).cyl(0,4.4,0,1.15,2.45,5,8,2).cyl(0,4.1,0,1.4,1.4,.6,8,1,1).cyl(0,4.3,0,1.46,1.46,.2,8,3,3);around(8,(c,s,a)=>k.box(c*1.7,0,s*1.7,.5,9.3,.25,1,1,1,rotY(-a)),PI/8);},
 grn(k){k.box(0,0,0,4,2.6,4).box(0,2.6,0,4.15,.16,4.15,1,1).box(0,2.6,0,2.2,3,2.2).box(0,5.6,0,2.4,.2,2.4,1,1).box(0,5.8,0,1.6,.9,1.6,7,7,.4).cyl(0,6.5,0,.08,.03,1.6,6,1);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z])=>k.cyl(x*1.9,0,z*1.9,.72,.62,4,10,2).cyl(x*1.9,4,z*1.9,.8,.1,.8,10,7,7).cyl(x*1.9,3.3,z*1.9,.7,.7,.14,10,6,6));},
 aeg(k){k.cyl(0,0,0,2.5,2.2,1.4,6).cyl(0,1.4,0,2.3,2.3,.14,6,1,1).cyl(0,1.5,0,1.3,.8,2,6,7);around(3,(c,s,a)=>k.box(c*1.9,1.4,s*1.9,.5,5.4,.7,2,1,.4,rotY(-a).multiply(new THREE.Matrix4().makeRotationZ(.17))));k.sph(0,5.3,0,.9,5,1,12).ring(0,5.3,0,1.35,.07).ring(0,5.3,0,1.35,.07,1,0);},
 dock(k){k.box(0,0,0,4.4,1.6,4.4).box(0,1.6,0,4.5,.14,4.5,1,1).box(0,1.6,0,1.5,13,1.5,0,2,.6).cyl(0,14.6,0,.2,.03,1.6,6,1);[[6.5,0],[10.5,PI/2]].forEach(([y,a])=>{k.box(0,y,0,7,.34,1.1,1,2,1,rotY(a));[-1,1].forEach(q=>{const x=Math.cos(a)*q*2.9,z=-Math.sin(a)*q*2.9;k.sph(x,y+.95,z,.55,7,.8,8).box(x,y+.8,z,.3,.12,1.7,5,5,1,rotY(a));});});},
 hel(k){k.cyl(0,0,0,2.5,2.3,2,12).cyl(0,2,0,2.45,2.45,.2,12,1,1).cyl(0,2.2,0,1.75,.95,21,12).cyl(0,23.2,0,1.9,1.9,.35,12,1,1).cyl(0,23.5,0,1.05,1.05,2.6,12,3,3).cyl(0,26.1,0,1.7,.2,1.6,12,7,7).cyl(0,27.6,0,.1,.02,2.4,6,1);around(6,(c,s,a)=>k.box(c*1.7,2,s*1.7,.8,14,.24,2,1,.5,rotY(-a)));around(8,(c,s)=>k.cyl(c*1.4,23.5,s*1.4,.09,.09,2.6,5,1));},
 orr(k){k.cyl(0,0,0,2.5,2.4,2.6,20).cyl(0,2.6,0,2.6,2.6,.16,20,1,1).cyl(0,2.7,0,2.3,1.1,1.4,20,7,7).cyl(0,4.1,0,.3,.2,3.2,8,1).sph(0,8,0,.95,3,1,14);},
 str(k){k.cyl(0,0,0,1.3,.8,14,10,0);for(let i=0;i<13;i++){const a=i*.62,y=.3+i*1.02,R=1.55-i*.045,c=Math.cos(a)*R,s=Math.sin(a)*R;k.box(c,y,s,2.2-i*.06,.5,1.5,2,4,1,rotY(-a)).sph(c*1.2,y+.72,s*1.2,.42,4,1,6);}k.sph(0,14.3,0,.95,4,.8,8);},
 umk(k){for(let i=0;i<9;i++){const x=(i%3-1)*1.5,z=(Math.floor(i/3)-1)*1.5,h=1+((i*7)%5)*.42;k.box(x,0,z,1.15,h,1.15,0).box(x,h*.6,z,1.45,.12,1.45,i%2?5:6);}k.box(0,3.1,0,5,.16,.5,1,1).box(0,0,0,.2,3.1,.2,1);},
 geo(k){k.cyl(0,0,0,2.4,2,1.6,14,2).cyl(0,1.6,0,1.9,1.9,.3,14,6,6).cyl(0,1.9,0,2,1.2,2.4,14,7,7).cyl(0,4.3,0,1,1,.35,14,6,6).cyl(0,4.6,0,1.2,.7,1.5,14,1,11);around(6,(c,s)=>k.cyl(c*2.1,0,s*2.1,.24,.24,4.6,7,1));},
 glo(k){k.box(0,0,0,4.6,.5,4.6,2,11);for(let i=-1;i<2;i++){k.box(i*1.5,.5,0,1,.6,4,1,4).box(i*1.5,2.6,0,.24,.14,4,5,5);for(let j=-1;j<2;j++)k.sph(i*1.5,1.3,j*1.3,.42,4,1,6);}[-2,2].forEach(z=>k.box(0,2.7,z,4.4,.12,.12,1,1));[[-2,-2],[2,-2],[-2,2],[2,2]].forEach(([x,z])=>k.box(x,0,z,.14,2.8,.14,1,1));},
 pier(k){k.box(0,0,0,3.4,9.3,3.4,2).box(0,3,0,3.6,.2,3.6,1,1).box(0,6,0,3.6,.2,3.6,1,1);},
crane(k){k.box(0,0,0,.16,3.4,.16,1,1).box(.7,3.2,0,3.4,.12,.14,1,1).box(-.75,2.85,0,.4,.34,.3,2,2).box(0,3.3,0,.12,.55,.12,1,1).box(1.9,1.9,0,.03,1.3,.03,11,11).box(1.9,1.7,0,.34,.2,.34,6,6);},
 tree(k){const b=(x,y,z,r,sy)=>{const g=new THREE.IcosahedronGeometry(r,1),P=g.attributes.position;for(let i=0;i<P.count;i++){const a=P.getX(i),c=P.getY(i),d=P.getZ(i),f=1+.13*Math.sin(a*7+c*5)*Math.cos(d*6);P.setXYZ(i,a*f+x,c*f*sy+y,d*f+z)}g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<P.count;i++){const v=new THREE.Vector3(P.getX(i)-x,(P.getY(i)-y)/sy,P.getZ(i)-z).normalize();N.setXYZ(i,v.x,v.y,v.z)}k.add(g,15,15,2)};k.cyl(0,0,0,.13,.09,.9,5,11);b(0,1.35,0,.78,.9);b(.38,1.05,.2,.5,.85);},
 pine(k){k.cyl(0,0,0,.12,.08,.5,5,11).cyl(0,.35,0,.72,.18,1,10,15,15).cyl(0,1,0,.54,.1,.85,10,15,15).cyl(0,1.6,0,.36,.01,.85,10,15,15);},
 spot(k){[[0,2.15,4.4,.13],[0,-2.15,4.4,.13],[2.15,0,.13,4.2],[-2.15,0,.13,4.2]].forEach(([x,z,w,d])=>k.box(x,0,z,w,.1,d,3,3));},
 lamp(k){k.cyl(0,0,0,.09,.05,1.15,6,1).cyl(0,1.12,0,.13,.13,.05,8,1,1).sph(0,1.27,0,.12,3,1.2,8).cyl(0,1.39,0,.13,.02,.09,8,7,7);},
 tuft(k){for(let i=0;i<5;i++){const a=i*1.3,x=Math.cos(a)*.16,z=Math.sin(a)*.16,t=[x*2.4,.42+.1*(i%3),z*2.4],w=[-Math.sin(a)*.05,Math.cos(a)*.05],g=new THREE.BufferGeometry();const A=[x-w[0],0,z-w[1]],B=[x+w[0],0,z+w[1]];g.setAttribute('position',new THREE.Float32BufferAttribute([...A,...B,...t,...B,...A,...t],3));k.add(g,15);}},
 rock(k){const g=new THREE.IcosahedronGeometry(1,1),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),f=1+.22*Math.sin(x*4+z*3)*Math.cos(y*5+x*2);P.setXYZ(i,x*f,y*f*.62,z*f*.85)}k.add(g,2,2);},
 gull(k){const w=(q)=>{const A=[.16,0,0],B=[-.16,0,0],t=[-.08,.55,q*.95],m=[.05,.16,q*.42];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...A,...B,...m,...B,...A,...m,...m,...B,...t,...B,...m,...t],3));k.add(g,15);};w(1);w(-1);k.box(0,-.05,0,.5,.1,.1,15,15,.5);},
 ship(k){k.box(0,-.4,0,7,1.5,1.7,11,2,1.06).box(3.9,-.1,0,1.6,1.25,1.1,11,2,.7).box(0,.55,0,7.3,.1,1.9,1,1).box(-.4,1.1,0,4.4,.7,1.2,0).box(-.5,1.8,0,3.2,.55,.95,0).box(1.2,2.35,0,.9,.5,.9,0,7);[-1.4,-.3].forEach(x=>k.cyl(x,2.2,0,.34,.3,1.5,12,7,11).cyl(x,3.25,0,.36,.36,.16,12,1,1));k.cyl(2.7,.8,0,.07,.03,3.6,6,1).cyl(-3,.8,0,.07,.03,2.8,6,1);},
 boat(k){k.box(0,0,0,1.7,.3,.55,2,1,.8).cyl(.1,.2,0,.035,.02,2,5,1);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([.05,.4,0,-.85,.45,.18,.05,2,0,.05,.4,0,.05,2,0,-.85,.45,.18,.16,.4,0,.85,.4,0,.13,1.7,0,.16,.4,0,.13,1.7,0,.85,.4,0],3));k.add(g,2);},
 far(k){k.box(0,0,0,5.5,.5,5.5,0).box(0,.5,0,4,.27,4,0).box(0,.77,0,2.4,.16,2.4,0).box(0,.93,0,1,.2,1,7,7,.2);},
 skiff(k){k.box(0,0,0,.95,.2,.36,7,1,.7).box(.3,.1,0,.2,.12,.28,3,3).box(-.5,.05,0,.12,.13,.3,6,6);},
 liner(k){const g=new THREE.SphereGeometry(1,16,10);g.scale(5,1.15,1.15);k.add(g,7);k.box(0,-1.5,0,3.4,.42,.7,3,2);k.box(0,-.05,0,9.9,.1,2.4,1,1,.98);k.box(-4.1,-1.5,0,1.3,3,.12,1,1,.6).box(-4.1,-.06,0,1.3,.12,3.2,1,1);},
 cutter(k){k.box(0,0,0,3.2,.5,.9,2,7,.5).box(.9,.4,0,1,.4,.4,0).box(-.6,.1,0,.9,.1,3,1,1,.6).box(-1.65,.1,.24,.15,.22,.22,5,5).box(-1.65,.1,-.24,.15,.22,.22,5,5);}
};
/* deck slabs: top street, frieze edge, lit underside, and columns to the deck below */
export function deckGeo(r0,r1,a1){
  const k=new Kit(),n=a1>6?40:10,sh=new THREE.Shape();
  const g=[],q=(a,b,c,d,part)=>{const f=new THREE.BufferGeometry();f.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));k.add(f,part);};
  const P=(r,a,y)=>[Math.cos(a)*r,y,Math.sin(a)*r],rs=r0?[r0,(r0+r1)/2,r1]:[.01,r1];
  for(let i=0;i<n;i++){const a=i/n*a1,b=(i+1)/n*a1;
    for(let j=0;j<rs.length-1;j++){q(P(rs[j],a,0),P(rs[j],b,0),P(rs[j+1],b,0),P(rs[j+1],a,0),8);q(P(rs[j],b,-1),P(rs[j],a,-1),P(rs[j+1],a,-1),P(rs[j+1],b,-1),10);}
    q(P(r1,a,0),P(r1,b,0),P(r1,b,-1),P(r1,a,-1),9);if(r0)q(P(r0,b,0),P(r0,a,0),P(r0,a,-1),P(r0,b,-1),9);}
  if(a1<6){q(P(r0,0,0),P(r1,0,0),P(r1,0,-1),P(r0,0,-1),9);q(P(r1,a1,0),P(r0,a1,0),P(r0,a1,-1),P(r1,a1,-1),9);
    [r0+.6,r1-.6].forEach(r=>{for(let i=0;i<4;i++){const a=(i+.02)/3*a1*.98,x=Math.cos(a+.012)*r,z=Math.sin(a+.012)*r;k.box(x,-G,z,.62,G-1,.62,2).box(x,-1.7,z,1.1,.7,1.1,1);}});
  }else around(8,(c,s)=>k.box(c*7.4,-G,s*7.4,.6,G-1,.6,2).box(c*7.4,-1.7,s*7.4,1,.7,1,1));
  return k.done();
}
export const geoOf=n=>{const k=new Kit();SHAPES[n](k);return k.done();};

