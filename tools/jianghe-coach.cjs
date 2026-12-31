// A read-only view of the same offline engine used by the lesson. Prints only requested rows.
const {readFileSync}=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=['market','history','jianghe-lessons','conditions','jianghe'].map(n=>readFileSync(path.join(__dirname,'..','src',n+'.js'),'utf8')).join('\n');
const model=vm.runInNewContext(source+'\n;({jhCases,jhSlice,jhABC,jhKind,jhKinds,jhCompute,jhCounts,jhStudyDefs,jhTests,jhLessons,jhPractice,hTime,marketData,cnCases,cnSetup,cnVerdict,cnChoices,cnRules,cnCompare,cnTags,cnExit,cnCost,cnSelection})',
  {document:{addEventListener(){}}});
function rowsText(data,first){
  return ['柱号,开始 UTC,开,高,低,收',...data.map((r,i)=>[i+1,model.hTime(first+i),...r.slice(0,4)].join(','))].join('\n');
}
function prompt(args){
  const [mode,no,a,b,c]=args,n=Number(no)-1,m=model;
  if(mode==='condition-study'&&['ETH','BTC'].includes(no)&&['1','2','3'].includes(a)&&args.length===3){
    return [...(a==='3'?m.cnTags.slice(0,2).map(row=>row.join('　')):[]),m.cnTags[+a-1].join('　'),m.cnSelection,m.cnExit,m.cnCost,m.cnCompare(no,+a-1)].join('\n');
  }
  if(['condition','condition-mark'].includes(mode)&&m.cnCases[n]&&args.length<=3){
    const shown=Number(a??0),mark=mode==='condition-mark';
    if(!Number.isInteger(shown)||shown<(mark?1:0)||shown>3)throw Error('最多三根，核对从第 1 根开始。');
    const setup=m.cnSetup(m.cnCases[n]),{asset,b:start,p,level,high,low}=setup;
    for(let i=1;i<shown;i++)if(m.cnVerdict(setup,i).answer!==0)throw Error('该计划已经结束。');
    const title='条件论 · 第 '+no+' 题 · '+asset+'/USDT 现货 · 每根 1 小时 · 截至 '+m.hTime(p+shown+1)+' UTC，价格单位 USDT';
    if(mark){
      const {answer,why}=m.cnVerdict(setup,shown);
      return [title,m.cnChoices[answer],why].join('\n');
    }
    return [title,'旧高 '+level+'，回踩高 '+high+'，回踩低 '+low+'，回踩后已揭晓 '+shown+' 根。',
      ...m.cnRules.map(rule=>rule.join('　')),rowsText(m.marketData[asset].slice(start-24,p+shown+1),start-24),
      shown?'请选「'+m.cnChoices.join('」「')+'」并写出依据。':'核对突破、回踩和失效位置，准备好后再看下一根。'].join('\n');
  }
  if(mode==='list'&&args.length===1)return m.jhCases.map(([asset,t],i)=>(i+1)+'　'+asset+'/USDT　'+m.hTime(t+1)+' UTC').join('\n');
  if(['blind','mark'].includes(mode)&&m.jhCases[n]&&args.length<=3){
    const shown=Number(a??0);
    if(!Number.isInteger(shown)||shown<0||shown>4||mode==='mark'&&shown)throw Error('盲练仅支持 0～4，核对结构只看第 21 根为止。');
    const {asset,index,rows}=m.jhSlice(n,shown);
    const title='江河专项 · 第 '+(n+1)+' 题 · '+asset+'/USDT · 2024 币安现货 1H · 价格 USDT · 截至 '+m.hTime(index+1+shown)+' UTC';
    if(mode==='mark'){
      const pts=m.jhABC(rows);
      return [title,...pts.map((i,k)=>'ABC'[k]+' 第 '+(i+1)+' 根　'+m.hTime(index-20+i)+' 开始　'+rows[i][k===1?1:2]),m.jhKinds[m.jhKind(rows,pts[1])]].join('\n');
    }
    return [title,'原判截止 '+m.hTime(index+1)+' UTC，已揭晓 '+shown+' / 4。',rowsText(rows,index-20)].join('\n');
  }
  if(mode==='practice'&&m.jhPractice[n]&&args.length===2){
    const {asset,end,question}=m.jhPractice[n];
    return ['第 '+no+' 章 · '+asset+'/USDT · 2024 币安现货 1H · 截至 '+m.hTime(end+1)+' UTC',question,
      rowsText(m.marketData[asset].slice(end-24,end+1),end-24)].join('\n');
  }
  if(mode==='sample'&&m.jhTests[n]&&['BTC','ETH'].includes(a)&&['1','4','12'].includes(b)&&['24','all'].includes(c)&&args.length===5){
    const e=m.jhCompute({test:n,asset:a,horizon:+b,thin:c==='24'});
    return ['2024 年币安现货 '+a+'/USDT · '+m.jhTests[n]+' · 后续 '+b+' 小时 · '+(c==='24'?'半年内间隔 24 小时':'保留全部时点'),
      m.jhStudyDefs[n][0],n===0&&c==='24'?'先按盘中越高取间隔，再筛选收盘突破。':'',
      ...[1,2,0].map(h=>['全年','上半年','下半年'][h]+'　'+[0,1].map(g=>{
        const {n:total,up,rate}=m.jhCounts(e,h,g);
        return m.jhStudyDefs[n][1+g]+' '+up+'/'+total+'（'+(rate==null?'无样本':rate.toFixed(1)+'%')+'）';
      }).join('　')),'统计期末高于确认收盘的次数。只作历史描述。'].filter(Boolean).join('\n');
  }
  throw Error('用法　node tools/jianghe-coach.cjs list | blind 题号 [0～4] | mark 题号 | practice 章号 | sample 规则号 ETH或BTC 1或4或12 24或all | condition 题号 [0～3] | condition-mark 题号 1～3 | condition-study ETH或BTC 1～3');
}
if(require.main===module){
  try{console.log(prompt(process.argv.slice(2)))}
  catch(e){console.error(e.message);process.exitCode=1}
}
module.exports={prompt,model};
