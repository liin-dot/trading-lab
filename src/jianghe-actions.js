function jhSummary(id,r){
  const {rows,index,asset}=jhSlice(id);
  const pts=r.pts.map((i,k)=>i===null?'ABC'[k]+' 待标记':jhFacts(rows[i],k)+'（第 '+(i+1)+' 根，'+hTime(index-20+i)+' 开始）');
  return ['第 '+(id+1)+' 题 · '+asset+'/USDT · 1H · 截至 '+hTime(index+1)+' UTC，收 '+hm(rows[20][3]),
    pts.join('　'),'第 21 根　'+(jhKinds[r.kind]||'未选')+'　·　四小时判断　'+(jhCalls[r.call]||'未选'),
    '依据　'+(r.basis||'待填'),'撤销　'+(r.cancel||'待填'),'模拟方案　'+(r.plan||'待填')].join('\n');
}
function jhCaseText(id,r){
  const {index,rows}=jhSlice(id,r.shown);
  const lines=[r.at?'锁定于 '+r.at:'草稿 · 未提交',jhSummary(id,r)];
  if(r.at)lines.push('课堂参考　'+jhABC(rows).map((i,k)=>jhFacts(rows[i],k)+' 第 '+(i+1)+' 根').join('　')+'　'+jhKinds[jhKind(rows,jhABC(rows)[1])]);
  r.steps.slice(0,r.shown).forEach((v,i)=>lines.push(hTime(index+2+i)+' UTC　收 '+hm(rows[21+i][3])+'　补充　'+(v||'无')));
  if(r.shown===4)lines.push('期末变化　'+hPct(rows[24][3]/rows[20][3]-1)+'　复盘　'+(r.review||'未填'));
  else lines.push('仅看到后续 '+r.shown+' 小时，暂不提供未揭晓的走势。');
  return lines.join('\n');
}
function jhLessonText(j,k){
  const l=jhLessons[k],a=j.answers[k];
  return ['第 '+(k+1)+' 章 · '+l.title,l.quiz,
    a?'首答　'+l.choices[a[0]]+'　当前　'+l.choices[a[1]]:'自测未答',l.task,
    '换图验证　'+jhPractice[k].asset+'/USDT，截至 '+hTime(jhPractice[k].end+1)+' UTC。'+jhPractice[k].question,
    '作业　'+(j.notes[k]||'未填'),
    k===10?'模拟（现金、买价、失效卖价、预算、费率 %）　'+j.calc.join(' / ')+'\n'+jhCalcText(j.calc):'',
    '关联资料　'+l.refs.join(' · ')].filter(Boolean).join('\n');
}
function jhReport(){
  const j=s.jh,parts=[];
  const conditions=cnReport(j.conditions);
  if(conditions)parts.push(conditions);
  for(const k of jhLessons.keys())if(j.notes[k]||j.answers[k]||k===10&&String(j.calc)!==String(jhDefault().calc))parts.push(jhLessonText(j,k));
  for(const [id,r] of Object.entries(j.records))parts.push(jhCaseText(+id,r));
  for(const [key,note] of Object.entries(j.memos))if(note){
    const [test,asset,horizon,thin]=key.split('-');
    parts.push(jhStatText({...j,test:+test,asset,horizon:+horizon,thin:!!+thin}));
  }
  return parts.length?'## 江河裸 K 专项\n\n'+jhCreditText+'\n\n'+parts.join('\n\n')+'\n\n':'';
}
const jhCreditText='原作 交易员江河 · 整理 Trader_TX · CC BY-NC 4.0 · 非官方现货教学改编，选点与统计为课堂定义。\nhttps://creativecommons.org/licenses/by-nc/4.0/\nhttps://github.com/caszas/trader-jianghe-trading-system/tree/'+jhSource.rev;
function jhInput(t){
  const key=t.dataset.jh,j=s.jh,v=t.value;
  if(key==='find'){jhFind=v;byId('jh-files').innerHTML=jhSearchList(j.card);return}
  if(key==='lesson'||key==='blind')return jhAction(key,v,t);
  if(key==='note')j.notes[j.lesson]=v;
  else if(key==='memo')j.memos[jhMemoKey(j)]=v;
  else if(key.startsWith('cost')){
    j.calc[+key.at(-1)]=v;byId('jh-result').textContent=jhCalcText(j.calc);
  }else if(j.mode==='blind'){
    const r=j.records[j.blind]??=jhBlank();
    if(key.startsWith('point')&&!r.at){
      jhPoint=+key.at(-1);
      return jhAction('bar',v,t);
    }
    if(!r.at&&['basis','cancel','plan'].includes(key))r[key]=v;
    if(r.shown&&key==='step')r.steps[r.shown-1]=v;
    if(r.shown===4&&key==='review')r.review=v;
  }
  save();
}
function jhRefresh(control){
  const anchor=control.matches('select')?'[data-jh="'+control.dataset.jh+'"]':'[data-cmd="'+control.dataset.cmd+'"][data-x="'+control.dataset.x+'"]';
  const keep=[...byId('main').querySelectorAll('details')].map(e=>e.open);
  const top=control.getBoundingClientRect().top;
  render();
  byId('main').querySelectorAll('details').forEach((el,i)=>el.open=!!keep[i]);
  const fresh=byId('main').querySelector(anchor);
  if(fresh){
    window.scrollBy(0,fresh.getBoundingClientRect().top-top);
    fresh.focus({preventScroll:true});
  }
}
function jhAction(action,x,control){
  const j=s.jh,n=Number(x);
  const open=(mode)=>{j.mode=mode;jhPoint=0;route('jianghe')};
  if(action==='mode')return open(x);
  if(action==='lesson'){j.lesson=n;return open('lesson')}
  if(action==='blind'||action==='another'){
    j.blind=action==='another'?(j.blind+1)%jhCases.length:n;
    return open('blind');
  }
  if(action==='card'){
    if(j.mode!=='cards'||!jhMatches(jhFind).includes(x))jhFind='';
    j.card=x;open('cards');
    const active=byId('jh-files').querySelector('[aria-pressed=true]');
    if(active)active.parentNode.scrollTop=active.offsetTop-15;
    if(innerWidth<=800)byId('jh-article').scrollIntoView();
    return;
  }
  if(action==='structure')return openField('structure','field',1);
  if(action==='test'){j.test=n;return open('sample')}
  if(['asset','horizon','thin'].includes(action)){
    j[action]=action==='asset'?x:action==='thin'?!!n:n;
    jhRefresh(control);recordView();return;
  }
  if(action==='csv')return download('csv','\uFEFF'+jhCSV(j),'江河专项-'+j.asset+'-'+(j.test+1)+'-'+j.horizon+'h'+(j.thin?'-间隔24h':'-全部'));
  if(action==='copy'){
    const work=j.mode==='sample'?jhStatText(j):j.mode==='lesson'?jhLessonText(j,j.lesson):jhCaseText(j.blind,j.records[j.blind]||jhBlank());
    return copy(coach+work+'\n\n'+jhCreditText);
  }
  if(action==='phase'){
    document.querySelectorAll('[data-jh-stage]').forEach((e,i)=>e.hidden=i!==n);
    document.querySelectorAll('[data-cmd="jh-phase"]').forEach((e,i)=>e.setAttribute('aria-pressed',String(i===n)));
    return;
  }
  if(action==='answer'){
    const a=j.answers[j.lesson];
    j.answers[j.lesson]=[a?a[0]:n,n];
    const walk=document.querySelector('.jh-walk');
    jhRefresh(control);
    document.querySelector('.jh-walk').replaceWith(walk);
    return;
  }
  if(j.mode!=='blind')return;
  const r=j.records[j.blind]??=jhBlank();
  if(action==='lock'||action==='next'){
    if(action==='lock'){
      if(r.at)return;
      if(!jhReady(r))return flash('请按时间顺序标出 A、B、C，完成两项选择，写好依据、失效条件和方案。');
      r.at=utc();
    }else{
      if(!r.at||r.shown>=4)return;
      r.shown++;
    }
    render();
    const area=byId('jh-entry');
    area.setAttribute('tabindex','-1');area.focus({preventScroll:true});
    (r.shown?area.querySelector('[data-jh="step"]'):area).scrollIntoView({block:r.shown?'center':'start'});
    return;
  }
  if(r.at)return;
  if(action==='point')jhPoint=n;
  if(action==='bar'){
    const value=x===''?null:n;
    if(value!==null&&r.pts.some((v,i)=>i!==jhPoint&&v===value)){
      flash('每根柱只能标记一次。');return jhRefresh(control);
    }
    r.pts[jhPoint]=value;
    if(value!==null&&r.pts.includes(null))jhPoint=r.pts.indexOf(null);
  }
  if(action==='kind'||action==='call')r[action]=n;
  jhRefresh(control);
}
