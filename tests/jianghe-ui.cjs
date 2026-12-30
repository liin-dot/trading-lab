// Run against the local single-file edition, never an existing browser profile.
const {chromium}=require(process.argv[2]||'playwright-core');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(path.resolve(__dirname,'..','index.html')).href;
(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
  try{
    const context=await browser.newContext({offline:true,viewport:{width:1366,height:960},acceptDownloads:true});
    const p=await context.newPage(),errors=[],requests=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
    p.on('dialog',d=>d.accept());
    p.setDefaultTimeout(5000);
    const el=q=>p.locator(q),input=name=>el('[data-jh="'+name+'"]');
    const btn=(cmd,x)=>el('[data-cmd="'+cmd+'"]'+(x==null?'':'[data-x="'+x+'"]')+':visible').first();
    const click=async(cmd,x)=>{
      if(cmd==='nav'&&!['home','start','library','study'].includes(x)){
        await p.locator('#nav [data-cmd=primer-menu]').click();
        return p.locator('#course-menu [data-cmd=nav][data-x="'+x+'"]').click();
      }
      return btn(cmd,x).click();
    },hit=(cmd,x)=>click('jh-'+cmd,x);
    const go=async h=>{await p.goto(url+'#'+h);await p.waitForFunction(hash=>location.hash==='#'+hash&&viewHash()===location.hash,h)};
    const fits=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,p.url());
    const shot=async n=>{if(process.argv[3])await p.screenshot({path:path.join(process.argv[3],n+'.png')})};
    const stored=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('studio.spot-reading.v1')));
    const download=async cmd=>{
      const [d]=await Promise.all([p.waitForEvent('download'),click(cmd)]);
      return fs.readFileSync(await d.path(),'utf8');
    };
    const load=async backup=>{
      await click('files');
      await el('#file').setInputFiles({name:'lab.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
      await el('#files').waitFor({state:'hidden'});
    };
    await go('start/1');
    const old=await stored();delete old.jh;old.notes['old']='旧版笔记';old.week=5;old.tab=2;old.view='course';
    await load(old);assert.equal((await stored()).notes.old,'旧版笔记');
    await click('nav','jianghe');assert(p.url().endsWith('#jianghe/1'));
    for(let i=0;i<12;i++){
      await hit('lesson',i);await fits();
      assert.equal(await el('[data-jh-stage]:visible').count(),1);
      const correct=await p.evaluate(()=>jhLessons[s.jh.lesson].correct);
      await hit('phase',3);
      await hit('answer',(correct+1)%3);await hit('answer',correct);
      assert.match(await el('#jh-quiz').innerText(),/核对通过/);
      assert(await el('[data-jh-stage="3"]').isVisible());
      await input('note').fill('换图答案 '+(i+1));
      assert.deepEqual((await stored()).jh.answers[i],[(correct+1)%3,correct]);
    }
    await hit('lesson',4);await shot('jh-chapter');
    await hit('structure');assert(p.url().endsWith('#field/structure/2'));
    assert.match(await el('#study-body').innerText(),/2024-09-23 19:00/);
    await hit('lesson',4);assert(p.url().endsWith('#jianghe/5'));
    await hit('card','key-level-reading');
    assert.match(await el('#jh-article').innerText(),/关键位/);
    await input('find').fill('二推不破');
    await hit('card','entry-model-taxonomy');
    assert.match(await el('#jh-article h2').innerText(),/进场模型/);
    await input('find').fill('does-not-exist');
    assert.match(await el('#jh-files').innerText(),/没有找到/);
    await input('find').fill('');
    assert.equal(await el('#jh-files button').count(),57);
    await hit('card','LICENSE');
    assert.match(await el('#jh-article').innerText(),/Attribution-NonCommercial/);
    await go('jianghe/11');
    await input('cost4').fill('0');assert.match(await el('#jh-result').innerText(),/5\.0000/);
    await input('cost2').fill('100');assert.match(await el('#jh-result').innerText(),/卖价低于买价/);
    await input('cost2').fill('96');
    await hit('mode','blind');
    await hit('lock');assert.match(await el('#toast').innerText(),/顺序/);
    const bad={...await stored()};bad.jh.blind=54;
    await load(bad);assert.match(await el('#toast').innerText(),/无法读取/);assert.equal((await stored()).jh.blind,0);
    console.log('PASS: 12 lesson corrections and transfer tasks, archive links, offline full-text search, simulated costs and old progress.');
    for(let i=0;i<12;i++){
      if(i)await input('blind').selectOption(String(i));
      assert.equal(await el('.jh-bar').count(),21);
      assert.equal(await el('[data-cmd="jh-next"]').count(),0);
      assert.equal(await input('review').count(),0);
      const [points,kind]=await p.evaluate(()=>{
        const o=jhSlice(s.jh.blind),pts=jhABC(o.rows);return [pts,jhKind(o.rows,pts[1])];
      });
      if(i===1)points[0]=points[0]===0?1:0;
      for(let k=0;k<3;k++){
        if(i%2)await input('point'+k).selectOption(String(points[k]));
        else await hit('bar',points[k]);
      }
      assert.equal(await el('.jh-bar strong').count(),3);
      if(!i){await shot('jh-plot');await p.reload();assert.equal(await el('.jh-bar strong').count(),3)}
      await hit('kind',i===1?(kind+1)%3:kind);await hit('call',i%3);
      await input('basis').fill('原始证据 '+i+' </textarea><i id="bad-text">文本</i>');
      await input('cancel').fill('到期未过 B');await input('plan').fill('等至第四小时');
      await hit('lock');
      assert.equal(await el('#bad-text').count(),0);
      assert.equal(await input('basis').count(),0);
      assert.equal(await el('.jh-bar:disabled').count(),21);
      if(i===1)assert.match(await el('#jh-entry').innerText(),/你选了/);
      if(i===0){
        assert.doesNotMatch(await p.evaluate(()=>report()),/期末变化/);
        await click('nav','course');assert(p.url().endsWith('#course/6/3'));
        await p.goBack();await el('#jh-entry').waitFor();
        assert.equal(await el('.jh-bar').count(),21);
      }
      for(let n=1;n<=4;n++){
        await hit('next');
        assert.equal(await el('.jh-bar').count(),21+n);
        assert.equal(await input('review').count(),n===4?1:0);
        await input('step').fill('第 '+n+' 小时的判断');
        if(!i&&n===2){await p.reload();assert.equal(await input('step').inputValue(),'第 2 小时的判断');await fits()}
      }
      await input('review').fill('复盘记录 '+i);
      assert.equal(await el('[data-cmd="jh-next"]').count(),0);
      const r=(await stored()).jh.records[i];
      assert.deepEqual(r.pts,points);assert.equal(r.shown,4);assert.equal(r.steps[0],'第 1 小时的判断');
    }
    console.log('PASS: all 12 blind locks, both point controls, 48 reveals, separate corrections, locked text and reload.');
    await hit('mode','sample');await shot('jh-sample');
    assert.match(await el('.rate-plot').innerText(),/18 \/ 40/);
    const data=await download('jh-csv');assert.equal(data.trim().split('\n').length,87);
    await input('memo').fill('先定间隔再筛收盘');
    for(let n=0;n<6;n++){
      await hit('test',n);
      for(const a of ['ETH','BTC'])for(const horizon of [1,4,12])for(const thin of [0,1]){
        await p.evaluate(([a,h,t])=>{
          for(const [cmd,x] of [['asset',a],['horizon',h],['thin',t]]){
            const b=document.querySelector('[data-cmd="jh-'+cmd+'"][data-x="'+x+'"]');
            if(b.getAttribute('aria-pressed')!=='true')b.click();
          }
        },[a,horizon,thin]);
        assert.equal(await el('.study-grid tbody tr').count(),3);
        assert.equal(await el('.rate-line').count(),2);
        assert.doesNotMatch(await el('main').innerText(),/NaN|undefined|Infinity/);
      }
    }
    await input('memo').fill('另一个实验');
    await click('files');
    const saved=JSON.parse(await download('backup')),report=await download('report');
    assert(report.includes('先定间隔再筛收盘')&&report.includes('另一个实验')&&report.includes('换图答案 12')&&report.includes('复盘记录 11')&&report.includes('第 4 小时的判断'));
    await el('#files [data-cmd="close"]').click();
    await load(old);assert.deepEqual((await stored()).jh.records,{});
    await load(saved);assert.deepEqual((await stored()).jh,saved.jh);
    assert.equal(await input('memo').inputValue(),'另一个实验');
    for(const hash of ['jianghe/11','jianghe/blind/1','jianghe/sample/6','jianghe/cards/n-structure','jianghe/cards/glossary']){
      await go(hash);
      for(const width of [320,375,383,390,480,590,600,768,801,970,1024,1110,1231,1366]){
        await p.setViewportSize({width,height:820});await fits();
        if(width===390&&hash==='jianghe/blind/1')await shot('jh-replay-mobile');
      }
    }
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    console.log('PASS: all 72 sample choices, CSV, learning report, JSON round-trip, 14 widths, no outbound requests.');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
