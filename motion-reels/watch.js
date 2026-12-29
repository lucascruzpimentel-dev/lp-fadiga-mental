import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const TAU=Math.PI*2;
export const GOLD=0xf2b233;

export function makeEnv(renderer){
  const s=new THREE.Scene(); s.background=new THREE.Color(0x050403);
  const box=(x,y,z,w,h,i,c=0xffffff)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  box(0,9,2,9,3,14,0xfff1d8); box(-9,2,3,1.6,11,16,0xffffff); box(9,1,2,1.1,11,12,0xffd28a);
  box(5,6,7,4,1.2,9); box(-4,-7,5,9,1.4,3,0xffa030); box(0,1,-10,14,3,2,0xffb347); box(-3,3,10,1.2,5,5);
  box(3.5,-2,10,.7,6,4,0xffe2b0);
  const p=new THREE.PMREMGenerator(renderer); return p.fromScene(s,.012).texture;
}
const lathe=(pts,seg=160)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);g.rotateX(Math.PI/2);return g};
const rounded=(ro,ri,z0,z1,r=.04)=>{const a=[];const arc=(cx,cy,s)=>{for(let i=0;i<=6;i++){const t=s+i/6*Math.PI/2;a.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r])}};
  a.push([ri,z0]);arc(ro-r,z0+r,-Math.PI/2);arc(ro-r,z1-r,0);a.push([ri,z1]);a.push([ri,z0]);return a};
function gearShape(ro,ri,n,spokes,hub){const s=new THREE.Shape();for(let i=0;i<n;i++){const a=i/n*TAU,d=TAU/n;[[ri,0],[ri,.28],[ro,.4],[ro,.6],[ri,.74]].forEach(([r,k],j)=>{const x=Math.cos(a+d*k)*r,y=Math.sin(a+d*k)*r;(i||j)?s.lineTo(x,y):s.moveTo(x,y)})}
  s.closePath(); if(spokes){const r0=hub*1.7,r1=ri*.8;for(let i=0;i<spokes;i++){const a0=i/spokes*TAU+.16,a1=(i+1)/spokes*TAU-.16;const h=new THREE.Path();h.absarc(0,0,r1,a0,a1,false);h.absarc(0,0,r0,a1-.1,a0+.1,true);h.closePath();s.holes.push(h)}}return s}
const gear=(ro,n,sp,d=.035)=>{const g=new THREE.ExtrudeGeometry(gearShape(ro,ro*.88,n,sp,ro*.16),{depth:d,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1,curveSegments:24});return g};

function dialTexture(icon){
  const S=2048,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');const C=S/2;
  g.fillStyle='#0c0b0a';g.fillRect(0,0,S,S);
  const cg=g.createConicGradient(0,C,C);for(let i=0;i<=16;i++)cg.addColorStop(i/16,i%4==0?'#3a322a':i%2?'#0a0908':'#15120f');
  g.globalAlpha=.75;g.fillStyle=cg;g.fillRect(0,0,S,S);g.globalAlpha=1;
  g.translate(C,C);
  for(let i=0;i<300;i++){const a=i/300*TAU,b=i%25==0,m=i%5==0;g.save();g.rotate(a);g.fillStyle=b?'#f2b233':m?'#f7efe2':'#8f8577';g.fillRect(-(b?5:m?3:1.6),-C*.965,b?10:m?6:3.2,b?64:m?44:26);g.restore()}
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f7efe2';g.font='800 118px Inter';
  for(let i=1;i<=12;i++){const a=i/12*TAU;if(i==6)continue;g.fillText(String(i*5),Math.sin(a)*C*.775,-Math.cos(a)*C*.775)}
  g.drawImage(icon,-105,-560,210,223);
  g.font='700 40px Inter';g.letterSpacing='10px';g.fillStyle='#d9a441';g.fillText('ATLETA CAMPEÃO',5,-285);g.letterSpacing='0px';
  // subdial
  const sy=C*.46,r=250;g.save();g.translate(0,sy);g.beginPath();g.arc(0,0,r,0,TAU);g.fillStyle='#070606';g.fill();g.lineWidth=5;g.strokeStyle='#d9a441';g.stroke();
  for(let k=r-8;k>20;k-=7){g.beginPath();g.arc(0,0,k,0,TAU);g.strokeStyle='rgba(255,255,255,.035)';g.lineWidth=2;g.stroke()}
  for(let i=0;i<30;i++){const m=i%5==0;g.save();g.rotate(i/30*TAU);g.fillStyle=m?'#f7efe2':'#8f8577';g.fillRect(-(m?4:2),-r+14,m?8:4,m?38:22);g.restore()}
  g.font='700 52px Inter';g.fillStyle='#f7efe2';[[30,0],[10,1/3],[20,2/3]].forEach(([n,a])=>g.fillText(n,Math.sin(a*TAU)*158,-Math.cos(a*TAU)*158));
  g.restore();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return t;
}

export function makeWatch(icon){
  const M=(c,r,o={})=>new THREE.MeshPhysicalMaterial({color:c,metalness:1,roughness:r,...o});
  const steel=M(0xd9d6d0,.17),steelB=M(0xb9b4ab,.36),gold=M(0xf0ae3c,.2),brass=M(0xc98f35,.33),dark=M(0x1b1917,.35),orange=new THREE.MeshPhysicalMaterial({color:0xff4a00,roughness:.5,metalness:0,clearcoat:.25,envMapIntensity:.55});
  const ruby=new THREE.MeshPhysicalMaterial({color:0xd4123a,roughness:.08,metalness:0,clearcoat:1,emissive:0x50000c});
  const W=new THREE.Group(),L={};for(const k of['back','caseB','move','dial','hands','bezel','glass']){L[k]=new THREE.Group();W.add(L[k])}
  const add=(k,g,m,f)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;f&&f(o);L[k].add(o);return o};
  // back
  add('back',lathe(rounded(.93,.001,-.27,-.19,.03)),steelB);add('back',lathe(rounded(.8,.72,-.2,-.17,.012)),gold);
  // case
  add('caseB',lathe(rounded(1.04,.87,-.2,.15,.1)),steel);add('caseB',lathe(rounded(1.052,.95,-.055,.005,.02)),gold);
  // crown/top
  const top=(ang,main)=>{const g=new THREE.Group();const m=(geo,mat,y)=>{const o=new THREE.Mesh(geo,mat);o.position.y=y;o.castShadow=true;g.add(o);return o};
    if(main){m(new THREE.CylinderGeometry(.13,.17,.2,48),steel,1.1);m(new THREE.CylinderGeometry(.15,.15,.03,48),gold,1.2);
      const kn=new THREE.ExtrudeGeometry(gearShape(.2,.183,40,0,0),{depth:.17,bevelEnabled:true,bevelSize:.012,bevelThickness:.014,bevelSegments:2});kn.rotateX(-Math.PI/2);m(kn,gold,1.225);m(new THREE.CylinderGeometry(.16,.185,.03,48),steel,1.42);
      const ring=new THREE.TorusGeometry(.29,.036,20,80);m(ring,steel,1.36)}
    else{m(new THREE.CylinderGeometry(.06,.06,.16,32),steelB,1.08);m(new THREE.CylinderGeometry(.115,.115,.1,48),steel,1.2);m(new THREE.CylinderGeometry(.095,.115,.025,48),gold,1.26)}
    g.rotation.z=ang;g.position.z=-.03;L.caseB.add(g);return g};
  W.userData.crown=top(0,true);top(-.72,false);top(.72,false);
  // movement
  add('move',lathe(rounded(.84,.001,-.17,-.11,.02)),brass);
  {const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle='#8a6a34';g.fillRect(0,0,1024,1024);for(let y=0;y<13;y++)for(let x=0;x<13;x++){const X=x*84,Y=y*84,r=g.createRadialGradient(X,Y,0,X,Y,62);for(let i=0;i<=10;i++)r.addColorStop(i/10,i%2?'#d8ae66':'#7d5f2c');g.fillStyle=r;g.beginPath();g.arc(X,Y,62,0,TAU);g.fill()}
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;add('move',new THREE.CircleGeometry(.82,96),M(0xffffff,.32,{map:t}),o=>o.position.z=-.108)}
  const gears=[];const G=(ro,n,sp,x,y,z,mat,sp_)=>{const o=add('move',gear(ro,n,sp),mat,o=>o.position.set(x,y,z));o.userData.w=sp_;gears.push(o);
    add('move',new THREE.CylinderGeometry(.03,.03,.07,24).rotateX(Math.PI/2),steel,p=>p.position.set(x,y,z+.03));add('move',new THREE.SphereGeometry(.026,20,12),ruby,p=>p.position.set(x,y,z+.066))};
  G(.36,54,5,-.36,.26,-.09,gold,.35);G(.25,36,5,.2,.4,-.05,steel,-.52);G(.19,28,4,.52,.08,-.09,gold,.7);G(.13,18,3,.02,.02,-.045,gold,-1);G(.21,30,4,-.12,-.36,-.07,steel,.6);G(.1,14,0,-.5,-.24,-.05,gold,-1.3);
  // balance wheel
  const bal=new THREE.Group();bal.position.set(.4,-.38,-.05);bal.add(new THREE.Mesh(new THREE.TorusGeometry(.23,.02,14,80),gold));for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.44,.02,.012),gold);b.rotation.z=i*Math.PI/3;bal.add(b)}
  for(let i=0;i<12;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.03,10),steel);b.rotation.z=i/12*TAU-Math.PI/2;b.position.set(Math.cos(i/12*TAU)*.255,Math.sin(i/12*TAU)*.255,0);bal.add(b)}
  const sp=[];for(let i=0;i<=260;i++){const a=i/260*TAU*5,r=.03+i/260*.15;sp.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,.035))}
  bal.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp),420,.0035,6),M(0x5b8fd6,.2)));L.move.add(bal);
  const br=new THREE.Shape();br.absarc(.4,-.38,.075,-.6,2.6,false);br.absarc(.02,-.74,.07,2.4,5.4,false);br.closePath();
  add('move',new THREE.ExtrudeGeometry(br,{depth:.02,bevelSize:.006,bevelThickness:.006,bevelSegments:2}),steelB,o=>o.position.z=.0);add('move',new THREE.SphereGeometry(.036,24,14),ruby,o=>o.position.set(.4,-.38,.005));
  for(const a of[.3,1.35,2.5,3.5,4.5,5.6]){const x=Math.cos(a)*.75,y=Math.sin(a)*.75;add('move',new THREE.CylinderGeometry(.042,.042,.03,28).rotateX(Math.PI/2),M(0x3f6fb5,.18),o=>o.position.set(x,y,-.095));add('move',new THREE.BoxGeometry(.066,.012,.004),dark,o=>{o.position.set(x,y,-.079);o.rotation.z=a*3})}
  // dial
  const face=M(0xffffff,.38,{map:dialTexture(icon),metalness:.45,clearcoat:.35,clearcoatRoughness:.1,envMapIntensity:.75});
  add('dial',new THREE.CircleGeometry(.865,160),face,o=>o.position.z=.052);add('dial',lathe(rounded(.868,.001,.025,.05,.008)),brass);
  for(let i=0;i<12;i++){if(i==6)continue;const a=i/12*TAU;add('dial',new THREE.BoxGeometry(i%3?.02:.03,.075,.022),gold,o=>{o.position.set(Math.sin(a)*.565,Math.cos(a)*.565,.064);o.rotation.z=-a})}
  // hands
  const hs=new THREE.Shape();hs.moveTo(-.016,-.2);hs.lineTo(.016,-.2);hs.lineTo(.0045,.8);hs.lineTo(-.0045,.8);hs.closePath();
  const sec=new THREE.Group();const hm=(g,m,z)=>{const o=new THREE.Mesh(g,m);o.position.z=z;o.castShadow=true;return o};
  sec.add(hm(new THREE.ExtrudeGeometry(hs,{depth:.01,bevelSize:.003,bevelThickness:.003,bevelSegments:1}),orange,.1));
  const cw=hm(new THREE.CylinderGeometry(.05,.05,.014,40).rotateX(Math.PI/2),orange,.106);cw.position.y=-.2;sec.add(cw);sec.add(hm(new THREE.CylinderGeometry(.055,.06,.03,48).rotateX(Math.PI/2),gold,.115));L.hands.add(sec);
  const sub=new THREE.Group();const h2=new THREE.Shape();h2.moveTo(-.01,-.04);h2.lineTo(.01,-.04);h2.lineTo(.003,.18);h2.lineTo(-.003,.18);h2.closePath();sub.add(hm(new THREE.ExtrudeGeometry(h2,{depth:.007,bevelEnabled:false}),gold,.072));sub.add(hm(new THREE.CylinderGeometry(.022,.022,.02,28).rotateX(Math.PI/2),gold,.08));sub.position.y=-.398;L.hands.add(sub);
  // bezel
  add('bezel',lathe(rounded(1.045,.865,.15,.235,.035)),gold);
  {const gs=[];for(let i=0;i<140;i++){const b=new THREE.CylinderGeometry(.011,.011,.055,8).rotateX(Math.PI/2);const a=i/140*TAU;b.translate(Math.cos(a)*1.045,Math.sin(a)*1.045,.19);gs.push(b)}add('bezel',mergeGeometries(gs),gold)}
  add('bezel',lathe([[.87,.15],[.865,.21],[.845,.17],[.85,.12],[.87,.15]]),steel);
  // glass
  const gp=[];for(let i=0;i<=24;i++){const r=i/24*.862;gp.push([r,.265-.05*(r/.862)**2])}gp.push([.862,.195]);
  const glass=new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:0,roughness:.02,transparent:true,opacity:.055,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:.8,side:2,depthWrite:false});
  add('glass',lathe(gp),glass,o=>o.castShadow=false);const rim=add('glass',new THREE.TorusGeometry(.862,.011,12,160),new THREE.MeshPhysicalMaterial({color:0xfff2d8,roughness:.1,metalness:.2,transparent:true,opacity:.55}),o=>{o.position.z=.2;o.castShadow=false});
  const Z={back:-1.75,caseB:-1.1,move:-.32,dial:.42,hands:.8,bezel:1.3,glass:1.85};
  W.userData.set=({e=0,sec:s=0,t=0,crown=0})=>{for(const k in Z)L[k].position.z=Z[k]*(Array.isArray(e)?1:e);sec.rotation.z=-s/60*TAU;sub.rotation.z=-s/1800*TAU*8;gears.forEach(g=>g.rotation.z=g.userData.w*t*2.2);bal.rotation.z=Math.sin(t*14)*1.5;W.userData.crown.children[2].rotation.y=crown;rim.material.opacity=.25+.5*Math.min(1,e)};
  W.userData.L=L;W.userData.glass=glass;W.userData.set({});return W;
}
