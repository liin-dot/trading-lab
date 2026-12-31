'use strict';
const key='studio.spot-reading.v1';
const byId=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const utc=()=>new Date().toISOString().slice(0,16).replace('T',' ')+' UTC';
const defaultBrowse=()=>({mode:'categories',category:'',q:'',level:'',status:''});
const emptyLibrary=()=>({browse:defaultBrowse(),plan:[],recent:[],current:'',returnToStudy:false});
const empty=()=>({v:1,notes:{},quiz:{},done:{},gates:{},reviews:{},checks:{},drills:{},book:{},history:[],log:[],draft:{},week:0,tab:0,caseId:0,library:emptyLibrary(),start:emptyStart(),field:emptyField(),workshop:emptyWorkshop(),jh:jhDefault(),primer:emptyPrimer()});
let writable=true;
let s=empty();
function restoreProgress(){
  try {const raw=localStorage.getItem(key);if(raw)s=readBackup(raw,true)}catch{writable=false}
  page=resumeView(s);four=s.four===true;
}
// Keep the v1 week index as the stage number so earlier notes and backups still open.
function resumeView(data){
  if(data.view==='study'&&data.library.current)return 'study';
  return ['primer','start','library','course','chart','book','log','screen','field','sample','seminar','workshop','jianghe'].includes(data.view)?data.view:'home';
}
let page='home', four=false, bar=-1, timer;
const icons={
  jianghe:'M3 19 9 5l6 10 6-12M3 22h18',
  start:'M2 9l10-5 10 5-10 5L2 9zm4 2v6q6 5 12 0v-6m4-2v7',
  field:'M3 19V5M3 19h18M6 15l5-6 4 3 5-8M16 4h4v4',
  library:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15.5 15.5 21 21',
  bookmark:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z',
  back:'M20 12H4m6-6-6 6 6 6',
  right:'m9 6 6 6-6 6',
  up:'m6 15 6-6 6 6',down:'m6 9 6 6 6-6',
  close:'M6 6l12 12M6 18 18 6',
  course:'M3 5q4-2 9 1 5-3 9-1v15q-4-2-9 0-5-2-9 0z M12 6v14',
  chart:'M5 3v4m0 8v6M3 7h4v8H3zM12 2v2m0 8v6M10 4h4v8h-4zM19 6v4m0 7v4m-2-11h4v7h-4z',
  book:'M6 3h13v18H6q-2 0-2-2V5q0-2 2-2M4 18h15M9 7h6M9 11h4',
  log:'M5 5h14v16H5z M9 3h6v4H9zM9 12h6M9 16h5',
  menu:'M3 6h18M3 12h18M3 18h18',arrow:'M4 12h16m-6-6 6 6-6 6',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',check:'M4 12l5 5L20 6',
  clock:'M12 7v5l4 2M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
  copy:'M8 8h12v13H8zM4 16H3V3h12v1'
};
function icon(name){return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`}
function button(label,cmd,x='',style=''){return `<button type="button" class="${style}" data-cmd="${cmd}" data-x="${x}">${label}</button>`}
function field(group,id,label,hint='',rows=4,val=null){
  const text=val??s[group]?.[id]??'';
  return `<label class="field">${label}<textarea rows="${rows}" data-bind="${group}" data-id="${id}" maxlength="16000" placeholder="${esc(hint)}">${esc(text)}</textarea></label>`;
}
function flash(msg){const el=byId('toast');el.textContent=msg;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3500)}
function save(){
  s.view=page;s.four=four;
  try{if(writable)localStorage.setItem(key,JSON.stringify(s))}catch{writable=false}
  byId('storage').textContent=writable?'仅保存在当前浏览器':'当前无法保存，请导出备份';
  byId('storage').classList.toggle('error',!writable);
  byId('warning').hidden=writable;
}
function readBackup(raw,onStartup=false){
  const b=JSON.parse(raw);
  if(!b||b.v!==1||!Number.isInteger(b.week)||b.week<0||b.week>11||!Number.isInteger(b.tab)||b.tab<0||b.tab>3||!Number.isInteger(b.caseId)||!sets[b.caseId])throw Error();
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
  const flat=x=>obj(x)&&Object.values(x).every(v=>typeof v==='string');
  for(const k of ['notes','reviews','book','draft']) if(!flat(b[k]))throw Error();
  for(const k of ['done','gates','checks'])if(!obj(b[k])||Object.values(b[k]).some(v=>typeof v!=='boolean'))throw Error();
  if(!obj(b.quiz)||Object.values(b.quiz).some(v=>![0,1,2].includes(v)))throw Error();
  if(!obj(b.drills)||Object.values(b.drills).some(d=>!obj(d)||!Array.isArray(d.past)||!d.past.every(flat)||![0,1,2,3,4].includes(d.revealed)||['before','after','at','action'].some(k=>typeof d[k]!=='string')))throw Error();
  if(!Array.isArray(b.log)||!b.log.every(flat)||!Array.isArray(b.history)||!b.history.every(flat))throw Error();
  if(b.library===undefined){
    // An existing system course stays at its current lesson. The library is also available in navigation.
    b.library=emptyLibrary();
    if(b.week<8&&b.tab<3)b.library.recent.push('l'+(b.week*3+b.tab+1));
    if(!b.view)b.view='course';
    if(onStartup&&b.view==='course')b.view='library';
  }else{
    const lib=b.library,known=id=>typeof id==='string'&&Object.hasOwn(catalog,id);
    const validIds=a=>Array.isArray(a)&&a.every(known)&&new Set(a).size===a.length;
    if(!obj(lib)||!validIds(lib.plan)||!validIds(lib.recent)||!obj(lib.browse)||
      (lib.current!==''&&!known(lib.current))||typeof lib.returnToStudy!=='boolean')throw Error();
    const {mode,category,q,level,status}=lib.browse;
    if(!['categories','all','plan','recent'].includes(mode)||
      !(category===''||categories.some(c=>c.id===category))||typeof q!=='string'||q.length>100||
      !['','0','1','2'].includes(level)||!['','0','1','2'].includes(status))throw Error();
  }
  if(b.start===undefined){
    b.start=emptyStart();
    if(onStartup&&b.view==='library')b.view='start';
  }
  validateStart(b.start);
  if(b.primer===undefined)b.primer=emptyPrimer();
  validatePrimer(b.primer);
  if(b.workshop===undefined)b.workshop=emptyWorkshop();
  validateWorkshop(b.workshop);
  if(b.jh===undefined)b.jh=jhDefault();
  if(obj(b.jh)&&b.jh.conditions===undefined)b.jh.conditions=cnDefault();
  jhValidate(b.jh);
  if(b.field===undefined)b.field=emptyField();
  validateField(b.field);
  if(['field','sample','seminar'].includes(b.view)&&b.view!==b.field.mode)throw Error('Invalid reading mode');
  return b;
}
function currentLesson(){return s.week*3+Math.min(2,s.tab)}
const doneCount=()=>lessons.filter((l,i)=>s.done[i]).length;
const gatesCount=()=>[...stages,...forward].filter((_,i)=>s.gates[i]).length;
const checked=(k)=>!!s.checks[k];
function drill(i=s.caseId){
  return s.drills[i]??={before:'',after:'',at:'',action:'等待',revealed:0,past:[]};
}
function route(target,replace=false){
  if(byId('course-menu').open)byId('course-menu').close();
  rememberScroll();
  if(!replace&&['book','log','chart'].includes(target)&&['study','course','library'].includes(page))s.library.returnToStudy=page==='study';
  if(['primer','home','library','study','course','start','screen','field','sample','seminar','workshop','jianghe'].includes(target))s.library.returnToStudy=false;
  page=target;render();window.scrollTo(0,0);
  byId('main').focus({preventScroll:true});
  recordView(!replace);
}
function toWeek(w,t){
  s.week=w;s.tab=t??(w<8?[0,1,2].find(i=>!s.done[w*3+i])??3:0);
  if(w<8&&s.tab<3)visitTopic('l'+(currentLesson()+1));
  route('course');
}
function openCase(i){s.caseId=i;bar=-1;four=false;save();route('chart')}
function render(){
  const tab=page==='study'?'library':['screen','workshop'].includes(page)?'start':['sample','seminar'].includes(page)?'field':page;
  renderReaderHeader(tab);
  byId('main').innerHTML=({home:primerHome,primer:primerLesson,start:starter,screen:screenReader,workshop:workshopPage,field:fieldPage,sample:fieldPage,seminar:fieldPage,library,study,course,chart,book,log,jianghe:jhPage})[page]();
  if(page==='primer')initPrimerLesson();
  if(page==='start'){
    const active=byId('start-side').querySelector('[aria-current]');
    if(active&&active.offsetTop+active.clientHeight>byId('start-side').clientHeight)byId('start-side').scrollTop=Math.max(0,active.offsetTop-120);
  }
  if(page==='chart')draw();
  save();
}
// Preserve the open solution and adjusted example when grading.
function renderReading(){
  const opened=[...document.querySelectorAll('.reading details')].map(d=>d.open);
  const demo=byId('example-lab'),sample=document.querySelector('main .real-study');
  render();
  document.querySelectorAll('.reading details').forEach((d,i)=>d.open=opened[i]);
  if(demo&&byId('example-lab'))byId('example-lab').replaceWith(demo);
  if(sample)document.querySelector('main .real-study')?.replaceWith(sample);
}
function course(){
  const w=s.week, title=[...stages,...forward];
  const list=title.map(([t],i)=>`${i===0?'<h3>建立规则</h3>':i===8?'<h3>前向模拟</h3>':''}
    <button class="week ${i===w?'chosen':''}" data-cmd="week" data-x="${i}" ${i===w?'aria-current="step"':''}>
      <span>${pad(i+1)}</span>${t}${s.gates[i]?icon('check'):i===w?'<b></b>':''}</button>`).join('');
  return `<div class="layout">
    <aside id="side"><div class="spread"><strong>系统课</strong><small>${gatesCount()} / 12 阶段</small></div>
    <progress aria-label="已通过阶段自评" max="12" value="${gatesCount()}"></progress>${list}<p class="tiny">已完成 ${doneCount()} / 24 课</p></aside>
    <article><div class="compact">${button(icon('menu')+' 选择阶段','weeks')}<b>第 ${w+1} 阶段 · ${title[w][0]}</b></div>
    <div class="overview"><span class="eyebrow">第 ${pad(w+1)} 阶段　 /　${w<8?'建立规则':'前向模拟'} </span>
    <h1>${title[w][0]}</h1><p>${title[w][1]}</p>
    <div class="row"><span>${icon('course')}自主进度</span><span>${icon('book')}${w<8?title[w][2]:'观察日志与复盘'}</span></div>
    <div class="graphic" aria-hidden="true">${motif(w)}</div></div>
    ${w<8?`<nav class="tabs" aria-label="阶段任务">${[1,2,3].map(n=>'第 '+(w*3+n)+' 课').concat('阶段验收').map((t,i)=>button(((i===3?s.gates[w]:s.done[w*3+i])?'✓ ':'')+t,'tab',i,s.tab===i?'selected':'')).join('')}</nav>`:''}
    ${w>=8?forwardPage():s.tab===3?gate():lesson()}
    </article></div>`;
}
function motif(w){
  const vals=candles(w%sets.length).slice(0,18),min=Math.min(...vals.map(v=>v.l)),max=Math.max(...vals.map(v=>v.h));
  const y=p=>135-(p-min)/(max-min)*96;
  return `<svg viewBox="0 0 300 175" fill="none"><path d="M0 30H300M0 65H300M0 100H300M0 135H300M40 0V175M110 0V175M180 0V175M250 0V175" stroke="#afc9bd" opacity=".2" stroke-dasharray="3 4"/>${vals.map(({o,c,h,l},i)=>`<g stroke="${c>o?'#f2c486':'#92d2bf'}" fill="${c>o?'#f2c486':'#204b47'}"><path d="M${15+i*15} ${y(h)}V${y(l)}"/><rect x="${11+i*15}" y="${y(Math.max(o,c))}" width="8" height="${Math.max(2,Math.abs(y(c)-y(o)))}" rx="1"/></g>`).join('')}</svg>`
}
function lesson(item=catalog['l'+(currentLesson()+1)],standalone=false){
  const {key:i,id,original,title,goal,idea,example,task,output,question,options,correct,why,links}=item,a=s.quiz[i];
  const systemHint=i===0?'观察对象和数据截止点…\n我看到的两个数字…\n我的解释…\n我会等到…\n只有发生…才继续\n若…或到期就撤销\n揭晓后我是否遵守了判断…':'只记录模拟数据和判断过程。切换页面时会保留草稿。';
  const answer=field('notes',i,'我的答案',original?systemHint:'列出计算或判断过程，写下依据和仍不能确定的部分。',i===0?8:5);
  const label=standalone?levels[item.level]+(original?'　·　系统课第 '+(i+1)+' 课':'　·　独立专题'):'第 '+pad(i+1)+' 课　·　'+(i===0?'起点诊断':'读图与决策');
  return `<section class="sheet reading">
    <div class="spread"><span class="eyebrow ink">${label}</span>${s.done[i]?'<b class="pass">✓ 已完成</b>':original?button('去读图 '+practice[i][0]+icon('arrow'),'case',labels.indexOf(practice[i][0]),'jump'):''}</div>
    <${standalone?'h1':'h2'}>${title}</${standalone?'h1':'h2'}>
    ${introduction(id)}
    ${realExample(id)}
    <p class="lead"><strong>这节课练什么</strong>　${goal}</p>
    ${original&&standalone?`<p class="hint"><strong>选学提示</strong>${selfStudyHints[i]}</p>`:''}
    <h3>具体怎么做</h3><p>${annotated(idea)}</p>
    <div class="example"><h4>${Object.hasOwn(realStudies,id)?'换成模拟数字试一试':'看一个例子'}</h4><p>${example}</p></div>
    ${original?stepExample(id):illustrate(id)}
    ${original?'':`<p class="caution"><strong>容易误判</strong>${item.caution}</p>`}
    <section class="topic-defense"><h3>方法辨析</h3><p>${firstRead[id].oral}</p><details><summary>核对推理</summary><p>${firstRead[id].criteria}</p></details></section>
    ${studyLink(id)}
    ${['l16','l17','l18'].includes(id)?cnLink('条件论 · 用裸 K 写一套回踩规则'):''}
    <h3>动手练习</h3><p>${task}</p>
    ${original?`<div class="row">${[...practice[i]].map((c,j)=>button(icon('chart')+'读图 '+c,'case',labels.indexOf(c),j?'':'primary')).join('')}${i>=15?button('写入手册','nav','book'):''}</div>
    <details><summary>如何练习和续学</summary><p>可以先读示例，也可以直接做题。看图时先写判断，再揭晓走势。随时可以暂停，回来后接着写草稿或复盘。想检查是否掌握，就换一张没看过的图独立重做，找一个反例。</p></details>`:
    answer+`<details class="solution"><summary>核对练习思路与答案</summary><p>${item.solution}</p></details>`}
    <div id="quiz" class="quiz"><h3>自测 · ${question}</h3>
    ${options.map((v,j)=>button(`<span>${'ABC'[j]}</span>${v}`,'quiz',j,'option '+(a===j?(a===correct?'right':'wrong'):''))).join('')}
    <div aria-live="polite">${a===undefined?'':a===correct?`<p class="pass">回答正确。${why}</p>`:`<p class="error">核对推理。${why}</p>`}</div></div>
    ${original?`<h3>本课作业</h3><p>${output}</p>${answer}`:''}
    <div class="row">${button(s.done[i]?'取消完成标记':'完成本课 '+icon('check'),'finish',i,'primary')}${button(icon('copy')+'复制给教练','copylesson',i)}${standalone?studyNext(item):button((s.tab===2?'阶段验收':'下一课')+icon('arrow'),'tab',s.tab+1,'link')}</div>
    <p class="tiny">自测答对并写下答案即可标记完成。作业只保存在本机，复制后可贴回对话请教练批改。</p>
    <details><summary>本课参考资料</summary>${links.map(([t,url])=>`<p><a href="${url}" rel="noreferrer" target="_blank">${t} ↗</a></p>`).join('')}</details>
  </section>`
}
function gate(){
  const i=s.week,st=stages[i],f=forward[i-8],criteria=st?st[3]:[f[4],'每次决策都有事前记录，未决与未参与单独记录。','写出一个反例、当前证据不支持的结论和下一步练习。'];
  return `<section class="sheet"><span class="eyebrow ink">阶段验收　·　自评</span>
    <h2>${st?st[2]:'整理本阶段证据'}</h2>
    <p>准备好时，遮住结果重读原判，核对下面三项，写下反例和下一次要改的动作。</p>
    ${st?`<div class="row">${lessons.slice(i*3,i*3+3).map(([l],j)=>button(`${s.done[i*3+j]?'✓':'○'} 第 ${i*3+j+1} 课`,'tab',j)).join('')}</div>`:''}
    ${criteria.map((v,j)=>`<label class="criterion"><input type="checkbox" data-check="${i}-${j}" ${checked(i+'-'+j)?'checked':''}>${v}</label>`).join('')}
    ${st?`<p class="example"><b>还没做到时</b>　${st[4]}</p>`:''}
    ${field('reviews',i,'我的验收记录','列出交付物、证据、尚有分歧的案例和下一步目标。',5)}
    <div class="row">${button(s.gates[i]?'撤销验收':'通过阶段自评','gate',i,'primary')}${button(icon('copy')+'复制阶段报告','copyweek',i)}${i<11?button('下一阶段'+icon('arrow'),'week',i+1,'link'):button('导出学习报告','report')}</div></section>`
}
function forwardPage(){
  const w=s.week,f=forward[w-8];
  return `<section class="sheet"><span class="eyebrow ink">自主练习　·　前向模拟</span><h2>${f[0]}</h2><p>${f[2]}</p>
    <div class="example"><h4>一次观察怎么做</h4><p>在你方便时打开现货图，核对已完成的 1D、4H、1H，锁定这次的判断。下次再看时补记后续。没观察到的信号如实记为错过，未发生的结果留空。</p></div>
    <p>${f[3]}</p><div class="row">${button('写第 '+(w+1)+' 阶段日志','journal',w,'primary')}${button(s.history.length?'查看冻结版本':'先冻结手册','nav','book')}</div>
    <p class="tiny">本阶段已有 ${s.log.filter(v=>v.week==w+1).length} 条记录。使用你能合法查看的同源公开图表，不需要账号或下单。不具备实时图时可作历史回放，须单独标注，不能算作前向记录。</p></section>${gate()}`
}
