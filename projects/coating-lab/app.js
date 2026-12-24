'use strict';
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)];
const F=Film, A=CoatingArt, D=Evidence;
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

const model=$('model'),modelCtx=model.getContext('2d',{alpha:false});
let stage=2,drag=null;
function updateModel(){
 const c=modelCtx,angle=Number($('turn').value),split=Number($('split').value),zoom=model.width/932;
 c.setTransform(zoom,0,0,zoom,-647*zoom,-99*zoom);
 A.attach(c);A.backdrop(0);A.assembly(0,angle*Math.PI/180,split*.01,stage);
 $('turnOut').textContent=angle+'°';$('splitOut').textContent=stage?split+'%':'—';
 $('split').disabled=$('join').disabled=stage===0;
 $('join').textContent=split===0?'展开各层':'合拢各层';
 $('thickness').textContent=[0,D.thickness.aps,D.thickness.aps+D.thickness.sps][stage]+' μm';
 $('stageInfo').textContent=[
  '铝试片是基体。专利记录了表面处理和热处理，图中灰蓝色基体不计入涂层厚度。',
  '先用大气等离子喷涂（APS）形成底层。加热后的颗粒在试片表面铺展、凝固并逐层沉积。',
  '再用悬浮液等离子喷涂（SPS）形成表层。两层的氧化钇进料方式不同，表层占本例标称涂层总厚度约 26.1%。'
 ][stage];
 press('[data-stage]','stage',stage)
}
for(const b of all('[data-stage]'))b.onclick=()=>{stage=Number(b.dataset.stage);updateModel()};
$('turn').oninput=$('split').oninput=updateModel;
$('join').onclick=()=>{$('split').value=Number($('split').value)?0:100;updateModel()};
$('resetModel').onclick=()=>{stage=2;$('turn').value=28;$('split').value=90;updateModel()};
model.onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX,start:Number($('turn').value)};model.setPointerCapture(e.pointerId)};
model.onpointermove=e=>{if(drag?.id===e.pointerId){$('turn').value=Math.round(drag.start+(e.clientX-drag.x)*150/model.clientWidth);updateModel()}};
model.onpointerup=model.onpointercancel=model.onlostpointercapture=()=>{drag=null};

// Microscopy exercise. Keep only grayscale values, and no file names or EXIF.
let views=[],demo=true,view=0,active=-1,original,masked,thresholdBefore=-1,loadVersion=0;
function setViews(v,isDemo){
 views=v;demo=isDemo;view=0;active=-1;$('threshold').value=85;$('wipe').value=66;
 $('frames').replaceChildren();views.forEach((f,i)=>{
   const b=document.createElement('button');b.dataset.view=i;b.textContent='视野 '+(i+1);
   b.onclick=()=>{view=i;updateMask()};
   $('frames').append(b)
 });
 $('kind').textContent=demo?'合成图练习 · 无实测含义':'本地图片 · 探索性测量';
 $('warning').textContent=demo?'合成图演示阈值敏感性，未使用专利显微照片。均值按各视野的暗区占比等权计算。':'暗区可能包含划痕、阴影和夹杂。先人工复核掩膜。仅在取样口径一致时比较均值，多个视野不能代替独立样件。';
 updateMask()
}
function restore(){
 ++loadVersion;$('announce').hidden=true;$('files').value='';
 setViews(Array.from({length:5},(_,i)=>Pores.synthetic(i+1)),true)
}
function boundaries(T){return [Math.max(0,T-10),T,Math.min(255,T+10)]}
function wipe(){
 const v=$('micrograph'),f=views[view],ctx=v.getContext('2d'),pos=Number($('wipe').value);
 $('wipeOut').textContent=pos+'%';
 const x=Math.round(f.w*pos/100);
 ctx.drawImage(original,0,0);if(x)ctx.drawImage(masked,0,0,x,f.h,0,0,x,f.h);
 if(x>0&&x<f.w){ctx.fillStyle='#ffe4a8';ctx.fillRect(x,0,Math.max(1,f.w/355),f.h)}
}
function updateMask(){
 const f=views[view],v=$('micrograph'),T=Number($('threshold').value);
 if(active!==view){
   original=Pores.bitmap(f,-1,original);v.width=f.w;v.height=f.h;thresholdBefore=-1;active=view
 }
 if(thresholdBefore!==T){masked=Pores.bitmap(f,T,masked);thresholdBefore=T}
 wipe();const stat=f.read(T);
 $('imageName').textContent=(demo?'合成练习图':'本地截面图')+' '+(view+1);
 $('imgSize').textContent=f.w+' × '+f.h+' px';$('imgLabel').textContent='橙色为灰度 < '+T+' 的区域';
 $('pct').textContent=stat.pct.toFixed(3)+'%';
 $('counts').textContent=stat.count.toLocaleString('zh-CN')+' / '+stat.total.toLocaleString('zh-CN')+' 像素';
 $('thresholdOut').textContent=T;
 $('sens').innerHTML=boundaries(T).map(n=>'<div><span class="small">T = '+n+'</span><b>'+f.read(n).pct.toFixed(2)+'%</b></div>').join('');
 $('meanTitle').textContent=views.length+' 个视野的等权均值';
 $('mean').textContent=(views.reduce((s,r)=>s+r.read(T).pct,0)/views.length).toFixed(3)+'%';
 press('[data-view]','view',view)
}
$('wipe').oninput=wipe;$('threshold').oninput=updateMask;
$('defaultT').onclick=()=>{$('threshold').value=85;updateMask()};
$('useDemo').onclick=restore;
$('loadLocal').onclick=()=>$('files').click();
$('files').onchange=async()=>{
 const input=[...$('files').files];$('files').value='';if(!input.length)return;
 const version=++loadVersion;
 const msg=$('announce');msg.hidden=false;msg.textContent='正在本地读取图片…';
 try{
  if(input.length>5)throw Error('一次最多选择 5 张图片。');
  const loaded=[];
  for(const file of input){
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>25000000)throw Error('请选择小于 25 MB 的 PNG、JPEG 或 WebP。');
   const pic=await createImageBitmap(file);
   try{
    if(version!==loadVersion)return;
    const w=pic.width,h=pic.height;
    if(w*h>12500000||w>8192||h>8192)throw Error('单张图不超过 1250 万像素，单边不超过 8192 像素。');
    if(loaded.length&&(loaded[0].w!==w||loaded[0].h!==h))throw Error('请选用相同像素尺寸的视野。');
    const temp=document.createElement('canvas');temp.width=w;temp.height=h;
    const g=temp.getContext('2d',{willReadFrequently:true});g.drawImage(pic,0,0);
    loaded.push(Pores.fromRGBA(g.getImageData(0,0,w,h).data,w,h));temp.width=1;temp.height=1
   }finally{pic.close()}
  }
  if(version===loadVersion){setViews(loaded,false);msg.textContent='已载入 '+loaded.length+' 张本地图片，仅在当前页面处理。'}
 }catch(e){if(version===loadVersion)msg.textContent=(e instanceof DOMException?'无法解码，请换一组图片。':e.message)+' 仍显示原先的视野。'}
};
$('downloadPores').onclick=()=>{
 const th=Number($('threshold').value),ts=boundaries(th),src=demo?'程序合成练习图':'本地截面图';
 const rows=views.map((f,i)=>[src,i+1,f.w,f.h,th,f.read(th).count,f.w*f.h,...ts.map(n=>f.read(n).pct.toFixed(6))].join(','));
 rows.unshift('口径,视野编号,宽度(px),高度(px),阈值T,候选暗区像素,总像素,'+ts.map((n,i)=>['低阈值','当前阈值','高阈值'][i]+'暗区占比（灰度<'+n+'）（%）').join(','));
 rows.push([src,'视野等权均值','','',th,'','',...ts.map(n=>(views.reduce((s,f)=>s+f.read(n).pct,0)/views.length).toFixed(6))].join(','));
 save(src+'-暗区占比-T'+th+'.csv',rows.join('\r\n'))
};

// Evidence explorer. Selection and memo are scoped to a single publication.
let key='dual',set=D.spec[key],[selected,against]=set.pair;
const memo={dual:'',phase:''};
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rowName=i=>set.records[i][0];
const rate=i=>set.records[i].at(-1);
function switchSet(k){
 memo[key]=$('memo').value;key=k;set=D.spec[key];$('memo').value=memo[key];
 [selected,against]=set.pair;
 const options=set.records.map(([n],i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('');
 $('row').innerHTML=$('against').innerHTML=options;
 $('scope').textContent=set.warning;
 $('ref').href=set.url;$('ref').textContent=set.ref+' · '+set.source+' ↗';
 $('follow').textContent=key==='dual'?'按专利 [0092]，对比例 3 省略 SPS 浆料预处理。若要评估这一差异，需要同批次、可比的独立样件，固定其他条件并明确每次处理的实验单元。安排随机顺序和不同批次的复核，报告变异及测量不确定度。':'实施例 2 和 3 的固含量、喷涂功率都发生了变化。可以先按同一研究条件比较孔隙率和刻蚀速率，再设计配方与功率的交叉对照。应在具备条件的实验室评审方案后验证，不能由这几组数据推断单一原因。';
 press('[data-set]','set',key);updateData()
}
function chooseRow(i,j){
 if(i===against)against=selected;
 else if(j===selected)selected=against;
 if(i!=null)selected=i;
 if(j!=null)against=j;
 updateData()
}
function plot(){
 const B=key==='dual';
 const X=B?[.44,.48,.52,.56,.60]:[.5,1,1.5,2,2.5,3];
 const Y=B?[3.9,4.3,4.7,5.1,5.5]:[1,2,3,4,5,6];
 const xp=v=>73+533*(v-X[0])/(X.at(-1)-X[0]),yp=v=>338-303*(v-Y[0])/(Y.at(-1)-Y[0]);
 const offsets=B?[[15,-4],[15,0],[14,8],[16,-8],[16,6],[14,-9],[15,-7],[-16,8],[-16,-11]]:[[18,-5],[15,-7],[15,7],[-15,-8],[-15,-7]];
 let img='<title>横轴为孔隙率，纵轴为刻蚀速率。表格提供完整读数。</title>';
 const grid=(x,y,x2,y2)=>'<path d="M'+x+' '+y+'L'+x2+' '+y2+'" stroke="#304260" stroke-width="1"/>';
 const text=(x,y,s,anchor='middle',fill='#a1b6d1',size=16)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" dominant-baseline="middle" font-size="'+size+'" fill="'+fill+'">'+esc(s)+'</text>';
 for(let tick of X)img+=grid(xp(tick),35,xp(tick),338)+text(xp(tick),362,tick.toFixed(B?2:1));
 for(let tick of Y)img+=grid(73,yp(tick),606,yp(tick))+text(56,yp(tick),tick.toFixed(1),'end');
 img+=text(330,393,set.cols[0][0]+'（%）','middle','#d3e0f3',17);
 set.records.forEach(([name,porosity],i)=>{
  const v=rate(i),x=xp(porosity),y=yp(v),[dx,dy]=offsets[i];
  const color=i===selected?'#ffb16c':i===against?'#9fddff':'#b6bed1';
  const label=name.replace('实施例 ','例').replace('对比例 ','对').replace(' 对照','');
  img+='<g role="button" tabindex="0" aria-pressed="'+(i===selected)+'" aria-label="'+name+' 孔隙率 '+porosity+'% 刻蚀速率 '+v+' nm/min" data-p="'+i+'"><title>'+name+'　'+porosity+'%　'+v+' nm/min</title>';
  img+='<circle fill="transparent" cx="'+x+'" cy="'+y+'" r="10"/>';
  if(i===selected||i===against)img+='<circle fill="none" stroke="'+color+'" cx="'+x+'" cy="'+y+'" r="10" stroke-width="1.2"/>';
  img+='<circle class="dot" cx="'+x+'" cy="'+y+'" r="6" fill="'+color+'"/>';
  img+=text(x+dx,y+dy,label,dx>0?'start':'end',color,17)+'</g>'
 });
 $('plot').innerHTML=img;
 for(const g of all('[data-p]')){
  const i=Number(g.dataset.p);
  g.onclick=()=>chooseRow(i,null);
  g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();chooseRow(i,null);$('plot').querySelector('[data-p="'+i+'"]').focus()}}
 }
}
function signed(v,precision){return (v>0?'+':'')+v.toFixed(precision)}
function deltaText(j){
 const d=D.delta(set,selected,against,j);
 return signed(d.diff,set.cols[j][2])+' '+d.unit
}
function statement(){
 const d=D.delta(set,selected,against,set.cols.length-1);
 let phrase=d.diff===0?'两者刻蚀速率相同。':rowName(selected)+' 的刻蚀速率比'+rowName(against)+(d.diff>0?' 高约 ':' 低约 ')+Math.abs(d.relative).toFixed(1)+'%。';
 if(key==='phase'&&[selected,against].sort().join(',')==='1,2')return phrase+' 实施例 2 的孔隙率较低，实施例 3 的刻蚀速率较低。两者的悬浮液固含量与喷涂功率同时变化，无法分离各自影响。';
 if(key==='dual'&&[selected,against].sort().join(',')==='0,8')return phrase+' 按专利 [0092] 的对照设计，对比例 3 省略了 SPS 浆料预处理。差值仅描述这两组读数。';
 return phrase+' '+rowName(selected)+' 的记录显示，'+set.notes[selected]+' '+rowName(against)+' 的记录显示，'+set.notes[against]
}
function updateData(){
 $('row').value=selected;$('against').value=against;
 const a=set.records[selected],b=set.records[against];
 $('diff').innerHTML=set.cols.map(([n,unit],j)=>'<div class="drow"><div>'+n+'<small>'+unit+'</small></div><aside><strong>'+D.fmt(set,j,a[j+1])+'</strong>　<span class="secondary">'+D.fmt(set,j,b[j+1])+'</span><small>差值 '+deltaText(j)+'</small></aside></div>').join('');
 $('compareText').textContent=statement();
 $('dataTable').innerHTML='<thead><tr><th>样件</th>'+set.cols.map(([n,unit])=>'<th>'+n+'<br>'+unit+'</th>').join('')+'</tr></thead><tbody>'+
 set.records.map(([n,...v],i)=>'<tr data-r="'+i+'" class="'+(i===selected?'isRow':i===against?'isRef':'')+'"><td><button>'+n+(i===selected?' · 选中':i===against?' · 参照':'')+'</button></td>'+v.map((v,j)=>'<td>'+D.fmt(set,j,v)+'</td>').join('')+'</tr>').join('')+'</tbody>';
 for(const tr of all('[data-r]'))tr.onclick=()=>chooseRow(Number(tr.dataset.r),null);
 plot()
}
for(const b of all('[data-set]'))b.onclick=()=>switchSet(b.dataset.set);
$('row').onchange=()=>chooseRow(Number($('row').value),null);
$('against').onchange=()=>chooseRow(null,Number($('against').value));
$('swap').onclick=()=>{[selected,against]=[against,selected];updateData()};
$('inspectDual').onclick=()=>switchSet('dual');
$('downloadData').onclick=()=>save(set.ref+'-涂层性能.csv',D.csv(set));
$('downloadNote').onclick=()=>{
 const a=set.records[selected],b=set.records[against];
 const s=['# 氧化钇涂层性能对比','',set.title+'　['+set.ref+'，'+set.source+']('+set.url+')','',
   '| 指标 | '+a[0]+' | '+b[0]+' | 前者减后者 |','| --- | ---: | ---: | ---: |',
   ...set.cols.map(([n,u],j)=>'| '+n+'（'+u+'） | '+D.fmt(set,j,a[j+1])+' | '+D.fmt(set,j,b[j+1])+' | '+deltaText(j)+' |'),
   '','## 读数比较','',statement(),'','## 适用范围','',set.warning+' 仅按原表读数计算，未验证显著性或量产一致性。'];
 const note=$('memo').value.trim();if(note)s.push('','## 个人判断与验证建议','',note);
 save(set.ref+'-比较简报.md',s.join('\n'),'text/markdown')
};

function route(){
 const k=location.hash.slice(1),page=['stack','pores','compare'].includes(k)?k:'film';
 for(const s of all('main>section'))s.hidden=s.id!==page;
 for(const a of all('nav a'))if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 if(page!=='film')pause();
 if(page==='stack')updateModel();
 if(page==='pores'&&!views.length)restore();
 window.scrollTo(0,0)
}
addEventListener('hashchange',route);
seek(0);switchSet('dual');route();
