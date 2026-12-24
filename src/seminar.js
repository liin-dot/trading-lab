// The two groups are reweighted to the distribution of all eligible observations.
// Strata are explicitly descriptive. No outcomes go into their definitions.
const weightingSource='https://www.stata.com/manuals/svydirectstandardization.pdf';
const seminars={
  volume:{
    title:'放量突破更可靠，还是收盘离旧高更远？',
    short:'放量与突破幅度',
    problem:'有人看到放量突破后价格仍在旧高上方，就把原因归给成交量。先做一次思想实验。旧高同为 10,000，甲收在 10,020，乙收在 10,120。此后都回落 50，甲跌回旧高之下，乙仍高于旧高。即使完全不知道成交量，起点的差异也足以让检验结果不同。',
    method:'在每次收盘突破时，计算（收盘 ÷ 此前 24 小时最高价 − 1）× 100%。按这个距离把样本切成三层，再在每一层里比较相对成交量。',
    name:'收盘超出旧高的幅度',cuts:[.0025,.005],
    labels:['至多 0.25%','超过 0.25% 至 0.50%','超过 0.50%'],
    tags:['量 ≥ 2 倍','量 < 2 倍'],focus:2,
    challenge:'同一层内，成交量较大的一组是否总有更高的保持比例？找出差值绝对值最小的一层，再说明为何不能把两组总比例之差全归给成交量。',
    boundary:'最高一层没有上限。即使按三层比较，层内的实际距离、时段和背景趋势仍可能不同。突破幅度与量在同一小时形成，调整前后的差额也不能解释为量的因果贡献。',
    redo:'把比较基准从旧高换成观察时的收盘，再看两组各有多少次真正继续上涨。写明两种问题为何可以有不同答案。',
    related:8
  },
  price:{
    title:'同样是长下影，出现的位置有多重要？',
    short:'长下影与旧低',
    problem:'两根小时线都开 104、高 105、低 98、收 103。下影为 5，全幅为 7。若此前 24 小时最低为 99，第一根曾经下穿旧低。若此前最低为 90，第二根离旧低还有 8。两根形状和收盘位置完全一样，能支持的解释却不同。',
    method:'先保留收在全幅上三分之一的小时。取（本小时最低 ÷ 此前 24 小时最低 − 1）× 100%。数值小于或等于零，表示本小时最低触及或跌穿旧低。高于旧低的情况再按 0.50% 分开。',
    name:'本小时最低相对旧低的位置',cuts:[0,.005],
    labels:['触及或跌破旧低','高出旧低，至多 0.50%','高出旧低超过 0.50%'],
    tags:['下影 ≥ 60%','下影 < 60%'],focus:0,
    challenge:'把触及旧低的记录单独拿出来。长下影与较短下影两组中，分别有多少次到期收过原高？再与远离旧低的一层比较。哪种说法超出了这些数据？',
    boundary:'24 小时最低是人为选定的参照。相同位置仍可能有不同的前期跌幅、总体波动和原高距离。期末收过单根最高价，只能验证这一条规则，无法独自确认更大周期的趋势反转。',
    redo:'换另一种资产，检查靠近旧低的一层有没有相同方向的差值。先看分母，再决定能否沿用同一解释。',
    related:6
  },
  markets:{
    title:'要讨论补涨，先查另一种资产是否已经涨过',
    short:'同步上涨与后续变化',
    problem:'假设同一小时甲涨 1.2%。第一种情景里乙已经涨了 1.1%，第二种情景里乙还在原价。两次都符合“甲涨幅至少 1%”，但只有后者直接对应“乙还没动，会不会跟上”这个问题。把两种情况混在一起，容易把同步上涨误读成先后关系。',
    method:'先看条件资产上涨的小时。对另一资产，在同一个小时用（当前收盘 ÷ 前收盘 − 1）× 100% 计算同期变化。以下按它的同期变化分层，检验期从这个小时结束后才开始。',
    name:'另一资产的同期涨幅',cuts:[0,.005],
    labels:['持平或下跌','上涨至多 0.50%','上涨超过 0.50%'],
    tags:['条件涨幅 ≥ 1%','条件涨幅 < 1%'],focus:0,
    challenge:'只看另一资产同时没有上涨的情形。第一组还剩多少次？如果一个样本就能明显改变比例，原先的“跟涨”结论应该怎样改写？',
    boundary:'相同交易时段可能受共同消息或流动性影响。即使样本量充足，同步涨幅也不能确认谁引起了谁的价格变化。检查后续是否上涨，和检查是否追平原来的相对差距，是两个问题。',
    redo:'对调条件资产与检验资产，先说清哪些记录会换组、哪些会不再入选。交换条件和结果后得到的是另一个问题。',
    related:2
  }
};
function hasSeminar(id){return Object.hasOwn(seminars,id)}
function stratumOf(id,symbol,i){
  const a=marketData[symbol],b=marketData[otherCoin(symbol)];
  const [base,value]=id==='volume'?[boundedPeak(a,i-24,i-1,1,1),a[i][3]]:
    id==='price'?[boundedPeak(a,i-24,i-1,2,-1),a[i][2]]:[b[i-1][3],b[i][3]];
  const [left,right]=seminars[id].cuts;
  return {base,value,percent:100*(value/base-1),layer:value<=base*(1+left)+1e-8?0:value<=base*(1+right)+1e-8?1:2};
}
function stratifiedStudy(id,symbol,horizon,thin,groups=studyCounts(id,symbol,horizon,thin)[2]){
  const config=seminars[id];
  const n=groups[0].n+groups[1].n;
  const layers=config.labels.map(label=>({label,total:0,groups:[0,1].map(()=>({n:0,yes:0,p:null}))}));
  for(const [k,g] of groups.entries())for(const event of g.events){
    const row=layers[stratumOf(id,symbol,event.i).layer];
    row.total++;row.groups[k].n++;row.groups[k].yes+=Number(event.pass);
  }
  for(const row of layers){
    row.weight=n?row.total/n:0;
    for(const g of row.groups)if(g.n)g.p=g.yes/g.n;
  }
  const sparse=layers.some(row=>row.total&&row.groups.some(g=>g.n===0));
  const adjusted=sparse||!n?null:groups.map((_,k)=>layers.reduce((sum,row)=>sum+(row.groups[k].p||0)*row.weight,0));
  const original=groups.every(g=>g.n)?groups[0].p-groups[1].p:null;
  const difference=adjusted?adjusted[0]-adjusted[1]:null;
  return {id,config,groups,symbol,horizon,thin,layers,n,adjusted,original,difference};
}
const seminarPct=n=>n===null?'—':hm(100*n,2)+'%';
const signedPoints=n=>n===null?'无法比较':(n>0?'+':'')+hm(100*n,2)+' 个百分点';
function layerDescription(x){
  const {config:t,groups,layers}=x,chosen=layers[t.focus];
  const counts=chosen.groups.map((g,j)=>g.n+' / '+groups[j].n+'（'+seminarPct(groups[j].n?g.n/groups[j].n:null)+'）');
  return '以“'+chosen.label+'”这一层为例。它占第一组的 '+counts[0]+'，占第二组的 '+counts[1]+'。这两个比例描述每组的样本构成。下表改用本层的数量作分母，查看这一层中有多少次符合检验。';
}
function seminarArithmetic(x){
  if(!x.adjusted)return [];
  return x.adjusted.map((a,k)=>x.layers.filter(row=>row.total).map(row=>{
    const g=row.groups[k];
    return '('+row.total+' / '+x.n+') × ('+g.yes+' / '+g.n+')';
  }).join(' + ')+' ≈ '+seminarPct(a));
}
function spreadNote(x){
  const {groups,layers,difference:d,original:o}=x;
  if(d===null){
    const missing=layers.find(row=>row.total&&row.groups.some(g=>!g.n));
    if(!missing)return '缺少可比记录。';
    return '“'+missing.label+'”这一层的第'+(missing.groups[0].n?'二':'一')+'组没有观察。分母为零，不能把这一格写成 0% 或擅自删掉这一层。本次不报告统一权重后的差值。';
  }
  const movement=Math.abs(d)<Math.abs(o)?'缩小':Math.abs(d)>Math.abs(o)?'扩大':'没有改变';
  const sizes=layers.flatMap(row=>row.groups.map(g=>g.n)).filter(Boolean);
  const min=Math.min(...sizes);
  return '统一构成后，两组差距的绝对值'+movement+'。'+(d*o<0?'差值的正负号也变了。':'')+
    '分母最小的一格有 '+min+' 个时点。分母不变时，改变其中一次结果会让该格比例变化 '+hm(100/min,2)+' 个百分点。'+
    (groups.some(g=>g.n===0)?'请换一组有记录的条件。':'这项计算衡量单次观察对该格的影响，不给出统计显著性。');
}
function seminarSummary(x){
  const {symbol,horizon,thin,id,config:t,groups:g,original,difference}=x;
  const names=id==='markets'?symbol+' 上涨后观察 '+otherCoin(symbol):symbol+'/USDT';
  return '2024 年 Binance 现货，'+names+'。'+(thin?'每半年内至少间隔 24 小时':'纳入全部合格时点')+'，后续 '+horizon+' 小时。'+
    studyThemes[id].question+'第一组“'+studyThemes[id].buckets[0]+'”为 '+g[0].yes+' / '+g[0].n+'，第二组“'+studyThemes[id].buckets[1]+'”为 '+g[1].yes+' / '+g[1].n+'。原差值 '+signedPoints(original)+'。按“'+t.name+'”统一构成后，'+
    (difference===null?'存在缺失的可比组，无法计算差值。':'差值为 '+signedPoints(difference)+'。');
}
function seminarAnswer(x){
  const {id,groups,layers,symbol,horizon,thin}=x;
  const gap=k=>signedPoints(layers[k].groups[0].p-layers[k].groups[1].p);
  const counts=k=>layers[k].groups.map(g=>g.yes+' / '+g.n).join(' 和 ');
  if(id==='volume'){
    const comparable=layers.filter(row=>row.groups.every(g=>g.n));
    if(!comparable.length)return spreadNote(x);
    const delta=r=>r.groups[0].p-r.groups[1].p;
    const min=comparable.slice().sort((a,b)=>Math.abs(delta(a))-Math.abs(delta(b)))[0];
    const up=groups.map(g=>g.up+' / '+g.n+'（'+seminarPct(g.n?g.up/g.n:null)+'）').join(' 和 ');
    return '“'+min.label+'”这一层的差距最小，为 '+signedPoints(delta(min))+'。'+
      (comparable.every(r=>delta(r)>0)?'有记录可比的各层都由第一组较高，但差距大小仍有区别。':'至少有一层的第一组没有更高的保持比例。')+
      '改用突破时的收盘作基准，期末继续上涨的次数分别是 '+up+'。期末可以低于起点，同时仍然高于旧高。';
  }
  if(id==='price'){
    if(!layers.every(l=>l.groups.every(g=>g.n)))return spreadNote(x);
    const switched=stratifiedStudy('price',otherCoin(symbol),horizon,thin).layers[0];
    return '触及或跌穿旧低时，符合的次数分别为 '+counts(0)+'，差值 '+gap(0)+'。最低高出旧低超过 0.50% 时，分别为 '+counts(2)+'，差值 '+gap(2)+'。'+
      '把资产换成 '+otherCoin(symbol)+'，触及旧低这一层的差值为 '+rateContrast(...switched.groups)+'。这些是位置相近的两组比较，不能把单根影线当成反转的充分条件。';
  }
  const row=layers[0],g=row.groups[0],other=otherCoin(symbol);
  const switchRow=stratifiedStudy('markets',other,horizon,thin).layers[0],flip=switchRow.groups[0];
  return '当 '+symbol+' 上涨至少 1% 而 '+other+' 在同一小时没有上涨时，第一组由 '+groups[0].n+' 次减为 '+g.n+' 次。'+
    (g.n?'其中 '+g.yes+' 次随后收高。若改变一个结果，比例会移动 '+hm(100/g.n,2)+' 个百分点。':'这一条件下缺少观察，不能计算后续收高比例。')+
    '交换后，问题变成 '+other+' 涨幅至少 1%、'+symbol+' 同时没涨，留下 '+flip.n+' 次。两种条件不可能在同一小时同时满足。';
}
function layerGraphic(x){
  const {config:t,layers,groups}=x;
  return '<div class="layer-graphic">'+groups.map((g,k)=>'<div class="layer-row"><strong>'+esc(t.tags[k])+' · '+g.n+' 次</strong><div class="layer-bar">'+
      layers.map((row,i)=>'<span class="layer-'+i+'" style="width:'+(g.n?100*row.groups[k].n/g.n:0)+'%" title="'+row.label+'　'+row.groups[k].n+' / '+g.n+'">'+
      (g.n&&row.groups[k].n/g.n>.135?percentLabel(row.groups[k].n/g.n):'')+'</span>').join('')+'</div></div>').join('')+
    '<div class="layer-legend">'+layers.map((l,i)=>'<span><i class="layer-'+i+'"></i>'+l.label+'</span>').join('')+'</div></div>';
}
function layerTable(x){
  const body=x.layers.map(l=>'<tr><th scope="row">'+l.label+'</th>'+l.groups.map(g=>'<td><b>'+percentLabel(g.p)+'</b><span>'+g.yes+' / '+g.n+'</span></td>').join('')+
    '<td>'+rateContrast(...l.groups)+'</td><td>'+percentLabel(l.weight)+'<span>'+l.total+' / '+x.n+'</span></td></tr>').join('');
  return '<div class="study-grid layer-grid"><div class="table-scroll" tabindex="0" role="region" aria-label="分层比例、次数和权重"><table><thead><tr>'+
    ['分层','第一组','第二组','第一组减第二组','共同权重'].map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div></div>';
}
function seminarPanel(){
  const {theme:id,symbol,horizon,thin}=s.field,x=stratifiedStudy(id,symbol,horizon,thin),t=x.config,d=studyThemes[id];
  const conditional=id==='markets'?symbol+' 是条件资产，'+otherCoin(symbol)+' 是检验资产。':'';
  const terms=seminarArithmetic(x),current=x.adjusted;
  const rate=(v,n)=>'<td><b>'+seminarPct(v)+'</b>'+(n?'<span>'+n+'</span>':'')+'</td>';
  const labels=x.groups.map((g,j)=>'<span><b>第'+(j===0?'一':'二')+'组</b>　'+d.buckets[j]+'</span>').join('');
  return `<div class="seminar">
    <span class="mini-label">研讨课　·　2024 年 Binance 现货</span>
    <p class="seminar-lead">${t.problem}</p>
    <h2>先确定两组比较什么</h2>
    <p>${conditional}${d.universe}</p>${comparisonControls()}
    <p class="field-question">${horizon} 小时后，${d.question}</p>
    ${populationFigure(d,x.groups)}
    <p>用第一组减第二组，差值为 <strong>${signedPoints(x.original)}</strong>。如果两组起初的情况不同，这个差值应该怎样理解？</p>
    <h2>把${t.name}分成三层</h2><p>${t.method}</p>
    ${layerGraphic(x)}
    <p>${layerDescription(x)}</p>
    <div class="group-names">${labels}</div>
    ${layerTable(x)}
    <p class="tiny">分层边界采用原始数值。等于分界值时归入较低的一层。差值按原始次数计算。分母为零显示为“—”。</p>
    <h2>让两组采用相同的样本构成</h2>
    <p>一共 ${x.n} 次观察。把每层两组的记录数相加，再除以 ${x.n}，得到最后一列的共同权重。第一层为（${x.layers[0].groups[0].n} + ${x.layers[0].groups[1].n}）÷ ${x.n}。保留各层内实际观察到的比例，分别乘以共同权重后相加。</p>
    <div class="study-grid layer-result"><div class="table-scroll" tabindex="0" role="region" aria-label="原始差值与标准化差值"><table>
      <thead><tr><th>比较口径</th><th>第一组</th><th>第二组</th><th>第一组减第二组</th></tr></thead>
      <tbody><tr><th scope="row">原样本</th>${x.groups.map(g=>rate(g.p,g.yes+' / '+g.n)).join('')}<td>${signedPoints(x.original)}</td></tr>
      <tr><th scope="row">共同权重</th>${current?current.map(q=>rate(q)).join(''):'<td>—</td><td>—</td>'}<td>${signedPoints(x.difference)}</td></tr></tbody>
    </table></div></div>
    ${terms.length?'<details class="layer-arithmetic"><summary>展开两行算式，逐项复算</summary>'+terms.map((f,j)=>'<p>第'+(j?'二':'一')+'组　'+f+'</p>').join('')+'</details>':''}
    <p>${spreadNote(x)}</p>
    <div class="field-resolution"><h3>可以把差值归给一个因素吗？</h3><p>${t.boundary}</p></div>
    <h2>写一段可以被复核的结论</h2><p>${t.challenge}</p><p>${t.redo}</p>
    ${comparisonNotes(t.name+'　·　与本主题的样本对照共用笔记')}
    <details><summary>参考写法与方法说明</summary><p>${seminarSummary(x)}</p><p>${seminarAnswer(x)}</p><p>${t.boundary}</p>
      <p>这里采用直接标准化。共同权重来自两组的合并样本。它回答的是“若两组有相同的分层构成，按各自的层内比例加权，会差多少”。这个假设下的比例没有额外的成交次数，换分层线或参照样本也可能改变结果。各层方向不同时应分别报告。</p>
      <p>${sampleSelection(thin)} 分期和窗口与样本对照完全一致。各设置查看的是同一年已知历史。结果不能证明未来表现，不能推导可成交的收益。</p>
      <p><a href="${weightingSource}" target="_blank" rel="noreferrer">分层与直接标准化的计算方法 ↗</a>　<a href="${references.archive[1]}" target="_blank" rel="noreferrer">历史字段说明 ↗</a></p>
    </details>
    <div class="row">${button('查看全部对照','field-compare',id,'primary')}${button('回到基础案例','basic-open',t.related)}${button('导出分层明细 CSV','field-export')}</div>
  </div>`;
}
