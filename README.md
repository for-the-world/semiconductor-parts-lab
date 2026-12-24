[![半导体设备零部件工程作品集 · Parts Lab](assets/cover.jpg)](https://for-the-world.github.io/semiconductor-parts-lab/)

# 半导体设备零部件工程作品集

[**在线打开作品集**](https://for-the-world.github.io/semiconductor-parts-lab/)　·　[连续播放 4 支短片，合计 05:39](https://for-the-world.github.io/semiconductor-parts-lab/?film=1)　·　[按步骤复现案例](https://for-the-world.github.io/semiconductor-parts-lab/#guide)　·　[下载离线版](https://github.com/for-the-world/semiconductor-parts-lab/archive/refs/heads/main.zip)

一组面向半导体设备零部件的工程分析练习。从清洗后的一项金属残留开始，依次看涂层性能、试验设计和上机后的颗粒异常。每支短片都配有交互页面，读者可以核对数据、改变假设并导出分析记录。

> **数据说明**　前两期引用公开专利中的读数。第三期把公开读数、假设值和模拟试验分开呈现。第四期为完整虚构案例。所有动画均为原理示意，未开展实际产线试验或客户项目。

## 选择项目

| 短片 | 关键问题 | 交互演示 | 项目介绍和源码 |
| --- | --- | --- | --- |
| [01:00 ▶](https://for-the-world.github.io/semiconductor-parts-lab/?film=1) | 哪组石英件的最高金属残留最低？ | [查看热力图](https://for-the-world.github.io/semiconductor-parts-lab/projects/quartz-rinse/#data) | [01 清洗](projects/quartz-rinse/) |
| [01:16 ▶](https://for-the-world.github.io/semiconductor-parts-lab/?film=2) | 低孔隙率就意味着低刻蚀速率吗？ | [拆解双层涂层](https://for-the-world.github.io/semiconductor-parts-lab/projects/coating-lab/#stack) | [02 涂层](projects/coating-lab/) |
| [01:35 ▶](https://for-the-world.github.io/semiconductor-parts-lab/?film=3) | 缺一个试验组合会改变什么判断？ | [拖动缺失值](https://for-the-world.github.io/semiconductor-parts-lab/projects/process-doe/#gap) | [03 试验设计](projects/process-doe/) |
| [01:48 ▶](https://for-the-world.github.io/semiconductor-parts-lab/?film=4) | 六片超限能否归因于清洗？ | [追溯部件去向](https://for-the-world.github.io/semiconductor-parts-lab/projects/quality-tracker/#trace) | [04 质量追踪](projects/quality-tracker/) |

## 四个可复现的判断

### 01　石英件清洗与残留分析

[![流水冲洗透明石英环](assets/quartz-rinse.webp)](https://for-the-world.github.io/semiconductor-parts-lab/?film=1)

**从去除率回到残留量。** 切换到清洗后浓度，点击实施例 2 的 Ni。镍浓度由 15.950 降到 0.011 ppb。即便去除率约为 99.93%，镍仍是这一组残留最高的元素。

四组中，实施例 2 的最高残留最低。配方与时长同时变化，单靠这张表无法分离时长的影响。

数据取自 [CN115069636A 表 0032](https://patents.google.com/patent/CN115069636A/zh)。可导出 4 个实施例 × 15 种元素的前后读数和空白验证计划。

[分析 60 对读数](https://for-the-world.github.io/semiconductor-parts-lab/projects/quartz-rinse/#data)　·　[查看验证计划](https://for-the-world.github.io/semiconductor-parts-lab/projects/quartz-rinse/#test)　·　[方法、限制和代码](projects/quartz-rinse/README.md)

### 02　氧化钇等离子喷涂

[![喷涂颗粒撞击涂层表面的剖面示意](assets/coating-lab.webp)](https://for-the-world.github.io/semiconductor-parts-lab/?film=2)

**找一对能检验判断的样件。** 进入性能对比，选择「晶相与刻蚀」，比较实施例 2 和 3。孔隙率从 0.60% 增至 0.75%，刻蚀速率却从 2.10 降至 1.45 nm/min。

这对样件说明单靠孔隙率无法排出耐刻蚀性的先后。另一个页面的截面为合成图，只用于练习测量。

两份专利共 14 组样件、65 个性能读数。[CN118086820B](https://patents.google.com/patent/CN118086820B/zh) 与 [CN117626159A](https://patents.google.com/patent/CN117626159A/zh) 分开展示。可导出孔隙测量表和性能比较简报。

[对比样件](https://for-the-world.github.io/semiconductor-parts-lab/projects/coating-lab/#compare)　·　[测量孔隙](https://for-the-world.github.io/semiconductor-parts-lab/projects/coating-lab/#pores)　·　[拆解涂层](https://for-the-world.github.io/semiconductor-parts-lab/projects/coating-lab/#stack)　·　[方法、限制和代码](projects/coating-lab/README.md)

### 03　工艺 DOE · 缺失的第四组

[![双因素试验的四种组合与交互作用图](assets/process-doe.webp)](https://for-the-world.github.io/semiconductor-parts-lab/?film=3)

**用一个缺失值检验工艺判断。** 将第四组的假设值从 0.80 调至 2.10 nm/min。两条平行线变成相反的斜率，固含量在两种功率下的影响分别为 −0.65 和 +0.65 nm/min。

平均效应为零仍可能存在交互作用。第四个值是假设，后续效应分析另用一套模拟数据。

以 [CN117626159A 表 2](https://patents.google.com/patent/CN117626159A/zh) 的前三组为起点。完整演练使用 2 × 2 随机区组设计，支持 [CSV 计划](projects/process-doe/examples/blank-plan.csv)、区间估计、残差图和[示例简报](projects/process-doe/examples/simulation.md)。

[调整缺失值](https://for-the-world.github.io/semiconductor-parts-lab/projects/process-doe/#gap)　·　[生成试验表](https://for-the-world.github.io/semiconductor-parts-lab/projects/process-doe/#plan)　·　[查看效应](https://for-the-world.github.io/semiconductor-parts-lab/projects/process-doe/#effects)　·　[方法、限制和代码](projects/process-doe/README.md)

### 04　静电吸盘颗粒异常追踪

[![静电吸盘和带有颗粒标记的监控片](assets/quality-tracker.webp)](https://for-the-world.github.io/semiconductor-parts-lab/?film=4)

**决定何时可以关闭一项异常。** 先在上机追溯中切换机台和装配组，两种分组都能解释首轮差异。查看交叉复验，再进入变更追踪，开启「模拟复发」。

最后一片从 8 升到 28，虽然均值仅 10.7，单片仍超过模拟上限 20。流程退回 G2，8D 报告同步更新。

52 条模拟记录覆盖首轮追溯、交叉复验、交替换垫和变更验证。G1–G5 为自定义练习节点，借鉴 APQP 的变更管理思路。[查看模拟复发后的 8D 阶段报告](projects/quality-tracker/examples/reopened-8D.md)。

[核对履历](https://for-the-world.github.io/semiconductor-parts-lab/projects/quality-tracker/#trace)　·　[交叉复验](https://for-the-world.github.io/semiconductor-parts-lab/projects/quality-tracker/#test)　·　[模拟复发](https://for-the-world.github.io/semiconductor-parts-lab/projects/quality-tracker/#change)　·　[打开 8D](https://for-the-world.github.io/semiconductor-parts-lab/projects/quality-tracker/#report)　·　[方法、限制和代码](projects/quality-tracker/README.md)

## 运行与复核

**浏览。** 解压完整仓库，使用近期的 Chrome 或 Edge 打开根目录的 [index.html](index.html)。展示页没有构建步骤、统计脚本或外部字体。视频为 1080p、24 fps、无声 MP4，选择播放后才会加载。每个项目的动画页还提供章节、进度和倍速控制。导入和分析文件都在浏览器本地完成。

**复核。** 使用 Node.js 运行以下命令。第一条不需要安装依赖，检查数据计算、各项目入口和媒体文件。第二条需要可用的 `playwright-core` 和支持 H.264 的浏览器，可用环境变量 `CHROME_PATH` 指定 Chrome 路径。

```sh
node scripts/check.cjs
node scripts/smoke.cjs
```

- [assets](assets/) 提供首页交互、样式和插图。静电吸盘示意与第四期共用 Canvas 绘图代码。
- [films](films/) 存放四支短片。[scripts/posters.cjs](scripts/posters.cjs) 用各项目的绘图函数生成海报。
- [projects](projects/) 存放四个独立项目。各自的 README 说明计算方法、数据引用、导出和视频渲染步骤。

## 使用范围与许可

作品在 AI 辅助下整理、编程和可视化，用于学习、复算和技术交流。数据只在各自的试验条件内解释，模拟限值与流程不构成操作规程、验收依据或认证结论。公开资料的引用不代表与相关机构存在合作关系。

本仓库的原创代码和可视化作品采用 [MIT 许可](LICENSE)。各子项目保留其许可声明。第三方资料及相关权利归原权利人所有。
