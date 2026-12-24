// Dependency-free checks for data transcription, units and relative rankings.
const assert=require('node:assert/strict');
const d=require('../measurements.js');
assert.equal(d.elements.length,15);
assert.equal(d.rows.length,60);
assert.equal(new Set(d.rows.map(x=>x.id + '-' + x.el)).size,60);
assert.equal(d.csv().split('\r\n').length,61);
// Columns follow the patent table on p. 5, [0032]. Rows here are transposed.
// Integer entries use thousandths of one ppb to avoid decimal parsing differences.
const pairs={
 Li:[526,7,425,1,416,5,423,9],Na:[5090,32,5195,9,5128,14,5329,58],
 Mg:[6456,5,6147,2,6325,12,6453,19],Al:[7609,56,8903,2,7914,6,7720,65],
 K:[8231,19,8348,8,8331,12,8429,31],Ca:[10263,23,10764,7,10371,14,10266,47],
 Cr:[9227,7,10235,2,10270,3,10534,11],Mn:[20501,15,22411,1,21510,6,23421,18],
 Fe:[70675,32,73850,10,72752,20,73677,49],Co:[1952,5,1870,2,1965,4,1937,8],
 Ni:[15831,31,15950,11,15861,19,16351,32],Cu:[12496,6,13597,1,13386,3,13441,9],
 Zn:[65749,31,61651,10,60254,25,59644,32],Cd:[168,7,210,1,154,3,147,9],
 Ba:[38457,6,40446,2,39681,4,39328,8]
};
for(const {el,id,before,after,removal} of d.rows){
 const i=(id-1)*2;assert.equal(before,pairs[el][i]/1000);assert.equal(after,pairs[el][i+1]/1000);
 assert.ok(before>0&&after>0&&after<before);
 assert(Math.abs((before-after)*100/before-removal)<1e-10);
}
const cases=[1,2,3,4].map(d.summarize);
assert.deepEqual(cases.map(s=>[s.peak.el,s.peak.after]),[['Al',.056],['Ni',.011],['Zn',.025],['Al',.065]]);
assert.equal(cases[1].low.el,'Cd');assert.equal(cases[1].low.removal.toFixed(3),'99.524');
console.log('Verified 60 pairs, 120 source values, 4 peak residues, case 2 minimum removal and CSV length.');
