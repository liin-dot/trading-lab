const progressLabels=['未开始','学习中','已完成'];
const libraryModes={categories:'技术分类',all:'全部课程',plan:'我的清单',recent:'学习记录'};
let returnPosition=0,returnFocus='';
const activeItem=()=>catalog[page==='study'?s.library.current:'l'+(currentLesson()+1)];
const selectedCategory=()=>categories.find(c=>c.id===s.library.browse.category);
function visitTopic(id){
  const lib=s.library;
  lib.recent=[id,...lib.recent.filter(k=>k!==id)];
}
function lessonStatus(id){
  const k=catalog[id].key;
  return s.done[k]?2:s.notes[k]?.trim()||s.quiz[k]!==undefined||s.library.recent.includes(id)?1:0;
}
function startedIds(){
  return [...new Set([...s.library.recent,...allIds.filter(id=>lessonStatus(id)>0)])];
}
function backToLesson(){
  return s.library.returnToStudy&&catalog[s.library.current]?button(icon('back')+'返回选学课程','nav','study'):button('返回系统课','nav','course');
}
function completed(ids){return ids.filter(id=>s.done[catalog[id].key]).length}
function filterIds(){
  const {mode,q,level,status}=s.library.browse;
  const base=mode==='plan'?s.library.plan:mode==='recent'?startedIds():allIds,group=selectedCategory();
  const ids=base.filter(id=>(!group||catalog[id].category===group)&&
    (level===''||catalog[id].level===Number(level))&&(status===''||lessonStatus(id)===Number(status)));
  return searchIds(ids,q);
}
function openShelf(mode='categories',category='',q=''){
  s.library.browse={...defaultBrowse(),mode,category,q};
  returnPosition=0;returnFocus='';
  route('library');
}
function openStudy(id){
  if(!Object.hasOwn(catalog,id))return;
  if(page==='library'){
    returnPosition=window.scrollY;returnFocus=id;
  }
  s.library.current=id;visitTopic(id);
  route('study');
}
function backToShelf(){
  route('library');
  const anchor=document.querySelector('.open-topic[data-x="'+returnFocus+'"]');
  if(anchor)anchor.focus({preventScroll:true});
  window.scrollTo(0,returnPosition);
}
function planButton(id,small=false){
  const added=s.library.plan.includes(id),label=added?'移出清单':'加入清单';
  return `<button type="button" class="plan-button ${added?'added ':''}${small?'mini':''}" title="${label}" aria-label="${label} · ${catalog[id].title}" aria-pressed="${added}" data-cmd="plan" data-x="${id}">${icon('bookmark')}${small?'':added?'已加入清单':label}</button>`;
}
function changePlan(id,offset=0){
  const plan=s.library.plan,i=plan.indexOf(id);
  if(offset){
    const j=i+offset;
    if(i<0||j<0||j>=plan.length)return;
    [plan[i],plan[j]]=[plan[j],plan[i]];
  }else{
    if(i<0)plan.push(id);else plan.splice(i,1);
    flash(i<0?'已加入我的清单':'已移出清单，学习记录保留');
  }
  save();
  if(page==='study'){
    document.querySelector('.plan-button').outerHTML=planButton(id);
    byId('study-side').innerHTML=lessonNavigator(catalog[id]);
    byId('next-in-study').outerHTML=studyNext(catalog[id]);
  }else updateShelf();
  const cmd=offset===1?'lower':offset===-1?'raise':'plan';
  const newBtn=document.querySelector('[data-cmd="'+cmd+'"][data-x="'+id+'"]:enabled')||
    document.querySelector('[data-cmd="plan"][data-x="'+id+'"]');
  newBtn?.focus({preventScroll:true});
}
function libraryTabs(){
  const {mode}=s.library.browse;
  const counts={all:allIds.length,plan:s.library.plan.length,recent:startedIds().length};
  const last=startedIds()[0];
  return `<div class="shelf-bar"><nav aria-label="选课方式" class="shelf-tabs">${Object.entries(libraryModes).map(([key,name])=>
    `<button type="button" data-cmd="shelf" data-x="${key}" aria-pressed="${mode===key}">${name}${key in counts?`<span>${counts[key]}</span>`:''}</button>`).join('')}</nav>
    ${last?`<button class="resume" data-cmd="study" data-x="${last}">继续学习<span>${catalog[last].title}</span>${icon('arrow')}</button>`:''}
    </div>`;
}
function library(){
  const {q}=s.library.browse;
  return `<section class="library">
    <div class="shelf-head">
      <div class="shelf-title"><div class="title-line"><h1>交易技术课库</h1>${button('按问题选课'+icon('right'),'guide','','guide-open')}</div>
        <div class="shelf-stats"><span>${categories.length} 个分类</span><span>${allIds.length} 节课</span><span>已完成 ${completed(allIds)} 课</span></div>
      </div>
      <div class="shelf-search">
        <label class="searchbox">${icon('search')}<input id="find" type="search" maxlength="100" aria-label="搜索课程、指标或流派" placeholder="搜索课程、指标或流派" value="${esc(q)}" autocomplete="off" spellcheck="false"></label>
        <div class="shortcuts"><span>试试</span>${['EMA','VWAP','缠论','ETH/BTC'].map(t=>button(t,'shortcut',t)).join('')}</div>
      </div>
    </div>
    <div class="shelf-basics">${button(icon('start')+(s.start.at||learnedCount()?'继续入门 · '+basics[s.start.at].title:'刚接触交易？从一笔买卖开始')+icon('right'),'nav','start','link')}${dictionaryButton()}</div>
    <div id="shelf-toolbar">${libraryTabs()}</div>
    <div id="shelf-content">${shelfContent()}</div>
    <div class="system-banner"><div>${icon('course')}<div><h3>跟着系统课练习</h3><p>从读图到复盘，用 12 个阶段练习一套顺势回踩规则。与技术库共用 24 课的作业和进度。</p></div></div>
      ${button((gatesCount()||doneCount()||s.week?'继续系统课':'查看系统课')+icon('arrow'),'nav','course')}</div>
  </section>`;
}
function categoryTile(c){
  const count=completed(c.ids),total=c.ids.length;
  return `<button type="button" data-cmd="category" data-x="${c.id}" class="tile tone-${c.index%4}">
    <span class="tile-top"><span class="tile-count">${count?'完成 '+count+'/'+total:total+' 节课'}</span>${categoryArt(c.id)}</span>
    <strong>${c.title}</strong><span class="tile-description">${c.goal}</span>
    <span class="tile-foot"><span>${c.sample}</span>${icon(count===total?'check':'arrow')}</span>
    ${count?`<span class="tile-progress" style="width:${count/total*100}%"></span>`:''}
  </button>`;
}
function filterSelect(field,name,options){
  const value=s.library.browse[field];
  return `<select data-filter="${field}" aria-label="${name}"><option value="">${name}</option>${options.map(([v,t])=>`<option value="${v}" ${String(v)===value?'selected':''}>${t}</option>`).join('')}</select>`;
}
function shelfContent(){
  const {mode,q,level,status,category}=s.library.browse;
  if(mode==='categories')return `<div class="tiles">${categories.map(categoryTile).join('')}</div>`;
  const group=selectedCategory(),results=filterIds(),plan=mode==='plan',recent=mode==='recent';
  const filtered=!!(q||level||status||category);
  const emptyPlan=plan&&!s.library.plan.length,emptyRecent=recent&&!startedIds().length;
  if(emptyPlan||emptyRecent)return `<div class="empty"><h2>${emptyPlan?'还没有选课':'还没有学习记录'}</h2><p>${emptyPlan?'打开感兴趣的课程，点「加入清单」，就能在这里跨分类排序。':'打开课程后，这里会按最近学习的顺序保留记录。'}</p>${button('去选课'+icon('arrow'),'shelf','categories','primary')}</div>`;
  const heading=plan||recent?libraryModes[mode]:group?group.title:q?'搜索结果':'全部课程';
  const intro=plan?'按自己的顺序选学。移出清单会保留作业和笔记。':recent?'最近打开的课排在前面，作业与自测自动保存。':group?group.goal:'输入多个关键词可组合查找，按空格分隔。';
  const list=results.map(id=>courseRow(id,plan&&!filtered)).join('');
  const found=mode==='all'&&!category&&!level&&!status?foundationMatches(q).slice(0,3):[];
  const simpler=found.length?`<div class="found-basic"><strong>从基础学</strong>${found.map(i=>button(basics[i].title+icon('right'),'basic-open',i)).join('')}</div>`:'';
  return `${simpler}<div class="listing"><div class="spread listing-title"><div>
    <h2>${heading} <small role="status">${results.length} 课</small></h2><p>${intro}</p></div>
    <div class="filters">${filterSelect('category','全部分类',categories.map(c=>[c.id,c.title]))}
    ${filterSelect('level','难度',levels.map((v,i)=>[i,v]))}${filterSelect('status','进度',progressLabels.map((v,i)=>[i,v]))}
    ${filtered?button('清除筛选','shelf',mode,'link'):''}</div>
    </div>
    ${plan&&filtered?'<p class="tiny">清除筛选后可调整课程顺序。</p>':''}
    ${list?'<div class="course-list">'+list+'</div>':`<div class="empty"><h3>${found.length?'这个问题可以先看上面的入门课':'没有匹配的课程'}</h3><p>换一个关键词，或者扩大查找范围。</p>${button('清除筛选','shelf',mode,'primary')}${q&&(group||plan||recent)?button('搜索整个技术库','global-search'):''}</div>`}
    </div>`;
}
function courseRow(id,allowSort){
  const item=catalog[id],status=lessonStatus(id),index=s.library.plan.indexOf(id);
  const move=(cmd,name,symbol,disabled)=>`<button type="button" data-cmd="${cmd}" data-x="${id}" aria-label="${name} · ${item.title}" title="${name}" ${disabled?'disabled':''}>${icon(symbol)}</button>`;
  const sorting=allowSort?`<div class="sort-controls"><span>${pad(index+1)}</span><div>${move('raise','上移','up',!index)}${move('lower','下移','down',index===s.library.plan.length-1)}</div></div>`:'';
  return `<div class="course-row">${sorting}<button type="button" class="open-topic" data-cmd="study" data-x="${id}">
    <span class="row-copy"><span class="meta"><span>${item.category.title}</span> · ${levels[item.level]}${item.original?' · 系统课 '+(item.key+1):''}</span>
    <strong>${item.title}</strong><span class="row-goal">${firstRead[id].question}</span></span>
    <span class="status status-${status}">${progressLabels[status]}</span>${icon('right')}</button>${planButton(id,true)}</div>`;
}
function updateShelf(){
  byId('shelf-toolbar').innerHTML=libraryTabs();
  byId('shelf-content').innerHTML=shelfContent();
  save();recordView();
}
function searchShelf(q,global=false){
  const lib=s.library;
  const {mode}=lib.browse;
  if(global||mode==='categories'||mode==='plan'&&!lib.plan.length||mode==='recent'&&!startedIds().length){
    lib.browse={...defaultBrowse(),mode:'all'};
  }
  lib.browse.q=q;
  if(byId('find').value!==q)byId('find').value=q;
  updateShelf();
}
function activeSequence(item){
  const lib=s.library;
  const plan=lib.browse.mode==='plan'&&lib.plan.includes(item.id);
  return plan?{title:'我的清单',ids:lib.plan}:{title:item.category.title,ids:item.category.ids};
}
function studyNext(item){
  const {ids}=activeSequence(item),next=ids[ids.indexOf(item.id)+1];
  return `<span id="next-in-study">${next?button((ids===s.library.plan?'清单下一课':'同类下一课')+icon('arrow'),'study',next,'link'):button('返回选课','back-shelf','','link')}</span>`;
}
function lessonNavigator(item){
  const {title,ids}=activeSequence(item);
  const related=relatedIds(item.id).filter(id=>!ids.includes(id)).slice(0,4);
  function line(id){
    const current=id===item.id,st=lessonStatus(id);
    return `<button class="chapter-link" data-cmd="study" data-x="${id}" ${current?'aria-current="step"':''}><span class="mark mark-${st}">${st===2?icon('check'):''}</span>${catalog[id].title}</button>`;
  }
  return `<div class="unit-nav"><div class="spread"><strong>${title}</strong><small>${completed(ids)} / ${ids.length} 课</small></div>
    <progress aria-label="${title}完成进度" value="${completed(ids)}" max="${ids.length}"></progress>
    <div class="chapter-links">${ids.map(line).join('')}</div>
    ${related.length?`<h3>相关课程</h3>${related.map(line).join('')}`:''}
    ${item.original?button('在系统课中打开'+icon('arrow'),'system-lesson',item.key,'jump'):''}</div>`;
}
function study(){
  const item=catalog[s.library.current],{category}=item;
  const mode=s.library.browse.mode;
  const label=mode==='plan'?'我的清单':mode==='recent'?'学习记录':s.library.browse.q?'搜索结果':mode==='categories'?'技术分类':'课程列表';
  return `<div class="spread breadcrumbs"><div class="row">${button(icon('back')+label,'back-shelf','','link')}<span class="divider">/</span>${button(category.title,'category',category.id,'link')}</div>${planButton(item.id)}</div>
    <div class="study-layout"><article>${lesson(item,true)}</article>
    <aside id="study-side" aria-label="本组和相关课程">${lessonNavigator(item)}</aside></div>`;
}
let chosenPath=pathways[0];
function showGuide(id){
  chosenPath=pathways.find(p=>p.id===id)||chosenPath;
  const dialog=byId('guide');
  byId('guide-choices').innerHTML=pathways.map(p=>`<button type="button" data-cmd="path" data-x="${p.id}"
    aria-pressed="${p.id===chosenPath.id}">${p.title}</button>`).join('');
  const {goal,ids}=chosenPath;
  byId('guide-details').innerHTML=`<p>${goal}</p>
    ${ids.map(id=>{
      const t=catalog[id],added=s.library.plan.includes(id);
      return `<div class="guide-row"><input type="checkbox" data-guide-id="${id}" aria-label="选择 ${t.title}" checked ${added?'disabled':''}>
        ${button(t.title,'choose-topic',id,'link')}<small>${added?'已在清单':levels[t.level]}</small></div>`;
    }).join('')}
    <div class="spread guide-foot"><span class="tiny">保留清单中原有的课程和顺序</span>${button('加入清单','add-path','','primary')}</div>`;
  updateGuideButton();
  if(!dialog.open)dialog.showModal();
  else dialog.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
}
function selectedPathIds(){
  return [...document.querySelectorAll('#guide input:checked:enabled')].map(el=>el.dataset.guideId);
}
function updateGuideButton(){
  const n=selectedPathIds().length,b=byId('guide').querySelector('[data-cmd=add-path]');
  b.textContent=n?'加入清单（'+n+' 课）':'查看我的清单';
}
function addPath(){
  const chosen=selectedPathIds();
  s.library.plan.push(...chosen);
  byId('guide').close();
  openShelf('plan');
  if(chosen.length)flash('已加入 '+chosen.length+' 课，可用上下箭头调整顺序');
}
