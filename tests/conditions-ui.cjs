// Run file:// in a fresh offline browser context. Never use a learner's local profile.
const {chromium}=require(process.argv[2]||'playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=require('node:url').pathToFileURL(path.resolve(process.env.LAB_FILE||path.join(__dirname,'..','index.html'))).href;
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
  try{
    const context=await browser.newContext({offline:true,viewport:{width:1366,height:900},acceptDownloads:true});
    const p=await context.newPage(),outgoing=[],errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    context.on('request',req=>{if(/^https?:/.test(req.url()))outgoing.push(req.url())});
    p.on('dialog',d=>d.accept());p.setDefaultTimeout(5000);
    const el=sel=>p.locator(sel),get=sel=>el(sel).innerText();
    const cmd=(name,n)=>'[data-cmd="'+name+'"]'+(n==null?'':'[data-x="'+n+'"]');
    const btn=(name,n)=>el(cmd('cn-'+name,n)+':visible').first(),click=(name,n)=>btn(name,n).click();
    const input=name=>el('[data-cn="'+name+'"]');
    const nav=async i=>{await el('.cn-steps '+cmd('cn-open',i-1)).click();await here(i)};
    const here=async n=>{await p.waitForFunction(n=>location.hash==='#jianghe/conditions/'+n&&viewHash()===location.hash,n);assert.equal(await el('.cn-steps [aria-current]').getAttribute('data-x'),String(n-1))};
    const goto=async n=>{await p.goto(file+'#jianghe/conditions/'+n);await here(n)};
    const stored=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('studio.spot-reading.v1')));
    const c=async()=> (await stored()).jh.conditions;
    const series=async()=>JSON.parse(await el('.cn .history-figure').getAttribute('data-archive')).rows;
    const shot=async n=>{if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],'cn-'+n+'.png')})};
    const download=async action=>{
      const [d]=await Promise.all([p.waitForEvent('download'),el(cmd(action)+':visible').first().click()]);
      return fs.readFileSync(await d.path(),'utf8');
    };
    const load=async backup=>{
      await el('header '+cmd('files')).click();
      await el('#file').setInputFiles({name:'lab.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
      await el('#files').waitFor({state:'hidden'});
    };
    await p.goto(file+'#jianghe/8');
    await el('[data-jh="note"]').fill('保留我的第八章');await el(cmd('jh-answer',0)).click();
    const old=await stored();delete old.jh.conditions;old.week=5;old.tab=2;old.notes[8]='原系统课笔记';
    await load(old);
    assert.equal((await stored()).jh.notes[7],'保留我的第八章');
    await el(cmd('jh-mode','conditions')).click();await here(1);
    assert.match(await p.title(),/条件论/);
    await el('.cn-roles .term-link').first().click();assert(await el('#dictionary').isVisible());
    await el('#word-find').fill('充分条件');await el('#word-results '+cmd('cn-open')).first().click();await here(1);
    assert(!(await el('#dictionary').isVisible()));
    await el('.cn-start details summary').click();await el('.cn-start '+cmd('jh-card','trade-system-build')).click();
    await el('#jh-article '+cmd('cn-open',0)).click();await here(1);
    for(let i=0;i<6;i++){
      await click('variant',i);
      assert.equal((await c()).variant,i);
      assert.equal(await get('.cn-sandbox .jh-hint b'),['可以模拟','撤销','继续等待','可以模拟','撤销','放弃模拟'][i]);
    }
    for(const [i,count] of [25,27,28,40].entries()){
      if(i)await click('advance',i-1);
      const bars=await series();
      assert.equal(bars.length,count);assert(bars.every(r=>r.length===4));
      assert.equal(await el('.cn .hc-vol').count(),0);
      assert.equal(await el('.cn .history-table thead th').count(),5);
      assert(!/成交量|均线|主动买量|MACD/.test(await el('.cn').textContent()));
      if(i<3)assert(!(await get('#cn-demo')).includes('2,486.56'));
    }
    assert.match(await get('#cn-demo'),/2,486.56.*-0.44R/s);
    await el('.cn .history-table summary').click();
    await el('[data-history-picker]').fill('8');
    for(const [i,k] of [0,1,2,1,0].entries()){
      await click('answer',i+'-'+((k+1)%3));assert.match(await get('#cn-q'+i),/再检查/);
      await click('answer',i+'-'+k);assert.match(await get('#cn-q'+i),/判断符合规则/);
      assert.deepEqual((await c()).answers[i],[(k+1)%3,k]);
      assert.equal(await el('[data-history-picker]').inputValue(),'8');
      assert(await el('.cn .history-table table').isVisible());
    }
    await p.reload();await here(1);
    assert.match(await get('.jh-header'),/自测 5 \/ 5/);assert.equal((await c()).phase,3);
    await el('#nav '+cmd('nav','library')).click();
    for(const q of ['条件论','必要条件和充分条件有什么区别','加分项','江河','强弱强','否决条件']){
      await el('#find').fill(q);assert(await el('#shelf-content '+cmd('cn-open',0)).isVisible(),q);
    }
    await click('open',1);await here(2);
    console.log('PASS: chapter link and legacy notes, terminology and search, six variants, four example cutoffs, corrections and retained candle.');
    const paths=[[0,1],[0,0,3],[2],[2],[0,0,1]];
    const note='原判 <b>仅作笔记</b> & "等待"';
    for(const [i,answers] of paths.entries()){
      if(i)await click('trial',i);
      assert.equal(await input('trial').inputValue(),String(i));
      assert.equal((await series()).length,26);
      assert.equal(await input('review').count(),0);
      for(const [k,correct] of answers.entries()){
        await click('show',k);
        assert.equal((await series()).length,27+k);
        assert.equal(await btn('show').count(),0);
        await click('submit');assert.match(await get('#toast'),/先选/);
        const choice=i===0&&k===0?1:correct;
        await click('choose',choice);await input('basis').fill(note+i+'-'+k);
        if(i===0&&k===0){
          await p.reload();await here(2);assert.equal(await input('basis').inputValue(),note+'0-0');
          assert.equal(await btn('choose',choice).getAttribute('aria-pressed'),'true');
          await input('trial').selectOption('2');assert.equal((await series()).length,26);
          await input('trial').selectOption('0');assert.equal((await series()).length,27);
          await shot('drill');
        }
        await click('submit',k+1);
        assert.equal(await input('basis').count(),0);
        assert.equal(await el('.cn-logs>div').count(),k+1);
        const d=(await c()).drills[i];assert.equal(d.choice,-1);assert.equal(d.basis,'');
        assert.equal(d.rounds[k].basis,note+i+'-'+k);assert.equal(d.rounds[k].choice,choice);
        assert.equal(await el('.cn-logs .jh-raw b').count(),0);
        assert((await get('.cn-logs')).includes(note+i+'-'+k));
        assert((await el('.cn-logs>div').last().innerText()).includes(choice===correct?'符合规则':'需订正'));
        assert.equal(await input('review').count(),+(correct!==0));
      }
      assert.equal(await btn('show').count(),0);await input('review').fill('题末订正 '+i);
    }
    await p.reload();await here(2);
    assert.match(await get('.jh-header'),/盲练完成 5 \/ 5/);
    assert.equal(await input('review').inputValue(),'题末订正 4');
    assert.equal(await el('.cn-logs>div').count(),3);
    await nav(3);
    const cross=el('.cn details').filter({hasText:'只满足一项和两项都满足'});
    await cross.locator('summary').click();
    assert.match(await cross.innerText(),/5 \/ 14.*9 \/ 18/s);
    await cross.locator('summary').click();
    console.log('PASS: all 10 decisions, incomplete submissions, past observations, retries, draft recovery, review boundaries and escaped text.');
    for(const a of ['ETH','BTC']){
      await click('asset',a);
      for(let j=0;j<3;j++){
        await click('tag',j);
        assert.equal(await input('memo').inputValue(),'');
        await input('memo').fill(a+' 对照 '+j);
        const csv=await download('cn-csv');
        assert.equal(csv.replace(/^\uFEFF/,'').split('\r\n').length,24);
        assert.equal(csv.split('\r\n')[1].split(',')[0],a+'USDT');
        for(const group of [0,1,2]){
          await click('group',group);
          const size=await el('[data-cn="pick"] option').count();
          assert.equal(size,Number((await el('.cn-stat').first().locator('tbody tr').nth(group).locator('td').first().innerText()).split('/')[1]));
          if(size>1){
            await click('prev');assert.equal((await c()).pick,size-1);
            await click('next');assert.equal((await c()).pick,0);
          }
          await input('pick').selectOption(String(size-1));
          const before=(await series()).length;
          assert.equal((await c()).revealed,false);
          assert.equal(await el('#cn-ledger .cn-defs dt').count(),2);
          await click('result');assert((await series()).length>before);
          assert.equal(await el('#cn-ledger .cn-defs dt').count(),6);
          assert.match(await get('#cn-ledger'),/模拟价/);
          await click('result');assert.equal((await series()).length,before);
        }
      }
    }

    await click('asset','ETH');await click('tag',0);
    assert.equal(await input('memo').inputValue(),'ETH 对照 0');
    await click('group',1);await input('pick').selectOption('4');await click('result');
    await p.reload();await here(3);
    assert.equal((await c()).pick,4);assert((await c()).revealed);
    await nav(4);
    const sample=el('.cn details').filter({hasText:'看一份完整的七项示例'});
    await sample.locator('summary').click();
    assert.match(await sample.innerText(),/最小数量约束/);assert.equal(await input('rule0').inputValue(),'');
    await sample.locator('summary').click();
    await p.goBack();await here(3);
    assert.equal(await input('pick').inputValue(),'4');assert.match(await get('#cn-ledger'),/模拟价/);
    await p.goForward();await here(4);
    await click('freeze');assert.match(await get('#toast'),/先写完/);
    for(let i=0;i<7;i++)await input('rule'+i).fill('规则原文 '+i);
    await click('freeze');await click('freeze');
    assert.match(await get('#toast'),/上个版本/);
    await input('rule1').fill('版本二 <tag>');await click('freeze');
    await input('rule1').fill('未冻结的修改');
    assert.deepEqual((await c()).versions.map(v=>v.rules[1]),['规则原文 1','版本二 <tag>']);
    await el('header '+cmd('files')).click();
    assert.match(await get('#file-summary'),/盲练完成 5 \/ 5/);
    const backup=JSON.parse(await download('backup')),report=await download('report');
    for(const text of ['条件论 · 裸 K 纸面练习','原系统课笔记','保留我的第八章',note,'题末订正 4','BTC 对照 2','ETH 对照 0','规则原文 1','版本二 <tag>','未冻结的修改'])
      assert(report.includes(text),text);
    assert.equal(backup.week,5);assert.equal(backup.tab,2);assert.equal(backup.jh.lesson,7);
    await el('#files '+cmd('close')).click();
    await load({...backup,jh:{...backup.jh,conditions:{...backup.jh.conditions,trial:9}}});
    assert.match(await get('#toast'),/无法读取/);
    assert.equal((await c()).versions.length,2);
    await load(old);
    assert.equal((await c()).versions.length,0);assert.equal(p.url(),file+'#jianghe/8');
    await load(backup);await here(4);
    assert.deepEqual(await c(),backup.jh.conditions);
    await el(cmd('nav','home')+':visible').first().click();
    await el('#nav '+cmd('primer-menu')).click();await el('#course-menu '+cmd('cn-open')).click();
    await here(4);assert.equal(await input('rule1').inputValue(),'未冻结的修改');
    await el('.jh-tabs '+cmd('jh-mode','lesson')).click();assert.equal(p.url(),file+'#jianghe/8');
    assert.equal(await el('[data-jh="note"]').inputValue(),'保留我的第八章');
    console.log('PASS: CSV, ledger filters, result masking, version history, navigation, downloads, invalid snapshots and whole-reader restore.');
    for(const width of [320,360,390,430,500,540,601,680,820,1010,1024,1210,1366]){
      await p.setViewportSize({width,height:880});
      for(let n=1;n<=4;n++){
        await goto(n);
        if(n===3)await el('.cn .jh-panel').first().locator('details summary').first().click();
        const problems=await p.evaluate(()=>{
          const check=[document.documentElement,...document.querySelectorAll('.cn,.cn-steps,.cn-roles,.cn-stat,.cn-desk,.jh-panel,.jh-tabs,.history-figure,.cn .row,.cn-logs,.cn-tags,.cn-instructions,.cn-steps button,.jh-tabs button,.cn-prices,.hc-info,.cn-sequence')];
          return check.filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+1&&x.className!=='table-scroll cn-stat').map(x=>[x.className,x.scrollWidth-x.clientWidth]);
        });
        assert.deepEqual(problems,[],n+' '+width+' '+JSON.stringify(problems));
        assert.doesNotMatch(await get('main'),/undefined|NaN|Infinity|\[object Object\]/);
        if(width===390||width===1366)await shot(n+'-'+width);
      }
    }
    await p.setViewportSize({width:320,height:740});await goto(3);
    await click('asset','BTC');await click('tag',2);await click('result');
    assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
    assert.deepEqual(outgoing,[]);assert.deepEqual(errors,[]);
    console.log('PASS: 4 sections at 13 widths, no network requests and no page errors.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
