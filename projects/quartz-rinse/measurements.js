/* CN115069636A, 说明书 [0032], PDF 第 5 页。每行依次为清洗前、后，单位 ppb。
   把 HTML、动画与 CSV 统一到同一份数据。按原表显示三位小数。 */
const QuartzData = (() => {
  const elements = ["Li","Na","Mg","Al","K","Ca","Cr","Mn","Fe","Co","Ni","Cu","Zn","Cd","Ba"];
  const cases = [
    {id: 1, minutes: 30, blend: "单组分 A",
     before: [0.526, 5.090, 6.456, 7.609, 8.231, 10.263, 9.227, 20.501, 70.675, 1.952, 15.831, 12.496, 65.749, 0.168, 38.457],
     after:  [0.007, 0.032, 0.005, 0.056, 0.019, 0.023, 0.007, 0.015, 0.032, 0.005, 0.031, 0.006, 0.031, 0.007, 0.006]},
    {id: 2, minutes: 90, blend: "双组分 A + B，比例一",
     before: [0.425, 5.195, 6.147, 8.903, 8.348, 10.764, 10.235, 22.411, 73.850, 1.870, 15.950, 13.597, 61.651, 0.210, 40.446],
     after:  [0.001, 0.009, 0.002, 0.002, 0.008, 0.007, 0.002, 0.001, 0.010, 0.002, 0.011, 0.001, 0.010, 0.001, 0.002]},
    {id: 3, minutes: 90, blend: "双组分 A + B，比例二",
     before: [0.416, 5.128, 6.325, 7.914, 8.331, 10.371, 10.270, 21.510, 72.752, 1.965, 15.861, 13.386, 60.254, 0.154, 39.681],
     after:  [0.005, 0.014, 0.012, 0.006, 0.012, 0.014, 0.003, 0.006, 0.020, 0.004, 0.019, 0.003, 0.025, 0.003, 0.004]},
    {id: 4, minutes: 90, blend: "单组分 B",
     before: [0.423, 5.329, 6.453, 7.720, 8.429, 10.266, 10.534, 23.421, 73.677, 1.937, 16.351, 13.441, 59.644, 0.147, 39.328],
     after:  [0.009, 0.058, 0.019, 0.065, 0.031, 0.047, 0.011, 0.018, 0.049, 0.008, 0.032, 0.009, 0.032, 0.009, 0.008]}
  ];
  const rows = cases.flatMap(c => elements.map((el, k) => ({
    id:c.id, el, before:c.before[k], after:c.after[k],
    removal:(1-c.after[k]/c.before[k])*100
  })));
  const select = id => rows.filter(x=>x.id===Number(id));
  const summarize = id => ({
    peak: select(id).reduce((a,b)=>a.after>b.after?a:b),
    low: select(id).reduce((a,b)=>a.removal<b.removal?a:b)
  });
  const csv = () => ['来源,实施例,元素,清洗前(ppb),清洗后(ppb),去除率(%)',
    ...rows.map(x=>['CN115069636A [0032]',x.id,x.el,x.before.toFixed(3),x.after.toFixed(3),x.removal.toFixed(5)].join(','))
  ].join('\r\n');
  return {elements, cases, rows, select, summarize, csv};
})();
if(typeof module!=='undefined')module.exports=QuartzData;
