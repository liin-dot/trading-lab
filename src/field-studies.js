// Each comparison uses the same event definition in the case, solution and population table.
// Group names describe what is known at the cut-off. Neither membership nor the denominator uses future prices.
const studyThemes=Object.create(null);
function fieldStudy(id,title,universe,buckets,question,target,unit,hint,analysis,limitation,rubric){
  studyThemes[id]={id,title,universe,buckets,question,target,unit,hint,analysis,limitation,rubric};
}
fieldStudy('structure','后段高点抬高，低点是否跟上？',
'取最近 12 个已结束的小时，等分为前后两个 6 小时区间。只纳入后段最高价严格高于前段最高价的时点。',
['后段最低也抬高','后段最低持平或降低'],'期末收盘高于观察时的收盘吗？','后段最低价减前段最低价','USDT',
'分别取每段最低成交价。保留差额正负号，切勿用首尾收盘替代极值。',
'更高的高点说明上方曾有成交。后段低点也抬高，才表明两个区间的下边界同向移动。如果低点下降，可能只是波动范围扩大。',
'这是固定区间的极值比较。单笔异常成交就能改写高低点，区间边界平移一小时也可能改变组别。它和按左右邻居确认的摆动趋势要分别解释。',
'指出两段高点和低点各自的方向。若把分段改成按摆动点，指出还需等哪种确认。');
fieldStudy('price','下影有多长，与随后收过原高有关吗？',
'计算 (收盘 − 最低) ÷ (最高 − 最低)，只保留收在全幅上三分之一、全幅大于零的小时。下影取实体下端至最低。',
['下影占全幅至少 60%','下影占全幅不足 60%'],'期末收盘严格高于原小时最高价吗？','下影长度占全幅的百分比','%',
'实体下端取开盘与收盘的较小值。下影除以高低差，再乘 100。用未舍入的比例分组。',
'两组都已收在区间上部，把收盘位置相近的情形放在一起，才能进一步讨论下影本身。长下影可能源于低价被迅速收回，也可能只是较大的双向波动。',
'原高离收盘的距离、之前是否处于跌势、当时总波幅都可能不同。把长下影与反转直接画等号，会忽略位置和时限。达到原高与收过原高也应分开。',
'写明实体下端取开还是取收，指出下影比例和原高两个数分别用于分组还是核对结果。');
fieldStudy('pattern','相近的两个高点离双顶成立还有多远？',
'本小时最高严格高于之前 3 小时各自的最高。取此前 24 小时最高的首次出现为旧峰，要求与本小时相距至少 4 根，两峰价差绝对值不超过旧峰的 1%。两峰之间（不含两端）的最低为颈线。仅纳入本小时收盘未破颈线的候选。',
['两峰偏差不超过 0.25%','偏差大于 0.25% 且不超过 1%'],'期末收盘严格低于原颈线吗？','两峰的绝对价差占旧峰的百分比','%',
'用本小时最高减旧峰，取绝对值，除以旧峰再乘 100。颈线只能用两峰之间的最低成交价。',
'两个高点靠近只说明测试了相近价格。跌破颈线是另一个事件。将当前柱记为候选峰，避免拿未来的右侧确认来筛选当前时点。',
'本例用几何条件筛选，未检查全部经典双顶条件。两个高点越接近，并不表示颈线距离也相同。某条颈线可能离收盘特别远，四小时内很难触及。',
'同时列出两峰、颈线和第二次冲高后的收盘位置。解释尚不能确认经典双顶的原因。');
fieldStudy('trend','价格在均线上方，斜率还增加了什么信息？',
'只保留收盘严格高于本时点 12 小时简单均线 MA12 的记录。比较这条均线与一小时前的均值。',
['MA12 上升','MA12 持平或下降'],'期末收盘高于观察时的收盘吗？','MA12 相对一小时前的变化额','USDT',
'两个窗口共享 11 个收盘。新收盘减 12 小时前被移出的收盘，再除以 12。不要用图上已经舍入的两个均值相减。',
'站在均线上方回答价格相对过去平均值的位置。均线上行回答新价格与移出值的关系。两件事并不总是一起发生。',
'两条条件都使用同一收盘序列。即使合并后比例变化，也要检查移出的一根是否异常，以及时段分布是否改变。不能当作两套来源独立的证据。',
'展示滚动窗口移入和移出的是哪两笔收盘，并分别判断相对位置与均线斜率。');
fieldStudy('momentum','累计上涨时，最近三小时是在加速吗？',
'用 6 小时前到当前的收盘变化筛选，要求总变化大于零。再将这段时间拆成两个连续的 3 小时区间，各自用起始收盘作分母。',
['后段收益率较高','后段收益率持平或较低'],'期末收盘高于观察时的收盘吗？','后段收益率减前段收益率','个百分点',
'前段用中间收盘除以起点，后段用终点除以中间收盘。两个百分数之差用百分点表示。',
'累计上涨可以主要发生在前半段。若后段涨幅较低，只能说这段的相对速度变慢，不能因此把累计方向改成下跌。',
'这里的加速是两个等长收益率之间的比较。一笔大跳动跨过分段边界，组别即可改变。它也不等同于 RSI、MACD 等平滑指标的背离。',
'写出三个时点的收盘及两个不同分母。把净方向和动量变化写成两个判断。');
fieldStudy('volatility','波幅放大后，接下来还会高于原均值吗？',
'对每根取 (最高 − 最低) ÷ 前收盘作为相对波幅。以此前 24 根相对波幅的算术平均为固定基准。只纳入当前波幅至少达到基准的时点。',
['达到基准 2 倍或以上','达 1 倍但不足 2 倍'],'后续各小时相对波幅的均值仍高于原基准吗？','当前相对波幅是此前均值的几倍','倍',
'先用前收盘归一化每一根。当前相对波幅除以此前 24 根的平均相对波幅。不能把当前也放进参照。',
'波动扩大可以发生在上涨或下跌方向。这里问的是接下来是否仍然活跃，不能只凭最后一笔价格来打分。',
'原基准偏低时，即使后续已经明显收敛，也可能仍高于原基准。相对波幅是高低差的标准化，和多期收益率标准差、真实波幅的口径各不相同。',
'分别列出原基准、当前相对波幅和比较倍数。给出一种价格没有方向却仍满足波动延续的路径。');
fieldStudy('volume','放量突破后，收盘还能守住旧高吗？',
'仅取本小时收盘严格高于此前 24 个完整小时最高价的突破。用本小时基础资产成交量除以前 24 小时均量。观察期间原突破线保持不动。',
['相对量至少 2 倍','相对量低于 2 倍'],'期末收盘仍严格高于原来的 24 小时最高价吗？','本小时成交量是前 24 小时均量的几倍','倍',
'取数量列，不用成交额或笔数。参照量是前 24 根之和除以 24，与待观察这根不重叠。',
'放量说明这一小时发生了更多换手。若要问量能是否增加判断价值，至少要比较同样发生收盘突破、但相对量处于另一组的样本。',
'放量时突破幅度也可能更大，收盘离原高更远，本来就有更宽的回落空间。只看两组保持率不能把差异都归给成交量。',
'同时报告越过旧高多少和相对量多少。分开检验守住旧高与收盘继续上涨。');
fieldStudy('flow','收盘下跌时，主动买入多意味着什么？',
'取本小时收盘低于前一小时收盘的时点。用归档中主动买入的基础资产数量除以本小时全部成交量。',
['主动买入量过半','主动买入量未过半'],'期末收盘高于观察时的收盘吗？','主动买量占全部成交量的百分比','%',
'主动买量和总量都用同一种基础资产计量。一个交易的数量只计算一次。不要用 USDT 金额除以币的数量。',
'主动买入表示买方接受已有卖价。若卖方持续在相近位置提供流动性，主动买量占优也可能没有抬升收盘。先查数量再看价格响应。',
'小时汇总看不出成交先后与挂单补充。就算观察到价量分歧，也缺乏足迹分布、撤单记录和身份信息来证实某一类机构在吸收。',
'算出主动卖量，再写出一个不依赖交易者身份的解释。指出需要哪些新增数据才能检验另一种解释。');
fieldStudy('schools','跌穿旧低，何种证据才能说明收回？',
'只纳入本小时最低价严格低于此前 24 个完整小时最低价的情形。原低点固定，用收盘判断是否收回。',
['收盘重新高于旧低','收盘仍在旧低或以下'],'期末收盘严格高于原低点吗？','本小时收盘减旧低点','USDT',
'旧低点来自此前 24 根的最低价列，排除本小时。结果保留正负号。',
'价格行为可以称这次为下穿测试。采用威科夫框架还要说明此前是否存在交易区间、后续测试如何。交易者动机无法从一次收回推得。',
'本题只编码价格位置，不能当作对威科夫、SMC 或其他流派的整体验证。两组在观察起点到旧低的距离就不同，检验结果会受这项距离影响。',
'用一个中性术语描述已发生的穿越。再比较两种流派各自要求但目前尚未给出的证据。');
fieldStudy('markets','BTC 上涨之后，ETH 会在下一段跟涨吗？',
'以所选资产为先行观察对象，取其本小时相对前收上涨的时点。另一资产使用相同交易所与 UTC 小时。把同期和后续变化严格分开。',
['先行资产涨幅至少 1%','先行资产涨幅大于 0 且小于 1%'],'另一资产的期末收盘高于它在观察时的收盘吗？','先行资产本小时收盘涨幅','%',
'用先行资产本小时收盘除以上一小时收盘，再减 1、乘 100。检验期从当前收盘之后开始。',
'两者同一小时上涨是同步信息。要提出补涨解释，必须把另一资产从当前收盘到未来的独立一段拿出来检查。可同步上涨而后续回落。',
'先行只是计算中选作条件的资产，未证明信息真的先到。共同市场因素、流动性和小时分界都可能改变观察。反向切换资产后，条件和被解释的对象都会交换。',
'列出两者同步时段与另一资产后续时段。再说明 ETH/BTC 比值变化和 ETH 以 USDT 计价的方向为何不同。');
fieldStudy('setups','盘中越过与收盘突破，差在哪里？',
'本小时最高价严格超过此前 24 个完整小时最高价。固定这个旧高点，按本小时收盘在其上方或未越过分组。',
['收盘突破','仅盘中越过'],'期末收盘严格高于原高点吗？','本小时收盘超过旧高的比例','%',
'用当前收盘除以旧高，再减 1、乘 100。若收盘已经退回下方，结果为负数。',
'等到收盘确认会排除一部分短暂越过，同时也意味着知道结果更晚。按旧高和按确认时的收盘价分别比较，可以区分维持位置与继续上行。',
'收盘在边界之上本来就有距离优势。期末仍在上方不代表从确认时点开始获得正收益，更没有计入可成交价、费用和未成交。',
'给出盘中穿越和收盘确认两个判断。说明若用当前收盘为新基准，问题会怎样改变。');
fieldStudy('risk','过去四小时收高，随后曾否下探 1%？',
'选择过去 4 小时收盘相对起点上涨的时点。用观察时的收盘作为固定参考，记录后续期间价格曾否比它低至少 1%。',
['过去 4 小时涨幅至少 2%','涨幅大于 0 且小于 2%'],'观察后的最低成交价是否触及或低于参考价的 99%？','参考价下方 1% 的价格','USDT',
'当前收盘乘 0.99。用未舍入的结果判定，课堂数值答案保留两位。这里的参考价不是个人实际买价。',
'期末涨跌只用首尾。期间最低相对参考价的变化可以揭示中途压力。即使最后收高，期间仍可能穿越事先关心的位置。',
'本题衡量从固定参考价起算的逆向幅度，并非从任意新高起算的最大回撤。低价曾经出现，不能推出止损委托的成交时间、数量或价格。',
'报告阈值、首次触及的小时和期末变化。若没有触及，写出最低价到阈值还差多少。说明实际成交仍需要的证据。');
const historyMid=Date.UTC(2024,6,1);
const studyMid=(historyMid-marketData.start)/hourMs;
const otherCoin=symbol=>symbol==='BTC'?'ETH':'BTC';
function normSpread(series,i){return (series[i][1]-series[i][2])/series[i-1][3]}
function spreadMean(rows,end,n){
  let sum=0;
  for(let i=end-n+1;i<=end;i++)sum+=normSpread(rows,i);
  return sum/n;
}
function boundedPeak(rows,first,last,col,sign){
  let j=first;
  for(let i=first+1;i<=last;i++)if(sign*rows[i][col]>sign*rows[j][col])j=i;
  return rows[j][col];
}
function studyObservation(id,symbol,i){
  const a=marketData[symbol];
  if(i<25||i>=a.length)return null;
  const [o,h,l,c,v,,n,b]=a[i],p=a[i-1][3];
  const high=()=>boundedPeak(a,i-24,i-1,1,1),low=()=>boundedPeak(a,i-24,i-1,2,-1);
  const point=(test,value,ref=c,meta={})=>({id,symbol,i,group:test?0:1,value,ref,meta});
  switch(id){
    case 'structure':{
      const high1=boundedPeak(a,i-11,i-6,1,1),high2=boundedPeak(a,i-5,i,1,1);
      if(high2<=high1)return null;
      const low1=boundedPeak(a,i-11,i-6,2,-1),low2=boundedPeak(a,i-5,i,2,-1);
      return point(low2>low1,low2-low1,c,{high1,high2,low1,low2});
    }
    case 'price':{
      if(h===l||(c-l)*3<(h-l)*2-1e-8)return null;
      const wick=Math.min(o,c)-l;
      return point(wick*5>=(h-l)*3-1e-8,wick*100/(h-l),h,{wick});
    }
    case 'pattern':{
      const peak=high(),distance=Math.abs(h-peak);
      if(distance>peak*.01+1e-8||h<=boundedPeak(a,i-3,i-1,1,1))return null;
      let j=i-24;while(a[j][1]!==peak)j++;
      if(i-j<4)return null;
      const neck=boundedPeak(a,j+1,i-1,2,-1);
      if(c<neck)return null;
      return point(distance<=peak*.0025+1e-8,distance*100/peak,neck,{peak,j});
    }
    case 'trend':{
      const ma=priceMA(a,i,12),retired=a[i-12][3];
      return c>ma+1e-8?point(c>retired,(c-retired)/12,c,{retired,ma}):null;
    }
    case 'momentum':{
      const earlier=a[i-6][3],mid=a[i-3][3],delta=c/mid-mid/earlier;
      return c>earlier?point(delta>1e-12,100*delta,c,{earlier,mid}):null;
    }
    case 'volatility':{
      const base=spreadMean(a,i-1,24),ratio=normSpread(a,i)/base;
      return ratio>=1?point(ratio>=2,ratio,base,{base}):null;
    }
    case 'volume':{
      const level=high();
      if(c<=level)return null;
      let total=0;for(let j=i-24;j<i;j++)total+=a[j][4];
      return point(v*24>=2*total,v*24/total,level,{base:total/24});
    }
    case 'flow':return c<p?point(2*b>v+1e-10,100*b/v):null;
    case 'schools':{
      const level=low();return l<level?point(c>level,c-level,level):null;
    }
    case 'markets':return c>p?point(c>=1.01*p-1e-8,100*(c/p-1),marketData[otherCoin(symbol)][i][3]):null;
    case 'setups':{
      const level=high();return h>level?point(c>level,100*(c/level-1),level):null;
    }
    case 'risk':{
      const from=a[i-4][3];return c>from?point(c>=1.02*from-1e-8,c*.99,c*.99,{from}):null;
    }
    default:throw Error('Unknown event '+id);
  }
}
function studyResult(obs,horizon){
  const {id,symbol,i,ref}=obs,asset=id==='markets'?otherCoin(symbol):symbol,rows=marketData[asset];
  if(!Number.isInteger(horizon)||horizon<1||i+horizon>=rows.length)throw Error('Invalid study horizon');
  const final=rows[i+horizon][3],change=final/rows[i][3]-1;
  let metric=final,pass=final>ref;
  if(id==='pattern')pass=final<ref;
  if(id==='volatility'){metric=spreadMean(rows,i+horizon,horizon);pass=metric>ref}
  if(id==='risk'){metric=boundedPeak(rows,i+1,i+horizon,2,-1);pass=metric<=ref+1e-8}
  return {pass,metric,asset,change,final};
}
function studyMedian(values){
  if(!values.length)return null;
  const data=values.slice().sort((x,y)=>x-y),m=data.length>>1;
  return data.length%2?data[m]:(data[m-1]+data[m])/2;
}
function studyCounts(id,symbol,horizon,thin=false){
  const ranges=[[25,studyMid],[studyMid,marketData[symbol].length]];
  const halves=ranges.map(([first,stop])=>{
    const groups=[[],[]];let prior=-Infinity;
    for(let i=first;i<stop-horizon;i++){
      if(thin&&i-prior<24)continue;
      const obs=studyObservation(id,symbol,i);
      if(!obs)continue;
      prior=i;groups[obs.group].push({...studyResult(obs,horizon),i});
    }
    return groups;
  });
  const full=[0,1].map(k=>halves[0][k].concat(halves[1][k]));
  return [...halves,full].map(groups=>groups.map(events=>{
    const n=events.length,yes=events.filter(x=>x.pass).length,up=events.filter(x=>x.change>0).length;
    return {n,yes,up,p:n?yes/n:null,median:studyMedian(events.map(x=>x.change)),events};
  }));
}
