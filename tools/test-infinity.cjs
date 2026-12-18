module.exports=({run,assert,querySelector})=>{
  const tracker=querySelector('#trackedTasks');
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
    run("globalThis.beforeLine=JSON.stringify([state.recovery,state.fieldKills,state.mapActivities,state.bossCleared,state.exploration,channelState().bounty])");
    teleport();
    assert(run("inEndless()&&state.auto&&!explorationSites.length&&maps.forest.name.includes('无限')"));
    assert(run(`chapterMaps(testChapter).flatMap(m=>[m.primary,m.secondary]).every(p=>enemies.some(e=>e.profileId===p.id))`),'entire chapter pool');
    if(i===0){
      const waves=run(`(()=>{
        const result=[],profiles=new Set();
        for(let n=1;n<=200;n++){
          const mob=enemies.find(e=>!e.dead&&regularMob(e));
          damageEnemy(mob,1e9);respawns.pop();spawnReinforcement();
          profiles.add(enemies.at(-1).profileId);
          const threat=enemies.find(e=>!e.dead&&!regularMob(e));
          if(threat){
            result.push(n+threat.type);
            damageEnemy(threat,1e9);
          }
          enemies=enemies.filter(e=>!e.dead);
          if(n===97){
            state=JSON.parse(JSON.stringify(state));beginInCamp();resumeRun();
          }
        }
        return profiles.size+' '+result.join();
      })()`);
      assert.equal(waves,'9 30elite,60elite,90elite,100boss,120elite,150elite,180elite,200boss');
      run("enterZone('camp')");
      teleport();
    }
    run("state.run.defeated=29;damageEnemy(enemies[0],1e9);globalThis.eliteWave=enemies.find(e=>e.type==='elite')");
    assert(run("eliteWave&&selectAutoTarget()===eliteWave&&respawns.length===1"));
    run("state.run.defeated=99;state.run.eliteDue=90;damageEnemy(enemies[1],1e9)");
    assert(!run("enemies.some(e=>e.type==='boss')"),'do not overlap the two warning bars');
    run("damageEnemy(eliteWave,1e9);globalThis.bossWave=enemies.find(e=>e.type==='boss')");
    assert(run("bossWave.displayName===chapterDefs[testChapter].boss&&enemies.filter(e=>regularMob(e)&&!e.dead).length>=28"));
    run("damageEnemy(bossWave,1e9)");
    assert(run("inEndless()&&state.run.bossDue===200&&state.run.eliteDue===120&&state.run.queue.length>0"));
    assert(run("beforeLine===JSON.stringify([state.recovery,state.fieldKills,state.mapActivities,state.bossCleared,state.exploration,channelState().bounty])"),'no field or bounty rewards from infinite waves');
    run("selectFieldMap(anchor.id)");
    assert(run("!inEndless()&&!state.auto&&!respawns.length&&runSlots().length===2"));
  }
  run("state=fresh();enterZone('camp')");
  console.log('Checked 5 chapter victories, guided objectives, unified maps, complete monster pools and periodic elite/boss waves');
};
