function chart(){
  const i=s.caseId,d=drill(),done=d.revealed===4, area=sets[i][1];
  return `<div class="spread pagehead"><div><span class="eyebrow ink">模拟数据　/　UTC　/　无真实报价</span><h1>读图训练</h1></div>
    <div class="row">${dictionaryButton()}${backToLesson()}</div></div>
    <div class="cases">${[...labels].map((x,j)=>button(x+(s.drills[j]?.after?.trim()?' ✓':''),'case',j,i===j?'selected':'')).join('')}</div>
    <p class="tiny">A–L 随课练习　·　M–R 留到第 8 阶段首次盲练。已做 ${Object.values(s.drills).filter(x=>x.after.trim()).length} / 18 组。</p>
    <div class="grid"><section class="sheet plot"><div class="spread">
    <h2>片段 ${labels[i]}</h2><div class="row tight">${button('1H','period',1,four?'':'selected')}${button('4H','period',4,four?'selected':'')}</div></div>
    <p>${sets[i][2]}</p>
    <div class="readout" id="ohlc"></div>
    <details class="how-to-read"><summary>第一次看这张图？用选中的一根试读</summary>
      <p id="plain-bar"></p>
      <div class="row tight">${button('开、高、低、收怎么来的？','peek',basicIndex('ohlc'))}${button('量柱怎么读？','peek',basicIndex('volume'))}</div>
    </details>
    <div id="graph"></div>
    <label class="ranger"><span>检查单根柱</span><input type="range" min="0" value="0" id="bar"></label>
    <p class="tiny">绿色实心为涨，红色空心为跌。下方为模拟成交量。${area?`浅橙区域为 ${area[0]}～${area[1]}。`:''}从 00:00 UTC 开始，横轴为柱号。${four?'只合并完整的四小时。':'点击 K 线或拖动滑块查看四价。'}</p>
    <div class="spread strip"><span>已揭晓 ${d.revealed} / 4 根 1H</span>${done?'<b class="pass">已结束</b>':button('下一根 1H '+icon('arrow'),'reveal','','primary')}</div>
    ${d.at&&!done?'<p class="tiny">推进一根小时线。4H 视图仅在凑满四根后变化，可切回 1H 查看细节。</p>':''}</section>
    <section class="sheet"><span class="eyebrow ink">${d.past.length?'重复训练 '+d.past.length:'首次训练'}</span><h2>${d.at?'已锁定的判断':'事前判断'}</h2>
    ${d.at?`<div class="frozen"><b>${esc(d.action)} · ${esc(d.at)}</b><p>${esc(d.before)}</p></div>`:
    `<p>先看前 18 根小时线。可以只选择等待。</p>
    <label class="field">当前决定<select data-bind="drill" data-id="action">${['等待','取消或放弃','进入模拟检查','跟踪已有模拟仓位'].map(t=>`<option ${t===d.action?'selected':''}>${t}</option>`).join('')}</select></label>
    ${field('drill','before','证据与条件','我看见的两个数字…\n我在检验…\n若…才继续，否则等到…\n如果…立即放弃。',7,d.before)}
    ${button('锁定判断','lock','','primary')}<p class="tiny">锁定后原文保留，点击“下一根 1H”推进。重做会归档这次判断。</p>`}
    ${done?`<div class="example"><h4>对照讲解</h4><p>${sets[i][3]}</p></div>${field('drill','after','事后复盘','哪些条件真的触发了？是否按原计划做？下一次具体改什么？',4,d.after)}`:''}
    ${d.at?`<div class="row">${button('复制本次记录','copychart')}${button('归档并重做','retry')}</div>`:''}
    ${d.past.length?`<details><summary>已归档 ${d.past.length} 次</summary>${d.past.map(r=>`<div class="frozen">${esc(r.at+' · '+r.action+'\n'+r.before+'\n'+r.after)}</div>`).join('')}</details>`:''}
    </section></div>`;
}
function draw(){
  const box=byId('graph'); if(!box)return;
  const d=drill(), i=s.caseId, area=sets[i][1], all=candles(i).slice(0,18+d.revealed);
  const r=four?groupFour(all):all;
  const W=Math.max(230,box.clientWidth||600), H=W<480?278:344;
  if(bar<0||bar>=r.length)bar=r.length-1;
  const low=Math.floor(Math.min(...r.map(v=>v.l),...(area||[])))-1;
  const high=Math.ceil(Math.max(...r.map(v=>v.h),...(area||[])))+1;
  const top=14,base=H-91, volBase=H-25, right=W-41,dx=(right-8)/r.length;
  const x=k=>8+dx*(k+.5), y=p=>top+(high-p)*(base-top)/(high-low), vmax=Math.max(...r.map(v=>v.v));
  const bw=Math.min(30,dx*.57);
  let svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="片段 ${labels[i]} 已知的 ${r.length} 根${four?4:1}小时 K 线和成交量">`;
  if(area)svg+=`<rect x="6" y="${y(area[1])}" width="${right-6}" height="${y(area[0])-y(area[1])}" fill="#f9e9d1"/>`;
  for(let v=low;v<=high;v+=Math.ceil((high-low)/5)){
    svg+=`<path d="M5 ${y(v)}H${right}" stroke="#dfe7e3" stroke-dasharray="4 4"/><text x="${right+6}" y="${y(v)+4}">${v}</text>`;
  }
  if(d.revealed&&!four)svg+=`<path d="M${x(17.5)} 2V${volBase}" stroke="#906034" stroke-dasharray="3 3"/>`;
  svg+=`<rect x="${x(bar)-dx*.48}" y="3" width="${dx*.96}" height="${volBase-3}" rx="3" fill="#2c5e55" opacity=".075"/>`;
  r.forEach(({o,h,l,c,v},k)=>{
    const color=c===o?'#637271':c>o?'#0b8469':'#d34c3c',bh=Math.max(1.4,Math.abs(y(o)-y(c))),vh=v/vmax*49;
    svg+=`<g stroke="${color}" stroke-width="1.4"><path d="M${x(k)} ${y(h)}V${y(l)}"/><rect x="${x(k)-bw/2}" y="${y(Math.max(o,c))}" width="${bw}" height="${bh}" fill="${c>=o?color:'#fff'}"/></g>
    <rect x="${x(k)-bw/2}" width="${bw}" y="${volBase-vh}" height="${vh}" fill="${color}" opacity=".45"/>`;
    if(dx>24||k%Math.ceil(25/dx)===0)svg+=`<text x="${x(k)}" y="${H-6}" text-anchor="middle">${k+1}</text>`;
  });
  svg+=`<path d="M5 ${base+9}H${right}M5 ${volBase}H${right}" stroke="#dfe7e3"/><text x="${right+5}" y="${volBase-9}">量</text></svg>`;
  box.innerHTML=svg;
  const a=r[bar],from=bar*(four?4:1);
  const size=fmt(Math.abs(a.c-a.o)),change=a.c===a.o?'开盘和收盘相同':a.c>a.o?'收盘比开盘高 '+size+' 点':'收盘比开盘低 '+size+' 点';
  byId('plain-bar').textContent=`从左往右数第 ${bar+1} 根，它表示 ${four?4:1} 小时。第一笔是 ${a.o}，最后一笔是 ${a.c}，${change}。最高到 ${a.h}，最低到 ${a.l}。粗方块上面伸出 ${fmt(a.h-Math.max(a.o,a.c))} 点，下面伸出 ${fmt(Math.min(a.o,a.c)-a.l)} 点。下方对应的量柱表示这段时间共成交 ${a.v} 个模拟单位。拖动图下的滑块，可以换一根读。`;
  byId('ohlc').innerHTML=`<b>#${bar+1}　${pad(from)}–${pad(from+(four?4:1))} 时</b><span>开 ${a.o}</span><span>高 ${a.h}</span><span>低 ${a.l}</span><span>收 ${a.c}</span><span>量 ${a.v}</span>`;
  byId('bar').max=r.length-1;byId('bar').value=bar;
  box.onclick=e=>{bar=Math.max(0,Math.min(r.length-1,Math.floor((e.clientX-box.getBoundingClientRect().left-8)/dx)));draw()};
}
window.addEventListener('resize',()=>{if(page==='chart')draw()});
