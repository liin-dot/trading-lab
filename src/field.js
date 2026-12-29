const caseKeys=Object.keys(studyThemes);
const foundationCases={purpose:'setups',trade:'flow',pair:'markets',cost:'risk',axes:'momentum',ohlc:'price',wick:'price',interval:'structure',
  volume:'volume',trend:'structure',level:'schools',break:'setups',average:'trend',motion:'volatility',order:'flow',risk:'risk',
  evidence:'schools',plan:'pattern',replay:'setups',review:'volume'};
const caseCalls=['预期符合','预期不符合','保留判断'];
const reflectionCriteria=['我区分了当时可知的量与事后结果。','我检查了另一种解释，并说清还缺什么证据。','我保留了原判，写下可用于新样本的改进。'];
function emptyField(){
  return {theme:'price',variant:0,mode:'field',symbol:'BTC',horizon:4,thin:false,records:{},comparisons:{}};
}
function emptyFieldRecord(){return {value:'',group:-1,call:-1,argument:'',alternative:'',at:'',shown:0,review:'',checks:[false,false,false],read:false}}
function fieldNumber(text,unit){
  if(unit&&unit!=='%'&&text.trim().normalize('NFKC').endsWith('%'))return NaN;
  const raw=text.trim().normalize('NFKC').replace(/[−–]/g,'-').replace(/%$/,'').trim();
  if(!/^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)$/.test(raw))return NaN;
  return Number(raw.replaceAll(',',''));
}
function usableFieldRecord(r,id){
  return Number.isFinite(fieldNumber(r.value,studyThemes[id].unit))&&r.group>=0&&r.call>=0&&r.argument.trim()!==''&&r.alternative.trim()!=='';
}
function validateField(f){
  const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  if(!object(f)||!caseKeys.includes(f.theme)||![0,1].includes(f.variant)||!['field','sample','seminar'].includes(f.mode)||f.mode==='seminar'&&!hasSeminar(f.theme)||
     !['BTC','ETH'].includes(f.symbol)||![1,4,12].includes(f.horizon)||typeof f.thin!=='boolean'||!object(f.records)||!object(f.comparisons))throw Error('Invalid field notebook');
  for(const [key,v] of Object.entries(f.comparisons)){
    if(!caseKeys.includes(key)||typeof v!=='string'||v.length>10000)throw Error('Invalid comparison');
  }
  for(const [key,r] of Object.entries(f.records)){
    const [id,k]=key.split('-');
    if(!caseKeys.includes(id)||!['0','1'].includes(k)||key!==id+'-'+k||!object(r)||
      !['value','argument','alternative','at','review'].every(x=>typeof r[x]==='string'&&r[x].length<=(x==='value'?32:10000))||
      ![-1,0,1].includes(r.group)||![-1,0,1,2].includes(r.call)||![0,1,2,3,4].includes(r.shown)||typeof r.read!=='boolean'||
      !(Array.isArray(r.checks)&&r.checks.length===3&&r.checks.every(x=>typeof x==='boolean'))||
      (r.at&&!usableFieldRecord(r,id))||(!r.at&&!r.read&&r.shown!==0)||r.read&&(r.shown!==4||r.at)||
      r.shown<4&&(r.review||r.checks.some(Boolean)))throw Error('Invalid field record');
    if(r.pauses!==undefined&&(!r.at||!Array.isArray(r.pauses)||r.pauses.length!==3||
       r.pauses.some((text,j)=>typeof text!=='string'||text.length>2400||j>=r.shown&&text)))throw Error('Invalid intermediate notes');
    if(r.revision!==undefined){
      const a=r.revision;
      if(!r.at||!object(a)||typeof a.value!=='string'||a.value.length>32||![-1,0,1].includes(a.group)||typeof a.verified!=='boolean'||
         a.verified&&(a.group===-1||!Number.isFinite(fieldNumber(a.value,studyThemes[id].unit))))throw Error('Invalid field revision');
    }
  }
}
function fieldKey(){return s.field.theme+'-'+s.field.variant}
function currentEvidence(){return s.field.records[fieldKey()]??=emptyFieldRecord()}
function fieldGrade(o,r){
  const digits=fieldPrecision(o.id);
  return {value:Math.abs(fieldNumber(r.value,studyThemes[o.id].unit)-o.value)<=.5*10**-digits+1e-8,group:r.group===o.group};
}
function studyLink(id,foundation=false){
  const theme=foundation?foundationCases[id]:catalog[id].category.id,t=studyThemes[theme];
  return `<section class="field-link"><div><span class="mini-label">历史研判　·　${studyCases[theme][0]}/USDT</span>
    <strong>${t.title}</strong></div><div class="row">
    ${button('独立研判'+icon('right'),'field-open',theme,'jump')}${button('样本对照','field-compare',theme,'link')}${hasSeminar(theme)?button('研讨课','field-seminar',theme,'link'):''}</div></section>`;
}
function openField(id,mode='field',variant=0){
  if(!caseKeys.includes(id))return;
  if(mode==='seminar'&&!hasSeminar(id))mode='sample';
  if(id!==s.field.theme||s.field.mode==='field'&&mode!=='field')s.field.symbol=mode==='seminar'&&page!=='field'? 'BTC':studyCases[id][0];
  Object.assign(s.field,{theme:id,variant,mode});route(mode);
}
function fieldProgress(){
  const all=Object.values(s.field.records);
  return {locked:all.filter(r=>r.at).length,assessed:all.filter(r=>r.at&&r.shown===4&&r.review.trim()&&r.checks.every(Boolean)).length};
}
function fieldHeading(){
  const {theme,mode,symbol}=s.field;
  if(mode==='seminar')return seminars[theme].title;
  return mode==='sample'&&theme==='markets'&&symbol==='ETH'?'ETH 上涨之后，BTC 会在下一段跟涨吗？':studyThemes[theme].title;
}
function fieldPage(){
  const {theme:id,variant,mode}=s.field,stats=fieldProgress(),sample=mode==='sample',seminar=mode==='seminar';
  const items=categories.map(c=>`<option value="${c.id}" ${c.id===id?'selected':''}>${pad(c.index+1)}　${c.title}</option>`).join('');
  const nav=categories.map(c=>{
    const n=[0,1].filter(v=>s.field.records[c.id+'-'+v]?.at).length;
    return `<button type="button" class="start-link" data-cmd="field-pick" data-x="${c.id}" ${id===c.id?'aria-current="step"':''}><span>${pad(c.index+1)}</span>${c.title}<small>${n} / 2</small></button>`;
  }).join('');
  const options=[0,1].map(k=>{
    const r=s.field.records[id+'-'+k],mark=r?.read?' · 已读':r?.at?' · 已提交':r?' · 草稿':'';
    return `<button data-cmd="field-variant" data-x="${k}" aria-pressed="${variant===k&&mode==='field'}">案例${k?'二':'一'}${mark}</button>`;
  }).join('');
  return `<div class="start-layout field-layout"><aside class="field-index"><div class="spread"><strong>历史研判</strong><small>已提交 ${stats.locked} / 24</small></div>
    <progress value="${stats.locked}" max="24" aria-label="已提交的独立研判"></progress>${nav}<p class="tiny">每类两段真实行情，可任意选读。直接阅读讲评单独记录。完成书面复核 ${stats.assessed} / 24。</p>
    ${button('回到技术分类'+icon('right'),'category',id,'link')}</aside>
    <article class="start-lesson field-paper">
      <div class="spread"><span class="stage-name">历史研判　/　${categories.find(c=>c.id===id).title}</span>${dictionaryButton()}</div>
      <label class="field-select">切换研判主题<select data-field-topic>${items}</select></label>
      <h1>${fieldHeading()}</h1>
      <div class="study-nav">${options}<button data-cmd="field-compare" data-x="${id}" aria-pressed="${sample}">样本对照</button>
      ${hasSeminar(id)?'<button data-cmd="field-seminar" data-x="'+id+'" aria-pressed="'+seminar+'">研讨课</button>':''}</div>
      <div id="study-body">${seminar?seminarPanel():sample?comparisonPanel():casePanel()}</div>
      <details class="study-more"><summary>本类技术课</summary><div class="row">
        ${categories.find(c=>c.id===id).ids.map(x=>button(catalog[x].title,'study',x,'link')).join('')}</div></details>
    </article></div>`;
}
function casePanel(){
  const {theme:id,variant:v}=s.field,info=studyThemes[id];
  const o=caseObservation(id,v),r=s.field.records[fieldKey()]||emptyFieldRecord(),locked=!!r.at||r.read;
  const visible=r.shown;
  const header=`<div class="field-meta"><strong>${o.symbol}/USDT · 1H</strong>　观察时刻 ${hTime(o.i+1)} UTC　·　后续 ${visible} / 4 小时</div>
    <p>${studyDescription(id,o.symbol)}</p><p class="field-question"><b>检验问题</b>　观察后 4 小时，${info.question}</p>`;
  const data=casePrompt(o);
  return `${header}<div class="history-board">${historyChart(studyChart(o,visible))}</div>
    ${id==='markets'?`<div class="history-board">${historyChart(studyChart(o,visible,true))}</div>`:''}
    <details class="calculation-aid"><summary>对照计算所需的原始数值与提示</summary>
      <dl>${data.map(([n,val])=>'<div><dt>'+esc(n)+'</dt><dd>'+esc(val)+'</dd></div>').join('')}</dl>
      <p>${info.hint}</p></details>
    <div id="record-body" tabindex="-1">${locked?recordResult(o,r,v):caseForm(o,r)}</div>
    ${id==='structure'&&v===1?'<div class="field-link"><div>同一时刻换一个问题，波段拐点与固定时段的高点有何区别？</div>'+jhBtn('江河专项 · 进攻与防守','lesson',4)+'</div>':''}`;
}
function caseChoice(r,key,label,options){
  return `<fieldset class="field-choice"><legend>${label}</legend>${options.map((x,i)=>`<label><input type="radio" name="field-${key}" data-case-field="${key}" value="${i}" ${r[key]===i?'checked':''}>${esc(x)}</label>`).join('')}</fieldset>`;
}
function caseForm(o,r){
  const info=studyThemes[o.id],digits=fieldPrecision(o.id);
  return `<h2>观察时刻的判断</h2><p class="tiny">数值和分组可自动核对。书面理由由你根据讲评复核，猜中方向不加分。只用图中已经完成的小时。</p>
  <label class="field">1　${info.target}<span class="case-amount"><input type="text" autocomplete="off" maxlength="32" data-case-field="value" value="${esc(r.value)}" placeholder="保留 ${digits} 位小数"><b>${info.unit}</b></span></label>
  ${caseChoice(r,'group','2　按原始精度分组',info.buckets)}
  ${caseChoice(r,'call','3　你对四小时检验的预期',caseCalls)}
  <label class="field">4　哪两条证据支持你的判断？<textarea rows="3" maxlength="10000" data-case-field="argument" placeholder="写明具体时刻、数字和单位。若保留判断，说明还缺什么。">${esc(r.argument)}</textarea></label>
  <label class="field">5　什么新证据会让你改变判断？<textarea rows="3" maxlength="10000" data-case-field="alternative" placeholder="给出另一种解释，或一个可以检验的反例。">${esc(r.alternative)}</textarea></label>
  <div class="row">${button('提交原判并核对依据'+icon('arrow'),'field-lock','','primary')}${button('只阅读讲评','field-read','','link')}</div>
  <p class="tiny">提交后保留原文。直接阅读将显示后四小时，标为已读，不计作独立研判。没有提交期限。</p>`;
}
function recordResult(o,r,variant){
  const {id,i}=o,d=studyThemes[id],grade=fieldGrade(o,r),end=r.shown===4;
  const current=marketData[id==='markets'?otherCoin(o.symbol):o.symbol];
  const mark=ok=>ok?'<b class="pass">相符</b>':'<b class="error">需修订</b>';
  const submitted=r.at?`<p class="tiny">${esc(r.at)} 已提交　·　后续预期不计入概念评分</p>
    <div class="frozen">数值　${esc(r.value)} ${d.unit}　${mark(grade.value)}\n分组　${d.buckets[r.group]}　${mark(grade.group)}\n预期　${caseCalls[r.call]}\n依据　${esc(r.argument)}\n可能改变判断的证据　${esc(r.alternative)}</div>`:
    `<p class="tiny">已直接查看完整讲评，未计入独立研判。${r.argument||r.alternative?'此前的草稿保留在导出记录中。':''}</p>`;
  const partial=Array.from({length:r.shown},(_,j)=>{
    const row=current[i+j+1];
    return [hTime(i+2+j).slice(5),...row.slice(0,4).map(x=>hm(x))];
  });
  const outcome=end?studyResult(o,4):null;
  let post='';
  if(end){
    let extra='';
    if(id==='risk'){
      const bar=current.slice(i+1,i+5).findIndex(x=>x[2]<=o.ref+1e-8);
      extra=bar<0?'没有触及，期间最低比阈值高 '+hm(outcome.metric-o.ref)+'。':'第 '+(bar+1)+' 个小时首次触及。';
    }else if(id==='volatility')extra='四次相对波幅依次为 '+[1,2,3,4].map(j=>hm(normSpread(current,i+j)*100,3)+'%').join('、')+'。';
    post=`<div class="field-resolution"><span class="mini-label">四小时结论</span><h2>${resultSentence(o,4)}</h2>
      <p>${extra}${caseDebriefs[id][variant]}</p></div>
      <h3>检查推理</h3><p>${d.analysis}</p><p>${d.limitation}</p>
      ${instructorMarking(o,variant)}
      <div class="review-audit"><h3>书面复核</h3><p>${d.rubric}</p>
        <label class="field">${r.read?'阅读笔记':'我的修订'}<textarea rows="4" maxlength="10000" data-case-field="review" placeholder="保留原判，指出一处误差或不足，以及下次准备怎样检验。">${esc(r.review)}</textarea></label>
        ${reflectionCriteria.map((x,j)=>`<label class="criterion"><input type="checkbox" data-case-check="${j}" ${r.checks[j]?'checked':''}>${x}</label>`).join('')}
        <p class="tiny" id="self-status" role="status">${auditText(r)}</p></div>
      <div class="row">${button('复制研判记录','field-copy')}${button('另一段行情','field-variant',1-variant)}
        ${button('检查全年样本'+icon('arrow'),'field-compare',id,'primary')}</div>`;
  }
  const needsCheck=r.at&&(!grade.value||!grade.group);
  const solution=`<div class="calculation-note"><strong>${d.target}　${answerString(o)}</strong><p>${caseSolution(o)} ≈ ${answerString(o)}。归入“${d.buckets[o.group]}”。</p>
      <p>${d.hint}</p></div>`;
  return `<h2>核对原判</h2>${submitted}
    ${needsCheck?revisionPanel(o,r)+'<details class="case-key"><summary>查看完整计算与参考分组</summary>'+solution+'</details>':solution}
    <section id="forward-hours" tabindex="-1"><div class="spread"><h3>此后 ${r.shown} / 4 个小时</h3>${r.shown?'':button('揭开第 1 根'+icon('arrow'),'field-next','','primary')}</div>
      ${r.shown?studyTable((id==='markets'?otherCoin(o.symbol):o.symbol)+'/USDT · 逐小时核对',['结束 UTC','开','高','低','收'],partial,r.shown-1):'<p>原判已固定。可以逐小时查看，图中浅色背景表示新增数据。</p>'}
      ${pausePanel(o,r)}
    </section>${post}`;
}
function auditText(r){
  return r.read?'阅读记录单列。':r.checks.every(Boolean)&&r.review.trim()?'书面复核已记录。文字内容仍可交给教练复核。':'补写修订并逐项自查后可计入书面复核。';
}
function caseRecordText(o,r,variant){
  const d=studyThemes[o.id],grade=fieldGrade(o,r);
  return ['### '+d.title+' · 案例'+(variant?'二':'一'),
    o.symbol+'/USDT　'+hTime(o.i+1)+' UTC　'+(r.read?'直接阅读':r.at?'已提交 '+r.at:'草稿')+'　已揭晓 '+r.shown+' / 4 小时',
    studyDescription(o.id,o.symbol)+' 后续四小时，'+d.question,
    d.target+'　'+(r.value||'未填')+' '+d.unit+'　'+(d.buckets[r.group]||'未选组'),
    '预期　'+(caseCalls[r.call]||'未选')+'\n\n理由　'+r.argument+'\n\n反例　'+r.alternative,
    r.at?'计算'+(grade.value?'正确':'需修订')+'，分组'+(grade.group?'正确':'需修订')+'。':'',
    r.at&&(!grade.value||!grade.group)?'复核提示　'+reviewFeedback(o,r):'',
    revisionText(o,r),
    r.at||r.read?'核对　'+caseSolution(o)+' ≈ '+answerString(o)+'，'+d.buckets[o.group]+'。':'',
    observedHoursText(o,r),
    r.shown===4?resultSentence(o,4)+'\n\n'+d.rubric+'\n\n修订　'+r.review+'\n\n'+reflectionCriteria.map((v,i)=>'- ['+(r.checks[i]?'x':' ')+'] '+v).join('\n'):''
  ].filter(Boolean).join('\n\n');
}
function fieldReport(){
  const stats=fieldProgress(),list=Object.entries(s.field.records).map(([key,r])=>{
    const [id,k]=key.split('-');
    return caseRecordText(caseObservation(id,+k),r,+k);
  });
  const notes=Object.entries(s.field.comparisons).filter(([,text])=>text.trim()).map(([id,text])=>'### 样本对照 · '+studyThemes[id].title+'\n\n'+text);
  return '## 历史研判 · 提交 '+stats.locked+' / 24，完成书面复核 '+stats.assessed+' / 24\n\n'+([...list,...notes].join('\n\n')||'暂无记录')+'\n\n';
}
function fieldInput(el){
  const {caseField:key,caseCheck:check}=el.dataset;
  if(el.hasAttribute('data-field-topic'))return openField(el.value,s.field.mode);
  if(el.hasAttribute('data-field-note')){s.field.comparisons[s.field.theme]=el.value;save();return}
  const r=currentEvidence();
  if(r.at&&['revalue','regroup'].includes(key)){
    const a=r.revision??={value:'',group:-1,verified:false};
    if(key==='regroup')a.group=Number(el.value);else a.value=el.value;
    a.verified=false;byId('revision-status').textContent='';save();return;
  }
  if(key==='pause'&&r.at&&r.shown>=1&&r.shown<4){
    (r.pauses??=['','',''])[r.shown-1]=el.value;save();return;
  }
  if(key==='review'&&r.shown===4)r.review=el.value;
  if(check!==undefined&&r.shown===4)r.checks[Number(check)]=el.checked;
  if(!r.at&&!r.read&&['value','group','call','argument','alternative'].includes(key))
    r[key]=['group','call'].includes(key)?Number(el.value):el.value;
  if(byId('self-status'))byId('self-status').textContent=auditText(r);
  const counts=fieldProgress(),p=document.querySelector('.field-index p.tiny');
  if(p)p.textContent='每类两段真实行情，可任意选读。直接阅读讲评单独记录。完成书面复核 '+counts.assessed+' / 24。';
  save();
}
function fieldAction(cmd,x,n){
  const f=s.field;
  if(cmd==='field-open'||cmd==='field-pick')return openField(x,cmd==='field-pick'?f.mode:'field',0);
  if(cmd==='field-variant')return openField(f.theme,'field',n);
  if(cmd==='field-compare')return openField(x,'sample',x===f.theme?f.variant:0);
  if(cmd==='field-seminar'){
    const keep=['field','sample','seminar'].includes(page);
    if(!keep)Object.assign(f,{symbol:'BTC',horizon:4,thin:false});
    return openField(x,'seminar',x===f.theme?f.variant:0);
  }
  if(cmd==='field-cite')return citeComparison();
  if(cmd==='field-paired')return download('csv',sameStartsCSV(f.theme,f.symbol,f.thin),'同起点检验-'+f.theme+'-'+f.symbol+'-'+(f.thin?'间隔24H':'全部'));
  if(cmd==='field-export')return exportComparison();
  if(cmd==='field-symbol'||cmd==='field-horizon'||cmd==='field-thin'){
    if(cmd==='field-symbol')f.symbol=x;
    if(cmd==='field-horizon')f.horizon=n;
    if(cmd==='field-thin')f.thin=!f.thin;
    const scroll=window.scrollY;
    byId('study-body').innerHTML=f.mode==='seminar'?seminarPanel():comparisonPanel();
    document.querySelector('.field-paper h1').textContent=fieldHeading();
    window.scrollTo(0,scroll);
    document.querySelector('[data-cmd="'+cmd+'"][data-x="'+x+'"]')?.focus({preventScroll:true});
    save();recordView();return;
  }
  const r=currentEvidence();
  if(cmd==='field-revise'&&r.at){
    const a=r.revision,notice=byId('revision-status');
    if(!a||!Number.isFinite(fieldNumber(a.value,studyThemes[f.theme].unit))||a.group<0){
      notice.textContent='请按照标注的单位填写订正值并选择分组。';return;
    }
    a.verified=true;notice.textContent=checkRevision(caseObservation(f.theme,f.variant),r);
    save();return;
  }
  if(cmd==='field-lock'&&!r.at&&!r.read){
    if(!usableFieldRecord(r,f.theme)){
      const bad=!Number.isFinite(fieldNumber(r.value,studyThemes[f.theme].unit))?'value':r.group<0?'group':r.call<0?'call':!r.argument.trim()?'argument':'alternative';
      document.querySelector('[data-case-field="'+bad+'"]')?.focus();
      return flash(bad==='value'?'请填写有效数值，可保留负号。注意输入框右侧的单位。':'还缺一项原判，请补充后再提交。');
    }
    r.at=utc();
  }else if(cmd==='field-read'&&!r.at&&!r.read){
    if(!confirm('将显示后续四小时与讲评，此题保留为阅读记录。继续吗？'))return;
    r.read=true;r.shown=4;
  }else if(cmd==='field-next'&&r.at&&r.shown<4)r.shown++;
  else if(cmd==='field-copy')return copy(coach+caseRecordText(caseObservation(f.theme,f.variant),r,f.variant));
  else return;
  const oldTop=byId('forward-hours')?.getBoundingClientRect().top;
  render();
  const next=byId('forward-hours');
  if(oldTop!==undefined)window.scrollBy(0,next.getBoundingClientRect().top-Math.min(Math.max(18,oldTop),window.innerHeight*.19));
  else byId('record-body').scrollIntoView({block:'start'});
  (cmd==='field-next'?next.querySelector('button')||next:byId('record-body')).focus({preventScroll:true});
}
