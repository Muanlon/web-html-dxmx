module.exports=({run,advance,assert,querySelector})=>{
  const panel=querySelector('#panel');
  Object.assign(panel,{show(){this.open=true;},close(){this.open=false;}});
  const offer=querySelector('#quickEquip');
  const {suitEffect,equipmentSets,gearSlotOrder,gearQualityOrder}=run('({suitEffect,equipmentSets,gearSlotOrder,gearQualityOrder})');
  for(const set of equipmentSets){
    const kit=Object.fromEntries(gearSlotOrder.map(slot=>[slot,{setId:set.id,quality:'legendary'}]));
    for(const slot of gearSlotOrder){
      const piece=kit[slot];
      kit[slot]=null;
      assert.equal(suitEffect(kit),null,'missing '+slot);
      kit[slot]={setId:set.id==='core'?'trail':'core',quality:'legendary'};
      assert.equal(suitEffect(kit),null,'mixed sets have no aura');
      kit[slot]=piece;
      for(const [rank,quality] of gearQualityOrder.entries()){
        piece.quality=quality;
        assert.equal(suitEffect(kit).rank,rank,set.id+' limited by '+slot);
        assert.equal(suitEffect(kit).id,set.id);
      }
    }
  }
  run(`state=fresh();state.weapon='staff';state.autoSalvage={common:true};
    enterZone('camp');state.equipment.armor=createGear('armor','epic','bow');
    enforceGearClass();receiveGearDrop(createGear('weapon','common','sword'));`);
  assert(run("!state.equipment.armor&&state.gear.length===2&&!defaultKeyBindings.switchWeapon")&&!offer.onclick,'foreign gear is retained without prompts or hotkeys');
  assert(run("inventoryGearCell(state.gear[0],0).includes('弓箭手')&&!gearComparison(state.gear[1],1).h.includes('data-equip-index')"));
  run("equipFromBag(1);state.warehouse.gear.push(state.gear.pop())");
  assert(!run("wearGearPlan({weapon:state.warehouse.gear[0].id})"));
  assert(run("state.weapon==='staff'&&!state.equipment.weapon&&state.warehouse.gear.length===1"),'neither manual wear nor stored plans can change jobs');
  assert(run(`(()=>{
    const rng=Math.random;
    try {
      for(const job of Object.keys(weaponData)){
        state.weapon=job;
        const counts={staff:0,bow:0,sword:0};
        for(let i=0;i<10;i++){
          Math.random=()=>(i+.5)/10;
          spawnGear({type:'boss',x:0,y:0,w:50,h:50,floorY:440});
          counts[drops.pop().gear.profession]++;
        }
        if(counts[job]!==8||Math.min(...Object.values(counts))!==1)return false;
      }
      return true;
    } finally {Math.random=rng;}
  })()`),'every job favours its own gear while both other classes can drop');
  run(`state=fresh();state.weapon='sword';enterZone('camp');state.auto=true;
    const lootTest=attack=>({...createGear('weapon'),attack});
    collectDrop({kind:'gear',gear:lootTest(12),x:200,y:100,color:'#fff'});`);
  assert(!offer.onclick,'an empty slot never needs confirmation');
  assert(run("state.auto&&state.equipment.weapon.attack===12&&!state.gear.length"),'equip without leaving auto combat');
  run("state.auto=false;receiveGearDrop(lootTest(11));receiveGearDrop(lootTest(12))");
  assert(run("state.gear.length===2")&&!offer.onclick,'equal and worse items stored without prompts');
  run("receiveGearDrop(lootTest(15));receiveGearDrop(lootTest(14));receiveGearDrop(lootTest(18));state.gear.reverse()");
  assert(offer.innerHTML.includes('评分 +3'));
  offer.onclick();
  assert(run("state.equipment.weapon.attack===15&&state.gear.filter(g=>g.attack===12).length===2"),'swap by identity and store the old item');
  assert(offer.innerHTML.includes('评分 +3'),'skip upgrades invalidated by the previous swap');
  panel.open=true;advance(220);panel.close();
  advance(209);
  assert(offer.onclick);
  advance(2);
  assert(!offer.onclick&&run("state.equipment.weapon.attack===15&&state.gear.some(g=>g.attack===18)"),'timeout keeps the drop in the bag');
  run("receiveGearDrop(createGear('helmet'))");
  assert(!offer.onclick&&run("state.equipment.helmet&&!state.gear.some(g=>g.slot==='helmet')"),'a second empty slot equips independently');
  const press=dataset=>run('handleGearAction({dataset:'+JSON.stringify(dataset)+'})');
  run("state=fresh();state.gear=['common','common','uncommon','rare','epic'].map(q=>createGear('weapon',q));state.gear[1].locked=true;openPanel('inventory')");
  press({gearAction:'salvageAll'});
  press({gearAction:'salvageQuality',i:'common'});
  assert.equal(run('selectedSalvage().length'),1,'quality selection excludes locked equipment');
  press({gearAction:'salvageQuality',i:'rare'});
  assert.equal(run('selectedSalvage().length'),2,'quality choices combine independently');
  press({gearAction:'salvageQuality',i:'common'});
  assert(run("selectedSalvage().length===1&&selectedSalvage()[0].quality==='rare'"),'unchecking one quality keeps other choices');
  press({gearAction:'salvageQuality',i:'epic'});
  assert.equal(run('selectedSalvage().length'),1,'only requested qualities support bulk selection');
  press({gearAction:'salvageCancel'});
  run("state=fresh();state.weapon='sword';openPanel('inventory');state.equipment.weapon=createGear('weapon','epic')");
  assert.equal(run("receiveGearDrop(createGear('weapon'))"),0,'auto-salvage defaults off');
  press({gearAction:'auto',i:'common'});
  press({gearAction:'auto',i:'rare'});
  const iron=run('state.iron');
  assert.equal(run("receiveGearDrop(createGear('weapon'))"),1);
  assert.equal(run('state.iron'),iron+1);
  assert.equal(run("receiveGearDrop({...createGear('weapon'),locked:true})"),0);
  assert.equal(run("receiveGearDrop({...createGear('weapon','rare'),trait:'echo'})"),0);
  assert.equal(run("receiveGearDrop(createGear('armor'))"),0,'new slot upgrade protected');
  assert(!offer.onclick&&run("state.equipment.armor.quality==='common'"),'auto wear precedes auto salvage');
  run("state.quests.armament.status='active'");
  assert.equal(run("receiveGearDrop(createGear('weapon'))"),0,'quest drop protected');
  press({gearAction:'lock',i:'0'});
  assert(run("state.gear[0].locked&&gearComparison(state.gear[0],0).h.includes('解除锁定')"));
  assert(press({salvageIndex:'0',confirm:'1'}),'locked gear cannot be manually salvaged');
  press({gearAction:'save',i:'0'});
  run("state.gear.push(state.equipment.weapon);state.equipment.weapon=null;sortGear();state=JSON.parse(JSON.stringify(state))");
  const total=run('state.gear.length');
  assert(run("plannedGear(state.gear.find(g=>g.id===state.gearPlans.sword[0].weapon))"));
  press({gearAction:'wear',i:'0'});
  assert(run("state.equipment.weapon.id===state.gearPlans.sword[0].weapon"));
  assert.equal(run('state.gear.length'),total-1);
  assert(!run("wearGearPlan({armor:'missing'})"));
  assert(run("state.equipment.weapon.id===state.gearPlans.sword[0].weapon"),'atomic equip');
  run("Object.assign(state,{iron:60,spore:60,core:10,campLevels:{lab:2,forge:2}});state.equipment.weapon.trait='hunt';openPanel('forge')");
  press({gearAction:'recast',slot:'weapon',trait:'break'});
  assert(run("gearAffix('hunt')&&state.core===10"),'planned recast needs confirmation');
  press({gearAction:'recast',slot:'weapon',trait:'break',confirm:run('state.equipment.weapon.id')});
  assert(run("gearAffix('break')&&state.iron===52&&state.spore===56&&state.core===9"));
  press({gearAction:'craft'});
  assert(run("state.gear.at(-1).name==='深渊裂刃'&&state.gear.at(-1).relic"));
  run(`state=fresh();state.autoSalvage={common:true,uncommon:true,rare:true};
    state.equipment.weapon={...createGear('weapon','epic'),trait:'echo'};
    state.equipment.offhand={...createGear('offhand','epic'),trait:'echo'};
    state.equipment.armor={...createGear('armor','epic'),trait:'break'}`);
  assert.equal(run("receiveGearDrop({...createGear('armor'),attack:50,defense:0})"),0,'trade-off upgrades protected');
  assert.equal(run("receiveGearDrop(createGear('weapon','common','bow'))"),0,'cross-class gear protected');
  assert.equal(run("receiveGearDrop({...createGear('weapon','rare'),trait:'charge'})"),0,'first copy of a trait');
  assert(run("receiveGearDrop({...createGear('weapon','rare'),trait:'charge'})>0"),'duplicate downgrade salvaged');
  assert(run("gearComparison({...createGear('armor','rare','sword',40),trait:'charge'},0).h.includes('失去 破甲')"));
  press({gearAction:'save',i:'1'});
  run(`state.warehouse.gear.push(state.equipment.weapon,createGear('boots'));
    state.equipment.weapon=null;state.equipment.helmet=createGear('helmet');
    enterZone('forest',1080,false)`);
  const stored=run('JSON.stringify(state)');
  assert(!run("wearGearPlan(state.gearPlans.sword[1])"),'cannot withdraw mid-field');
  assert.equal(run('JSON.stringify(state)'),stored,'failed swap keeps all inventory intact');
  run("enterZone('camp',560,false)");
  const ids=()=>run('[...state.gear,...state.warehouse.gear,...Object.values(state.equipment).filter(Boolean)].map(g=>g.id).sort().join()');
  const before=ids(),attack=run('equippedAttack()'),defense=run('equippedDefense()');
  const preview=run("gearPlanPreview(state.gearPlans.sword[1])");
  assert(run("gearTools().h.includes('取回并穿戴')"));
  press({gearAction:'wear',i:'1'});
  assert.equal(ids(),before,'each item in exactly one place');
  assert(run("!state.equipment.helmet&&state.warehouse.gear.length===1&&state.warehouse.gear[0].slot==='boots'"));
  assert.equal(run('equippedAttack()')-attack,preview.attack);
  assert.equal(run('equippedDefense()')-defense,preview.defense);
  run("state.gearCodex['trail:boots']='epic';state.gearCodex['trail:helmet']='rare'");
  assert.equal(run(`gearSetFooter(equipmentSets[0]).split('class="active"').length-1`),1,'three worn pieces activate only the two-piece tier');
  assert(run("equipmentCodexHtml().includes('6 件累计 · 攻 +6 防 +4')"));
  panel.close();
  const shot=weapon=>run(`state=fresh();setupShot('${weapon}',85);
    state.equipment.weapon={...createGear('weapon','legendary'),trait:'break'}`);
  shot('sword');run('useSkill(0)');advance(16);
  assert.equal(run("attacks.filter(a=>a.gearProc&&a.kind==='wave').length"),2);
  shot('staff');run('doAttack()');advance(18);
  assert(run("attacks.some(a=>a.gearProc&&a.nextTick===1&&a.maxLife===1.5)"));
  const hp=run('enemies[0].hp');advance(30);
  assert(run('enemies[0].hp')<hp,'spore field damages again');
  shot('bow');
  run("enemies.push({...enemies[0],x:player.x+200,homeX:player.x+200,hpLosses:[]});doAttack()");
  advance(40);
  assert(run('enemies.every(e=>e.hp<5000)&&!attacks.length'),'second target struck without recursive bounce');
  run(`state=fresh();setupShot('sword',75);state.hp=5;
    for(const [i,trait] of ['charge','echo','siphon','hunt','crystal','shadow'].entries())state.equipment[gearSlotOrder[i]]={trait}`);
  assert(run(`(()=>{
    const rng=Math.random,cast=attackGroup(1);
    try{
      Math.random=()=>0;
      for(let n=0;n<3;n++)gearOnHit({kind:'slash',group:attackGroup(1)},enemies[0],100,true);
      gearSkill(1,cast);
    }finally{Math.random=rng;}
    return cast.bonus===1.35&&cast.echo===.5&&!player.talentCounters.gearCharge;
  })()`),'charged echo is consumed once');
  assert(run('state.hp===20&&enemies[0].stun===.65&&gearHitBonus(null,{hp:29,maxHp:100})===1.25'));
  assert(run("player.dashCd=0;doDodge(1);attacks.some(a=>a.gearProc&&a.kind==='slash')"));
  assert(run(`(()=>{
    state.equipment.weapon.trait='break';state.equipment.armor.trait='chain';
    const boss=makeEnemy(player.x+140,'boss');damagePoise(boss,'slash',false);
    enemies.push(boss);boss.floorY=enemies[0].floorY;
    gearOnHit({kind:'slash',group:attackGroup(1)},enemies[0],10,false);
    return boss.poise===boss.maxPoise-poiseDamage('slash',false)*1.35&&attacks.some(a=>a.gearProc&&a.target===boss);
  })()`),'poise damage and chain target');
  run("state=fresh();resetTalentCombat();enterZone('camp',110,false)");
  console.log('Checked fixed jobs, drop ratios, protected gear, loadouts, recasting and all three signature weapons');
};
