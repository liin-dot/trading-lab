// Edition two changes the questions as well as the explanations. Do not score old answers against new questions.
const previousBasics=['交易技术有什么用','报价和成交','现货与交易对','涨跌和实际盈亏','读懂价格和时间','画出第一根 K 线','看懂影线','周期与收盘','成交量与成交额','趋势与横盘','支撑与阻力','突破与回踩','均线与指标','动量与波动','市价与限价','仓位与止损','事实与猜测','等待、触发与取消','第一次遮住后面练','复盘与自己选课'];
const formerAnswers=[1,0,2,1,0,2,1,0,2,1,0,2,1,0,2,1,0,2,1,0];
function initialObservation(){return {choice:-1,shown:0,runs:[]}}
function emptyStart(){
  return {edition:2,at:0,answers:{},firstAnswers:{},notes:{},examples:{},waiting:false,work:{},selected:{},clock:0,blind:initialObservation()};
}
function validateStart(state){
  const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
  const object=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
  const map=(o,test)=>object(o)&&Object.entries(o).every(([id,value])=>{
    const lesson=basics.find(b=>b.id===id);
    return lesson&&test(value,lesson);
  });
  const checkAttempt=part=>{
    if(!object(part)||!map(part.notes,v=>typeof v==='string')||!map(part.answers,v=>valid(v,3))||
       !map(part.examples,(v,b)=>valid(v,b.states.length))||typeof part.waiting!=='boolean')throw Error('Invalid foundation progress');
    const x=part.blind;
    if(!object(x)||!(x.choice===-1||valid(x.choice,3))||!valid(x.shown,3)||(x.choice===-1&&x.shown)||
       !Array.isArray(x.runs)||!x.runs.every(v=>valid(v,3)))throw Error('Invalid practice');
  };
  if(!object(state)||!valid(state.at,basics.length))throw Error('Invalid foundation index');
  if(state.waiting===undefined)state.waiting=false;
  if(state.clock===undefined)state.clock=0;
  if(!valid(state.clock,screenTimes.length))throw Error('Invalid tutorial time');
  if(state.work===undefined)state.work={};
  if(!object(state.work))throw Error('Invalid foundation fields');
  validateWork(state);checkAttempt(state);
  if(state.edition===undefined){
    const {answers,notes,examples,blind,waiting}=state;
    if(Object.keys(answers).length||Object.keys(notes).length||blind.choice>=0||blind.runs.length||Object.keys(examples).length||waiting)
      state.legacy={answers,notes,examples,blind,waiting};
    Object.assign(state,{edition:2,answers:{},firstAnswers:{},notes:{},examples:{},blind:initialObservation(),waiting:false});
  }
  if(state.legacy!==undefined)checkAttempt(state.legacy);
  if(state.edition!==2||!map(state.firstAnswers,v=>valid(v,3)))throw Error('Unknown foundation edition');
}
function learned(b){return s.start.answers[b.id]===b.correct}
function learnedCount(){return basics.filter(learned).length}
function firstLesson(i){
  if(!Number.isInteger(i)||!basics[i])return;
  s.start.at=i;route('start');
}
function firstNavigation(){
  const at=s.start.at;
  return `<div class="start-progress"><div class="spread"><strong>交易基础</strong><small>自测 ${learnedCount()} / ${basics.length}</small></div>
    <progress max="${basics.length}" value="${learnedCount()}" aria-label="已通过本版自测"></progress></div>`+
    firstSteps.map(([title],group)=>`<h3>${pad(group+1)}　${title}</h3>`+basics.map((b,i)=>b.chapter!==group?'':`
      <button class="start-link" data-cmd="basic-open" data-x="${i}" ${at===i?'aria-current="step"':''}>
      <span>${learned(b)?icon('check'):pad(i+1)}</span>${b.title}${at===i?icon('right'):''}</button>`).join('')).join('')+
    `<div class="start-map">${workshopLaunch()}${screenLaunch(true)}</div><p class="tiny">可从任一问题开始。自测仅记录概念辨析，独立研判另行复核。</p>`;
}
function screenLaunch(brief=false){
  return `<button type="button" class="screen-launch" data-cmd="nav" data-x="screen">${icon('chart')}<span>${brief?'模拟成交明细':'模拟 ETH/USDT · 对照逐笔成交、报价与小时线'}</span>${icon('right')}</button>`;
}
function priorNote(b){
  const last=s.start.legacy;
  if(!last)return '';
  const q=last.answers[b.id],i=basics.indexOf(b),note=last.notes[b.id];
  const blind=last.blind,extra=b.id==='replay'&&(blind.choice>=0||blind.runs.length);
  if(!note&&q===undefined&&!extra)return '';
  const oldRules=['收盘高于 13','收盘低于 11','收盘刚好等于 13'];
  return '旧版第 '+(i+1)+' 课 · '+previousBasics[i]+'　'+(q===undefined?'未答':('选择 '+('ABC'[q])+(q===formerAnswers[i]?'，原题已通过':'，原题未通过')))+
    (note?'\n原笔记　'+note:'')+(extra?'\n旧版回放　'+(oldRules[blind.choice]||'未选择')+'，已揭晓 '+blind.shown+' 根。已归档条件　'+(blind.runs.map(n=>oldRules[n]).join('、')||'无'):'');
}
function starter(){
  const at=s.start.at,b=basics[at],end=at%4===3,archived=priorNote(b);
  return `<div class="start-layout">
    <div class="start-mobile"><button data-cmd="basic-menu" aria-expanded="false" aria-controls="start-side">${icon('menu')}课程目录</button>
      <span>交易基础 · ${pad(at+1)} / ${basics.length}</span></div>
    <aside id="start-side" aria-label="交易基础课程目录">${firstNavigation()}</aside>
    <article class="start-lesson">
      <div class="start-heading"><div class="spread"><span class="stage-name">第 ${pad(at+1)} 课　·　${firstSteps[b.chapter][0]}</span>${dictionaryButton()}</div>
      <h1>${b.question}</h1><p>${annotated(b.plain,3)}</p></div>
      <div id="starter-example">${firstExperiment(b)}</div>
      <section class="field-reading"><span class="mini-label">分析方法</span><h2>${b.method}</h2>
        <p>${annotated(b.why,3)}</p><p>${annotated(b.reasoning,2)}</p><p>${annotated(b.challenge,2)}</p>
      </section>
      <div class="first-point"><strong>判断依据</strong> ${b.takeaway}</div>
      <div id="first-quiz">${firstQuiz(b)}</div>
      <section class="argument-work"><h3>书面推演</h3><p>${b.assignment}</p>
        <label class="field">我的分析 <small>选填，保存在本机</small><textarea rows="3" maxlength="12000" data-first-note="${b.id}" placeholder="列出比较基准、计算或证据，再说明结论的边界。">${esc(s.start.notes[b.id]||'')}</textarea></label>
        ${button(icon('copy')+'复制本课记录','basic-copy')}
        <details class="grading-guide"><summary>参考分析与自查标准</summary><h4>${commentaryGuide[b.id][0]}</h4><p>${commentaryGuide[b.id][1]}</p><p>${commentaryGuide[b.id][2]}</p></details></section>
      ${studyLink(b.id,true)}
      ${[0,7,15,19].includes(at)?workshopLaunch():''}
      ${['trade','pair','ohlc','volume','order'].includes(b.id)?screenLaunch():''}
      ${end?`<div id="activity">${activityPanel()}</div>`:''}
      ${archived?`<details><summary>上一版的自测与笔记</summary><p class="tiny">本版重写了题目，旧记录独立保留。</p><div class="frozen">${esc(archived)}</div></details>`:''}
      <div class="first-pager">${at?button(icon('back')+'上一课','basic-open',at-1,'link'):'<span class="tiny">章节可独立选学</span>'}
      ${at===basics.length-1?button('去技术库选课'+icon('arrow'),'nav','library','primary'):button('下一课　'+basics[at+1].title+icon('arrow'),'basic-open',at+1,'primary')}</div>
      <details class="start-more" ${at===basics.length-1?'open':''}><summary>相关技术与选学路线</summary>
        ${at===basics.length-1?pathways.map(p=>button(p.title+icon('right'),'basic-path',p.id,'link')).join(''):
          b.next.map(id=>button(catalog[id].title+icon('right'),'study',id,'link')).join('')}
      </details>
      <details class="first-refs"><summary>数据与参考资料</summary>
        <p class="tiny">${b.historical?'图表采用 2024 年 Binance 现货历史归档，UTC 时间。图中归档可在数据表下复核。':'盘口、费率与个人成交单均为纸面假设。'} 自测另设情景。课程所用规则是供检验的示范定义，并非买卖建议。</p>
        ${b.refs.map(key=>references[key]).map(([name,url])=>`<p><a target="_blank" rel="noreferrer" href="${url}">${name} ↗</a></p>`).join('')}</details>
    </article></div>`;
}
function firstExperiment(b){
  const replay=b.id==='replay',current=replay?s.start.blind.shown:s.start.examples[b.id]??0;
  return `<section class="first-demo foundation-field">
    <div class="try-title"><span>${b.historical?'历史研读':'模拟推演'}</span><h2>${b.prompt}</h2></div>
    ${replay?'':`<div class="try-choices" role="group" aria-label="分步研读">
    ${b.states.map(([name],k)=>`<button aria-pressed="${k===current}" data-cmd="basic-example" data-x="${k}">${name}</button>`).join('')}</div>`}
    <div class="first-picture">${firstDemo(b.id,current)}</div>
    ${replay?'':`<div class="what-changed" role="status">${b.states[current][1]}</div>`}
  </section>`;
}
function firstQuiz(b){
  const a=s.start.answers[b.id],isRight=learned(b),first=s.start.firstAnswers[b.id];
  if(b.id==='replay'&&s.start.blind.shown<2)return '<p class="tiny">回放结束后可核对自测，也可以直接进入下一课。</p>';
  return `<section class="starter-check"><span class="mini-label">独立自测 · 新情景</span><h2>${b.test}</h2>
    ${b.order.map((j,index)=>`<button class="option ${a===j?isRight?'right':'wrong':''}" data-cmd="basic-answer" data-x="${j}" aria-pressed="${a===j}"><span>${'ABC'[index]}</span>${b.options[j]}</button>`).join('')}
    <div role="status">${a===undefined?'':`<p class="mini-feedback ${isRight?'pass':'error'}"><b>${isRight?'判断正确。':'核对依据。'}</b>${b.feedback[a]}</p>
      ${first!==undefined&&a!==first?'<p class="tiny">首次选择 '+('ABC'[b.order.indexOf(first)])+'　·　当前选择 '+('ABC'[b.order.indexOf(a)])+'</p>':''}`}</div></section>`;
}
const firstConditions=['小时收盘严格高于 3,440.73','小时收盘严格低于 3,370.92','小时最高价超过 3,425'];
function practiceFirst(){
  const {choice,shown,runs}=s.start.blind;
  const spec=foundationSeries('replay',shown);
  if(choice===2)spec.levels.push(['观察价',3425]);
  const lines=spec.rows.slice(10).map((r,i)=>[hTime(4076+i).slice(11),hm(r[1]),hm(r[2]),hm(r[3])]);
  const comment=choice<0?'':shown===0?'条件已固定。每次只核对新结束的一根。':
    shown===1?['收在 3,423.27，低于上界，观察继续。','收在 3,423.27，高于下界，观察继续。','最高 3,426.41 已超过 3,425，第一小时就已满足。收盘低于 3,425 并不撤销盘中事实。'][choice]:
    ['21:00 收盘 3,462.20，第二个小时首次严格收过上界。','两个收盘都未低于 3,370.92，原条件到期未发生。','第一小时已出现，第二小时的更高价格不改变首次满足的时刻。'][choice];
  return historyChart(spec)+`<div class="blind-actions">
   <strong>${runs.length?'复习第 '+runs.length+' 次 · 行情与首次相同':'首次判断'}　·　已揭晓 ${shown} / 2</strong>
   ${choice<0?`<p>选择要检验的假设。三项均可，结果未知时先确定字段。</p>
    <div class="row">${firstConditions.map((x,i)=>button(x,'basic-predict',i)).join('')}</div>`:
    `<p>原判　<b>${firstConditions[choice]}</b></p>
    ${shown?studyTable('新完成的小时',['结束 UTC','最高','最低','收盘'],lines,shown-1):''}
    <p role="status">${comment}</p>
    ${shown===2?button('归档并复习','basic-again'):button('揭开第 '+(shown+1)+' 根'+icon('arrow'),'basic-reveal','','primary')}`}
   ${runs.length?`<details><summary>已归档条件</summary>${runs.map((c,i)=>`<p>第 ${i+1} 次　${firstConditions[c]}</p>`).join('')}</details>`:''}</div>`;
}
function basicText(b){
  const answer=s.start.answers[b.id],record=s.start.blind,first=s.start.firstAnswers[b.id],prior=priorNote(b);
  const extra=b.id==='replay'?'\n\n回放条件　'+(firstConditions[record.choice]||'尚未选择')+'，已揭开 '+record.shown+' 根。以前练习的选择　'+(record.runs.map(n=>firstConditions[n]).join('、')||'无'):'';
  const work=basics.indexOf(b)%4===3?chapterWork(b.chapter).map(workText).filter(Boolean).join('\n\n'):'';
  return `### 交易基础 · ${b.title}　${learned(b)?'自测已通过':'可继续练习'}\n\n问题　${b.test}\n\n首次选择　${b.options[first]||'未作答'}\n\n当前选择　${b.options[answer]||'未作答'}\n\n书面推演　${b.assignment}\n\n我的笔记　${s.start.notes[b.id]||'未填写'}${extra}${work?'\n\n'+work:''}${prior?'\n\n'+prior:''}`;
}
function basicReport(){
  const list=basics.filter((b,i)=>s.start.answers[b.id]!==undefined||s.start.notes[b.id]||priorNote(b)||
    i%4===3&&chapterWork(b.chapter).some(a=>workText(a))||b.id==='replay'&&(s.start.blind.choice>=0||s.start.blind.runs.length));
  return '## 交易基础 · 自测已通过 '+learnedCount()+' / '+basics.length+' 课 · 章末练习 '+activities.filter(a=>wasSolved(a)).length+' / '+activities.length+' 题\n\n'+(list.map(basicText).join('\n\n')||'暂无记录')+'\n\n';
}
function basicAction(cmd,n,id){
  const b=basics[s.start.at],blind=s.start.blind;
  switch(cmd){
    case 'basic-open':return firstLesson(n);
    case 'basic-menu':{
      const expanded=byId('start-side').classList.toggle('expanded');
      document.querySelector('[data-cmd="basic-menu"]').setAttribute('aria-expanded',String(expanded));return;
    }
    case 'basic-example':s.start.examples[b.id]=n;break;
    case 'basic-predict':if(blind.choice===-1)blind.choice=n;break;
    case 'basic-reveal':if(blind.choice>=0&&blind.shown<2)blind.shown++;break;
    case 'basic-again':
      if(blind.shown===2){blind.runs.push(blind.choice);blind.choice=-1;blind.shown=0}break;
    case 'basic-answer':s.start.firstAnswers[b.id]??=n;s.start.answers[b.id]=n;break;
    case 'basic-copy':return copy(coach+basicText(b));
    case 'basic-path':openShelf();return showGuide(id);
  }
  const top=document.querySelector('.blind-actions')?.getBoundingClientRect().top;
  if(cmd!=='basic-answer')byId('starter-example').innerHTML=firstExperiment(b);
  if(cmd==='basic-answer'||b.id==='replay'){
    byId('first-quiz').innerHTML=firstQuiz(b);
    const side=byId('start-side'),before=side.scrollTop;
    side.innerHTML=firstNavigation();side.scrollTop=before;
  }
  const focus=['basic-answer','basic-example'].includes(cmd)?'[data-cmd="'+cmd+'"][data-x="'+id+'"]':'.blind-actions button';
  document.querySelector(focus)?.focus({preventScroll:true});
  if(top!==undefined&&cmd!=='basic-answer')window.scrollBy(0,document.querySelector('.blind-actions').getBoundingClientRect().top-top);
  save();
}
