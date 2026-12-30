// One tape feeds all fields of the mock exchange. Past hours are fixed, the rightmost one is built trade by trade.
const priorHours=[
  [1970,2010,1960,1990,3],[1990,2020,1980,2010,1.25],
  [2010,2030,1990,2005,2.5],[2005,2010,1970,2000,1.5]
];
const sampleTape=[
  ['12:03',2000,.5],['12:18',2040,.25],['12:35',1980,.25],['12:55',2020,1]
];
const screenTimes=[...sampleTape.map(row=>row[0]),'13:00'];
const walkthrough=[
  'ETH/USDT 报价以每 ETH 多少 USDT 计。第一笔成交价为 2,000，数量为 0.5 ETH，成交额为 1,000 USDT。',
  '第二笔多成交 0.25 个。最新价变成 2,040，比上一小时收盘多 40。40 除以 2,000 就是 2%。看最右边的柱，它从 2,000 开始，暂时向上长。',
  '第三笔成交在 1,980，低于第一笔的 2,000。最右一根换成了红色空心，细线顶端仍然保留着先前的 2,040。先前看见的绿色还会变。',
  '第四笔成交了 1 个，最新价回到 2,020。把四笔的数量加起来，共 2 个 ETH。这一小时还差 5 分钟才结束，暂时不知道 2,020 会不会成为收盘价。',
  '最后 5 分钟没有新成交。现在才能写下这根完整小时线的收盘价 2,020。和上一小时收盘的 2,000 相比涨了 1%。这里算的是这一小时的变化，别的行情页还可能显示过去 24 小时的变化。'
];
const screenNotes=[
  ['价格怎么读','ETH/USDT 的左边是按一个单位标价的资产，右边是计价单位。图上写的是每个多少钱，每笔实际金额还要乘数量。'],
  ['报价和成交差在哪','最新价来自刚刚成交的那一笔。买一是眼下买家给出的最高价，卖一是卖家要的最低价。这里用买一比最新价低 1、卖一高 1 的虚构报价来演示。报价变了，最新成交也可以不变。'],
  ['一根柱怎么变','横轴从左往右每格一小时，上面是价格，下面是数量。最右一根用 12:00 到 13:00 的记录，实体连接开盘价与最新价。换个时刻，看看它是怎么变的。'],
  ['量和金额怎么算','上面每一行的单价乘数量得到那一笔的金额。把数量那列加起来是成交量，金额那列加起来是成交额。每一笔只数一次。'],
  ['涨幅和盈亏怎么分','上一小时最后一笔为 2,000。本例把它作为涨跌起点。实际盈亏还得看个人买价、数量、卖价和费用。']
];
function screenData(i){
  const rows=sampleTape.slice(0,i+1),prices=rows.map(r=>r[1]);
  const latest=prices.at(-1),prev=priorHours.at(-1)[3],vol=rows.reduce((n,r)=>n+r[2],0);
  const total=rows.reduce((n,r)=>n+r[1]*r[2],0);
  return {time:screenTimes[i],rows,prices,latest,prev,vol,total,change:100*(latest-prev)/prev,
    candle:[prices[0],Math.max(...prices),Math.min(...prices),latest,vol],ended:i===sampleTape.length};
}
const quoteNumber=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
function screenPlot(data){
  const rows=[...priorHours,data.candle];
  const y=p=>25+(2050-p)*1.12;
  let body='<rect x="350" y="12" width="65" height="192" rx="9" class="quote-highlight"/>';
  for(const p of [2040,2000,1960]){
    body+=firstPath('M58 '+y(p)+'H420',p===2000?'compare':'rule')+firstText(49,y(p)+5,p,'tick','end');
  }
  body+=firstPath('M58 156H420')+firstText(50,185,'量','tick','end');
  rows.forEach(([o,h,l,c,v],i)=>{
    const x=86+i*74;
    body+=firstCandle(x,y,o,h,l,c,26)+firstText(x,225,(i+8<10?'0':'')+(i+8)+' 时',i===4?'emphasis':'tick');
    body+=`<rect x="${x-13}" y="${201-v*13}" height="${v*13}" width="26" class="${i===4?'selected-volume':'quiet-volume'}" rx="2"/>`;
  });
  const label=rows.map((r,i)=>(8+i)+' 时开高低'+(i===4&&!data.ended?'现':'收')+'量为 '+r.join('、')).join('。');
  return firstFigure('440 238','模拟 ETH/USDT，1 小时一根。'+label,body);
}
function screenReader(){
  return `<section class="screen-page">
    <div class="spread screen-return">${button(icon('back')+'返回基础案例第 '+(s.start.at+1)+' 课','nav','start','link')}${dictionaryButton()}</div>
    <div class="screen-hero"><span class="stage-name">看盘演示　·　仅用模拟数据</span><h1>把一笔买卖放到行情图上</h1>
    <p>想象同一个摊位，一小时里陆续有人买卖。选一个时刻，图上只显示当时已经知道的数字。先看最新价，再看最右边浅色区域里那根柱。</p></div>
    <div class="screen-steps" role="group" aria-label="模拟时钟，协调世界时">${screenTimes.map((time,i)=>`<button type="button" data-cmd="screen-time" data-x="${i}" aria-pressed="${i===s.start.clock}"><small>${i<4?'第 '+(i+1)+' 笔':'收盘'}</small>${time}</button>`).join('')}</div>
    <div id="screen-data">${screenDetail()}</div>
    <div class="screen-foot">${button('返回基础案例','nav','start')}${button('接着练 · 一笔现货买卖'+icon('arrow'),'screen-work','','primary')}</div>
    <p class="tiny">演示时间用 UTC。屏幕没有买卖功能。图中的价格、成交和报价均为虚构，买卖报价采用简化假设。<a href="${references.spot[1]}" target="_blank" rel="noreferrer">核对现货数据字段 ↗</a></p>
  </section>`;
}
function screenDetail(){
  const i=s.start.clock,d=screenData(i),q=quoteNumber,[o,h,l,c]=d.candle;
  const tape=d.rows.map(([t,p,n],j)=>`<tr class="${j===d.rows.length-1?'current-trade':''}"><td>${t}</td><td>${q(p)}</td><td>${n}</td><td>${q(n*p)}</td></tr>`).join('');
  return `<div class="screen-tip" role="status"><b>${d.time}　</b>${walkthrough[i]}</div>
  <div class="screen-grid">
    <div class="quote-panel">
      <div class="spread"><b>ETH/USDT　现货</b><span>1H · ${d.ended?'已结束':'形成中'}</span></div>
      <div class="quote-top"><div><small>最新价 · USDT</small><strong>${q(d.latest)}</strong></div>
      <div><small>相比上小时收盘</small><strong class="${d.change>0?'quote-up':d.change<0?'quote-down':''}">${plus(d.change)}%</strong></div></div>
      <div class="quote-candle">${['开','高','低',d.ended?'收':'现'].map((label,j)=>`<div>${label}<b>${q(d.candle[j])}</b></div>`).join('')}</div>
      ${screenPlot(d)}
      <div class="quote-key">每根 1 小时　·　虚线是上一小时的收盘价 2,000</div>
      <div class="quote-bottom"><div>这一小时的量<b>${d.vol} ETH</b></div><div>这一小时的成交额<b>${q(d.total)} USDT</b></div></div>
    </div>
    <div class="quote-panel quotes-table"><div class="spread"><b>这一小时的成交</b><span>按时间先后</span></div>
      <table class="activity-table" aria-label="12 点到当前的逐笔成交，时间用 UTC"><thead><tr><th>时间</th><th>单价<small>USDT</small></th><th>数量<small>ETH</small></th><th>金额<small>USDT</small></th></tr></thead><tbody>${tape}</tbody></table>
      <p>最新一笔　${q(c)} × ${d.rows.at(-1)[2]} = ${q(c*d.rows.at(-1)[2])} USDT</p>
      <div class="quote-order"><b>此时还在等待的报价</b>
      <div class="spread"><span>卖一 · 最低要价</span><b>${q(c+1)} USDT</b></div>
      <div class="spread"><span>买一 · 最高出价</span><b>${q(c-1)} USDT</b></div>
      <p class="tiny">这两个价格都还没成交，所以不会改变上方的最新价。</p></div>
    </div></div>
    <div class="spread screen-next">${i?button(icon('back')+'前一刻','screen-time',i-1,'link'):'<span></span>'}
    ${i<4?button((i===3?'等到收盘':'看下一笔')+icon('arrow'),'screen-time',i+1,'primary'):button('重新从第一笔看','screen-time',0)}</div>
    ${d.ended?`<div class="first-point"><strong>再算自己的账</strong>假设第一笔的 0.5 个 ETH 是你买的，最后一笔里有 0.5 个是你卖的。付 1,000，收 1,010，差 10 USDT。买卖各付 1 USDT 费用，你最后多了 8 USDT。图上的 +1% 描述单价变化，两者用的单位不同。</div>`:''}
    <div class="screen-notes"><h2>想把哪一项再看仔细？</h2>${screenNotes.map(([label,text])=>`<details><summary>${label}</summary><p>${text}</p></details>`).join('')}</div>`;
}
function screenTime(n,control){
  if(!Number.isInteger(n)||!screenTimes[n])return;
  const fromBottom=control.closest('.screen-next');
  const open=[...document.querySelectorAll('.screen-notes details')].map(t=>t.open);
  s.start.clock=n;
  byId('screen-data').innerHTML=screenDetail();
  document.querySelectorAll('.screen-notes details').forEach((t,i)=>t.open=open[i]);
  document.querySelectorAll('.screen-steps button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
  const active=document.querySelector('.screen-steps [aria-pressed="true"]');
  active.focus({preventScroll:true});
  if(fromBottom)document.querySelector('.screen-steps').scrollIntoView({block:'start'});
  save();
}
