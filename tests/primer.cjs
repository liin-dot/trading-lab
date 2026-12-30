// Check the public, single-file reader. Use the archived rows as the reference
// for the calculations and an isolated in-memory session for progress.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
const code=html.match(/<script>([\s\S]*)<\/script>/)[1];
const context=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){},getElementById(){return {}}}});
const run=source=>vm.runInContext(source,context);
const plain=value=>JSON.parse(JSON.stringify(value));
run(code.slice(0,code.lastIndexOf('startReader();')));
const {primerStages,primerLessons,primerAssets,primerVariants,primerPicks,primerPickResult,primerSeries,primerReadSeries,
  marketData,primerLesson,primerHome,primerVariant,primerReport,primerCount,primerNext,readBackup,empty,primerLens,
  primerObservation,primerHeight,wordPrimers,words,glossaryMatches,basics,lessonStart,allIds,references}=run(`({
    primerStages,primerLessons,primerAssets,primerVariants,primerPicks,primerPickResult,primerSeries,primerReadSeries,
    marketData,primerLesson,primerHome,primerVariant,primerReport,primerCount,primerNext,readBackup,empty,primerLens,
    primerObservation,primerHeight,wordPrimers,words,glossaryMatches,basics,lessonStart,allIds,references})`);
const safe=html=>assert.doesNotMatch(html,/undefined|\bnull\b|NaN|Infinity|\[object Object\]|�/);
assert.equal(primerStages.length,4);
assert.equal(primerLessons.length,12);
assert.equal(new Set(primerLessons.map(l=>l.id)).size,12);
assert.equal(primerCount(),0);assert.equal(primerNext(),1);
assert.deepEqual(plain(primerAssets.map(r=>r[0])),['黄金','股票','债券','基金','外汇','数字资产']);
assert.match(primerHome(),/开始第一课/);
const state=run('s');
for(const [i,l] of primerLessons.entries()){
  assert(l.title&&l.idea&&l.short&&l.note&&l.action&&l.test&&l.demo===l.id,l.id);
  assert(basics.some(b=>b.id===l.basic),l.id);
  assert(l.refs.split(' ').every(k=>references[k][1].startsWith('https://')),l.id);
  assert(l.options[l.correct]&&l.options.length===3&&new Set(l.options).size===3);
  assert(l.feedback.length===3&&l.feedback.every(Boolean)&&new Set(l.feedback).size===3);
  state.primer.at=i+1;
  const before=primerLesson();
  safe(before);
  assert.equal((before.match(/data-cmd="primer-answer"/g)||[]).length,3);
  assert(!before.includes(l.feedback[l.correct]),l.id);
  if(l.id==='read')assert(!before.includes(l.note));
  if(l.id==='goods')assert(!before.includes('>买一</button>'));
  for(const [k,name] of (primerVariants[l.id]||[]).entries()){
    const demo=primerVariant(l.id,k);assert(demo&&before.includes(name));safe(demo);
  }
  for(const n of [0,1,2]){
    state.primer.answers[l.id]=[(l.correct+1)%3,n];
    const after=primerLesson();
    safe(after);
    assert(after.includes(l.feedback[n]),l.id);
    assert.equal(primerCount(),i+Number(n===l.correct));
    if(n!==l.correct)assert.equal(primerNext(),i+1);
  }
  state.primer.answers[l.id][1]=l.correct;
  assert.equal(primerNext(),i===11?0:i+2);
  assert.equal(primerCount(),i+1);
}
assert.match(primerHome(),/开始基础案例第 1 课/);
state.start.answers[basics[0].id]=basics[0].correct;
assert.match(primerHome(),/继续基础案例第 2 课/);
for(const b of basics)state.start.answers[b.id]=b.correct;
assert.match(primerHome(),/进入系统课/);
assert.match(primerReport(),/自测通过 12 \/ 12/);
for(const [name,[n]] of wordPrimers)assert(words.some(w=>w.name===name)&&primerLessons[n-1],name);
assert(wordPrimers.size>=73);
for(const word of ['交易品种','股票','债券','基金','外汇','合约','买一','卖一','滑点','仓位','订单流','裸K','裸 K','MA','K线'])assert(glossaryMatches(word).length,word);
for(const question of ['裸 K 和订单流有什么区别？','什么是裸K和订单流','裸K、订单流是什么意思','订单流和裸K有什么不同']){
  const pair=glossaryMatches(question);
  assert.deepEqual(new Set(pair.map(i=>words[i].name)),new Set(['订单流','裸 K']),question);
}
assert(allIds.length===84&&allIds.every(id=>lessonStart[id]?.length>12));
console.log('PASS: 4 stages, 12 lessons, 36 choice explanations, 84 introductions, '+wordPrimers.size+' glossary links and continuation.');
const btc=primerSeries(),eth=primerReadSeries();
assert.equal(new Date(btc.start).toISOString(),'2024-03-04T09:00:00.000Z');
assert.equal(new Date(eth.start+eth.step*eth.rows.length).toISOString(),'2024-01-03T10:00:00.000Z');
assert.deepEqual(plain(btc.rows),plain(marketData.BTC.slice(1521,1551)));
assert.deepEqual(plain(eth.rows),plain(marketData.ETH.slice(39,58)));
const sum=(values)=>values.reduce((a,b)=>a+b,0);
const aggregate=rows=>[rows[0][0],Math.max(...rows.map(r=>r[1])),Math.min(...rows.map(r=>r[2])),rows.at(-1)[3],
  ...[4,5,6,7,8].map(j=>sum(rows.map(r=>r[j])))];
const high=rows=>Math.max(...rows.map(r=>r[1]));
const low=rows=>Math.min(...rows.map(r=>r[2]));
const maximum=rows=>Math.max(...rows.map(r=>r[4]));
const chart=markup=>JSON.parse(markup.match(/data-archive="([^"]+)"/)[1].replaceAll('&quot;','"'));
for(const [k,size] of [5,60].entries()){
  const markup=primerVariant('time',k),spec=chart(markup);
  assert.equal(spec.rows.length,60/size);
  assert(markup.includes('BTCUSDT-1m-2024-03-05'));
  for(const [i,row] of spec.rows.entries()){
    const start=840+i*size,ref=aggregate(marketData.minutes.slice(start,start+size));
    row.forEach((v,j)=>assert(Math.abs(ref[j]-v)<1e-5));
  }
  const total=aggregate(spec.rows);
  total.forEach((v,j)=>assert(Math.abs(btc.rows.at(-1)[j]-v)<1e-5));
}
const info=chart(primerVariant('methods',1));
for(const [idx,ma] of info.lines[0][1].entries()){
  const end=1550-15+idx;
  const lastThree=marketData.BTC.slice(end-2,end+1).map(r=>r[3]);
  assert(Math.abs(ma-sum(lastThree)/3)<1e-8);
  const flow=primerVariant('methods',2,idx),r=marketData.BTC[end];
  for(const v of [r[4],r[7],r[4]-r[7]])assert(flow.includes(v.toLocaleString('en-US',{minimumFractionDigits:5,maximumFractionDigits:5})),v);
}
assert.equal(high(btc.rows.slice(0,-1)),68686.8);
assert.equal(low(btc.rows.slice(17,-1)),65089);
assert.equal(maximum(btc.rows),7877.21398);
assert.equal(eth.levels[0][1],2384.66);
assert.equal(high(eth.rows),2385.45);
assert.equal(eth.rows.at(-1)[3],2376.01);
for(const [i,r] of btc.rows.entries()){
  assert(primerHeight(r[1])>=0&&primerHeight(r[2])<=100&&r[4]<=8000);
  safe(primerLens(r));
  for(const type of ['trend','volume','candle'])safe(primerObservation(type,btc.rows,i));
}
for(const [id,prompt] of Object.entries(primerPicks)){
  const rows=id==='read'?eth.rows:btc.rows;
  const ok=[];
  for(const [i,r] of rows.entries()){
    const pass=id==='read'?i===11:id==='volume'?i===5:id==='trend'?i===20:r[0]>r[3];
    const result=primerPickResult(id,i);
    assert.equal(result.ok,pass,prompt+' '+i);
    safe(result.message);
    if(pass)ok.push(i);
  }
  assert(ok.length>0);
  state.primer.picks[id]=[rows.length-1,ok[0]];
  assert(primerReport().includes(prompt));
}
console.log('PASS: BTC and ETH bars, minute and hourly aggregation, 16 moving averages and flow splits, 109 point selections.');
state.primer.notes.read='旧高 < 最高，收盘 < 旧高。';
const serial=JSON.stringify(state);
assert.deepEqual(plain(readBackup(serial)),JSON.parse(serial));
const old=JSON.parse(serial);
delete old.primer;old.view='jianghe';
const imported=readBackup(JSON.stringify(old));
assert.deepEqual(plain(imported.primer),plain(empty().primer));
assert.equal(imported.view,'jianghe');
assert.deepEqual(plain(imported.start),old.start);
const bad=[{at:0},{at:1.5},{at:13},{at:'1'},{answers:{read:[0,3]}},{answers:{goods:[0]}},{answers:{x:[0,1]}},
  {notes:{read:3}},{notes:{goods:'a'.repeat(2001)}},{picks:{read:[19,1]}},{picks:{other:[0,1]}},{picks:{volume:[1,-1]}},{picks:[]},{picks:null}];
for(const patch of bad)assert.throws(()=>readBackup(JSON.stringify({...state,primer:{...state.primer,...patch}})));
console.log('PASS: new and earlier backups preserved, '+bad.length+' invalid fixtures rejected.');

const {realStudies,realStudyData,realFigure}=run('({realStudies,realStudyData,realFigure})');
assert.equal(Object.keys(realStudies).length,20);
let compared=0;
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' differs from '+b);
for(const [id,[from,to,q]] of Object.entries(realStudies)){
  const {spec,question,note}=realStudyData(id);
  assert.equal(q,question);
  assert(note.length>30&&allIds.includes(id));
  assert.equal(spec.start,marketData.start+from*3600000);
  const rows=marketData.BTC.slice(from,to+1);
  assert.deepEqual(plain(spec.rows),plain(rows));
  const original=realFigure(id,false),marked=realFigure(id,true);
  safe(original);safe(marked);
  assert(!original.includes(note)&&marked.includes(note));
  assert(!original.includes('class="jh-label')&&!original.includes('class="hc-curve')&&!original.includes('class="real-edge'));
  assert.equal(chart(original).rows.length,to-from+1);
  for(const p of spec.swings)assert.equal(p.price,rows[p.index][p.tone==='upper'?1:2]);
  if(spec.swings.length)assert(marked.includes('class="jh-label'));
  let running=0;
  for(const [i,r] of rows.entries()){
    const n=from+i,last=marketData.BTC.slice(n-2,n+1).map(x=>x[3]);
    const values=spec.lines.map(([,v])=>v[i]);
    if(['ma','wma','ema'].includes(id))near(values[0],sum(last)/3);
    if(id==='wma')near(values[1],sum(last.map((v,k)=>(k+1)*v))/6);
    if(id==='ema'){
      const init=sum(marketData.BTC.slice(0,3).map(r=>r[3]))/3;
      near(values[1],marketData.BTC.slice(3,n+1).reduce((value,v)=>value+.5*(v[3]-value),init));
    }
    if(id==='dc'){
      const prior=marketData.BTC.slice(n-24,n);
      near(values[0],high(prior));near(values[1],low(prior));
    }
    if(id==='boll'){
      const prices=marketData.BTC.slice(n-19,n+1).map(r=>r[3]),mean=sum(prices)/20;
      const radius=2*Math.hypot(...prices.map(p=>p-mean))/Math.sqrt(20);
      near(values[0],mean);near(values[1],mean+radius);near(values[2],mean-radius);
    }
    if(id==='vwap'){
      const part=rows.slice(0,i+1);
      near(values[0],sum(part.map(r=>r[5]))/sum(part.map(r=>r[4])));
    }
    if(spec.measure){
      const v=spec.measure[i].map(r=>r[1]);
      const active=r[7]-(r[4]-r[7]);
      if(id==='delta'){near(v[0],r[7]);near(v[1],r[4]-r[7]);near(v[2],active)}
      else{
        const change=id==='cvd'?active:i?Math.sign(r[3]-rows[i-1][3])*r[4]:0;
        running+=change;
        near(v[0],change);near(v[1],running);
      }
    }
    compared+=values.length+(spec.measure?.[i].length||0);
  }
}
console.log('PASS: 20 historical illustrations and '+compared+' independently recalculated indicator or volume values.');
