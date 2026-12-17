module.exports=({run,advance,assert,querySelector,calls})=>{
  querySelector('#panel').open=false;
  run("running=true;clearControls();state=fresh();");
  assert.ok(run("state.channel===1&&Object.keys(state.channels).join()==='1'&&channelState()===state.channels[1]"));
  const oldLine=run(`(()=>{
    const first={eliteReady:false,eliteRespawnAt:Date.now()+5000};
    const second={eliteReady:true,eliteLocation:'falls',eliteExpiresAt:Date.now()+60000,
      bounty:{id:'ember',status:'active',location:'荧孢林径 · 通道2 · 荧光菌瀑地面'}};
    const saved={channel:1,channels:{1:first,2:second},eliteScheduleVersion:2};
    const accepted=restoreEliteSchedule(saved);
    second.bounty.status='available';
    const fallback=restoreEliteSchedule(saved);
    saved.channel=2;
    return {accepted,fallback,last:restoreEliteSchedule(saved)};
  })()`);
  assert.equal(oldLine.accepted.bounty.location,'荧孢林径 · 荧光菌瀑地面');
  assert.equal(oldLine.accepted.bounty.status,'active','keep an accepted bounty from the other line');
  assert.ok(!oldLine.fallback.eliteReady&&oldLine.last.eliteReady,'otherwise keep the last selected schedule');
  for(const dir of [-1,1])for(const mode of ['full','reduced']){
    run(`setupShot('bow',${dir*125},[2]);state.effectLevel='${mode}';player.dir=${dir};
      player.onGround=false;player.y-=94;player.dashCd=4;
      enemies[0].mark='风印';enemies[0].markUntil=100;pressAction('attack')`);
    assert.ok(run('attacks[0].laneY===420&&attacks[0].y+attacks[0].h===420'));
    assert.equal(run('attacks[0].x+attacks[0].w/2-player.x-player.w/2'),195*dir);
    const start=calls.length,landings=()=>calls.slice(start).filter(([api,id])=>api==='sfx'&&id==='rainLand').length;
    advance(8);assert.equal(landings(),0);
    advance(1);assert.equal(landings(),1);
    run('draw();draw()');assert.equal(landings(),1,'rendering is silent');
    assert.ok(run('attacks[0].wind&&player.dashCd===0&&enemies[0].hp<5000'),'airborne wind detonation');
    run('player.dashCd=4');advance(90);
    assert.equal(landings(),9,'the same landing cues play at both detail levels');
    assert.ok(run('player.dashCd>2'),'no second dodge refresh');
  }

  for(const dir of [-1,1]){
    run(`setupShot('bow',105,[2]);player.dir=${dir};player.laneOffset=35*player.dir;
      player.x=player.dir===1?zoneWidth-60:22;state.talents.bow.trap=3;pressAction('attack');draw()`);
    assert.ok(run('attacks[0].x>=0&&attacks[0].x+attacks[0].w<=zoneWidth'));
    assert.ok(run('attacks[0].arrows.every(p=>p.y>=385&&p.y<=455&&Math.abs(p.y-attacks[0].laneY)<=RAIN_REACH)'));
    assert.equal(run("rainDepth(attacks[0]).radius"),23);
  }
  run(`state=fresh();enterZone('forest',1080,false);
    state.fieldKills.c1s1m1=4;spawnGear(enemies[0]);
    state.supplyTasks.c1s1m1={type:'collect',progress:0,target:1,status:'active'};
    drops.push({kind:'supply',x:900,y:410});state.unlockedFieldMaps.push('c1s2m1');
    selectFieldMap('c1s2m1')`);
  assert.ok(run("state.supplyTasks.c1s1m1.status==='ready'&&!currentSupplyTask()"));
  run("completeSupplyTask('c1s1m1');completeSupplyTask('c1s1m1')");
  assert.ok(run("state.supplyTasks.c1s1m1.status==='completed'&&state.activatedSupplyPoints.join()==='c1s1m1'&&!state.checkpoint"),'deliver once, only on the tracked map');
  assert.ok(run("state.equipment.weapon?.quality==='rare'&&!state.gear.length&&!drops.length"));
  run("state.run.slots=[{id:0,level:1,evo:0},{id:1,level:1,evo:0}];enterZone('boss');spawnGear(enemies[0]);enterZone('camp');enterZone('camp')");
  assert.equal(run("state.fieldLoot"),2,'first weapon and boss loot are transferred once');

  run(`state=fresh();setupShot('sword',2200);player.autoTarget=null;state.auto=true;
    Object.assign(enemies[0],{minX:3100,maxX:3500,patrolPause:15});player.inv=60`);
  advance(235);
  assert.ok(run("player.x>1500&&player.autoTarget===enemies[0]&&!player.autoFailed.size&&player.autoTargetTime<1"),'long pursuit still making progress');
  run(`state.autoMode='progress';state.quests.elite.status='active';
    enemies=[makeEnemy(2600,'elite')];updateAutoProgress(8)`);
  assert.equal(run('state.fieldMapId'),'c1s1m1','stay for quest elite');
  run(`state.unlockedFieldMaps.push('c1s2m1');selectFieldMap('c1s2m1');
    state.mapDeathLog.c1s2m1=Array(10).fill(Date.now());handleAutoDeath()`);
  assert.ok(run("state.autoMode==='map'&&state.fieldMapId==='c1s1m1'"),'retreat skips locked maps');
  console.log('Checked aerial rain, wind cooldown, synced audio, loot transfer, pursuit, quest elite and retreat');
};
