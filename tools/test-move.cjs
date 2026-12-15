module.exports=({run,advance,assert,querySelector,calls})=>{
  querySelector('#panel').open=false;
  run('clearControls();running=true;state=fresh()');
  for(const weapon of ['sword','bow','staff']){
    run(`state.weapon='${weapon}';enterZone('forest');enemies=[];player.dash=player.dashCd=0;
      setClickMoveTarget({x:500,y:455})`);
    advance(175);
    assert.ok(run('!clickMoveTarget&&player.onGround&&Math.abs(player.x+player.w/2-500)<=9&&player.y+player.h===455'),weapon+' walks off spawn to the front lane');
    run('setClickMoveTarget({x:200,y:294})');
    advance(200);
    assert.ok(run('!clickMoveTarget&&player.onGround&&platforms()[player.platformId].spawnPoint'),weapon+' can return from the front lane');

    for(const zone of ['camp','forest','boss']){
      run(`enterZone('${zone}',500,false);enemies=[];player.dash=player.dashCd=0;performJump();keys[state.keyBindings.down]=true`);
      const hp=run('state.hp');
      assert.ok(run('doDodge()'));
      run('clearControls()');
      advance(100);
      assert.equal(run('state.hp'),hp,weapon+' downward dodge in '+zone+' costs no fall damage');
      assert.ok(run('player.onGround&&player.platformId===0&&player.y+player.h===actorFloorY(platforms()[0])'),weapon+' lands on solid ground in '+zone);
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
  run("enterZone('camp')");
  console.log('Checked downward dodges in all zones, click depth, spawn return and manual movement override');
};
