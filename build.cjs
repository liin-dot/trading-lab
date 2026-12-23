const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'src',name),'utf8');
const write=(name,t)=>fs.writeFileSync(path.join(__dirname,name),t);
const data=['course','lessons','system','cases'].map(n=>read(n+'.js')).join('\n');
const app=['app','chart','notebook','actions'].map(n=>read(n+'.js')).join('\n');
const code="'use strict';\n"+data+'\n'+app;
new vm.Script(code);
const {stages,lessons,forward,sources,fields,sets,labels,practice,candles,groupFour}=vm.runInNewContext(data+'\n;({stages,lessons,forward,sources,fields,sets,labels,practice,candles,groupFour})');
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
write('index.html',read('template.html').replace('/*STYLE*/',()=>read('style.css')).replace('/*SCRIPT*/',()=>code));
const lessonsMD=lessons.map(([t,aim,idea,example,task,hand,q,choices,a,why,refs],i)=>{
 const w=Math.floor(i/3),st=stages[w];
 return (i%3===0?`## 第 ${w+1} 阶段　${st[0]}\n\n${st[1]}\n\n阶段交付 **${st[2]}**。\n\n`:'')+
 `### 第 ${i+1} 课　${t}\n\n**目标**　${aim}\n\n${idea}\n\n**示例**　${example}\n\n**练习 · ${[...practice[i]].join(' / ')}**　${task}\n\n**交付**　${hand}\n\n**自测**　${q}\n\n${choices.map((c,j)=>'- '+ 'ABC'[j]+'　'+c).join('\n')}\n\n<details><summary>核对答案</summary>\n\n${'ABC'[a]}　${why}\n\n</details>\n\n延伸阅读　${refs.map(n=>`[${sources[n][0]}](${sources[n][1]})`).join(' · ')}\n\n`+
 (i%3===2?`### 阶段验收\n\n${st[3].map(c=>'- [ ] '+c).join('\n')}\n\n**补练**　${st[4]}\n\n---\n\n`:'');
}).join('');
const intro=`# 数字货币现货 · 主观交易研习课（自主进度）

给能读 K 线、尚无固定交易规则的学习者。全程只做手工观察和模拟。完成课程的标志是能在行情展开前写下可执行的条件，并用有时间顺序的记录接受复核。课程不评价你是否适合实盘。

[进入互动课本](index.html) · [学习说明](README.md) · [作业模板](learning/作业模板.md)

## 自主学习方式

前 8 个阶段包含 24 课，后 4 个阶段用前向模拟检验手册。每课可分次完成，也可以一次连学多课，自由跳转或回顾。想检查掌握程度时，遮住结果重读原判，对照验收标准找反例。练习里的 K 线周期与信号有效期只用于还原决策条件，作业没有期限。

固定同一数据源的 BTC/USDT 现货，或一种你依法可观察的数字货币现货对。使用 UTC 分界，以 1D、4H、1H 分别观察背景、位置与触发。无需注册、充值、提交 API 密钥或真实下单。内置图均为合成点数，观察带由题目提供，不能用来代表市场分布或验证收益。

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
console.log('Built and verified 12 self-paced stages, 24 lessons, 18 synthetic cases and 4 forward assignments.');
