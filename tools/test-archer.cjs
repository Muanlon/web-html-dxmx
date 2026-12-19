module.exports=({run,advance,assert})=>{
  run(`function archer(dir,count=1){
    state=fresh();state.maxMp=999;state.jobs.bow=true;
    setupShot('bow',100,[0,1,2,3]);player.dir=dir;
    const first=enemies[0],cx=player.x+player.w/2;
    enemies=Array.from({length:count},(_,i)=>{
      const x=cx+dir*(100+i*50)-first.w/2;
      return {...first,x,minX:x-1,maxX:x+1,hpLosses:[],vx:0,stun:5};
    });
    player.autoTarget=enemies[0];
  }`);
  run('archer(1);useSkill(0)');
  advance(2);assert.equal(run('attacks.length'),0);
  advance(1);assert.equal(run('attacks[0].kind'),'triple');
  advance(21);assert(run('comboCount===2&&!enemies[0].mark&&pendingAttacks.length===1'));
  advance(5);assert(run("attacks[0].kind==='heavy'&&attacks[0].knock===68"));
  advance(8);assert(run("comboCount===3&&enemies[0].mark==='风印'"));
  for(const dir of [-1,1]){
    for(const evo of [0,1,2]){
      run(`archer(${dir},7);Object.assign(runSkill(1),{evo:${evo},level:${evo?5:1},branches:[2,1,2]});
        enemies.reverse();useSkill(1)`);
      advance(19);assert(run('!attacks.length&&!comboCount'),'no split before release');
      advance(6);assert(run("comboCount===1&&enemies[6].hp<5000&&enemies.slice(0,6).every(e=>e.hp===5000)"));
      assert.equal(run("attacks.filter(a=>a.kind==='shard').length"),evo===2?6:3);
      advance(13);run('draw()');
      assert.equal(run('attacks.some(a=>a.secondary)'),evo===1,'only the fork evolution splits twice');
      advance(60);
      assert.equal(run('enemies.filter(e=>e.hp<5000).length'),evo?7:4,'each shard seeks a different enemy behind the hit');
      assert(run('!attacks.length&&!pendingAttacks.length'));
    }
  }
  for(const evo of [0,1]){
    const element=evo?'frost':'lightning',control=evo?'frozen':'paralyzed';
    run(`archer(1,6);state.skillPaths={6:[0,1,1,0,${evo}]};
      for(const e of enemies)Object.assign(e,{stun:0,patrolPause:10,patrolTargetLane:0,attackCd:10});
      triggerFinisher(enemies[0])`);
    advance(65);
    assert(run(`attacks[0].element==='${element}'&&enemies.every(e=>e.hp===5000)`));
    advance(1);
    assert(run(`enemies[0].${control}===2&&enemies[0].stun===2&&enemies[2].hp<5000&&enemies[3].hp===5000`),'center control and high damage on impact');
    advance(8);run('draw()');
    assert(run('enemies[4].hp===5000&&!enemies[4].chill'),'outside the elemental wave');
    if(evo){
      assert(run('enemies[3].chill===3&&enemies[3].slow===3&&!enemies[3].frozen'));
      run('enemies[3].attackCd=2;enemies[3].attackDuration=enemies[3].attackTime=1');
      advance(30);
      assert(run('Math.abs(enemies[3].attackCd-1.7)<.001&&Math.abs(enemies[3].attackTime-.7)<.001'),'chill slows cooldown and windup');
    }else{
      assert(run('enemies[2].hp<enemies[0].hp&&enemies[3].hp<5000&&!comboCount'),'additional shock also reaches beyond the crater');
      advance(30);
    }
    advance(81);assert(run(`enemies[0].${control}>0`));
    advance(2);assert(run(`!enemies[0].${control}&&!enemies[0].stun`),'two seconds without stacking the stun');
    advance(68);assert(run('!enemies[3].chill&&!enemies[3].slow'));
    run(`archer(-1);state.skillPaths={6:[0,1,1,0,${evo}]};useSkill(3);triggerFinisher(enemies[0])`);
    advance(66);run('draw()');
    assert(run(`effects.filter(f=>f.kind==='divineCrater'&&f.element==='${element}').length===2&&
      attacks.some(a=>a.group.shadow&&a.element==='${element}'&&a.color==='rgba(0,0,0,0.8)')`),'shadow inherits the element and retains its own ink');
    run("enterZone('camp')");
    assert(run('!pendingAttacks.length'),'changing maps cancels the delayed wave');
  }
  run("archer(1,7);Object.assign(runSkill(1),{level:4,branches:[1,1,0]});useSkill(1)");
  advance(26);assert.equal(run('attacks.length'),6,'extra shards from both upgrades');
  run("archer(-1);useSkill(3);player.x+=40;player.dir=-1;player.attackCd=0;doAttack()");
  advance(3);run('draw()');
  assert(run('attacks.length===2&&attacks.every(a=>a.dir===-1)&&attacks[1].group.shadow&&attacks[1].x-attacks[0].x===62'));
  assert(run('Math.abs(attacks[1].damage/attacks[0].damage-.4)<1e-6'));
  assert(run("effects.some(f=>f.kind==='bowShot'&&f.shadow)"));
  run("perfectDodge(enemies[0]);player.dashCd=0;doDodge(1);draw()");
  assert(run("effects.some(f=>f.kind==='afterimage'&&f.shadow)&&effects.some(f=>f.kind==='bowLift'&&f.shadow)"));
  run("archer(1);useSkill(3);useSkill(0);player.dir=-1");
  advance(29);
  assert(run("heroFacing()===1&&attacks.length===2&&attacks.every(a=>a.kind==='heavy'&&a.dir===1)&&attacks[0].x-attacks[1].x===62"));
  advance(20);assert(run('heroFacing()===-1'));
  for(let i=0;i<3;i++){
    run(`archer(1,4);useSkill(3);useSkill(${i})`);
    assert(run('state.mp===999-skillCost(3)-skillCost('+i+')'),'one MP cost');
    advance([3,20,41][i]);
    assert(run('attacks.length===2&&attacks[0].kind===attacks[1].kind&&attacks[1].group.shadow&&attacks[1].group.passive'));
    advance(95);
    assert.equal(run('comboCount'),[3,4,4][i],'clone cannot recursively trigger combo');
  }
  for(const dir of [-1,1]){
    run(`archer(${dir});useSkill(3);triggerFinisher(enemies[0])`);
    advance(31);
    assert(run("effects.filter(f=>f.kind==='bowLaunch'&&f.style==='divine').length===2"));
    advance(30);run('draw()');
    assert(run("attacks.length===2&&attacks.every(a=>a.kind==='divine')&&enemies[0].hp===5000"),'two independent arrows before impact');
    assert(run('!attacks[0].group.shadow&&attacks[1].group.shadow&&Math.abs(attacks[1].damage/attacks[0].damage-.4)<1e-6'));
    assert(run('(attacks[1].x-attacks[0].x)*player.dir>50&&attacks[0].life===attacks[1].life'));
    advance(8);run('draw()');
    assert(run("enemies[0].hp<5000&&!comboCount&&attacks.length===2&&attacks.every(a=>a.hits.has(enemies[0]))"));
    assert(run("effects.filter(f=>f.kind==='divineCrater').length===2&&effects.some(f=>f.kind==='divineCrater'&&f.shadow)"));
  }
  advance(310);assert(run("!bowShadow&&!effects.some(f=>f.kind==='divineCrater')"));
  run("triggerFinisher(enemies[0])");advance(61);
  assert(run("attacks.length===1&&attacks[0].kind==='divine'&&!attacks[0].group.shadow"));
  for(const dir of [-1,1]){
    run(`archer(${dir});player.x=player.dir===1?zoneWidth-160:120;enemies[0].x=(player.dir===1?zoneWidth-32:32)-enemies[0].w/2;
      useSkill(3);triggerFinisher(enemies[0]);updateAttackQueue(.48)`);
    assert(run('attacks.length===2&&attacks.every(a=>a.x+a.w/2>=20&&a.x+a.w/2<=zoneWidth-20)&&(attacks[0].x-attacks[1].x)*player.dir>50'));
  }
  run("archer(1);state.skillPaths={6:[0,0]};useSkill(3);triggerFinisher(enemies[0])");
  advance(73);run("draw()");
  assert(run("attacks.filter(a=>a.kind==='nova').length===2&&attacks.some(a=>a.kind==='nova'&&a.group.shadow)"));
  advance(60);assert(run("!attacks.length&&!comboCount"));
  run("archer(-1);state.jobs.bow=false;useSkill(3);triggerFinisher(enemies[0])");
  advance(5);assert(run("attacks.length===2&&attacks[1].group.shadow"));
  advance(55);assert(run("!attacks.length&&!comboCount&&enemies[0].hp<5000"));
  run("archer(1);useSkill(3);state.talents.bow.barrage=state.talents.bow.skyNet=1;comboCount=29;countHit(enemies[0])");
  advance(11);
  assert(run("attacks.filter(a=>a.kind==='rain').length===2&&attacks.filter(a=>a.kind==='arrow').length===6&&attacks.filter(a=>a.group.shadow).length===4"));
  advance(80);assert.equal(run('comboCount'),30,'mirrored talent attacks cannot feed themselves');
  run("archer(1,2);useSkill(3);state.equipment.armor={trait:'chain'};gearOnHit({kind:'arrow',group:attackGroup(1)},enemies[0],10,false)");
  assert(run("attacks.length===2&&attacks[1].group.shadow&&attacks.every(a=>a.gearProc&&a.target===enemies[1])"));
  advance(35);assert(run("!attacks.length&&!comboCount"));
  run("state.equipment.armor={trait:'shadow'};gearDodge(-1);draw()");
  assert(run("attacks.length===2&&attacks[1].group.shadow&&attacks.every(a=>a.kind==='slash')"));
  run("archer(1);useSkill(3);useSkill(2);enterZone('camp')");
  assert(run('!bowShadow&&!pendingAttacks.length&&!attacks.length'));
  run("archer(1);state.run.stationaryShadow=1;useSkill(3)");
  assert(run("bowShadow&&!bowShadow.stationary"),'the extra shadow is exclusive to infinite mode');
  for(const dir of [-1,1]){
    run(`archer(${dir},2);state.run.endless=true;state.run.slots=[runSkill(0),runSkill(3)];useSkill(3);applyCard({kind:'boost',key:'stationaryShadow'})`);
    const anchor=run('bowShadow.stationary.x');
    run(`player.x+=${dir}*450;player.laneOffset=8`);
    advance(7);run('draw()');
    assert(run(`bowShadow.stationary.x===${anchor}&&attacks.length===1&&attacks[0].originX===${anchor}&&attacks[0].target===enemies[0]&&attacks[0].group.shadow`),'the second shadow independently targets the closest enemy');
    run(`player.x+=${dir}*zoneWidth`);advance(2);
    assert(run(`bowShadow.stationary.x===${anchor}&&attacks[0].originX===${anchor}+${dir}*zoneWidth`),'the sentry stays anchored across laps');
    advance(12);
    assert(run("enemies[0].hp<5000&&enemies[1].hp===5000&&!comboCount"));
    run("player.skillCd[3]=0;useSkill(3)");
    assert(run(`bowShadow.stationary.x!==${anchor}`),'recasting moves the single sentry');
    run("state.run.slots.pop()");advance(1);
    assert(run('!bowShadow.stationary'),'removing the summon skill stops the extra shadow');
  }
  run('archer(1)');
  const interval=run('attackInterval()');
  assert(run('criticalChance(true)>criticalChance(false)&&criticalMultiplier(true)>criticalMultiplier(false)'));
  run('triggerClassPassive()');
  assert(run('criticalChance(true)>.35&&criticalMultiplier(true)>2&&criticalChance(false)===.12'));
  assert.equal(run('attackInterval()'),interval);
  run('perfectDodge(enemies[0])');
  assert(run('attackInterval()')<interval);
  run("enterZone('camp');state=fresh()");
  console.log('Checked triple timing, two-way split targeting, shadow synchronization, twin impacts and both archer passives');
};
