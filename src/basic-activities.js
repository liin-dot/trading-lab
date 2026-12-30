// New situations for transfer practice. Data is independent of the examples and the A–R drills.
const activities=[];
function activity(id,chapter,title,question,rows,fields,solution,details={}){
  activities.push({id,chapter,title,question,rows,fields,solution,...details});
}
function tradeActivity(id,title,pair,qty,entry,exit,openFee,exitFee){
  const gross=qty*entry,received=qty*exit,net=received-gross-openFee-exitFee;
  activity(id,0,title,
    `假设用 USDT 先买入再全部卖出。每次手续费都按下表所列的总额扣一次。请核对两笔现金流与净额，亏损用负数表示。`,
    [['模拟记录',pair,'数量','手续费'],['买入',entry,qty,openFee],['卖出',exit,qty,exitFee]],
    [['买入共付多少',gross+openFee,'单价乘数量，再加买入费。','USDT'],
     ['卖出实际到手',received-exitFee,'单价乘数量，再减卖出费。','USDT'],
     ['净赚或净亏',net,'卖出到手减去买入付出。两次费用都已经算过。','USDT']],
    `买入共付 ${entry} × ${qty} + ${openFee} = ${gross+openFee}。卖出到手 ${exit} × ${qty} − ${exitFee} = ${received-exitFee}。最后 ${received-exitFee} − ${gross+openFee} = ${net} USDT。${net<0?'虽然单价上涨，两次费用合计超过了价差带来的收入。':'这里买卖的是不足一枚的数量，应把价差换算为整笔现金流。'}`);
}
tradeActivity('cash-a','算一笔模拟现货买卖','ETH/USDT',.5,2000,2020,1,1);
tradeActivity('cash-b','价差能否覆盖双边费用','BTC/USDT',.01,50000,50100,1,1);

function candleActivity(id,prices){
  const [o,h,l,c]=[prices[0],Math.max(...prices),Math.min(...prices),prices.at(-1)];
  const body=Math.abs(o-c);
  activity(id,1,'从成交单画出一根 K 线',
    '模拟市场从 09:00 至 10:00 的全部成交如下。根据原始顺序汇总 OHLC 和实体长度，价格单位为点。',
    [['成交时间','09:03','09:17','09:32','09:54'],['成交价格',...prices]],
    [['开盘价',o,'找这段时间第一笔。'],['最高价',h,'把所有价格从小到大排，取最大的。'],
     ['最低价',l,'不管先后，取所有价格里最低的。'],['收盘价',c,'只找时间最晚的那笔。'],
     ['实体长度',body,'用开、收中较大的那个减去较小的那个。']],
    `开 ${o}，高 ${h}，低 ${l}，收 ${c}。实体长度 ${body}，上影长 ${h-Math.max(o,c)}，下影长 ${Math.min(o,c)-l}。${c>o?'收盘高于开盘，画绿色实心。':'收盘低于开盘，画红色空心。'}`,
    {candle:[o,h,l,c]});
}
candleActivity('build-a',[20,16,25,23]);
candleActivity('build-b',[24,29,17,19]);

function edgeActivity(id,top,high,close,before,now){
  const outside=close>top;
  activity(id,2,'量价分离与收盘确认',
    `前几次价格到 ${top} 点就回落。本题只把一小时结束时收在 ${top} 以上记作突破。表里是两个已经结束的小时。`,
    [['时段','最高价','收盘价','成交量'],['上一小时',top,top-1,before],['这一小时',high,close,now]],
    [['本小时是上小时的几倍量',now/before,'把这一小时的成交量除以上一小时的成交量。','倍'],
     ['最高超过边界多少',high-top,'用本小时最高价减去旧边界。','点'],
     ['收盘符合约定吗',outside?'符合':'还不符合','核对收盘这一列，等于边界也不够。','',['符合','还不符合']]],
    `成交量从 ${before} 到 ${now}，变成 ${now/before} 倍。最高 ${high} 比 ${top} 高 ${high-top} 点，收盘 ${close} ${outside?'严格高于':'没有高于'} ${top}。${outside?'这次满足突破条件，下一小时会否继续涨仍未知。':'成交量增加也不能代替收盘条件。'}`);
}
edgeActivity('edge-a',20,23,20,4,12);
edgeActivity('edge-b',15,17,16,5,10);

function orderActivity(id,p1,q1,p2,qty,sold,budget){
  const total=p1*q1+p2*(qty-q1),mean=total/qty,loss=total-sold*qty;
  activity(id,3,'逐档成交与损失预算',
    `模拟现货买入 ${qty} 单位资产，先按卖一、再按卖二成交。假设报价不变，之后以 ${sold} 点的均价全部卖出。暂不计费用，计划损失预算为 ${budget} 点。`,
    [['盘口','卖价','数量'],['卖一',p1,q1],['卖二',p2,qty+1]],
    [['买入一共花了',total,'目标数量减去卖一成交量，才是需要向卖二成交的数量。','点'],
     ['买入成交均价',mean,'总成交额除以已成交数量。','点'],
     ['总共亏了多少',loss,'买入总花费减卖出总收入，填正数。','点'],
     ['超出预算了吗',loss>budget?'超出':'没超出','总亏损大于预算才算超出。','',['超出','没超出']]],
    `成本 ${p1} × ${q1} + ${p2} × ${qty-q1} = ${total}，买入均价 ${mean}。卖出收回 ${sold*qty}，损失 ${loss} 点，${loss>budget?'比预算多 '+(loss-budget)+' 点。':loss===budget?'刚好用完预算。':'仍在预算之内。'}`);
}
orderActivity('cost-a',10,1,12,2,8,5);
orderActivity('cost-b',12,3,14,4,11,6);

const decisionLabels=['继续等','确认突破','取消观察','观察到期','原计划已经结束'];
function judgeStep(previous,close,top,bottom,index){
  if(previous!==null&&previous!==0)return 4;
  if(close>top)return 1;
  if(close<bottom)return 2;
  return index===1?3:0;
}
function scenario(id,title,candles,future){
  const top=Math.max(...candles.map(r=>r[1])),bottom=Math.min(...candles.map(r=>r[2]));
  let last=null;
  const steps=future.map((close,i)=>{
    const answer=judgeStep(last,close,top,bottom,i);
    const note=[
      `${close} 没有越过任何一边，还有一根可以等。`,
      `${close} 严格高于 ${top}。这一刻首次满足条件，这次观察结束。`,
      `${close} 低于 ${bottom}，先出现了取消条件。这次观察到此为止。`,
      `${close} 没有越过任一边，两根的时间也用完了。`,
      `上一根已经${decisionLabels[last]}。后来即使收在 ${close}，上一根的判断也保留。`
    ][answer];
    last=answer;return {close,answer,note};
  });
  activity(id,4,title,
    '下面是三个已结束的小时。先找三根中最高和最低的价格，把它们当成上下边界。接下来只观察两次收盘。先收在上边界以上就确认突破，先收在下边界以下就取消。两次都没越界就到期。等于边界不算越过，已经结束的计划不重开。',
    [['小时','开','高','低','收'],...candles.map((r,i)=>[i+1,...r])],
    [['上边界',top,'比较“高”这一列中的三个数，用最大的。','点'],
     ['下边界',bottom,'比较“低”这一列中的三个数，用最小的。','点']],
    `两条边界是 ${top} 和 ${bottom}。`,{candles,steps});
}
scenario('observe-a','两次收盘 A',[[12,15,11,14],[14,14,10,12],[12,14,11,13]],[15,16]);
scenario('observe-b','两次收盘 B',[[20,22,18,19],[19,23,19,21],[21,22,17,20]],[16,24]);
scenario('observe-c','两次收盘 C',[[8,10,7,9],[9,12,8,10],[10,11,8,9]],[7,12]);
scenario('observe-d','两次收盘 D',[[30,32,29,31],[31,35,30,33],[33,34,28,32]],[36,27]);
