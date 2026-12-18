module.exports=({run,advance,assert,querySelector})=>{
  const panel=querySelector('#panel');
  const open=()=>{
    run("player.x=explorationSites.at(-1).x-player.w/2;camera=targetCameraX();updateExploration(.01);activateWorldTarget(clickableAt(player.x+player.w/2,330))");
    assert(panel.open);
  };
  const pick=action=>{
    assert(querySelector('#panelBody').innerHTML.includes('data-explore="'+action+'"'));
    run("handleExplorationAction('"+action+"')");
  };
  panel.open=false;
  run(`state=fresh();running=true;clearControls();enterZone('forest',900,false);enemies=[];
    state.fieldKills.c1s1m1=FIELD_KILL_GOAL;markRecovery('elite');markRecovery('event');
    player.inv=120;player.vx=player.vy=0;player.dash=0;`);
  assert(!run("explorationSites.some(s=>s.kind==='trial')"));
  open();pick('enter');pick('chest');
  assert(run('state.exploration.c1s1m1.chestRoll'),'stone chest reserves a refresh for endless mode');
  run('updateExploration(.01)');
  assert(!run("explorationSites.some(s=>s.kind==='trial')"));
  open();pick('bonus');advance(2);
  const core=run('state.core'),channel=run('JSON.stringify(channelState())'),xp=run('state.xp');
  const start=()=>{open();pick('guard');advance(100);run('draw()')};
  const win=(damage=false)=>{
    start();
    if(damage){
      run('enemies[0].x=guardTrial.site.x-enemies[0].w/2');
      advance(3);run('draw()');
      assert(run('guardTrial.integrity<100&&guardTrial.breached'));
    }
    for(const count of [2,3,2]){
      assert.equal(run("enemies.filter(e=>e.expedition?.kind==='trial'&&!e.dead).length"),count);
      run("enemies.filter(e=>e.expedition?.kind==='trial'&&!e.dead).forEach(e=>damageEnemy(e,1e6))");
      advance(100);run('draw()');
    }
  };
  win(true);
  assert(!run("state.cosmetics.titles.includes('guardian')"),'any crystal damage forfeits the title');
  const best=run("state.exploration.c1s1m1.guardBest");
  assert(best>0&&best<60);
  assert.equal(run("state.core"),core+2);
  assert.equal(run("JSON.stringify(channelState())"),channel);
  assert(run("state.fieldKills.c1s1m1===FIELD_KILL_GOAL&&state.eliteKills===0&&!drops.length"));
  assert.equal(run('state.xp'),xp);
  win();assert.equal(run("state.core"),core+2,'replay gives no second first-clear reward');
  assert(run("state.exploration.c1s1m1.guardWins===2&&trialRecordHtml().includes('荧露入口')"));
  assert(run("state.exploration.c1s1m1.guardPerfect&&state.cosmetics.titles.includes('guardian')&&state.cosmetics.title==='rookie'"));
  const fastest=run('state.exploration.c1s1m1.guardBest');
  assert(fastest<=best);
  start();open();
  const paused=run('guardTrial.elapsed');
  advance(45);
  assert.equal(run('guardTrial.elapsed'),paused);
  pick('resume');advance(1);assert(run('guardTrial.elapsed')>paused);
  open();pick('retreat');
  assert(run('!guardTrial&&!enemies.length'));
  start();run('player.x-=470');advance(1);
  assert(run('!guardTrial&&!enemies.length'));
  start();run('state.auto=true');advance(1);
  assert(run('!guardTrial&&!enemies.length'));
  run('state.auto=false');start();
  run('guardTrial.elapsed=59.99');advance(2);
  assert(run('!guardTrial&&!enemies.length'));
  start();
  run('guardTrial.integrity=.01;enemies[0].x=guardTrial.site.x-enemies[0].w/2');advance(1);
  assert(run('!guardTrial&&!enemies.length'));
  start();run("enterZone('camp',560,false)");
  assert(run("!guardTrial&&!enemies.length&&state.exploration.c1s1m1.guardWins===2"));
  assert.equal(run("state.exploration.c1s1m1.guardBest"),fastest);
  run("enterZone('forest',900,false)");
  assert(run("explorationSites.filter(s=>s.kind==='trial').length===1"));
  assert(!run("endlessUnlocked(activeFieldMap())"),'guard alone is insufficient');
  run("advanceMapActivity(activeFieldMap(),'hunt',5);markRecovery('elite');state.bossCleared=['verdant'];state.endlessQuests.verdant={step:3};enterZone('forest',110,false,state.fieldMapId,true)");
  assert(run("inEndless()&&state.run.rolls===draftRolls()+1"));
  run("enterZone('camp');enterZone('forest',110,false,state.fieldMapId,true)");
  assert(run("state.run.rolls===draftRolls()"),'only the first endless run gets the chest bonus');
  console.log('Checked three-wave defense, replay rewards, exits, breach, timeout and auto cancellation');
};
