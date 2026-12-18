module.exports=({run,assert})=>{
  const {forge,fieldMaps,equipmentSets,gearSlotOrder,createGear,gearStat,suitEffect}=run('state=fresh();({forge,fieldMaps,equipmentSets,gearSlotOrder,createGear,gearStat,suitEffect})');
  assert.equal(Math.max(...fieldMaps.map(m=>m.maxLevel)),299);
  for(let n=1;n<=299;n++)assert(fieldMaps.some(m=>m.minLevel<=n&&m.maxLevel>=n),'unreachable Lv.'+n);
  const keys=new Set();
  for(const [index,set] of equipmentSets.entries()){
    const level=set.level;
    assert.equal(forge.dropLevel(level,.99),level);
    if(index){
      const previous=equipmentSets[index-1].level;
      assert.equal(forge.dropLevel(level-6,0),previous);
      for(let n=level-5;n<level;n++){
        assert.equal(forge.dropLevel(n,.01),level);
        assert.equal(forge.dropLevel(n,.99),previous);
      }
    }
    const pieces=['sword','staff','bow'].map(job=>createGear('weapon','rare',job,set.level));
    for(const slot of gearSlotOrder.slice(1))pieces.push(createGear(slot,'rare','sword',set.level));
    for(const gear of pieces){
      const {key}=forge.recipe(gear),material=forge.materials[key];
      assert(!keys.has(key),'duplicate material for '+gear.name);
      keys.add(key);
      assert.equal(material.set.id,set.id);
      assert(forge.drops(material.map,material.monster.id).includes(key),'missing source for '+key);
      const ores={[key]:[0,0,0]},power=()=>gearStat(gear,'attack')+gearStat(gear,'defense');
      let last=0;
      for(let n=0;n<18;n++){
        const recipe=forge.recipe(gear),{tier,count}=recipe,before=power();
        assert.equal(recipe.key,key);
        assert.equal(tier,Math.floor(n/6));
        assert(count>last,'cost should increase for '+key+' +'+(n+1));
        last=count;
        ores[key][tier]=count-1;
        assert(!forge.enhance(ores,gear));
        assert.equal(gear.enhance,n);
        assert.equal(ores[key][tier],count-1);
        ores[key][tier]++;
        assert(forge.enhance(ores,gear));
        assert.equal(gear.enhance,n+1);
        assert.equal(ores[key][tier],0);
        assert(power()>before,'stat gain for '+key+' +'+(n+1));
      }
      ores[key][2]=1e6;
      assert.equal(forge.recipe(gear),null);
      assert(!forge.enhance(ores,gear));
      assert.equal(gear.enhance,18);
      assert.equal(ores[key][2],1e6);
    }
    const kit=Object.fromEntries(pieces.map(gear=>[gear.slot,gear]));
    assert.equal(suitEffect(kit).enhance,18);
    kit.boots.enhance=7;
    assert.equal(suitEffect(kit).enhance,7);
  }
  const pools=new Set();
  for(const map of fieldMaps){
    for(const source of [map.primary,map.secondary]){
      for(const level of [map.minLevel,map.maxLevel]){
        const pool=forge.drops(map,source.id,level);
        assert(pool.length);
        for(const id of pool){
          assert.equal(forge.materials[id].set.level,forge.dropLevel(level,.99),'wrong regional ore '+id);
        }
        pools.add(pool.join());
      }
    }
  }
  assert(pools.size>equipmentSets.length,'different monster pools within regions');
  const [key]=keys,ores={[key]:[27,0,0]};
  assert(!forge.fuse(ores,key,0,6));
  assert(forge.fuse(ores,key,0,5));
  assert(forge.fuse(ores,key,1,1));
  assert(!forge.fuse(ores,key,2,1));
  assert.deepEqual(ores[key],[2,0,1]);

  const hero=run("state.equipment.weapon=createGear('weapon');state.gear.push(createGear('weapon'));state");
  const worn=hero.equipment.weapon,spare=hero.gear[0],{key:ore,count}=forge.recipe(spare);
  hero.ores[ore]=[count*2,0,0];
  delete worn.enhance;
  const score=run("gearChange(state.gear[0]).attack");
  assert(forge.enhance(hero.ores,spare));
  assert(run("gearChange(state.gear[0]).attack")>score);
  assert(forge.enhance(hero.ores,worn));
  assert.equal(run("gearChange(state.gear[0]).attack"),score);
  worn.enhance=21;
  assert.equal(forge.recipe(worn),null);
  assert(!forge.enhance(hero.ores,worn));
  assert.equal(worn.enhance,21,'legacy items above +18 keep their level');
  const loot=run(`(()=>{
    const rng=Math.random;
    try{
      Math.random=()=>.01;
      return [1,299].map(heroLevel=>{
        state.level=heroLevel;
        return [1,249,250,254,299].map(level=>{
          spawnGear({type:'boss',level,x:0,y:0,w:50,h:50,floorY:440});
          return drops.pop().gear.levelReq;
        }).join();
      });
    }finally{Math.random=rng;}
  })()`);
  for(const row of loot)assert.equal(row,'1,210,255,255,255','gear follows monster level, not hero level');

  run("state=fresh();enterZone('forest',110,false,fieldMaps[0].id)");
  const drop=run(`(()=>{
    for(const e of enemies.filter(regularMob)){
      damageEnemy(e,1e9);
      const ore=drops.find(d=>d.kind==='ore');
      if(ore){collectDrop(ore);return ore;}
    }
  })()`);
  assert(drop&&drop.value>0,'a real field kill must award ore');
  assert.deepEqual(Array.from(run('state.ores')[drop.key]),[drop.value,0,0]);
  for(const chapter of [3,4]){
    const covered=run(`state=fresh();state.bossCleared=chapterDefs.map(c=>c.id);
      state.endlessQuests[chapterDefs[${chapter}].id]={step:3,counts:[0,0,0]};
      state.unlockedFieldMaps=fieldMaps.map(m=>m.id);
      enterZone('forest',110,false,chapterMaps(${chapter})[0].id,true);
      new Set(enemies.flatMap(e=>forge.drops(fieldMapById(e.home),e.profileId,e.level)))`);
    assert.equal(covered.size,16,'all materials across both regions in an endless chapter');
  }
  run("state=fresh();enterZone('camp',560,false)");
  console.log('Checked regional ore drops, fusion, +1 to +18, scoring and legacy items');
};
