import * as THREE from 'three';
import {Engine,W,H} from './engine.js';
import {SCENES} from './scenes.js';
import {setShot} from './dio.js';
import {captions,draw} from './overlay.js';
const Q=new URLSearchParams(location.search),scale=+(Q.get('scale')||1);
const E=new Engine(document.getElementById('c'),scale);const land=await(await fetch('land.json')).json();
const ff=new FontFace('Fredoka','url(fredoka-700.woff2)',{weight:'700'});await ff.load();document.fonts.add(ff);
const out=document.createElement('canvas');out.width=E.w;out.height=E.h;const ctx=out.getContext('2d');
const built={};const get=i=>built[i]??(built[i]=SCENES[i].build(E.r,land));
const mk=()=>{const c=new THREE.PerspectiveCamera(40,9/16,.5,170);c.rotation.order='YXZ';return c};const cam=mk(),pc=mk();
function setCam(c,S,lt){const k=S.cam(lt);c.fov=k.fov;c.position.set(...k.p);c.up.set(0,1,0);c.lookAt(...k.t);c.updateProjectionMatrix();c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();return k}
const pick=t=>{let i=SCENES.findIndex(s=>t<s.end-1e-6);if(i<0)i=SCENES.length-1;return i};
// [start,end) of the shot (between hard cuts) that local time lt is in
const shot=(S,lt,d)=>{let a=0,b=d.end-d.start+1;for(const c of S.cam.cuts||[]){if(c<=lt)a=Math.max(a,c);else b=Math.min(b,c)}setShot(a);return[a,b-1e-4]};
window.renderFrame=t=>{const i=pick(t),d=SCENES[i],lt=t-d.start,S=get(i);const[s0,s1]=shot(S,lt,d);const k=setCam(cam,S,lt);
 // no motion blur across a hard cut
 setCam(pc,S,Math.max(s0,lt-1/30*.55));
 const N=+(Q.get('sub')||0)||d.sub||1,vp=new THREE.Matrix4().multiplyMatrices(pc.projectionMatrix,pc.matrixWorldInverse);
 for(let q=0;q<N;q++){const lq=Math.min(s1,Math.max(s0,lt+(N>1?((q+.5)/N-.5)*.42/30:0)));S.update(lq,cam,lt,t);E.render(S.scene,cam,vp,{focus:k.focus,time:t,track:S.track?.(lt),...S.look,i:q,n:N})}
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(E.r.domElement,0,0);ctx.scale(E.w/W,E.h/H);
 for(const o of S.overlay?.(lt)||[]){if(!(o.s??1))continue;if(o.at){const v=o.at.clone().project(cam);o.x=(v.x*.5+.5)*W+(o.dx||0);o.y=(.5-v.y*.5)*H+(o.dy||0)}ctx.save();draw[o.k](ctx,o);ctx.restore()}
 captions(ctx,t);
 return out.toDataURL('image/jpeg',.96)};
// framing check: true drawn extents (alpha bounds) of every character, plus bubbles and key props
const sm=document.createElement('canvas');sm.width=90;sm.height=108;const sx=sm.getContext('2d',{willReadFrequently:true});
window.bounds=t=>{const i=pick(t),d=SCENES[i],lt=t-d.start,S=get(i);shot(S,lt,d);setCam(cam,S,lt);S.update(lt,cam,lt,t);S.scene.updateMatrixWorld(true);const o=[];const shown=g=>{for(let p=g;p;p=p.parent)if(!p.visible)return false;return true};const nw=()=>[9,-9,9,-9],ex=(a,v)=>{v.project(cam);a[0]=Math.min(a[0],v.x);a[1]=Math.max(a[1],v.x);a[2]=Math.min(a[2],v.y);a[3]=Math.max(a[3],v.y)};
 (S.chars||[]).forEach((c,n)=>{if(!c.mesh.visible)return;const cv=c.ctx.canvas;sx.clearRect(0,0,90,108);sx.drawImage(cv,0,0,90,108);const D=sx.getImageData(0,0,90,108).data;let x0=99,x1=-1,y0=199,y1=-1;for(let y=0;y<108;y++)for(let x=0;x<90;x++)if(D[(y*90+x)*4+3]>90){x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1)}const a=nw();for(const x of[x0,x1])for(const y of[y0,y1])ex(a,c.mesh.localToWorld(new THREE.Vector3((x/90*720-360)*.004,(835-y/108*860)*.004,0)));o.push(['char'+n,a])});
 (S.bubbles?.()||[]).forEach((g,n)=>{const a=nw();for(const x of[-.29,.29])for(const y of[-.33,.22])ex(a,g.localToWorld(new THREE.Vector3(x,y,0)));o.push(['bubble'+n,a])});
 for(const[n,g]of S.props||[]){if(!shown(g))continue;const b=new THREE.Box3().setFromObject(g),a=nw();for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z])ex(a,new THREE.Vector3(x,y,z));o.push(['*'+n,a])}
 return{i:i+1,lt,o}};
window.ready=true;
window.hit=(t,x,y)=>{const i=pick(t),d=SCENES[i],lt=t-d.start,S=get(i);setCam(cam,S,lt);S.update(lt,cam,lt,t);S.scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(x*2-1,1-y*2),cam);return r.intersectObjects(S.scene.children,true).filter(h=>h.object.visible).slice(0,6).map(h=>h.object.type+' '+h.object.geometry.type+' '+(h.object.material.color?.getHexString())+' '+h.point.toArray().map(v=>v.toFixed(2)).join(',')+' ro'+h.object.renderOrder)};
