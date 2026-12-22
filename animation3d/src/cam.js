import {io,clamp,lerp} from './util.js';
// keys: [t,[pos],[target],fov,ease] – ease applies to the segment arriving at the key ('l' linear drift, default cubic)
export const camPath=keys=>t=>{let a=keys[0],b=a,k=0;if(t<=a[0]){}else{b=keys[keys.length-1];a=b;for(let i=1;i<keys.length;i++)if(t<keys[i][0]){a=keys[i-1];b=keys[i];const x=(t-a[0])/(b[0]-a[0]);k=b[4]=='l'?x:b[4]=='o'?1-Math.pow(1-x,3):io(x);break}}
 const v=(p,q)=>p.map((x,i)=>lerp(x,q[i],k));return{p:v(a[1],b[1]),t:v(a[2],b[2]),fov:lerp(a[3],b[3],k)}};
