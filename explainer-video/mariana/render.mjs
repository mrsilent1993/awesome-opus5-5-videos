// node render.mjs stills 0,1.2,3   |  node render.mjs video out.mp4 [workers]
import http from "node:http";import fs from "node:fs";import path from "node:path";import{spawn,execFileSync}from"node:child_process";import{createRequire}from"node:module";
const EX=process.env.EXPLAINER_ROOT||"/home/user/doorlessai/explainer-video",require=createRequire(EX+"/package.json"),{chromium}=require("playwright-core");
const HERE=path.dirname(new URL(import.meta.url).pathname),MT={".html":"text/html",".js":"text/javascript",".json":"application/json"};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split("?")[0]),f=u.startsWith("/three/")?path.join(EX,"node_modules",u):path.join(HERE,u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{"content-type":MT[path.extname(f)]||"application/octet-stream"});r.end(d)})});
await new Promise(r=>srv.listen(0,"127.0.0.1",r));const URL_=`http://127.0.0.1:${srv.address().port}/index.html`;
const open=async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||"/opt/pw-browsers/chromium",args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--font-render-hinting=none","--disable-dev-shm-usage"]});const p=await b.newPage({viewport:{width:1080,height:1920}});
 p.on("console",m=>{if(m.type()==="error"||m.type()==="warning")console.log("[page]",m.text().slice(0,900))});p.on("pageerror",e=>console.log("[err]",e.stack));await p.goto(URL_);await p.waitForFunction(()=>window.READY===true,null,{timeout:120000});return{b,p}};
const[mode,arg,wk,from]=process.argv.slice(2);const out=HERE+"/out";fs.mkdirSync(out,{recursive:true});const T0=Date.now();
if(mode==="stills"){const{b,p}=await open();console.log("load",Date.now()-T0);for(const t of arg.split(",").map(Number)){const s=Date.now();await p.evaluate(x=>window.seekTo(x),t);await p.screenshot({path:`${out}/s_${t.toFixed(2).padStart(5,"0")}.jpg`,type:"jpeg",quality:88});console.log(t,Date.now()-s,"ms")}await b.close()}
else{const N=Number(wk||3),fps=30,probe=JSON.parse(fs.readFileSync(HERE+"/timing.json")).duration,total=Math.round(probe*fps),F0=Number(from||0),parts=[];
 await Promise.all([...Array(N)].map(async(_,k)=>{const{b,p}=await open(),a=F0+Math.floor((total-F0)*k/N),z=F0+Math.floor((total-F0)*(k+1)/N),f=`${out}/part${from?"b":""}${k}.mp4`;parts[k]=f;
  const ff=spawn("ffmpeg",["-y","-loglevel","error","-f","image2pipe","-vcodec","mjpeg","-framerate",String(fps),"-i","-","-c:v","libx264","-preset","medium","-crf","17","-pix_fmt","yuv420p","-threads","2",f],{stdio:["pipe","inherit","inherit"]});
  for(let i=a;i<z;i++){await p.evaluate(x=>window.seekTo(x),i/fps);const j=await p.screenshot({type:"jpeg",quality:94});if(!ff.stdin.write(j))await new Promise(r=>ff.stdin.once("drain",r));if((i-a)%100===0)console.log(`w${k} ${i-a}/${z-a} ${((Date.now()-T0)/1000).toFixed(0)}s`)}
  ff.stdin.end();await new Promise(r=>ff.on("close",r));await b.close()}));
 fs.writeFileSync(out+"/list.txt",(from?JSON.parse(process.env.KEEP||"[]"):[]).concat(parts).map(x=>`file '${x}'`).join("\n"));execFileSync("ffmpeg",["-y","-loglevel","error","-f","concat","-safe","0","-i",out+"/list.txt","-c","copy",arg]);console.log("done",((Date.now()-T0)/1000).toFixed(0)+"s")}
srv.close();
