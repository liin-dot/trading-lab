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
// The reader uses the same lesson IDs, examples and tests as the handout.
// Give the learner a question to check before revealing each example's outcome.
const firstChapterNames=['看懂一笔买卖','读懂价格图','比较高低点和成交量','用工具看图，算交易风险','自己判断，回头核对'];
const firstGuide={
  purpose:['看图能知道什么','这张图记录一枚比特币值多少 USDT。金色虚线标出此前 24 小时的最高价。看最后一根 K 线，收盘价在虚线上方还是下方？',['15:00 看旧高','15:05 看变化','16:00 看收盘']],
  trade:['报价和成交有什么区别','最高买价叫买一，最低卖价叫卖一。先找这两个数，再看卖家撤掉报价后，最近一笔成交价变了吗？',['看报价','撤掉报价','实际成交']],
  pair:['价格用什么单位表示','BTC 是比特币，ETH 是以太币。先用 USDT 分别给它们标价，比较跌幅，再看 1 枚 ETH 能换多少 BTC。',['BTC 的价格','ETH 的价格','换算成 BTC']],
  cost:['卖出后到底赚了多少','买入半枚 ETH 再卖出。先把收到和付出的金额相减，再扣掉两次手续费。',['不计费用','扣手续费','降低卖价']],
  axes:['从哪一刻开始算涨跌','图上从左到右是时间，越高代表价格越贵。终点不动，只改变起点，涨跌方向会变吗？'],
  ohlc:['一根 K 线是怎样画的','上面的一根 K 线代表一小时，下面每根代表一分钟。看方块两端的开盘价和最新价，每过 15 分钟，哪个一直没变？'],
  wick:['细线能告诉你什么','从实体下端到最低点的细线叫下影线。先量出它的长度，再看这根 K 线里先出现了低点还是高点。',['看一小时','拆成分钟','看下一小时']],
  interval:['一小时和四小时怎么比','把 12 点到 16 点的四根小时线合成一根。到 15 点时，还缺哪一小时的成交？',['15:00','16:00','合成四小时']],
  volume:['这一小时成交了多少','价格图下方的柱子记录实际成交的数量。同一根柱子，跟前一小时比、跟前 24 小时平均值比，结果有多大差别？',['比上一小时','比前 24 小时','看成交构成']],
  trend:['怎样看出上涨在延续','本课把最高价超过左右两根 K 线的位置记作高点。右边的 K 线还没走完时，能确定这个高点吗？',['09:00','10:00','11:00']],
  level:['价格在哪儿止跌过','上次止跌的位置在两条虚线之间。价格再回到这里，收在上方算守住，收在下方算失效。落在中间，先不下结论。',['02:00 画范围','06:00 再看','07:00 核对']],
  break:['越过前高后会怎样','收盘超过旧高后，价格再回到旧高附近，叫回踩。本课把附近定为上下各 0.2%，触及后收在这个范围上方才算守住。',['16:00','17:00','20:00']],
  average:['平均价格怎么变化','把最近三次收盘价相加再除以三，就得到三期均线上的一个点。加入新价格时，去掉的是哪一个？',['22:00','23:00','比较两条线']],
  motion:['涨得少，波动就小吗','先看连接每小时收盘价的折线，再切换到 K 线。注意折线省略了哪些价格。',['看收盘','看最高和最低','换成四小时']],
  order:['能按看到的价格买到吗','模拟买入 1.5 枚 ETH。最低卖价能买到几枚？换一种下单方式，看看成交数量和平均价格。',['按市价买','限制最高价','卖家先撤单']],
  risk:['一次能承受多少亏损','假设只有 750 USDT，计划最多亏 12 USDT。分别核对手续费、买入要花的钱和卖价更低时的损失。',['算费用','查余额','降低卖价']],
  evidence:['哪些是事实，哪些是猜测','价格涨了，成交也多了。逐项检查数据，看看能不能据此知道是谁在买、为什么买。',['看价格和数量','看成交方向','看下一小时']],
  plan:['什么时候结束等待','只等两个小时。每小时收盘时，高于上方虚线就记为满足条件，低于下方虚线就取消。等于界线时继续等，到期结束。',['06:00 定条件','07:00 检查','08:00 检查']],
  replay:['遮住后面的图练一次','图上只显示已经结束的小时。在图下选一个判断条件，再逐根查看接下来的两个小时。'],
  review:['一次猜对能说明什么','对比两次超过旧高的行情。先看下一小时能否保持，再想想这两个例子是怎么挑出来的。',['2 月 26 日','3 月 5 日','比较两次']]
};
function firstNavigation(){
  const at=s.start.at,passed=learnedCount();
  return `<div class="start-progress"><div class="spread"><strong>交易基础</strong><small>自测通过 ${passed} / ${basics.length}</small></div>
    <progress max="${basics.length}" value="${passed}" aria-label="已通过本版自测"></progress></div>`+
    firstChapterNames.map((title,group)=>`<h3>第 ${group+1} 章 · ${title}</h3>`+basics.map((b,i)=>b.chapter!==group?'':`
      <button class="start-link" data-cmd="basic-open" data-x="${i}" ${at===i?'aria-current="step"':''} aria-label="第 ${i+1} 课 ${firstGuide[b.id][0]}${learned(b)?'，自测已通过':''}">
      <span>${learned(b)?icon('check'):pad(i+1)}</span>${firstGuide[b.id][0]}${at===i?icon('right'):''}</button>`).join('')).join('')+
    `<details class="start-map"><summary>模拟成交与综合练习</summary>${workshopLaunch()}${screenLaunch(true)}</details>`;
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
  const graduated=s.primer&&primerCount()===primerLessons.length;
  return `<div class="start-layout">
    <div class="start-mobile"><button data-cmd="basic-menu" aria-expanded="false" aria-controls="start-side">${icon('menu')}课程目录</button>
      <span>交易基础 · ${pad(at+1)} / ${basics.length}</span></div>
    <aside id="start-side" aria-label="交易基础课程目录">${firstNavigation()}</aside>
    <article class="start-lesson">
      <div class="start-heading">
        ${graduated?button(icon('back')+'回顾零基础入门','nav','home','link start-revisit'):`<div class="start-entry"><span><strong>刚接触交易？</strong><span>先认识交易品种和价格。</span></span>${button('从第一步学起'+icon('arrow'),'nav','home','primary')}</div>`}
        <div class="spread"><span class="stage-name">第 ${pad(at+1)} 课 · ${b.title}</span>${dictionaryButton()}</div>
        <h1>${b.question}</h1>
      </div>
      <div id="starter-example">${firstExperiment(b)}</div>
      <section class="field-reading">
        <div class="first-point"><strong>记住这一点</strong> ${annotated(b.takeaway,2)}</div>
        <details><summary>详细讲解 · ${b.method}</summary>
          <p>${annotated(b.plain,3)}</p><p>${annotated(b.why,3)}</p>
          <p>${annotated(b.reasoning,2)}</p><p>${annotated(b.challenge,2)}</p>
        </details>
      </section>
      <div id="first-quiz">${firstQuiz(b)}</div>
      <section class="argument-work"><h2 class="start-step"><b>3</b> 写下你的理由</h2><p>${b.assignment}</p>
        <label class="field">我的作业 <small>选填，保存在本机</small><textarea rows="3" maxlength="12000" data-first-note="${b.id}" placeholder="我看到……，所以我认为……。我还需要知道……">${esc(s.start.notes[b.id]||'')}</textarea></label>
        ${button(icon('copy')+'复制本课记录','basic-copy')}
        <details class="grading-guide"><summary>参考分析与自查标准</summary><h4>${commentaryGuide[b.id][0]}</h4><p>${commentaryGuide[b.id][1]}</p><p>${commentaryGuide[b.id][2]}</p></details></section>
      ${end?`<div id="activity">${activityPanel()}</div>`:''}
      ${archived?`<details><summary>上一版的自测与笔记</summary><p class="tiny">本版重写了题目，旧记录独立保留。</p><div class="frozen">${esc(archived)}</div></details>`:''}
      <div class="first-pager">${at?button(icon('back')+'上一课','basic-open',at-1,'link'):'<span></span>'}
      ${at===basics.length-1?button('进入系统课 · 写模拟计划'+icon('arrow'),'nav','course','primary'):button('下一课 · '+firstGuide[basics[at+1].id][0]+icon('arrow'),'basic-open',at+1,'primary')}</div>
      <section class="start-extras"><h3>课后选练</h3>
        ${studyLink(b.id,true)}
        ${[0,7,15,19].includes(at)?workshopLaunch():''}
        ${['trade','pair','ohlc','volume','order'].includes(b.id)?screenLaunch():''}
      </section>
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
  const [,prompt,steps]=firstGuide[b.id];
  return `<section class="first-demo foundation-field">
    <h2 class="start-step"><b>1</b> ${b.historical?'看历史行情':'看模拟买卖'}</h2>
    <p class="start-prompt">${annotated(prompt,2)}</p>
    ${replay?'':`<div class="try-choices" role="group" aria-label="按顺序查看案例">
    ${b.states.map(([name],k)=>`<button aria-pressed="${k===current}" data-cmd="basic-example" data-x="${k}">${steps?.[k]??name}</button>`).join('')}</div>`}
    <div class="first-picture">${firstDemo(b.id,current)}</div>
    ${replay?'':`<div class="what-changed" role="status">${b.states[current][1]}</div>
      ${current<b.states.length-1?`<div class="start-advance"><small>案例 ${current+1} / ${b.states.length}</small>
        ${button('接着看 · '+(steps?.[current+1]??b.states[current+1][0])+icon('arrow'),'basic-advance',current+1)}</div>`:''}`}
  </section>`;
}
function firstQuiz(b){
  const a=s.start.answers[b.id],isRight=learned(b),first=s.start.firstAnswers[b.id];
  const title='<h2 class="start-step"><b>2</b> 换一题自测</h2>';
  if(b.id==='replay'&&s.start.blind.shown<2)return title+'<p class="tiny">回放结束后再答题，也可以直接进入下一课。</p>';
  return `<section class="starter-check">${title}<p class="start-question">${b.test}</p>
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
    case 'basic-advance':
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
  if(cmd==='basic-advance'){
    byId('starter-example').scrollIntoView({block:'start'});
    cmd='basic-example';
  }
  const focus=['basic-answer','basic-example'].includes(cmd)?'[data-cmd="'+cmd+'"][data-x="'+id+'"]':'.blind-actions button';
  document.querySelector(focus)?.focus({preventScroll:true});
  if(top!==undefined&&cmd!=='basic-answer')window.scrollBy(0,document.querySelector('.blind-actions').getBoundingClientRect().top-top);
  save();
}
