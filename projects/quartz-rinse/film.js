/* All shots share a deterministic clock. The tank, ring, spray and ions are original
   explanatory illustrations. Position and particle count do not encode measurements. */
const QuartzFilm = (() => {
  const shots = [
    [0,'石英件清洗'], [6,'预冲洗与吹干'], [15,'螯合浸泡'], [24,'溢流漂洗'],
    [32,'残留对比'], [41,'两种衡量指标'], [51,'工艺验证']
  ];
  const duration = 60, TAU = Math.PI*2, pi=Math.PI;
  let c,t,u,p,sc;
  const ice='#eaf8ff', dim='#9db7cc', teal='#64efda', blue='#74c7ff', gold='#ffb569';
  const clamp=x=>Math.max(0,Math.min(1,x)), mod=x=>x-Math.floor(x);
  const ease=x=>clamp(x)**2*(3-2*clamp(x));
  const rnd=i=>mod(Math.sin(i*127.1+31.7)*43758.5453);
  const text=(s,x,y,size=24,col=ice,weight=500,align='left',font='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif')=>{
    c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y);
  };
  function num(s,x,y,size=22,col=dim,align='left',w=500){text(s,x,y,size,col,w,align,'Consolas,"Courier New",monospace')}
  function line(x1,y1,x2,y2,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
  function rect(x,y,w,h,col,r=0){c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}}
  function circle(x,y,r,col){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()}
  function oval(x,y,w,h,col,lw=1,a=0,b=TAU){c.beginPath();c.ellipse(x,y,w,h,0,a,b);c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
  function grad(x1,y1,x2,y2,stops){let g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach(([x,col])=>g.addColorStop(x,col));return g}
  function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#0b375a00');circle(x,y,r,g)}
  function layer(a,draw){if(a<=0)return;c.save();c.globalAlpha*=clamp(a);draw();c.restore()}
  function logo(x,y){c.save();c.translate(x,y);c.rotate(-.37);oval(0,2,24,10,teal,3);oval(0,-4,24,10,'#abdaff',2);circle(16,-11,4,gold);c.restore()}
  function back(){
    rect(0,0,1600,900,grad(0,0,1490,820,[[0,'#081520'],[.65,'#092033'],[1,'#071928']]));
    glow(1090,435,710,sc<4?'#10658c8f':'#0f536650');
    c.save();c.globalAlpha=.36;
    for(let i=32;i<1600;i+=48)line(i,104,i,788,'#558da42a');
    for(let j=116;j<802;j+=48)line(48,j,1552,j,'#558da42a');
    c.restore();
    logo(96,64);text('石英件清洗',140,64,26,ice,700);
    line(300,51,300,76,'#446175',2);text(sc<4?'工艺原理':'数据与验证',327,65,22,dim);
    num('CN 115069636 A',1528,64,22,dim,'right');
    line(72,110,1528,110,'#3c5b6c',1);
  }
  function footer(){
    line(72,790,1528,790,'#365469');
    line(72,790,72+1456*t/duration,790,teal,3);
    shots.forEach(([start],idx)=>circle(72+1456*start/duration,790,4,t>=start?teal:'#5d8497'));
    num('0'+(sc+1)+' / 07',73,843,23,teal);
    text(sc<4?'原理示意。零件外形、颗粒数量和动画时长不代表实测。':sc<6?'数据来自 CN115069636A 说明书第 3 页表格 [0032]，去除率由表中数据计算。':'验证方案为个人设计，未开展产线试验。',211,842,21,dim);
    const sec=Math.floor(t);num((sec>=60?'01':'00')+':'+String(sec%60).padStart(2,'0')+' / 01:00',1528,843,22,dim,'right')
  }
  // Extruded annulus with an open centre, front and rear walls and a refracted lower edge.
  function ring(x,y,r,k,h,inside=.59){
    c.save();c.translate(x,y);const a=r*inside;
    const g=grad(-r,0,r,0,[[0,'#a9eaffcc'],[.035,'#3b99c288'],[.13,'#57b7e03d'],[.18,'#bff6ff99'],[.25,'#3e8fbf60'],[.46,'#70d3ea27'],[.63,'#3c9abd35'],[.78,'#77d2f075'],[.86,'#caf7ffbd'],[.92,'#5099c259'],[.98,'#a9deff9a'],[1,'#f7ffffd7']]);
    function wall(R,start,stop,fill){
      c.beginPath();c.ellipse(0,0,R,R*k,0,start,stop);
      c.ellipse(0,h,R,R*k,0,stop,start,true);c.closePath();c.fillStyle=fill;c.fill();
      c.lineWidth=1.8;c.strokeStyle='#99e8ffcd';c.stroke();
    }
    function face(d,fill){c.beginPath();c.ellipse(0,d,r,r*k,0,0,TAU);c.ellipse(0,d,a,a*k,0,0,TAU);c.fillStyle=fill;c.fill('evenodd')}
    wall(r,pi,TAU,'#6ed9ff2d');face(h,'#61b8d921');wall(a,pi,TAU,g);
    oval(0,h,a,a*k,'#78daf8ce',2);
    wall(a,0,pi,'#85ddff24');wall(r,0,pi,g);
    for(let i=0;i<=3;i++){
      oval(0,h-4-i*2,r-i*.6,(r-i*.6)*k,'#a6f1ff64',.85,0,pi);
      oval(0,5+i*1.5,r,(r)*k,'#b5efff63',1,0,pi);
    }
    face(0,grad(-r,-r*k,r,r*k,[[0,'#ebfdffb5'],[.25,'#69c6e56e'],[.47,'#86dff365'],[.61,'#defaff96'],[.77,'#69ccf278'],[1,'#c1f7ffb9']]));
    c.save();c.beginPath();c.ellipse(0,0,r,r*k,0,0,TAU);c.ellipse(0,0,a,a*k,0,0,TAU);c.clip('evenodd');
    for(let i=0;i<4;i++){
      let X=-r*1.14+i*r*.63+Math.sin(t*.62)*r*.22;
      c.save();c.translate(X,0);c.rotate(.57);
      rect(-50,-r,100,2*r,grad(-50,0,50,0,[[0,'#e6ffff00'],[.46,'#ecffff33'],[.5,'#ffffff68'],[.55,'#efffff32'],[1,'#ffffff00']]));
      c.restore();
    }
    c.restore();
    for(let R of [a,r]){
      oval(0,0,R,R*k,'#d7f9ff',2.4);
      oval(0,2,R+(R===r?-5:5),(R+(R===r?-5:5))*k,'#c4f3fea8',1.8);
      for(let A of [.22,1.6,3.55,5.02]){
        let st=A+.18*Math.sin(t*.65);oval(0,0,R,R*k,'#faffff',3.7,st,st+.31);
      }
    }
    for(let side of [-1,1]){line(side*r,0,side*r,h,'#d4faff',2);line(side*a,0,side*a,h,'#bdeeff96',1.3)}
    c.restore()
  }
  function ion(x,y,r,bound=0){
    if(r<.1)return;
    circle(x,y,r*1.65,'#ffad3822');circle(x,y,r,'#f18d39');circle(x-r*.12,y-r*.18,r*.79,gold);circle(x-r*.25,y-r*.4,r*.26,'#fff5c6');
    if(bound>0)layer(bound,()=>{
      const a=t*1.4+x*.002;
      oval(x,y,2*r,2*r,teal,Math.max(1.7,r*.38),a,a+5.1);
      for(const b of [a,a+5.1])circle(x+Math.cos(b)*2*r,y+Math.sin(b)*2*r,r*.47,'#abfff1')
    })
  }
  function coat(x,y,r,k,mode){
    for(let i=0;i<45;i++){
      const a=i*2.4+.14*Math.sin(t*.27),rad=r*(.64+.31*rnd(i+8));
      let X=x+Math.cos(a)*rad,Y=y+Math.sin(a)*rad*k;
      let R=r*(.011+.010*rnd(i+41)), alpha=1,bound=0;
      if(mode>=1&&i%3!==0){
        if(mode>1)continue;
        let f=clamp((u-.65-rnd(i+6)*3.3)/1.1);
        X+=Math.cos(a)*100*f;Y+=f*f*150+Math.sin(a)*36*f;alpha=1-f*f;
      }
      if(mode===2){
        let z=clamp((u-1.2-rnd(i+27)*3.7)/3.5);
        bound=ease(z*4);X+=Math.sin(1.7*z*pi+i)*z*62;Y-=ease(z)*Math.max(12,Y-315-rnd(i)*68);
      }
      if(mode===3){
        let v=ease((u-rnd(i)*2.1)/4.5),sign=X>x?1:-1;
        X=X*(1-v)+(x+sign*374)*v;Y=331+rnd(i)*108-v*124+Math.sin(t*2+i)*6;
        bound=1;alpha=1-ease((v-.85)/.15);
      }
      layer(alpha,()=>ion(X,Y,R,bound))
    }
  }
  function nozzle(x,y,s,dry){
    c.save();c.translate(x,y);c.scale(s,s);
    let g=grad(-27,0,27,0,[[0,'#183448'],[.16,'#7096a8'],[.36,'#d4edf2'],[.54,'#7194a8'],[.88,'#31566d'],[1,'#a6cede']]);
    rect(-14,-52,28,47,g);rect(-26,-30,52,23,g,3);rect(-17,-8,34,12,g,2);
    line(-18,3,18,3,dry?'#afeef1':blue,3);c.restore()
  }
  function jets(x,y,phase){
    const dry=phase>5.35;
    let f=ease((phase-.2)/.7)*(1-ease((phase-4.6)/.75))+ease((phase-5.36)/.55)*(1-ease((phase-8)/.7));
    const sx=x+Math.sin(phase*1.4)*19;
    for(let dx of [-233,0,233]){
      let ny=220, end=y+(dx===0?84:6);
      layer(f,()=>{
        c.beginPath();c.moveTo(sx+dx-13,ny);c.lineTo(sx+dx-92,end);c.lineTo(sx+dx+92,end);c.lineTo(sx+dx+13,ny);c.closePath();
        c.fillStyle=grad(0,ny,0,end,[[0,dry?'#c3e6ff31':'#8ceaff72'],[1,'#72ceff00']]);c.fill();
        for(let j=0;j<65;j++){
          let z=mod(t*(dry?2.7:1.8)+rnd(j)),v=(rnd(259+j)-.5)*165;
          let a=sx+dx+v*(.14+.86*z),b=ny+(end-ny)*z;
          line(a,b,a+v*.048,b+Math.min(end-b,dry?28:9),dry?'#caf0fe65':'#a2eeffad',dry?1:1.7)
        }
        if(!dry)for(let j=0;j<45;j++){
          let v=mod(t*1.95+rnd(j+73)),s=rnd(j+34)-.5;
          circle(sx+dx+s*(120+90*v),end-116*v*(1-v)+rnd(j)*9,1.9*(1-v),'#bbfdffdb')
        }
      });
      nozzle(sx+dx,ny,1,dry);
    }
    rect(sx-285,159,570,18,grad(0,159,0,177,[[0,'#96bbce'],[.48,'#547587'],[1,'#234052']]),5)
  }
  function tank(x,y,overflow){
    const L=x-345,R=x+345,base=694;
    let H=overflow?256:281;
    function wave(){for(let i=0;i<=690;i+=3)c.lineTo(L+i,H+Math.sin(i*.052-t*2.6)*2+Math.cos(i*.032+t*1.8)*2)}
    rect(L,253,R-L,base-253,'#447c9418');
    c.beginPath();c.moveTo(L,H);wave();c.lineTo(R,base);c.lineTo(L,base);c.closePath();
    c.fillStyle=grad(0,H,0,base,[[0,overflow?'#36b9ff50':'#1bbfab47'],[1,'#18516f66']]);c.fill();
    for(let j=0;j<57;j++){
      let v=mod(t*(.08+rnd(j+5)*.11)+rnd(j));
      let X=L+14+rnd(j+101)*652+8*Math.sin(t+j),Y=base-10-v*(base-H-22);
      if(!overflow&&j%3===0)oval(X,Y,6,6,'#77f5d888',2,t+j,t+j+4.8);
      else circle(X,Y,1.2+1.9*rnd(j+7),'#85d6ee80')
    }
    if(overflow){
      rect(x-41,base-4,82,31,'#396477');rect(x-27,base-5,54,32,'#56c9f9');
      for(let j=0;j<60;j++){
        let f=mod(.42*t+rnd(j+42)),s=j%2?1:-1;
        let b=base-13-f*(base-H-27),a=x+s*(f*f*302+rnd(j)*28);
        line(a,b,a+s*(f*14+1),b-12,'#73ccff63',2)
      }
    }
    ring(x,y,258,.33,41);coat(x,y,258,.33,overflow?3:2);
    rect(L,H+8,R-L,base-H-8,'#36bada0b');
    c.beginPath();c.moveTo(L,H);wave();c.lineWidth=3;c.strokeStyle=overflow?'#91deff':'#78f2de';c.stroke();
    for(let s of [-1,1]){
      let X=x+345*s;
      line(X,249,X,base,'#80b3c687',12);line(X,249,X,base,'#ccefff',2);
      if(overflow){
        c.beginPath();c.moveTo(X-15*s,H);c.bezierCurveTo(X+38*s,H-24,X+41*s,H+41,X+47*s,H+190);c.strokeStyle='#57c9ff7a';c.lineWidth=12;c.stroke();
        for(let j=0;j<65;j++){
          let f=mod(t*.97+rnd(j)),a=X+s*(f*(87-f*43)+12)+rnd(j+9)*13,b=H-8+f*f*280;
          layer(1-f,()=>circle(a,b,1+2.5*rnd(j+23),'#9eefff'))
        }
      }
    }
    line(L-6,base,R+6,base,'#93c4d6ab',10);line(L-7,base-4,R+7,base-4,'#d5f7ff',2)
  }

  function copy(k,head,sub,lines,note,foot){
    num(k,76,211,25,teal);
    text(head,72,309,66,ice,700);text(sub,73,395,39,teal,700);
    for (let i=0;i<lines.length;i++)text(lines[i],76,494+i*48,29,'#c5d9e6');
    if(note){
      line(76,647,76,716,teal,4);text(note,99,662,26,ice,700);
      text(foot,99,706,23,dim);
    }
  }
  function label(s,x,y,col=gold){circle(x,y,5,col);text(s,x+19,y,23,'#cfe4ee')}
  function opening(){
    let x=1117,y=439+11*Math.sin(.85*t),r=337-3.0*t;
    glow(x,y,480,'#1a86ad4f');
    for(let j=0;j<3;j++)oval(x,630+j*15,306+j*25,88+j*9,'#6aadce34',1.5);
    ring(x,y,r,.37,64);
    coat(x,y,r,.37,0);
    line(1286,y-73,1360,234,gold,1.7);line(1360,234,1500,234,gold,1.7);
    circle(1286,y-73,5,gold);text('金属残留',1428,205,23,gold,700,'center');
    line(1072,y+151,989,695,teal,1.6);line(989,695,833,695,teal,1.6);
    circle(1072,y+151,4,teal);text('石英环示意',910,723,22,teal,500,'center');
    num('QUARTZ   /   PROCESS STUDY',77,215,25,teal);
    text('半导体石英件',70,322,83,ice,700);
    text('如何去除金属残留？',71,425,67,teal,700);
    line(77,523,641,523,'#416775',1.2);
    text('从清洗原理到专利数据',76,584,34,'#c8e0ea',600);
    text('4 个专利实施例，15 种金属元素',77,649,27,dim);
  }
  function rinse(){
    const dry=u>=5.35;
    copy('01   /   RINSE',dry?'氮气吹干':'去离子水预冲洗',dry?'带走表面水分':'先去除表面杂质',
        dry?['专利在浸泡前设置吹干步骤。','下一步针对仍附着的金属离子。']:['水流带走部分松散杂质。','表面仍可能有微量金属残留。'],
        '四个实施例的共同前处理','专利记录的预冲洗时间为 30 分钟。');
    const x=1114,y=490;
    ring(x,y,310,.345,48);coat(x,y,310,.345,1);
    layer(1-ease((u-5.4)/2.8),()=>{
      for(let i=0;i<55;i++){let a=i*2.403,r=(.63+.33*rnd(i))*310;let xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.345;
      layer(ease(u-rnd(i)*1.7),()=>oval(xx,yy,4+6*rnd(i+41),3,'#ccfaff98',1.4))}
    });
    jets(x,y,u);label('金属残留示意',1010,717)
  }
  function bind(){
    copy('02   /   CHELATION','螯合浸泡','让金属离子进入溶液',
      ['螯合剂与金属离子结合。','形成的络合物可随液体移走。']);
    const a=ease((u-1.4)/2.1);
    ion(119,681,14);text('金属离子',148,681,23,ice);
    text('+',274,681,30,dim);
    oval(333,681,23,23,teal,4,.4,5.45);text('螯合剂',368,681,23,ice);
    line(466,681,512,681,dim,2);line(501,671,512,681,dim,2);line(501,691,512,681,dim,2);
    ion(562,681,12,a);text('络合物',602,681,23,ice);
    tank(1120,480,false);label('螯合剂',967,204,teal);label('金属离子',1162,204)
  }
  function overflow(){
    copy('03   /   OVERFLOW','溢流漂洗','带走残余络合物',
      ['去离子水持续补入，槽液溢出。','清洗效果还需要检测数据确认。'],
      '四个实施例的共同后处理','专利记录的溢流时间为 3 小时。');
    tank(1120,478,true);text('溢流方向',1120,186,24,blue,600,'center');
    for(let s of [-1,1]){
      let X=1120+s*275;
      line(1120+s*90,185,X,185,blue,2);line(X,185,X-s*13,175,blue,2);line(X,185,X-s*13,195,blue,2)
    }
    text('去离子水补入',1120,754,21,blue,600,'center')
  }
  function plot(){
    num('04   /   60 PAIRED VALUES',75,182,24,teal);
    text('每种方案，哪项残留最高？',72,263,56,ice,700);
    text('比较每个实施例中 15 种元素清洗后的最高浓度，单位为 ppb。',76,337,27,dim);
    const g=[1,2,3,4].map(id=>QuartzData.summarize(id).peak);
    const top=Math.max(...g.map(d=>d.after));
    for(let i=0;i<4;i++){
      const y=431+71*i,d=g[i],col=i===1?teal:'#80bde3';
      text('实施例 '+(i+1),77,y,27,i===1?teal:ice,600);
      num(d.el,286,y,26,col,'right',700);
      rect(321,y-11,890,22,'#173951',7);
      let width=890*d.after/top*ease((u-.3-i*.11)/1.12);
      if(width>1)rect(321,y-11,width,22,col,7);
      num(d.after.toFixed(3)+' ppb',1265,y,29,col,'left',700);
    }
    layer(ease((u-1.9)/.6),()=>text('比较各组的最高残留浓度，实施例 2 最低，为 0.011 ppb。',76,723,30,teal,700))
  }
  function two(){
    const {peak,low}=QuartzData.summarize(2);
    num('05   /   CASE 02',75,183,24,teal);
    text('残留最高，去除率也最低吗？',71,262,54,ice,700);
    text('实施例 2 的检测结果',76,337,28,dim);
    line(786,396,786,611,'#3e6476',1.3);
    [peak,low].forEach((d,i)=>{
      let x=i?850:76,col=i?gold:teal;
      layer(ease((u-.12-.77*i)/.48),()=>{
        text(i?'去除率最低的元素':'清洗后浓度最高的元素',x,417,28,ice,600);
        text(i?'镉 Cd':'镍 Ni',x,501,47,col,700);
        num(i?d.removal.toFixed(3)+'%':d.after.toFixed(3)+' ppb',x+170,505,51,col,'left',700);
        text('清洗前 '+d.before.toFixed(3)+' ppb，清洗后 '+d.after.toFixed(3)+' ppb',x,584,25,'#bed5e2');
      });
    });
    line(76,642,1520,642,'#355767');
    text('去除率 =（清洗前浓度 − 清洗后浓度）÷ 清洗前浓度 × 100%',76,699,28,dim,500);
    text('起点不同，排名也会变。',1514,699,27,teal,700,'right')
  }
  function closing(){
    num('06   /   NEXT TEST',75,183,24,teal);
    text('浸泡更久，就一定更干净吗？',71,260,54,ice,700);
    text('对比实施例 1 和 2，配方与时长同时变化。',75,335,29,dim);
    const xs=[76,353,681,1030];
    ['实施例','配方类型','浸泡时长','清洗后最高浓度'].forEach((s,i)=>text(s,xs[i],423,24,dim));
    [1,2].forEach((id,i)=>{
      let y=493+73*i;line(76,y-39,1518,y-39,'#365568');
      ['0'+id,i?'双组分':'单组分',QuartzData.cases[i].minutes+' 分钟',QuartzData.summarize(id).peak.after.toFixed(3)+' ppb'].forEach((s,k)=>text(s,xs[k],y,32,k===1||k===2?gold:ice,600))
    });
    layer(ease((u-.95)/.55),()=>{
      rect(76,651,5,82,teal);text('现有数据无法分离浸泡时长的作用。',104,667,31,teal,700);
      text('下一步可固定配方，比较不同时长，并安排独立重复。',104,721,27,'#c4daea')
    })
  }
  function indexAt(s){return shots.reduce((v,h,i)=>s>=h[0]?i:v,0)}
  function draw(ctx,seconds){
    c=ctx;t=Math.max(0,Math.min(seconds,duration));sc=indexAt(t);u=t-shots[sc][0];
    const end=sc+1<shots.length?shots[sc+1][0]:duration;p=u/(end-shots[sc][0]);
    c.save();c.setTransform(c.canvas.width/1600,0,0,c.canvas.height/900,0,0);
    back();const a=sc===0?1:ease(u/.28),b=sc===6?1:ease((end-t)/.3);
    layer(.065+.935*a*b,()=>{c.translate(0,(1-a)*16);[opening,rinse,bind,overflow,plot,two,closing][sc]()});
    footer();c.restore()
  }
  return {draw,shots,duration,indexAt};
})();
