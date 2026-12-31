// The diagram is cut off at the trigger. None of the five blind exercises print answers.
const assert=require('node:assert/strict');
function exampleFigure(v,m,r){
  const first=m.b-8,last=r.t,rows=v.marketData[m.asset].slice(first,last+1);
  const x=i=>58+(i-first)*56;
  const max=Math.max(...rows.map(b=>b[1])),min=Math.min(...rows.map(b=>b[2]));
  const y=p=>99+(max-p)*285/(max-min);
  const ink='#143c35',green='#087862',red='#bb4435',gray='#50625e';
  const label=(x,y,s,size=15,color=ink,weight=400,anchor='start')=>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${s}</text>`;
  const refs=[['触发线',m.high,'#225793'],['旧高',m.level,'#965811'],['回踩低点',m.low,'#9b3f36']];
  const marks=[[m.b,'突破'],[m.p,'回踩'],[r.t,'触发']];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="535" viewBox="0 0 1000 535" role="img" aria-labelledby="heading caption">
<title id="heading">ETH/USDT 现货，突破、回踩与触发</title>
<desc id="caption">2 月 9 日 08 时柱收过旧高，10 时柱首次回踩，11 时柱收过回踩柱高点。每根一小时，横轴是 UTC 开始时刻。</desc>
<rect width="1000" height="535" rx="18" fill="#fafcf9"/>
<g font-family="Microsoft YaHei, PingFang SC, sans-serif">
${label(30,38,'ETH/USDT 现货　·　2024-02-09',22,ink,700)}
${label(965,36,'每根 1 小时　/　价格单位 USDT',16,gray,400,'end')}
${marks.map(([i,title])=>`<rect x="${x(i)-23}" y="82" width="46" height="319" fill="#e1eee7" rx="5"/>${label(x(i),74,title,15,ink,600,'middle')}`).join('')}
${[2420,2440,2480,2500].map(p=>`<path d="M30 ${y(p)}H703" stroke="#cfdfd8" stroke-dasharray="4 4"/>${label(716,y(p)+5,v.hm(p,0),14,gray)}`).join('')}
${rows.map(([o,h,l,c],j)=>{
    const col=c>=o?green:red,i=first+j,cx=x(i);
    return `<g stroke="${col}" stroke-width="2"><path d="M${cx} ${y(h)}V${y(l)}"/><rect x="${cx-12}" y="${y(Math.max(o,c))}" width="24" height="${Math.max(1.7,Math.abs(y(c)-y(o)))}" fill="${c>=o?col:'#fff'}"/></g>${label(cx,425,v.hTime(i).slice(11),14,gray,400,'middle')}`;
  }).join('')}
${refs.map(([title,p,col],j)=>`<path d="M29 ${y(p)}H701L780 ${190+j*44}H800" stroke="${col}" stroke-width="1.7" fill="none" stroke-dasharray="6 4"/>${label(810,196+j*44,title+' '+v.hm(p),16,col,600)}`).join('')}
${label(810,104,'触发柱收盘',15,gray)}${label(810,133,v.hm(r.close),23,green,700)}
<path d="M30 450H965" stroke="#d4e4dc"/>
${label(30,480,'横轴为 UTC 开始时间，11:00 的小时线到 12:00 才能确认收盘。绿色实心收高，红色空心收低。',16,ink,500)}
${label(30,509,'旧高取 08:00 前 24 根的最高价，图中放大了最后一段。触发线与回踩低点在 10 时柱结束后确定。',15,gray)}
</g></svg>\n`;
}
module.exports=function printConditions(v,{docs,rev},write){
  const p=v.conditions,example=p.cnSetup(p.cnExample);
  const sample=p.cnGroups(example.asset,0)[0].find(r=>r.b===example.b);
  assert(sample.held&&sample.beyond&&sample.t===sample.p+1&&sample.end-sample.t===12&&sample.reason==='期限结束'&&sample.net<0);
  assert(p.cnRefs.every(k=>docs[k]));
  for(const a of ['BTC','ETH'])assert.equal(p.cnGroups(a,0)[0].length,23);
  for(const step of p.cnSteps.keys()){
    const cond={...v.active.jh.conditions,step};
    const html=p.cnPage({conditions:cond});
    assert(!/NaN|undefined|Infinity|hc-vol|成交量/.test(html),'条件论第 '+(step+1)+' 节');
  }
  write('figures/conditions-eth.svg',exampleFigure(v,example,sample));
  const table=(headers,rows)=>[headers,headers.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n');
  const list=rows=>rows.map(([name,desc])=>'- **'+name+'**　'+desc).join('\n');
  const details=(title,body)=>'<details><summary>'+title+'</summary>\n\n'+body+'\n\n</details>';
  const stats=t=>[t.wins+' / '+t.n,t.rate,t.avg,t.dd];
  const index=i=>'[第 '+(i+1)+' 节 · '+p.cnSteps[i]+'](index.html#jianghe/conditions/'+(i+1)+')';
  const rawRows=v.marketData.ETH.slice(sample.b,sample.end+1).map((r,i)=>[v.hTime(sample.b+i),...r.slice(0,4).map(n=>v.hm(n))]);
  const headers=['开始 UTC','开','高','低','收'];
  const groups=['ETH','BTC'].map(asset=>{
    const all=p.cnGroups(asset,0)[0];
    const records=[['全部记录',...stats(p.cnStats(all))]];
    for(const [tag,[name]] of p.cnTags.entries()){
      const split=p.cnGroups(asset,tag);
      for(const i of [1,2])records.push([name+' · '+p.cnGroupLabels[i],...stats(p.cnStats(split[i]))]);
    }
    const cols=['分组','盈利 / 总数','盈利占比','平均净 R','最大回撤'];
    return '### '+asset+'/USDT 现货\n\n'+table(cols,records)+'\n\n'+details('分别看只有一项、两项都有、两项都没有',table(cols,p.cnSplit(asset).map(([name,s])=>[name,...stats(s)])));
  }).join('\n\n');
  return `# 条件论 · 怎样把裸 K 判断写成交易规则

[打开互动课](index.html#jianghe/conditions/1) · [江河裸 K 专项](江河专项.md) · [交易小词典](交易小词典.md) · [行情来源](行情来源.md)

${p.cnIntro}

**学完试着回答**　方向看对了为什么还要等？没有额外加分的机会能否模拟参与？一笔模拟亏损能否说明当时违反了规则？

第一次接触 K 线，可先学[读一根 K 线](index.html#primer/7)和[高低点](index.html#primer/9)。已经熟悉结构，可以直接从下面任意一节开始。

${p.cnSteps.map((_,i)=>index(i)).join(' · ')}

<a id="roles"></a>
## ${index(0)}

${p.cnSourceNote}

${table(['层次','先解决什么','检查方法'],p.cnLayers)}

### 四类条件分别决定什么

${table(['条件','问题','如何使用','回踩模型中的例子'],p.cnRoles)}

**必要与充分**　${p.cnLogic}

**从结构到单根**　${p.cnRhythm}

${p.cnContrast}

### 只改一个条件

${p.cnSandboxIntro}

${p.cnSandboxTags}

${p.cnSandbox.map(([title,change,answer,why],i)=>'**'+(i+1)+'　'+title+'**　'+change+'\n\n'+(i?details('先判断，再核对处理方式','**'+answer+'**　'+why):'**'+answer+'**　'+why)).join('\n\n')}

### 示范规则 · 顺势回踩

${list(p.cnRules)}

${p.cnLimits}

${p.cnExit}

${p.cnCost}

### 一段真实的 ETH 小时线

2024 年 2 月 9 日，币安 ETH/USDT 现货，价格单位 USDT。08:00 之前 24 根的最高价为 ${v.hm(sample.level)}。本图只画到触发收盘。

![ETH 现货突破、首次回踩与收盘触发](figures/conditions-eth.svg)

${table(headers,rawRows.slice(0,4))}

${p.cnExampleSteps().slice(0,3).map(([i,title,desc],k)=>'**'+v.hTime(i+1)+' UTC · '+title+'**　'+desc+'\n\n'+list([p.cnInterpret(k)])).join('\n\n')}

先写下模拟买价、止损价和期限的确定方式。假如最后亏损，你会如何检验自己是否遵守规则？

${details('核对退出、成本和净 R',p.cnExampleSteps()[3][2]+'\n\n'+list([...p.cnTradeText(sample),p.cnInterpret(3)])+'\n\n'+table(headers,rawRows.slice(4)))}

### 五道独立自测

${p.cnQuestions.map(([question,labels,k,why],i)=>'**'+(i+1)+'　'+question+'**\n\n'+labels.map((v,j)=>'- '+'ABC'[j]+'　'+v).join('\n')+'\n\n'+details('核对理由','**'+'ABC'[k]+'**　'+why)).join('\n\n')}

<a id="blind"></a>
## ${index(1)}

在互动课中选择题号。下表只给回踩收完时的证据，时间为 UTC。五题从指定的突破开始独立练习，按教学需要挑选，不加入下一节的样本统计。

${table(['题号','现货','回踩确认时间','旧高','回踩低点','回踩高点','回踩收盘'],p.cnCases.map((pair,i)=>{
    const m=p.cnSetup(pair);
    return [i+1,m.asset+'/USDT',v.hTime(m.p+1),...[m.level,m.low,m.high,v.marketData[m.asset][m.p][3]].map(n=>v.hm(n))];
  }))}

每次只揭开一根。先写最低价与回踩低点的关系、收盘与旧高和触发线的关系，再从「${p.cnChoices.join('」「')}」中选一项。记录后核对，终止的计划不再延长。答错时保留原判，另写订正和最早能判断的时刻。

<a id="study"></a>
## ${index(2)}

**要检验的说法**　保持基础规则和风险单位一致时，两项都满足的记录是否比只满足一项的记录更常盈利？平均每笔扣费后的结果也更好吗？

${list(p.cnTags)}

${p.cnSelection}

${p.cnStatsNote}

${p.cnExpected}

${groups}

### 加分项的数量和结果

“两项都有”的对照组包括只满足一项和两项都没有的记录。这一年两个品种的零项组恰好都为空，所以下表可以直接比较一项和两项。没有样本时表格中的横线表示无法计算。

${table(['现货','两项 · 盈利 / 总数','两项 · 平均净 R','一项 · 盈利 / 总数','一项 · 平均净 R'],p.cnTwoMarkets())}

${p.cnTakeaway}

${p.cnBias}

**复算练习**　固定“收过前峰”，对照只有这一项和两项都有的两组。换一个品种，方向是否一致？每组有几笔？先写判断再核对。

${details('核对两个品种的差异',['ETH','BTC'].map(asset=>{
    const rows=p.cnSplit(asset),a=rows[2][1],b=rows[3][1];
    return asset+' 只有“收过前峰”时盈利 '+a.wins+' / '+a.n+'，平均 '+a.avg+'。两项都有时盈利 '+b.wins+' / '+b.n+'，平均 '+b.avg+'。';
  }).join('\n\n')+'\n\n两个品种的变化方向相反。其中一组只有一笔。换一段未参与选择规则的时期再核对，暂不赋予加分项固定权重。')}

${p.cnPaper}

<a id="rules"></a>
## ${index(3)}

**写一份别人能够照着复查的模拟规则**　先确定只练一种机会。写清哪些情况值得观察、何时触发、什么时候必须撤销。先记录额外证据，保持风险预算不变。

${table(['阶段','例子','下一步'],p.cnSequence)}

${p.cnFields.map(([name,title,hint],i)=>(i+1)+'. **'+name+' · '+title+'**　'+hint).join('\n')}

${details('看一份完整的七项示例',list(p.cnRuleExample)+'\n\n'+p.cnTransfer)}

**换个条件**　${p.cnStretch}

### 参与之后，什么条件会改变计划

${list(p.cnManagement)}

**自查**　收盘等于触发线、第三根才触发、否决和触发同时出现时，规则能给出唯一处理方式吗？保留旧版本，每次改一个条件。记录未参与、按规则亏损、违反规则却盈利的情况，分别检查证据与执行。

[复习风险预算](index.html#jianghe/11) · [复习退出](index.html#jianghe/12) · [个人手册](index.html#book)

## 出处与适用范围

原作交易员江河，整理 Trader_TX。[固定来源 ${rev.slice(0,7)}](https://github.com/caszas/trader-jianghe-trading-system/tree/${rev}) · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) · [资料及改编说明](references/jianghe/NOTICE.md)。本讲义为非官方教学改编，仅供非商业学习。知识库 R 段为发言转写，解读与应用见后续段落。分步练习、判定参数、模拟成本和统计由本项目设计。

${p.cnRefs.map(id=>'['+docs[id].title+'](index.html#jianghe/cards/'+id+')').join(' · ')}

[Binance 公开行情说明](https://github.com/binance/binance-public-data) · [CME 对盈利频率和盈亏幅度的说明](https://www.cmegroup.com/education/courses/trading-psychology/the-mathematics-of-trading-success.html)。本课使用 2024 年现货归档，不套用合约规则。
`;
};
