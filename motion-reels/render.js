// node render.js frames 0,10,20 saida | node render.js all quadros
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const[,,mode,a,b]=process.argv;const all=mode=='all',out=path.resolve(all?a:b);fs.mkdirSync(out,{recursive:true});const NW=all?4:2;
const br=await chromium.launch();let q=null,total;
await Promise.all([...Array(NW)].map(async()=>{const p=await br.newPage({viewport:{width:540,height:960}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));await p.goto('file://'+path.join(__dirname,'index.html'));await p.evaluate(()=>init());
 if(!q){q=all?[...Array(Math.round(await p.evaluate(()=>DUR*30))).keys()].filter(i=>!fs.existsSync(`${out}/${String(i).padStart(4,'0')}.jpg`)):a.split(',').map(Number);total=q.length}
 while(q.length){const i=q.shift();const t0=Date.now();const d=await p.evaluate(([i,n])=>renderFrame(i,n),[i,all?0:1]);fs.writeFileSync(`${out}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'));if(!all||q.length%50==0)console.log(i,Date.now()-t0+'ms','faltam',q.length)}}));await br.close()})()
