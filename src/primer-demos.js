// The first six lessons use classroom examples. Later figures use public marketData only.
const primerAssets=[
  ['黄金','2 克实物黄金','克','2 克','500 元 / 克','1,000 元','gold','黄金、原油、铜等能成批买卖的原料，常被称作大宗商品。这里按克买黄金。'],
  ['股票','一家公司的部分所有权','股','100 股','10 元 / 股','1,000 元','share','公司可以把所有权分成许多股。你买的是其中的一部分，价格会随市场变化。'],
  ['债券','向公司收取本息的权利','张','10 张','100 元 / 张','1,000 元','bond','假设一家公司发债借钱，约定一年后每张还 100 元、付 3 元利息。你是债权人，也要承担公司无法偿还的风险。'],
  ['基金','500 份基金份额','份','500 份','2 元 / 份','1,000 元','fund','许多人的钱放在一起，由基金按约定投资。你持有基金份额，可以间接持有多种资产。'],
  ['外汇','100 美元','美元','100 美元','7 元 / 美元','700 元','currency','外汇交易是两种货币之间的交换。这里用人民币换美元，1 美元换多少元人民币，叫汇率。'],
  ['数字资产','0.01 枚比特币','枚','0.01 枚','50,000 元 / 枚','500 元','coin','数字资产以数字形式存在，比特币是其中一种。整枚的价格很高，买卖数量可以有小数。']
];
const primerVariants={
  goods:primerAssets.map(r=>r[0]),kind:['现货','永续合约'],trade:['接受现有报价','最高只出 2,000'],
  time:['分开看 · 5 分钟','合起来 · 1 小时'],methods:['裸 K','均线','订单流']
};
function primerAssetPic(type){
  const paths={
    bond:'<rect x="11" y="12" width="57" height="42" rx="4" fill="#fff"/><path d="M17 20h44M17 27h17m-17 8h30m-30 8h13"/><circle cx="55" cy="50" r="15" fill="#ffd582"/><path d="m49 47 5 5 9-9m-8 9v8m-6-5h12"/>',
    gold:'<path fill="#fff1b7" d="M22 18h34l15 18H37z"/><path fill="#df9823" d="M37 36h34l5 23H32z"/><path fill="#ffce65" d="m22 18 15 18-5 23-19-20z"/><path d="M44 48h18"/>',
    share:'<rect x="11" y="13" width="60" height="49" rx="4" fill="#fff"/><path d="M20 24h21m-21 8h13m-13 9h20m-20 8h13m18-5-3 15 7-5 6 6 2-17"/><circle cx="56" cy="36" r="11" fill="#f3bf64"/>',
    fund:'<path fill="#fff" d="M36 13a27 27 0 1 0 29 30H36z"/><path fill="#eeb657" d="M43 9v27h26A27 27 0 0 0 43 9Z"/><path d="M36 43 21 62"/>',
    currency:'<rect x="22" y="12" width="50" height="30" rx="3" fill="#fed183"/><circle cx="47" cy="27" r="8"/><rect x="9" y="34" width="50" height="30" rx="3" fill="#fff"/><circle cx="34" cy="49" r="8"/><path d="M16 48h4m28 0h4M10 26V9m0 0 6 6m54 36v16m0 0-5-6"/>',
    coin:'<circle cx="40" cy="38" r="29" fill="#f5bd58"/><circle cx="40" cy="38" r="24" fill="#ffdc8a"/><path stroke-width="3" d="M31 25h11c13 0 13 13 0 13H31m3 0h10c14 0 14 13 0 13H31m4-26v26m2-30v4m7-4v4m-7 26v4m7-4v4"/>',
    contract:'<path fill="#fff" d="M16 7h34l13 13v47H16z"/><path d="M50 7v15h13M25 29h29m-29 8h17m-17 8h24m-23 13 8-6 2 6 8-3"/>'
  };
  return `<svg class="pr-asset" viewBox="0 0 80 76" aria-hidden="true" fill="none" stroke="#28574f" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">${paths[type]}</svg>`;
}
function primerStats(values){
  return '<dl class="pr-stats">'+values.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')+'</dl>';
}
function primerFlowFigure(r,time){
  const buy=r[7],sell=r[4]-buy;
  const pct=100*buy/r[4];
  return `<small>选中的一小时　·　${hDate(time).slice(5)} UTC 开始</small>
    <h3>这一小时，哪一方主动成交得更多？</h3>
    <div class="pr-fills"><span>买方主动 · ${hm(pct,1)}%<br><strong>${hm(buy,5)} BTC</strong></span><span>卖方主动 · ${hm(100-pct,1)}%<br><strong>${hm(sell,5)} BTC</strong></span></div>
    <div class="pr-split" aria-hidden="true"><i style="width:${pct}%"></i></div>
    <p>新买单接受已有卖价，记在左边。新卖单接受已有买价，记在右边。合计 ${hm(r[4],5)} BTC，每笔成交只算一次。</p>`;
}
function primerVariant(id,k,focus){
  if(id==='goods'){
    const [label,own,unit,amount,price,pay,type,why]=primerAssets[k];
    return `<div class="pr-product">${primerAssetPic(type)}<div><small>买入${label}后，你持有</small><strong>${own}</strong></div></div>
      ${primerStats([['单价',price],['买入数量',amount],['共付',pay]])}<p>${why}</p>`;
  }
  if(id==='kind'){
    return `<div class="pr-product">${primerAssetPic(k?'contract':'coin')}<div><small>比特币${k?'永续合约':'现货'}</small><strong>${k?'持有一份跟踪价格的合同':'持有买到的比特币'}</strong></div></div>
      <p>${k?'名称里有“永续”或 PERPETUAL 时，先查合同规则。持有合约并不等于持有相同数量的比特币。':'假设用已有余额买入 0.01 枚，成交后比特币增加 0.01 枚，支付的余额相应减少。此处忽略费用。'}</p>`;
  }
  if(id==='trade'){
    return `<div class="pr-offers"><div><small>上一笔成交</small><strong>1,999</strong> USDT / 枚</div>
      <div><div>卖家甲　2,000 × 0.4 枚 <b>成交</b></div><div>卖家乙　2,010 × 0.6 枚 <b>${k?'超过限价':'成交'}</b></div></div></div>
      ${primerStats([['现在买到',k?'0.4 ETH':'1 ETH'],['实际支付',k?'800 USDT':'2,006 USDT'],['还差',k?'0.6 ETH':'0 ETH']])}
      <p>${k?'设定最高买价的委托叫买入限价单。假设剩余委托继续排队，有人愿意按限价或更低的价格卖，才可能继续成交。':'按当时能得到的价格尽快成交，叫市价单。假设只有这两档卖价且都没变，先买便宜的，再买较贵的。'}</p>`;
  }
  if(id==='time'){
    const spec=histSeries('BTC',899,k?1:12,{minute:true,size:k?60:5,simplify:true,hideVolume:true,focus:0});
    return historyChart(spec)+`<p>${k?'合起来，整小时从 67,770.02 涨到 68,710.41 USDT。单看这一根，看不到里面有几段下跌。':'第一根 5 分钟线从 67,770.02 跌到 67,641.07。观察第 9 根，后来上涨的幅度足够抵消早先的跌幅吗？'}</p>`;
  }
  if(id==='methods'){
    const end=march5+14,avg=hMA('BTC',end,16,3);
    const spec=histSeries('BTC',end,16,{simplify:true,hideVolume:true,focus:focus??15,
      lines:k===1?[avg]:[],levels:k===0?[['前高',68686.8]]:[] });
    const chart=historyChart(spec);
    if(k===2){
      return chart+`<div class="pr-orderflow" aria-live="polite">${primerFlowFigure(spec.rows[spec.focus],spec.start+spec.focus*spec.step)}</div>
        <p>点另一根 K 线比较。币安另外记录了主动买入量。用总成交量减去它，得到主动卖出量。这个汇总看不到撤单或每笔先后。</p>`;
    }
    return chart+
      (k?'<p>蓝线最右端取最后三个收盘价 67,325.03、67,770.01 和 68,710.41 USDT，平均为 67,935.15。每走完一小时就更新一次，连接这些点就是三小时均线（MA3）。</p>':'<p>先找虚线。先前最高为 68,686.80，最后一根收在 68,710.41。收盘越过了前高，还不能据此知道下一小时怎么走。</p>');
  }
}
function primerRange(id,step,label,min,max,value,unit){
  const input='pr-'+id+'-'+step;
  return `<label class="pr-range" for="${input}"><span>${label} <output for="${input}"></output></span>
    <input id="${input}" data-pr-range="${step}" type="range" min="${min}" max="${max}" value="${value}" data-unit="${unit}"></label>`;
}
function primerCalculator(id){
  const config={
    pair:['ETH','买入数量',1,20,5],
    cost:['USDT','每枚卖价',1996,2012,2002],
    risk:['ETH','持有数量',1,10,4]
  }[id];
  const [unit,label,min,max,value]=config;
  const intro={pair:'ETH / USDT　·　每枚 2,000 USDT',cost:'0.5 枚 ETH　·　每枚 2,000 USDT 买入',risk:'每枚 2,000 USDT 买入　·　预算 10 USDT'}[id];
  return `<div class="pr-calc"><b>${intro}</b>
    ${primerRange(id,0,label,min,max,value,unit)}
    ${id==='risk'?primerRange(id,1,'每枚卖价',1900,1990,1960,'USDT'):''}
    <div class="pr-math" aria-live="polite"></div></div>`;
}
function updatePrimerCalc(id){
  const fields=Array.from(document.querySelectorAll('.pr-calc input'));
  const [amount,price]=fields.map(el=>{
    const unit=el.dataset.unit,v=el.valueAsNumber/(unit==='ETH'?20:1);
    const label=hm(v,unit==='ETH'?2:0)+' '+unit;
    el.previousElementSibling.querySelector('output').textContent=label;
    el.setAttribute('aria-valuetext',label);
    return v;
  });
  let values,math;
  if(id==='pair'){
    values=[['每枚单价','2,000 USDT'],['数量',hm(amount)+' ETH'],['要付的钱',hm(amount*2000,0)+' USDT']];
    math='单价 × 数量 = 成交金额。把数量加倍，花的钱也加倍。';
  }else if(id==='cost'){
    const net=(amount-2000)*.5-2;
    values=[['买入金额','1,000 USDT'],['卖出金额',hm(amount*.5)+' USDT'],['扣费后',net===0?'刚好不亏':(net>0?'赚 ':'亏 ')+hm(Math.abs(net))+' USDT']];
    math=hm(amount*.5)+' − 1,000 − 2 = '+hm(net)+' USDT。价差要先付得起两次费用。';
  }else{
    const loss=Math.round((2000-price)*amount*100)/100;
    values=[['每枚跌了',hm(2000-price,0)+' USDT'],['模拟亏损',hm(loss)+' USDT'],['对比预算',loss===10?'刚好用满':(loss>10?'超出 ':'还剩 ')+hm(Math.abs(loss-10))+' USDT']];
    math='（2,000 − '+hm(price,0)+'）× '+hm(amount)+' = '+hm(loss)+' USDT。这里只计算价格变化。';
  }
  document.querySelector('.pr-math').innerHTML=primerStats(values)+'<p>'+math+'</p>';
}
function primerDemo(id){
  if(['candle','trend','volume'].includes(id))return primerChart(id);
  if(['pair','risk','cost'].includes(id))return primerCalculator(id);
  if(id==='read'){
    const spec=primerReadSeries();
    return historyChart({...spec,focus:s.primer.picks.read?.[1]??spec.rows.length-1});
  }
  const opts=primerVariants[id];
  return `<div class="pr-switch" role="group" aria-label="切换示例">${opts.map((name,i)=>`<button type="button" aria-pressed="${!i}" data-cmd="primer-variant" data-x="${i}">${name}</button>`).join('')}</div>
    <div id="pr-result">${primerVariant(id,0)}</div>`;
}
