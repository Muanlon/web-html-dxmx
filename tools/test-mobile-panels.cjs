// Compare the desktop phone preview against an isolated touch browser at the same viewport.
const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async({browser,base})=>{
  const errors=[],pages=[],differences=[];
  const fixture="state=fresh();state.firstRun=null;state.weapon='bow';state.jobs.bow=true;state.level=72;state.playerName='适配验证';running=true;title.classList.add('hidden');firstRun.hidden=true;gameWrap.classList.remove('opening');enterZone('camp',320,false);enterPractice();state.equipment=Object.fromEntries(gearSlotOrder.map(s=>[s,createGear(s,'legendary','bow',210)]));state.gear=Array.from({length:42},(_,i)=>createGear(gearSlotOrder[i%6],gearQualityOrder[i%5],'bow',40));openPanel('inventory')";
  async function start(options){
    const page=await browser.newPage(options);pages.push(page);page.setDefaultTimeout(10000);
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
    await page.goto(base);
    await page.waitForFunction(()=>window.__practiceTest&&window.__practiceTest('art.hero.naturalWidth>0'));
    await page.evaluate(code=>window.__practiceTest(code),fixture);
    return page;
  }
  const measure=()=>{
    const wrap=document.querySelector('.game-wrap').getBoundingClientRect(),panel=document.querySelector('#panel').getBoundingClientRect();
    const result={panel:[(panel.x-wrap.x)/wrap.width,(panel.y-wrap.y)/wrap.height,panel.width/wrap.width,panel.height/wrap.height]};
    for(const name of ['.panel-head','.panel-head h2','.panel-body','.inventory-character-stage','.inventory-character-art','.character-equip-slot','.character-equip-slot i','.inventory-grid','.inventory-cell','.inventory-cell i','.inventory-cell b','.character-summary','.inventory-shortcuts','.mastery-map','.skill-tree','.atlas-board']){
      const el=document.querySelector('#panel '+name);if(!el)continue;
      const r=el.getBoundingClientRect();
      result[name]=[(r.x-panel.x)/panel.width,(r.y-panel.y)/panel.height,r.width/panel.width,r.height/panel.height];
      if(name.endsWith(' b')||name.endsWith(' h2')){
        const range=document.createRange();range.selectNodeContents(el);const text=range.getBoundingClientRect();
        result[name+' text']=[0,0,text.width/panel.width,text.height/panel.height];
        result[name+' font']=[parseFloat(getComputedStyle(el).fontSize),parseFloat(getComputedStyle(el).lineHeight)||0,0,0];
      }
    }
    return result;
  };
  const desktop=await start({viewport:{width:1440,height:960}});
  await desktop.locator('#phoneToggle').click();
  const preview=desktop.frames().find(f=>f!==desktop.mainFrame());
  assert(preview,'desktop phone iframe exists');
  try{
    for(const [width,height,dpr] of [[912,420,3],[812,375,3],[667,375,2],[568,320,2]]){
      await desktop.evaluate(({width,height})=>{
        const iframe=document.querySelector('#phoneScreen');iframe.width=width;iframe.height=height;window.__practiceTest('syncViewport()');
      },{width,height});
      const phone=await start({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'});
      for(const id of ['inventory','warehouse','talents','battle','journey','campTravel','settings','practice']){
        for(const page of [desktop,phone])await page.evaluate(id=>window.__practiceTest("openPanel('"+id+"')"),id);
        await phone.waitForTimeout(60);
        const a=await preview.evaluate(measure),b=await phone.evaluate(measure);
        assert.deepEqual(Object.keys(a),Object.keys(b));
        for(const key of Object.keys(a))for(let i=0;i<4;i++)if(Math.abs(a[key][i]-b[key][i])>=.006)
          differences.push(width+'x'+height+' '+id+' '+key+'['+i+'] '+a[key][i].toFixed(4)+' vs '+b[key][i].toFixed(4));
        assert(b.panel[0]>=0&&b.panel[1]>=0&&b.panel[2]<.82&&b.panel[3]<.88,id+' leaves space around the window');
        if(id==='inventory'){
          const slot=await phone.locator('.character-equip-slot').first().boundingBox(),icon=await phone.locator('.character-equip-slot i').first().boundingBox();
          assert(slot.width>slot.height*.7,'equipment slots retain their normal proportions');
          assert(icon.width>slot.width*.55,'equipment icons do not collapse');
          if(process.env.PRACTICE_PREVIEW&&width===912){
            await phone.locator('.game-wrap').screenshot({path:path.join(process.env.PRACTICE_PREVIEW,'mobile-inventory-device.png')});
            await preview.locator('.game-wrap').screenshot({path:path.join(process.env.PRACTICE_PREVIEW,'mobile-inventory-preview.png')});
          }
          await phone.locator('#panel .inventory-cell.gear').first().tap();
          assert(await phone.locator('[data-inventory-subpanel-overlay]').isVisible(),'tapping equipment opens its own comparison after scaling');
          await phone.evaluate(()=>window.__practiceTest('closeInventorySubpanel()'));
          await phone.locator('#panel .character-namebox').tap();
          assert(await phone.locator('[data-name-editor-overlay]').isVisible(),'the name field remains touchable after scaling');
          await phone.evaluate(()=>window.__practiceTest('closeNameEditorOverlay()'));
        }
      }
      console.log('Checked 8 panels at',width+'x'+height,'DPR',dpr);
      await phone.close();
    }
    assert.deepEqual(errors,[]);assert.deepEqual(differences,[]);
    console.log('Matched panel geometry, equipment proportions, text bounds and touch interactions across all viewports');
  }finally{for(const page of pages)if(!page.isClosed())await page.close();}
};
