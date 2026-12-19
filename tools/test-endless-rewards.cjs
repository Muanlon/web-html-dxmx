module.exports=({run,assert,advance})=>{
  run(`state=fresh();state.weapon='bow';finishLine(0);enterZone('forest',110,false,fieldMaps[0].id,true);
    function sampleBoosts(levels,roll){
      state.run.slots=levels.map((level,id)=>({level,id:id*3,evo:level===5?1:0}));
      const original=Math.random;
      Math.random=()=>roll;
      try{return dealCards()}finally{Math.random=original}
    }`);
  for(const [levels,expected] of [['1,1',35],['5,1',65],['5,5',180]]){
    const total=run(`Array.from({length:100},(_,i)=>sampleBoosts([${levels}],i/100)).reduce((sum,offer)=>
      offer.length===3&&new Set(offer.map(c=>c.key??c.id)).size===3?sum+offer.filter(c=>c.kind==='boost').length:NaN,0)`);
    assert.equal(total,expected,'boost share rises with completed skills');
  }
  assert(run("sampleBoosts([5,5],0).filter(yieldCard).length===2"));
  run(`state.auto=true;state.draftPlans.bow={order:[1,3],refresh:true,swap:true};
    queueCard(enemies[0]);state.run.queue[0].offer=[{kind:'replace',id:1},{kind:'boost',key:'loot',mult:1.5},{kind:'boost',key:'xp',mult:3}];updateDraft(1)`);
  assert(run("recommendation.action==='2'&&draftModel().highlight==='2'"));
  advance(210);
  assert(run("state.auto&&endlessMultiplier('xp')===3&&yieldLeft('xp')===60&&!!runSkill(0)"));
  run("state.auto=false;queueCard(enemies[0]);state.run.queue[0].offer=sampleBoosts([5,5],0);updateDraft(1)");
  assert(run("!recommendation&&state.run.queue[0].offer[draftModel().highlight].key==='loot'"),'manual recommendations have no deadline');
  run("chooseCard(draftModel().highlight);state.level=MAX_LEVEL;state.run.kills+=60");
  assert(run("!sampleBoosts([5,5],0).some(c=>c.key==='xp')"),'no XP offers at the character cap');
  run("enterZone('camp')");
  run(`state=fresh();finishLine(0);enterZone('forest',110,false,fieldMaps[0].id,true);
    state.attack=100;player.buffs.attack=player.buffs.xp=0;
    for(const key of ['power','haste'])applyCard({kind:'boost',key})`);
  for(const weapon of ['bow','sword','staff']){
    run(`state.weapon='${weapon}';player.attackCd=0;doAttack()`);
    assert(run('attackPower()===110&&Math.abs(player.attackCd*1.1-attackInterval(false))<1e-9'),'basic haste and attack: '+weapon);
  }
  run(`applyCard({kind:'boost',key:'xp',mult:3});applyCard({kind:'boost',key:'loot',mult:2});
    state.auto=true;autoReport=null;syncAutoReport();state.autoSalvage={};
    function rewardBoss(roll){
      const boss=makeEnemy(player.x+120,'boss',0,fieldMaps[0]),original=Math.random;
      boss.xpReward=10;
      Math.random=()=>roll;
      try{damageEnemy(boss,1e7);collectPendingDrops();}finally{Math.random=original;}
    }
    rewardBoss(.25)`);
  assert(run('state.run.kills===1&&state.run.queue.length===1&&autoReport.kills===1&&autoReport.gold===90'),'one kill, one card and base gold');
  assert(run('autoReport.xp===30&&autoReport.iron===24&&autoReport.spore===16&&autoReport.gear===2&&autoReport.ores===120&&autoReport.core===6'),'full equipment and material rolls');
  assert.equal(run('gainXp(10)'),10,'non-kill experience unaffected');
  run('state.run.kills=59;rewardBoss(.25);rewardBoss(.25)');
  assert(run('autoReport.xp===80&&autoReport.gear===5&&autoReport.ores===300'),'includes kill 60 but excludes kill 61');
  run("applyCard({kind:'boost',key:'loot',mult:1.5});rewardBoss(.25);rewardBoss(.55)");
  assert.equal(run('autoReport.gear'),8,'fractional loot grants an extra roll to only one of these kills');
  run("state.auto=false;syncAutoReport();enterZone('forest',110,false,fieldMaps[0].id,false)");
  assert(run('!inEndless()&&attackPower()===attackPower({...state})&&attackInterval()===attackInterval(false)&&endlessMultiplier("loot")===1'));
  console.log('Checked endless boost offers, manual and automatic priorities, reward expiry, loot, power and haste');
};
