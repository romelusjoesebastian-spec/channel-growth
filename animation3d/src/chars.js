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
// Small solid ink hand; pointing / open / thumb add short finger strokes.
function hand(ctx,x,y,ang,kind,s=1){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(s,s);
 const f=kind=='open'?[[-.7,29,8],[-.05,33,8],[.6,29,8]]:kind=='point'?[[0,44,9.5]]:kind=='thumb'?[[-1.4,33,11]]:[];
 f.forEach(([a,l,w])=>line(ctx,[[0,0],[Math.cos(a)*l,Math.sin(a)*l]],w,INK,.5));
 shape(ctx,oval(3,0,14,13.5,10),INK,3,{w:.8});
 if(kind=='cam'){ // open hand tapping the lens: spread stick fingers on a round palm
  const F=[[-13,-8,-21,-37],[-4,-12,-7,-47],[6,-12,8,-46],[14,-7,21,-36],[-13,8,-33,-8]],palm=oval(0,3,19,18,12);
  for(const[w,k]of[[14.5,INK],[8,'#5d587f']]){for(const f of F)line(ctx,[[f[0],f[1]],[f[2],f[3]]],w,k,0);if(k==INK)shape(ctx,palm,INK,7,{w:0});else shape(ctx,palm,k,0,{w:0})}
  for(const f of F)line(ctx,[[lerp(f[0],f[2],.8)-1,lerp(f[1],f[3],.8)],[f[2]-1,f[3]]],3.6,'#a9a5cf',0);
  line(ctx,[[-9,5],[-2,0],[8,1]],2.4,INK,.2);line(ctx,[[-7,12],[1,8],[10,9]],2.4,INK,.2)}
 ctx.restore()}
function arm(ctx,c,sx,sy,d,kind,side,q){ // d: [dx,dy] shoulder->hand; short sleeve in the outfit colour, then a thin stick arm
 const hx=sx+d[0],hy=sy+d[1],L=Math.hypot(...d)||1,A=80,h=Math.sqrt(Math.max(0,A*A-L*L/4)),b=(q.bend??1)*side;
 const X=(sx+hx)/2-d[1]/L*h*b*.8,Y=(sy+hy)/2+d[0]/L*h*b*.8;
 const n=(p,k)=>[lerp(X,p[0],k),lerp(Y,p[1],k)],S=[sx,sy],H=[hx,hy];
 line(ctx,[S,n(S,.55),n(S,.16),n(H,.16),n(H,.55),H],10,INK,.9);
 const e=n(S,1-(c.sleeve||.5));ctx.lineCap='butt';for(const [w,k,x] of[[33,INK,0],[20,c.sleeveC||c.shirt,5]]){const u=Math.hypot(e[0]-sx,e[1]-sy)||1,z=x/u;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(lerp(e[0],sx,z),lerp(e[1],sy,z));ctx.lineWidth=w;ctx.strokeStyle=k;ctx.stroke()}ctx.lineCap='round';
 const ang=Math.atan2(hy-Y,hx-X);if(kind!='none')hand(ctx,hx,hy,q.ang??ang,kind,q.s||1);return[hx,hy,ang]}
const DEF={x:0,y:0,sx:1,sy:1,rot:0,lean:0,hip:0,turn:0,nod:0,tilt:0,blink:0,look:[0,0],brow:0,browA:0,open:0,smile:.6,mw:1,eye:1,happy:0,L:[-62,95],R:[62,95],Lk:'fist',Rk:'fist',Lq:{},Rq:{},fl:[-30,0],fr:[30,0],front:'LR',headY:0};
const G=.93,HIP=172,T=-136,R=124; // overall scale, leg length, torso height, head radius
const GOLD='#e0a92e',SH='rgba(18,10,60,.2)';
export function drawChar(ctx,c,p0,t,q){
 const p={...DEF,...p0};seed=c.seed*13.7;boil=Math.floor(t*7+c.seed)%6;sid=0;const out={};
 ctx.setTransform(q,0,0,q,0,0);ctx.clearRect(0,0,CW,CH);ctx.lineCap=ctx.lineJoin='round';
 const mark=(n,x,y)=>{const m=ctx.getTransform(),v=m.transformPoint({x,y});out[n]=[v.x/q,v.y/q]};
 ctx.translate(CW/2+p.x,FOOT-p.y);ctx.rotate(p.rot);ctx.scale(p.sx*G,p.sy*G);
 const hipY=-HIP-p.hip,w=c.wide||54;
 const leg=(s,f)=>{const hx=s*w*.42,fy=-5-f[1],kx=(hx+f[0])/2+(f[2]||s*3),ky=(hipY+fy)/2,dir=p.toe??s*.6,m=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)],A=[hx,hipY-6],K=[kx,ky],F=[f[0],fy];
  line(ctx,[A,m(A,K,.6),m(A,K,.94),m(K,F,.06),m(K,F,.4),F],10.5,INK,.8);line(ctx,[F,[f[0]+dir*28,fy+1]],10.5,INK,.5)};
 leg(-1,p.fl);leg(1,p.fr);
 ctx.save();ctx.translate(0,hipY);ctx.rotate(p.lean);
 const K={shape,line,oval,rrect,INK,hand},sw=w*.74;
 const AL=()=>{const h=arm(ctx,c,-sw,T+26,p.L,p.Lk,-1,p.Lq);mark('L',h[0],h[1]);out.La=h[2];p.propL&&p.propL(ctx,h[0],h[1],K)},AR=()=>{const h=arm(ctx,c,sw,T+26,p.R,p.Rk,1,p.Rq);mark('R',h[0],h[1]);p.propR&&p.propR(ctx,h[0],h[1],K)};
 if(p.back)p.back(ctx,K);
 if(!p.front.includes('L'))AL();if(!p.front.includes('R'))AR();
 torso(ctx,c,w,p,t);
 const front=p.front,headG=()=>head(ctx,c,p,t,mark);
 if(p.armsBehindHead!==false){if(front.includes('L'))AL();if(front.includes('R'))AR();headG()}else{headG();if(front.includes('L'))AL();if(front.includes('R'))AR()}
 if(p.over)p.over(ctx,K);
 ctx.restore();return out}
function torso(ctx,c,w,p,t){const o=c.outfit,sx=p.turn*w*.35,sway=Math.sin(t*5+c.seed)*3;
 if(o=='coat')for(const k of[-1,1])shape(ctx,[[k*8,-20],[k*w,-20],[k*(w+8),30],[k*(w-4)+sway,74],[k*(w-26)+sway,66],[k*10,26]],c.shirt,7); // coat tails
 const tor=wob([[-w+10,T+6],[-w*.5,T-4],[w*.5,T-4],[w-10,T+6],[w,T+46],[w+2,-34],[w+3,4],[w-6,16],[0,19],[-w+6,16],[-w-3,4],[-w-2,-34],[-w,T+46]],1.5),path=()=>spline(ctx,tor,true);
 if(o=='hoodie')shape(ctx,[[-w-8,T+16],[-w-4,T-20],[0,T-34],[w+4,T-20],[w+8,T+16],[0,T+36]],c.dark,7.5);
 path();ctx.fillStyle=c.shirt;ctx.fill();ctx.save();path();ctx.clip();
 if(o=='vest'){ // field reporter: open canvas vest over a tee, pockets, satchel strap
  shape(ctx,[[-30+sx,T-10],[-30+sx,T-10],[30+sx,T-10],[30+sx,T-10],[17+sx,T+70],[20+sx,30],[20+sx,30],[-20+sx,30],[-20+sx,30],[-17+sx,T+70]],c.tee,5);
  for(const k of[-1,1]){const x=sx*.6+k*38;shape(ctx,[[x-14,-48],[x-14,-48],[x+14,-48],[x+14,-48],[x+13,-16],[x+13,-16],[x-13,-16],[x-13,-16]],c.dark,4.5,{w:.8});line(ctx,[[x-14,-38],[x+14,-38]],3.5,INK,.5)}
  line(ctx,[[-w,T+10],[w+4,-22]],15);line(ctx,[[-w,T+10],[w+4,-22]],7,'#8a4b2a')}
 if(o=='hoodie'){shape(ctx,[[-30+sx,-46],[30+sx,-46],[42+sx,0],[42+sx,6],[-42+sx,6],[-42+sx,0]],c.dark,5);
  shape(ctx,[[sx+8,T+42],[sx+8,T+42],[sx-15,T+72],[sx-15,T+72],[sx-1,T+70],[sx-1,T+70],[sx-8,T+94],[sx-8,T+94],[sx+16,T+62],[sx+16,T+62],[sx+2,T+63],[sx+2,T+63]],'#ffd23f',4,{w:.5});
  for(const k of[-1,1])line(ctx,[[sx+k*20,T+14],[sx+k*22,T+46+k*4]],4.5,'#f4f0ff')}
 if(o=='coat'){shape(ctx,[[-24+sx,T-8],[-24+sx,T-8],[24+sx,T-8],[24+sx,T-8],[sx,T+92],[sx,T+92]],'#f7f3ea',5);line(ctx,[[sx,T+92],[sx,24]],4.5);
  shape(ctx,[[-24+sx,T-6],[-46+sx,T+24],[-32+sx,T+36],[-34+sx,T+46],[sx,T+94]],c.dark,5);shape(ctx,[[24+sx,T-6],[46+sx,T+24],[32+sx,T+36],[34+sx,T+46],[sx,T+94]],c.dark,5);
  line(ctx,[[-w-4,T+36],[w+8,-10]],27);line(ctx,[[-w-4,T+36],[w+8,-10]],18,'#2fa39a');line(ctx,[[-w-4,T+36],[w+8,-10]],3,'#f3d680')}
 if(o=='floral'){const r=rng(c.seed*99);for(let i=0;i<9;i++)flower(ctx,lerp(-44,44,(i%3)/2)+r()*14-7,T+24+Math.floor(i/3)*44+r()*12,13,c.motif,0);line(ctx,[[sx,T],[sx,20]],3.2,INK,.6)}
 if(o=='wrap'){ // plain top with a bold leaf across it
  ctx.save();ctx.translate(-6,T+58);ctx.rotate(-.5);for(let i=-3;i<=3;i++){ctx.beginPath();ctx.ellipse(i*4,Math.abs(i)*3-14,7,34,i*.38,0,7);ctx.fillStyle=c.motif;ctx.fill()}ctx.restore()}
 for(let i=0;i<30;i++){const h=k=>hash(i+c.seed*7,k),x=lerp(-w,w,h(1)),y=lerp(T,16,h(2));ctx.strokeStyle=i%2?'rgba(255,255,255,.06)':'rgba(10,5,40,.07)';ctx.lineWidth=5+h(3)*12;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(h(4)-.5)*46,y+14+h(5)*22);ctx.stroke()}
 ctx.fillStyle=SH;ctx.beginPath();ctx.moveTo(w+20,T-10);ctx.quadraticCurveTo(w*.35,-50,w*.45,40);ctx.lineTo(w+30,40);ctx.fill();ctx.beginPath();ctx.ellipse(6,T-4,w,26,0,0,7);ctx.fill();ctx.restore();
 path();ctx.lineWidth=7.5;ctx.strokeStyle=INK;ctx.stroke();
 if(c.skirt){const n=c.skirt=='grass'?10:0; // woven dance skirt, or a wrapped lavalava
  if(n){const e=[];for(let i=0;i<=n;i++)e.push([lerp(-w-24,w+24,i/n)+sway,52+(i%2)*13]);shape(ctx,[[-w-3,-22],[-w-3,-22],...e,[w+3,-22],[w+3,-22]],'#dcb765',7);for(let i=1;i<n;i++)line(ctx,[[lerp(-w,w,i/n),-2],[e[i][0],e[i][1]-10]],3.6,'#8f6a28');
   shape(ctx,[[-w-6,-30],[-w-6,-30],[w+6,-30],[w+6,-30],[w+8,-4],[w+8,-4],[-w-8,-4],[-w-8,-4]],c.skirtC,6);for(let i=0;i<5;i++){const x=lerp(-w+8,w-8,i/4);ctx.beginPath();ctx.moveTo(x-10,-8);ctx.lineTo(x,-26);ctx.lineTo(x+10,-8);ctx.fillStyle='#fff6df';ctx.fill()}}
  else{shape(ctx,[[-w-4,-26],[-w-4,-26],[w+4,-26],[w+4,-26],[w+12+sway,46],[w+12+sway,46],[-w-12+sway,46],[-w-12+sway,46]],c.skirtC,7);line(ctx,[[w*.3,-22],[w*.1,14],[w*.35+sway,44]],4.5);for(let i=0;i<4;i++)flower(ctx,-w+8+i*30+sway*.6,i%2?28:4,9,'#fff6df',0)}}
 if(c.lei){const m=9;for(let i=0;i<m;i++){const a=lerp(-.08,1.08,i/(m-1))*Math.PI;flower(ctx,-Math.cos(a)*w*.76,T+12+Math.sin(a)*44+Math.sin(t*6+i)*1.2,14,c.lei[i%c.lei.length],4)}}
 if(c.scarf){shape(ctx,[[sx+6,T+16],[sx+30,T+50],[sx+16,T+58],[sx-4,T+28]],c.scarf,5.5);shape(ctx,[[-44,T],[-20,T-10],[20,T-10],[44,T],[34,T+20],[0,T+30],[-34,T+20]],c.scarf,6.5)}
 if(o=='coat'){shape(ctx,oval(-w*.42,T+66,15,15,12),GOLD,5.5,{w:.6});shape(ctx,oval(-w*.42,T+66,6,6,8),'#fff3cf',0)}}
function head(ctx,c,p,t,mark){
 ctx.save();ctx.translate(p.turn*7,T+6+p.headY);ctx.rotate(p.tilt);ctx.translate(0,-R+7);
 const fx=p.turn*48,fy=p.nod*26;mark('head',0,0);
 const O=wob(oval(0,0,R*1.01,R*.985,16),2.2),hp=()=>spline(ctx,O,true);
 hp();ctx.fillStyle='#fffefb';ctx.fill();ctx.save();hp();ctx.clip();
 // cel shade: two soft-stepped crescents on the lower right
 for(const [dx,dy,r,col] of[[-30,-33,R+6,'rgba(150,152,205,.36)'],[-16,-18,R+3,'rgba(118,118,182,.4)']]){ctx.beginPath();ctx.rect(-200,-200,400,400);ctx.moveTo(dx+r,dy);ctx.arc(dx,dy,r,0,6.2832,true);ctx.closePath();ctx.fillStyle=col;ctx.fill('evenodd')}
 if(c.hat||c.crown){ctx.fillStyle='rgba(118,118,182,.26)';ctx.beginPath();ctx.ellipse(0,-94,R,50,0,0,7);ctx.fill()}
 ctx.restore();
 hp();ctx.lineWidth=8;ctx.strokeStyle=INK;ctx.stroke();ctx.beginPath();ctx.ellipse(1.5,2,R,R*.975,0,.2,2.1);ctx.lineWidth=5.5;ctx.stroke(); // heavier ink underneath
 face(ctx,c,p,fx,fy);wear(ctx,c,p,t);
 if(p.sweat)for(let i=0;i<5;i++){const u=(t*2.1+i*.37)%1,sd=i%2?1:-1,a=-1.35+sd*(.75+.32*(i%3)),r=R+14+u*58*p.sweat,x=Math.cos(a)*r*1.05,y=Math.sin(a)*r+u*u*34,k=(.7+.4*hash(i,3))*Math.sin(Math.PI*Math.min(1,u*1.15+.12));if(k>.1){ctx.save();ctx.translate(x,y);ctx.rotate(a+1.57);ctx.scale(k,k);shape(ctx,[[0,-25],[5,-12],[13,3],[9,15],[0,18],[-9,15],[-13,3],[-5,-12]],'#8fd4f2',5.5/k**.5,{w:.5});ctx.restore()}}
 ctx.restore()}
function face(ctx,c,p,fx,fy){
 const ring=c.eyes=='ring'||p.eye>1.12,bl=clamp(p.blink),bw=c.browW||10.5;
 [-1,1].forEach((s,i)=>{const w=1-clamp(s*p.turn,0,1)*.38,ex=fx+s*(c.gap||38)*(1-Math.abs(p.turn)*.17),ey=fy-2,big=clamp(p.eye,.9,1.4),A=(p.browA+(i?p.browR||0:0))*s;let by;
  if(p.happy>.5){line(ctx,[[ex-18*w,ey+9],[ex-9*w,ey-12],[ex+9*w,ey-12],[ex+18*w,ey+9]],8,INK,.6);by=ey-32}
  else if(p.squint){line(ctx,s<0?[[ex-16*w,ey-12],[ex+14*w,ey],[ex+14*w,ey],[ex-16*w,ey+12]]:[[ex+16*w,ey-12],[ex-14*w,ey],[ex-14*w,ey],[ex+16*w,ey+12]],7.5,INK,.6);by=ey-28}
  else if(bl>(ring?.4:.7)){line(ctx,[[ex-17*w,ey+4],[ex,ey+10],[ex+17*w,ey+4]],7.5,INK,.5);by=ey-26-p.brow*7}
  else if(ring){const rx=21*big*w,ry=26*big;shape(ctx,oval(ex,ey,rx,ry,14),'#fff',6,{w:.9});ctx.save();ctx.beginPath();ctx.ellipse(ex,ey,rx,ry,0,0,7);ctx.clip();ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(ex+p.look[0]*9*w,ey+p.look[1]*12,8.5*w,10,0,0,7);ctx.fill();if(bl>.15){const Y=ey-ry+ry*1.5*bl;ctx.fillStyle='#e4e3f3';ctx.fillRect(ex-40,ey-ry-4,80,Y-ey+ry+4);line(ctx,[[ex-30,Y],[ex+30,Y]],5,INK,.3)}ctx.restore();by=ey-ry-13-p.brow*7}
  else{const rx=11*w,ry=19*big*(1-bl*.75);ctx.fillStyle=INK;ctx.beginPath();ctx.ellipse(ex+p.look[0]*9*w,ey+p.look[1]*8,rx,ry,0,0,7);ctx.fill();by=ey-25-p.brow*10}
  if(c.hat||c.crown)by=Math.max(by,-47);
  line(ctx,[[ex-23*w,by+3+A*11],[ex-8*w,by-5+A*4],[ex+8*w,by-5-A*4],[ex+23*w,by+3-A*11]],bw,INK,.7);
  if(c.monocle&&i){ctx.beginPath();ctx.ellipse(ex,ey,33*w,34,0,0,7);ctx.lineWidth=9;ctx.strokeStyle=INK;ctx.stroke();ctx.lineWidth=4.5;ctx.strokeStyle=GOLD;ctx.stroke();line(ctx,[[ex+29*w,ey+16],[ex+38*w,ey+50],[ex+26*w,ey+82]],3.5,GOLD)}});
 const mx=fx*1.05,my=fy+50,mw=30*p.mw*(1-Math.abs(p.turn)*.15),sm=p.smile*13;
 if(p.grit){shape(ctx,[[mx-29,my-6],[mx-29,my-6],[mx+29,my-10],[mx+29,my-10],[mx+27,my+13],[mx+27,my+13],[mx-27,my+15],[mx-27,my+15]],'#fff',6.5,{w:1.6});line(ctx,[[mx-27,my+4],[mx-14,my+1],[mx-2,my+5],[mx+12,my],[mx+27,my+2]],3.6,INK,.5)}
 else if(p.open>.07){const o=p.open*40,m=[[mx-mw,my-sm*.5],[mx-mw*.5,my-sm*.1-o*.08],[mx+mw*.5,my-sm*.1-o*.08],[mx+mw,my-sm*.5],[mx+mw*.72,my+o*.75],[mx,my+o*1.1+sm*.3],[mx-mw*.72,my+o*.75]];
  shape(ctx,m,'#2a1220',0,{w:0});ctx.save();spline(ctx,m,true);ctx.clip();ctx.fillStyle='#d9596a';ctx.beginPath();ctx.ellipse(mx,my+o*1.15+4,mw*.6,o*.45,0,0,7);ctx.fill();ctx.restore();shape(ctx,m,null,6.5,{w:.5})}
 else line(ctx,[[mx-mw*.8,my-sm*.5],[mx-mw*.35,my+sm*.5],[mx+mw*.35,my+sm*.6],[mx+mw*.8,my-sm*.7]],7.5,INK,.6)}
function wear(ctx,c,p,t){const o=p.turn*12,k=c.hat;ctx.save();ctx.translate(o*.6,-(p.hatY||0)-(k=='cap'?13:k=='wrap'?6:0));ctx.rotate((c.hatA||0)+(p.hatR||0));
 const part=(P,f,lw=7.5,paint)=>{const Q=wob(P,1.4);spline(ctx,Q,true);ctx.fillStyle=f;ctx.fill();ctx.save();spline(ctx,Q,true);ctx.clip();paint&&paint();ctx.fillStyle=SH;ctx.beginPath();ctx.moveTo(150,-260);ctx.quadraticCurveTo(50,-130,74,0);ctx.lineTo(220,0);ctx.lineTo(220,-260);ctx.fill();ctx.restore();spline(ctx,Q,true);ctx.lineWidth=lw;ctx.strokeStyle=INK;ctx.stroke()};
 if(k=='cap'){ // floppy flat cap, soft crown slumped to one side, small peak
  part([[-104,-62],[-128,-92],[-112,-142],[-50,-166],[30,-158],[92,-136],[116,-92],[100,-60],[0,-78]],c.hatC,8,()=>{ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=4;for(let i=-6;i<9;i++){ctx.beginPath();ctx.moveTo(i*26,-180);ctx.lineTo(i*26-34,-50);ctx.stroke()}ctx.strokeStyle='rgba(20,10,50,.2)';for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-140,-150+i*26);ctx.lineTo(140,-160+i*26);ctx.stroke()}line(ctx,[[-10,-164],[-40,-120],[-54,-70]],4)});
  part([[-62+o*2,-76],[0+o*2,-90],[62+o*2,-76],[88+o*2,-54],[56+o*2,-50],[0+o*2,-60],[-56+o*2,-50],[-88+o*2,-54]],c.hatD,7.5);shape(ctx,oval(-14,-164,11,8,8),c.hatD,6)}
 if(k=='top'){part([[-66,-88],[-66,-88],[-60,-140],[-76,-208],[-76,-208],[0,-216],[76,-208],[76,-208],[60,-140],[66,-88],[66,-88]],c.hatC,8,()=>{ctx.fillStyle='#2fa39a';ctx.fillRect(-90,-122,180,50);line(ctx,[[-70,-122],[0,-117],[70,-122]],4.5);line(ctx,[[-56,-196],[-46,-140]],9,'rgba(255,255,255,.28)')});
  part([[-108,-92],[-96,-104],[0,-90],[96,-104],[108,-92],[80,-74],[0,-68],[-80,-74]],c.hatC,8);line(ctx,[[40,-112],[56,-160],[78,-182]],15);line(ctx,[[40,-112],[56,-160],[76,-180]],7,'#f7f3ea')}
 if(k=='palm'){ // plaited palm-leaf hat with loose leaf tips
  const n=13,e=[];for(let i=0;i<=n;i++){const x=lerp(-138,138,i/n);e.push([x,-58-26*(1-(x/138)**2)+(i%2?17:-3)])}
  part([[-92,-80],[-84,-128],[-46,-158],[46,-158],[84,-128],[92,-80]],c.hatC,8,()=>{for(let r=0;r<6;r++)for(let i=-6;i<7;i++)if((r+i)%2){ctx.fillStyle='rgba(80,110,30,.28)';ctx.fillRect(i*18-9,-166+r*16,18,16)}ctx.fillStyle=c.hatB;ctx.fillRect(-120,-106,240,16)});
  const P=[[-138,-72],[-92,-96],[0,-108],[92,-96],[138,-72],...e.reverse()];part(P,c.hatC,7.5,()=>{ctx.strokeStyle='rgba(70,90,24,.55)';ctx.lineWidth=3;for(let i=0;i<=n;i++){const x=lerp(-130,130,i/n);ctx.beginPath();ctx.moveTo(x*.7,-106);ctx.lineTo(x,-52);ctx.stroke()}})}
 if(k=='wrap'){ // knotted cloth headwrap
  shape(ctx,[[100,-78],[142,-104],[150,-82],[116,-62]],c.hatC,7);shape(ctx,[[100,-74],[140,-54],[128,-34],[98,-58]],c.hatC,7);
  part([[-118,-52],[-116,-92],[-72,-134],[0,-146],[72,-134],[116,-92],[118,-52],[60,-78],[0,-86],[-60,-78]],c.hatC,8,()=>{for(let i=0;i<9;i++)flower(ctx,-104+i*26,-92-28*Math.sin(i/8*3.14)+(i%2)*18,9,c.hatB,0)});shape(ctx,oval(106,-68,14,14,9),c.hatC,6.5)}
 if(c.crown){const n=11;for(const f of[1,0])for(let i=0;i<n;i++){const a=lerp(-1.02,1.02,i/(n-1)),x=Math.sin(a)*R*1.02,y=-Math.cos(a)*30-58-Math.cos(a)*6;if(f){ctx.save();ctx.translate(x,y-12);ctx.rotate(a*.9+(i%2?.35:-.35));shape(ctx,[[0,8],[-9,-8],[0,-30],[9,-8]],'#4d9a45',5,{w:.6});ctx.restore()}else flower(ctx,x,y,17,c.crown[i%c.crown.length],4.5)}}
 if(c.flower)flower(ctx,(c.flowerS||1)*94-o*.6,-70,27,c.flower,5.5);
 if(c.cans){ // cat-ear headset
  for(const s of[-1,1])shape(ctx,[[s*34,-R-10],[s*34,-R-10],[s*84,-R-72],[s*84,-R-72],[s*106,-R+30],[s*106,-R+30]],'#ff7ac0',7.5);
  const b=[[-R-6,0],[-R-4,-66],[-74,-R-10],[74,-R-10],[R+4,-66],[R+6,0]];line(ctx,b,26);line(ctx,b,13,'#ffd23f',1);
  for(const s of[-1,1]){const X=s*(R+6)-o*1.3;shape(ctx,oval(X,10,26,40,12),'#ff7ac0',7.5);shape(ctx,oval(X,10,12,21,10),'#5ee0e8',5,{w:.6})}
  line(ctx,[[-R,46],[-R+20,88],[o*4-54,82]],8.5);shape(ctx,oval(o*4-48,81,15,10,8),'#ffd23f',5.5)}
 ctx.restore()}

const blobTex=(()=>{let t;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(0,0,0,.75)');r.addColorStop(.45,'rgba(0,0,0,.42)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return t=new THREE.CanvasTexture(c)}})();
export class Char{
 constructor(scene,cfg,{q=1.5,scale=1,tint='#ffffff',shadow=.75}={}){this.c=cfg;this.q=q;this.k=scale;const cv=this.cv=document.createElement('canvas');cv.width=CW*q;cv.height=CH*q;this.ctx=cv.getContext('2d');
  const tx=this.tex=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=2;
  const g=new THREE.PlaneGeometry(CW*U,CH*U);g.translate(0,CH*U/2-(CH-FOOT)*U,0);
  this.mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.2,side:THREE.DoubleSide,color:tint}));this.mesh.castShadow=true;this.mesh.scale.setScalar(scale);this.mesh.renderOrder=5;
  this.blob=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:blobTex(),transparent:true,depthWrite:false,color:'#201018',opacity:shadow,polygonOffset:true,polygonOffsetFactor:-2}));this.blob.rotation.x=-Math.PI/2;this.blob.renderOrder=2;this.sh=shadow;
  scene.add(this.mesh,this.blob);this.out={}}
 // pos: feet world position, ground: y for contact shadow
 update(t,pose,cam,pos,{ground=pos[1],yaw=null,pitch=.35,blob=1,spin=0}={}){
  this.out=drawChar(this.ctx,this.c,pose,t,this.q);this.tex.needsUpdate=true;const m=this.mesh;m.position.set(...pos);
  const dx=cam.position.x-pos[0],dz=cam.position.z-pos[2],dy=cam.position.y-pos[1]-1.2;m.rotation.order='YXZ';m.rotation.y=yaw??Math.atan2(dx,dz);m.rotation.x=-Math.atan2(dy,Math.hypot(dx,dz))*pitch;m.rotation.z=spin;
  if(spin){const h=1.2*this.k;m.position.x+=Math.sin(spin)*h;m.position.y+=h*(1-Math.cos(spin))} // tumble about the body centre, outside the canvas so nothing clips
  m.updateMatrixWorld();
  const h=(pose.y||0)*U*this.k+pos[1]-ground,s=this.k*blob*(1+h*.25);this.blob.position.set(pos[0]+(pose.x||0)*U,ground+.012,pos[2]+.02);this.blob.scale.set(.95*s,.5*s,1);this.blob.material.opacity=this.sh/(1+h*2.2);this.blob.visible=blob>0}
 world(n,z=0){const p=this.out[n];return this.mesh.localToWorld(new THREE.Vector3((p[0]-CW/2)*U,(FOOT-p[1])*U,z))}
}
// ---- cast (original designs, identical everywhere) ----
// Narrator: roving reporter. Streamer: neon hoodie + cat-ear headset. Official: tailcoat, sash, feathered top hat.
export const NARR={seed:1,outfit:'vest',shirt:'#c9a063',dark:'#ae8449',tee:'#f1eee2',sleeveC:'#f1eee2',scarf:'#d9503f',hat:'cap',hatC:'#2d7f86',hatD:'#1f5f68',hatA:-.05};
export const STREAM={seed:2,outfit:'hoodie',shirt:'#7d57e0',dark:'#5836ad',sleeve:.95,cans:1,browW:9};
export const OFFIC={seed:3,outfit:'coat',shirt:'#6b2f55',dark:'#4c1f3d',sleeve:.95,wide:62,hat:'top',hatC:'#4c1f3d',monocle:1,browW:13,gap:36,hatA:-.04};
const L1=['#ff5d8f','#fff3f6','#ffb02e'],L2=['#ffffff','#ffd9ec','#ff86b3'],L3=['#ffcf3a','#ff7b2e','#fff0b8'],PALM='#a9b657',DRY='#d9bd6c';
const isl=(seed,outfit,shirt,motif,x={})=>({seed,outfit,shirt,motif,...x});
const grass=c=>({skirt:'grass',skirtC:c}),lava=c=>({skirt:'lava',skirtC:c}),palm=(c,b)=>({hat:'palm',hatC:c,hatB:b}),knot=(c,b)=>({hat:'wrap',hatC:c,hatB:b});
export const ISL=[isl(11,'floral','#1c8f96','#d8fff6',{crown:L1,...lava('#d8573f')}),isl(12,'wrap','#d8573f','#ffd98a',{...palm(PALM,'#d8573f'),browW:13}),isl(13,'wrap','#eaa52f','#fff2c4',{eyes:'ring',flower:'#ff5d8f',lei:L2,...grass('#c23b4a')}),
 isl(14,'floral','#2b69b8','#ffffff',{...knot('#eaa52f','#fff6df')}),isl(15,'floral','#cf4f8c','#ffe9f4',{eyes:'ring',...palm(DRY,'#1c8f96'),...lava('#2b69b8')}),isl(16,'wrap','#4a9a48','#e6f2a0',{...palm(DRY,'#4a9a48'),lei:L3}),
 isl(17,'wrap','#7a4fc0','#dcc8ff',{eyes:'ring',crown:L3,...grass('#2b69b8')}),isl(18,'floral','#e0702f','#fff3c8',{...knot('#1c8f96','#d8fff6'),browW:13}),isl(19,'wrap','#1c8f96','#a6ece4',{eyes:'ring',crown:L2,...grass('#e0702f')}),
 isl(20,'floral','#b93a5e','#ffd0dd',{...palm(PALM,'#ffd23f')}),isl(21,'wrap','#35906a','#ffe27a',{eyes:'ring',flower:'#ffffff',lei:L1,...lava('#eaa52f')}),isl(22,'floral','#e2b62a','#d6552f',{...knot('#c23b4a','#ffe27a')}),isl(23,'wrap','#4360c4','#c9e2ff',{crown:L1,browW:13})];
