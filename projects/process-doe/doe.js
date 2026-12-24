/* Process DOE. Cells are ordered (A-,B-), (A+,B-), (A-,B+), (A+,B+).
   Response is etch rate, in nm/min. No estimated values enter the patent table. */
const DOE = (() => {
 'use strict';
 const publication='CN117626159A';
 const levels=[[10,20],[20,20],[10,30],[20,30]];
 const patent=Object.freeze([2.75,2.10,1.45,null]);
 const example4={solid:10,power:20,y:1.50,gas:[35,25]};
 const parallel=patent[1]+patent[2]-patent[0];
 // Original synthetic blocks, unrelated to the measurements in the patent.
 const practice=[
  [2.40,1.83,1.19,1.78],
  [2.53,1.88,1.33,1.93],
  [2.57,1.99,1.38,1.99]
 ];
 const seed0=4321;
 const average=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
 const fix=(n,k=2)=>Math.abs(n)<.5*10**(-k)?(0).toFixed(k):n.toFixed(k);
 const signed=(n,k=2)=>(n>=.5*10**(-k)?'+':'')+fix(n,k);
 function calc(m){
  if(m.length!==4||!m.every(Number.isFinite))throw Error('需要四个完整的组合均值。');
  const [a,b,c,d]=m,lo=b-a,hi=d-c;
  return {m,lo,hi,lowB:c-a,highB:d-b,did:hi-lo,A:(lo+hi)/2,B:(c+d-a-b)/2,AB:(hi-lo)/2,grand:average(m)}
 }
 function hypothetical(y){
   if(!Number.isFinite(y)||y<0||y>4)throw Error('假设值须在 0 至 4 之间。');
   return calc([...patent.slice(0,3),y])
 }
 function rng(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 }
 const verify=(n,seed)=>{
   if(!Number.isInteger(n)||n<2||n>8||!Number.isInteger(seed)||seed<0||seed>999999999)throw Error('区组数应为 2 至 8，种子应为 0 至 999999999 的整数。')
 };
 function plan(n=3,seed=seed0){
   verify(n,seed);
   const rand=rng(seed),out=[];
   for(let block=1;block<=n;block++){
     let cells=[0,1,2,3];
     for(let i=3;i>0;i--){
       const j=Math.floor(rand()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]
     }
     cells.forEach((cell,k)=>out.push({block,cell,order:k+1,id:'B'+block+'-R'+(k+1),y:null}));
   }
   return out
 }
 const demo=()=>plan().map(r=>({...r,y:practice[r.block-1][r.cell]}));
 // t(.975, 3*(n-1)), for 2..8 complete blocks.
 const t975=[null,null,3.182446305,2.446911849,2.262157163,2.17881283,2.131449546,2.10092204,2.079613845];
 function measure(s){
   if(s==null||String(s).trim()==='')return null;
   const t=String(s).trim();
   if(!/^(?:\d+(?:\.\d{0,6})?|\.\d{1,6})$/.test(t)||Number(t)>10000)
     throw Error('刻蚀速率请填 0 至 10000 的非负数，最多六位小数。');
   return Number(t)
 }
 function validate(rows){
   const n=rows.length/4;verify(n,0);
   for(let b=1;b<=n;b++){
     const sub=rows.filter(r=>r.block===b);
     if(sub.length!==4||[0,1,2,3].some(j=>!sub.some(r=>r.cell===j)||!sub.some(r=>r.order===j+1)))
       throw Error('每个区组的四个组合和四个顺序必须各出现一次。');
     for(const r of sub){
       if(r.id!=='B'+b+'-R'+r.order)throw Error('编号和顺序不一致。');
       if(r.y!==null&&(typeof r.y!=='number'||measure(r.y)!==r.y))throw Error('响应值格式有误。')
     }
   }
   return n
 }
 // Randomized complete block model y_bc = grand + block_b + cell_c + error_bc.
 // Cell effects span A, B and AB. One experimental unit per block x cell.
 function analyse(rows){
   const n=validate(rows);
   if(rows.some(r=>r.y===null))throw Error('还有空白读数，暂不估计效应。');
   const group=(key,j)=>average(rows.filter(r=>r[key]===j).map(r=>r.y));
   const e=calc(levels.map((_,j)=>group('cell',j)));
   const blocks=Array.from({length:n},(_,j)=>group('block',j+1));
   const residuals=rows.map(r=>r.y-e.m[r.cell]-blocks[r.block-1]+e.grand);
   const df=3*(n-1),sse=residuals.reduce((s,x)=>s+x*x,0);
   const sd=Math.sqrt(sse/df),se=sd/Math.sqrt(n);
   const half=sd<=1e-11?null:t975[n]*se;
   const ci=key=>{
     if(half===null)return null;
     const d=half*(['lo','hi','lowB','highB'].includes(key)?Math.SQRT2:key==='did'?2:1);
     return [e[key]-d,e[key]+d]
   };
   return {...e,n,df,blocks,residuals,sse,sd,se,half,ci}
 }
 const headers=['来源','随机种子','区组','组内序号','运行编号','固含量_pct','功率_kW','刻蚀速率_nm_min'];
 const kinds=['模拟练习','模拟改写','自主录入','自行导入'];
 function csv(rows,seed,kind){
   verify(validate(rows),seed);
   if(!kinds.includes(kind))throw Error('数据类型错误。');
   return [headers,...rows.map(r=>[kind,seed,r.block,r.order,r.id,...levels[r.cell],r.y??''])].map(v=>v.join(',')).join('\r\n')
 }
 // The closed, fixed-column format deliberately disallows free-text or formula fields.
 function parse(s){
   const lines=s.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim().split('\n');
   const split=line=>line.split(',').map(x=>x.trim().replace(/^"([^"]*)"$/,'$1'));
   if(split(lines.shift()).join(',')!==headers.join(','))throw Error('请使用本页导出的试验 CSV，保留表头。');
   if(lines.length<8||lines.length>32||lines.length%4)throw Error('需要 2 至 8 个完整区组。');
   const [,initialSeed]=split(lines[0]),n=lines.length/4;
   if(!/^\d{1,9}$/.test(initialSeed))throw Error('种子格式有误。');
   const seed=Number(initialSeed),schedule=plan(n,seed);
   let synthetic=false;
   const rows=lines.map((line,i)=>{
     const fields=split(line),[src,s,b,k,id,solid,power,y]=fields;
     if(fields.length!==8||!kinds.includes(src)||s!==initialSeed)throw Error('第 '+(i+2)+' 行字段、来源或种子不一致。');
     if(src.startsWith('模拟'))synthetic=true;
     const r=schedule.find(x=>x.id===id);
     if(!r||String(r.block)!==b||String(r.order)!==k||levels[r.cell].join(',')!==[solid,power].join(','))
       throw Error('第 '+(i+2)+' 行与原随机计划不一致，请仅编辑读数列。');
     return {...r,y:measure(y)}
   }).sort((a,b)=>a.block-b.block||a.order-b.order);
   validate(rows);
   return {rows,seed,kind:synthetic?'模拟改写':'自行导入'}
 }
 return {publication,levels,patent,example4,parallel,seed0,practice,rng,fix,signed,calc,hypothetical,plan,demo,measure,analyse,csv,parse};
})();
if(typeof module!=='undefined')module.exports=DOE;
