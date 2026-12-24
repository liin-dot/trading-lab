// One source for the offline notebook and paper workbook.
module.exports=function printArchiveWorkbook({preview:p,categories,write}){
  const {hm,hTime,studyCases,studyThemes,marketData,studyDescription}=p;
  const title='# 历史研判 · 24 份现货案例与样本对照';
  const toc=categories.map(({id,title,index})=>'| '+(index+1)+' | ['+title+'](#field-'+id+') | '+studyThemes[id].title+' | [案例一](index.html#field/'+id+'/1) · [案例二](index.html#field/'+id+'/2) · [样本](index.html#sample/'+id+') |').join('\n');
  const intro=`${title}

[进入互动研判](index.html#field/price/1) · [交易基础](从零开始.md) · [技术课库](技术课库.md) · [来源与复核](行情来源.md) · [作业模板](learning/作业模板.md)

每个主题有两段定向选取的真实现货行情。案例用于解释机制与反例，不能把这两次结果当作发生频率。每个主题末尾另列同一资产的全年扫描，可在互动版交换资产、调整检验期限和取样间隔，导出逐条 CSV。

还可以跳到研讨课，逐项复算 [放量与突破幅度](#seminar-volume)、[长下影与旧低](#seminar-price)、[同步和后续变化](#seminar-markets)。

## 如何独立完成一份研判

1. 先看条件和截止时刻。表内时间为 UTC，标注的是小时柱起点。终点不计入该小时。价格与金额用 USDT，数量和主动买量用表头指定的基础资产。
2. 计算分组值，用原始精度确定分组。写下对后面四小时的预期，可以保留判断。说明证据、竞争解释和哪项新信息会改变你的结论。
3. 每次只展开一根。以下题目中的“期末收盘”只检查第 4 个小时的收盘。“期间最低”取 4 个小时的最低值。“平均波幅”使用全段 4 个相对波幅。
4. 核对计算和分组，保留错误原文。不要用后来价格的方向代替对证据质量的评价。文字复核按下列标准自行检查，也可将记录复制给教练。若阅读器自动展开答案，请在互动版完成首次研判。

| 复核项 | 可以直接核对 | 仍需补充 |
|---|---|---|
| 数据边界 | 有品种、单位、时间和比较窗口 | 仅有“很强”“明显放量”等形容 |
| 计算过程 | 写出分子、分母与未舍入的比较 | 用期末结果倒推期初定义 |
| 竞争解释 | 至少给一个能区分两种解释的证据 | 同一价格换几个名称重复计数 |
| 复盘 | 分开写原判、结果和下一次改进 | 看过结果之后改写原来的规则 |

## 技术分类

| 编号 | 主题 | 检验问题 | 互动练习 |
|---|---|---|---|
${toc}

### 全年对照的统一口径

从 2024 年 1 月 2 日 01:00 开始的小时柱起扫描，前 25 小时用作统一预备期。以 7 月 1 日 00:00 为分界，按每根柱的开盘时刻归属上、下半年。每个观察时点及其后 4 根必须都落在同一半年内，避免跨期结果混入。下半年可用前一期已经完成的记录描述背景。全年为两期的分子、分母分别相加。全文表格保留所有合格事件，所以相邻观察可能有重叠。

符合率只针对题设的结果。中位变化按检验资产在这段时间的收盘变化率计算，不计实际委托、费用或资金约束。同一批历史中既含案例也含统计样本，两期均为回顾性观察。所用分组线仅是教学定义。分组差异不能证明因果或交易收益。

`;
  function rawTable(symbol,idx,n){
    const records=marketData[symbol].slice(idx-n+1,idx+1);
    return ['| 开始 UTC | 开 | 高 | 低 | 收 | 数量 '+symbol+' | 主动买 '+symbol+' |',
      '|---|---:|---:|---:|---:|---:|---:|',
      ...records.map((r,j)=>'| '+[hTime(idx-n+1+j).slice(5),...r.slice(0,5),r[7]].join(' | ')+' |')].join('\n');
  }
  function quoteCase(id,k){
    const o=p.caseObservation(id,k),d=studyThemes[id],{symbol,i}=o,second=id==='markets'?'ETH':symbol;
    const table=rawTable(symbol,i,id==='volatility'?26:25)+(second!==symbol?'\n\n**同步 '+second+' 记录**\n\n'+rawTable(second,i,25):'');
    const inputs=p.casePrompt(o).map(([name,v])=>'- '+name+'　'+v).join('\n');
    const steps=[1,2,3,4].map(j=>`<details><summary>核对第 ${j} 小时</summary>

**${second}/USDT**　至 ${hTime(i+j+1)} UTC

${rawTable(second,i+j,1)}

${j<4?p.observationAt(o,j)+' 请保留截至此刻的一条判断，再展开下一根。':'最后一小时已结束。先写自己的结论，再核对讲评。'}

</details>`).join('\n\n');
    return `### 案例${k?'二':'一'}　${symbol}/USDT

[在互动版作答](index.html#field/${id}/${k+1})　·　观察截止 ${hTime(i+1)} UTC

${table}

**作答**　${d.target}（${d.unit}）是多少？应列入哪一组？请写出对后续四小时的原判、依据和反例。

<details><summary>提取输入与计算提示</summary>

${inputs}

${d.hint}

</details>

<details><summary>原判完成后核对分组</summary>

${p.caseSolution(o)} ≈ **${p.answerString(o)}**，应列入“${d.buckets[o.group]}”。

</details>

${steps}

<details><summary>四小时讲评与修订任务</summary>

${p.resultSentence(o,4)}

${p.caseDebriefs[id][k]}

**课堂拟稿**　“${p.annotatedPapers[id][k][0]}”

**教练批注**　${p.annotatedPapers[id][k][1]}

**按观察截止时刻重写**　${p.annotatedPapers[id][k][2]}

**书面复核**　${d.rubric}

</details>

`;
  }
  function sample(id){
    const [symbol]=studyCases[id],data=p.studyCounts(id,symbol,4,false);
    return data.flatMap((groups,i)=>groups.map((g,j)=>'| '+[['上半年','下半年','全年'][i],j+1,g.yes+' / '+g.n,g.n?hm(g.p*100,2)+'%':'—',g.n?hm(g.up*100/g.n,2)+'%':'—',g.n?hm(g.median*100,3)+'%':'—'].join(' | ')+' |')).join('\n');
  }
  const body=categories.map(({id,title,index})=>{
    const d=studyThemes[id],[symbol]=studyCases[id];
    return `<a id="field-${id}"></a>

## ${index+1}　${title} · ${d.title}

${studyDescription(id,symbol)}

- **第一组**　${d.buckets[0]}
- **第二组**　${d.buckets[1]}

**检验问题**　观察后 4 小时，${d.question}

${quoteCase(id,0)}${quoteCase(id,1)}### [全年样本对照](index.html#sample/${id})

${symbol}/USDT 作为条件资产。${id==='markets'?'检验 ETH/USDT。':''}观察期限 4 小时，全部合格时点。

| 分期 | 组别 | 符合 / 合格 | 符合率 | 期末收高率 | 期末变化中位数 |
|---|---|---:|---:|---:|---:|
${sample(id)}

${d.analysis}

${d.limitation}

[本类技术课](技术课库.md#${id}) · [切换参数和导出明细](index.html#sample/${id})

---

`;
  }).join('');
  function seminar(id){
    const x=p.stratifiedStudy(id,'BTC',4,false),t=x.config;
    const lines=x.layers.map(row=>'| '+[row.label,...row.groups.map(g=>g.yes+' / '+g.n+'（'+p.seminarPct(g.p)+'）'),row.total+' / '+x.n].join(' | ')+' |').join('\n');
    const formula=p.seminarArithmetic(x).map((f,i)=>'- 第'+(i?'二':'一')+'组　'+f).join('\n');
    return `<a id="seminar-${id}"></a>

## 研讨课　${t.title}

[根据条件重算并导出分层明细](index.html#seminar/${id}) · [复查两组定义](#field-${id})

${t.problem}

**课堂口径**　BTC/USDT 为条件资产，${id==='markets'?'检验 ETH/USDT，':''}2024 年全部合格时点，后续 4 小时。${studyThemes[id].universe}

- 第一组　${studyThemes[id].buckets[0]}
- 第二组　${studyThemes[id].buckets[1]}

**检验问题**　${studyThemes[id].question}

${t.method}

${p.layerDescription(x)}

| ${t.name} | 第一组符合 / 合格 | 第二组符合 / 合格 | 共同权重 |
|---|---:|---:|---:|
${lines}

**讨论**　${t.challenge}${t.redo}

<details><summary>核对计算与参考结论</summary>

共同权重按每层两组的总数除以全年合计。每组都用这三项相同的权重，分别乘以各自的层内比例后相加。分层线的等号归到较低一层。

${formula}

${p.seminarSummary(x)}

${p.seminarAnswer(x)}

${p.spreadNote(x)}

${t.boundary}

</details>

---

`;
  }
  const appendix=`<a id="seminar"></a>

# 研讨课 · 把两组的构成放在一起比较

若第一组与第二组本来就有不同的起始条件，总比例会同时反映这些差异。以下将两组记录合起来，按这个总体的分层构成做[直接标准化](${p.weightingSource})。计算只用于描述已知样本。不同分层可能得到不同的结果，遇到没有可比记录的层就不报告统一权重后的总体差值。

`+Object.keys(p.seminars).map(seminar).join('');
  write('历史研判.md',intro+body+appendix);
};
