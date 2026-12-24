// Compact simulated diagrams used by the trading tape, chapter exercises and technical lessons.
function firstFigure(view,label,content){
  return `<svg viewBox="0 0 ${view}" class="first-figure" role="img" aria-label="${esc(label)}">${content}</svg>`;
}
function firstText(x,y,txt,cls='',align='middle'){
  return `<text x="${x}" y="${y}" text-anchor="${align}" class="${cls}">${esc(txt)}</text>`;
}
function firstPath(d,cls='rule'){
  return `<path d="${d}" class="${cls}" fill="none"/>`;
}
function firstLine(values,labels,{lo,hi,guide=[],band,focus=-1,reveal=values.length,marks=[],money='',title='模拟成交价格',shade=true}={}){
  const nums=values.filter(Number.isFinite);
  lo=lo??Math.min(...nums)-1;hi=hi??Math.max(...nums)+1;
  const x=i=>42+i*334/(values.length-1),y=v=>137-(v-lo)*106/(hi-lo);
  let body='';
  if(band)body+=`<rect x="30" y="${y(band[1])}" width="367" height="${y(band[0])-y(band[1])}" class="zone"/>`;
  for(const price of [lo,hi]){
    body+=firstPath('M30 '+y(price)+'H400')+firstText(20,y(price)+5,price,'tick','end');
  }
  for(const value of guide)body+=firstPath('M30 '+y(value)+'H400','compare')+firstText(406,y(value)+4,value,'emphasis','start');
  if(focus>=0)body+=firstPath('M30 '+y(values[focus])+'H'+x(focus)+'V151','cursor');
  const pairs=values.map((v,i)=>v===null?null:x(i)+' '+y(v)).filter(Boolean);
  if(pairs.length>1){
    const trace=pairs.slice(0,reveal).join(' L');
    if(shade)body+=firstPath('M'+trace+' V144 H42Z','area');
    body+=firstPath('M'+trace,'walk');
  }
  values.forEach((v,i)=>{
    if(labels[i]!==undefined)body+=firstText(x(i),171,labels[i],i===focus?'emphasis':'tick');
    if(v===null||i>=reveal){
      body+=`<rect x="${x(i)-18}" y="34" width="36" height="100" rx="9" class="unknown"/>`+firstText(x(i),91,'?','unknown-label');
      return;
    }
    const cy=y(v);
    if(i===focus)body+=`<circle cx="${x(i)}" cy="${cy}" r="12" class="halo"/>`;
    body+=`<circle cx="${x(i)}" cy="${cy}" r="${i===focus?6:4.5}" class="${i===focus?'spot':'knot'}"/>`;
    const offset=i>0&&v<values[i-1]&&(!Number.isFinite(values[i+1])||v<values[i+1])?21:-14;
    body+=firstText(x(i),cy+offset,marks[i]??fmt(v)+money,'value');
  });
  return firstFigure('440 185',title+'。'+values.map((p,i)=>(labels[i]||'第'+(i+1)+'笔')+' '+(i<reveal&&p!==null?p+money:'待揭晓')).join('，'),body);
}
function firstCandle(x,y,o,h,l,c,w=28){
  if(h<Math.max(o,c)||l>Math.min(o,c))throw Error('Invalid example candle');
  const cls=c===o?'equal':c>o?'rise':'fall';
  return `<g class="${cls}"><line x1="${x}" y1="${y(h)}" x2="${x}" y2="${y(l)}"/>
    <rect x="${x-w/2}" width="${w}" y="${y(Math.max(o,c))}" height="${Math.max(2,Math.abs(y(o)-y(c)))}" rx="1.5"/></g>`;
}
function groupedCandles(rows,labels,{lo=7,hi=18,guide=null,band=null}={}){
  const y=v=>143-(v-lo)*118/(hi-lo),xs=rows.map((_,i)=>35+350*(i+.5)/rows.length);
  let body='';
  if(band)body+=`<rect x="38" y="${y(band[1])}" width="363" height="${y(band[0])-y(band[1])}" class="zone"/>`;
  for(const v of [lo,hi,guide].filter(Number.isFinite))body+=firstPath('M35 '+y(v)+'H392',v===guide?'compare':'rule')+firstText(24,y(v)+4,v,'tick','end');
  rows.forEach((r,i)=>{
    const x=xs[i],c=r[3];
    body+=firstCandle(x,y,...r,rows.length===1?48:26)+firstText(x,172,labels[i],'tick')+firstText(x+(rows.length===1?33:17),y(c)+4,c,'value','start');
  });
  return firstFigure('440 188','模拟 K 线。每根依次为开高低收。'+rows.map((r,i)=>labels[i]+' '+r.join('、')).join('。'),body);
}
function firstStats(items){
  return '<div class="first-stats">'+items.map(([name,value])=>`<div><span>${name}</span><strong>${value}</strong></div>`).join('')+'</div>';
}
