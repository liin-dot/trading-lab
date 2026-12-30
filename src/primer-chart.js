// All three views end at the same 15:00 UTC close as the first historical lesson.
function primerSeries(){
  return histSeries('BTC',march5+14,30);
}

function primerChart(mode='candle'){
  const spec=primerSeries(), {rows}=spec;
  const selected=rows.length-1;
  const type=['candle','trend','volume'].includes(mode)?mode:'candle';
  const X=i=>(i+.5)*100/rows.length;
  // Price and quantity have separate linear scales. SVG only stretches the
  // geometry. Axis labels keep their font size on small screens.
  const priceTicks=[69000,68000,67000,66000,65000];
  const mark=v=>'<span class="pc-scale" style="top:'+primerHeight(v)+'%"><span>'+hm(v,0)+'</span></span>';
  const times=[3,9,15,21,27].map((i,k)=>{
    const time=hDate(spec.start+i*spec.step);
    return '<span class="pc-time'+(k%2?' pc-minor':'')+'" style="left:'+X(i)+'%">'+(k%2?time.slice(11):time.slice(5,10)+' '+time.slice(11,13)+'时')+'</span>';
  });
  const elements=rows.map(([o,h,l,c,v],i)=>{
    const x=X(i)*9,top=primerHeight(Math.max(o,c)),bottom=primerHeight(Math.min(o,c));
    const color=o<c?'pc-up':o>c?'pc-down':'pc-flat';
    return {
      price:`<g class="${color}"><path d="M${x} ${primerHeight(h)*2}V${primerHeight(l)*2}"/><rect x="${x-9.5}" y="${top*2}" width="19" height="${Math.max(1.3,2*(bottom-top))}"/></g>`,
      volume:`<rect class="${color}" x="${x-9.5}" y="${80-v/100}" width="19" height="${v/100}"/>`
    };
  });
  const reference=(index,v,txt,align)=>`<span class="pc-ref pc-${align}" style="top:${primerHeight(v)}%;left:${X(index)}%">
    <span>${txt} ${hm(v)}</span></span>`;
  const markers=type==='trend'?reference(16,rows[16][1],'前高','peak')+reference(20,rows[20][2],'回落低点','trough'):'';
  return `<figure class="pc-chart" data-primer-chart="${type}">
    <figcaption><strong>BTC/USDT</strong><span>币安现货 · 每根 1 小时</span>
      <span class="pc-key"><i class="pc-up"></i>绿涨<i class="pc-down"></i>红跌</span>
    </figcaption>
    <div class="pc-columns">
      <div class="pc-main">
        ${type==='candle'?'':'<div class="pc-quotes"></div>'}
        <div class="pc-plot" role="slider" tabindex="0" aria-label="选择小时线，左右方向键切换" aria-valuemin="1" aria-valuemax="${rows.length}" aria-valuenow="${selected+1}">
          <div class="pc-grid">
            ${times.join('')}
            <div class="pc-halo"></div>
            <div class="pc-price">
              <span class="pc-unit">USDT</span>
              ${priceTicks.map(mark).join('')}
              <svg viewBox="0 0 900 200" preserveAspectRatio="none" aria-hidden="true">${elements.map(v=>v.price).join('')}</svg>
              <div class="pc-close"><span></span></div>
              ${markers}
            </div>
            ${type==='volume'?`<div class="pc-volume">
              <div class="pc-volume-title"></div>
              <span class="pc-volume-scale">8,000</span>
              <svg viewBox="0 0 900 80" preserveAspectRatio="none" aria-hidden="true">${elements.map(v=>v.volume).join('')}</svg>
            </div>`:''}
          </div>
        </div>
      </div>
      ${type==='candle'?'<div class="pc-lens"></div>':''}
    </div>
    <div class="pc-controls">
      <button type="button" data-pc-step="-1" aria-label="前一小时">${icon('back')}</button>
      <span class="pc-hour"></span>
      <button type="button" data-pc-step="1" aria-label="后一小时">${icon('arrow')}</button>
      <span class="pc-hint">点选任意一根，或用 ← → 切换</span>
    </div>
    <div class="pc-summary" aria-live="polite"></div>
    ${histTable(spec)}
  </figure>`;
}

function primerHeight(price){
  return (69400-price)/5600*100;
}

// The enlarged candle is linear within its own range. Label positions stay
// separated even when an opening or closing price coincides with an extreme.
function primerLens([o,h,l,c]){
  const gain=c>o,high=Math.max(o,c),low=Math.min(o,c);
  const y=v=>15+(h-v)*150/(h-l||1);
  const top=y(high),bottom=y(low);
  const color=gain?'pc-up':c<o?'pc-down':'pc-flat';
  const values=[[h,'最高'],[high,gain?'收盘':'开盘'],[low,gain?'开盘':'收盘'],[l,'最低']];
  const labels=values.map(([v,k],i)=>{
    const pos=15+50*i, start=i===0||i===3?68:82;
    return `<path d="M${start} ${y(v)} L98 ${pos} H106"/><text x="111" y="${pos+4}">${k}</text><text x="203" text-anchor="end" y="${pos+4}">${hm(v)}</text>`;
  }).join('');
  const parts=[[15,top,'上影线'],[top,bottom,'实体'],[bottom,165,'下影线']].map(([a,b,name],i)=>{
    if(i!==1&&a===b)return '';
    const pos=27+63*i;
    return `<text x="38" y="${pos+4}" text-anchor="end">${name}</text><path d="M41 ${pos} L${i===1?52:66} ${(a+b)/2}"/>`;
  }).join('');
  return `<div class="pc-lens-title">单根放大 <b class="${color}">${gain?'收高':c<o?'收低':'平收'} ${hm(Math.abs(c-o))}</b></div>
    <svg viewBox="0 0 208 180" role="img" aria-label="最高 ${hm(h)}，开盘 ${hm(o)}，收盘 ${hm(c)}，最低 ${hm(l)}，单位 USDT">
      ${labels}${parts}
      <g class="${color}"><path d="M67 15V165"/><rect x="53" y="${top}" width="28" height="${Math.max(1,bottom-top)}"/></g>
    </svg>`;
}

function primerObservation(mode,rows,i){
  const [o,h,l,c,v]=rows[i];
  if(mode==='volume'){
    if(i===0)return '这是图中第一小时，向后选一根就能比较相邻两小时的成交量。';
    const prior=rows[i-1][4];
    return `这一小时成交了 <b>${hm(v)} BTC</b>，约为前一小时（${hm(prior)} BTC）的 <b>${hm(v/prior)} 倍</b>。`;
  }
  if(mode==='trend'){
    if(i===0)return '从第一根开始，看看接下来的最高价和最低价怎样变化。';
    const before=rows.slice(0,i),oldHigh=histMax(before),oldLow=histMin(before);
    if(h>oldHigh&&l<oldLow)return '这一小时既创出图中新高也创出新低，仅凭这一根看不出两者的先后顺序。';
    if(h>oldHigh)return `最高价超过了此前图中最高价 <b>${hm(oldHigh)}</b>，收盘价${c===oldHigh?'回到这一价位':(c>oldHigh?'高出':'低于')+' <b>'+hm(Math.abs(c-oldHigh))+' USDT</b>'}。`;
    if(l<oldLow)return '最低价低于此前图中最低价 <b>'+hm(oldLow)+'</b>。看看收盘时价格回到了哪里。';
    const compare=(v,w)=>v>w?'更高':v<w?'更低':'持平';
    return `与前一小时相比，最高价<b>${compare(h,rows[i-1][1])}</b>，最低价<b>${compare(l,rows[i-1][2])}</b>。`;
  }
  if(h===Math.max(o,c)||l===Math.min(o,c)){
    const upper=h===Math.max(o,c),body=upper?h:l;
    return `${upper?'最高':'最低'}价和${body===o?'开盘':'收盘'}价相同，所以这根 K 线没有${upper?'上':'下'}影线。`;
  }
  return '粗的实体连接开盘价和收盘价。上下两端的细线是影线，分别伸到最高价和最低价。';
}

function initPrimerChart(){
  document.querySelectorAll('[data-primer-chart]:not([data-pc-ready])').forEach(figure=>{
    const mode=figure.dataset.primerChart,{start,step,rows}=primerSeries();
    const find=sel=>figure.querySelector(sel);
    const plot=find('.pc-plot'),grid=find('.pc-grid'),last=rows.length-1;
    const keys={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1};
    let pinned=last,visible=-1;
    function draw(index){
      if(index===visible)return;
      visible=index;
      const [o,h,l,c,v]=rows[index],time=start+index*step;
      const end=hDate(time+step).slice(11);
      const title=hDate(time)+'–'+(end==='00:00'?'24:00':end)+' UTC';
      const prices=[['开盘',o],['最高',h],['最低',l],['收盘',c]];
      plot.setAttribute('aria-valuenow',index+1);
      plot.setAttribute('aria-valuetext',title+'，'+prices.map(([k,p])=>k+hm(p)).join('，')+' USDT'+(mode==='volume'?'，成交量 '+hm(v)+' BTC':''));
      grid.style.setProperty('--pc-x',(index+.5)*100/rows.length+'%');
      const line=find('.pc-close');
      line.style.top=primerHeight(c)+'%';
      line.querySelector('span').textContent=hm(c);
      grid.querySelectorAll('.pc-scale').forEach(el=>{
        el.classList.toggle('pc-near',Math.abs(parseFloat(el.style.top)-primerHeight(c))<11);
      });
      find('.pc-hour').textContent=title;
      if(mode==='volume')find('.pc-volume-title').textContent='成交量  '+hm(v)+' BTC';
      if(mode==='volume')grid.querySelectorAll('.pc-volume rect').forEach((bar,k)=>{
        bar.classList.toggle('pc-compare',k===index||k===index-1);
      });
      if(mode==='candle')find('.pc-lens').innerHTML=primerLens(rows[index]);
      else find('.pc-quotes').innerHTML=prices.map(([k,p])=>'<span>'+k+' <b>'+hm(p)+'</b></span>').join('');
      find('.pc-summary').innerHTML=primerObservation(mode,rows,index);
    }
    const clamp=v=>Math.min(last,Math.max(0,v));
    function select(i){
      pinned=clamp(i);
      figure.dataset.pinned=pinned;
      figure.querySelectorAll('[data-pc-step]').forEach(btn=>{
        btn.disabled=clamp(pinned+Number(btn.dataset.pcStep))===pinned;
      });
      draw(pinned);
    }
    function locate(event){
      const bounds=grid.getBoundingClientRect();
      return clamp(Math.floor((event.clientX-bounds.left)*rows.length/bounds.width));
    }
    plot.addEventListener('pointermove',e=>{
      if(e.pointerType==='mouse')draw(locate(e));
    });
    plot.addEventListener('pointerleave',()=>draw(pinned));
    plot.addEventListener('click',event=>select(locate(event)));
    plot.addEventListener('keydown',event=>{
      const k=event.key;
      if(!Object.hasOwn(keys,k)&&k!=='Home'&&k!=='End')return;
      event.preventDefault();
      select(k==='Home'?0:k==='End'?last:visible+keys[k]);
    });
    figure.querySelectorAll('[data-pc-step]').forEach(btn=>{
      btn.addEventListener('click',()=>select(pinned+Number(btn.dataset.pcStep)));
    });
    select(s.primer.picks[mode]?.[1]??last);
    figure.dataset.pcReady='true';
  });
}
