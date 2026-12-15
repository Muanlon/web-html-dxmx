module.exports=({run,advance,assert,querySelector})=>{
  const panel=querySelector('#panel');
  panel.close();
  run(`clearControls();running=true;state=fresh();state.unlockedSkills=4;
    function captureRain(time){
      const points=[],paint=fxArt,a=attacks.find(a=>a.kind==='rain');
      ctx.save();ctx.resetTransform();
      fxArt=(frame)=>{if(frame==='arrow'){const {a,b,e,f}=ctx.getTransform();points.push({dx:a,dy:b,x:e,y:f});}};
      try{drawAttack({...a,life:a.maxLife-time});}finally{fxArt=paint;ctx.restore();}
      return points;
    }`);
  for(const dir of [-1,1])for(const storm of [0,3]){
    run(`setupShot('bow',120);player.dir=${dir};state.talents.bow.storm=${storm};pressAction(2)`);
    const life=run("attacks.find(a=>a.kind==='rain').maxLife"),waves=storm?3:1;
    const capture=time=>run('captureRain('+time+')');
    for(let wave=0;wave<waves;wave++)for(let i=0;i<9;i++){
      const land=wave*life/waves+.15+(i*.618%1)*(life/waves-.25);
      const locate=t=>capture(t).find(p=>Math.abs(p.x-x)<.001);
      const x=run(`(()=>{const a=attacks[0],n=${wave*9+i};return a.x+a.w*(${i}+.5+.33*Math.sin(n*7.9+a.rainSeed*6))/9;})()`);
      const before=locate(land-.09),contact=locate(land),after=locate(land+.499);
      assert.ok(before&&contact&&after,'every arrow survives through impact + 499 ms');
      assert.ok(Math.abs(before.dx)<.0001&&before.dy>.9999&&before.y<contact.y,'vertical downward flight');
      assert.equal(contact.y,after.y,'arrow planted at same height');
      assert.ok(contact.y>=385&&contact.y<=455);
      assert.ok(!locate(land+.5),'each arrow expires on its own 500 ms clock');
    }
    advance(Math.ceil(life*60)+1);
    run("attacks[0].hits.clear();enemies[0].x=attacks[0].x+50;enemies[0].laneOffset=0");
    const hp=run('enemies[0].hp');advance(10);
    assert.equal(run('enemies[0].hp'),hp,'resting arrows do not hit');
    advance(25);assert(!run("attacks.some(a=>a.kind==='rain')"));
  }
  console.log('Checked 72 arrow trajectories, per-arrow 500 ms hold, both directions and storm waves');

  run("state=fresh();enterZone('camp',560,false);acceptQuest('scouting');selectFieldMap('c1s1m1');useCheckpoint();$('#panel').close()");
  assert(!run("enemies.some(e=>e.type==='elite')"));
  run("for(const e of enemies.slice(0,5))damageEnemy(e,1e6)");
  assert(run("drops.some(d=>d.kind==='gear')&&state.quests.scouting.status==='ready'"));
  run("for(const d of drops){d.x=player.x+player.w/2;d.y=player.y+player.h/2;d.vx=d.vy=d.collectAt=0;}update(1/60)");
  run("claimQuest('scouting');acceptQuest('armament')");
  assert(run("state.quests.armament.status==='ready'"),'gear picked up before quest counts');
  run("claimQuest('armament');acceptQuest('elite')");
  assert.equal(run("enemies.filter(e=>e.type==='elite').length"),1);
  run("damageEnemy(enemies.find(e=>e.type==='elite'),1e6);advanceSupplyTask('collect');advanceSupplyTask('collect');advanceSupplyTask('collect');useCheckpoint();$('#panel').close()");
  assert(run("state.activatedSupplyPoints.length===1&&state.quests.elite.status==='ready'"));
  run("claimQuest('elite');acceptQuest('boss');markRecovery('event');draw()");
  assert.equal(run('recoveryPercent()'),100);
  assert.equal(run('mapXpMultiplier()'),1.1);
  const core=run('state.core');
  run("markRecovery('event');enterZone('forest');draw()");
  assert.equal(run('state.core'),core,'restoration reward only granted once');
  assert(run("state.unlockedFieldMaps.includes('c1s2m1')&&!bossRequirements(0).ready"));
  run("selectFieldMap('c1s2m1');markRecovery('event');markRecovery('secret');state.fieldKills.c1s2m1=8;markRecovery('elite');selectFieldMap('c1s3m1')");
  assert(run('bossRequirements(0).ready'),'three regions and main quest unlock chapter boss');
  run("challengeBoss(0);damageEnemy(enemies[0],1e6)");
  assert(run("state.liberated&&state.quests.boss.status==='ready'&&state.unlockedFieldMaps.includes('c2s1m1')"));
  run("claimQuest('boss');enterZone('camp',560);state.gold=1e5;state.iron=1e4;state.core=50;state.rescued=true");
  const press=dataset=>run('handleJourneyAction({dataset:'+JSON.stringify(dataset)+',hasAttribute:()=>false})');
  for(const build of ['supply','forge','warehouse','lab','hunter','stone']){
    for(let i=0;i<4;i++)press({build});
    assert.equal(run("campLevel('"+build+"')"),3);
  }
  run("draw()");
  const crystals=run('state.core');press({feat:'first'});press({feat:'first'});
  assert.equal(run('state.core'),crystals+1,'single claim');
  press({hunt:'0',rank:'2'});advance(30);
  run("damageEnemy(enemies[0],1e6)");
  assert(run("state.records['verdant-2']>0&&state.quests.boss.status==='claimed'&&state.bossCleared.length===1"));
  const potions=run('state.inventory.potion');
  run("selectFieldMap('c2s1m1');enterZone('forest')");
  assert.equal(run('state.inventory.potion'),potions+3,'supply once per new map');
  const auto=querySelector('#autoBtn');
  auto.onclick();
  run(`state.fieldKills[state.fieldMapId]=9;damageEnemy(enemies[0],1e6);
       drops=[{kind:'gold',value:17},{kind:'gear',gear:createGear('armor','epic'),color:'#ffee88'}];
       for(const d of drops)Object.assign(d,{x:player.x+19,y:player.y+30,life:0,collectAt:0,vx:0,vy:0});`);
  advance(61);auto.onclick();auto.onclick();
  assert(run("state.lastReport.kills===1&&state.lastReport.gold===17&&state.lastReport.rare===1&&state.lastReport.gear===1&&state.lastReport.xp>0&&state.lastReport.seconds>=1&&state.warehouse.iron===3"));
  assert(panel.open&&panel.dataset.id==='journey');panel.close();
  console.log('Checked first gear, retroactive quest credit, recovery, shortcuts, boss rewards, facilities, rematch, idle summary');
};
