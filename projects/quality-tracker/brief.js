/* Reports share one case model with the screen and the example files. */
const Brief=(()=>{
 const Q=typeof module!=='undefined'?require('./case.js'):CaseLab;
 const warning='教学模拟 · QT-04 · 全部计数、时限、角色、变更及客户场景均为虚构。不能用于生产放行。';
 const sources=[
   ['静电吸盘清洗背景 · CN117415091A','https://patents.google.com/patent/CN117415091A/zh'],
   ['静电吸盘颗粒检测背景 · CN107863304A','https://patents.google.com/patent/CN107863304A/zh'],
   ['ASQ · 8D 问题解决法','https://asq.org/quality-resources/eight-disciplines-8d'],
   ['AIAG · APQP 变更管理与评审','https://blog.aiag.org/our-presale-for-the-new-apqp-3rd-edition-and-standalone-control-plan-is-finally-here-1'],
   ['AIAG · 控制计划','https://www.aiag.org/training-and-resources/manuals/details/CP-1'],
   ['NIST · 两水平全因子设计','https://www.itl.nist.gov/div898/handbook/pri/section3/pri3331.htm']
 ];
 const phase1='您好，已收到 A2 上机后的颗粒异常反馈。首轮 12 片中，A2 有 6 片超限，A1 暂未发现超限。两批清洗件均有涉及，机台、装配组与托盘在首轮同时变化，现阶段还不能把异常归因于清洗。建议先暂停相关件放行，保留监控片原始图谱、件号、装配与上机履历。我们将在两小时后同步影响范围及复验安排。';
 function verdict(s){
   const d=Q.status(s).data;
   const fail=Q.follow(s.counts).filter(r=>r.y>Q.limit).map(r=>r.id+'（'+r.y+' 个）');
   const count='已录入 '+d.done+' / 12 片。';
   const stat=d.done?'已填记录平均新增 '+Q.f(d.average)+' 个，最高 '+d.peak+' 个。':'';
   if(d.fail)return count+stat+'超限 '+fail.join('、')+'。建议暂停变更，隔离相关件，保留原始记录并重新核对原因。';
   if(!d.ok)return count+stat+'验证尚未完成。补齐数据并逐片复核后再评审。';
   if(!s.actions[2].done)return count+stat+'计数均在上限内，前序风险与变更评审仍需补齐。';
   return count+stat+'当前读数满足教学限值。'+(Q.status(s).closed?'演练记录已归档，实际实施仍需授权。':'仍需核对试行证据、客户反馈和文件状态。')
 }
 function update(s){
   const next=Q.status(s).closed?'建议按约定周期继续监控，发生异常及时通报。':'我们将在两小时后同步复核进度和后续安排。';
   return '您好，现同步静电吸盘上机后的核查进展。交叉复验中，T1 的 8 片均未超限，T2 的 8 片均超限。更换衬垫后计数下降，目前优先核查转运接触环节。颗粒来源和顺序影响仍待确认。\n\n'+verdict(s)+'\n\n'+next
 }
 function disciplines(s){
   return [
     ['D1','组建团队','产品工程师协调进度，质量工程师核对计数与追踪范围，工艺和设备人员组织隔离复验，客户接口人负责阶段沟通。'],
     ['D2','描述问题','M01–M12 以每片新增颗粒数为响应，教学上限 20 个。L01、L02 各超限 3 / 6，A1 超限 0 / 6，A2 超限 6 / 6。首轮机台、装配组和托盘完全混杂。'],
     ['D3','临时遏制','建议暂停相关件放行，核对在用、在途与库存清单，保全监控片前后图、部件履历与装配记录。指定对接人，约定首轮两小时反馈。'],
     ['D4','原因与漏检','X01–X16 的两轮交叉复验中，T1、T2 平均每片分别新增 8.5、39.5 个。P01–P12 的旧垫、新垫、旧垫、新垫四轮均值依次为 40、9、40、9。优先复核 T2 衬垫及接触转移路径。旧表单缺少衬垫履历和状态复核项。固定顺序、残留及颗粒物性仍需独立排查。'],
     ['D5','纠正方案','CR-04 拟更换 T2 衬垫，新增编号、状态、更换履历和使用前复核。先评审材料相容性、二次污染及试行权限，再限定范围试行。若任一片超限，暂停试行并按受控预案回退，禁用可疑旧垫。'],
     ['D6','效果验证',verdict(s)],
     ['D7','防止再发','复核作业指导书、控制计划及岗位培训，检查其他同类托盘的适用性。按部件号、托盘号、衬垫号和版本追溯。变更后按约定持续监控，有超限即重新调查。'],
     ['D8','复盘与认可',Q.status(s).closed?'演练复盘已记录。感谢产品、质量、工艺与客户接口团队协作。保留未决机制问题和后续复查责任，演练归档不替代真实审批。':'记录仍处于“'+Q.status(s).label+'”。待风险与验证资料齐备后，复盘经验、记录团队贡献与后续责任。']
   ]
 }
 const indent=x=>String(x).split(/\r\n?|\n/).map(line=>'    '+line).join('\n');
 function markdown(s){
   const q=Q.status(s);
   return ['# QT-04 · 静电吸盘颗粒异常阶段报告','',warning,'',
    '**CR-04　'+q.label+'　/　'+q.step+' 项已确认，共 5 项**','',
    ...disciplines(s).flatMap(([id,name,text])=>['## '+id+' · '+name,'',text,'']),
    '## CR-04 · 变更节点','',
    ...s.actions.flatMap((a,i)=>['### G'+(i+1)+' · '+Q.rules[i][0]+' · '+(a.done?'模拟确认':'待复核'),'',Q.rules[i][3],'',indent('责任人　'+(a.owner||'待填')+'　　时限　'+(a.due||'待填')+'\n证据　'+(a.evidence||'待补充')),'']),
    '## 逐片监控记录','',
    '|记录|验证批|机台|装配|新增颗粒数|判定|','|---|---|---|---|---:|---|',
    ...Q.follow(s.counts).map(r=>'|'+[r.id,r.lot,r.tool,r.crew,r.y??'未测',r.y==null?'待填':r.y>Q.limit?'超限':'符合'].join('|')+'|'),'',
    '## 复核备注','',indent(s.notes||'暂无补充。'),'',
    '## 操作记录（最近 200 项）','',indent(s.history.join('\n')),'',
    '## 客户阶段回复草稿','',update(s),'',
    '## 方法与边界','',
    '五项评审为教学案例自定义，借鉴 APQP 的风险与变更管理。阈值、样本量和时限均非行业标准。专利仅用于理解技术背景，未使用现场数据。','',
    ...sources.map(([title,href])=>'- ['+title+']('+href+')')
   ].join('\n')
 }
 function csv(s){return Q.csv([...Q.initial,...Q.crossed,...Q.swapped,...Q.follow(s.counts)])}
 function draft(s,first=false){return [warning,'',first?'首轮回复练习':'阶段进度练习','',first?phase1:update(s)].join('\r\n')}
 return {warning,sources,phase1,update,verdict,disciplines,markdown,csv,draft}
})();
if(typeof module!=='undefined')module.exports=Brief;
