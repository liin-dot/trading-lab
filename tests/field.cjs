// Exercise the actual offline reader. No credentials, browser profile or personal progress is used.
const {chromium}=require(process.argv[2]||'playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const file=pathToFileURL(path.resolve(process.env.LAB_FILE||path.join(__dirname,'..','index.html'))).href;
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
  try{
    const errors=[],requests=[];
    const context=await browser.newContext({offline:true,viewport:{width:1366,height:970},acceptDownloads:true});
    context.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
    const p=await context.newPage();
    let accept=true;
    p.on('dialog',d=>accept?d.accept():d.dismiss());
    p.on('pageerror',e=>{errors.push(String(e));console.error(e)});
    p.setDefaultTimeout(5000);
    const el=sel=>p.locator(sel),txt=sel=>el(sel).innerText();
    const button=(cmd,x)=>el('[data-cmd="'+cmd+'"]'+(x!=null?'[data-x="'+x+'"]':'')+':visible').first();
    const hit=async(cmd,x)=>{
      if(cmd==='nav'&&!['home','start','library','study'].includes(x)){
        await p.locator('#nav [data-cmd=primer-menu]').click();
        return p.locator('#course-menu [data-cmd=nav][data-x="'+x+'"]').click();
      }
      return button(cmd,x).click();
    };
    const fill=(key,value)=>el('[data-case-field="'+key+'"]').fill(value);
    const choose=(key,i)=>el('[data-case-field="'+key+'"][value="'+i+'"]').check();
    const shot=async(name)=>{if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],name+'.png')})};
    const home=async hash=>{await p.goto(file+'#'+hash);await p.waitForFunction(h=>location.hash==='#'+h&&viewHash()===location.hash,hash)};
    const copyFile=async cmd=>{
      const [d]=await Promise.all([p.waitForEvent('download'),hit(cmd)]);
      return {name:d.suggestedFilename(),text:fs.readFileSync(await d.path(),'utf8')};
    };
    const load=async b=>{
      await hit('files');
      await el('#file').setInputFiles({name:'notebook.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(b))});
      await el('#files').waitFor({state:'hidden'});
    };
    const sizes=width=>p.setViewportSize({width,height:width<600?800:970});
    const fits=async()=>assert.deepEqual(await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,
      document.querySelectorAll('main [aria-label*="undefined"]').length]),[0,0]);
    const grade=async()=>p.evaluate(()=>fieldProgress());
    const readRows=()=>el('.history-board .history-figure').first().evaluate(e=>JSON.parse(e.dataset.archive).rows);
    const inspect=async(n)=>{
      assert.equal(await el('.field-resolution').count(),n===4?1:0);
      assert.equal(await el('.review-audit').count(),n===4?1:0);
      assert.equal(await el('#forward-hours tbody tr').count(),n);
      assert.equal(await el('[data-cmd=field-next]').count(),n===4?0:1);
      assert.equal(await el('[data-case-field=argument]').count(),0);
      assert.match(await txt('.field-meta'),new RegExp(n+' / 4'));
      assert.equal((await readRows()).length,25+n);
    };
    await home('course/3/1');
    await el('[data-bind=notes]').fill('原课程停在长下影');
    await hit('field-open','price');
    assert.match(p.url(),/#field\/price\/1$/);
    assert.equal(await el('.field-index .start-link').count(),12);
    assert.equal(await el('.history-table tbody tr').count(),25);
    assert.equal(await el('.field-resolution,.calculation-note,[data-cmd=field-next]').count(),0);
    const prior=await readRows();
    assert.equal(prior.at(-1)[1],42853.84);
    await fits();await shot('field-question');
    await hit('field-lock');assert.match(await txt('#toast'),/有效数值/);
    await fill('value','10,20.4');await hit('field-lock');
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.caseField),'value');
    const lower=prior.at(-1),length=(Math.min(lower[0],lower[3])-lower[2]);
    await fill('value',length.toFixed(2));await hit('field-lock');
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.caseField),'group');
    const correct=await p.evaluate(()=>caseObservation('price',0).group);
    await choose('group',1-correct);await choose('call',2);
    const why='上方原高 42,853.84。<自写> & 不知道订单簿。';
    await fill('argument',why);await p.reload();
    assert.equal(await el('[data-case-field=argument]').inputValue(),why);
    assert.equal(await el('[name=field-call]:checked').inputValue(),'2');
    await hit('field-lock');assert.equal(await p.evaluate(()=>document.activeElement.dataset.caseField),'alternative');
    await fill('alternative','若收过原高，则重新评价。');
    await hit('field-lock');
    await inspect(0);assert.deepEqual(await readRows(),prior);
    assert.equal(await el('.frozen .error').count(),2);
    assert.match(await txt('.revision-box'),/下影的实际长度/);
    await hit('field-revise');assert.match(await txt('#revision-status'),/订正值/);
    const corrected=(100*length/(lower[1]-lower[2])).toFixed(3);
    await fill('revalue',corrected);await choose('regroup',correct);await hit('field-revise');await p.reload();
    assert.match(await txt('#revision-status'),/数值与分组均相符/);
    assert.equal(await el('[data-case-field=revalue]').inputValue(),corrected);
    await shot('field-diagnosis');
    const versions=await p.evaluate(()=>s.field.records['price-0']);
    assert.equal(versions.value,length.toFixed(2));assert.equal(versions.revision.value,corrected);
    assert.notEqual(versions.group,versions.revision.group);
    assert.match(await txt('.frozen'),/<自写> &/);assert.equal(await el('.frozen > :not(b)').count(),0);
    assert.doesNotMatch(await txt('main'),/42,789\.36|四小时检验通过/);
    for(let n=1;n<=4;n++){
      const before=await readRows();
      await hit('field-next');if(n===2)await p.reload();await inspect(n);
      assert.deepEqual((await readRows()).slice(0,-1),before);
      if(n<4){
        assert.doesNotMatch(await txt('main'),/四小时检验通过/);
        assert.equal(await el('[data-case-field=pause]').inputValue(),'');
        await fill('pause','中途判断 '+n+' <该小时>');
        if(n===2){
          await p.reload();assert.equal(await el('[data-case-field=pause]').inputValue(),'中途判断 2 <该小时>');
          await shot('field-note');
        }
      }
      if(n>1){
        await el('.pause-history summary').click();
        assert.equal(await el('.pause-history .frozen').count(),n-1);
        assert((await txt('.pause-history')).includes('中途判断 '+(n-1)+' <该小时>'));
      }
    }
    assert.match(await txt('.field-resolution'),/四小时检验通过/);
    await el('.marked-paper summary').click();
    assert.match(await txt('.marked-paper'),/125\.92.*教练批注.*实体下端.*98\.45/s);
    assert.deepEqual(await grade(),{locked:1,assessed:0});
    await fill('review','重算实体下端及比例，另保留原时间。');
    for(const i of [0,1,2])await el('[data-case-check="'+i+'"]').check();
    assert.deepEqual(await grade(),{locked:1,assessed:1});
    await p.reload();assert.match(await txt('#self-status'),/已记录/);
    await el('.field-resolution').scrollIntoViewIfNeeded();await shot('field-review');
    await hit('field-variant',1);
    assert.match(p.url(),/#field\/price\/2$/);
    const prices=await readRows(),[o,h,l,c]=prices.at(-1);
    const ratio=100*(Math.min(o,c)-l)/(h-l);
    await fill('value',ratio.toFixed(3)+'%');await choose('group',ratio>=60?0:1);
    await choose('call',1);await fill('argument','按开收较低的价格计算下影。');await fill('alternative','若收过原高，改判。');
    await hit('field-lock');
    assert.equal(await el('.frozen .pass').count(),2);
    await p.goBack();assert.match(p.url(),/#field\/price\/1$/);await inspect(4);
    await p.goForward();await inspect(0);assert.match(p.url(),/#field\/price\/2$/);
    await hit('field-pick','markets');assert.equal(await el('.history-board').count(),2);
    await fill('argument','跨品种草稿要保留');
    accept=false;await hit('field-read');
    assert.equal(await el('.review-audit').count(),0);accept=true;
    await hit('field-read');await inspect(4);
    assert.deepEqual(await grade(),{locked:2,assessed:1});
    assert.match(await txt('#record-body'),/未计入独立研判/);
    assert.equal(await el('.history-board .history-table tbody tr').count(),58);
    await hit('field-compare','markets');
    await hit('field-symbol','ETH');await hit('field-horizon',12);await hit('field-thin');
    assert.match(await txt('main h1'),/ETH 上涨之后，BTC/);
    assert.match(await txt('#study-body>.ledger .ledger-title'),/BTC\/USDT.*12 小时/);
    const memo='ETH 为条件，BTC 为核对对象。保留两组分母。';
    await el('[data-field-note]').fill(memo);
    await p.reload();assert.equal(await el('[data-field-note]').inputValue(),memo);
    assert.equal(await button('field-thin').getAttribute('aria-pressed'),'true');
    assert.equal(await button('field-horizon',12).getAttribute('aria-pressed'),'true');
    const csv=await copyFile('field-export');assert.match(csv.name,/markets-ETH-12H-.+\.csv$/);
    assert.equal(csv.text.charCodeAt(0),0xfeff);
    const [head,...events]=csv.text.trim().split('\r\n').map(l=>l.slice(1,-1).split('","'));
    assert.equal(head.length,23);assert.equal(head[6],'观察时刻UTC');
    const counts=[...await el('.rate-line .spread span').allTextContents()].map(t=>t.replaceAll(',','').match(/(\d+) \/ (\d+)/).slice(1).map(Number));
    const groups=await el('.rate-line .spread strong').allTextContents();
    assert.equal(events.length,counts[0][1]+counts[1][1]);
    let time=-Infinity,season='';
    const actual=[[0,0],[0,0]];
    for(const row of events){
      assert.equal(row.length,head.length);assert.deepEqual(row.slice(0,4),['markets','ETH','BTC','24']);
      const start=Date.parse(row[6].replace(' ','T')+'Z'),end=Date.parse(row[7].replace(' ','T')+'Z');
      assert.equal(end-start,12*3600000);assert(start>time);
      if(row[4]===season)assert(start>=time+24*3600000);
      time=start;season=row[4];
      const bucket=groups.indexOf(row[9]);assert(bucket>=0);
      assert.equal(+row[20],Number(+row[21]>+row[14]));
      actual[bucket][0]+=+row[20];actual[bucket][1]++;
    }
    assert.deepEqual(actual,counts);
    await hit('nav','course');assert.match(p.url(),/#course\/3\/1$/);
    assert.equal(await el('[data-bind=notes]').inputValue(),'原课程停在长下影');
    await hit('nav','field');assert.match(p.url(),/#sample\/markets$/);
    await hit('files');const backup=JSON.parse((await copyFile('backup')).text);
    const report=(await copyFile('report')).text;await hit('close');
    for(const item of [why,memo,'中途判断 3 <该小时>','复核提示','订正后数值与分组均相符','跨品种草稿要保留','重算实体下端','提交 2 / 24，完成书面复核 1 / 24'])assert(report.includes(item),item);
    assert.doesNotMatch(report,/后续最高成交到 68,100/);
    const invalid=structuredClone(backup);invalid.field.records['price-1'].shown=5;
    await load(invalid);assert.match(await txt('#toast'),/无法读取/);
    assert.deepEqual(await p.evaluate(()=>s.field),backup.field);
    const earlier=structuredClone(backup);delete earlier.field;earlier.view='start';
    delete earlier.start.edition;delete earlier.start.firstAnswers;
    Object.assign(earlier.start,{at:0,notes:{purpose:'保留上一版 <笔记>'},answers:{purpose:1},examples:{purpose:2},waiting:true,blind:{choice:2,shown:1,runs:[0]}});
    await load(earlier);
    assert.match(await txt('.start-progress'),/0 \/ 20/);
    assert.equal(await el('[data-first-note]').inputValue(),'');
    await el('summary').filter({hasText:'上一版的自测与笔记'}).click();
    assert.match(await txt('.frozen'),/原题已通过.*\n.*上一版 <笔记>/);
    await fillLegacyTest();
    async function fillLegacyTest(){
      await el('[data-first-note]').fill('这是新题的推演');await hit('basic-answer',0);await p.reload();
      const sep=await p.evaluate(()=>[s.start.legacy.notes.purpose,s.start.notes.purpose,s.start.firstAnswers.purpose,s.start.legacy.answers.purpose]);
      assert.deepEqual(sep,['保留上一版 <笔记>','这是新题的推演',0,1]);
      await home('start/19');assert.equal(await el('.history-table tbody tr').count(),10);
      await hit('files');const saved=(await copyFile('report')).text;await hit('close');
      for(const item of ['这是新题的推演','保留上一版 <笔记>','旧版回放','刚好等于 13'])assert(saved.includes(item));
    }
    await load(backup);assert.deepEqual(await p.evaluate(()=>s.field),backup.field);
    console.log('PASS: field drafts, separate calculation/assignment marks, 4 cutoffs, reading alone, 2 assets, CSV totals, exports, invalid records and edition migration.');
    await home('seminar/volume');
    assert.equal(await button('field-symbol','BTC').getAttribute('aria-pressed'),'true');
    assert.match(await txt('.layer-result'),/\+12\.07 个百分点.*\+0\.69 个百分点/s);
    await el('.layer-arithmetic summary').click();
    assert.match(await txt('.layer-arithmetic'),/140 \/ 371.*24 \/ 55/s);
    await hit('field-cite');
    const firstCitation=await el('[data-field-note]').inputValue();
    assert(firstCitation.includes('12.07')&&firstCitation.includes('0.69')&&firstCitation.includes('147 / 205'));
    await hit('field-symbol','ETH');assert.match(await txt('.layer-result'),/\+5\.04 个百分点/);
    await hit('field-horizon',1);await hit('field-thin');await hit('field-cite');
    const twoCitations=await el('[data-field-note]').inputValue();
    assert(twoCitations.startsWith(firstCitation)&&twoCitations.includes('ETH/USDT')&&twoCitations.includes('16.33'));
    const dataFile=await copyFile('field-export');
    assert.match(dataFile.name,/分层研讨-volume-ETH-1H/);
    assert.equal(dataFile.text.trim().split('\r\n').length,150);
    assert.equal(dataFile.text.trim().split('\r\n')[1].split('","').length,33);
    await p.reload();assert.equal(await el('[data-field-note]').inputValue(),twoCitations);
    await hit('field-compare','volume');assert.match(p.url(),/#sample\/volume$/);
    assert.equal(await button('field-symbol','ETH').getAttribute('aria-pressed'),'true');
    assert.equal(await button('field-thin').getAttribute('aria-pressed'),'true');
    await p.goBack();assert.match(p.url(),/#seminar\/volume$/);
    assert.equal(await button('field-horizon',1).getAttribute('aria-pressed'),'true');
    await home('seminar/markets');await hit('field-thin');
    assert.match(await txt('.layer-result'),/无法比较/);
    assert.equal(await el('.layer-arithmetic').count(),0);
    assert.match(await txt('.seminar'),/分母为零，不能/);
    await hit('field-pick','trend');assert.match(p.url(),/#sample\/trend$/);
    await home('start/7');await hit('field-seminar','price');assert.match(p.url(),/#seminar\/price$/);
    await fits();await hit('field-variant',0);assert.match(p.url(),/#field\/price\/1$/);await inspect(4);
    await p.goBack();assert.match(p.url(),/#seminar\/price$/);
    await hit('files');const essay=JSON.parse((await copyFile('backup')).text);await hit('close');
    await hit('nav','library');await load(essay);assert.match(p.url(),/#seminar\/price$/);
    assert.equal(await el('.seminar').count(),1);
    console.log('PASS: 3 seminar lessons, layered evidence, cited settings, sparse sample, 33-column export, back/forward and backup restore.');
    await home('sample/volume');await hit('field-symbol','ETH');await hit('field-horizon',4);
    if(await button('field-thin').getAttribute('aria-pressed')==='true')await hit('field-thin');
    assert.match(await txt('.rate-plot'),/126 \/ 188.*115 \/ 207/s);
    await shot('field-comparison');
    await el('.same-starts summary').click();
    assert.equal(await el('.same-starts tbody tr').count(),3);
    assert.match(await txt('.same-starts'),/395 个时点中保留 391 个/);
    const fixedFile=await copyFile('field-paired');
    assert.equal(fixedFile.text.trim().split('\r\n').length,392);
    await el('.same-starts summary').click();await p.evaluate(()=>scrollTo(0,0));
    await sizes(390);await fits();await shot('field-comparison-mobile');
    await el('[data-field-topic]').selectOption('volatility');assert.match(p.url(),/#sample\/volatility$/);
    await hit('field-variant',1);assert.match(p.url(),/#field\/volatility\/2$/);
    await fits();await shot('field-case-mobile');
    for(const w of [320,360,390,540,600,768,800,801,936,970,971,1024,1150,1151,1366]){
      await sizes(w);
      const failures=await p.evaluate(full=>{
        const bad=[],before=s.field;
        const check=name=>{
          const main=byId('main'),badText=/undefined|NaN|Infinity/.test(main.innerText);
          const extra=document.documentElement.scrollWidth-innerWidth;
          if(extra>1||badText)bad.push([name,extra,badText]);
          for(const e of main.querySelectorAll('.history-figure,.study-nav,.field-layout,.sample-result,.study-note,.field-paper,.field-choice,.case-amount,.hc-info,.hc-frame,.seminar,.layer-row,.layer-graphic,.layer-bar,.study-grid')){
            if(e.offsetWidth&&e.scrollWidth-e.clientWidth>2)bad.push([name,e.className,e.scrollWidth-e.clientWidth]);
          }
        };
        try{
          s.field=emptyField();
          for(const id of caseKeys){
            if(!full&&!['markets','volatility','risk','volume'].includes(id))continue;
            s.field.theme=id;s.field.symbol=studyCases[id][0];s.field.mode='field';
            for(const variant of full?[0,1]:[0]){
              s.field.variant=variant;s.field.records={};byId('main').innerHTML=fieldPage();
              check(id+'-start');const tag=document.querySelector('.calculation-aid');tag.open=true;check(id+'-raw');
              const rec=s.field.records[fieldKey()]={...emptyFieldRecord(),at:'2026-01-01 10:00 UTC',argument:'x'.repeat(100),alternative:'检验',group:0,call:2,value:'-0.01'};
              for(const step of full?[0,1,2,3,4]:[4]){
                rec.shown=step;byId('main').innerHTML=fieldPage();if(step===4)document.querySelector('.marked-paper').open=true;check(id+'-'+step);
                const n=id==='volatility'?26:25;
                for(const fig of document.querySelectorAll('figure[data-archive]')){
                  if(JSON.parse(fig.dataset.archive).rows.length!==n+step||+fig.querySelector('input').max!==n+step-1)bad.push([id,'lookahead',step]);
                }
                if(Boolean(document.querySelector('.field-resolution'))!==(step===4)||Boolean(document.querySelector('.marked-paper'))!==(step===4))bad.push([id,'reveal order']);
              }
            }
            s.field.mode='sample';byId('main').innerHTML=fieldPage();check(id+' sample');document.querySelector('.same-starts').open=true;check(id+' fixed');
            if(hasSeminar(id)){
              s.field.mode='seminar';s.field.symbol='BTC';byId('main').innerHTML=fieldPage();check(id+' seminar');
              for(const t of document.querySelectorAll('.seminar details'))t.open=true;
              check(id+' formulas');
            }
          }
        }finally{s.field=before;byId('main').innerHTML=fieldPage()}
        return bad;
      },[320,390,1366].includes(w));
      assert.deepEqual(failures,[],w+' '+JSON.stringify(failures.slice(0,8)));
    }
    await sizes(1366);
    const sampleCheck=await p.evaluate(()=>{
      const before=s.field,bad=[];let total=0;
      try{
        s.field=emptyField();s.field.mode='sample';
        for(const [id,t] of Object.entries(studyThemes))for(const symbol of ['BTC','ETH'])for(const horizon of [1,4,12])for(const thin of [false,true]){
          Object.assign(s.field,{theme:id,symbol,horizon,thin});byId('main').innerHTML=fieldPage();
          const n=byId('main');
          if(n.querySelectorAll('.rate-line').length!==2||n.querySelectorAll('.study-grid tbody tr').length!==3||
            !n.querySelector('.compare-question').innerText.includes(t.question)||/undefined|NaN|Infinity/.test(n.innerText))bad.push([id,symbol,horizon,thin]);
          total++;
        }
      }finally{s.field=before;byId('main').innerHTML=fieldPage()}
      return {bad,total};
    });
    assert.deepEqual(sampleCheck,{bad:[],total:144});
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    console.log('PASS: 24 field cases, 144 comparisons, 15 responsive widths, no outbound requests.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
