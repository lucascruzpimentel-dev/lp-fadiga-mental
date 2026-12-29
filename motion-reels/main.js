import * as THREE from 'three';
import {makeWatch,makeEnv} from './watch.js';
import {TXT,COR} from './config.js';
const W=1080,H=1920,FPS=30;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const E={out:x=>1-Math.pow(1-x,4),expo:x=>x>=1?1:1-Math.pow(2,-10*x),in:x=>x*x*x,io:x=>x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2,back:x=>Math.max(0,1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2))};
const cv=document.getElementById('c');cv.width=W;cv.height=H;const g=cv.getContext('2d');
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const [bl,bg]=mk(W/4,H/4),[tmp,tg]=mk(W,H);
let R,S,cam,watch,logo,key,fill;
const img=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});

window.init=async()=>{
  await Promise.all(['900 40px Inter','800 40px Inter','700 40px Inter','500 40px Inter','italic 400 40px InstSerif'].map(f=>document.fonts.load(f,'AÇÃOé')));
  logo=await img(window.ASSETS.logo);const ic=await img(window.ASSETS.icone);
  R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(W,H,false);R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  S=new THREE.Scene();S.environment=makeEnv(R);cam=new THREE.PerspectiveCamera(28,W/H,.05,60);
  watch=makeWatch(ic);S.add(watch);
  key=new THREE.DirectionalLight(0xfff0d6,2.2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.1,far:16});key.shadow.bias=-.0004;key.shadow.normalBias=.01;key.shadow.radius=4;S.add(key,key.target);
  fill=new THREE.PointLight(0xff9a2a,12,12);S.add(fill);
};

// ---------- camada 3D
function shot(o){ // o: rx,ry,rz, d (dist), x,y (alvo), e, sec, t, env, exp, roll
  watch.rotation.set(o.rx||0,o.ry||0,o.rz||0,'XYZ');watch.position.set(o.px||0,o.py||0,0);
  watch.userData.set({e:o.e||0,sec:o.sec||0,t:o.t||0,crown:o.crown||0});if(o.lift)for(const k of['dial','hands','bezel','glass'])watch.userData.L[k].position.z+=o.lift;
  cam.fov=o.fov||28;cam.position.set((o.x||0)+(o.cx||0),(o.y||0)+(o.cy||0),o.d);cam.up.set(Math.sin(o.roll||0),Math.cos(o.roll||0),0);cam.lookAt(o.x||0,o.y||0,0);cam.updateProjectionMatrix();
  S.environmentRotation.set(o.envx||0,o.env||0,0);S.environmentIntensity=o.envI||1;R.toneMappingExposure=o.exp||1;
  key.position.set(-3,4.5,6);fill.position.set(3,-3,3);R.render(S,cam);
}
function draw3D({bloom=.5,alpha=1,dof=0,blend}={}){
  const c=R.domElement;
  if(dof){tg.globalCompositeOperation='source-over';tg.clearRect(0,0,W,H);tg.filter=`blur(${dof}px)`;tg.drawImage(c,0,0);tg.filter='none';tg.globalCompositeOperation='destination-in';
    const m=tg.createRadialGradient(W*.5,H*.46,W*.3,W*.5,H*.46,W*.95);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'#000');tg.fillStyle=m;tg.fillRect(0,0,W,H)}
  g.save();g.globalAlpha=alpha;g.drawImage(c,0,0);if(dof)g.drawImage(tmp,0,0);g.restore();
  if(bloom){bg.globalCompositeOperation='source-over';bg.fillStyle='#000';bg.filter='none';bg.fillRect(0,0,W/4,H/4);bg.filter='brightness(.95) contrast(4.2) blur(9px)';bg.drawImage(c,0,0,W/4,H/4);
    g.save();g.globalCompositeOperation='screen';g.globalAlpha=bloom*alpha;g.imageSmoothingQuality='high';g.drawImage(bl,0,0,W,H);g.restore()}
}
const proj=(layer,x,y,z)=>{const v=new THREE.Vector3(x,y,z);watch.userData.L[layer].updateWorldMatrix(true,false);v.applyMatrix4(watch.userData.L[layer].matrixWorld).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};

// ---------- fundos
const rnd=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
function bgDark(t,cx=.5,cy=.48,p=1,hot=0){g.fillStyle=COR.preto;g.fillRect(0,0,W,H);const r=g.createRadialGradient(W*cx,H*cy,0,W*cx,H*cy,W*(.95+hot*.3));r.addColorStop(0,`rgba(214,128,14,${.62*p})`);r.addColorStop(.38,`rgba(140,74,6,${.42*p})`);r.addColorStop(1,'rgba(20,10,2,0)');g.fillStyle=r;g.fillRect(0,0,W,H)}
function dust(t,n=70,front=false){g.save();g.globalCompositeOperation='screen';for(let i=front?1000:0,k=0;k<n;k++,i++){const z=.3+rnd(i)*.9*(front?2.4:1),x=((rnd(i+50)+Math.sin(t*.35+i)*.02+t*.012*z)%1)*W,y=((rnd(i+99)-t*.03*z+9)%1)*H,a=.18+.5*rnd(i+7)*(0.6+.4*Math.sin(t*3+i));const r=z*(front?5:2.1);const q=g.createRadialGradient(x,y,0,x,y,r*2);q.addColorStop(0,`rgba(255,205,120,${a*(front?.35:1)})`);q.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=q;g.fillRect(x-r*2,y-r*2,r*4,r*4)}g.restore()}
function vign(a=.55){const r=g.createRadialGradient(W/2,H*.48,W*.45,W/2,H*.48,H*.68);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,`rgba(0,0,0,${a})`);g.fillStyle=r;g.fillRect(0,0,W,H)}
function softShadow(x,y,rx,ry,a){g.save();g.translate(x,y);g.scale(1,ry/rx);const r=g.createRadialGradient(0,0,rx*.2,0,0,rx);r.addColorStop(0,`rgba(40,20,0,${a})`);r.addColorStop(1,'rgba(40,20,0,0)');g.fillStyle=r;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore()}

// ---------- tipografia
const F=(s,w=900)=>`${w} ${s}px Inter`,FS=s=>`italic 400 ${s}px InstSerif`;
function fit(txt,max,w=900,ls=-.042){g.font=F(200,w);g.letterSpacing=`${200*ls}px`;g.wordSpacing='14px';const m=g.measureText(txt).width;g.letterSpacing='0px';g.wordSpacing='0px';return 200*max/m}
// letras sobem de dentro de uma máscara, uma a uma
function rise(txt,x,y,s,col,t,o={}){const{at=0,st=.022,dur=.42,w=900,ls=-.042,align='c',out,serif}=o;g.save();g.font=serif?FS(s):F(s,w);g.letterSpacing='0px';g.textBaseline='alphabetic';
  const L=s*(serif?-.02:ls),ws=[...txt].map((c,i)=>{const pair=i?g.measureText(txt.slice(0,i+1)).width-g.measureText(txt.slice(0,i)).width:g.measureText(c).width;return pair+L+(c==' '&&!serif?s*.07:0)});const tot=ws.reduce((a,b)=>a+b,0)-L;let X=align=='c'?x-tot/2:align=='r'?x-tot:x;
  g.beginPath();g.rect(0,y-s*1.02,W,s*1.3);g.clip();g.fillStyle=col;
  [...txt].forEach((c,i)=>{let k=E.expo(seg(t,at+i*st,at+i*st+dur));let dy=(1-k)*s*1.25;if(out!=null)dy-=E.in(seg(t,out+i*st*.5,out+i*st*.5+.22))*s*1.4;g.fillText(c,X,y+dy);X+=ws[i]});g.restore();return tot}
// palavra gigante que bate na tela
function slam(txt,x,y,s,col,t,o={}){const{at=0,dur=.3,from=1.9,w=900,ls=-.045,rot=0}=o;const k=E.expo(seg(t,at,at+dur));if(t<at)return;const z=lerp(from,1,k)*(1+Math.max(0,t-at-dur)*.012);g.save();g.translate(x,y);g.rotate(rot*(1-k));g.scale(z,z);g.globalAlpha=clamp((t-at)/.05);g.font=F(s,w);g.letterSpacing=`${s*ls}px`;g.wordSpacing=`${s*.07}px`;g.textAlign='center';g.fillStyle=col;if(o.shadow){g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=50;g.shadowOffsetY=14}g.fillText(txt,s*ls/2,s*.36);g.restore()}
// máquina de escrever serifada
function type(txt,x,y,s,col,t,o={}){const{at=0,cps=26,align='c'}=o;const n=Math.floor(clamp((t-at)*cps,0,txt.length));if(t<at)return;g.save();g.font=FS(s);g.letterSpacing=`${-.02*s}px`;g.fillStyle=col;const full=g.measureText(txt).width;const X=align=='c'?x-full/2:x;const sub=txt.slice(0,n);g.fillText(sub,X,y);if(n<txt.length||Math.floor(t*3)%2==0&&o.cursor)g.fillRect(X+g.measureText(sub).width+s*.05,y-s*.68,s*.045,s*.82);g.restore()}
const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
function pill(txt,x,y,s,bgc,fg,k){if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.font=F(s,800);g.letterSpacing='-1px';const w=g.measureText(txt).width+s*1.3;g.fillStyle=bgc;rr(-w/2,-s*.85,w,s*1.7,s*.42);g.fill();g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,s*.05);g.restore()}

// ---------- cenas (tempo local p, batida a cada 0,5s)
const CENAS=[
 {a:0,b:1,f(p){ // macro coroa
   bgDark(p,.7,.4,.9);const k=E.out(seg(p,0,.9));
   shot({rx:lerp(-.2,-.36,k)-p*.04,ry:lerp(-.2,-.72,k)+p*.05,rz:lerp(-.35,.24,k),d:lerp(2.5,3.3,k)+p*.12,x:lerp(.0,.05,k),y:lerp(1.12,.95,k),sec:8+p*6,env:lerp(-1.5,.5,k)+p*.4,exp:1.05,crown:p*1.6,t:p});
   draw3D({dof:9,bloom:.6});dust(p,26,true);vign(.6);{const r=g.createLinearGradient(0,1010,0,1520);r.addColorStop(0,'rgba(6,4,2,0)');r.addColorStop(.42,'rgba(6,4,2,.82)');r.addColorStop(.7,'rgba(6,4,2,.82)');r.addColorStop(1,'rgba(6,4,2,.35)');g.fillStyle=r;g.fillRect(0,1010,W,910)}
   rise(TXT.s1a,W/2,1330,fit(TXT.s1a,860),COR.branco,p,{at:-.06})}},
 {a:1,b:2,f(p){ // macro mostrador
   bgDark(p,.4,.5,.8);const k=E.out(seg(p,0,.7));
   shot({rx:-.62+p*.06,ry:.42-k*.16,rz:lerp(-.9,-.42,k)-p*.05,d:lerp(3.6,2.75,k)-p*.15,x:.1,y:lerp(.5,.18,k),sec:4+p*16,env:lerp(1.7,0,k)+p*.25,exp:1,t:p+1});
   draw3D({dof:10,bloom:.5});vign(.6);
   slam(TXT.s1b,W/2,1180,fit(TXT.s1b,960),COR.ouro,p,{at:.02,from:2.2,shadow:1})}},
 {a:2,b:4,f(p){ // herói
   const k=E.expo(seg(p,0,.75));bgDark(p,.5,.42,1,1-k);dust(p+2,70);
   shot({rx:lerp(.3,-.12,k)+Math.sin(p*1.2)*.03,ry:lerp(-5.2,-.34,k)+p*.2,rz:lerp(-.7,.08,k),d:lerp(4.5,9.5,k)-p*.14,y:-.3,sec:18+p*7,env:lerp(-3,0,k)+p*.55,t:p+2});
   draw3D({bloom:.55});
   const s=fit(TXT.s2,1000);slam(TXT.s2,W/2,1390,s,COR.ouro,p,{at:.5,from:1.7,shadow:1});type(TXT.s2sub,W/2,1390+s*.36+92,74,COR.branco,p,{at:.95});vign(.4)}},
 {a:4,b:5,f(p){ // virada
   g.fillStyle=COR.ouroFlat;g.fillRect(0,0,W,H);const k=E.expo(seg(p,0,.4));
   const s=fit(TXT.s3c,980);rise(TXT.s3a,W/2,700,s*.82,COR.preto,p,{at:.02,st:.03});slam(TXT.s3b,W/2,880,fit(TXT.s3b,940),COR.preto,p,{at:.25,from:1.4,dur:.2});slam(TXT.s3c,W/2,1130,s,COR.preto,p,{at:.5,from:1.7,dur:.22});
   g.fillStyle=COR.preto;g.fillRect(60,480,960*k,6);g.fillRect(1020-960*k,1300,960*k,6)}},
 {a:5,b:9,f(p){ // vista explodida
   const o=E.expo(seg(p,.05,1.0)),dive=E.io(seg(p,3.0,4.25));bgDark(p,.5,.5,1.05,.3);dust(p+5,80);
   const spin=lerp(-1.6,.35,E.out(seg(p,0,1.2)))+p*.16;
   watch.rotation.order='XYZ';
   shotExp(p,o,dive,spin);draw3D({bloom:.55-dive*.35,dof:dive>.05?dive*8:0});
   if(dive<.9){const a=1-seg(p,3.0,3.2);g.save();g.globalAlpha=a;
     rise(TXT.s4a,W/2,360,fit(TXT.s4a,820),COR.branco,p,{at:.12,out:1.12});rise(TXT.s4b,W/2,360+122,fit(TXT.s4b,820),COR.ouro,p,{at:.24,out:1.17});
     const lab=(txt,layer,side,at,dz)=>{if(p<at)return;const q=E.expo(seg(p,at,at+.4)),b=E.back(seg(p,at+.06,at+.4));const[x,y0]=proj(layer,0,0,dz),y=y0;g.font=F(58,800);g.letterSpacing='-1.5px';const w=g.measureText(txt).width+56,ex=side>0?W-60-w:60+w,px=x+side*70;
       g.strokeStyle=COR.ouro;g.lineWidth=4;g.beginPath();g.moveTo(px,y);g.lineTo(lerp(px,ex,q),y);g.stroke();g.fillStyle=COR.branco;g.beginPath();g.arc(px,y,11*b,0,7);g.fill();
       g.save();g.translate(ex+side*w/2,y);g.scale(b,b);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=30;g.fillStyle=COR.ouroFlat;rr(-w/2,-50,w,100,22);g.fill();g.shadowColor='transparent';g.fillStyle=COR.preto;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,4);g.restore();g.letterSpacing='0px'};
     lab(TXT.s4l[0],'glass',1,1.5,.2);lab(TXT.s4l[1],'dial',-1,2.0,.06);lab(TXT.s4l[2],'move',1,2.5,0);g.restore()}
   vign(.45)}},
 {a:9,b:10,f(p){card(p,false)}},{a:10,b:11,f(p){card(p,true)}},
 {a:11,b:12,f(p){ // avalie
   const k=E.expo(seg(p,0,.45));bgDark(p,.5,.46);dust(p+9,50);shot({rx:-.1,ry:lerp(1.4,.3,k)-p*.12,rz:-.06,d:lerp(6,9.3,k),y:-.3,sec:33+p*6,env:lerp(2,-.1,k)+p*.3,t:p});draw3D({bloom:.5});
   const q=E.expo(seg(p,.12,.5)),cx=W/2,cy=850,r=lerp(700,440,q);g.strokeStyle=COR.ouro;g.lineWidth=7;g.globalAlpha=q;for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]]){g.beginPath();g.moveTo(cx+sx*r,cy+sy*(r-90));g.lineTo(cx+sx*r,cy+sy*r);g.lineTo(cx+sx*(r-90),cy+sy*r);g.stroke()}g.globalAlpha=1;
   num('1',p,COR.ouro);slam(TXT.s6[0],W/2,1470,fit(TXT.s6[0],930),COR.branco,p,{from:1.5,shadow:1})}},
 {a:12,b:13,f(p){ // monitore
   g.fillStyle=COR.ouroFlat;g.fillRect(0,0,W,H);const k=E.expo(seg(p,0,.45));
   g.strokeStyle='rgba(11,8,5,.13)';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(0,430+i*110);g.lineTo(W,430+i*110);g.stroke()}
   const f=x=>880-(Math.sin(x*7.5+1)*105+Math.sin(x*19)*42+ (x-.4)*330);const n=E.io(seg(p,.02,.85));
   softShadow(W/2,900,470,470,.35);shot({rx:.02,ry:lerp(-1.3,-.18,k)+p*.1,rz:.04,d:lerp(7,9.3,k),y:-.3,sec:46+p*6,env:lerp(-2,-.2,k)+p*.3,t:p,exp:.95});draw3D({bloom:0});
   const path=()=>{g.beginPath();for(let i=0;i<=200*n;i++){const x=i/200;i?g.lineTo(x*W,f(x)):g.moveTo(0,f(0))}};g.lineJoin='round';path();g.strokeStyle=COR.ouroFlat;g.lineWidth=40;g.stroke();path();g.strokeStyle=COR.preto;g.lineWidth=15;g.stroke();
   g.fillStyle=COR.laranja;g.beginPath();g.arc(n*W,f(n),25,0,7);g.fill();g.lineWidth=9;g.strokeStyle=COR.preto;g.stroke();
   num('2',p,COR.preto);slam(TXT.s6[1],W/2,1470,fit(TXT.s6[1],960),COR.preto,p,{from:1.5})}},
 {a:13,b:14,f(p){ // ajuste
   g.fillStyle=COR.claro;g.fillRect(0,0,W,H);const k=E.expo(seg(p,0,.45)),tk=[0,.25,.5,.75].reduce((a,q)=>a+E.expo(seg(p,q,q+.16)),0);
   softShadow(W/2+40,880,560,560,.28);shot({rx:lerp(.3,-.32,k),ry:lerp(-1.6,-.42,k)+p*.06,rz:lerp(.6,.16,k),d:lerp(4,6.6,k)-p*.1,x:-.12,y:.02,sec:tk*5,env:lerp(3,.1,k)+p*.25,t:p,crown:tk*.7,exp:.95});draw3D({bloom:0});
   num('3',p,COR.preto);{const q=E.expo(seg(p,0,.32));g.save();g.translate(W/2,1430);g.rotate(-.05);g.fillStyle=COR.ouroFlat;g.fillRect(-700+(1-q)*1400,-165,1400,330);g.restore();g.save();g.translate(W/2,1430);g.rotate(-.05);slam(TXT.s6[2],0,0,fit(TXT.s6[2],900),COR.preto,p,{at:.06,from:1.5});g.restore()}}},
 {a:14,b:18.5,f(p){ // fecho
   const o=1-E.io(seg(p,0,.8)),k=E.expo(seg(p,0,1));bgDark(p,.5,.36,1);dust(p+14,80);
   shot({rx:lerp(-1.1,-.14,k)+Math.sin(p*1.1)*.02,ry:lerp(-2.6,-.32,k)+p*.11,rz:.05,d:lerp(14,12.6,k)-p*.12,y:-1.02,e:o,sec:p*6,env:lerp(-3,-.35,k)+p*.16,t:p});draw3D({bloom:.55});
   const s=fit(TXT.s7b,940);rise(TXT.s7a,W/2,1165,s,COR.branco,p,{at:.75});rise(TXT.s7b,W/2,1165+s*1.0,s,COR.ouro,p,{at:.9});
   const c=E.back(seg(p,1.5,1.95));if(p>1.5){const full=TXT.cta1+' '+TXT.cta2,n=Math.floor(clamp((p-1.75)*22,0,full.length));g.save();g.translate(W/2,1410);g.scale(c,c);g.fillStyle=COR.claro;rr(-330,-62,660,124,34);g.fill();g.font=F(54,800);g.letterSpacing='-1.5px';g.textBaseline='middle';
     const w1=g.measureText(TXT.cta1).width,w2=g.measureText(TXT.cta2).width,X=-(w1+w2+58)/2;g.fillStyle=COR.preto;g.fillText(full.slice(0,Math.min(n,TXT.cta1.length)),X,4);
     if(n>TXT.cta1.length+1){const q=E.back(seg(p,1.75+(TXT.cta1.length+1)/22,1.75+(TXT.cta1.length+1)/22+.25));g.fillStyle=COR.ouroFlat;rr(X+w1+22,-40,(w2+36)*clamp(q),80,18);g.fill();g.fillStyle=COR.preto;g.fillText(full.slice(TXT.cta1.length+1,n),X+w1+40,4)}g.restore()}
   const l=E.out(seg(p,2.4,3.0));g.globalAlpha=l;g.drawImage(logo,W/2-150,1530+(1-l)*30,300,127.5);g.globalAlpha=1;vign(.35)}},
];
function num(n,p,c){g.save();g.textAlign='left';type(n+' / 3',70,330,104,c,p,{at:.06,cps:40,align:'l'});g.restore()}
function shotExp(p,o,dive,spin){ // eixo do relógio quase vertical, girando sobre si
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(lerp(-1.12,-.62,dive),0,lerp(.1,.3,dive),'XYZ')).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),spin));
  const e=new THREE.Euler().setFromQuaternion(q,'XYZ');
  shot({rx:e.x,ry:e.y,rz:e.z,e:o*lerp(.72,1,E.io(seg(p,1.0,1.7))),lift:dive*5,d:lerp(lerp(lerp(7.5,13.6,o),11.9,E.io(seg(p,1.0,1.7)))-p*.1,2.6,dive),x:0,y:lerp(lerp(.75,.1,E.io(seg(p,1.0,1.7))),-.1,dive),sec:25+p*8,t:p*1.2,env:p*.3-.4,exp:lerp(1.05,.34,dive)})}
function card(p,bad){ // página editorial clara
  const c=bad?p:0;g.fillStyle=COR.claro;g.fillRect(0,0,W,H);
  const k=bad?1:E.expo(seg(p,0,.5));const sh=bad?Math.exp(-p*7)*Math.sin(p*75)*26:0;
  g.save();g.translate(W/2+sh,lerp(2300,830,k));g.rotate(lerp(.18,-.025,k)+(bad?.045*E.expo(seg(p,0,.3)):0));
  g.save();g.shadowColor='rgba(60,35,0,.3)';g.shadowBlur=70;g.shadowOffsetY=34;g.fillStyle=COR.preto;rr(-370,-440,740,880,44);g.fill();g.restore();
  rr(-370,-440,740,880,44);g.clip();const r=g.createRadialGradient(0,0,0,0,0,560);r.addColorStop(0,bad?'#7a1707':'#8a4f08');r.addColorStop(1,COR.preto);g.fillStyle=r;g.fillRect(-370,-440,740,880);
  const jam=bad?Math.sin(p*46)*.55*Math.exp(-p*1.2):p*6;shot({rx:-.08,ry:.12+(bad?.05:p*.05),rz:0,d:7.4,y:.2,sec:bad?58+jam:52+jam,env:bad?1:p*1.4,t:bad?0:p});
  const n=bad?4:1;if(bad&&p<.42){for(let i=0;i<14;i++){const y=i*H/14,dx=(rnd(i+Math.floor(p*30)*9)-.5)*150*(1-p/.42);g.drawImage(R.domElement,0,y,W,H/14+1,-W/2*.95+dx,-H/2*.95+y*.95,W*.95,H/14*.95+1)}}else g.drawImage(R.domElement,-W/2*.95,-H/2*.95,W*.95,H*.95);
  if(!bad){const y=lerp(-460,460,E.io(seg(p,.35,.95)));const q=g.createLinearGradient(0,y-150,0,y);q.addColorStop(0,'rgba(242,178,51,0)');q.addColorStop(1,'rgba(242,178,51,.45)');g.fillStyle=q;g.fillRect(-370,y-150,740,150);g.fillStyle='#ffd98a';g.fillRect(-370,y,740,5)}
  g.restore();
  g.save();g.translate(sh*.4,0);if(!bad){rise(TXT.s5a[0],W/2,1452,fit('RESPONDE.',800)*.62,COR.preto,p,{at:.12});rise(TXT.s5a[1],W/2,1452+168,fit(TXT.s5a[1],900),COR.preto,p,{at:.24})}
  else{slam(TXT.s5b[0],W/2,1420,fit('RESPONDE.',800)*.62,COR.preto,p,{from:1.15,dur:.2});slam(TXT.s5b[1],W/2,1570,fit(TXT.s5b[1],900),COR.vermelho,p,{at:.12,from:1.8})}g.restore();
}

window.DUR=CENAS.at(-1).b;window.CUTS=CENAS.map(c=>c.a);
function renderAt(t){t=clamp(t,0,window.DUR-1e-4);const c=CENAS.find(c=>t>=c.a&&t<c.b);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.letterSpacing='0px';g.textAlign='left';g.textBaseline='alphabetic';g.shadowColor='transparent';
  const p=t-c.a;c.f(p);
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const fl=c.a>0&&[2,5,11,14].includes(c.a)?Math.max(0,1-p/.14):0;if(fl){g.fillStyle=`rgba(255,226,160,${fl*.75})`;g.fillRect(0,0,W,H)}}
window.renderAt=renderAt;
// motion blur: média de N subquadros com obturador de 180°
const [ac,ag]=mk(W,H);window.renderFrame=(i,N)=>{const t=i/FPS,c=CENAS.find(c=>t>=c.a-1e-6&&t<c.b-1e-6);const q=t-c.a;N=N||(q<.34?7:q<.6?5:(c.a==5&&q>3)?5:3);for(let k=0;k<N;k++){renderAt(Math.min(t+1e-5+k/N*.55/FPS,c.b-1e-4));ag.globalAlpha=1/(k+1);ag.drawImage(cv,0,0)}return ac.toDataURL('image/jpeg',.96)};
