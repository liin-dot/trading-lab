// Hand-picked historical illustrations for price and indicator lessons. Chart
// coordinates use absolute indices in the 2024 BTC/USDT hourly archive. No
// observations after the published cutoff are supplied to historyChart.
const realStudies={
  pin:[83,100,'最右一根的下影有多长？'],
  inside:[90,107,'最后两根，哪一根的高低范围更小？'],
  engulf:[96,113,'最后一根覆盖的是实体，还是整段高低？'],
  double:[398,418,'找到两次冲高之间的最低价，再看最后的收盘。'],
  shoulders:[545,572,'找出三个峰。两个回落低点连起来后，颈线是平的吗？'],
  triangle:[780,802,'沿着两侧的边界读，价格活动的范围变窄了吗？'],
  flag:[6658,6677,'先量上行的一段，再看后面九小时的高低。'],
  fib:[8269,8281,'从低点涨到高点后，回落到一半在哪里？'],
  harmonic:[8269,8290,'比较第一段上涨和第二段上涨，真的完全等长吗？'],
  trendline:[780,802,'连接两个低点，第三次回落在这条线附近吗？'],
  fvg:[142,158,'只看最右三根，第一根的最高和第三根的最低有重合吗？'],
  ma:[1521,1550,'把最近三个收盘加起来除以三，对照蓝线。'],
  ema:[1521,1550,'同样取三期，给最新价格更大权重，会有什么变化？'],
  wma:[1521,1550,'把三个收盘分别乘以 1、2、3，再与等权平均比较。'],
  dc:[1521,1550,'不含当前一根，前 24 小时的最高和最低分别在哪？'],
  boll:[1521,1550,'用收盘价算出的上下两条线，间距始终一样吗？'],
  vwap:[1521,1550,'从左边起算，这段时间实际成交的平均价格是多少？'],
  delta:[1521,1550,'选中一根，比较主动买入和主动卖出的数量。'],
  cvd:[1521,1550,'把每根的主动成交差累加，再与这一根单独比较。'],
  obv:[1521,1550,'这根该加还是减？看收盘相对上根收盘的方向。']
};
function realStudyData(id){
  const [start,end,question]=realStudies[id],count=end-start+1;
  const prices=marketData.BTC;
  const spec=histSeries('BTC',end,count,{swings:[],segments:[],hideVolume:true,highlight:null,simplify:true,independentMarks:true});
  const H=i=>prices[i][1],L=i=>prices[i][2],C=i=>prices[i][3];
  const mark=(label,index,side)=>{
    const price=side==='H'?H(index):L(index);
    spec.swings.push({label,index:index-start,price,low:price,high:price,tone:side==='H'?'upper':'lower'});
    return price;
  };
  const level=(label,v)=>spec.levels.push([label,v]);
  const segment=(i,a,j,b,to=j)=>{
    const y=a+(b-a)*(to-i)/(j-i);
    spec.segments.push([[i-start,a],[to-start,y]]);
    return y;
  };
  const line=(name,fn)=>spec.lines.push([name,spec.rows.map((r,k)=>fn(start+k,r))]);
  const avg=(i,n)=>priceMA(prices,i,n);
  const mean3=i=>avg(i,3);
  const span=(v,w)=>hm(Math.abs(v-w));
  let note;
  switch(id){
    case 'pin':{
      const [o,h,l,c]=prices[end],body=Math.abs(c-o),tail=Math.min(o,c)-l,cap=h-Math.max(o,c);
      mark('A',end,'L');
      note='A 的实体长 '+hm(body)+'，下影长 '+hm(tail)+'，上影长 '+hm(cap)+' USDT。下影约为实体的 '+hm(tail/body)+' 倍。这个比例能量出形状，无法说明下一根会涨。';
      break;
    }
    case 'inside':
      mark('A',106,'H');mark('B',107,'L');
      level('前一根最高',H(106));level('前一根最低',L(106));
      note='B 最高 '+hm(H(107))+'，低于 A 的最高价。B 最低 '+hm(L(107))+'，又高于 A 的最低价。两端都在 A 的范围内。';
      break;
    case 'engulf':
      mark('A',112,'L');mark('B',113,'H');
      level('A 的开盘',prices[112][0]);level('A 的收盘',C(112));
      note='B 从 '+hm(prices[113][0])+' 收到 '+hm(C(113))+'，实体刚好从 A 收盘处开始，结束时越过 A 开盘。B 最高和最低还分别超出 A 的两端。';
      break;
    case 'double':{
      const a=mark('A',404,'H'),b=mark('B',406,'L'),c=mark('C',416,'H');
      level('颈线',b);
      note='以 A 为基准，两峰价格差不超过 0.2% 就记为接近。A、C 相差 '+span(a,c)+' USDT，约占前峰的 '+hm(100*Math.abs(a-c)/a)+'%。中间最低 B 为 '+hm(b)+'。最右收盘 '+hm(C(end))+'，低于 B '+span(b,C(end))+'。更换收盘标准，结论可能不同。';
      break;
    }
    case 'shoulders':{
      mark('A',552,'H');const b=mark('B',556,'L');mark('C',562,'H');
      const d=mark('D',566,'L');mark('E',569,'H');
      const neck=segment(556,b,566,d,end);
      note='中间 C 最高，A、E 较低。连接 B 和 D，颈线每小时上移 '+hm((d-b)/10)+' USDT。到最右一根时线值为 '+hm(neck)+'，收盘 '+hm(C(end))+'。用旧低画水平线会得到另一个比较基准。';
      break;
    }
    case 'triangle':
      mark('A',784,'H');mark('B',786,'L');mark('C',792,'H');mark('D',800,'L');
      segment(784,H(784),792,H(792),end);
      segment(786,L(786),800,L(800),end);
      note='A 到 C 的峰值降低了 '+span(H(784),H(792))+'，B 到 D 的低点抬高了 '+span(L(786),L(800))+' USDT。边线之间的距离缩小了。两条线由选定端点画出，不能据此提前确定离开方向。';
      break;
    case 'flag':{
      const a=mark('A',6662,'L'),b=mark('B',6668,'H'),c=mark('C',6675,'L');
      segment(6669,H(6669),6672,H(6672),6675);
      segment(6671,L(6671),6674,L(6674),6676);
      note='A 到 B 上涨 '+hm(b-a)+'。之后九小时的最低 C 比 B 低 '+hm(b-c)+'，回吐约 '+hm(100*(b-c)/(b-a))+'%。两段虚线只是短期高低的连线，斜率并不完全相同。把它标作候选还要说明容许偏差。';
      break;
    }
    case 'fib':{
      const a=mark('A',8274,'L'),b=mark('B',8277,'H');
      for(const pct of [38.2,50,61.8])level(pct+'%',b-(b-a)*pct/100);
      note='低点 A 为 '+hm(a)+'，高点 B 为 '+hm(b)+'。用两者中点 '+hm((a+b)/2)+' 与末根最低 '+hm(L(end))+' 比较。线的位置取决于你选择的这两个端点。';
      break;
    }
    case 'harmonic':{
      const a=mark('A',8274,'L'),b=mark('B',8277,'H'),c=mark('C',8281,'L'),d=mark('D',8288,'H');
      level('等幅位置',c+b-a);
      note='AB 上涨 '+hm(b-a)+'，CD 上涨 '+hm(d-c)+' USDT。实际 D 距等幅位置还有 '+span(c+b-a,d)+'。相似不等于相等，要先给出允许的偏差。';
      break;
    }
    case 'trendline':{
      const a=mark('A',781,'L'),b=mark('B',786,'L'),c=mark('C',800,'L');
      const test=segment(781,a,786,b,800);
      note='连接 A 和 B 后向右延长。到 C 时，线值为 '+hm(test)+'，实际低点 '+hm(c)+'，低了 '+span(test,c)+' USDT。换两个点就会改变线的位置。';
      break;
    }
    case 'fvg':{
      const a=mark('A',156,'H'),b=mark('C',158,'L');
      level('第一根最高',a);level('第三根最低',b);
      note='C 最低比 A 最高多 '+span(a,b)+' USDT。这个范围只比较首尾两根。中间那一小时仍可能在这个范围内成交。';
      break;
    }
    case 'ma':case 'ema':case 'wma':{
      line('MA3',mean3);
      if(id==='ema'){
        let prev=avg(2,3);
        for(let i=3;i<start;i++)prev=(prev+C(i))/2;
        line('EMA3',i=>(prev=(prev+C(i))/2));
      }
      if(id==='wma')line('WMA3',i=>(C(i-2)+2*C(i-1)+3*C(i))/6);
      note='最右的三个收盘价依次为 '+[C(end-2),C(end-1),C(end)].map(v=>hm(v)).join('、')+' USDT。'+
        (id==='ma'?'三者平均为 '+hm(mean3(end))+'。向左移动一根，看哪一个数字会换出去。':
          id==='ema'?'橙线每次把前值和最新收盘各取一半，起点用年初三个收盘的平均值。':'橙线给最新的一根一半权重，上一根占三分之一，最早的一根占六分之一。');
      break;
    }
    case 'dc':
      line('前 24 根最高',i=>histMax(prices.slice(i-24,i)));
      line('前 24 根最低',i=>histMin(prices.slice(i-24,i)));
      note='两条线只用当时已经结束的前 24 根。最后一根最高 '+hm(H(end))+'，收盘 '+hm(C(end))+'。如果把本根最高也算进上沿，就无法检验这次越过旧高的条件。';
      break;
    case 'boll':{
      const band=(i,m)=>{
        const mean=avg(i,20);
        return mean+m*Math.sqrt(prices.slice(i-19,i+1).reduce((sum,r)=>sum+(r[3]-mean)**2,0)/20);
      };
      line('中轨',i=>avg(i,20));line('上轨',i=>band(i,2));line('下轨',i=>band(i,-2));
      note='蓝线取最近 20 个收盘的平均值，另两条线与它分别相差两倍总体标准差。图的起点之前也取了数据。收盘越过上轨，只说明相对位置。';
      break;
    }
    case 'vwap':{
      let total=0,volume=0;
      line('累计均价',(_,r)=>{total+=r[5];volume+=r[4];return total/volume});
      spec.hideVolume=false;
      note='从最左一根开始，用累计成交额除以累计成交量。图的最右端为 '+hm(total/volume)+' USDT。若从其他时刻起算，结果会改变。';
      break;
    }
    case 'delta':case 'cvd':case 'obv':{
      spec.hideVolume=false;
      let total=0;
      spec.measure=spec.rows.map((r,k)=>{
        const delta=r[7]*2-r[4],obv=k?Math.sign(r[3]-spec.rows[k-1][3])*r[4]:0;
        total+=id==='obv'?obv:delta;
        return id==='obv'?[['当根增减',obv],['OBV',total]]:id==='delta'?[['主动买',r[7]],['主动卖',r[4]-r[7]],['主动成交差',delta]]:[['主动成交差',delta],['CVD',total]];
      });
      note=id==='obv'?'最左一根设为零。相对前收上涨就加上本根成交量，下跌就减，持平不变。量柱红绿比较的是本根开收，二者可能方向不同。':
        id==='delta'?'用归档的主动买量减去主动卖量，单位 BTC。小时数据只能算出合计差值，无法据此绘制逐价位足迹图。':
        '从最左一根开始累加每小时主动成交差，初始值为零，单位 BTC。重设起点会改变累计值。';
      break;
    }
  }
  return {spec,question,note};
}

function realFigure(id,marked,focus){
  const {spec,note}=realStudyData(id);
  const raw={...spec,swings:[],lines:[],levels:[],segments:[],measure:undefined};
  const shown=marked?spec:raw;
  if(Number.isInteger(focus)&&shown.rows[focus])shown.focus=focus;
  return `<div class="real-graph">${historyChart(shown)}</div>
    <div class="real-actions">${button(marked?'隐藏标注':'查看标注和讲解','real-mark',id,marked?'link':'primary')}
    <small>2024 年币安现货 · 选取的教学片段</small></div>
    ${marked?'<p class="real-guide">'+note+'</p>':''}`;
}
function realExample(id){
  if(!Object.hasOwn(realStudies,id))return '';
  return `<section class="real-study" data-sample="${id}">
    <div class="real-title"><span>看一段真实 K 线</span><span>每根 1 小时</span></div>
    <p>${realStudies[id][2]}</p><div class="real-inner">${realFigure(id,false)}</div>
  </section>`;
}
function toggleRealStudy(id){
  if(!Object.hasOwn(realStudies,id))return;
  const holder=document.querySelector('.real-study .real-inner');
  const prior=holder.querySelector('button[data-cmd=real-mark]').getBoundingClientRect().top;
  const selected=Number(holder.querySelector('[data-history-picker]').value);
  const marked=!holder.querySelector('.real-guide');
  holder.innerHTML=realFigure(id,marked,selected);
  const next=holder.querySelector('[data-cmd=real-mark]');
  next.focus({preventScroll:true});
  window.scrollBy(0,next.getBoundingClientRect().top-prior);
  if(marked){
    const feedback=holder.querySelector('.real-guide');
    if(feedback.getBoundingClientRect().bottom>window.innerHeight)feedback.scrollIntoView({block:'nearest'});
  }
}
