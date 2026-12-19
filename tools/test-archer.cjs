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
  run("archer(1,7);Object.assign(runSkill(1),{level:4,branches:[1,1,0]});useSkill(1)");
  advance(26);assert.equal(run('attacks.length'),6,'extra shards from both upgrades');
  run("archer(-1);useSkill(3);player.x+=40;player.dir=-1;player.attackCd=0;doAttack()");
  advance(3);run('draw()');
  assert(run('attacks.length===2&&attacks.every(a=>a.dir===-1)&&attacks[1].group.shadow&&attacks[1].x-attacks[0].x===62'));
  assert(run('Math.abs(attacks[1].damage/attacks[0].damage-.4)<1e-6'));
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
  run('archer(1);useSkill(3);triggerFinisher(enemies[0])');
  advance(61);run('draw()');
  assert(run("attacks.length===1&&attacks[0].kind==='divine'&&attacks[0].shadowCast&&enemies[0].hp===5000"));
  advance(8);run('draw()');
  assert(run("enemies[0].hp<5000&&!comboCount&&effects.filter(f=>f.kind==='divineCrater').length===1"));
  advance(300);assert(run("!bowShadow&&!effects.some(f=>f.kind==='divineCrater')"));
  run("archer(1);useSkill(3);useSkill(2);enterZone('camp')");
  assert(run('!bowShadow&&!pendingAttacks.length&&!attacks.length'));
  run('archer(1)');
  const interval=run('attackInterval()');
  assert(run('criticalChance(true)>criticalChance(false)&&criticalMultiplier(true)>criticalMultiplier(false)'));
  run('triggerClassPassive()');
  assert(run('criticalChance(true)>.35&&criticalMultiplier(true)>2&&criticalChance(false)===.12'));
  assert.equal(run('attackInterval()'),interval);
  run('perfectDodge(enemies[0])');
  assert(run('attackInterval()')<interval);
  run("enterZone('camp');state=fresh()");
  console.log('Checked triple timing, two-way split targeting, shadow synchronization, single impact and both archer passives');
};
