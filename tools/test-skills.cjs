module.exports=({run,advance,assert,calls})=>{
  const action=(type,value='')=>run(`treeAction('${type}','${value}')`);
  const learn=(tier,option)=>{action('branch',tier+','+option);action('go');};
  run("state=fresh();running=true;setupShot('sword',80);showSkill(0);refreshLoadout()");
  assert.equal(run("skillPoints()"),1);
  learn(3,1);
  assert.equal(run("skillPoints()"),1,'cannot skip ranks');
  learn(1,2);learn(2,1);
  assert(run('skillPoints()===0&&skillCost(0)===9&&runSkill(0).level===2'));
  run('gainXp(xpNeeded(1))');
  assert.equal(run('skillPoints()'),1);
  learn(1,0);
  assert.equal(run('skillPoints()'),1,'a chosen branch excludes the others');
  run('state.level=99');
  learn(2,1);learn(3,2);learn(4,0);
  assert(run('runSkill(0).level===5&&!runSkill(0).evo&&skillPoints()===31'),'unlock does not choose an evolution');
  learn(4,1);learn(4,0);
  assert(run('runSkill(0).evo===2&&skillPoints()===30'));
  run('state.hp=50;useSkill(0);resolveAttackHit(attacks[0],enemies[0])');
  assert(run('state.hp===50+Math.ceil(state.maxHp*.05)&&attacks[0].group.shatter&&attacks[0].w>350'));
  action('equip');action('slot',1);action('confirm');
  assert.equal(run("runSlots().map(s=>s.id).join()"),'0,1');
  run("finishMap(fieldMaps[0]);finishLine(0);enterZone('forest',110,false,fieldMaps[0].id,true)");
  assert(run('inEndless()&&!runSlots().length'));
  action('equip');assert(run('treeView.pick===null'));
  run('state.run.slots=[0,2].map(id=>({id,level:5,evo:1}));state.run.queue=[{age:1}];updateDraft(0)');
  const extra=run("state.run.queue[0].offer.findIndex(c=>c.kind==='branch')");
  assert(extra>=0);
  const card=run('state.run.queue[0].offer['+extra+']');
  run("chooseCard('"+extra+"')");
  assert(run(`hasBranch(runSkill(${card.id}),${2+Math.floor(card.extra/3)},${card.extra%3})&&runSlots().length===2&&!draftOpen()`));
  action('skill',5);learn(1,1);action('refund');action('reset','one');
  assert(run('!skillPath(5).length&&runSlots().every(s=>s.level===5&&s.evo===1)'),'respec preserves infinite mode cards');
  run("enterZone('camp');enterZone('forest')");
  assert(run('runSkill(0).evo===2&&!runSkill(0).extras&&runSkill(1).level===1'));
  action('skill',1);learn(1,2);action('skill',0);
  action('refund');action('cancel');action('reset','all');
  assert(run('skillPoints()===29&&runSkill(0).evo===2'),'cancel leaves all choices intact');
  action('refund');action('reset','one');
  assert(run('skillPoints()===34&&runSkill(0).level===1&&!runSkill(0).evo&&runSkill(1).branches[0]===2'));
  learn(1,0);assert(run('runSkill(0).branches[0]===0'),'can relearn a different branch');
  action('skill',6);learn(1,1);
  action('refund');action('reset','all');
  assert(run('skillPoints()===35&&!skillPath(6).length&&runSlots().map(s=>s.id).join()==="0,1"&&runSlots().every(s=>s.level===1)'));
  run("state=fresh();state.weapon='staff';state.skillPair=[0,1];state.skillPaths={1:[0,2,2]};setupShot('staff',145);refreshLoadout()");
  assert.equal(run("new Set(skillTree().slice(0,3).flatMap(s=>s.levels.flat().map(b=>b.icon))).size"),36,'base, branches and evolutions use distinct mage icons');
  run("Object.assign(enemies[0],{mark:'灼印',markUntil:99});useSkill(1);resolveAttackHit(attacks[0],enemies[0]);draw()");
  assert(run("enemies[0].mark==='雷缚'&&enemies[0].stun>=3.2&&effects.filter(f=>f.kind==='impactReturn').length===1"),'burning mark adds stun before binding, with one return effect');
  run("finishMap(fieldMaps[0]);finishLine(0);enterZone('forest',110,false,fieldMaps[0].id,true)");
  assert(run("inEndless()"));
  for(let id=0;id<3;id++){
    run(`state.run.slots=[{id:${id},level:5,evo:1,branches:[0,1,2]}];applyCard({kind:'branch',id:${id},extra:7});player.skillCd.fill(0);state.mp=state.maxMp;useSkill(${id});updateAttackQueue(.8);updateAttackQueue(.8)`);
    if(id===0)assert(run("attacks.filter(a=>a.kind==='orbBig').length===3&&attacks[0].group.seal&&attacks[0].group.branch.sealPower===.45"),'extra branch upgrades the seal without firing a fourth bolt');
    else assert.equal(run(`attacks.filter(a=>a.group.skill===${id}&&a.talentEcho).map(a=>a.echoIndex).sort().join()`),'1,2','evolution and extra branch get separate echoes');
    assert(run(`cardInfo({kind:'branch',id:${id},extra:7},0).icon===skillTree()[${id}].levels[3][1].icon`),'card and tree match');
  }
  for(const weapon of ['sword','staff','bow']){
    run(`state=fresh();state.level=35;setThreat('${weapon}');state.skillPaths={4:[2],5:[0,2,0,0,1],6:[2,2,2,0,1]}`);
    assert(run("skillTree().length===7&&skillTree().every(s=>s.levels.map(a=>a.length).join()==='1,3,3,3,2')"));
    run('player.buffs.slow=3;doDodge()');
    assert(run('player.dashCd===0&&!player.buffs.slow&&player.shield>0'));
    run('comboCount=5;countHit(enemies[0])');
    assert(run('classBuff()'));
    run('state.mp=0;comboCount=79;countHit(enemies[0])');
    assert(run('comboTimer===8&&state.mp===state.maxMp&&player.shield>=15'));
    advance(45);
    for(let id=0;id<4;id++){
      run(`setupShot('${weapon}',80,[${id}]);state.skillPair=[${id},${(id+1)%4}];state.skillPaths={${id}:[1,2,1,0,0]};refreshLoadout();useSkill(${id})`);
      if(weapon==='bow'&&id===3){
        assert(run('bowShadow.life===11&&bowShadow.branch.slow===1.5&&bowShadow.branch.controlled===.5'));
        continue;
      }
      run('updateAttackQueue(.5);updateAttackQueue(.32)');
      assert(run('attacks.some(a=>a.group.wide&&a.group.bind&&a.group.execute)'),weapon+' active branches '+id);
    }
  }
  run("enterZone('camp')");
  for(const weapon of ['sword','staff','bow']){
    const descriptions=[];
    for(let id=0;id<4;id++)for(let tier=0;tier<3;tier++)for(let option=0;option<3;option++){
      run(`setupShot('${weapon}',80,[${id}]);Object.assign(runSkill(${id}),{level:4,evo:0,branches:[-1,-1,-1]});runSkill(${id}).branches[${tier}]=${option};useSkill(${id});updateAttackQueue(.8)`);
      const effect=run(`skillBranchEffects(runSkill(${id}))`);
      const description=run(`activeBranches(${id})[${tier}][${option}].description`);
      assert.equal(run(`cardInfo({kind:'branch',id:${id},extra:${tier*3+option}},0).description`),description,'card and skill tree must share the same branch');
      descriptions.push(description);
      assert(description.length>5);
      if(weapon==='bow'&&id===3){
        assert(run('bowShadow&&bowShadow.life>=6'));
        if(effect.slow)assert(run('shadowGroup(attackGroup(1)).branch.slow===1.5'));
        if(effect.shield)assert(run('player.shield>0&&player.shieldTime>=3'));
        continue;
      }
      if(weapon==='bow'&&id===2)run('updateAttackQueue(.32)');
      assert(run(`attacks.some(a=>a.group.skill===${id})`),weapon+' branch casts');
      if(effect.stun)assert(run(`attacks.some(a=>a.group.skill===${id}&&a.stun>=${effect.stun})`));
      if(effect.slow)assert(run(`attacks.some(a=>a.group.skill===${id}&&a.slow>=${effect.slow})`));
      if(effect.echo){run('updateAttackQueue(.8)');assert(run('attacks.some(a=>a.talentEcho)'),weapon+' echo actually appears');}
      run(`{state.hp=20;state.mp=1;player.shield=0;const branchAttack=attacks.find(a=>a.group.skill===${id}&&!a.talentEcho);resolveAttackHit(branchAttack,enemies[0]);}`);
      if(effect.heal)assert(run(`state.hp>=20+Math.ceil(state.maxHp*${effect.heal})`));
      if(effect.mana)assert(run(`state.mp>=1+${effect.mana}`));
      if(effect.shield)assert(run('player.shield>0&&player.shieldTime>=3'));
    }
    assert(new Set(descriptions).size>=33,weapon+' branches must differ between skills');
  }
  for(const dir of [-1,1]){
    run(`setupShot('staff',80,[2]);player.dir=${dir};enemies=[];player.attackCd=99;useSkill(2);globalThis.storm=attacks.find(a=>a.kind==='nova')`);
    assert(run("storm.w===320&&storm.maxLife===1.68&&storm.beats.join()==='0.4,0.55,0.71,0.94'"));
    assert(run(`storm.x+storm.w/2===player.x+player.w/2+${dir}*240`),'untargeted lightning lands ahead in either direction');
    advance(60);assert(run('storm.slammed&&storm.beat===3'),'last ring has landed');
    advance(42);assert(!run('attacks.includes(storm)'),'expanding lightning expires');
  }
  for(const duration of [4,5]){
    const start=calls.length;
    run(`setupShot('staff',80,[]);state.jobUpgrades.staff=${duration===5};castStarfallUltimate(5)`);
    advance(duration*24-2);
    assert.equal(run('enemies[0].hp'),5000,'no damage during the constellation windup');
    advance(3);
    assert(run('enemies[0].hp<5000'),'first impact coincides with the opening of the orrery');
    advance(duration*36);
    assert.equal(calls.slice(start).filter(([,name])=>name==='starPulse').length,duration*2,'star pulses match cast duration');
    assert(run('!starfallUltimate'),'sky clears at the end of the cast');
  }
  run('state.jobUpgrades.staff=false');
  run("setupShot('staff',80,[3]);enemies=[];useSkill(3);globalThis.meteor=attacks.find(a=>a.kind==='meteor')");
  advance(15);assert(!run("effects.some(f=>f.kind==='meteorCrater')"),'no crater before impact');
  advance(30);assert(run("effects.filter(f=>f.kind==='meteorCrater').length===1"),'impact creates one crater');
  advance(30);assert(run("!attacks.includes(meteor)&&effects.some(f=>f.kind==='meteorCrater')"),'crater outlives the explosion');
  advance(180);assert(!run("effects.some(f=>f.kind==='meteorCrater')"),'crater fades without changing terrain');
  console.log('Checked expanding thunder in both directions, timed star pulses and meteor craters');
  console.log('Checked all 108 active branches, actual control, echoes, healing, mana and shields');
  console.log('Checked skill points, branch locks, evolution, both slots, temporary card branches and all three classes');
};
