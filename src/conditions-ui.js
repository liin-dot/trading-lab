// All navigation stays inside the Jianghe course. Other readers can link to a step directly.
const cnBtn=(label,action,x='',cls='')=>button(label,'cn-'+action,x,cls);
const cnLink=(label,step='')=>cnBtn(label+icon('right'),'open',step,'link');
const cnSwitch=(label,action,x,on)=>`<button type="button" aria-pressed="${on}" data-cmd="cn-${action}" data-x="${x}">${label}</button>`;
const cnField=(key,label,value,hint,rows=2)=>`<label class="field">${label}<textarea rows="${rows}" data-cn="${key}" maxlength="4000" placeholder="${esc(hint)}">${esc(value)}</textarea></label>`;
const cnMatches=q=>/条件论|必要条件|充分条件|触发条件|加分项|加分条件|否决条件|强弱强|江河|交易条件|必备条件|一票否决/.test(readKey(q))||readKey(q)==='触发';
const cnPanes=(name,choices,action,at)=>`<div class="row" role="group" aria-label="${name}">${choices.map((label,i)=>cnSwitch(label,action,i,i===at)).join('')}</div>`;
const cnDisclosure=(title,items)=>`<details><summary>${title}</summary>${items.map(([label,desc])=>'<p><b>'+label+'</b>　'+desc+'</p>').join('')}</details>`;
const cnRuleList=()=>`<dl class="cn-defs">${cnRules.map(([name,txt])=>`<div><dt>${name}</dt><dd>${txt}</dd></div>`).join('')}</dl>`;
function cnPage({conditions:c}){
  const n=c.step;
  return `<div class="cn">
    <nav aria-label="条件论课程" class="cn-steps">${cnSteps.map((label,i)=>`<button type="button" data-cmd="cn-open" data-x="${i}" ${i===n?'aria-current="step"':''}><span>${pad(i+1)}</span>${label}</button>`).join('')}</nav>
    ${[cnLearn,cnDrill,cnStudy,cnWrite][n](c)}
    <div class="cn-footer spread"><div class="row">${n?cnBtn(icon('back')+cnSteps[n-1],'open',n-1,'link'):jhBtn('回看第一章','lesson',0)}${dictionaryButton()}</div>
    <div class="row">${cnBtn(icon('copy')+'复制本节作业','copy')}${n<3?cnBtn('下一节 · '+cnSteps[n+1]+icon('arrow'),'open',n+1,'primary'):jhBtn('回到十二章','mode','lesson')}</div></div>
    <small>练习保存在当前浏览器。复制后可以贴给教练，书面推理单独批改。</small>
  </div>`;
}
function cnLearn(c){
  const current=c.phase,example=cnExampleSteps(),[end,,note]=example[current];
  const m=cnSetup(cnExample),steps=example.map(([i,title],k)=>title+' '+(k===3?'次日 ':'')+hTime(i+1).slice(11));
  const [,change,decision,reason]=cnSandbox[c.variant];
  const [dimension,interpretation]=cnInterpret(current);
  return `<div class="jh-stack">
    <section class="jh-panel cn-start">
      <div class="spread"><div><span class="eyebrow ink">条件论　/　顺势回踩</span><h2>看涨之后，还要等什么？</h2></div>${cnBtn('直接做盲练'+icon('arrow'),'open',1,'link')}</div>
      <p>${cnIntro}</p>
      <div class="cn-roles">${cnRoles.map(([label,q,idea,example])=>`<div><b>${label}</b><h3>${q}</h3><p>${idea}</p><div>${annotated(example,2)}</div></div>`).join('')}</div>
      <p class="jh-hint"><strong>什么时候才算充分？</strong>　${cnLogic}</p>
      <details><summary>战略、战术、管理和四类条件有什么关系？</summary>
      <p>${cnSourceNote}</p>${cnLayers.map(([name,question,desc])=>`<p><b>${name} · ${question}</b>　${desc}</p>`).join('')}
      <p><b>用裸 K 比较强弱</b>　${cnRhythm}</p><p>${cnContrast}</p>
      <div class="row">${cnRefs.map(jhLink).join('')}</div></details>
    </section>
    <section class="jh-panel cn-sandbox"><span class="eyebrow ink">改变一个条件　/　模拟点数</span>
      <h2>没有加分项，还能按规则模拟吗？</h2><p>${cnSandboxIntro}</p><p>${cnSandboxTags}</p>
      ${cnPanes('只改变一个条件',cnSandbox.map(x=>x[0]),'variant',c.variant)}
      <div class="jh-hint" role="status">${change}<p><b>${decision}</b>　${reason}</p></div>
    </section>
    <section class="jh-panel"><span class="eyebrow ink">分步示范　/　ETH 现货 · 2024 年 2 月 9 日</span>
      <h2>回到旧高，能立即模拟买入吗？</h2>
      <div class="cn-desk"><div>
        ${cnPanes('示范的收盘时间，UTC',steps,'phase',current)}
        <div class="cn-demo" id="cn-demo">${cnFigure(m,end,current>=2?cnGroups(m.asset,0)[0].find(r=>r.b===m.b):null)}<p class="jh-hint" role="status">${note}</p>
          <div class="cn-interpret"><b>${dimension}</b><p>${interpretation}</p></div></div>
      </div><div class="cn-instructions"><h3>先写好规则，再看下一根</h3>${cnRuleList()}
        ${cnDisclosure('两项候选证据与退出规则',[...cnTags.slice(0,2),['模拟退出',cnExit],['换算净 R',cnCost]])}
        <p class="tiny">${cnLimits}</p>
        ${current<3?cnBtn('下一步 · '+steps[current+1]+icon('arrow'),'advance',current,'primary'):cnBtn('检查这两个加分项','open',2,'primary')}
      </div></div>
    </section>
    <section class="jh-panel cn-quiz"><div class="spread"><h2>换个情境，怎样处理？</h2><small>首答和订正分别保存</small></div>
    ${cnQuestions.map(([question,labels,k,why],i)=>{
      const a=c.answers[i];
      return `<div class="cn-question" id="cn-q${i}"><h3><span>${pad(i+1)}</span>${question}</h3>
      <div class="row">${labels.map((label,j)=>cnSwitch(label,'answer',i+'-'+j,a?.[1]===j)).join('')}</div>
      ${a?`<div role="status" class="jh-hint ${a[1]===k?'':'cn-retry'}"><b>${a[1]===k?'判断符合规则':'再检查一下'}</b>　${why}<br>首答　${labels[a[0]]}　·　当前　${labels[a[1]]}</div>`:''}</div>`;
    }).join('')}</section>
  </div>`;
}
function cnFigure(m,end,trade=null){
  const levels=[['旧高',m.level]];
  if(end>=m.p)levels.push(['触发线',m.high],['回踩低点',m.low]);
  if(trade&&end>trade.t)levels.push(['目标',trade.target]);
  // Keep the 24-hour context for lessons and blind decisions. For the review
  // ledger zoom in on the move, keeping continuations of other drills unseen.
  const start=m.b-(m.t!==undefined?4:24);
  const mark=(index,label,lower)=>({index:index-start,label,price:cnRow(m.asset,index)[lower?2:1],tone:lower?'lower':'upper'});
  const swings=[mark(m.b,'破',false)];
  if(end>=m.p)swings.push(mark(m.p,'踩',true));
  if(trade)swings.push(mark(trade.t,'确',false));
  if(trade&&end>trade.t)swings.push(mark(trade.end,'出',true));
  return jhChart(histSeries(m.asset,end,end-start+1,{levels,swings,independentMarks:true,cut:end>m.p?m.p-start+1:undefined}));
}
function cnLogs(c,i){
  const r=c.drills[i],m=cnSetup(cnCases[i]);
  if(!r?.rounds.length)return '';
  return `<div class="cn-logs">${r.rounds.map(({choice,basis,at},k)=>{
    const {answer,why}=cnVerdict(m,k+1);
    return `<div class="${choice===answer?'':'cn-retry'}"><div class="spread"><b>第 ${k+1} 根 · ${hTime(m.p+k+2).slice(5)} UTC 收盘</b><small>${choice===answer?'符合规则':'需订正'}</small></div>
    <p>你的判断　${cnChoices[choice]}　·　<span class="jh-raw">${esc(basis)}</span></p>
    <p><b>核对　${cnChoices[answer]}</b>　${why}</p>
    <small>记录于 ${esc(at)}</small></div>`;
  }).join('')}</div>`;
}
function cnDrill(c){
  const id=c.trial,m=cnSetup(cnCases[id]),r=c.drills[id]||cnBlank(),n=r.shown;
  const end=m.p+n,locked=n===r.rounds.length,done=cnDone(c,id);
  const next=(cnCases.map((_,k)=>(k+id+1)%cnCases.length).find(i=>!cnDone(c,i)));
  const row=cnRow(m.asset,end);
  const question=n?`<div class="cn-prices">${['开','高','低','收'].map((label,i)=>`<span>${label}<b>${hm(row[i])}</b></span>`).join('')}</div>`:'';
  return `<section class="jh-panel">
    <div class="spread cn-trial"><div><span class="eyebrow ink">条件论　/　逐根判断</span><h2>这次回踩的计划还有效吗？</h2></div>
    <label>选择一题　<select data-cn="trial">${cnCases.map(([asset,b],i)=>`<option value="${i}" ${i===id?'selected':''}>${pad(i+1)}　${asset} · ${hTime(b).slice(0,10)}${cnDone(c,i)?'　已核对':c.drills[i]?.shown?'　进行中':''}</option>`).join('')}</select></label></div>
    <div class="cn-desk" id="cn-desk">
      <div>
        ${cnFigure(m,end)}
        <p class="tiny">币安现货 · 价格单位 USDT · 破为指定的突破柱，踩为随后第一次触及旧高的小时。练习从指定突破开始，独立选题，不计入下一节的统计。</p>
        <details><summary>核对四条课堂规则</summary>${cnRuleList()}</details>
      </div>
      <div class="cn-instructions" id="cn-decision">
        <div class="spread"><b>第 ${pad(id+1)} 题　·　${done?'计划已结束':n?'回踩后第 '+n+' 根':'回踩刚结束'}</b><small>最多等 3 根</small></div>
        <p>旧高 <b>${hm(m.level)}</b>。回踩低点 <b>${hm(m.low)}</b>，收盘 <b>${hm(cnRow(m.asset,m.p)[3])}</b>，触发线 <b>${hm(m.high)}</b>。</p>
        <p class="cn-order">先查最低价是否触及回踩低点、收盘是否跌破旧高，再查收盘是否严格高于触发线，最后查是否到期。</p>
        ${n?`<h3>${hTime(end+1).slice(5)} UTC 刚收完的一根</h3>${question}`:''}
        ${done?`<p class="jh-hint"><b>最后处理　${cnChoices[cnVerdict(m,n).answer]}</b>　请对照下方原判和依据，单独评价执行过程。</p>
        ${cnField('review','复盘与订正',r.review,'哪一根、哪个价格最先改变了判断？有什么证据不能从这根得到？',3)}
        ${next===undefined?cnBtn('进入加分项检验','open',2,'primary'):cnBtn('下一题 '+icon('arrow'),'trial',next,'primary')}`:
        locked?`${n?'<p class="jh-hint" role="status">'+cnVerdict(m,n).why+'</p>':'<p>先在图中找到突破和回踩。每次只增加一根已收完的 K 线，提交判断后才能看下一根。</p>'}
        ${cnBtn('揭晓第 '+(n+1)+' 根'+icon('arrow'),'show',n,'primary')}`:
        `${cnPanes('这根结束后如何处理',cnChoices,'choose',r.choice)}${cnField('basis','依据与边界',r.basis,'写下比较的两个价格、比较结果和还要等什么。')}
        ${cnBtn('保留原判并核对','submit',n,'primary')}<p class="tiny">提交后保留原话，只核对选择。可在题末补充文字。</p>`}
      </div>
    </div>
    ${r.rounds.length?'<div id="cn-feedback" tabindex="-1"><h3>原判与逐根核对</h3>'+cnLogs(c,id)+'</div>':''}
  </section>`;
}

function cnStatsTable(entries){
  return `<div class="table-scroll cn-stat" tabindex="0" role="region" aria-label="纸面模拟分组结果，可横向滚动"><table>
    <thead><tr>${['组别','盈利 / 总数','盈利占比','平均净 R','最大回撤'].map(t=>'<th scope="col">'+t+'</th>').join('')}</tr></thead>
    <tbody>${entries.map(([label,v])=>`<tr><th scope="row">${label}</th><td>${v.wins} / ${v.n}</td><td>${v.rate}</td><td>${v.avg}</td><td>${v.dd}</td></tr>`).join('')}</tbody></table></div>`;
}
function cnTradeText(r,revealed=true){
  return [
    ['守住起点',hm(r.low)+(r.held?' > ':' ≤ ')+hm(r.origin)+'　'+(r.held?'满足':'未满足')],
    ['收过前峰',hm(r.close)+(r.beyond?' > ':' ≤ ')+hm(r.peak)+'　'+(r.beyond?'满足':'未满足')],
    ...(!revealed?[]:[
    ['模拟入场',hTime(r.t+1)+' UTC 开盘 '+hm(r.entry)],
    ['止损与目标',hm(r.low)+'　/　'+hm(r.target)],
    ['退出',hTime(r.end)+' UTC 开始的第 '+(r.end-r.t)+' 根，'+r.reason+'，模拟价 '+hm(r.exit)],
    ['净 R','('+hm(r.exit)+' − '+hm(r.entry)+' − '+hm(r.cost,5)+') ÷ ('+hm(r.entry)+' − '+hm(r.low)+' + '+hm(r.cost,5)+') ≈ '+cnR(r.net)]])
  ];
}
function cnTrade(c,groups){
  const rows=groups[c.group],r=rows[c.pick];
  if(!r)return '<p>这一组没有记录。</p>';
  return `<section class="jh-panel" id="cn-ledger">
    <div class="spread"><h2>逐笔复算</h2>${cnPanes('选择要查看的分组',cnGroupLabels.map((v,i)=>v+' '+groups[i].length+' 笔'),'group',c.group)}</div>
    <div class="spread cn-pick"><label>按触发时间选择　<select data-cn="pick">${rows.map((v,i)=>`<option value="${i}" ${i===c.pick?'selected':''}>${pad(i+1)}　${hTime(v.t+1)} UTC</option>`).join('')}</select></label>
    <div class="row">${rows.length>1?cnBtn(icon('back')+'上一笔','prev')+cnBtn('下一笔'+icon('arrow'),'next'):''}</div></div>
    <div class="cn-desk"><div>${cnFigure(r,c.revealed?r.end:r.t,r)}<p class="tiny">图中放大了突破前 4 根起的走势，旧高仍按此前 24 根计算。破为突破，踩为回踩，确为触发。${c.revealed?'出为模拟退出。最右侧展示退出所在的完整小时，盘中退出后出现的价格不参与决策。':'仅显示到触发收盘。分组统计已经公开，这里是逐笔复习。'}</p></div>
    <div class="cn-instructions">
      <div class="spread"><b>${r.asset}/USDT　·　${cnHas(r,c.tag)?'满足':'未满足'}所选条件</b>${c.revealed?'<strong>'+cnR(r.net)+'</strong>':''}</div>
      <p>旧高 ${hm(r.level)}，触发线 ${hm(r.high)}。第 ${r.t-r.p} 根收盘为 ${hm(r.close)}。</p>
      <dl class="cn-defs">${cnTradeText(r,c.revealed).map(([name,desc])=>`<div><dt>${name}</dt><dd>${desc}</dd></div>`).join('')}</dl>
      <p class="tiny">${c.revealed?'每单位以 USDT 计价。实际成交与本例假设可能不同。':'假如下一根开盘低于回踩低点，该继续还是跳过？先口述理由，再看后续。'}</p>
      ${cnBtn(c.revealed?'遮住后续':'揭晓模拟结果','result','',c.revealed?'':'primary')}
    </div></div>
  </section>`;
}
function cnStudy(c){
  const groups=cnGroups(c.asset,c.tag),entries=groups.map((rows,i)=>[cnGroupLabels[i],cnStats(rows)]);
  return `<div class="jh-stack">
    <section class="jh-panel">
      <div class="spread"><div><span class="eyebrow ink">条件论　/　2024 年 · 币安现货 · 1 小时</span><h2>加分项越多，盈利占比就越高吗？</h2></div>
      <div class="row">${['ETH','BTC'].map(a=>cnSwitch(a+'/USDT','asset',a,c.asset===a)).join('')}</div></div>
      <p>先选一条想检验的规则。两种现货各有 23 笔纸面模拟，切换条件时保持入场、退出和费用不变。</p>
      <div class="cn-tags">${cnTags.map(([title,desc],i)=>cnSwitch('<b>'+title+'</b><span>'+desc+'</span>','tag',i,i===c.tag)).join('')}</div>
      ${cnStatsTable(entries)}
      <div class="jh-hint" role="status">${cnCompare(c.asset,c.tag)}</div>
      <p>${cnBias}</p>
      <details><summary>拆开四种组合，检查两个条件能否分别比较</summary>
        ${cnStatsTable(cnSplit(c.asset))}
        <p>先把“收过前峰”固定为满足，再比较“只有收过前峰”和“两项都有”。两组相差的是“守住起点”。两项都没有的组在这批记录里为空，不能估计该组的盈利比例，也无法从这批记录比较零项与一项。</p></details>
      <details><summary>只满足一项和两项都满足，换个品种还一样吗？</summary>
        <div class="table-scroll cn-stat" tabindex="0" role="region" aria-label="两种现货的加分数量比较"><table>
          <thead><tr><th>现货</th><th>两项 · 盈利 / 总数</th><th>平均净 R</th><th>一项 · 盈利 / 总数</th><th>平均净 R</th></tr></thead>
          <tbody>${cnTwoMarkets().map(([asset,...values])=>`<tr><th scope="row">${asset}</th>${values.map(v=>'<td>'+v+'</td>').join('')}</tr>`).join('')}</tbody>
        </table></div><p>${cnTakeaway}</p><p>${cnStretch}</p></details>
      <details><summary>样本怎么选？1R、成本和回撤怎么算？</summary>
        <p>${cnSelection}</p>${cnRuleList()}<p>${cnExit}</p><p>${cnCost}</p><p>${cnStatsNote}</p><p>${cnExpected}</p><p>${cnPaper}</p></details>
      ${cnField('memo','我的对照结论 · '+c.asset+' / '+cnTags[c.tag][0],c.memos[cnMemoKey(c)],'分别写两组的分子、分母和平均净 R。换品种后还一致吗？如何用新的时间段验证？')}
      <div class="spread"><small>笔记分别按品种和条件保存。CSV 包含该品种的全部记录和分组标记。</small>${cnBtn(icon('download')+'导出 '+c.asset+' · '+groups[0].length+' 笔 CSV','csv')}</div>
    </section>
    ${cnTrade(c,groups)}
  </div>`;
}
function cnWrite(c){
  return `<section class="jh-panel">
    <span class="eyebrow ink">条件论　/　个人模拟规则</span><h2>把看法写成另一个人也能核对的规则</h2>
    <p>选择一种行情，只研究一种触发。用“如果……并且……，才……。只要……，就撤销”写下完整计划。先写事前能知道的事，再写事后怎样检查。金额使用虚构数字。</p>
    <div class="cn-sequence">${cnSequence.map(([v,t,b],k)=>`<div><small>${pad(k+1)} / ${v}</small><b>${t}</b><span>${b}</span></div>`).join('')}</div>
    <div class="cn-desk"><div>
      ${cnFields.map(([name,q,hint],i)=>cnField('rule'+i,pad(i+1)+'　'+name+' · '+q,c.rules[i],hint,3)).join('')}
      <div class="row">${cnBtn('保存为规则 v'+(c.versions.length+1),'freeze','','primary')}${cnBtn('复制规则草稿','draft')}</div>
      <p class="tiny">草稿自动保存。七项写完后可保存独立版本，修改草稿不会改变旧版本或「我的手册」。</p>
    </div><div class="cn-instructions">
      <h3>用反例检查边界</h3>
      <p>如果收盘与触发线相等，能否行动？如果最后一根才满足，是否还在期限内？如果先碰到否决位，再收过触发线，原计划还有效吗？</p>
      <details><summary>看一份完整的七项示例</summary>
        ${cnRuleExample.map(([name,desc])=>`<p><b>${name}</b>　${desc}</p>`).join('')}<p class="tiny">${cnTransfer}</p></details>
      <details><summary>怎样检验下一版？</summary><p>${cnStretch}</p></details>
      ${cnDisclosure('持有、保护和退出也要写条件',cnManagement)}
      <p class="tiny">第 11 章可单独练习按损失预算估算数量。该章分别计算买卖费用，与本课设定的固定往返成本口径不同。</p>
      <div class="row">${jhBtn('复习风险预算','lesson',10)}${jhBtn('复习退出','lesson',11)}${button('我的手册','nav','book')}</div>
      <h3 id="cn-versions" tabindex="-1">我的规则版本 · ${c.versions.length}</h3>
      ${c.versions.length?c.versions.map((v,i)=>`<details><summary>v${i+1}　${esc(v.at)}</summary><div class="jh-raw frozen">${esc(cnRulesText(v.rules))}</div>${cnBtn('复制此版本','version',i)}</details>`).reverse().join(''):'<p>保存第一版后，可在这里比较后续改动。每次只改一处，保留原规则和检验时段。</p>'}
    </div></div>
  </section>`;
}
