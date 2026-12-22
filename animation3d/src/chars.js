// Flat 2D hand-drawn characters, drawn to a canvas texture every frame and placed as billboards.
import * as THREE from 'three';
import {hash,clamp,lerp,rng} from './util.js';
export const CW=720,CH=860,FOOT=835,U=0.004; // canvas design px, world units per px
const INK='#15131a';
let boil=0,seed=0,sid=0;
const J=(i,a)=>(hash(seed+i*1.7,boil,sid)-.5)*2*a;
function spline(ctx,p,closed){const n=p.length;ctx.beginPath();
 if(closed){const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(p[n-1],p[0]);ctx.moveTo(...s);for(let i=0;i<n;i++)ctx.quadraticCurveTo(...p[i],...m(p[i],p[(i+1)%n]));ctx.closePath()}
 else{ctx.moveTo(...p[0]);if(n==2)ctx.lineTo(...p[1]);else{for(let i=1;i<n-2;i++)ctx.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);ctx.quadraticCurveTo(...p[n-2],...p[n-1])}}}
const wob=(p,a=1.6)=>{sid++;return p.map((q,i)=>[q[0]+J(i,a),q[1]+J(i+50,a)])};
function shape(ctx,p,fill,lw=9,{closed=true,w=1.6,ink=INK}={}){spline(ctx,wob(p,w),closed);if(fill){ctx.fillStyle=fill;ctx.fill()}if(lw){ctx.lineWidth=lw;ctx.strokeStyle=ink;ctx.stroke()}}
const line=(ctx,p,lw=9,c=INK,w=1.4)=>shape(ctx,p,null,lw,{closed:false,w,ink:c});
const oval=(x,y,rx,ry=rx,n=14,k=1.035)=>[...Array(n)].map((_,i)=>{const a=i/n*6.2832;return[x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]});
const rrect=(x,y,w,h)=>{const o=[],e=.12;for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){const X=x+a*w,Y=y+b*h,sx=a?-1:1,sy=b?-1:1;const p1=[X,Y+sy*h*e],p2=[X,Y],p3=[X+sx*w*e,Y];((a+b)%2?[p3,p2,p2,p1]:[p1,p2,p2,p3]).forEach(q=>o.push(q))}return o};
function flower(ctx,x,y,r,c,lw=4){for(let i=0;i<5;i++){const a=i/5*6.283+x;ctx.beginPath();ctx.arc(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,r*.52,0,7);ctx.fillStyle=c;ctx.fill();if(lw){ctx.lineWidth=lw;ctx.strokeStyle=INK;ctx.stroke()}}
 for(let i=0;i<5;i++){const a=i/5*6.283+x;ctx.beginPath();ctx.arc(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.5,0,7);ctx.fillStyle=c;ctx.fill()}
 ctx.beginPath();ctx.arc(x,y,r*.32,0,7);ctx.fillStyle='#ffd23c';ctx.fill()}
function hand(ctx,x,y,ang,kind,s=1){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(s,s);
 const fin=(a,l,w=17)=>{const e=[Math.cos(a)*l,Math.sin(a)*l];ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(...e);ctx.lineWidth=w+9;ctx.strokeStyle=INK;ctx.stroke()};
 const fil=(a,l,w=17)=>{const e=[Math.cos(a)*l,Math.sin(a)*l];ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(...e);ctx.lineWidth=w;ctx.strokeStyle='#fff';ctx.stroke()};
 let f=kind=='open'?[[-.75,34,13],[-.25,40,13],[.25,39,13],[.95,31,13]]:kind=='point'?[[0,50,15],[1.4,24,14]]:kind=='thumb'?[[-1.4,36,17]]:[[ -1.1,24,14]];
 if(kind!='cam')f.forEach(q=>fin(...q));
 shape(ctx,oval(4,0,20,19,10),'#fff',5.5,{w:.8});if(kind!='cam')f.forEach(q=>fil(...q));
 if(kind=='cam'){ // finger pointing straight at the lens
  const w=6/s,O=(x,y,a,b,l=w)=>shape(ctx,oval(x,y,a,b,12),'#fff',l,{w:.35});
  O(9,5,30,25);O(33,6,8.5,13);O(21,3,9.5,15.5);O(7,2,10,16.5);O(12,21,20,8.5);O(-14,-6,17.5,18.5,w*1.12);line(ctx,[[-21,-12],[-14,-16.5],[-7,-12]],w*.55,INK,.3)}
 ctx.restore()}
function arm(ctx,c,sx,sy,d,kind,side,q){ // d: [dx,dy] shoulder->hand, noodle arm with elbow
 const hx=sx+d[0],hy=sy+d[1],L=Math.hypot(...d)||1,A=78,h=Math.sqrt(Math.max(0,A*A-L*L/4)),b=(q.bend??1)*side;
 const mx=(sx+hx)/2-d[1]/L*h*b,my=(sy+hy)/2+d[0]/L*h*b;
 const P=k=>{const u=1-k;return[u*u*sx+2*u*k*lerp(mx,(sx+hx)/2,-.35)+k*k*hx,u*u*sy+2*u*k*lerp(my,(sy+hy)/2,-.35)+k*k*hy]};
 const pts=(a,b2)=>[...Array(7)].map((_,i)=>P(lerp(a,b2,i/6)));
 line(ctx,pts(0,1),7.5);const e=c.sleeve||.4;const s=wob(pts(0.02,e),1);
 ctx.lineCap='round';spline(ctx,s,false);ctx.lineWidth=36;ctx.strokeStyle=INK;ctx.stroke();ctx.lineWidth=25;ctx.strokeStyle=side>0&&0?c.dark:c.shirt;ctx.stroke();
 if(c.cuff){const s2=pts(e-.02,e+.03);spline(ctx,s2,false);ctx.lineWidth=25;ctx.strokeStyle=c.cuff;ctx.stroke()}
 const p=P(.9);const ang=Math.atan2(hy-p[1],hx-p[0]);if(kind!='none')hand(ctx,hx,hy,q.ang??ang,kind,q.s||1);return[hx,hy,ang]}
const DEF={x:0,y:0,sx:1,sy:1,rot:0,lean:0,hip:0,turn:0,nod:0,tilt:0,blink:0,look:[0,0],brow:0,browA:0,open:0,smile:.6,mw:1,eye:1,happy:0,L:[-62,95],R:[62,95],Lk:'fist',Rk:'fist',Lq:{},Rq:{},fl:[-30,0],fr:[30,0],front:'LR',headY:0};
export function drawChar(ctx,c,p0,t,q){
 const p={...DEF,...p0};seed=c.seed*13.7;boil=Math.floor(t*7+c.seed)%6;sid=0;const out={};
 ctx.setTransform(q,0,0,q,0,0);ctx.clearRect(0,0,CW,CH);ctx.lineCap=ctx.lineJoin='round';
 const mark=(n,x,y)=>{const m=ctx.getTransform(),v=m.transformPoint({x,y});out[n]=[v.x/q,v.y/q]};
 ctx.translate(CW/2+p.x,FOOT-p.y);ctx.rotate(p.rot);ctx.scale(p.sx,p.sy);
 const hipY=-132-p.hip,hw=c.wide||46;
 // legs
 const leg=(s,f)=>{const hx=s*20,kx=(hx+f[0])/2+(f[2]||s*3),ky=(hipY-f[1])/2-4;const pt=[[hx,hipY],[kx,ky],[f[0],-12-f[1]]];line(ctx,[pt[0],pt[1],pt[1],pt[2]],7.5);
  if(c.pants){const e=c.pantLen||.45;const g=[...Array(6)].map((_,i)=>{const k=i/5*e,u=1-k;return[u*u*hx+2*u*k*kx+k*k*f[0],u*u*hipY+2*u*k*ky+k*k*(-12-f[1])]});spline(ctx,g,false);ctx.lineWidth=36;ctx.strokeStyle=INK;ctx.stroke();ctx.lineWidth=25;ctx.strokeStyle=c.pants;ctx.stroke()}
  const dir=p.toe??s*.6;shape(ctx,oval(f[0]+dir*13,-11-f[1],25,13,10),c.shoe||'#fff',5.5,{w:.8})};
 leg(-1,p.fl);leg(1,p.fr);
 ctx.save();ctx.translate(0,hipY);ctx.rotate(p.lean);
 const T=-150,sh=[-44,T+26],sr=[44,T+26],AL=()=>{const h=arm(ctx,c,...sh,p.L,p.Lk,-1,p.Lq);mark('L',h[0],h[1]);out.La=h[2];p.propL&&p.propL(ctx,h[0],h[1],K)},AR=()=>{const h=arm(ctx,c,...sr,p.R,p.Rk,1,p.Rq);mark('R',h[0],h[1]);p.propR&&p.propR(ctx,h[0],h[1],K)};
 const K={shape,line,oval,rrect,INK,hand};
 if(p.back)p.back(ctx,K);
 if(!p.front.includes('L'))AL();if(!p.front.includes('R'))AR();
 // torso
 const tor=[[-hw+4,T+8],[-20,T],[20,T],[hw-4,T+8],[hw,T+60],[hw+1,8],[hw-3,15],[0,19],[-hw+3,15],[-hw-1,8],[-hw,T+60]];
 if(c.skirt){const n=9,sk=[];for(let i=0;i<=n;i++)sk.push([lerp(-hw-22,hw+22,i/n)+Math.sin(t*5+i)*3,52+(i%2)*9]);shape(ctx,[[-hw,0],[-hw,0],...sk,[hw,0],[hw,0]],c.skirt,8);for(let i=1;i<n;i++)line(ctx,[[lerp(-hw,hw,i/n),12],[sk[i][0],40]],4,c.skirtD)}
 shape(ctx,tor,c.shirt,0);ctx.save();spline(ctx,tor,true);ctx.clip();
 if(c.pattern=='floral'){const r=rng(c.seed*99);for(let i=0;i<9;i++)flower(ctx,lerp(-50,50,(i%3)/2)+r()*14-7,T+22+Math.floor(i/3)*52+r()*14,13,c.motif||'#fff',0)}
 if(c.pattern=='stripe'){ctx.fillStyle=c.motif;ctx.fillRect(-80,T+66,160,24);ctx.fillStyle='#fff8ea';ctx.fillRect(-80,T+96,160,9)}
 if(c.pattern=='suit'){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-26,T-4);ctx.lineTo(26,T-4);ctx.lineTo(0,T+100);ctx.fill();line(ctx,[[-28,T],[0,T+104]],6);line(ctx,[[28,T],[0,T+104]],6);line(ctx,[[0,T+104],[0,20]],5);[118,140].forEach(y=>{ctx.beginPath();ctx.arc(9,T+y,4.5,0,7);ctx.fillStyle='#f0c23b';ctx.fill()});ctx.fillStyle='#c9303e';ctx.fillRect(22,T+58,17,10)}
 if(c.pattern=='hoodie'){shape(ctx,[[-34,-50],[34,-50],[42,2],[-42,2]],c.dark,5);line(ctx,[[-10,T+20],[-11,T+62]],5,'#fff');line(ctx,[[10,T+20],[12,T+56]],5,'#fff')}
 ctx.fillStyle='rgba(20,10,50,.17)';ctx.beginPath();ctx.moveTo(hw+20,T-10);ctx.quadraticCurveTo(12,T+90,hw-22,30);ctx.lineTo(hw+30,30);ctx.fill();ctx.restore();
 shape(ctx,tor,null,6.5);
 if(c.pattern=='hoodie')shape(ctx,[[-52,T+4],[-30,T-16],[30,T-16],[52,T+4],[24,T+26],[-24,T+26]],c.dark,8);
 if(c.bow){shape(ctx,[[0,T+16],[-30,T+2],[-30,T+32]],c.bow,6);shape(ctx,[[0,T+16],[30,T+2],[30,T+32]],c.bow,6);shape(ctx,oval(0,T+17,8,8,8),c.bow,5)}
 if(c.collar){shape(ctx,[[-26,T],[0,T+4],[-10,T+30]],c.collar,6);shape(ctx,[[26,T],[0,T+4],[10,T+30]],c.collar,6)}
 if(c.lei){const n=9;for(let i=0;i<n;i++){const a=lerp(-.12,1.12,i/(n-1))*Math.PI;flower(ctx,-Math.cos(a)*40,T+12+Math.sin(a)*50+Math.sin(t*6+i)*1.2,14,c.lei[i%c.lei.length],4)}}
 // head
 const front=p.front;const headG=()=>{
 ctx.save();ctx.translate(p.turn*7,T+4+p.headY);ctx.rotate(p.tilt);ctx.translate(0,-112);
 const R=116,fx=p.turn*50,fy=p.nod*30;mark('head',0,0);
 if(c.hair)hair(ctx,c,R,p,1,t);
 shape(ctx,oval(0,0,R,R*.985,18),'#fdfdfd',7.5,{w:1.8});
 ctx.save();ctx.beginPath();ctx.arc(0,0,R-4,0,7);ctx.clip();ctx.beginPath();ctx.arc(0,0,R+40,0,7);ctx.arc(-26,-22,R+4,0,7,true);ctx.fillStyle='rgba(70,70,130,.13)';ctx.fill('evenodd');
 // face
 ctx.fillStyle='rgba(255,120,120,.25)';[-1,1].forEach(s=>{ctx.beginPath();ctx.ellipse(fx+s*66,fy+30,17,11,0,0,7);ctx.fill()});ctx.restore();
 [-1,1].forEach((s,i)=>{const far=clamp(s*p.turn,0,1),w=1-far*.42,ex=fx+s*37*(1-Math.abs(p.turn)*.18),ey=fy-8,rx=23*w*lerp(1,p.eye,.6),ry=31*p.eye;
  const bl=clamp(p.blink);
  const X=ex+p.look[0]*9,Y=ey+p.look[1]*9;
  if(p.happy>.5)line(ctx,[[ex-17*w,ey+8],[ex-9*w,ey-13],[ex+9*w,ey-13],[ex+17*w,ey+8]],7,INK,.6);
  else if(p.squint)line(ctx,s<0?[[ex-15,ey-13],[ex+13,ey],[ex+13,ey],[ex-15,ey+13]]:[[ex+15,ey-13],[ex-13,ey],[ex-13,ey],[ex+15,ey+13]],7,INK,.6);
  else if(bl>.75)line(ctx,[[ex-15*w,ey+4],[ex,ey+10],[ex+15*w,ey+4]],6.5,INK,.6);
  else{const k=p.eye,a=11.5*w*lerp(1,k,.8),b=18*k*(1-bl*.8);ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(X,Y,a,b,0,0,7);ctx.fill();if(bl<.4){ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(X-a*.28,Y-b*.38,a*.3,b*.24,0,0,7);ctx.fill()}}
  const by=ey-30*lerp(1,p.eye,.6)-9-p.brow*17,A=(p.browA+(i?p.browR||0:0))*s;line(ctx,[[ex-22*w,by+3+A*10],[ex-8*w,by-11+A*4],[ex+8*w,by-11-A*4],[ex+22*w,by+3-A*10]],8,INK,.6)});
 if(c.monocle){const ex=fx+37;ctx.beginPath();ctx.arc(ex,fy-6,38,0,7);ctx.lineWidth=6;ctx.strokeStyle='#d9a520';ctx.stroke();line(ctx,[[ex+30,fy+18],[ex+44,fy+60],[ex+30,fy+96]],3.5,'#d9a520')}
 const mx=fx*1.05,my=fy+50+(p.eye-1)*10,mw=33*p.mw*(1-Math.abs(p.turn)*.15),sm=p.smile*15;
 if(p.grit){const g=[[mx-27,my-9],[mx-27,my-9],[mx+27,my-9],[mx+27,my-9],[mx+27,my+15],[mx+27,my+15],[mx-27,my+15],[mx-27,my+15]];shape(ctx,g,'#fff',6,{w:1.6});line(ctx,[[mx-26,my+3],[mx+26,my+3]],3.5);[-13,0,13].forEach(q=>line(ctx,[[mx+q,my-8],[mx+q,my+14]],3.5,INK,.5))}
 else if(p.open>.07){const o=p.open*44;const m=[[mx-mw,my-sm*.55],[mx-mw*.5,my-sm*.1-o*.08],[mx+mw*.5,my-sm*.1-o*.08],[mx+mw,my-sm*.55],[mx+mw*.72,my+o*.75],[mx,my+o*1.12+sm*.3],[mx-mw*.72,my+o*.75]];
  shape(ctx,m,'#7a1526',0,{w:0});ctx.save();spline(ctx,m,true);ctx.clip();ctx.fillStyle='#f0707c';ctx.beginPath();ctx.ellipse(mx,my+o*1.1+3,mw*.62,o*.5,0,0,7);ctx.fill();if(p.open>.35){ctx.fillStyle='#fff';ctx.fillRect(mx-mw*.72,my-14,mw*1.44,16+o*.07)}ctx.restore();shape(ctx,m,null,6,{w:.5})}
 else line(ctx,[[mx-mw,my-sm*.6],[mx-mw*.45,my+sm*.65],[mx+mw*.45,my+sm*.65],[mx+mw,my-sm*.6]],7,INK,.6);
 if(c.stache)shape(ctx,[[mx,my-20],[mx-22,my-24],[mx-52,my-2],[mx-60,my-16],[mx-46,my+6],[mx-16,my-4],[mx,my-8],[mx+16,my-4],[mx+46,my+6],[mx+60,my-16],[mx+52,my-2],[mx+22,my-24]],'#3a2a22',5,{w:.8});
 if(c.hair)hair(ctx,c,R,p,2,t);
 if(c.hat=='top'){const o=p.turn*8;ctx.save();ctx.translate(o,-R+24-(p.hatY||0));ctx.rotate(-.06+(p.hatR||0));shape(ctx,[[-64,-4],[-64,-4],[-70,-112],[-70,-112],[0,-120],[70,-112],[70,-112],[64,-4],[64,-4]],'#2b2540',7);ctx.fillStyle='#c9303e';ctx.beginPath();ctx.moveTo(-62,-34);ctx.quadraticCurveTo(0,-26,62,-34);ctx.lineTo(61,-8);ctx.quadraticCurveTo(0,0,-61,-8);ctx.fill();ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(-50,-106,14,68);shape(ctx,oval(0,0,112,19,14),'#2b2540',7);ctx.restore()}
 if(c.hat=='straw'){ctx.save();ctx.translate(p.turn*8,-R+30);shape(ctx,[[-60,0],[-54,-46],[0,-62],[54,-46],[60,0]],'#eccb7a',6.5);line(ctx,[[-54,-12],[0,-4],[54,-12]],11,'#d2503c');shape(ctx,oval(0,4,122,20,14),'#eccb7a',6.5);ctx.restore()}
 if(c.headset){line(ctx,[[-R-4,8],[-R+2,-70],[-50,-R-22],[50,-R-22],[R-2,-70],[R+4,8]],23);line(ctx,[[-R-4,8],[-R+2,-70],[-50,-R-22],[50,-R-22],[R-2,-70],[R+4,8]],12,'#8f5bff',1);[-1,1].forEach(s=>{const X=s*(R+4)+p.turn*-9;shape(ctx,oval(X,12,24,38,12),'#3a3352',6.5);shape(ctx,oval(X,12,11,20,10),'#39e6ff',4,{w:.6})});line(ctx,[[-R,42],[-R+16,84],[mx-46,my+34]],9);shape(ctx,oval(mx-42,my+33,13,9,8),'#3a3352',5)}
 if(p.sweat)for(let i=0;i<5;i++){const u=(t*2.1+i*.37)%1,sd=i%2?1:-1,a=-1.35+sd*(.75+.32*(i%3)),r=R+12+u*62*p.sweat,x=Math.cos(a)*r*1.05,y=Math.sin(a)*r+u*u*34,k=(.75+.4*hash(i,3))*Math.sin(Math.PI*Math.min(1,u*1.15+.12));if(k>.1){ctx.save();ctx.translate(x,y);ctx.rotate(a+1.57);ctx.scale(k,k);shape(ctx,[[0,-25],[5,-12],[13,3],[9,15],[0,18],[-9,15],[-13,3],[-5,-12]],'#7fd3f7',5/k**.5,{w:.5});ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-4,4,3,6,.3,0,7);ctx.fill();ctx.restore()}}
 ctx.restore()};
 const pre=p.armsBehindHead!==false;
 if(pre){if(front.includes('L'))AL();if(front.includes('R'))AR();headG()}else{headG();if(front.includes('L'))AL();if(front.includes('R'))AR()}
 if(p.over)p.over(ctx,K);
 ctx.restore();return out}
function hair(ctx,c,R,p,pass,t){const o=p.turn*14,H=c.hairC||'#231a1c',k=c.hair;
 if(pass==1){if(k=='afro')shape(ctx,[...Array(18)].map((_,i)=>{const a=i/18*6.283;return[Math.cos(a)*(R+30+(i%2)*9)-o*.4,Math.sin(a)*(R+26+(i%2)*9)-24]}),H,8);
  if(k=='long')shape(ctx,[[-R-16,-20],[-R+10,-R+6],[0,-R-24],[R-10,-R+6],[R+16,-20],[R+22,90],[R+6,142],[60,120],[-60,120],[-R-6,142],[-R-22,90]],H,8);
  if(k=='bun'){shape(ctx,oval(-o*.4,-R-30,42,38,10),H,8)}}
 else{const cap=(l,r,d)=>[[-R+2,l],[-R+4,-52],[-70,-R+8],[0,-R-13],[70,-R+8],[R-4,-52],[R-2,r],...d];
  if(k=='tuft'){const s=Math.sin(t*7)*3;shape(ctx,[[-62,-R+22],[-52,-R-22],[-20,-R-14],[-6+s,-R-52],[14,-R-18],[48+s,-R-40],[50,-R-6],[74,-R+30],[40,-R+22],[14,-R+34],[-16,-R+20],[-40,-R+36]],c.hairC||'#7a4526',6.5)}
  if(k=='afro'||k=='bun'||k=='long')shape(ctx,cap(-28,-28,[[70+o,-62],[20+o,-76],[-20+o,-74],[-74+o,-58]]),H,7,{w:1});
  if(k=='short')shape(ctx,cap(-44,-44,[[60+o,-70],[30+o,-60],[0+o,-76],[-34+o,-62],[-66+o,-72]]),H,8,{w:1});
  if(k=='spike')shape(ctx,[[-R+6,-44],[-R-8,-88],[-72,-R+8],[-54,-R-34],[-22,-R-14],[4,-R-46],[28,-R-14],[62,-R-30],[74,-R+10],[R+6,-86],[R-6,-44],[60+o,-68],[0+o,-60],[-60+o,-68]],H,8);
  if(c.flower)flower(ctx,(c.flowerS||1)*76-o*.3,-74,25,c.flower,5)}}

const blobTex=(()=>{let t;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(0,0,0,.75)');r.addColorStop(.45,'rgba(0,0,0,.42)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return t=new THREE.CanvasTexture(c)}})();
export class Char{
 constructor(scene,cfg,{q=1.5,scale=1,tint='#ffffff',shadow=.75}={}){this.c=cfg;this.q=q;this.k=scale;const cv=this.cv=document.createElement('canvas');cv.width=CW*q;cv.height=CH*q;this.ctx=cv.getContext('2d');
  const tx=this.tex=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=2;
  const g=new THREE.PlaneGeometry(CW*U,CH*U);g.translate(0,CH*U/2-(CH-FOOT)*U,0);
  this.mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.2,side:THREE.DoubleSide,color:tint}));this.mesh.castShadow=true;this.mesh.scale.setScalar(scale);this.mesh.renderOrder=5;
  this.blob=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:blobTex(),transparent:true,depthWrite:false,color:'#201018',opacity:shadow,polygonOffset:true,polygonOffsetFactor:-2}));this.blob.rotation.x=-Math.PI/2;this.blob.renderOrder=2;this.sh=shadow;
  scene.add(this.mesh,this.blob);this.out={}}
 // pos: feet world position, ground: y for contact shadow
 update(t,pose,cam,pos,{ground=pos[1],yaw=null,pitch=.35,blob=1}={}){
  this.out=drawChar(this.ctx,this.c,pose,t,this.q);this.tex.needsUpdate=true;const m=this.mesh;m.position.set(...pos);
  const dx=cam.position.x-pos[0],dz=cam.position.z-pos[2],dy=cam.position.y-pos[1]-1.2;m.rotation.order='YXZ';m.rotation.y=yaw??Math.atan2(dx,dz);m.rotation.x=-Math.atan2(dy,Math.hypot(dx,dz))*pitch;m.updateMatrixWorld();
  const h=(pose.y||0)*U*this.k+pos[1]-ground,s=this.k*blob*(1+h*.25);this.blob.position.set(pos[0]+(pose.x||0)*U,ground+.012,pos[2]+.02);this.blob.scale.set(.95*s,.5*s,1);this.blob.material.opacity=this.sh/(1+h*2.2);this.blob.visible=blob>0}
 world(n,z=0){const p=this.out[n];return this.mesh.localToWorld(new THREE.Vector3((p[0]-CW/2)*U,(FOOT-p[1])*U,z))}
}
// ---- cast (identical everywhere) ----
export const NARR={seed:1,shirt:'#f2703a',dark:'#c9521f',pattern:'stripe',motif:'#2f6fae',collar:'#ffe2c4',pants:'#3d5a8c',pantLen:.6,shoe:'#f5f0e6',hair:'tuft'};
export const STREAM={seed:2,shirt:'#7b4be0',dark:'#5a30b8',pattern:'hoodie',sleeve:.85,pants:'#2c2a40',pantLen:.8,shoe:'#39e6ff',hair:'spike',hairC:'#35c9d6',headset:1};
export const OFFIC={seed:3,shirt:'#3b3560',dark:'#2b2540',pattern:'suit',sleeve:.84,cuff:'#ffffff',pants:'#3b3560',pantLen:.86,shoe:'#1d1a26',hat:'top',bow:'#c9303e',monocle:1,stache:1,wide:52};
const L1=['#ff5d8f','#fff3f6','#ffb02e'],L2=['#ffffff','#ffd9ec','#ff86b3'],L3=['#ffcf3a','#ff7b2e','#fff0b8'];
const isl=(seed,shirt,motif,hair,x={})=>({seed,shirt,dark:shirt,motif,pattern:'floral',hair,lei:[L1,L2,L3][seed%3],shoe:'#ffffff',pants:'#e9dcc0',...x});
const grass={skirt:'#d8b65a',skirtD:'#9c7a2c',pants:null};
export const ISL=[isl(11,'#1fa3a0','#d8fff6','afro',{flower:'#ff5d8f'}),isl(12,'#e8443f','#ffe08a','short'),isl(13,'#ffb52e','#fff','long',{flower:'#fff',...grass}),isl(14,'#2f7fd8','#fff','spike'),isl(15,'#e85fa6','#ffe9f4','bun',{flower:'#ffcf3a',...grass}),isl(16,'#55b04a','#fdf6b0','short',{hat:'straw'}),
 isl(17,'#8b5bd0','#ffd9ff','long',{flower:'#ff7b2e',flowerS:-1}),isl(18,'#ff7b3d','#fff3c8','afro'),isl(19,'#19b8d4','#fff','bun',{flower:'#ff5d8f',...grass}),isl(20,'#d63f6b','#ffd0dd','spike'),isl(21,'#3a9d6e','#ffe27a','long',{flower:'#ffffff'}),isl(22,'#f0c419','#d6552f','short'),isl(23,'#4a68d8','#c9e2ff','afro',{flower:'#ffcf3a',flowerS:-1})];
