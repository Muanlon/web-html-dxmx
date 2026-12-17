module.exports=({run,advance,assert,querySelector,calls})=>{
  querySelector('#panel').open=false;
  run('clearControls();running=true;state=fresh()');
  for(const weapon of ['sword','bow','staff']){
    run(`state.weapon='${weapon}';enterZone('forest');enemies=[];player.dash=player.dashCd=0;`);
    assert.ok(run('player.onGround&&player.platformId===0&&insideTemporarySafeArea()&&player.y+player.h===420'));
    run('setClickMoveTarget({x:checkpointX()+450,y:455})');
    advance(175);
    assert.ok(run('!clickMoveTarget&&player.onGround&&Math.abs(player.x+player.w/2-checkpointX()-450)<=9&&player.y+player.h===455'),weapon+' reaches front lane');
    run('setClickMoveTarget({x:checkpointX(),y:checkpointY()})');
    advance(200);
    assert.ok(run('!clickMoveTarget&&player.onGround&&insideTemporarySafeArea()&&player.y+player.h===420'),weapon+' walks back to the stone');
    for(const zone of ['camp','forest','boss']){
      run(`enterZone('${zone}',500,false);enemies=[];player.dash=player.dashCd=0;keys[state.keyBindings.down]=true`);
      const hp=run('state.hp');
      assert.ok(run('doDodge()'));
      run('clearControls()');
      advance(100);
      assert.equal(run('state.hp'),hp,weapon+' downward dodge in '+zone+' costs no fall damage');
      assert.ok(run('player.onGround&&player.platformId===0&&player.y+player.h===(state.zone==="camp"?452:455)'),weapon+' stays grounded in '+zone);
    }
  }
  for(const [pointY,feetY] of [[360,385],[470,455],[407.5,407.5]]){
    run(`setClickMoveTarget({x:player.x+player.w/2,y:${pointY}})`);
    advance(45);
    assert.ok(run(`!clickMoveTarget&&Math.abs(player.y+player.h-${feetY})<.01`),'depth-only click reaches '+feetY);
  }
  run('setClickMoveTarget({x:600,y:455});keys[state.keyBindings.up]=true');
  advance(2);
  assert.ok(run('!clickMoveTarget&&player.y+player.h<407.5'),'manual input cancels click movement');
  run('clearControls();setClickMoveTarget({x:0,y:455})');
  advance(180);
  assert.ok(run('!clickMoveTarget&&player.vx===0&&player.x<=29'),'click beyond left boundary stops at reachable edge');
  run("enterZone('forest',600,false);enemies=[];player.dashCd=2;state.inventory.bounceMushroom=1;useBounceMushroom();player.x=bounceMushrooms[0].x-player.w/2");
  advance(1);
  assert.ok(run("player.dashCd===0&&player.onGround&&bounceMushrooms[0].triggered&&state.inventory.bounceMushroom===0"),'spring refreshes dodge on foot');
  run("player.inv=0;player.dashCd=2;state.inventory.advancedBounceMushroom=1;useBounceMushroom(true);player.x=bounceMushrooms.at(-1).x-player.w/2");
  advance(1);
  assert.ok(run("player.dashCd===0&&player.onGround&&player.inv>.5&&bounceMushrooms.at(-1).triggered"),'advanced spring also grants brief protection');
  run("state.inventory.corrosivePotion=1;useCorrosivePotion();enemies=[makeEnemy(corrosionPool.x,'mush'),makeEnemy(corrosionPool.x+300,'mush')]");
  advance(1);
  assert.ok(run('enemies[0].slow>0&&!enemies[1].slow&&state.inventory.corrosivePotion===0&&player.onGround'),'only enemies in the pool are slowed');
  run("corrosionPool.life=.001;enemies=[]");
  advance(1);
  assert.ok(run("!corrosionPool"),'pool expires');
  run("state.mapEdits[state.fieldMapId]={platforms:[{kind:'ground'},{spawnPoint:true,x:150,y:294,w:220}],checkpoint:{x:260,y:294},decor:[{x:180,y:300,platformId:1},{x:210,y:385,platformId:-1}]};enterZone('forest',110,false)");
  assert.ok(run("platforms().length===1&&checkpointX()===zoneWidth/2&&checkpointY()===420&&foregroundDecor.length===1&&foregroundDecor[0].x===210"),'old edits retain placed ground decor without reviving the ledge');
  run("enterZone('boss',100,false)");
  assert.ok(run("platforms().length===1&&clickableAt(45,370).kind==='bossExit'"),'boss arena is flat and exit tappable');
  querySelector('#prompt').onclick();
  assert.ok(run("state.zone==='camp'"));
  assert.ok(run("campNpcs.every(n=>clickableAt(n.x,n.y-55)?.npc===n)&&clickableAt(CAMP_STONE_X,CAMP_STONE_Y-60)?.kind==='campStone'"),'camp NPCs and portal clickable');
  console.log('Checked downward dodges in all zones, click depth, spawn return and manual movement override');
};
