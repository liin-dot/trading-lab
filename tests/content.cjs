// Data, formula and navigation checks for the generated, single-file edition. No browser needed.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const html=read('index.html'),manual=read('技术课库.md');
const script=html.match(/<script>([\s\S]*)<\/script>/)[1];
const src=script.slice(0,script.lastIndexOf('startReader();'));
const context=vm.createContext({
  localStorage:{getItem(){return null}},window:{addEventListener(){}},
  document:{addEventListener(){},getElementById(){return {}}}
});
const {allIds,catalog,labs,labResult,searchIds,categories,pathways,readBackup,empty}=vm.runInContext(
  src+'\n;({allIds,catalog,labs,labResult,searchIds,categories,pathways,readBackup,empty})',context);
const solve=(id,...params)=>Array.from(labs[id].solve(...params)[0],v=>String(v[1]));
const verify=(id,args,...expected)=>assert.deepEqual(solve(id,...args),expected.map(String),id+' '+args.join('/'));
const approx=(a,b)=>assert(Math.abs(Number(a)-Number(b))<.0051,a+' vs '+b);
assert.equal(allIds.length,84);
assert.equal(Object.keys(labs).length,60);
assert.equal(categories.length,12);
assert.equal(pathways.length,8);
assert.equal(new Set(allIds.map(id=>catalog[id].title)).size,84);
for(const id of allIds){
  assert(manual.includes('id="topic-'+id+'"'));
  assert(manual.includes('index.html#topic/'+id+')'));
  assert(manual.includes(catalog[id].title));
  if(!catalog[id].original)assert(manual.includes(catalog[id].solution));
}
for(const [,target] of manual.matchAll(/\]\(#([\w-]+)\)/g)){
  assert(manual.includes('id="'+target+'"'),'Missing anchor '+target);
}
for(const c of categories)assert(read('README.md').includes('](index.html#category/'+c.id+') | '+c.ids.length+' |'));
for(const [q,id] of Object.entries({'MA':'ma','EMA':'ema','WMA':'wma','BOLL':'boll','vwap':'vwap','AVL':'avl',
  'TRIX':'trix','SAR':'sar','SUPER':'super','MACD':'macd','RSI':'rsi','ATR':'atr','ETH/BTC':'ratio',
  '缠论':'chan','威科夫':'wyckoff','FVG':'fvg','均值回归':'revert','ADX':'adx','CVD':'cvd'})){
  assert.equal(searchIds(allIds,q)[0],id,'Top result for '+q);
}
const old=empty();delete old.library;old.week=4;old.tab=1;old.view='course';
for(const [q,id] of Object.entries({'资金管理':'l19','趋势判断':'l5','均线交叉':'macd','K线形态':'engulf','BTC联动':'corr',
  '交易流派':'lenses','冰山订单':'absorb','支撑阻力':'l6','双顶底':'double','趋势跟踪':'super'})){
  assert(searchIds(allIds,q).includes(id),q);
}
old.notes[13]='之前的作业';old.done[13]=true;old.quiz[13]=2;old.gates[4]=true;
const migrated=readBackup(JSON.stringify(old),true);
assert.equal(migrated.view,'library');assert.equal(migrated.library.recent[0],'l14');
assert.equal(migrated.notes[13],old.notes[13]);assert(migrated.done[13]&&migrated.gates[4]);
assert.equal(readBackup(JSON.stringify(migrated)).week,4);
assert.throws(()=>readBackup(JSON.stringify({...migrated,library:{...migrated.library,plan:['ema','ema']}})));
assert.throws(()=>readBackup(JSON.stringify({...migrated,library:{...migrated.library,current:'missing'}})));
assert(!html.match(/<(?:img|script|iframe|audio|video|link)\b[^>]*\b(?:href|src)=/i));
assert(!html.includes('/*SCRIPT*/')&&!html.includes('/*STYLE*/'));
console.log('Catalog, lesson titles, study guide links, search ranking, migration and offline checks passed.');

// Independently derived values from the worked examples and edge cases.
verify('ma',[105],'106.33',108,'+1.67');
verify('ema',[5,109],'33.33%',103,102);
verify('wma',[10,16],12,13,11);
verify('wma',[16,10],12,12,12);
verify('dc',[12],12,12,13);
verify('adx',[12,32],'向下占优','45.45');
verify('adx',[0,0],'相等','无定义');
verify('sar',[.1,96],95,96.5,96);
verify('super',[3,2],96,108,99);
verify('cloud',[80],'第 106 根','第 54 根','第 54 根');
verify('rsi',[3,1],4,75);verify('rsi',[0,0],0,'无定义');
verify('macd',[103,4],'+3','-1','-2');
verify('roc',[80,100],'30%','5%');
verify('stoch',[115,60],75,65,61.67,71.67);
verify('trix',[103],'2%','0.98%');
verify('divergence',[109,69],'+4','-9','候选');
verify('boll',[103,3],94,106,.75);
verify('atr',[100],5,10,6);
verify('squeeze',[100,4],'4%','12%','-66.67%');
verify('atrp',[2000,60],'2%','3%','乙更大');
verify('keltner',[4,2],12,8,'+4');
verify('dispersion',[3],'0%','3%','-0.1799%');
verify('dow',[54,51],'同时抬高','-1','+2');
verify('trendline',[94,98],1,98,0);
verify('pin',[95,102],1,6,1,'87.5%');
verify('inside',[98,104],'98～106',6,'不成立');
verify('engulf',[99,106],'100～105','是','否');
verify('retry',[107],108,109,2);
verify('double',[103],'112 与 111',103,'未跌破');
verify('shoulders',[102,103.5],.5,104,'满足');
verify('triangle',[104,96],20,14,8);
verify('flag',[95],20,5,'25%');
verify('fib',[80,120],104.72,100,95.28);
verify('harmonic',[112],20,'60%',92);
verify('wave',[116],10,20,14);
verify('chan',[99,106],'101～108','无','满足');
verify('center',[105,118],105,115,'105～115');
verify('gann',[2,6],'第 10 根','第 16 根',92);
verify('smc',[110],101,110,'无收盘越界');
verify('fvg',[105],102,3,'102～105');
verify('lenses',[92],90,88,'1.8 倍');
verify('vwap',[1,3],430,4,107.5);
verify('avl',[100,102],100.5,102,'-1.5');
verify('obv',[100,90],10,0,10);
verify('profile',[50],150,65,'100 与 101 并列');
verify('wyckoff',[95,94],180,'-47.22%',94);
verify('bookdepth',[99.8,100.2],.4,100,'0.4%');
verify('slippage',[4],4,100.5,2,0);verify('slippage',[6],5,100.6,3,1);
verify('delta',[5,25],'+20',-20,0,70);
verify('cvd',[3,2],1,'+2','+9');
verify('absorb',[90,.2],.022,.5);
verify('ratio',[48000,.032],'1536 USDT',1440,1632);
verify('relative',[3,1],-2,'-1.94%');
verify('align',[3,6],5,3,2);
verify('corr',[0,2],1,'2/3',1);verify('corr',[-2,-2],'无定义','1/3',1);
verify('beta',[2,1.2],'+2.5%','+1%','-1.5 个百分点');
verify('lag',[1],5,0,'0%');
verify('box',[89,101],'90～110',100,'先失效');
verify('revert',[93,93],'30%',-7,0);
verify('breakout',[101,104],102,'符合','未达');
verify('expectancy',[4,.25],'40%','+0.2R','-0.05R','41.67%');
verify('drawdown',[90],120,'25%','33.33%');
for(let n=2;n<=30;n++){
  const e=solve('ema',n,112);
  approx(e[1],(112*2+100*(n-1))/(n+1));
  approx(e[2],100+24*(n-1)/((n+1)*(n+1)));
}
for(let v=60;v<=120;v++){
  const [,loss,restore]=solve('drawdown',v);
  approx(parseFloat(loss),100*(120-v)/120);approx(parseFloat(restore),100*(120-v)/v);
}
for(let i=1;i<=10;i++)for(let j=1;j<=10;j++){
  const [,qty,price]=solve('vwap',i,j);
  assert.equal(+qty,i+j);approx(price,100+10*j/(i+j));
  assert.equal(solve('adx',i,j)[1],solve('adx',j,i)[1]);
  approx(solve('rsi',i,j)[1],100-100/(1+i/j));
}
let variants=0;
for(const [id,spec] of Object.entries(labs)){
  const defaults=spec.controls.map(c=>c[4]);
  for(const [index,[label,min,max,step,initial]] of spec.controls.entries()){
    approx((initial-min)/step,Math.round((initial-min)/step));
    for(let tick=0;tick<=Math.round((max-min)/step);tick++){
      const args=[...defaults];args[index]=Number((min+tick*step).toFixed(6));
      const output=labResult(id,args);
      assert(!/NaN|Infinity|undefined/.test(output),id+' '+label);
      variants++;
    }
  }
}
console.log('PASS: 60 interactive examples checked with independent values, '+variants+' individual slider positions verified.');
