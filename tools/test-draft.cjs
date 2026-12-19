module.exports=({run,advance,assert,querySelector,canvasClick})=>{
  const panel=querySelector('#panel');
  const finishMap=`function finishMap(map){
    const id=map.id;
    state.fieldKills[id]=FIELD_KILL_GOAL;
    if(map.activity)state.mapActivities[id]={completed:true,progress:map.activity.goal};
    state.exploration[id]={event:true,secret:true,bonus:true,guardWins:1};
    state.recovery[id]={elite:true};
    if(!state.unlockedFieldMaps.includes(id))state.unlockedFieldMaps.push(id);
  }`;
  panel.close();
  run(finishMap+`;function finishLine(i){
    const id=chapterDefs[i].id;
    if(!state.bossCleared.includes(id))state.bossCleared.push(id);
    state.endlessQuests[id]={step:infinityLines[i].length,entered:true};
  }`);
  run("state=fresh();state.unlockedFieldMaps.push('c1s2m1','c2s1m1');state.visitedFieldMaps.push('c1s2m1');state.fieldMapId='c1s2m1';restoreRoutes()");
  assert.equal(run("campTravelPanel().match(/data-atlas-chapter=/g).length"),5,'all chapter previews in camp');
  assert(run("state.unlockedFieldMaps.length===1&&state.fieldMapId==='c1s1m1'&&state.visitedFieldMaps.includes('c1s2m1')"),'legacy shortcuts relock without erasing discoveries');
  assert(run(`campTravelPanel().includes('sealed" data-piece="c1s2m1"')&&!campTravelPanel().includes('复苏捷径')`));
  assert(!run("atlasDestination(fieldMaps[1]).includes('data-field-map=')"),'locked pieces only preview');
  run("finishMap(fieldMaps[1]);state.fieldMapId='c1s1m2'");
  assert(run(`campTravelPanel().includes('data-infinity-guide="0"')&&!campTravelPanel().includes('data-endless=')&&campTravelPanel().includes('data-field-map="c1s1m2"')`),'clearing one field cannot unlock the chapter mode');
  run("state.zone='boss';state.activeBossChapter=3");
  assert(run(`campTravelPanel().includes('data-piece="c4s1m1"')&&!campTravelPanel().includes('data-piece="c1')`),'boss map follows the encounter, not the last field');
  run(`state=fresh();running=true;clearControls();state.unlockedFieldMaps.push('c1s1m2');enterZone('forest',110,false,'c1s1m2');
    damageEnemy(enemies[0],1e6);state.auto=true;state.autoMode='map'`);
  assert(run("!state.run.queue.length&&!respawns.length&&runSlots().length===2"),'ordinary field has two usable skills and finite spawns, without draft cards');
  run("state.auto=false;state.mp=100;player.attackTime=0;player.attackCd=0;pressAction('attack')");
  assert(run("mapActivityState(activeFieldMap()).progress===1"),'skill activity is possible before unlocking endless');
  const start=()=>run(`handleJourneyAction({dataset:{endless:state.fieldMapId},hasAttribute:()=>false})`);
  for(const omit of ['state.mapActivities.c1s1m2.completed=false','state.exploration.c1s1m2.event=false',
    'state.exploration.c1s1m2.secret=false','state.exploration.c1s1m2.bonus=false','state.exploration.c1s1m2.guardWins=0','state.recovery.c1s1m2.elite=false']){
    run(`state=fresh();finishMap(fieldMaps[1]);${omit};enterZone('forest',110,false,'c1s1m2')`);
    assert.equal(run("recoveryPercent()"),/event|secret|elite/.test(omit)?75:100);
    start();
    assert(run("!state.run.endless&&!state.auto&&!endlessUnlocked(activeFieldMap())"),'field progress is independent of chapter unlock: '+omit);
  }
  run("state.bossCleared=[chapterDefs[1].id]");
  assert(!run("endlessUnlocked(activeFieldMap())"),'boss credit is chapter-specific');
  run("state.bossCleared.push(chapterDefs[0].id)");
  assert(!run("endlessUnlocked(activeFieldMap())"),'chapter victory opens the quest line, not the mode');
  run("finishLine(0)");
  assert(run("endlessUnlocked(activeFieldMap())&&campTravelPanel(activeFieldMap(),true).includes('data-endless=')"));
  querySelector('#openAtlas').onclick();
  assert.equal(panel.dataset.id,'campTravel');
  assert.match(querySelector('#panelBody').innerHTML,/data-atlas-chapter="1"/);
  assert.match(querySelector('#panelBody').innerHTML,/data-home/);
  assert.doesNotMatch(querySelector('#panelBody').innerHTML,/data-locate|地图补给|data-panel-jump="checkpoint"/);
  assert.match(querySelector('#panelBody').innerHTML,/atlas-position.*|hud-player-portrait/);
  assert(run("atlasDestination(fieldMaps[0]).includes('data-field-map=')"),'other unlocked pieces allow direct travel');
  panel.close();
  start();
  assert(run("state.run.endless&&state.auto&&state.autoMode==='map'&&!runSlots().length"));
  run("damageEnemy(enemies[0],1e6);enterZone('forest',110,false)");
  assert(run('state.run.endless&&state.run.queue.length===1'),'same-map respawn keeps the pending draft');
  run("selectFieldMap('c1s1m1')");
  assert(run('!state.run.endless&&!state.run.queue.length&&runSlots().length===2'),'ordinary travel to the same anchor resets the build');
  run(`state.run.queue.push({age:1});delete state.run.endless;enterZone('forest',110,false)`);
  assert(run("!state.run.queue.length&&runSlots().length===2"),'old pending field cards cannot leak into ordinary exploration');
  run("state=fresh();state.unlockedFieldMaps=fieldMaps.slice(0,18).map(m=>m.id);enterZone('forest',110,false,fieldMaps[17].id);state.fieldKills[state.fieldMapId]=7;damageEnemy(enemies[0],1e6)");
  assert(run("!recoverySteps(activeFieldMap())[0]&&!state.unlockedFieldMaps.includes(fieldMaps[18].id)"),'eight kills no longer open the next route');
  run("state.fieldKills[state.fieldMapId]=498;damageEnemy(enemies[1],1e6);enterZone('camp');enterZone('forest',110,false,fieldMaps[17].id)");
  assert(run("state.fieldKills[state.fieldMapId]===499&&!recoverySteps(activeFieldMap())[0]&&fieldKillProgress(activeFieldMap())==='499/500'"));
  run("openPanel('missions')");
  assert.equal(panel.dataset.id,'journey','quest links open the journal');
  const journal=querySelector('#panelBody').innerHTML;
  assert(journal.includes('data-journal="missions" aria-pressed="true"')&&journal.includes('499/500'),'task tab retains map progress');
  panel.close();
  run("finishMap(fieldMaps[17]);state.fieldKills[state.fieldMapId]=499");
  assert(run("!endlessUnlocked(activeFieldMap())&&fieldGoals(activeFieldMap()).includes('499/500')"));
  run("damageEnemy(enemies[0],1e6)");
  assert(run("state.recovery[state.fieldMapId].clear&&!endlessUnlocked(activeFieldMap())&&state.unlockedFieldMaps.includes(fieldMaps[18].id)"),'500th kill counts immediately');
  run("damageEnemy(enemies[1],1e6)");
  assert(run("state.fieldKills[state.fieldMapId]===501&&fieldGoals(activeFieldMap()).includes('500/500')&&!recoverySteps(fieldMaps[18])[0]"));
  run("state.fieldKills[state.fieldMapId]=8;state.exploration[state.fieldMapId].endlessAnnounced=true");
  assert(run("!endlessUnlocked(activeFieldMap())&&fieldKillProgress(activeFieldMap())==='8/500'"),'legacy field unlock cannot bypass chapter tasks');
  const init=(weapon='bow')=>{
    panel.close();
    run(`state=fresh();state.weapon='${weapon}';running=true;clearControls();finishMap(fieldMaps[0]);finishLine(0);enterZone('forest',1024,false,state.fieldMapId,true);player.inv=100`);
  };
  const pick=action=>run(`chooseCard('${action}')`);
  const checkSkillIcons=()=>{
    const icons=Array.from(querySelector('#buffHud').innerHTML.matchAll(/data-skill="(\d+)"/g),m=>m[1]);
    assert.equal(icons.join(),run('runSlots().map(s=>s.id).join()'),'only acquired skills appear in slot order');
  };
  const next=()=>{
    run('queueCard(enemies.at(-1))');advance(55);
    assert.ok(run("draftOpen()&&draftModel().choices.length===3"));
  };
  init();
  checkSkillIcons();
  run("state.unlockedSkills=4;state.jobs.bow=true;for(let i=0;i<5;i++)useSkill(i)");
  assert(run("!attacks.length&&!pendingAttacks.length&&!runSlots().length"));
  run("damageEnemy(enemies[0],1e6);damageEnemy(enemies[1],1e6);damageEnemy(enemies[2],1e6)");
  advance(8);run("draw()");advance(45);
  assert(run("draftOpen()&&state.run.queue.length===2&&new Set(draftModel().choices.map(c=>c.id)).size===3"));
  const snapshot=()=>run("JSON.stringify([player.animTime,comboTimer,player.skillCd,state.hp,attacks.length,enemies[4].x,state.run])");
  const stopped=snapshot(),before=run('draftModel().choices.map(c=>c.id)');
  advance(260);assert.equal(snapshot(),stopped,'manual draft freezes the world without a deadline');
  assert.equal(run("draftModel().recommendation"),null);
  pick('refresh');assert(run('state.run.rolls===1'));
  assert(run('draftModel().choices.some(c=>!'+JSON.stringify(before)+'.includes(c.id))'));
  pick(0);advance(1);
  assert(run("draftOpen()&&runSlots().length===1&&!draftModel().canRefresh&&draftModel().choices.every(c=>!runSkill(c.id))"));
  checkSkillIcons();
  pick(1);advance(1);
  assert(run("runSlots().length===2&&!draftOpen()"));
  checkSkillIcons();
  const old=run('runSlots()[0].id');
  for(let i=2;i<=5;i++){
    next();pick(0);
    if(i===5){pick('back');assert(run('runSlots()[0].level===4'));pick(0);pick(1);}
    assert.equal(run('runSlots()[0].level'),i);
  }
  assert.equal(run('runSlots()[0].evo'),2);
  run(`player.skillCd[${old}]=skillCooldown(${old})*.9`);
  next();
  const ratio=run(`player.skillCd[${old}]/skillCooldown(${old})`);
  const swap=run("draftModel().choices.find(c=>c.kind==='replace')");
  pick(swap.action);pick(0);pick('back');pick('back');
  assert.equal(run("runSlots()[0].id"),old);
  pick(swap.action);pick(0);pick(0);
  assert(run(`!runSkill(${old})&&runSkill(${swap.id}).level===5&&runSkill(${swap.id}).evo===1`));
  checkSkillIcons();
  assert(Math.abs(run(`player.skillCd[${swap.id}]/skillCooldown(${swap.id})`)-ratio)<.000001);
  next();pick('skip');
  const slots=run("JSON.stringify(runSlots())");
  run("state.hp=1;player.inv=player.shield=0;playerHit(1e6,player.x+60,'mush')");
  assert.equal(run("JSON.stringify(runSlots())"),slots);
  run("state.bossCleared=[];state.quests.boss.status='active';chapterMaps(0).forEach(finishMap);selectFieldMap('c1s1m1')");
  const storySkills=run("JSON.stringify(runSlots())");
  run("challengeBoss(0)");
  assert(run("state.zone==='boss'&&enemies[0].type==='boss'"));
  assert.equal(run("JSON.stringify(runSlots())"),storySkills,'the regular loadout carries to the story boss');
  run("finishLine(0);enterZone('boss',110,false);finishMap(fieldMaps[1]);enterZone('forest',110,false,'c1s1m2',true)");
  assert(run("!runSlots().length&&!state.run.queue.length&&state.run.rolls===2"));
  run("enterZone('camp');state.proficiency=5;state.campLevels.lab=2;enterZone('forest',1024,false,state.fieldMapId,true)");
  assert.equal(run('state.run.rolls'),4);
  run("damageEnemy(makeEnemy(player.x+80,'elite'),1e6)");
  assert(run('state.run.queue[0].rare&&state.run.rolls===5'));
  advance(60);pick(0);
  run("enterZone('camp')");assert(run('!state.run&&!runSlots().length'));
  init();
  run(`state.auto=true;state.draftPlans.bow={order:[2,1],evo:1};
    queueCard(enemies[0]);state.run.queue[0].offer=[0,1,3].map(id=>({kind:'learn',id}));updateDraft(1)`);
  assert(run("draftOpen()&&draftModel().recommendation.action==='1'&&runSlots().length===0"));
  const locked=snapshot();
  advance(105);
  assert(Math.abs(run('draftLeft')-1.75)<.0001);
  advance(104);assert.equal(snapshot(),locked,'combat stays frozen through the penultimate frame');
  advance(1);
  assert(run("!draftOpen()&&!!runSkill(1)&&state.run.picks===1"),'timeout applies exactly the displayed choice');
  run("queueCard(enemies[0]);updateDraft(1)");advance(209);
  const manual=run("draftModel().choices.find(c=>c.action!==recommendation.action)");
  pick(manual.action);advance(2);
  assert(run(`!draftOpen()&&!!runSkill(${manual.id})&&state.run.picks===2`),'late manual override is final');
  next();advance(150);pick('refresh');
  assert.equal(run("draftLeft"),3.5);
  advance(120);pick('2');
  assert(run('draftStep.replace&&draftLeft===3.5'));
  const replace=run('recommendation.card');
  advance(210);assert.equal(run(`runSlots()[${replace.index}].id`),replace.id);
  run('runSlots()[0].level=4;queueCard(enemies[0]);updateDraft(1)');
  advance(199);pick(0);
  assert(run("draftStep.options.length===2&&draftLeft===3.5"));
  advance(210);assert.equal(run("runSlots()[0].evo"),1);
  run(`state.auto=false;state.draftPlans={};state.run.slots=[];enemies=[];
    globalThis.standardOffer=[0,1,2].map(id=>({id,kind:'learn'}))`);
  assert.equal(run("recommendDraft(standardOffer).card.id"),2,'crowd control for ground maps');
  run("state.unlockedFieldMaps.push('c1s1m2');enterZone('forest',110,false,'c1s1m2');state.run.slots=[];enemies=[]");
  assert.equal(run("recommendDraft(standardOffer).card.id"),0,'skill objective favors lower cooldown');
  run("globalThis.airMap=fieldMaps.find(m=>!m.activity&&m.primary.behavior==='moth');finishMap(airMap);finishLine(airMap.chapter);enterZone('forest',110,false,airMap.id,true);enemies=[makeEnemy(player.x+80,'moth')]");
  assert(run("recommendDraft(standardOffer).reason.includes('飞行')"));
  run("enemies=[makeEnemy(player.x+50,'elite')]");
  assert.equal(run("recommendDraft(standardOffer).card.id"),0,'use triple shot on a lone strong enemy');
  run("state.bossCleared=[];enterZone('camp');enterZone('boss')");
  assert(run("enemies.length===1&&enemies[0].type==='boss'&&!cardBuild(state.run)&&!state.run.queue.length"),'normal boss starts directly without cards');
  run("queueCard(enemies[0]);onCardKill(enemies[0]);updateDraft(1)");
  assert(run("!state.run.queue.length&&!draftOpen()"),'boss cannot drop or open cards');
  run("state.run.fromCards=true;state.run.slots=[];state.run.queue=[{age:1}];state.run.attack=3;enterZone('boss')");
  assert(run("!state.run.queue.length&&!state.run.fromCards&&state.run.attack===0&&runSlots().length===explorationSkills().length&&!draftOpen()"),'legacy boss cards are cleared and normal skills restored');
  run("enterZone('camp');enterZone('forest',110,false,'c1s1m1',false);queueCard(enemies[0]);onCardKill(enemies[0]);updateDraft(1)");
  assert(run("!state.run.queue.length&&!draftOpen()&&!cardBuild(state.run)"),'normal field tasks cannot drop cards');
  for(const weapon of ['bow','sword','staff']){
    init(weapon);
    run(`state.draftPlans[state.weapon]={order:[2,0],refresh:true,swap:false,evo:2};
      enemies=[enemies[0]];enemies[0].hp=enemies[0].maxHp=1e8;
      state.auto=true;syncHud();for(let i=0;i<14;i++)queueCard(enemies[0])`);
    advance(55+14*211);
    assert(run("!draftOpen()&&!state.run.queue.length&&runSkill(2)?.evo===2&&runSkill(0)?.evo===2"),weapon+' automated build');
    assert(run('autoReport.cards>=10'));
    run(`state.draftPlans[state.weapon].order=[3,0];queueCard(enemies[0])`);advance(266);
    assert(!run("runSkill(3)"),'no automatic replacements by default');
    run('state.draftPlans[state.weapon].swap=true;state.run.rolls=3;queueCard(enemies[0])');advance(265);
    assert(run("runSkill(3)?.level===5&&runSkill(0)?.level===5"));
    run("enterZone('camp');state.auto=false");
  }
  for(const mode of ['map','progress']){
    init();
    run(`state.auto=true;state.autoMode='${mode}';enterZone('forest',2490,false);queueCard(enemies[0]);updateDraft(1)`);
    const tap=()=>canvasClick({clientX:run('innerWidth/2'),clientY:540,detail:1});
    const report=run('autoReport');
    pick(0);tap();
    let blocked=false;
    querySelector('#autoBtn').onkeydown({key:'Enter',repeat:true,preventDefault(){blocked=true;}});
    assert(blocked,'held Enter must not toggle auto battle when focus returns');
    assert(run(`state.auto&&state.autoMode==='${mode}'&&!clickMoveTarget&&runSlots().length===1`),'repeat tap must not cancel auto battle');
    advance(30);
    assert(run("player.autoTarget&&state.auto"),'auto targeting resumes after picking a card');
    assert(report&&run('autoReport')===report&&report.cards===1,'continue the same idle report');
    tap();
    assert(run('!state.auto&&!!clickMoveTarget'),'deliberate map clicks still move the player');
  }
  init();
  run("enterZone('camp');state.run=null");
  for(let i=0;i<run('fieldMaps.length');i++){
    run(`finishMap(fieldMaps[${i}]);finishLine(fieldMaps[${i}].chapter);enterZone('forest',110,false,fieldMaps[${i}].id,true)`);
    assert(run("platforms().length===1&&player.x+player.w/2===zoneWidth/2&&player.y+player.h===420&&clickableAt(zoneWidth/2,350)?.kind!=='checkpoint'"),'ground centre without a stone '+i);
    assert(run("enemies.some(e=>Math.abs(e.x-zoneWidth/2)<125)"),'centre is open to enemy spawns '+i);
    assert(run("enemies.length>=60&&enemies.length<=90&&enemies.every(e=>e.platformId===0&&e.x>=0&&e.x+e.w<=zoneWidth)"),'regular spawn bounds '+i);
    run('for(const enemy of enemies)onCardKill(enemy)');
    assert.equal(run('state.run.queue.length'),2,'simultaneous kills keep only the two opening cards');
    const initial=run('enemies.pop();enemies.length');
    run('for(let n=enemies.length;n<=90;n++)spawnReinforcement()');
    assert(run(`enemies.length===90&&enemies.slice(${initial}).every(e=>e.platformId===0&&
      e.x>=0&&e.x+e.w<=zoneWidth&&Math.abs(e.x-player.x)>=140)`),'reinforcement positions '+i);
  }
  run("channelState().eliteReady=true;spawnElite()");
  assert(!run("enemies.some(e=>e.type==='elite')"),'no bounty elite in endless');
  run('state.run.defeated=ELITE_INTERVAL;spawnChapterThreat()');
  assert.equal(run("enemies.filter(e=>e.type==='elite').length"),1,'elite still spawns at the regular mob cap');
  init();
  run('state.run.kills=3;state.run.pity=2');
  for(const level of [1,299]){
    let prev=1;
    for(let skill=1;skill<=5;skill++){
      const rules=run(`state.level=${level};state.run.slots=[0,1].map(id=>({id,level:${skill}}));cardDropRules()`);
      assert(rules.chance<prev&&rules.chance<=.08&&rules.minKills>=4);
      prev=rules.chance;
      for(const roll of [0,.99]){
        const interval=run(`(()=>{
          const random=Math.random;
          try{
            Math.random=()=>${roll};state.run.queue=[];state.run.dry=0;
            for(let n=1;n<=100;n++){onCardKill(enemies[0]);if(state.run.queue.length)return n;}
          }finally{Math.random=random;}
        })()`);
        assert.equal(interval,roll?rules.pity:rules.minKills,'live drop limits override saved pity');
      }
    }
  }
  for(const dir of [-1,1]){
    init();
    run(`state.auto=false;state.run.defeated=17;player.dir=${dir};
      player.x=player.dir*(zoneWidth*2-35);camera=targetCameraX();
      enemies=[makeEnemy(player.dir>0?132:zoneWidth-132,'mush')];
      enemies[0].stun=5;enemies[0].laneOffset=0;
      ${dir<0?'mobileInput.axis=-1':'keys[state.keyBindings.right]=true'}`);
    advance(19);
    assert(run(`player.x*player.dir>zoneWidth*2&&Math.abs(player.x-camera-W*.42)<60&&
      state.run.defeated===17&&enemies.length===1&&Math.abs(enemies[0].x-player.x)<155&&
      enemies[0].homeX===enemies[0].x&&enemies[0].patrolTargetX>=enemies[0].minX&&enemies[0].patrolTargetX<=enemies[0].maxX`),'continuous movement and patrol across laps');
    run('clearControls();draw();drawMiniMap();spawnReinforcement();setClickMoveTarget({x:player.x+player.dir*230,y:420})');
    assert(run(`Math.abs(enemies[1].x-player.x)>=140&&Math.abs(enemies[1].x-player.x)<=zoneWidth/2&&
      clickMoveTarget.x===player.x+player.dir*230&&shadowOffset()===-62*player.dir`),'respawns, click targets and shadows stay in the current lap');
  }
  init();
  const count=run('enemies.length');
  run(`state.auto=true;state.autoMode='map';state.run.kills=3;
    damageEnemy(enemies[0],1e6);player.buffs.lost=20`);
  assert(run('respawns.length===1&&respawns[0]>=.8&&respawns[0]<=1.6'));
  advance(40);
  assert.equal(run('enemies.length'),count-1);
  advance(65);
  assert.equal(run('enemies.length'),count,'auto map refills in 0.8–1.6 seconds');
  start();
  assert(run('!state.auto&&!inEndless()&&!respawns.length&&runSlots().length===2'),'exit resets the build');
  assert(run("fieldX(-20,20,zoneWidth)===20&&fieldX(zoneWidth+90,20,zoneWidth)===zoneWidth"),'ordinary boundaries remain solid');
  run("player.buffs.lost=0;state.auto=true;enemies=[];updateAutoProgress(8)");
  assert(run('!state.auto&&!enemies.length'),'ordinary maps stop when cleared');
  run("state.auto=true;state.autoMode='progress';updateAutoProgress(8)");
  assert(run("state.auto&&state.fieldMapId==='c1s1m2'&&!inEndless()&&runSlots().length===2"),'ordinary auto progression keeps exploration separate');
  run("state.auto=false;enterZone('camp')");
  console.log('Checked all field drafts, card drop limits, safe respawns, queued cards, world pause, refresh, two-slot swaps, evolution, death, timed recommendations and uninterrupted auto battle after manual picks');
};
