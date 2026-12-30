// Local browser regression suite. Runs against the offline distribution, with a temporary clean profile.
const {chromium}=require(process.argv[2]||'playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const file=pathToFileURL(path.join(__dirname,'../index.html')).href;
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
  try{
    const ctx=await browser.newContext({viewport:{width:1366,height:950},acceptDownloads:true,offline:true});
    const p=await ctx.newPage(),errors=[],outbound=[];
    p.setDefaultTimeout(5500);
    p.on('pageerror',err=>{errors.push(String(err));console.error(err)});
    p.on('request',r=>{if(/^https?:/.test(r.url()))outbound.push(r.url())});
    p.on('dialog',d=>d.accept());
    const loc=(cmd,x)=>p.locator('[data-cmd="'+cmd+'"]'+(x==null?'':'[data-x="'+x+'"]'));
    const click=async(cmd,x)=>{
      if(cmd==='nav'&&!['home','start','library','study'].includes(x)){
        await p.locator('#nav [data-cmd=primer-menu]').click();
        return p.locator('#course-menu [data-cmd=nav][data-x="'+x+'"]').click();
      }
      return loc(cmd,x).filter({visible:true}).first().click();
    };
    const captured=async name=>{if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],name+'.png')})};
    const notes=k=>p.locator('textarea[data-bind="notes"][data-id="'+k+'"]');
    const query=q=>p.locator('#find').fill(q);
    const setFilter=(k,v)=>p.locator('select[data-filter="'+k+'"]').selectOption(v);
    const rows=()=>p.locator('.open-topic').evaluateAll(els=>els.map(el=>el.dataset.x));
    const navView=()=>p.evaluate(()=>({view:page,week:s.week,tab:s.tab,current:s.library.current}));
    const fits=async context=>{
      const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      assert(overflow<=1,'Horizontal overflow by '+overflow+' px at '+context);
    };
    const resize=async(width,height=850)=>{await p.setViewportSize({width,height});await fits(width+' px')};
    const exportFile=async cmd=>{
      const [dl]=await Promise.all([p.waitForEvent('download'),click(cmd)]);
      return fs.readFileSync(await dl.path(),'utf8');
    };
    async function loadFile(data){
      await click('files');
      await p.locator('#file').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
      await p.locator('#files').waitFor({state:'hidden'});
    }
    await p.goto(file);await p.locator('.pr-home').waitFor();await click('nav','library');
    await p.locator('.tile').first().waitFor();
    assert.equal(await p.locator('.tile').count(),12);
    assert.match(await p.locator('.shelf-head').innerText(),/84 节课/);
    await fits('library');await captured('library-desktop');
    await click('guide');await click('path','entry');await captured('guide-desktop');
    assert.equal(await p.locator('#guide input:checked').count(),4);
    await p.locator('#guide input[data-guide-id="box"]').uncheck();await click('add-path');
    assert.deepEqual(await rows(),['revert','breakout','l16']);
    await click('guide');assert.equal(await p.locator('#guide input:disabled').count(),3);
    await click('add-path');assert.deepEqual(await rows(),['revert','breakout','l16','box']);
    for(const id of await rows())await click('plan',id);
    await click('shelf','plan');assert.match(await p.locator('.empty').innerText(),/没有选课/);
    await query('资金管理');assert((await rows()).includes('l19'));
    await click('shelf','recent');assert.match(await p.locator('.empty').innerText(),/没有学习记录/);
    await query('K 线形态');assert((await rows()).includes('pin'));
    await click('shelf','categories');
    const groups=await p.evaluate(()=>categories.map(c=>[c.id,c.ids]));
    for(const [group,ids] of groups){
      await click('category',group);
      assert.deepEqual(await rows(),ids);
      if(group==='trend')await captured('library-trend');
      await click('shelf','categories');
    }
    console.log('12 category lists match all unique lesson IDs');
    await click('shelf','all');assert.equal((await rows()).length,84);
    for(const [q,key] of Object.entries({'ＭＡ':'ma',ema:'ema','wMa':'wma',VWAP:'vwap',AVL:'avl',TRIX:'trix',SAR:'sar',SUPER:'super',BOLL:'boll',MACD:'macd','缠论':'chan','ETH／BTC':'ratio','K 线 内包':'inside','订单流 足迹':'delta','价格映射':'ratio','ATR%':'atrp'})){
      await query(q);assert((await rows()).includes(key),q);
    }
    await query('没有此课程');assert.equal((await rows()).length,0);
    await query('EMA');assert.equal((await rows())[0],'ema');
    await setFilter('category','trend');await setFilter('level','0');await setFilter('status','0');
    assert((await rows()).includes('ema'));
    await click('plan','ema');await click('study','ema');
    assert.match(await p.locator('h1').innerText(),/指数移动/);
    await p.goBack();await p.locator('#find').waitFor();
    assert.equal(await p.locator('#find').inputValue(),'EMA');
    assert.equal(await p.locator('[data-filter="category"]').inputValue(),'trend');
    await p.goForward();await notes('ema').waitFor();
    await captured('topic-ema');
    await click('finish');assert.match(await p.locator('#toast').innerText(),/自测/);
    await click('quiz',0);assert.equal(await p.locator('.wrong').count(),1);
    await p.locator('#param-0').fill('9');
    assert.match(await p.locator('#lab-result').innerText(),/20%/);
    await p.locator('.solution summary').click();
    await click('quiz',2);
    assert.equal(await p.locator('.solution[open]').count(),1);
    assert.equal(await p.locator('#param-0').inputValue(),'9');
    await click('finish');assert.match(await p.locator('#toast').innerText(),/答案/);
    const work='EMA3 为105，EMA9 为102。\n草稿 <b>文字 & 符号</b>';
    await notes('ema').fill(work);await click('finish');await p.reload();
    assert.equal(await notes('ema').inputValue(),work);
    assert.match(await p.locator('.reading .spread').first().innerText(),/已完成/);
    await click('back-shelf');assert.equal(await p.locator('#find').inputValue(),'EMA');
    assert(!(await rows()).includes('ema'));
    await setFilter('status','2');assert.deepEqual(await rows(),['ema']);
    await click('shortcut','ETH/BTC');await click('plan','ratio');await click('study','ratio');
    assert.match(await p.locator('#lab-result').innerText(),/1600 USDT/);
    await p.locator('#param-0').fill('60000');await p.locator('#param-1').fill('0.03');
    assert.match(await p.locator('#lab-result').innerText(),/1800 USDT/);
    await click('reset-lab');assert.match(await p.locator('#lab-result').innerText(),/1600 USDT/);
    await captured('topic-ratio');await click('nav','library');await click('shelf','plan');
    assert.deepEqual(await rows(),['ema','ratio']);await click('raise','ratio');await p.reload();
    assert.deepEqual(await rows(),['ratio','ema']);await captured('study-plan');
    await click('study','ratio');await p.locator('#next-in-study button').click();
    assert.equal((await navView()).current,'ema');
    await click('plan','ema');await click('back-shelf');assert.deepEqual(await rows(),['ratio']);
    await click('shelf','recent');assert((await rows()).includes('ema'));
    await click('study','ema');assert.equal(await notes('ema').inputValue(),work);
    await click('plan','ema');
    console.log('Search, filters, browser back, custom ordering, saved notes, grading and interactive calculations passed');
    // The standalone view shares an original lesson, while leaving the active system route unchanged.
    await click('nav','course');await click('week',6);await click('tab',2);
    await notes(20).fill('保留系统课所在位置');
    await click('nav','library');await click('category','structure');await click('study','l4');
    const shared='记录第 4 课的拐点';
    await notes(3).fill(shared);await click('quiz',await p.evaluate(()=>catalog.l4.correct));await click('finish');
    assert.equal(await p.evaluate(()=>s.done[3]),true);
    await click('case',1);await p.reload();await click('nav','study');
    assert.equal(await notes(3).inputValue(),shared);
    await click('nav','course');assert.equal(await notes(20).inputValue(),'保留系统课所在位置');
    await click('week',1);await click('tab',0);assert.equal(await notes(3).inputValue(),shared);
    await p.evaluate(()=>{s.gates[1]=true;s.gates[6]=true;save()});
    await click('week',6);await click('nav','library');await click('category','structure');await click('study','l4');
    await notes(3).fill('');
    assert.deepEqual(await p.evaluate(()=>[s.gates[1],s.gates[6],s.done[3]]),[false,true,false]);
    await notes(3).fill(shared);await click('finish');await click('system-lesson',3);
    assert.equal(await notes(3).inputValue(),shared);
    await click('nav','library');await click('shelf','plan');await p.locator('.open-topic[data-x="ratio"]').click();
    await click('files');const backup=JSON.parse(await exportFile('backup')),report=await exportFile('report');
    await click('close');assert.deepEqual(backup.library.plan,['ratio','ema']);assert.equal(backup.notes.ema,work);
    assert(report.includes('我的清单')&&report.includes(work)&&report.includes(shared));
    assert.equal(report.split(shared).length,2,'Shared assignment duplicated in report');
    await click('plan','ratio');await loadFile(backup);
    assert.equal((await navView()).current,'ratio');
    assert.deepEqual(await p.evaluate(()=>s.library.plan),['ratio','ema']);
    const broken=structuredClone(backup);broken.library.plan=['no-such-key'];
    await loadFile(broken);assert.match(await p.locator('#toast').innerText(),/无法读取/);
    assert.deepEqual(await p.evaluate(()=>s.library.plan),['ratio','ema']);
    const v1=await p.evaluate(()=>{const data=empty();delete data.library;data.view='course';data.week=2;data.tab=1;data.notes[7]='此前的答案';return data});
    await loadFile(v1);assert.equal(await notes(7).inputValue(),'此前的答案');
    await click('nav','library');await click('category','price');await click('study','l8');
    assert.equal(await notes(7).inputValue(),'此前的答案');
    console.log('Shared assignments, independent system position, chart return, new and old backup restore passed');
    // All new topics should work without any network request, even on a narrow viewport.
    await click('nav','library');
    for(const width of [1161,1024,971,801,768,700,561,541,540,412,390,360,320]){
      await resize(width);
      if(width===390||width===320)await captured('library-'+width);
    }
    await click('guide');await click('path','pairs');
    assert(await p.locator('#guide').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
    await captured('guide-mobile');
    await click('choose-topic','beta');await fits('mobile guided lesson');await click('back-shelf');
    await click('category','trend');await fits('mobile list');await captured('library-mobile-list');
    await click('study','ema');await fits('mobile lesson');
    const all=await p.evaluate(()=>allIds);
    const problems=await p.evaluate(ids=>{
      const issues=[];
      const check=(id,step)=>{
        if(document.documentElement.scrollWidth>innerWidth+1)issues.push(id+' overflow at '+step);
        if(/undefined|NaN|Infinity/.test(byId('main').innerText))issues.push(id+' bad number');
      };
      for(const id of ids){
        openStudy(id);const t=catalog[id];
        if(document.querySelector('h1').textContent!==t.title)issues.push(id+' title');
        if(document.querySelectorAll('.option').length!==3)issues.push(id+' quiz');
        check(id,'opening');
        if(!t.original){
          const lab=byId('example-lab');
          if(!lab||!document.querySelector('.solution:not([open])'))issues.push(id+' lab or solution');
          for(const input of lab.querySelectorAll('input')){
            for(const v of [input.min,input.max]){
              input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}));
              check(id,'adjusting');
            }
          }
          lab.querySelector('button').click();
          if(lab.querySelector('input').value!==String(labs[id].controls[0][4]))issues.push(id+' reset');
          document.querySelector('.solution summary').click();
          const note=document.querySelector('[data-bind=notes]');note.value='练习草稿 '+id;
          note.dispatchEvent(new Event('input',{bubbles:true}));
          document.querySelectorAll('.option')[t.correct].click();
          document.querySelector('[data-cmd=finish]').click();
          if(!s.done[id])issues.push(id+' completion');
          check(id,'grading');
        }
      }
      return issues;
    },all);
    assert.deepEqual(problems,[]);
    await p.reload();assert.equal(await p.evaluate(()=>completed(allIds)),60);
    await resize(390);await click('nav','library');await click('shortcut','ETH/BTC');
    await p.locator('.open-topic[data-x="ratio"]').click();await captured('mobile-ratio');
    await p.goto(file+'#topic/chan');await notes('chan').waitFor();
    assert.match(await p.locator('h1').innerText(),/缠论/);
    await p.goto(file+'#category/volume');await p.locator('.course-row').first().waitFor();
    assert((await rows()).includes('obv'));await fits('mobile category deep link');
    const isolated=await browser.newContext({offline:true,acceptDownloads:true});
    await isolated.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('Storage unavailable')}}));
    const privatePage=await isolated.newPage();
    privatePage.on('pageerror',err=>errors.push(String(err)));
    await privatePage.goto(file+'#topic/ema');
    await privatePage.locator('#warning').waitFor();
    await privatePage.locator('[data-id="ema"]').fill('临时笔记');
    await privatePage.locator('[data-cmd="files"]').click();
    const [saved]=await Promise.all([privatePage.waitForEvent('download'),privatePage.locator('[data-cmd="backup"]').click()]);
    assert.equal(JSON.parse(fs.readFileSync(await saved.path(),'utf8')).notes.ema,'临时笔记');
    await isolated.close();
    assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
    console.log('PASS: all 84 course views, 60 parameter examples, 12 categories, 13 widths, deep links and offline access.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
