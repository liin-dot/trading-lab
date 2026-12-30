// An isolated Chrome profile exercises the public file while all network access is disabled.
const {chromium}=require(process.argv[2]||'playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const file=pathToFileURL(path.resolve(process.env.LAB_FILE||path.join(__dirname,'..','index.html'))).href;
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
  try{
    const errors=[],outgoing=[];
    const context=await browser.newContext({offline:true,viewport:{width:1366,height:900},acceptDownloads:true});
    context.on('request',r=>{if(/^https?:/.test(r.url()))outgoing.push(r.url())});
    const p=await context.newPage();
    p.on('pageerror',e=>{errors.push(String(e));console.error(e)});
    p.on('dialog',d=>d.accept());
    p.setDefaultTimeout(5000);
    const el=sel=>p.locator(sel),get=sel=>el(sel).innerText();
    const cmd=(name,n)=>'[data-cmd="'+name+'"]'+(n==null?'':'[data-x="'+n+'"]');
    const click=(name,n)=>el(cmd(name,n)+':visible').first().click();
    const shot=async(name)=>{if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],name+'.png'),fullPage:true})};
    const download=async action=>{
      const [dl]=await Promise.all([p.waitForEvent('download'),click(action)]);
      return fs.readFileSync(await dl.path(),'utf8');
    };
    const restore=async data=>{
      await click('files');
      await el('#file').setInputFiles({name:'simulation.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
      await el('#files').waitFor({state:'hidden'});
    };
    const note='分清买到的份数和单价 <复习> & “笔记”';
    await p.goto(file);assert.equal(p.url(),file+'#home');
    assert.equal(await el('#nav button').count(),4);assert.equal(await el('.pr-stage').count(),4);
    assert.equal(await el('.pr-step').count(),12);
    assert.equal(await get('.pr-go'),'开始第一课');await shot('new-reader');
    await el('.pr-go').click();assert.equal(p.url(),file+'#primer/1');
    assert.equal(await el('.pr-idea .term-link').filter({hasText:'买一'}).count(),0);
    for(const [i,t] of ['实物黄金','所有权','本息','基金份额','100 美元','比特币'].entries()){
      await click('primer-variant',i);
      assert((await get('#pr-result')).includes(t),t);
    }
    await el('.pr-notes summary').click();await el('[data-pr-note]').fill(note);
    await click('primer-answer',0);assert.match(await get('#pr-feedback'),/再想一想/);
    await p.reload();assert.equal(await el('[data-pr-note]').inputValue(),note);
    assert.equal(await el('.pr-answer[aria-pressed=true]').count(),1);
    await click('primer-answer',1);assert.match(await get('#pr-feedback'),/订正正确/);
    await click('nav','home');assert.match(await get('.pr-go'),/继续第 2 课/);
    await el('.pr-go').click();await p.goBack();assert.equal(p.url(),file+'#home');
    await p.goForward();assert.equal(p.url(),file+'#primer/2');
    const pick=async n=>{
      const plot=el('.pc-grid'),bounds=await plot.boundingBox();
      await plot.click({position:{x:bounds.width*(n+.5)/30,y:85}});
      await click('primer-pick');assert.match(await get('#pr-picked'),/找对了/);
    };
    const select=async index=>{
      await click('primer-variant',index);
      assert.equal(await el('.pr-switch [aria-pressed=true]').getAttribute('data-x'),String(index));
    };
    const next=()=>el('#pr-bottom button:last-child').click();
    const answer=[1,2,0,1,2,0,1,2,0,1,2,0];
    for(let n=2;n<=12;n++){
      assert.equal(p.url(),file+'#primer/'+n);
      assert.equal(await el('.pr-answer').count(),3);
      assert.equal(await el('.pr-step[aria-current=step]').getAttribute('data-x'),String(n));
      if(n===2){
        await select(1);assert.match(await get('#pr-result'),/PERPETUAL/);
        await click('dictionary');assert.match(await get('#word-choices'),/保证金/);
        await el('#word-find').fill('股票和债券的区别');
        assert.equal(await el('#word-results .definition').count(),2);
        await el('#dictionary [data-cmd=close]').click();
        await click('dictionary');await p.keyboard.press('Escape');
        await el('#dictionary').waitFor({state:'hidden'});
        assert.match(await get('#pr-result'),/PERPETUAL/);
      }else if(n===3){
        await el('.pr-range input').fill('10');assert.match(await get('.pr-stats'),/1,000 USDT/);
        assert.equal(await el('.pr-range input').getAttribute('aria-valuetext'),'0.50 ETH');
      }else if(n===4){
        assert.match(await get('.pr-stats'),/2,006/);await select(1);
        assert.match(await get('.pr-stats'),/0\.4 ETH.*800 USDT.*0\.6 ETH/s);
      }else if(n===5){
        assert.match(await get('.pr-stats'),/亏 1\.00/);await el('.pr-range input').fill('2004');
        assert.match(await get('.pr-stats'),/刚好不亏/);
        await el('.pr-range input').press('ArrowRight');assert.match(await get('.pr-stats'),/赚 0\.50/);
      }else if(n===6){
        await el('#pr-risk-1').fill('1930');assert.match(await get('.pr-stats'),/14\.00 USDT.*超出 4\.00/s);
        await el('#pr-risk-0').fill('2');assert.match(await get('.pr-stats'),/7\.00 USDT.*还剩 3\.00/s);
      }else if(n===7){
        assert.equal(await el('.pc-price svg rect').count(),30);
        assert.equal(await el('.pc-volume').count(),0);
        assert.match(await el('.pc-lens svg').getAttribute('aria-label'),/68,789\.00.*67,770\.02.*68,710\.41.*67,244\.00/);
        await shot('real-candle');
        await click('primer-pick');assert.match(await get('#pr-picked'),/再看一眼/);
        await el('.pc-plot').press('Home');assert.equal(await el('[data-pc-step="-1"]').isDisabled(),true);
        await el('.pc-plot').press('ArrowRight');assert.match(await get('.pc-lens-title'),/收低 222\.11/);
        await click('primer-pick');assert.match(await get('#pr-picked'),/找对了/);
        await p.reload();assert.equal(await el('.pc-plot').getAttribute('aria-valuenow'),'2');
        await el('.pc-plot').press('End');await el('[data-pc-step="-1"]').click();
        assert.equal(await el('.pc-plot').getAttribute('aria-valuenow'),'29');
      }else if(n===8){
        assert.equal(await el('.hc-body').count(),12);
        assert.match(await get('.hc-info'),/67,641\.07/);
        await el('[data-history-picker]').fill('8');assert.match(await get('.hc-info'),/68,360\.96/);
        await select(1);assert.equal(await el('.hc-body').count(),1);
        assert.equal(await el('.hc-pick').isVisible(),false);
        assert.match(await get('.hc-info'),/67,770\.02.*68,710\.41/s);
        assert.match(await el('.history-table a').first().getAttribute('href'),/1m/);
      }else if(n===9){
        await pick(20);assert.match(await get('#pr-picked'),/65,089.*3,597\.80/s);
      }else if(n===10){
        assert.equal(await el('.pc-volume rect').count(),30);
        assert.equal(await el('.pc-compare').count(),2);
        await pick(5);assert.match(await get('#pr-picked'),/7,877\.21/);
      }else if(n===11){
        assert.equal(await el('.hc-curve').count(),0);
        await select(1);assert.equal(await el('.hc-curve').count(),1);
        assert.match(await get('.hc-info'),/67,935\.15/);
        await select(2);assert.match(await get('.pr-orderflow'),/3,180\.64798.*2,477\.01591.*5,657\.66389/s);
        await click('hist-back');assert.match(await get('.pr-orderflow'),/2,111\.17235/);
        await select(0);assert.equal(await el('[data-history-picker]').inputValue(),'14');
        await select(1);assert.match(await get('.hc-info'),/13:00/);
        await shot('technical-methods');
      }else if(n===12){
        assert.equal(await el('.hc-body').count(),19);
        assert.doesNotMatch(await get('#pr-feedback'),/2,384/);
        await click('primer-pick');assert.match(await get('#pr-picked'),/排除/);
        await el('[data-history-picker]').fill('11');await click('primer-pick');assert.match(await get('#pr-picked'),/找对了.*2,384\.66/s);
        await el('[data-pr-note]').fill('以太币现货，1 小时。下一小时还未知。');
      }
      await click('primer-answer',answer[n-1]);
      assert.match(await get('#pr-feedback'),/答对了/);
      assert.equal(await el('.pr-progress progress').getAttribute('value'),String(n));
      await next();
    }
    assert.equal(p.url(),file+'#home');
    assert.match(await get('.pr-go'),/基础案例第 1 课/);
    await el('.pr-go').click();assert.equal(p.url(),file+'#start/1');
    assert.equal(await el('.start-entry').count(),0);
    await click('files');
    assert.match(await get('#file-summary'),/12 \/ 12/);
    const saved=JSON.parse(await download('backup')),report=await download('report');
    assert.deepEqual(saved.primer.answers.goods,[0,1]);
    assert.deepEqual(saved.primer.picks.candle,[29,1]);
    assert.deepEqual(saved.primer.picks.read,[18,11]);
    assert.match(report,/入门第 1 课.*首答「100 克黄金」.*当前「这家公司的 100 股股份」/s);
    assert(report.includes(note)&&report.includes('首选第 19 根')&&report.includes('下一小时还未知'));
    await el('#files [data-cmd=close]').click();
    const earlier={...saved,view:'start',start:{...saved.start,at:4,notes:{axes:'旧笔记'}}};
    delete earlier.primer;
    await restore(earlier);assert.equal(p.url(),file+'#start/5');
    assert.equal(await el('[data-first-note]').inputValue(),'旧笔记');
    await click('nav','home');assert.equal(await get('.pr-go'),'开始第一课');
    await restore(saved);assert.equal(p.url(),file+'#start/1');
    await click('nav','home');assert.match(await get('.pr-go'),/基础案例第 1 课/);
    await click('primer-open',12);assert.equal(await el('[data-history-picker]').inputValue(),'11');
    assert.match(await get('#pr-picked'),/找对了/);assert.match(await get('#pr-feedback'),/2,376\.01/);
    await click('primer-menu');
    assert.equal(await el('#course-menu button[data-cmd=nav]').count(),11);
    await el('#course-menu '+cmd('nav','jianghe')).click();assert.equal(p.url(),file+'#jianghe/1');
    await click('nav','library');
    await el('#find').fill('裸 K 和订单流有什么区别？');
    assert.equal(await el('.shelf-definition').count(),2);
    await el('.shelf-definition .word-primer').click();assert.equal(p.url(),file+'#primer/11');
    await el('.pr-idea .term-link').filter({hasText:'订单流'}).click();assert.equal(await el('#word-find').inputValue(),'订单流');
    await el('#word-find').fill('基金');await el('#word-results .word-primer').first().click();assert.equal(p.url(),file+'#primer/1');
    assert.equal(await el('[data-pr-note]').inputValue(),note);
    console.log('PASS: offline entry, 12 lessons, chart answers, navigation, downloads, JSON round-trip and v1 backups.');
    await p.goto(file+'#primer/99');await el('.pr-home').waitFor();assert.equal(p.url(),file+'#home');
    for(const width of [320,375,430,700,810,940,960,1100,1366]){
      await p.setViewportSize({width,height:800});
      const issues=await p.evaluate(()=>{
        const issues=[];
        const check=(name)=>{
          const nodes=[document.documentElement,...document.querySelectorAll('header,#nav,.pr-rail,.pr-reader,.pr-step,.pr-pick,.pr-range,.pr-stage,.pr-switch,.pr-example,.pr-stats,.pr-bottom,.pr-progress,.pr-task,.pc-controls,.pr-product,.pr-answer,.history-figure,.pc-chart,.pr-fills,.pr-orderflow,.pr-links,#course-menu')];
          for(const node of nodes)if(node.clientWidth>0&&node.scrollWidth>node.clientWidth+2)issues.push([name,node.className||node.id,node.scrollWidth-node.clientWidth]);
          if(/undefined|NaN|Infinity|\[object Object\]/.test(byId('main').innerText))issues.push([name,'invalid text']);
        };
        s=empty();page='home';render();check('home');
        primerMenu();check('menu');byId('course-menu').close();
        for(const [i,l] of primerLessons.entries()){
          page='primer';s.primer.at=i+1;render();check(l.id);
          for(const b of document.querySelectorAll('.pr-switch button')){b.click();check(l.id+'-'+b.dataset.x)}
          for(const slider of document.querySelectorAll('.pr-calc input')){
            slider.value=slider.max;slider.dispatchEvent(new Event('input',{bubbles:true}));check(l.id+'-max');
          }
          document.querySelector('.pr-answer').click();check(l.id+'-feedback');
          if(document.querySelector('.pr-pick')){document.querySelector('.pr-pick button').click();check(l.id+'-pick')}
        }
        page='home';render();check('return');
        return issues;
      });
      assert.deepEqual(issues,[],'width '+width+': '+JSON.stringify(issues.slice(0,5)));
      if(width===375){
        await click('primer-open',7);
        assert.equal(await el('#pr-outline').evaluate(e=>e.open),false);
        await el('#pr-outline summary').click();await el('#pr-outline '+cmd('primer-open',10)).click();
        await pick(5);await shot('phone-volume');
      }
    }
    const mobile=await browser.newContext({offline:true,isMobile:true,hasTouch:true,viewport:{width:375,height:812}});
    const screen=await mobile.newPage();screen.on('pageerror',e=>errors.push(String(e)));
    await screen.goto(file);await screen.locator('.pr-go').tap();
    await screen.locator('#pr-outline summary').tap();
    await screen.locator('#pr-outline '+cmd('primer-open',7)).tap();
    const target=screen.locator('.pc-grid'),bounds=await target.boundingBox();
    await target.tap({position:{x:bounds.width*1.5/30,y:85}});
    await screen.locator(cmd('primer-pick')).tap();
    assert.match(await screen.locator('#pr-picked').innerText(),/找对了/);
    await mobile.close();
    for(const width of [320,390,1024,1366]){
      await p.setViewportSize({width,height:810});await p.goto(file+'#topic/pin');
      await el('.real-study').waitFor();
      const found=await p.evaluate(()=>{
        const failures=[];
        for(const id of Object.keys(realStudies)){
          openStudy(id);
          const item=document.querySelector('.real-study');
          const picker=item.querySelector('[data-history-picker]');
          picker.value=2;picker.dispatchEvent(new Event('input',{bubbles:true}));
          const toggle=()=>item.querySelector('[data-cmd=real-mark]').click();
          toggle();
          if(!item.querySelector('.real-guide')||item.querySelector('[data-history-picker]').value!=='2')failures.push([id,'toggle']);
          for(const node of [item,...item.querySelectorAll('.real-graph,.real-inner,.real-title,.hc-info,.hc-frame,.hc-key,.history-figure')]){
            if(node.scrollWidth-node.clientWidth>2)failures.push([id,node.className,node.scrollWidth-node.clientWidth]);
          }
          if(document.documentElement.scrollWidth>innerWidth+2)failures.push([id,'page']);
          item.querySelector('[data-cmd=hist-next]').click();
          if(item.querySelector('[data-history-picker]').value!=='3')failures.push([id,'picker']);
          toggle();
          if(item.querySelector('.real-guide'))failures.push([id,'unmark']);
        }
        return failures;
      });
      assert.deepEqual(found,[],width+' px '+JSON.stringify(found.slice(0,3)));
    }
    console.log('PASS: all 20 annotated topic charts, four widths, hidden and visible layers and retained selection.');
    assert.deepEqual(errors,[]);assert.deepEqual(outgoing,[]);
    console.log('PASS: 9 widths from 320 to 1366 px, touch selection, all lesson variants, no browser errors or network requests.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
