'use strict';
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)];
const F=Film, A=Sketch, D=DOE;
function save(file,string,type='text/csv'){
 const u=URL.createObjectURL(new Blob(['\ufeff',string],{type:type+';charset=utf-8'})),a=document.createElement('a');
 a.download=file;a.href=u;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)
}
function press(selector,key,v){for(const el of all(selector))el.setAttribute('aria-pressed',el.dataset[key]===String(v))}
$('sources').onclick=()=>$('refs').showModal();
const screenCanvas=$('screen'),filmCtx=screenCanvas.getContext('2d',{alpha:false});
let t=0,playing=false,stamp=0,raf=0,chapter=-1;
function pause(){
 playing=false;cancelAnimationFrame(raf);$('play').textContent=t>=F.duration?'重播':'播放'
}
function seek(s){
 t=A.clamp(s/F.duration)*F.duration;
 F.draw(filmCtx,t);$('clock').textContent=F.formatTime(t);$('scrub').value=t;
 const i=F.indexAt(t);
 if(i!==chapter){
  chapter=i;[...$('chapters').children].forEach((el,j)=>el.setAttribute('aria-current',i===j));
  $('spoken').textContent=F.shots[i][2]
 }
 if(t>=F.duration||!playing)pause()
}
function tick(ms){
 if(!playing)return;
 const elapsed=Math.max(0,(ms-stamp)/1000);
 if(elapsed>=1/40){stamp=ms;seek(t+elapsed*Number($('speed').value))}
 if(playing)raf=requestAnimationFrame(tick)
}
function toggle(){
 if(playing)return pause();
 if(t>=F.duration)seek(0);
 playing=true;stamp=performance.now();$('play').textContent='暂停';raf=requestAnimationFrame(tick)
}
F.shots.forEach(([s,title],i)=>{
 const b=document.createElement('button');
 b.innerHTML='<span class="at">'+F.formatTime(s)+'</span>'+title;
 b.onclick=()=>{seek(s===0?0:s+.45);stamp=performance.now()};
 $('chapters').append(b)
});
$('play').onclick=toggle;screenCanvas.onclick=toggle;
$('scrub').oninput=()=>{stamp=performance.now();seek(Number($('scrub').value))};
screenCanvas.onkeydown=e=>{
 if([' ','ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();if(e.key===' ')toggle();else seek(t+(e.key==='ArrowRight'?5:-5))
 }
};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await $('player').requestFullscreen()};
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'退出':'全屏'});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});


// SVG charts share the same scale for both conditional profiles.
const cyan='#70ead5',orange='#ffb16c',muted='#a7bbd6',white='#e3edff',grid='#344960',purple='#bfadff';
const {fix,signed}=D;
const seg=(x,y,u,v,color=grid,w=1,dash='')=>'<line x1="'+x+'" x2="'+u+'" y1="'+y+'" y2="'+v+'" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
const point=(x,y,r,color,tip='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"><title>'+tip+'</title></circle>';
const textAt=(s,x,y,col=muted,anchor='middle',size=19,klass='')=>'<text x="'+x+'" y="'+y+'" class="'+klass+'" text-anchor="'+anchor+'" dominant-baseline="central" font-size="'+size+'" fill="'+col+'">'+s+'</text>';
const tickFmt=x=>Math.abs(x)<1e-10?'0':Math.abs(x)<.01?x.toExponential(1):Number(x.toPrecision(4)).toString();
const fmtY=v=>v!==null&&Number.isFinite(v)?(Math.abs(v)>0&&Math.abs(v)<.005?tickFmt(v):fix(v)):'?';
function roundUp(v){
 const order=10**Math.floor(Math.log10(v));
 return Math.ceil(v/order*2)*order/2
}
function interaction(el,ms,axis='A',data=null){
 const cells=axis==='A'?[[0,1],[2,3]]:[[0,2],[1,3]];
 const labs=axis==='A'?['10%','20%','固含量']:['20 kW','30 kW','喷涂功率'];
 const ticks=data?5:4;
 const top=data?roundUp(Math.max(1e-6,...data.map(r=>r.y))*1.08/ticks)*ticks:4.4;
 const Y=v=>317-282*v/top;
 const X=j=>j?507:180;
 let g='';
 for(let i=0;i<=ticks;i++){
   let v=data?i*top/ticks:i;
   g+=seg(96,Y(v),607,Y(v))+textAt(tickFmt(v),84,Y(v),muted,'end',18)
 }
 g+=textAt(labs[2],344,357,white,'middle',20,'label');
 for(let j=0;j<2;j++)g+=textAt(labs[j],X(j),357,white,'middle',22);
 const overlap=cells[0].map((k,j)=>ms[cells[1][j]]!=null&&Math.abs(Y(ms[k])-Y(ms[cells[1][j]]))<50);
 for(let i=0;i<2;i++){
   const [a,b]=cells[i],col=i?orange:cyan;
   if(ms[b]!=null)g+=seg(X(0),Y(ms[a]),X(1),Y(ms[b]),col,4,i?'10 7':'');
   for(let j=0;j<2;j++){
     const k=cells[i][j],x=X(j),m=ms[k];
     if(m==null){g+=textAt('?',x+48,Y(ms[a]),orange,'middle',36);continue}
     let y=Y(m),special=!data&&k===3;
     if(data){
       const here=data.filter(r=>r.cell===k);
       here.forEach((r,order)=>{
        const gap=here.length>4?9:13;
        const dx=(order-(here.length-1)/2)*gap;
        g+=point(x+dx+(i?1:-1)*5,Y(r.y),5,col+'ac',r.id+' — '+r.y)
       })
     }
     if(special){
       g+='<path d="M '+x+' '+(y-12)+' l12 12 -12 12 -12 -12Z" fill="#101c2e" stroke="'+col+'" stroke-width="3"/>';
     }else g+=point(x,y,9,col,fmtY(m));
     if(i&&Math.abs(Y(ms[cells[0][j]])-y)<13)g+=point(x,Y(ms[cells[0][j]]),5,cyan);
     const labelX=x+(j?74:-52);
     const labelY=overlap[j]?Math.min(289,Math.max(42,(Y(ms[cells[0][j]])+Y(ms[cells[1][j]]))/2))+(i?17:-17):y;
     const val=data&&ms[k]>=1000?tickFmt(m):fmtY(m);
     g+=textAt(val,labelX,labelY,col,'middle',val.length>5?16:21)
   }
 }
 el.innerHTML=g;
 el.setAttribute('aria-label',labs[2]+'的交互图。'+cells.map((pair,i)=>(axis==='A'?['20 kW','30 kW']:['10%','20%'])[i]+'，'+pair.map(k=>ms[k]===null?'缺测':fmtY(ms[k])+(!data&&k===3?'（假设）':'')).join(' 到 ')).join('。')+'，单位 nm/min。')
}
function metric(name,value,extra=''){
 return '<div class="metric"><span>'+name+'</span><span class="value">'+value+(extra?'<small>'+extra+'</small>':'')+'</span></div>'
}
function updateCase(v){
 const unknown=v===null,d=unknown?null:D.hypothetical(v);
 press('#presets button','val',unknown?'':v);
 $('caseType').className='badge'+(unknown?'':' what');
 $('caseType').textContent=unknown?'公开读数':'假设推演';
 $('whatKind').textContent=unknown?'未报告':'仅假设';
 $('v4').textContent=unknown?'?':fix(v);
 $('assumeVal').textContent=unknown?'未启用':fix(v)+' nm/min';
 $('assume').setAttribute('aria-valuetext',unknown?'未启用，移动滑块开始推演':fix(v)+' nm/min');
 interaction($('whatPlot'),unknown?D.patent:d.m);
 const h=unknown?'待测':signed(d.hi);
 let str=unknown?'30 kW 下缺一个读数，无法从原表确定交互效应。':
   Math.abs(d.A)<1e-9?'两个变化量方向相反，平均后恰好抵消。主效应为零仍然可能有交互作用。':
   Math.abs(d.AB)<1e-9?'两条线平行。0.80 是无交互假设下的推算值，需要独立试验验证。':
   Math.abs(d.hi)<1e-9?'在这一假设下，30 kW 时改变固含量不会改变刻蚀速率。':
   d.hi>0?'在这一假设下，功率升高后固含量对速率的影响反向。':'两档功率下速率都下降，降幅不同，仍存在交互作用。';
 $('whatText').innerHTML='固含量从 10% 升到 20% 时，20 kW 下差值为 <strong>−0.65</strong>，30 kW 下为 <strong class="hot">'+h+'</strong>。'+str;
 $('whatMetrics').innerHTML=[['A','固含量主效应'],['B','喷涂功率主效应'],['AB','交互效应']].map(([k,label])=>metric(k+' · '+label,d?signed(d[k],3):'待测')).join('')
}
$('assume').oninput=e=>updateCase(Number(e.target.value));
$('patentOnly').onclick=()=>{$('assume').value=.8;updateCase(null)};
all('#presets button').forEach(b=>b.onclick=()=>{$('assume').value=b.dataset.val;updateCase(+b.dataset.val)});
updateCase(null);

// A separate trial ledger holds simulated OR manually supplied values.
let rows,seed,kind,axis='A',result=null,dirty=false;
const note=(msg,bad=false)=>{$('msg').textContent=msg;$('msg').classList.toggle('problem',bad)};
const edited=()=>{dirty=true};
function acceptReplace(){
 return !(dirty||$('notes').value.trim())||confirm('替换当前计划、读数和备注？未导出的修改会丢失。')
}
function badge(){
 all('.source').forEach(el=>{el.textContent=kind+' · '+rows.length+' 次';el.classList.toggle('synthetic',kind.startsWith('模拟'))});
}
function setLedger(s,message){
 ({rows,seed,kind}=s);dirty=false;$('notes').value='';
 $('blocks').value=rows.length/4;$('seed').value=seed;
 let list='';
 for(let b=1;b<=rows.length/4;b++){
   list+='<details open><summary>第 '+b+' 天</summary><div class="trial">';
   rows.forEach((r,i)=>{
     if(r.block!==b)return;
     const [a,p]=D.levels[r.cell];
     list+='<label class="'+(p===30?'hot':'')+'"><small>'+r.id+'</small><strong>'+a+'% · '+p+' kW</strong><input inputmode="decimal" aria-label="'+r.id+' 刻蚀速率" placeholder="未测" maxlength="14" data-i="'+i+'" value="'+(r.y??'')+'"></label>'
   });
   list+='</div></details>'
 }
 $('runs').innerHTML=list;note(message);refresh()
}
function loadDemo(){setLedger({rows:D.demo(),kind:'模拟练习',seed:D.seed0},'已载入视频中的模拟数据，与专利表分开计算。')}
$('demo').onclick=()=>{if(acceptReplace())loadDemo()};
function blank(randomise){
 try{
   const n=+$('blocks').value,v=$('seed').value.trim();
   if(!randomise&&!/^\d{1,9}$/.test(v))throw Error('随机种子需为 1 至 9 位整数。');
   const s=randomise?Math.floor(Math.random()*1e9):Number(v);
   const plan=D.plan(n,s);if(!acceptReplace())return;
   setLedger({rows:plan,seed:s,kind:'自主录入'},'计划已生成。每格填写一次独立运行的测量结果。')
 }catch(e){note(e.message,true)}
}
$('make').onclick=()=>blank(false);$('shuffle').onclick=()=>blank(true);
$('runs').oninput=e=>{
 const input=e.target;if(input.dataset.i===undefined)return;
 const r=rows[Number(input.dataset.i)];
 edited();
 if(kind.startsWith('模拟'))kind='模拟改写';
 try{
   r.y=D.measure(input.value);input.removeAttribute('aria-invalid');
   note('数据仅保留在本机当前页面，请及时导出。')
 }catch(err){r.y=null;input.setAttribute('aria-invalid','true');note(err.message,true)}
 refresh()
};
$('download').onclick=()=>{save('DOE-'+kind+'-'+seed+'.csv',D.csv(rows,seed,kind));dirty=false};
$('load').onclick=()=>$('file').click();
$('file').onchange=async()=>{
 const f=$('file').files[0];$('file').value='';if(!f)return;
 try{
   if(f.size>65536)throw Error('请选择本页格式的 CSV 文件，最大 64 KB。');
   const state=D.parse(await f.text());
   if(acceptReplace())setLedger(state,'已按计划编号检查并导入。来源标签仅作提示，需自行核对记录真实性。')
 }catch(e){note('导入未生效。'+e.message,true)}
};
$('notes').oninput=edited;
function refresh(){
 badge();const done=rows.filter(r=>r.y!=null).length;
 const bad=document.querySelector('#runs [aria-invalid=true]');
 $('progress').textContent='种子 '+seed+'　/　'+rows.length/4+' 个区组　/　已填 '+done+' / '+rows.length;
 $('track').firstElementChild.style.width=done/rows.length*100+'%';
 $('download').disabled=!!bad;
 if(bad)note('请修正标红字段，允许 0 至 10000，最多六位小数。',true);
 const ok=!bad&&done===rows.length;
 $('complete').hidden=!ok;$('gapNotice').hidden=ok;
 $('export').disabled=$('print').disabled=!ok;
 result=ok?D.analyse(rows):null;
 if(!ok)$('gapNotice').innerHTML='<h2>暂不计算效应</h2><p class="mt">还有 '+(rows.length-done)+' 条空白或无效读数。为保持区组完整，请补齐数据或载入模拟练习。</p><a href="#plan">返回运行记录 →</a>';
 if(ok)updateAnalysis()
}

// Intervals, diagnostics and reproducible reports.
const effects=[['A','固含量'],['B','喷涂功率'],['AB','交互效应'],['lo','20 kW 下的固含量效应'],['hi','30 kW 下的固含量效应'],['lowB','10% 下的功率效应'],['highB','20% 下的功率效应']];
function value(v){
 return v!==0&&Math.abs(v)<.0005&&Math.abs(v)>1e-11?(v>0?'+':'')+v.toExponential(2):signed(v,3)
}
function rangeFor(k){
 const range=result.ci(k);
 return range?'['+range.map(value).join(', ')+']':'无法估计区间'
}
function forest(d){
 const extent=roundUp(Math.max(.000001,...['A','B','AB'].flatMap(k=>(d.ci(k)||[d[k]]).map(Math.abs)))*1.14);
 let g='';const X=x=>293+201*x/extent;
 for(const j of [-1,0,1]){
   const v=j*extent;
   g+=seg(X(v),12,X(v),163,j?grid:muted,j?1:1.6);
   g+=textAt(tickFmt(v),X(v),188,muted,'middle',17)
 }
 ['A','B','AB'].forEach((k,i)=>{
   const y=34+52*i,col=[cyan,orange,purple][i],r=d.ci(k);
   g+=textAt(k,12,y,col,'start',21)+seg(79,y,497,y,grid,1);
   if(r){
     const [a,b]=r.map(X);
     g+=seg(a,y,b,y,col,4)+seg(a,y-10,a,y+10,col,2.7)+seg(b,y-10,b,y+10,col,2.7)
   }
   g+=point(X(d[k]),y,6,col,value(d[k])+' '+rangeFor(k))
 });
 $('effectsPlot').innerHTML=g
}
function residuals(d){
 const extent=d.sd<=1e-11?1:roundUp(Math.max(...d.residuals.map(Math.abs))*1.16);
 const n=rows.length,X=i=>115+i*(489/(n-1)),Y=v=>104-v/extent*79;
 let g='';
 for(const j of [-1,0,1]){
   const v=j*extent;g+=seg(104,Y(v),622,Y(v),j?grid:muted,1.6)+textAt(tickFmt(v),95,Y(v),muted,'end',16)
 }
 rows.forEach((r,i)=>{
   if(i&&i%4===0)g+=seg(X(i-.5),18,X(i-.5),196,grid,1.6,'5 5');
   if(i%4===0)g+=textAt('D'+r.block,X(i+1.5),219,muted,'middle',18);
   g+=point(X(i),Y(d.sd<=1e-11?0:d.residuals[i]),6,D.levels[r.cell][1]===20?cyan:orange,r.id+'  '+value(d.residuals[i]))
 });
 $('resPlot').innerHTML=g;
 $('diag').textContent='D 表示试验日，虚线分隔相邻区组。残差标准差 '+(d.sd<1e-11?'≈ 0':tickFmt(d.sd))+' nm/min，自由度 '+d.df+'。结合实际运行顺序检查漂移、离群点和记录错误。'
}
function observation(d){
 const solid=axis==='A',lo=solid?d.lo:d.lowB,hi=solid?d.hi:d.highB;
 const names=solid?['20 kW','30 kW']:['10%','20%'];
 let phrase=Math.abs(hi-lo)<1e-10?'两个差值相同。':Math.abs(lo)<1e-10||Math.abs(hi)<1e-10?'其中一个条件下的差值为零。':lo*hi<0?'两个差值方向相反，分别报告更有意义。':'两个差值方向相同，大小不同。';
 return (solid?'将固含量从 10% 调至 20%':'将功率从 20 调至 30 kW')+'，'+names[0]+' 下均值变化 '+value(lo)+'，'+names[1]+' 下变化 '+value(hi)+' nm/min。'+phrase
}
function updateAnalysis(){
 const d=result;if(!d)return;
 const a=axis==='A';
 press('[data-axis]','axis',axis);
 $('eLegend').innerHTML=(a?'<span>20 kW</span><span>30 kW</span>':'<span>10%</span><span>20%</span>')+'<small>刻蚀速率，单位 nm/min</small>';
 interaction($('meanPlot'),d.m,axis,rows);
 $('caseText').textContent=observation(d);
 const keys=[0,1,2,...(a?[3,4]:[5,6])];
 $('estimates').innerHTML=keys.map(i=>{const [k,s]=effects[i];return metric((i<3?k+' · ':'')+s,value(d[k]),rangeFor(k))}).join('');
 $('uncertainty').textContent=d.half===null?'残差方差为零或接近零。请检查数据精度和重复方式，暂不报告置信区间。':'区间基于完整区组加性模型，仅适合比较当前设计中的响应。不能据此单独决定工艺放行。';
 forest(d);residuals(d)
}
all('[data-axis]').forEach(b=>b.onclick=()=>{axis=b.dataset.axis;updateAnalysis()});
function report(){
 const d=result;
 const lines=['# Process DOE · 氧化钇涂层双因素试验简报','',
   '**来源为'+kind+'。** '+(kind.startsWith('模拟')?'本报告使用教学模拟数据，不代表专利实测或生产结论。':'数据由使用者提供，须核实来源与实际运行记录。'),'',
   '## 设计与口径','',
   'A 为固含量（10% 与 20%），B 为喷涂功率（20 与 30 kW）。响应为刻蚀速率，单位 nm/min。每个试验日独立运行四个组合各一次。',
   '计划共 '+d.n+' 个区组、'+rows.length+' 次运行，组内随机种子为 '+seed+'。下表按计划顺序排列。','',
   '|编号|试验日|次序|固含量|功率 (kW)|速率 (nm/min)|残差|','|---|---:|---:|---:|---:|---:|---:|',
   ...rows.map((r,i)=>'|'+[r.id,r.block,r.order,D.levels[r.cell][0]+'%',D.levels[r.cell][1],r.y,signed(d.residuals[i],6)].join('|')+'|'),'',
   '## 组合均值','',
   '|固含量|功率 (kW)|速率 (nm/min)|','|---:|---:|---:|',...D.levels.map(([a,b],i)=>'|'+a+'%|'+b+'|'+fix(d.m[i],6)+'|'),'',
   '## 效应估计','',
   '|效应|估计值 (nm/min)|逐项 95% 置信区间|','|---|---:|---:|',
   ...effects.map(([k,label],i)=>'|'+(i<3?k+' · ':'')+label+'|'+value(d[k])+'|'+rangeFor(k)+'|'),'',
   observation(d),'',
   '先在 20、30 kW 下分别求固含量从低到高的差 d₁、d₂。A = (d₁ + d₂)/2，AB = (d₂ − d₁)/2。差中差为 '+value(d.did)+' nm/min，等于 2 × AB。','',
   '模型包含组合与区组的加性效应。残差自由度 '+d.df+'，残差标准差 '+fix(d.sd,7)+' nm/min。'+(d.half===null?'残差方差近零，已隐藏置信区间。':'区间按 t 分布逐项计算，未做多重比较校正。'),
   '独立、近似正态且同方差的误差及区组可加性是推断前提。单个区组内每格一次，组别与处理的交互无法单独估计。','',
   '## 后续验证','',
   '预先约定验收指标与最小有意义差异，核对测量能力、运行顺序和独立性。固定基体、气体条件和测量方法，用新批次独立验证四种组合，复核完整性等其他指标。','',
   '## 记录','',
   ...($('notes').value.trim()||'尚未填写。').split(/\r?\n/).map(s=>'    '+s),'',
   '## 参考资料','',
   '仅借用[专利实施例](https://patents.google.com/patent/CN117626159A/zh)中的因素水平。报告没有把缺失组合的假设值作为测量。方法参考 [NIST 两水平设计](https://www.itl.nist.gov/div898/handbook/pri/section3/pri3331.htm)和[随机区组](https://www.itl.nist.gov/div898/handbook/pri/section3/pri332.htm)。'];
 return lines.join('\n')
}
$('export').onclick=()=>{if(result){save('DOE-'+kind+'-'+seed+'.md',report(),'text/markdown');dirty=false}};
$('print').onclick=()=>{if(result)window.print()};
window.addEventListener('beforeprint',()=>{
 if(!result)return;
 $('printed').textContent=kind+' · '+rows.length+' 次运行 · 种子 '+seed+' · '+(kind.startsWith('模拟')?'教学数据，未进行产线试验。':'自主提供数据，需核验来源与运行记录。');
 $('printedNote').textContent=$('notes').value
});
function navigate(){
 const id=['film','gap','plan','effects'].find(k=>location.hash==='#'+k)||'film';
 all('main>section').forEach(s=>s.hidden=s.id!==id);
 all('nav a').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(id!=='film')pause();
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',navigate);
loadDemo();seek(0);navigate();
