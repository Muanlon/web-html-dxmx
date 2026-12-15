// Exercise the production input, damage and rendering paths in render-check's isolated VM.
module.exports=({run,advance,assert})=>{
  run(`clearControls();$('#panel').open=false;state=fresh();state.unlockedSkills=4;state.maxMp=999;running=true;
    function setThreat(weapon,lead=.14){
      setupShot(weapon,28);
      player.inv=player.dashCd=0;player.skillCd.fill(3);
      const e=enemies[0],animation=monsterAnimations[e.monsterId]||defaultMonsterAnimation;
      beginEnemyAttack(e,animation,-1);
      e.attackTime=e.attackDuration*(1-animation.hitAt)+lead;
    }`);
  for(const invalid of ['state.auto=true','player.inv=.2','enemies[0].stun=.3','enemies[0].dead=true',
    'enemies[0].attackTime+=.1','enemies[0].attackTime-=.2','enemies[0].x+=200','enemies[0].floorY-=25',
    'enemies[0].attackHitPending=false','player.safeExitUntil=Date.now()+1000','doDodge(1)']){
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
    assert.ok(run('!perfectSlow&&state.hp===state.maxHp&&enemies[0].hp<5000'));
    assert.equal(run('comboCount'),weapon==='bow'?3:1,weapon+' perfect counter');
  }
  for(const [weapon,range,first,second,mark] of [
    ['sword',64,0,1,'剑痕'],['bow',110,0,2,'风印'],['staff',170,0,3,'凝霜'],['staff',112,3,2,'灼热']
  ]){
    run(`setupShot('${weapon}',${range});pressAction(${first})`);
    advance(first===3?42:23);run('draw()');
    assert.equal(run('enemies[0].mark'),mark);
    if(weapon!=='staff'){
      run(weapon==='sword'?'pressAction(2)':'pressAction(1)');advance(25);
      assert.equal(run('enemies[0].mark'),mark);
      assert.equal(run('comboCount'),weapon==='sword'?2:4);
    }
    run(`pressAction(${second})`);advance(second===3?42:16);
    assert.ok(run("!enemies[0].mark&&effects.some(f=>f.kind==='battleCue')"),weapon+' consumes a mark');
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
  reach(10);run('doAttack();attacks=[]');
  assert.ok(run('Math.abs(player.attackCd-.34/1.05)<1e-6'));
  reach(20);run('player.skillCd[0]=2;update(.1)');
  assert.ok(run('Math.abs(player.skillCd[0]-1.885)<1e-6'));
  reach(30);assert.ok(Math.abs(run('criticalChance()')-crit-.08)<1e-6);
  reach(50);assert.equal(run('testContact(enemies[0])'),Math.round(normal*1.2));
  run('playerHit(15,player.x+100)');
  assert.equal(run('comboCount'),38);
  run('tickCombo(1.7)');
  assert.ok(run('comboCount>0&&comboCount<38'));
  for(const weapon of ['sword','bow','staff']){
    run(`setupShot('${weapon}',90);comboCount=99;testContact(enemies[0]);draw()`);
    advance(40);
    assert.equal(run('comboCount'),weapon==='bow'?105:101,weapon+' 100-hit finisher');
  }
  run("enterZone('camp',110,false)");
  assert.ok(run('!comboCount&&!comboBurst&&!perfectSlow&&!pendingAttacks.length'));
  console.log('Checked manual dodge windows, counters, marks, broken cores and all combo thresholds');
};
