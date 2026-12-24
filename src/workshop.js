// Capstone. Market observations and the assumptions of a paper ledger remain separate.
const workshopSteps=[
  ['观察与规则','把“发生突破”和“允许模拟”分开'],
  ['现金与预算','不知道实际成交价，能先定数量吗？'],
  ['小时证据','只有四个价格，哪些事实还能还原？'],
  ['分钟证据','把两个条件放回同一条时间轴'],
  ['账单与复盘','同一段行情，三种账单应当怎样解释？']
];
const workshopRules=[
  ['收盘越过旧高','小时收盘严格高于此前 24 小时最高。'],
  ['再要求 0.10%','收盘至少比同一旧高高出 0.10%。'],
  ['再要求 2 倍量','收盘过旧高，且成交量至少是此前 24 小时均量的两倍。']
];
const workshopTasks=[
  '写出收盘超过旧高的金额和比例。你选择了哪一条规则？如果换一条，事实和决策中哪一项会改变？',
  '不使用下一小时的任何价格。写出每 BTC 的费用、压力损失和两种数量上限，检查向下取整后还能否参与。',
  '如果有人按目标价记为盈利，另一个人按保护线记为亏损，小时记录能否单独裁决？列出解决争议所需的最少证据。',
  '写出两条线首次被触及的分钟区间。说明哪个事实足以结束计划，还有哪项个人成交信息仍然未知。',
  '分别评价当时的证据、执行假设与结果。列出一个需要换未读样本才能回答的问题。'
];
const workshopCash=[1000,600,50],workshopBudget=[8,4,12],workshopFee=[.001,0];
function emptyWorkshop(){return {step:0,rule:0,cash:1000,budget:8,fee:.001,notes:['','','','','']}}
function validateWorkshop(x){
  if(!x||!Number.isInteger(x.step)||!workshopSteps[x.step]||!Number.isInteger(x.rule)||!workshopRules[x.rule]||
    !workshopCash.includes(x.cash)||!workshopBudget.includes(x.budget)||!workshopFee.includes(x.fee)||
    !Array.isArray(x.notes)||x.notes.length!==5||!x.notes.every(t=>typeof t==='string'&&t.length<=8000))
    throw Error('Invalid capstone');
}
function workshopPlan(w){
  const current=marketData.BTC[1550],previous=marketData.BTC.slice(1526,1550);
  const high=histMax(previous),close=current[3],volume=current[4]/histMean(previous,4);
  const candidates=[close>high,close>=high*1.001,close>high&&volume>=2];
  const cap=68750,stop=68300,target=68950,stress=68200;
  const cost=cap*(1+w.fee),loss=cost-stress*(1-w.fee);
  const maxCash=w.cash/cost,maxRisk=w.budget/loss,quantity=Math.floor(Math.min(maxCash,maxRisk)*1000+1e-10)/1000;
  return {close,high,volume,candidates,cap,stop,target,stress,cost,loss,maxCash,maxRisk,quantity,ok:candidates[w.rule]&&quantity>0};
}
function workshopLedger(w){
  const p=workshopPlan(w),hour=marketData.BTC[1551],entry=hour[0];
  const row=exit=>{
    const buy=p.quantity*entry*(1+w.fee),netSale=p.quantity*exit*(1-w.fee);
    const gross=(exit-entry)*p.quantity,fees=(entry+exit)*w.fee*p.quantity;
    return {exit,buy,netSale,gross,fees,net:netSale-buy};
  };
  const accepted=p.ok&&entry>p.high&&entry<=p.cap;
  return {...p,entry,accepted,rows:[p.stop,p.stress,hour[3]].map(row)};
}
function workshopChoice(prompt,items,selected,key,format){
  return `<div role="group" aria-label="${esc(prompt)}" class="workshop-choice"><strong>${prompt}</strong>${items.map((v,i)=>
    '<button type="button" aria-pressed="'+(v===selected)+'" data-cmd="lesson-setting" data-x="'+key+'" data-choice="'+i+'">'+esc(format(v,i))+'</button>').join('')}</div>`;
}
function workshopBrief(w){
  const p=workshopPlan(w);
  return workshopRules[w.rule][0]+'　·　现金 '+hm(w.cash,0)+'　·　风险预算 '+w.budget+' USDT　·　单边费用 '+hm(w.fee*100,1)+'%'+
    (w.step>1?'　·　'+(p.ok?'候选数量 '+hm(p.quantity,3)+' BTC':'不参与'):'');
}
function workshopSizing(w){
  const p=workshopPlan(w),q=hm(p.quantity,3);
  return [
    ['按上限价含费买入',hm(p.cap)+' × '+hm(1+w.fee,3),hm(p.cost)+' USDT / BTC'],
    ['压力情景净卖价',hm(p.stress)+' × '+hm(1-w.fee,3),hm(p.stress*(1-w.fee))+' USDT / BTC'],
    ['每 BTC 压力损失',hm(p.cost)+' − '+hm(p.stress*(1-w.fee)),hm(p.loss)+' USDT / BTC'],
    ['现金上限',hm(w.cash,0)+' ÷ '+hm(p.cost),hm(p.maxCash,6)+' BTC'],
    ['预算上限',w.budget+' ÷ '+hm(p.loss),hm(p.maxRisk,6)+' BTC'],
    ['取较小值并向下取整','步长 0.001 BTC',q+' BTC']
  ];
}
function workshopKey(w){
  const p=workshopPlan(w);
  switch(w.step){
    case 0:return '收盘高出 '+hm(p.close-p.high)+' USDT，约 '+hPct(p.close/p.high-1,3)+'。若加距离要求，需要至少 '+hm(p.high*1.001,4)+'。相对量为 '+hm(p.volume,3)+' 倍，未达到 2 倍。三条定义中只有第一条允许继续检查。这些都是基于同一时刻的资料。';
    case 1:return '按数量上限 '+hm(p.quantity,3)+' BTC 计算，最多占用约 '+hm(p.cost*p.quantity,4)+' USDT，压力损失约 '+hm(p.loss*p.quantity,4)+' USDT。'+
      (p.quantity<=0?'连最小步长都不可行。':!p.ok?'虽然现金与预算能容纳这个数量，所选条件未满足，纸面持仓仍为零。':'数量合格，但还要用后面的开盘参考价核对价格条件。')+
      '压力价只是课堂情景，更差价格或部分成交仍可能发生。';
    case 2:return '开盘 68,710.41 在旧高与上限之间。小时内的最高 69,000 和最低 66,370 覆盖两条退出线。只凭小时高低无法确定哪条线先到。若没有细分记录，应该列为顺序未知，保留两种分支。';
    case 3:return '15:00 至 15:01 的最低 68,194.43 先穿过保护线，该分钟最高 68,788 未到目标。15:04 至 15:05 才首次触及上方目标。先触即结束的规则已在第一分钟结束。分钟线仍不能回答成交精确到哪一秒、一个人的委托是否成交以及成交均价。';
    case 4:{
      const bill=workshopLedger(w),[a,b,c]=bill.rows;
      if(!bill.accepted)return '按所选条件，本次没有买入，持有量和净现金变化都为零。不能把后来下跌记成一笔盈利。也不能凭一次避开下跌，就判定更严格的过滤条件在其他行情中更优。';
      return '模拟买入含费支出 '+hm(a.buy,4)+' USDT。假设卖在保护线，净收 '+hm(a.netSale,4)+'，合计 '+hm(a.net,4)+'。若只卖到压力价，净额为 '+hm(b.net,4)+'。若取消保护、持有到整点，净额变为 '+hm(c.net,4)+'。最后一行改变了规则，不能混入原记录。判断流程是否合格与这次盈亏应分开评价。';
    }
  }
}
function workshopIntro(w){
  switch(w.step){
    case 0:return '这是第一课的完整复盘。把时钟放回 2024 年 3 月 5 日 15:00 UTC。先用此前的 BTC/USDT 现货记录判断是否发生突破，再核对哪条课堂规则允许继续模拟。已经读过这段行情的学员可以直接复核证据，无需把它记成独立盲读。';
    case 1:return '交易所记录无法提供个人的现金和成交情况。以下数值均为纸面假设。若下一小时的开盘参考价高于旧高、且不超过 68,750，才允许继续。做计划时还不知道这个价格，所以先按上限计算。';
    case 2:return '进入 16:00 UTC，查看刚走完的一小时。纸面例题采用 15:00 开始这一根的第一笔成交价作为买入代理，前提是信号、价格和数量均合格。即使它恰好等于上次收盘，也不能据此假定个人能在信号出现后立即成交。';
    case 3:return '仍是刚才的一小时。按一分钟一根重新排列成交记录，只查看最早五分钟。先找每条线第一次被覆盖的分钟，再判断是否需要精确到秒才能区分先后。';
    case 4:return '现在才加入模拟成交回报。买入数量取事前按最差允许买价算出的上限，不能用事后更低的买价扩大数量。买卖两端按各自成交额计费，费用统一从 USDT 扣除，表内保留四位小数，计算用未舍入值。';
  }
}
function workshopExample(w){
  const p=workshopPlan(w),step=w.step;
  const choice=(key,name,values,fmt)=>workshopChoice(name,values,w[key],key,fmt);
  const early=step<2?'':'<div class="workshop-terms">'+esc(workshopBrief(w))+'</div>';
  const lines=[['保护线',p.stop],['目标线',p.target]];
  if(step===0){
    return historyChart(foundationSeries('purpose',0))+`<div class="workshop-controls">
      ${choice('rule','选择判断规则',[0,1,2],i=>workshopRules[i][0])}
      <p>${workshopRules[w.rule][1]}</p></div>`+
      statStrip(['旧高',hm(p.high)],['本次收盘',hm(p.close)],['本小时数量',hm(marketData.BTC[1550][4],5)+' BTC'],['之前 24 小时均量',hm(histMean(marketData.BTC.slice(1526,1550),4),5)+' BTC']);
  }
  if(step===1)return `<p>保护线为 68,300，目标线为 68,950。模拟首次触及即结束，两者都未到才按一小时到期处理。另设 68,200 为压力卖价，用于估计可能的执行偏差。仅考虑现金与数量步长，不使用借款。</p>
    <div class="workshop-controls">
      ${choice('cash','模拟现金',workshopCash,v=>hm(v,0)+' USDT')}
      ${choice('budget','损失预算',workshopBudget,v=>v+' USDT')}
      ${choice('fee','单边费率',workshopFee,v=>hm(v*100,1)+'%')}
    </div>
    ${studyTable('计划核算 · '+workshopRules[w.rule][0],['项目','计算','上限或单价'],workshopSizing(w),5)}
    <div class="calculation-note"><strong>${p.ok?'数量合格，等待参考价':p.candidates[w.rule]?'未达最小步长，记录不参与':'原信号条件没有满足，记录不参与'}</strong><p>${workshopKey(w)}</p></div>`;
  if(step===2)return early+historyChart(histSeries('BTC',1551,12,{levels:lines,cut:11}))+
    statStrip(['旧高',hm(p.high)],['允许的价格上限',hm(p.cap)],['开盘参考',hm(marketData.BTC[1551][0])])+
    '<p class="tiny">金色与蓝色虚线为教学条件，不是归档中记录的订单。第一次检查时只使用小时图，不借助后面步骤的分钟记录。</p>';
  if(step===3){
    const rows=marketData.minutes.slice(900,905);
    return early+historyChart(histSeries('BTC',904,5,{minute:true,levels:lines,highlight:0}))+
      studyTable('同一小时 · 开始时间 UTC',['分钟','开','高','低','收','覆盖的线'],rows.map(([o,h,l,c],j)=>['15:0'+j,...[o,h,l,c].map(v=>hm(v)),[l<=p.stop?'保护线':'',h>=p.target?'目标线':''].filter(Boolean).join('、')||'无']),0);
  }
  const bill=workshopLedger(w),labels=['按保护价成交','按压力价成交','改为持有到整点'];
  const ledger=bill.accepted?statStrip(['模拟买入价',hm(bill.entry)],['数量',hm(bill.quantity,3)+' BTC'],['含费支出',hm(bill.rows[0].buy,4)+' USDT'])+studyTable('纸面净额 · 全部金额为 USDT',['卖出假设','价格','价差毛额','双边费用','净额'],
    bill.rows.map((r,i)=>[labels[i],hm(r.exit),hm(r.gross,4),hm(r.fees,4),hm(r.net,4)]),0):
    '<div class="calculation-note"><strong>没有满足全部条件，持仓为零。</strong><p>当前选择保留为未参与记录。若想对照账单，选择“按课堂基准重算”。原笔记继续保留。</p></div>';
  return early+ledger+'<p>'+workshopKey(w)+'</p><div class="row">'+button('按课堂基准重算','lesson-reset')+button('比较其他条件','lesson-step',0,'link')+'</div>'+
    '<p class="tiny">课堂基准采用收盘越过旧高、现金 1,000、预算 8、单边费率 0.1%。另一种结果仅供对照，本例不检验哪一种规则更好。</p>';
}
function workshopPage(){
  const w=s.workshop,i=w.step;
  return `<div class="start-layout workshop-layout"><aside>
    <div class="spread"><strong>综合实训</strong><small>同一段 BTC 行情</small></div>
    ${workshopSteps.map(([name],k)=>'<button data-cmd="lesson-step" data-x="'+k+'" class="start-link" aria-label="第 '+(k+1)+' 步　'+name+'" '+(k===i?'aria-current="step"':'')+'><span>'+pad(k+1)+'</span><b>'+name+'</b><em>'+['观察','预算','小时','分钟','复盘'][k]+'</em></button>').join('')}
    <p class="tiny">历史资料截至 2024 年 3 月 5 日。账户、委托、阈值和费用均为教学假设。按顺序复盘或任选一部分。</p>
    ${button('回到交易基础','nav','start','link')}</aside>
    <article class="start-lesson field-paper workshop-paper">
    <div class="spread"><span class="stage-name">综合实训　/　${pad(i+1)}　${workshopSteps[i][0]}</span>${dictionaryButton()}</div>
    <h1>${workshopSteps[i][1]}</h1><p>${workshopIntro(w)}</p>
    <section id="workshop-body">${workshopExample(w)}</section>
    <div class="argument-work"><h2>复核问题</h2><p>${workshopTasks[i]}</p>
    <label class="field">我的推演 <small>选填，改变参数后保留</small><textarea rows="3" maxlength="8000" data-workshop-note="${i}" placeholder="写明当时已知的价格、采用的规则和仍待确认的条件。">${esc(w.notes[i])}</textarea></label>
    <div class="row">${button('引用当前条件','lesson-cite','','link')}${button('复制整份实训','lesson-copy','','link')}</div></div>
    ${[0,2,3].includes(i)?'<details class="grading-guide"><summary>核对证据与判断边界</summary><p>'+workshopKey(w)+'</p></details>':''}
    ${i===4?studyLink('volume',true):''}
    <div class="first-pager">${i?button(icon('back')+'上一步','lesson-step',i-1,'link'):button('回到第一课','basic-open',0,'link')}
      ${i===4?button('独立研判'+icon('arrow'),'field-open','setups','primary'):button('下一步　'+workshopSteps[i+1][0]+icon('arrow'),'lesson-step',i+1,'primary')}</div>
    </article></div>`;
}
function workshopLaunch(){
  return `<button type="button" class="screen-launch workshop-launch" data-cmd="nav" data-x="workshop">${icon('book')}<span>综合实训 · 从突破研判到模拟账单</span>${icon('right')}</button>`;
}
function workshopReport(){
  const w=s.workshop;
  if(!w.step&&!w.notes.some(Boolean)&&w.rule===0&&w.cash===1000&&w.budget===8&&w.fee===.001)return '';
  return '## 综合实训 · 2024 年 3 月 5 日 BTC/USDT 纸面复盘\n\n当前停在第 '+(w.step+1)+' 步。当前参数　'+workshopBrief(w)+'\n\n'+
    w.notes.map((text,i)=>text?'### '+workshopSteps[i][0]+'\n\n'+workshopTasks[i]+'\n\n'+text:'').filter(Boolean).join('\n\n')+'\n\n';
}
function workshopAction(cmd,x,n,control){
  const w=s.workshop;
  if(cmd==='lesson-step'){w.step=n;return route('workshop')}
  if(cmd==='lesson-copy')return copy(coach+(workshopReport()||'综合实训第一步　'+workshopBrief(w)));
  if(cmd==='lesson-cite'){
    const note=document.querySelector('[data-workshop-note]'),line='〔'+workshopBrief(w)+'〕';
    const next=(note.value?note.value+'\n':'')+line+'\n';
    if(next.length>note.maxLength)return flash('剩余篇幅不足，请先保存原笔记。');
    w.notes[w.step]=note.value=next;save();note.focus();note.setSelectionRange(next.length,next.length);return;
  }
  const top=byId('workshop-body').getBoundingClientRect().top;
  if(cmd==='lesson-reset')Object.assign(w,{rule:0,cash:1000,budget:8,fee:.001});
  else if(cmd==='lesson-setting')w[x]=({rule:[0,1,2],cash:workshopCash,budget:workshopBudget,fee:workshopFee})[x][Number(control.dataset.choice)];
  else return;
  byId('workshop-body').innerHTML=workshopExample(w);
  byId('workshop-body').querySelector(cmd==='lesson-setting'?'[data-x="'+x+'"][aria-pressed=true]':'[data-cmd="lesson-reset"]')?.focus({preventScroll:true});
  window.scrollBy(0,byId('workshop-body').getBoundingClientRect().top-top);save();
}
