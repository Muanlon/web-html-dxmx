module.exports=({run,advance,assert,querySelector,sandbox})=>{
  const panel=querySelector('#panel');
  panel.show=()=>{panel.open=true};
  sandbox.structuredClone=structuredClone;
  const set=(key,value)=>{querySelector('#lab-'+key).value=String(value);};
  run("state=fresh();running=true;enterZone('camp',320,false);state.gold=4321;state.inventory.potion=17;player.buffs.attack=9");
  const original=run('JSON.stringify(state)');
  let writes=0;
  const write=sandbox.localStorage.setItem;
  sandbox.localStorage.setItem=()=>writes++;
  run('enterPractice()');
  assert.equal(writes,1,'only the original state is saved before entering');
  assert(run('practice&&state.zone==="boss"&&runSlots().length===4'));
  assert(run('Math.abs(enemies[0].x+enemies[0].w/2-zoneWidth/2)<.01&&Math.abs(enemies[0].x+enemies[0].w/2-camera-W/2)<.01'),'the default dummy is centred in the room and viewport');
  run('player.x=40;player.dir=-1;resetPracticeTargets()');
  assert(run('Math.abs(enemies[0].x+enemies[0].w/2-zoneWidth/2)<.01&&player.dir===1'),'reset keeps the dummy central after the player moves and turns');
  assert(run('practicePanel().h.includes("增益与异常状态")&&practicePanel().h.includes("lab-evo-6")'));
  for(const job of ['sword','staff','bow']){
    set('job',job);
    for(const [id,n] of Object.entries({level:299,hp:5000,mp:9000,attack:123,defense:45,crit:100,critDamage:250}))set(id,n);
    for(const flag of ['life','mana','immortal'])querySelector('#lab-'+flag).checked=true;
    run("practiceAction('player')");
    assert.equal(run('state.weapon'),job);
    assert(run('state.level===299&&state.attack===123&&criticalChance()===1&&criticalMultiplier()===2.5'));
    for(let i=0;i<7;i++){
      set('skill-'+i,5);set('evo-'+i,2);
      for(let j=0;j<3;j++)set('branch-'+i+'-'+j,j);
    }
    run("practiceAction('skills')");
    assert(run('runSlots().length===4&&runSlots().every(s=>s.level===5&&s.evo===2)&&skillPath(6)[4]===1'));
    for(const type of ['mush','moth','elite','boss']){
      set('enemy',type);
      for(const [id,n] of Object.entries({chapter:4,count:3,enemyLevel:299,enemyHp:1000,enemyAttack:9000,poise:777,distance:120}))set(id,n);
      run("practiceAction('targets')");
      assert(run('enemies.length===3&&enemies.every(e=>e.hp===1000&&e.level===299)'));
      const gold=run('state.gold');
      run('damageEnemy(enemies[0],999999)');
      assert(run('!enemies[0].dead&&enemies[0].hp===1000'));
      run('practice.immortal=false;damageEnemy(enemies[0],999999)');
      assert(run('enemies[0].dead'));
      assert.equal(run('state.gold'),gold,'test kills do not drop rewards or advance progression');
      run('practice.immortal=true;resetPracticeTargets()');
    }
    panel.close();
    for(let i=0;i<5;i++){
      run("practiceAction('ready');practiceAction('cast-"+i+"')");
      advance(6);
    }
  }
  set('set','core');set('quality','legendary');set('slot','weapon');set('gearLevel',277);set('enhance',18);set('trait','echo');
  for(const id of ['gearAttack','gearDefense','affixAttack','affixDefense'])set(id,321);
  run("practiceAction('set')");
  assert(run('gearSlotOrder.every(s=>state.equipment[s].enhance===18&&state.equipment[s].setId==="core"&&state.equipment[s].attack===321&&state.equipment[s].levelReq===277)'));
  run("practiceAction('bag');practiceAction('drop')");
  assert(run('state.gear.length>0&&drops.some(d=>d.gear?.enhance===18)'));
  set('material','ore:core-bow:2');set('amount',54321);
  run("practiceAction('material');practiceAction('stock')");
  assert(run('state.gold===1000000&&state.ores["core-bow"][2]===100000'));
  set('buff','slow');set('duration',22);
  run("practiceAction('buff')");
  assert.equal(run('player.buffs.slow'),22);
  run("practiceAction('buffClear')");
  assert(run('Object.values(player.buffs).every(n=>n===0)'));
  run('player.inv=player.dash=0;state.hp=1;playerHit(999999,player.x-100);save(false)');
  assert(run('state.hp>0'),'infinite life survives a lethal hit');
  assert.equal(writes,1,'no test edits or combat writes to the save');
  run('leavePractice()');
  assert.equal(run('JSON.stringify(state)'),original,'the complete original character and inventory are restored');
  assert.equal(run('player.buffs.attack'),9,'original buffs are restored');
  assert.equal(writes,2,'the restored state is saved once on exit');
  assert(run('!practice&&state.zone==="camp"'));
  for(const zone of ['forest','boss']){
    run("enterZone('"+zone+"',250,false)");
    const before=run('JSON.stringify(state)');
    run("enterPractice();state.gold=9999999;state.quests.scouting.kills=1000;save(false);leavePractice()");
    assert.equal(run('JSON.stringify(state)'),before,zone+' progress survives testing without changes');
  }
  sandbox.localStorage.setItem=write;
  console.log('Checked training jobs, all skills, target types, test equipment/materials and save isolation');
};
