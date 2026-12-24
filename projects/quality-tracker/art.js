/* Original illustration layer. Shapes and coordinates are schematic. */
const Sketch = (()=>{
 const tau=Math.PI*2,pi=Math.PI;
 const clamp=x=>Math.max(0,Math.min(1,x)),frac=x=>x-Math.floor(x),ease=x=>clamp(x)**2*(3-2*clamp(x));
 const rand=n=>frac(Math.sin(n*12.431+3.21)*21945.2889);
 const C={ice:'#f3f6fe',cool:'#64e2d0',coral:'#ff8a76',blue:'#87bcff',violet:'#b9adff',amber:'#ffb466',dim:'#a5b5ce',ink:'#090f1d',rule:'#30405a'};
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
 const {coral,blue}=C;
 // Local circular coordinates are projected into an ellipse. The front face
 // of each machined band is drawn below the tangent arc.
 const steels=['#20344a','#7698b8','#dbecf4','#728ba1','#334f68','#bdd5e6','#6588a5','#172c47'];
 const bronzes=['#653323','#ab573f','#ffd4a6','#b85b36','#6b3a32','#df9666','#fecc98','#563633'];
 const darks=['#061122','#253b54','#688098','#142739','#0f1e35','#59708b','#223650','#030b15'];
 function band(x,y,r,h,b,palette=steels){
  const g=linear(x-r,y,x+r,y,palette.map((s,j)=>[j/7,s]));
  c.beginPath();c.moveTo(x-r,y);c.ellipse(x,y,r,r*b,0,pi,0,true);
  c.lineTo(x+r,y+h);c.ellipse(x,y+h,r,r*b,0,0,pi);c.closePath();c.fillStyle=g;c.fill();
  c.strokeStyle='#1d354f';c.lineWidth=.8;c.stroke();
  c.beginPath();c.ellipse(x,y+h,r,r*b,0,0,pi);c.strokeStyle='#020d1c99';c.lineWidth=1.5;c.stroke();
  ellipse(x,y,r,r*b,'#45617a','#a5c9df',1)
 }
 function disc(x,y,r,b,fill,stroke=null,w=1){ellipse(x,y,r,r*b,fill,stroke,w)}
 function orbit(x,y,r,b,a){return [x+r*Math.cos(a),y+b*r*Math.sin(a)]}
 function radial(x,y,r,stops){
  const g=c.createRadialGradient(x,y,0,x,y,r);for(const [p,col] of stops)g.addColorStop(p,col);return g
 }
 function chuck(x,y,r,t,b=.29){
   const k=r/310,a=t*.092;
   halo(x,y+153*k,r*1.24,'#03101bcd',.28);
   ellipse(x,y+106*k,r*.92,r*b,'#02071378');
   band(x,y+90*k,r*.79,k*22,b,darks);
   band(x,y+69*k,r*.993,k*27,b);
   band(x,y+62*k,r*.99,k*7,b,darks);
   band(x,y+49*k,r,k*15,b);
   const g=linear(x-r,y-40,x+r,y+35,[[0,'#527096'],[.31,'#dde9fa'],[.48,'#718dab'],[.78,'#c2e2ff'],[1,'#3e6387']]);
   disc(x,y+49*k,r,b,g,'#bcd5e9',1.5*k);
   for(let i=0;i<24;i++){
     const [vx,vy]=orbit(x,y+49*k,r*.957,b,i*tau/24+a);
     disc(vx,vy,8*k,b,'#0a1a2c','#ecf5ff',1.1*k);disc(vx,vy,5*k,b,'#758ca5');
     disc(vx,vy,3*k,b,'#192d41')
   }
   band(x,y+35*k,r*.897,15*k,b,darks);
   band(x,y+18*k,r*.906,18*k,b,bronzes);
   band(x,y,r*.906,19*k,b);
   const top=linear(x-r*.92,y-60,x+r*.86,y+60,[[0,'#859abc'],[.3,'#dceafa'],[.66,'#8dabc2'],[1,'#d2e6f9']]);
   disc(x,y,r*.907,b,top,'#e1faff',2*k);
   for(let j=1;j<7;j++)disc(x,y,r*(j*.137),b,null,'#4f6f86',j===6?3*k:1.1*k);
   for(let j=1;j<10;j++){
     const count=8*j;
     for(let i=0;i<count;i++){
       const [vx,vy]=orbit(x,y,r*.085*j,b,a+tau*i/count);
       disc(vx,vy,k*3.6,b,'#effaff66','#415976ab',.7*k)
     }
   }
   for(let j=0;j<3;j++){
     const [vx,vy]=orbit(x,y,r*.59,b,a+tau*j/3);
     disc(vx,vy,13*k,b,'#091933','#d7efff',2*k);disc(vx,vy,6*k,b,'#354f63')
   }
   for(let i=0;i<42;i++){
     const th=pi*i/41, X=x+Math.cos(th)*r*.993,Y=y+71*k+r*.993*b*Math.sin(th);
     if(i%2)line(X,Y,X,Y+k*14,'#182d453b',3*k)
   }
 }
 function wafer(x,y,r,b,t,record,progress=1,grid=false,showNew=true){
   const u=r/300;
   if(b<.95)band(x,y,r,6*u,b,darks);
   c.save();c.translate(x,y);c.scale(u,u*b);
   // Moving reflection across the upper, polished surface.
   const g=c.createConicGradient(-1.04+.22*Math.sin(t*.59),0,0);
   const colors=['#1c526a','#142642','#587ca2','#172c51','#045268','#102949','#285576','#172645','#6f80af','#1a3043','#18586c','#0a213a','#1c526a'];
   colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
   mark(0,0,300,g);
   c.save();c.beginPath();c.arc(0,0,298,0,tau);c.clip();
   const h=radial(0,0,300,[[0,'#071c38a0'],[.64,'#1229400f'],[1,'#060e26a3']]);mark(0,0,301,h);
   for(let i=-280;i<=280;i+=grid?50:35){
     const col=grid?'#8cbaff33':'#87d8ff17';
     line(i,-305,i,305,col,1);line(-305,i,305,i,col,1)
   }
   c.restore();
   ellipse(0,0,299,299,null,'#acfaff',2.8);
   ellipse(0,0,290,290,null,'#75bbda95',1.2);
   c.save();c.rotate(.32);mark(0,299,8,'#0a1424');c.restore();
   const q=600*progress-300;
   if(progress>0&&progress<1){
     const half=Math.sqrt(300**2-q*q);
     c.save();c.beginPath();c.arc(0,0,299,0,tau);c.clip();
     rect(q-115,-300,115,600,linear(q-115,0,q,0,[[0,'#41f5fc00'],[.95,'#66fff565'],[1,'#b9fffeff']]));
     line(q,-half,q,half,'#b1fffd',4);c.restore()
   }
   c.restore();
   if(!record)return;
   const pts=CaseLab.wafer(record);
   for(let p of pts){
     if(!p.old&&(!showNew||p.x>q/300))continue;
     const X=x+p.x*r,Y=y+p.y*r*b;
     if(p.old){ellipse(X,Y,5.2*u,5.2*u,null,'#ddedff',u*2);continue}
     const color=record.y>CaseLab.limit?coral:cool;
     halo(X,Y,14*u,color+'a7');
     mark(X,Y,4.55*u,color);mark(X-u,Y-u,2.1*u,'#fff4dc')
   }
   if(progress>0&&progress<1&&b<.8){
      const h=1-progress*2,dy=b*r*Math.sqrt(1-h*h),X=x+q*u;
      path([[X-30*u,y-dy-91*u],[X,y-dy],[X,y+dy],[X-30*u,y+dy-91*u]],null,1,'#56eae821',true)
   }
 }
 function tray(x,y,r,t,worn){
   const b=.40,k=r/290;
   const angle=-.40+.08*Math.sin(t*.6);
   ellipse(x,y+50*k,r,r*b,'#06101fa7');
   // Annular transfer fixture. The inset pads can be inspected individually.
   band(x,y+13*k,r*.98,22*k,b,darks);
   band(x,y,r,14*k,b);
   const g=linear(x-r,y,x+r,y,[[0,'#6281a1'],[.28,'#e1eaf8'],[.7,'#537491'],[1,'#b1d1e8']]);
   disc(x,y,r,b,g,'#d1f2ff',1.8);
   disc(x,y,r*.91,b,'#1e334c','#617f93',3*k);disc(x,y,r*.87,b,'#3e5368','#19354b',3*k);
   disc(x,y,r*.77,b,'#0a172a','#7894ac',2*k);
   disc(x,y+8*k,r*.72,b,'#122034','#7e9eb6',1.4);
   for(let j=0;j<24;j++){
     const [X,Y]=orbit(x,y,r*.96,b,tau*j/24+angle);
     disc(X,Y,6*k,b,'#183048','#d7edff',1.2*k)
   }
   let focus;
   for(let j=0;j<3;j++){
     const [X,Y]=orbit(x,y,r*.84,b,angle+tau*j/3);
     const active=j===0;
     if(active)focus=[X,Y];
     band(X,Y-11*k,40*k,15*k,b,darks);
     band(X,Y-22*k,29*k,11*k,b,active&&worn?bronzes:steels);
     disc(X,Y-22*k,29*k,b,active&&worn?'#f7bf8f':'#d0eceb','#fff6ee',1.6);
     if(active){
       if(worn)path([[X-15*k,Y-20*k],[X-4*k,Y-26*k],[X+3*k,Y-24*k],[X+14*k,Y-26*k]],'#8b4634',3);
       ellipse(X,Y-19*k,54*k,33*k,null,worn?coral:cool,3*k);
       halo(X,Y-19*k,64*k,(worn?coral:cool)+'61',.59)
     }
   }
   return [focus[0],focus[1]-19*k]
 }
 return {C,attach,layer,txt,mono,rect,mark,line,path,linear,halo,ellipse,chuck,wafer,tray,backdrop,clamp,ease,frac,rand}
})();
