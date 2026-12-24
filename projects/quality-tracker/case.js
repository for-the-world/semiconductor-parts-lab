/* QT-04. All records, counts, decisions and limits are fictional.
   One record = one independently prepared monitor-wafer run in the exercise. */
const CaseLab=(()=>{
 'use strict';
 const limit=20,code='QT-04',version=1;
 const tools=['A1','A2'],crews=['甲组','乙组'],trays=['T1','T2'],lots=['L01','L02'];
 const id=(p,i)=>p+String(i+1).padStart(2,'0');
 const initial=[[7,9,8,39,44,37],[10,8,6,41,38,41]].flatMap((values,j)=>values.map((y,i)=>{
   const k=i<3?0:1,n=j*6+i;
   return {id:id('M',n),part:id('ESC-',n),lot:lots[j],tool:tools[k],crew:crews[k],tray:trays[k],pad:'原状态',block:'首轮',before:[3,2,4,5,4,3,2,4,5,4,3,2][n],y}
 }));
 // Each block visits each chamber x crew x tray once. Rows keep their run ID.
 const crossReadings=[[7,37,9,38,8,40,7,39],[9,39,9,40,10,42,9,41]];
 const order=[[2,5,6,1,4,7,0,3],[5,0,7,2,3,4,1,6]];
 const crossed=order.flatMap((line,b)=>line.map((k,i)=>({
   id:id('X',b*8+i),block:'D'+(b+1),lot:'配对件',tool:tools[k>>2],crew:crews[(k>>1)&1],tray:trays[k&1],pad:'原状态',y:crossReadings[b][k]
 })));
 // Separate offline challenge, in four fixed periods. The ordering is a limitation.
 const swapReadings=[[38,41,41],[8,9,10],[39,42,39],[10,9,8]];
 const swapped=swapReadings.flatMap((line,b)=>line.map((y,i)=>({
   id:id('P',b*3+i),block:'S'+(b+1),lot:'对照片',tool:'隔离台',crew:'同组',tray:'T2',pad:b%2?'新垫':'旧垫',y
 })));
 const good=()=>[8,10,9,7,11,9,8,10,7,9,12,8];
 const relapse=()=>[...good().slice(0,11),28];
 const combos=[[0,0],[1,1],[1,0],[0,1],[1,0],[0,1],[0,0],[1,1],[0,1],[0,0],[1,1],[1,0]];
 const follow=values=>values.map((y,i)=>({
   id:id('V',i),block:'验证',lot:'F0'+(1+Math.floor(i/4)),tool:tools[combos[i][0]],crew:crews[combos[i][1]],tray:'T2',pad:'新垫',y
 }));
 const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
 const f=x=>x==null?'—':Number(x).toFixed(1);
 const group=(rows,key)=>[...new Set(rows.map(r=>r[key]))].sort((a,b)=>a==='甲组'?-1:b==='甲组'?1:a.localeCompare(b)).map(name=>{
   const sub=rows.filter(r=>r[key]===name);
   return {name,rows:sub,...stats(sub)}
 });
 function stats(rows){
   const counts=rows.map(r=>r.y).filter(v=>v!==null);
   const fail=counts.filter(x=>x>limit).length,total=rows.length,done=counts.length;
   return {total,done,fail,pass:done-fail,ok:done===total&&total>0&&!fail,
     average:done?mean(counts):null,peak:done?Math.max(...counts):null}
 }
 // Coordinates are synthetic, normalized to the radius of a monitor wafer.
 // Pre-existing points remain in the post-scan; counts are matched by point ID.
 function wafer(r){
   let s=1297+Number(r.id.slice(1))*173;
   const rand=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
   const pts=[];
   for(let j=0;j<r.before+r.y;j++){
     let x,y;const old=j<r.before;
     for(let k=0;k<120;k++){
       const a=rand()*2*Math.PI,d=.94*Math.sqrt(rand());
       x=d*Math.cos(a);y=d*Math.sin(a);
       if(!old&&r.y>20&&j%3!==1){const v=-1.1+rand()*1.96,w=.6+.31*rand();x=w*Math.cos(v);y=w*Math.sin(v)}
       if(pts.every(p=>Math.hypot(p.x-x,p.y-y)>.066))break
     }
     pts.push({x,y,old,num:j+1})
   }
   return pts
 }
 const rules=[
  ['范围与需求','产品工程师','T+2 h','列出 L01、L02 去向及 M01–M12 对应件号，记录暂停放行范围与下一次反馈。','隔离范围清单 Q-01'],
  ['风险与原因','工艺 / 质量','D+1','核对 X01–X16 和 P01–P12。分别记录疑似产尘路径、旧版表单漏检项及仍待排除的因素。','交叉复验与风险记录 Q-02'],
  ['过程变更','工艺负责人','D+2','评审 CR-04 试行范围、衬垫履历、检查方式与异常回退方案，确认试验授权后再试行。','受控试行评审 CR-04'],
  ['效果验证','质量工程师','D+5','核对连续三批、每批四片的原始读数和工况一致性。每片新增颗粒均须不超过 20 个。','试行记录 V01–V12'],
  ['标准化与反馈','产品 / 客户接口','D+7','记录客户意见与评审结论，更新作业指导书、控制计划和培训记录，指定复查责任人并复盘。','客户反馈与文件复核 Q-05']
 ];
 const fields=['lot','tool','crew','tray'];
 const fieldName={lot:'清洗批次',tool:'机台',crew:'装配组',tray:'转运托盘',block:'轮次',pad:'衬垫'};
 function csv(rows){
   return [['来源','编号','部件号','试验阶段','批次或样品','机台','装配组','转运托盘','衬垫','原有点数','新增颗粒_个每片','教学上限','判定'],
    ...rows.map(r=>['教学模拟',r.id,r.part||'',r.block,r.lot,r.tool,r.crew,r.tray,r.pad,r.before??'',r.y??'',limit,r.y===null?'未填':r.y>limit?'超限':'符合'])].map(r=>r.join(',')).join('\r\n')
 }
 function value(raw){
   if(raw==null||String(raw).trim()==='')return null;
   const s=String(raw).trim();
   if(!/^\d{1,4}$/.test(s))throw Error('颗粒数只接受 0 至 9999 的整数。');
   return Number(s)
 }
 const states=['待确认范围','待复核风险','待评审变更','待核对验证','待反馈与复盘','演练归档'];
 const fresh=(base=false)=>({
   version,code,counts:base?good():Array(12).fill(null),
   actions:rules.map(([name,owner,due,task,evidence],i)=>({owner,due,evidence:base&&i<3?evidence:'',done:base&&i<3})),
   notes:'',history:[base?'加载模拟案卷 · 前三项已演练，验证数据待复核':'新建空白验证记录 · 初始调查数据保留']
 });
 function status(s){
   const data=stats(follow(s.counts)),k=s.actions.findIndex(a=>!a.done),step=k<0?5:k;
   const label=data.fail?'出现超限 · 暂停并复查':step===3&&!data.ok?'等待补齐数据':states[step];
   return {data,step,label,can:step<5&&(step<3||data.ok),closed:step===5&&data.ok}
 }
 function event(s,line){
   s.history.push(line);
   if(s.history.length>200)s.history.splice(0,s.history.length-200)
 }
 function rewind(s,i){
   for(let j=i;j<5;j++)s.actions[j].done=false
 }
 function accept(s,i){
   const a=s.actions[i],q=status(s);
   if(!a||q.step!==i||!q.can)throw Error('请先完成前序评审并核对全部验证点。');
   if(![a.owner,a.due,a.evidence].every(x=>x.trim()))throw Error('本项需要责任人、时限和证据摘要。');
   a.done=true;event(s,'模拟确认 G'+(i+1)+' · '+a.owner+' · '+a.evidence)
 }
 function back(s,i){
   if(!s.actions[i]?.done)return;
   rewind(s,i);event(s,'退回 G'+(i+1)+' · 后续节点需重新确认')
 }
 function revise(s,counts,why){
   if(!Array.isArray(counts)||counts.length!==12||!counts.every(validNumber))throw Error('需要 12 条有效或留空的模拟读数。');
   const diff=counts.map((v,i)=>v===s.counts[i]?null:id('V',i)+' '+(s.counts[i]??'空')+'→'+(v??'空')).filter(Boolean);
   if(!diff.length)return;
   const hadFailure=s.counts.some(x=>x>limit);
   s.counts=[...counts];
   const bad=s.counts.some(x=>x>limit);
   const start=bad||hadFailure?1:3;
   rewind(s,start);
   if(start===1){s.actions[1].evidence='';s.actions[2].evidence=''}
   s.actions[3].evidence='';s.actions[4].evidence='';
   event(s,why+' · '+diff.join('，')+(bad?' · 超限，退回复查':hadFailure?' · 需重新评审原因与变更':' · 重新核对验证'))
 }
 function validNumber(x){return x===null||Number.isInteger(x)&&x>=0&&x<=9999}
 function decode(raw){
   if(typeof raw!=='string'||raw.length>400000)throw Error('存档过大。');
   const o=JSON.parse(raw.replace(/^\uFEFF/,''));
   const fail=()=>{throw Error('存档格式或阶段顺序不符。请使用本项目导出的 JSON。')};
   const str=(v,l)=>{if(typeof v!=='string'||v.length>l)fail();return v};
   if(!o||o.version!==version||o.code!==code||!Array.isArray(o.counts)||o.counts.length!==12||!o.counts.every(validNumber)||
     !Array.isArray(o.actions)||o.actions.length!==5||!Array.isArray(o.history)||o.history.length>200)fail();
   let open=false;
   const actions=o.actions.map(a=>{
     if(!a||typeof a.done!=='boolean')fail();
     const res={owner:str(a.owner,48),due:str(a.due,40),evidence:str(a.evidence,320),done:a.done};
     if(res.done&&(open||![res.owner,res.due,res.evidence].every(v=>v.trim())))fail();
     if(!res.done)open=true;
     return res
   });
   const s={code,version,actions,counts:o.counts.slice(),history:o.history.map(v=>str(v,900)),notes:str(o.notes,1800)};
   if(s.actions[3].done&&!stats(follow(s.counts)).ok)fail();
   return s
 }
 return {initial,crossed,swapped,swapReadings,limit,code,good,relapse,follow,stats,group,fields,fieldName,rules,mean,f,wafer,csv,id,version,fresh,status,accept,back,revise,decode,value}
})();
if(typeof module!=='undefined')module.exports=CaseLab;
