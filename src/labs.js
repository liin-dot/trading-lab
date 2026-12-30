// All widgets use synthetic examples. Moving a slider changes the example only.
const labs=Object.create(null);
function lab(id,caption,controls,solve){
  if(!topics[id]||labs[id])throw Error('Unknown or repeated example '+id);
  labs[id]={caption,controls,solve};
}
const fmt=(value,precision=2)=>Number.isFinite(value)?String(Number(value.toFixed(precision))):'无定义';
const percent=(value,p=2)=>Number.isFinite(value)?fmt(value*100,p)+'%':'无定义';
const plus=(value,p=2)=>(value>0?'+':'')+fmt(value,p);
function labResult(id,values){
  const [metrics,note,chart]=labs[id].solve(...values);
  return (chart||'')+'<div class="lab-metrics">'+metrics.map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')+'</div><p class="lab-note">'+note+'</p>';
}
function illustrate(id){
  const spec=labs[id];
  if(!spec)return '';
  return `<section class="example-lab" id="example-lab" aria-label="交互示例">
    <div class="spread"><h4>${spec.caption}</h4>${button('重置','reset-lab','','link')}</div>
    <div class="lab-controls">${spec.controls.map(([name,min,max,step,value],i)=>`<div>
      <label for="param-${i}">${name}<output id="output-${i}" for="param-${i}">${value}</output></label>
      <input type="range" data-lab="${id}" id="param-${i}" min="${min}" max="${max}" step="${step}" value="${value}">
    </div>`).join('')}</div>
    <div id="lab-result" aria-live="polite" aria-atomic="true">${labResult(id,spec.controls.map(c=>c[4]))}</div>
    </section>`;
}
function refreshLab(target){
  const values=[...document.querySelectorAll('[data-lab]')].map((el,i)=>{
    byId('output-'+i).value=el.value;
    return Number(el.value);
  });
  byId('lab-result').innerHTML=labResult(target.dataset.lab,values);
}
function resetLab(){
  const id=s.library.current;
  labs[id].controls.forEach((c,i)=>byId('param-'+i).value=c[4]);
  refreshLab(byId('param-0'));
}
// A role and a textual equivalent accompany each diagram. Grid lines are price references.
function labChart(label,content){
  return `<svg class="lab-graph" viewBox="0 0 450 145" role="img" aria-label="${label}">${content}</svg>`;
}
function pathChart(values,guides=[],marks=[],description='模拟价格路径'){
  const all=[...values,...guides.flatMap(x=>[x[0],x[1]])];
  const lo=Math.min(...all),hi=Math.max(...all),range=hi-lo||1;
  const x=i=>25+i*391/Math.max(1,values.length-1),y=v=>hi===lo?68:116-((v-lo)/range)*94;
  const pts=values.map((v,i)=>x(i)+','+y(v)).join(' ');
  const grid=guides.map(([left,right])=>`<path d="M${x(0)} ${y(left)}L${x(values.length-1)} ${y(right)}" class="guide"/>`).join('');
  const points=values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3.5"/><text x="${x(i)}" y="${y(v)+(i&&v<values[i-1]?18:-9)}">${marks[i]||fmt(v)}</text>`).join('');
  return labChart(description+'，数值依次为 '+values.join('、'),grid+`<polyline points="${pts}"/>`+points);
}
function candleChart(rows,band){
  const low=Math.min(...rows.map(r=>r[2]),...(band||[])),high=Math.max(...rows.map(r=>r[1]),...(band||[]));
  const y=v=>117-(v-low)/(high-low||1)*98,dx=354/rows.length;
  const area=band?`<rect class="zone" x="35" y="${y(band[1])}" width="365" height="${Math.max(1,y(band[0])-y(band[1]))}"/>`:'';
  const glyphs=rows.map(([o,h,l,c],i)=>{
    const x=40+dx*(i+0.5),w=Math.min(dx*.4,34);
    return `<g class="${o===c?'flat':o<c?'rising':'falling'}"><path d="M${x} ${y(h)}V${y(l)}"/><rect x="${x-w/2}" y="${y(Math.max(o,c))}" width="${w}" height="${Math.max(1.5,Math.abs(y(o)-y(c)))}" rx="1"/></g>
    <text x="${x}" y="139">${i+1}</text>`;
  }).join('');
  const labels=[high,low].map(n=>`<path d="M30 ${y(n)}H392" class="gridline"/><text x="417" y="${y(n)+4}">${n}</text>`).join('');
  return labChart('模拟 K 线，每根依次为开高低收。'+rows.map(r=>r.join('、')).join('。'),area+labels+glyphs)+
    '<div class="candle-key">横轴为柱号，纵轴为模拟价格。绿实心为涨，红空心为跌，灰线为开收相同。</div>';
}
function barChart(values,names){
  const max=Math.max(1,...values.map(Math.abs)),hasNegative=values.some(v=>v<0);
  const zero=hasNegative?63:111,scale=(hasNegative?41:86)/max,dx=402/values.length;
  const content=values.map((v,i)=>{
    const x=24+dx*(i+.5),y=zero-scale*v;
    return `<rect x="${x-dx*.27}" y="${Math.min(zero,y)}" width="${dx*.54}" height="${Math.max(1,Math.abs(zero-y))}" rx="2" class="${v<0?'neg':'pos'}"/>
      <text x="${x}" y="${y+(v<0?14:-7)}">${fmt(v)}</text><text x="${x}" y="138">${names[i]}</text>`;
  }).join('');
  return labChart(values.map((v,i)=>names[i]+' '+v).join('，'),content+`<path d="M18 ${zero}H432" class="gridline"/>`);
}

lab('ratio','改变比率，观察 ETH 的条件价格',[['BTC 价格（USDT）',30000,100000,500,50000],['ETH/BTC',0.02,0.05,0.001,0.032]],(p,r)=>[
  [['ETH 情景价',fmt(p*r)+' USDT'],['比率低 0.002',fmt(p*(r-.002))],['比率高 0.002',fmt(p*(r+.002))]],
  '保持 BTC 为 '+p+'，比率每变化 0.001，ETH 的条件价格就相差 '+fmt(p*.001)+' USDT。图中只改变比率。',barChart([p*(r-.002),p*r,p*(r+.002)],[fmt(r-.002,3),fmt(r,3),fmt(r+.002,3)])]);

lab('relative','两个币同涨，比价也会涨吗？',[['BTC 涨跌幅（%）',-15,15,.5,3],['ETH 涨跌幅（%）',-15,15,.5,1]],(b,e)=>{
  const relative=(100+e)/(100+b)-1;
  return [[['百分点差',plus(e-b)],['ETH/BTC 变化',percent(relative)]],
    '按 USDT 计，ETH '+(e>0?'上涨':e<0?'下跌':'持平')+'。相对 BTC，ETH '+(e>b?'更强':e<b?'更弱':'表现相同')+'。',barChart([b,e,relative*100],['BTC (%)','ETH (%)','比价 (%)'])];
});
