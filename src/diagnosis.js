// Give a checkable explanation when the submitted number matches a common alternative calculation.
// A matching value is a clue, not a claim about how the learner reasoned.
function nearbyCalculations(o){
  const {id,i,symbol,ref,meta:m}=o,rows=marketData[symbol],q=rows[i],p=rows[i-1][3];
  const [op,h,l,c,v,amount,,buy]=q;
  switch(id){
    case 'structure':return [
      [m.high2-m.high1,'这是两段高点的差。高点已经用于筛选，本题要看低点是否也同向。'],
      [m.low1-m.low2,'这是前段减后段的结果。先标出较晚的区间，再用后段最低减前段最低。'],
      [c-rows[i-11][3],'这与区间首尾的收盘差相同。逐个区间取最低成交，不能用首尾代替。']];
    case 'price':return [
      [m.wick,'这是下影的实际长度，单位是 USDT。跨价格比较时，还要除以全幅。'],
      [(c-l)*100/(h-l),'这是收盘位置。若收高，实体也被算进去了。下影从开收两者的较低值量起。'],
      [(op-l)*100/(h-l),'这与开盘到最低的占比相同。若收低，实体下端在收盘价。'],
      [(h-Math.max(op,c))*100/(h-l),'这是上影占比。下影要从最低价算到实体下端。'],
      [Math.abs(c-op)*100/(h-l),'这是实体占比。下影、实体和上影合计为全幅。']];
    case 'pattern':return [
      [Math.abs(h-m.peak),'这是两个峰值的价差。除以旧峰才能比较相对偏离。'],
      [(h-m.peak)/m.peak*100,'这个结果保留了方向。题目检验两峰接近程度，先取价差的绝对值。'],
      [Math.abs(h-m.peak)/h*100,'这里分母与新高一致。按定义，两峰的偏离以旧峰为分母。']];
    case 'trend':return [
      [c-m.retired,'这与新值减移出值相同。均线平摊到 12 个收盘，还需除以 12。'],
      [c-p,'这是相邻两个小时的收盘之差。上一个收盘仍在新窗口里，真正移出的是 12 小时前的收盘。'],
      [c-m.ma,'这是价格离均线的距离。均线斜率比较的是两个不同时间的均线值。']];
    case 'momentum':return [
      [(c/m.earlier-1)*100,'这是整段六小时的累计变化。后半段可能减速，即使全程累计为正。'],
      [(c/m.mid-1)*100,'这个数是后三小时变化率。还要减去前三小时的变化率。'],
      [-o.value,'这与前段减后段相同。以更近一段为被减数，正号才表示加速。']];
    case 'volatility':return [
      [(h-l)/p*100,'这是本小时的相对波幅百分数。你要检验的是它相对过往均值的倍数。'],
      [(h-l)/histMean(rows.slice(i-24,i).map(r=>[r[1]-r[2]]),0),'这是直接比较高低价差的倍数。每个小时需先除以各自的前收盘。'],
      [o.value*100,'这个数与以百分数写出的比例相同。本题的单位是倍，200% 对应 2 倍。']];
    case 'volume':return [
      [v/rows[i-1][4],'这是相对上一根的量比。题目用此前 24 个已结束小时的均量，参照应覆盖整天。'],
      [v/histMean(rows.slice(i-23,i+1),4),'这与把当期也算入均量的结果相同。把窗口往前挪一格，保留完整的 24 根。'],
      [amount/histMean(rows.slice(i-24,i),5),'这是成交额的倍数。价格发生变化时，同样的基础资产数量对应的成交额会不同。'],
      [o.value*100,'这是相对量的百分数写法。本题用倍数，200% 对应 2 倍。'],
      [(o.value-1)*100,'这是比基准多出的百分数。“增加 100%”对应“变为 2 倍”。']];
    case 'flow':return [
      [100*(v-buy)/v,'这是主动卖出的数量占比。主动买量已经包含在总量中。'],
      [100*(2*buy-v)/v,'这是净主动量占比。题目只取主动买量作分子，不减去卖量。'],
      [buy,'这是主动买入的原始数量，先找到同资产、同小时的总成交量。'],
      [100*q[8]/amount,'这个数与按成交额计算的买方占比相同。请核对基础资产数量列。']];
    case 'schools':return [
      [l-ref,'这是盘中最低相对旧低的位置。分组要用最终的收盘，盘中跌破本身只负责筛选。'],
      [ref-c,'价差的方向相反。正数应表示收盘已回到原低点上方。'],
      [(c/ref-1)*100,'这是相对旧低的百分比。本题以 USDT 报告差额。']];
    case 'markets':{
      const b=marketData[otherCoin(symbol)];
      return [[100*(b[i][3]/b[i-1][3]-1),'这和另一资产的同期涨幅相同。先按条件资产分组，另一资产留到下一段检验。'],
        [100*(c/op-1),'这与本根开收比较相同。本课按相邻收盘计算，开盘不保证等于前收。'],
        [c-p,'这是价格差额。还要以前收作分母，换算成百分数。']];
    }
    case 'setups':return [
      [100*(h/ref-1),'这是盘中最大超出幅度。最高价决定是否纳入，收盘决定组别。'],
      [c-ref,'这是超出或低于旧高的金额，距离需要相对旧高换算成百分比。'],
      [(c/p-1)*100,'这是小时涨跌幅。分母改为观察之前的 24 小时最高价，再算一次。']];
    case 'risk':return [
      [c*.01,'这是 1% 对应的金额。要得到价格线，还要从参考价中减去这个金额。'],
      [m.from*.99,'这是从四小时前的收盘下移 1%。四小时前的价格只用于分组，向后观察时要从当前收盘起算。'],
      [(c/m.from-1)*100,'这是此前四小时的涨幅，它用于选择组别。数值题请报以 USDT 计的价格。']];
    default:return [];
  }
}
function numericAdvice(o,submitted){
  const unit=studyThemes[o.id].unit,x=fieldNumber(submitted,unit);
  const possible=nearbyCalculations(o);
  if(unit==='%'||unit==='个百分点')possible.push([o.value/100,'这个数与尚未乘以 100 的小数近似。百分数 0.8% 在输入框写 0.8。']);
  const eps=.5*10**-fieldPrecision(o.id)+1e-8;
  const matches=possible.filter(([v])=>Number.isFinite(v)&&Math.abs(x-v)<=eps&&Math.abs(v-o.value)>eps);
  if(matches.length===1)return '一个可核查的线索　'+matches[0][1];
  return '暂时不能只凭结果确定差在哪一步。'+studyThemes[o.id].hint;
}
function reviewFeedback(o,r){
  const g=fieldGrade(o,r);
  if(g.value&&g.group)return '';
  const info=studyThemes[o.id],hints=[];
  if(!g.value)hints.push(numericAdvice(o,r.value));
  if(!g.group)hints.push(o.id==='risk'?'分组看此前四小时涨幅是否至少为 2%，与下方 1% 的价格线分开计算。':
    '先按未舍入的数值分组。分别检查“'+info.buckets[0]+'”与“'+info.buckets[1]+'”的边界，特别留意等号。');
  return hints.join(' ');
}
function checkRevision(o,r){
  const a=r.revision;
  if(!a?.verified)return '';
  const g=fieldGrade(o,a);
  return g.value&&g.group?'订正后数值与分组均相符，首次提交保持不变。':reviewFeedback(o,a);
}
function revisionPanel(o,r){
  const info=studyThemes[o.id],a=r.revision||{value:'',group:-1,verified:false};
  return `<div class="revision-box"><strong>复核计算</strong><p>${esc(reviewFeedback(o,r))}</p>
    <label class="field">${info.target}<span class="case-amount"><input type="text" autocomplete="off" maxlength="32" data-case-field="revalue" value="${esc(a.value)}" placeholder="订正值，保留 ${fieldPrecision(o.id)} 位小数"><b>${info.unit}</b></span></label>
    ${caseChoice({regroup:a.group},'regroup','重新分组',info.buckets)}
    <div class="row">${button('核对订正','field-revise')}<small>选填，原文与订正分列</small></div>
    <p role="status" id="revision-status">${esc(checkRevision(o,r))}</p></div>`;
}
function revisionText(o,r){
  const a=r.revision,t=studyThemes[o.id];
  return a?'订正　'+(a.value||'数值未填')+' '+t.unit+'　'+(t.buckets[a.group]||'分组未选')+'　'+(checkRevision(o,r)||'未核对'):'';
}

// The latest marked price and the intermediate prompt use only candles revealed so far.
function observationAt(o,j){
  if(![1,2,3].includes(j))throw Error('Intermediate observations require one to three completed hours');
  const x=studyResult(o,j),left=4-j;
  const difference=x.metric-o.ref;
  const gap='比原参照'+(difference<0?'低 ':difference>0?'高 ':'相同')+(difference===0?'':hm(Math.abs(difference))+' USDT');
  if(o.id==='risk'){
    const fixed=hm(o.ref,4);
    return '到目前为止，最低价为 '+hm(x.metric)+'，原阈值是 '+fixed+'。'+(x.pass?
      '已经触及。即使接下来价格回升，这次触及也不会消失。期末收盘仍未知。':
      '目前没有触及。剩下 '+left+' 个小时仍需检查最低价。');
  }
  if(o.id==='volatility'){
    const need=(4*o.ref-j*x.metric)/left;
    return '已看到的 '+j+' 小时平均相对波幅为 '+hm(100*x.metric,4)+'%，原基准为 '+hm(o.ref*100,4)+'%。'+
      (need<0?'即使剩余小时的相对波幅全为零，四小时平均也已超过基准。':
        '若要最终严格高于基准，剩下 '+left+' 个小时的平均相对波幅需超过约 '+hm(100*need,4)+'%。');
  }
  const r=marketData[x.asset][o.i+j];
  const hint=o.id==='pattern'&&r[2]<o.ref&&!x.pass?'本小时最低曾穿过颈线，收盘却没有留在下方。':
    ['price','setups','schools','volume'].includes(o.id)&&r[1]>o.ref&&!x.pass?'这一小时最高价曾越过参照，收盘却没有留在上方。':'';
  return x.asset+' 收在 '+hm(x.final)+'，'+(difference===0?'恰好等于原参照':gap)+'。'+hint+
    '若期限改为 '+j+' 小时，这次将'+(x.pass?'符合':'不符合')+'。原来的四小时条件仍未到期。';
}
function pausePanel(o,r){
  if(!r.at||!r.shown)return '';
  const j=r.shown,earlier=(r.pauses||[]).slice(0,j-1).map((note,i)=>note.trim()?
    '<div class="frozen"><b>第 '+(i+1)+' 小时 · '+hTime(o.i+i+2).slice(5)+' UTC</b>\n'+esc(note)+'</div>':'').join('');
  const old=earlier?'<details class="pause-history"><summary>查看已经保留的盘中记录</summary>'+earlier+'</details>':'';
  if(j===4)return old;
  const prompts=['新增数据支持了哪一种解释？指出一个数字。','有没有证据削弱了原判？区分盘中经过和收盘位置。','最后一小时还缺什么条件才能结案？'];
  return `<div class="pause-panel"><p><strong>截至 ${hTime(o.i+1+j).slice(5)} UTC</strong>　${observationAt(o,j)}</p>
    <label class="field">${prompts[j-1]}<textarea data-case-field="pause" rows="2" maxlength="2400" placeholder="选填，揭开下一根后保留原文。">${esc(r.pauses?.[j-1]||'')}</textarea></label>
    <div class="row">${button('揭开第 '+(j+1)+' 根'+icon('arrow'),'field-next','','primary')}<small>仍使用最初的四小时期限</small></div></div>${old}`;
}
function observedHoursText(o,r){
  if(!r.shown)return '';
  const asset=o.id==='markets'?otherCoin(o.symbol):o.symbol;
  return '逐小时记录　'+asset+'/USDT　价格单位 USDT\n\n'+Array.from({length:r.shown},(_,k)=>{
    const bar=marketData[asset][o.i+1+k];
    const fields=['开','高','低','收'].map((label,j)=>label+' '+hm(bar[j])).join('，');
    const text=r.pauses?.[k];
    return '第 '+(k+1)+' 小时　截至 '+hTime(o.i+2+k)+' UTC　'+fields+(text?.trim()?'\n\n当时记录　'+text:'');
  }).join('\n\n');
}
