module.exports=({run,advance,assert,querySelector,calls})=>{
  querySelector('#panel').open=false;
  run('clearControls();running=true;state=fresh()');
  for(const weapon of ['sword','bow','staff']){
    run(`state.weapon='${weapon}';enterZone('forest');enemies=[];player.dash=player.dashCd=0;`);
    assert.ok(run('player.onGround&&player.platformId===0&&player.x+player.w/2===zoneWidth/2&&player.y+player.h===420'));
    run('setClickMoveTarget({x:zoneWidth/2+450,y:455})');
    advance(175);
    assert.ok(run('!clickMoveTarget&&player.onGround&&Math.abs(player.x+player.w/2-zoneWidth/2-450)<=9&&player.y+player.h===455'),weapon+' reaches front lane');
    run('setClickMoveTarget({x:zoneWidth/2,y:420})');
    advance(200);
    assert.ok(run('!clickMoveTarget&&player.onGround&&Math.abs(player.x+player.w/2-zoneWidth/2)<=9&&player.y+player.h===420'),weapon+' walks back to the centre');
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
  assert.equal(run('Object.keys(quickItemData).join()'),'potion','retired items are no longer usable');
  assert(run(`(()=>{const hero={inventory:{potion:3,mushroomCap:8,venom:9,bounceMushroom:5,advancedBounceMushroom:6,corrosivePotion:7},quickItems:['bounceMushroom','potion','corrosivePotion']};retireItems(hero);return Object.keys(hero.inventory).join()==='potion,mushroomCap,venom'&&hero.quickItems.join()===',potion,';})()`),'retired items and bindings removed without touching other materials');
  run("state.mapEdits[state.fieldMapId]={platforms:[{kind:'ground'},{spawnPoint:true,x:150,y:294,w:220}],checkpoint:{x:260,y:294},decor:[{x:180,y:300,platformId:1},{x:210,y:385,platformId:-1}]};enterZone('forest',110,false)");
  assert.ok(run("platforms().length===1&&clickableAt(260,250)?.kind!=='checkpoint'&&foregroundDecor.length===1&&foregroundDecor[0].x===210"),'old edits retain placed ground decor without reviving the ledge or stone');
  run("player.x=zoneWidth/2+450;enemies=[Object.assign(makeEnemy(zoneWidth/2-40,'mush'),{patrolTargetX:zoneWidth/2+90,patrolPause:0})]");
  advance(120);
  assert.ok(run('enemies[0].x>zoneWidth/2'),'patrol crosses the spawn point');
  run("player.inv=0;playerHit(9999,player.x-15,'mush')");
  assert.ok(run("state.hp===state.maxHp&&player.x+player.w/2===zoneWidth/2&&player.y+player.h===420"),'death respawns at ground centre');
  run("enterZone('boss',100,false)");
  assert.ok(run("platforms().length===1&&clickableAt(45,370).kind==='bossExit'"),'boss arena is flat and exit tappable');
  querySelector('#prompt').onclick();
  assert.ok(run("state.zone==='camp'"));
  assert.ok(run("campNpcs.every(n=>clickableAt(n.x,n.y-55)?.npc===n)&&!clickableAt(BASE_W/2,GROUND-60)"),'camp NPCs remain clickable and removed stele has no hitbox');
  console.log('Checked downward dodges in all zones, click depth, spawn return and manual movement override');
};
