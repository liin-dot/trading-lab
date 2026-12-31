// Study events and independently readable, escaped text of the noncommercial archive.
function jhStats(j,events=jhCompute(j)){
  return [1,2,0].map(half=>[0,1].map(group=>{
    const {up,n}=jhCounts(events,half,group);
    return {yes:up,n,p:n?up/n:null};
  }));
}
function jhProtocol(j){
  return (j.thin?(j.test===0?'先按盘中越过旧高的时间保留事件，再要求收盘突破。即使冲高收回，也会占用 24 小时间隔。':'每半年从首个合格事件开始，两组合并按时间保留，距上个保留时点至少 24 小时。'):'保留全部合格时点。相邻时点的价格路径可能重叠。')+
    ' 统一预留年初 25 小时作背景，三根再试需要 26 小时。7 月 1 日 UTC 重新计间隔。回看可用上半年数据，观察、确认和期末必须落在同一半年。换期限后重新选样。';
}
function jhStatText(j){
  const groups=jhStats(j);
  const describe=(g,k)=>jhStudyDefs[j.test][1+k]+' '+g.yes+'/'+g.n+'（'+percentLabel(g.p)+'）';
  return [jhTests[j.test]+' · '+j.asset+'/USDT · 2024 币安现货 · 后续 '+j.horizon+' 小时 · '+(j.thin?'间隔 24 小时':'全样本'),
    jhStudyDefs[j.test][0],jhProtocol(j),'统计期末高于确认收盘的次数 / 各组时点数',
    ...groups.map((pair,h)=>['上半年','下半年','全年'][h]+'　'+pair.map(describe).join('　')+'　差值 '+rateContrast(...pair)),
    '分析　'+(j.memos[jhMemoKey(j)]||'未填')].join('\n');
}
function jhSample(j){
  const d=j.test,def=jhStudyDefs[d],events=jhCompute(j),stats=jhStats(j,events),info={buckets:def.slice(1)};
  const list=(name,action,options,key)=>`<div class="row"><b>${name}</b>${options.map(([x,t])=>jhSwitch(t,action,x,key===x)).join('')}</div>`;
  const small=stats.slice(0,2).some(row=>row.some(g=>g.n<20));
  return `<div class="jh-split">
    <div class="jh-index jh-study-index"><strong>检验条件</strong><nav aria-label="实验列表">${jhTests.map((v,i)=>jhSwitch(pad(i+1)+'　'+v,'test',i,i===d)).join('')}</nav>
    <p class="tiny">前 3 项和第 6 项以滚动 24 小时最高价为界。第 4、5 项按区段取拐点。同一时刻可能满足不同条件。</p></div>
    <div class="jh-stack"><section class="jh-panel jh-stack">
      <small>2024 年 · 币安现货 1H · 本项目的简化检验</small><h2>${jhTests[d]}</h2><p>${esc(def[0])}</p>
      ${list('市场','asset',[['ETH','ETH/USDT'],['BTC','BTC/USDT']],j.asset)}
      ${list('期限','horizon',[1,4,12].map(h=>[h,h+' 小时']),j.horizon)}
      ${list('取样','thin',[[1,'间隔 24 小时'],[0,'全部时点']],+j.thin)}
      <p class="jh-small">${jhProtocol(j)}</p></section>
    <section class="jh-panel jh-stack"><h3>确认后 ${j.horizon} 小时，收盘有多少次更高？</h3>
      ${populationFigure(info,stats[2])}${populationTable(stats,info)}
      <div class="jh-hint">${compareInterpretation(stats,info)}${small?'至少一个分组的半年样本少于 20 个，要特别注意单次观察对比例的影响。':''}</div>
      <p>只看确认收盘和期末收盘的相对位置，持平计入分母。没有模拟成交、止损或费用，无法据此估算策略胜率或收益。以上条件也没有覆盖完整的主观判断。</p>
      <details><summary>逐行抽查 · 按时间列出前 10 个事件</summary>
      ${studyTable('时间均为 UTC · 价格为 USDT',['确认时刻','参考高','分组','确认收盘','期末收盘','上涨'],events.slice(0,10).map(e=>[hTime(e.base+1),hm(e.ref),def[1+e.group],hm(e.start),hm(e.finish),e.up?'是':'否']))}
      </details><div class="row">${jhBtn('导出 '+events.length+' 行 CSV','csv')}${jhBtn('对照原资料','card',['true-false-breakout','true-false-breakout','key-level-reading','n-structure','pullback-continuation','entry-model-taxonomy'][d])}</div>
      ${jhText('memo','本组参数的检验笔记',j.memos[jhMemoKey(j)],'换时段后差值如何变化？目前还排除不了哪种解释？')}
      <div class="row">${jhBtn('复制给教练','copy')}${jhBtn('去结构盲练','mode','blind')}</div>
    </section></div></div>`;
}

function jhMatches(query){
  const term=query.trim().toLowerCase().replace(/\s+/gu,'');
  return ['overview','cheatsheet','glossary','capability-index',...Object.keys(jhSource.docs).filter(id=>jhSource.docs[id].file.startsWith('capabilities/')),'LICENSE']
    .filter(id=>!term||(id+jhSource.docs[id].title+jhSource.docs[id].body).toLowerCase().replace(/\s+/gu,'').includes(term))
    .sort((a,b)=>Number(jhSource.docs[b].title.toLowerCase().includes(term))-Number(jhSource.docs[a].title.toLowerCase().includes(term)));
}
function jhSearchList(card){
  const list=jhMatches(jhFind);
  return `<small role="status">${list.length} 篇匹配 · 资料原文可离线查阅</small><nav aria-label="资料列表">${list.map(id=>jhSwitch(esc(jhSource.docs[id].title),'card',id,id===card)).join('')||'<p>没有找到。可以改用“进攻位”或“回踩”。</p>'}</nav>`;
}
// Never interpret upstream HTML, URLs, or embedded instructions as application code.
function jhParagraph(body){
  const inline=t=>esc(t).replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/\x60([^\x60\n]+)\x60/g,'<code>$1</code>');
  return body.split(/\n{2,}/).map(part=>{
    const lines=part.trim().split('\n').filter(l=>l.trim()&&!/^<!-- BRAND/.test(l)&&l!=='---');
    if(!lines.length)return '';
    if(lines.every(l=>l.startsWith('|'))&&lines.length>1){
      const rows=lines.filter(l=>!/^\|[-:| ]+$/.test(l)).map(t=>t.slice(1,-1).split('|').map(inline));
      return studyTable('资料原表',rows[0],rows.slice(1));
    }
    const txt=lines.join('\n');
    if(/^#{1,4} /.test(txt))return '<h3>'+inline(txt.replace(/^#+ /,''))+'</h3>';
    if(txt.startsWith('>'))return '<blockquote>'+inline(txt.replace(/^> ?/gm,''))+'</blockquote>';
    return '<p>'+inline(txt)+'</p>';
  }).join('');
}
function jhDocs(j){
  const doc=jhSource.docs[j.card],isCard=doc.file.startsWith('capabilities/'),license=j.card==='LICENSE';
  const sections=doc.body.split(/(?=^## )/m);
  const related=(cnRefs.includes(j.card)?cnLink('条件论 · 四类条件',0):'')+jhLessons.map((l,i)=>l.refs.includes(j.card)?jhBtn('第 '+(i+1)+' 章 · '+l.title,'lesson',i):'').join('');
  return `<div class="jh-split"><div class="jh-docs-index">
    <label>知识库 · 52 篇专题及附录<input type="search" data-jh="find" maxlength="60" placeholder="查标题或正文，例如二推不破" value="${esc(jhFind)}"></label>
    <div id="jh-files">${jhSearchList(j.card)}</div></div>
    <article class="jh-panel" id="jh-article">
    <small>交易员江河　·　Trader_TX 整理　·　非官方资料</small><h2>${esc(doc.title)}</h2>
    ${license?'':`<div class="jh-hint">${isCard?'R 段收录整理者转写的发言。I 是方法解读，A1 / A2 是示例和应用场景，E 是步骤，B 是适用边界。':'本页保留整理者的表述。'} 资料涉及的实盘案例和参数仅供辨析。章节中的选点、取样和模拟条件由本课另行定义。</div>`}
    <div class="row">${related||jhBtn('回到课程','mode','lesson')}</div>
    <div class="jh-source">${license?'<p>'+esc(doc.body)+'</p>':sections.map((part,i)=>{
      if(!i)return jhParagraph(part.split('\n').filter(l=>!l.startsWith('# ')&&!l.startsWith('> **出处')&&!l.startsWith('> 原作')&&!l.startsWith('> 免费原版')).join('\n'));
      const [heading,...rest]=part.split('\n');
      return `<details ${i===1&&isCard?'open':''}><summary>${esc(heading.slice(3))}</summary>${jhParagraph(rest.join('\n'))}</details>`;
    }).join('')}</div>
    ${license?'':`<details><summary>查看完整 Markdown 原文</summary><pre>${esc(doc.body)}</pre></details>`}
    <p class="tiny">${esc(doc.file)}　·　原文按固定版本保存，页面调整了排版。</p>
    </article></div>`;
}
