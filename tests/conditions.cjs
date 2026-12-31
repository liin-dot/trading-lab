// Recompute the price-only classroom examples with a separate, integer-cent event walker.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const {prompt}=require('../tools/jianghe-coach.cjs');
const ctx=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){},getElementById(){return {}}}});
const run=code=>vm.runInContext(code,ctx);
const src=read('index.html').match(/<script>([\s\S]*)<\/script>/)[1];
run(src.slice(0,src.lastIndexOf('startReader();')));
const {marketData:md,cnGroups,cnScan,cnStats,cnSplit,cnCSV,cnDecision,cnCases,cnSetup,cnExampleSteps,cnVerdict,cnDefault,
  cnBlank,cnDone,cnView,cnChoices,cnDrillText,cnPage,cnTags,cnReport,cnSandbox,cnRoles,cnQuestions,cnFields,
  jhPage,jhHash,jhLocation,jhCases,s,empty,readBackup}=run(`({marketData,cnGroups,cnScan,cnStats,cnSplit,cnCSV,cnDecision,
  cnCases,cnSetup,cnExampleSteps,cnVerdict,cnDefault,cnBlank,cnDone,cnView,cnChoices,cnDrillText,cnPage,cnTags,cnReport,
  cnSandbox,cnRoles,cnQuestions,cnFields,jhPage,jhHash,jhLocation,jhCases,s,empty,readBackup})`);
const plain=v=>JSON.parse(JSON.stringify(v));
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,JSON.stringify([a,b]));
const stamp=i=>new Date(Date.UTC(2024,0,1,i)).toISOString().slice(0,16).replace('T',' ');
const prices=asset=>Array.from(md[asset],r=>Array.from(r.slice(0,4),p=>Math.round(p*100)));
const outcomes={ETH:[[23,13],[19,9],[18,9],[14,5]],BTC:[[23,9],[22,9],[19,9],[18,9]]};
const manual=read('条件论.md'),svg=read('figures/conditions-eth.svg');
const pure=html=>assert.doesNotMatch(html,/成交量|放量|缩量|均线|行情指标|主动买量|hc-vol|NaN|undefined|Infinity|\[object Object\]/);
function chart(html){
  const archive=html.match(/data-archive="([^"]*)"/);
  assert(archive);
  const a=JSON.parse(archive[1].replace(/&quot;/g,'"'));
  assert(a.hideVolume&&a.simplify&&a.rows.every(row=>row.length===4));
  assert.equal((html.match(/<th scope="col">/g)||[]).length,5);
  return a;
}
function walk(a){
  const top=(start,end)=>Math.max(...a.slice(start,end).map(r=>r[1]));
  const found=[];
  let i=24;
  while(i<a.length){
    const b=i++,level=top(b-24,b);
    if(a[b][3]<=level)continue;
    const origin=a[b][0];
    const hit=a.slice(i,i+3).findIndex(r=>r[2]<=level);
    if(hit<0){i+=3;continue}
    const p=i+hit;i=p+1;
    const [,high,low,pclose]=a[p],peak=top(b,p);
    if(pclose<level)continue;
    const trigger=a.slice(i,i+3).findIndex(r=>r[2]<=low||r[3]<level||r[3]>high);
    if(trigger<0){i+=3;continue}
    const t=i+trigger;i=t+1;
    const [, ,floor,close]=a[t];
    if(floor<=low||close<level||i>=a.length)continue;
    const entry=a[i][0];
    if(entry<=low){i++;continue}
    const target=entry+2*(entry-low),future=a.slice(i,i+12);
    const stopBar=future.findIndex(r=>r[2]<=low),targetBar=future.findIndex(r=>r[1]>=target);
    const offset=Math.min(...[stopBar,targetBar,11].filter(n=>n>=0));
    if(offset>=future.length)break;
    const end=i+offset;i=end+1;
    const reason=offset===stopBar?'止损':offset===targetBar?'止盈':'期限结束';
    const exit=offset===stopBar?Math.min(a[end][0],low):offset===targetBar?target:a[end][3];
    // Profit in thousandths of cents; the fixed round-trip cost is one thousandth of entry.
    const net=((exit-entry)*1000-entry)/((entry-low)*1000+entry);
    found.push({b,p,t,end,reason,net,held:low>origin,beyond:close>peak,entry,level,origin,peak,high,low,close,target,exit});
  }
  return found;
}
function verifyStats(list){
  const o=cnStats(list),n=list.length,wins=list.filter(v=>v.net>0).length;
  assert.equal(o.n,n);assert.equal(o.wins,wins);
  if(!n){assert.deepEqual([o.avg,o.rate,o.dd],['—','—','—']);return}
  const totals=[0];for(const e of list)totals.push(totals.at(-1)+e.net);
  const dd=Math.max(...totals.flatMap((x,k)=>totals.slice(k).map(y=>x-y)));
  const avg=totals.at(-1)/n;
  assert.equal(o.dd,dd.toFixed(2)+'R');assert.equal(o.rate,(100*wins/n).toFixed(1)+'%');
  assert.equal(o.avg,(avg>0?'+':'')+avg.toFixed(2)+'R');
}
const blindRanges=[];
for(const [id,pair] of cnCases.entries()){
  const m=cnSetup(pair),expected=[[0,1],[0,0,3],[2],[2],[0,0,1]][id];
  const a=md[m.asset],r=cnBlank(),c={...cnDefault(),step:1,trial:id,drills:{[id]:r}};
  blindRanges.push([m.asset,m.p+1,m.p+expected.length]);
  assert.equal(m.level,Math.max(...a.slice(m.b-24,m.b).map(row=>row[1])));
  assert.equal(m.p,m.b+1);assert(a[m.b][3]>m.level&&m.low<=m.level&&a[m.p][3]>=m.level);
  for(let n=0;n<=expected.length;n++){
    r.shown=n;
    const render=()=>cnPage({conditions:c});
    const html=render(),paper=cnDrillText(c,id),info=chart(html);
    pure(html);pure(paper);
    assert.deepEqual(info.rows,plain(a.slice(m.b-24,m.p+n+1).map(row=>row.slice(0,4))));
    assert.equal(info.start+info.step*info.rows.length,Date.UTC(2024,0,1,m.p+n+1));
    assert(!html.includes('data-cn="review"'));
    const cli=prompt(['condition',String(id+1),String(n)]),lines=cli.split('\n').filter(l=>/^\d+,2024/.test(l));
    assert.equal(lines.length,info.rows.length);assert.equal(lines.at(-1).split(',')[1],stamp(m.p+n));
    const future=a.slice(m.p+n+1,m.p+4);
    try{
      for(let j=0;j<future.length;j++)a[m.p+n+1+j]=[1,9,0,3,111,222,333,444,555];
      assert.equal(render(),html,'Future bars leaked into blind exercise');
      assert.equal(cnDrillText(c,id),paper);
    }finally{future.forEach((v,j)=>a[m.p+n+1+j]=v)}
    if(!n)continue;
    const v=cnVerdict(m,n);
    assert.equal(v.answer,expected[n-1]);assert(!paper.includes(v.why));assert(!html.includes(v.why));assert(!cli.includes(v.why));
    const mark=prompt(['condition-mark',String(id+1),String(n)]);
    assert(mark.includes(v.why)&&mark.includes(cnChoices[v.answer]));
    r.rounds.push({choice:0,basis:'<原判 & 依据>',at:'时间 '+n});
    assert(cnDrillText(c,id).includes(v.why));
    assert.equal(cnDone(c,id),n===expected.length);
    assert(render().includes('&lt;原判 &amp; 依据&gt;'));
    const d=empty();d.jh.conditions=c;
    assert.deepEqual(plain(readBackup(JSON.stringify(d)).jh.conditions),plain(c));
  }
  assert.throws(()=>prompt(['condition',String(id+1),String(expected.length+1)]));
  assert(cnPage({conditions:c}).includes('data-cn="review"'));
  assert(!cnPage({conditions:c}).includes('data-cmd="cn-show"'));
}
for(const [low,close,n,answer] of [[98,104,1,2],[99,99,3,2],[99,102,1,0],[99,100,2,0],[99,102,3,3],[99,103,3,1]]){
  assert.equal(cnDecision({low:98,level:100,high:102},[101,106,low,close],n),answer);
}
console.log('PASS: five blind exercises, ten decisions, no future bars, terminal states, ties, veto priority and offline coach parity.');
for(const asset of ['BTC','ETH']){
  const rows=prices(asset),results=walk(rows),actual=cnScan(asset),base=cnGroups(asset,0)[0];
  assert.equal(results.length,23);assert.equal(actual.length,23);
  assert.deepEqual(plain(base),plain(actual));
  for(const [i,r] of results.entries()){
    const item=actual[i];
    for(const k of ['b','p','t','end','held','beyond','reason'])assert.equal(item[k],r[k],asset+' '+i+' '+k);
    assert(item.origin<md[asset][item.b][3]);
    for(const k of ['level','peak','low','high','origin','close','entry','target','exit'])assert.equal(Math.round(item[k]*100),r[k]);
    close(item.cost,r.entry/100000);close(item.net,r.net);
    for(const [symbol,start,end] of [...blindRanges,...jhCases.map(([code,t])=>[code,t+1,t+4])])
      if(symbol===asset)assert(r.end<start||r.b-4>end,asset+' review overlaps blind continuation');
    for(const revealed of [false,true]){
      const x=cnPage({conditions:{...cnDefault(),step:2,asset,pick:i,revealed}});
      const detail=x.slice(x.indexOf('id="cn-ledger"')),view=chart(detail);
      pure(x);
      assert.deepEqual(view.rows,plain(md[asset].slice(r.b-4,(revealed?r.end:r.t)+1).map(row=>row.slice(0,4))));
      assert.equal(detail.includes('模拟入场'),revealed);
      assert.equal(detail.includes('退出柱开始'),false);
      if(!revealed)assert.doesNotMatch(detail,/止盈|止损|期限结束|净 R|模拟价/);
    }
  }
  for(const tag of [0,1,2]){
    const split=cnGroups(asset,tag),yes=r=>[r.held,r.beyond,r.held&&r.beyond][tag];
    assert.deepEqual(plain(split[1].map(r=>r.b)),results.filter(yes).map(r=>r.b));
    assert.deepEqual(plain(split[2].map(r=>r.b)),results.filter(r=>!yes(r)).map(r=>r.b));
    for(const list of split)verifyStats(list);
    for(const [list,k] of [[split[0],0],[split[1],tag+1]]){
      const o=cnStats(list);assert.deepEqual([o.n,o.wins],outcomes[asset][k]);
      assert(manual.includes(o.wins+' / '+o.n+' | '+o.rate+' | '+o.avg+' | '+o.dd));
    }
    const csv=cnCSV(asset,tag).split('\r\n');
    assert.equal(csv.length,24);assert.equal(csv[0].split(',').length,23);
    for(const [i,line] of csv.slice(1).entries()){
      const cols=line.split(','),r=results[i];
      assert.equal(cols.length,23);
      assert.deepEqual(cols.slice(0,4),[asset+'USDT',stamp(r.b),stamp(r.p),stamp(r.t+1)]);
      assert.deepEqual(cols.slice(4,10).map(Number),[r.level,r.low,r.high,r.origin,r.peak,r.close].map(v=>v/100));
      assert.deepEqual(cols.slice(10,15),[String(+r.held),String(+r.beyond),cnTags[tag][0],String(+yes(r)),stamp(r.t+1)]);
      assert.deepEqual(cols.slice(15,18).map(Number),[r.entry/100,r.low/100,r.target/100]);
      assert.equal(cols[18],stamp(r.end));assert.equal(+cols[19],r.exit/100);assert.equal(cols[20],r.reason);
      close(+cols[21],r.entry/100000);close(+cols[22],r.net);
    }
    assert(prompt(['condition-study',asset,String(tag+1)]).includes(cnTags[tag][1]));
  }
  const split=cnSplit(asset);
  assert.equal(split[0][1].n,0);assert.equal(split[0][1].rate,'—');
  assert.equal(split.reduce((n,[,v])=>n+v.n,0),23);
  const saved=md[asset];
  try{
    md[asset]=saved.map(r=>r.slice(0,4));
    assert.deepEqual(plain(cnScan(asset)),plain(actual));
    for(let k=0;k<4;k++)pure(cnPage({conditions:{...cnDefault(),step:k,asset}}));
  }finally{md[asset]=saved}
}
console.log('PASS: 17,568 hourly bars, 46 entries and exits in cents, 6 paired comparisons, 138 CSV rows, 92 review charts, OHLC-only rescan.');

const example=cnExampleSteps();
assert.deepEqual(plain(run('cnTwoMarkets()')),[['ETH/USDT','5 / 14','-0.27R','8 / 9','+0.97R'],['BTC/USDT','9 / 18','-0.08R','0 / 5','-0.86R']]);
for(const [,desc] of run('cnRuleExample'))assert(manual.includes(desc));
for(const term of ['68.0%','23.32','10.01 USDT','43.68319 USDT','0.2289 ETH','9.9991 USDT','4.38 USDT'])assert(manual.includes(term));
assert.deepEqual(plain(example.map(x=>x[0])),[944,946,947,959]);
assert(example[3][2].includes('2,486.56')&&example[3][2].includes('-0.44R'));
for(const [phase,[i,title,note]] of example.entries()){
  const page=cnPage({conditions:{...cnDefault(),phase}});
  pure(page);assert.equal(chart(page).rows.length,i-920+1);
  assert(page.includes(note)&&manual.includes(note)&&manual.includes(title));
  if(phase<3)assert(!page.includes('2,486.56'));
}
for(const [q,labels,k,why] of cnQuestions){
  assert(manual.includes(q)&&manual.includes(why)&&manual.includes(labels[k]));
}
for(const [name,,,example] of cnRoles)assert(manual.includes(name)&&manual.includes(example));
for(const [name,desc] of cnSandbox)assert(manual.includes(name)&&manual.includes(desc));
for(const [name] of cnFields)assert(manual.includes(name));
assert.doesNotMatch(svg,/<script|href=|<image|2,486\.56/);pure(svg);pure(manual);
for(const i of [1,2,3,4]){
  jhLocation(s.jh,'conditions',String(i));
  assert.equal(jhHash(s.jh),'#jianghe/conditions/'+i);
  pure(jhPage());
  assert.deepEqual(Object.keys(cnView(s.jh.conditions)),['step','trial','phase','variant','asset','tag','group','pick','revealed']);
}
for(let i=0;i<12;i++){
  Object.assign(s.jh,{mode:'lesson',lesson:i});pure(jhPage());
}
const old=empty();delete old.jh.conditions;
old.jh.notes[2]='保留历史作业';old.week=8;old.notes[4]='旧系统课笔记';
const restored=readBackup(JSON.stringify(old));
assert.deepEqual(plain(restored.jh.conditions),plain(cnDefault()));assert.equal(restored.week,8);assert.equal(restored.jh.notes[2],'保留历史作业');
const round={choice:0,at:'now',basis:'依据'};
for(const invalid of [{step:4},{trial:5},{variant:6},{revealed:1},{phase:-1},{asset:'ABC'},{tag:3},{group:3},{pick:23},{asset:'BTC',group:2,tag:0,pick:1},
    {answers:{0:[1]}},{answers:{'-1':[0,1]}},{answers:{2:[0,3]}},{memos:{'ETH-3':'无效'}},{memos:{'ETH-1':2}},{rules:['草稿']},{versions:[{at:'now',rules:cnDefault().rules}]},
    ...[{shown:2},{shown:1,review:'提前写'},{choice:2},{shown:1,basis:'a'.repeat(4001)},{rounds:[round]},{shown:2,rounds:[round]},{shown:1,rounds:[{...round,basis:' '}]}].map(d=>({drills:{2:{...cnBlank(),...d}}}))]){
  const d=empty();Object.assign(d.jh.conditions,invalid);assert.throws(()=>readBackup(JSON.stringify(d)),/条件论/);
}
assert.equal(cnReport(cnDefault()),'');
const record=cnDefault();
record.answers[0]=[2,0];record.rules=cnFields.map(([v])=>'原稿 '+v);record.versions.push({at:'时间',rules:record.rules.slice()});
record.rules[0]='新稿';record.memos['ETH-1']='对照笔记';
const text=cnReport(record);
assert(text.includes('原稿 方向和位置')&&text.includes('新稿')&&text.includes('对照笔记')&&text.includes('首答'));
console.log('PASS: sample exit on bar 12, handout, illustrations, deep links, chapter charts, migration, malformed snapshots and learner reports.');
