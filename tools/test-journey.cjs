module.exports=({run,advance,assert,querySelector})=>{
  const panel=querySelector('#panel');
  panel.close();
  run(`clearControls();running=true;state=fresh();
    function captureRain(time){
      const points=[],paint=fxArt,a=attacks.find(a=>a.kind==='rain');
      ctx.save();ctx.resetTransform();
      fxArt=(frame)=>{if(frame==='arrow'){const {a,b,e,f}=ctx.getTransform();points.push({dx:a,dy:b,x:e,y:f});}};
      try{drawAttack({...a,life:a.maxLife-time});}finally{fxArt=paint;ctx.restore();}
      return points;
    }`);
  for(const dir of [-1,1])for(const storm of [0,3]){
    run(`setupShot('bow',120,[2]);player.dir=${dir};state.effectLevel=player.dir<0?'reduced':'full';state.talents.bow.storm=${storm};pressAction('attack')`);
    const {maxLife:life,arrows,delay}=run("attacks.find(a=>a.kind==='rain')");
    assert.equal(arrows.length,storm?27:9);
    assert.equal(arrows[0].land,delay);
    assert.ok(arrows.at(-1).land>life-.1&&arrows.at(-1).land<=life,'rain lasts through the final damage segment');
    const step=(life-delay)/(arrows.length-1);
    const starts=arrows.map(p=>p.land-p.flight);
    for(let i=1;i<arrows.length;i++){
      const gap=starts[i]-starts[i-1];
      assert.ok(gap>=step*.5&&gap<=step*1.5,'individual launches without batches or inter-wave pauses');
      assert.ok(arrows[i].land>arrows[i-1].land,'distinct landing times');
    }
    assert.ok(arrows.some((p,i)=>i&&p.x<arrows[i-1].x)&&arrows.some((p,i)=>i&&p.x>arrows[i-1].x),'shuffled across the field');
    const capture=time=>run('captureRain('+time+')');
    for(const {land,x} of arrows){
      const locate=t=>capture(t).find(p=>Math.abs(p.x-x)<.001);
      const before=locate(land-.09),contact=locate(land),after=locate(land+.499);
      assert.ok(before&&contact&&after,'every arrow survives through impact + 499 ms');
      assert.ok(Math.abs(before.dx)<.0001&&before.dy>.9999&&before.y<contact.y,'vertical downward flight');
      assert.equal(contact.y,after.y,'arrow planted at same height');
      assert.ok(contact.y>=385&&contact.y<=455);
      assert.ok(!locate(land+.5),'each arrow expires on its own 500 ms clock');
    }
    advance(Math.ceil(life*60)+1);
    run("attacks[0].hits.clear();enemies[0].x=attacks[0].x+50;enemies[0].laneOffset=0");
    const hp=run('enemies[0].hp');advance(10);
    assert.equal(run('enemies[0].hp'),hp,'resting arrows do not hit');
    advance(25);assert(!run("attacks.some(a=>a.kind==='rain')"));
  }
  console.log('Checked 72 staggered arrow trajectories, per-arrow 500 ms hold, both directions and continuous storm rain');

  const tracker=querySelector('#trackedTasks'),toggle=querySelector('#taskToggle');
  run("state=fresh();enterZone('camp',560,false)");
  assert(tracker.hidden&&!run('trackedRows().length'));
  assert.equal(querySelector('#avatarLevel').textContent,'Lv.'+run('state.level'));
  run("toggleTaskPin({dataset:{track:'main',label:'追踪主线'},setAttribute(){}})");
  assert(!tracker.hidden);
  assert.match(tracker.innerHTML,/pending.*点亮前路.*未开始/);
  toggle.onclick();assert(tracker.hidden);toggle.onclick();
  run("state.trackedTasks={main:true,scouting:true,gather:true,ecology:true,loot:true,landmarks:true,heights:true};channelState().bounty={id:'ember',status:'available',location:'荧露入口'};renderTrackedTasks()");
  assert.doesNotMatch(tracker.innerHTML,/异变追猎令/);
  run("channelState().bounty.status='active';renderTrackedTasks()");
  assert.match(tracker.innerHTML,/悬赏·异变追猎令.*荧露入口.*主线·点亮前路.*击败 5 只.*支线/);
  assert.equal((tracker.innerHTML.match(/data-task=/g)||[]).length,7,'all rows present for scrolling');
  run("channelState().bounty=null;state.trackedTasks={scouting:true};renderTrackedTasks()");
  run("acceptQuest('scouting');selectFieldMap('c1s1m1')");
  assert.match(tracker.innerHTML,/active.*点亮前路.*0\/5/);
  assert.equal(run('trackedRows().length'),1);
  assert(!run("enemies.some(e=>e.type==='elite')"));
  const beforeClaim=run('state.gold');
  run("for(const e of enemies.slice(0,5))damageEnemy(e,1e6)");
  assert(run("drops.some(d=>d.kind==='gear')&&state.quests.scouting.status==='claimed'"));
  assert(run('state.gold')>=beforeClaim+120);
  const paid=run('state.gold');
  run('refreshQuests()');assert.equal(run('state.gold'),paid,'no repeat quest reward');
  assert.match(tracker.innerHTML,/active.*战备成长/);
  assert.doesNotMatch(tracker.innerHTML,/点亮前路/);
  run("for(const d of drops){d.x=player.x+player.w/2;d.y=player.y+player.h/2;d.vx=d.vy=d.collectAt=0;}update(1/60)");
  assert(run("state.trackedTasks.main&&!state.trackedTasks.scouting&&!$('#panel').open"));
  assert(run("state.quests.armament.status==='claimed'"),'gear pickup advances the main quest without a tap');
  assert(run("state.quests.elite.status==='active'"),'next stage accepted automatically');
  assert.equal(run("enemies.filter(e=>e.type==='elite').length"),1);
  run("damageEnemy(enemies.find(e=>e.type==='elite'),1e6);markRecovery('secret')");
  assert(run("state.quests.elite.status==='claimed'"));
  assert.doesNotMatch(tracker.innerHTML,/已完成|data-task="c1s1m1"/);
  run("markRecovery('event');draw()");
  assert(run("state.quests.boss.status==='active'"));
  assert.equal(run('recoveryPercent()'),100);
  assert.equal(run('mapXpMultiplier()'),1.1);
  const core=run('state.core');
  run("markRecovery('event');enterZone('forest');draw()");
  assert.equal(run('state.core'),core,'restoration reward only granted once');
  assert(run("state.unlockedFieldMaps.join()==='c1s1m1,c1s1m2'&&!bossRequirements(0).ready"),'full restoration cannot skip ahead');
  run("enterZone('forest',110,false,'c1s2m1');challengeBoss(0)");
  assert(run("state.fieldMapId==='c1s1m1'&&state.zone==='forest'"),'locked maps and chapter boss cannot be entered early');
  run("for(const m of chapterMaps(0).slice(1)){selectFieldMap(m.id);if(m!==chapterMaps(0).at(-1))markRecovery('event')}");
  assert(run("!bossRequirements(0).ready&&!state.unlockedFieldMaps.includes('c2s1m1')"),'visiting the last map is insufficient');
  run("markRecovery('event')");
  assert(run("bossRequirements(0).ready&&!state.unlockedFieldMaps.includes('c2s1m1')"),'completing every map only opens the boss');
  const winBoss=()=>{
    for(let i=run('runSlots().length');i<2;i++){
      assert(run('enemies[0].scout'));
      run("damageEnemy(enemies[0],1e6)");advance(55);
      assert(run("draftOpen()"));run("chooseCard('0')");advance(1);
    }
    assert(run("enemies[0].type==='boss'&&runSlots().length===2"));
    advance(30);run("damageEnemy(enemies[0],1e6)");
  };
  run("challengeBoss(0)");winBoss();
  assert(run("state.liberated&&state.quests.boss.status==='claimed'&&state.unlockedFieldMaps.includes('c2s1m1')"));
  run("enterZone('camp',560);state.gold=1e5;state.iron=1e4;state.core=50;state.rescued=true");
  assert(run("state.quests.jobTrial.status==='active'"));
  const press=dataset=>run('handleJourneyAction({dataset:'+JSON.stringify(dataset)+',hasAttribute:()=>false})');
  for(const build of ['supply','forge','warehouse','lab','hunter','stone']){
    for(let i=0;i<4;i++)press({build});
    assert.equal(run("campLevel('"+build+"')"),3);
  }
  run("draw()");
  const crystals=run('state.core');press({feat:'first'});press({feat:'first'});
  assert.equal(run('state.core'),crystals+1,'single claim');
  press({hunt:'0',rank:'2'});winBoss();
  assert(run("state.records['verdant-2']>0&&state.quests.boss.status==='claimed'&&state.bossCleared.length===1"));
  const potions=run('state.inventory.potion');
  run("selectFieldMap('c2s1m1');enterZone('forest')");
  assert.equal(run('state.inventory.potion'),potions+3,'supply once per new map');
  const auto=querySelector('#autoBtn');
  auto.onclick();
  run(`state.fieldKills[state.fieldMapId]=9;enemies.length=1;damageEnemy(enemies[0],1e6);
       drops=[{kind:'gold',value:17},{kind:'gear',gear:createGear('armor','epic'),color:'#ffee88'}];
       for(const d of drops)Object.assign(d,{x:player.x+19,y:player.y+30,life:0,collectAt:0,vx:0,vy:0});`);
  advance(61);assert(run('!draftOpen()&&autoReport.cards===0'),'ordinary auto play has no cards');
  auto.onclick();auto.onclick();
  assert(run("state.lastReport.kills===1&&state.lastReport.gold===17&&state.lastReport.rare===1&&state.lastReport.gear===1&&state.lastReport.xp>0&&state.lastReport.seconds>=1&&state.warehouse.iron===3"));
  assert(panel.open&&panel.dataset.id==='journey');panel.close();
  run("state=fresh();enterZone('forest',110,false);acceptQuest('gather');state.iron+=20;refreshQuests()");
  assert(run("state.quests.gather.status==='claimed'&&!state.trackedTasks.gather&&state.quests.ecology.status==='active'&&state.trackedTasks.ecology"));
  run("state.trackedTasks.main=true;Object.assign(channelState(),{eliteReady:false,eliteRespawnAt:Date.now()-1});refreshChannelElite()");
  const offer=querySelector('#bountyOffer');
  assert(!offer.hidden&&run("!!bountyTarget()&&!state.unlockedFieldMaps.includes(bountyTarget())"));
  run("channelState().bounty.mapId='c2s1m1';channelState().bounty.location=fieldMapById('c2s1m1').name");
  offer.onclick({target:{closest:s=>s==='[data-decline]'}});
  run("syncHud()");
  assert(offer.hidden&&run("state.fieldMapId==='c1s1m1'&&channelState().bounty.status==='available'"));
  run("channelState().bounty.dismissed=false;state.tasksCollapsed=true;syncHud()");
  offer.onclick({target:{closest:s=>s==='[data-accept]'}});
  assert(offer.hidden&&run("state.fieldMapId==='c2s1m1'&&channelState().bounty.status==='active'&&!state.tasksCollapsed"));
  assert.match(tracker.innerHTML,/悬赏·.*主线·.*支线·/);
  assert(run("temporaryHunt()&&enemies.length===1&&!explorationSites.length&&!state.visitedFieldMaps.includes('c2s1m1')"));
  run("state.auto=true;state.autoMode='progress';markRecovery('event');updateAutoProgress(10);draw()");
  assert(run("state.unlockedFieldMaps.length===1&&!state.recovery.c2s1m1&&!canResume(state.run)"));
  run("damageEnemy(enemies.find(e=>e.type==='elite'),1e6);refreshQuests()");
  assert(run("channelState().bounty.status==='claimed'&&state.bountiesCompleted===1"));
  assert.doesNotMatch(tracker.innerHTML,/悬赏·/);
  advance(12);
  assert(run("state.fieldMapId==='c1s1m1'&&state.unlockedFieldMaps.length===1&&!state.recovery.c2s1m1"),'temporary bounty returns without carrying route progress');
  run("state.auto=false;Object.assign(channelState(),{eliteReady:true,eliteExpiresAt:Date.now()+60000});issueBounty(channelState(),fieldMapById('c1s1m2'));acceptBounty();channelState().eliteExpiresAt=Date.now()-1");
  advance(10);
  assert(run("channelState().bounty.status==='expired'&&state.fieldMapId==='c1s1m1'&&!state.visitedFieldMaps.includes('c1s1m2')"),'expiry returns without claiming map access');
  console.log('Checked sequential routes, chapter bosses, temporary bounty visits, recovery, facilities and idle summary');
};
