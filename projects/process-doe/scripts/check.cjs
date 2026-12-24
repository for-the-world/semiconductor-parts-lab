// Pure Node.js. All comparisons use full precision before display rounding.
const assert=require('node:assert/strict'),D=require('../doe.js');
const close=(x,y,eps=1e-9)=>assert(Math.abs(x-y)<eps,x+' vs '+y);
assert.deepEqual(D.patent,[2.75,2.10,1.45,null]);
assert.deepEqual(D.levels,[[10,20],[20,20],[10,30],[20,30]]);
assert.deepEqual(D.example4,{solid:10,power:20,y:1.5,gas:[35,25]});
assert.throws(()=>D.calc(D.patent));
close(D.parallel,.80);
for(let i=0;i<=400;i++){
 const v=i/100,h=D.hypothetical(v);
 close(h.AB,(v-.8)/2);close(h.A,(v-2.1)/2);close(h.B,(v-3.4)/2);
 close(h.did,2*h.AB);close(h.lo,-.65);close(h.hi,v-1.45)
}
assert.throws(()=>D.hypothetical(null));
const d=D.analyse(D.demo());
[2.50,1.90,1.30,1.90].forEach((v,j)=>close(d.m[j],v));
close(d.A,0);close(d.B,-.6);close(d.AB,.6);close(d.grand,1.9);
close(d.sse,.00355);close(d.df,6);close(d.half,.03436340954);
close(d.ci('hi')[0],.6-Math.SQRT2*d.half);
assert.deepEqual(D.demo().map(r=>r.cell+1),[2,3,1,4,2,4,1,3,1,3,2,4]);
for(let n=2;n<=8;n++){
 for(let seed of [0,4321,1631,999999999]){
   const rows=D.plan(n,seed);
   assert.deepEqual(rows,D.plan(n,seed));
   for(let b=0;b<n;b++)assert.deepEqual(rows.slice(b*4,b*4+4).map(r=>r.cell).sort(),[0,1,2,3]);
   assert.throws(()=>D.analyse(rows));
   // y = 10 + 1.5A - 0.5B + 2AB + day. Effects equal twice the coefficients.
   rows.forEach(r=>{const a=r.cell%2?1:-1,b=r.cell>=2?1:-1;r.y=10+1.5*a-.5*b+2*a*b+r.block});
   const stats=D.analyse(rows);
   close(stats.A,3);close(stats.B,-1);close(stats.AB,4);close(stats.sd,0);assert.equal(stats.ci('AB'),null);
   assert.equal(stats.df,3*(n-1));
   const raw=D.csv(rows,seed,'自主录入'),[head,...reordered]=raw.split('\r\n');
   const reimport=D.parse('\ufeff'+[head,...reordered.reverse()].join('\n'));
   assert.deepEqual(reimport.rows,rows);
   rows[1].y+=.35;rows[2].y-=.26;
   const out=D.analyse(rows);
   const total=rows.reduce((s,r)=>s+(r.y-out.grand)**2,0);
   const treatments=n*(out.A**2+out.B**2+out.AB**2);
   const blocks=4*out.blocks.reduce((s,m)=>s+(m-out.grand)**2,0);
   close(total,treatments+blocks+out.sse);
   for(let k of ['A','B','AB','lo','hi'])close(out.ci(k).reduce((a,b)=>a+b)/2,out[k]);
 }
}
const raw=D.csv(D.demo(),D.seed0,'模拟练习'),s=raw.split('\r\n');
assert.equal(D.parse(raw).kind,'模拟改写');
assert.throws(()=>D.parse(raw.replace('B1-R1','B2-R3')));
assert.throws(()=>D.parse(raw.replace('B1-R1,20,20','B1-R1,20,30')));
assert.throws(()=>D.parse(raw.replace(s[1],s[2])));
assert.throws(()=>D.parse(raw.replace('1.83','=2+2')));
assert.throws(()=>D.parse(raw.split('\n').slice(0,-1).join('\n')));
assert.equal(D.parse(D.csv(D.plan(),4321,'自主录入')).rows[0].y,null);
for(const v of ['NaN','1e3','1.2.3','-1','1.0000001','10001'])assert.throws(()=>D.measure(v));
for(const v of [0,0.000001,10000])assert.equal(D.measure(String(v)),v);
console.log('PASS: 401 scenarios, 28 blocked plans, synthetic estimates, error decomposition, intervals, CSV validation');
