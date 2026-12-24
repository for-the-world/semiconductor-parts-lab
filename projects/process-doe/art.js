/* Original orthographic and sectional illustrations. No plume or pore counts
   represent a physical simulation. Units in this module are screen coordinates. */
const Sketch = (()=>{
 const tau=Math.PI*2,pi=Math.PI;
 const clamp=x=>Math.max(0,Math.min(1,x)),frac=x=>x-Math.floor(x),ease=x=>clamp(x)**2*(3-2*clamp(x));
 const rand=n=>frac(Math.sin(n*12.431+3.21)*21945.2889);
 const C={ice:'#f3f6fe',cool:'#6de8d4',violet:'#b9adff',amber:'#ffb466',dim:'#a5b5ce',ink:'#090f1d',rule:'#30405a'};
 const {ice,cool,violet,amber,dim}=C;
 let c;
 const attach=ctx=>{c=ctx};
 const layer=(a,fn)=>{if(a<=0)return;c.save();c.globalAlpha*=clamp(a);fn();c.restore()};
 function txt(s,x,y,sz=24,col=ice,w=500,align='left',family='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif'){
   c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.font=w+' '+sz+'px '+family;c.fillText(s,x,y)
 }
 const mono=(s,x,y,sz=23,col=dim,align='left',wt=500)=>txt(s,x,y,sz,col,wt,align,'Consolas,"SFMono-Regular",monospace');
 function rect(x,y,w,h,fill,r=0){
  c.fillStyle=fill;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 }
 function mark(x,y,r,fill){if(r<.01)return;c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()}
 function path(pts,stroke,width=1,fill=null,close=false){
  c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
  if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 const line=(x,y,X,Y,col,w=1)=>path([[x,y],[X,Y]],col,w);
 function linear(x,y,X,Y,stops){const g=c.createLinearGradient(x,y,X,Y);for(const [p,col] of stops)g.addColorStop(p,col);return g}
 function halo(x,y,r,col,ys=1){
   c.save();c.translate(x,y);c.scale(1,ys);
   const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');
   mark(0,0,r,g);c.restore()
 }
 function ellipse(x,y,rx,ry,col,stroke=null,lw=1){
   if(rx<=0||ry<=0)return;
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);if(col){c.fillStyle=col;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
 }
 function backdrop(t,plain=false){
   rect(0,0,1600,900,linear(0,0,1600,900,[[0,'#080f1b'],[.52,'#101b31'],[1,'#0a1221']]));
   if(!plain){halo(1155,393,700,'#24587c65',.89);halo(1300,635,460,'#18646047',.67)}
   for(let i=0;i<=1600;i+=56)line(i,96,i,796,'#7394cb0c');
   for(let j=108;j<800;j+=56)line(34,j,1566,j,'#7394cb0b');
   if(!plain)for(let i=0;i<52;i++){
     const x=697+rand(i)*849,y=145+frac(rand(i+52)-t*.009)*580;
     mark(x,y,.65+rand(i*2),i%3?'#bfdeff36':'#ffcf8a30')
   }
 }
 const textures=new Map();
 function texture(type,face){
   const key=type+':'+face;
   if(textures.has(key))return textures.get(key);
   const v=document.createElement('canvas');v.width=820;v.height=face?200:480;
   const ctx=v.getContext('2d'),img=ctx.createImageData(v.width,v.height),a=img.data,rng=DOE.rng(7761+type+v.height);
   for(let y=0;y<v.height;y++){
     const stripe=rng();
     for(let x=0;x<v.width;x++){
       let j=(y*v.width+x)*4;
       let g=(rng()-.5)*(type===0?.48:1);
       g+=type===0?(stripe-.5)*.35:(face?.15*Math.sin(y*(type===1?.83:1.7)+1.6*Math.sin(x*.035)):0);
       const z=g>0?255:0;
       a[j]=a[j+1]=a[j+2]=z;a[j+3]=Math.abs(g)*(type===2?51:76)
     }
   }
   ctx.putImageData(img,0,0);
   if(face&&type>0){
     ctx.fillStyle='#1720397a';
     for(let i=0;i<(type===1?95:40);i++){
       ctx.beginPath();ctx.ellipse(rng()*820,rng()*200,rng()**2*9+1,rng()*1.7+.6,(rng()-.5)*.22,0,tau);ctx.fill()
     }
   }
   textures.set(key,v);return v
 }
 function skin(a,b,d,type,face){
   const im=texture(type,face);
   c.save();c.setTransform(c.getTransform());
   c.transform((b[0]-a[0])/im.width,(b[1]-a[1])/im.width,(d[0]-a[0])/im.height,(d[1]-a[1])/im.height,a[0],a[1]);
   c.drawImage(im,0,0);c.restore()
 }
 // Axonometric projection. A face has true local coordinates and has its own texture.
 function piece(x,y,span,depth,yaw,tilt,layers,light){
   const co=Math.cos(yaw),si=Math.sin(yaw);
   const P=(u,v,z=0)=>[x+u*co-v*si,y+(u*si+v*co)*tilt-z];
   const w=span/2,d=depth/2;
   const top=[['#6c8199','#b9cbe0','#778ca6'],['#9da7dc','#e2e7ff','#9baed9'],['#c9edfa','#f8fcff','#aadaee']];
   const shades=[['#3c506b','#70859d','#34445e'],['#6576b3','#a2b5e0','#596ca5'],['#5dabbc','#c6edf9','#5796b2']];
   for(let l=0;l<layers.length;l++){
     const {z,h,id}=layers[l];if(h<.01)continue;
     const cols=shades[id],tcol=top[id],ends=[[-w,-d],[w,-d],[w,d],[-w,d]];
     const points=ends.map(v=>P(...v,z+h));
     for(let j=0;j<4;j++){
       let a=points[j],b=points[(j+1)%4];if(a[0]<=b[0]+.1)continue;
       const A=[a[0],a[1]+h],B=[b[0],b[1]+h];
       const color=linear(b[0],0,a[0],0,[[0,cols[0]],[.43,cols[1]],[1,cols[2]]]);
       path([a,b,B,A],'#aec8ea66',1,color,true);skin(a,b,A,id,true);
       if(j===1||j===3)path([a,b,B,A],null,0,'#0916363b',true);
       line(...a,...b,'#e1f4ffcd',1.65);line(...A,...B,'#000b1b98',1.6)
     }
     const g=linear(x-w,y-180,x+w,y+15,[[0,tcol[0]],[.32,tcol[1]],[.86,tcol[2]],[1,tcol[1]]]);
     path(points,'#d6e9ffba',1.7,g,true);skin(points[0],points[1],points[3],id,false);
     if(light&&l===layers.length-1){
       c.save();path(points,null,1,null,true);c.clip();halo(light[0],light[1],185,'#fff6cce0',.35);c.restore()
     }
   }
   return P
 }
 // Local positive X follows the torch. Streaks accelerate toward the coupon.
 function metal(x,y,l,r,copper=false,dark=false){
   const colors=copper?['#784336','#feb981','#ffe1ba','#da8451','#8d452e','#452627','#c1845c']:
     dark?['#0e213b','#42516b','#7e94ae','#304561','#1e2b41','#101a2b','#425671']:
       ['#344963','#bfcedb','#eef6ff','#a5b3c0','#50657a','#293c52','#879aaf'];
   const g=linear(x,y-r,x,y+r,[0,.12,.28,.39,.65,.93,1].map((p,i)=>[p,colors[i]]));
   rect(x,y-r,l,r*2,g,Math.min(l*.19,4));line(x+1,y-r+2,x+1,y+r-2,'#dbeaff4f',1);
   line(x+l-1,y-r+1,x+l-1,y+r-1,'#04132a70',2)
 }
 function torch(x,y,angle,len,t,sps,scale=1){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);len/=scale;
   // Stepped electrode housing and annular copper nozzle.
   metal(-211,0,67,25,false,true);metal(-195,0,40,33);
   for(let i=0;i<5;i++)metal(-203+i*7,0,3.5,34,false,true);
   metal(-175,0,30,41,true);metal(-155,0,106,51,false,true);
   metal(-147,0,11,54);metal(-136,0,5,54,true);
   for(let j=0;j<7;j++)metal(-125+j*8.8,0,4,49.5,false,true);
   rect(-120,-23,58,17,'#1b2b42',3);for(let a=0;a<5;a++)rect(-116+a*10,-20,6,11,'#788ba2',1);
   metal(-66,0,22,54);metal(-43,0,33,38,true);
   metal(-15,0,16,32);metal(-6,0,9,33,true);ellipse(4,0,6,30,'#25354d','#ffcfa4',1.6);
   // Feed tube, set on the side of the plume.
   c.save();c.translate(63,-44);c.rotate(1.12);
   metal(-130,0,86,10,false,true);metal(-84,0,37,13);
   metal(-48,0,23,15,true);metal(-25,0,22,8);metal(-6,0,10,7,true);
   c.restore();
   const f=frac(t);let x0=4;
   c.save();c.globalCompositeOperation='lighter';
   halo(23,0,92,'#8260ff8a',.86);halo(len*.47,0,len*.62,'#5e69ff71',.32);
   for(let i=0;i<6;i++){
     const radius=[42,32,22,16,11,7][i],L=len*(1-.105*i);
     const g=linear(0,0,L,0,[[0,['#5171fc3e','#6248ff86','#7168ffb0','#82abffd7','#c4d6ffe1','#f4f3fffb'][i]],[.52,i>2?'#eff9ff9c':'#9c5aff59'],[1,'#d8a1ff00']]);
     const walk=(a,k)=>Math.sin(a*.058-t*14+i*.75+k)*Math.sin(a*.12-t*7)*(.6+5*a/L);
     const pts=[];
     for(let k=0;k<2;k++)for(let j=0;j<=34;j++){
       const z=(k===0?j:34-j)/34,dx=z*L;
       pts.push([dx+x0,(k?-1:1)*(radius*(.62+.64*z)+walk(dx,k))])
     }
     path(pts,null,0,g,true)
   }
   for(let i=0;i<27;i++){
     const a=rand(i)*tau;
     c.beginPath();c.moveTo(4,14*Math.sin(a+t*2));
     c.quadraticCurveTo(len*.36,44*Math.cos(a+.7*t),len*.84,Math.sin(a)*59);
     c.lineWidth=1+rand(i+2)*1.8;c.strokeStyle=i%4?'#9182ff1b':'#f3b7ff21';c.stroke()
   }
   c.restore();
   // The liquid carrier breaks into finer droplets before evaporation in SPS.
   for(let j=0;j<(sps?54:28);j++){
     const z=frac(t*(sps?1.35:1.8)+rand(113+j)), y0=-41+39*z+(rand(j+22)-.5)*z*22,
        xx=66+19*z+43*z*z+(rand(j+31)-.5)*10;
     const r=sps?(1-z)*3.6+1:1.2+rand(j+20)*1.9;
     mark(xx,y0,r,sps?'#7bd8fb':'#ffca8d');mark(xx-r*.25,y0-r*.27,r*.4,'#ffffffd9')
   }
   for(let j=0;j<158;j++){
     let v=frac(t*(1.5+1.1*rand(j+92))+rand(j+5)),z=.42*v+.58*v*v;
     let spread=(rand(j+320)-.5)*(sps?109:130);
     let a=85+(len-85)*z,b=spread*(.2+.8*z)+Math.sin(v*9+j)*3*(1-v);
     let L=(5+rand(j+4)*22)*(.6+z);
     line(a-L,b-spread*.8*L/len,a,b,j%4===0?'#ffab61ba':'#ffe5c197',.68+rand(j+67)*1.45);
     if(j%3===0)mark(a,b,sps?1.25:1.8,'#fff7d8')
   }
   c.restore()
 }
 return {C,attach,layer,txt,mono,rect,mark,line,path,linear,halo,ellipse,piece,torch,backdrop,clamp,ease,frac,rand};
})();
