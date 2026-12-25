import * as THREE from 'three';
export const W=1080,H=1920;
const V=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const DEP=`uniform sampler2D tD;uniform float near,far;float lz(vec2 p){float z=texture2D(tD,p).r*2.-1.;return 2.*near*far/(far+near-z*(far-near));}`;
export class Engine{
 constructor(canvas,scale){const w=this.w=Math.round(W*scale/2)*2,h=this.h=Math.round(H*scale/2)*2;
  const r=this.r=new THREE.WebGLRenderer({canvas,preserveDrawingBuffer:true,antialias:false});r.setSize(w,h,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;
  const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
  const rt=(d)=>new THREE.WebGLRenderTarget(w/d,h/d,o);
  this.main=new THREE.WebGLRenderTarget(w,h,{...o,depthBuffer:true,samples:4,depthTexture:new THREE.DepthTexture(w,h,THREE.UnsignedIntType)});
  this.ao=rt(2);this.col=rt(1);this.dof=rt(2);this.b1=rt(4);this.b2=rt(4);this.cmp=rt(1);this.fin=rt(1);this.acc=rt(1);
  this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.qs=new THREE.Scene();this.qs.add(this.q);this.q.frustumCulled=false;this.qc=new THREE.Camera();
  const m=(f,u)=>{const U={};for(const k in u)U[k]={value:u[k]};return new THREE.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 u;'+f,uniforms:U,depthTest:false,depthWrite:false})};
  const px=new THREE.Vector2(1/w,1/h);
  this.mAO=m(DEP+`uniform vec2 pr;uniform vec2 px;uniform float rad;vec3 P(vec2 p){float z=lz(p);return vec3((p*2.-1.)*pr*z,-z);}
   void main(){vec3 c=P(u);if(-c.z>60.){gl_FragColor=vec4(1.);return;}
   vec3 a=P(u+vec2(px.x*2.,0.))-c,a2=c-P(u-vec2(px.x*2.,0.)),b=P(u+vec2(0.,px.y*2.))-c,b2=c-P(u-vec2(0.,px.y*2.));
   vec3 dx=abs(a.z)<abs(a2.z)?a:a2,dy=abs(b.z)<abs(b2.z)?b:b2;vec3 n=normalize(cross(dx,dy));
   float R=rad/(-c.z)/pr.y*.5;R=min(R,.12);float j=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00583))))*6.283;float o=0.;
   for(int i=0;i<14;i++){float k=(float(i)+.5)/14.;float t=float(i)*2.4+j;vec2 d=vec2(cos(t)*px.x/px.y,sin(t))*R*k;vec3 v=P(u+d)-c;float l=length(v);o+=max(0.,dot(v/l,n)-.08)*smoothstep(rad*2.,rad*.4,l);}
   gl_FragColor=vec4(clamp(1.-o/14.*2.6,0.,1.));}`,{tD:this.main.depthTexture,near:.1,far:100,pr:new THREE.Vector2(),px,rad:.35});
  this.mCol=m(DEP+`uniform sampler2D tC,tA;uniform vec2 px;uniform float focus,ap,maxC,tilt,ty;uniform vec3 aoc;
   void main(){vec3 c=texture2D(tC,u).rgb;float z=lz(u),A=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 p=u+(vec2(i,j)+.5)*px*2.;float k=exp(-abs(lz(p)-z)*12./z)+.001;A+=texture2D(tA,p).r*k;w+=k;}A/=w;
   c=mix(c*aoc,c,A);float co=clamp((z-focus)/z*ap,-1.,1.)*maxC;co+=sign(co+1e-4)*tilt*maxC*smoothstep(.2,.55,abs(u.y-ty));co=clamp(co,-maxC,maxC);gl_FragColor=vec4(min(c,vec3(12.)),co);}`,{tC:this.main.texture,tA:this.ao.texture,tD:this.main.depthTexture,near:.1,far:100,px,focus:5,ap:1,maxC:1,tilt:0,ty:.55,aoc:new THREE.Color(.22,.13,.16)});
  this.mDof=m(`uniform sampler2D tC;uniform vec2 px;uniform float maxC;
   void main(){vec4 c0=texture2D(tC,u);float cc=abs(c0.a);vec3 col=c0.rgb;float tot=1.,fg=0.;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))))*6.283*.35;
   for(int i=1;i<44;i++){float r=sqrt(float(i)/44.)*maxC;float a=float(i)*2.39996+j;vec4 s=texture2D(tC,u+vec2(cos(a),sin(a))*r*px);float sc=abs(s.a);if(s.a>c0.a)sc=min(sc,cc*1.6);float m=smoothstep(r-1.5,r+1.5,sc);col+=mix(col/tot,s.rgb,m);tot+=1.;if(s.a<c0.a-1.)fg+=m;}
   gl_FragColor=vec4(col/tot,clamp(fg/44.*2.4,0.,1.));}`,{tC:this.col.texture,px,maxC:1});
  this.mBr=m(`uniform sampler2D tC;void main(){vec3 c=texture2D(tC,u).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.05,2.2,l),1.);}`,{tC:this.col.texture});
  this.mBl=m(`uniform sampler2D tC;uniform vec2 d;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-10;i<=10;i++){float k=exp(-float(i*i)/40.);c+=texture2D(tC,u+d*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`,{tC:null,d:new THREE.Vector2()});
  this.mCmp=m(`uniform sampler2D tC,tB,tG;uniform float bloom;void main(){vec4 a=texture2D(tC,u),b=texture2D(tB,u);float k=max(smoothstep(1.2,3.6,abs(a.a)),b.a);gl_FragColor=vec4(mix(a.rgb,b.rgb,k)+texture2D(tG,u).rgb*bloom,1.);}`,{tC:this.col.texture,tB:this.dof.texture,tG:this.b1.texture,bloom:.5});
  this.mFin=m(DEP+`uniform sampler2D tC;uniform mat4 inv,prev;uniform vec2 px;uniform float vig,time,sat,con,mb,flash;uniform vec3 lift,gain;uniform vec4 trk;
   // 1 where the pixel belongs to a character the camera is tracking (trk = x, ground y, z, half width)
   float held(vec2 p){if(trk.w<=0.)return 0.;vec4 h=inv*vec4(p*2.-1.,texture2D(tD,p).r*2.-1.,1.);h/=h.w;return(abs(h.x-trk.x)<trk.w&&abs(h.z-trk.z)<.32&&h.y>trk.y)?1.:0.;}
   vec3 neutral(vec3 c){float s=.76,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o*.6;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float k=1.-s;float n=1.-k*k/(p+k-s);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}
   void main(){float z=lz(u);vec4 cp=vec4(u*2.-1.,texture2D(tD,u).r*2.-1.,1.);vec4 w=inv*cp;w/=w.w;vec4 q=prev*w;vec2 v=(u-(q.xy/q.w*.5+.5))*mb;float l=length(v);if(q.w<0.)v=vec2(0.);v*=min(1.,.02/max(l,1e-5));
   vec3 c;if(l<.0015||held(u)>.5)c=texture2D(tC,u).rgb;else{c=vec3(0.);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))))-.5;float n=0.;for(int i=0;i<18;i++){vec2 p=clamp(u-v*((float(i)+.5+j)/18.-.5),.001,.999);float k=1.001-held(p);c+=texture2D(tC,p).rgb*k;n+=k;}c/=n;}
   c=c*gain+lift;c=neutral(max(c,0.));c=pow(max(c,0.),vec3(1./2.2));float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,sat);c=mix(c,c*c*(3.-2.*c),con);
   vec2 e=(u-.5)*vec2(.95,1.);c*=1.-vig*smoothstep(.3,.78,length(e));c+=flash;float n=fract(sin(dot(gl_FragCoord.xy+time*61.,vec2(12.98,78.23)))*43758.5)-.5;c+=n*.014;gl_FragColor=vec4(c,1.);}`,
   {tC:this.cmp.texture,tD:this.main.depthTexture,near:.1,far:100,inv:new THREE.Matrix4(),prev:new THREE.Matrix4(),px,vig:.35,time:0,sat:1.08,con:.25,mb:1,flash:0,trk:new THREE.Vector4(),lift:new THREE.Color(0,0,0),gain:new THREE.Color(1,1,1)});
  this.mAdd=m(`uniform sampler2D tC;uniform float k;void main(){gl_FragColor=vec4(texture2D(tC,u).rgb*k,1.);}`,{tC:this.fin.texture,k:1});this.mAdd.transparent=true;this.mAdd.premultipliedAlpha=true;
  this.mOut=m(`uniform sampler2D tC;void main(){gl_FragColor=vec4(texture2D(tC,u).rgb,1.);}`,{tC:this.acc.texture});
 }
 pass(m,t){this.q.material=m;this.r.setRenderTarget(t);this.r.render(this.qs,this.qc)}
 render(scene,cam,prevVP,o){const f=(m,k)=>{for(const n in k)m.uniforms[n].value=k[n]};const nf={near:cam.near,far:cam.far};
  this.r.setRenderTarget(this.main);this.r.clear();this.r.render(scene,cam);
  const t=Math.tan(cam.fov*Math.PI/360);this.mAO.uniforms.pr.value.set(t*cam.aspect,t);f(this.mAO,{...nf,rad:o.aoR||.35});this.pass(this.mAO,this.ao);
  const mc=(o.maxC||17)*this.h/1920;f(this.mCol,{...nf,focus:o.focus,ap:o.ap||1.6,maxC:mc,tilt:o.tilt??.3,ty:o.ty||.56});if(o.aoc)this.mCol.uniforms.aoc.value.set(o.aoc);this.pass(this.mCol,this.col);
  f(this.mDof,{maxC:mc});this.pass(this.mDof,this.dof);
  this.pass(this.mBr,this.b1);for(const s of [1,2.2]){this.mBl.uniforms.tC.value=this.b1.texture;this.mBl.uniforms.d.value.set(s*4/this.w,0);this.pass(this.mBl,this.b2);this.mBl.uniforms.tC.value=this.b2.texture;this.mBl.uniforms.d.value.set(0,s*4/this.h);this.pass(this.mBl,this.b1)}
  f(this.mCmp,{bloom:o.bloom??.5});this.pass(this.mCmp,this.cmp);
  const vp=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);this.mFin.uniforms.inv.value.copy(vp).invert();this.mFin.uniforms.trk.value.set(...(o.track||[0,0,0,0]));this.mFin.uniforms.prev.value.copy(prevVP);
  f(this.mFin,{...nf,time:o.time||0,vig:o.vig??.28,sat:o.sat??.94,con:o.con??.1,flash:o.flash||0});this.mFin.uniforms.gain.value.set(...(o.gain||[1,1,1]));this.pass(this.mFin,this.fin);const n=o.n||1,i=o.i||0;this.mAdd.uniforms.k.value=1/n;this.mAdd.blending=i?THREE.AdditiveBlending:THREE.NoBlending;this.r.autoClear=i==0;this.pass(this.mAdd,this.acc);this.r.autoClear=true;if(i==n-1)this.pass(this.mOut,null)}
}
