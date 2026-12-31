// Price, UTC and already closed bars only. All numeric cutoffs below are classroom conventions.
const cnSteps=['分清条件','逐根判断','检验加分项','写我的规则'];
const cnRoles=[
 ['必要条件','值得观察吗？','缺一项就不启动这个模型。先找方向和位置，再看回调是否符合预想。','小时线收过旧高，随后首次回踩，收盘守住旧高。'],
 ['触发条件','等到哪一刻？','把最后需要的信号写成一句可以核对的话。明确用最高价还是已结束的收盘价。','回踩之后，直到某根小时线收在回踩柱最高价之上，才算触发。'],
 ['加分条件','还多了什么证据？','先记录，分组验证后再决定是否采用。缺了它也能按原规则模拟。','回踩低点仍高于突破阳线的开盘价。'],
 ['否决条件','什么时候放弃？','优先于触发。触发前一旦失效，旧计划结束。后来再涨也要重新找机会。','回踩以后的最低价触及回踩低点，或收盘跌破旧高，立即撤销。']
];
const cnLayers=[
 ['战略','选市场环境','主周期的高低点如何变化？第一段上涨打破了哪一处原有结构？若仍在原区间内，就缺少趋势延续的证据。'],
 ['战术','看位置和节奏','比较推动、回调、再推动。多根小阴线彼此重叠，与一根大阴线吞掉整段涨幅，含义不同。后者要重新评估强弱。'],
 ['管理','先定风险和退出','写清纸面参与后看错的价位、预算、费用和退出期限。只要风险不合要求，就算信号出现也停止。']
];
const cnIntro='条件论要把“我觉得会涨”写成一串能核对的决定。先定主周期，再看方向、位置和节奏，最后等信号。本课只读已收完的 K 线和时间。';
const cnSourceNote='江河的发言转写把系统拆成战略、战术、管理三层。Trader_TX 的整理还讨论了方向、位置、节奏和信号的组合。课堂把条件按作用分为必要、触发、加分和否决。每一层都可能有必要条件或否决条件。';
const cnLogic='充分条件要对应一个明确的结论。必要条件齐全、触发出现、风险检查通过且没有否决，合起来足以按这版规则模拟参与。额外证据先记作候选加分项。无论有几项，都不能保证盈利。';
const cnSandboxIntro='旧高 100，突破阳线开盘 99、最高 104、收盘 101。首次回踩最低 98、最高 102、收盘 101。约定回踩收盘至少为 100，再等 3 根以内的收盘超过 102，若先碰到 98 就撤销。下面每种情境的下一小时最高都到 106。先看基准，再一次只改一个条件。单位为模拟点数。';
const cnSandboxTags='额外记录两个问题。回踩最低有没有高于 99？下一根收盘有没有超过 104？它们都不改变这次模拟决定。';
const cnSandbox=[
 ['基准','最低 100.50，收盘 103，风险检查通过。','可以模拟','回踩收在旧高上方。下一根收过 102，且没有碰到 98。回踩低点低于 99，触发收盘也没超过 104。两项加分都没有，基础规则仍允许模拟。'],
 ['缺必要条件','只改回踩柱，收盘从 101 改为 99。','撤销','首次回踩收在旧高 100 下方，原计划已经失效。后来收在 103 也不能补齐当时缺少的条件。'],
 ['只有影线越过','只把下一根的收盘从 103 改为 101。','继续等待','最高到过 106，收盘却没有超过 102。还可以等两根。'],
 ['多一项加分','只把下一根的收盘从 103 改为 105。','可以模拟','这次还收过前峰 104。多记录一项证据，触发时刻和风险预算都不改变。'],
 ['触及否决位','只把下一根的最低价从 100.50 改为 98。','撤销','收盘依然是 103，但盘中已触及回踩低点 98。旧计划在收盘确认前已结束。'],
 ['风险超限','价格不变。假设最小可模拟数量的损失为 6，预算只有 5。','放弃模拟','触发依然成立，但没有符合预算的数量。记录信号和未参与原因，不能为了参与临时放宽预算。']
];
const cnRhythm='强、弱、强是三次比较。第一推先看有没有打破结构。回调看退了多远、花了几根、有没有连续大实体反攻。再推动看能否收复回调中的高点，随后有没有继续走高。只突破内部小高点，还不能断定主趋势已恢复。';
const cnContrast='假设两次都从 100 涨到 110，再回到 106。甲用四根彼此重叠的小阴线退了 4 点，乙用一根大阴线退了 4 点。终点相同，乙的反向推进更快。两者都还要等确认。若把“跌得少”和“小阴线”同时记为加分，先检查它们是否在重复描述同一段回落。';
const cnSequence=[
 ['观察','收盘越过旧高','记下旧高，等首次回踩。'],
 ['准备','回踩收盘守住','标记高低点，开始数 3 根。'],
 ['确认','收盘超过回踩高点','先排除否决，再核对风险。'],
 ['管理','下一根开盘模拟','按预定止损、目标或期限退出。']
];
const cnManagement=[
 ['持有','写出参与后继续持有的依据。若研究小时级别，仅看到一根反向小实体，先检查它有没有碰到事先约定的退出线。'],
 ['保护','若想改用跟随止损，事前规定何时确认新高和新的防守低点，何时才允许上调。只用已结束的柱确认，旧止损在此之前仍生效。'],
 ['退出','止损、止盈和期限分别写明。想比较不同退出方法，用同一批入场另做一版，记录留住的利润、交还的浮盈和提前离开的代价。']
];
const cnRules=[
 ['观察','1 小时收盘严格高于此前 24 根的最高价，记下这个旧高。随后 3 根内，首次最低价触及或跌破旧高，且该根收盘不低于旧高，记作回踩。未触及就到期，首次触及却收在下方就撤销。'],
 ['等待','从回踩后的第一根算起，只等 3 根。收盘严格超过回踩柱最高价才触发。只看影线越过，或收盘刚好相等，均不算。'],
 ['撤销','等待期间，最低价触及或跌破回踩低点，或收盘低于旧高，先撤销。即使同一根收过触发线，也不能恢复原计划。'],
 ['到期','先查撤销，再查触发。第三根仍未触发才到期。已经结束的计划不能靠下一根续期。']
];
const cnTags=[
 ['守住起点','回踩低点严格高于突破阳线开盘价。这里的起点只指这根阳线的开盘，不代表整段波段低点。'],
 ['收过前峰','触发柱收盘严格高于从突破柱到回踩前一根之间的最高价。比较时不把回踩柱算进前峰。'],
 ['两项都有','两项同时成立才归入满足组。只满足一项或两项都没有，都留在另一组。']
];
const cnLimits='教学规则只选取突破后的首次回踩，方便用同一把尺子核对。它没有把所有主观强弱判断写成数字，也不代表江河原作规定了 24 根、3 根或固定的退出倍数。';
const cnExit='触发后按下根开盘模拟，若开盘不高于回踩低点就跳过。止损设在回踩低点，目标为开盘价加两倍止损价差。先碰先退出，同柱都碰按止损，向下跳空按更低的开盘价。若都没碰，第 12 根收盘退出，入场柱计第 1 根。';
const cnCost='往返成本假设为入场价的 0.10%，不另计滑点。每单位 1R 为入场价减止损价再加成本，净 R 为每单位净盈亏除以它。按未舍入值判断盈亏，净值为零计入总数。这里比较固定规则的历史模拟，不能推断未来胜率。';
const cnSelection='币安现货，2024 年全年，UTC。每个品种从第 25 根开始，按时间寻找第一个突破。观察和持仓期间不再开新计划，结束后从下一根重新找。只有已模拟出场的记录进入盈亏比较，等待、撤销和到期未触发均不计为亏损。只按单位风险比较，不另设资金或最小数量限制。';
const cnStatsNote='先固定原规则得到全部模拟记录，再按触发时已经知道的条件分组。盈利占比用该组净盈利笔数除以该组全部笔数。平均净 R 包含亏损。最大回撤按该组时间顺序累计净 R，从起点 0 或此前最高值量到之后的最低值，未计持仓中的波动。';
const cnBias='想知道有这项条件时盈利的比例，要在所有满足条件的记录中数盈利笔数。只从盈利记录里找条件，回答的是另一个问题。分组没有重新寻找机会，两组可能处在不同市况，不能把差异当作这项条件造成的结果。';
const cnPaper='这是固定参数的历史纸面模拟。所有买卖价、退出顺序和费用均为假设，不能据此确认实际成交或预测收益。';
const cnExpected='每笔用相同的计划风险单位比较，平均净 R 就是把组内每笔扣费后的 R 相加再除以笔数。假设 10 笔里有 7 笔各赚 0.3R，另 3 笔各亏 1R。盈利占比是 70%，平均每笔却为 (7 × 0.3 − 3 × 1) ÷ 10 = −0.09R。';
const cnQuestions=[
 ['回踩刚收完，收盘守住旧高。现在呢？',['进入观察，等触发','已经触发','取消计划'],0,'位置符合必要条件，收盘信号还没出现。'],
 ['价格收过局部高点，但还在上一段大阴线的开盘下方，能说明什么？',['主趋势已恢复','局部反弹，外部结构仍待核对','上涨必然结束'],1,'局部收复与完整否认上一段下跌是两个不同的判断。'],
 ['同一根先触及撤销位，收盘时却高过触发线，如何处理？',['以收盘触发为准','有加分就保留','撤销原计划'],2,'撤销优先。盘中触低发生在这根收盘确认之前，旧计划已终止。'],
 ['同一段回落既浅、阴线又短，可以算两份独立优势吗？',['每项都加分','先核对是否在重复描述同一段行情','能保证盈利'],1,'同一份价格证据可能被描述两次。先按相同的样本、成本和退出条件做对照。'],
 ['四笔模拟都盈利，是否足以提高下一笔的风险预算？',['不足，换时段验证','足够，四笔都赢了','可以删去止损'],0,'小样本容易受个别走势影响。先固定原规则，在未用于选条件的时期检查净收益和回撤。']
];
const cnFields=[
 ['方向和位置','哪类行情才观察？','写明现货品种、主周期、用哪一段高低点定方向、到哪个区域才观察。'],
 ['推动与回调','怎么辨认强弱？','列出第一推打破的结构、反向回撤幅度或用时，以及什么样的反攻不能算弱。'],
 ['触发','哪个时刻才算数？','写清使用哪个价、比较哪根 K 线、相等算不算、最早何时能模拟执行。'],
 ['否决和到期','什么时候停止？','哪些价格使计划失效？最多等几根？触发与否决同时出现时谁优先？'],
 ['候选加分项','多了什么证据？','只选一条价格证据，写下如何划分满足组和未满足组。也可明确写暂不使用。'],
 ['风险与退出','参与以后怎么处理？','用模拟金额写预算、费用、止损、持有依据和退出规则，压力过大时如何放弃。'],
 ['复盘','怎么判断这条规则有用？','记录未参与的原因，固定其他条件，分别检查样本数、净 R 和回撤，再用新时段复核。']
];
const cnWorked=[
 '研究 ETH/USDT 现货小时线。只观察收盘严格超过此前 24 根最高价的向上突破。这个高点是回踩要检验的位置。',
 '记录突破实体、回调距离和用时。示范只要求随后 3 根内首次触及旧高且收盘守住。回调很急时另记反例，暂不把主观强弱作为筛选门槛。',
 '回踩后的第 1 至第 3 根，收盘严格超过回踩柱最高价才确认。相等继续等，最后一根相等则到期。通过风险检查后才按下一根开盘模拟。',
 '回踩收在旧高下方就放弃。其后若最低触及回踩低点，或收盘低于旧高，先撤销。先查撤销，再查触发，最后查到期。错过不补记。',
 '先只研究“守住起点”。回踩低点高于突破阳线开盘归入满足组，等于或低于归入另一组。两组用相同风险预算。',
 '虚构现金 1,000 USDT，每次预算 10 USDT。按买价的 0.10% 预留往返费用。止损在回踩低点，目标为买价加两倍止损价差。以 0.0001 ETH 为一步，取不超过现金和损失预算的最大数量。开盘不高于止损或不足一步就跳过。先碰先退，同柱都碰按止损，跳空跌过止损按开盘。都没碰则在入场起第 12 根收盘退出。',
 '分别记下撤销、到期和跳过的原因。只在已退出的模拟里分组，列出盈利笔数、总数、平均净 R 和回撤。用新时段复查。若样本稀少或结果相反，保留疑问。'
];
const cnRuleExample=cnFields.map(([name],i)=>[name,cnWorked[i]]);
const cnTransfer='这份个人规则给自己增加了现金、预算和最小数量约束。上一节按单位风险统计，不能把上一节的样本数当成新规则的检验结果。';
const cnStretch='原先的加分项如果改为必要条件，会挡住哪些原本允许的机会？先写成新版本，再按时间从头重新找。若提前放弃后可以寻找新机会，结果可能与直接删去旧记录不同。';
const cnRefs=['trade-system-build','necessary-conditions','kline-market-reading','strength-and-momentum','pullback-continuation','order-deconstruction-backtest'];
const cnCases=[['BTC',2270],['ETH',713],['ETH',3761],['BTC',3474],['ETH',1688]];
const cnChoices=['继续等待','触发模拟','撤销计划','到期结束'];
const cnExample=['ETH',944];
const cnRow=(asset,i)=>marketData[asset][i].slice(0,4);
function cnSetup([asset,b]){
  const level=histMax(marketData[asset].slice(b-24,b));
  let p=b+1;
  while(p<=b+3&&cnRow(asset,p)[2]>level)p++;
  const raw=cnRow(asset,p);
  if(cnRow(asset,b)[3]<=level||p>b+3||raw[3]<level)throw Error('回踩样本不符合规则');
  return {asset,b,p,level,origin:cnRow(asset,b)[0],peak:histMax(marketData[asset].slice(b,p)),high:raw[1],low:raw[2]};
}
function cnDecision(m,row,n){
  if(row[2]<=m.low||row[3]<m.level)return 2;
  if(row[3]>m.high)return 1;
  return n===3?3:0;
}
function cnVerdict(m,n){
  const row=cnRow(m.asset,m.p+n),answer=cnDecision(m,row,n);
  const veto=row[2]<=m.low?'最低 '+hm(row[2])+' 已触及或跌破回踩低点 '+hm(m.low):'收盘 '+hm(row[3])+' 已低于旧高 '+hm(m.level);
  const facts=row[3]>m.high?'收盘 '+hm(row[3])+' 高于触发线 '+hm(m.high):
    (row[1]>m.high?'最高 '+hm(row[1])+' 曾越线，但':'')+'收盘 '+hm(row[3])+' 未超过 '+hm(m.high);
  const why=answer===2?veto+'。'+(row[3]>m.high?'虽然'+facts+'，仍以撤销优先。':'旧计划停止。'):
    facts+'，没有碰到撤销条件。'+(answer===0?'还可以等 '+(3-n)+' 根。':answer===3?'第三根已结束，不延长。':'最早从下一根开盘开始纸面模拟。');
  return {answer,why};
}
function cnExampleSteps(){
  const m=cnSetup(cnExample),{asset,b,p,level,high,low,peak}=m;
  const first=cnRow(asset,b),pull=cnRow(asset,p),r=cnGroups(asset,0)[0].find(v=>v.b===b);
  const trigger=cnRow(asset,r.t);
  return [
    [b,'突破','旧高是 '+hm(level)+'。这根收在 '+hm(first[3])+'，方向有了第一条依据。还没有发生回踩，不能跳到触发。'],
    [p,'回踩','09 时柱最低 '+hm(cnRow(asset,b+1)[2])+'，离旧高还差 '+hm(cnRow(asset,b+1)[2]-level)+'。10 时柱才回到 '+hm(low)+'，收回到 '+hm(pull[3])+'。此刻才知道触发线是 '+hm(high)+'。接下来 3 根里先看有没有碰到撤销位。'],
    [r.t,'触发','最低 '+hm(trigger[2])+' 高于回踩低点，收盘 '+hm(trigger[3])+' 也越过触发线。回踩守住突破阳线开盘 '+hm(m.origin)+'，这次收盘还越过前峰 '+hm(peak)+'。两项都记下，风险预算保持不变。'],
    [r.end,'复盘','下根开盘 '+hm(r.entry)+' 模拟买入。持有 12 根都未碰到止损 '+hm(low)+' 或目标 '+hm(r.target)+'，第 12 根收于 '+hm(r.exit)+'。每单位成本 '+hm(r.cost,5)+' USDT，净结果约 '+cnR(r.net)+'。按规则执行和单笔盈利应分开评价。']
  ];
}
function cnInterpret(phase){
  const m=cnSetup(cnExample),r=cnGroups(m.asset,0)[0].find(x=>x.b===m.b);
  const a=cnRow(m.asset,m.b),pull=cnRow(m.asset,m.p),t=cnRow(m.asset,r.t);
  const risk=r.entry-r.low+r.cost,qty=Math.floor(10/risk*10000)/10000;
  return [
    ['结构 · 打破了什么？','08 时柱从 '+hm(a[0])+' 收到 '+hm(a[3])+'，实体推进 '+hm(a[3]-a[0])+' USDT，收过旧高 '+hm(a[3]-m.level)+' USDT。单次越界只说明这一处高点被突破。'],
    ['节奏 · 这一段回调算弱吗？','从突破开盘到回踩前最高，一共上行 '+hm(m.peak-m.origin)+'。从这个高点到回踩低点，回吐 '+hm(m.peak-m.low)+'，约占 '+hm((m.peak-m.low)/(m.peak-m.origin)*100,1)+'%。回踩柱收在离自身最高仅 '+hm(m.high-pull[3])+' 的地方，显示这一小时内有收复。回落幅度不小，不能只凭守住旧高就称为弱回调。'],
    ['信号 · 足以认定强弱强吗？','11 时柱的阳线实体为 '+hm(t[3]-t[0])+'，收盘比回踩前峰高 '+hm(t[3]-m.peak)+'。这满足示范的收盘触发标准。若你的模型还要求回调较浅或突破后继续跟随，前一项有争议，后一项尚未可见。先写清这些要求是门槛还是加分。'],
    ['管理 · 换算一份虚构预算','假设可用 1,000 USDT，最多计划损失 10 USDT，每枚计划风险 '+hm(risk,5)+' USDT。用 10 除以它，按 0.0001 ETH 向下取整为 '+hm(qty,4)+' ETH。预留往返费用后约需 '+hm((r.entry+r.cost)*qty)+' USDT，计划损失约 '+hm(qty*risk,4)+' USDT，按本次模拟退出价实际净亏约 '+hm((r.entry+r.cost-r.exit)*qty)+' USDT。跳空等情况可能使损失超过预算。']
  ][phase];
}
// Scan a single time-ordered stream. Do not resample after applying optional tags.
function cnScan(asset){
  const rows=marketData[asset],list=[];
  let m=null,trade=null;
  for(let i=24;i<rows.length;i++){
    const [o,h,l,c]=rows[i];
    if(!m){
      const level=histMax(rows.slice(i-24,i));
      if(c>level)m={asset,b:i,level,origin:o,peak:h};
      continue;
    }
    if(m.p===undefined){
      if(l<=m.level){
        if(c<m.level)m=null;
        else Object.assign(m,{p:i,high:h,low:l});
      }else if(i-m.b===3)m=null;
      else m.peak=Math.max(m.peak,h);
      continue;
    }
    if(m.t===undefined){
      const state=cnDecision(m,rows[i],i-m.p);
      if(state===1)Object.assign(m,{t:i,close:c,held:m.low>m.origin,beyond:c>m.peak});
      else if(state!==0)m=null;
      continue;
    }
    if(!trade){
      if(o<=m.low){m=null;continue}
      trade={entry:o,cost:o/1000,target:Math.round((3*o-2*m.low)*100)/100};
    }
    const {entry,cost,target}=trade;
    const reason=l<=m.low?'止损':h>=target?'止盈':i-m.t===12?'期限结束':'';
    if(!reason)continue;
    const exit=reason==='止损'?Math.min(m.low,o):reason==='止盈'?target:c;
    list.push({...m,...trade,end:i,exit,reason,net:(exit-entry-cost)/(entry-m.low+cost)});
    trade=m=null;
  }
  return list;
}
const cnCache={};
const cnHas=(r,tag)=>[r.held,r.beyond,r.held&&r.beyond][tag];
function cnGroups(asset,tag){
  const rows=cnCache[asset]??=cnScan(asset);
  const yes=r=>cnHas(r,tag);
  return [rows,rows.filter(yes),rows.filter(r=>!yes(r))];
}
const cnGroupLabels=['全部','满足','未满足'];
function cnSplit(asset){
  const rows=cnGroups(asset,0)[0];
  return ['都没有','只有守住起点','只有收过前峰','两项都有'].map((name,i)=>[name,cnStats(rows.filter(r=>+r.held+2*r.beyond===i))]);
}
function cnCompare(asset,tag){
  const [base,a,b]=cnGroups(asset,tag).map(cnStats);
  return asset+'/USDT，'+base.n+' 笔里，满足「'+cnTags[tag][0]+'」的 '+a.n+' 笔有 '+a.wins+' 笔盈利，平均 '+a.avg+'。未满足的 '+b.n+' 笔有 '+b.wins+' 笔盈利，平均 '+b.avg+'。'+
    (Math.min(a.n,b.n)<=5?'其中一组只有 '+Math.min(a.n,b.n)+' 笔，一两笔就能大幅改变比例。':'换一个品种复核，再用没有参与挑选条件的时段重做。');
}
function cnTwoMarkets(){
  return ['ETH','BTC'].map(asset=>{
    const [all,both]=cnGroups(asset,2);
    const two=cnStats(both),one=cnStats(all.filter(r=>r.held!==r.beyond));
    return [asset+'/USDT',two.wins+' / '+two.n,two.avg,one.wins+' / '+one.n,one.avg];
  });
}
const cnTakeaway='两项都有时，ETH 的盈利占比和平均净 R 都更低，BTC 的两项数值都更高。BTC 两项都满足的组仍然平均亏损。两种现货各自只有 23 笔，且都没有零项记录，不能据此认定每多一项条件就更有优势。';
const cnR=x=>(x>0?'+':'')+hm(x)+'R';
function cnStats(rows){
  let sum=0,top=0,dd=0,wins=0;
  for(const r of rows){
    sum+=r.net;top=Math.max(sum,top);dd=Math.max(dd,top-sum);
    if(r.net>0)wins++;
  }
  const n=rows.length;
  return {n,wins,avg:n?cnR(sum/n):'—',rate:n?hm(wins*100/n,1)+'%':'—',dd:n?hm(dd)+'R':'—'};
}
function cnCSV(asset,tag){
  return [['现货','突破柱开始 UTC','回踩柱开始 UTC','触发确认 UTC','旧高','回踩低点','回踩高点','突破阳线开盘','回踩前峰','触发收盘','守住起点','收过前峰','所选条件','满足','模拟入场 UTC','买价','止损','目标','退出柱开始 UTC','卖价','退出原因','单位成本 USDT','净 R'].join(','),
    ...cnGroups(asset,tag)[0].map(r=>[asset+'USDT',hTime(r.b),hTime(r.p),hTime(r.t+1),r.level,r.low,r.high,r.origin,r.peak,r.close,+r.held,+r.beyond,cnTags[tag][0],+cnHas(r,tag),hTime(r.t+1),r.entry,r.low,r.target,hTime(r.end),r.exit,r.reason,r.cost.toFixed(5),r.net.toFixed(8)].join(','))].join('\r\n');
}
function cnDefault(){return {step:0,trial:0,phase:0,variant:0,asset:'ETH',tag:0,group:0,pick:0,revealed:false,answers:{},drills:{},rules:cnFields.map(()=>''),versions:[],memos:{}}}
const cnMemoKey=c=>c.asset+'-'+c.tag;
const cnBlank=()=>({shown:0,rounds:[],choice:-1,basis:'',review:''});
function cnView({step,trial,phase,variant,asset,tag,group,pick,revealed}){return {step,trial,phase,variant,asset,tag,group,pick,revealed}}
function cnValidate(c){
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
  const txt=x=>typeof x==='string'&&x.length<=4000;
  const idx=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
  const fields=x=>Array.isArray(x)&&x.length===cnFields.length&&x.every(txt);
  function drillOk(k,r){
    if(!obj(r)||!Array.isArray(r.rounds)||!idx(r.shown,4)||![0,1].includes(r.shown-r.rounds.length)||!(r.choice===-1||idx(r.choice,4))||!txt(r.basis)||!txt(r.review))return false;
    let finished=false;
    for(const [i,d] of r.rounds.entries()){
      if(finished||!obj(d)||!idx(d.choice,4)||!txt(d.basis)||!d.basis.trim()||!txt(d.at)||!d.at)return false;
      finished=cnVerdict(cnSetup(cnCases[k]),i+1).answer!==0;
    }
    if(r.shown===r.rounds.length&&(r.choice!==-1||r.basis))return false;
    return finished?r.shown===r.rounds.length:!r.review;
  }
  if(!obj(c)||!idx(c.step,4)||!idx(c.trial,cnCases.length)||!idx(c.phase,4)||!['ETH','BTC'].includes(c.asset)||!idx(c.tag,3)||!idx(c.group,3)||!(c.pick===0||idx(c.pick,cnGroups(c.asset,c.tag)[c.group].length))||
    !idx(c.variant,cnSandbox.length)||typeof c.revealed!=='boolean'||
    !obj(c.answers)||!Object.entries(c.answers).every(([k,a])=>String(+k)===k&&idx(+k,cnQuestions.length)&&Array.isArray(a)&&a.length===2&&a.every(z=>idx(z,3)))||
    !obj(c.drills)||!Object.entries(c.drills).every(([k,r])=>String(+k)===k&&idx(+k,cnCases.length)&&drillOk(+k,r))||
    !fields(c.rules)||!Array.isArray(c.versions)||!c.versions.every(v=>obj(v)&&txt(v.at)&&v.at&&fields(v.rules)&&v.rules.every(x=>x.trim()))||
    !obj(c.memos)||!Object.entries(c.memos).every(([k,v])=>/^(BTC|ETH)-[0-2]$/.test(k)&&txt(v)))throw Error('条件论记录无效');
}
function cnDone(c,i){
  const n=c.drills[i]?.rounds.length;
  return !!n&&cnVerdict(cnSetup(cnCases[i]),n).answer!==0;
}
function cnProgress(c){
  const quiz=cnQuestions.filter((q,k)=>c.answers[k]?.[1]===q[2]).length;
  return '自测 '+quiz+' / '+cnQuestions.length+'　·　盲练完成 '+cnCases.filter((_,i)=>cnDone(c,i)).length+' / '+cnCases.length;
}
