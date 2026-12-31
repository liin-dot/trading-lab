const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'src',name),'utf8');
const write=(name,t)=>fs.writeFileSync(path.join(__dirname,name),t);
const data=['course','lessons','system','cases','references','topics-price','topics-indicators',
  'topics-volume','topics-methods','topics-schools','topics-pairs','topics-application','catalog','guides',
  'basics','basics-tools','basics-judgment','solutions','introductions','words','basic-activities','primer-lessons'].map(n=>read(n+'.js')).join('\n');
const labFiles=['labs','labs-indicators','labs-price','labs-volume','labs-review'];
const examples=labFiles.map(n=>read(n+'.js')).join('\n');
const jianghe=require('./tools/jianghe-sources.cjs');
const app=jianghe.source+'\n'+['market','history','real-studies','field-studies','field-answers','marking','diagnosis','field','comparison','seminar','workshop',
  'jianghe-lessons','conditions','jianghe','jianghe-ui','jianghe-study','jianghe-actions','conditions-ui','conditions-actions',
  'primer','primer-demos','primer-chart','primer-practice','app','chart','notebook','art',...labFiles,'library','basics-graphics','field-examples','start','dictionary','activities','step-examples','screen','navigation','actions'].map(n=>read(n+'.js')).join('\n');
const code="'use strict';\n"+data+'\n'+app;
new vm.Script(code);
const {stages,lessons,forward,sources,fields,sets,labels,practice,candles,groupFour,topics,levels,categories,allIds,catalog,relatedIds,searchIds}=
  vm.runInNewContext(data+'\n;({stages,lessons,forward,sources,fields,sets,labels,practice,candles,groupFour,topics,levels,categories,allIds,catalog,relatedIds,searchIds})');
assert.equal(categories.length,12);
assert.equal(new Set(categories.map(c=>c.id)).size,categories.length);
const topicIds=Object.keys(topics);
const {pathways,selfStudyHints,basics,firstSteps,firstRead,words,references,commentaryGuide}=vm.runInNewContext(data+'\n;({pathways,selfStudyHints,basics,firstSteps,firstRead,words,references,commentaryGuide})');
const basicAt=id=>basics.findIndex(b=>b.id===id);
assert.equal(basics.length,20);
assert.equal(new Set(basics.map(b=>b.id)).size,basics.length);
assert.equal(new Set(basics.map(b=>b.question)).size,basics.length);
for(const [i,b] of basics.entries()){
  assert.equal(firstSteps[b.chapter]!==undefined&&b.chapter===Math.floor(i/4),true);
  assert(b.title&&b.question&&b.plain&&b.why&&b.reasoning&&b.challenge&&b.method&&b.assignment&&b.takeaway&&b.test&&b.prompt,b.id);
  assert(commentaryGuide[b.id]?.length===3&&commentaryGuide[b.id].every(Boolean));
  assert(b.states.length>=2&&b.states.every(([name,message])=>name&&message),b.id);
  assert.equal(b.order.slice().sort().join(''),'012',b.id);
  assert(b.options.length===3&&new Set(b.options).size===3&&b.options[b.correct],b.id);
  assert(b.feedback.length===3&&b.feedback.every(Boolean),b.id);
  assert(b.refs.length&&b.refs.every(k=>references[k]?.[1]?.startsWith('https://')),b.id);
  assert(b.next.length&&b.next.every(k=>catalog[k]),b.id);
}
assert.equal(Object.keys(firstRead).length,allIds.length);
for(const id of allIds){
  const intro=firstRead[id];
  assert(intro?.question&&intro.explanation&&intro.oral&&intro.criteria&&basicAt(intro.foundation)>=0,id);
}
assert.equal(new Set(words.map(w=>w.name)).size,words.length);
for(const w of words)assert(w.meaning&&w.example&&basicAt(w.lesson)>=0,w.name);
const {activities,decisionLabels}=vm.runInNewContext(data+'\n;({activities,decisionLabels})');
assert.equal(new Set(activities.map(a=>a.id)).size,12);
for(const a of activities){
  assert(firstSteps[a.chapter]&&a.title&&a.question&&a.solution&&a.fields.length,a.id);
  assert(a.rows.every(r=>r.length===a.rows[0].length),a.id);
  for(const [label,answer,hint,,opts] of a.fields)assert(label&&hint&&(opts?opts.includes(answer):Number.isFinite(answer)),a.id);
  if(a.steps){
    assert.equal(a.steps.length,2);
    assert(a.steps.every(s=>s.note&&Number.isFinite(s.close)&&decisionLabels[s.answer]));
    assert(a.candles.every(([o,h,l,c])=>h>=Math.max(o,c)&&l<=Math.min(o,c)));
  }
}
assert.equal(selfStudyHints.length,lessons.length);
for(const p of pathways){
  assert(p.title&&p.goal&&p.ids.length>1&&new Set(p.ids).size===p.ids.length&&p.ids.every(id=>catalog[id]),p.id);
}
const {labs,labResult}=vm.runInNewContext(data+'\n'+examples+'\n;({labs,labResult})');
assert.equal(Object.keys(labs).length,topicIds.length);
for(const id of topicIds){
  const {controls}=labs[id];
  let cases=[[]];
  for(const [label,min,max,step,initial] of controls){
    assert(label&&min<max&&step>0&&min<=initial&&max>=initial,id);
    cases=cases.flatMap(values=>[min,initial,max].map(v=>[...values,v]));
  }
  for(const values of cases){
    const html=labResult(id,values);
    assert(html.includes('lab-metrics')&&!/NaN|Infinity|undefined|<script/i.test(html),'Invalid example '+id+' '+values);
  }
}
assert.equal(allIds.length,lessons.length+topicIds.length);
assert.equal(new Set(allIds).size,allIds.length);
for(const id of [...topicIds,...lessons.map((_,i)=>'l'+(i+1))]){
  const t=catalog[id];
  assert(t&&/^[a-z][a-z0-9]*$/.test(id),id);
  assert(levels[t.level]&&t.tags&&t.title&&t.goal&&t.idea&&t.example&&t.task&&t.question&&t.why,id);
  assert(t.original||t.solution&&t.caution,id);
  assert(t.options.length===3&&new Set(t.options).size===3&&t.options[t.correct],id);
  assert(t.links.length&&t.links.every(r=>r&&r[0]&&new URL(r[1]).protocol==='https:'),id);
  assert(relatedIds(id).length&&relatedIds(id).every(k=>catalog[k]),'Broken related lessons '+id);
  assert(searchIds(allIds,t.title).includes(id),'Unsearchable title '+id);
}
for(const [q,id] of Object.entries({EMA:'ema',VWAP:'vwap',TRIX:'trix',MACD:'macd',SUPER:'super',BOLL:'boll','缠论':'chan','ETH/BTC':'ratio','主动买':'delta'})){
  assert(searchIds(allIds,q).includes(id),q);
}
assert.equal(lessons.length,24);
assert.equal(stages.length,8);
assert.equal(forward.length,4);
assert.equal(practice.length,lessons.length);
lessons.forEach((l,i)=>{
  assert.equal(l.length,11);
  assert.equal(l[7].length,3);assert(l[7][l[8]]);
  l[10].forEach(r=>assert(sources[r]));
  [...practice[i]].forEach(c=>assert(labels.includes(c)));
});
assert.equal(sets.length,18);
sets.forEach((_,i)=>{
  const rows=candles(i);
  assert.equal(rows.length,22);
  rows.forEach(x=>assert(x.h>=Math.max(x.c,x.o)&&x.l<=Math.min(x.c,x.o)&&x.v>0));
  assert.equal(groupFour(rows.slice(0,18)).length,4);
  assert.equal(groupFour(rows).length,5);
});
const g=candles(6);
for(const k of [16,17])assert.equal(g[k].v*5/g.slice(k-5,k).reduce((a,x)=>a+x.v,0),2);
assert.equal(candles(10)[19].o,101.6);
assert.equal(groupFour(candles(8))[3].c,104);
assert(!code.includes('</script>'));
const preview=vm.runInNewContext(code.slice(0,code.lastIndexOf('startReader();'))+
  '\n;const conditions={cnSteps,cnRoles,cnLayers,cnIntro,cnSourceNote,cnLogic,cnRhythm,cnContrast,cnSequence,cnManagement,cnRules,cnTags,cnLimits,cnExit,cnCost,cnSelection,cnStatsNote,cnBias,cnPaper,cnExpected,cnSandboxIntro,cnSandboxTags,cnSandbox,cnQuestions,cnFields,cnRefs,cnCases,cnChoices,cnExample,cnSetup,cnExampleSteps,cnInterpret,cnGroups,cnStats,cnSplit,cnTradeText,cnPage,cnGroupLabels,cnTwoMarkets,cnTakeaway,cnRuleExample,cnTransfer,cnStretch};'+
  '\n;({conditions,cnMatches,realStudies,realExample,realFigure,primerLessons,primerStages,primerPicks,primerPickResult,primerReadSeries,primerSeries,primerAssets,primerLesson,wordPrimers,firstGuide,lessonStart,hMA,histSeries,march5,basics,references,jhLessons,jhPractice,jhWalkNotes,jhCases,jhTests,jhStudyDefs,jhStats,jhDefault,stepExamples,firstExperiment,stepExample,screenData,screenTimes,walkthrough,starter,active:s,studyThemes,studyCases,caseObservation,caseSolution,casePrompt,caseDebriefs,studyResult,studyCounts,answerString,resultSentence,hTime,hDate,hm,marketData,foundationCases,foundationSeries,studyChart,studyDescription,casePanel,comparisonPanel,seminars,stratifiedStudy,seminarArithmetic,seminarSummary,seminarAnswer,layerDescription,spreadNote,seminarPct,weightingSource,firstConditions,emptyWorkshop,workshopSteps,workshopRules,workshopIntro,workshopSizing,workshopKey,workshopTasks,workshopLedger,workshopPage,observationAt,annotatedPapers})',{
    window:{addEventListener(){}},document:{addEventListener(){},getElementById(){return {}}}
  });
for(const id of Object.keys(preview.realStudies)){
  assert(catalog[id]&&!/NaN|undefined|Infinity/.test(preview.realExample(id)+preview.realFigure(id,true)),id);
}
assert.equal(preview.primerLessons.length,12);
assert.equal(preview.primerStages.length*3,preview.primerLessons.length);
assert.equal(new Set(preview.primerLessons.map(l=>l.id)).size,preview.primerLessons.length);
for(const [i,l] of preview.primerLessons.entries()){
  assert(l.title&&l.idea&&l.short&&l.note&&l.action&&l.test&&basicAt(l.basic)>=0,l.id);
  assert(l.options.length===3&&l.options[l.correct]&&l.feedback.length===3&&l.feedback.every(Boolean),l.id);
  assert(l.refs.split(' ').every(k=>references[k]?.[1].startsWith('https://')),l.id);
  preview.active.primer.at=i+1;
  assert(!/NaN|undefined|Infinity/.test(preview.primerLesson()),l.id);
}
assert(allIds.every(id=>preview.lessonStart[id]),'Missing plain-language introduction');
assert.equal(Object.keys(preview.stepExamples).length,lessons.length);
for(const [i,b] of basics.entries()){
  preview.active.start.at=i;
  assert(!/NaN|undefined|Infinity/.test(preview.starter()),b.id);
  if(b.id==='replay')continue;
  for(const k of b.states.keys()){
    preview.active.start.examples[b.id]=k;
    assert(!/NaN|undefined|Infinity/.test(preview.firstExperiment(b)),b.id);
  }
}
for(const [id,spec] of Object.entries(preview.stepExamples))for(const k of spec.choices.keys()){
  assert(!/NaN|undefined|Infinity/.test(preview.stepExample(id,k)),id);
}
for(const c of categories){
  const id=c.id;
  assert(preview.studyThemes[id]&&preview.studyCases[id].length===3&&preview.caseDebriefs[id].length===2,id);
  for(const variant of [0,1]){
    const paper=preview.annotatedPapers[id][variant];
    assert(paper.length===3&&paper.every(t=>t.length>10));
    const o=preview.caseObservation(id,variant);
    assert(o&&Number.isFinite(o.value)&&preview.studyChart(o).rows.length>=25,id);
    Object.assign(preview.active.field,{theme:id,variant});
    assert(!/NaN|undefined|Infinity/.test(preview.casePanel()),'Broken case '+id);
  }
}
for(const [i,l] of preview.jhLessons.entries()){
  assert(l.refs.length&&l.refs.every(k=>jianghe.docs[k])&&preview.jhPractice[i].answer&&preview.jhWalkNotes[i],l.title);
}
fs.mkdirSync(path.join(__dirname,'figures'),{recursive:true});
write('零基础入门.md',require('./tools/print-primer.cjs')(preview,write));
write('江河专项.md',require('./tools/print-jianghe.cjs')(preview,jianghe));
write('条件论.md',require('./tools/print-conditions.cjs')(preview,jianghe,write));
write('index.html',read('template.html').replace('/*STYLE*/',()=>['style','library','labs','start','dictionary','activities','screen','history','field','jianghe','primer-chart','primer','conditions'].map(name=>read(name+'.css')).join('\n')).replace('/*SCRIPT*/',()=>code));
function printIntro(id){
  const {foundation,question,explanation}=firstRead[id],i=basicAt(foundation);
  const see=preview.realStudies[id]?'[在真实 K 线上看标注](index.html#topic/'+id+')　'+preview.realStudies[id][2]+'\n\n':'';
  return `${preview.lessonStart[id]}\n\n${see}**${question}**\n\n${explanation}\n\n[基础案例 · ${basics[i].title}](从零开始.md#start-${i+1}) · [查看演示](index.html#start/${i+1})\n\n`;
}
function printDefense(id){
  const topic=firstRead[id],theme=catalog[id].category.id;
  return '**方法辨析**　'+topic.oral+'\n\n<details><summary>核对推理</summary>\n\n'+topic.criteria+'\n\n</details>\n\n[本类历史研判](历史研判.md#field-'+theme+') · [样本对照](index.html#sample/'+theme+')\n\n';
}
function printComparison(id){
  const topic=preview.stepExamples[id];
  if(!topic)return '';
  return `**换个条件**　${topic.prompt}\n\n`+topic.choices.map((v,k)=>{
    const [note,stats]=topic.draw(k);
    return `- **${v}**　${stats.map(([name,value])=>name+' '+value).join('，')}。${note}`;
  }).join('\n')+'\n\n';
}
function paperPractice(ch){
  return '### 章末练习 · 模拟记录\n\n选做练习。先计算或作答，再展开提示核对。互动版会保存填写的内容和逐根判断。\n\n'+activities.filter(a=>a.chapter===ch).map((a,i)=>{
    const rows=a.rows.map(r=>'| '+r.join(' | ')+' |');
    rows.splice(1,0,'|'+a.rows[0].map(()=>'---').join('|')+'|');
    const exercise=a.fields.map(([label,,,unit,opts])=>'- '+label+'　______ '+(unit||'')+(opts?'（'+opts.join(' / ')+'）':'')).join('\n');
    const answer=a.fields.map(([name,v,,unit])=>name+' '+v+(unit||'')).join('，');
    const steps=a.steps?'\n\n先在纸上写定边界，再按顺序逐根展开。每一次可以选“'+decisionLabels.join('”“')+'”。\n\n'+
      a.steps.map((step,j)=>`<details><summary>揭开第 ${j+1} 根</summary>\n\n本小时收盘 ${step.close}。此时该怎么记？\n\n<details><summary>我已记录，核对本次判断</summary>\n\n**${decisionLabels[step.answer]}**　${step.note}\n\n</details>\n\n</details>`).join('\n\n'):'';
    return `#### 练习 ${'ABCD'[i]} · ${a.title}\n\n${a.question}\n\n${rows.join('\n')}\n\n${exercise}\n\n<details><summary>核对计算</summary>\n\n${answer}。\n\n${a.solution}\n\n</details>${steps}`;
  }).join('\n\n')+'\n\n';
}
function paperScreen(){
  const cols=['时刻','最新成交价','本小时累计成交量','本小时累计成交额','这根已经收盘吗'];
  const rows=preview.screenTimes.map((t,i)=>{
    const d=preview.screenData(i);
    return '| '+[t,d.latest+' USDT',d.vol+' ETH',d.total+' USDT',d.ended?'是':'还没有'].join(' | ')+' |';
  });
  const table=['| '+cols.join(' | ')+' |','|---|---:|---:|---:|---|',...rows].join('\n');
  return '### [模拟成交单与行情屏幕](index.html#screen)\n\n下面是同一小时的四笔虚构成交。分时刻读表，把每个币的价格、实际交换的数量、付出的总金额分开。\n\n'+table+'\n\n'+
    preview.walkthrough.map((line,i)=>'- **'+preview.screenTimes[i]+'**　'+line).join('\n')+
    '\n\n假如从第一笔买进 0.5 个 ETH，最后一笔按 2,020 卖出其中 0.5 个，先不看答案，算一算每次收 1 USDT 费用后剩多少。\n\n<details><summary>核对个人盈亏</summary>\n\n买入付 1,001，卖出收回 1,009，最后多了 8 USDT。屏幕上的 1% 是这一小时单价的变化。\n\n</details>\n\n';
}
function paperDemo(b){
  if(b.id==='replay'){
    const {marketData,hTime,firstConditions}=preview;
    return '只看截至 6 月 18 日 19:00 UTC 的 ETH/USDT 小时线。先写定一个检验条件，再逐根核对。\n\n'+
      firstConditions.map(c=>'- '+c).join('\n')+'\n\n'+
      [4075,4076].map((i,j)=>{
        const row=marketData.ETH[i];
        return '<details><summary>揭开第 '+(j+1)+' 根</summary>\n\n'+hTime(i)+' UTC　开、高、低、收分别为 '+row.slice(0,4).join('、')+'。\n\n</details>';
      }).join('\n\n')+'\n\n<details><summary>核对首次满足的时刻</summary>\n\n第一项在第二小时，第二项到期未出现，第三项在第一小时。\n\n</details>';
  }
  return b.states.map(([label,text],i)=>i?'<details><summary>'+label+'</summary>\n\n'+text+'\n\n</details>':'**'+label+'**　'+text).join('\n\n');
}
const introMD=`# 看盘练习室 · 交易基础与现货案例

第一次接触交易，先看 [零基础入门](零基础入门.md)。学完 12 节入门课后，从这里继续。

还记得入门第 9 课吗？比特币收盘超过旧高 23.61 USDT。接下来会发生什么？分步查看后面的交易记录，再用这些案例练习看价格、分清成交条件和估算风险。

[打开互动课程](index.html#start/1) · [综合实训](#workshop) · [历史研判与讲评](历史研判.md) · [数据来源](行情来源.md) · [术语](交易小词典.md) · [自由选课](技术课库.md) · [学习说明](README.md)

16 节使用 2024 年 Binance 现货历史数据，另 4 节用模拟委托和账单解释执行问题。历史时间均为 UTC，标记 14:00 的小时柱在 15:00 才能确认。案例和参数用于对照学习，章末与自测另设情景。请选择任一节，先写判断，再逐项展开解释。若阅读器不支持折叠，请用互动课本完成盲读。

`+
  firstSteps.map(([title,goal],i)=>`**${i+1}　${title}**　${goal}\n\n${basics.map((b,n)=>b.chapter===i?'['+b.title+'](#start-'+(n+1)+')':'').filter(Boolean).join(' · ')}`).join('\n\n')+'\n\n---\n\n';
const chaptersMD=basics.map((b,n)=>{
  const heading=n%4===0?'## 第 '+(b.chapter+1)+' 章　'+firstSteps[b.chapter][0]+'\n\n':'';
  const tips=b.order.map((k,j)=>'- **'+'ABC'[j]+'**　'+b.feedback[k]).join('\n');
  const related=b.next.map(id=>'['+catalog[id].title+'](技术课库.md#topic-'+id+')').join(' · ');
  const refs=b.refs.map(k=>references[k]).map(([name,url])=>'['+name+']('+url+')').join(' · ');
  return heading+`<a id="start-${n+1}"></a>

### 第 ${n+1} 课　${b.question}

${preview.firstGuide[b.id][1]}

${b.plain}

**${b.historical?'2024 年历史现货归档 · UTC':'模拟交易记录'}**

**[分步研读](index.html#start/${n+1})**　${b.prompt}

${paperDemo(b)}

#### ${b.method}

${b.why}

${b.reasoning}

${b.challenge}

**判断依据**　${b.takeaway}

**独立自测**　${b.test}

${b.order.map((k,j)=>'- '+'ABC'[j]+'　'+b.options[k]).join('\n')}

<details><summary>核对选择，看看其他说法差在哪里</summary>

正确选项为 **${'ABC'[b.order.indexOf(b.correct)]}**。

${tips}

</details>

**书面推演**　${b.assignment}

<details><summary>参考分析与自查标准</summary>

**${commentaryGuide[b.id][0]}**

${commentaryGuide[b.id][1]}

${commentaryGuide[b.id][2]}

</details>

[本课相关研判](历史研判.md#field-${preview.foundationCases[b.id]}) · [检查样本](index.html#sample/${preview.foundationCases[b.id]})

继续选学　${related}

资料　${refs}

${n===8?paperScreen():''}${n%4===3?paperPractice(b.chapter):''}---

`;
}).join('');
function paperWorkshop(p){
  const table=(heads,rows)=>['| '+heads.join(' | ')+' |','|'+heads.map(()=>'---').join('|')+'|',...rows.map(r=>'| '+r.join(' | ')+' |')].join('\n');
  const w=p.emptyWorkshop(),bill=p.workshopLedger(w),raw=p.marketData;
  const market=(labels,rows)=>table(['开始 UTC','开','高','低','收','数量 BTC'],rows.map((r,i)=>[labels[i],...r.slice(0,5)]));
  const ruleTable=table(['判断规则','事前约定'],p.workshopRules);
  const hourRow=market(['15:00'],[raw.BTC[1551]]);
  const five=market(['15:00','15:01','15:02','15:03','15:04'],raw.minutes.slice(900,905));
  const mock=table(['模拟情景','卖出价','价差毛额','双边费用','净额 USDT'],bill.rows.map((r,i)=>[
    ['按保护价成交','按压力价成交','改为持有到整点'][i],r.exit,p.hm(r.gross,4),p.hm(r.fees,4),p.hm(r.net,4)]));
  const inputs=[
    '此前 24 个小时最高 '+p.hm(bill.high)+' USDT，收盘 '+p.hm(bill.close)+'，当前成交量 5,657.66389 BTC，此前 24 个完整小时均量 3,826.16754 BTC。\n\n'+ruleTable,
    '现金 1,000 USDT，单次损失预算 8 USDT，数量步长 0.001 BTC。单边费率 0.1%，以 USDT 扣取。保护线 68,300，压力情景卖价 68,200，目标线 68,950。先触即结束。若都没有触及，按一小时到期处理。',
    '这是一根一小时记录。保护线和目标线以事前定义为准。\n\n'+hourRow,
    '这是该小时最初五根一分钟记录。\n\n'+five,
    '以买入参考价 '+p.hm(bill.entry)+'，数量 '+p.hm(bill.quantity,3)+' BTC 重算。先算现金流，再列出三种假设下的结果。'
  ];
  const keys=['',table(['项目','计算','结果'],p.workshopSizing(w)),'','',mock];
  return '<a id="workshop"></a>\n\n## 综合实训　从同一次突破到模拟账单\n\n[打开互动实训](index.html#workshop/1) · [复习第 1 课](#start-1) · [数据来源](行情来源.md)\n\n2024 年 3 月 5 日 BTC/USDT。纸面基准为收盘越过旧高。以下买入、费用与退出均为课堂假设。先做完当前一步再看下一步。\n\n'+
    p.workshopSteps.map(([name,title],i)=>{
      w.step=i;
      return '### '+(i+1)+'　['+name+'](index.html#workshop/'+(i+1)+') · '+title+'\n\n'+p.workshopIntro(w)+'\n\n'+inputs[i]+'\n\n**研判任务**　'+p.workshopTasks[i]+
        '\n\n<details><summary>核对依据与计算</summary>\n\n'+(keys[i]?keys[i]+'\n\n':'')+p.workshopKey(w)+'\n\n</details>\n\n';
    }).join('')+'---\n\n';
}
write('从零开始.md',introMD+chaptersMD+paperWorkshop(preview)+'接下来可以[进入系统课](课程讲义.md)，或[按问题选学技术](技术课库.md)。\n');
require('./tools/print-history.cjs')({preview,categories,write});
write('交易小词典.md',`# 看盘练习室 · 交易小词典\n\n${words.length} 个基础词，按基础案例的章节编排。按 Ctrl + F 搜索中文或缩写。点课名查看历史行情或模拟账单。\n\n[从头学](零基础入门.md) · [基础案例](从零开始.md) · [技术库](技术课库.md) · [打开互动课本](index.html#home)\n\n`+
  firstSteps.map(([title],i)=>'## '+(i+1)+'　'+title+'\n\n'+words.filter(w=>basics[basicAt(w.lesson)].chapter===i).map(w=>{
    const n=basicAt(w.lesson),route=preview.wordPrimers.get(w.name);
    const quick=route?'[入门第 '+route[0]+' 课 · '+route[1]+'](零基础入门.md#primer-'+route[0]+') · ':preview.cnMatches(w.name)?'[条件论 · 裸 K 教学](条件论.md) · ':'';
    return `### ${w.name}\n\n${w.meaning}\n\n**举个例子**　${w.example}\n\n${w.aliases.length?'相关说法　'+w.aliases.join(' · ')+'\n\n':''}${quick}[基础案例第 ${n+1} 课 · ${basics[n].title}](index.html#start/${n+1}) · [定义及资料来源](从零开始.md#start-${n+1})`;
  }).join('\n\n')+'\n\n').join(''));
const lessonsMD=lessons.map(([t,aim,idea,example,task,hand,q,choices,a,why,refs],i)=>{
 const w=Math.floor(i/3),st=stages[w];
 return (i%3===0?`## 第 ${w+1} 阶段　${st[0]}\n\n${st[1]}\n\n阶段交付 **${st[2]}**。\n\n`:'')+
 `### 第 ${i+1} 课　${t}\n\n${printIntro('l'+(i+1))}**目标**　${aim}\n\n${idea}\n\n**示例**　${example}\n\n${printComparison('l'+(i+1))}${printDefense('l'+(i+1))}**练习 · ${[...practice[i]].join(' / ')}**　${task}\n\n**交付**　${hand}\n\n**自测**　${q}\n\n${choices.map((c,j)=>'- '+ 'ABC'[j]+'　'+c).join('\n')}\n\n<details><summary>核对答案</summary>\n\n${'ABC'[a]}　${why}\n\n</details>\n\n延伸阅读　${refs.map(n=>`[${sources[n][0]}](${sources[n][1]})`).join(' · ')}\n\n`+
 (i%3===2?`### 阶段验收\n\n${st[3].map(c=>'- [ ] '+c).join('\n')}\n\n**补练**　${st[4]}\n\n---\n\n`:'');
}).join('');
const intro=`# 系统课 · 从读图到个人交易规则

第一次接触交易，可以先看[零基础入门](零基础入门.md)，再练[交易基础与现货案例](从零开始.md)。也可以直接选下面的问题。遇到不懂的词，打开[交易小词典](交易小词典.md)。全程只做手工观察和模拟。完成课程的标志是能在行情展开前写下可执行的条件，并用有时间顺序的记录接受复核。课程不评价你是否适合实盘。

[按技术分类自由选学](技术课库.md) · [进入互动课本](index.html) · [学习说明](README.md) · [作业模板](learning/作业模板.md)

本文是可选的系统课，围绕顺势回踩展开。技术库与这条路线共用下列 24 课，在互动课本里任一入口完成即可。

写规则时，可配合[条件论专项讲义](条件论.md)。先用裸 K 区分必要、触发、加分和否决条件，再用[七项草稿](index.html#jianghe/conditions/4)写出自己的模拟规则。

## 自主学习方式

前 8 个阶段包含 24 课，后 4 个阶段用前向模拟检验手册。每课可分次完成，也可以一次连学多课，自由跳转或回顾。想检查掌握程度时，遮住结果重读原判，对照验收标准找反例。练习里的 K 线周期与信号有效期只用于还原决策条件，作业没有期限。

固定同一数据源的 BTC/USDT 现货，或一种你依法可观察的数字货币现货对。使用 UTC 分界，以 1D、4H、1H 分别观察背景、位置与触发。无需注册、充值、提交 API 密钥或真实下单。系统课读图 A～R 使用合成点数，观察带由题目提供，不能用来代表市场分布或验证收益。

## 进度清单

| 阶段 | 主题 | 交付物 |
|---|---|---|
${[...stages,...forward].map((x,i)=>`| ${i+1} | ${x[0]} | ${i<8?x[2]:x[4]} |`).join('\n')}

`;
const after=forward.map(([t,a,b,c,d],i)=>`## 第 ${i+9} 阶段　${t}

**目标**　${a}

**观察练习**　${b}

**复盘**　${c}

**交付**　${d}

`).join('');
write('课程讲义.md',intro+lessonsMD+after+'## 毕业手册\\n\\n'.replaceAll('\\n','\n')+fields.map(([t,h],i)=>`${i+1}. **${t}**　${h}`).join('\n')+'\n');
const toc=categories.map(c=>`| [${c.title}](#${c.id}) | ${c.goal} | ${c.ids.length} | ${c.sample} |`).join('\n');
const guide=`# 看盘练习室 · 交易技术课库

共 ${categories.length} 类、${allIds.length} 课。任选一个问题开始，直接做练习或对照不同方法。无需按顺序过关。${topicIds.length} 课为独立专题，另有 ${lessons.length} 课与[系统课](课程讲义.md)共用。学过的课在互动课本内仅计一次。

[12 节零基础入门](零基础入门.md) · [20 节基础案例](从零开始.md) · [交易小词典](交易小词典.md) · [打开互动课本](index.html#library/categories) · [学习说明](README.md) · [练习表](learning/作业模板.md)

独立例题使用模拟数值。标明日期的历史研判来自 [2024 年现货归档](行情来源.md)。术语采用各课说明的口径，外部资料用于核对定义与对比不同实现。各种方法均需验证，示例不提供交易信号或收益保证。

## 按问题选课

**看涨之后还要等什么？**　选读[条件论 · 江河裸 K](条件论.md)，或直接[逐根判断一次回踩](index.html#jianghe/conditions/2)。此专项单独保存练习记录。

先看价格怎么走，叫裸 K。想知道最近几次平均收在哪里，学均线。想区分买方和卖方谁在主动成交，了解订单流。可以在 [入门第 11 课](index.html#primer/11) 用同一段真实行情比较三种方法。

${pathways.map(p=>`**${p.title}**　${p.goal}\n\n${p.ids.map(id=>`[${catalog[id].title}](#topic-${id})`).join(' · ')}`).join('\n\n')}

## 按技术分类

| 技术分类 | 学习目标 | 课数 | 内容举例 |
|---|---|---:|---|
${toc}

`;
const topicMD=categories.map(c=>{
  const list=c.ids.map(id=>`[${catalog[id].title}](#topic-${id})`).join(' · ');
  return `<a id="${c.id}"></a>\n\n## ${c.title}\n\n${c.goal}\n\n${list}\n\n`+c.ids.map(id=>{
    const t=catalog[id],i=t.key;
    const practiceLabel=t.original?' · 读图 '+[...practice[i]].join(' / '):'';
    const extra=t.original?'**交付**　'+t.output:'**容易误判**　'+t.caution;
    const solution=t.original?'':'<details><summary>核对练习思路</summary>\n\n'+t.solution+'\n\n</details>\n\n';
    const refs=t.links.map(([name,url])=>`[${name}](${url})`).join(' · ');
    return `<a id="topic-${id}"></a>

### ${t.title}

${levels[t.level]} · ${t.original?'系统课第 '+(i+1)+' 课':'独立专题'} · [在课本中打开](index.html#topic/${id})

${printIntro(id)}**目标**　${t.goal}

${t.original?'**选学提示**　'+selfStudyHints[i]+'\n\n':''}${t.idea}

**示例**　${t.example}

${printComparison(id)}${printDefense(id)}${extra}

**练习${practiceLabel}**　${t.task}

${solution}**自测**　${t.question}

${t.options.map((o,j)=>'- '+'ABC'[j]+'　'+o).join('\n')}

<details><summary>核对自测答案</summary>

${'ABC'[t.correct]}　${t.why}

</details>

参考资料　${refs}

相关课程　${relatedIds(id).slice(0,4).map(k=>`[${catalog[k].title}](#topic-${k})`).join(' · ')}

---

`;
  }).join('');
}).join('');
write('技术课库.md',guide+topicMD);
console.log(`Verified ${preview.primerLessons.length} beginner lessons, ${basics.length} foundational lessons, ${activities.length} applied tasks, ${words.length} definitions, ${categories.length} categories, ${allIds.length} illustrated lessons (${topicIds.length} independent + ${lessons.length} shared), 12 stages and 18 replay cases.`);
