const basicIndex=id=>basics.findIndex(b=>b.id===id);
// Σ (sum) and σ (standard deviation) are distinct in a formula.
const glossaryKey=v=>normalizeKeyword(v.replaceAll('Σ','求和符号'));
const readKey=v=>glossaryKey(v).replace(/^(什么是|怎么看懂|如何看懂|怎么读|怎么看)/,'').replace(/(是什么(意思)?|的意思|什么意思|怎么读|怎么算|怎么看|[？?])+$/,'');
const wordKeys=words.map(w=>[w.name,...w.aliases].map(glossaryKey));
const basicKeys=basics.map(b=>[b.title,b.question,...words.filter(w=>w.lesson===b.id).flatMap(w=>[w.name,...w.aliases])].map(glossaryKey));
function foundationMatches(q){
  if(!q.trim())return [];
  if(/^(小白|新手|零基础|从零开始|交易入门|入门|基础知识|看盘入门|技术分析入门|交易技术入门)$/.test(q.trim()))return [0];
  const key=readKey(q);
  if(!key)return [];
  return basicKeys.map((keys,i)=>({i,score:keys.includes(key)?0:keys.some(k=>k.includes(key))?1:2}))
    .filter(r=>r.score<2).sort((a,b)=>a.score-b.score).map(r=>r.i);
}
// Mark a few first mentions in editorial text only. Learner input never goes through this matcher.
const wordPatterns=words.flatMap((w,i)=>[w.name,...w.aliases].map(v=>[v,i]))
  .filter(([v])=>v.length>=2&&!['假设','确认条件','保护','费用','预算','时间轴','价格轴','收益率','模拟','平均线','区域','取消','反例','分母','样本量','起伏','上行','下行','现价','速度','买价','卖价','下沿','上沿','退出','参数','计价资产','成交金额'].includes(v))
  .sort((a,b)=>b[0].length-a[0].length);
const wordIndex=new Map(wordPatterns.map(([v,i])=>[v,i]).reverse());
const inText=new RegExp('(?<![A-Za-z0-9])(?:'+[...wordIndex.keys()].filter(v=>/^[A-Za-z0-9/]+$/.test(v)).reverse().join('|')+')(?![A-Za-z0-9])|'+
  [...wordIndex.keys()].filter(v=>!/^[A-Za-z0-9/]+$/.test(v)).reverse().join('|'),'g');
function annotated(text,limit=4){
  let at=0,out='';
  const seen=new Set();
  for(const match of text.matchAll(inText)){
    const label=match[0],n=wordIndex.get(label);
    if(seen.has(n))continue;
    seen.add(n);
    out+=esc(text.slice(at,match.index))+`<button type="button" class="term-link" data-cmd="dictionary" data-x="${n}" aria-haspopup="dialog" title="查看解释和例子">${esc(label)}</button>`;
    at=match.index+label.length;
    if(seen.size>=limit)break;
  }
  return out+esc(text.slice(at));
}
function dictionaryButton(){
  return `<button class="plain-dictionary" type="button" data-cmd="dictionary" aria-haspopup="dialog">${icon('course')}查词</button>`;
}
function introduction(id){
  const {question,explanation,foundation}=firstRead[id],n=basicIndex(foundation);
  return `<div class="first-read"><h3>${esc(question)}</h3>
    <p>${annotated(explanation,3)}</p>
    <div class="spread">${button(icon('start')+'基础案例 · '+basics[n].title,'peek',n,'peek-open')}${dictionaryButton()}</div>
    </div>`;
}
function suggestedWords(){
  const lesson=page==='start'?basics[s.start.at]:page==='field'||page==='sample'?basics.find(b=>foundationCases[b.id]===s.field.theme):null;
  const current=page==='study'||page==='course'&&s.week<8&&s.tab<3?activeItem():null;
  const foundation=lesson?.id||firstRead[current?.id]?.foundation||({chart:'ohlc',book:'plan',log:'review',screen:'pair'})[page]||'purpose';
  const from=current?current.title+current.idea:lesson?lesson.question+lesson.plain+lesson.why:'';
  const text=glossaryKey(from);
  return words.map((w,k)=>({k,priority:(w.lesson===foundation?0:1)+(wordKeys[k].some(v=>v.length>1&&text.includes(v))?0:2)}))
    .filter(x=>x.priority<3).sort((a,b)=>a.priority-b.priority).map(x=>x.k).slice(0,7);
}
function openDictionary(value){
  const dialog=byId('dictionary'),box=byId('word-find');
  const pick=value!==undefined&&value!==''?words[Number(value)]:null;
  byId('word-view').hidden=false;byId('peek-view').hidden=true;
  byId('words-title').textContent='交易小词典';
  box.value=pick?.name||'';
  byId('word-choices').innerHTML=suggestedWords().map(k=>button(words[k].name,'dictionary',k)).join('');
  findWords(box.value);
  if(!dialog.open)dialog.showModal();
  if(pick)byId('word-results').focus({preventScroll:true});
  else box.focus({preventScroll:true});
  dialog.scrollTop=0;
}
function findWords(q){
  const key=readKey(q);
  const rows=wordKeys.map((names,i)=>({i,rank:!key||names.includes(key)?0:names.some(v=>v.includes(key))?1:2}))
    .filter(r=>r.rank!==2).sort((a,b)=>a.rank-b.rank).map(r=>r.i);
  const topics=key?searchIds(allIds,key).filter(id=>{
    const t=catalog[id];
    return normalizeKeyword(t.title).includes(key)||t.keywords.includes(key);
  }):[];
  const featured=!key?suggestedWords():[];
  const results=byId('word-results');
  byId('word-choices').hidden=!!key;
  byId('word-count').textContent=!key?'点一个常用词，或输入中文、缩写查找。':rows.length+topics.length?'找到 '+rows.length+' 个基础词、'+topics.length+' 个相关专题':'没有找到这个词。可以试试“影线”“1R”或“EMA”。';
  const card=i=>{
    const w=words[i],n=basicIndex(w.lesson);
    return `<div class="definition"><h3>${esc(w.name)}</h3><p>${esc(w.meaning)}</p><p class="word-example">${esc(w.example)}</p>
      ${button('看演示 · '+basics[n].title+icon('right'),'peek',n,'link')}</div>`;
  };
  const group=key?rows:[...featured,...rows.filter(i=>!featured.includes(i))];
  const lessonCards=topics.map(id=>{
    const t=catalog[id],f=firstRead[id];
    return `<div class="definition"><h3>${esc(t.title)}</h3><p>${esc(f.question)}</p><p class="word-example">${esc(f.explanation)}</p>
      ${button('打开这节技术课'+icon('right'),'lookup-topic',id,'link')}</div>`;
  }).join('');
  results.innerHTML=group.map(card).join('')+lessonCards;
  results.scrollTop=0;
}
// A preview never changes the current lesson, answers, drill or the learner's place in the basics.
let peekLesson=0,peekFromWords=false;
function showPeek(index,state=0,fromWords=false){
  const b=basics[index],dialog=byId('dictionary');
  peekLesson=index;peekFromWords=fromWords;
  byId('words-title').textContent='交易基础第 '+(index+1)+' 课';
  byId('word-view').hidden=true;byId('peek-view').hidden=false;
  const demo=b.id==='replay'?'':`<div class="first-demo"><div class="try-title"><h2>${b.prompt}</h2></div>
    <div class="try-choices" role="group" aria-label="切换演示">${b.states.map(([name],i)=>`<button type="button" aria-pressed="${state===i}" data-cmd="peek-change" data-x="${i}">${name}</button>`).join('')}</div>
    <div class="first-picture">${firstDemo(b.id,state)}</div><div class="what-changed" role="status">${b.states[state][1]}</div></div>`;
  byId('peek-view').innerHTML=`<h3>${b.question}</h3><p>${b.plain}</p><p>${b.why}</p>${demo}<div class="first-point">${b.takeaway}</div>
    <div class="row">${fromWords?button(icon('back')+'回到查词','words-back'):''}${button('打开完整入门课'+icon('arrow'),'peek-open',index,'primary')}</div>`;
  if(!dialog.open)dialog.showModal();
}
function enterPeek(n){
  const dialog=byId('dictionary');
  const fromWords=dialog.open&&!byId('word-view').hidden;
  showPeek(n,0,fromWords);
  byId('peek-view').scrollTop=0;dialog.scrollTop=0;
  byId('peek-view').focus({preventScroll:true});
}
function changePeek(n){
  const top=byId('peek-view').scrollTop;
  showPeek(peekLesson,n,peekFromWords);
  byId('peek-view').scrollTop=top;
  byId('peek-view').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
}
function backToWords(){
  byId('word-view').hidden=false;byId('peek-view').hidden=true;
  byId('words-title').textContent='交易小词典';
  byId('word-results').focus({preventScroll:true});
}
