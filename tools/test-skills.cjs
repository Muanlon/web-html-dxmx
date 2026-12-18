module.exports=({run,advance,assert})=>{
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
  assert(run('state.hp===50+Math.ceil(state.maxHp*.04)&&attacks[0].group.shatter&&attacks[0].w>350'));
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
  run("enterZone('camp');enterZone('forest')");
  assert(run('runSkill(0).evo===2&&!runSkill(0).extras&&runSkill(1).level===1'));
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
      run('updateAttackQueue(.3)');
      assert(run('attacks.some(a=>a.group.wide&&a.group.bind&&a.group.execute)'),weapon+' active branches '+id);
    }
  }
  run("enterZone('camp')");
  console.log('Checked skill points, branch locks, evolution, both slots, temporary card branches and all three classes');
};
