// Validate offline navigation, slide-free handouts and the public set of files eligible for distribution.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const html=read('index.html'),script=html.match(/<script>([\s\S]*)<\/script>/)[1];
const ctx=vm.createContext({window:{addEventListener(){}},document:{addEventListener(){},getElementById(){return {}}}});
const {basics,firstRead,allIds,categories,words,activities,labels}=vm.runInContext(
  script.slice(0,script.lastIndexOf('startReader();'))+'\n;({basics,firstRead,allIds,categories,words,activities,labels})',ctx);
const printed=['零基础入门.md','AGENTS.md','江河专项.md','references/jianghe/NOTICE.md','历史研判.md','行情来源.md','README.md','从零开始.md','交易小词典.md','技术课库.md','课程讲义.md','learning/作业模板.md','learning/学习进度模板.md','learning/手册示范.md'];
const routes=new Set(['','home',...Array.from({length:12},(_,i)=>'primer/'+(i+1)),'screen','start','library','course','book','log','chart','library/plan','library/recent','library/categories','library/all','seminar/volume','seminar/price','seminar/markets',...[1,2,3,4,5].map(n=>'workshop/'+n),
  ...categories.flatMap(c=>['field/'+c.id+'/1','field/'+c.id+'/2','sample/'+c.id]),
  ...basics.map((b,i)=>'start/'+(i+1)),...allIds.map(id=>'topic/'+id),...categories.map(c=>'category/'+c.id),...[...labels].map(c=>'chart/'+c)]);
printed.push('条件论.md');
for(let i=1;i<=4;i++)routes.add('jianghe/conditions/'+i);
for(let i=1;i<=12;i++){routes.add('jianghe/'+i);routes.add('jianghe/blind/'+i)}
for(let i=1;i<=6;i++)routes.add('jianghe/sample/'+i);
for(const id of Object.keys(require('../tools/jianghe-sources.cjs').docs))routes.add('jianghe/cards/'+id);
const jhManual=read('江河专项.md');
for(const [i,l] of vm.runInContext('jhLessons',ctx).entries()){
  assert(jhManual.includes(l.question)&&jhManual.includes(l.why)&&jhManual.includes(l.task));
  assert(jhManual.includes('index.html#jianghe/blind/'+(i+1)));
}
assert(jhManual.includes('18 / 40')&&jhManual.includes('18 / 46'));
let localLinks=0,webLinks=0;
for(const file of printed){
  const text=read(file);
  assert(!/undefined|NaN|Infinity|�|\$\{[^}]+\}/.test(text),file+' unresolved text');
  assert.equal((text.match(/<details>/g)||[]).length,(text.match(/<\/details>/g)||[]).length,file);
  const anchors=Array.from(text.matchAll(/<a id="([^"]+)"><\/a>/g),m=>m[1]);
  assert.equal(anchors.length,new Set(anchors).size,file+' duplicate section');
  for(const [,link] of text.matchAll(/\]\(([^)\s]+)\)/g)){
    if(link.startsWith('https://')){new URL(link);webLinks++;continue}
    const [target,anchor]=link.split('#');
    const name=target?path.posix.join(path.posix.dirname(file),target):file;
    assert(!name.startsWith('../')&&fs.statSync(path.join(root,name)).isFile(),file+' invalid link '+link);
    if(name==='index.html')assert(routes.has(anchor||''),'Unknown view '+link);
    else if(anchor)assert(read(name).includes('id="'+anchor+'"'),file+' -> '+link);
    localLinks++;
  }
}
const fieldPaper=read('历史研判.md');
for(const c of categories){
  for(const v of ['1','2'])assert(fieldPaper.includes('index.html#field/'+c.id+'/'+v));
  assert(fieldPaper.includes('index.html#sample/'+c.id));
}
for(const f of printed)assert.doesNotMatch(read(f),/每张卡|一张卡|同款卡|张练习卡|小林|小安|第三张卡|柜台|卡片|练习卡/,f);
for(const id of ['price','markets','volume']){
  assert(fieldPaper.includes('index.html#seminar/'+id),id);
  assert(fieldPaper.includes('id="seminar-'+id+'"'));
}
assert(fieldPaper.includes('12.07 个百分点')&&fieldPaper.includes('0.69 个百分点'));
const first=read('从零开始.md'),dictionary=read('交易小词典.md'),tech=read('技术课库.md'),course=read('课程讲义.md');
const primer=read('零基础入门.md');
const {primerLessons,primerPicks,lessonStart,wordPrimers,firstGuide}=vm.runInContext('({primerLessons,primerPicks,lessonStart,wordPrimers,firstGuide})',ctx);
for(const [i,l] of primerLessons.entries()){
  assert(primer.includes('index.html#primer/'+(i+1))&&primer.includes('id="primer-'+(i+1)+'"'));
  for(const entry of [l.title,l.idea,l.action,l.test,l.note,...l.feedback,...l.options])assert(primer.includes(entry),l.id);
  if(primerPicks[l.id])assert(primer.includes(primerPicks[l.id]));
  if(i>=6){
    const name='figures/primer-'+l.id+'.svg',svg=read(name);
    assert(primer.includes(']('+name+')'),l.id);
    assert(svg.startsWith('<svg ')&&svg.trimEnd().endsWith('</svg>'),name);
    assert(!/NaN|undefined|Infinity|<script|<image|href=/.test(svg),name);
    assert(svg.includes((i===11?'ETH':'BTC')+'/USDT 现货'),name);
  }
}
assert.equal((primer.match(/!\[/g)||[]).length,6);
assert(read('README.md').includes('查阅 '+words.length+' 个术语'));
for(const [name,[n]] of wordPrimers)assert(dictionary.split('### '+name+'\n')[1].split('### ')[0].includes('零基础入门.md#primer-'+n),name);
for(const b of basics){
  assert(first.includes(firstGuide[b.id][1]),b.id);
  const letter='ABC'[b.order.indexOf(b.correct)];
  assert(first.includes('- '+letter+'　'+b.options[b.correct])&&first.includes('- **'+letter+'**　'+b.feedback[b.correct]),b.id);
  assert(first.includes(b.question)&&first.includes(b.takeaway)&&b.feedback.every(f=>first.includes(f)),b.id);
}
assert(first.includes('index.html#screen')&&first.includes('4025 USDT'));
for(const a of activities){
  assert(first.includes(a.question)&&first.includes(a.solution),a.id);
  for(const step of a.steps||[])assert(first.includes(step.note),a.id);
}
for(const w of words)assert(dictionary.includes('### '+w.name+'\n')&&dictionary.includes(w.meaning)&&dictionary.includes(w.example),w.name);
for(const id of allIds){
  assert(tech.includes(lessonStart[id]),id);
  if(/^l\d+$/.test(id))assert(course.includes(lessonStart[id]),id);
  const f=firstRead[id];assert(tech.includes(f.question)&&tech.includes(f.explanation)&&tech.includes(f.oral)&&tech.includes(f.criteria),id);
  if(/^l\d+$/.test(id))assert(course.includes(f.explanation)&&course.includes(f.oral)&&course.includes(f.criteria),id);
}
assert(!/<(?:link|audio|video|iframe|script|img)\b[^>]+(?:src|href)=/i.test(html));
assert(!/(?:\bfetch|new WebSocket|new XMLHttpRequest)\s*\(/.test(script));
console.log('PASS: '+printed.length+' documents, '+localLinks+' local links and targets, '+webLinks+' external reference links checked for valid syntax. No embedded network dependencies.');
