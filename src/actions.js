document.addEventListener('input',e=>{
  const target=e.target,{bind,id,check}=target.dataset;
  if(target.dataset.prNote){s.primer.notes[target.dataset.prNote]=target.value;save();return}
  if(target.dataset.cn)return cnInput(target);
  if(target.dataset.jh)return jhInput(target);
  if(target.hasAttribute('data-history-picker'))return pointHistory(target.closest('.history-figure'),Number(target.value));
  if(target.hasAttribute('data-case-field')||target.hasAttribute('data-case-check')||target.hasAttribute('data-field-topic')||target.hasAttribute('data-field-note'))return fieldInput(target);
  if(target.hasAttribute('data-workshop-note')){s.workshop.notes[Number(target.dataset.workshopNote)]=target.value;save();return}
  if(target.dataset.firstNote){s.start.notes[target.dataset.firstNote]=target.value;save();return}
  if(target.dataset.work!==undefined)return workInput(target);
  if(target.dataset.guideId)return updateGuideButton();
  if(target.id==='word-find')return findWords(target.value);
  if(target.id==='find')return searchShelf(target.value);
  if(target.dataset.filter){
    s.library.browse[target.dataset.filter]=target.value;
    updateShelf();
    document.querySelector('[data-filter="'+target.dataset.filter+'"]').focus({preventScroll:true});
    return;
  }
  if(target.dataset.lab)return refreshLab(target);
  if(target.id==='bar'){bar=Number(target.value);draw();return}
  if(check){s.checks[check]=target.checked;if(!target.checked&&s.gates[s.week]){s.gates[s.week]=false;render()}save();return}
  if(!bind)return;
  if(bind==='drill')drill()[id]=target.value;
  else if(bind==='after')s.log[id].after=target.value;
  else s[bind][id]=target.value;
  if(!target.value.trim()&&((bind==='notes'&&s.done[id])||(bind==='reviews'&&s.gates[s.week]))){
    if(bind==='notes')s.done[id]=false;
    if(bind==='reviews')s.gates[s.week]=false;
    else if(/^\d+$/.test(id))s.gates[Math.floor(Number(id)/3)]=false;
    renderReading();document.querySelector('[data-bind="'+bind+'"][data-id="'+id+'"]').focus({preventScroll:true});
    flash('记录已清空，请重新完成');
  }
  save();
});
document.addEventListener('click',e=>{
  const control=e.target.closest('[data-cmd]');
  if(!control)return;
  const {cmd,x}=control.dataset,n=Number(x),item=activeItem(),i=item?.key,w=s.week;
  if(cmd.startsWith('primer-'))return primerAction(cmd,x,control);
  if(cmd.startsWith('cn-'))return cnAction(cmd.slice(3),x,control);
  if(cmd.startsWith('jh-'))return jhAction(cmd.slice(3),x,control);
  if(cmd.startsWith('lesson-'))return workshopAction(cmd,x,n,control);
  if(cmd.startsWith('basic-'))return basicAction(cmd,n,x);
  if(cmd.startsWith('field-'))return fieldAction(cmd,x,n);
  if(cmd.startsWith('work-'))return workAction(cmd,x);
  switch(cmd){
    case 'real-mark':return toggleRealStudy(x);
    case 'hist-next':case 'hist-back':{
      const holder=control.closest('.history-figure');
      return pointHistory(holder,Number(holder.querySelector('input').value)+(cmd==='hist-next'?1:-1));
    }
    case 'dictionary':return openDictionary(x);
    case 'peek':return enterPeek(n);
    case 'peek-change':return changePeek(n);
    case 'peek-open':byId('dictionary').close();return firstLesson(n);
    case 'words-back':return backToWords();
    case 'compare':return compareChoice(n);
    case 'screen-time':return screenTime(n,control);
    case 'screen-work':
      s.start.selected[0]='cash-a';firstLesson(3);
      byId('activity').scrollIntoView({block:'start'});byId('work-0').focus({preventScroll:true});return;
    case 'lookup-topic':byId('dictionary').close();return openStudy(x);
    case 'nav':return x==='library'?openShelf():x==='field'?route(s.field.mode):route(x);
    case 'shelf':return openShelf(x);
    case 'category':return openShelf('all',x);
    case 'guide':return showGuide();
    case 'path':return showGuide(x);
    case 'choose-topic':byId('guide').close();return openStudy(x);
    case 'add-path':return addPath();
    case 'shortcut':return searchShelf(x,true);
    case 'global-search':return searchShelf(s.library.browse.q,true);
    case 'study':return openStudy(x);
    case 'back-shelf':return backToShelf();
    case 'plan':return changePlan(x);
    case 'raise':return changePlan(x,-1);
    case 'lower':return changePlan(x,1);
    case 'system-lesson':return toWeek(Math.floor(n/3),n%3);
    case 'reset-lab':return resetLab();
    case 'weeks':byId('side').classList.toggle('expanded');return;
    case 'week':return toWeek(n);
    case 'tab':return toWeek(w,n);
    case 'case':return openCase(n);
    case 'quiz':{
      const top=byId('quiz').getBoundingClientRect().top;s.quiz[i]=n;
      if(n!==item.correct){s.done[i]=false;if(item.original)s.gates[Math.floor(i/3)]=false}
      renderReading();window.scrollBy(0,byId('quiz').getBoundingClientRect().top-top);
      document.querySelector('[data-cmd="quiz"][data-x="'+n+'"]').focus({preventScroll:true});return
    }
    case 'finish':
      if(!s.done[i]&&s.quiz[i]!==item.correct)return flash('请先完成上方自测并订正');
      if(!s.done[i]&&!s.notes[i]?.trim())return flash('请先写下练习答案');
      if(s.done[i]&&item.original)s.gates[Math.floor(i/3)]=false;
      s.done[i]=!s.done[i];renderReading();return flash(s.done[i]?'本课已完成，可继续下一项':'已恢复为草稿');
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
    case 'period':four=n===4;bar=-1;render();recordView();return;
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
    case 'copylesson':return copy(coach+topicText(item));
    case 'copyweek':return copy(coach+weekText(w));
    case 'copychart':return copy(coach+caseText(s.caseId));
    case 'copybook':return copy(coach+bookText());
    case 'copyver':return copy(coach+bookText(s.history[n]));
    case 'copylog':return copy(coach+logText(s.log[n]));
    case 'files':byId('file-summary').textContent='入门自测 '+primerCount()+' / '+primerLessons.length+'　·　基础自测 '+learnedCount()+' / '+basics.length+
      (s.jh.mode==='conditions'||Object.keys(s.jh.conditions.drills).length||Object.keys(s.jh.conditions.answers).length?'　·　条件论 '+cnProgress(s.jh.conditions):'');byId('files').showModal();return;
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
    s=b;writable=true;four=s.four===true;bar=-1;returnPosition=0;returnFocus='';jhPoint=0;jhFind='';
    byId('files').close();route(resumeView(s),true);flash('备份已载入');
  }catch{byId('files').close();flash('无法读取，请选择本课程导出的 JSON 备份')}
};
startReader();
