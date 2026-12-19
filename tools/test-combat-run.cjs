module.exports=({run,advance,assert,querySelector})=>{
  querySelector('#panel').open=false;
  run("running=true;clearControls();state=fresh()");
  for(const weapon of ['sword','staff','bow']){
    for(let id=0;id<4;id++){
      let base;
      for(const [level,evo] of [[1,0],[2,0],[3,0],[4,0],[5,1],[5,2]]){
        const name=[weapon,id,level,evo].join('/');
        run(`setupShot('${weapon}',92,[${id}]);Object.assign(runSkill(${id}),{level:${level},evo:${evo}});useSkill(${id})`);
        const cooldown=run(`player.skillCd[${id}]`);
        if(level===1)base=cooldown;
        assert(base>0&&Math.abs(cooldown-base*(level>=4?.85:1))<.00001,name+' cooldown');
        advance(4);
        if(weapon==='bow'&&id===2){
          assert(run('!attacks.length'));
          run('updateAttackQueue(.32);updateAttackQueue(.32)');
          const shots=(level===1?9:evo===1?15:12)*(level<3?1:evo===1?3:2);
          assert.equal(run('attacks[0].arrows.length'),shots,name+' number of arrows');
        }
        if(weapon==='bow'&&id===3){
          assert(run('bowShadow&&!attacks.length&&!player.dash'));
          run('player.attackCd=0;doAttack()');
        }
        if(evo)run('draw()');
        advance(86);
        assert(run('enemies[0].hp<5000&&comboCount>0&&comboCount<=5'),name+' damage and combo cap');
      }
    }
    run(`setupShot('${weapon}',94,[]);state.jobs.${weapon}=true;state.mp=0;player.skillCd[4]=20;state.run.passive=2;
      useSkill(0);useSkill(4);comboCount=49;countHit(enemies[0]);`);
    assert(run('!attacks.length&&!pendingAttacks.length&&Math.max(player.buffs.swordFury,player.buffs.staffGrace,player.buffs.bowFocus)===8'));
    run('comboCount=49;player.buffs.swordFury=player.buffs.staffGrace=player.buffs.bowFocus=0;countHit(enemies[0])');
    assert(run('!(player.buffs.swordFury||player.buffs.staffGrace||player.buffs.bowFocus)'),'no double trigger');
    assert(run("nextComboBonus().includes('再 25 连')&&nextComboBonus().includes(comboBonuses[75])"));
    run("comboCount=38");
    assert(run("nextComboBonus().includes('再 37 连')"),'lost hits cannot re-trigger fifty');
    run('comboCount=74;countHit(enemies[0])');assert.equal(run('comboBurst'),5);
    assert(run("nextComboBonus().includes(skillNames()[4])"));
    run('comboCount=99;countHit(enemies[0])');
    assert(run('attacks.length||pendingAttacks.length'),'100 hits bypass MP and cooldown');
    advance(75);
    assert.equal(run('comboCount'),100,'ultimate never feeds itself');
    run('comboCount=149;countHit(enemies[0])');
    assert(run('Math.max(player.buffs.swordFury,player.buffs.staffGrace,player.buffs.bowFocus)===8'));
  }
  run("state=fresh();setupShot('bow',110,[]);state.run.attack=3;state.talents.bow.multishot=5;comboCount=49;countHit(enemies[0]);doAttack()");
  advance(3);assert(run('Math.abs(attacks[0].damage-attackPower()*1.24*1.4)<.001'));
  advance(40);assert.equal(run('comboCount'),51,'single basic arrow even at maximum quickbow rank');
  run("setupShot('bow',110,[]);state.talents.bow.windQuiver=5;comboCount=59;doAttack()");
  const fifth=run('player.attackCd');
  run('comboCount=60;player.attackCd=0;doAttack()');
  assert(fifth>0&&Math.abs(run('player.attackCd')-fifth*1.65/1.15)<.00001,'wind quiver cycles at five stacks');
  run("setupShot('bow',130,[1,2]);state.talents.bow.barrage=state.talents.bow.skyNet=1;comboCount=29;countHit(enemies[0])");
  assert(run("attacks.some(a=>a.kind==='rain'&&a.gearProc)&&pendingAttacks.length===3"));
  advance(70);assert.equal(run('comboCount'),30,'combo talents cannot feed themselves');
  run("player.skillCd[2]=5;useSkill(1)");advance(34);
  assert(run('player.skillCd[2]<4&&player.skillCd[2]>3'),'split arrow shortens rain once');
  run("setupShot('sword',100,[0]);state.talents.sword.prison=state.talents.sword.resonance=5;comboCount=14;countHit(enemies[0]);useSkill(0)");
  assert(run('attacks[0].group.prison&&attacks[0].group.echo===.6&&!player.talentCounters.echo'));
  run("setupShot('staff',100,[2]);state.talents.staff.absoluteZero=1;comboCount=14;countHit(enemies[0]);useSkill(2)");
  assert(run('attacks[0].stun>=1.8&&!player.talentCounters.freeze'));
  run("enterZone('camp');state=fresh()");
  console.log('Checked all 12 skills over 72 builds, 24 evolutions, buff stacking, free finishers and recursion limits');
};
