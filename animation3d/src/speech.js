// Narration timed to voiceover.mp3 (offset 0). Word times come from a forced alignment of the recording, clamped to
// the measured speech segments; between segments and after the last word nothing is spoken. Drives mouth and captions.
// [segment start, end, 'word=visemes@start ...'] ([m]Vowel, m = lips close first). '/' ends a caption chunk.
const LINES=[
 [0,4.29,'This=I@.03 tiny=A,I@.29 / island=A,a@.75 / country=mA,I@1.1 / makes=mE@1.6 millions=mI,a@1.91 / of=a@2.52 dollars=A,a@2.6 / from=mO@3.1 two=U@3.32 / letters=E,a@3.7'],
 [4.78,7.05,'Tuvalu=U,mA,U@4.78 has=A@5.21 / about=a,mA@5.41 / eleven=I,E,ma@5.76 thousand=A,a@6.24 / people=mI,ma@6.63'],
 [7.44,9.26,'one=O@7.44 of=a@7.55 the=a@7.62 / smallest=mO,E@7.71 / countries=A,I@8.34 / on=O@8.75 Earth=O@8.9'],
 [9.86,12.2,'But=mA@9.86 its=I@9.96 / internet=I,a,E@10.1 / code=O@10.49 is=I@10.98 / dot=A@11.22 T=I@11.58 V=I@11.87'],
 [12.63,14.7,'And=A@12.63 T=I@12.76 V=I@12.97 / also=O,O@13.37 means=mI@13.71 / television=E,a,mI,a@14.05'],
 [15.1,18.32,'So=O@15.1 streaming=I,mI@15.41 / sites=A@15.87 pay=mE@16.19 / to=U@16.61 use=U@16.74 / dot=A@17.05 T=I@17.29 V=I@17.52 / addresses=a,E,a@17.72'],
 [18.62,19.8,'and=A@18.62 Twitch=I@18.75 / is=I@19.16 one=O@19.35 / of=a@19.52 them=E@19.62'],
 [20.24,21.49,'The=a@20.24 money=mA,I@20.28 / goes=O@20.58 to=U@20.85 / the=a@20.96 government=A,a,ma@21.05'],
 [21.99,23.04,'A=a@21.99 whole=O@22.02 / country=mA,I@22.5'],
 [23.34,24.61,'paid=mE@23.34 for=mO@23.52 / two=U@23.68 letters=E,a@24.05'],
 [25.09,27.34,'Send=E@25.09 this=I@25.31 / to=U@25.45 someone=mA,O@25.56 / who=U@25.9 loves=A@26.16 / a=a@26.4 good=U@26.45 / domain=O,mE@26.65 name=mE@27.02'],
];
const CUTS=[4.68,9.9,15.12,21.97],HOLD=.2; // captions linger briefly into a pause; a chunk due within 2 frames of a cut waits for it
const V={A:[.82,1],E:[.55,1.1],I:[.32,1.16],O:[.62,.7],U:[.34,.5],a:[.4,.92]};
const seq=[];export const WORDS=[],CHUNKS=[];
for(const [,b,s] of LINES){const tk=s.split(' '),ws=tk.filter(k=>k!='/').map(k=>{const[l,t]=k.split('@'),[w,v]=l.split('=');return{w,v:v.split(','),a:+t}});ws.forEach((w,i)=>w.b=ws[i+1]?.a??b);let i=0,ch=null;const flush=e=>{if(ch){ch.b=e;ch.a=CUTS.find(c=>c>ch.a&&c-ch.a<.06)??ch.a;CHUNKS.push(ch);ch=null}};
 for(const k of tk){if(k=='/'){flush(ws[i].a);continue}const{w,v:vs,a:t0,b:t1}=ws[i++];WORDS.push({w,a:t0,b:t1});(ch??={w:[],a:t0}).w.push({w,a:t0});const e=t0+(t1-t0)*.94;vs.forEach((c,j)=>{const m=c[0]=='m',q=V[c[m?1:0]];seq.push({a:lerp(t0,e,j/vs.length),b:lerp(t0,e,(j+1)/vs.length),m,o:q[0],w:q[1]})})}flush(b+HOLD)}
function lerp(a,b,k){return a+(b-a)*k}
const at=t=>{const s=seq.find(s=>t>=s.a&&t<s.b);if(!s)return[0,1];const u=(t-s.a)/(s.b-s.a);const c=s.m?.24:0;if(u<c)return[0,.92];const x=(u-c)/(1-c);return[s.o*(s.m?0:.16)*(1-x)+s.o*Math.pow(Math.sin(Math.PI*Math.min(1,x*.96+.02)),.7)*.98,s.w]};
export const speech=t=>{let o=0,w=0,n=0;for(let i=-2;i<=2;i++){const k=3-Math.abs(i),v=at(t+i*.014);o+=v[0]*k;w+=v[1]*k;n+=k}return{open:o/n,mw:w/n}};
