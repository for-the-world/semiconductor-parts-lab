'use strict';
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)];
const F=Film, A=Sketch, Q=CaseLab, R=Brief;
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


function element(tag,cls='',s=''){
 const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=s;return e
}
function face(ctx,w,h){
 A.attach(ctx);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h)
}
const tone=bad=>bad?'var(--hot)':'var(--sky)';
function selectButtons(root,keys,fn){
 for(const k of keys){
   const b=element('button','',Q.fieldName[k]);b.dataset.key=k;
   b.onclick=()=>fn(k);$(root).append(b)
 }
}
// Trace links and particle maps use exactly the same fictional record IDs as the film.
let current=Q.initial[4],draft='latest';
function drawScan(){
 const r=current,w=$('scan'),ctx=w.getContext('2d'),p=+$('wipe').value/100;
 const seen=Q.wafer(r).filter(q=>!q.old&&q.x<=2*p-1).length;
 face(ctx,w.width,w.height);A.wafer(380,310,285,1,3,r,p,true);
 $('scanTitle').textContent=r.id+'　/　'+r.part;
 $('scanFlag').textContent='新增 '+r.y+' 个 · '+(r.y>Q.limit?'超限':'符合');
 $('scanFlag').className='badge'+(r.y>Q.limit?' warn':'');
 $('serial').textContent=r.lot+'  ·  机台 '+r.tool+'  ·  '+r.crew+'  ·  托盘 '+r.tray+'  ·  原有 '+r.before+' 个';
 $('wval').textContent=Math.round(p*100)+'%';
 $('newDot').textContent='● 显示新增 '+seen+' / '+r.y;
 $('newDot').style.color=tone(r.y>Q.limit);
 w.setAttribute('aria-label',r.id+'，原有 '+r.before+' 点，已显示 '+seen+' 个新增点。');
 press('.sample','id',r.id)
}
function trace(k){
 press('#group button','key',k);
 const host=$('partRows');host.replaceChildren();
 Q.group(Q.initial,k).forEach(g=>{
   const wrap=element('div'),head=element('div','rowCaption'),tiles=element('div','samples');
   head.append(element('strong','',g.name),element('span','','均值 '+Q.f(g.average)+'　/　超限 '+g.fail+' 片，共 '+g.total+' 片'));
   g.rows.forEach(r=>{
     const bad=r.y>Q.limit,b=element('button','sample'+(bad?' bad':''));
     b.dataset.id=r.id;
     b.append(element('b','',r.id),element('strong','',r.y),element('small','',bad?'超限':'符合'));
     b.onclick=()=>{current=r;$('wipe').value=100;drawScan()};tiles.append(b)
   });
   wrap.append(head,tiles);host.append(wrap)
 });
 $('clue').textContent=k==='lot'?'两批都超限 3 / 6，均值也相同。换成机台分组，再检查装配与转运记录。':'首轮 A1、甲组、T1 总是一起出现，A2、乙组、T2 同理。三种分组都能把超限片分开，单看其中一项无法归因。';
 drawScan()
}
selectButtons('group',Q.fields,trace);
$('wipe').oninput=drawScan;
$('before').onclick=()=>{$('wipe').value=0;drawScan()};
$('after').onclick=()=>{$('wipe').value=100;drawScan()};
$('first').onclick=()=>save('QT-04-首报练习.txt',R.draft(null,true),'text/plain');
$('initialReply').textContent=R.phase1;
trace('lot');

// Crossed, fully populated 2 x 2 x 2 comparisons. Show individual IDs on demand.
function matrix(k){
 press('#compare button','key',k);
 const host=$('matrix');host.replaceChildren();
 const [left,right]=['tool','crew','tray'].filter(key=>key!==k);
 const cols=Q.group(Q.crossed,left).flatMap(g=>Q.group(g.rows,right).map(h=>[g.name,h.name]));
 const groups=Q.group(Q.crossed,k);
 host.append(element('span','lbl',Q.fieldName[k]));
 for(const [a,b] of cols){
   const col=element('div','lbl',a);col.append(element('div','',b));host.append(col)
 }
 const rail=$('contrast');rail.replaceChildren();
 groups.forEach((g,i)=>{
   host.append(element('b','',g.name));
   cols.forEach(([a,b],j)=>{
     const pair=g.rows.filter(r=>r[left]===a&&r[right]===b),avg=Q.stats(pair).average;
     const btn=element('button','cell'+(avg>Q.limit?' bad':''));
     btn.dataset.cell=i+'-'+j;
     btn.append(element('strong','',Q.f(avg)),element('small','',pair.map(v=>v.y).join(' / ')));
     btn.setAttribute('aria-label',[g.name,a,b,'均值 '+Q.f(avg)].join(' '));
     btn.onclick=()=>{
       press('.cell','cell',btn.dataset.cell);
       $('inspect').textContent=[g.name,a,b].join(' · ')+'　'+pair.map(r=>r.id+' 新增 '+r.y+' 个').join('，')+'。两轮均值 '+Q.f(avg)+' 个 / 片。'
     };host.append(btn)
   });
   const bar=element('div','rail'),box=element('div'),fill=element('i',g.fail>g.done/2?'high':'');
   fill.style.width=(g.average/45*100)+'%';box.append(fill);
   bar.append(element('strong','',g.name),box,element('span','',Q.f(g.average)+'　超限 '+g.fail+' / '+g.done));rail.append(bar)
 });
 host.querySelector('[data-cell="1-0"]').click();
 $('testClue').textContent='横条表示各组平均新增数，超限按单片判定。'+(k==='tray'?'T2 的 8 次运行均超限，说明需要优先复核托盘。':'分开搭配后，两组均有 4 / 8 片超限。切换到转运托盘，检查异常是否跟随托盘。')
}
selectButtons('compare',['tray','tool','crew'],matrix);matrix('tray');
Q.group(Q.swapped,'block').forEach((g,i)=>{
 const old=i%2===0,b=element('button','swap'+(old?' bad':''),g.name+' '+g.rows[0].pad);
 b.dataset.period=i;
 b.append(element('strong','',Q.f(g.average)),element('small','',g.rows.map(r=>r.y).join(' · ')));
 b.onclick=()=>{
   press('.swap','period',i);
   $('padInfo').textContent=g.name+'　'+g.rows.map(r=>r.id+' '+r.y).join('，')+'。平均新增 '+Q.f(g.average)+' 个 / 片。';
   const canvas=$('fixture');face(canvas.getContext('2d'),780,360);
   A.tray(390,172,307,2,old);
   A.mono('T2',390,166,54,A.C.ice,'center',700)
 };
 $('periods').append(b)
});
$('periods').children[0].click();

const svgLine=(x,y,a,b,color,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+color+'" stroke-width="2" stroke-dasharray="'+dash+'"/>';
const svgText=(s,x,y,col='#acbfd8')=>'<text x="'+x+'" y="'+y+'" fill="'+col+'" text-anchor="middle">'+s+'</text>';
let s=Q.fresh(true),selected=3,dirty=false;
const problem=()=>document.querySelector('#entry [aria-invalid="true"]')!==null;
function chart(){
 const {data:d}=Q.status(s),top=Math.max(32,Math.ceil((d.peak||0)*1.2));
 const X=i=>76+i*55,Y=v=>218-163*v/top;
 let svg='';
 for(let j=0;j<3;j++){
   const x=X(j*4)-24;
   svg+='<rect x="'+x+'" y="37" width="213" height="181" rx="6" fill="'+(j%2?'#192d45':'#142640')+'"/>'+svgText('F0'+(j+1),x+106,25,'#93c5ff')
 }
 svg+=svgLine(50,218,709,218,'#334964')+svgText('0',22,224);
 svg+=svgLine(50,Y(Q.limit),709,Y(Q.limit),'#ffb16c','8 6')+svgText(Q.limit,22,Y(Q.limit)+6,'#ffb16c');
 s.counts.forEach((v,i)=>{
   const x=X(i);svg+=svgText(Q.id('V',i),x,253);
   if(v===null)return;
   const col=v>Q.limit?'#ff917c':'#70ead5',y=Y(v);
   if(i&&s.counts[i-1]!==null)svg+=svgLine(X(i-1),Y(s.counts[i-1]),x,y,col);
   svg+='<circle cx="'+x+'" cy="'+y+'" r="6" fill="'+col+'"/>'+svgText(v,x,y-16,col)
 });
 $('trend').innerHTML=svg;
 $('trend').setAttribute('aria-label',s.counts.map((v,i)=>Q.id('V',i)+' '+(v??'空')).join('，'));
 const totals=$('totals');totals.replaceChildren();
 for(const [label,val] of [['已填均值',Q.f(d.average)],['最高新增',d.peak??'—'],['超限 / 已填',d.fail+' / '+d.done]]){
   const card=element('div');card.append(element('span','',label),element('b','',val));totals.append(card)
 }
 $('verdict').textContent=R.verdict(s);$('verdict').classList.toggle('alert',d.fail>0);
 all('[data-y]').forEach((el,i)=>el.classList.toggle('over',s.counts[i]>Q.limit))
}
function info(text='',bad=false){$('msg').textContent=text;$('msg').className=bad?'problem':''}
function updateState(){
 const q=Q.status(s);chart();
 all('.status').forEach(el=>{el.textContent=q.label;el.classList.toggle('warn',q.data.fail>0)});
 const nav=$('gates');nav.replaceChildren();
 s.actions.forEach((a,i)=>{
   const flag=a.done?'已确认':i===q.step?'待处理':'待前序';
   const b=element('button','gate'+(a.done?' done':q.data.fail&&i>=1?' blocked':''));
   b.append(element('span','','G'+(i+1)),element('strong','',Q.rules[i][0]),element('small','',flag));
   b.querySelector('strong').dataset.short=['范围','风险','变更','验证','反馈'][i];b.title=Q.rules[i][0];
   b.dataset.gate=i;b.setAttribute('aria-pressed',String(i===selected));
   b.onclick=()=>{selected=i;info();updateState()};
   nav.append(b)
 });
 const a=s.actions[selected],ready=q.step===selected,edit=ready&&!a.done;
 $('gateTitle').textContent='G'+(selected+1)+' · '+Q.rules[selected][0];
 $('task').textContent=Q.rules[selected][3];
 $('stage').textContent=a.done?'模拟确认':ready?'当前节点':'尚未开始';
 for(const k of ['owner','due','evidence']){$(k).value=a[k];$(k).disabled=!edit}
 $('back').disabled=!a.done;$('fill').disabled=!edit;
 $('confirm').disabled=!edit||!q.can||problem();
 $('why').textContent=a.done?'修改前需退回本项，后续确认也会重置。':!ready?'请先完成 G'+(q.step+1)+'。':!q.can?'验证读数缺失或超限，无法确认。':'先核对资料，再填写证据。此处仅模拟评审。';
 $('log').replaceChildren(...s.history.slice(-6).reverse().map(row=>element('li','',row)));
 for(const id of ['snapshot','md','csv','clientTxt','pdf'])$(id).disabled=problem();
 $('notes').value=s.notes;
 const active=nav.querySelector('[aria-pressed=true]');
 if(nav.scrollWidth>nav.clientWidth){
   nav.scrollLeft=active.offsetLeft-nav.offsetLeft-(nav.clientWidth-active.offsetWidth)/2
 }
}
function buildInputs(){
 const wrap=$('entry');wrap.replaceChildren();
 Q.group(Q.follow(s.counts),'lot').forEach(g=>{
   const row=element('div','batch');row.append(element('b','',g.name));
   g.rows.forEach(r=>{
     const label=element('label','',r.id),field=element('input');
     field.inputMode='numeric';field.maxLength=5;field.value=r.y??'';
     field.title=r.id+' · '+r.tool+' · '+r.crew+' · T2 新垫';
     field.setAttribute('aria-label',field.title);field.placeholder='未填';
     const pos=Number(r.id.slice(1))-1;
     field.dataset.y=pos;
     field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();field.blur()}};
     field.onchange=()=>{
       let v=null;
       try{
         v=Q.value(field.value);field.removeAttribute('aria-invalid');field.value=v??'';info()
       }catch(e){field.setAttribute('aria-invalid','true');info(e.message,true)}
       const next=s.counts.slice();next[pos]=v;
       changeValues(next,'手工修改',false);
       if(problem())info('请将标红的格式错误字段改为 0 至 9999 的整数，或清空该项。',true)
     };
     label.append(field);row.append(label)
   });wrap.append(row)
 })
}
function changeValues(next,why,redraw=true){
 const diff=next.some((v,i)=>v!==s.counts[i]);
 if(diff){
   Q.revise(s,next,why);dirty=true;selected=Math.min(4,Q.status(s).step);
   info('变更已记入演练。'+(Q.status(s).data.fail?'已暂停，需重新复核原因和试行变更。':'请重新核对适用的评审节点。'))
 }else info('读数没有变化。');
 if(redraw)buildInputs();updateState()
}
for(const k of ['owner','due','evidence']){
 $(k).oninput=()=>{s.actions[selected][k]=$(k).value;dirty=true}
}
$('fill').onclick=()=>{
 const a=s.actions[selected];
 a.owner=a.owner.trim()||Q.rules[selected][1];a.due=a.due.trim()||Q.rules[selected][2];
 a.evidence=Q.rules[selected][4]+'（教学示例）';
 dirty=true;info('已填入模拟证据。仍需单独确认本项。');updateState()
};
$('confirm').onclick=()=>{
 try{
   Q.accept(s,selected);dirty=true;
   const closed=Q.status(s).closed;
   selected=Math.min(4,Q.status(s).step);
   info(closed?'演练已归档。若后续读数超限，记录将退回复查。':'已确认上一项，切换至下一项。');updateState()
 }catch(e){info(e.message,true)}
};
$('back').onclick=()=>{Q.back(s,selected);dirty=true;info('本项和后续确认已退回。');updateState()};
$('inject').onclick=()=>{const next=s.counts.slice();next[11]=28;changeValues(next,'插入复发情景')};
$('normal').onclick=()=>changeValues(Q.good(),'恢复模拟基准');
$('clear').onclick=()=>{if(confirm('清空当前 12 条验证读数并重新核对节点？原读数的变更会留在本次演练记录中。'))changeValues(Array(12).fill(null),'清空验证读数')};
function replaceState(next,reason){
 if(dirty&&!confirm('当前进度未保存。要用另一份案卷替换吗？'))return;
 s=next;dirty=false;selected=Math.min(Q.status(s).step,4);buildInputs();updateState();info(reason)
}
$('restart').onclick=()=>replaceState(Q.fresh(),'验证表和五项评审已清空。首轮与交叉复验数据不变。');
$('prefill').onclick=()=>replaceState(Q.fresh(true),'已恢复视频中的教学案例。');
$('snapshot').onclick=()=>{save('QT-04-教学进度.json',JSON.stringify(s,null,2),'application/json');dirty=false;info('已导出本地存档，可用“导入存档”继续。')};
$('restore').onclick=()=>$('file').click();
$('file').onchange=async()=>{
 const file=$('file').files[0];$('file').value='';
 if(!file)return;
 try{
   if(file.size>1200000)throw Error('文件过大。');
   const candidate=Q.decode(await file.text());
   replaceState(candidate,'已载入 QT-04 教学存档。')
 }catch(e){info('导入失败，原进度已保留。请使用本项目导出的有效 JSON。',true)}
};
$('notes').oninput=()=>{s.notes=$('notes').value;dirty=true;setPrint()};
function setPrint(){$('printed').textContent='复盘备注　'+(s.notes||'未填写。')}
function draftView(){
 $('letter').textContent=draft==='first'?R.phase1:R.update(s);press('[data-draft]','draft',draft)
}
all('[data-draft]').forEach(b=>b.onclick=()=>{draft=b.dataset.draft;draftView()});
function report(){
 $('notice').textContent=R.warning;
 const target=$('disciplines');target.replaceChildren();
 for(const [id,label,detail] of R.disciplines(s)){
   const row=element('div','briefRow'),body=element('div');
   body.append(element('strong','',label),element('p','',detail));row.append(element('span','',id),body);
   target.append(row)
 }
 $('summary').replaceChildren(...s.actions.map((a,i)=>{
   const box=element('div'),h=element('strong','','G'+(i+1)+' · '+Q.rules[i][0]+'　'+(a.done?'模拟确认':'待复核'));
   h.style.color=a.done?'var(--sky)':'var(--lava)';
   box.append(h,element('p','',[(a.owner||'未指定'),(a.due||'时限待定'),(a.evidence||'证据待补')].join('　/　')));
   return box
 }));
 draftView();setPrint()
}
$('csv').onclick=()=>save('QT-04-模拟数据.csv',R.csv(s));
$('md').onclick=()=>save('QT-04-阶段报告.md',R.markdown(s),'text/markdown');
$('clientTxt').onclick=()=>save('QT-04-客户沟通练习.txt',R.draft(s,draft==='first'),'text/plain');
$('pdf').onclick=()=>window.print();
R.sources.forEach(([label,href])=>{
 const item=element('li'),a=element('a','',label+' ↗');a.href=href;a.target='_blank';a.rel='noopener noreferrer';item.append(a);$('refsList').append(item)
});
function navigate(){
 const id=['film','trace','test','change','report'].find(k=>location.hash==='#'+k)||'film';
 all('main>section').forEach(el=>el.hidden=el.id!==id);
 all('nav a').forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(id!=='film')pause();
 if(id==='report')report();
 if(id==='change')updateState();
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',navigate);
buildInputs();updateState();report();seek(0);navigate();
