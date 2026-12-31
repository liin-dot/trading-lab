let jhPoint=0,jhFind='';
const jhBtn=(text,action,x='',on=false)=>button(text,'jh-'+action,x,on?'primary':'');
const jhSwitch=(text,action,x,on)=>`<button type="button" aria-pressed="${on}" data-cmd="jh-${action}" data-x="${x}">${text}</button>`;
const jhText=(key,title,value,hint='')=>`<label class="field">${title}<textarea rows="2" data-jh="${key}" maxlength="4000" placeholder="${esc(hint)}">${esc(value)}</textarea></label>`;
const jhLink=id=>jhBtn(esc(jhSource.docs[id].title),'card',id);
const jhFacts=(row,k)=>['A','B','C'][k]+' '+hm(row[k===1?1:2]);
function jhPage(){
  const j=s.jh,mode=j.mode,progress=Object.entries(j.answers).filter(([i,a])=>a[1]===jhLessons[i].correct).length;
  return `<div class="jh">
    <div class="jh-header spread"><div><h1>江河裸 K 专项</h1><small>${mode==='conditions'?'条件论　·　'+cnProgress(j.conditions):'自测通过 '+progress+' / 12　·　已揭晓 '+Object.values(j.records).filter(r=>r.shown===4).length+' / '+jhCases.length+' 题'}</small></div>
    <div class="row jh-tabs">${jhModes.map((m,i)=>jhSwitch(['十二章','条件论','结构盲练','样本检验','知识库'][i],'mode',m,m===mode)).join('')}</div></div>
    ${{lesson:jhLessonView,conditions:cnPage,blind:jhBlind,sample:jhSample,cards:jhDocs}[mode](j)}
    <div class="jh-credit">原作　交易员江河　 · 　整理　Trader_TX　 · 　本站改编为现货练习，非官方课程。示例规则和模拟结果不代表实盘表现。<br>
      <a target="_blank" rel="noopener noreferrer" href="https://github.com/caszas/trader-jianghe-trading-system/tree/${jhSource.rev}">资料来源 · ${jhSource.rev.slice(0,7)}</a>　<a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans">CC BY-NC 4.0 · 署名及非商业使用</a>　${jhBtn('离线许可','card','LICENSE')}</div>
    </div>`;
}
function jhCalcText(inputs){
  const q=jhBudget(inputs);
  return q?'每单位预计损失 '+hm(q.unit,4)+'，可模拟 '+hm(q.qty,4)+' 单位。买入含费 '+hm(q.cost)+'，若按假设价卖出，预计损失 '+hm(q.risk)+' USDT。受'+q.cap+'约束。':'请核对输入。金额为正数，不超过 100 亿，最多 8 位小数。卖价低于买价，预算不超过现金，单边费率为 0 至不足 100%。';
}
function jhCalc(j){
  return `<section class="jh-panel"><h3>纸面模拟 · 金额为 USDT</h3><div class="jh-fields">${['现金','买价','失效卖价','损失预算','单边费率 %'].map((l,k)=>`<label>${l}<input data-jh="cost${k}" inputmode="decimal" maxlength="24" value="${esc(j.calc[k])}"></label>`).join('')}</div><p id="jh-result" aria-live="polite">${jhCalcText(j.calc)}</p><small>双边各计一次费用。数量按 0.0001 向下取整。未计滑点，预设卖价不保证成交。</small>
    <details><summary>复算与筹码分配</summary><p>每单位损失 = 买价 × (1 + 费率) − 卖价 × (1 − 费率)。分别用预算除以单位损失、现金除以含费买价，取两个上限中较小的一个。</p>
    <p>把算出的上限当作一份模拟额度。若计划用半份，先把预算由 20 改成 10，再看数量是否恰好减半。若现金一直是更紧的限制，数量可能没有变化。两笔计划共用同一风险预算时，先减去已占用的部分。</p></details></section>`
}
function jhLessonView(j){
  const k=j.lesson,c=jhLessons[k],a=j.answers[k],ex=jhPractice[k];
  const step={0:0,7:1,9:1,10:3,11:2}[k];
  return `<div class="jh-split">
    <div class="jh-index"><label>专项章节<select aria-label="专项章节" data-jh="lesson">${jhLessons.map((l,i)=>`<option value="${i}" ${k===i?'selected':''}>${i+1}　${l.title}</option>`).join('')}</select></label>
    <div>${jhLessons.map((l,i)=>jhSwitch(pad(i+1)+'　'+l.title+(j.answers[i]?.[1]===l.correct?' ✓':''),'lesson',i,i===k)).join('')}</div></div>
    <div class="jh-stack"><section class="jh-panel">
    <small>第 ${k+1} 章　/　${c.title}</small><h2>${c.question}</h2><p>${c.idea}</p>
    ${jhWalk(k)}
    <h3>回看这段行情</h3><p>${jhWalkNotes[k]}</p>
    <div class="row">${k===4||k===6?jhBtn('同一时刻的原研判','structure'):''}${jhBtn('延伸检验 · '+jhTests[ex.test],'test',ex.test)}${step===undefined?'':cnLink('条件论 · '+cnSteps[step],step)}</div>
    <p class="tiny">资料对读　下列条目保留江河发言转写和 Trader_TX 的解读。上面的教学示例、价格分界和检验参数由本项目编写。</p>
    <div class="row">${c.refs.map(jhLink).join('')}</div></section>
    ${k===10?jhCalc(j):''}
    <section class="jh-panel" id="jh-quiz"><h3>独立判断</h3><p>${c.quiz}</p>
    <div class="row">${c.choices.map((v,i)=>jhSwitch(v,'answer',i,a?.[1]===i)).join('')}</div>
    ${a?`<div role="status" class="jh-hint"><b>${a[1]===c.correct?'核对通过':'再想一步'}</b>　${c.why}<br>首答　${c.choices[a[0]]}　·　当前　${c.choices[a[1]]}</div>`:''}
    <h3>换图验证 · ${ex.asset}/USDT</h3><p>${ex.question}</p>
    <div class="jh-walk">${jhChart(histSeries(ex.asset,ex.end,25))}</div>
    ${jhText('note','独立作业　'+c.task,j.notes[k],'先写换图题的依据，再写自己的推演。保留价格、时间和失效标准。')}
    <details class="jh-answer"><summary>核对换图题与作业要求</summary><p>${ex.answer}</p>
    <p>核对三项内容。每个数字能否在图表中找到？能否说明何时才确认？如果采用另一种解释，哪条记录可以帮助取舍？书面推演可复制给教练逐项批改。</p></details>
    <div class="spread"><div class="row">${jhBtn('复制给教练','copy')+jhBtn('去结构盲练','mode','blind')}</div><div class="row">${k?jhBtn('上一章','lesson',k-1):''}${k<11?jhBtn('下一章 '+icon('right'),'lesson',k+1,true):jhBtn('去样本检验','mode','sample',true)}</div></div></section></div></div>`;
}
function jhWalk(k){
  const goal=(Date.UTC(2024,8,23,19)-marketData.start)/hourMs-1;
  const phase=[2,2,3,1,0,1,2,3,3,3,1,3][k];
  const ends=[goal-15,goal-5,goal-2,goal];
  const notes=['03 时触及 2,687.24。先记下潜在的 B 区，要等回落出现才能确认拐点。','13 时最低 2,631.45。与前高相差 55.79，回撤结束仍需后续证据。','16 时冲到 2,702.82，收在 2,663.40。价格越过 B 后收回到压力区下方。','18 时再次上穿 2,687.24，收盘 2,680.02 位于观察区内。两次越界都未收过上沿。'];
  const body=ends.map((end,i)=>{
    const levels=[['B 高',2687.24],['B 实体顶',2676.71]];
    if(i>0&&[3,4,5,7,10].includes(k))levels.push(['C 低',2631.45]);
    if(i===3&&k===6)levels.push(['此前 24 小时高',2702.82]);
    const swings=[
      {label:'A',index:4,price:2524.58,low:2524.58,high:2524.58,tone:'lower'},
      {label:'B',index:9,price:2687.24,low:2676.71,high:2687.24,tone:'upper'},
      {label:'C',index:19,price:2631.45,low:2631.45,high:2643.40,tone:'lower'}
    ];
    const spec=histSeries('ETH',end,end-goal+25,{levels,highlight:end-goal+24,swings});
    return `<div data-jh-stage="${i}" ${phase===i?'':'hidden'}>${jhChart(spec)}<p class="jh-hint">${notes[i]}</p></div>`;
  }).join('');
  const ag=histTotal(marketData.ETH.slice(goal-6,goal-2));
  return `<div class="jh-walk"><div class="spread"><b>ETH/USDT · 2024-09-23</b><small>示例回看 · 按 UTC 开始时刻</small></div>
    <div class="row">${['03 时 · 上探','13 时 · 回撤','16 时 · 冲高','18 时 · 再试'].map((v,i)=>jhSwitch(v,'phase',i,i===phase)).join('')}</div>
    ${body}<small>蓝虚线连接候选拐点，橙色带为 B 区，青色带从 C 出现时开始。标注用于示范，拐点仍待后续确认。</small>${k===8?`<p>截至 19:00，最新完整 4H 为 12:00～16:00 UTC　开 ${hm(ag[0])}　高 ${hm(ag[1])}　低 ${hm(ag[2])}　收 ${hm(ag[3])}</p>`:''}</div>`;
}

function jhDraw(o,r){
  const rows=o.rows,sz=rows.length,lo=histMin(rows),hi=histMax(rows),span=hi-lo||1;
  const x=i=>(i+.5)*100/sz,y=p=>7+86*(hi-p)/span;
  const zones=jhZones(rows,r.pts);
  const pts=r.pts.map((i,k)=>i===null?'':x(i)+','+y(rows[i][k===1?1:2])).filter(Boolean);
  return `<div class="jh-plot" aria-label="价格图，单位 USDT">
    <div class="jh-graph">
    ${zones.map((z,k)=>!k||!z?'':`<div class="jh-band jh-band${k}" style="top:${y(z[1])}%;height:${Math.max(.4,y(z[0])-y(z[1]))}%;left:${x(r.pts[k])}%"></div>`).join('')}
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${pts.length>1?`<polyline vector-effect="non-scaling-stroke" stroke="#1b578b" points="${pts.join(' ')}" fill="none" stroke-width="2" stroke-dasharray="4 3"/>`:''}</svg>
    ${rows.map(([a,h,l,c],i)=>{
      const role=r.pts.indexOf(i),isPoint=role>=0;
      const desc='第 '+(i+1)+' 根，'+hTime(o.index-20+i)+' UTC，开 '+hm(a)+'，高 '+hm(h)+'，低 '+hm(l)+'，收 '+hm(c);
      return `<button type="button" data-cmd="jh-bar" data-x="${i}" class="jh-bar ${c>=a?'up':'down'} ${i>=21?'added':''}" title="${desc}" aria-label="${desc}" ${i>=21||r.at?'disabled':''}>
        <i style="top:${y(h)}%;height:${y(l)-y(h)}%"></i><b style="top:${y(Math.max(a,c))}%;height:${Math.max(.45,Math.abs(y(a)-y(c)))}%"></b>
        ${isPoint?`<strong class="${role===1?'above':''}" style="top:${y(rows[i][role===1?1:2])}%">${'ABC'[role]}</strong>`:''}
        ${i%4===0&&i<sz-2||i===sz-1?`<span>${i+1}</span>`:''}</button>`
    }).join('')}
    </div><div class="jh-scale">${[hi,(hi+lo)/2,lo].map(v=>`<small style="top:${y(v)}%">${hm(v)}</small>`).join('')}</div></div>
    <p class="jh-small">横轴为柱号 · 绿实心收高或持平 / 红空心收低　${r.shown?'浅绿底为新揭晓':''}</p>
    <div class="row">${zones.map((z,k)=>z?`<b>${'ABC'[k]}　${k?hm(z[0])+'～'+hm(z[1]):hm(z[0])}</b>`:'').join('')}</div>
    <details><summary>逐根核对开高低收 · UTC</summary>${studyTable('USDT',['柱号','开始 UTC','开','高','低','收'],rows.map((row,i)=>[i+1,hTime(o.index-20+i),...row.slice(0,4).map(n=>hm(n))]),sz-1)}</details>`;
}
function jhMark(o,r){
  const abc=jhABC(o.rows),kind=jhKind(o.rows,abc[1]),last=o.rows[20];
  return `<div class="jh-hint"><b>核对结构 · 只用前 21 根</b>
    <p>${abc.map((i,k)=>jhFacts(o.rows[i],k)+'（第 '+(i+1)+' 根'+(r.pts[k]===i?' ✓':'，你选了 '+(1+r.pts[k]))+'）').join('　')}</p>
    参考分类　${jhKinds[kind]}　·　你的分类　${jhKinds[r.kind]}<br>
    第 21 根最高 ${hm(last[1])}，收盘 ${hm(last[3])}。分别与 B 的最高价比较。${r.pts[1]!==abc[1]?'你选了不同的 B，请先复查取点区间。':''}</div>`;
}
function jhBlind(j){
  const id=j.blind,r=j.records[id]||jhBlank(),o=jhSlice(id,r.shown),{rows,index,asset}=o;
  const pick=(title,opts,action)=>`<div><h3>${title}</h3><div class="row">${opts.map((t,i)=>jhSwitch(t,action,i,i===r[action])).join('')}</div></div>`;
  const frozen=!!r.at,final=r.shown===4;
  const form=frozen?'':`${pick('第 21 根与 B 的关系',jhKinds,'kind')}
      ${pick('后面第 4 根收盘与第 21 根相比',jhCalls,'call')}
      ${jhText('basis','判断依据',r.basis,'两条带柱号、时间或价格的事实。')}
      ${jhText('cancel','反例或失效条件',r.cancel,'何时撤销原判？如果只看到上影呢？')}
      ${jhText('plan','模拟方案',r.plan,'触发、风险上限、退出，或说明等待理由与期限。')}
      ${jhBtn('锁定原判并核对结构','lock','',true)}<small>提交后保留原判，只能补记。标注与分类自动核对，书面推演可在提交后复制给教练。</small>`;
  const review=frozen?`<h3>原判 · ${esc(r.at)}</h3><p class="jh-raw">${esc(jhSummary(id,r))}</p>
    ${jhMark(o,r)}
    ${r.steps.slice(0,r.shown).map((v,i)=>`<p><b>${hTime(index+2+i)} UTC</b>　收 ${hm(rows[21+i][3])}</p>${i===r.shown-1?jhText('step','第 '+(i+1)+' 小时的补充',v,'这根新证据改变了什么？'):`<div class="jh-raw">${esc(v)||'未补充'}</div>`}`).join('')}
    ${final?jhResult(o,r):jhBtn('揭晓下一小时　'+r.shown+' / 4','next','',true)}
    ${jhBtn('复制给教练','copy')}`:'';
  return `<div class="jh-panel jh-stack"><div class="spread"><label>历史题　<select data-jh="blind">${jhCases.map(([a,t],i)=>`<option value="${i}" ${i===id?'selected':''}>${pad(i+1)}　${a} · ${hTime(t+1).slice(0,10)} ${j.records[i]?.at?j.records[i].shown+'/4':''}</option>`).join('')}</select></label><small>币安现货 · 1H · 回顾选题，不估计频率</small></div>
    <div class="jh-desk"><div class="jh-stack"><h2>${asset}/USDT　·　${hm(rows[20][3])}</h2><small>观察截止 ${hTime(index+1)} UTC　·　已揭晓 ${r.shown} / 4 小时${r.shown?'　最新收盘 '+hm(rows.at(-1)[3]):''}</small>
    <p>课堂标注规则　A 取第 1～7 根最低，B 取第 8～14 根最高，C 取第 15～20 根最低。并列取最早。B、C 用实体边缘到影线端表示区域。</p>
    ${frozen?'':`<div class="row">${['A 低','B 高','C 低'].map((t,k)=>jhSwitch(t,'point',k,k===jhPoint)).join('')}<small>选点后点击对应 K 线</small></div>`}
    ${jhDraw(o,r)}
    ${frozen?'':`<div class="jh-fields">${r.pts.map((p,k)=>`<label>${'ABC'[k]} 柱号<select data-jh="point${k}"><option value="">待标记</option>${rows.slice(0,21).map((a,i)=>`<option value="${i}" ${i===p?'selected':''}>${i+1} · ${hm(a[k===1?1:2])}</option>`).join('')}</select></label>`).join('')}</div>`}
    </div><div class="jh-stack" id="jh-entry">${frozen?review:form}</div></div></div>`;
}
function jhResult(o,r){
  const a=o.rows[20][3],b=o.rows[24][3],ref=o.rows[jhABC(o.rows)[1]][1],above=o.rows.slice(21).findIndex(row=>row[3]>ref);
  return `<div class="jh-hint"><b>第 4 小时 · ${hm(b)} USDT</b><p>相对 ${hm(a)} 变化 ${hPct(b/a-1)}，${r.call===2?'原判保留，不计方向':r.call===Number(b<=a)?'方向符合原判':'方向不符合原判'}。${above<0?'四根都没有收过 B。':'第 '+(above+1)+' 小时首次收过 B。'}期末${b>ref?'仍在':'不在'} B 上方。</p>收过 B 与高于观察收盘是两个问题。复查是否按原计划等待或退出，同柱先后不明时保留两种解释。</div>
  ${jhText('review','复盘与订正',r.review,'哪一根最早改变判断？执行有没有偏离计划？文字交给教练批改。')}${jhBtn('换一题','another')}`;
}
