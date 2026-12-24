/* A reproducible teaching image, not an SEM or a patent image.
   The same counting function serves the live tool and the film. */
const Pores = (()=>{
 function generator(seed) {
   let n=seed>>>0;
   return () => {n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 }
 function field(gray,w,h) {
   if(w*h!==gray.length || !w || !h)throw Error('尺寸不一致');
   const bins=new Uint32Array(256),sum=[0];
   for(let i=0;i<gray.length;i++)bins[gray[i]]++;
   for(const val of bins)sum.push(sum.at(-1)+val);
   function read(threshold) {
     if(!Number.isInteger(threshold)||threshold<0||threshold>256)throw Error('阈值越界');
     const count=sum[threshold];return {count,total:gray.length,pct:count/gray.length*100}
   }
   return {gray,w,h,bins,read};
 }
 function synthetic(index=1) {
   const w=720,h=414,rng=generator(86107+index*77);
   const gray=new Uint8Array(w*h);
   const a=Array.from({length:80},()=>rng()*29-14);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const k=x+y*w,grain=(rng()+rng()+rng()-1.5)*27;
     const band=y+Math.sin(.022*x+.003*y)*7+Math.sin(.034*x+.058*y)*2;
     const row=Math.floor(band/13)+4;
     const level=171+a[row]+8*Math.cos(x*.028+y*.041)+grain;
     gray[k]=Math.max(100,Math.min(241,Math.round(level-27*Math.exp(-Math.pow((band%13)/1.5,2)))));
   }
   for(let i=0;i<204;i++){
     const cx=w*rng(),cy=h*rng(),rx=1+rng()**2*12,ry=1+rng()**3*3.8,tilt=(rng()-.5)*.55,shade=25+rng()*50;
     for(let y=Math.max(0,Math.floor(cy-12));y<Math.min(h,cy+12);y++)
       for(let x=Math.max(0,Math.floor(cx-17));x<Math.min(w,cx+17);x++){
         const dx=x-cx,dy=y-cy-tilt*dx;
         const d=Math.hypot(dx/rx,dy/ry)+.09*Math.sin(dx*1.1+dy*.91)+.08*rng();
         const k=y*w+x;
         if(d<1.17)gray[k]=Math.min(gray[k],Math.round(shade+Math.pow(d,3.1)*61+rng()*14));
       }
   }
   return field(gray,w,h)
 }
 function fromRGBA(rgba,w,h) {
   if(rgba.length!==4*w*h)throw Error('图像数据长度异常');
   const g=new Uint8Array(w*h);
   for(let i=0;i<g.length;i++){
     const j=i*4;
     if(rgba[j+3]!==255)throw Error('图片有透明区域，请选取不含透明背景的原始截面。');
     g[i]=Math.round((299*rgba[j]+587*rgba[j+1]+114*rgba[j+2])/1000);
   }
   return field(g,w,h);
 }
 function bitmap(f,threshold=-1,dst) {
   const v=dst||document.createElement('canvas');v.width=f.w;v.height=f.h;
   const ctx=v.getContext('2d'),pix=ctx.createImageData(f.w,f.h),d=pix.data;
   for(let i=0;i<f.gray.length;i++){
     const a=f.gray[i],k=4*i,flag=a<threshold;
     d[k]=flag?255:a;d[k+1]=flag?110:a;d[k+2]=flag?36:a;d[k+3]=255;
   }
   ctx.putImageData(pix,0,0);return v
 }
 return {generator,field,synthetic,fromRGBA,bitmap}
})();
if(typeof module!=='undefined')module.exports=Pores;
