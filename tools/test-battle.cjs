// Exercise the production input, damage and rendering paths in render-check's isolated VM.
module.exports=({run,advance,assert})=>{
  run(`clearControls();$('#panel').open=false;state=fresh();state.maxMp=999;running=true;
    function setThreat(weapon,lead=.14){
      setupShot(weapon,28);
      player.inv=player.dashCd=0;player.skillCd.fill(3);
      const e=enemies[0],animation=monsterAnimations[e.monsterId]||defaultMonsterAnimation;
      beginEnemyAttack(e,animation,-1);
      e.attackTime=e.attackDuration*(1-animation.hitAt)+lead;
    }`);
  for(const invalid of ['state.auto=true','player.inv=.2','enemies[0].stun=.3','enemies[0].dead=true',
    'enemies[0].attackTime+=.1','enemies[0].attackTime-=.2','enemies[0].x+=200','enemies[0].floorY-=25',
    'enemies[0].attackHitPending=false','doDodge(1)']){
    run("state.auto=false;setThreat('bow');"+invalid+";doDodge()");
    assert.ok(run('!perfectSlow&&!pendingAttacks.length&&player.skillCd[0]===3'),invalid);
  }
  for(const weapon of ['sword','bow','staff']){
    run(`setThreat('${weapon}');pressAction('dash');draw()`);
    assert.ok(run("perfectSlow>0&&player.skillCd[0]===2.2&&player.skillCd[4]===3&&!imminentStrike(enemies[0])"));
    const time=run('player.animTime');
    advance(6);run('draw()');
    assert.ok(run('player.animTime')-time<.06,'brief slow motion');
    advance(31);run('draw()');
    assert.ok(run('!perfectSlow&&state.hp===state.maxHp'));
    if(weapon==='bow')assert.ok(run('player.buffs.bowHaste>0&&enemies[0].hp===5000&&!comboCount'),'swift accelerates basics without a free volley');
    else assert.ok(run('enemies[0].hp<5000&&comboCount===1'),weapon+' perfect counter');
  }
  for(const [weapon,range,first,second,mark] of [
    ['sword',64,0,1,'剑痕'],['bow',110,0,2,'风印'],['staff',170,0,3,'灼印'],['staff',112,3,2,'灼热']
  ]){
    run(`setupShot('${weapon}',${range},[${first},${second}]);pressAction('attack')`);
    advance(weapon==='bow'?40:first===3?42:31);run('draw()');
    assert.equal(run('enemies[0].mark'),mark);
    run("pressAction('attack')");advance(weapon==='bow'?52:second===3?42:weapon==='staff'?27:16);
    assert.ok(run("!enemies[0].mark&&effects.some(f=>f.kind==='battleCue')"),weapon+' consumes a mark');
  }
  // The alternative mark follow-ups now occupy a separate two-slot build.
  for(const [weapon,skill,mark,hits] of [['sword',2,'剑痕',2],['bow',1,'风印',4]]){
    run(`setupShot('${weapon}',64,[0,${skill}]);pressAction('attack')`);advance(weapon==='bow'?40:31);
    run("pressAction('attack')");advance(25);
    assert.equal(run('enemies[0].mark'),mark);
    assert.equal(run('comboCount'),hits);
  }
  run(`function testContact(e,y=e.y+e.h*.6){
      const hp=e.hp;
      resolveAttackHit({kind:'slash',x:e.x,y,w:e.w,h:8,damage:100,criticalBonus:-1,dir:1,stun:0,slow:0,
        hits:new Set(),group:attackGroup(1),originX:player.x,color:'#ffda94'},e);
      return hp-e.hp;
    }`);
  for(const type of ['elite','boss']){
    run(`setupShot('sword',100);enemies=[makeEnemy(player.x+100,'${type}')];enemies[0].poise=1`);
    const normal=run('testContact(enemies[0])'),body=run('testContact(enemies[0],enemies[0].y)');
    const core=run('testContact(enemies[0])');run('draw()');
    assert.ok(core>body&&body>normal&&run('enemies[0].stun===4&&!enemies[0].poise'),type+' weak point');
  }
  run("setupShot('sword',120);player.inv=0;enemies[0].hp=enemies[0].maxHp=50000");
  const normal=run('testContact(enemies[0])'),crit=run('criticalChance()');
  const reach=n=>run('for(let n=comboCount;n<'+n+';n++)testContact(enemies[0]);draw()');
  reach(8);assert.equal(run('player.buffs.swordFury'),4,'first passive before the 50-hit cycle');
  run('player.buffs.swordFury=0');
  reach(10);run('doAttack();attacks=[]');
  assert.ok(run('Math.abs(player.attackCd-.34/1.05)<1e-6'));
  reach(20);run('player.skillCd[0]=2;update(.1)');
  assert.ok(run('Math.abs(player.skillCd[0]-1.885)<1e-6'));
  reach(30);assert.ok(Math.abs(run('criticalChance()')-crit-.08)<1e-6);
  assert.match(run("renderBuffs();$('#buffHud').innerHTML"),/攻速 \+5%.*技能恢复 \+15%.*暴击 \+8%/);
  const power=run("attackPower()");
  reach(50);assert.equal(run("player.buffs.swordFury"),6);
  assert.equal(run("attackPower()"),Math.round(power*1.25));run('testContact(enemies[0])');
  run('playerHit(15,player.x+100)');
  assert.equal(run('comboCount'),38);
  run('tickCombo(3.1)');
  assert.ok(run('comboCount>0&&comboCount<38'));
  for(const weapon of ['sword','bow','staff']){
    run(`setupShot('${weapon}',90);comboCount=99;testContact(enemies[0]);draw()`);
    advance(40);
    assert.equal(run('comboCount'),100,weapon+' finisher cannot feed itself');
  }
  run(`function flank(weapon,auto,offset=-45,type='mush',lane=0){
    clearControls();state=fresh();setupShot(weapon,weapon==='sword'?70:180,[]);
    state.auto=auto;player.inv=player.dashCd=0;player.autoTurnCd=.28;
    const e=makeEnemy(player.x+offset,type);
    Object.assign(e,{x:player.x+player.w/2+offset-e.w/2,laneOffset:lane,floorY:player.y+player.h+lane,hp:5000,maxHp:5000});
    enemies.push(e);const motion=monsterAnimations[e.monsterId]||defaultMonsterAnimation;
    beginEnemyAttack(e,motion,1);e.attackTime=e.attackDuration*(1-motion.hitAt)+.01;
  }`);
  for(const weapon of ['sword','bow','staff']){
    for(const auto of [true,false]){
      run(`flank('${weapon}',${auto});player.attackCd=.05`);
      advance(1);assert.ok(run('state.hp<state.maxHp'));
      if(!auto)run("heldAttack=1");
      advance(16);
      assert.ok(run("enemies[1].hp<5000&&enemies[0].hp===5000&&player.dir===-1"),weapon+' counters a close attacker behind '+auto);
      if(auto)assert.ok(run('player.autoTarget===enemies[1]'));
    }
  }
  for(const invalid of ['enemies[1].attackHitPending=false','enemies[1].evaded=true','player.inv=.3']){
    run("flank('bow',true);player.attackCd=.2;"+invalid);advance(3);
    assert.ok(run('player.autoTarget===enemies[0]&&state.hp===state.maxHp'),invalid);
  }
  run("flank('bow',false);enemies[0].x=player.x-15");advance(1);
  run("pressAction('attack')");advance(5);
  assert.ok(run('enemies[1].hp<5000&&enemies[0].hp===5000'),'attacker wins overlapping hit boxes');
  for(const [weapon,skill] of [['bow',2],['staff',1],['staff',3]]){
    run(`flank('${weapon}',false,-17);state.run.slots=[{id:${skill},level:1,evo:0}]`);
    advance(1);run("pressAction('attack')");advance(weapon==='bow'?54:43);
    assert.ok(run('enemies[1].hp<5000'),'point-blank counter '+weapon+' '+skill);
  }
  for(const [dx,dy,priority] of [[-100,0,true],[-101,0,false],[-100,12,false]]){
    run(`flank('bow',true,${dx},'boss',${dy});player.attackCd=2`);advance(2);
    assert.ok(run(`state.hp<state.maxHp&&player.autoTarget===enemies[${priority?1:0}]`),'100-unit radius '+dx+','+dy);
  }
  for(const change of ['enemies[1].dead=true','enemies[1].x-=130','enemies[1].attackCd=10']){
    run("flank('bow',true);player.attackCd=2");advance(2);
    run(change);advance(change.includes('attackCd')?65:1);
    assert.ok(run('player.autoTarget===enemies[0]'),'resume previous target '+change);
  }
  run("flank('bow',false);heldAttack=1;player.attackCd=.1");advance(18);
  assert.ok(run('player.dir===-1'));
  run('enemies[1].dead=true');advance(31);
  assert.ok(run('player.dir===1&&enemies[0].hp<5000'),'held attack resumes its original aim after the attacker falls');
  run("flank('bow',false)");advance(1);run("keys[state.keyBindings.right]=true;pressAction('attack')");
  assert.ok(run('player.dir===1'),'manual aim takes precedence');
  run('clearControls()');
  run("enterZone('camp',110,false)");
  assert.ok(run('!comboCount&&!comboBurst&&!perfectSlow&&!pendingAttacks.length'));
  console.log('Checked manual dodge windows, counters, marks, broken cores and all combo thresholds');
};
