/* The same deterministic timeline drives both the browser and the MP4. */
const Film=(()=>{
 const S=Sketch,D=DOE,{txt,mono,rect,mark,line,path,linear,halo,ellipse,layer,ease,clamp,frac}=S;
 const {ice,cool,amber,violet,dim,rule}=S.C;
 const blue='#86b7ff',rose='#ff9597',ink='#091423',grid='#334762',cols=[cool,cool,amber,amber];
 const trials=D.demo(),demo=D.analyse(trials),{fix,signed}=D;
 const shots=[
  [0,'缺失的第四组','氧化钇涂层的刻蚀速率，随悬浮液固含量怎么变？先问一句，喷涂功率是多少？'],
  [6,'把条件排成方格','把悬浮液中氧化钇的质量分数记作 A，把喷涂功率记作 B。专利前三组只覆盖了四种组合中的三种。'],
  [15,'排除错误对照','实施例 4 改了主气流量，固含量和功率却与实施例 1 相同。它无法填补右下角。'],
  [23,'只改一个因素','在 20 kW 下，固含量从 10% 升到 20%，刻蚀速率相差 −0.65 nm/min。换成 30 kW 呢？'],
  [32,'假设一 · 平行','如果两种功率下的变化量相同，空格应为 0.80 nm/min。这个值来自无交互假设，仍需实际测量。'],
  [41,'假设二 · 反向','假设第四格为 2.10 nm/min。此时提高固含量，在低功率下速率降低，在高功率下反而升高。'],
  [51,'平均值的陷阱','两个相反的变化量平均后为零。按两水平析因设计的定义，交互效应是这两个变化量之差的一半。'],
  [60,'安排独立重复','另做完整试验。以试验日为区组，每天独立完成四种组合，组内随机排序。三天共需十二次独立运行。'],
  [70,'读取模拟数据','现在换用独立编写的模拟数据，四种组合各有三个读数。每个圆点代表一次独立运行，短横线表示均值。'],
  [78,'估计效应与区间','在区组加性模型下，模拟数据的固含量主效应为零，交互效应为正。区间宽度反映模型下的估计不确定性。'],
  [87,'设计下一次验证','下一步用新批次独立复验，在两个功率下分别比较固含量。先定验收标准，再决定是否变更工艺。']
 ];
 const duration=95;
 const formatTime=s=>[Math.floor(s/60),Math.floor(s%60)].map(x=>String(x).padStart(2,'0')).join(':');
 const indexAt=t=>shots.reduce((a,v,i)=>t>=v[0]?i:a,0);
 let t,n,u,c;
 const reveal=(a,dt=.65)=>ease((u-a)/dt);
 function arrive(start,fn,dt=.56){
   const q=reveal(start,dt);layer(q,()=>{c.translate(0,(1-q)*16);fn()})
 }
 function dash(fn){c.save();c.setLineDash([9,8]);fn();c.restore()}
 function dot(x,y,r,col,diamond=false){
   if(diamond)path([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],col,4,ink,true);
   else ellipse(x,y,r,r,ink,col,4)
 }
 function tag(s,x,y,col=dim,size=20){
   c.save();c.font='600 '+size+'px "Microsoft YaHei",sans-serif';
   const w=c.measureText(s).width+34;
   rect(x,y-22,w,44,col+'18',7);txt(s,x+17,y,size,col,600);c.restore()
 }
 function title(s,sub){
   txt(s,74,169,47,ice,750);txt(sub,76,233,25,dim,500)
 }
 function frame(){
   S.backdrop(t,n>0&&n!==10);
   const x0=78,y0=40;
   for(let i=0;i<4;i++){
     let x=x0+24*(i%2),y=y0+23*(i>>1);
     if(i!==3)rect(x,y,17,16,cols[i],3);
     else path([[x,y],[x+17,y],[x+17,y+16],[x,y+16]],amber,2,null,true)
   }
   txt('Process DOE',141,60,30,ice,720,'left','"Segoe UI",Arial,sans-serif');
   line(364,44,364,76,'#556983',1.4);txt('氧化钇涂层  /  双因素试验设计',390,61,23,dim);
   const s=n===0?'03    /    PROCESS DOE':n<=3?'CN 117626159 A    /    表 2':n<=6?'假设推演   /   第四格未报告':n===7?'试验计划   /   尚未执行':n<10?'模拟数据   /   仅供练习':'验证提案   /   尚未执行';
   txt(s,1526,61,23,n>=4&&n<=6?amber:n>7&&n<10?violet:cool,650,'right');
   line(72,102,1528,102,rule,1.5)
 }
 function footer(){
   let x=74;
   for(let j=0;j<shots.length;j++){
     const end=shots[j+1]?.[0]||duration,w=1450*(end-shots[j][0])/duration-5;
     rect(x,798,w,4,grid,1);const p=clamp((t-shots[j][0])/(end-shots[j][0]));
     if(p>0)rect(x,798,w*p,4,j<=3?cool:j<=6?amber:j===8||j===9?violet:blue,1);x+=w+5
   }
   mono(String(n+1).padStart(2,'0')+' / 11',74,847,23,cool,'left',700);
   txt(shots[n][1],215,847,23,ice,650);
   const note=['工艺原理示意','单位为 nm/min，空格保留未知','实施例 4 的主气条件不同','仅比较专利中已列出的读数','虚线为假设，不能当作实测结果','虚线为假设，不能当作实测结果','基于假设二，单位为 nm/min','独立配制、独立喷涂，一次运行得到一个响应','独立编写的教学数据，与专利分开计算','单项区间，未进行多重比较校正','需在具备条件的实验室评审后验证'];
   txt(note[n],810,847,21,dim,500,'center');
   mono(formatTime(t)+' / 01:35',1525,847,22,dim,'right')
 }
 function coupon(x,y,w,rot,light=false){
   ellipse(x,y+13,w*.61,w*.115,'#0309146b');
   const h=.107*w;
   S.piece(x,y,w,w*.62,rot,.36,[{z:0,h:h*.62,id:0},{z:h*.62,h:h*.38,id:2}],light?[x,y-h]:null)
 }
 function cover(){
   tag('半导体部件工艺    /    03',76,216,cool,22);
   txt('缺失的第四组',70,329,86,ice,800);
   txt('提高固含量，涂层会更耐刻蚀吗？',76,441,37,amber,700);
   line(78,518,535,518,grid,1.5);
   txt('从 3 个公开读数设计 12 次试验',78,576,29,ice,600);
   txt('主效应   /   交互作用   /   随机区组',78,640,24,dim);
   const rot=.43+.065*Math.sin(t*.75),co=Math.cos(rot),si=Math.sin(rot);
   const p=(i,j)=>[1125+i*356*co-j*302*si,563+(i*356*si+j*302*co)*.48];
   const corner=(i,j)=>p(i*.96,j*.96);
   const outline=[corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1)];
   path(outline,'#658dba7a',2,'#0c183073',true);
   line(...corner(0,-1),...corner(0,1),grid,2);line(...corner(-1,0),...corner(1,0),grid,2);
   for(let k=0;k<4;k++){
     const [x,y]=p(k%2-.5,(k>>1)-.5);
     if(k===3){
       const pts=[[.12,.14],[.88,.14],[.88,.86],[.12,.86]].map(([i,j])=>p(i,j));
       halo(x,y,175,'#ff9d3f25',.42);dash(()=>path(pts,amber,3,'#ffac4910',true));
       mono('?',x,y-10+5*Math.sin(t*2),74,amber,'center',700)
     }else{
       coupon(x,y-8,234,rot,k===0);
       if(k!==0)mono(fix(D.patent[k]),x,y-35,34,'#15283a','center',800)
     }
   }
   const [x,y]=p(-.5,-.5),X=x+Math.sin(2*t)*59,Y=y-33+Math.sin(2*t)*10;
   S.torch(X-92,Y-158,Math.atan2(158,92),183,t,true,.70);
   halo(X,Y,105,'#ffb45ab7',.36);halo(X,Y,65,'#fffedaca',.29);
   mono('2 × 2',1494,195,27,cool,'right',600);
   txt('组合示意',1494,235,20,dim,500,'right')
 }
 function matrix(x,y,w,h,phase=0){
   const gap=14,cw=(w-gap)/2,ch=(h-gap)/2;
   txt('固含量  A',x+w/2,y-106,24,dim,500,'center');
   [0,1].forEach(i=>{
     mono((i?'20':'10')+'%',x+i*(cw+gap)+cw/2,y-50,33,ice,'center',600);
     mono((i?'30':'20')+' kW',x-27,y+i*(ch+gap)+ch/2,30,i?amber:cool,'right',600)
   });
   txt('功率 B',x-28,y-50,24,dim,500,'right');
   D.patent.forEach((v,j)=>{
     const X=x+(cw+gap)*(j%2),Y=y+(ch+gap)*(j>>1);
     const col=cols[j],p=phase?1:reveal(.25+j*1.04);
     if(j===3){
       dash(()=>path([[X,Y],[X+cw,Y],[X+cw,Y+ch],[X,Y+ch]],amber,2,'#ffb5660b',true));
       txt('未报告',X+cw/2,Y+ch*.27,22,amber,600,'center');
       mono('?',X+cw/2,Y+ch*.64,58,amber,'center',700)
     }else{
       rect(X,Y,cw,ch,'#15263d',12);
       layer(p,()=>{
         rect(X,Y,cw,4,col,1);
         txt('实施例 '+(j+1),X+cw/2,Y+ch*.28,22,col,600,'center');
         mono(fix(v),X+cw/2,Y+ch*.66,51,ice,'center',700)
       })
     }
   })
 }
 function tabulate(){
   title('两个因素，各选两个水平','把专利实施例放到同一张图上。每格记录涂层刻蚀速率，数值越小，单位时间损失越少。');
   matrix(269,394,585,318);
   const x=943;
   arrive(.5,()=>{tag('A',x,363,cool);txt('氧化钇质量分数',x+85,363,28,ice,650);mono('10%    /    20%',x+85,419,29,dim)});
   arrive(1.65,()=>{tag('B',x,492,amber);txt('喷涂功率',x+85,492,28,ice,650);mono('20 kW  /    30 kW',x+85,548,29,dim)});
   arrive(3.6,()=>{line(x,599,1516,599,grid,1.6);txt('缺的是哪一组？',x,648,27,dim);txt('20% 固含量 × 30 kW',x,708,37,amber,700)})
 }
 function exclude(){
   title('实施例 4 能填进空格吗？','先核对因素水平，再看其余条件是否一致。');
   const xs=[82,392,615,873,1248],labels=['试样','固含量','喷涂功率','主气 Ar / O₂','刻蚀速率'];
   for(let i=0;i<5;i++)txt(labels[i],xs[i],302,23,dim,550);
   const data=[['实施例 1','10%','20 kW','25 / 20','2.75'],['实施例 4','10%','20 kW','35 / 25','1.50'],['缺失组合','20%','30 kW','25 / 20','?']];
   data.forEach((row,i)=>{
     const y=380+i*100;arrive(i===0?0:i===1?.7:3,()=>{
       if(i===1)rect(70,y-43,1455,86,'#18273b',9);
       if(i===1)layer(reveal(1.7),()=>rect(854,y-33,211,66,'#573339',7));
       row.forEach((s,j)=>{
         const col=i===2?amber:i===1&&j===3?rose:i===1&&j<3?cool:ice;
         if(j===0)txt(s,xs[j],y,29,col,650);else mono(s,xs[j],y,37,col,'left',700)
       });
       if(i===0)line(75,y+46,1521,y+46,grid,1.2)
     })
   });
   arrive(2.05,()=>{txt('主气流量单位为 NLPM，刻蚀速率单位为 nm/min。',80,665,22,dim)});
   arrive(4.2,()=>txt('实施例 4 改变了气体流量，仍处于左上角的因素水平。',78,725,31,ice,700))
 }
 function interaction(){
   const mode=n-3;
   const y4=mode===0?null:mode===1?D.parallel:D.parallel+(2.10-D.parallel)*reveal(.45,3.5);
   const d=y4===null?null:D.hypothetical(y4);
   title(['固定功率，再看固含量的影响','假设一    两条线保持平行','假设二    固含量的影响反过来了'][mode],
     ['横轴从 10% 走到 20%。同一条线上的两个点，功率相同。','如果提高固含量始终带来相同的变化量，右下角会是多少？','让三个公开读数保持不动，只改变第四格的假设值。'][mode]);
   const X=220,R=812,Y=z=>725-z*128;
   txt('刻蚀速率  /  nm/min',90,299,22,dim,500);
   for(let j=1;j<=6;j++){
     let y=Y(j/2);mono((j/2).toFixed(1),147,y,20,dim,'right');line(165,y,876,y,'#283b53',1.4)
   }
   line(165,683,878,683,grid,2);mono('10%',X,720,28,ice,'center');mono('20%',R,720,28,ice,'center');
   txt('固含量',518,720,22,dim,500,'center');
   
   [0,1].forEach(i=>{
     const col=i?amber:cool,a=D.patent[2*i],b=i?y4:2.10;
     const f=i?(mode===0?0:mode===1?reveal(.7,2):1):mode?1:reveal(.55,2.1);
     if(b!=null){
       const join=()=>line(X,Y(a),X+f*(R-X),Y(a+f*(b-a)),col,5);
       i?dash(join):join();
     }
     const txtPoint=(x,z,val,dy,ghost=false)=>{
       const y=Y(z);
       if(ghost){halo(x,y,40,'#ffb4634f');dot(x,y,16,col,true)}
       else{mark(x,y,12,ink);mark(x,y,9,col)}
       mono(val,x,y+dy,28,col,'center',700)
     };
     txtPoint(X,a,fix(a),-33);
     if(b!==null)layer(.3+.7*f,()=>{txtPoint(R,b,fix(b),i?36:-33,i);if(i&&Math.abs(b-2.10)<.05)mark(R,Y(2.10),7,cool)});
     if(i===1&&mode===0)layer(reveal(3.2),()=>{
       dash(()=>line(X+16,Y(a),R-35,Y(a),amber+'92',2));mono('?',R,Y(a),45,amber,'center',700)
     })
   });
   const x=976;
   tag('20 kW  ·  公开读数',x,351,cool);mono('2.10 − 2.75',x,411,32,ice);
   layer(mode?1:reveal(2.1),()=>mono('−0.65',x+468,410,43,cool,'right',700));
   line(x,456,1494,456,grid,1.2);
   tag(mode?'30 kW  ·  假设推演':'30 kW  ·  缺一组',x,514,amber);
   mono((mode?fix(y4):' ?  ')+' − 1.45',x,577,32,ice);
   mono(mode?signed(d.hi):'?',x+468,576,43,amber,'right',700);
   arrive(mode===0?4.6:mode===1?3.4:4.25,()=>{
     txt(['另一档功率下，变化量未知。','两条线的变化量都是 −0.65。','同一个调整，两种相反结果。'][mode],x,665,28,ice,650);
     txt(['不能直接外推。','0.80 来自假设，需实测。','假设的第四格为 2.10。'][mode],x,720,26,mode===0?dim:amber,550)
   })
 }
 function cancellation(){
   title('主效应为零，就能忽略固含量吗？','继续使用假设二。比较固含量从 10% 升至 20% 时的变化量。');
   const z=D.hypothetical(2.10);
   const center=596,w=344;
   for(let j=-1;j<=1;j++){
     const x=center+w*j;line(x,333,x,675,j?grid:dim,j?1:2);mono(signed(.65*j),x,717,23,dim,'center')
   }
   [[z.lo,'20 kW',cool],[z.hi,'30 kW',amber],[z.A,'平均',ice]].forEach(([val,label,col],i)=>{
     let y=389+i*120,f=reveal(i*.69,.92);
     layer(f,()=>{
       txt(label,76,y,26,col,600);let x=center+val*w/.65*f;
       rect(Math.min(x,center),y-15,Math.max(1,Math.abs(x-center)),30,col+'ab',5);
       mark(x,y,11,col);mono(signed(val),x+(i===0?18:-18),y-46,26,col,'center',600)
     })
   });
   arrive(2,()=>{
     tag('A    固含量主效应',1025,334,cool);
     mono('(−0.65 + 0.65) / 2',1028,395,29,ice);
     mono('= 0.00',1028,453,43,ice,'left',700)
   });
   arrive(4,()=>{
     tag('AB    交互效应',1025,538,amber);
     mono('[0.65 − (−0.65)] / 2',1028,603,29,ice);
     mono('= +0.65',1028,663,43,amber,'left',700)
   });
   arrive(5.5,()=>txt('平均抵消，条件差异仍在。',1025,736,24,amber,650))
 }
 function randomisation(){
   title('重新做完整的 2 × 2 试验','不把旧读数和新增运行混作重复。以试验日分组，每天四个组合各独立运行一次。');
   const dx=263,x0=389;
   for(let i=0;i<4;i++)txt('第 '+(i+1)+' 次',x0+i*dx,308,23,dim,500,'center');
   for(let i=0;i<3;i++){
     const y=403+117*i;
     arrive(i*.4,()=>{
       txt('第 '+(i+1)+' 天',80,y,29,ice,650);
       line(236,y,1326,y,grid,2);
       for(let j=0;j<4;j++){
         const target=trials.slice(4*i,4*i+4).findIndex(a=>a.cell===j);
         const move=reveal(1.55+i*.8,1.3),x=x0+(j+(target-j)*move)*dx;
         const offset=move===1?0:Math.sin(Math.PI*move)*(j-1.5)*24;
         const col=cols[j],Y=y+offset;
         rect(x-112,Y-39,224,78,'#102038',11);
         rect(x-112,Y-39,224,78,col+'1f',11);
         rect(x-112,Y-34,5,68,col,3);
         mono(D.levels[j][0]+'%  '+D.levels[j][1]+' kW',x,Y,26,col,'center',650)
       }
       layer(reveal(2.9+i*.8),()=>mono('4 / 4',1460,y,26,cool,'right',600))
     })
   }
   arrive(5.1,()=>txt('每天打乱顺序。3 个区组 × 4 种组合，共 12 次独立运行。',78,737,30,cool,650))
 }
 function observations(){
   title('每组 3 次运行，先看原始点','以下为独立构造的模拟数据。线段标出组合均值，点的位置显示各次运行的差异。');
   const X=v=>426+(v-1)*470;
   for(let k=0;k<5;k++){
     const v=1+k*.4,x=X(v);
     line(x,313,x,672,grid,1.5);mono(v.toFixed(1),x,705,22,dim,'center')
   }
   txt('刻蚀速率   /   nm/min',805,751,22,dim,500,'center');
   txt('固含量   ×   功率',79,299,24,dim);txt('均值',1428,299,23,dim,500,'center');
   D.levels.forEach(([a,b],i)=>{
     const y=368+87*i,col=cols[i],x=X(demo.m[i]);
     mono(a+'%   '+b+' kW',80,y,26,col,'left',650);
     line(400,y,1292,y,'#46617c80',1.5);
     D.practice.forEach((v,j)=>{
       const f=reveal(.25+.23*(i*3+j),.59);
       layer(f,()=>mark(X(v[i]),y+(j-1)*12,9,col))
     });
     const r=reveal(3.3+i*.26,.55);
     layer(r,()=>{line(x,y-31,x,y+31,ice,4);mono(fix(demo.m[i]),1428,y,34,ice,'center',700)})
   })
 }
 function interval(){
   title('将日间差异计入模型','模拟数据的效应估计与逐项 95% 置信区间。观察横线是否跨过零。');
   const X=v=>792+v*582;
   [-.75,-.5,-.25,0,.25,.5,.75].forEach(v=>{
     line(X(v),316,X(v),681,v===0?ice:grid,v===0?2:1.3);
     mono(signed(v),X(v),713,21,dim,'center')
   });
   txt('效应  /  nm/min',794,752,21,dim,500,'center');txt('估计值',1401,297,22,dim,550,'center');
   [['A','固含量',cool],['B','喷涂功率',amber],['AB','交互作用',violet]].forEach(([k,label,col],i)=>{
     let y=367+124*i,val=demo[k],range=demo.ci(k);
     const p=reveal(i*1+.25,.88);
     mono(k,78,y,30,col,'left',750);txt(label,155,y,27,ice,550);
     layer(p,()=>{
       const x=X(val),lo=X(range[0]),hi=X(range[1]);
       line(lo,y,hi,y,col,4);line(lo,y-14,lo,y+14,col,3);line(hi,y-14,hi,y+14,col,3);mark(x,y,8,col);
       mono(signed(val),1402,y-9,33,col,'center',700);
       mono('['+signed(range[0],3)+', '+signed(range[1],3)+']',1402,y+30,19,dim,'center')
     })
   });
   arrive(4.2,()=>txt('单看平均值会遗漏方向差异。',78,760,22,violet,600))
 }
 function close(){
   tag('复验计划',77,190,cool);
   txt('先验证，再变更。',73,287,66,ice,750);
   const rows=[['01','同条件重做四组','新批次独立配制与喷涂，保留原始记录。'],['02','分别比较两档功率','核对两组变化量的方向、大小和区间。'],['03','依标准决定是否采用','同步复核涂层完整性和其他验收指标。']];
   rows.forEach(([id,a,b],i)=>arrive(.6+i*1.55,()=>{
     const y=400+i*122;
     mono(id,78,y,27,cool,'left',700);txt(a,153,y,30,ice,650);txt(b,154,y+48,23,dim,500)
   }));
   let a=.25+.18*Math.sin(t*.8);
   coupon(1160,607,508,a,true);
   const x=1157+172*Math.sin(t*1.63),y=544+(x-1160)*Math.tan(a)*.36;
   halo(x,y,132,'#50ffdf58',.34);
   path([[1155,263],[x-42,y+47],[x+42,y-47]],null,1,'#74ead945',true);
   line(x-42,y+47,x+42,y-47,cool,5);
   ellipse(1155,265,73,20,'#3b6578','#8bb1ce',1.5);
   rect(1083,190,144,75,linear(1083,0,1227,0,[[0,'#223e56'],[.4,'#bdd9df'],[.78,'#557184'],[1,'#1e3547']]));
   ellipse(1155,190,72,17,'#748da2','#b8d8e8',2);
   ellipse(1155,266,53,11,'#7ee7dc');
   txt('检测示意',1154,730,23,dim,500,'center')
 }
 const scenes=[cover,tabulate,exclude,interaction,interaction,interaction,cancellation,randomisation,observations,interval,close];
 function draw(ctx,clock){
   c=ctx;S.attach(ctx);t=Math.max(0,Math.min(duration,clock));n=indexAt(t);u=t-shots[n][0];
   c.save();c.setTransform(c.canvas.width/1600,0,0,c.canvas.height/900,0,0);
   frame();
   const a=n>0&&n!==5?reveal(0,.22):1,b=n===10||n===4?1:ease(((shots[n+1]?.[0]||duration)-t)/.22);
   layer(.08+.92*a*b,scenes[n]);footer();c.restore()
 }
 return {draw,shots,indexAt,formatTime,duration}
})();
