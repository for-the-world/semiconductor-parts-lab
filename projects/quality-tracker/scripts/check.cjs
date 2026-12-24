// Deterministic checks. No third-party packages needed.
const assert=require('node:assert/strict');
const Q=require('../case.js'),B=require('../brief.js');
const {initial,crossed,swapped,group,stats,follow,good,limit}=Q;
const cases=[...initial,...crossed,...swapped,...follow(good())];
assert.equal(cases.length,52);
assert.equal(new Set(cases.map(r=>r.id)).size,52);
for(const r of initial){
 const points=Q.wafer(r);
 assert.equal(points.length,r.y+r.before);
 assert.equal(points.filter(p=>!p.old).length,r.y);
 assert(points.every(p=>p.x*p.x+p.y*p.y<1));
 assert.deepEqual(points,Q.wafer(r))
}
for(const key of Q.fields){
 const g=group(initial,key);
 assert.deepEqual(g.map(r=>r.fail),key==='lot'?[3,3]:[0,6]);
 assert.deepEqual(g.map(r=>r.average),key==='lot'?[24,24]:[8,40])
}
for(const day of group(crossed,'block')){
 assert.equal(day.rows.length,8);
 assert.equal(new Set(day.rows.map(r=>[r.tool,r.crew,r.tray].join('/'))).size,8)
}
for(const key of ['tool','crew','tray']){
 const g=group(crossed,key);
 assert.deepEqual(g.map(r=>r.fail),key==='tray'?[0,8]:[4,4])
}
assert.deepEqual(group(crossed,'tray').map(r=>r.average),[8.5,39.5]);
assert.deepEqual(group(swapped,'block').map(r=>r.average),[40,9,40,9]);
assert.deepEqual(stats(follow(good())),{done:12,pass:12,total:12,fail:0,peak:12,average:9,ok:true});
assert.equal(Q.f(stats(follow(Q.relapse())).average),'10.7');
for(const g of group(follow(good()),'lot')){
 assert.equal(new Set(g.rows.map(r=>r.tool+r.crew)).size,4)
}
for(const input of ['-5','3.7','NaN','00100','12345','1e3'])assert.throws(()=>Q.value(input));
assert.equal(Q.value(''),null);
assert.equal(Q.value('0'),0);
function close(s){
 for(let i=Q.status(s).step;i<5;i++){s.actions[i].evidence='test';Q.accept(s,i)}
 assert(Q.status(s).closed);
 return s
}
const blank=Q.fresh();
assert.throws(()=>Q.accept(blank,4));assert.throws(()=>Q.accept(blank,0));
for(let i=0;i<3;i++){blank.actions[i].evidence='test';Q.accept(blank,i)}
assert.throws(()=>Q.accept(blank,3));
for(let i=0;i<12;i++)for(const v of [0,limit,limit+1,null]){
 const s=close(Q.fresh(true)),data=good();data[i]=v;
 Q.revise(s,data,'test');
 assert.equal(Q.status(s).step,v>limit?1:3);
 assert.equal(Q.status(s).data.ok,v!==null&&v<=limit);
 assert(!Q.status(s).closed);
 if(v>limit){
   assert(B.update(s).includes(Q.id('V',i)));
   Q.revise(s,good(),'restore');
   assert.equal(Q.status(s).step,1)
 }
 assert.deepEqual(Q.decode(JSON.stringify(s)),s)
}
const s=close(Q.fresh(true));
const fake={...s,counts:Q.relapse()};
assert.throws(()=>Q.decode(JSON.stringify(fake)));
for(const i of [4,3,2,1,0]){
 Q.back(s,i);assert.equal(Q.status(s).step,i);
 assert.equal(s.actions.filter(a=>a.done).length,i)
}
assert.throws(()=>Q.decode('{"version":1}'));
assert.throws(()=>Q.decode(JSON.stringify({...s,counts:Array(12).fill(-1)})));
const bad=Q.fresh();bad.actions[3].done=true;assert.throws(()=>Q.decode(JSON.stringify(bad)));
assert.equal(B.csv(s).split('\r\n').length,53);
assert.equal(B.disciplines(s).length,8);
assert(B.markdown(s).includes('教学模拟'));
console.log('PASS: 52 unique runs, 12 particle maps, confounding, crossed cells, 48 limit/missing-value revisions, rollback, validation, reporting');
