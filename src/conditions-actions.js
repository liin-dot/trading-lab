function cnRulesText(rules){
  return cnFields.map(([name],i)=>name+'　'+(rules[i]||'待写')).join('\n');
}
function cnDrillText(c,id){
  const m=cnSetup(cnCases[id]),r=c.drills[id]||cnBlank();
  const lines=['条件论逐根判断 · 第 '+(id+1)+' 题 · '+m.asset+'/USDT 现货 1H，截至 '+hTime(m.p+1+r.shown)+' UTC',
    '旧高 '+hm(m.level)+'，回踩 '+hTime(m.p)+' UTC 开始，高 '+hm(m.high)+'，低 '+hm(m.low)+'，收 '+hm(cnRow(m.asset,m.p)[3])+' USDT。'];
  for(let i=1;i<=r.shown;i++){
    const d=r.rounds[i-1],row=cnRow(m.asset,m.p+i);
    lines.push('第 '+i+' 根，'+hTime(m.p+i+1)+' UTC 结束，开高低收 '+row.map(v=>hm(v)).join(' / '));
    if(d){
      const {answer,why}=cnVerdict(m,i);
      lines.push('原判 · '+d.at+'　'+cnChoices[d.choice]+'　'+d.basis,'课堂核对　'+cnChoices[answer]+'。'+why);
    }else lines.push('草稿　'+(cnChoices[r.choice]||'未选')+'　'+r.basis);
  }
  lines.push(cnDone(c,id)?'复盘　'+(r.review||'待写'):'只讨论已揭晓的记录，请勿提前提供下一根。');
  return lines.join('\n');
}
function cnQuizText(c){
  return cnQuestions.flatMap(([q,labels],i)=>{
    const a=c.answers[i];
    return a?['自测 '+(i+1)+'　'+q+'\n首答　'+labels[a[0]]+'　当前　'+labels[a[1]]]:[];
  }).join('\n');
}
function cnMemoText(key,value){
  const [asset,k]=key.split('-'),tag=+k;
  return [cnCompare(asset,tag),...(tag===2?cnTags.slice(0,2).map(row=>row[1]):[]),cnTags[tag][1],...cnGroups(asset,tag).map((list,i)=>{
    const v=cnStats(list);
    return cnGroupLabels[i]+'　盈利 '+v.wins+' / '+v.n+'，占 '+v.rate+'，平均 '+v.avg+'，最大回撤 '+v.dd;
  }),'我的对照结论　'+(value||'待写')].join('\n');
}
function cnReport(c){
  const memos=Object.entries(c.memos).filter(([,value])=>value.trim());
  const sections=[cnQuizText(c),...Object.keys(c.drills).map(i=>cnDrillText(c,+i)),
    ...(memos.length?[cnSelection,cnExit,cnCost,...memos.map(([k,v])=>cnMemoText(k,v))]:[]),
    c.rules.some(t=>t.trim())?'条件论规则草稿\n'+cnRulesText(c.rules):'',
    ...c.versions.map((v,i)=>'规则 v'+(i+1)+' · '+v.at+'\n'+cnRulesText(v.rules))].filter(Boolean);
  return sections.length?['### 条件论 · 裸 K 纸面练习',cnProgress(c),...sections].join('\n\n'):'';
}
function cnInput(target){
  const c=s.jh.conditions,k=target.dataset.cn,v=target.value;
  if(k==='trial'||k==='pick')return cnAction(k,v,target);
  if(k==='memo')c.memos[cnMemoKey(c)]=v;
  else if(k.startsWith('rule'))c.rules[+k.slice(4)]=v;
  else{
    const r=c.drills[c.trial];
    if(!r)return;
    if(k==='basis'&&r.shown>r.rounds.length)r.basis=v;
    if(k==='review'&&cnDone(c,c.trial))r.review=v;
  }
  save();
}
function cnRefresh(control,to='',keepChart=false){
  const old=byId('main'),plot=keepChart&&old.querySelector('.history-figure');
  const open=[...old.querySelectorAll('details')].map(d=>d.open);
  const selector=control.dataset.cn?'[data-cn="'+control.dataset.cn+'"]':'[data-cmd="'+control.dataset.cmd+'"][data-x="'+control.dataset.x+'"]';
  const y=control.getBoundingClientRect().top;
  render();
  if(plot)old.querySelector('.history-figure').replaceWith(plot);
  old.querySelectorAll('details').forEach((d,i)=>d.open=!!open[i]);
  const fresh=old.querySelector(to||selector);
  if(fresh){
    if(to){
      if(!fresh.matches('button,select,input,textarea'))fresh.tabIndex=-1;
      fresh.scrollIntoView({block:'nearest'});
    }else window.scrollBy(0,fresh.getBoundingClientRect().top-y);
    fresh.focus({preventScroll:true});
  }
  recordView();
}
function cnAction(action,x,control){
  const c=s.jh.conditions,n=Number(x);
  if(action==='open'){
    if(byId('dictionary').open)byId('dictionary').close();
    if(x!=='')c.step=n;
    s.jh.mode='conditions';
    return route('jianghe');
  }
  if(action==='variant'){
    c.variant=n;return cnRefresh(control,'',true);
  }
  if(action==='answer'){
    const [k,j]=x.split('-').map(Number);
    c.answers[k]=[c.answers[k]?.[0]??j,j];
    return cnRefresh(control,'',true);
  }
  if(action==='phase'||action==='advance'){
    c.phase=action==='phase'?n:n+1;
    return cnRefresh(control,action==='advance'?'[data-cmd="cn-phase"][data-x="'+c.phase+'"]':'');
  }
  if(action==='trial'){
    c.trial=n;
    return cnRefresh(control,'[data-cn="trial"]');
  }
  if(action==='show'||action==='submit'||action==='choose'){
    const i=c.trial,r=c.drills[i]??=cnBlank();
    if(cnDone(c,i))return;
    if(action==='show'){
      if(r.shown!==r.rounds.length||r.shown!==n||r.shown>=3)return;
      r.shown++;
      return cnRefresh(control,'#cn-decision');
    }
    if(r.shown!==r.rounds.length+1)return;
    if(action==='choose'){
      r.choice=n;
      return cnRefresh(control,'',true);
    }
    if(r.shown!==n)return;
    if(r.choice===-1||!r.basis.trim())return flash('请先选一个处理方式，再写下比较依据。');
    r.rounds.push({choice:r.choice,basis:r.basis,at:utc()});
    r.choice=-1;r.basis='';
    return cnRefresh(control,'#cn-feedback .cn-logs>div:last-child',true);
  }
  if(action==='result'){
    c.revealed=!c.revealed;
    return cnRefresh(control,'#cn-ledger .cn-desk');
  }
  if(['asset','tag','group','pick','prev','next'].includes(action)){
    c.revealed=false;
    if(action==='asset'||action==='tag'){
      c[action]=action==='asset'?x:n;
      c.group=0;c.pick=0;
    }else if(action==='group'){
      c.group=n;c.pick=0;
    }else if(action==='pick')c.pick=n;
    else{
      const count=cnGroups(c.asset,c.tag)[c.group].length;
      c.pick=(c.pick+(action==='next'?1:-1)+count)%count;
    }
    return cnRefresh(control);
  }
  if(action==='csv')return download('csv','\uFEFF'+cnCSV(c.asset,c.tag),'条件论-'+c.asset+'-'+cnTags[c.tag][0]);
  if(action==='freeze'){
    const missing=c.rules.findIndex(v=>!v.trim());
    if(missing>=0){
      document.querySelector('[data-cn="rule'+missing+'"]').focus();
      return flash('请先写完「'+cnFields[missing][0]+'」。');
    }
    if(c.versions.at(-1)?.rules.every((v,i)=>v===c.rules[i]))return flash('草稿与上个版本相同。');
    c.versions.push({at:utc(),rules:c.rules.slice()});
    cnRefresh(control,'#cn-versions');
    return flash('已保存条件论规则 v'+c.versions.length+'。');
  }
  if(action==='copy'||action==='draft'||action==='version'){
    const part=action==='version'?'v'+(n+1)+' · '+c.versions[n].at+'\n'+cnRulesText(c.versions[n].rules):
      c.step===0?cnQuizText(c):c.step===1?cnDrillText(c,c.trial):
      c.step===2?[cnSelection,cnExit,cnCost,cnMemoText(cnMemoKey(c),c.memos[cnMemoKey(c)])].join('\n'):'我的规则草稿\n'+cnRulesText(c.rules);
    if(!part)return flash('可以先做一道自测，再复制给教练。');
    return copy(coach+'条件论 · '+cnSteps[c.step]+'\n'+part+'\n\n'+jhCreditText);
  }
}
