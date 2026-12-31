const jhCases=[['ETH',1077],['BTC',609],['ETH',8189],['BTC',4588],['ETH',7743],['BTC',2075],['ETH',3709],['BTC',8191],['ETH',2526],['BTC',2319],['ETH',1387],['BTC',2964]];
const jhModes=['lesson','conditions','blind','sample','cards'];
const jhKinds=['收盘超过 B','仅盘中超过 B','高点未越过 B'];
const jhCalls=['期末高于当前收盘','期末不高于当前收盘','保留判断'];
const jhTests=['突破后的跟随','盘中冲高与收回','回踩与收复','低点抬高的 N 字候选','回撤深浅与再起','上破后再试'];
function jhDefault(){
  return {mode:'lesson',lesson:0,blind:0,card:'n-structure',answers:{},notes:{},records:{},asset:'ETH',test:0,horizon:4,thin:true,
    calc:['1000','100','96','20','0.10'],memos:{},conditions:cnDefault()};
}
function jhBlank(){return {pts:[null,null,null],kind:-1,call:-1,basis:'',cancel:'',plan:'',at:'',shown:0,review:'',steps:['','','','']}}
function jhReady(r){return r.pts.every(Number.isInteger)&&r.pts[0]<r.pts[1]&&r.pts[1]<r.pts[2]&&r.kind>=0&&r.call>=0&&[r.basis,r.cancel,r.plan].every(t=>t.trim())}
function jhValidate(j){
  const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const str=v=>typeof v==='string'&&v.length<=4000;
  const int=(v,n,min=0)=>Number.isInteger(v)&&v>=min&&v<n;
  const map=(v,n,fn)=>obj(v)&&Object.entries(v).every(([k,h])=>String(+k)===k&&int(+k,n)&&fn(h));
  function rec(r){
    return obj(r)&&Array.isArray(r.pts)&&r.pts.length===3&&r.pts.every(v=>v===null||int(v,21))&&
      int(r.kind,3,-1)&&int(r.call,3,-1)&&int(r.shown,5)&&[r.at,r.basis,r.cancel,r.plan,r.review].every(str)&&
      (!r.at?(!r.shown&&!r.review):jhReady(r))&&(!r.review||r.shown===4)&&
      Array.isArray(r.steps)&&r.steps.length===4&&r.steps.every((v,i)=>str(v)&&(!v||i<r.shown));
  }
  if(!obj(j)||!jhModes.includes(j.mode)||!int(j.lesson,jhLessons.length)||!int(j.blind,jhCases.length)||typeof j.card!=='string'||!Object.hasOwn(jhSource.docs,j.card)||
     !map(j.answers,jhLessons.length,a=>Array.isArray(a)&&a.length===2&&a.every(k=>int(k,3)))||!map(j.notes,jhLessons.length,str)||!map(j.records,jhCases.length,rec)||
     !['BTC','ETH'].includes(j.asset)||!int(j.test,jhTests.length)||![1,4,12].includes(j.horizon)||typeof j.thin!=='boolean'||!obj(j.memos)||
     !Object.entries(j.memos).every(([k,v])=>/^[0-5]-(BTC|ETH)-(1|4|12)-(0|1)$/.test(k)&&str(v))||
     !Array.isArray(j.calc)||j.calc.length!==5||!j.calc.every(x=>typeof x==='string'&&x.length<=24))throw Error('江河专项记录无效');
  cnValidate(j.conditions);
}
function jhCoordinates({mode,lesson,blind,card,asset,test,horizon,thin}){return {mode,lesson,blind,card,asset,test,horizon,thin}}
function jhHash(j){
  if(j.mode==='conditions')return '#jianghe/conditions/'+(j.conditions.step+1);
  return '#jianghe/'+(j.mode==='lesson'?j.lesson+1:j.mode==='blind'?'blind/'+(j.blind+1):j.mode==='cards'?'cards/'+j.card:'sample/'+(j.test+1));
}
function jhLocation(j,k,x){
  const idx=(v,list)=>Number.isInteger(+v)&&+v>0&&+v<=list.length?+v-1:0;
  if(k==='cards'){j.mode=k;if(Object.hasOwn(jhSource.docs,x))j.card=x}
  else if(k==='conditions'){j.mode=k;j.conditions.step=idx(x,cnSteps)}
  else if(k==='sample'){j.mode=k;j.test=idx(x,jhTests)}
  else if(k==='blind'){j.mode=k;j.blind=idx(x,jhCases)}
  else {j.mode='lesson';j.lesson=idx(k,jhLessons)}
}
function jhSlice(i,shown=0){
  const [asset,index]=jhCases[i], rows=marketData[asset].slice(index-20,index+1+shown);
  return {asset,index,rows};
}
function jhABC(rows){
  const extreme=(start,stop,col,sign)=>{
    let at=start;for(let i=start+1;i<stop;i++)if(sign*rows[i][col]>sign*rows[at][col])at=i;
    return at;
  };
  return [extreme(0,7,2,-1),extreme(7,14,1,1),extreme(14,20,2,-1)];
}
function jhKind(rows,b){const top=rows[b][1];return rows[20][3]>top?0:rows[20][1]>top?1:2}
function jhZones(rows,pts){
  return pts.map((i,k)=>i===null?null:k===1?[Math.max(rows[i][0],rows[i][3]),rows[i][1]]:[rows[i][2],Math.min(rows[i][0],rows[i][3])]);
}
function jhBudget(inputs){
  if(!inputs.every(x=>/^\d+(?:\.\d{1,8})?$/.test(x)&&Number(x)<=1e10))return null;
  // Round down in decimal ticks, including both fees. A binary division near an
  // exact boundary can otherwise discard or add one 0.0001 unit.
  const scale=100000000n,percent=100n*scale;
  const [cash,entry,exit,loss,rate]=inputs.map(x=>{
    const [int,fraction='']=x.split('.');
    return BigInt(int)*scale+BigInt(fraction.padEnd(8,'0'));
  });
  if(!(entry>exit&&exit>0n&&cash>0n&&loss>0n&&loss<=cash&&rate<percent))return null;
  const buy=entry*(percent+rate),unit=buy-exit*(percent-rate);
  const moneyLimit=cash*percent*10000n/buy,riskLimit=loss*percent*10000n/unit;
  const ticks=moneyLimit<riskLimit?moneyLimit:riskLimit;
  if(ticks>BigInt(Number.MAX_SAFE_INTEGER))return null;
  const usdt=v=>Number(v)/Number(scale*percent);
  return {qty:Number(ticks)/1e4,unit:usdt(unit),cost:usdt(buy*ticks)/1e4,risk:usdt(unit*ticks)/1e4,cap:cash*unit<loss*buy?'现金':'风险预算'};
}
// Each event is classified before observing its outcome. No look-ahead across half-year boundaries.
const jhStudyDefs=[
 ['小时收盘超过此前 24 小时最高价。下一根收盘与突破柱收盘比较，从下一根结束起算。','继续收高','没有收高'],
 ['本小时最高超过此前 24 小时最高价，比较本小时收盘与旧高。','收过旧高','收回或持平'],
 ['上一小时收盘超过此前 24 小时最高价。本小时最低触及或跌破该旧高，按本小时收盘分组。','收回旧高上方','仍在旧高或下方'],
 ['前 7 根取 A 低，中 7 根取 B 高，再 6 根取 C 低。B 高超过首段最高，回撤段最高不超过 B，第 21 根最低高于 C 且收盘超过 B。','C 高于 A','C 不高于 A'],
 ['按 7、7、6 根取低点 A、高点 B、低点 C。B 高超过首段最高，回撤段最高不超过 B。A < C < B。第 21 根低点高于 C 且收盘提高。比较回吐幅度 (B − C) / (B − A)，50% 是本课自定的分界。','回吐不超过一半','回吐超过一半'],
 ['第 1 根收盘上破此前 24 小时最高价。第 2 根收低且最低触及或跌破旧高。第 3 根较第 2 根收高，从此计时。按第 2 根收盘是否守住旧高分组。这里用三根小时线模拟二推，不等于完整的波段确认。','收在旧高或之上','收回旧高之下']
];
function jhCompute(j){
  const a=marketData[j.asset],d=j.test,h=j.horizon,events=[];
  const mid=(Date.UTC(2024,6,1)-marketData.start)/hourMs;
  for(const [first,end] of [[25,mid],[mid,a.length]]){
    let prev=-Infinity;
    for(let i=first;i+h<end;i++){
      if(j.thin&&i-prev<24)continue;
      let ref,positive,base=i,anchor;
      if(d===3||d===4){
        const w=a.slice(i-20,i+1),[p,q,r]=jhABC(w);ref=w[q][1];anchor=w[p][2];
        const c=w[r][2];
        if(histMax(w.slice(0,7))>=ref||histMax(w.slice(14,20))>ref||a[i][2]<=c)continue;
        if(d===3){
          if(a[i][3]<=ref)continue;
          positive=c>anchor;
        }else{
          if(c<=anchor||c>=ref||a[i][3]<=a[i-1][3])continue;
          positive=2*Math.round(c*100)>=Math.round(ref*100)+Math.round(anchor*100);
        }
      }else if(d===5){
        if(i<26)continue;
        ref=histMax(a.slice(i-26,i-2));anchor=a[i-2][3];
        const retrace=a[i-1];
        if(anchor<=ref||retrace[3]>=anchor||retrace[2]>ref||a[i][3]<=retrace[3])continue;
        positive=retrace[3]>=ref;
      }else{
        const t=d===2?i-1:i;
        ref=histMax(a.slice(t-24,t));anchor=a[t][3];
        if(a[t][1]<=ref)continue;
        // For the follow-through comparison sample the first crossing of either kind,
        // then select closes above the level, as in the original course experiment.
        if(d===0){
          if(i+1+h>=end)continue;
          prev=i;if(anchor<=ref)continue;
          base=i+1;positive=a[base][3]>anchor;
        }else{
          if(d===2&&(anchor<=ref||a[i][2]>ref))continue;
          positive=a[i][3]>ref;
        }
      }
      prev=i;
      const start=a[base][3],finish=a[base+h][3];
      const observed=d===3||d===4?histMin(a.slice(i-6,i)):d===5?a[i-1][3]:start;
      events.push({i,base,ref,anchor,observed,start,finish,half:first===25?1:2,group:positive?0:1,up:finish>start});
    }
  }
  return events;
}
function jhCounts(events,half,group){
  const a=events.filter(e=>(!half||half===e.half)&&e.group===group),n=a.length;
  const up=a.filter(e=>e.up).length;return {n,up,rate:n?100*up/n:null};
}
function jhMemoKey(j){return [j.test,j.asset,j.horizon,+j.thin].join('-')}
function jhCSV(j){
  const swing=j.test===3||j.test===4;
  return [['2024 现货','课堂规则','半年','间隔下限 h','观察柱开始 UTC','确认时刻 UTC','参考高 USDT',swing?'A 低 USDT':'越界柱收盘 USDT',swing?'C 低 USDT':j.test===5?'回踩收盘 USDT':'分组收盘 USDT','分组','确认收盘 USDT','后续小时','期末 UTC','期末收盘 USDT','高于确认收盘'].join(','),
    ...jhCompute(j).map(e=>[j.asset+'USDT',jhTests[j.test],e.half,j.thin?24:0,hTime(e.i),hTime(e.base+1),e.ref,e.anchor,e.observed,jhStudyDefs[j.test][1+e.group],e.start,j.horizon,hTime(e.base+1+j.horizon),e.finish,e.up?'是':'否'].join(','))].join('\r\n');
}
