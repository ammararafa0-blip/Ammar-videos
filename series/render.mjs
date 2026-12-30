import {createRequire} from 'module';import {spawn} from 'child_process';import fs from 'fs';import path from 'path';
const pw=createRequire(import.meta.url)('playwright');
const [,,tlf,out,mode]=process.argv,dir=path.dirname(new URL(import.meta.url).pathname),tl=JSON.parse(fs.readFileSync(tlf));
const FPS=30,N=Math.round(tl.dur*FPS),J=mode=='stills'?1:4;
const b64=f=>fs.readFileSync(path.join(dir,f)).toString('base64');
const html=`<style>${['arabic','latin'].map(s=>`@font-face{font-family:Readex;font-weight:600;src:url(data:font/woff2;base64,${b64(`fonts/readex-pro-${s}-600-normal.woff2`)});unicode-range:${s=='arabic'?'U+0600-06FF,U+200C-200F,U+FB50-FEFF':'U+0000-05FF,U+2000-200B,U+2010-206F'}}`).join('')}</style><canvas id=c width=1080 height=1920></canvas><script>${fs.readFileSync(dir+'/scenes.js','utf8')}</script>`;
const br=await pw.chromium.launch();
const open=async()=>{const p=await br.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.setContent(html);await p.evaluate(async tl=>{window.tl=tl;await Promise.all([document.fonts.load('600 40px Readex','عمار'),document.fonts.load('600 40px Readex','A!')])},tl);return p};
const shot=(p,T)=>p.evaluate(T=>{frame(T,tl);return document.getElementById('c').toDataURL('image/jpeg',.93).slice(23)},T);
if(mode=='stills'){const p=await open();let i=0;for(const s of tl.scenes)for(const k of[.3,.92])fs.writeFileSync(`${out}/s${String(i++).padStart(3,'0')}.jpg`,Buffer.from(await shot(p,s.start+s.dur*k),'base64'))}
else await Promise.all([...Array(J)].map(async(_,j)=>{const p=await open(),a=Math.floor(N*j/J),z=Math.floor(N*(j+1)/J);
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-threads','1','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',`${out}/part${j}.mp4`],{stdio:['pipe','inherit','inherit']});
  const done=new Promise((r,x)=>ff.on('close',k=>k?x(Error('ffmpeg '+k)):r()));
  for(let i=a;i<z;i++){if(!ff.stdin.write(Buffer.from(await shot(p,i/FPS),'base64')))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await done}));
await br.close();
