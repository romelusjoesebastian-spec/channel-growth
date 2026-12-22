// usage: node render.cjs [--from s] [--to s] [--step frames] [--scale 1] [--out dir] [--jobs n] [--times a,b,c]
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');const http=require('http'),fs=require('fs'),path=require('path');
const a={};process.argv.slice(2).forEach((v,i,l)=>{if(v.startsWith('--'))a[v.slice(2)]=l[i+1]});
const src=__dirname,root=path.join(src,'..'),nm=process.env.NM||path.join(root,'node_modules');
const FPS=30,TOTAL=28.6,scale=+(a.scale||1),out=a.out||path.join(root,'frames'),jobs=+(a.jobs||1);
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];const f=u.startsWith('/nm/')?path.join(nm,u.slice(4)):path.join(src,u);
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(d)})});
(async()=>{fs.mkdirSync(out,{recursive:true});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const port=srv.address().port;
 let list=[];if(a.times)list=a.times.split(',').map(s=>Math.round(+s*FPS));
 else for(let i=Math.round((+a.from||0)*FPS);i<Math.round((+a.to||TOTAL)*FPS);i+=+(a.step||1))list.push(i);
 list=list.filter(i=>a.force||!fs.existsSync(path.join(out,`f${String(i).padStart(4,'0')}.jpg`)));
 // contiguous chunks so each page mostly builds few sets
 const chunks=[];const n=Math.max(1,Math.ceil(list.length/(jobs*6)));for(let i=0;i<list.length;i+=n)chunks.push(list.slice(i,i+n));
 const t0=Date.now();let done=0;
 await Promise.all([...Array(jobs)].map(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:400,height:400}});p.on('console',m=>{const s=m.text();if(!/GPU stall|GL Driver/.test(s))console.log('[page]',s)});p.on('pageerror',e=>console.log('[err]',e.stack));
  await p.goto(`http://127.0.0.1:${port}/index.html?scale=${scale}&sub=${a.sub||4}`);await p.waitForFunction('window.ready',{timeout:120000});
  if(a.check){const r={};for(const i of list){const b=await p.evaluate(t=>window.bounds(t),i/FPS);b.o.forEach((q,j)=>{const e=[];if(q[0]!=9){if(q[0]<-.98)e.push('L');if(q[1]>.98)e.push('R');if(q[3]>.98)e.push('T')}for(const s of e)((r[b.i+'/'+j+s]??=[]).push(+b.lt.toFixed(2)))});if(b.i==7){const k=b.o.at(-1)[2];b.o.slice(0,-1).forEach((q,j)=>{if(q[3]>k)(r['7/covers'+j]??=[]).push(+b.lt.toFixed(2))})}}for(const k in r)console.log(k,r[k].join(' '));await b.close();return}
  while(chunks.length){for(const i of chunks.shift()){
   const d=await p.evaluate(t=>window.renderFrame(t),i/FPS);
   fs.writeFileSync(path.join(out,`f${String(i).padStart(4,'0')}.jpg`),Buffer.from(d.split(',')[1],'base64'));
   if(++done%20==0||done==list.length)console.log(done+'/'+list.length,((Date.now()-t0)/1000/done).toFixed(2)+'s/frame')}}
  await b.close()}));srv.close()})().catch(e=>{console.error(e);process.exit(1)});
