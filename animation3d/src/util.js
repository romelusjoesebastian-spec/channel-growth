export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const io=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
export const outC=x=>1-Math.pow(1-clamp(x),3),inQ=x=>clamp(x)**2;
// springy 0->1 pop with overshoot
export const pop=(t,t0,d=.35)=>{const x=(t-t0)/d;return x<=0?0:1-Math.exp(-5*x)*Math.cos(8*x)};
export const bump=(t,a,b)=>t<=a||t>=b?0:Math.sin(Math.PI*(t-a)/(b-a));
export const hash=(a,b=0,c=0)=>{const s=Math.sin(a*127.1+b*311.7+c*74.7+3.3)*43758.5453;return s-Math.floor(s)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const n1=(x,s=0)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hash(i,s),hash(i+1,s),u)*2-1};
export const n2=(x,y,s=0)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
 return lerp(lerp(hash(i,j,s),hash(i+1,j,s),u),lerp(hash(i,j+1,s),hash(i+1,j+1,s),u),v)};
export const fbm=(x,y,s=0,o=4)=>{let a=.5,r=0,n=0;for(let i=0;i<o;i++){r+=a*n2(x,y,s+i);n+=a;a*=.5;x*=2.03;y*=2.03}return r/n};
// keyframes: [[t,v],...] smooth
export const key=(t,ks,e=io)=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<ks[i][0]){const k=e((t-ks[i-1][0])/(ks[i][0]-ks[i-1][0]));const a=ks[i-1][1],b=ks[i][1];
 return Array.isArray(a)?a.map((v,j)=>lerp(v,b[j],k)):lerp(a,b,k)}return ks[ks.length-1][1]};
export const blink=(t,s=0)=>{const P=2.3+hash(s)*1.4,x=((t+hash(s,1)*P)%P);return x<.16?Math.sin(x/.16*Math.PI):0};
// pseudo syllables for talking mouth
export const talk=(t,s=0)=>{const x=t*6.2;return clamp(Math.abs(Math.sin(x*Math.PI*.5+n1(x*.4,s)*1.5))*(.45+.55*hash(Math.floor(x),s)))};
