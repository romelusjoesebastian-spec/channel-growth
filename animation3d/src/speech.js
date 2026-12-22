// Speech-like mouth track: narration syllables spread over each voiceover line.
// token = [m]Vowel[weight]; m = lips close first; , and . are pauses
const LINES=[
 [0,4.68,'I A I A a A I mE mI a a A a mO U1.3 E1.2 a .'], // This tiny island country makes millions of dollars from two letters.
 [4.68,15.12,'U mA U A a mA I E ma A a mI ma , O1.2 a a mO E A I O a1.8 . ma I I a E O1.2 I A1.2 I1.4 mI1.6 . A I1.2 mI1.3 O O mI1.2 E a mI a .'], // Tuvalu ... Earth. But its internet code is dot T V. And TV also means television.
 [25.21,28.21,'E1.2 I U ma a U mA a U O mE mE1.5 .'], // Send this to someone who loves a good domain name.
];
const V={A:[.82,1],E:[.55,1.1],I:[.32,1.16],O:[.62,.7],U:[.34,.5],a:[.4,.92]},D={A:1.12,E:1.05,I:.95,O:1.1,U:.95,a:.78};
const seq=[];for(const [a,b,s] of LINES){let t=0;const L=s.split(' ').map(k=>{let o;if(k==','||k=='.')o={d:k==','?1:1.9};else{const m=k[0]=='m',v=k[m?1:0],w=+(k.slice(m?2:1)||1);o={d:D[v]*w,m,o:V[v][0],w:V[v][1]}}o.t=t;t+=o.d;return o});const q=(b-a)/t;for(const o of L)seq.push({...o,a:a+o.t*q,b:a+(o.t+o.d)*q})}
const at=t=>{const s=seq.find(s=>t>=s.a&&t<s.b);if(!s||!s.o)return[0,1];const u=(t-s.a)/(s.b-s.a);const c=s.m?.24:0;if(u<c)return[0,.92];const x=(u-c)/(1-c);return[s.o*(s.m?0:.16)*(1-x)+s.o*Math.pow(Math.sin(Math.PI*Math.min(1,x*.96+.02)),.7)*.98,s.w]};
export const speech=t=>{let o=0,w=0,n=0;for(let i=-2;i<=2;i++){const k=3-Math.abs(i),v=at(t+i*.016);o+=v[0]*k;w+=v[1]*k;n+=k}return{open:o/n,mw:w/n}};
