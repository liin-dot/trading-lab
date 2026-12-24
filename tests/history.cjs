'use strict';
// Independently rebuild observations, membership and endpoint tests against the published single-file course.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const script=read('index.html').match(/<script>([\s\S]+)<\/script>/)[1];
const ctx=vm.createContext({document:{addEventListener(){},getElementById(){return {}}},window:{addEventListener(){}}});
const root=vm.runInContext(script.slice(0,script.lastIndexOf('startReader();'))+
  ';({marketData,workshopPlan,workshopLedger,workshopExample,emptyWorkshop,fieldGrade,nearbyCalculations,reviewFeedback,caseKeys,caseObservation,studyObservation,studyResult,studyCounts,studyChart,studyCases,studyThemes,annotatedPapers,comparisonCSV,sameStarts,sameStartsCSV,stratifiedStudy,seminarPanel,seminarAnswer,seminarArithmetic,casePanel,caseDebriefs,answerString,fieldNumber,caseSolution,emptyFieldRecord,readBackup,empty,rendered:()=>s,fieldReport,foundationSeries,found:basics,lecture:commentaryGuide})',ctx);
const {marketData:md,caseKeys,caseObservation,studyObservation,studyResult,studyCounts,studyChart,studyCases,fieldGrade}=root;
const eq=(x,y,msg='')=>assert(Math.abs(x-y)<Math.max(1e-8,Math.abs(y)*1e-11),msg+' '+x+' != '+y);
const clean=x=>JSON.parse(JSON.stringify(x));
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
const median=a=>{const v=a.slice().sort((x,y)=>x-y);return (v[Math.floor(v.length/2)]+v[Math.floor((v.length-1)/2)])/2};
const max=(rows,col=1)=>Math.max(...rows.map(x=>x[col]));
const min=(rows,col=2)=>Math.min(...rows.map(x=>x[col]));
assert.equal(md.start,Date.UTC(2024,0,1));
assert.equal(md.minuteStart,Date.UTC(2024,2,5));
assert.equal(md.sources.length,25);
const provenance=read('行情来源.md');
for(const info of md.sources){
  assert(provenance.includes(info.url)&&provenance.includes(info.archive));
  assert(info.url.startsWith('https://data.binance.vision/data/spot/'));
  assert.match(info.archive,/^[a-f0-9]{64}$/);
  assert.match(info.csv,/^[a-f0-9]{64}$/);
}
for(const k of ['BTC','ETH','minutes']){
  const rows=md[k];
  assert.equal(rows.length,k==='minutes'?1440:8784);
  rows.forEach(([o,h,l,c,v,q,n,b,bq])=>{
    assert(h>=Math.max(o,c)&&l<=Math.min(o,c)&&l>0&&Number.isInteger(n)&&n>0);
    assert(v>0&&q>0&&q/v<=h+1e-6&&q/v>=l-1e-6&&b>=0&&b<=v&&bq>=0&&bq<=q);
  });
}
for(let i=0;i<24;i++){
  const r=md.minutes.slice(i*60,i*60+60);
  const reconstructed=[r[0][0],max(r),min(r),r[59][3],...[4,5,6,7,8].map(k=>r.reduce((n,x)=>n+x[k],0))];
  reconstructed.forEach((v,j)=>eq(v,md.BTC[1536+i][j]));
}
const b=md.BTC,e=md.ETH;
eq(b[1550][3]-max(b.slice(1526,1550)),23.61);
eq(b[1551][3]-max(b.slice(1526,1550)),-1913.75);
eq(b[1553][0]-b[1553][2],2125.42);
eq((b[1553][0]-b[1553][2])/(b[1553][1]-b[1553][2]),.9414510985116938);
eq(e[1550][3]*b[1551][3]/b[1550][3],3696.6937549564905);
eq(max(b.slice(1335,1359)),51958.55);
eq(min(b.slice(1360,1364)),52753.28);
assert.deepEqual(clean(md.minutes.slice(1020,1080).map(x=>x[2])).indexOf(b[1553][2]),10);
assert.deepEqual(clean(md.minutes.slice(1020,1080).map(x=>x[1])).indexOf(b[1553][1]),57);
const ends={purpose:[1551,1551+5/60,1552],trade:[],pair:[1552,1552],cost:[],axes:[1552,1552,1552],
  ohlc:[1550.25,1550.5,1550.75,1551],wick:[1554,1554,1555],interval:[1551,1552,1552],volume:[1552,1552,1552],
  trend:[417,418,419],level:[5210,5214,5215],break:[1360,1361,1364],average:[3382,3383,3383],motion:[1554,1554,1554],
  order:[],risk:[],evidence:[3380,3380,3381],plan:[7446,7447,7448],replay:[4075,4076,4077],review:[1361,1552]};
for(const spec of root.found){
  assert(root.lecture[spec.id].length===3);
  assert.equal(spec.historical,!!ends[spec.id].length);
  for(let k=0;k<spec.states.length;k++){
    const series=root.foundationSeries(spec.id,k);
    if(!series){assert.equal(ends[spec.id][k],undefined);continue}
    const {rows,start,step,ticker}=series;
    eq((start+rows.length*step-md.start)/3600000,ends[spec.id][k],spec.id);
    if(step===3600000)assert.deepEqual(clean(rows),clean(md[ticker].slice((start-md.start)/step,(start-md.start)/step+rows.length)));
    if(step===60000)assert.deepEqual(clean(rows),clean(md.minutes.slice((start-md.minuteStart)/step,(start-md.minuteStart)/step+rows.length)));
    if(series.lines.length)for(const [name,values] of series.lines){
      const n=+name.slice(2);
      values.forEach((v,j)=>{const at=(start-md.start)/step+j;eq(v,avg(md[ticker].slice(at-n+1,at+1).map(x=>x[3])))});
    }
  }
}
console.log('Verified 25 data references and 19,008 bars. Re-aggregated all nine fields and checked the lesson cutoffs and moving averages.');
// A separate implementation, using explicit slices and independently recomputed questions.
function reference(id,symbol,i){
  const a=md[symbol],r=a[i],pre=a.slice(i-24,i),[o,h,l,c,v,,,bq]=r,prior=a[i-1][3];
  const make=(first,value,ref=c)=>({i,group:first?0:1,value,ref});
  const osc=(t,j)=>(t[j][1]-t[j][2])/t[j-1][3];
  switch(id){
    case 'structure':{
      const rows=a.slice(i-11,i+1),old=rows.slice(0,6),recent=rows.slice(6);
      if(max(old)>=max(recent))return;
      const diff=min(recent)-min(old);return make(diff>0,diff);
    }
    case 'price':{
      if(h-l<=0||c+1e-9<l+2*(h-l)/3)return;
      const wick=100*(Math.min(o,c)-l)/(h-l);return make(wick>=60-1e-9,wick,h);
    }
    case 'pattern':{
      const peak=max(pre),diff=100*Math.abs(peak-h)/peak,ix=pre.findIndex(x=>x[1]===peak);
      if(ix>20||diff>1+1e-9||max(pre.slice(21))>=h)return;
      const line=min(pre.slice(ix+1));
      if(line>c)return;return make(diff<=.25+1e-9,diff,line);
    }
    case 'trend':{
      const old=avg(a.slice(i-12,i).map(x=>x[3])),fresh=avg(a.slice(i-11,i+1).map(x=>x[3]));
      if(c<=fresh+1e-9)return;return make(fresh-old>1e-9,fresh-old);
    }
    case 'momentum':{
      const start=a[i-6][3],half=a[i-3][3];
      if(c<=start)return;
      const m=((c-half)/half-(half-start)/start)*100;
      return make(m>1e-9,m);
    }
    case 'volatility':{
      const mean=avg(pre.map((_,j)=>osc(a,i-24+j))),value=osc(a,i)/mean;
      if(value<1)return;return make(value>=2,value,mean);
    }
    case 'volume':{
      const hi=max(pre);if(c<=hi)return;
      const relative=v/avg(pre.map(x=>x[4]));return make(relative>=2,relative,hi);
    }
    case 'flow':if(c<prior)return make(bq>v-bq+1e-10,bq*100/v);return;
    case 'schools':{
      const prev=min(pre);if(l>=prev)return;
      return make(c>prev,c-prev,prev);
    }
    case 'markets':if(c>prior)return make(c-prior>=prior/100-1e-8,(c-prior)*100/prior,md[symbol==='BTC'?'ETH':'BTC'][i][3]);return;
    case 'setups':{
      const prev=max(pre);if(h<=prev)return;
      return make(c>prev,(c-prev)*100/prev,prev);
    }
    case 'risk':{
      const past=a[i-4][3];if(c<=past)return;
      return make(c-past>=past*.02-1e-8,c*.99,c*.99);
    }
  }
}
function result(id,symbol,o,h){
  const a=md[id==='markets'?(symbol==='BTC'?'ETH':'BTC'):symbol],next=a.slice(o.i+1,o.i+h+1),c=next.at(-1)[3];
  const value=id==='volatility'?avg(next.map((row,k)=>(row[1]-row[2])/a[o.i+k][3])):id==='risk'?min(next):c;
  const pass=id==='risk'?value<=o.ref+1e-8:id==='pattern'?value<o.ref:value>o.ref;
  return [pass,(c-a[o.i][3])/a[o.i][3],value];
}
let observations=0,variants=0,observed=0,paired=0;
for(const id of caseKeys)for(const symbol of ['BTC','ETH']){
  const universe=[];
  for(let i=25;i<8784;i++){
    const control=reference(id,symbol,i),app=studyObservation(id,symbol,i);
    assert.equal(!!control,!!app,[id,symbol,i].join(' '));observations++;
    if(!app)continue;
    assert.equal(app.group,control.group,id+' '+symbol+' '+i);
    eq(app.value,control.value,id);eq(app.ref,control.ref);universe.push(control);observed++;
    for(const h of [1,4,12]){
      if(i+h>=8784)continue;
      const [pass,delta,metric]=result(id,symbol,control,h),actual=studyResult(app,h);
      assert.equal(actual.pass,pass,id+' '+symbol+' '+i);eq(actual.metric,metric);eq(actual.change,delta);
    }
  }
  for(const h of [1,4,12])for(const thin of [false,true]){
    const actual=studyCounts(id,symbol,h,thin);
    const halves=[[25,4368],[4368,8784]].map(([start,end])=>{
      const list=[];for(const o of universe){
        if(o.i<start||o.i+h>=end||thin&&list.length&&o.i-list.at(-1).i<24)continue;
        list.push(o);
      }return list;
    });
    for(const [period,eligible] of [halves[0],halves[1],halves.flat()].entries())for(const group of [0,1]){
      const selected=eligible.filter(e=>e.group===group),g=actual[period][group];
      const marks=selected.map(o=>result(id,symbol,o,h));
      assert.equal(g.n,selected.length);
      assert.deepEqual(Array.from(g.events,e=>e.i),selected.map(o=>o.i));
      assert.equal(g.yes,marks.filter(x=>x[0]).length);assert.equal(g.up,marks.filter(x=>x[1]>0).length);
      if(g.n){eq(g.median,median(marks.map(r=>r[1])));eq(g.p,g.yes/g.n)}
      else{assert.equal(g.median,null);assert.equal(g.p,null)}
    }
    const shared=root.sameStarts(id,symbol,thin,actual[2]);
    for(const [j,k] of [1,4,12].entries()){
      for(const group of [0,1]){
        const eligible=halves.flat().filter(o=>o.group===group&&o.i+12<(o.i<4368?4368:8784));
        const g=shared.table[j][group];
        assert.equal(g.n,eligible.length);
        assert.equal(g.yes,eligible.filter(o=>result(id,symbol,o,k)[0]).length);
        assert.deepEqual(Array.from(shared.matched[group],e=>e.o.i),eligible.map(o=>o.i));
        assert.equal(shared.changed[group],eligible.filter(o=>result(id,symbol,o,1)[0]!==result(id,symbol,o,12)[0]).length);
      }
    }
    if(h===12){
      const rows=root.sameStartsCSV(id,symbol,thin).trim().split('\r\n');
      assert.equal(rows.length,1+halves.flat().length);
      assert.equal(rows[0].split('","').length,21);
      for(const [i,o] of halves.flat().entries()){
        const fields=rows[i+1].slice(1,-1).split('","');
        assert.equal(fields.length,21);assert.equal(fields[5],root.studyThemes[id].buckets[o.group]);
        for(const [j,k] of [1,4,12].entries()){
          const [pass,delta,metric]=result(id,symbol,o,k);
          eq(+fields[10+4*j],metric);assert.equal(+fields[11+4*j],+pass);
          const a=md[id==='markets'?(symbol==='BTC'?'ETH':'BTC'):symbol];eq(+fields[12+4*j],a[o.i+k][3]);
        }
      }
      paired++;
    }
    variants++;
  }
}
assert.equal(variants,144);assert.equal(paired,48);
console.log('PASS: all 48 fixed cohorts, identical starts across all windows and 21-column CSV.');
assert.deepEqual(clean(studyCounts('volume','ETH',4).map(d=>d.map(g=>[g.yes,g.n]))),[[[69,94],[68,115]],[[57,94],[47,92]],[[126,188],[115,207]]]);
console.log('Compared '+observations+' hourly candidates, '+observed+' selected events and '+variants+' complete comparisons with independent calculations.');
// Rebuild each cell using integer cents. This independent path never calls the app's layer selector.
let layered=0;
for(const id of ['volume','price','markets'])for(const symbol of ['BTC','ETH'])for(const h of [1,4,12])for(const thin of [false,true]){
  const x=root.stratifiedStudy(id,symbol,h,thin);
  const list=md[symbol],other=md[symbol==='BTC'?'ETH':'BTC'];
  const cells=Array.from({length:3},()=>[[0,0],[0,0]]);
  const csv=root.comparisonCSV(id,symbol,h,thin,true).trim().split('\r\n');
  assert.equal(csv.length,x.n+1);assert.equal(csv[0].split('","').length,33);
  let cur=0;
  const cent=v=>Math.round(v*100);
  for(const [start,end] of [[25,4368],[4368,8784]]){
    let last=-Infinity;
    for(let i=start;i+h<end;i++){
      if(thin&&i-last<24)continue;
      const obs=reference(id,symbol,i);if(!obs)continue;
      last=i;
      const low=cent(min(list.slice(i-24,i))),high=cent(max(list.slice(i-24,i)));
      const [num,den]=id==='volume'?[cent(list[i][3]),high]:id==='price'?[cent(list[i][2]),low]:[cent(other[i][3]),cent(other[i-1][3])];
      const band=(num-den)*10000<=den*(id==='volume'?25:0)?0:(num-den)*10000<=den*50?1:2;
      const cell=cells[band][obs.group],pass=result(id,symbol,obs,h)[0];
      cell[0]+=+pass;cell[1]++;
      const fields=csv[++cur].slice(1,-1).split('","');
      assert.equal(fields.length,33);assert.equal(fields[27],x.config.labels[band]);
      eq(+fields[24],den/100);eq(+fields[25],num/100);eq(+fields[26],(num-den)*100/den);
      assert.equal(+fields[28],x.layers[band].groups[obs.group].n);
      assert.equal(+fields[29],x.layers[band].groups[obs.group].yes);assert.equal(+fields[30],x.layers[band].total);
      assert.equal(+fields[31],x.n);eq(+fields[32],x.layers[band].weight);
    }
  }
  assert.equal(cur,x.n);
  assert.deepEqual(clean(x.layers.map(row=>row.groups.map(g=>[g.yes,g.n]))),cells);
  const weights=cells.map(row=>(row[0][1]+row[1][1])/cur);
  weights.forEach((w,k)=>eq(w,x.layers[k].weight));
  if(cells.some((r,k)=>weights[k]&&r.some(pair=>!pair[1]))){
    assert.equal(x.adjusted,null);assert.equal(x.difference,null);assert.equal(root.seminarArithmetic(x).length,0);
  }else{
    const adjusted=[0,1].map(j=>cells.reduce((acc,c,k)=>acc+weights[k]*c[j][0]/c[j][1],0));
    adjusted.forEach((v,j)=>eq(v,x.adjusted[j]));eq(adjusted[0]-adjusted[1],x.difference);
    assert.equal(root.seminarArithmetic(x).length,2);
  }
  const state=root.rendered();Object.assign(state.field,{theme:id,symbol,horizon:h,thin,mode:'seminar'});
  const html=root.seminarPanel();
  assert(!/NaN|Infinity|undefined/.test(html));assert(html.includes(root.seminarAnswer(x)));
  assert.equal(html.includes('无法比较'),x.difference===null);
  layered++;
}
const vol=root.stratifiedStudy('volume','BTC',4,false);
assert.equal((100*vol.original).toFixed(2),'12.07');assert.equal((100*vol.difference).toFixed(2),'0.69');
const cross=root.stratifiedStudy('markets','BTC',4,true);
assert.equal(cross.layers[0].groups[0].n,0);assert.equal(cross.difference,null);
console.log('PASS: '+layered+' seminars checked by integer price comparisons, including all 33 CSV columns and empty-cell handling.');
Object.assign(root.rendered().field,{mode:'field',symbol:'BTC',horizon:4,thin:false});
// Make every later record inaccessible while rendering. Also test the secondary asset of paired studies.
function renderAsOf(last,fn){
  const saved={BTC:md.BTC,ETH:md.ETH};
  try{
    for(const name of ['BTC','ETH'])md[name]=new Proxy(saved[name],{
      get(records,prop){
        if(typeof prop==='string'&&/^\d+$/.test(prop)&&+prop>last)throw Error('Read beyond '+last+' in '+name+' at '+prop);
        return Reflect.get(records,prop);
      }
    });
    return fn();
  }finally{Object.assign(md,saved)}
}
// Apply the same price ceiling across all paper-account settings without using the next hour.
let plans=0;
const {workshopPlan,workshopLedger,workshopExample,emptyWorkshop}=root;
for(const rule of [0,1,2])for(const cash of [1000,600,50])for(const budget of [4,8,12])for(const fee of [0,.001]){
  const w={...emptyWorkshop(),cash,budget,rule,fee};
  const plan=workshopPlan(w);
  let units=0;
  for(let u=1;u<=20;u++){
    const spent=68.75*u*(1+fee),proceeds=68.2*u*(1-fee);
    if(spent<=cash&&spent-proceeds<=budget)units=u;
  }
  eq(plan.quantity,units/1000);
  assert.deepEqual(clean(plan.candidates),[true,false,false]);
  assert.equal(plan.ok,units>0&&rule===0);
  const result=workshopLedger(w);assert.equal(result.accepted,plan.ok);
  for(const record of result.rows){
    eq(record.buy,b[1551][0]*units/1000*(1+fee));
    eq(record.netSale,record.exit*units/1000*(1-fee));
    eq(record.net,record.gross-record.fees);
    if(record.exit===68200)assert(record.net>=-budget);
  }
  for(w.step=0;w.step<5;w.step++){
    const prior=()=>workshopExample(w);
    const text=w.step<2?renderAsOf(1550,prior):prior();
    assert(!/undefined|NaN|Infinity/.test(text));
    if(w.step<2)assert(!text.includes('66,773.05'));
    if(w.step<3)assert(!text.includes('68,194.43'));
  }
  plans++;
}
const receipt=workshopLedger(emptyWorkshop());
eq(receipt.quantity,.011);
[-6.02162451,-7.12052451,-22.80127806].forEach((n,j)=>eq(receipt.rows[j].net,n));
const path15=md.minutes.slice(900,960);
assert.equal(path15.findIndex(v=>v[2]<=68300),0);
assert.equal(path15.findIndex(v=>v[1]>=68950),4);
assert.equal(path15[0][2],68194.43);assert.equal(path15[0][1],68788);
const paper=read('从零开始.md');for(const term of ['-6.0216','-7.1205','-22.8013','0.011 BTC','15:00 至 15:01','15:04 至 15:05'])assert(paper.includes(term),term);
const changed=root.empty();changed.view='workshop';changed.workshop.notes[0]='原文';
for(const patch of [{step:5},{step:'2'},{cash:-4},{fee:'0'},{notes:[]},{rule:3},{budget:100}]){
  assert.throws(()=>root.readBackup(JSON.stringify({...changed,workshop:{...changed.workshop,...patch}})));
}
delete changed.workshop;assert.deepEqual(clean(root.readBackup(JSON.stringify(changed)).workshop),clean(root.emptyWorkshop()));
console.log('PASS: '+plans+' capstone configurations, five stages, independent cash flows, 1H versus 1m touch order and no early ledger.');
const markingText=read('历史研判.md'),picked=new Set();
for(const id of caseKeys)for(const k of [0,1]){
  const obs=caseObservation(id,k),r=root.emptyFieldRecord(),s=root.rendered();
  assert(obs);picked.add(obs.i);
  Object.assign(s.field,{theme:id,variant:k});s.field.records[id+'-'+k]=r;
  const pending=renderAsOf(obs.i,()=>root.casePanel());
  assert(!pending.includes(root.caseDebriefs[id][k])&&!pending.includes('field-next'));
  Object.assign(r,{value:root.answerString(obs).split(' ')[0],group:obs.group,call:2,argument:'<b>证据</b>',alternative:'反例',at:'2026-12-24 15:00 UTC'});
  assert(fieldGrade(obs,r).value&&fieldGrade(obs,r).group,id);
  assert(!fieldGrade(obs,{...r,value:String(obs.value+1)}).value);
  for(const [candidate,why] of root.nearbyCalculations(obs)){
    assert(Number.isFinite(candidate)&&why);
    const practice={...r,value:String(candidate)};
    if(!fieldGrade(obs,practice).value)assert(root.reviewFeedback(obs,practice).length>12);
  }
  r.revision={value:r.value,group:r.group,verified:true};
  for(let j=0;j<=4;j++){
    r.shown=j;const chart=studyChart(obs,j),html=renderAsOf(obs.i+j,()=>root.casePanel());
    assert.equal(html.includes('data-case-field="pause"'),j>0&&j<4);
    assert.equal(chart.start+chart.step*chart.rows.length,md.start+(obs.i+1+j)*3600000);
    assert.equal(html.includes(root.caseDebriefs[id][k]),j===4);
    for(const passage of root.annotatedPapers[id][k]){
      assert.equal(html.includes(passage),j===4);
      assert(markingText.includes(passage));
    }
    assert(!html.includes('<b>证据</b>'));
    assert.equal(html.includes('data-cmd="field-next"'),j<4);
    assert(!/NaN|undefined|Infinity/.test(html),id);
    assert.deepEqual(clean(root.readBackup(JSON.stringify(s))),clean(s));
  }
}
assert.equal(picked.size,24);
const old=root.empty();delete old.field;delete old.start.edition;delete old.start.firstAnswers;
old.start.notes.purpose='上一版原笔记';old.start.answers.purpose=1;old.start.blind={choice:0,shown:2,runs:[2]};
const upgraded=root.readBackup(JSON.stringify(old),true);
assert.equal(upgraded.start.legacy.notes.purpose,'上一版原笔记');
assert.equal(upgraded.start.legacy.answers.purpose,1);assert.equal(upgraded.start.answers.purpose,undefined);
assert.equal(upgraded.start.blind.shown,0);assert.equal(upgraded.start.legacy.blind.shown,2);
assert.deepEqual(clean(root.readBackup(JSON.stringify(upgraded))),clean(upgraded));
const snapshot=clean(root.rendered());
for(const mutate of [f=>f.theme='fake',f=>f.mode='unknown',f=>f.variant=2,f=>f.horizon=3,f=>f.symbol='Other',f=>f.thin='0',
  f=>f.records['price-1'].shown=5,f=>f.records['price-1'].group=2,f=>f.records['price-1'].at='',f=>f.records['price-1'].value='5e2',
  f=>f.records['price-1'].argument='',f=>f.records['price-1'].read=true,f=>f.records['price-1'].revision.group=3,f=>f.records['price-1'].pauses=['one','two'],f=>Object.assign(f.records['price-1'],{shown:1,pauses:['','later','']}),f=>f.records['flow-1'].revision.value='error',f=>f.records['price-1'].revision.verified='0',f=>f.comparisons.risk=0,f=>f.records['flow-3']={} ]){
  const bad=clean(snapshot);mutate(bad.field);assert.throws(()=>root.readBackup(JSON.stringify(bad)),String(mutate));
}
for(const invalid of ['',' ','foo','1e23','-','.-','4,5','12.4x','5/7','1+2'])assert(Number.isNaN(root.fieldNumber(invalid)));
assert(Number.isNaN(root.fieldNumber('2%','倍')));eq(root.fieldNumber('2%','%'),2);
for(const valid of ['−0.45','－０.４５','-0.45%'])eq(root.fieldNumber(valid),-.45);
console.log('PASS: 24 case series and 120 chronological views, input handling, previous edition archive and invalid backup fixtures.');
