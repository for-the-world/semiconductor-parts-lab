// Tables transposed independently from the two PDFs. These checks catch both
// row-order mistakes and unit/column shifts. No network access or test packages.
const assert=require('node:assert/strict');
const E=require('../evidence.js'),P=require('../micro.js');
const {dual,phase}=E.spec;
const columns=[
  // CN118086820B, PDF p. 8, table [0097], six examples then three controls.
  [[.48,.51,.47,.47,.45,.45,.53,.59,.58],
   [19,18,19,19,19,19,15,16,18],
   [20.34,19.62,22.77,22.89,23.04,23.05,20.41,18.17,17.82],
   [2.01,2.04,2,2.04,2.02,2,2.17,2.33,2.36],
   [4.41,4.80,4.18,4.66,4.01,4.10,5.09,5.26,5.32]],
  // CN117626159A, PDF p. 6, tables 1 and 2. SPS examples then APS.
  [[1.5,.6,.75,.65,2.75],[92.19,100,100,100,92.55],[7.81,0,0,0,7.45],[2.75,2.1,1.45,1.5,5.5]]
];
let count=0;
[dual,phase].forEach((set,k)=>{
 const list=E.csv(set).split('\r\n');assert.equal(list.length,set.records.length+1);
 assert.equal(set.notes.length,set.records.length);
 assert.equal(new Set(set.records.map(r=>r[0])).size,set.records.length);
 const reference=columns[k];
 assert.equal(set.records.length,reference[0].length);
 reference.forEach((col,j)=>{
  const values=set.records.map(row=>row[j+1]);assert.deepEqual(values,col);
  count+=col.length
 });
 for(const [i,record] of set.records.entries()){
   assert.equal(record.length,set.cols.length+1);
   assert.deepEqual(list[i+1].split(',').slice(2).map(Number),record.slice(1));
   for(let r=0;r<set.records.length;r++)for(let j=0;j<set.cols.length;j++){
     const result=E.delta(set,i,r,j),ref=set.records[r][j+1];
     assert(Math.abs(result.diff-(record[j+1]-ref))<1e-9);
     if(ref===0)assert.equal(result.relative,null);
     else assert(Math.abs(result.relative-(record[j+1]/ref-1)*100)<1e-8)
   }
 }
});
assert.equal(count,65);assert.equal(E.thickness.aps+E.thickness.sps,230);
assert.equal(E.delta(dual,0,8,4).relative.toFixed(1),'-17.1');
assert.equal(E.delta(dual,0,8,0).diff,-.1);
assert.equal(E.delta(phase,1,2,0).unit,'个百分点');
assert.equal(E.delta(phase,1,2,0).diff,-.15);
assert.equal(E.delta(phase,1,2,3).diff,.65);
for(const r of phase.records)assert.equal(r[2]+r[3],100);
const tiny=P.fromRGBA(Uint8Array.from([0,0,0,255,84,84,84,255,85,85,85,255,255,255,255,255]),2,2);
assert.equal(tiny.read(0).count,0);assert.equal(tiny.read(85).pct,50);
assert.equal(tiny.read(86).count,3);assert.equal(tiny.read(255).count,3);
assert.equal(tiny.read(256).count,4);
assert.throws(()=>P.fromRGBA(new Uint8Array(4),1,1));
assert.throws(()=>P.field(new Uint8Array(4),4,4));
for(let i=1;i<=5;i++){
 const f=P.synthetic(i);
 if(i===1)assert.equal(f.read(85).count,3066);
 let prior=0;
 for(let n=0;n<=256;n++){assert(f.read(n).count>=prior);prior=f.read(n).count}
 for(const n of [0,75,85,95,255]){
  const actual=f.gray.reduce((sum,x)=>sum+(x<n?1:0),0);assert.equal(f.read(n).count,actual)
 }
 assert.equal(prior,f.gray.length)
}
console.log('PASS: 65 published values, all sample differences, exports, 5 fields and threshold bounds.');
