/* The movie and the interactive player share one deterministic timeline. */
const Film=(()=>{
 const A=CoatingArt,{layer,txt,mono,rect,mark,path,line,linear,halo,ellipse,clamp,ease}=A;
 const {cool,ice,dim,amber,violet,rule}=A.C;
 const dual=Evidence.spec.dual,phase=Evidence.spec.phase,thick=Evidence.thickness;
 const shots=[
  [0,'氧化钇涂层','在刻蚀腔体中，防护涂层要面对等离子体侵蚀。怎样把喷涂过程和检测结果联系起来？'],
  [6,'粉末喷涂','实施例 1 在经过处理的铝试片上先喷涂氧化钇粉末，形成 170 μm 的 APS 层。'],
  [14,'颗粒如何成层','熔融颗粒撞击表面、铺展和凝固。新片层逐步覆盖已有片层，局部可能保留孔隙。'],
  [21,'悬浮液喷涂','悬浮液进入射流后，液滴破碎，液相蒸发，固体颗粒受热并沉积。本例在 APS 层上再沉积 60 μm 的 SPS 层。'],
  [29,'双层截面','两道工序对应的标称厚度合计 230 μm。图示采用分层配色便于辨认，未还原真实涂层颜色。'],
  [37,'预处理对照','在双层涂层专利中，实施例 1 的刻蚀速率比对比例 3 低约 17.1%。这是这对样件的差值。'],
  [46,'测量孔隙率','转到另一份专利。该研究采用截面图像法，以 5 张图的面积占比均值表征样品孔隙率。'],
  [56,'测量刻蚀速率','样件表面部分遮挡。测量保护区与刻蚀区的高度差，再除以暴露时间，得到平均刻蚀速率。'],
  [65,'两种指标的排序','同一研究里，实施例 2 的孔隙率更低，实施例 3 的刻蚀速率更低。还要看测试条件和直接测量的刻蚀指标。']
 ];
 const duration=76;
 let c,t,sec,n,micro;
 const indexAt=x=>shots.reduce((a,v,i)=>x>=v[0]?i:a,0);
 function formatTime(t){return [Math.floor(t/60),Math.floor(t%60)].map(n=>('0'+n).slice(-2)).join(':')}
 function head(){
   A.backdrop(t,n===5||n===8);
   for(let j=0;j<3;j++)path([[71,47+j*10],[94,36+j*10],[117,47+j*10],[94,58+j*10],[71,47+j*10]],j===0?amber:j===1?cool:'#7388af',2.6,j===0?'#6a4931':'#0c172b',true);
   txt('Coating Lab',139,58,30,ice,700,'left','"Segoe UI",Arial,sans-serif');
   line(338,42,338,74,'#60708c',1);txt('氧化钇等离子喷涂',365,59,22,dim);
   mono(n===0?'02   /   YTTRIA':n<6?'CN 118086820 B':'CN 117626159 A',1528,59,22,n>5?cool:dim,'right',600);
   line(72,101,1528,101,rule,1.6);
 }
 function bottom(){
   const w=1456;
   for(let i=0;i<shots.length;i++){
    const l=72+shots[i][0]/duration*w, r=72+(shots[i+1]?.[0]||duration)/duration*w-5;
    rect(l,791,r-l,4,'#2c405b');rect(l,791,Math.max(0,Math.min(r,72+t/duration*w)-l),4,i<6?amber:cool)
   }
   mono('0'+(n+1)+' / 09',74,842,21,n<6?amber:cool,'left',700);
   const foot=[
    '工艺动画仅示意原理。两项研究的环境和样件不同，数据分别解读。',
    '双层研究　 /　实施例 1　 /　射流和运动轨迹均为示意。',
    '沉积过程慢放示意　 /　非显微图像，尺寸和时间均未按实际比例绘制。',
    '双层研究　 /　实施例 1　 /　进料和沉积过程为原理示意。',
    '专利说明书 [0059] 至 [0060]　 /　已放大层厚，铝基体厚度未标定。',
    '双层研究　 /　数据来自 [0097]　 /　相对差异以对比例 3 为基准。',
    '晶相研究　 /　测量方法见 [0050]　 /　动画采用合成图，非专利电镜照片。',
    '晶相研究　 /　测量方法见 [0051] 至 [0053]　 /　台阶高度为示意。',
    '晶相研究　 /　数据来自表 2　 /　只比较本研究样件，不能外推全部工况。'
   ];
   txt(foot[n],204,842,20,dim);
   mono(formatTime(t)+' / '+formatTime(duration),1528,842,22,ice,'right')
 }
 function copy(code,title,sub,body,small,tail,color=amber){
   mono(code,76,195,23,color,'left',700);
   txt(title,70,290,60,ice,700);txt(sub,73,374,35,color,700);
   body.forEach((s,j)=>txt(s,76,469+46*j,28,'#cbd8e8'));
   if(small){line(77,644,77,719,color,4);txt(small,102,661,25,ice,700);txt(tail,102,704,22,dim)}
 }
 function intro(){
   A.spray(t,0,0);
   mono('Y T T R I A   /   PLASMA SPRAY',76,207,23,amber,'left',600);
   txt('氧化钇涂层',69,325,89,ice,700);
   txt('孔隙更少，就更耐刻蚀吗？',74,432,47,amber,700);
   line(78,528,643,528,'#52647e',1.4);
   txt('从喷涂成层到性能检测',76,588,31,ice,600);
   txt('两项公开专利，14 组样件数据',77,650,25,dim);
   txt('Y₂O₃',1518,709,37,'#a9d9f6',600,'right','"Segoe UI",Arial,sans-serif')
 }
 function aps(){
   A.spray(t,1,sec/7.35);
   copy('APS   /   POWDER','先喷涂粉末','大气等离子喷涂（APS）',
     ['氧化钇粉末进入高温射流。','颗粒受热并加速，飞向铝试片。'],
     '先处理基体表面','本例在喷涂前对铝试片进行热处理。')
 }
 function lamella(){
   copy('IMPACT   /   SLOW MOTION','颗粒撞击表面','铺展，凝固，再叠加',
      ['熔融颗粒撞击后铺成薄片。','相邻片层之间可能留下孔隙。'],
      '片层决定截面形貌','实际组织还取决于颗粒状态与表面条件。');
   A.splat(sec);
   layer(ease((sec-.6)/.4),()=>{
     line(887,194,887,361,amber,2);path([[876,347],[887,361],[898,347]],amber,2);
     txt('撞击方向',856,228,21,amber,700,'right')
   })
 }
 function sps(){
   A.spray(t,2,sec/7);
   copy('SPS   /   SUSPENSION','再喷涂悬浮液','悬浮液等离子喷涂（SPS）',
    ['液滴在射流中破碎，液相蒸发。','细颗粒受热后沉积到 APS 层上。'],
    '两道工序的进料方式不同','本例先用粉末，再用含氧化钇的悬浮液。',cool)
 }
 function stack(){
   const f=ease((sec-.3)/1.85)*(1-.85*ease((sec-6)/1.65));
   A.assembly(sec,.34+.4*Math.sin(sec*.55),f,2);
   copy('CROSS SECTION   /   01','双层涂层有多厚？','本例标称总厚度',
    [],'两层都采用氧化钇','颜色用于区分沉积阶段。',cool);
   mono(String(thick.aps+thick.sps),73,492,108,ice,'left',700);txt('μm',290,511,49,ice,500);
   txt('APS 层 170 μm   +   SPS 层 60 μm',78,588,29,dim)
 }
 function compare(){
   const r=dual.records[0],s=dual.records[8],v=s[5]-r[5],pct=100*v/s[5];
   mono('01   /   DUAL-LAYER STUDY',76,173,23,amber,'left',600);
   txt('有无浆料预处理，结果差多少？',71,251,53,ice,700);
   txt('对比例 3 省略了 SPS 浆料预处理。以下为专利报告的两组刻蚀速率。',76,324,27,dim);
   for(let j=0;j<2;j++){
    const z=j?r:s,y=429+105*j,col=j?cool:violet;
    txt(z[0],76,y,30,ice,600);
    rect(275,y-15,860,30,'#21334d',7);
    const bar=ease((sec-.2-j*.4)/1.5)*860*z[5]/s[5];
    if(bar>1)rect(275,y-15,bar,30,col,6);
    mono(z[5].toFixed(2)+' nm/min',1192,y,35,col,'left',700)
   }
   layer(ease((sec-2.2)/.75),()=>{
     line(78,617,1522,617,rule);
     txt('实施例 1 的刻蚀速率低 '+v.toFixed(2)+' nm/min',76,686,34,ice,600);
     txt('约低 '+pct.toFixed(1)+'%',1519,683,50,amber,700,'right');
     txt('这组差异能提示验证方向，仍需独立重复来评估稳定性。',76,743,22,dim)
   })
 }
 function pores(){
   if(!micro){const f=Pores.synthetic(1);micro={gray:Pores.bitmap(f),mask:Pores.bitmap(f,85),stats:f.read(85)}}
   copy('02   /   NEW STUDY','孔隙率怎么测？','切换到另一项涂层研究',
    ['在截面图中识别孔隙，','用孔隙面积除以视野总面积。','该研究取 5 张图的平均值。'],
    '先核对识别边界','阴影或划痕也可能被判作孔隙。',cool);
   const v=ease((sec-1.2)/4.5),x=767,y=235,w=720,h=414;
   rect(x-3,y-3,w+6,h+6,'#d7e6f286',4);
   c.drawImage(micro.gray,x,y,w,h);
   c.save();c.beginPath();c.rect(x,y,w*v,h);c.clip();c.drawImage(micro.mask,x,y,w,h);c.restore();
   if(v>0&&v<1){line(x+w*v,y-8,x+w*v,y+h+8,'#fff8d4',4);halo(x+w*v,y+h*.5,15,'#fef6c04a',14)}
   txt('合成截面图',x,188,25,ice,700);mark(1257,189,7,'#ff772f');txt('识别出的候选孔隙',1276,188,22,amber);
   layer(ease((sec-5.5)/.3),()=>{
     txt('演示图暗区面积占比',x,715,24,dim);
     mono(micro.stats.pct.toFixed(2)+'%',x+w,712,42,amber,'right',700)
   })
 }

 function etch(){
   copy('PROFILOMETRY   /   h ÷ t','刻蚀速率怎么测？','比较保护区与刻蚀区',
     ['在样件上遮挡一部分表面。','刻蚀后移开遮挡，测量高度差。'],
     '平均刻蚀速率 v = h ÷ t','高度差 h 用 nm，时间 t 用 min。',cool);
   const x=738,y=405,z=1054,w=1510,depth=ease((sec-.65)/3.6)*118,mask=1-ease((sec-4.15)/1.1);
   const L=linear(x,0,w,0,[[0,'#91a8d2'],[.6,'#b9cdef'],[1,'#90b4de']]);
   const pts=[[x,y],[z,y],[z,y+depth],[w,y+depth],[w,634],[x,634]];
   c.save();path(pts,ice,1,L,true);c.clip();c.drawImage(A.texture(1,true),x,y,w-x,229);c.restore();
   rect(x,634,w-x,51,'#354a66');txt('基体',1118,659,22,ice,600,'center');
   line(x,y,z,y,cool,4);line(z,y+depth,w,y+depth,amber,4);
   txt('保护区',891,260,27,cool,700,'center');txt('刻蚀区',1285,260,27,amber,700,'center');
   layer(mask,()=>{
    rect(x,y-56-(1-mask)*74,z-x,55,linear(x,0,z,0,[[0,'#8a96aa'],[.5,'#dddde6'],[1,'#8788a2']]),4);
    txt('遮挡层',889,y-28-(1-mask)*74,22,'#142037',700,'center')
   });
   layer(1-ease((sec-3.75)/.65),()=>{
    for(let j=0;j<70;j++){
      const v=A.frac(t*1.24+A.rand(71+j));
      const xx=z+10+(w-z-24)*A.rand(j+73),yy=318+v*(y+depth-323);
      line(xx,yy-12,xx,yy,'#ddb6ff6b',2);mark(xx,yy,2.8,amber);
    }
   });
   layer(ease((sec-4.6)/1),()=>{
    c.save();c.setLineDash([8,8]);line(z,y,w,y,dim,2);c.restore();
    const xx=1156;
    line(xx,y+4,xx,y+depth-4,ice,2);
    for(const [py,k] of [[y,1],[y+depth,-1]])path([[xx-9,py+14*k],[xx,py+3*k],[xx+9,py+14*k]],ice,2);
    txt('h',xx-46,y+depth*.5,35,ice,700);
    const v=ease((sec-5.2)/2),px=x+50+v*(w-x-130),py=px<=z?y:y+depth;
    path([[px-14,py-70],[px,py-4],[px+14,py-70]],ice,2,'#8ea8ca',true);
    line(px,py-70,px,py-110,ice,4);
    const trail=[[x+50,y-3],[Math.min(z,px),y-3]];if(px>z)trail.push([z,y+depth-3],[px,py-3]);path(trail,'#ffeed3',3);
    txt('台阶高度经放大显示',1125,734,22,dim,500,'center')
   })
 }
 function answer(){
   mono('02   /   POROSITY  ×  EROSION',76,174,22,cool,'left',600);
   txt('孔隙率更低，刻蚀速率就更低吗？',72,251,52,ice,700);
   txt('比较同一专利中的两件 SPS 样品',76,322,27,dim);
   const R=phase.records,items=[R[1],R[2]];
   const headings=['样品','涂层孔隙率','刻蚀速率'];
   headings.forEach((v,i)=>txt(v,[76,390,989][i],402,24,dim,500));
   for(let j=0;j<2;j++){
     const row=items[j],y=478+90*j;
     line(76,y-43,1518,y-43,rule,1.5);txt(row[0],76,y,29,ice,700);
     for(let k=0;k<2;k++){
       let col=k===j?(k===0?cool:amber):'#a1b3ca';
       const x=k?990:390,val=row[k?4:1],f=ease((sec-.3-k*1.25)/1.0);
       layer(f,()=>{
         mono(val.toFixed(2)+(k?' nm/min':'%'),x,y-4,38,col,'left',700);
         let W=438*val/(k?2.1:.75);rect(x,y+27,W*f,5,col);
       })
     }
   }
   layer(ease((sec-3)/.8),()=>{
    txt('实施例 2 的孔隙率更低，实施例 3 的刻蚀速率更低。',75,670,34,ice,700);
    txt('选型时要核对目标工况下的刻蚀结果。仅凭孔隙率无法预测耐刻蚀表现。',76,735,25,cool)
   })
 }
 function draw(context,clock){
   c=context;A.attach(c);t=Math.min(duration,Math.max(0,clock));n=indexAt(t);sec=t-shots[n][0];
   const left=(shots[n+1]?.[0]||duration)-t;
   c.save();c.setTransform(c.canvas.width/1600,0,0,c.canvas.height/900,0,0);
   head();let weight=(n?ease(sec/.24):1)*(n===8?1:ease(left/.24));
   layer(.10+.90*weight,()=>{c.translate(0,(1-weight)*13);[intro,aps,lamella,sps,stack,compare,pores,etch,answer][n]()});
   bottom();c.restore()
 }
 return {duration,indexAt,formatTime,shots,draw}
})();
