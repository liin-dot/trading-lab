const chapterWork=ch=>activities.filter(a=>a.chapter===ch);
const workFor=id=>activities.find(a=>a.id===id);
const blankWork=()=>({answers:{},checked:false,shown:0,calls:[]});
const workRecord=a=>s.start.work[a.id]||blankWork();
function matchesField(field,raw){
  if(!raw?.trim())return false;
  if(field[4])return field[1]===raw;
  const value=raw.trim().normalize('NFKC').replace(/[−–]/g,'-').replace(/^亏\s*/,'-').replace(/^赚\s*/,'');
  if(!/^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)$/.test(value))return false;
  return Math.abs(Number(value.replaceAll(',',''))-field[1])<1e-8;
}
const sumsRight=(a,record)=>a.fields.every((f,i)=>matchesField(f,record.answers[i]));
const wasSolved=(a,r=workRecord(a))=>r.checked&&sumsRight(a,r)&&(!a.steps||a.steps.every((step,i)=>r.calls[i]?.latest===step.answer));
function validateWork(start){
  function object(v){return !!v&&typeof v==='object'&&!Array.isArray(v)}
  if(start.selected===undefined)start.selected={};
  if(!object(start.selected)||!Object.entries(start.selected).every(([ch,id])=>typeof id==='string'&&
    /^[0-4]$/.test(ch)&&workFor(id)?.chapter===Number(ch)))throw Error('Unknown activity');
  const validCall=i=>Number.isInteger(i)&&i>=0&&i<decisionLabels.length;
  for(const [id,r] of Object.entries(start.work)){
    const a=workFor(id);
    if(!a||!object(r)||!object(r.answers)||!Object.entries(r.answers).every(([i,v])=>/^[0-9]$/.test(i)&&
        a.fields[i]&&typeof v==='string'&&v.length<=28&&(!a.fields[i][4]||!v||a.fields[i][4].includes(v)))||
        typeof r.checked!=='boolean'||!Number.isInteger(r.shown)||r.shown<0||r.shown>(a.steps?.length||0)||
        !Array.isArray(r.calls)||r.calls.length>r.shown||r.calls.length<r.shown-1||
        !r.calls.every(c=>object(c)&&validCall(c.first)&&validCall(c.latest)))throw Error('Invalid activity');
    if(r.shown&&(!r.checked||!sumsRight(a,r)))throw Error('Missing plan');
    for(let i=0;i<r.shown-1;i++)if(r.calls[i]?.latest!==a.steps[i].answer)throw Error('Unfinished step');
  }
}
function pickedWork(){
  const chapter=basics[s.start.at].chapter;
  return workFor(s.start.selected[chapter])||chapterWork(chapter)[0];
}
function activityTable(a){
  const [head,...data]=a.rows;
  return `<table class="activity-table" aria-label="${a.title}的模拟数据">
    <thead><tr>${head.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead>
    <tbody>${data.map(row=>`<tr><th scope="row">${row[0]}</th>${row.slice(1).map(n=>`<td>${n}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function fieldWork(a,r,field,i){
  const [title,,hint,unit,choices]=field,raw=r.answers[i]||'',right=matchesField(field,raw);
  const props=`id="work-${i}" data-work="${i}" ${r.shown?'disabled':''} ${r.checked?'aria-describedby="help-'+i+'" aria-invalid="'+!right+'"':''}`;
  const input=choices?`<select ${props}><option value="">请选择</option>${choices.map(v=>`<option ${v===raw?'selected':''}>${v}</option>`).join('')}</select>`:
    `<input type="text" ${props} inputmode="${title==='净赚或净亏'?'text':'decimal'}" autocomplete="off" maxlength="28" value="${esc(raw)}" placeholder="${title==='净赚或净亏'?'如 −2':'填数字'}">`;
  return `<div class="work-field"><label for="work-${i}">${title}</label><div>${input}${unit?'<span>'+unit+'</span>':''}</div>
    ${r.checked?`<small id="help-${i}" class="field-hint ${right?'pass':'error'}">${right?'✓ 正确':(raw?'再算一次。':'先填这一格。')+hint}</small>`:''}</div>`;
}
function stepPanel(a,r){
  const index=r.shown-1,step=a.steps[index],call=r.calls[index],ok=call?.latest===step.answer;
  const past=r.calls.slice(0,index).map((c,i)=>`<div class="observed">第 ${i+1} 根收 ${a.steps[i].close}　·　${decisionLabels[c.latest]}${c.first===c.latest?'':'（订正前选了“'+decisionLabels[c.first]+'”）'}</div>`).join('');
  const [top,low]=a.fields.map(f=>f[1]);
  const path=[...a.candles.map(c=>c[3]),...a.steps.map((step,i)=>i<r.shown?step.close:null)];
  // Keep a constant, precommitted scale for all reveals. Never scale the chart to a hidden close.
  const graph=firstLine(path,['小时 1','小时 2','小时 3','后 1 根','后 2 根'],{lo:low-3,hi:top+3,guide:[low,top],shade:false,title:'收盘价与两条已锁定的边界'});
  const note=ok?step.note:!call?'':step.answer===4?'先回看上一根的记录。观察是不是已经结束？':
    `只比这次收盘 ${step.close} 和两条边界 ${low}、${top}。相等时算在里面，第二根结束后不能再等。`;
  return `<div class="decision"><p>已固定边界。上方 ${top}，下方 ${low}。下图只连收盘价。</p>${graph}
    ${past}<h4>第 ${r.shown} 根收在 ${step.close}。这一刻怎么记？</h4>
    <div class="row tight">${decisionLabels.map((name,i)=>`<button type="button" data-cmd="work-decide" data-x="${i}" aria-pressed="${call?.latest===i}" ${ok?'disabled':''}>${name}</button>`).join('')}</div>
    <div role="status">${call?`<p class="${ok?'pass':'error'}">${ok?'判断符合约定。':'重新核对判据。'}${note}</p>`:''}</div>
    ${ok&&call.first!==call.latest?`<p class="tiny">第一次选的是“${decisionLabels[call.first]}”，已保留订正记录。</p>`:''}
    ${!ok?'':r.shown<a.steps.length?button('揭开下一根'+icon('arrow'),'work-show','','primary'):
      `<strong class="pass">观察完成。你已经按先后顺序核对了两次收盘。</strong>`}</div>`;
}
function workStatus(a,r){
  if(r.shown)return stepPanel(a,r);
  if(!r.checked)return '';
  const ok=sumsRight(a,r);
  if(!ok)return `<p class="error" role="status">看每个空格下面的提示，订正后再核对。</p>
    <details><summary>我想看分步算法</summary><p>${a.solution}</p></details>`;
  const diagram=a.candle?groupedCandles([a.candle],['09:00 – 10:00'],{lo:a.candle[2]-1,hi:a.candle[1]+1}):'';
  return `<div role="status" class="activity-result"><strong>${a.steps?'边界核对通过。':'计算核对通过。'}</strong>${diagram}<p>${a.solution}</p></div>
    ${a.steps?button('记下边界，揭开第一根'+icon('arrow'),'work-show','','primary'):''}`;
}
function activityPanel(){
  const a=pickedWork(),r=workRecord(a),list=chapterWork(a.chapter),ok=r.checked&&sumsRight(a,r);
  return `<section class="activity" aria-label="本章独立练习">
    <div class="spread"><strong>章末练习 · 模拟记录</strong><small>选做 · 已完成 ${list.filter(v=>wasSolved(v)).length} / ${list.length}</small></div>
    <div class="work-tabs" role="group" aria-label="选择练习">${list.map((v,i)=>`<button type="button" data-cmd="work-pick" data-x="${v.id}" aria-pressed="${a===v}">${wasSolved(v)?'✓ ':''}练习 ${'ABCD'[i]}</button>`).join('')}</div>
    <h3>${a.title}</h3><p>${a.question}</p>
    ${a.candles?groupedCandles(a.candles,['第 1 小时','第 2 小时','第 3 小时'],{lo:Math.min(...a.candles.map(c=>c[2]))-2,hi:Math.max(...a.candles.map(c=>c[1]))+2}):''}
    ${activityTable(a)}
    <div class="work-fields">${a.fields.map((f,i)=>fieldWork(a,r,f,i)).join('')}</div>
    ${r.shown?'':`<button type="button" class="verify-work" data-cmd="work-check" ${ok?'hidden':''}>${icon('check')}核对我的答案</button>`}
    <div id="work-status" tabindex="-1">${workStatus(a,r)}</div>
  </section>`;
}
function workInput(target){
  const a=pickedWork(),r=s.start.work[a.id]??=blankWork();
  if(r.shown)return;
  r.answers[target.dataset.work]=target.value;
  if(r.checked){
    r.checked=false;
    document.querySelectorAll('.field-hint').forEach(el=>el.remove());
    document.querySelectorAll('[data-work]').forEach(el=>{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')});
    byId('work-status').innerHTML='';
    document.querySelector('.verify-work').hidden=false;
    document.querySelector('.activity small').textContent='选做 · 已完成 '+chapterWork(a.chapter).filter(v=>wasSolved(v)).length+' / '+chapterWork(a.chapter).length;
    const current=document.querySelector('.work-tabs [aria-pressed="true"]');
    current.textContent=current.textContent.replace('✓ ','');
  }
  save();
}
function workAction(cmd,value){
  const a=pickedWork(),r=s.start.work[a.id]??=blankWork(),idx=r.shown-1;
  let focus='#work-status';
  switch(cmd){
    case 'work-pick':
      if(workFor(value)?.chapter!==a.chapter)return;
      s.start.selected[a.chapter]=value;focus='.work-tabs [aria-pressed="true"]';break;
    case 'work-check':
      if(r.shown)return;
      r.checked=true;
      if(!sumsRight(a,r))focus='[data-work][aria-invalid="true"]';
      break;
    case 'work-show':
      if(!a.steps||!r.checked||!sumsRight(a,r)||r.shown>=a.steps.length||
        (r.shown&&r.calls[idx]?.latest!==a.steps[idx].answer))return;
      r.shown++;focus='.decision h4';break;
    case 'work-decide':{
      const n=Number(value);
      if(!a.steps||idx<0||!decisionLabels[n]||r.calls[idx]?.latest===a.steps[idx].answer)return;
      r.calls[idx]={first:r.calls[idx]?.first??n,latest:n};
      focus='.decision [aria-pressed="true"]';break;
    }
  }
  save();byId('activity').innerHTML=activityPanel();
  const el=byId('activity').querySelector(focus);
  if(el){
    if(el.tagName==='H4')el.tabIndex=-1;
    el.focus({preventScroll:true});
    const target=cmd==='work-decide'?document.querySelector('.decision [role="status"]'):el;
    target.scrollIntoView({block:'nearest'});
  }
}
function workText(a){
  const r=workRecord(a);
  if(!Object.keys(r.answers).length)return '';
  const list=a.fields.map(([label],i)=>label+'　'+(r.answers[i]||'未填'));
  const log=r.calls.map((c,i)=>`第 ${i+1} 根收 ${a.steps[i].close}，首次选“${decisionLabels[c.first]}”${c.latest!==c.first?'，后选“'+decisionLabels[c.latest]+'”':''}`);
  if(r.shown>r.calls.length)log.push('已揭开第 '+r.shown+' 根，待判断');
  return `#### 选做练习 ${'ABCD'[chapterWork(a.chapter).indexOf(a)]} · ${a.title}　${wasSolved(a,r)?'已核对通过':'可继续'}\n\n${[...list,...log].join('\n\n')}`;
}
