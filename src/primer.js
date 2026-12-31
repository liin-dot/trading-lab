// Separate from legacy chapter numbers and answers. The URL uses one-based lesson numbers.
function emptyPrimer(){return {at:1,answers:{},notes:{},picks:{}}}
const validPrimerIndex=n=>Number.isInteger(n)&&n>=1&&n<=primerLessons.length;
function validatePrimer(p){
  const record=a=>a&&typeof a==='object'&&!Array.isArray(a);
  const known=id=>primerLessons.some(l=>l.id===id);
  if(record(p)&&p.picks===undefined)p.picks={};
  if(!record(p)||!record(p.picks)||!Object.entries(p.picks).every(([id,a])=>
    Object.hasOwn(primerPicks,id)&&Array.isArray(a)&&a.length===2&&a.every(k=>
      Number.isInteger(k)&&k>=0&&k<primerPickSource(id).rows.length)))throw Error('Invalid chart choice');
  if(!record(p)||!validPrimerIndex(p.at)||!record(p.answers)||!record(p.notes)||
    !Object.entries(p.answers).every(([id,a])=>known(id)&&Array.isArray(a)&&a.length===2&&a.every(k=>[0,1,2].includes(k)))||
    !Object.entries(p.notes).every(([id,t])=>known(id)&&typeof t==='string'&&t.length<=2000))throw Error('Invalid primer');
}
function primerPassed(l){return s.primer.answers[l.id]?.[1]===l.correct}
function primerCount(){return primerLessons.filter(primerPassed).length}
function primerNext(){
  const {at}=s.primer;
  if(!primerPassed(primerLessons[at-1]))return at;
  const i=primerLessons.findIndex((l,k)=>k>=at&&!primerPassed(l));
  return i>=0?i+1:primerLessons.findIndex(l=>!primerPassed(l))+1;
}
function primerContinuation(){
  const at=s.start.at;
  if(learnedCount()===basics.length){
    return ['基础案例已通过，自写一份计划','用模拟行情，先写下观察依据、什么时候继续、什么时候放弃，再按顺序揭开后续。',button('进入系统课'+icon('arrow'),'nav','course','pr-go')];
  }
  const past=Object.keys(s.start.answers).length>0||Object.keys(s.start.notes).length>0;
  let k=past?at:0;
  if(learned(basics[k])){
    const pending=basics.findIndex((b,j)=>j>k&&!learned(b));
    k=pending===-1?basics.findIndex(b=>!learned(b)):pending;
  }
  const guide=firstGuide[basics[k].id];
  return [past?guide[0]:'读完一张图，再跟一段行情',past?guide[1]:'接着看第 9 课的比特币走势。用之后 5 分钟和 1 小时的记录，检验收盘越过前高后还能不能守住。',button((past?'继续':'开始')+'基础案例第 '+(k+1)+' 课'+icon('arrow'),'basic-open',k,'pr-go')];
}
const readerSections=[
  ['home','学习路线','12 节入门课，从认识交易品种开始','start'],
  ['start','基础案例','用 20 个问题练习读图、成交与风险','course'],
  ['library','技术库','按问题找方法，比较不同的看图技巧','library'],
  ['screen','模拟成交','一笔一笔看价格和 K 线怎么变','clock'],
  ['workshop','综合实训','从观察、计算到查账，完整练一遍','check'],
  ['chart','读图练习','先写判断，再逐根揭晓模拟走势','chart'],
  ['field','历史研判','遮住后续行情，用真实数据验证判断','field'],
  ['course','系统课','练习写计划、执行规则和复盘','course'],
  ['jianghe','江河专项','只看价格，练习辨认高低点和转折','jianghe'],
  ['book','我的手册','整理自己的观察和模拟规则','book'],
  ['log','我的日志','记录每次模拟和事后检查','log']
];
function renderReaderHeader(tab){
  const now=tab==='primer'?'home':tab;
  byId('nav').innerHTML=readerSections.slice(0,3).map(([id,t])=>button(t,'nav',id,now===id?'active':'')).join('')+
    button('全部课程'+icon('down'),'primer-menu','',readerSections.slice(0,3).every(([id])=>now!==id)?'active':'');
  byId('nav').querySelector('[data-cmd=primer-menu]').setAttribute('aria-haspopup','dialog');
  byId('nav').querySelector('.active')?.setAttribute('aria-current','page');
  byId('main').className='wrap reader-'+page;
  const title=page==='jianghe'&&s.jh.mode==='conditions'?'条件论 · '+cnSteps[s.jh.conditions.step]:page==='primer'?primerLessons[s.primer.at-1].title:readerSections.find(([id])=>id===now)?.[1];
  document.title=(title||'从零认识交易')+' · 看盘练习室';
}
function primerMenu(){
  const group=(title,from,to)=>`<h3>${title}</h3><div class="pr-links">${readerSections.slice(from,to).map(([id,label,help,symbol])=>
    button(icon(symbol)+'<span><b>'+label+'</b><small>'+help+'</small></span>'+icon('right'),'nav',id)).join('')}</div>`;
  const dlg=byId('course-menu');
  dlg.innerHTML=`<div class="spread"><h2 id="menu-title">全部课程与练习</h2>${button(icon('close')+'关闭','close','','link')}</div>`+
    group('从这里开始',0,3)+group('动手练习',3,7)+group('深入学习',7,9)+
    '<div class="pr-links cn-menu">'+button(icon('jianghe')+'<span><b>条件论 · 江河裸 K</b><small>分清必要和加分条件，逐根练习触发与撤销</small></span>'+icon('right'),'cn-open')+'</div>'+group('学习工具',9,11);
  dlg.showModal();
}
function primerCover(){
  const rows=primerSeries().rows;
  const y=p=>191-(p-64000)*.034, x=i=>13+14*i;
  const grid=[20,71,122,173].map(v=>`<path d="M0 ${v}H435"/>`).join('')+[13,111,209,307,405].map(v=>`<path d="M${v} 5V233"/>`).join('');
  return `<figure class="pr-cover"><figcaption><span>比特币现货</span><span>每根 1 小时　·　2024 年 3 月</span></figcaption>
    <svg viewBox="0 0 436 238" role="img" aria-label="历史示例，币安比特币现货，30 根小时线与成交量，价格先上升，中途回落后再次上升">
    <g stroke="currentColor" opacity=".14" stroke-dasharray="3 4">${grid}</g>
    ${rows.map(([o,h,l,c,v],i)=>`<g fill="currentColor" color="${c>=o?'#71dfbd':'#ff967f'}"><path d="M${x(i)} ${y(h)}V${y(l)}" stroke="currentColor" stroke-width="1.6"/>
      <rect x="${x(i)-4.5}" y="${y(Math.max(o,c))}" width="9" height="${Math.max(Math.abs(y(o)-y(c)),1.6)}" rx=".7"/>
      <rect x="${x(i)-4.5}" y="${233-v/180}" width="9" height="${v/180}" opacity=".36"/></g>`).join('')}
    <path d="M${x(16)} ${y(rows[16][1])}H431" stroke="#fbce78" stroke-dasharray="4 4"/>
    </svg></figure>`;
}
function primerProgress(){
  const count=primerCount();
  return `<div class="pr-progress"><span>自测通过 <b>${count} / ${primerLessons.length}</b></span><progress max="${primerLessons.length}" value="${count}" aria-label="入门自测通过数"></progress></div>`;
}
function primerHome(){
  const next=primerNext(),fresh=next===1&&!Object.keys(s.primer.answers).length;
  const [title,subtitle,cta]=next?[primerLessons[next-1].title,
    fresh?'从买一克黄金、一股股票讲起。先弄清买的是什么，再算盈亏、读价格图。全程模拟，无需账户或本金。':primerLessons[next-1].action,
    button((fresh?'开始第一课':'继续第 '+next+' 课')+icon('arrow'),'primer-open',next,'pr-go')]:primerContinuation();
  return `<div class="pr-home">
    <section class="pr-welcome">
      <div class="pr-copy"><span class="pr-tag">零基础入门　/　${next?'第 '+pad(next)+' 课':'已完成'}</span>
      <h1>${title}</h1><p>${subtitle}</p>${cta}
      </div>${primerCover()}
    </section>
    <div class="pr-overline spread"><h2>学习路线</h2>${primerProgress()}</div>
    <div class="pr-stages">${primerStages.map(([title,intro],i)=>{
      const group=primerLessons.slice(i*3,i*3+3),open=group.some(l=>l===primerLessons[next-1]);
      return `<section class="pr-stage ${open?'pr-active':''}"><div class="pr-stage-top"><span>${pad(i+1)}</span>${icon(['library','book','chart','field'][i])}</div><h3>${title}</h3><p>${intro}</p>
        <div>${group.map((l,k)=>primerStep(l,3*i+k+1,next)).join('')}</div></section>`;
    }).join('')}</div>
    <details class="pr-options" ${next?'':'open'}><summary>学完入门，接下来学什么？</summary>${primerAfter()}</details>
  </div>`;
}
function primerAfter(){
  return `<div class="pr-links">${[
    ['start','先练基础案例','按照 20 节课的顺序，练价格、成交和风险。'],
    ['course','再练完整流程','从观察行情到写下可检查的模拟计划。'],
    ['library','遇到问题再查技术','想细看成交或比较指标，按问题选学。'],
    ['jianghe','选修裸 K','熟悉高低点后，试着独立标注一段走势。']
  ].map(([id,name,intro])=>button('<span><b>'+name+'</b><small>'+intro+'</small></span>'+icon('right'),'nav',id)).join('')}</div>`;
}
function primerStep(l,n,now){
  const pass=primerPassed(l);
  return `<button type="button" class="pr-step ${pass?'pr-done':''}" data-cmd="primer-open" data-x="${n}" aria-label="第 ${n} 课 ${l.short}${pass?'，自测通过':''}" ${n===now?'aria-current="step"':''}>
    ${pass?icon('check'):'<span>'+pad(n)+'</span>'}${l.short}${n===now?icon('arrow'):''}</button>`;
}
function primerRail(){
  const at=s.primer.at;
  return `<div class="pr-rail"><div class="spread"><b>零基础入门</b>${button(icon('back')+'学习路线','nav','home','link')}</div>
    ${primerProgress()}<details id="pr-outline"><summary>入门目录 · 12 课</summary><div>${primerStages.map(([title],i)=>
      '<h3>'+title+'</h3>'+primerLessons.slice(i*3,i*3+3).map((l,k)=>primerStep(l,3*i+k+1,at)).join('')).join('')}</div></details></div>`;
}
function primerLesson(){
  const n=s.primer.at,l=primerLessons[n-1],stage=Math.floor((n-1)/3);
  return `<div class="pr-layout">
    <div class="pr-sidebar">${primerRail()}</div>
    <article class="pr-reader">
      <div class="pr-suptitle">${primerStages[stage][0]}　/　第 ${pad(n)} 课</div>
      <h1>${primerHeading(l.title)}</h1>
      <p class="pr-idea">${annotated(l.idea,3,wordPrimerGroups[n-1][2])}</p>
      <section class="pr-example"><div class="pr-task"><b>${n<7?'模拟练习':'历史读图'}</b><span>${l.action}</span></div>
        ${primerDemo(l.demo)}${primerPractice(l.id)}
      </section>
      ${n===12?'':'<p class="pr-note">'+annotated(l.note,2,wordPrimerGroups[n-1][2])+'</p>'}
      <section id="pr-check">${primerQuiz(l)}</section>
      <details class="pr-notes" ${n===12||s.primer.notes[l.id]?'open':''}><summary>${n===12?'写下你的读图结论':'记点笔记'} · 可选</summary>
        <label>${n===12?'用一句话写下品种、周期、比较的两个价格和你还不能确定的事。':'用自己的话写下这一课学到了什么。'}
        <textarea rows="3" maxlength="2000" data-pr-note="${l.id}" placeholder="${n===12?'我观察的是…… 最高…… 收盘…… 还需要……':'保存在当前浏览器，可导出'}">${esc(s.primer.notes[l.id]||'')}</textarea></label>
        ${button(icon('copy')+'复制本课记录','primer-copy')}
      </details>
      <div class="pr-bottom" id="pr-bottom">${primerBottom(l)}</div>
      <details class="pr-more"><summary>继续了解这一课 · 资料来源</summary>
        ${button('相关案例 · '+basics[basicIndex(l.basic)].title,'basic-open',basicIndex(l.basic),'link')}
        ${l.refs.split(' ').map(key=>`<a href="${esc(references[key][1])}" target="_blank" rel="noreferrer">${esc(references[key][0])} ↗</a>`).join('')}
      </details>
    </article>
  </div>`;
}
function primerHeading(title){
  return esc(title).replace(/(裸 K|订单流|五分钟|一小时|比特币|一小部分|K 线|买到的东西)/g,'<span style="white-space:nowrap">$1</span>');
}
function primerBottom(l){
  const n=s.primer.at,passed=primerPassed(l),next=n<primerLessons.length?n+1:primerNext();
  return button(icon('back')+(n===1?'学习路线':'上一课'),n===1?'nav':'primer-open',n===1?'home':n-1,'link')+
    (next&&next!==n?button((n===primerLessons.length?'回到待完成的第 '+next+' 课':'下一课 · '+primerLessons[next-1].short)+icon('arrow'),'primer-open',next,passed?'primary':''):
    button((primerCount()===primerLessons.length?'完成入门，查看下一步':'查看学习路线')+icon('arrow'),'nav','home',passed?'primary':''));
}
function primerQuiz(l){
  const pair=s.primer.answers[l.id],answer=pair?.[1],ok=primerPassed(l);
  const choices=l.options.map((label,i)=>`<button type="button" data-cmd="primer-answer" data-x="${i}" aria-pressed="${answer===i}" class="pr-answer ${i===answer?ok?'right':'wrong':''}"><span>${'ABC'[i]}</span>${esc(label)}${i===answer?icon(ok?'check':'close'):''}</button>`);
  return `<span class="pr-suptitle">试一题</span><h2>${l.test}</h2>${choices.join('')}
    <div id="pr-feedback" role="status">${pair?`<div class="pr-feedback ${ok?'':'pr-retry'}"><b>${ok?(pair[0]===answer?'答对了':'订正正确'):'再想一想'}</b> ${l.feedback[answer]}${ok&&l.id==='read'?'<br>'+l.note:''}</div>`:''}</div>`;
}
function initPrimerLesson(){
  const id=primerLessons[s.primer.at-1].id;
  if(document.querySelector('.pr-calc')){
    updatePrimerCalc(id);
    document.querySelectorAll('.pr-calc input').forEach(el=>el.addEventListener('input',()=>updatePrimerCalc(id)));
  }
  initPrimerChart();
  if(window.matchMedia('(min-width: 941px)').matches){
    byId('pr-outline').open=true;
    const sidebar=document.querySelector('.pr-sidebar'),active=sidebar.querySelector('[aria-current]');
    if(active.offsetTop+active.offsetHeight>sidebar.clientHeight)sidebar.scrollTop=active.offsetTop-sidebar.clientHeight+72;
  }
}
function primerAction(cmd,x,control){
  const n=Number(x);
  if(cmd==='primer-menu')return primerMenu();
  if(cmd==='primer-open'&&validPrimerIndex(n)){
    if(byId('dictionary').open)byId('dictionary').close();
    s.primer.at=n;
    return route('primer');
  }
  if(page!=='primer')return;
  const l=primerLessons[s.primer.at-1];
  if(cmd==='primer-copy')return copy(coach+primerRecord(l,s.primer.at-1));
  if(cmd==='primer-pick')return checkPrimerPick(l.id);
  if(cmd==='primer-variant'){
    control.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===control)));
    const focus=l.id==='methods'?Number(byId('pr-result').querySelector('[data-history-picker]').value):undefined;
    byId('pr-result').innerHTML=primerVariant(l.id,n,focus);
  }
  if(cmd==='primer-answer'){
    s.primer.answers[l.id]=[s.primer.answers[l.id]?.[0]??n,n];
    const open=byId('pr-outline').open;
    const rail=document.querySelector('.pr-sidebar'),top=rail.scrollTop;
    rail.innerHTML=primerRail();
    byId('pr-outline').open=open;
    rail.scrollTop=top;
    byId('pr-check').innerHTML=primerQuiz(l);
    byId('pr-bottom').innerHTML=primerBottom(l);
    byId('pr-check').querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    const result=byId('pr-feedback');
    if(result.getBoundingClientRect().bottom>window.innerHeight)result.scrollIntoView({block:'nearest'});
    save();
  }
}
function primerRecord(l,i){
  const a=s.primer.answers[l.id],text=s.primer.notes[l.id];
  return '### 入门第 '+(i+1)+' 课 · '+l.title+'\n\n'+l.test+(a?'\n\n首答「'+l.options[a[0]]+'」　当前「'+l.options[a[1]]+'」　'+(primerPassed(l)?'通过':'待订正'):'　未答')+primerPickReport(l.id)+(text?'\n\n我的记录　'+text:'');
}
function primerReport(){
  const attempts=primerLessons.map((l,i)=>s.primer.answers[l.id]||s.primer.notes[l.id]||s.primer.picks[l.id]?primerRecord(l,i):'').filter(Boolean);
  return '## 零基础入门\n\n自测通过 '+primerCount()+' / '+primerLessons.length+'\n\n'+(attempts.join('\n\n')||'暂无记录')+'\n\n';
}
