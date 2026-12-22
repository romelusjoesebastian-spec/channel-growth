// Word-timed narration: words are spread evenly over each voiceover line. Drives both the mouth and the captions.
// each entry: word=visemes ([m]Vowel[weight], m = lips close first). '/' ends a caption chunk.
const LINES=[
 [0,4.68,'This=I tiny=A,I / island=A,a / country=mA,I / makes=mE millions=mI,a / of=a dollars=A,a / from=mO / two=U letters=E,a'],
 [4.68,15.12,'Tuvalu=U,mA,U has=A / about=a,mA / eleven=I,E,ma thousand=A,a / people=mI,ma / one=O of=a / the=a smallest=mO,E / countries=A,I / on=O Earth=O / But=mA its=I / internet=I,a,E / code=O is=I / dot=A T=I V=I / And=A T=I V=I / also=O,O means=mI / television=E,a,mI,a'],
 [15.12,21.97,'So=O streaming=I,mI / sites=A pay=mE / to=U use=U / dot=A T=I V=I / addresses=a,E,a / and=A Twitch=I / is=I one=O / of=a them=E / The=a money=mA,I / goes=O to=U / the=a government=A,a,ma'],
 [21.97,25.21,'A=a whole=O / country=mA,I / paid=mE for=mO / two=U letters=E,a'],
 [25.21,28.21,'Send=E this=I / to=U someone=mA,O / who=U loves=A / a=a good=U / domain=O,mE name=mE'],
];
const V={A:[.82,1],E:[.55,1.1],I:[.32,1.16],O:[.62,.7],U:[.34,.5],a:[.4,.92]};
const seq=[];export const WORDS=[],CHUNKS=[];
for(const [a,b,s] of LINES){const tk=s.split(' '),n=tk.filter(k=>k!='/').length;let i=0,ch=null;const flush=e=>{if(ch){ch.b=e;CHUNKS.push(ch);ch=null}};
 for(const k of tk){const t0=a+(b-a)*i/n,t1=a+(b-a)*(i+1)/n;if(k=='/'){flush(t0);continue}const[w,v]=k.split('=');WORDS.push({w,a:t0,b:t1});(ch??={w:[],a:t0}).w.push({w,a:t0});const vs=v.split(',');vs.forEach((c,j)=>{const m=c[0]=='m',q=V[c[m?1:0]],e=t0+(t1-t0)*.94;seq.push({a:lerp(t0,e,j/vs.length),b:lerp(t0,e,(j+1)/vs.length),m,o:q[0],w:q[1]})});i++}flush(b)}
function lerp(a,b,k){return a+(b-a)*k}
const at=t=>{const s=seq.find(s=>t>=s.a&&t<s.b);if(!s)return[0,1];const u=(t-s.a)/(s.b-s.a);const c=s.m?.24:0;if(u<c)return[0,.92];const x=(u-c)/(1-c);return[s.o*(s.m?0:.16)*(1-x)+s.o*Math.pow(Math.sin(Math.PI*Math.min(1,x*.96+.02)),.7)*.98,s.w]};
export const speech=t=>{let o=0,w=0,n=0;for(let i=-2;i<=2;i++){const k=3-Math.abs(i),v=at(t+i*.014);o+=v[0]*k;w+=v[1]*k;n+=k}return{open:o/n,mw:w/n}};
