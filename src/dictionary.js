const basicIndex=id=>basics.findIndex(b=>b.id===id);
// Σ (sum) and σ (standard deviation) are distinct in a formula.
const glossaryKey=v=>normalizeKeyword(v.replaceAll('Σ','求和符号'));
const readKey=v=>glossaryKey(stripQuestion(v));
const wordKeys=words.map(w=>[w.name,...w.aliases].map(glossaryKey));
function exactWordIndex(key){
  const direct=wordKeys.findIndex(names=>names[0]===key);
  return direct>=0?direct:wordKeys.findIndex(names=>names.includes(key));
}
// Use the very same entries for a question in the search bar and in the glossary.
// Prefer a complete name ("阳线与阴线") before attempting a two-term comparison.
function glossaryMatches(query){
  const key=readKey(query);
  if(!key)return [];
  const exact=exactWordIndex(key);
  if(exact>=0)return [exact];
  const pair=key.replace(/(?:有(?:什么|哪些)|的)?(?:差别|区别|不同)$/,'').split(/[和跟与、]/).map(exactWordIndex);
  return pair.length===2&&pair.every(i=>i>=0)?[...new Set(pair)]:[];
}
// Intro first, then the full foundation lesson. Use curated links so a search
// for a specialist formula never promises a definition in an unrelated primer.
const wordPrimerGroups=[
  [1,'交易品种',['交易品种','股票','大宗商品','债券','基金','外汇','数字资产','交易']],
  [2,'现货与合约',['现货','合约','期货','永续合约','保证金','杠杆']],
  [3,'读懂报价',['交易对','基础资产','报价','BTC','ETH','USDT','单价和总金额']],
  [4,'买卖如何成交',['成交','最新价','委托','市价单','限价单','盘口','价差','买一与卖一','滑点']],
  [5,'算清盈亏',['手续费','毛收益与净收益','盈亏','涨跌幅','浮盈与浮亏']],
  [6,'衡量风险',['风险预算','仓位','止损','1R']],
  [7,'读一根 K 线',['K 线','OHLC','开盘价','收盘价','最高价与最低价','实体','阳线与阴线','影线']],
  [8,'看懂时间',['周期','UTC','已收完的柱','横轴与纵轴']],
  [9,'看高点和低点',['拐点','反弹与回调','趋势','横盘','市场结构','N 字结构']],
  [10,'读成交量',['成交量','成交额','放量与缩量','成交笔数']],
  [11,'比较三种方法',['裸 K','订单流','均线','价格行为','主动买与主动卖','逐笔成交','技术指标','交易技术流派']],
  [12,'独立读图',['原判','事实与假设','模拟交易','技术分析']]
];
const wordPrimers=new Map(wordPrimerGroups.flatMap(([n,label,names])=>names.map(name=>[name,[n,label]])));
function wordPrimerLink(name){
  const entry=wordPrimers.get(name);
  return entry?button('入门第 '+entry[0]+' 课 · '+entry[1]+icon('right'),'primer-open',entry[0],'word-primer'):'';
}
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
const wordLiteral=v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const inText=new RegExp('(?<![A-Za-z0-9])(?:'+[...wordIndex.keys()].filter(v=>/^[A-Za-z0-9/.]+$/.test(v)).reverse().map(wordLiteral).join('|')+')(?![A-Za-z0-9])|'+
  [...wordIndex.keys()].filter(v=>!/^[A-Za-z0-9/.]+$/.test(v)).reverse().map(wordLiteral).join('|'),'g');
function annotated(text,limit=4,terms=null){
  let at=0,out='';
  const seen=new Set();
  for(const match of text.matchAll(inText)){
    const label=match[0],n=wordIndex.get(label);
    if(seen.has(n)||terms&&!terms.includes(words[n].name))continue;
    // “买一克” and “卖一枚” describe quantities, not the best bid or ask.
    if(/^[买卖]一$/.test(label)&&/^[克枚个份手股张笔种块]/.test(text[match.index+2]||''))continue;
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
  return `<div class="first-read"><p class="lesson-start">${annotated(lessonStart[id],2)}</p>
    <h3>${esc(question)}</h3>
    <p>${annotated(explanation,3)}</p>
    <div class="spread">${button(icon('start')+'基础案例 · '+basics[n].title,'peek',n,'peek-open')}${dictionaryButton()}</div>
    </div>`;
}
function suggestedWords(){
  if(page==='jianghe'&&s.jh.mode==='conditions')return ['条件论','必要条件','充分条件','触发','加分条件','否决条件','强弱强'].map(name=>exactWordIndex(glossaryKey(name)));
  if(page==='primer'){
    const names=wordPrimerGroups[s.primer.at-1][2];
    return names.map(name=>exactWordIndex(glossaryKey(name))).filter(n=>n>=0).slice(0,7);
  }
  if(page==='home'||page==='library'){
    const category=page==='library'&&selectedCategory()?.id;
    const names=category==='flow'?['盘口','报价','订单流','主动买与主动卖','逐笔成交','足迹图']:
      category==='price'?['裸 K','K 线','实体','影线','收盘价','突破']:
      ['交易品种','现货','合约','报价','K 线','裸 K','订单流'];
    return names.map(name=>exactWordIndex(glossaryKey(name))).filter(n=>n>=0);
  }
  const lesson=page==='start'?basics[s.start.at]:page==='field'||page==='sample'?basics.find(b=>foundationCases[b.id]===s.field.theme):null;
  const current=page==='study'||page==='course'&&s.week<8&&s.tab<3?activeItem():null;
  const foundation=lesson?.id||firstRead[current?.id]?.foundation||({chart:'ohlc',book:'plan',log:'review',screen:'pair'})[page]||'purpose';
  const from=current?current.title+lessonStart[current.id]+current.idea:lesson?lesson.question+lesson.plain+lesson.why:'';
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
  const pair=glossaryMatches(q);
  const rows=pair.length===2?pair:wordKeys.map((names,i)=>({i,rank:!key||names[0]===key?0:names.includes(key)?1:names.some(v=>v.includes(key))?2:3}))
    .filter(r=>r.rank!==3).sort((a,b)=>a.rank-b.rank).map(r=>r.i);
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
      <div class="row">${wordPrimerLink(w.name)}${cnMatches(w.name)?cnLink('条件论 · 裸 K 教学',0):''}${button('看演示 · '+basics[n].title+icon('right'),'peek',n,'link')}</div></div>`;
  };
  const group=key?rows:[...featured,...rows.filter(i=>!featured.includes(i))];
  const lessonCards=topics.map(id=>{
    const t=catalog[id],f=firstRead[id];
    return `<div class="definition"><h3>${esc(t.title)}</h3><p>${esc(lessonStart[id])}</p><p class="word-example">${esc(f.explanation)}</p>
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
    <div class="row">${fromWords?button(icon('back')+'回到查词','words-back'):''}${button('打开完整基础案例'+icon('arrow'),'peek-open',index,'primary')}</div>`;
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
