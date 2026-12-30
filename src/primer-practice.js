// Point at a candle, then check the chosen field. These optional tasks have
// their own records. They never gate the twelve conceptual questions.
const primerPicks={
  candle:'在图上选一根收盘低于开盘的 K 线。',
  trend:'从前高到最右一根之间，找出回落时最低价所在的那一根。',
  volume:'在这 30 个小时里，找出成交量最大的一小时。',
  read:'先排除最右一根。点出前 18 根里最高价所在的那一根。'
};
function primerReadSeries(){
  const spec=histSeries('ETH',57,19,{simplify:true});
  spec.levels=[['旧高',histMax(spec.rows.slice(0,-1))]];
  return spec;
}
function primerPickSource(id){
  return id==='read'?primerReadSeries():primerSeries();
}
function primerPickResult(id,index){
  const {start,step,rows}=primerPickSource(id);
  const [o,h,l,c,v]=rows[index];
  const stamp=hDate(start+step*index).slice(5);
  const before=rows.slice(0,-1),peak=histMax(before);
  const when='第 '+(index+1)+' 根，'+stamp+' UTC 开始。';
  let ok,message;
  if(id==='candle'){
    ok=c<o;
    message='开盘 '+hm(o)+'，收盘 '+hm(c)+' USDT。'+(ok?'收盘低了 '+hm(o-c)+'，图上画红色。':'再找一根红色的，比较放大图中实体两端的数值。');
  }else if(id==='trend'){
    const previous=before.findIndex(r=>r[1]===peak);
    const bottom=histMin(before.slice(previous+1));
    ok=index>previous&&index<before.length&&l===bottom;
    message='最低 '+hm(l)+' USDT。'+(ok?'从前高到这里，价格一度回落了 '+hm(peak-l)+' USDT。':
      index<=previous?'从标着前高的那根开始往右看。':'比较每根下影线的末端。要找的是这次回落的最低价，别只看收盘。');
  }else if(id==='volume'){
    ok=v===histMax(rows,4);
    message='成交量 '+hm(v)+' BTC。'+(ok?'这是图中最高的量柱。最右一根只有它的 '+hm(100*rows.at(-1)[4]/v,1)+'%。':'下面还有更高的量柱。上面 K 线的高度代表价格范围。');
  }else{
    ok=index<before.length&&h===peak;
    message='最高 '+hm(h)+' USDT。'+(ok?'这就是旧高。再把最右一根的最高价和收盘价分别与它比较。':
      index===before.length?'最右一根是用来对照的，计算旧高时要先排除它。':'在左边的 18 根里，找最高点碰到金色虚线的那一根。');
  }
  return {ok,when,message};
}
function primerPickText(id){
  const pair=s.primer.picks[id];
  if(!pair)return '';
  const {ok,when,message}=primerPickResult(id,pair[1]);
  return `<div class="pr-feedback ${ok?'':'pr-retry'}"><b>${ok?'找对了':'再看一眼'}</b>${when}${message}</div>`;
}
function primerPractice(id){
  if(!Object.hasOwn(primerPicks,id))return '';
  return `<div class="pr-pick"><div><span class="pr-suptitle">图上找一找 · 选做</span>
    <p>${primerPicks[id]}</p></div>${button('核对选中的这根','primer-pick')}</div>
    <div id="pr-picked" role="status">${primerPickText(id)}</div>`;
}
function checkPrimerPick(id){
  if(!Object.hasOwn(primerPicks,id))return;
  const chart=document.querySelector('[data-primer-chart]');
  const index=chart?Number(chart.dataset.pinned):Number(document.querySelector('.pr-example [data-history-picker]').value);
  s.primer.picks[id]=[s.primer.picks[id]?.[0]??index,index];
  const result=byId('pr-picked');
  result.innerHTML=primerPickText(id);
  if(result.getBoundingClientRect().bottom>window.innerHeight)result.scrollIntoView({block:'nearest'});
  save();
}
function primerPickReport(id){
  const a=s.primer.picks[id];
  if(!a)return '';
  const {ok,when,message}=primerPickResult(id,a[1]);
  return '\n\n图上找一找　'+primerPicks[id]+' 首选第 '+(a[0]+1)+' 根。当前选择'+when+(ok?'通过。':'待核对。')+message;
}
