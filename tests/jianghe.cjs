// Independent event selection, no network and no browser profile.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8').replace(/\r\n/g,'\n');
const {docs,rev}=require('../tools/jianghe-sources.cjs');
const {prompt}=require('../tools/jianghe-coach.cjs');
const code=read('index.html').match(/<script>([\s\S]*)<\/script>/)[1];
const context=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){},getElementById(){return {}}}});
const run=code=>vm.runInContext(code,context);
const plain=v=>JSON.parse(JSON.stringify(v));
const {jhSource,jhLessons,jhPractice,jhWalkNotes,jhCases,jhKinds,jhCSV,jhCompute,jhABC,jhKind,jhSlice,jhDefault,
  jhTests,jhStudyDefs,jhStats,jhCaseText,jhBudget,jhBlank,jhBlind,jhPage,jhMatches,marketData,hTime,empty,readBackup,s}=run(
  code.slice(0,code.lastIndexOf('startReader();'))+'\n;({jhSource,jhLessons,jhPractice,jhWalkNotes,jhCases,jhKinds,jhCSV,jhCompute,jhABC,jhKind,jhSlice,jhDefault,jhTests,jhStudyDefs,jhStats,jhCaseText,jhBudget,jhBlank,jhBlind,jhPage,jhMatches,marketData,hTime,empty,readBackup,s})');
assert.deepEqual(plain(jhSource),{docs,rev});
assert.equal(jhMatches('').length,57);
assert(jhMatches('N 字').includes('n-structure'));
for(const [id,d] of Object.entries(docs)){
  if(id!=='LICENSE')assert(d.body.includes('Trader_TX')&&d.body.includes('CC BY-NC 4.0'),id);
  if(d.file.startsWith('capabilities/'))assert(docs['capability-index'].body.includes(d.file),id);
  Object.assign(s.jh,{mode:'cards',card:id});assert(jhPage().includes('jh-article'));
}
assert.equal(jhLessons.length,12);assert.equal(jhPractice.length,12);
assert.equal(new Set(jhPractice.map(e=>e.end)).size,12);
assert.equal(jhWalkNotes.length,12);
for(const [k,l] of jhLessons.entries()){
  assert(l.refs.every(x=>docs[x])&&l.choices[l.correct]&&l.why&&l.task);
  Object.assign(s.jh,{mode:'lesson',lesson:k});
  const html=jhPage();
  assert(html.includes(l.question)&&!html.includes(l.why)&&html.includes(jhPractice[k].answer));
  assert.doesNotMatch(html,/NaN|undefined|Infinity/);
  const x=jhPractice[k],lines=prompt(['practice',String(k+1)]).split('\n');
  assert.equal(lines.length,28);assert(!lines.includes(x.answer));
  assert.deepEqual(lines.at(-1).split(',').slice(2).map(Number),plain(marketData[x.asset][x.end].slice(0,4)));
  for(const [asset,t] of jhCases)if(x.asset===asset)assert(t>=x.end||t+4<x.end-24,'Transfer reveals blind continuation');
}
const eth=marketData.ETH;
assert.equal(hTime(6403),'2024-09-23 19:00');
assert.equal(eth[6387][1],2687.24);assert.equal(eth[6397][2],2631.45);
assert.equal(eth[6400][1],2702.82);assert.equal(eth[6402][3],2680.02);
assert.equal(Math.max(...eth.slice(6378,6402).map(r=>r[1])),2702.82);
assert.equal(Math.min(...eth.slice(1030,1041).map(r=>r[2])),2631.55);
assert.equal(jhBudget(['1000','2680','2630','10','0.1']).qty,.1807);
assert.equal(jhBudget(['1000','100','96','20','0']).qty,5);
assert.equal(jhBudget(jhDefault().calc).qty,4.7664);
for(const x of ['','-1','1e2','1.2.3','Infinity','10001'])assert.equal(jhBudget(['1000','100','96',x,'0']),null);
assert.equal(jhBudget(['1000','100','100','20','0']),null);
assert.equal(jhBudget(['1000','100','96','20','100']),null);
assert.equal(jhBudget(['20','100','96','20','0']).cap,'现金');
assert.equal(jhBudget(['1000','100.1','100','0.3','0']).qty,3);
assert.equal(jhBudget(['1000','100','99.9','0.3','0']).qty,3);
assert.equal(jhBudget(['1000','100','99.9','0.3','0.10000000001']),null);
const kinds=new Set();
for(const [i,[asset,t]] of jhCases.entries()){
  const data=marketData[asset],w=data.slice(t-20,t+1);
  function point(lo,hi,high){
    const arr=w.slice(lo,hi).map(r=>r[high?1:2]);
    return lo+arr.indexOf((high?Math.max:Math.min)(...arr));
  }
  const pts=[point(0,7,false),point(7,14,true),point(14,20,false)];
  const top=w[pts[1]][1],kind=w[20][3]>top?0:w[20][1]>top?1:2;
  assert.deepEqual(plain(jhABC(w)),pts);assert.equal(jhKind(w,pts[1]),kind);kinds.add(kind);
  const r={...jhBlank(),pts,kind,call:2,basis:'试验',cancel:'有效期限',plan:'保留',at:'2024-12-01 10:00 UTC'};
  const j={...jhDefault(),mode:'blind',blind:i,records:{[i]:r}};
  assert(prompt(['mark',String(i+1)]).endsWith(jhKinds[kind]));
  for(let n=0;n<=4;n++){
    r.shown=n;
    const before=jhBlind(j),report=jhCaseText(i,r),future=data.slice(t+1+n,t+5);
    assert.equal((before.match(/class="jh-bar /g)||[]).length,21+n);
    assert.equal(before.includes('复盘与订正'),n===4);
    assert.equal(report.includes('期末变化'),n===4);
    assert.equal(jhSlice(i,n).rows.length,21+n);
    const lines=prompt(['blind',String(i+1),String(n)]).split('\n');
    assert.equal(lines.length,24+n);
    assert.deepEqual(lines.at(-1).split(',').slice(2).map(Number),plain(data[t+n].slice(0,4)));
    try{
      // Changing the entire unrevealed suffix must have no effect on markup, scale, grade or copy text.
      for(let f=t+n+1;f<=t+4;f++)data[f]=[987654,987655,987653,987654];
      assert.equal(jhBlind(j),before);assert.equal(jhCaseText(i,r),report);
    }finally{future.forEach((v,k)=>data[t+1+n+k]=v)}
  }
}
assert.equal(kinds.size,3);assert.equal(jhCases.length,12);
assert.throws(()=>prompt(['blind','2','5']));assert.throws(()=>prompt(['mark','2','1']));
const backup=plain(empty());backup.notes[0]='保留';delete backup.jh;
const restored=readBackup(JSON.stringify(backup));assert.equal(restored.notes[0],'保留');assert.deepEqual(plain(restored.jh),plain(jhDefault()));
for(const inc of [{records:{0:{...jhBlank(),shown:1}}},{records:{0:{...jhBlank(),pts:[0,1,25]}}},{records:{11:{...jhBlank(),steps:['x','','','']}}},{answers:{0:[1,3]}},{notes:{0:7}},{card:'toString'},{blind:12},{mode:'other'},{thin:1},{memo:{},horizon:8},{memos:{'0-BTC-4-1':false}}])
  assert.throws(()=>readBackup(JSON.stringify({...backup,jh:{...jhDefault(),...inc}})));
console.log('PASS: offline source set, 12 chapters, 12 transfer charts, 12 structure exercises at 60 cutoffs, coach prompts, sizing, migration and invalid backups.');

// Compute rolling highs in cents. Compute all qualifying candidates before applying spacing.
const mid=Date.UTC(2024,6,1)/36e5-Date.UTC(2024,0,1)/36e5;
let selected=0,settings=0;
assert.equal(jhTests.length,6);
for(const asset of ['BTC','ETH']){
  const a=Array.from(marketData[asset],r=>Array.from(r.slice(0,4),p=>Math.round(p*100)));
  const high=(i,n)=>Math.max(...a.slice(i-n,i).map(r=>r[1])),low=(i,n)=>Math.min(...a.slice(i-n,i).map(r=>r[2]));
  const candidates=Array.from({length:6},()=>[]);
  for(let i=25;i<a.length;i++){
    const [o,h,l,c]=a[i],old=high(i,24),prior=high(i-1,24);
    if(h>old){
      candidates[0].push([i,c>old?a[i+1]?.[3]>c:null,old]);
      candidates[1].push([i,c>old,old]);
    }
    if(a[i-1][3]>prior&&l<=prior)candidates[2].push([i,c>prior,prior]);
    const A=low(i-13,7),B=high(i-6,7),C=low(i,6);
    if(B>high(i-13,7)&&B>=high(i,6)&&l>C){
      if(c>B)candidates[3].push([i,C>A,B]);
      if(A<C&&C<B&&c>a[i-1][3])candidates[4].push([i,B-C<=C-A,B]);
    }
    if(i>25){
      const ref=high(i-2,24);
      if(a[i-2][3]>ref&&a[i-1][3]<a[i-2][3]&&a[i-1][2]<=ref&&c>a[i-1][3])candidates[5].push([i,a[i-1][3]>=ref,ref]);
    }
  }
  for(const [test,pool] of candidates.entries())for(const horizon of [1,4,12])for(const thin of [true,false]){
    const j={...jhDefault(),asset,test,horizon,thin},expected=[];
    const next=[0,0];
    for(const [i,yes,ref] of pool){
      const half=i>=mid?1:0,base=i+(test===0?1:0);
      if(base+horizon>=(half?a.length:mid)||i<next[half])continue;
      if(thin)next[half]=i+24;
      if(yes===null)continue;
      expected.push([i,base,half+1,yes?0:1,ref,a[base][3],a[base+horizon][3]]);
    }
    const events=jhCompute(j),csv=jhCSV(j).split('\r\n');
    const stats=jhStats(j,events);
    assert.equal(csv.length,events.length+1);assert.equal(events.length,expected.length);
    events.forEach((e,i)=>{
      const [t,base,half,g,ref,c,last]=expected[i];
      assert.deepEqual([e.i,e.base,e.half,e.group,e.ref,e.start,e.finish,e.up],[t,base,half,g,ref/100,c/100,last/100,last>c]);
      const row=csv[i+1].split(',');
      assert.equal(row.length,15);assert.equal(row[5],hTime(base+1));assert.equal(row[9],jhStudyDefs[test][1+g]);
      assert.equal(row[12],hTime(base+horizon+1));assert.equal(+row[13],last/100);assert.equal(row[14],last>c?'是':'否');
    });
    for(const [k,row] of stats.entries())for(const [g,d] of row.entries()){
      const match=expected.filter(r=>(k===2||r[2]===k+1)&&r[3]===g);
      assert.equal(d.n,match.length);assert.equal(d.yes,match.filter(r=>r[6]>r[5]).length);
    }
    selected+=events.length;settings++;
  }
}
assert.deepEqual(plain(jhStats(jhDefault()).map(row=>row.map(g=>[g.yes,g.n]))),[[[13,23],[8,20]],[[5,17],[10,26]],[[18,40],[18,46]]]);
console.log('PASS: independently verified '+settings+' settings and '+selected+' events with CSV and per-half denominators.');
