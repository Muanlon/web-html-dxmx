module.exports=({run,assert,querySelector})=>{
  const tracker=querySelector('#trackedTasks'),meters=querySelector('#killProgress');
  const progress=()=>['elite','boss'].map(type=>querySelector('#'+type+'Kills').textContent).join(' ');
  for(let i=0;i<5;i++){
    const follow=()=>tracker.onclick({target:{closest:()=>({dataset:{task:'infinity:'+i}})}});
    const teleport=()=>run("handleJourneyAction({dataset:{endless:chapterMaps(testChapter)[0].id}})");
    run(`state=fresh();clearControls();running=true;state.level=160;globalThis.testChapter=${i};
      state.bossCleared=chapterDefs.slice(0,testChapter).map(c=>c.id);
      state.unlockedFieldMaps=fieldMaps.filter(m=>m.chapter<=testChapter).map(m=>m.id);
      state.quests.boss.status=testChapter?'claimed':'active';
      globalThis.anchor=chapterMaps(testChapter)[0];
      state.recovery[chapterMaps(testChapter).at(-1).id]={swept:true};
      enterZone('forest',110,false,anchor.id);`);
    teleport();
    assert(!run("inEndless()||campTravelPanel().includes('data-atlas-toggle')"));
    run("challengeBoss(testChapter);damageEnemy(enemies.find(e=>e.type==='boss'),1e9)");
    assert(run("state.bossCleared.includes(chapterDefs[testChapter].id)&&!endlessUnlocked(anchor)&&!state.tasksCollapsed"));
    assert.match(tracker.innerHTML,new RegExp('data-task="infinity:'+i+'"'));
    for(let n=0;n<12&&!run('endlessUnlocked(anchor)');n++){
      follow();
      assert(run("state.zone==='forest'&&!inEndless()&&state.auto&&player.autoTarget&&infinityObjective(testChapter).match(player.autoTarget)"));
      run(`globalThis.line=state.endlessQuests[chapterDefs[testChapter].id];
        globalThis.objective=infinityObjective(testChapter);`);
      if(run("objective.type==='hunt'")){
        run(`enterZone('forest',110,false,chapterMaps(testChapter).at(-1).id);
          damageEnemy(applyMonsterProfile(makeEnemy(100,'mush'),objective.map.primary),1e9)`);
        assert(run("line.counts[0]===0"),'same species in a different field must not count');
        follow();
      }
      run(`for(const e of enemies.filter(e=>!e.dead&&objective.match(e)).slice(0,objective.goal-objective.count)){
        if(endlessUnlocked(anchor)||infinityObjective(testChapter).title!==objective.title)break;
        damageEnemy(e,1e9);
      }`);
      if(!run('endlessUnlocked(anchor)'))assert(!run("campTravelPanel().includes('data-atlas-toggle')"));
    }
    assert(run("chapterMaps(testChapter).every(endlessUnlocked)&&campTravelPanel().includes('data-atlas-toggle')"),'unlock chapter '+i);
    assert(run("!campTravelPanel(anchor,true).includes('data-piece=')&&campTravelPanel(anchor,true).includes('data-endless=')"));
    const chapterTask=new RegExp('data-task="infinity:'+i+'"');
    assert.doesNotMatch(tracker.innerHTML,chapterTask);
    assert(meters.hidden);
    run("globalThis.beforeLine=JSON.stringify([state.recovery,state.fieldKills,state.mapActivities,state.bossCleared,state.exploration,channelState().bounty])");
    teleport();
    assert(run("inEndless()&&state.auto&&!explorationSites.length&&maps.forest.name.includes('无限')"));
    assert(run(`chapterMaps(testChapter).flatMap(m=>[m.primary,m.secondary]).every(p=>enemies.some(e=>e.profileId===p.id))`),'entire chapter pool');
    assert.doesNotMatch(tracker.innerHTML,chapterTask);
    assert(!meters.hidden);
    assert.equal(progress(),'0/300 0/1000');
    if(i===0){
      run("Object.assign(state.run,{defeated:2999,eliteDue:3000,bossDue:3000});damageEnemy(enemies[0],1e9)");
      assert.equal(progress(),'300/300 1000/1000');
      assert(run("enemies.some(e=>e.type==='boss')&&!enemies.some(e=>e.type==='elite')"));
      run("damageEnemy(enemies.find(e=>e.type==='boss'),1e9)");
      assert.equal(progress(),'300/300 0/1000');
      run("damageEnemy(enemies.find(e=>e.type==='elite'),1e9)");
      assert.equal(progress(),'0/300 0/1000');
      run("Object.assign(state.run,{defeated:87,eliteDue:90,bossDue:100,attack:2,passive:3});beginInCamp();resumeRun()");
      assert.equal(progress(),'87/300 87/1000');
      assert.match(querySelector('#buffHud').innerHTML,/锋刃淬炼 · 普攻伤害 \+16%.*余韵 · 被动持续 \+3 秒/);
      run("enterZone('camp')");
      teleport();
      const waves=run(`(()=>{
        const result=[],profiles=new Set();
        for(let n=1;n<=2000;n++){
          const mob=enemies.find(e=>!e.dead&&regularMob(e));
          damageEnemy(mob,1e9);respawns.pop();spawnReinforcement();
          profiles.add(enemies.at(-1).profileId);
          const threat=enemies.find(e=>!e.dead&&!regularMob(e));
          if(threat){
            result.push(n+threat.type);
            damageEnemy(threat,1e9);
          }
          enemies=enemies.filter(e=>!e.dead);
          if(n===997){
            state=JSON.parse(JSON.stringify(state));beginInCamp();resumeRun();
          }
        }
        return profiles.size+' '+result.join();
      })()`);
      assert.equal(waves,'9 300elite,600elite,900elite,1000boss,1200elite,1500elite,1800elite,2000boss');
      run("enterZone('camp')");
      teleport();
    }
    run("state.run.defeated=299;damageEnemy(enemies[0],1e9);globalThis.eliteWave=enemies.find(e=>e.type==='elite')");
    assert(run("eliteWave&&selectAutoTarget()===eliteWave&&respawns.length===1"));
    assert.equal(progress(),'300/300 300/1000');
    run("state.run.defeated=999;state.run.eliteDue=900;damageEnemy(enemies[1],1e9)");
    assert(!run("enemies.some(e=>e.type==='boss')"),'do not overlap the two warning bars');
    assert.equal(progress(),'300/300 1000/1000');
    run("damageEnemy(eliteWave,1e9);globalThis.bossWave=enemies.find(e=>e.type==='boss')");
    assert(run("bossWave.displayName===chapterDefs[testChapter].boss&&enemies.filter(e=>regularMob(e)&&!e.dead).length>=28"));
    run("damageEnemy(bossWave,1e9)");
    assert(run("inEndless()&&state.run.bossDue===2000&&state.run.eliteDue===1200&&state.run.queue.length>0"));
    assert(run("beforeLine===JSON.stringify([state.recovery,state.fieldKills,state.mapActivities,state.bossCleared,state.exploration,channelState().bounty])"),'no field or bounty rewards from infinite waves');
    assert.equal(progress(),'100/300 0/1000');
    assert.doesNotMatch(tracker.innerHTML,chapterTask);
    run("selectFieldMap(anchor.id)");
    assert(meters.hidden);
    assert(run("!inEndless()&&!state.auto&&!respawns.length&&runSlots().length===2"));
  }
  run("state=fresh();enterZone('camp')");
  console.log('Checked 5 chapter victories, guided objectives, unified maps, complete monster pools and periodic elite/boss waves');
};
