const percentLabel=ratio=>ratio===null?'—':hm(ratio*100,1)+'%';
function rateContrast(a,b){
  if(!a.n||!b.n)return '样本不足';
  const delta=(a.p-b.p)*100;
  return (delta>0?'+':'')+hm(delta,2)+' 个百分点';
}
function compareInterpretation(data,info){
  const diffs=data.map(([a,b])=>(a.n&&b.n)?a.p-b.p:null);
  const [h1,h2,all]=diffs;
  if(all===null)return '至少有一组没有可观察的记录，比例差无法计算。';
  const direction=all>0?'高于':all<0?'低于':'等于';
  const trend=h1===null||h2===null?'其中一个半年缺少可比样本。':
    h1*h2<0?'两个半年的差值符号相反。只报告全年合计会掩盖这次变化。':
    h1*h2===0?'至少有一个半年两组比例相同。':'两个半年的差值符号相同。还要检查换观察期限或减少相邻样本后是否稳定。';
  return '按全年合计，“'+info.buckets[0]+'”组的符合比例'+direction+'另一组，两组相差 '+hm(Math.abs(all)*100,2)+' 个百分点。'+trend;
}
function populationFigure(info,groups){
  return `<div class="rate-plot">${groups.map((g,j)=>`<div class="rate-line">
    <div class="spread"><strong>${info.buckets[j]}</strong>
      <span>${hm(g.yes,0)} / ${hm(g.n,0)}　<b>${percentLabel(g.p)}</b></span></div>
    <div class="rate-track" aria-hidden="true"><div style="width:${100*(g.p||0)}%"></div></div>
    </div>`).join('')}</div>`;
}
function populationTable(data,info){
  const body=data.map(([a,b],i)=>`<tr>
    <th scope="row">${['上半年','下半年','全年'][i]}</th>
    ${[a,b].map(g=>`<td><b>${percentLabel(g.p)}</b><span>${g.yes} / ${g.n}</span></td>`).join('')}
    <td>${rateContrast(a,b)}</td></tr>`).join('');
  return `<div class="study-grid"><div class="table-scroll" tabindex="0" role="region" aria-label="分期符合次数">
    <table><thead><tr><th>时段</th><th>第一组</th><th>第二组</th><th>第一组减第二组</th></tr></thead>
    <tbody>${body}</tbody></table></div></div>
    <p class="tiny">每格为符合次数除以本组全部合格时点。比例差用原始计数计算。全年合并两期次数后计算，未直接平均百分比。</p>`;
}
function outcomeTable(groups,info,asset,horizon){
  return studyTable(asset+'/USDT · 后续 '+horizon+' 小时，按收盘到收盘计算',['组别','检验符合','收盘上涨','变化中位数'],groups.map((g,k)=>[
    k?'第二组':'第一组',percentLabel(g.p),g.n?percentLabel(g.up/g.n)+'（'+g.up+'/'+g.n+'）':'—',g.n?hPct(g.median,3):'—'
  ]));
}
function sampleSelection(thin){
  return thin?'每半年从第一个合格时点开始，每纳入一条，就跳过其后 23 个小时。两组共用同一条时间轴。':'纳入这个半年内的所有合格时点。同一波动可能连续贡献多个样本。';
}
function comparisonControls(){
  const {theme:id,symbol,horizon,thin}=s.field;
  const choose=(values,active,cmd,label)=>values.map(x=>`<button type="button" data-cmd="${cmd}" data-x="${x}" aria-pressed="${x===active}">${label(x)}</button>`).join('');
  return `<div class="compare-controls">
    <div role="group" aria-label="观察资产"><span>${id==='markets'?'条件资产':'观察资产'}</span>${choose(['BTC','ETH'],symbol,'field-symbol',x=>x+'/USDT')}</div>
    <div role="group" aria-label="后续窗口"><span>检验期限</span>${choose([1,4,12],horizon,'field-horizon',x=>x+' 小时')}</div>
    <div><button type="button" class="thin-button" data-cmd="field-thin" data-x="" aria-pressed="${thin}">${thin?icon('check'):''}半年内至少间隔 24 小时</button></div></div>`;
}
function comparisonNotes(prompt){
  const id=s.field.theme;
  return `<div class="study-note"><div class="spread"><h3>对照笔记</h3>${button(icon('copy')+'引用当前数据','field-cite','','link')}</div><label class="field">${esc(prompt)}
    <textarea data-field-note rows="4" maxlength="10000" placeholder="同一主题共用一份笔记。点引用可附上当前条件与分母，再写你的解释和反例。">${esc(s.field.comparisons[id]||'')}</textarea></label></div>`;
}
function citeComparison(){
  const f=s.field,{theme:id,symbol,horizon,thin,mode}=f,d=studyThemes[id];
  const groups=studyCounts(id,symbol,horizon,thin)[2];
  const label=mode==='seminar'?seminarSummary(stratifiedStudy(id,symbol,horizon,thin,groups)):
    '2024 年 Binance 现货，'+(id==='markets'?symbol+' 上涨后观察 '+otherCoin(symbol):symbol+'/USDT')+'，后续 '+horizon+' 小时，'+(thin?'每半年内至少间隔 24 小时':'全部合格时点')+'。'+d.question+' '+
    groups.map((g,k)=>d.buckets[k]+' '+g.yes+' / '+g.n+'（'+percentLabel(g.p)+'）').join('，')+'。两组相差 '+rateContrast(...groups)+'。';
  const input=document.querySelector('[data-field-note]');
  const text=(input.value.trim()?input.value+'\n\n':'')+label+'\n';
  if(text.length>input.maxLength)return flash('笔记剩余字数不足，请先导出或缩短笔记。');
  input.value=text;fieldInput(input);input.focus();input.setSelectionRange(text.length,text.length);
  input.scrollTop=input.scrollHeight;
}
// Enrollment is decided once. Shorter horizons reuse the starts with a full 12H follow-up.
const followHours=[1,4,12];
function sameStarts(id,symbol,thin,source=studyCounts(id,symbol,12,thin)[2]){
  const matched=source.map(g=>g.events.filter(e=>e.i+12<(e.i<studyMid?studyMid:marketData[symbol].length)).map(e=>{
    const o=studyObservation(id,symbol,e.i);
    return {o,results:followHours.map(h=>studyResult(o,h))};
  }));
  const table=followHours.map((h,j)=>matched.map(group=>{
    const n=group.length,yes=group.filter(x=>x.results[j].pass).length;
    return {yes,n,p:n?yes/n:null};
  }));
  const changed=matched.map(group=>group.filter(x=>x.results[0].pass!==x.results[2].pass).length);
  return {matched,table,changed};
}
function horizonPanel(id,symbol,thin,source){
  const {matched,table,changed}=sameStarts(id,symbol,thin,source);
  const before=source[0].n+source[1].n,after=matched[0].length+matched[1].length;
  const line=id==='risk'?'本题只要触及一次就算发生，延长期限时已发生的次数不可能减少。':
    id==='volatility'?'每个期限都用从起点至该期限的平均相对波幅，基准仍为起点之前的均值。':
      '这里分别核对第 1、4、12 个小时的收盘。早先符合，后面仍可能不符合，反之亦然。';
  const rows=table.map(([a,b],j)=>[followHours[j]+' 小时',...[a,b].map(g=>g.yes+' / '+g.n+'　'+percentLabel(g.p)),rateContrast(a,b)]);
  return `<details class="same-starts"><summary>固定同一批时点，比较 1、4 和 12 小时</summary>
      <p>直接切换上方期限，临近半年末的记录有时会因剩余时间不足而退出。这里一次选定能完整观察 12 小时的时点，保持币种、两组定义和取样间隔不变。当前表上方的 ${before} 个时点中保留 ${after} 个。</p>
      ${studyTable('每行沿用同一批时点',['期限','第一组符合','第二组符合','第一组减第二组'],rows)}
      <p>对每个起点分别核对，第一组有 ${changed[0]} 次、第二组有 ${changed[1]} 次在 1 小时和 12 小时的判断不同。${line}</p>
      <p class="tiny">这些是同一批事件的多次测量，不能把三行相加当作三批独立样本。</p>
      ${button(icon('download')+'导出同起点明细','field-paired')}
    </details>`;
}
function sameStartsCSV(id,symbol,thin){
  const info=studyThemes[id],{matched}=sameStarts(id,symbol,thin);
  const rows=[['主题','条件资产','检验资产','半年内样本间隔下限H','观察时刻UTC','分组','检验问题','阈值','阈值与检验值单位',
    ...followHours.flatMap(h=>[h+'H期末UTC',h+'H检验值',h+'H符合',h+'H期末收盘'])]];
  for(const {o,results} of matched.flat().sort((a,b)=>a.o.i-b.o.i)){
    rows.push([id,symbol,results[0].asset,thin?24:1,hTime(o.i+1),info.buckets[o.group],info.question,o.ref,id==='volatility'?'比率（小数）':'USDT',
      ...results.flatMap((r,j)=>[hTime(o.i+1+followHours[j]),r.metric,+r.pass,r.final])]);
  }
  return rowsToCSV(rows);
}
function rowsToCSV(rows){
  return '\ufeff'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}
function comparisonPanel(){
  const {theme:id,symbol,horizon,thin}=s.field,info=studyThemes[id],asset=id==='markets'?otherCoin(symbol):symbol;
  const data=studyCounts(id,symbol,horizon,thin),groups=data[2],n=groups.reduce((a,g)=>a+g.n,0);
  const changeTarget=['structure','trend','momentum','flow','markets'].includes(id);
  const question=`<div class="compare-question"><span class="mini-label">2024 年　·　Binance 现货　·　UTC</span>
    <h2>${horizon} 小时后，${info.question}</h2>
    <p>${studyDescription(id,symbol)}</p></div>`;
  const controls=comparisonControls();
  const result=`<div class="sample-result" role="status">
      <div class="spread"><h3>两组符合比例</h3><small>${hm(n,0)} 个时点　·　${thin?'按间隔取样':'全部合格时点'}</small></div>
      ${populationFigure(info,groups)}
      <p>${compareInterpretation(data,info)}</p></div>
      ${hasSeminar(id)?'<div class="seminar-jump">'+button('进入研讨课　'+seminars[id].short+icon('arrow'),'field-seminar',id,'jump')+'</div>':''}
      <h3>把上下半年分开</h3>${populationTable(data,info)}
      ${horizonPanel(id,symbol,thin,groups)}
      <h3>${changeTarget?'上涨的比例与幅度':'换一个问题，期末价格涨了吗？'}</h3>
      ${outcomeTable(groups,info,asset,horizon)}
      <p class="tiny">${changeTarget?'本题以期末收盘高于起点为符合条件，因此两列的比例相同。':'符合原问题的条件，与期末相对起点上涨分别计算。'}变化中位数按每个事件的首尾收盘变化率排序后取中位值。没有模拟成交、费用或持仓。</p>
      <h3>如何解释差异</h3><p>${info.analysis}</p><p>${info.limitation}</p>
      <details><summary>抽样方法、单位和复核文件</summary>
        <p>先使用统一的 25 小时预备期，从 1 月 2 日 01:00 开始的小时柱起，逐小时检查是否入选。分界为 7 月 1 日 00:00 UTC。按柱的起始时刻分期，要求观察柱与其后 ${horizon} 根全部在同一半年内。下半年可用上半年已经结束的柱作为过去信息。到 2025 年 1 月 1 日整结束的最后一根归下半年。</p>
        <p>${sampleSelection(thin)} 价格用 USDT，数量用对应基础资产。相邻事件可能有关联，减少重叠也不保证统计独立。两期都属于同一份已知历史，不能当作此后的独立前向记录。</p>
        <p>全年为两期合并。本课案例是专门选取的片段，部分也包含在这些样本中。改变窗口、参数或品种是探索。请保留不支持原假设的对照，另用尚未查看的时期验证。</p>
        <p><a href="${references.archive[1]}" target="_blank" rel="noreferrer">Binance 公共现货归档 ↗</a>　下载逐条表可查观察时刻、分组值、检验阈值、结果值与首尾变化。</p>
      </details>
      ${comparisonNotes(info.rubric)}
      <div class="row">${button(icon('download')+'导出逐条 CSV','field-export','','primary')}${button('回到研判','field-variant',s.field.variant,'link')}</div>`;
  return question+controls+result;
}
function comparisonCSV(id,symbol,horizon,thin,layered=false){
  const info=studyThemes[id],data=studyCounts(id,symbol,horizon,thin),rows=[[
    '主题','条件资产','检验资产','半年内样本间隔下限H','归属','观察柱开始UTC','观察时刻UTC','期末UTC','后续小时',
    '分组','计算项','数值','单位','条件资产观察收盘','检验资产起点收盘','问题','比较关系','阈值','检验值','阈值及检验值单位','符合','检验资产期末收盘','检验资产变化率百分数'
  ]];
  const breakdown=layered&&hasSeminar(id)?stratifiedStudy(id,symbol,horizon,thin,data[2]):null;
  if(breakdown)rows[0].push('分层依据','分层分母价格','分层分子价格','分层变化百分数','所在层','层内本组记录数','层内本组符合数','合并层记录数','全样本数','共同权重小数');
  const events=data[2].flatMap(g=>g.events).sort((a,b)=>a.i-b.i);
  for(const e of events){
    const o=studyObservation(id,symbol,e.i),i=e.i;
    rows.push([id,symbol,e.asset,thin?24:1,i<studyMid?'上半年':'下半年',hTime(i),hTime(i+1),hTime(i+horizon+1),horizon,
      info.buckets[o.group],info.target,o.value,info.unit,marketData[symbol][i][3],marketData[e.asset][i][3],
      info.question,id==='risk'?'小于等于':id==='pattern'?'小于':'大于',o.ref,e.metric,id==='volatility'?'比率（小数）':'USDT',Number(e.pass),e.final,e.change*100]);
    if(breakdown){
      const z=stratumOf(id,symbol,e.i),row=breakdown.layers[z.layer],g=row.groups[o.group];
      rows.at(-1).push(breakdown.config.name,z.base,z.value,z.percent,row.label,g.n,g.yes,row.total,breakdown.n,row.weight);
    }
  }
  return rowsToCSV(rows);
}
function exportComparison(){
  const {theme:id,symbol,horizon,thin}=s.field;
  const layered=s.field.mode==='seminar';
  download('csv',comparisonCSV(id,symbol,horizon,thin,layered),(layered?'分层研讨-':'研判样本-')+id+'-'+symbol+'-'+horizon+'H-'+(thin?'间隔24H':'全部'));
}
