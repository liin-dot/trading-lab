// End-to-end checks use fresh, isolated browser profiles and never read a learner's data.
const {chromium}=require(process.argv[2]||'playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const file=pathToFileURL(path.resolve(process.env.LAB_FILE||path.join(__dirname,'..','index.html'))).href;
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
  try{
    const errors=[],outbound=[];
    const context=await browser.newContext({offline:true,viewport:{width:1366,height:960},acceptDownloads:true});
    context.on('request',r=>{if(/^https?:/.test(r.url()))outbound.push(r.url())});
    const p=await context.newPage();
    p.on('pageerror',e=>{errors.push(String(e));console.error(e)});
    p.on('dialog',d=>d.accept());
    p.setDefaultTimeout(5500);
    const el=sel=>p.locator(sel);
    const btn=(cmd,v)=>el('[data-cmd="'+cmd+'"]'+(v!=null?'[data-x="'+v+'"]':'')+':visible').first();
    const click=async(cmd,x)=>{
      if(cmd==='nav'&&!['home','start','library','study'].includes(x)){
        await p.locator('#nav [data-cmd=primer-menu]').click();
        return p.locator('#course-menu [data-cmd=nav][data-x="'+x+'"]').click();
      }
      return btn(cmd,x).click();
    };
    const get=sel=>el(sel).innerText();
    const nav=async n=>{await p.goto(file+'#start/'+n);await el('[data-first-note]').waitFor({state:'attached'});assert.equal(await p.evaluate(()=>s.start.at),n-1)};
    const shot=async(name,fullPage=false)=>{if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],name+'.png'),fullPage})};
    const size=async(width,height=852)=>p.setViewportSize({width,height});
    const result=async cmd=>{
      const [dl]=await Promise.all([p.waitForEvent('download'),click(cmd)]);
      return fs.readFileSync(await dl.path(),'utf8');
    };
    const load=async obj=>{
      await click('files');
      await el('#file').setInputFiles({name:'progress.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
      await el('#files').waitFor({state:'hidden'});
    };
    const fill=async n=>el('#work-'+n).fill('0');
    const input=async values=>{
      for(const [n,v] of values.entries()){
        const field=el('#work-'+n);
        if(await field.evaluate(e=>e.tagName==='SELECT'))await field.selectOption({label:v});
        else await field.fill(String(v));
      }
    };
    await p.goto(file);assert.match(p.url(),/#home$/);await click('nav','start');
    assert.match(p.url(),/#start\/1$/);assert.equal(await el('.start-link').count(),20);
    assert.equal(await get('main h1'),'突破已经发生，为什么还不能断言会涨？');
    const archive=()=>el('.history-figure').evaluate(e=>JSON.parse(e.dataset.archive));
    const rows=async()=> (await archive()).rows;
    const official=await rows();
    assert.equal(official.length,25);
    assert.equal(Math.max(...official.slice(0,-1).map(r=>r[1])),68686.8);
    assert.equal(official.at(-1)[3],68710.41);
    assert.match(await get('.hc-summary'),/23.61 USDT.*0.034%/s);
    assert.doesNotMatch(await get('main'),/66,773|68,549/);
    await shot('beginner-home');
    await click('hist-back');
    assert.equal(await el('[data-history-picker]').inputValue(),'23');
    await click('hist-next');
    assert.match(await get('.hc-info'),/68,710.41/);
    await click('basic-example',1);
    assert.equal((await archive()).step,60000);
    assert.equal((await rows()).at(-1)[3],68549.95);
    assert.match(await get('.what-changed'),/离整点还有 55 分钟/);
    assert.doesNotMatch(await get('main'),/66,773/);
    await click('basic-example',2);
    assert.deepEqual((await rows()).slice(0,-1),official);
    assert.match(await get('.what-changed'),/66,773.05/);
    await click('basic-answer',0);assert.match(await get('.mini-feedback'),/参照组/);
    await click('basic-answer',1);assert.match(await get('.start-progress'),/1 \/ 20/);
    assert.match(await get('.starter-check'),/首次选择 A.*当前选择 B/);
    await el('.grading-guide summary').click();
    assert.match(await get('.grading-guide'),/4|四/);
    const note='记录收盘超出旧高的距离。<仅作测试> & “草稿”';
    await el('[data-first-note]').fill(note);
    await p.reload();
    assert.equal(await el('[data-first-note]').inputValue(),note);
    assert.equal(await btn('basic-answer',1).getAttribute('aria-pressed'),'true');
    assert.equal(await btn('basic-example',2).getAttribute('aria-pressed'),'true');
    assert.equal(await el('#warning').isVisible(),false);
    await click('basic-open',1);
    await click('basic-example',1);
    assert.match(await get('.hc-summary'),/1\.20/);
    assert.match(await get('.ledger tbody tr:last-child'),/3,400\.00/);
    await click('basic-example',2);assert.match(await get('.hc-summary'),/1,360\.40 USDT/);
    await click('basic-open',2);
    await el('.start-lesson .screen-launch').click();
    assert.match(p.url(),/#screen$/);
    assert.equal(await el('.quotes-table tbody tr').count(),1);
    assert.match(await get('.quote-top'),/2,000/);assert.match(await get('.quote-bottom'),/1,000 USDT/);
    await click('screen-time',1);assert.match(await get('.quote-top'),/\+2%/);
    await click('screen-time',2);assert.match(await get('.quote-top'),/-1%/);
    await shot('tape-demo');
    await p.reload();assert.equal(await el('.quotes-table tbody tr').count(),3);
    assert.equal(await p.evaluate(()=>s.start.at),2);
    await click('screen-time',3);
    assert.match(await get('.quote-candle'),/现/);assert.doesNotMatch(await get('.quote-candle'),/收/);
    assert.equal(await el('#screen-data .first-point').count(),0);
    await el('.screen-next .primary').click();
    assert.match(await get('.quote-candle'),/收/);assert.match(await get('.quote-top'),/\+1%/);
    assert.match(await get('.quote-bottom'),/4,025 USDT/);assert.match(await get('#screen-data .first-point'),/8 USDT/);
    await click('nav','start');assert.match(p.url(),/#start\/3$/);
    await el('.start-lesson .screen-launch').click();await click('screen-work');
    assert.match(p.url(),/#start\/4$/);assert.equal(await p.evaluate(()=>document.activeElement.id),'work-0');
    await click('basic-open',5);
    for(const [index,expected] of ['67,506.28','67,576.02','68,360.96','68,710.41'].entries()){
      await click('basic-example',index);
      const label=await get('.candle-annotation');
      assert(label.includes(expected),label);
      assert(label.includes(index===3?'收':'现'));
      assert.equal((await rows()).length,(index+1)*15);
    }
    await shot('candle-building');
    await click('basic-open',6);
    const original=await get('.candle-annotation');
    await click('basic-example',1);assert.equal(await get('.candle-annotation'),original);
    assert.equal((await rows()).length,60);
    await p.goBack();assert.match(p.url(),/#start\/6$/);
    await p.goForward();assert.match(p.url(),/#start\/7$/);
    await click('basic-open',7);
    assert.equal((await rows()).length,3);assert.match(await get('.hc-summary'),/暂时最新/);
    await click('basic-example',1);
    assert.equal((await rows()).length,4);
    const parts=await rows();
    await click('basic-example',2);
    assert.equal((await rows()).length,6);assert.equal((await archive()).step,14400000);
    assert.deepEqual((await rows()).at(-1).slice(0,4),[parts[0][0],Math.max(...parts.map(r=>r[1])),Math.min(...parts.map(r=>r[2])),parts[3][3]]);
    await click('basic-open',18);
    const prior=await rows();
    assert.equal(prior.length,10);assert.equal(await el('.starter-check').count(),0);
    assert.equal(await el('[data-cmd="basic-reveal"]').count(),0);
    assert.doesNotMatch(await get('main'),/3,423.27|3,462.20/);
    await click('basic-predict',0);await click('basic-reveal');await p.reload();
    assert.deepEqual((await rows()).slice(0,-1),prior);
    assert.equal(await el('.starter-check').count(),0);
    assert.match(await get('.blind-actions'),/3,423.27/);assert.doesNotMatch(await get('main'),/3,462.20/);
    await click('basic-reveal');assert.equal((await rows()).length,12);
    assert.match(await get('.blind-actions'),/第二个小时首次严格收过上界/);
    await click('basic-answer',0);
    await click('basic-again');assert.equal((await rows()).length,10);
    await click('basic-predict',2);await click('basic-reveal');assert.match(await get('.blind-actions'),/第一小时就已满足/);
    await click('basic-reveal');assert.deepEqual(await p.evaluate(()=>s.start.blind.runs),[0]);
    console.log('PASS: real data at 3 cutoffs, book updates, notes, chart formation, aggregation and private replay.');
    await size(390);await click('basic-menu');
    assert.equal(await el('#start-side').isVisible(),true);
    await click('basic-open',3);assert.equal(await el('#start-side').isVisible(),false);
    await fill(0);await click('work-check');
    assert.equal(await el('.field-hint.error').count(),3);
    assert.equal(await el('.activity-result').count(),0);
    await input(['1,001',1009,8]);await click('work-check');
    assert.match(await get('.activity-result'),/8 USDT/);
    await el('#work-2').fill('10');assert.equal(await el('.activity-result').count(),0);
    assert.match(await get('.activity>.spread small'),/0 \/ 2/);
    await el('#work-2').fill('8');await click('work-check');
    await click('work-pick','cash-b');await input([501,500,'−1']);await click('work-check');
    assert.match(await get('.activity>.spread small'),/2 \/ 2/);
    await p.reload();assert.equal(await el('#work-2').inputValue(),'−1');
    await shot('beginner-cash');
    for(const [lesson,tasks] of [
      [8,[['build-a',[20,25,16,23,3]],['build-b',[24,29,17,19,5]]]],
      [12,[['edge-a',[3,3,'还不符合']],['edge-b',[2,2,'符合']]]],
      [16,[['cost-a',[22,11,6,'超出']],['cost-b',[50,12.5,6,'没超出']]]]
    ]){
      await nav(lesson);
      for(const [id,values] of tasks){
        await click('work-pick',id);await input(values);await click('work-check');
        assert.equal(await el('.field-hint.error').count(),0);
        assert.match(await get('.activity-result'),/计算核对通过/);
      }
      assert.match(await get('.activity>.spread small'),/2 \/ 2/);
    }
    await nav(20);
    const scenarios=[['observe-a',[15,10],0,1],['observe-b',[23,17],2,4],['observe-c',[12,7],0,3],['observe-d',[35,28],1,4]];
    for(const [id,values,first,last] of scenarios){
      await click('work-pick',id);await input(values);await click('work-check');
      assert.equal(await el('.decision').count(),0);
      await click('work-show');
      assert.equal(await el('.decision .unknown').count(),1);
      assert.equal(await el('[data-cmd="work-show"]').count(),0);
      if(id==='observe-a'){
        assert(!await el('#work-0').isEditable());await click('work-decide',1);await p.reload();
        assert.equal(await el('.decision .unknown').count(),1);
        assert.equal(await el('[data-cmd="work-show"]').count(),0);
        assert.match(await get('.decision .error'),/相等/);
        assert.equal(await el('#warning').isVisible(),false);
        assert.doesNotMatch(await get('.decision'),/第二根收 16|第 2 根收 16/);
      }
      await click('work-decide',first);await click('work-show');
      assert.equal(await el('.decision .unknown').count(),0);
      await click('work-decide',last);assert.match(await get('.decision'),/观察完成/);
    }
    assert.match(await get('.activity>.spread small'),/4 \/ 4/);await shot('beginner-replay-end');
    assert.deepEqual(await p.evaluate(()=>s.start.work['observe-a'].calls),[{first:1,latest:0},{first:1,latest:1}]);
    await click('files');const backup=JSON.parse(await result('backup'));const report=await result('report');await click('close');
    assert(report.includes('订正')||report.includes('后选“继续等”'));assert(report.includes(note));
    assert(report.includes('章末练习 12 / 12 题'));
    assert.equal(Object.keys(backup.start.work).length,12);
    const bad=structuredClone(backup);bad.start.answers.ohlc=9;
    await load(bad);assert.match(await get('#toast'),/无法读取/);
    assert.deepEqual(await p.evaluate(()=>s.start.work),backup.start.work);
    const legacy=structuredClone(backup);delete legacy.start;legacy.view='course';legacy.week=2;legacy.tab=0;legacy.notes[6]='保留旧版笔记';
    await load(legacy);assert.match(await get('.reading>h2'),/长下影/);
    assert.equal(await el('[data-bind="notes"]').inputValue(),'保留旧版笔记');
    await load(backup);assert.equal(await p.evaluate(()=>s.start.at),19);
    assert.match(await get('.activity>.spread small'),/4 \/ 4/);
    await click('basic-path','tools');assert.equal(await el('#guide[open]').count(),1);
    await click('close');
    console.log('PASS: all 12 applied tasks, answer corrections, progressive reveal, report, backup, import and return to the library.');
    await size(1366,960);await p.goto(file+'#course/3/1');
    await el('.first-read').waitFor();
    await shot('beginner-wick');
    await el('.first-read .peek-open').click();
    assert.match(await get('#peek-view'),/上影长度取最高价减实体上端/);await click('peek-change',2);
    await shot('beginner-popup');await p.keyboard.press('Escape');
    assert.match(p.url(),/#course\/3\/1/);
    await click('compare',1);assert.match(await get('#example-lab'),/没有接触/);await shot('position-compare');
    await click('quiz',0);assert.equal(await btn('compare',1).getAttribute('aria-pressed'),'true');
    await el('.term-link').filter({hasText:'下影'}).first().click();assert.match(await get('#word-results .definition:first-child'),/下影/);
    assert.equal(await el('#word-find').inputValue(),'影线');
    await el('#word-results [data-cmd=peek]').first().click();await click('words-back');
    assert.equal(await el('#word-find').inputValue(),'影线');
    for(const [q,expect] of [['K线是什么？','K 线'],['EMA','指数移动'],['btc/usdt','交易对'],['1r','计划风险'],['新词xyz','没有找到']]){
      await el('#word-find').fill(q);assert((await get('#word-view')).includes(expect),q);
    }
    await el('#word-find').fill('EMA');await click('lookup-topic','ema');
    assert.match(p.url(),/#topic\/ema/);assert.equal(await el('#dictionary').isVisible(),false);
    await el('[data-bind=notes]').fill('均线不能先看到明天。');
    await el('#param-0').evaluate(t=>{t.value='9';t.dispatchEvent(new Event('input',{bubbles:true}))});
    const before=await p.evaluate(()=>JSON.stringify(s));
    await el('.plain-dictionary').click();await shot('beginner-terms');
    await el('#word-find').fill('均线');await el('#word-results [data-cmd=peek]').first().click();
    await click('peek-change',1);await el('#dictionary [data-cmd=close]').click();
    assert.equal(await p.evaluate(()=>JSON.stringify(s)),before);
    assert.equal(await el('#param-0').inputValue(),'9');
    await click('nav','chart');await el('.how-to-read summary').click();
    await el('#bar').fill('0');assert.match(await get('#plain-bar'),/第 1 根.*1 小时/);
    await el('#bar').fill('8');assert.match(await get('#plain-bar'),/第 9 根/);
    await shot('beginner-chart');
    await click('period',4);await el('.how-to-read summary').click();assert.match(await get('#plain-bar'),/4 小时/);
    await click('nav','library');await el('#find').fill('K 线是什么？');await el('.found-basic button').first().click();
    assert.match(p.url(),/#start\/6/);
    await el('.plain-dictionary').click();await el('#word-find').fill('MA3');await el('#word-results [data-cmd=peek]').first().click();
    await click('peek-open',12);assert.match(p.url(),/#start\/13/);
    console.log('PASS: in-place definitions and chart readout, isolated demos, graph controls, context saved on close, direct library lookup.');
    // All comparisons, reference panels, and exercise layouts at narrow and wide widths.
    for(const width of [320,360,390,540,590,591,768,800,801,935,936,1024,1210,1211,1366]){
      await size(width,width===590?390:840);
      const errorsAtWidth=await p.evaluate(full=>{
        const failures=[];
        const check=label=>{
          if(document.documentElement.scrollWidth>innerWidth+1)failures.push([label,'page overflow',document.documentElement.scrollWidth-innerWidth]);
          for(const item of document.querySelectorAll('.activity,.first-demo,#dictionary[open],#dictionary[open] #peek-view,#dictionary[open] #word-view')){
            if(item.offsetWidth&&item.scrollWidth>item.clientWidth+2)failures.push([label,item.className||item.id,'overflow',item.scrollWidth-item.clientWidth]);
          }
          if(/undefined|Infinity|NaN/.test(byId('main').innerText))failures.push([label,'invalid output']);
        };
        page='screen';s.start.clock=4;render();check('tape');
        for(const [i,b] of basics.entries()){
          if(!full&&![0,3,5,7,11,15,18,19].includes(i))continue;
          s.start.at=i;page='start';render();check(b.id);
          if(full&&b.id!=='replay'){
            for(const [j] of b.states.entries()){
              basicAction('basic-example',j,String(j));check(b.id+'-'+j);
            }
          }
          if(full){
            openDictionary();check(b.id+'-terms');
            enterPeek(i);check(b.id+'-preview');byId('dictionary').close();
            for(const x of [0,1,2]){
              basicAction('basic-answer',x,String(x));check(b.id+'-answer-'+x);
            }
            if(i%4===3)for(const a of chapterWork(b.chapter)){
              workAction('work-pick',a.id);check(a.id);
            }
          }
        }
        if(full){
          for(const [id,experiment] of Object.entries(stepExamples)){
            page='study';s.library.current=id;render();
            for(const [j] of experiment.choices.entries()){
              compareChoice(j);check(id+'-'+j);
            }
          }
        }
        return failures;
      },[320,390,1366].includes(width));
      assert.deepEqual(errorsAtWidth,[],'Width '+width+' '+JSON.stringify(errorsAtWidth.slice(0,5)));
      if([320,390].includes(width)){
        await p.evaluate(()=>{s.start.examples.purpose=0;firstLesson(0)});await shot('beginner-'+width,true);
      }
    }
    await nav(1);
    await el('.start-lesson .workshop-launch').click();assert.match(p.url(),/#workshop\/1$/);
    assert.equal(await el('.workshop-layout aside .start-link').count(),5);
    const change=(field,choice)=>el('[data-cmd=lesson-setting][data-x="'+field+'"][data-choice="'+choice+'"]').click();
    await change('rule',2);
    await el('[data-workshop-note]').fill('只接受相对量达两倍，保留初判。');
    await click('lesson-cite');assert.match(await el('[data-workshop-note]').inputValue(),/2 倍量/);
    await click('lesson-step',1);
    assert.match(await get('.calculation-note'),/没有满足/);
    assert.doesNotMatch(await get('main'),/68,194|66,773/);
    await click('lesson-step',4);
    assert.equal(await el('.workshop-paper .ledger').count(),0);
    await click('lesson-reset');assert.match(await get('.workshop-paper .ledger'),/-6\.0216.*-7\.1205.*-22\.8013/s);
    await shot('workshop-ledger');
    await click('lesson-step',1);await change('cash',2);
    assert.match(await get('.calculation-note'),/最小步长/);
    await change('cash',0);await change('fee',1);await change('budget',1);
    await p.reload();assert.match(await get('.ledger'),/0\.007 BTC/);
    await change('fee',0);await change('budget',0);assert.match(await get('.ledger'),/0\.011 BTC/);
    await shot('workshop-budget');
    await click('lesson-step',2);assert.equal((await rows()).length,12);
    assert.equal((await rows()).at(-1)[3],66773.05);
    assert.doesNotMatch(await get('.workshop-paper'),/68,194\.43/);
    await click('lesson-step',3);assert.equal((await rows()).length,5);
    assert.equal((await rows())[0][2],68194.43);
    await p.goBack();assert.match(p.url(),/#workshop\/3$/);
    await p.goForward();assert.match(p.url(),/#workshop\/4$/);
    await el('[data-workshop-note]').fill('15:00 这一分钟先见保护线。');
    await click('files');const caseBackup=JSON.parse(await result('backup')),caseNotes=await result('report');await click('close');
    assert.match(caseNotes,/只接受相对量达两倍.*15:00 这一分钟/s);
    await click('nav','library');await load(caseBackup);assert.match(p.url(),/#workshop\/4$/);
    assert.equal(await el('[data-workshop-note]').inputValue(),'15:00 这一分钟先见保护线。');
    await size(390);await shot('workshop-minutes');
    for(const width of [320,360,390,600,768,800,801,935,1024,1366]){
      await size(width);
      const errors=await p.evaluate(()=>{
        const errors=[];
        for(let i=0;i<5;i++){
          s.workshop.step=i;render();
          const diff=document.documentElement.scrollWidth-innerWidth;
          const list=document.querySelector('.workshop-layout aside');
          if(diff>1||list.scrollWidth>list.clientWidth+1||/NaN|undefined|Infinity/.test(byId('main').innerText))errors.push([i,diff,list.scrollWidth-list.clientWidth]);
        }
        return errors;
      });
      assert.deepEqual(errors,[],'Workshop at '+width+': '+JSON.stringify(errors));
    }
    console.log('PASS: capstone rules, optional non-participation, cash limits, both time scales, per-step notes and receipts.');
    assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
    console.log('PASS: 20 entry lessons, all 70 new comparison states, 15 responsive widths, offline with zero outbound requests.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
