'use strict';
const $=id=>document.getElementById(id);
const D=QuartzData,F=QuartzFilm,canvas=$('screen'),ctx=canvas.getContext('2d',{alpha:false});
let current=0,playing=false,prevStamp=0,raf=0,scene=-1;
const desc=[
 '用一个石英环说明清洗原理，再回到公开专利中的 60 对读数。',
 '先用去离子水冲去部分杂质，再用氮气吹干。肉眼看起来干净，仍可能有微量金属残留。',
 '图中橙色圆点代表金属离子，青色弧线代表螯合剂。两者结合后形成可随液体移走的络合物。',
 '补入去离子水，槽液从边缘溢出。漂洗后要靠检测确认残留水平。',
 '比较每个实施例中最高的清洗后浓度，实施例 2 的最高值为 0.011 ppb。',
 '实施例 2 中，镍的清洗后浓度最高，镉的去除率最低。计算去除率时还要看每种元素的初始浓度。',
 '实施例 1 和 2 同时改变了配方和时长。要单独判断时长的作用，需补充对照。'
];
const timeLabel=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
F.shots.forEach(([s,title],i)=>{
 const b=document.createElement('button');b.innerHTML='<span class="at">'+timeLabel(s)+'</span>'+title;
 b.onclick=()=>{seek(i?s+.5:0);prevStamp=performance.now()};$('chapters').append(b)
});
function seek(s){
 current=Math.min(F.duration,Math.max(0,s));F.draw(ctx,current);
 $('clock').textContent=timeLabel(current);$('scrub').value=current;
 const i=F.indexAt(current);
 if(i!==scene){scene=i;Array.from($('chapters').children).forEach((b,j)=>b.setAttribute('aria-current',j===i));$('spoken').textContent=desc[i];}
 if(current===F.duration||(!playing&&$('play').textContent==='重播'))pause();
}
function frame(ms){
 if(!playing)return;
 const elapsed=Math.max(0,(ms-prevStamp)/1000);
 if(elapsed>=1/48){prevStamp=ms;seek(current+elapsed*Number($('speed').value))}
 if(playing)raf=requestAnimationFrame(frame)
}
function pause(){
 playing=false;cancelAnimationFrame(raf);$('play').textContent=current>=F.duration?'重播':'播放';$('play').setAttribute('aria-label',$('play').textContent+'动画')
}
function toggle(){
 if(playing)return pause();
 if(current>=F.duration)seek(0);
 playing=true;prevStamp=performance.now();$('play').textContent='暂停';$('play').setAttribute('aria-label','暂停动画');raf=requestAnimationFrame(frame);
}
$('play').onclick=toggle;canvas.onclick=toggle;
$('scrub').oninput=()=>{prevStamp=performance.now();seek(Number($('scrub').value))};
canvas.onkeydown=e=>{
 if([' ','ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();if(e.key===' ')toggle();else seek(current+(e.key==='ArrowRight'?5:-5))
 }
};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await $('player').requestFullscreen()};
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'退出':'全屏'});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function route(){
 const k=['data','test'].includes(location.hash.slice(1))?location.hash.slice(1):'film';
 if(k!=='film')pause();
 for(const s of document.querySelectorAll('main>section'))s.hidden=s.id!==k;
 for(const a of document.querySelectorAll('nav a'))if(a.hash==='#'+k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 window.scrollTo(0,0)
}
addEventListener('hashchange',route);seek(0);route();

function save(file,source,type='text/csv'){
 const url=URL.createObjectURL(new Blob(['\ufeff',source],{type:type+';charset=utf-8'}));const a=document.createElement('a');
 a.href=url;a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
$('download').onclick=()=>save('CN115069636A-60对检测值.csv',D.csv());
const names='锂 钠 镁 铝 钾 钙 铬 锰 铁 钴 镍 铜 锌 镉 钡'.split(' ');
let selected=D.rows.find(r=>r.id===2&&r.el==='Ni'),mode='after';
const fixed=x=>x.toFixed(3);
function detail(){
 const d=selected, others=D.rows.filter(x=>x.el===d.el),max=Math.max(...others.map(x=>x.after));
 const summary=D.summarize(d.id);
 $('focus').innerHTML='<p class="kicker">CASE 0'+d.id+' &nbsp; / &nbsp; '+D.cases[d.id-1].minutes+' min</p>'+
 '<h2>'+names[D.elements.indexOf(d.el)]+' '+d.el+'　实施例 '+d.id+'</h2>'+
 '<div class="metric">'+fixed(d.before)+' → '+fixed(d.after)+' <small>ppb</small></div>'+
 '<div class="delta">去除率 '+fixed(d.removal)+'%</div>'+
 '<div class="tiny">（'+fixed(d.before)+' − '+fixed(d.after)+'）÷ '+fixed(d.before)+' × 100%</div>'+
 '<p>各实施例清洗后的'+names[D.elements.indexOf(d.el)]+'浓度（ppb）</p><div class="chart">'+
 others.map(r=>'<div class="bar '+(r.id===d.id?'active':'')+'"><span>例 '+r.id+'</span><div><i style="width:'+r.after/max*100+'%"></i></div><b>'+fixed(r.after)+'</b></div>').join('')+
 '</div><p class="tiny">例 '+d.id+' 中最高残留为 '+summary.peak.el+'（'+fixed(summary.peak.after)+' ppb），最低去除率为 '+summary.low.el+'（'+fixed(summary.low.removal)+'%）。</p>';
 document.querySelectorAll('#heat button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.el===d.el&&Number(b.dataset.id)===d.id))
}
function choose(d,scroll=false){
 selected=d;detail();
 if(scroll&&matchMedia('(max-width:850px)').matches)$('focus').scrollIntoView({block:'start'})
}
function grid(){
 const body=$('heat').tBodies[0];body.replaceChildren();
 const values=D.rows.map(r=>r[mode]),max=Math.max(...values),min=Math.min(...values);
 const percent=mode==='removal';
 $('heatnote').textContent=percent?'单位为 %。颜色越亮，去除率越高。色阶按当前 60 个值的范围缩放。':'单位为 ppb。颜色越亮，浓度越高。为显示低值差异，颜色按对数映射。';
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.mode));
 D.elements.forEach((el,i)=>{
   const tr=body.insertRow(),th=document.createElement('th');th.scope='row';th.textContent=el;tr.append(th);
   D.rows.filter(r=>r.el===el).forEach(r=>{
     const td=tr.insertCell(),b=document.createElement('button'),v=r[mode];
     const t=percent?(v-min)/(max-min):Math.log(v/min)/Math.log(max/min);
     b.textContent=fixed(v);b.dataset.el=el;b.dataset.id=r.id;
     b.setAttribute('aria-label',names[i]+' 实施例 '+r.id+' '+fixed(v)+(percent?'%':' ppb'));
     b.style.backgroundColor='rgba(23,148,145,'+(.07+.64*t)+')';
     b.onclick=()=>choose(r,true);td.append(b);
   })
 });detail()
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;grid()});
function example(el,m){mode=m;selected=D.select(2).find(x=>x.el===el);grid();$('focus').scrollIntoView({block:'nearest'})}
$('showNi').onclick=()=>example('Ni','after');$('showCd').onclick=()=>example('Cd','removal');grid();

// A published seed makes the within-block random order reproducible.
let planned=[];
function plan(){
 let state=115069636;
 const random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
 planned=[];const n=Number($('blocks').value),labels=[];
 for(let block=1;block<=n;block++){
  const ids=[1,2,3,4];for(let i=3;i>0;i--){const j=Math.floor(random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
  ids.forEach((k,i)=>planned.push(['未执行',block,i+1,'B'+block+'-S'+(i+1),k,k<3?'单组分':'双组分',k%2?'短时':'长时','','','','','','']));
  labels.push('第 '+block+' 批　'+ids.join('、'))
 }
 $('samples').textContent=planned.length+' 个独立样件';$('orders').textContent='批内组合顺序　'+labels.join('　 /　 ');
}
$('blocks').onchange=plan;plan();
$('plan').onclick=()=>save('DOE-拟议方案-无实测数据.csv',[
 '状态,批次,批内顺序,样件编号,试验组合,配方,时长,原始检测记录编号,最高残留元素,最高残留(ppb),表面状态,工序耗时(min),偏差及备注',
 ...planned.map(x=>x.join(','))].join('\r\n'));
const ids=['n1','n2','n3'];
function noteState(){$('notesfile').disabled=!ids.some(id=>$(id).value.trim())}
ids.forEach(id=>$(id).oninput=noteState);noteState();
$('notesfile').onclick=()=>save('石英件清洗-我的分析.md','# 石英件清洗数据分析\n\n数据来自 [CN115069636A](https://patents.google.com/patent/CN115069636A/zh) 说明书 [0032]。试验方案尚未执行。\n\n'+ids.map((id,i)=>'## '+['指标与数据','结论的边界','验证与变更计划'][i]+'\n\n'+($(id).value.trim()||'待补充')).join('\n\n'),'text/markdown');
