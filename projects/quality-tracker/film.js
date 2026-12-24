/* Quality Tracker · deterministic, time-addressable animation. */
const Film=(()=>{
 const S=Sketch,Q=CaseLab,{txt,mono,rect,mark,line,path,linear,halo,ellipse,layer,ease,clamp,frac}=S;
 const {cool,dim,amber,ice,violet,blue,ink,rule,coral}=S.C;
 const shots=[
 [0,'客户反馈','静电吸盘清洗后上机，A2 的六片监控片全部超限。客户问，问题出在清洗吗？'],
 [7,'核对监控片','模拟监控片 M05 的前后图匹配后，原有 4 个点，新增 44 个点。教学上限为每片新增 20 个。'],
 [15,'先控制影响','先建议暂停放行，区分在用、在途和库存，保留部件履历与原始图谱。约定两小时后同步首轮核查结果。'],
 [24,'重排十二条记录','按清洗批次分，L01 和 L02 都有一半超限。换成按机台分，六条超限记录全部集中在 A2。'],
 [33,'识别混杂因素','A1 始终与甲组和托盘 T1 一起出现。A2 始终与乙组和 T2 一起出现。首轮数据无法把三者的影响分开。'],
 [42,'交叉复验','在隔离验证环境中，交叉机台、装配组和托盘。每个组合独立重复两次。T2 在四种搭配中均出现超限。'],
 [52,'检查转运衬垫','在隔离台固定其他条件，交替使用 T2 的旧垫和新垫。异常跟随旧垫复现，仍需排除顺序效应与残留。'],
 [61,'为什么没拦住','分开调查异常如何发生和为什么没被拦住。旧记录只有托盘编号，缺少衬垫状态与复核项。'],
 [70,'发起受控变更','评审 CR-04 试行方案，记录衬垫履历、风险、检查责任和回退条件。先确认试行授权，再验证效果。'],
 [79,'观察三批验证','模拟验证覆盖三批，每批四片。十二片平均新增 9 个，最高 12 个。逐片满足教学上限后，仍要复核资料与客户反馈。'],
 [88,'插入一次复发','如果最后一片改为 28 个，平均仍低于 20，但单片已经超限。暂停评审，恢复隔离，退回原因与风险复核。'],
 [98,'如何向客户汇报','明确哪些事实已核实、哪些原因有待排除、下一次何时反馈。保留变更与复验记录，不能用平均值代替逐片判定。']
 ];
 let c,t,u,n;
 const duration=108;
 const formatTime=s=>[Math.floor(s/60),Math.floor(s%60)].map(x=>String(x).padStart(2,'0')).join(':');
 const indexAt=t=>shots.reduce((a,v,i)=>t>=v[0]?i:a,0);
 const enter=(s,dt=.62)=>ease((u-s)/dt);
 function appear(s,fn,dt=.56){const w=enter(s,dt);layer(w,()=>{c.translate(0,16*(1-w));fn()})}
 function dashed(fn){c.save();c.setLineDash([9,8]);fn();c.restore()}
 function chip(label,x,y,col=dim,px=21){
   c.save();c.font='600 '+px+'px "Microsoft YaHei",sans-serif';
   const w=c.measureText(label).width+36;
   rect(x,y-23,w,46,col+'1a',8);txt(label,x+18,y,px,col,650);c.restore()
 }
 const dot=(x,y,color,v=1)=>{halo(x,y,24*v,color+'5b');mark(x,y,8*v,color);mark(x,y,3*v,ice)};
 function title(main,sub){txt(main,74,167,47,ice,750);txt(sub,76,230,25,dim)}
 function frame(){
   S.backdrop(t,n!==0&&n!==11);
   let x=98,y=59;
   ellipse(x,y,22,22,null,cool,3);ellipse(x,y,13,13,null,'#6aa4bb',2);
   path([[x-13,y],[x-5,y+8],[x+15,y-14]],ice,3);mark(x+19,y-15,5,coral);
   txt('Quality Tracker',143,58,31,ice,750,'left','"Segoe UI",Arial,sans-serif');
   line(398,42,398,73,'#667993',1.4);txt('静电吸盘   /   颗粒异常追踪',422,60,23,dim);
   mono('QT-04',1322,60,24,blue,'right',650);
   chip('教学模拟',1368,59,amber,22);
   line(73,102,1527,102,rule,1.6)
 }
 function footer(){
   const note=['示意画面与案例均为虚构','点位按模拟计数生成，未使用企业现场图谱','响应时限为案例约定','同一批记录，仅切换分组','分组差异提供排查线索，无法单独定责','每格两次独立模拟运行，显示新增数均值','隔离台顺序试验，不能直接推广到产线','分别记录发生路径与漏检原因','借鉴 APQP 的变更与风险评审思路','三批及上限均为教学设定','单片判定，出现超限就重新评审','8D 结构化记录  /  模拟案例，不能用于生产放行'];
   let x=74;
   for(let j=0;j<shots.length;j++){
     const end=shots[j+1]?.[0]||duration,w=1450*(end-shots[j][0])/duration-5;
     rect(x,799,w,4,rule,1);const p=clamp((t-shots[j][0])/(end-shots[j][0]));
     if(p>0)rect(x,799,w*p,4,j<3||j===10?coral:j<8?blue:cool,1);x+=w+5
   }
   mono(String(n+1).padStart(2,'0')+' / 12',74,847,23,cool,'left',700);
   txt(shots[n][1],213,847,23,ice,650);txt(note[n],832,847,21,dim,500,'center');
   mono(formatTime(t)+' / 01:48',1526,847,22,dim,'right')
 }
 const rec=Q.initial[4];
 function intro(){
   chip('半导体部件工艺    /    04',77,203,blue,22);
   txt('六片全部超限',69,319,82,ice,800);
   txt('是清洗出了问题吗？',73,422,55,coral,750);
   line(77,509,624,509,rule,1.5);
   txt('从客户反馈到变更验证',77,573,34,ice,650);
   txt('监控片追溯   /   交叉复验   /   8D 报告',77,642,25,dim);
   const x=1121,base=520,h=245-27*Math.cos(t*1.08);
   halo(x,486,463,'#368bd62f',.75);
   S.chuck(x,base,333,t);
   for(const sg of [-1,1])dashed(()=>line(x+sg*284,base-7,x+sg*284,base-h,'#9cd3f56b',1.6));
   S.wafer(x,base-h,305,.375,t,rec,clamp(.4+u*.27));
   path([[x+224,base-h+77],[x+298,base-h+120],[1520,base-h+120]],coral,1.6);
   dot(x+224,base-h+77,coral,.82);txt('监控片',1516,base-h+95,22,coral,650,'right');
   txt('静电吸盘  ESC',x,756,22,blue,600,'center')
 }
 function scan(){
   const p=enter(.5,3.45),cnt=Q.wafer(rec).filter(w=>!w.old&&w.x<=2*p-1).length;
   txt('先确认，测到的是什么？',76,170,45,ice,750);
   S.wafer(415,497,254,1,t,rec,p,true);
   chip('M05   ·   A2',800,212,blue);
   txt('同一片，匹配前后两张图',800,298,34,ice,700);
   ellipse(817,379,7,7,null,ice,2);txt('原有颗粒',846,380,26,dim);
   mono(String(rec.before),1426,380,40,ice,'right',700);
   dot(817,459,coral);txt('新增颗粒',846,460,26,coral,650);
   mono(String(cnt),1426,456,55,coral,'right',700);
   line(800,515,1432,515,rule,1.6);
   txt('教学上限',800,563,26,dim);txt('20 个 / 片',1429,563,31,amber,650,'right');
   appear(4.2,()=>{txt('44 > 20',799,664,48,coral,750);chip('超限',1037,666,coral,25);txt('先保留原始扫描图和部件编号。',800,735,24,ice)})
 }
 function hold(){
   title('先控制影响，再判断原因','客户需要一份能执行的安排。把当前事实、临时措施和下次反馈时间分开写。');
   const info=[['01','锁定范围','按件号追踪在用件、在途件与库存件。'],['02','保全记录','留存原始图谱、清洗履历和上机记录。'],['03','约定反馈','指定接口人，约定两小时后反馈进度。']];
   info.forEach(([num,label,b],i)=>appear(.25+1.15*i,()=>{
     const y=351+147*i;
     mono(num,83,y,28,blue,'left',650);txt(label,150,y,32,ice,650);txt(b,151,y+50,23,dim);
     if(i<2)line(83,y+92,680,y+92,rule,1)
   }));
   appear(2.1,()=>{
     rect(783,298,727,436,'#122640',19);
     chip('客户首报草稿',828,356,cool);
     mono('T + 0 h',1466,356,23,dim,'right');
     txt('已收到 A2 的颗粒超限反馈。',830,447,31,ice,700);
     txt('建议先暂停相关件放行，保留现场记录。',830,518,26,ice);
     txt('我们正逐件核对批次、机台和装配条件。',830,576,26,ice);
     line(829,626,1462,626,rule,1.4);txt('两小时后同步范围和复验安排。',830,679,26,cool,600)
   })
 }
 function regroup(){
   const a=enter(2.8,1.5),byTool=a>=.5;
   title('同样的 12 片，换一个分组','每个点代表一片监控片。绿色符合教学限值，橙红色超限。');
   const batches=Q.group(Q.initial,'lot'),machines=Q.group(Q.initial,'tool');
   [0,1].forEach(j=>{
     const y=383+j*178;
     rect(77,y-63,1444,127,'#14233a',13);
     layer(Math.abs(1-a*2),()=>{
       const g=(byTool?machines:batches)[j],col=g.fail===0?cool:g.fail===6?coral:amber;
       mono(g.name,121,y-7,42,ice,'left',650);txt(byTool?'机台':'清洗批次',124,y+33,19,dim);
       mono(g.fail+' / 6',1390,y,39,col,'right',700);txt('超限',1457,y,21,col,550,'right')
     })
   });
   Q.initial.forEach((r,i)=>{
     const b=i>5?1:0,k=r.tool==='A2'?1:0;
     const x=387+142*((i%6)*(1-a)+(i%3+b*3)*a),y=383+(b*(1-a)+k*a)*178;
     const col=r.y>Q.limit?coral:cool;
     const bump=b!==k?Math.sin(a*Math.PI)*(i%3-1)*25:0;
     ellipse(x+bump,y,45,45,col+'15',col,2.4);
     mono(String(r.y),x+bump,y-7,32,col,'center',750);mono(r.id,x+bump,y+22,16,dim,'center')
   });
   layer(Math.abs(1-2*a),()=>txt(byTool?'A2 集中了全部超限记录，机台本身有问题吗？':'两个清洗批次的超限比例相同，都是 3 / 6。',77,714,34,byTool?coral:amber,650))
 }
 function tangle(){
   title('机台、装配组和托盘同时变化','换到 A2 时，装配组从甲组换到乙组，转运托盘也从 T1 换到 T2。');
   const labels=['机台','装配组','转运托盘','超限片数'];
   ['A1','A2'].forEach((a,j)=>{
     const y=405+j*139,col=j?coral:cool;
     const names=j?['A2','乙组','T2','6 / 6']:['A1','甲组','T1','0 / 6'];
     names.forEach((name,i)=>{
       const x=226+381*i;
       if(!j)txt(labels[i],x,309,24,dim,550,'center');
       appear(i*.53,()=>{
         if(i>0){line(x-267,y,x-114,y,col,2);mark(x-257+134*frac(t*.7),y,5,col)}
         rect(x-114,y-46,228,92,col+'16',14);
         txt(name,x,y,36,col,700,'center')
       })
     })
   });
   appear(2.75,()=>{
     dashed(()=>{line(338,431,492,516,blue,2.5);line(338,515,492,430,blue,2.5)});
     dashed(()=>{line(720,431,873,516,blue,2.5);line(720,515,873,430,blue,2.5)});
     txt('缺少交叉搭配，无法分清是哪一个因素。',80,677,35,ice,700);
     txt('下一步让同一台机、同一组人分别使用两只托盘。',81,735,25,blue,550)
   })
 }
 function cross(){
   title('做 16 次交叉复验','隔离条件下，2 台机 × 2 个装配组 × 2 只托盘。每种组合在两轮中各独立运行一次。');
   const groups=Q.group(Q.crossed,'tray');
   const keys=['A1 · 甲组','A1 · 乙组','A2 · 甲组','A2 · 乙组'];
   keys.forEach((s,i)=>txt(s,385+i*244,306,24,dim,550,'center'));
   groups.forEach((g,j)=>{
     const y=417+j*159,col=j?coral:cool;
     mono(g.name,82,y-6,46,col,'left',700);txt('托盘',85,y+39,21,dim);
     keys.forEach((s,i)=>{
        const r=g.rows.filter(p=>p.tool+' · '+p.crew===s),x=385+244*i;
        appear(.15+i*.54+j*.35,()=>{
          rect(x-109,y-65,218,130,col+'16',10);
          mono(Q.f(Q.stats(r).average),x,y-17,38,col,'center',700);
          mono(r.map(p=>p.y).join('  /  '),x,y+33,22,dim,'center')
        })
     });
     appear(3.4,()=>{txt('超限',1403,y-28,21,dim,500,'center');mono(g.fail+' / 8',1403,y+19,37,col,'center',700)})
   });
   appear(4.4,()=>txt('更换机台或装配组，异常仍跟随 T2。优先检查托盘接触部位。',80,723,31,ice,650))
 }
 function pads(){
   title('同一只 T2，交替更换接触衬垫','在隔离验证台保持其余条件一致。旧垫和新垫交替出现，每轮 3 片。');
   const current=Math.min(3,Math.floor(u/1.56)),worn=current%2===0;
   const xy=S.tray(397,507,282,t,worn),color=worn?coral:cool;
   path([xy,[657,327],[457,327]],color,2);
   txt(worn?'旧垫':'新垫',454,325,26,color,650,'right');
   mono('T2',397,509,49,ice,'center',700);
   const Y=v=>628-6.4*v;
   txt('每轮新增颗粒均值  /  个 / 片',806,308,21,dim);
   dashed(()=>line(803,Y(20),1498,Y(20),amber,1.7));
   mono('20',788,Y(20),20,amber,'right');
   Q.group(Q.swapped,'block').forEach((g,i)=>{
     const x=874+172*i,v=g.average,q=enter(.15+i*1.56,.77),col=i%2?cool:coral;
     const y=Y(v*q);
     rect(x-53,y,106,628-y,col+'bc',6);
     txt((i%2?'新垫':'旧垫'),x,661,22,col,600,'center');
     layer(q,()=>mono(v.toFixed(0),x,y-29,29,ice,'center',700))
   });
   line(808,628,1494,628,rule,2);
   appear(5.68,()=>txt('旧垫再次出现时，计数随之回升。还需排查顺序效应和残留。',77,736,30,ice,600))
 }
 function escape(){
   title('异常为什么发生，又为什么没拦住？','把发生原因和漏检原因分开查。证据支持到哪一步，报告就写到哪一步。');
   const cols=[coral,blue],head=['发生路径','漏检环节'];
   for(let j=0;j<2;j++){
     const x=78+j*738,col=cols[j];
     appear(.2+j*1.55,()=>{
       chip(head[j],x,319,col);
       txt(j?'旧检查表只记录了托盘号':'高计数跟随旧垫状态',x,405,34,ice,700);
       txt(j?'查表单版本、实际签核与漏检点。':'核对磨损痕迹和颗粒来源。',x,467,25,dim);
       line(x,512,x+643,512,rule,1.5);
       const fields=j?['托盘编号','衬垫履历','状态复核']:['两轮交叉','旧垫复现','物性比对'];
       fields.forEach((name,i)=>{
         const ok=j?i===0:i<2;
         const X=x+i*216;
         txt(name,X,576,23,dim,550);
         const value=j?['T2','未记录','无此项'][i]:['已核对','已观察','待确认'][i];
         txt(value,X,629,26,ok?cool:amber,650)
       })
     })
   }
   appear(4.4,()=>txt('先把衬垫列为优先排查项。颗粒成分与实际脱落机制仍待验证。',78,733,30,amber,650))
 }
 function change(){
   title('CR-04   把改善建议写成可追踪的变更','拟在 T2 增加衬垫履历与使用前复核。先评估风险和试行权限，再按约定口径验证。');
   const names=['范围','风险','过程变更','验证','反馈'];
   names.forEach((s,i)=>{
     const x=182+309*i,y=367,q=enter(.2+.58*i);
     const col=i<3?cool:blue;
     if(i>0)line(x-255,y,x-52,y,rule,2.2);
     layer(.32+.68*q,()=>{
       ellipse(x,y,46,46,'#102035',col,2.8);mono('G'+(i+1),x,y,28,col,'center',700);
       txt(s,x,y+94,26,col,600,'center')
     })
   });
   appear(2.94,()=>{
     rect(76,551,1448,176,'#14263d',14);
     [['记录内容','编号、状态与更换履历'],['验证规则','3 批 × 4 片，逐片 ≤ 20'],['回退条件','任一超限，隔离并复查']].forEach(([a,b],i)=>{
       const x=121+i*478;
       if(i)line(x-41,581,x-41,694,rule,1.6);
       txt(a,x,604,23,dim);txt(b,x,666,27,i===2?coral:ice,600)
     })
   })
 }
 function trend(){
   const bad=n===10,rise=bad?enter(.15,1.53):0,series=bad?Q.relapse():Q.good();
   const s=Q.stats(Q.follow(series)),x=i=>167+i*90,Y=v=>665-11.25*v;
   title(bad?'只改最后一片，结论会变吗？':'三批验证，每片都要核对',bad?'复发情景推演。V12 从 8 变为 28，其余 11 片保持不变。':'新垫试行的模拟读数。每批四片，覆盖两台机和两个装配组。');
   txt('新增颗粒  /  个 / 片',78,296,21,dim);
   [0,1,2].forEach(i=>{
     const center=x(i*4)+135;
     rect(center-170,335,340,330,i%2?'#1e2f4861':'#1637525c',7);
     mono('F0'+(i+1),center,299,22,blue,'center',650)
   });
   [0,10,20,30].forEach(v=>{
     if(v===20)dashed(()=>line(121,Y(v),1204,Y(v),amber,2.4));else line(121,Y(v),1204,Y(v),rule,1.5);
     mono(''+v,103,Y(v),21,v===20?amber:dim,'right')
   });
   const value=i=>i!==11?series[i]:8+20*rise;
   series.forEach((v,i)=>{
     const p=bad?1:enter(.19+i*.305,.54),V=value(i),col=V>20?coral:cool;
     mono(Q.id('V',i),x(i),699,17,dim,'center');
     layer(p,()=>{
       const y=Y(V);
       if(i)line(x(i-1),Y(value(i-1)),x(i-1)+p*90,Y(value(i-1))*(1-p)+p*y,col,3.2);
       dot(x(i),y,col);mono(String(Math.round(V)),x(i),y-33,23,col,'center',700);
       if(i===11&&bad)ellipse(x(i),y,18+5*Math.sin(t*4),18+5*Math.sin(t*4),null,coral,2)
     })
   });
   const X=1263;
   txt('逐片上限',X,349,22,dim);mono('20',X,403,40,amber,'left',700);
   appear(bad?1.82:3.96,()=>{
     txt('平均新增',X,480,22,dim);mono(Q.f(s.average),X,527,42,ice,'left',700);
     txt('超限片数',X,599,22,dim);mono(s.fail+' / 12',X,649,40,bad?coral:cool,'left',700)
   });
   appear(bad?2.46:4.75,()=>txt(bad?'平均值低于上限，V12 仍然超限。暂停变更，重新隔离并复查。':'最高 12 个。满足本次计数条件，下一步核对客户反馈和文件。',77,756,27,bad?coral:cool,650))
 }
 function closing(){
   chip('客户阶段汇报   /   复发情景',77,180,coral);
   txt('把事实和下一步说清楚',74,274,50,ice,750);
   [['已核实','试行记录 V12 新增 28 个，超过约定上限。'],['待排查','核对现场记录、衬垫状态与其他颗粒来源。'],['下一步','建议维持隔离，两小时后同步复查进度。']].forEach(([a,b],i)=>appear(.35+i*1.52,()=>{
     const y=394+121*i;txt(a,79,y,24,i===0?coral:blue,650);
     txt(b,79,y+47,26,ice,550)
   }));
   const x=1192,y=416;
   halo(x,y,380,'#4789c34c');
   S.chuck(x,y+96,293,t,.32);
   S.wafer(x,y-80+12*Math.sin(t*.88),246,.393,t,null,.5+.49*Math.sin(t*1.2));
   appear(5.15,()=>{txt('CR-04   /   退回风险复核',x,742,25,coral,650,'center')})
 }
 const actions=[intro,scan,hold,regroup,tangle,cross,pads,escape,change,trend,trend,closing];
 function draw(ctx,clock){
   c=ctx;S.attach(ctx);t=Math.min(duration,Math.max(0,clock));n=indexAt(t);u=t-shots[n][0];
   c.save();c.setTransform(c.canvas.width/1600,0,0,c.canvas.height/900,0,0);
   frame();const a=n>0&&n!==10?enter(0,.23):1,b=n===11||n===9?1:ease(((shots[n+1]?.[0]||duration)-t)/.23);
   layer(.06+.94*a*b,actions[n]);footer();c.restore()
 }
 return {draw,shots,indexAt,formatTime,duration}
})();
