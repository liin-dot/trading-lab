// UTC timestamps always name the OPEN of a candle. A view is built from a prefix only.
const hourMs=3600000;
const march5=(marketData.minuteStart-marketData.start)/hourMs;
const hm=(n,dp=2)=>n.toLocaleString('en-US',{minimumFractionDigits:dp,maximumFractionDigits:dp});
const hPct=(r,dp=2)=>(r>0?'+':'')+hm(100*r,dp)+'%';
const hDate=t=>new Date(t).toISOString().slice(0,16).replace('T',' ');
const hAt=idx=>marketData.start+hourMs*idx;
const hTime=idx=>hDate(hAt(idx));
function histTotal(rows){
  if(!rows.length)throw Error('Empty historical interval');
  return [rows[0][0],Math.max(...rows.map(v=>v[1])),Math.min(...rows.map(v=>v[2])),rows.at(-1)[3],
    ...[4,5,6,7,8].map(j=>rows.reduce((sum,r)=>sum+r[j],0))];
}
function histSeries(ticker,end,n,options={}){
  const {minute=false,size=1,...overrides}=options;
  const data=minute?marketData.minutes:marketData[ticker];
  const step=(minute?60000:hourMs)*size;
  const start=(minute?marketData.minuteStart:marketData.start)+(end+1-n*size)*(step/size);
  if(end+1<n*size||end>=data.length||n<1||minute&&ticker!=='BTC')throw Error('Invalid chart bounds');
  const rows=Array.from({length:n},(_,i)=>{
    const past=end+1-(n-i)*size;
    return size===1?data[past]:histTotal(data.slice(past,past+size));
  });
  return {ticker,start,step,rows,levels:[],lines:[],highlight:n-1,...(minute?{sourceStep:60000}:{}),...overrides};
}
function priceMA(rows,i,period){
  if(i+1<period)return null;
  let total=0;
  for(let k=i-period+1;k<=i;k++)total+=rows[k][3];
  return total/period;
}
function hMA(ticker,end,count,period){
  return ['MA'+period,Array.from({length:count},(_,i)=>priceMA(marketData[ticker],end-count+1+i,period))];
}
function histMean(rows,column=3){return rows.reduce((s,r)=>s+r[column],0)/rows.length}
function histMax(rows,col=1){return Math.max(...rows.map(r=>r[col]))}
function histMin(rows,col=2){return Math.min(...rows.map(r=>r[col]))}
function hSpan(step){return step>=hourMs?step/hourMs+'H':step/60000+' 分钟'}
function historySource(spec){
  const inRange=marketData.sources.filter(src=>{
    if(!src.name.startsWith(spec.ticker+'USDT-'))return false;
    const size=src.rows===1440?60000:hourMs;
    const first=Date.parse(src.firstUTC);
    return (size===60000)===((spec.sourceStep||spec.step)<hourMs)&&first<spec.start+spec.step*spec.rows.length&&first+src.rows*size>spec.start;
  });
  return inRange.map(src=>'<a href="'+src.url+'" target="_blank" rel="noreferrer">'+src.name+' ↗</a>').join(' · ');
}
function hValues(r){
  if(r.length===4)return r.map(v=>hm(v));
  return [hm(r[0]),hm(r[1]),hm(r[2]),hm(r[3]),hm(r[4],5),hm(r[5]),hm(r[6],0),hm(r[7],5),hm(r[5]/r[4])];
}
function histReadout(spec,k){
  const r=spec.rows[k],v=hValues(r),time=spec.start+spec.step*k;
  const items=spec.simplify?[['开盘',v[0]],['最高',v[1]],['最低',v[2]],['收盘',v[3]]]:
    [['开',v[0]],['高',v[1]],['低',v[2]],['收',v[3]],['量 · '+spec.ticker,v[4]],['均价',v[8]]];
  if(spec.simplify&&!spec.hideVolume)items.push(['成交量',hm(r[4],spec.measure?5:2)+' '+spec.ticker]);
  if(spec.measure)items.push(...spec.measure[k].map(([name,val])=>[name,hm(val,5)+' '+spec.ticker]));
  if(spec.simplify&&spec.lines?.length)items.push(...spec.lines.map(([name,values])=>[name,hm(values[k])]));
  const end=hDate(time+spec.step),cut=hDate(time).slice(0,10)===end.slice(0,10)?11:5;
  return `<strong>${hDate(time).slice(5)}<em> 至 ${end.slice(cut)}</em></strong>${items.map(([title,val])=>'<span>'+title+' <b>'+val+'</b></span>').join('')}`;
}
function histTable(spec){
  const {rows,ticker,start,step}=spec;
  const group=step/(spec.sourceStep||hourMs),base=spec.sourceStep===60000?'分钟':'小时';
  const prices=spec.priceOnly;
  return `<details class="history-table"><summary>核对 ${rows.length} 根${group>1?'合成':'原始'}记录与数据来源</summary>
    <p class="tiny">UTC 起始时间。${prices?'每列是已结束 K 线的价格，单位 USDT。':'所有价格和金额用 USDT，成交量和主动买量用 '+ticker+'。均价为本时段成交额除以成交量。显示数值经过舍入，计算使用归档精度。'}${group>1?'每根由连续 '+group+' 根 1 '+base+'线合成。':''}</p>
    <div class="table-scroll" tabindex="0" role="region" aria-label="历史记录，可横向滚动">
    <table><thead><tr>${['开盘时间','开','高','低','收',...(prices?[]:['成交量','成交额','笔数','主动买量','均价'])].map(x=>'<th scope="col">'+x+'</th>').join('')}</tr></thead>
    <tbody>${rows.map((r,i)=>'<tr><th scope="row">'+hDate(start+step*i).slice(5)+'</th>'+hValues(r).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
    <p class="tiny">Binance 现货历史归档　${historySource(spec)}<br>只展示已到截止时刻的数据。盘口、排队顺序与个人成交不在记录内。</p></details>`;
}
// The price-action classroom has no volume series, even in the table or picker payload.
function jhChart(spec){
  return historyChart({...spec,priceOnly:true,hideVolume:true,simplify:true,lines:[],rows:spec.rows.map(r=>r.slice(0,4))});
}
// Static SVG geometry, live HTML labels. Text stays legible on a narrow viewport.
function historyChart(spec){
  const {rows,ticker,start,step,lines,levels,highlight,focus=rows.length-1,cut,closeOnly=false}=spec;
  const N=rows.length,X=i=>(i+.5)*900/N,dx=900/N,plotHeight=spec.hideVolume?230:295;
  const prices=rows.flatMap(r=>closeOnly?[r[3]]:r.slice(1,3)).concat((spec.segments||[]).flat().map(pt=>pt[1]),levels.map(x=>x[1]),lines.flatMap(x=>x[1]).filter(Number.isFinite));
  const high=Math.max(...prices),low=Math.min(...prices),margin=(high-low||1)*.12;
  const y=v=>12+206*(high+margin-v)/(high-low+2*margin);
  const maxVol=spec.hideVolume?0:histMax(rows,4);
  const bands=[high,(high+low)/2,low];
  const grid=bands.map(v=>'<path class="hc-guide" d="M0 '+y(v)+'H900"/>').join('');
  const shade=Number.isInteger(cut)?'<rect x="'+Math.max(0,dx*cut)+'" width="'+dx*(N-cut)+'" height="295" class="hc-added"/>':'';
  const marks=rows.map(([o,h,l,c,v],i)=>{
    const x=X(i),w=Math.max(3,Math.min(38,dx*.57)),vol=maxVol?48*v/maxVol:0;
    const candle=closeOnly?'':`<path d="M${x} ${y(h)}V${y(l)}"/><rect x="${x-w/2}" y="${y(Math.max(o,c))}" width="${w}" height="${Math.max(1.2,Math.abs(y(o)-y(c)))}" class="hc-body"/>`;
    const bar=spec.hideVolume?'':`<rect x="${x-w/2}" y="${291-vol}" width="${w}" height="${vol}" class="hc-vol"/>`;
    return `<g class="${o<c?'hc-up':o>c?'hc-down':'hc-even'}">${bar}${candle}</g>`;
  }).join('');
  const plot=(vals,cls)=>'<path d="'+vals.map((v,i)=>!Number.isFinite(v)?'':(i&&Number.isFinite(vals[i-1])?'L':'M')+X(i)+' '+y(v)).join('')+'" class="'+cls+'"/>';
  const trace=closeOnly?plot(rows.map(r=>r[3]),'hc-price'):'';
  const stripes=levels.map((v,k)=>'<path d="M0 '+y(v[1])+'H900" class="hc-line hc-ref-'+k+'"/>').join('');
  const points=(spec.swings||[]).filter(p=>p.index<N);
  const zones=points.map(({index,low,high,tone})=>low===high?'':`<rect x="${X(index)}" width="${900-X(index)}" y="${y(high)}" height="${y(low)-y(high)}" class="jh-region ${tone}"/>`).join('');
  const segments=(spec.segments||[]).map(([a,b])=>'<path d="M'+X(a[0])+' '+y(a[1])+'L'+X(b[0])+' '+y(b[1])+'" class="real-edge"/>').join('');
  const swingLine=points.length<2||spec.independentMarks?'':`<polyline points="${points.map(p=>X(p.index)+','+y(p.price)).join(' ')}" class="jh-path"/>`;
  const swingLabels=points.map(p=>`<span aria-label="${p.label} ${hm(p.price)}" class="jh-label ${p.tone}" style="top:${y(p.price)*100/plotHeight}%;left:${X(p.index)/9}%">${p.label}</span>`).join('');
  const overlays=lines.map((v,k)=>plot(v[1],'hc-curve hc-series-'+k)).join('');
  const ticks=N<=4?[...rows.keys()]:Array.from({length:5},(_,k)=>Math.round(k*(N-1)/4));
  const crossesDay=hDate(start).slice(0,10)!==hDate(start+step*(N-1)).slice(0,10);
  const tickLabel=(i,j)=>{
    const stamp=hDate(start+step*i);
    const date=crossesDay&&(j===0||j===ticks.length-1||stamp.endsWith('00:00'))?'<small>'+stamp.slice(5,10)+'</small>':'';
    const omit=ticks.length===5&&(j===1||j===3)||ticks.length===4&&j!==0&&j!==3;
    return '<span'+(omit?' class="hc-skip"':'')+' style="left:'+X(i)/9+'%">'+stamp.slice(11)+date+'</span>';
  };
  const legend=[...levels.map(([s,v],j)=>['hc-ref-'+j,s+' '+hm(v)]),...lines.map(([s,line],j)=>['hc-series-'+j,spec.simplify?s:s+' '+hm(line.at(-1))])];
  const interval=spec.simplify?'每根 '+hSpan(step).replace('H',' 小时'):hSpan(step);
  const picTitle=spec.title||ticker+'/USDT '+interval+' '+(closeOnly?'收盘价':'K 线')+(spec.hideVolume?'':'与成交量');
  const compact=spec.simplify?{simplify:true,hideVolume:spec.hideVolume,lines,measure:spec.measure}:{};
  const description='共 '+N+' 根，最后一根开、高、低、收为 '+rows.at(-1).slice(0,4).map(v=>hm(v)).join('、')+'，详细数据见表格。';
  return `<figure class="history-figure" data-archive="${esc(JSON.stringify({rows,ticker,start,step,...compact}))}">
    <figcaption><span><strong>${ticker}/USDT</strong>　${interval} · ${closeOnly?'收盘线':'现货'} </span>
      <span>截至 ${hDate(start+step*N)} UTC</span></figcaption>
    <div class="hc-key"><span class="hc-plain">${closeOnly?'收盘价':'<i class="hc-rising"></i>收高　<i class="hc-falling"></i>收低'}${spec.hideVolume?'':'　下方为成交量'}</span>
      ${legend.map(([cls,title])=>'<span><i class="'+cls+'"></i>'+esc(title)+'</span>').join('')}${Number.isInteger(cut)&&cut<N?'<span>右侧浅色为后续</span>':''}</div>
    <div class="hc-frame"><div class="hc-plot">
      <svg role="img" aria-label="${esc(picTitle+'。'+description)}" viewBox="0 0 900 ${plotHeight}" preserveAspectRatio="none">
        ${shade}${grid}${spec.hideVolume?'':'<path class="hc-guide" d="M0 234H900"/>'}
        ${Number.isInteger(highlight)?'<rect x="'+highlight*dx+'" width="'+dx+'" height="'+plotHeight+'" class="hc-highlight"/>':''}
        ${zones}${marks}${trace}${stripes}${overlays}${segments}${swingLine}
      </svg>
      <div class="hc-hair" style="left:${X(focus)/9}%"></div>${swingLabels}
      <div class="hc-scale">${bands.map(v=>'<span style="top:'+y(v)*100/plotHeight+'%">'+hm(v,high-low>180?0:2)+'</span>').join('')}${spec.hideVolume?'':'<span style="top:87%">'+ticker+'</span>'}</div>
    </div>
    <div class="hc-time${crossesDay?' hc-dates':''}">${ticks.map(tickLabel).join('')}</div></div>
    <div class="hc-info" aria-live="polite">${histReadout(spec,focus)}</div>
    <div class="hc-pick"${N===1?' hidden':''}><button type="button" data-cmd="hist-back" aria-label="查看前一根">${icon('back')}</button>
      <input type="range" min="0" max="${N-1}" step="1" value="${focus}" data-history-picker aria-label="移动十字线查看各时段成交" aria-valuetext="${hDate(start+step*focus)} UTC">
      <button type="button" data-cmd="hist-next" aria-label="查看后一根">${icon('arrow')}</button>
      <small>点选图表或拖动滑块</small></div>
    ${histTable(spec)}
  </figure>`;
}
function pointHistory(parent,index){
  const spec=JSON.parse(parent.dataset.archive);
  const k=Math.max(0,Math.min(index,spec.rows.length-1));
  const picker=parent.querySelector('[data-history-picker]');
  picker.value=k;picker.setAttribute('aria-valuetext',hDate(spec.start+spec.step*k)+' UTC');
  parent.querySelector('.hc-hair').style.left=(k+.5)*100/spec.rows.length+'%';
  parent.querySelector('.hc-info').innerHTML=histReadout(spec,k);
  const flow=parent.parentElement.querySelector('.pr-orderflow');
  if(flow)flow.innerHTML=primerFlowFigure(spec.rows[k],spec.start+spec.step*k);
}
document.addEventListener('click',e=>{
  const hit=e.target.closest('.hc-plot');
  if(!hit)return;
  const rect=hit.getBoundingClientRect(),parent=hit.closest('.history-figure');
  const n=Number(parent.querySelector('input').max)+1;
  pointHistory(parent,Math.floor(n*(e.clientX-rect.left)/rect.width));
});
