import * as THREE from 'three';
import {Engine} from './engine.js';
import {SCENES} from './scenes.js';
import {clamp} from './util.js';
const scale=+(new URLSearchParams(location.search).get('scale')||1);
const E=new Engine(document.getElementById('c'),scale);const land=await(await fetch('land.json')).json();
const built={};const get=i=>built[i]??(built[i]=SCENES[i].build(E.r,land));
const mk=()=>{const c=new THREE.PerspectiveCamera(40,9/16,.1,100);c.rotation.order='YXZ';return c};const cam=mk(),pc=mk();
const SUB=+(new URLSearchParams(location.search).get('sub')||1);
const WH=.2; // seconds of whip at each side of a transition
function setCam(c,S,def,lt,dur){const k=S.cam(lt);c.fov=k.fov;c.position.set(...k.p);c.position.x+=Math.sin(lt*1.9)*.012;c.position.y+=Math.sin(lt*2.3+1)*.012;c.up.set(0,1,0);c.lookAt(...k.t);
 const o=lt-(dur-WH),i=WH-lt;if(o>0&&def.out!=='none'){const q=(o/WH)**2.2;if(def.out=='zoom')c.fov*=1-.55*q;else c.rotateY(-def.out*q)}if(i>0&&def.in!=='none'){const q=Math.max(0,i/WH)**2.2;if(def.in=='zoom')c.fov*=1+.5*q;else c.rotateY(def.in*q)}
 c.rotateZ((k.roll||0));c.updateProjectionMatrix();c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();return k}
window.renderFrame=t=>{let i=SCENES.findIndex(s=>t<s.end-1e-6);if(i<0)i=SCENES.length-1;const d=SCENES[i],lt=t-d.start,dur=d.end-d.start,S=get(i);
 const k=setCam(cam,S,d,lt,dur);setCam(pc,S,d,lt-1/30*.6,dur);const N=SUB,vp=new THREE.Matrix4().multiplyMatrices(pc.projectionMatrix,pc.matrixWorldInverse);
 for(let q=0;q<N;q++){const lq=Math.max(0,lt+(N>1?((q+.5)/N-.5)*.42/30:0));const o=S.update(lq,cam,k,d.start+lq)||{};
  E.render(S.scene,cam,vp,{focus:k.focus??cam.position.distanceTo(new THREE.Vector3(...k.t)),time:t,...S.look,...o,i:q,n:N})}
 return E.r.domElement.toDataURL('image/jpeg',.96)};
// framing check: screen extents of every character / bubble (ndc), no rendering
window.bounds=t=>{const i=SCENES.findIndex(s=>t<s.end-1e-6),d=SCENES[i],lt=t-d.start,S=get(i),k=setCam(cam,S,d,lt,d.end-d.start);S.update(lt,cam,k,t);S.scene.updateMatrixWorld(true);const o=[];
 for(const c of S.chars||[]){let a=[9,-9,9,-9];const P=(n,dx,dy)=>{const p=c.out[n];const v=c.mesh.localToWorld(new THREE.Vector3((p[0]+dx-360)*.004,(835-p[1]-dy)*.004,0)).project(cam);a=[Math.min(a[0],v.x),Math.max(a[1],v.x),Math.min(a[2],v.y),Math.max(a[3],v.y)]};for(const h of ['L','R'])for(const q of [-30,30])P(h,q,q);P('head',-138,0);P('head',138,0);P('head',0,-170);o.push(a)}
 for(const g of S.bubbles?.()||[]){let a=[9,-9,9,-9];for(const x of [-.29,.29])for(const y of [-.33,.22]){const v=g.localToWorld(new THREE.Vector3(x,y,0)).project(cam);a=[Math.min(a[0],v.x),Math.max(a[1],v.x),Math.min(a[2],v.y),Math.max(a[3],v.y)]}o.push(a)}
 const x=S.keep?.();if(x)o.push([9,9,x.clone().project(cam).y,9]);return{i:i+1,lt,o}};
window.ready=true;
