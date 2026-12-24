// The charts project the fixed archive at the cut-off specified by the current step.
// Quotation books and account statements below are teaching assumptions, not inferred from OHLC.
function studyTable(title,headers,rows,selected=-1){
  const head=headers.map(x=>'<th scope="col">'+x+'</th>').join('');
  const body=rows.map(([name,...rest],i)=>'<tr'+(selected===i?' class="selected-row"':'')+'><th scope="row">'+name+'</th>'+rest.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('');
  return `<div class="ledger"><div class="ledger-title">${title}</div><div class="table-scroll" role="region" aria-label="${esc(title)}" tabindex="0"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div></div>`;
}
function statStrip(...stats){
  return '<div class="hc-summary">'+stats.map(([label,value])=>'<span>'+label+'　<strong>'+value+'</strong></span>').join('')+'</div>';
}
function assumptionBook(k){
  const bid=3399.8,ask=k?3401:3400.2;
  return studyTable('ETH/USDT · 模拟盘口',['状态','报价或成交价','数量 ETH'],[
    ['买一',hm(bid),'1.5'],['原卖一',k?'已撤回':'3,400.20',k?'0':'0.6'],[k?'现卖一':'卖二','3,401.00',k===2?'0.8':'1.2'],
    ['最新成交',k===2?'3,401.00':'3,400.00',k===2?'0.4':'0.2']],k===0?1:k===1?2:3)+
    statStrip(['价差',hm(ask-bid)],['中点',hm((ask+bid)/2)],['本步新增成交额',hm(k===2?3401*.4:0)+' USDT']);
}
function executionBook(k){
  const prices=[3400.20,3401,3403.20],available=[k===2?0:.6,1.2,1.5];
  const fill=[[.6,.9,0],[.6,0,0],[0,1.2,.3]][k];
  const spent=prices.reduce((s,p,i)=>s+p*fill[i],0),qty=fill.reduce((a,b)=>a+b,0);
  return studyTable('模拟卖盘 · 目标 1.5 ETH',['价格','可用 ETH','成交 ETH','金额 USDT'],
    prices.map((p,i)=>[hm(p),available[i],fill[i],hm(p*fill[i])]),k===2?2:k===1?0:1)+
    statStrip(['成交',hm(qty,1)+' ETH'],['均价',hm(spent/qty)],['成交额',hm(spent)],['比最初卖一多付',hm(spent-prices[0]*qty)]);
}
function feeLedger(k){
  const buy=1000,sell=k===2?1001:1002,rate=k?.001:0;
  return studyTable('模拟成交回报 · 0.5 ETH，费用以 USDT 结算',['方向','实际均价','成交额','费用','现金流'],[
    ['买入',hm(buy*2),hm(buy),hm(buy*rate,3),'−'+hm(buy*(1+rate),3)],
    ['卖出',hm(sell*2),hm(sell),hm(sell*rate,3),'+'+hm(sell*(1-rate),3)]
  ],1)+statStrip(['单价变化',hPct(sell/buy-1)],['毛收益',hm(sell-buy)],['双边费用',hm((sell+buy)*rate,3)],['净额',hm(sell-buy-(sell+buy)*rate,3)+' USDT']);
}
function sizeLedger(k){
  const exit=k===2?2950:2960,qty=k?.24:.26,loss=3003-exit*.999;
  return studyTable('ETH/USDT · 模拟风险预算 12，现金 750',['核算项目','每 ETH','全单 '+hm(qty)+' ETH'],[
    ['含费买入成本',hm(3003),hm(qty*3003)],['卖出净收入',hm(exit*.999),hm(qty*exit*.999,3)],
    ['情景损失',hm(loss),hm(qty*loss,3)]],k===2?2:0)+
    statStrip(['现金余额',hm(750-qty*3003)],['风险余量',hm(12-qty*loss,3)],['约束检查',['现金不足','计划内','超过预算'][k]]);
}
function candleBreakdown(row,final=true){
  const [o,h,l,c]=row,top=Math.max(o,c),bottom=Math.min(o,c);
  const scale=v=>131-(v-l)/(h-l||1)*114;
  const body=firstCandle(91,scale,o,h,l,c,32);
  const labels=[[h,'高',16],[top,c>o?final?'收':'现':'开',51],[bottom,c>o?'开':final?'收':'现',97],[l,'低',132]];
  const html=labels.map(([v,name,y1])=>firstPath('M108 '+scale(v)+'H118L136 '+y1+'H144','label-line')+firstText(153,y1+5,name+'  '+hm(v),'value','start')).join('');
  return `<div class="candle-annotation">${firstFigure('310 150','本小时四价 '+row.slice(0,4).map(v=>hm(v)).join('、'),body+html)}
    <dl>${[['上影',h-top],['实体',top-bottom],['下影',bottom-l],['全幅',h-l]].map(([name,n])=>'<div><dt>'+name+'</dt><dd>'+hm(n)+'</dd></div>').join('')}</dl></div>`;
}
function foundationSeries(id,k){
  const btc=(end,n,opt)=>histSeries('BTC',end,n,opt),eth=(end,n,opt)=>histSeries('ETH',end,n,opt);
  const oldHigh=[['原 24H 高点',68686.8]];
  switch(id){
    case 'purpose':return k===1?btc(904,20,{minute:true,levels:oldHigh,cut:15}):btc(k?1551:1550,k?26:25,{levels:oldHigh,highlight:24,cut:k?25:undefined});
    case 'pair':return k<2?(k?eth:btc)(1551,12,{levels:[['上次收盘',marketData[k?'ETH':'BTC'][1550][3]]] }):null;
    case 'axes':return btc(1551,25,{closeOnly:true,levels:[['起点收盘',marketData.BTC[1551-[1,4,24][k]][3]]],highlight:24-[1,4,24][k]});
    case 'ohlc':return btc(839+15*(k+1),15*(k+1),{minute:true});
    case 'wick':return k===1?btc(1079,60,{minute:true}):btc(k?1554:1553,k?13:12,{highlight:11,cut:k?12:undefined,levels:[['原高',65628.16],['原低',63370.56]]});
    case 'interval':return k===2?btc(1551,6,{size:4,levels:oldHigh}):btc(1550+k,3+k,{levels:oldHigh});
    case 'volume':return btc(1551,k?25:8,{levels:k===2?[['当期均价',marketData.BTC[1551][5]/marketData.BTC[1551][4]]]:[]});
    case 'trend':return btc(416+k,10+k,{levels:[['最近确认低点',42550],['02 时高点',42721]],highlight:k===2?11:9});
    case 'level':return btc([5209,5213,5214][k],[8,12,13][k],{levels:[['上沿',52350],['下沿',52250]],highlight:7});
    case 'break':return btc([1359,1360,1363][k],[25,26,29][k],{levels:[['旧高',51958.55],['回踩带上沿',51958.55*1.002]],highlight:24,cut:k?25:undefined});
    case 'average':{
      const end=k?3382:3381;
      return eth(end,16,{lines:[hMA('ETH',end,16,3),...(k===2?[hMA('ETH',end,16,12)]:[])]});
    }
    case 'motion':return btc(1553,12,{closeOnly:k===0,levels:[['起点收盘',marketData.BTC[k===2?1549:1552][3]]]});
    case 'evidence':return eth(k===2?3380:3379,k===2?26:25,{levels:k?[['19 时均价',marketData.ETH[3379][5]/marketData.ETH[3379][4]]]:[],highlight:24,cut:k===2?25:undefined});
    case 'plan':return btc(7445+k,12+k,{levels:[['触发线',75000],['取消线',73638.97]],highlight:11,cut:k?12:undefined});
    case 'replay':return eth(4074+k,10+k,{levels:[['高',3440.73],['低',3370.92]],highlight:5,cut:k?10:undefined});
    case 'review':return k<2?btc(k?1551:1360,26,{levels:[['旧高',k?68686.8:51958.55]],highlight:24,cut:25}):null;
    default:return null;
  }
}
function firstDemo(id,k){
  switch(id){
    case 'trade':return assumptionBook(k);
    case 'order':return executionBook(k);
    case 'risk':return sizeLedger(k);
    case 'cost':return feeLedger(k);
    case 'replay':return practiceFirst();
    case 'pair':if(k===2){
      const cross=i=>marketData.ETH[i][3]/marketData.BTC[i][3];
      return studyTable('3 月 5 日 · 用两个市场的小时收盘价交叉换算',['时刻 UTC','BTC/USDT','ETH/USDT','合成 ETH/BTC'],[1550,1551].map(i=>[hTime(i+1).slice(11),hm(marketData.BTC[i][3]),hm(marketData.ETH[i][3]),hm(cross(i),6)]),1)+
        statStrip(['BTC','−2.82%'],['ETH','−0.55%'],['比值变化',hPct(cross(1551)/cross(1550)-1)]);
    }break;
    case 'review':if(k===2)return studyTable('2024 年 BTC/USDT · 两个定向选取的案例',['观察时点 UTC','旧高','突破收盘','下一小时','保持'],[1359,1550].map(i=>{
      const high=histMax(marketData.BTC.slice(i-24,i));
      return [hTime(i+1).slice(5),hm(high),hm(marketData.BTC[i][3]),hm(marketData.BTC[i+1][3]),marketData.BTC[i+1][3]>high?'是':'否'];
    }));break;
  }
  const spec=foundationSeries(id,k);
  if(!spec)throw Error('Missing field study '+id);
  const r=spec.rows.at(-1),shown=historyChart(spec);
  if(id==='ohlc'||id==='wick'&&k<2)return candleBreakdown(id==='ohlc'||k?histTotal(spec.rows):r,id!=='ohlc'||k===3)+shown;
  if(id==='interval'){
    const row=k===2?r:histTotal(spec.rows);
    return shown+statStrip(['合并开盘',hm(row[0])],['最高',hm(row[1])],['最低',hm(row[2])],[k?'收盘':'暂时最新',hm(row[3])],['量',hm(row[4])+' BTC']);
  }
  if(id==='purpose'&&k===0)return shown+statStrip(['收盘超出旧高',hm(r[3]-68686.8)+' USDT'],['相对距离',hPct(r[3]/68686.8-1,3)]);
  if(id==='volume'||id==='evidence'){
    const compare=id==='volume'&&k===0?spec.rows.at(-2)[4]:histMean(spec.rows.slice(-25,-1),4);
    return shown+statStrip([id==='volume'&&k===0?'前一小时量':'前 24 小时均量',hm(compare)],['相对量',hm(r[4]/compare)+' 倍'],['主动买占比',hm(100*r[7]/r[4])+'%']);
  }
  if(id==='axes'||id==='motion'){
    const base=spec.levels[0][1];
    return shown+statStrip(['比较时长',(id==='axes'?[1,4,24]:[1,1,4])[k]+' 小时'],['首尾差额',hm(r[3]-base)],['变动率',hPct(r[3]/base-1)]);
  }
  return shown;
}
