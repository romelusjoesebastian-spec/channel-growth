import * as THREE from 'three';
import {study,TY} from './study.js';
import {Char,NARR} from './chars.js';
import {camPath} from './cam.js';
import {key,ss,pop,bump,blink,talk,io,lerp,clamp,hash,n1} from './util.js';
import {speech} from './speech.js';
import {at,glow,box,cyl,ball,mat,woodMat,tex,goldMats} from './kit.js';
let shared;const base=(r,land)=>{if(shared)return shared;const s=study(r,land);const n=new Char(s,NARR,{q:2.6,tint:'#fff8ee'});const tv=tvSet(s);const pp=phoneBits(s);return shared={s,n,tv,pp}};
const V=(...a)=>new THREE.Vector3(...a);
const show=(b,mode)=>{const P=b.s.userData.parts;[P.tb,P.pt,P.tip].forEach(o=>o.visible=mode==1);b.tv.g.visible=mode==4;b.tv.bulb.visible=mode==4;b.tv.light.intensity=0;b.pp.visible=mode==8};
export function study1(r,land){const b=base(r,land),{s,n}=b,u=s.userData,P=u.parts;
 const cam=camPath([[0,[1.5,2.75,6.6],[.0,1.45,-1.2],42],[.55,[1.05,2.5,5.9],[0,1.35,-1],41,'l'],[1.0,[-.2,2.1,3.35],[.02,1.3,-.6],43],[1.6,[-.05,2.05,3.0],[.02,1.26,-.6],43,'l'],[2.1,[.1,1.75,1.75],[.03,.88,.17],36],[2.34,[.06,1.6,1.45],[.02,.86,.18],33,'l']]);
 return{scene:s,chars:[n],cam,look:{ap:1.4},update(t,c,_k,g){const sp=speech(g);show(b,1);u.ambient(t);P.pl.userData.sway(t*1.3);P.pl2.userData.sway(t*1.3+1);
  const tap=Math.max(bump(t,1.05,1.3),bump(t,1.4,1.62),bump(t,1.85,2.05)*.6)*.12, k=ss(.25,.95,t),hop=bump(t,.3,.62);
  const R=[lerp(84,104,k),lerp(-62,34,k)-tap*150];
  n.update(t,{y:hop*46+34,sy:1+hop*.07-bump(t,.62,.82)*.09,sx:1-hop*.05+bump(t,.62,.82)*.07,lean:lerp(-.05,.09,k)+Math.sin(t*4)*.012,turn:key(t,[[0,-.5],[.35,.1],[.9,.2]]),nod:key(t,[[.4,0],[.9,.5],[1.3,.05],[1.5,.4]]),tilt:Math.sin(t*5)*.05,look:[.2,key(t,[[.4,0],[.8,.8],[1.15,.1],[1.45,.8]])],brow:.5+.5*bump(t,.3,1.3),blink:Math.max(blink(t,3),bump(t,.05,.2)),open:sp.open,mw:sp.mw,smile:.8*Math.min(1,sp.mw),eye:1.08,R,Rk:'fist',L:key(t,[[0,[-60,70]],[.4,[-84,-60]],[.9,[-72,34]],[1.4,[-76,10]]]),Lk:'open'},c,[-.3,0,-1.3]);
  const from=n.world('R',.03),to=V(lerp(.75,.13,k),TY+.17+tap+(1-k)*1.75,lerp(-.8,.23,k));u.setPointer(from,to);
  const rp=(t*1.6)%1;P.ring.scale.setScalar(.75+rp*.9);P.ring.material.opacity=(1-rp)*ss(.8,1,t);
  return{focus:key(t,[[0,6.8],[.55,6.2],[1,4.2],[1.6,3.95],[2.05,1.85]])}}}}
// ---- old television with marquee sign and light bulb
function tvSet(s){const g=new THREE.Group();const wd=woodMat('tv','#8a4f28',{planks:2,rough:.35}),dk=mat('#2a211d',.5),br=mat('#d2a24c',.3,{metalness:.85});
 g.add(at(box(1.5,.52,.72,woodMat('mid','#935a30',{planks:3,rough:.4}),.03),0,.42,0));for(const x of [-.62,.62])for(const z of [-.26,.26])g.add(at(cyl(.035,.022,.18,br,12),x,.08,z));for(const x of [-.36,.36]){g.add(at(box(.66,.4,.03,wd,.015),x,.42,.36));g.add(at(ball(.028,br,12),x*.3,.42,.4))}
 const tv=new THREE.Group();tv.add(at(box(1.34,.98,.66,wd,.09),0,.5,0));tv.add(at(box(1.22,.86,.05,dk,.02),0,.5,.325));
 const cv=document.createElement('canvas');cv.width=200;cv.height=160;const cx=cv.getContext('2d');const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
 const sg=new THREE.PlaneGeometry(.84,.68,24,20),p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/.42,y=p.getY(i)/.34;p.setZ(i,.075*(1-x*x*.5-y*y*.5));p.setX(i,p.getX(i)*(1-.07*y*y));p.setY(i,p.getY(i)*(1-.07*x*x))}sg.computeVertexNormals();
 const sm=new THREE.MeshStandardMaterial({color:'#000',emissive:'#fff',emissiveMap:tx,emissiveIntensity:1.05,roughness:.12});tv.add(at(new THREE.Mesh(sg,sm),-.14,.5,.352));tv.add(at(box(.94,.78,.05,br,.04),-.14,.5,.318));
 const kn=[];for(const y of [.72,.5]){const k=cyl(.075,.085,.06,br,24);k.rotation.x=Math.PI/2;const m=box(.018,.012,.1,dk,.003);m.position.set(0,.035,0);k.add(m);tv.add(at(k,.46,y,.375));k.rotation.x=Math.PI/2;kn.push(k)}for(let i=0;i<6;i++)tv.add(at(box(.17,.013,.02,br,.004),.46,.36-i*.03,.36));
 for(const q of [-1,1]){const a=cyl(.009,.013,.62,mat('#d9d9de',.25,{metalness:.9}),10);a.geometry.translate(0,.31,0);a.rotation.z=-q*.5;a.position.set(q*.03,.99,-.05);tv.add(a);const e=ball(.026,br,12);e.position.set(q*.03+q*Math.sin(.5)*.62,.99+Math.cos(.5)*.62,-.05);tv.add(e)}tv.add(at(ball(.075,dk,16),0,.98,-.05));
 tv.position.y=.68;g.add(tv);
 // TV sign with bulbs
 const sn=new THREE.Group();sn.add(at(box(1.02,.62,.1,mat('#b52f2a',.45),.05),0,0,0));{const c=document.createElement('canvas');c.width=512;c.height=300;const q=c.getContext('2d');q.fillStyle='#fff3d6';q.fillRect(0,0,512,300);q.font='900 250px "DejaVu Sans",Arial';q.textAlign='center';q.textBaseline='middle';q.fillStyle='#15131a';q.fillText('TV',262,170);q.fillStyle='#d8322c';q.fillText('TV',254,162);const f=new THREE.Mesh(new THREE.PlaneGeometry(.82,.44),new THREE.MeshStandardMaterial({map:tex(c),emissive:'#fff',emissiveMap:tex(c),emissiveIntensity:.35,roughness:.6}));sn.add(at(f,0,0,.056))}
 const bl=[];for(let i=0;i<24;i++){const u=i/24*4,sd=u|0,k=u-sd;const x=[lerp(-.46,.46,k),.46,lerp(.46,-.46,k),-.46][sd],y=[.265,lerp(.265,-.265,k),-.265,lerp(-.265,.265,k)][sd];const m=new THREE.MeshBasicMaterial({color:'#fff'});const o=new THREE.Mesh(new THREE.SphereGeometry(.021,10,8),m);sn.add(at(o,x,y,.065));bl.push(m)}
 for(const x of [-.4,.4])sn.add(at(cyl(.008,.008,2.2,dk,6),x,1.4,0));g.add(at(sn,0,2.62,.1));at(g,.58,0,-1.15,-.16);s.add(g);
 const light=new THREE.PointLight('#cfe0ff',0,4,1.6);light.position.set(.3,1.2,-.1);s.add(light);
 // bulb
 const bb=new THREE.Group();const gm=new THREE.MeshStandardMaterial({color:'#ffe88a',emissive:'#ffc531',emissiveIntensity:1,roughness:.15});const pr=[];for(let i=0;i<=20;i++){const a=i/20;pr.push(new THREE.Vector2(a<.7?Math.sin(a/.7*Math.PI*.78)*.19:lerp(Math.sin(Math.PI*.78)*.19,.085,ss(.7,1,a)),a<.7?.19*Math.cos(a/.7*Math.PI*.78):lerp(.19*Math.cos(Math.PI*.78),-.29,(a-.7)/.3)))}const gb=new THREE.Mesh(new THREE.LatheGeometry(pr,28),gm);gm.side=THREE.DoubleSide;bb.add(gb);for(let i=0;i<4;i++)bb.add(at(cyl(.082-i*.006,.082-i*.006,.026,mat('#c9ccd2',.3,{metalness:.9}),18),0,-.31-i*.032,0));bb.add(at(ball(.04,dk,12),0,-.45,0));const gw=glow('#ffc850',1.7,.8);bb.add(at(gw,0,0,-.1));
 const rays=[];for(let i=0;i<9;i++){const r=box(.026,.16,.02,new THREE.MeshBasicMaterial({color:new THREE.Color(1.8,1.3,.35)}),.01);r.castShadow=false;const a=lerp(-2.1,2.1,i/8);r.rotation.z=-a;rays.push([r,a]);bb.add(r)}
 const bpl=new THREE.PointLight('#ffd060',0,4,1.6);bb.add(bpl);s.add(bb);
 return{g,tv,light,bulb:bb,bpl,rays,gm,update(t,on){ // screen
  const bars=['#e8e8e8','#e6dc2c','#2fd0d6','#35c94a','#d63fc6','#dd3030','#2b43d6'];const W=200,H=160;
  const st=()=>{const d=cx.createImageData(W,H);const f=Math.floor(t*24);for(let i=0;i<W*H;i++){const y=i/W|0;const v=(hash(i%977,f,y)*235)*(.65+.35*Math.sin(y*.12+t*22));d.data[i*4]=d.data[i*4+1]=v;d.data[i*4+2]=v*1.08;d.data[i*4+3]=255}cx.putImageData(d,0,0)};
  const roll=t<1.75&&t>1.3?((t*9)%1)*H:0;if(t<1.3||(t>1.45&&t<1.55))st();else{for(let k=-1;k<1;k++){bars.forEach((c,i)=>{cx.fillStyle=c;cx.fillRect(Math.floor(i*W/7),roll+k*H,Math.ceil(W/7)+1,H*.74)});['#2b43d6','#111','#d63fc6','#111','#2fd0d6','#111','#e8e8e8'].forEach((c,i)=>{cx.fillStyle=c;cx.fillRect(Math.floor(i*W/7),roll+k*H+H*.74,W/7+1,H*.1)});['#12305c','#fff','#3a1470','#151515','#1a1a1a'].forEach((c,i)=>{cx.fillStyle=c;cx.fillRect(i*W/5,roll+k*H+H*.84,W/5+1,H*.17)})}cx.fillStyle='rgba(255,255,255,.12)';cx.fillRect(0,((t*70)%200)-20,W,16)}
  cx.fillStyle='rgba(0,0,0,.16)';for(let y=0;y<H;y+=4)cx.fillRect(0,y,W,1.6);const gr=cx.createRadialGradient(100,80,60,100,80,130);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.65)');cx.fillStyle=gr;cx.fillRect(0,0,W,H);tx.needsUpdate=true;
  light.intensity=(t<1.3?2.2+1.6*hash(Math.floor(t*24)):2.6);light.color.set(t<1.3?'#cfe0ff':['#ffd9a0','#b0e8ff','#ffc0ee'][Math.floor(t*3)%3]);
  bl.forEach((m,i)=>{const o=(i+Math.floor(t*8))%3==0;m.color.setRGB(o?3.2:.75,o?2.3:.5,o?1.1:.22)});
  const j=(t<1.3?.012*n1(t*30):0)+bump(t,1.28,1.6)*.05;tv.rotation.z=j;tv.scale.set(1+j,1-j*.8,1);sn.rotation.z=Math.sin(t*2.2)*.03;kn[0].rotation.y=Math.floor(t*2)*.5}}}
export function study4(r,land){const b=base(r,land),{s,n,tv}=b,u=s.userData;const T0=2.95; // bulb moment
 const cam=camPath([[0,[-.9,1.75,5.6],[.06,1.55,-1],42],[1.0,[-.5,1.7,5.0],[.06,1.52,-1],42,'l'],[1.45,[.5,1.45,2.0],[.5,1.3,-1.1],40],[2.35,[.72,1.5,1.75],[.5,1.3,-1.1],39,'l'],[2.8,[-.2,1.75,3.75],[-.42,1.95,-.4],43],[3.75,[-.55,1.8,3.5],[-.44,2.0,-.4],43,'l'],[4.25,[.45,1.95,5.3],[-.03,1.66,-.9],41],[5.22,[.7,2.0,4.95],[-.03,1.66,-.9],41,'l']]);
 return{scene:s,chars:[n],cam,look:{ap:1.2},update(t,c,_k,g){const sp=speech(g);show(b,4);u.ambient(t);tv.update(t);
  const k=pop(t,T0,.4),hop=bump(t,T0,T0+.32)+bump(t,3.95,4.25)*.7,sq=bump(t,T0-.16,T0)+bump(t,T0+.32,T0+.5)+bump(t,4.25,4.4)*.7;
  const pt=t<2.5;const wag=Math.sin(t*9);
  n.update(t,{y:hop*52,sy:1+hop*.07-sq*.1,sx:1-hop*.05+sq*.08,lean:key(t,[[0,-.03],[.5,.09],[2.4,.05],[2.75,-.05],[3.1,0]])+Math.sin(t*3.3)*.015,turn:key(t,[[0,0],[.3,.75],[1.1,.7],[1.3,.8],[2.5,.6],[2.8,.05],[3.5,0],[3.9,.6],[4.5,.1]]),nod:key(t,[[2.5,0],[2.8,-.5],[3.6,-.1]]),tilt:Math.sin(t*4.4)*.05+key(t,[[2.4,0],[2.7,-.1],[3,.03]]),look:key(t,[[0,[0,0]],[.25,[.8,0]],[2.5,[.7,-.1]],[2.8,[0,-.9]],[3.5,[0,-.5]],[3.8,[0,0]],[4,[.7,0]],[4.5,[0,0]]]),
   brow:key(t,[[1.2,.2],[1.35,1.3],[1.9,.6],[2.4,-.2],[2.8,1.6],[3.7,.7]]),browR:t>2.2&&t<2.8?-.8:0,browA:key(t,[[2.1,0],[2.4,.5],[2.75,-.1]]),eye:key(t,[[1.25,1],[1.35,1.3],[1.8,1.05],[2.75,1],[2.95,1.32],[3.6,1.08]]),blink:t>2.7&&t<3.3?0:Math.max(blink(t,5),bump(t,3.75,3.92)),open:sp.open*(1+.2*bump(t,2.8,3.5)),mw:sp.mw,smile:key(t,[[2,.7],[2.4,.1],[2.8,.9]])*Math.min(1,sp.mw),
   R:key(t,[[0,[60,95]],[.4,[112,-22+wag*4]],[1.2,[116,-26]],[1.4,[96,-70]],[1.9,[112,-20]],[2.35,[36,2]],[2.75,[40,-6]],[2.98,[74,-128]],[3.7,[78,-110+wag*5]],[4.1,[114,-28]],[5.2,[116,-34]]]),Rk:t<1.25||t>1.8&&t<2.3||t>2.9?'point':'open',
   L:key(t,[[0,[-62,95]],[.5,[-74,70]],[1.35,[-92,-50]],[1.9,[-66,80]],[2.8,[-64,84]],[3,[-100,-30]],[3.8,[-70,60]],[4.2,[-66,34+wag*4]],[5.2,[-64,40]]]),Lk:'open'},c,[-.52,0,-.35]);
  const h=n.world('head');tv.bulb.position.set(h.x+.02,h.y+1.2+Math.sin(t*4)*.03,h.z+.02);tv.bulb.visible=t>T0;tv.bulb.scale.setScalar(Math.max(.001,k)*1.05);tv.bulb.rotation.z=Math.sin(t*5)*.07*k;const fl=t>T0+.08?1:.2;tv.gm.emissiveIntensity=.9*fl;tv.bpl.intensity=t>T0?3.5*k:0;tv.rays.forEach(([r,a],i)=>{const d=.3+.05*Math.sin(t*9+i);r.position.set(Math.sin(a)*d,Math.cos(a)*d,0);r.scale.setScalar(pop(t,T0+.12,.3)*(.8+.2*Math.sin(t*9+i)))});
  return{focus:key(t,[[0,5.6],[1,5.1],[1.4,2.7],[2.35,2.55],[2.55,3.4],[2.8,4.1],[3.75,3.85],[4.25,5.5],[5.2,5.15]])}}}}
function phoneBits(s){const sh=(p)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.computeVertexNormals();return g};
 const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:'#ffffff',side:THREE.DoubleSide,roughness:.7,flatShading:true,emissive:'#9fc4ff',emissiveIntensity:.18});const N=[0,0,.32],A=[-.24,.05,-.2],B=[.24,.05,-.2],C=[-.035,.03,-.2],D=[.035,.03,-.2],K=[0,-.12,-.18];g.add(new THREE.Mesh(sh([N,A,C,N,C,K,N,K,D,N,D,B]),m));g.children[0].castShadow=true;s.add(g);return g}
export function study8(r,land){const b=base(r,land),{s,n,pp}=b,u=s.userData;
 const cam=camPath([[0,[.6,1.75,6.0],[.02,1.5,1.2],40],[.5,[.3,1.72,4.9],[.02,1.52,1.2],39],[1.5,[-.05,1.7,4.6],[.0,1.53,1.2],39,'l'],[1.95,[-.12,1.65,4.35],[0,1.5,1.2],41],[2.7,[.08,1.65,4.2],[0,1.5,1.2],41,'l'],[3.1,[.12,1.7,4.6],[.03,1.56,1.2],39],[3.39,[.13,1.7,4.4],[.03,1.56,1.2],39,'l']]);
 const pokes=[[.5,.95],[1.05,1.5],[1.9,2.75]];
 return{scene:s,cam,look:{ap:1.35,maxC:20,gain:[1.06,1.05,1.05]},chars:[n],update(t,c,_k,g){const sp=speech(g);show(b,8);u.ambient(t);
  let z=0;pokes.forEach(([a,e],i)=>z=Math.max(z,i==2?ss(a,a+.16,t)*(1-ss(e-.2,e,t)):bump(t,a,e)));const wk=t>2.75;
  const phone=(ctx,x,y,K)=>{ctx.save();ctx.translate(x-4,y-26);ctx.rotate(-.12+Math.sin(t*5)*.03);K.shape(ctx,K.rrect(-37,-68,74,138),'#23202e',9,{w:.8});ctx.fillStyle='#53c7f2';ctx.beginPath();ctx.roundRect(-27,-56,54,112,7);ctx.fill();ctx.fillStyle='#8be0ff';ctx.beginPath();ctx.arc(-6,-20,34,0,7);ctx.save();ctx.clip();ctx.fillRect(-27,-56,54,112);ctx.restore();const s=1+.12*Math.sin(t*9);ctx.save();ctx.translate(0,-4);ctx.scale(s,s);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-19,2);ctx.lineTo(20,-17);ctx.lineTo(7,20);ctx.lineTo(0,7);ctx.closePath();ctx.fill();ctx.strokeStyle='#2a7fb0';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(20,-17);ctx.lineTo(0,7);ctx.stroke();ctx.restore();ctx.fillStyle='#ff5d7a';ctx.beginPath();ctx.arc(-10,38,6,0,7);ctx.arc(-1,38,6,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(-16,40);ctx.lineTo(5,40);ctx.lineTo(-5.5,51);ctx.fill();ctx.restore();
   ctx.strokeStyle=K.INK;ctx.lineCap='round';for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(x+20,y-16+i*15);ctx.lineTo(x+36,y-18+i*15);ctx.lineWidth=20;ctx.strokeStyle=K.INK;ctx.stroke();ctx.lineWidth=10;ctx.strokeStyle='#fff';ctx.stroke()}};
  n.update(t,{y:bump(t,.1,.4)*20,lean:Math.sin(t*3)*.02+z*.03,sy:1-z*.03,sx:1+z*.03,turn:key(t,[[0,-.6],[.35,-.35],[.6,.05],[1.6,.05],[1.8,-.2],[2,0]])+Math.sin(t*2.6)*.05,nod:z*.12-.05,tilt:key(t,[[0,.08],[.5,-.05],[1.5,.05],[1.95,-.07],[2.75,-.03],[3,.1]])+Math.sin(t*4)*.02,look:key(t,[[0,[-.6,.4]],[.35,[-.6,.4]],[.55,[0,0]],[1.55,[0,0]],[1.7,[-.6,.4]],[1.9,[0,0]]]),brow:key(t,[[0,.1],[.6,.9],[1.6,.3],[1.95,1.3],[2.8,.7]]),browR:wk?0:0,browA:0,blink:Math.max(blink(t,8),bump(t,1.5,1.68)),happy:wk?1:0,eye:1.05+z*.08,open:sp.open,mw:sp.mw,smile:(wk?1:.8)*Math.min(1,sp.mw),
   L:[-72,-14+Math.sin(t*5)*4],Lk:'fist',propL:phone,R:[lerp(80,22,z)+Math.sin(t*7)*3*(1-z),lerp(30,34,z)+(wk?-60:0)],Rk:wk?'thumb':z>.25?'cam':'point',Rq:{s:1+z*1.0,ang:wk?0:z>.25?0:-1.4},armsBehindHead:false,front:'LR'},c,[0,0,1.2],{pitch:.1});
  // paper plane launched from the phone, loops past the lens
  const k=clamp((t-2.0)/.95),a=n.world('L',.1);pp.visible=t>2&&k<1;if(pp.visible){const q=k*k,P=x=>V(lerp(a.x,.55,x)+Math.sin(x*3.1)*.1,a.y+.15+Math.sin(x*2.5)*1.05,lerp(1.34,4.0,x*x));const p=P(k),p2=P(k+.03);pp.position.copy(p);pp.lookAt(p2);pp.rotateZ(Math.sin(t*6)*.5);pp.scale.setScalar(.75*pop(t,2,.25))}
  return{focus:c.position.z-1.2}}}}
