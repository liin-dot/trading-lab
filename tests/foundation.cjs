// Run the exported offline scripts in a DOM-free harness. Expected values are independent of the renderer.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const js=read('index.html').match(/<script>([\s\S]*)<\/script>/)[1];
const context=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){},getElementById(){return {}}}});
const run=code=>vm.runInContext(code,context);
const clean=v=>JSON.parse(JSON.stringify(v));
const {basics,firstRead,words,activities,allIds,empty,readBackup,stepExamples,stepExample,firstDemo,matchesField,wasSolved,
  firstQuiz,firstExperiment,foundationMatches,firstNavigation,annotated}=run(js.slice(0,js.lastIndexOf('startReader();'))+
    '\n;({basics,firstRead,words,activities,allIds,empty,readBackup,stepExamples,stepExample,firstDemo,matchesField,wasSolved,firstQuiz,firstExperiment,foundationMatches,firstNavigation,annotated})');
const okHtml=(html,label)=>{
  assert(html.length>80,label);
  assert.doesNotMatch(html,/undefined|NaN|Infinity|\[object Object\]|\bnull\b/,label);
  for(const [,n] of html.matchAll(/\b(?:width|height)="(-?\d+(?:\.\d+)?)"/g))assert(+n>=0,label);
};
assert.equal(basics.length,20);assert.equal(activities.length,12);
assert(words.length>=140);
for(const name of ['裸 K','订单流','交易品种','合约','现货','报价'])assert(words.some(w=>w.name===name),name);
assert.equal(Object.keys(firstRead).length,84);
assert.equal((firstNavigation().match(/data-cmd="basic-open"/g)||[]).length,20);
assert.equal(new Set(basics.map(b=>b.question)).size,20);
assert.deepEqual(Array.from(basics,b=>b.chapter),Array.from({length:20},(_,i)=>Math.floor(i/4)));
let n=0;
for(const [i,b] of basics.entries()){
  run('s=empty();s.start.at='+i);
  assert.equal(b.feedback.length,3);
  assert.deepEqual(new Set(b.feedback).size,3);
  assert(b.next.every(id=>allIds.includes(id)));
  assert(b.plain.length>=40&&b.takeaway.length>=25&&b.prompt.length>=10);
  if(b.id==='replay'){
    assert.doesNotMatch(firstQuiz(b),/data-cmd="basic-answer"/);
    assert.doesNotMatch(firstExperiment(b),/后两根分别收在|首次高于|现在就满足/);
    for(const choice of [0,1,2])for(const shown of [0,1,2]){
      run('s.start.blind.choice='+choice+';s.start.blind.shown='+shown);
      const demo=firstExperiment(b);
      assert.equal((demo.match(/<tr>/g)||[]).length>=11+shown,true);
      assert.equal(demo.includes('3,462.20'),shown===2);
      if(shown<2)assert(!demo.includes('后两根分别收在'));
      okHtml(demo,b.id);
    }
  }else{
    for(const [k] of b.states.entries()){
      run('s.start.examples["'+b.id+'"]='+k);
      okHtml(firstDemo(b.id,k),b.id);
      const demo=firstExperiment(b);okHtml(demo,b.id);
      assert(demo.includes(b.states[k][1]));
      if(b.historical&&!(b.id==='pair'&&k===2)&&!(b.id==='review'&&k===2))assert(demo.includes('history-figure'));
      n++;
    }
  }
  for(const choice of [0,1,2]){
    run('s.start.answers["'+b.id+'"]='+choice);
    const html=firstQuiz(b);
    assert(html.includes(b.feedback[choice]));
    assert.equal(html.includes('判断正确。'),choice===b.correct,b.id);
  }
}
assert(firstDemo('cost',2).includes('-1.001'));
assert(firstDemo('pair',2).includes('0.056655'));
assert(firstDemo('purpose',0).includes('+0.034%'));
assert(firstDemo('purpose',1).includes('68,549.95'));
assert(firstDemo('purpose',2).includes('66,773.05'));
assert(firstDemo('ohlc',2).includes('现  68,360.96'));
assert(firstDemo('ohlc',3).includes('收  68,710.41'));
assert.equal(firstDemo('wick',0).split('<g class="rise">')[1].split('</svg>')[0],firstDemo('wick',1).split('<g class="rise">')[1].split('</svg>')[0]);
assert(firstDemo('interval',2).includes('22,508.23'));
assert(firstDemo('average',1).includes('3,586.04'));
assert(firstDemo('risk',2).includes('超过预算'));
assert(firstDemo('order',2).includes('3,401.44'));
assert(firstDemo('level',2).includes('51,588.00'));
console.log('Verified 20 primers, '+n+' guided display states, 3 replay choices, and 60 distinct answer explanations.');
for(const [q,id] of Object.entries({'K 线是什么？':'ohlc','怎么看懂影线':'wick','什么是现货':'pair','放量':'volume',
    '止损':'risk','技术分析入门':'purpose','小白':'purpose','4h':'interval','1R':'risk','买价':'trade','Σ':'average','σ':'motion','名义金额':'risk'})){
  assert.equal(basics[foundationMatches(q)[0]]?.id,id,q);
}
for(const w of words){
  assert(basics.some(b=>b.id===w.lesson));
  assert(w.meaning&&w.example&&w.name);
  assert(foundationMatches(w.name).some(i=>basics[i].id===w.lesson),w.name);
}
for(const text of ['成交量多，成交额不一定增加。','一根 K 线的成交量与收盘价','1R 限价单 10%','BTC/USDT','每根是 4H']){
  const html=annotated(text);
  assert.equal(html.replace(/<[^>]+>/g,''),text);
  assert(html.includes('term-link'),text);
}
let states=0;
for(const id of allIds){
  const f=firstRead[id];
  assert(basics.some(b=>b.id===f.foundation));
  assert(f.explanation.length>45&&f.question.endsWith('？'),id);
  if(stepExamples[id]){
    const example=stepExamples[id];
    assert(example.choices.length>=2);
    for(const [k] of example.choices.entries()){
      const lab=stepExample(id,k);okHtml(lab,id);
      assert.equal((lab.match(/aria-pressed="true"/g)||[]).length,1);
      assert.equal((lab.match(/data-cmd="compare"/g)||[]).length,example.choices.length);
      assert(lab.includes(example.draw(k)[0]));
      states++;
    }
  }
}
assert.equal(Object.keys(stepExamples).length,24);
assert(stepExample('l2',1).includes('52'));
assert(stepExample('l3',2).includes('放弃'));
assert(stepExample('l7',0).includes('103 − 98 = 5'));
assert(stepExample('l10',1).includes('1.5 倍'));
assert(stepExample('l13',2).includes('40'));
assert(stepExample('l19',1).includes('1.4'));
assert(stepExample('l23',1).includes('75%'));
console.log('Verified all '+words.length+' terms, 84 introductions, and '+states+' comparative examples in 24 shared lessons.');
const fixtures=[
  [[1001,1009,8]],[[501,500,-1]],[[20,25,16,23,3]],[[24,29,17,19,5]],
  [[3,3,'还不符合']],[[2,2,'符合']],[[22,11,6,'超出']],[[50,12.5,6,'没超出']],
  [[15,10],[0,1]],[[23,17],[2,4]],[[12,7],[0,3]],[[35,28],[1,4]]
];
const progress=empty();
for(const [i,a] of activities.entries()){
  const [values,decisions]=fixtures[i];
  assert.equal(values.length,a.fields.length);
  values.forEach((value,j)=>assert(matchesField(a.fields[j],String(value)),a.id));
  if(decisions)assert.deepEqual(Array.from(a.steps,s=>s.answer),decisions);
  const r={answers:Object.fromEntries(values.map((v,j)=>[j,String(v)])),checked:true,shown:decisions?2:0,calls:(decisions||[]).map(v=>({first:0,latest:v}))};
  assert(wasSolved(a,r));progress.start.work[a.id]=r;
  progress.start.selected[a.chapter]=a.id;
}
const fee=activities[1].fields[2];
for(const raw of ['-1','−1','－１','亏1',' -1.0 '])assert(matchesField(fee,raw),raw);
for(const raw of ['',' ','.','1','−1.1','-1点','-,,1','<b>-1</b>'])assert(!matchesField(fee,raw),raw);
assert(matchesField(activities[0].fields[0],'1,001'));
assert.deepEqual(clean(readBackup(JSON.stringify(progress))),clean(progress));
const old=empty();delete old.start;old.view='study';old.library.current='l7';old.notes[6]='原来的笔记';old.week=2;old.tab=0;
const restored=readBackup(JSON.stringify(old),true);
assert.equal(restored.notes[6],old.notes[6]);assert.equal(restored.view,'study');
assert.equal(restored.library.current,'l7');assert.equal(restored.start.at,0);
for(const mutate of [
  x=>x.at=20,x=>x.notes.ohlc=10,x=>x.examples.purpose=4,x=>x.answers.missing=1,
  x=>x.blind.shown=1,x=>x.blind.runs=[3],x=>x.waiting='yes',x=>x.selected[0]='observe-a',
  x=>x.work['observe-a'].answers[0]='88',x=>x.work['observe-a'].calls[0].latest=1,
  x=>x.work['observe-a'].calls[0].first=8,x=>x.work['cost-b'].answers[3]='无',x=>x.work['cost-b'].shown=1
]){
  const bad=clean(progress);mutate(bad.start);assert.throws(()=>readBackup(JSON.stringify(bad)),String(mutate));
}
console.log('PASS: independently calculated 12 applied tasks, 8 chronological decisions, previous-version restore and invalid progress checks.');
const screenForecast=[
  [2000,.5,1000,0,[2000,2000,2000,2000,.5]],
  [2040,.75,1510,2,[2000,2040,2000,2040,.75]],
  [1980,1,2005,-1,[2000,2040,1980,1980,1]],
  [2020,2,4025,1,[2000,2040,1980,2020,2]],
  [2020,2,4025,1,[2000,2040,1980,2020,2]]
];
for(const [i,expected] of screenForecast.entries()){
  const d=run('s=empty();s.start.clock='+i+';screenData('+i+')');
  assert.deepEqual(clean([d.latest,d.vol,d.total,d.change,d.candle]),expected);
  assert.equal(d.ended,i===4);
  assert.equal(d.rows.length,Math.min(i+1,4));
  const html=run('screenDetail()');okHtml(html,'mock screen');
  if(i<3)assert(!html.includes('4,025 USDT'));
  assert.equal(html.includes('再算自己的账'),i===4);
}
assert.throws(()=>readBackup(JSON.stringify({...progress,start:{...progress.start,clock:5}})));
console.log('PASS: tape volume, OHLC, cash turnover and change at 5 cutoffs.');
