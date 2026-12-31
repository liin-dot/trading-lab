function bookText(b=s.book){return fields.map(([t],i)=>t+'\n'+(b[i]||'（待写）')).join('\n\n')}
function book(){
  return `<div class="pagehead spread"><div><span class="eyebrow ink">个人规则　/　现货模拟</span><h1>我的交易手册</h1></div><div class="row">${dictionaryButton()}${backToLesson()}</div></div>
    <div class="grid book"><section class="sheet"><h2>工作草稿</h2><p>每条写成别人也能核对的条件。冻结会另存一份带时间的快照，之后修改不影响旧版。</p>
    ${fields.map(([t,h],i)=>field('book',i,pad(i+1)+'　'+t,h,3)).join('')}
    <div class="row">${button('冻结为 v'+(s.history.length+1),'freeze','','primary')}${button('复制草稿','copybook')}</div></section>
    <section class="sheet"><h2>版本记录</h2>
    ${s.history.length?s.history.map((b,i)=>`<details><summary>v${i+1} · ${esc(b.at)}</summary><div class="frozen">${esc(bookText(b))}</div>${button('复制此版本','copyver',i)}</details>`).reverse().join(''):'<p>完成八项规则后冻结 v1，前向模拟时按版本复核。此处尚无快照。</p>'}
    <div class="example"><h4>用反例检验</h4><p>价格刚好碰到边界算不算？这一小时还没收完呢？下一次有空看图已经过期怎么办？两个读者若给出不同处理，先补齐规则。</p></div>
    <h3>需要参考时</h3><div class="row">${button('第 6 阶段 · 模型','week',5)}${button('第 7 阶段 · 风控','week',6)}${cnLink('条件论 · 写我的规则',3)}</div>
    <p class="tiny">范例只作练习，未验证盈利能力。请勿填入任何账号、密钥或个人资金信息。</p></section></div>`
}
function selectDraft(k,t,options,def){
  return `<label class="field">${t}<select data-bind="draft" data-id="${k}">${options.map(o=>`<option ${o===(s.draft[k]||def)?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`
}
function log(){
  const d=s.draft;
  return `<div class="pagehead spread"><div><span class="eyebrow ink">事前锁定　/　事后补记</span><h1>观察日志</h1></div><div class="row">${dictionaryButton()}${backToLesson()}</div></div>
  <div class="grid book"><section class="sheet"><h2>新建观察</h2><p>按自己的节奏记录。只写当时能看到的信息，未触发也值得记录。时间按设备的 UTC 标记。</p>
    <div class="pair">${selectDraft('week','学习阶段',Array.from({length:12},(_,i)=>String(i+1)),String(s.week+1))}${selectDraft('mode','记录类型',['前向模拟','历史回放','课堂练习'],s.week>=8?'前向模拟':'课堂练习')}</div>
    ${selectDraft('version','手册版本',['草稿',...s.history.map((b,i)=>'v'+(i+1))],s.history.length?'v'+s.history.length:'草稿')}
    ${field('draft','chart','对象与数据截止点','品种、现货来源、UTC 时间及三个周期各自最后收完的柱。',2)}
    ${field('draft','evidence','当时的证据','日线背景…\n4H 区域与依据…\n1H 触发与反证…',4)}
    ${selectDraft('choice','当前动作',['等待','主动放弃','错过','纸面参与','继续跟踪','结束模拟'],'等待')}
    ${field('draft','plan','触发、撤销、到期及风险','如何行动？若参与，附模拟数量、1R 金额、成本、保护和退出。等待时写什么会让你改判。',4)}
    ${button('锁定并记入日志','record','','primary')}
    <p class="tiny">锁定后无法在页面内改写事前文字。若有笔误，在事后栏订正。不接入账户或行情。</p></section>
    <section class="sheet"><h2>已存记录 · ${s.log.length}</h2>
    ${s.log.length?'':'<p>锁定第一份观察后，在这里补记结果。用守规、偏离或证据不足评价执行，再记录净结果。尚未结束就留空。</p>'}
    ${s.log.map((e,i)=>`<details ${i===s.log.length-1?'open':''}><summary>${esc(e.at)} · ${esc(e.choice)}</summary>
      <p class="tiny">第 ${esc(e.week)} 阶段　${esc(e.mode)}　${esc(e.version)}</p>
      <div class="frozen">${esc(e.chart+'\n'+e.evidence+'\n'+e.plan)}</div>
      ${field('after',i,'结果与执行复核','实际时间与发生的事…\n是否守规及证据…\n纸面成交净 R 或未参与原因…\n下次改进…',5,e.after)}
      ${button('复制本条','copylog',i)}</details>`).reverse().join('')}
    </section></div>`
}
function caseText(i){
  const d=s.drills[i];if(!d)return '';
  return `片段 ${labels[i]} · ${sets[i][2]}\n`+[...d.past,d].map((x,j)=>`第 ${j+1} 次 · ${x.at||'草稿'} · ${x.action}\n事前　${x.before}\n事后　${x.after||'待复核'}`).join('\n');
}
function lessonText(i){
  return `第 ${i+1} 课　${lessons[i][0]}　${s.done[i]?'已交':'草稿'}\n要求　${lessons[i][5]}\n回答　${s.notes[i]||'未填'}\n自测　${lessons[i][7][s.quiz[i]]||'未答'}\n`;
}
function logText(e){return `第 ${e.week} 阶段　${e.at}　${e.mode}　${e.version}　${e.choice}\n${e.chart}\n${e.evidence}\n${e.plan}\n事后　${e.after||'待复核'}`}
function weekText(i){
  return `第 ${i+1} 阶段 · ${[...stages,...forward][i][0]}　${s.gates[i]?'已自评':'进行中'}\n${i<8?[0,1,2].map(j=>lessonText(i*3+j)).join('\n'):''}\n阶段验收　${s.reviews[i]||'未填写'}\n${s.log.filter(e=>e.week==i+1).map(logText).join('\n\n')}`;
}
function report(){
  const plan=s.library.plan.map((id,i)=>(i+1)+'. '+catalog[id].title+' · '+progressLabels[lessonStatus(id)]).join('\n');
  const learned=allIds.filter(id=>!catalog[id].original&&lessonStatus(id)>0).map(id=>topicText(catalog[id]));
  return `# 看盘练习室 · 交易技术学习记录\n\n导出于 ${utc()}。只做纸面模拟。\n\n${primerReport()}${basicReport()}${workshopReport()}${fieldReport()}${jhReport()}## 我的清单\n\n${plan||'未添加'}\n\n## 技术专题\n\n${learned.join('\n\n')||'暂无独立专题记录'}\n\n已收录于系统课的作业在以下阶段列出。\n\n`+[...stages,...forward].map((_,i)=>'## '+weekText(i)).join('\n\n')+
  '\n\n## 模拟读图\n\n'+[...labels].map((_,i)=>caseText(i)).filter(Boolean).join('\n\n')+
  '\n\n## 手册草稿\n\n'+bookText()+'\n\n'+s.history.map((b,i)=>'## v'+(i+1)+' · '+b.at+'\n\n'+bookText(b)).join('\n\n')
}
function topicText(item){
  const {id,key:i,original,title,category,task,question,options}=item;
  if(original)return lessonText(i)+'\n'+[...practice[i]].map(c=>caseText(labels.indexOf(c))).filter(Boolean).join('\n\n');
  return `### ${category.title} · ${title}　${progressLabels[lessonStatus(id)]}\n\n练习　${task}\n\n回答　${s.notes[i]||'未填'}\n\n自测　${question}\n\n选择　${options[s.quiz[i]]||'未答'}`;
}
const coach='请作为我的主观交易教练，按课程要求核对下方作业。分别指出已有证据、缺失条件和下一项练习，不预测价格。\\n\\n'.replaceAll('\\n','\n');
async function copy(t){
  try{await navigator.clipboard.writeText(t);flash('已复制，可贴回学习对话')}catch{
    byId('copyarea').value=t;byId('manualcopy').showModal();byId('copyarea').select()
  }
}
function download(ext,txt,name='交易研习'){
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob([txt],{type:ext==='json'?'application/json;charset=utf-8':ext==='csv'?'text/csv;charset=utf-8':'text/markdown;charset=utf-8'}));
  link.href=url;link.download=name+'-'+new Date().toISOString().replace(/[.:]/g,'-')+'.'+ext;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
