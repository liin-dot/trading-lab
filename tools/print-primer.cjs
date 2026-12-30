// Static, self-contained illustrations for Markdown readers. Draw them from the
// same time-bounded public records as the interactive exercises.
const illustrations=['candle','time','trend','volume','methods','read'];
const seriesFor=(p,id)=>{
  if(id==='time')return p.histSeries('BTC',899,12,{minute:true,size:5});
  if(id==='read')return p.primerReadSeries();
  if(id==='methods')return p.histSeries('BTC',p.march5+14,16,{lines:[p.hMA('BTC',p.march5+14,16,3)]});
  return p.primerSeries();
};
function graph(p,id){
  const {hm,hDate}=p,{ticker,start,step,rows,lines}=seriesFor(p,id);
  const lens=id==='candle',volume=id==='volume',n=rows.length;
  const left=28,right=lens?598:850,W=960,H=volume?480:412,top=90,bottom=volume?309:340;
  const x=i=>left+(right-left)*(i+.5)/n;
  const high=Math.max(...rows.map(r=>r[1]),...(lines[0]?.[1]||[]));
  const low=Math.min(...rows.map(r=>r[2]),...(lines[0]?.[1]||[]));
  const maxVol=Math.max(...rows.map(r=>r[4]));
  const y=v=>bottom-(v-low)/(high-low)*(bottom-top);
  const ink='#133e37',muted='#526962',line='#e0e9e3',gold='#985c0f',blue='#2a63a5';
  const label=(x,y,s,size=15,color=ink,anchor='start',weight=400)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${color}" font-weight="${weight}">${s}</text>`;
  const path=(d,c=line,w=1,dash='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}"/>`;
  const rect=(x,y,w,h,fill,opacity=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" opacity="${opacity}"/>`;
  const title=`${ticker}/USDT 现货　·　每根 ${id==='time'?'5 分钟':'1 小时'}`;
  const candle=(r,cx,w,Y)=>{
    const [o,h,l,c]=r,col=o<c?'#088267':o>c?'#d34c3c':'#657570';
    return path('M'+cx+' '+Y(h)+'V'+Y(l),col,w>=20?2:1.55)+rect(cx-w/2,Y(Math.max(o,c)),w,Math.max(1.65,Math.abs(Y(o)-Y(c))),col);
  };
  const timeTicks=[0,Math.floor(n/3),Math.floor(2*n/3),n-1];
  const content=[
    rect(0,0,W,H,'#fffefa'),
    label(26,37,title,22,ink,'start',650),
    label(932,36,'币安　·　截至 '+hDate(start+n*step)+' UTC',16,muted,'end'),
    label(28,66,'绿涨　红跌　·　纵轴为每枚价格（USDT）',15,muted),
    id==='methods'?label(846,66,'蓝线为最近三次收盘的平均值',15,blue,'end'):'',
    ...[high,(high+low)/2,low].map(v=>path(`M${left} ${y(v)}H${right}`)+label(right+10,y(v)+5,hm(v),15,muted)),
    ...timeTicks.map((k,j)=>{
      const stamp=hDate(start+k*step),x0=x(k);
      return path(`M${x0} ${top}V${H-48}`,line,1,'4 4')+
        label(x0,H-22,id==='time'?stamp.slice(11):stamp.slice(5),14,muted,j===0?'start':j===3?'end':'middle');
    }),
    ...rows.map((r,i)=>{
      const w=Math.min((right-left)/n*.62,30);
      const v=90*r[4]/maxVol;
      return candle(r,x(i),w,y)+(volume?rect(x(i)-w/2,418-v,w,v,r[0]<r[3]?'#088267':'#d34c3c',.75):'');
    }),
    volume?label(right+10,341,'成交量',15,ink)+label(right+10,364,'BTC',15,muted):'',
    ...lines.map(([,vals])=>path(vals.map((v,i)=>(i?'L':'M')+x(i)+' '+y(v)).join(' '),blue,2.4))
  ];
  if(id==='trend'||id==='read'){
    const peak=Math.max(...rows.slice(0,-1).map(r=>r[1]));
    content.push(path(`M${left} ${y(peak)}H${right}`,gold,1.8,'6 4'),label(30,y(peak)-9,'旧高 '+hm(peak),16,gold));
  }
  if(lens){
    const row=rows.at(-1),Y=v=>104+212*(row[1]-v)/(row[1]-row[2]);
    content.push(rect(696,58,244,298,'#edf5ef'),label(717,87,'最右一根放大',17,ink,'start',650),candle(row,732,30,Y));
    for(const [j,k] of [1,3,0,2].entries()){
      const y1=109+j*68;
      content.push(path(`M${j===0||j===3?732:747} ${Y(row[k])}L773 ${y1}H784`,'#77958a',1.2));
      content.push(label(790,y1+5,['开盘','最高','最低','收盘'][k],15,ink),label(921,y1+5,hm(row[k]),15,ink,'end',600));
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title description" font-family="Microsoft YaHei, PingFang SC, sans-serif">
<title id="title">${title}</title><desc id="description">${n} 根已结束的 K 线。首根开盘 ${hm(rows[0][0])}，末根最高 ${hm(rows.at(-1)[1])}，收盘 ${hm(rows.at(-1)[3])}。</desc>
${content.join('\n')}
</svg>\n`;
}
const table=(heads,rows)=>[heads,heads.map(()=>'---'),...rows].map(r=>'| '+r.join(' | ')+' |').join('\n');
function paperExample(p,id){
  const {hm}=p;
  if(id==='goods')return table(['品种','买到什么','单价','数量','付款'],p.primerAssets.map(([name,own,,qty,price,cost])=>[name,own,price,qty,cost]))+'\n\n'+p.primerAssets.map(([name,,,,,,,why])=>'- **'+name+'**　'+why).join('\n');
  if(id==='kind')return table(['名称','模拟记录','先核对什么'],[
    ['BTC 现货','用已有余额买入 0.01 枚，持有的 BTC 增加 0.01 枚','买到多少、花了多少'],
    ['BTC 永续合约','持有跟踪比特币价格的合同','每份代表多少、如何结算、保证金和费用规则']]);
  if(id==='pair')return table(['每枚价格','买入数量','成交金额'],['0.10','0.25','0.50','1.00'].map(q=>['2,000 USDT',q+' ETH',hm(Number(q)*2000,0)+' USDT']));
  if(id==='trade')return table(['模拟买入 1 枚 ETH','能立即成交','支付','还差'],[
    ['接受当前两档卖价','1 枚','2,006 USDT','0 枚'],['只接受每枚 2,000 或更低','0.4 枚','800 USDT','0.6 枚']])+
    '\n\n按当时能得到的价格尽快买入，叫市价买入。指定最高可接受买价，叫限价买入。报价变动后，结果可能不同。这里忽略费用。';
  if(id==='cost')return '每枚 2,000 USDT 买 0.5 ETH，买卖各收 1 USDT。下表均以 USDT 计。\n\n'+table(['每枚卖价','收到的金额','扣费后盈亏'],[2002,2004,2008].map(v=>[hm(v),hm(v*.5),hm(v*.5-1002)]));
  if(id==='risk')return table(['持有数量','每枚跌了多少','只计价差的损失','对比 10 USDT 预算'],[[.2,40],[.2,70],[.1,70]].map(([q,v])=>[q+' ETH',v+' USDT',hm(q*v)+' USDT',q*v>10?'超出':'未超出']));
  const {rows,ticker,start,step}=seriesFor(p,id);
  const figure='!['+ticker+' 现货，'+p.primerLessons.find(l=>l.id===id).short+'](figures/primer-'+id+'.svg)';
  const r=rows.at(-1);
  let lesson='';
  if(id==='methods'){
    const a=r[7],b=r[4]-a;
    lesson=table(['观察方法','先问什么','最右一小时能核对什么'],[
      ['裸 K','收盘超过之前的最高价了吗','收盘 '+hm(r[3])+' USDT，与此前最高价 68,686.80 对比'],
      ['均线','最近三次收盘的平均值是多少',rows.slice(-3).map(v=>hm(v[3])).join('、')+'，平均为 '+hm(rows.slice(-3).reduce((sum,v)=>sum+v[3],0)/3)],
      ['订单流','主动接受卖价的成交有多少','归档另记主动买量 '+hm(a,5)+' BTC。总量减去它，得到主动卖量 '+hm(b,5)+' BTC']
    ]);
  }else if(id==='time'){
    lesson='第一根从 67,770.02 跌至 67,641.07。将整段看作一根，取第一笔和最后一笔。注意小时内先跌和整小时收涨可以同时发生。';
  }else if(id==='read'){
    lesson='把最右一根之前的 18 根单独看作一组。先记录这一组最高价，再填最右一根的最高价和收盘价。为下一小时保留一个尚未知道的问题。';
  }else if(id==='candle')lesson='读放大图。绿色实体下端是开盘，上端是收盘。换成红色时，开盘在上端，收盘在下端。';
  const detail=table(['根号','起始 UTC','开盘','最高','最低','收盘',...(id==='volume'?['成交量 BTC']:[])],rows.map((v,i)=>[i+1,p.hDate(start+i*step).slice(5),...v.slice(0,4).map(n=>hm(n)),...(id==='volume'?[hm(v[4],5)]:[])]));
  return [figure,lesson,'<details><summary>看不到图片时，按时间读这 '+rows.length+' 根记录</summary>\n\n2024 年，价格以 USDT 计。表内时间为每根的开始时刻。\n\n'+detail+'\n\n</details>'].filter(Boolean).join('\n\n');
}

module.exports=function printPrimer(p,write){
  const {primerStages,primerLessons,primerPicks,primerPickResult,basics,references}=p;
  for(const id of illustrations)write('figures/primer-'+id+'.svg',graph(p,id));
  const summary=primerStages.map(([title,intro],i)=>'**'+(i+1)+'　'+title+'**　'+intro+'\n\n'+
    primerLessons.slice(3*i,3*i+3).map((l,k)=>'['+l.short+'](#primer-'+(1+3*i+k)+')').join(' · ')).join('\n\n');
  const pages=primerLessons.map((l,i)=>{
    const begin=i%3?'':'## 第 '+(i/3+1)+' 步　'+primerStages[i/3][0]+'\n\n';
    const basic=basics.findIndex(b=>b.id===l.basic);
    const task=primerPicks[l.id];
    const exercise=task?'\n\n**图上找一找**　'+task+' 从左往右数，写下根号和起始时间。':'';
    let solution='';
    if(task){
      const k=seriesFor(p,l.id).rows.findIndex((r,k)=>primerPickResult(l.id,k).ok);
      const {when,message}=primerPickResult(l.id,k);
      solution='\n\n**读图核对**　'+(l.id==='candle'?'例如':'')+when+message;
    }
    const refs=l.refs.split(' ').map(k=>references[k]).map(([t,u])=>'['+t+']('+u+')').join(' · ');
    const next=i===primerLessons.length-1?'[进入基础案例](从零开始.md#start-1)':'[下一课 · '+primerLessons[i+1].short+'](#primer-'+(i+2)+')';
    return begin+`<a id="primer-${i+1}"></a>

### 第 ${i+1} 课　${l.title}

${l.idea}

**[${i<6?'模拟练习':'历史读图'}](index.html#primer/${i+1})**　${l.action}

${paperExample(p,l.id)}${exercise}

${l.id==='read'?'请先写下自己的读图结论，再核对选择题。':l.note}

**试一题**　${l.test}

${l.options.map((o,k)=>'- '+'ABC'[k]+'　'+o).join('\n')}

<details><summary>核对答案与理由</summary>

正确选项为 **${'ABC'[l.correct]}**。${l.id==='read'?'\n\n'+l.note:''}

${l.feedback.map((f,k)=>'- **'+'ABC'[k]+'**　'+f).join('\n')}${solution}

</details>

${next} · [相关案例 · ${basics[basic].title}](从零开始.md#start-${basic+1}) · [回到路线](#path)

资料来源　${refs}

---

`;
  }).join('');
  return `# 看盘练习室 · 零基础入门

[打开第一课](index.html#primer/1) · [学习路线](index.html#home) · [查词](交易小词典.md) · [行情来源与复核](行情来源.md)

先认识买卖的东西，算清一笔账，再读一张价格图。可以从第一课顺着往下走，也可以直接选你感兴趣的题。每节课先试着回答，再展开核对。若阅读器不能折叠答案，建议打开互动版。

前六课是模拟价格与虚构成交。后六课配图采用 2024 年币安现货历史记录，练习中的假设另计。实际交易的规则、费用和风险可能不同。这里不接入账户、不使用真实资金。

<a id="path"></a>

## 四步学习路线

${summary}

---

${pages}## 接下来学什么

1. 先做 [20 节基础案例](从零开始.md)，把第 9 课中的行情再往后看 5 分钟和 1 小时。
2. 能用具体价格和时间说清判断后，进入 [系统课](课程讲义.md)，练习先写条件再揭晓结果。
3. 遇到具体问题时查 [技术课库](技术课库.md)。想练高低点可选 [江河专项](江河专项.md)。不需要先记住所有名称。
`;
};
