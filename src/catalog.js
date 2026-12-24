// Stable string IDs keep newly added lessons separate from the original numeric progress keys.
const levels = ['入门','进阶','深入'];
const categories = [
  ['structure','市场结构','中途跌过，整段还算上涨吗？','道氏理论 · 支撑阻力 · 趋势线','l1 l4 l5 l6 trendline dow'],
  ['price','K 线与价格行为','冲高又跌回，图上怎么看？','长下影 · 吞没 · 突破回踩','pin l7 inside engulf l8 l9 retry l12'],
  ['pattern','形态与测幅','两次涨到同一个地方就回落，接着看哪里？','双顶底 · 三角形 · 斐波那契','double shoulders triangle flag fib harmonic'],
  ['trend','均线与趋势指标','价格在跌，均线怎么还在涨？','MA · EMA · WMA · SAR · SUPER','ma ema wma dc adx sar super cloud'],
  ['momentum','动量与振荡指标','还在涨，是越涨越快还是越来越慢？','RSI · MACD · KDJ · TRIX','rsi macd roc stoch trix divergence'],
  ['volatility','波动率与通道','同样涨了两点，哪一段更颠簸？','BOLL · ATR · 肯特纳通道','boll atr squeeze atrp keltner dispersion'],
  ['volume','成交量与量价分析','成交多了一倍，价格怎么没动？','VWAP · AVL · OBV · 成交量分布','l10 l11 vwap avl obv profile'],
  ['flow','盘口与订单流','明明标价 10 点，为什么要花 11 点？','深度 · 足迹图 · Delta · CVD','bookdepth l2 slippage delta cvd absorb'],
  ['schools','技术分析流派','同一张图，大家的解释为什么不同？','威科夫 · 缠论 · 波浪 · SMC / ICT','lenses wyckoff wave chan center gann smc fvg'],
  ['markets','多周期与跨品种','两张图看起来很像，就一定会一起涨吗？','1H / 4H · ETH/BTC · 相关性 · Beta','l13 l14 l15 ratio relative align corr beta lag'],
  ['setups','交易方法与执行','什么时候等，什么时候放弃这次观察？','区间 · 均值回归 · 突破 · 顺势','box revert breakout l16 l17 l18'],
  ['risk','风险管理与复盘','赚了两次、亏了一次，合计还会亏吗？','仓位 · 期望值 · 交易心理 · 盲练','l3 l19 l20 l21 expectancy drawdown l22 l23 l24']
].map(([id,title,goal,sample,ids],index)=>({id,title,goal,sample,ids:ids.split(' '),index}));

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
  ['K线形态 K线基础 蜡烛图形态 K线组合 K线入门 K线分析 裸K 裸K交易','pin inside engulf l7'],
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
  ['深度图 委托簿 买卖盘 买卖价差','bookdepth slippage'],
  ['订单流分析 成交明细 主动买卖 足迹 Delta差值','delta cvd absorb'],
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
  item.searchFields=[title,tags,category.title,goal,original?'系统课 第'+(key+1)+'课 读图'+practice[key]:'独立专题',idea+' '+example+' '+task+' '+(item.caution||'')].map(normalizeKeyword);
}
function searchIds(ids,query){
  const words=query.trim().split(/\s+/).map(normalizeKeyword).filter(Boolean);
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
