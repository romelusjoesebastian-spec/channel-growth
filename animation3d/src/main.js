import * as THREE from 'three';
import {Engine,W,H} from './engine.js';
import {SCENES} from './scenes.js';
import {captions,draw} from './overlay.js';
const Q=new URLSearchParams(location.search),scale=+(Q.get('scale')||1);
const E=new Engine(document.getElementById('c'),scale);const land=await(await fetch('land.json')).json();
const ff=new FontFace('Fredoka','url(fredoka-700.woff2)',{weight:'700'});await ff.load();document.fonts.add(ff);
const out=document.createElement('canvas');out.width=E.w;out.height=E.h;const ctx=out.getContext('2d');
const built={};const get=i=>built[i]??(built[i]=SCENES[i].build(E.r,land));
const mk=()=>{const c=new THREE.PerspectiveCamera(40,9/16,.5,170);c.rotation.order='YXZ';return c};const cam=mk(),pc=mk();
function setCam(c,S,lt){const k=S.cam(lt);c.fov=k.fov;c.position.set(...k.p);c.up.set(0,1,0);c.lookAt(...k.t);c.updateProjectionMatrix();c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();return k}
const pick=t=>{let i=SCENES.findIndex(s=>t<s.end-1e-6);if(i<0)i=SCENES.length-1;return i};
window.renderFrame=t=>{const i=pick(t),d=SCENES[i],lt=t-d.start,S=get(i);const k=setCam(cam,S,lt);
 // no motion blur across a hard cut
 const cut=(S.cam.cuts||[]).some(c=>lt-1/30*.6<c&&lt>=c-1e-4)||lt<1e-3;setCam(pc,S,cut?lt:Math.max(0,lt-1/30*.55));
 const N=+(Q.get('sub')||0)||d.sub||1,vp=new THREE.Matrix4().multiplyMatrices(pc.projectionMatrix,pc.matrixWorldInverse);
 for(let q=0;q<N;q++){const lq=Math.max(0,lt+(N>1?((q+.5)/N-.5)*.42/30:0));S.update(lq,cam,lt,t);E.render(S.scene,cam,vp,{focus:k.focus,time:t,...S.look,i:q,n:N})}
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(E.r.domElement,0,0);ctx.scale(E.w/W,E.h/H);
 for(const o of S.overlay?.(lt)||[]){if(!(o.s??1))continue;if(o.at){const v=o.at.clone().project(cam);o.x=(v.x*.5+.5)*W+(o.dx||0);o.y=(.5-v.y*.5)*H+(o.dy||0)}ctx.save();draw[o.k](ctx,o);ctx.restore()}
 captions(ctx,t);
 return out.toDataURL('image/jpeg',.96)};
// framing check: screen extents of every visible character / bubble
window.bounds=t=>{const i=pick(t),d=SCENES[i],lt=t-d.start,S=get(i);setCam(cam,S,lt);S.update(lt,cam,lt,t);S.scene.updateMatrixWorld(true);const o=[];
 for(const c of S.chars||[]){if(!c.mesh.visible){o.push(null);continue}let a=[9,-9,9,-9];const P=(n,dx,dy)=>{const p=c.out[n];const v=c.mesh.localToWorld(new THREE.Vector3((p[0]+dx-360)*.004,(835-p[1]-dy)*.004,0)).project(cam);a=[Math.min(a[0],v.x),Math.max(a[1],v.x),Math.min(a[2],v.y),Math.max(a[3],v.y)]};for(const h of ['L','R'])for(const q of [-24,24])P(h,q,q);P('head',-122,0);P('head',122,0);P('head',0,c.c.hat=='top'?-215:-150);o.push(a)}
 for(const g of S.bubbles?.()||[]){let a=[9,-9,9,-9];for(const x of [-.29,.29])for(const y of [-.33,.22]){const v=g.localToWorld(new THREE.Vector3(x,y,0)).project(cam);a=[Math.min(a[0],v.x),Math.max(a[1],v.x),Math.min(a[2],v.y),Math.max(a[3],v.y)]}o.push(a)}
 return{i:i+1,lt,o}};
window.ready=true;
window.hit=(t,x,y)=>{const i=pick(t),d=SCENES[i],lt=t-d.start,S=get(i);setCam(cam,S,lt);S.update(lt,cam,lt,t);S.scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(x*2-1,1-y*2),cam);return r.intersectObjects(S.scene.children,true).filter(h=>h.object.visible).slice(0,6).map(h=>h.object.type+' '+h.object.geometry.type+' '+(h.object.material.color?.getHexString())+' '+h.point.toArray().map(v=>v.toFixed(2)).join(',')+' ro'+h.object.renderOrder)};
