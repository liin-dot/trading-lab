// Stable string IDs keep newly added lessons separate from the original numeric progress keys.
const levels = ['入门','进阶','深入'];
const categories = [
  ['structure','市场结构','中途跌了，还算上涨吗？','比较最近两次冲高和回落，看看高点和低点有没有一起抬高。','l1 l4 l5 l6 trendline dow'],
  ['price','K 线与价格行为','冲高又跌回，图上怎么看？','先不加指标，直接看每根柱的高低和收盘位置。这种读图方法常叫裸 K。','pin l7 inside engulf l8 l9 retry l12'],
  ['pattern','形态与测幅','两次冲高回落，接着看哪里？','把两次冲高和中间的低点连起来，检查形状成立还缺什么。','double shoulders triangle flag fib harmonic'],
  ['trend','均线与趋势指标','价格在跌，均线怎么还在涨？','把最近几次收盘的平均值连成线，看看每换一个价格，线会怎么变。','ma ema wma dc adx sar super cloud'],
  ['momentum','动量与振荡指标','上涨在加快还是放慢？','用同样长的时间比较每段涨了多少，观察价格变化的速度。','rsi macd roc stoch trix divergence'],
  ['volatility','波动率与通道','都涨了两元，哪段起伏大？','除了比较起点和终点，还要量一量中途价格上下摆动了多少。','boll atr squeeze atrp keltner dispersion'],
  ['volume','成交量与量价分析','成交翻倍，价格也会涨吗？','数一数每段时间里实际买卖了多少，再看价格走了多远。','l10 l11 vwap avl obv profile'],
  ['flow','盘口与订单流','谁在主动买，谁在主动卖？','盘口显示等成交的报价。看订单流，可以逐笔检查哪一方主动接受了对方的价。','bookdepth l2 slippage delta cvd absorb'],
  ['schools','技术分析流派','同一张图，为什么看法不同？','有人先看高低点，有人还会看成交数量。比较各家用了哪些证据。','lenses wyckoff wave chan center gann smc fvg'],
  ['markets','多周期与跨品种','两张图可以直接比较吗？','先对齐时间，再比较同一商品的小时图和日图，或两种商品的涨跌。','l13 l14 l15 ratio relative align corr beta lag'],
  ['setups','交易方法与执行','什么时候等，什么时候放弃？','在看到结果前先写好，什么情况才模拟参与，什么情况就停止等待。','box revert breakout l16 l17 l18'],
  ['risk','风险管理与复盘','如果判断错了，会亏多少？','用买入数量和价差算一次损失，再计入费用，核对是否超出了计划。','l3 l19 l20 l21 expectancy drawdown l22 l23 l24']
].map(([id,title,goal,sample,ids],index)=>({id,title,goal,sample,ids:ids.split(' '),index}));

// Keep the familiar course names and stable IDs. Each short description can be
// read on its own, before the worked example introduces the technical terms.
const lessonStart={
  l1:'把“看起来会涨”改成一句到了约定时间就能查对的话。',
  l4:'价格涨到一半时还不知道哪里是最高点。等它回落后，再标出转头的位置。',
  l5:'分开比较两次高点和两次低点，判断价格往上、往下，还是来回走。',
  l6:'找出价格曾多次停下或掉头的一小段范围，看看后来有没有走过去。',
  trendline:'把两次回落的低点连起来，检查第三次回落离这条线有多远。',
  dow:'一张图在涨，另一张图没有跟上。这能给原来的判断增加多少把握？',
  pin:'裸 K 就是直接读价格。先看一根 K 线冲到哪里、跌到哪里，最后收在哪里。',
  l7:'下影线记录了价格从低处收回的距离。同样长的下影，出现在不同位置，含义可能不同。',
  inside:'后一根柱的最高和最低都没超出前一根，说明价格活动的范围缩小了。',
  engulf:'比较相邻两根柱，先只看开盘到收盘，再把最高和最低也算进去。',
  l8:'价格一度超过前高，和收盘时仍在前高之上，是两条不同的记录。',
  l9:'价格涨过一条旧边界又回到附近时，检查后来有没有守住它。',
  retry:'同一个价位试了两次，逐次记录有没有越过、有没有退回来。',
  l12:'先找到之前几次跌到哪里就停住，再看这一次跌过去后收在了哪边。',
  double:'两次冲高之间有一次回落。那次回落的最低点可以用来检查后续变化。',
  shoulders:'中间一次冲得最高，两边较低。把中间两次回落的低点连起来观察。',
  triangle:'每次冲高都低一些，每次回落又高一些，价格上下活动的空间就在收窄。',
  flag:'一段急涨之后慢慢回落，量一量已经退回了前面涨幅的几成。',
  fib:'给一段涨跌选个起点和终点，按比例标出中间位置，换个起点再比较。',
  harmonic:'量出第一段走了多远，再看下一段是否真的走了相似的距离。',
  ma:'把最近几次收盘价相加再平均。每来一个新价格，去掉一个最老的价格。',
  ema:'算平均数时让最近的价格占更多分量，观察线会多快跟上最新的涨跌。',
  wma:'从旧到新分别算一份、两份、三份，让不同日期的价格影响不同。',
  dc:'用前几根柱的最高、最低画两条线，再看下一根有没有走出这个范围。',
  adx:'这条线衡量一个方向上的运动有多强。下跌加快时，读数也可能变大。',
  sar:'跟着价格移动的一串点，什么时候会从图的下方换到上方？',
  super:'先估计最近的起伏有多大，再看一条参考线怎样跟着价格移动。',
  cloud:'图上画线的位置和用来算这条线的时间可能不同。这里把两者逐一对齐。',
  rsi:'把一段时间里的平均涨幅和平均跌幅放在一起，比较哪一边更大。',
  macd:'一条均线跟得快，一条跟得慢。看两条线的距离怎样变化。',
  roc:'拿现在的价格和几天前相比，算一算涨了或跌了百分之几。',
  stoch:'把最近一段的最高与最低当成两端，看收盘价更靠近哪一端。',
  trix:'把价格反复平均三次，再看这条更平缓的线变化得有多快。',
  divergence:'比较两次冲高。价格创了新高时，反映涨跌力度的数值也创新高了吗？',
  boll:'在平均价格上下各画一条线，观察价格离平均水平有多远。',
  atr:'上一次收盘和这次开盘之间也可能相差很远，算起伏时要把这段算进去。',
  squeeze:'两条边界靠得越来越近，说明最近的价格变化范围在缩小。',
  atrp:'同样波动一元，单价十元和一百元时，所占的比例有多大？',
  keltner:'用最近的平均起伏设置价格带的宽度，再和另一种画法比较。',
  dispersion:'两段行情的平均涨幅相同，每次涨跌偏离平均值的程度也一样吗？',
  l10:'先分清一小时里卖了多少件、总共卖了多少钱，再比较两个小时。',
  l11:'成交很多，价格却没走多远。先把数量和涨跌分开记录，再找解释。',
  vwap:'同一价格成交得越多，它在全部成交的平均价里占的分量就越大。',
  avl:'图上的均价线可能每天重新计算。先看从何时算起、用的是什么价格。',
  obv:'把收涨时的量加进去，收跌时的量减出来，看看这个总数遗漏了什么。',
  profile:'把同一价位的成交放在一起，找出哪一个价格成交得最多。',
  bookdepth:'盘口列出正在等成交的买卖报价。看订单流时，还要查后来究竟成交了多少。',
  l2:'提交买卖要求后，可能只成交一部分，也可能没有成交。先把这几步分清。',
  slippage:'一个价格上能买到的数量不够，剩下的要多付多少？',
  delta:'最简单的订单流练习是逐笔分清谁主动接受了报价，再把两边的数量相减。',
  cvd:'把每段时间的主动买入量减去主动卖出量，再把这些差逐段加起来。',
  absorb:'有人不断按卖家的报价买入，价格却很少上涨。练习区分记录和推测。',
  lenses:'先把各家使用的术语换成看得见的价格和数量，再比较解释。',
  wyckoff:'价格来回走时，有人猜测大户在买或卖。先找能支持或推翻猜测的记录。',
  wave:'给一段段涨跌编号，看看后来出现的哪次回落会推翻原来的分法。',
  chan:'先处理互相包住的两根柱，再从相邻三根柱里找局部高点和低点。',
  center:'把几段涨跌各自经过的价格范围画出来，找出它们都走过的部分。',
  gann:'把图拉宽，斜线看起来更平。改用每小时涨几元，比较结果会怎样？',
  smc:'上涨途中，超过前高和跌破之前的回落低点，分别说明了什么？',
  fvg:'对照三根柱中第一根和第三根的价格范围，看看中间有没有空隙。',
  l13:'用连续四个小时的记录，合成一根代表四小时的 K 线。',
  l14:'今天还在涨，最近一小时却在跌。先说清每个判断看的是哪段时间。',
  l15:'先用长时间的图确定背景，再用短时间的图核对具体条件。',
  ratio:'用两种商品各自的单价，算出买一份甲相当于买几份乙。',
  relative:'两个价格都向上走，谁涨得更多？把涨幅换成百分数再比较。',
  align:'两张图上的“一天”可能从不同时间开始。把开始和结束时间对齐后再比较。',
  corr:'一起涨跌的次数多，和每次涨跌幅度都很接近，有什么差别？',
  beta:'一种商品每涨跌 1%，另一种过去平均变动多少？再看单次会偏离多少。',
  lag:'这次一起涨，还是另一种商品晚一步才涨？换一种时间配对方法再看。',
  box:'价格在两个边界之间反复来回，什么时候应该停止沿用这两个边界？',
  revert:'价格重新靠近平均线，可能是价格回来了，也可能是平均线移过来了。',
  breakout:'涨过旧高以后，可以检查能否继续走高，也可以等它回来再看能否守住。',
  l16:'把“涨了一段再等回落”写成可以逐条核对的条件。',
  l17:'事先写明等到什么时候。条件虽然出现，价格可能已离开计划范围。',
  l18:'模拟买入前先写下退出条件，遇到不知道先后顺序的情况要单列。',
  l3:'先定最多愿意承担多少损失，再检查最少能买的数量是否已经超出计划。',
  l19:'算一次买卖要付多少钱，连同费用和最小数量一起检查。',
  l20:'同时模拟买入两种商品，如果一起跌，合计可能损失多少？',
  l21:'错过一次上涨之后，把原来写好的计划和实际做法放在一起比较。',
  expectancy:'把每笔模拟交易赚的钱和亏的钱合计，再除以交易次数。',
  drawdown:'从之前最多有多少钱算起，看看后来最少剩多少，又要涨多少才能回去。',
  l22:'先遮住后来发生的行情，写下自己的判断，再往后看一根。',
  l23:'先核对有没有照计划做，再检查结果。赚钱的一次也可能违反计划。',
  l24:'把自己的规则写到别人也能照着核对，再用不同情形找出遗漏。'
};

const originalTags = [
  '事前判断 事实 假设 撤销 新手 起点 交易规则 诊断','订单 委托 限价单 市价单 止损 滑点 成交','风控 预算 止损 1R 仓位',
  '波峰 波谷 高低点 摆动 swing 确认','上升 下跌 横盘 道氏 趋势 区间 震荡 HH HL LH LL','支撑位 压力位 阻力位 供需区 水平线',
  '价格行为 PA 锤头 Pin Bar 长下影','突破 假突破 确认 PA 价格行为','回调 回踩 回测 回撤 价格行为',
  '量价 相对量 RVOL 放量 缩量 成交额 成交量 Volume','威科夫 量价关系 放量滞涨 滞跌 VSA','威科夫 Spring 假跌破 假突破 收回',
  '合并 1H 4H K线 UTC 小时线','多周期 共振 冲突 大周期 小周期 日线 1D','多周期分析 背景 触发 信号',
  '顺势 趋势跟随 回踩 入场 模型 交易系统','信号过期 跳价 下单 执行','保护 止损 止盈 时间退出 同柱',
  '仓位管理 仓位计算 步长 手续费 成本 1R','关联风险 组合风险 风险敞口 相关性','交易心理 情绪管理 追涨 恐惧 FOMO 纪律',
  '盲练 回放 样本 复盘','复盘 错误分类 日志 风险收益比 R','答辩 冻结 交易系统 交易手册 版本管理'
];
const originalLevels = [0,0,0,0,0,0,0,0,1,0,1,1,0,1,1,1,1,1,1,1,0,1,1,2];
const catalog = Object.create(null);
const allIds = categories.flatMap(c=>c.ids);
for(const category of categories){
  for(const id of category.ids){
    const original=/^l\d+$/.test(id);
    if(Object.hasOwn(catalog,id))throw Error('Repeated catalog ID '+id);
    if(original){
      const i=Number(id.slice(1))-1;
      const [title,goal,idea,example,task,output,question,options,correct,why,refs]=lessons[i];
      catalog[id]={id,key:i,category,title,goal,idea,example,task,output,question,options,correct,why,
        level:originalLevels[i],tags:originalTags[i],links:refs.map(n=>sources[n]),original};
    }else{
      const item=topics[id];
      if(!item)throw Error('Missing topic '+id);
      catalog[id]={...item,key:id,category,links:item.refs.map(k=>references[k]),original};
    }
  }
}

// A second route into a lesson uses the same ID, exercise and notes.
const connections = [
  'l4 chan dow wave','l5 trendline dc box','l6 trendline shoulders triangle','l7 pin engulf inside',
  'l8 l9 breakout retry','l12 wyckoff lenses smc','l12 fvg inside','double shoulders l6','flag fib harmonic gann',
  'ma ema wma','ema macd trix','ema super atr','adx dc sar cloud','rsi stoch roc divergence','macd divergence l4',
  'boll squeeze keltner','atr atrp dispersion','l10 avl vwap profile','obv l11 delta','l11 absorb wyckoff',
  'bookdepth slippage l2','delta cvd absorb','smc fvg lenses','chan center wave','dow wyckoff lenses','gann trendline fib',
  'l13 l14 l15 align','ratio relative corr','align corr lag','beta corr l20','box revert boll','breakout l16 l17 l18',
  'l1 l22 l23 l24','l3 l19 l20','expectancy l23 drawdown','l21 drawdown l22',
  'ratio relative roc atrp','corr beta dispersion','align lag l10','l20 beta drawdown',
  'l1 lenses l21','l22 l5 l8','l23 expectancy box','l24 l16 l18','l3 l19 slippage',
  'vwap wma avl','inside triangle squeeze','pin l7 double','rsi box revert','l13 l14 l4',
  'l15 super cloud','engulf fvg','l2 l17 slippage','sar super l18','l9 l12 box',
  'stoch trix ma','profile bookdepth','cvd obv','delta l10','flag breakout','gann center trendline',
  'adx l5 dc','l6 smc','expectancy breakout','wyckoff l11','l21 l17'
].map(g=>g.split(' '));
function relatedIds(id){
  return [...new Set(connections.filter(g=>g.includes(id)).flat())].filter(v=>v!==id)
    .sort((a,b)=>Number(catalog[a].category===catalog[id].category)-Number(catalog[b].category===catalog[id].category));
}

const normalizeKeyword=v=>v.normalize('NFKC').toLowerCase().replace(/[\s/／._·–—-]/g,'');
// Use common questions as well as the formal terms. Keep each alias attached to the
// lessons that actually teach it, rather than indexing full self-test answers.
const searchAliases=[
  ['如何看盘 看盘入门 看盘基础 技术分析入门 交易入门 读图入门','l1 l5 pin'],
  ['支撑阻力 阻力支撑 支撑压力 压力支撑 画支撑 画压力 画线方法 关键位 水平支撑','l6'],
  ['趋势判断 判断趋势 识别趋势 趋势分析 趋势反转 多空趋势 高低点抬高','l5 dow l4 smc'],
  ['趋势跟踪 趋势追踪 趋势跟随 趋势交易 顺势交易','l16 dc super adx ema'],
  ['K线形态 K线基础 蜡烛图形态 K线组合 K线入门 K线分析 裸K 裸K线 裸K交易 裸K分析 不用指标 看蜡烛图','pin inside engulf l7'],
  ['经典形态 价格形态 图表形态 技术形态 形态学 形态分析','double shoulders triangle flag harmonic'],
  ['双顶底 双底顶 M头 W形底 M形顶','double'],
  ['均线交叉 均线金叉 均线死叉 快慢均线 双均线','ema macd'],
  ['均线对比 均线区别 移动均线','ma ema wma'],
  ['震荡指标 摆动指标 振荡器 动量指标','rsi macd stoch trix roc'],
  ['布林通道 波动通道 Bollinger','boll squeeze'],
  ['收缩 突破方向 波动收缩 波动扩张','squeeze triangle'],
  ['交易流派 技术流派 交易技术流派 主观交易流派 流派比较','lenses wyckoff chan wave smc gann'],
  ['威科夫理论 威科夫交易法 吸筹派发','wyckoff'],
  ['SMC交易法 市场结构转变 流动性扫荡 扫流动性','smc fvg'],
  ['分时均价线 分时线 成交均价','avl vwap'],
  ['成交量分析 量价关系 量价配合 价量关系','l10 l11 obv wyckoff'],
  ['量价背离 放量不涨 量增价滞 放量滞涨','l11 absorb obv'],
  ['冰山订单 冰山委托 挂单吸收','absorb'],
  ['深度图 委托簿 买卖盘 买卖价差 报价 买价 卖价 成交价 挂单','bookdepth slippage'],
  ['订单流 订单流分析 成交明细 主动买卖 足迹 Delta差值 orderflow 逐笔成交','delta cvd absorb'],
  ['现货 现货交易 现货买卖 交易品种 买卖什么 交易商品 买的是什么','l2 ratio'],
  ['判断涨跌 是涨是跌 是不是上涨 涨了还是跌了','l5 l4'],
  ['亏多少 可能亏多少 亏损 亏钱 止损怎么算','l3 l19'],
  ['BTC联动 ETH联动 BTC和ETH BTC与ETH BTC和ETH联动 比特币和以太坊 币种联动 币种相关性 补涨','ratio relative corr lag beta'],
  ['多时间框架 多周期分析 周期选择 周期切换 短线 日内','l13 l14 l15'],
  ['突破回踩 突破回调 突破确认 假突破识别','l8 l9 retry breakout'],
  ['区间震荡 震荡交易 箱体交易 反转交易','box revert'],
  ['资金管理 仓位控制 资金分配 头寸管理 仓位管理 风险控制 风控','l19 l3 l20'],
  ['复盘方法 执行力 交易纪律 交易记录 交易日志','l23 l21 l22'],
  ['交易计划 交易策略 交易体系 交易系统构建','l16 breakout box l24'],
  ['风险收益比 盈亏期望 盈亏平衡 胜率计算','expectancy l23'],
  ['最大亏损 净值回撤 回本','drawdown']
];
for(const [terms,ids] of searchAliases){
  for(const id of ids.split(' '))catalog[id].tags+=' '+terms;
}
for(const item of Object.values(catalog)){
  const {title,goal,tags,category,idea,example,task,original,key}=item;
  item.keywords=[...title.split(/\s+/),...tags.split(/\s+/)].map(normalizeKeyword);
  item.searchFields=[title,tags,category.title,goal,original?'系统课 第'+(key+1)+'课 读图'+practice[key]:'独立专题',idea+' '+example+' '+task+' '+(item.caution||''),lessonStart[item.id],category.goal].map(normalizeKeyword);
}
const stripQuestion=v=>v.trim().replace(/^(?:什么是|什么叫做?|怎么看懂|如何看懂|怎么读|怎么看|我想学|我想了解)\s*/,'').replace(/(?:是什么(?:意思)?|是啥(?:意思)?|的意思|什么意思|怎么读|怎么算|怎么看|[？?])+$/,'').trim();
function searchIds(ids,query){
  const words=(stripQuestion(query)||query).trim().split(/\s+/).map(normalizeKeyword).filter(Boolean);
  if(!words.length)return ids;
  const matches=[];
  for(const id of ids){
    const {keywords,searchFields}=catalog[id];
    let score=0;
    for(const word of words){
      if(searchFields[0].startsWith(word)&&(keywords.includes(word)||/[\u3400-\u9fff]/.test(word)))continue;
      if(keywords.includes(word)){score+=1;continue}
      const rank=searchFields.findIndex(v=>v.includes(word));
      if(rank<0){score=-1;break}
      score+=2+rank;
    }
    if(score>=0)matches.push({id,score});
  }
  return matches.sort((a,b)=>a.score-b.score).map(v=>v.id);
}
