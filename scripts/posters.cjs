// Offline authoring tool. Draw clean exhibition views with the projects' native canvas routines.
const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const projects=['quartz-rinse','coating-lab','process-doe','quality-tracker'];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,
  args:['--disable-background-networking','--disable-extensions','--no-first-run']});
 try{
  for(const [i,slug] of projects.entries()){
   const page=await browser.newPage();
   await page.route('**/*',r=>r.abort());
   await page.setContent('<canvas width="1280" height="600"></canvas>');
   const script=f=>fs.readFileSync(path.join(root,'projects',slug,f+'.js'),'utf8');
   if(i===0){
     const src=script('film').replace('return {draw,shots,duration,indexAt};',
      'return {poster(ctx){c=ctx;t=7.9;u=1.9;p=.2;sc=1;ring(0,65,302,.355,48);coat(0,65,302,.355,1);c.translate(0,-283);jets(0,348,1.9)}};');
     await page.addScriptTag({content:src})
   }else{
     for(const f of [[],['micro','art'],['doe','art'],['case','art']][i])await page.addScriptTag({content:script(f)})
   }
   const img=await page.evaluate(i=>{
     const canvas=document.querySelector('canvas'),c=canvas.getContext('2d');
     const bg=c.createRadialGradient(632,284,10,628,302,720);
     bg.addColorStop(0,['#17425b','#302d58','#21395b','#174557'][i]);bg.addColorStop(1,'#081726');
     c.fillStyle=bg;c.fillRect(0,0,1280,600);
     c.strokeStyle='#86d8ff0c';
     for(let j=0;j<1280;j+=46){c.beginPath();c.moveTo(j,0);c.lineTo(j,600);c.moveTo(0,j);c.lineTo(1280,j);c.stroke()}
     c.save();c.translate(640,300);
     if(i===0){c.scale(1.24,1.24);QuartzFilm.poster(c)}
     if(i===1){
       CoatingArt.attach(c);c.scale(.825,.825);c.translate(-1090,-426);CoatingArt.spray(1.34,0,.9)
     }
     if(i===2){
       Sketch.attach(c);const {piece,halo,path,mono,ellipse}=Sketch;
       const p=(a,b)=>[a*422-b*205,(a*176+b*274)*.76+32];
       const shape=(a,b,s)=>[[a-s,b-s],[a+s,b-s],[a+s,b+s],[a-s,b+s]].map(v=>p(...v));
       path(shape(0,0,1),'#769cb096',2,'#0c213c91',true);
       for(const uv of [[0,-1,0,1],[-1,0,1,0]])path([p(uv[0],uv[1]),p(uv[2],uv[3])],'#84bace55',2);
       [[-.5,-.5],[.5,-.5],[-.5,.5]].forEach(([a,b],idx)=>{
        const [x,y]=p(a,b);halo(x,y,235,'#021523e3',.37);
        piece(x,y,302,201,.42,.38,[{z:0,h:26,id:0},{z:26,h:16,id:2}]);
        mono(['2.75','2.10','1.45'][idx],x,y-42,41,'#224157','center',750)
       });
       const [x,y]=p(.5,.5);halo(x,y,168,'#ff9d3f29',.48);
       c.setLineDash([13,9]);path(shape(.5,.5,.39),'#feba74',3,'#ff9d3f0d',true);c.setLineDash([]);
       mono('?',x,y,85,'#ffb653','center',700)
     }
     if(i===3){
       Sketch.attach(c);const {wafer,halo,ellipse,mono,line,mark}=Sketch;
       for(const j of [0,1]){
        let x=j?266:-266;
        const rec=CaseLab.initial[j?4:0],col=j?'#ff9786':'#5ef3cf';
        halo(x,-15,285,col+'22');ellipse(x,-15,227,227,null,col+'6a',1.4);
        wafer(x,-15,207,1,4,rec,1,true);
        mono(rec.tool+'   /   '+String(rec.y).padStart(2,'0'),x,253,27,col,'center',650)
       }
       line(-41,-15,41,-15,'#8fa5b9',1.8);mark(0,-15,6,'#ccf9ec')
     }
     c.restore();return canvas.toDataURL('image/webp',.96).split(',')[1]
   },i);
   fs.writeFileSync(path.join(root,'assets',slug+'.webp'),Buffer.from(img,'base64'));await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
