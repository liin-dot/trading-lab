// Printed companion. Never print blind answers or their future bars here.
module.exports=function printJianghe(v,{docs,rev}){
  const {jhLessons,jhPractice,jhWalkNotes,jhCases,jhTests,jhStudyDefs,jhStats,jhDefault,marketData,hTime,hm}=v;
  const price=n=>hm(n);
  const reference=id=>'['+docs[id].title+'](index.html#jianghe/cards/'+id+')';
  const lines=(asset,first,last)=>[
    '| 开始时间 UTC | 开 | 高 | 低 | 收 |',
    '|---|---:|---:|---:|---:|',
    ...marketData[asset].slice(first,last+1).map((row,i)=>'| '+hTime(first+i)+' | '+row.slice(0,4).map(price).join(' | ')+' |')
  ].join('\n');
  const first=`# 江河裸 K 专项

原作　交易员江河　·　整理　Trader_TX　·　看盘练习室非官方现货教学改编

[固定版本 ${rev.slice(0,7)}](https://github.com/caszas/trader-jianghe-trading-system/tree/${rev}) · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) · [资料及改编说明](references/jianghe/NOTICE.md) · [行情来源](行情来源.md)

[开始互动课](index.html#jianghe/1) · [条件论](条件论.md) · [选一道独立盲练](#blind) · [查看六种检验](#sample) · [在知识库查原文](index.html#jianghe/cards/overview)

想把观察写成系统，可以直接进入[条件论 · 分清四类条件](index.html#jianghe/conditions/1)。先判断何时等待、触发或撤销，再用[固定样本对照](index.html#jianghe/conditions/3)检验加分项。讲义中的十二章、结构题号与这组独立练习分别记录。

先读一个有时限的问题，再换一张图验证自己的方法。课本里的 R 段是整理者转写的发言，I、A1、A2、E、B 包括方法解读、应用、执行和边界。本讲义的固定分段、数值门槛和费用假设由本项目编写。所有练习仅作纸面模拟。

## 共用案例 · 两次冲过同一条线

2024 年 9 月 23 日 19:00 UTC，ETH/USDT 现货。下表从前一天 18 时开始，时刻标在每根小时柱的起点，价格单位为 USDT。可用纸遮住后面的记录，分四次读到 03、13、16 和 18 时柱结束。

${lines('ETH',6378,6402)}

先从 22 日 22 时低点 2,524.58 找到 23 日 03 时高点 2,687.24。13 时最低 2,631.45，暂作回撤低点。当日 16 时和 18 时的最高都穿过了 03 时前高。分别比较收盘与前高、实体上沿、此前 24 小时最高价。只使用对应时刻已经出现的数据。

[与原研判的两个 6 小时区间比较](index.html#field/structure/2)。研判题的观察时刻相同，分段口径不同。

## 章节

${jhLessons.map((l,i)=>(i+1)+'. ['+l.title+'](#chapter-'+(i+1)+')').join('\n')}

`;
  const chapters=jhLessons.map((l,i)=>{
    const ex=jhPractice[i];
    return `<a id="chapter-${i+1}"></a>
## 第 ${i+1} 章　${l.title}

**${l.question}**　[打开交互图](index.html#jianghe/${i+1})

${l.idea}

**回看共用案例**　${jhWalkNotes[i]}

${i===10?'**模拟数量**　单位损失 = 买价 × (1 + 单边费率) − 失效卖价 × (1 − 单边费率)。取预算除以单位损失、现金除以含费买价两者中的较小值，向下保留四位。若给第二笔分配额度，先扣除第一笔已占用的现金和风险预算。\n\n':''}**独立判断**　${l.quiz}

${l.choices.map((t,k)=>'- '+('ABC'[k])+'　'+t).join('\n')}

<details><summary>核对独立判断</summary>

**${'ABC'[l.correct]}**　${l.why}

</details>

### 换图验证 · ${ex.asset}/USDT · 截至 ${hTime(ex.end+1)} UTC

${ex.question}

${lines(ex.asset,ex.end-24,ex.end)}

<details><summary>核对换图推演</summary>

${ex.answer}

</details>

**书面作业**　${l.task}

资料对读　${l.refs.map(reference).join(' · ')}

[检查本章相关条件](index.html#jianghe/sample/${ex.test+1})

`;
  }).join('');
  const blind=`<a id="blind"></a>
## 结构盲练

每题先给 21 根已完结小时线。点图或选择柱号，取第 1～7 根最低为 A、第 8～14 根最高为 B、第 15～20 根最低为 C，同价取最早。B 的区域从实体顶到最高，C 的区域从最低到实体底。这个约定仅用于练习标记一致性。

1. 记录第 21 根的最高和收盘与 B 的关系。写下四小时后的预期，允许保留判断。
2. 写两条可核对的事实、撤销条件和模拟方案。等待时说明什么会让你改变看法及何时停止观察。
3. 锁定原判后先核对取点。逐小时揭晓，可在推进前补记本小时的证据。到期复盘哪些条件成立、哪些仍不确定，另记方向和执行偏差。
4. 用“复制给教练”提交文字。若币种、时刻或依据不明确，先补这些信息。资料和笔记留在本地，页面不会自动发送。

| 题目 | 市场 | 原判截止 UTC |
|---|---|---|
${jhCases.map(([a,t],i)=>'| [第 '+(i+1)+' 题](index.html#jianghe/blind/'+(i+1)+') | '+a+'/USDT | '+hTime(t+1)+' |').join('\n')}

<a id="sample"></a>
## 六种课堂检验

全年的 BTC、ETH 各有 8,784 根小时线。每种条件可比较 1、4、12 小时和两种间隔，共 72 组设置。以下为 ETH/USDT 间隔 24 小时，观察 4 小时的复算。分子为期末收盘严格高于确认收盘的次数，分母为组内所有符合条件的时点。持平留在分母。数值未扣费用。

年初预留 25 小时作背景，第六项需要 26 小时。间隔从每半年第一次满足筛选的时点开始，两组合并计时，下半年重新计间隔。回看允许跨半年，确认和观察期末留在同一半年内。第一项先对盘中越高取间隔，随后才筛收盘突破。其他各项对满足全部前提的时点取间隔。切换期限时重新选样。

`;
  return first+chapters+blind+jhTests.map((title,i)=>{
    const def=jhStudyDefs[i],stats=jhStats({...jhDefault(),test:i});
    const cell=g=>g.n?g.yes+' / '+g.n+'（'+hm(g.p*100,1)+'%）':'无样本';
    return `### ${i+1}. [${title}](index.html#jianghe/sample/${i+1})

${def[0]}

| 时段 | ${def[1]} | ${def[2]} |
|---|---:|---:|
${stats.map(([a,b],k)=>'| '+['上半年','下半年','全年'][k]+' | '+cell(a)+' | '+cell(b)+' |').join('\n')}

`;
  }).join('')+'第一项全年继续收高组为 18 / 40，未继续收高组为 18 / 46。上半年第一组比例更高，下半年方向相反。不同设置会重复使用相同事件，不能把各行相加当作独立样本。检验只比较一年的条件频率，无法从中认定存在稳定盈利优势。\n';
};
