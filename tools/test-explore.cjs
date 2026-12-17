module.exports=({run,advance,assert,querySelector})=>{
  const panel=querySelector('#panel');
  if(!panel.show)Object.assign(panel,{show(){this.open=true},close(){this.open=false}});
  const enter=(map=0)=>run(`state=fresh();running=true;state.fieldMapId=fieldMaps[${map}].id;state.unlockedFieldMaps=fieldMaps.slice(0,${map}+1).map(m=>m.id);enterZone('forest',860,false)`);
  const approach=i=>run(`player.x=explorationSites[${i}].x-player.w/2;camera=player.x-370;updateExploration(1/60);drawExploration();drawMiniMap()`);
  const choose=id=>{
    assert.ok(panel.open&&querySelector('#panelBody').innerHTML.includes('data-explore="'+id+'"'),id+' choice visible');
    run("handleExplorationAction('"+id+"')");
  };
  enter();
  const events={rescue:'aid',stele:'repair',mine:'iron',ambush:'fight',treasure:'fight',trader:'sell'};
  for(let visit=1;visit<=6;visit++){
    enter();run(`state.exploration.c1s1m1.visits=${visit-1};resetExploration()`);
    const kind=run('explorationSites[2].kind');
    approach(2);
    run('state.auto=true;activateWorldTarget(clickableAt(player.x+player.w/2,330))');
    assert(!panel.open&&!run('state.exploration.c1s1m1.event'),'idle never claims a discovery');
    run('state.auto=false;activateWorldTarget(clickableAt(player.x+player.w/2,330))');
    const hp=run('state.hp');advance(45);
    assert.equal(run('state.hp'),hp,'encounter choice pauses combat');
    choose(events[kind]);
    if(events[kind]==='fight'){
      assert(!run('state.exploration.c1s1m1.event'));
      run('enemies.filter(e=>e.expedition).forEach(e=>damageEnemy(e,1e6))');
    }
    if(kind==='rescue')assert(run('state.rescued&&state.inventory.potion===2'));
    if(kind==='stele')assert(run('state.recovery.c1s1m1.repair&&player.buffs.attack===60&&player.buffs.defense===60&&state.iron===0'));
    if(kind==='trader')assert(run('state.spore===0&&state.gold===60'));
    assert(run('state.exploration.c1s1m1.event'),kind+' complete');
    run("enterZone('forest',860,false)");
    assert.equal(run("explorationSites.filter(s=>s.kind!=='terrain'&&s.kind!=='secret').length"),0,'claimed encounter stays claimed');
    delete events[kind];
  }
  assert.equal(Object.keys(events).length,0);
  enter();
  run("enemies=[];player.x=explorationSites[2].x-250;activateWorldTarget(clickableAt(explorationSites[2].x,330))");
  assert(run("clickMoveTarget.site===explorationSites[2]"),'distant click targets the chosen encounter');
  advance(110);
  assert(panel.open&&run("inspectingSite===explorationSites[2]&&!clickMoveTarget"),'reaching it opens the encounter without another input');
  panel.close();
  enter();approach(0);
  run('state.hp=state.mp=20;activateWorldTarget(clickableAt(player.x+player.w/2,330));activateWorldTarget(clickableAt(player.x+player.w/2,330))');
  assert(run('state.hp===32&&state.mp===45&&explorationSites[3].found'),'spores heal and reveal, with cooldown');
  for(const map of [5,12]){
    enter(map);approach(0);
    run("enemies=[makeEnemy(player.x+80,'mush')];player.skillCd[0]=4;activateWorldTarget(clickableAt(player.x+player.w/2,330))");
    assert(run(map===5?'enemies[0].slow===5&&enemies[0].hp<enemies[0].maxHp':'enemies[0].stun>0&&player.skillCd[0]===2'));
  }
  enter();run('player.x=explorationSites[3].x-410;updateExploration(.1)');
  assert(!run('explorationSites[3].found'));
  run("state.campLevels.stone=3;updateExploration(.1)");
  assert(run('explorationSites[3].found'));
  approach(3);run("activateWorldTarget(clickableAt(player.x,330))");
  choose('enter');choose('chest');
  assert(run('state.gold===134&&state.core===1&&state.exploration.c1s1m1.secret'));
  run("state.fieldKills.c1s1m1=FIELD_KILL_GOAL;markRecovery('elite');markRecovery('event');updateExploration(.1);activateWorldTarget(clickableAt(player.x+player.w/2,330))");
  choose('bonus');
  run("enterZone('forest',860,false);updateExploration(.1)");
  assert(run('state.exploration.c1s1m1.bonus&&explorationSites.at(-1).done'),'restored chest is unique');
  enter();approach(3);run('activateWorldTarget(clickableAt(player.x+player.w/2,330))');choose('enter');choose('fight');
  assert(run("enemies.at(-1).type==='elite'&&enemies.at(-1).maxPoise>0&&!state.exploration.c1s1m1.secret"));
  const channel=run('JSON.stringify(channelState())');
  run('draw();damageEnemy(enemies.at(-1),1e6)');
  assert.equal(run('JSON.stringify(channelState())'),channel,'guardian does not consume world elite');
  assert(run('state.exploration.c1s1m1.secret&&state.core===2&&state.eliteKills===0'));
  run("enterZone('camp',110,false)");assert.equal(run('explorationSites.length'),0);
  console.log('Checked six encounters, terrain, idle, hidden guardian and restoration rewards');
};
