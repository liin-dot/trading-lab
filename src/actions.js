document.addEventListener('input',e=>{
  const target=e.target,{bind,id,check}=target.dataset;
  if(target.id==='bar'){bar=Number(target.value);draw();return}
  if(check){s.checks[check]=target.checked;if(!target.checked&&s.gates[s.week]){s.gates[s.week]=false;render()}save();return}
  if(!bind)return;
  if(bind==='drill')drill()[id]=target.value;
  else if(bind==='after')s.log[id].after=target.value;
  else s[bind][id]=target.value;
  if(!target.value.trim()&&((bind==='notes'&&s.done[id])||(bind==='reviews'&&s.gates[s.week]))){
    if(bind==='notes')s.done[id]=false;
    s.gates[s.week]=false;
    render();document.querySelector('[data-bind="'+bind+'"][data-id="'+id+'"]').focus({preventScroll:true});
    flash('记录已清空，请重新完成');
  }
  save();
});
document.addEventListener('click',e=>{
  const control=e.target.closest('[data-cmd]');
  if(!control)return;
  const {cmd,x}=control.dataset,n=Number(x),i=currentLesson(),w=s.week;
  switch(cmd){
    case 'nav':return route(x);
    case 'weeks':byId('side').classList.toggle('expanded');return;
    case 'week':return toWeek(n);
    case 'tab':return toWeek(w,n);
    case 'case':return openCase(n);
    case 'quiz':{
      const top=byId('quiz').getBoundingClientRect().top;s.quiz[i]=n;
      if(n!==lessons[i][8]){s.done[i]=false;s.gates[w]=false}
      render();window.scrollBy(0,byId('quiz').getBoundingClientRect().top-top);return
    }
    case 'finish':
      if(!s.done[i]&&s.quiz[i]!==lessons[i][8])return flash('请先完成上方自测并订正');
      if(!s.done[i]&&!s.notes[i]?.trim())return flash('请先写下作业');
      if(s.done[i])s.gates[w]=false;
      s.done[i]=!s.done[i];render();return flash(s.done[i]?'本课已完成，可继续下一项':'已恢复为草稿');
    case 'gate':
      if(!s.gates[w]){
        if(w<8&&[0,1,2].some(j=>!s.done[w*3+j]))return flash('本阶段还有作业未完成');
        if([0,1,2].some(j=>!s.checks[w+'-'+j])||!s.reviews[w]?.trim())return flash('核对三个标准，并写下验收记录');
      }
      s.gates[w]=!s.gates[w];render();return flash(s.gates[w]?'已记录自评结果':'已撤销验收');
    case 'lock':
      if(!drill().before.trim())return flash('写下判断和撤销条件后再锁定');
      drill().at=utc();render();return flash('已锁定。现在可逐根揭晓');
    case 'reveal':
      if(!drill().at)return flash('先写并锁定事前判断');
      if(drill().revealed<4)drill().revealed++;
      bar=-1;render();return;
    case 'retry':{
      const {past,at,action,before,after}=drill();
      if(!confirm('将原判和复盘归档，新记录会标为重做。继续吗？'))return;
      delete s.drills[s.caseId];drill().past=[...past,{at,action,before,after}];return openCase(s.caseId)
    }
    case 'period':four=n===4;bar=-1;render();return;
    case 'freeze':
      if(fields.some((_,k)=>!s.book[k]?.trim()))return flash('请先写完手册的八项内容');
      if(s.history.length&&bookText()===bookText(s.history.at(-1)))return flash('草稿与最新版本相同');
      s.history.push({...s.book,at:utc()});render();window.scrollTo(0,0);return flash('已保存手册 v'+s.history.length);
    case 'journal':
      s.draft.week=String(w+1);s.draft.mode='前向模拟';return route('log');
    case 'record':{
      const entry={...s.draft,at:utc(),after:''};
      document.querySelectorAll('select[data-bind="draft"]').forEach(el=>entry[el.dataset.id]=el.value);
      if(['chart','evidence','plan'].some(k=>!entry[k]?.trim()))return flash('请写下对象、证据和行动条件');
      if(entry.mode==='前向模拟'&&entry.version==='草稿')return flash('前向模拟需先在手册页冻结版本，或选课堂练习');
      s.log.push(entry);s.draft={week:entry.week,version:entry.version,mode:entry.mode};render();window.scrollTo(0,0);return flash('已保存到日志，可稍后补填结果');
    }
    case 'copylesson':return copy(coach+lessonText(i)+'\n'+[...practice[i]].map(c=>caseText(labels.indexOf(c))).filter(Boolean).join('\n\n'));
    case 'copyweek':return copy(coach+weekText(w));
    case 'copychart':return copy(coach+caseText(s.caseId));
    case 'copybook':return copy(coach+bookText());
    case 'copyver':return copy(coach+bookText(s.history[n]));
    case 'copylog':return copy(coach+logText(s.log[n]));
    case 'files':byId('files').showModal();return;
    case 'backup':return download('json',JSON.stringify(s,null,2));
    case 'report':return download('md',report());
    case 'import':byId('file').click();return;
    case 'close':control.closest('dialog').close();return;
  }
});
byId('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  try{
    const b=readBackup(await file.text());
    if(!confirm('载入后会替换此浏览器中的全部学习记录。建议先导出备份。确定载入？'))return;
    s=b;writable=true;byId('files').close();route('course');flash('备份已载入');
  }catch{byId('files').close();flash('无法读取，请选择本课程导出的 JSON 备份')}
};
render();
