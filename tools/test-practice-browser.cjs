// Local isolated browser verification. Does not use the player's browser or saved characters.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../dist');
const source=fs.readFileSync(path.join(root,'game.js'),'utf8').replace(/\}\)\(\);\s*$/,'window.__practiceTest=script=>eval(script);\n})();');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost'),file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
  res.end(file===path.join(root,'game.js')?source:fs.readFileSync(file));
});
async function main(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true,chromiumSandbox:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  try{
    if(process.env.CHECK_MOBILE_PANELS){await require('./test-mobile-panels.cjs')({browser,base});return;}
    async function checkPracticeBar(screen){
      const buttons=await screen.locator('#practiceControls button').evaluateAll(nodes=>nodes.map(b=>{
        const box=b.getBoundingClientRect();
        return {top:box.top,clickable:b.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))};
      }));
      assert.equal(buttons.length,11);
      assert(buttons.every(b=>b.top===buttons[0].top&&b.clickable),'practice actions are accessible in one row');
      assert(await screen.locator('#chatWindow').isHidden());
    }
    const page=await browser.newPage({viewport:{width:1440,height:960}});
    page.setDefaultTimeout(8000);
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
    await page.goto(base);
    await page.waitForFunction(()=>window.__practiceTest&&window.__practiceTest('art.hero.naturalWidth>0'),{timeout:20000});
    const run=script=>page.evaluate(code=>window.__practiceTest(code),script);
    await run("state=fresh();state.firstRun=null;state.playerName='练功房验证';running=true;title.classList.add('hidden');firstRun.hidden=true;gameWrap.classList.remove('opening');enterZone('camp',320,false);openPanel('settings')");
    const saved=await page.evaluate(()=>localStorage.getItem('dayless-v02'));
    const positions=await page.locator('#panel [data-leave],#panel [data-debug-toggle],#panel [data-practice="enter"]').evaluateAll(buttons=>buttons.map(b=>b.offsetTop));
    assert(positions.length===4&&positions[0]===positions[1]&&positions[1]<positions[2]&&positions[2]===positions[3]);
    await page.locator('[data-practice="enter"]').click();
    await page.locator('#lab-job').selectOption('staff');
    await page.locator('#lab-attack').fill('777');
    await page.getByRole('button',{name:'应用角色与战斗设置',exact:true}).click();
    assert.equal(await run('state.attack'),777);
    for(let i=0;i<7;i++){
      await page.locator('#lab-skill-'+i).selectOption('5');
      await page.locator('#lab-evo-'+i).selectOption('2');
    }
    await page.getByRole('button',{name:'应用技能配置',exact:true}).click();
    assert(await run('runSlots().every(s=>s.evo===2&&s.level===5)'));
    await page.locator('[data-practice="battle"]').click();
    await page.locator('[data-tree-action="refund"]').click();
    await page.locator('[data-tree-action="reset"][data-value="all"]').click();
    assert(await run('skillPoints()===35&&runSlots().length===4&&runSlots().every(s=>s.level===1)'));
    await page.locator('.skill-tree [data-close-inventory-subpanel]').click();
    assert.equal(await page.locator('#lab-evo-6').inputValue(),'0');
    await page.locator('#lab-enhance').fill('18');
    await page.locator('#lab-set').selectOption('core');
    await page.getByRole('button',{name:'生成并穿戴六件套',exact:true}).click();
    assert(await run('gearSlotOrder.every(s=>state.equipment[s]?.enhance===18)'));
    await page.getByRole('button',{name:'全部材料与金币补满',exact:true}).click();
    assert.equal(await run('state.gold'),1000000);
    const panel=await page.locator('#panel').boundingBox(),wrap=await page.locator('.game-wrap').boundingBox();
    assert(panel.height<wrap.height*.9&&panel.width<=wrap.width*.8,'configuration stays within the inventory bounds');
    if(process.env.PRACTICE_PREVIEW)await page.locator('.game-wrap').screenshot({path:path.join(process.env.PRACTICE_PREVIEW,'practice-desktop.png')});
    await page.getByRole('button',{name:'开始验证 / 关闭配置',exact:true}).click();
    await checkPracticeBar(page);
    for(let i=0;i<5;i++){
      await page.locator('#practiceControls [data-practice="ready"]').click();
      await page.locator('#practiceControls [data-practice="cast-'+i+'"]').click();
      await page.waitForTimeout(200);
    }
    await page.waitForTimeout(1500);
    assert((await run('practice.damage'))>0);
    assert.equal(await page.evaluate(()=>localStorage.getItem('dayless-v02')),saved,'browser save remains unchanged while testing');
    if(process.env.PRACTICE_PREVIEW)await page.locator('.game-wrap').screenshot({path:path.join(process.env.PRACTICE_PREVIEW,'practice-combat.png')});
    await page.locator('#practiceControls [data-practice="exit"]').click();
    assert.equal(await page.evaluate(()=>localStorage.getItem('dayless-v02')),saved,'leaving restores exactly the original save');
    assert(await page.locator('#chatWindow').isVisible());
    const phone=await browser.newPage({viewport:{width:932,height:430},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'});
    phone.setDefaultTimeout(8000);phone.on('pageerror',error=>errors.push(error.message));
    await phone.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
    await phone.goto(base);
    await phone.waitForFunction(()=>window.__practiceTest&&window.__practiceTest('art.hero.naturalWidth>0'));
    await phone.evaluate(()=>window.__practiceTest("state=fresh();state.firstRun=null;running=true;title.classList.add('hidden');firstRun.hidden=true;gameWrap.classList.remove('opening');enterZone('camp',320,false);openPanel('practice')"));
    const mobilePanel=await phone.locator('#panel').boundingBox(),mobileWrap=await phone.locator('.game-wrap').boundingBox();
    assert(mobilePanel.height<=mobileWrap.height*.86&&mobilePanel.width<=mobileWrap.width*.8);
    await phone.locator('#lab-job').selectOption('bow');
    await phone.getByRole('button',{name:'应用角色与战斗设置',exact:true}).tap();
    const check=script=>phone.evaluate(code=>window.__practiceTest(code),script);
    assert(await check('criticalChance(true)>criticalChance(false)&&criticalMultiplier(true)>criticalMultiplier(false)'));
    await phone.locator('[data-practice="talents"]').tap();
    const overlay=phone.locator('[data-inventory-subpanel-overlay]');
    await overlay.locator('.mastery-actions [data-talent]').first().tap();
    assert(await check('talentSpent()===1'));
    await overlay.locator('[data-refund-preview]').tap();
    await overlay.locator('[data-talent-reset]').tap();
    assert(await check('talentSpent()===0&&state.talentPoints===MAX_TALENT_POINTS'));
    await overlay.locator('[data-close-inventory-subpanel]').first().tap();
    await phone.locator('[data-practice="battle"]').tap();
    await overlay.locator('[data-tree-action="skill"][data-value="0"]').tap();
    await overlay.locator('[data-tree-action="go"]').tap();
    assert(await check('runSlots().length===4&&runSkill(0).level===2&&skillPoints()===34'));
    await overlay.locator('[data-tree-action="refund"]').tap();
    await overlay.locator('[data-tree-action="reset"][data-value="one"]').tap();
    await overlay.locator('[data-tree-action="branch"][data-value="1,1"]').tap();
    await overlay.locator('[data-tree-action="go"]').tap();
    await overlay.locator('.skill-tree [data-close-inventory-subpanel]').tap();
    assert.equal(await phone.locator('#lab-branch-0-0').inputValue(),'1');
    await phone.getByRole('button',{name:'应用技能配置',exact:true}).tap();
    assert(await check('runSkill(0).branches[0]===1&&runSlots().length===4'));
    await phone.getByRole('button',{name:'全部材料与金币补满',exact:true}).tap();
    await phone.getByRole('button',{name:'开始验证 / 关闭配置',exact:true}).tap();
    await checkPracticeBar(phone);
    for(const i of [3,0,1,2,4]){
      await phone.locator('#practiceControls [data-practice="cast-'+i+'"]').tap();
      if(i===4)await phone.waitForFunction(()=>window.__practiceTest("effects.some(f=>f.kind==='divineCrater')"),null,{timeout:5000});
      else await phone.waitForTimeout(620);
    }
    assert(await check("practice.damage>0&&skillNames()[4]==='箭神一击'"));
    assert(await check("effects.filter(f=>f.kind==='divineCrater').length===2&&effects.some(f=>f.kind==='divineCrater'&&f.shadow)"));
    const art=await phone.locator('#buffHud [data-skill] i').evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).backgroundImage));
    assert.equal(new Set(art).size,4,'each archer skill has a distinct HUD icon');
    await phone.locator('#practiceControls [data-practice="config"]').tap();
    if(process.env.PRACTICE_PREVIEW)await phone.locator('.game-wrap').screenshot({path:path.join(process.env.PRACTICE_PREVIEW,'practice-mobile.png')});
    await phone.evaluate(()=>window.__practiceTest('leavePractice()'));
    assert.deepEqual(errors,[],'no browser runtime errors');
    console.log('Passed desktop/mobile practice UI, manual casts, equipment/material controls and exact save restoration');
  }finally{await browser.close();server.close();}
}
main().catch(error=>{console.error(error);server.close();process.exitCode=1});
