// 24 editorial selections. They illustrate contrasting issues, not a frequency estimate.
const studyCases={
 "structure": [
  "ETH",
  1200,
  6402
 ],
 "price": [
  "BTC",
  875,
  7409
 ],
 "pattern": [
  "ETH",
  2313,
  5237
 ],
 "trend": [
  "ETH",
  4142,
  8354
 ],
 "momentum": [
  "BTC",
  1970,
  4647
 ],
 "volatility": [
  "ETH",
  239,
  4869
 ],
 "volume": [
  "ETH",
  2351,
  6900
 ],
 "flow": [
  "BTC",
  2582,
  5693
 ],
 "schools": [
  "ETH",
  3590,
  7794
 ],
 "markets": [
  "BTC",
  1782,
  6136
 ],
 "setups": [
  "BTC",
  3927,
  7623
 ],
 "risk": [
  "ETH",
  3008,
  8126
 ]
};
const caseDebriefs={
  structure:[
    '后段低点上移 34，但随后第一个小时就收至 2,921.60，第四个小时仍在 2,934.99 下方。把“两个区间一同抬高”换成“今后不再回落”，在逻辑上多加了一个尚未检验的承诺。',
    '后段低点低了 2.46，后续四个收盘逐次走低。这个结果与偏弱的解释相容，但不能证明微小的新低必然导致下行。可改用不同分段检查同一低点还在不在比较窗口内。'],
  price:[
    '第一小时收在 42,789.36，尚未收过原高。第二小时首次收在 42,853.84 之上。若当时的假设只给一小时，这次应记失败。四小时检验通过，也不能倒改一小时的结论。',
    '后续最高成交到 68,100，超过了原高 67,934.39。四个小时的收盘却都没超过原高。影线越长不保证确认越快，连判定字段从最高换成收盘都会改变答案。'],
  pattern:[
    '两峰价格非常接近，但前三个新收盘仍在 3,325 之上。第四次才收至 3,318.41。本题只检验颈线，不能把两峰高度直接当成随后跌幅。',
    '两峰偏差约 0.835%，比另一种较严格的筛选宽。第三个小时已收破 2,478.53。即使把门槛缩小会剔除这次候选，也不能仅为了保留一次成功就事后放宽。'],
  trend:[
    '前三个收盘从 3,492.78 降到 3,478.74，第四小时才回到 3,524.01。原均线斜率为正，并不要求价格每小时都上升。若评价过程风险，应另外查看中途低点。',
    '观察时价格在 MA12 上方，均线却下移。最终收在 3,930.89，高于起点。对最近变化的描述和对下一段的预测，需要分别作证。'],
  momentum:[
    '后半段涨速较慢，后续第一小时收低，第四小时却高于起点。动量减弱没有单独给出反转时点。用一个小时和四个小时检验会得到不同答案。',
    '后段涨速更快。随后第三个小时收在 58,296.90，一度高于起点，第四小时降至 57,576.01。“期间有过上涨收盘”和“期末收高”在这组数据中分离。'],
  volatility:[
    '起点时当前相对波幅已是原均值的两倍以上。后续四小时平均约 1.39%，低于先前约 1.72% 的基准，价格最终却比起点高。方向判断不能代替波幅检验。',
    '当前只处在 1 至 2 倍的一组，随后相对波幅均值仍高于约 0.66% 的基准。检查各小时的贡献，分辨是多次大幅波动，还是一次较大波幅抬高了平均。'],
  volume:[
    '放量超过 2 倍，收盘也确实突破。下一小时却收在 3,429.30，已经低于旧高 3,429.99，此后三个收盘也都在其下。少 0.69 仍符合事前“严格高于”判据的失败条件。',
    '后续四小时最低 2,546.66，盘中穿过旧高 2,548.43，四个收盘却都在原线上方。若把保持改成最低不能穿越，答案会改变。'],
  flow:[
    '主动买量未过半。随后最低跌到 59,678.16，第四小时收 61,445.57，才超过起点。先下探再修复与低位承接相容，仍缺逐档记录证明具体承接方式。',
    '主动买占比只略过半，若只显示两位小数就很容易看成正好 50%。随后四个收盘都低于起点。一个微小的正成交量差，既不能代表显著失衡，也不能确定成交的先后分布。'],
  schools:[
    '观察时收盘已回到旧低上方 4.31，但下一小时又收破，最终也在旧低之下。若某种流派还要求缩量复测、结构修复等条件，单独的收回不能代表整套方法已触发。',
    '观察时收在原低下方 14.80，第二个新收盘才站回去。允许两个小时修复的规则和要求当根收回的规则会把它分入不同组。规则的版本应当留在记录中。'],
  markets:[
    'BTC 已有约 1.82% 的小时涨幅。观察结束后的第一个小时 ETH 收盘略高，第四个小时却降至 3,659.05。要检验补涨，必须事先说明补多少、用什么计价和等多久。',
    'BTC 本小时涨幅不足 1%，接下来 ETH 从 2,339.43 升至 2,351.85。这一次同方向的结果不能证明单向带动。把两个市场对换，再核对条件组是否仍有同样的差异。'],
  setups:[
    '最高越过旧高，收盘退回。后续最高仅 69,862.40，未再越过 69,980。若盘中就计入，这次会是有效的观察样本。收盘规则则在起点就将它归入另组。',
    '前三个新收盘都守在原高之上，但第四个小时收至 90,193.51。以第三小时为终点可以通过，以事前约定的第四小时判断则失败。不能选择最有利的一根来结案。'],
  risk:[
    '期间最低 3,127.89，比阈值高约 3.66，四小时后仍低于参考价。期末为负并不必然触及下方 1%。要评价风险，比较的对象是最低成交价与固定阈值。',
    '后续最低 3,732.98，已经穿过下方 1% 的阈值。到第四小时，ETH 收盘却回到 3,823.16。单看期末涨幅会漏掉途中穿越，也无法据此假设止损单恰好按阈值执行。']
};
function caseObservation(id,variant=0){
  const [symbol,...indices]=studyCases[id];
  return studyObservation(id,symbol,indices[variant]);
}
function studyDescription(id,symbol){
  return id==='markets'?symbol+' 是条件资产，观察 '+otherCoin(symbol)+'。'+studyThemes[id].universe:studyThemes[id].universe;
}
function casePrompt(o){
  const {id,symbol,i,meta:m,ref}=o;
  const rows=marketData[symbol],r=rows[i],prev=rows[i-1][3],close=r[3];
  const period=(from,to)=>hTime(from).slice(5)+' 至 '+hTime(to+1).slice(5);
  const price=v=>hm(v),pct=v=>hm(v*100,5)+'%';
  switch(id){
    case 'structure':return [['前 6H',period(i-11,i-6)],['前高 / 前低',price(m.high1)+' / '+price(m.low1)],['后高 / 后低',price(m.high2)+' / '+price(m.low2)]];
    case 'price':return [['开 / 收',price(r[0])+' / '+price(close)],['高 / 低',price(r[1])+' / '+price(r[2])],['全幅',price(r[1]-r[2])]];
    case 'pattern':return [['旧峰 · '+hTime(m.j).slice(5),price(m.peak)],['当前最高',price(r[1])],['中间最低',price(ref)]];
    case 'trend':return [['移出 · '+hTime(i-11).slice(5)+' 收盘',price(m.retired)],['新收盘',price(close)],['当前 MA12',hm(m.ma,5)]];
    case 'momentum':return [['6 小时前',price(m.earlier)],['3 小时前',price(m.mid)],['当前收盘',price(close)]];
    case 'volatility':return [['最高 / 最低',price(r[1])+' / '+price(r[2])],['前收盘',price(prev)],['前 24 根相对波幅均值',pct(m.base)]];
    case 'volume':return [['前 24 小时最高',price(ref)],['前 24 小时均量',hm(m.base,5)+' '+symbol],['本小时数量',hm(r[4],5)+' '+symbol]];
    case 'flow':return [['前收 / 今收',price(prev)+' / '+price(close)],['主动买量',hm(r[7],6)+' '+symbol],['总量',hm(r[4],6)+' '+symbol]];
    case 'schools':return [['旧低',price(ref)],['本次最低',price(r[2])],['当前收盘',price(close)]];
    case 'markets':{
      const second=otherCoin(symbol),q=marketData[second];
      return [[symbol+' 前收 / 当前',price(prev)+' / '+price(close)],[second+' 前收 / 当前',price(q[i-1][3])+' / '+price(q[i][3])]];
    }
    case 'setups':return [['旧高',price(ref)],['本次最高',price(r[1])],['当前收盘',price(close)]];
    case 'risk':return [['4 小时前',price(m.from)],['当前收盘',price(close)],['期间变化',hPct(close/m.from-1,3)]];
  }
}
function caseSolution(o){
  const {id,symbol,i,meta:m,ref}=o,rows=marketData[symbol],r=rows[i],p=rows[i-1][3];
  const [open,h,l,c,v,,n,b]=r;
  switch(id){
    case 'structure':return hm(m.low2)+' − '+hm(m.low1);
    case 'price':return '('+hm(Math.min(open,c))+' − '+hm(l)+') ÷ ('+hm(h)+' − '+hm(l)+') × 100';
    case 'pattern':return '|'+hm(h)+' − '+hm(m.peak)+'| ÷ '+hm(m.peak)+' × 100';
    case 'trend':return '('+hm(c)+' − '+hm(m.retired)+') ÷ 12';
    case 'momentum':return '('+hm(c)+' ÷ '+hm(m.mid)+' − '+hm(m.mid)+' ÷ '+hm(m.earlier)+') × 100';
    case 'volatility':return '(('+hm(h)+' − '+hm(l)+') ÷ '+hm(p)+') ÷ '+hm(ref,8);
    case 'volume':return hm(v,6)+' ÷ '+hm(m.base,6);
    case 'flow':return hm(b,6)+' ÷ '+hm(v,6)+' × 100';
    case 'schools':return hm(c)+' − '+hm(ref);
    case 'markets':return '('+hm(c)+' ÷ '+hm(p)+' − 1) × 100';
    case 'setups':return '('+hm(c)+' ÷ '+hm(ref)+' − 1) × 100';
    case 'risk':return hm(c)+' × 0.99';
  }
}
function studyChart(o,n=0,second=false){
  const {id,symbol,i,ref,meta:m}=o;
  const ticker=second?otherCoin(symbol):symbol;
  const names={price:'原高',pattern:'颈线',volume:'24H 高点',schools:'24H 低点',setups:'24H 高点',risk:'下方 1% 线'};
  const length=id==='volatility'?26:25;
  const levels=[];
  if(names[id]&&(id!=='risk'||n))levels.push([names[id],ref]);
  if(id==='structure')levels.push(['前段最高',m.high1],['前段最低',m.low1]);
  if(id==='pattern')levels.push(['旧峰',m.peak]);
  if(['trend','flow','momentum','markets'].includes(id))levels.push(['原收盘',marketData[ticker][i][3]]);
  const lines=id==='trend'?[hMA(symbol,i+n,length+n,12)]:[];
  return histSeries(ticker,i+n,length+n,{levels,lines,cut:n?length:undefined,highlight:length-1});
}
function fieldPrecision(id){return ['structure','schools','risk'].includes(id)?2:3}
function answerString(o){return hm(o.value,fieldPrecision(o.id))+' '+studyThemes[o.id].unit}
function resultSentence(o,horizon){
  const x=studyResult(o,horizon),p=o.id==='volatility'?v=>hm(100*v,3)+'%':v=>hm(v);
  const verb=o.id==='volatility'?'平均相对波幅':o.id==='risk'?'期间最低成交价':'期末收盘';
  const condition=o.id==='pattern'?'低于':o.id==='risk'?'不高于':'高于';
  return (x.pass?'符合。':'未符合。')+x.asset+' '+verb+' '+p(x.metric)+'，检验条件为'+condition+' '+p(o.ref)+'。'+x.asset+' 期末相对起点变化 '+hPct(x.change)+'。';
}
