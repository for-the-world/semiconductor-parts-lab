// Offline capture. Only this development script needs Node, Playwright Core, Chrome and FFmpeg.
const path=require('node:path'),fs=require('node:fs');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {chromium}=require('playwright-core');
const root=path.join(__dirname,'..');
const out=path.resolve(process.argv[2]||'build');
const stills=process.argv.includes('--stills');
const width=1920,height=1080,fps=24;
async function capture(){
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,
   args:['--disable-background-networking','--disable-extensions','--disable-sync','--disable-component-update','--no-first-run']});
 let enc;
 try{
  const page=await browser.newPage({viewport:{width,height}});
  await page.route('**/*',r=>r.abort());
  page.on('pageerror',e=>console.error(e));
  await page.setContent('<!doctype html><meta charset="utf-8"><canvas width="1920" height="1080"></canvas>');
  for(const file of ['evidence.js','micro.js','art.js','film.js'])await page.addScriptTag({path:path.join(root,file)});
  const duration=await page.evaluate(()=>{
    window.stage=document.querySelector('canvas'); window.ctx=stage.getContext('2d',{alpha:false,willReadFrequently:true});
    window.drawFrame=(s,small=false)=>{
     Film.draw(ctx,s);
     if(small){const thumb=document.createElement('canvas');thumb.width=960;thumb.height=540;thumb.getContext('2d').drawImage(stage,0,0,960,540);return thumb.toDataURL('image/png').split(',')[1]}
     return stage.toDataURL('image/jpeg',0.965).split(',')[1]
    };
    return Film.duration;
  });
  if (stills) {
    for(const s of [2,5,10,18,25,33,42,50,54,58,63,72]){
      const thumb=await page.evaluate(x=>drawFrame(x,true),s);
      fs.writeFileSync(path.join(out,'s'+s+'.png'),Buffer.from(thumb,'base64'));
    }
    console.log('Rendered 12 previews.');return;
  }
  const target=path.join(out,'coating-lab.mp4');
  if(fs.existsSync(target))throw Error('Output exists. Choose a new output directory.');
  enc=spawn(process.env.FFMPEG_PATH||'ffmpeg',['-hide_banner','-loglevel','error','-n','-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',target],{stdio:['pipe','inherit','inherit'],windowsHide:true});
  const closed=once(enc,'close');
  enc.stdin.on('error',e=>console.error('encoder',e.message));
  for(let frame=0;frame<duration*fps;frame++){
    if(enc.exitCode!==null) throw Error('FFmpeg stopped');
    let b=await page.evaluate(s=>drawFrame(s),frame/fps);
    if(!enc.stdin.write(Buffer.from(b,'base64')))await once(enc.stdin,'drain');
    if(frame%(fps*10)===0)console.log('Rendered second',frame/fps)
  }
  enc.stdin.end(); const [code]=await closed;
  if(code!==0)throw Error('FFmpeg exit code '+code);
  console.log('Saved',target);
 }finally{if(enc&&enc.exitCode===null)enc.kill();await browser.close()}
}
capture().catch(e=>{console.error(e);process.exitCode=1});
