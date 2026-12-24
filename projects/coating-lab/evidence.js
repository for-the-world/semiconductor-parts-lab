/* Transcribed from CN118086820B [0097] and CN117626159A [0049], [0056].
   Keep the two populations separate. Unit conversions are display only. */
const Evidence = (() => {
  const spec = {
    dual:{
      ref:'CN118086820B', caption:'双层涂层', title:'低粗糙度耐刻蚀氧化钇涂层',
      url:'https://patentimages.storage.googleapis.com/86/06/a2/cc9b463925c012/CN118086820B.pdf#page=8',
      source:'PDF 第 8 页，段落 [0097]', cols:[
        ['SPS 层孔隙率','%',2],['结合强度','MPa',0],['介电','kV/mm',2],
        ['表面粗糙度','μm',2],['刻蚀速率','nm/min',2]
      ],records:[
        ['实施例 1',0.48,19,20.34,2.01,4.41],
        ['实施例 2',0.51,18,19.62,2.04,4.80],
        ['实施例 3',0.47,19,22.77,2.00,4.18],
        ['实施例 4',0.47,19,22.89,2.04,4.66],
        ['实施例 5',0.45,19,23.04,2.02,4.01],
        ['实施例 6',0.45,19,23.05,2.00,4.10],
        ['对比例 1',0.53,15,20.41,2.17,5.09],
        ['对比例 2',0.59,16,18.17,2.33,5.26],
        ['对比例 3',0.58,18,17.82,2.36,5.32]
      ],
      notes:['两层喷涂前均有原料预处理。','改变基体热处理及两层的原料预处理条件。','两层原料预处理条件与实施例 1 不同。','在实施例 3 的流程上增加涂后热处理。','涂后热处理条件见专利 [0078]。','涂后热处理条件见专利 [0083]。','按专利 [0084] 的对照定义，基体仅预热。','按专利 [0088] 的定义，省略 APS 原料预处理。','按专利 [0092] 的定义，省略 SPS 浆料预处理。'],
      warning:'孔隙率专指 SPS 层。“介电”沿用原表列名，不能按无量纲介电常数解读。表内各实施例的工艺不完全相同。',
      pair:[0,8]
    },
    phase:{
      ref:'CN117626159A', caption:'晶相与刻蚀', title:'高纯度立方相氧化钇涂层',
      url:'https://patentimages.storage.googleapis.com/9b/5b/0f/4d17b4678adf99/CN117626159A.pdf#page=6',
      source:'PDF 第 6 页，表 1 与表 2',cols:[
        ['涂层孔隙率','%',2],['立方相体积分数','%',2],['单斜相体积分数','%',2],['刻蚀速率','nm/min',2]
      ],records:[
        ['实施例 1',1.50,92.19,7.81,2.75],
        ['实施例 2',0.60,100.00,0.00,2.10],
        ['实施例 3',0.75,100.00,0.00,1.45],
        ['实施例 4',0.65,100.00,0.00,1.50],
        ['APS 对照',2.75,92.55,7.45,5.50]
      ],
      notes:['SPS 样件，表中同时报告立方相和单斜相。','SPS 样件，悬浮液固含量与实施例 1 不同。','SPS 样件，喷涂功率与实施例 1 不同。','SPS 样件，气体流量与实施例 1 不同。','专利列作 APS 的粉末喷涂对照样件。'],
      warning:'4 个 SPS 实施例与 1 个 APS 对照。这是另一项研究。孔隙率指该项研究的涂层值，不与双层研究合并排名。',
      pair:[1,2]
    }
  };
  const thickness={aps:170,sps:60}; // CN118086820B [0059], [0060], μm
  const fmt=(set,j,v)=>v.toFixed(set.cols[j][2]);
  const delta=(set,i,r,j)=>{
    const v=set.records[i][j+1],ref=set.records[r][j+1],unit=set.cols[j][1];
    const diff=Number((v-ref).toFixed(set.cols[j][2]));
    return {diff, unit:unit==='%'?'个百分点':unit, relative:ref===0?null:diff/ref*100};
  };
  const csv=set=>[
    ['来源','样件',...set.cols.map(([n,u])=>n+' ('+u+')')],
    ...set.records.map(([name,...row])=>[set.ref,name,...row.map((v,j)=>fmt(set,j,v))])
  ].map(row=>row.join(',')).join('\r\n');
  return {spec,thickness,fmt,delta,csv};
})();
if(typeof module!=='undefined')module.exports=Evidence;
