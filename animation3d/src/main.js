import * as THREE from 'three';
import {Engine} from './engine.js';
import {SCENES} from './scenes.js';
import {clamp} from './util.js';
const scale=+(new URLSearchParams(location.search).get('scale')||1);
const E=new Engine(document.getElementById('c'),scale);const land=await(await fetch('land.json')).json();
const built={};const get=i=>built[i]??(built[i]=SCENES[i].build(E.r,land));
const mk=()=>{const c=new THREE.PerspectiveCamera(40,9/16,.1,100);c.rotation.order='YXZ';return c};const cam=mk(),pc=mk();
const WH=.2; // seconds of whip at each side of a transition
function setCam(c,S,def,lt,dur){const k=S.cam(lt);c.fov=k.fov;c.position.set(...k.p);c.position.x+=Math.sin(lt*1.9)*.012;c.position.y+=Math.sin(lt*2.3+1)*.012;c.up.set(0,1,0);c.lookAt(...k.t);
 const o=lt-(dur-WH),i=WH-lt;if(o>0&&def.out!=='none'){const q=(o/WH)**2.2;if(def.out=='zoom')c.fov*=1-.55*q;else c.rotateY(-def.out*q)}if(i>0&&def.in!=='none'){const q=Math.max(0,i/WH)**2.2;if(def.in=='zoom')c.fov*=1+.5*q;else c.rotateY(def.in*q)}
 c.rotateZ((k.roll||0));c.updateProjectionMatrix();c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();return k}
window.renderFrame=t=>{let i=SCENES.findIndex(s=>t<s.end-1e-6);if(i<0)i=SCENES.length-1;const d=SCENES[i],lt=t-d.start,dur=d.end-d.start,S=get(i);
 const k=setCam(cam,S,d,lt,dur);setCam(pc,S,d,lt-1/30*.6,dur);const o=S.update(lt,cam,k)||{};
 E.render(S.scene,cam,new THREE.Matrix4().multiplyMatrices(pc.projectionMatrix,pc.matrixWorldInverse),{focus:k.focus??cam.position.distanceTo(new THREE.Vector3(...k.t)),time:t,...S.look,...o});
 return E.r.domElement.toDataURL('image/jpeg',.96)};
window.ready=true;
