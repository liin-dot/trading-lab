// Optional local UI regression test. Run with Node, playwright-core and Chrome or Edge.
const {chromium}=require(process.argv[2]||'playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const file=pathToFileURL(path.join(__dirname,'../index.html')).href;
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
  try{
    const ctx=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});
    const p=await ctx.newPage(), errors=[];
    p.setDefaultTimeout(3500);
    p.on('pageerror',err=>{errors.push(err);console.error(err)});
    p.on('dialog',async dialog=>dialog.accept());
    const click=async(cmd,x)=>{
      if(cmd==='nav'&&!['home','start','library','study'].includes(x)){
        await p.locator('#nav [data-cmd=primer-menu]').click();
        return p.locator('#course-menu [data-cmd=nav][data-x="'+x+'"]').click();
      }
      return p.locator('[data-cmd="'+cmd+'"]'+(x==null?'':'[data-x="'+x+'"]')+':visible').first().click();
    };
    const input=(g,id)=>p.locator('[data-bind="'+g+'"][data-id="'+id+'"]');
    const capture=async name=>{if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],name+'.png')})};
    const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page overflow');
    await p.goto(file);await p.waitForSelector('h1');await fits();await capture('first-visit');
    assert.match(await p.locator('h1').innerText(),/交易到底在买卖什么/);
    await click('nav','library');await fits();await capture('library');
    assert.equal(await p.locator('.tile').count(),12);
    await click('nav','course');await fits();await capture('course');
    assert.match(await p.title(),/看盘/);assert.equal(await p.locator('#warning').isVisible(),false);
    assert.match(await p.locator('.overview').innerText(),/自主进度/);
    await click('week',6);await click('tab',2);
    await input('notes',20).fill('暂停在这道题');
    await p.reload();
    assert.equal(await input('notes',20).inputValue(),'暂停在这道题');
    await click('week',0);
    await click('case',0);await fits();await capture('exercise');
    await click('reveal');assert.match(await p.locator('#toast').innerText(),/判断/);
    await input('drill','before').fill('18 收108.6，等两根，收破107取消。');
    await click('lock');await click('period',4);
    assert.equal(await p.locator('#bar').getAttribute('max'),'3');
    await click('reveal');await click('reveal');assert.equal(await p.locator('#bar').getAttribute('max'),'4');
    await p.reload();
    assert.equal(await p.locator('#bar').getAttribute('max'),'4');
    assert.match(await p.locator('.strip').innerText(),/2 \/ 4/);
    await click('period',1);await click('reveal');await click('reveal');
    assert.equal(await p.locator('#bar').getAttribute('max'),'21');
    await input('drill','after').fill('第20根收109.4，原判保留');
    await p.reload();await click('nav','chart');
    assert.match(await p.locator('.frozen').innerText(),/108.6/);
    assert.match(await input('drill','after').inputValue(),/20/);
    await click('retry');assert.match(await p.locator('main').innerText(),/重复训练/);
    for(let i=0;i<18;i++){
      await click('case',i);await fits();
      await input('drill','before').fill('测试判读 '+i);
      await click('lock');for(let j=0;j<4;j++)await click('reveal');
      assert.equal(await p.locator('#bar').getAttribute('max'),'21');
      await input('drill','after').fill('测试复盘');
    }
    await click('nav','course');await click('quiz',0);await click('finish');
    assert.match(await p.locator('#toast').innerText(),/自测/);
    for(let w=0;w<8;w++){
      await click('week',w);
      for(let i=0;i<3;i++){
        await click('tab',i);
        await p.locator('.option').nth(await p.evaluate(()=>lessons[currentLesson()][8])).click();
        await input('notes',w*3+i).fill('课程测试 <b>字符转义</b>');
        await click('finish');
      }
      await click('tab',3);
      for(let j=0;j<3;j++) await p.locator('[data-check="'+w+'-'+j+'"]').check();
      await input('reviews',w).fill('测试验收');await click('gate');
    }
    assert.match(await p.locator('#side').innerText(),/24 \/ 24/);
    await click('nav','book');
    for(let i=0;i<8;i++)await input('book',i).fill('第一版 '+i);
    await click('freeze');await input('book',0).fill('草稿修订');
    await click('nav','course');await click('week',8);await click('journal',8);
    for(const f of ['chart','evidence','plan'])await input('draft',f).fill('测试 '+f);
    await click('record');await input('after',0).fill('已复盘');
    await click('files');
    const take=async cmd=>{const [dl]=await Promise.all([p.waitForEvent('download'),click(cmd)]);return await dl.path()};
    const backup=await take('backup'),report=await take('report');
    const data=JSON.parse(fs.readFileSync(backup,'utf8'));
    assert.equal(data.history[0][0],'第一版 0');assert.equal(data.book[0],'草稿修订');
    assert.equal(data.log[0].week,'9');assert.equal(data.log[0].version,'v1');assert.equal(data.log[0].mode,'前向模拟');
    const exported=fs.readFileSync(report,'utf8');
    assert.match(exported,/已复盘/);
    assert.match(exported,/第 9 阶段/);
    assert.doesNotMatch(exported,/本周|第 \d+ 周|周报/);
    await click('close');await click('nav','book');await input('book',0).fill('再改');
    delete data.view;delete data.four;delete data.library; // Original v1 format without the library or resume fields.
    await click('files');await p.locator('#file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
    await p.waitForSelector('#side');await click('nav','book');assert.equal(await input('book',0).inputValue(),'草稿修订');
    await click('nav','course');for(let i=8;i<12;i++){
      await click('week',i);await fits();
      assert.doesNotMatch(await p.locator('main').innerText(),/本周|每天|七天|[0-9] 分钟|第 \d+ 周/);
    }
    await click('week',0);await click('tab',0);
    await p.setViewportSize({width:390,height:852});await fits();await capture('mobile');
    await click('weeks');await click('week',2);await click('tab',1);await click('nav','chart');await fits();await capture('mobile-chart');
    await p.setViewportSize({width:320,height:740});
    for(const tab of ['book','chart','log','course']){await click('nav',tab);await fits()}
    assert.equal(errors.length,0);console.log('PASS: all lessons and stage checks, chart lock, 18 replays, archive, versions, log, export/restore, 1440/390/320 widths.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
