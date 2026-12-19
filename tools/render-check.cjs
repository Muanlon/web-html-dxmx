// Runs the production Canvas game in isolation. No localStorage writes or browser needed.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { createCanvas:makeCanvas, loadImage, Path2D } = require('@napi-rs/canvas');
const dist = path.resolve(__dirname, '../dist');
const read = file => fs.readFileSync(path.join(dist, file), 'utf8');
const game = read('game.js');
const width = Number(process.env.TEST_WIDTH || 1920);
const drawn = new Set();
function createCanvas(w,h) {
  const canvas=makeCanvas(w,h),ctx=canvas.getContext('2d'),paint=ctx.drawImage;
  ctx.drawImage=function(image,...args){
    // Check the two source-pixel axes after both atlas cropping and Canvas transforms.
    const [sw,sh]=args.length===8?args.slice(2,4):[image.naturalWidth||image.width,image.naturalHeight||image.height];
    const [dw,dh]=args.length===2?[sw,sh]:args.slice(-2);
    const {a,b,c,d}=this.getTransform();
    const sx=Math.hypot(a,b),sy=Math.hypot(c,d),x=sx*Math.abs(dw/sw),y=sy*Math.abs(dh/sh);
    if(Math.abs(x-y)>1e-5*Math.max(x,y)||Math.abs(a*c+b*d)>1e-5*sx*sy){
      const src=Object.keys(images).find(key=>images[key]===image)||'offscreen canvas';
      assert.fail(`${src} distorted: ${sw}×${sh} to ${dw}×${dh}, pixel scales ${x} / ${y}`);
    }
    drawn.add(image);
    return paint.call(this,image,...args);
  };
  return canvas;
}
const stage = createCanvas(1920, 1080);
const elements = new Map([['#game',stage],['#miniMap',createCanvas(224,104)]]);
const noop = () => {};
function querySelector(selector) {
  if (!elements.has(selector)) elements.set(selector, element());
  return elements.get(selector);
}
function element() {
  const classes = new Set();
  return {
    showModal(){this.open=true},close(){this.open=false},focus:noop,
    querySelector, querySelectorAll:()=>[], addEventListener:noop, closest:querySelector, append:noop,
    setAttribute:noop, removeAttribute:noop, replaceChildren:noop, hasAttribute:()=>false,
    getBoundingClientRect:()=>({width,height:1080,left:0,top:0}), dataset:{}, style:{setProperty:noop},
    classList:{
      add:c=>classes.add(c), remove:c=>classes.delete(c),
      toggle:(c,on)=>on?classes.add(c):classes.delete(c),
      contains:c=>classes.has(c)
    }
  };
}
Object.assign(stage,element());
elements.set('.inventory-character-art',Object.assign(createCanvas(420,420),element()));
let panelClick,canvasClick;
stage.addEventListener=(name,handler)=>{if(name==='click')canvasClick=handler;};
querySelector('#panelBody').addEventListener=(name,handler)=>{if(name==='click')panelClick=handler;};
const document = {...element(), documentElement:element(), body:element(),
  createElement:name=>name==='canvas'?createCanvas(1,1):element()};
if (width>1920) document.documentElement.classList.add('game-only');
const calls = [], timers = new Map(), images = {};
let clock=0, seed=1337, seq=0;
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const gameAudio={isMuted:()=>false,getVolume:()=>100,unlock:noop};
for (const api of ['sfx','attack','skill','ambient']) gameAudio[api]=(...args)=>calls.push([api,...args]);
const sandbox=vm.createContext({
  console,document,Path2D,images,innerWidth:width,innerHeight:1080,navigator:{userAgent:''},
  window:{GameAudio:gameAudio},performance:{now:()=>clock},Math:Object.assign(Object.create(Math),{random}),
  localStorage:{getItem:()=>null,setItem:noop},matchMedia:()=>({matches:false}),
  addEventListener:noop,requestAnimationFrame:noop,
  setTimeout:(fn,ms=0)=>{timers.set(++seq,{fn,at:clock+ms});return seq;},clearTimeout:id=>timers.delete(id)
});
const run=code=>vm.runInContext(code,sandbox,{filename:'game.js'});
function advance(frames) {
  for(let i=0;i<frames;i++) {
    clock+=1000/60;
    for(const [id,event] of timers) if(event.at<=clock) { timers.delete(id);event.fn(); }
    run('update(1/60)');
  }
}
function render(name) {
  const ledge=run('art.ledge');
  drawn.delete(ledge);
  run('draw()');
  assert.ok(drawn.has(ledge),name+' renders foreground');
  const file=path.join(dist,'../design-previews','dayless-'+name+(width===1920?'':'-'+width)+'.webp');
  fs.writeFileSync(file,stage.toBuffer('image/webp',92));
  console.log(name,stage.width,stage.height,run('({x:player.x,y:player.y+player.h,camera,zone:state.zone})'));
}

function checkMageAnimation(){
  const fx=run('window.DaylessMageFX'),storm=run('window.DaylessStormFX'),sky=run('window.drawAstralSky');
  const image=run('art.mageFx'),c=createCanvas(320,320).getContext('2d');
  const chain={originX:20,nodes:[45,135,225].map(dx=>({dx,dy:0})),beats:run('chainBeats')};
  const spread={delay:.4,beats:run('stormBeats'),radii:run('stormRadii')};
  for(const [kind,draw] of Object.entries({
    orb:fx.orb,roots:fx.roots,meteor:(c,a)=>fx.meteor(c,a,image),
    chain:(c,a)=>storm.chain(c,{...a,...chain}),spread:(c,a)=>storm.spread(c,{...a,...spread}),
    sky:(c,a)=>sky(c,{life:a.life*4,maxLife:4},320,320,160,265,false)
  })){
    const frames=[.4,.55].map(age=>{
      c.clearRect(0,0,320,320);
      const attack={x:110,y:90,w:100,h:160,laneY:265,dir:1,life:1-age,maxLife:1,delay:.62,startX:180,startY:180,impactX:180,impactY:180};
      draw(c,attack);
      return c.getImageData(0,0,320,320).data;
    });
    assert.notDeepEqual(frames[0],frames[1],kind+' animates even with a fixed position and full opacity');
    assert(frames.every(frame=>frame.some((value,i)=>i%4===3&&value>0)),kind+' remains visible');
  }
  console.log('Checked mage spell motion at fixed positions and undistorted meteor texture');
}
function checkEquipmentFrames() {
  const {drawHeroCell,art,equipmentSets,gearSlotOrder}=run('({drawHeroCell,art,equipmentSets,gearSlotOrder})');
  const c=makeCanvas(128,128).getContext('2d');
  for(const [weapon,body] of Object.entries({sword:art.hero,staff:art.staffHero,bow:art.bowHero})){
    const base=makeCanvas(362,362).getContext('2d'),toe={sword:[250,340],staff:[248,322],bow:[252,340]}[weapon];
    run('window.DaylessWeapons').drawBase(base,body,weapon,0,0,0,362);
    assert.ok(base.getImageData(...toe,1,1).data[3]>0,weapon+' test samples the original shoe');
    run('window.drawDaylessBoots').erase(base,weapon,0);
    assert.equal(base.getImageData(...toe,1,1).data[3],0,weapon+' original shoe removed before replacement');
    function pixels(equipment,i){
      c.clearRect(0,0,128,128);
      drawHeroCell(c,{weapon,equipment},i<12?body:art.heroResponse,i,7,7,114);
      return c.getImageData(0,0,128,128).data;
    }
    const bare=pixels({},0);
    for(const set of equipmentSets){
      const kit={};
      for(const slot of gearSlotOrder){
        kit[slot]={setId:set.id,quality:'rare'};
        assert.notDeepEqual(pixels({[slot]:kit[slot]},0),bare,weapon+' '+set.id+' '+slot);
      }
      for(let i=0;i<16;i++){
        const dressed=pixels(kit,i);
        assert.notDeepEqual(dressed,pixels({},i),weapon+' '+set.id+' pose '+i);
      }
    }
  }
  console.log('Checked individual gear slots and all 336 full outfits in motion');
}

function checkEnemyFacing() {
  run("setupShot('sword',300);Object.assign(enemies[0],{dir:1,vx:-35,patrolPause:.5})");
  advance(2);
  assert.equal(run("enemies[0].dir"),-1,'patrol follows velocity');
  run("Object.assign(enemies[0],{vx:100,hit:.25})");
  advance(2);
  assert.equal(run("enemies[0].dir"),-1,'knockback keeps facing');
  run("setupShot('sword',18);Object.assign(enemies[0],{dir:1,vx:40,attackCd:0})");
  advance(2);
  assert.ok(run("enemies[0].attackTime>0 && enemies[0].dir===-1"),'attack faces player despite momentum');

  // Inspect the actual Canvas transforms and atlas cuts in both directions.
  const frames=run(`(()=>{
    const result={},draw=ctx.drawImage;
    try {
      for(const id of [...Object.keys(monsterAnimationSources),'boss','fallback']){
        const anim=monsterAnimations[id]||defaultMonsterAnimation;
        const e=makeEnemy(820,id==='boss'?'boss':anim.fly?'moth':'mush');
        e.monsterId=id;
        e.hitDir=-1;e.hitWeight=1.35;
        result[id]='';
        ctx.drawImage=(...args)=>{
          if(Math.abs(ctx.getTransform().b)>.001)throw Error(id+' whole sprite rotated on '+e.animState);
          if(id!=='fallback'){
            const row=Math.round(args[2]*3/args[0].naturalHeight);
            if(row!==['walk','attack','hit'].indexOf(e.animState))throw Error(id+' wrong animation row');
            const column=Math.round(args[1]*4/args[0].naturalWidth);
            if(row===1&&column!==attackFrame)throw Error(id+' wrong attack frame');
          }
          result[id]+=Math.sign(ctx.getTransform().a)===e.dir?'+':'-';
          return draw.apply(ctx,args);
        };
        let attackFrame;
        for(e.dir of [-1,1]) for(e.animState of ['walk','attack','hit']) for(let i=0;i<4;i++){
          attackFrame=i;
          const phase=e.animState==='attack'?[.2*anim.hitAt,.7*anim.hitAt,anim.hitAt+.025,.96][i]:(i+.5)/4;
          e.animStateTime=phase*(id==='boss'?.88:anim.walkDuration);
          e.attackTime=e.animState==='attack'?(1-phase)*e.attackDuration:0;
          e.hit=e.animState==='hit'?(1-phase)*e.hitDuration:0;
          drawEnemy(e);
        }
      }
    } finally {ctx.drawImage=draw;}
    return result;
  })()`);
  const source={boss:'------------','dayless-redhorn':'-----++-----','dayless-tendrilleech':'----++++----',fallback:'----++++----'};
  for(const [id,signs] of Object.entries(frames))assert.equal(signs,(source[id]||(id.startsWith('verdant-')?'------------':'++++++++++++')).repeat(2),id+' facing');
  console.log('Checked enemy facing on',Object.keys(frames).length,'sheets, both directions');
}

function checkEnemyActions() {
  assert.ok(run(`fieldMaps.every(map=>[map.primary,map.secondary].every(p=>{
    const id=p.motionId||p.id;
    return monsterAnimationSources[id]&&hurtPoses[id]&&monsterAnimations[id].fly===(p.behavior==='moth');
  }))`),'all map enemies have matching attack and hurt rows');
  for(const type of ['mush','moth','elite','boss'])for(const dodge of [false,true]){
    run(`setupShot('sword',40);state.hp=state.maxHp;
      Object.assign(player,{x:zoneWidth/2-player.w/2,inv:0,shield:0,laneOffset:0});
      enemies=[makeEnemy(player.x+15,'${type}')];
      if('${type}'!=='boss')setMonsterMotion(enemies[0],chapterOneMonsters.${type==='moth'?'echomoth':'blindcap'});
      Object.assign(enemies[0],{attackCd:0,debuffCd:0,laneOffset:0,vx:-35})`);
    advance(1);
    const e=run('enemies[0]'),hp=run('state.hp'),{x,dir,floorY}=e;
    assert.ok(e.attackHitPending&&e.animState==='attack',type+' starts windup');
    const hitAt=run('(monsterAnimations[enemies[0].monsterId]||defaultMonsterAnimation).hitAt');
    const windup=e.attackDuration*hitAt;
    assert.ok(windup+1e-6>=(type==='boss'?.88:type==='elite'?.56:.4));
    if(e.maxPoise){
      run('damageEnemy(enemies[0],1,90)');
      assert.ok(e.attackHitPending&&run('enemyArtFrame(enemies[0],monsterAnimations[enemies[0].monsterId]||defaultMonsterAnimation).row===2'));
    }
    if(dodge)run('player.laneOffset=GROUND_LANE_MAX');
    advance(Math.floor(windup*60)-1);
    assert.ok(e.attackHitPending&&e.x===x&&e.floorY===floorY&&e.dir===dir,type+' locked warning');
    assert.ok(run('state.hp')===hp&&!e.debuffIndex,type+' no early damage or curse');
    advance(2);
    assert.ok(!e.attackHitPending&&run('enemyArtFrame(enemies[0],monsterAnimations[enemies[0].monsterId]||defaultMonsterAnimation).frame===2'),type+' contact frame');
    assert.equal(run('state.hp')<hp,!dodge,type+' hit only inside warning');
    assert.equal(e.debuffIndex,type==='boss'&&!dodge?1:0,type+' curse respects dodge');
  }
  console.log('Checked all map profiles, warning locks, contact frames and lane dodges');
}

function checkDeviceParity() {
  const initialSeed=seed;
  function replay(w,h,touch) {
    seed=initialSeed;
    querySelector('.game-wrap').getBoundingClientRect=()=>({width:w,height:h,left:0,top:0});
    run("clearControls();syncViewport();state.auto=false;channelState().eliteReady=false;enterZone('forest',110,false)");
    const spawn=run("JSON.stringify([player.x,zoneWidth,player.y,enemies.map(e=>[e.monsterId,e.x,e.laneOffset])])");
    run("setupShot('bow',300);player.attackTime=0;player.dash=0;player.buffs.slow=0");
    run(touch?"mobileInput.axis=mobileInput.axisY=Math.SQRT1_2":"keys[state.keyBindings.right]=keys[state.keyBindings.down]=true");
    advance(6);
    const move=run('[player.x,player.laneOffset,player.vx].map(n=>n.toFixed(6)).join()');
    run("clearControls();player.x=1080;state.jobs.bow=true;state.jobUpgrades.bow=false;triggerFinisher(enemies[0]);updateAttackQueue(.48)");
    const area=run("attacks.find(a=>a.kind==='divine')");
    assert.equal(area.w,248);
    assert.equal(area.x+area.w/2,run('enemies[0].x+enemies[0].w/2'));
    run("hitStop=0;impactAge=1;enemies[0].x=1690;damageEnemy(enemies[0],1)");
    assert.equal(run('hitStop'),0,'extra scenery cannot extend combat hit stop');
    return {spawn,move};
  }
  const desktop=replay(1920,1080,false);
  for(const [w,h] of [[912,420],[912,307],[1024,768]])assert.deepEqual(replay(w,h,true),desktop);
  console.log('Checked identical spawns, full-stick diagonal speed, skill bounds and hit stop');
}

function checkFootsteps() {
  const steps=()=>calls.filter(([,name])=>name==='step');
  function walk(axis) {
    run("clearControls();state.auto=false;enterZone('camp',300,false);player.dash=0;mobileInput.axis="+axis);
    const start=steps().length;
    advance(60);
    return steps().length-start;
  }
  const slow=walk(.35),fast=walk(1);
  assert(slow>0&&slow<fast,'walking has a slower cadence than running');
  const atWall=steps().length;
  run('player.x=900');advance(30);
  run('clearControls();keys[state.keyBindings.up]=true');advance(30);
  assert.equal(steps().length,atWall,'no steps against a wall or on a blocked axis');
  run("clearControls();setupShot('sword',450);keys[state.keyBindings.down]=true");
  advance(22);
  const atEdge=steps().length;
  assert(atEdge>atWall&&steps().at(-1)[2].zone==='forest');
  for(const [,,{speed,volume}] of steps())assert.equal(volume,(.25+.15*speed)/3,'footsteps at one third of previous volume');
  advance(30);
  assert.equal(steps().length,atEdge,'no steps at the lane limit');
  run("clearControls();player.dashCd=0;doDodge(1)");advance(9);
  assert.equal(steps().length,atEdge,'no grounded steps during a dash');
  console.log('Checked footfalls at both speeds and at ground boundaries');
}

function checkCampStart() {
  run("clearControls();state=fresh();state.level=71;state.gold=102021;state.fieldKills[state.fieldMapId]=20");
  for(const zone of ['forest','boss','camp']) {
    run(`running=false;state.zone='${zone}';state.auto=true;state.autoMode='progress'`);
    querySelector('#startBtn').onclick();
    assert(run("!running && creator.hidden && !roster.hidden && slots.innerHTML.includes(state.playerName)"));
    querySelector('#enterHero').onclick();
    assert(run("running && state.zone==='camp' && !state.auto && !enemies.length && player.onGround"),zone+' save starts in camp');
    assert(run("state.level===71 && state.gold===102021 && state.fieldKills[state.fieldMapId]===20"));
  }
  run("enterZone('forest',110,false)");
  assert(run("state.fieldKills[state.fieldMapId]===20 && enemies.length>0"),'manual expedition restores field progress');
  console.log('Checked camp starts from field, boss and camp saves and subsequent expeditions');
}

async function main() {
  const paths=new Set((game+read('index.html')+read('style.css')).match(/assets\/[\w.-]+\.(?:webp|png)/g));
  paths.add('assets/forge-materials-scene-v4.webp');
  for(const [,atlas] of game.matchAll(/(?:atlas|iconAtlas):'([\w.-]+\.(?:webp|png))'/g)) paths.add('assets/'+atlas);
  await Promise.all([...paths].map(async src=>{
    images[src]=await loadImage(path.join(dist,src));
    assert.ok(images[src].naturalWidth&&images[src].complete,src);
  }));
  console.log('Decoded',paths.size,'assets');
  // Unwrap only inside the VM, and deliver decoded images even for lazy monster loads.
  run(read('atlas.js'));
  run(read('skills.js'));
  run(read('branch-icons.js'));
  run(read('title-effects.js'));
  run(read('badge-effects.js'));
  run(read('skill-branches.js'));
  run(read('boots.js'));
  run(read('armor.js'));
  run(read('helm.js'));
  run(read('gear-effects.js'));
  run(read('mage-fx.js'));
  run(read('storm-fx.js'));
  run(read('astral-fx.js'));
  run(read('bow-fx.js'));
  run(read('weapons.js'));
  run(read('enhancement.js'));
  run(game.trim().replace(/^\(\(\) => \{/,'').replace(/\}\)\(\);$/,'')
    .replace(/const loadArt\s*=[^\n]+/,'const loadArt=src=>images[src];'));
  const openingState=run('JSON.stringify(state)'),openingSeed=seed;
  checkEquipmentFrames();
  checkMageAnimation();
  assert(run(`chapterDefs.every((_,i)=>{
    const maps=chapterMaps(i),atlas=campTravelPanel(maps[0]);
    return !atlas.includes('#undefined')&&maps.every(m=>atlas.includes('data-piece="'+m.id+'"'));
  })`),'each chapter renders all of its map pieces, including locked ones');
  assert.equal(run("JSON.stringify(state)"),openingState,'previewing chapters must not change progress');
  for(const t of [.8,1.46,1.68,2.32,2.85]) {
    run('drawOpening('+t+')');
    assert(!querySelector('#startScreen').classList.contains('ready'));
  }
  assert(querySelector('#startScreen').classList.contains('awake'));
  run('drawOpening(menuAt)');
  assert(querySelector('#startScreen').classList.contains('ready'));
  assert(run('openingArt').every(image=>drawn.has(image)));
  assert.equal(run('JSON.stringify(state)'),openingState);
  assert.equal(seed,openingSeed);
  assert(!run('running'));
  console.log('Checked opening art, title before menu and untouched game state');
  assert.equal(run('state.firstRun'),'create');
  for(const job of ['sword','staff','bow']){
    run(`previewClass('${job}')`);
    for(let i=0;i<5;i++){
      const start=calls.length;
      run(`previewSkill(${i});idleDrawAt=0;drawCreation(460);drawCreation(900);drawCreation(2700);drawCreation(2800)`);
      const preview=calls.slice(start);
      assert.equal(preview.filter(([api,w,n])=>api==='skill'&&w===job&&n===i).length,1);
      if(job==='staff'&&i<4){
        const land=['fireBurst','chainBolt','thunderRing','meteorLand'][i];
        assert.equal(preview.filter(([api,n])=>api==='sfx'&&n===land).length,[1,3,4,1][i],land+' preview impacts');
      }
    }
    assert.equal(run('JSON.stringify(state)'),openingState,'previews must not change the save');
    assert(run('!running && !attacks.length && !effects.length'));
  }
  run("window.DaylessPrologue={play:({finish})=>finish()};originInput.value='  试弓  ';creator.onsubmit({preventDefault(){}})");
  assert(run("running && state.zone==='camp' && state.weapon==='bow' && state.playerName==='试弓'"));
  assert(run('!state.firstRun && state.tutorial && state.trackedTasks.main && !state.tasksCollapsed'));
  run("state=JSON.parse("+JSON.stringify(openingState)+");delete state.firstRun");
  console.log('Checked all 15 class previews, new character and tracked main quest');
  // Use the quiet part of the elite respawn cycle, without its red screen overlay.
  run("running=true; channelState().eliteReady=false; enterZone('camp')");
  const savedPose=run('({x:player.x,dir:player.dir,leapTime:player.leapTime})');
  const labels=run(`(()=>{
    const paint=ctx.fillText,points=[];
    ctx.fillText=function(text,x,y){
      const {a,d,e,f}=this.getTransform();
      if(text===state.playerName||text===titleData[state.cosmetics.title].name){
        const expectedY=player.y+player.h-leapHeight()-(text===state.playerName?117:140);
        points.push([(x*a+e)/RENDER_SCALE-player.x-player.w/2,(y*d+f)/RENDER_SCALE-expectedY]);
      }
    };
    try{
      for(const npc of campNpcs)for(const dir of [-1,1])for(const offset of [-56,0,56]){
        Object.assign(player,{x:npc.x-player.w/2+offset,dir,leapTime:dir<0 ? .19 : 0});
        drawPlayerIdentity();
      }
    }finally{ctx.fillText=paint;}
    return points;
  })()`);
  Object.assign(run('player'),savedPose);
  assert.equal(labels.length,run("campNpcs.length")*12);
  assert.ok(labels.every(([x,y])=>Math.abs(x)<.01&&Math.abs(y)<.01),'camp name and title stay anchored to player');
  console.log('Checked',labels.length,'name and title positions around camp NPCs');
  advance(40);render('camp');
  run("enterZone('forest');combatBanner=null");
  advance(20);render('forest');
  run(`
    state.maxMp=100;
    state.jobs.sword=state.jobs.staff=state.jobs.bow=true;
    function setupShot(weapon,range,ids=[0,1]) {
      state.run=null;
      state.weapon=weapon;
      enterZone('forest',1080,false);
      state.run.slots=ids.map(id=>({id,level:1,evo:0}));
      state.mp=state.maxMp;
      player.dir=1;player.skillCd.fill(0);player.attackCd=0;player.vy=0;player.dash=0;
      combatBanner=null;camera=player.x-W*.42;cameraY=0;
      const target=enemies.find(e=>e.type==='mush')||enemies[0];
      enemies=[target];
      Object.assign(target,{x:player.x+range,homeX:player.x+range,minX:700,maxX:1600,laneOffset:0,floorY:player.y+player.h,
        y:player.y+player.h-target.h,attackCd:5,hp:5000,maxHp:5000});
      player.autoTarget=target;
    }
  `);
  const shots={sword:[0,90,8],staff:[3,202,43],bow:[1,115,29]};
  for(const [weapon,[preview,range,frames]] of Object.entries(shots)) for(let rank=-1;rank<5;rank++) {
    timers.clear();
    const start=calls.length;
    const label=weapon+' '+(rank===-1?'basic':'skill '+rank);
    run(`setupShot('${weapon}',${preview===rank?range:82},[${rank>=0&&rank<4?rank:0}])`);
    run(rank===-1?'doAttack()':rank===4?'triggerFinisher(enemies[0])':`useSkill(${rank})`);
    // Exercise airborne projectiles as well as the impact frames.
    advance(6);run('draw()');
    if(weapon==='bow'&&rank===3)run('player.attackCd=0;doAttack()');
    const impact={bow:[45,frames,57,30,76],staff:[12,56,30,frames,100]}[weapon]?.[rank];
    advance((impact??(preview===rank?frames:rank===3?35:12))-6);
    if(preview===rank)render(weapon);else run('draw()');
    const events=calls.slice(start);
    assert.ok(events.some(([api,w,n])=>w===weapon&&(rank===-1?api==='attack':api==='skill'&&rank===n)),label+' cast');
    assert.ok(events.some(([,name])=>name==='enemyHit'),label+' hit');
    assert.ok(run('enemies[0].hp<5000'),label+' damage');
  }
  timers.clear();
  run("enterZone('boss',300);combatBanner=null");
  advance(9);render('boss');
  run("setupShot('sword',400);player.attackTime=0;player.inv=0;keys[state.keyBindings.right]=true");
  advance(20);
  run("keys[state.keyBindings.right]=false;player.dashCd=0;pressAction('dash')");
  advance(96);
  run("player.y-=16;player.vy=160;player.onGround=false");
  advance(10);
  run("playerHit(10,player.x+20,'mush');state.mp=0;useSkill(0)");
  const heard=new Set(calls.filter(([api])=>api==='sfx').map(([,name])=>name));
  console.log('Checked 3 basic attacks, 15 skills and events:',[...heard].join(', '));
  for (const name of ['zone','divineLand','starPulse','step','dash','land','playerHit','blocked']) assert.ok(heard.has(name),name);
  timers.clear();
  run("setupShot('sword',80,[]);player.attackCd=.1;pressAction('attack')");
  advance(10);
  assert.ok(run('enemies[0].hp<5000 && queuedAction===null'),'buffered attack');
  const before=calls.length;
  run("player.attackCd=0;heldAttack=1");
  advance(52);
  assert.equal(calls.slice(before).filter(([api])=>api==='attack').length,3,'held attack');
  run("clearControls();player.dashCd=0;keys[state.keyBindings.down]=true;pressAction('dash')");
  advance(22);
  assert.ok(run('player.onGround && player.y+player.h===455'),'lower dodge bound');
  run("clearControls();keys[state.keyBindings.up]=true");
  advance(42);
  assert.ok(run('player.onGround && player.y+player.h===385'),'upper bound');
  run("clearControls();setupShot('sword',75);doAttack();useSkill(0)");
  advance(3);
  assert.equal(run('comboCount'),2,'cleave connects during basic attack');
  console.log('Passed input buffer, hold, dodge limits and independent sword hits');
  for(const weapon of ['sword','staff','bow']){
    run(`setupShot('${weapon}',35);player.inv=0;doAttack()`);
    advance(2);
    assert.ok(run('enemies[0].hp===5000 && playerArtFrame().frame===2'),'windup before contact');
    advance(1);
    assert.ok(run('enemies[0].hp<5000 && playerArtFrame().frame===3 && hitStop>0'),'release, contact and pause');
    const anim=run('player.animTime');
    run('last=0;hitStop=.01;frame(16)');
    assert.ok(Math.abs(run('player.animTime')-anim-.006)<1e-7,'advance remainder of a stopped frame');
    run('player.shield=100;player.shieldTime=1;player.inv=0;shake=0;playerHit(12,player.x+24,"mush");draw()');
    assert.ok(run('player.shield<100 && !damageFlash && !shake && !player.hurtTime && effects.at(-1).blocked'),'shield only');
    assert.ok(calls.some(([,event,data])=>event==='playerHit'&&data.blocked),'guard sound');
    run('player.shield=1;player.inv=0;playerHit(20,player.x+24,"boss");draw()');
    assert.ok(run('damageFlash>0 && player.hitDir===-1 && player.vx<0 && player.hurtTime>0 && !player.shield'),'partial guard, front hit');
    advance(8);run('draw()');advance(10);
    assert.equal(run('player.hurtTime'),0,'recovered');
  }
  run("setupShot('bow',218);state.auto=true;state.mp=60;player.attackCd=player.skillCd[0]=.1;pressAction('attack')");
  advance(11);
  assert.ok(run("player.skillCd[0]>0 && !player.skillCd[1] && attacks.some(a=>a.kind==='triple')"),'buffered attack precedes auto');
  run("state.auto=false;setupShot('bow',220);heldAttack=1;player.attackCd=player.skillCd[0]=.04;pressAction('attack')");
  advance(6);
  assert.ok(run("attacks.length===1 && attacks[0].kind==='triple' && pendingAttacks.length===2"),'hold does not double-cast a buffered attack');
  run("clearControls();setupShot('staff',300,[]);keys[state.keyBindings.left]=true;pressAction('attack')");
  advance(4);
  assert.ok(run("attacks[0].dir===-1 && player.dir===-1"),'turn and fire');
  run("clearControls();setupShot('bow',220);player.attackCd=.1;pressAction('attack');clearControls()");
  advance(12);
  assert.ok(run('!queuedAction && !attacks.length'),'cancel queued attack on release');
  run("setupShot('bow',218,[1,0]);state.mp=13;player.attackCd=player.skillCd[0]=.12;pressAction('attack')");
  for(let i=0;i<6;i++)run('update(.029)');
  assert.ok(run('player.skillCd[0]>0 && !player.skillCd[1]'),'buffer survives 34 fps and skips an unaffordable first slot');
  run("player.shield=10;player.buffs.attack=5;renderBuffs()");
  assert.match(querySelector('#buffHud').innerHTML,/data-skill="1" class="no-mana".*data-skill="0" class="cooling".*data-buff="shield".*data-buff="attack"/);
  run("player.shield=player.buffs.attack=0;player.skillCd.fill(0);state.mp=100;renderBuffs()");
  assert.equal((querySelector('#buffHud').innerHTML.match(/class="ready"/g)||[]).length,2);
  run("setupShot('bow',218);state.mp=0;pressAction('attack')");
  advance(5);
  assert.ok(run("attacks[0].kind==='arrow' && !player.skillCd.some(Boolean)"),'insufficient MP falls back to a basic attack');
  for(const input of ['heldAttack=1','keys[state.keyBindings.attack]=true','state.auto=true']){
    run(`setupShot('bow',218,[1,0]);${input}`);
    const start=calls.length;
    advance(8);
    assert.ok(run('player.skillCd[1]>0 && !player.skillCd[0] && player.attackCd>0'),input+' respects slot order and attack cadence');
    advance(52);
    const casts=calls.slice(start).filter(([api])=>api==='skill'||api==='attack').map(([api,,id])=>api==='skill'?id:'attack');
    assert.deepEqual(casts,[1,0,'attack'],input+' cycles ready skills before basic attacks');
    run('clearControls();state.auto=false');
  }
  run("setupShot('bow',218);player.x=zoneWidth/2-player.w/2;player.buffs.lost=1;pressAction('attack');player.buffs.lost=0");
  assert.ok(run('!player.skillCd.some(Boolean)&&!pendingAttacks.length&&state.mp===state.maxMp'));
  run("player.attackCd=0;pressAction('attack')");
  assert.ok(run('player.skillCd[0]>0&&state.mp<state.maxMp'),'skills can fire at the spawn point');
  run("setupShot('staff',55);doAttack()");
  advance(8);
  assert.ok(run("!attacks.length && effects.some(f=>f.kind==='impactMagic'&&f.stopped)"),'orb dissipates at target cap');
  advance(14);
  assert.notEqual(run('playerArtFrame().row'),2,'no second release at end of follow-through');
  for(const dir of [1,-1]){
    run(`setupShot('staff',${dir*180},[]);player.dir=${dir};state.talents.staff.iceLance=1;
      enemies.push({...enemies[0],x:player.x+${dir*245},homeX:player.x+${dir*245}});doAttack()`);
    advance(7);
    assert(run("attacks.length===1&&attacks[0].kind==='orb'&&attacks[0].w===attacks[0].h&&enemies.every(e=>e.hp===5000)"),'one round light orb, no damage before contact');
    advance(37);
    assert(run("!attacks.length&&enemies[0].hp<5000&&enemies[1].hp===5000"),'basic orb stops on first contact in either direction');
    run('state.talents.staff.iceLance=0');
  }
  for(let level=1;level<=4;level++){
    run(`setupShot('staff',${level===1?55:96},[0]);runSkill(0).level=${level};enemies[0].h=22;enemies.push({...enemies[0],x:player.x+250,homeX:player.x+250});useSkill(0);updateAttackQueue(.04)`);
    assert.equal(run("attacks.filter(a=>a.kind==='orbBig').length"),Math.min(3,level),'one, two, then three bolts');
    advance(10);
    assert(run("enemies[0].hp<5000&&!attacks.some(a=>a.kind==='orbBig')"),'all bolts stop on first contact');
    assert.equal(run("attacks.filter(a=>a.kind==='fireSeal').length"),Number(level===4),'only rank four leaves a single seal per target');
    const hp=run('enemies[0].hp');
    advance(10);
    assert.equal(run('enemies[0].hp'),hp,'no premature blast');
    advance(19);
    assert.equal(run('enemies[0].hp')<hp,level===4,'delayed burst deals actual damage');
    assert.equal(run('enemies[1].hp'),5000,'no bolt pierces the first enemy');
  }
  const chainStart=calls.length;
  run(`setupShot('staff',45,[1]);
    enemies=[45,135,225].map(d=>({...enemies[0],w:20,x:player.x+player.w/2+d-10,vx:0,patrolPause:5}));
    useSkill(1)`);
  assert(run("attacks[0].w===270&&attacks[0].nodes.map(n=>n.dx).join()==='45,135,225'"));
  run('enemies[0].x+=45'); // Move across the shared boundary after the caster locks the nodes.
  advance(32);
  assert(run('enemies.every(e=>e.hp===5000)'),'arcs telegraph the strikes without damage');
  advance(1);
  const firstHp=run('enemies[0].hp');
  assert(firstHp<5000&&run('enemies.slice(1).every(e=>e.hp===5000)'),'first sector only');
  for(const [index,frames] of [17,18].entries()){
    advance(frames);
    assert.equal(run('enemies.filter(e=>e.hp<5000).length'),index+2,'one new target per strike');
    assert.equal(run('enemies[0].hp'),firstHp,'adjacent strikes cannot hit one enemy twice');
  }
  assert.equal(calls.slice(chainStart).filter(([,name])=>name==='chainBolt').length,3);
  assert(run("enemies.every(e=>!e.stun&&!e.slow)&&!attacks.some(a=>a.kind==='returnBolt')"),'base chain has no innate control or return strike');
  run("setupShot('staff',150,[1]);Object.assign(runSkill(1),{level:2,branches:[1]});useSkill(1)");
  advance(52);
  assert(run("enemies[0].slow>0&&!enemies[0].stun&&!attacks.some(a=>a.kind==='returnBolt')"),'slow is a separate upgrade');
  run("setupShot('staff',150,[1]);Object.assign(runSkill(1),{level:3,branches:[0,0]});useSkill(1)");
  advance(52);
  assert(run("enemies[0].paralyzed>0&&attacks.some(a=>a.kind==='returnBolt'&&a.spikeTarget===enemies[0])"),'paralysis and return strike upgrades');
  const shockHp=run('enemies[0].hp');
  advance(16);
  assert(run('enemies[0].hp')<shockHp,'return bolt has a second hit');
  advance(48);
  assert(run("!attacks.some(a=>a.kind==='rootBurst'||a.kind==='returnBolt')"),'chain and return bolts clear');
  run("setupShot('staff',325,[1]);enemies[0].patrolPause=5;enemies[0].vx=0;useSkill(1)");
  advance(72);
  assert.equal(run('enemies[0].hp'),5000,'base chain cannot reach a distant target');
  run("setupShot('staff',325,[1]);Object.assign(runSkill(1),{level:2,branches:[1]});performAttack()");
  assert(run("attacks[0].nodes&&attacks[0].w===378"),'range branch extends the chain');
  advance(72);
  assert(run('enemies[0].hp<5000'),'upgraded chain reaches the distant target');
  run("setupShot('staff',325,[1]);performAttack()");
  assert(run("!player.skillCd[1]&&state.mp===state.maxMp&&pendingAttacks.length===1"),'manual attack holds out-of-range chain');
  run("setupShot('staff',325,[1]);state.auto=true;enemies[0].patrolPause=5;enemies[0].vx=0");
  advance(100);
  assert(run("player.x>1080&&player.skillCd[1]>0&&enemies[0].hp<5000"),'auto approaches before casting');
  run("state.auto=false;setupShot('staff',150,[2]);enemies[0].vx=0;enemies[0].patrolPause=5;useSkill(2)");
  const stormStart=calls.length;
  assert(run('attacks[0].x+160===enemies[0].x+enemies[0].w/2'),'spread targets nearby enemies');
  run('enemies.push({...enemies[0],x:attacks[0].x+300,w:12})');
  advance(23);
  assert.equal(run('enemies[0].hp'),5000,'no damage before the first bolt');
  advance(33);
  const beforeSlam=run('enemies[0].hp');
  assert(run("!attacks[0].slammed&&enemies[0].hp<5000"));
  assert.equal(run('enemies[1].hp'),5000,'the inner pulses do not hit the outer rim');
  assert.equal(calls.slice(stormStart).filter(([,name])=>name==='thunderRing').length,3);
  advance(1);
  assert(run('enemies[1].hp<5000'),'the final pulse reaches the outer rim');
  assert(run("attacks[0].slammed&&enemies[0].hitWeight>=1.4&&Math.abs(enemies[0].vx)>100")&&run('enemies[0].hp')<beforeSlam,'final pulse damage and heavy recoil at contact');
  const afterSlam=run('enemies[0].hp');
  advance(48);
  assert.equal(run('enemies[0].hp'),afterSlam,'no extra damage while the rings fade');
  assert.equal(calls.slice(stormStart).filter(([,name])=>name==='thunderRing').length,4,'one sound per pulse');
  run("setupShot('sword',22);enemies[0].attackCd=0");
  advance(2);
  run('damageEnemy(enemies[0],1,0,false,.7)');
  assert.ok(run('!enemies[0].attackHitPending && enemies[0].attackTime===0'),'cancelled windup no longer draws an attack');
  run('impactAge=1;hitStop=0;hitImpulse(1,.6);hitImpulse(-1,1.5);hitImpulse(1,.7)');
  assert.ok(run('impactDir===-1 && hitStop>.045 && hitStop<=.05'),'one strongest impulse per group');
  console.log('Passed impact timing, hurt recovery, shield and manual priority');
  const splashes=[];
  run('camera=0;lastDripTime=0;player.animTime=0');
  for(let i=0;i<640;i++){
    const before=calls.length;
    run('player.animTime+=1/60;drawCaveDrips(art.mid,.2,H*.86,-4,[[523,246,603]],1);lastDripTime=player.animTime');
    if(calls.slice(before).some(([,name])=>name==='drip'))splashes.push(i/60);
  }
  assert.equal(splashes.length,2);
  assert.ok(Math.abs(splashes[1]-splashes[0]-(2.45+.24)*3)<1/60,'drip interval');
  // All branches must be inspectable before spending a point, including locked nodes.
  for(const weapon of ['sword','staff','bow']){
    run(`state.weapon='${weapon}'`);
    assert.ok(run(`weaponTalentData[state.weapon].every(n=>{
      selectedTalentNode=n.id;
      const panel=talentTreeHtml();
      return panel.includes(n.name)&&panel.includes(n.desc)&&!panel.includes('undefined');
    })`),weapon+' talent inspection');
  }
  const choose=(dataset,key)=>panelClick({target:{closest:()=>({dataset,hasAttribute:name=>name===key})}});
  run("state.talentPoints=10;selectedTalentNode='foundation';openInventorySubpanel('talents')");
  choose({talent:'mobility'});
  assert.equal(run("talentSpent()"),0,'locked node');
  choose({talent:'foundation'},'data-many');
  choose({talentNode:'resource'});
  choose({talent:'resource'});
  assert.ok(run("talentSpent()===6 && state.talentPoints===4 && talentRank('resource')===1"),'batch and single');
  choose({},'data-talent-reset');
  assert.ok(run("talentSpent()===0 && state.talentPoints===10"),'refund');
  console.log('Checked 81 talent entries, prerequisites, purchases and refund');
  run(`setupShot('sword',130);enemies=[];drops=[];player.animTime=2;
    const lootSource={x:1000,y:370,w:44,h:48,floorY:420,type:'mush'};
    function rateFor(type,n){
      drops=[];lootSource.type=type;
      for(let i=0;i<n;i++)spawnGear(lootSource);
      return drops.length/n;
    }`);
  const rates=run("[rateFor('mush',30000),rateFor('elite',6000),rateFor('boss',120)]");
  assert.ok(Math.abs(rates[0]-.02)<.003&&Math.abs(rates[1]-.5)<.03&&rates[2]===1,'gear rates');
  console.log('Sampled gear rates',...rates);
  run(`drops=[];lootSource.type='mush';state.quests.armament.status='active';
    const originalRandom=Math.random;Math.random=()=>.1;
    spawnGear(lootSource);spawnGear(lootSource);Math.random=originalRandom;`);
  assert.equal(run('drops.length'),1,'only the first quest drop gets a boost');
  run(`drops=[];
    for(const [i,quality] of gearQualityOrder.entries()){
      const gear=createGear(['weapon','helmet','charm','armor','boots'][i],quality,'sword',[1,40,80,120,210][i]);
      drops.push({kind:'gear',gear,color:gearQualities[quality].color,x:camera+W*.52+i*75,y:407,floorY:407,life:1.55,collectAt:3,spin:i});
    }
    for(const [i,id] of Object.keys(lootFrames).entries()){
      drops.push({kind:potionData[id]?'potion':id,potion:potionData[id]?id:null,x:camera+W*.09+i*30,y:421,floorY:421,life:1.55,collectAt:3,spin:i});
    }`);
  render('loot');
  run('for(const {id:setId} of equipmentSets)drawDrop({...drops[0],gear:{...drops[0].gear,setId}})');
  run("state.effectLevel='reduced';draw();drops.forEach(d=>d.life=d.collectAt);draw()");
  checkEnemyFacing();
  for(const level of ['full','reduced']){
    run(`state.effectLevel='${level}';setupShot('bow',74);doAttack()`);
    advance(3);
    const arrowDrawn=run(`(()=>{
      let arrow=false;
      const paint=ctx.drawImage;
      ctx.drawImage=function(image,x,y,...args){
        if(image===art.combat&&x===combatFrames.arrow[0]&&y===combatFrames.arrow[1])arrow=true;
        return paint.call(this,image,x,y,...args);
      };
      try{draw();}finally{ctx.drawImage=paint;}
      return attacks.length===0&&enemies[0].hp<5000&&arrow;
    })()`);
    assert.ok(arrowDrawn,level+' close shot leaves a visible arrow after contact');
  }
  run("setupShot('bow',300);useSkill(0)");
  advance(3);
  assert.equal(run('pendingAttacks.length'),2,'two more arrows scheduled');
  run("running=false");
  advance(15);
  assert.equal(run('pendingAttacks.length'),2,'pause holds volley');
  run("running=true");
  advance(7);
  assert.equal(run('pendingAttacks.length'),1,'second shot released separately');
  run("enterZone('camp')");
  assert.equal(run('pendingAttacks.length'),0,'cancel queued volley on map change');
  console.log('Checked close-range arrow visibility, pause and zone change');
  run(`for(const sizeClass of ['medium','large'])drawPlatform({sizeClass,x:100,y:300,w:250,h:50});`);
  for(const key of ['campBackground','mid','far','ground','hero','staffHero','bowHero','combat','loot','platformMedium','platformLarge'])
    assert.ok(drawn.has(run('art.'+key)),key+' rendered');
  assert.ok(drawn.has(run('bossAnimationArt()')),'boss rendered');
  console.log('Checked aspect ratios on',Object.values(images).filter(image=>drawn.has(image)).length,'assets at',stage.width,stage.height);
  Object.assign(querySelector('#panel'),{show(){this.open=true;},close(){this.open=false;}});
  run(`state.weapon='sword';
    state.equipment=Object.fromEntries(gearSlotOrder.map(slot=>[slot,createGear(slot,'epic','sword',1)]));
    state.gear=[createGear('weapon','rare','sword',40),createGear('weapon','rare','bow',40)];
    openPanel('inventory')`);
  assert.equal(run("inventoryPanel().match(/data-worn=/g).length"),6);
  const gearState=run('JSON.stringify(state)'),gearAtk=run('equippedAttack()'),gearDef=run('equippedDefense()');
  choose({compare:'0'});
  choose({equipIndex:'1'});
  assert.equal(run('JSON.stringify(state)'),gearState,'cannot equip an item from another class');
  const preview=run('gearChange(state.gear[0])');
  assert.equal(run('JSON.stringify(state)'),gearState,'preview does not change gear');
  choose({equipIndex:'0'});
  assert.equal(run('equippedAttack()')-gearAtk,preview.attack);
  assert.equal(run('equippedDefense()')-gearDef,preview.defense);
  assert.ok(run("state.weapon==='sword' && state.equipment.offhand && state.gear.some(g=>g.weapon==='bow')"));
  const inherit=run('state.equipment.weapon.inheritedAttack');
  for(let i=0;i<2;i++)choose({equipIndex:String(run("state.gear.findIndex(g=>g.weapon==='sword')"))});
  assert.ok(inherit>0 && run('state.equipment.weapon.inheritedAttack')===inherit,'no duplicate inheritance');
  choose({unequip:'weapon'});
  assert.ok(run("!state.equipment.weapon && state.gear.length===3"));
  console.log('Checked equipment comparison, set bonuses, class restrictions and inheritance');
  run(`enterZone('forest',1080,false);
    Object.assign(player,{x:1061,dir:1,platformId:0,vx:0,vy:0,animTime:0});
    camera=600;cameraY=0;state.weapon='sword';enemies=[];foregroundLandmarks=[];
    foregroundDecor=[{x:1098,y:411,size:90,frame:4,front:true,flip:1,z:2}];
    foregroundDetails=[{kind:'rock',x:1098,y:411,size:87,frame:3,front:true,flip:-1,z:3}];
  `);
  const order=run(`(function(foot,jump=0){
    player.laneOffset=foot-420;player.y=foot-player.h-jump;player.onGround=!jump;
    const paint=ctx.drawImage,enemy=drawEnemy,result=[];
    const pose=playerArtFrame();
    const hero=window.DaylessWeapons.frame(art.hero,state.weapon,4*pose.row+pose.frame,state.equipment,gearSheet);
    drawEnemy=e=>result.push(e.name);
    ctx.drawImage=function(image,...args){
      if(image===art.decor)result.push('grass');
      if(image===art.detail)result.push('rock');
      if(image===hero)result.push('hero');
      if(image===occlusionCanvas)result.push('mask');
      return paint.call(this,image,...args);
    };
    try{
      const front=[];drawEnvironmentItems(front);
      drawActors([{floorY:410,name:'back'},{floorY:411,name:'front'}],front);
    }finally{ctx.drawImage=paint;drawEnemy=enemy;}
    return result.join(',');
  })`);
  assert.equal(order(390),'hero,back,grass,rock,mask,front','mask overlapping props once');
  const coveredPixels=()=>run('occlusionCtx.getImageData(0,0,occlusionCanvas.width,occlusionCanvas.height).data.some((v,i)=>i%4===3&&v>64)');
  assert.ok(coveredPixels(),'opaque overlap shows a silhouette');
  run('foregroundDecor[0].x=1190;foregroundDetails[0].x=1190');
  assert.equal(order(390),'hero,back,grass,rock,mask,front');
  assert.ok(!coveredPixels(),'nearby empty pixels do not reveal the hero');
  assert.equal(order(411),'back,grass,rock,front,hero','same depth favors actor');
  assert.equal(order(435,50),'back,grass,rock,front,hero','a jump keeps its lane');
  run('foregroundDecor=[];foregroundDetails=[];player.x=20;player.y=395;player.onGround=true;camera=0');
  drawn.delete(run('occlusionCanvas'));
  run('draw()');
  assert.ok(drawn.has(run('occlusionCanvas')),'screen foreground reveals the covered feet');
  const barrier=run('art.barriers');
  for(const x of ['20','zoneWidth/2','zoneWidth-player.w-15']){
    drawn.delete(barrier);
    run(`player.x=${x};camera=targetCameraX();draw()`);
    assert.equal(drawn.has(barrier),x!=='zoneWidth/2','barriers only at combat edges '+x);
  }
  console.log('Checked occlusion depth, ties, jumps, overlapping props and screen foreground');
  document.documentElement.classList.add('game-only');
  run("enterZone('camp',110,false)");
  for(const [w,h] of [[912,307],[912,420],[1024,768],[600,500],[912,420]]){
    querySelector('.game-wrap').getBoundingClientRect=()=>({width:w,height:h,left:0,top:0});
    run("player.x=110;syncViewport();draw()");
    assert.ok(Math.abs(stage.width/stage.height-w/h)<.001,'match landscape viewport');
    assert.ok(run('player.x-camera>=controlLeft'),'spawn stays clear of the move stick');
    run('player.x=890;syncViewport()');
    assert.ok(run('player.x+player.w-camera<=W-controlRight'),'stay clear of skills at the right edge');
  }
  console.log('Checked mobile viewport changes and camera clearance');
  const auto=querySelector('#autoBtn');
  run("state.auto=false;mobileInput.axis=1;mobileStickPointer=4;heldAttack=5;queuedAction={id:'attack'}");
  auto.onclick();
  assert.ok(run("state.auto && state.autoMode==='map' && gameWrap.classList.contains('auto-active')"));
  assert.ok(run("!mobileInput.axis && mobileStickPointer===null && heldAttack===null && !queuedAction"),'auto releases held inputs');
  auto.onclick();
  assert.ok(run("state.autoMode==='progress' && gameWrap.classList.contains('auto-active')"));
  auto.onclick();
  assert.ok(run("!state.auto && !gameWrap.classList.contains('auto-active')"),'restore manual controls');
  console.log('Checked mobile auto mode and input handoff');
  run(`function meterHit(e){
    resolveAttackHit({kind:'heavy',damage:24,dir:1,stun:2,slow:0,hits:new Set(),
      group:{targets:new Set(),maxTargets:1},originX:player.x,y:player.y,h:20},e);
  }`);
  for(const type of ['boss','elite','mush','moth']){
    run(`setupShot('bow',60);enemies=[makeEnemy(player.x+60,'${type}')]`);
    const e=run('enemies[0]');
    if(type==='boss'||type==='elite'){
      assert.ok(e.maxPoise>0 && e.poise===e.maxPoise, type+' has full poise');
      Object.assign(e,{poise:1,attackTime:.3,attackHitPending:true,debuffCd:0,laneOffset:0});
      run('meterHit(enemies[0])');
      const {hp,x}=e;
      assert.ok(!e.poise && !e.attackHitPending && e.stun>0, type+' breaks and cancels attack');
      advance(20);
      assert.equal(e.poise,0,'brief empty hold');
      advance(112);
      assert.ok(Math.abs(e.poise/e.maxPoise-.5)<.001,'half recovered');
      for(let i=0;i<18;i++){
        run('meterHit(enemies[0]);update(0,1/60)');
        advance(4);
        assert.ok(e.x===x && !e.attackHitPending && !e.debuffIndex && e.stun>0 && e.poise<e.maxPoise,'inactive until full');
        advance(1);
        assert.ok(Math.abs(e.poise/e.maxPoise-(.5+(i+1)/36))<.001,'hits do not reset or delay recovery');
      }
      assert.ok(e.hp<hp && !e.stun && e.poise===e.maxPoise,'hurt during recovery and released at full poise');
      run('meterHit(enemies[0])');
      assert.ok(e.poise<e.maxPoise,'next hit removes poise again');
    }else assert.equal(e.maxPoise,0);
    advance(25);
    const hp=e.hp;
    run('damageEnemy(enemies[0],4);damageEnemy(enemies[0],5)');
    assert.equal(run('enemyTrailHp(enemies[0])'),hp,'combined white trail');
    advance(12);
    assert.ok(run('enemyTrailHp(enemies[0])')>e.hp && run('enemyTrailHp(enemies[0])')<hp);
    advance(15);
    assert.equal(run('enemyTrailHp(enemies[0])'),e.hp);
  }
  console.log('Checked damage trails and uninterrupted poise recovery');
  checkEnemyActions();
  checkDeviceParity();
  checkFootsteps();
  checkCampStart();
  const harness={run,advance,assert,querySelector,calls,canvasClick};
  require('./test-battle.cjs')(harness);
  require('./test-gear.cjs')(harness);
  require('./test-explore.cjs')(harness);
  require('./test-journey.cjs')(harness);
  require('./test-move.cjs')(harness);
  require('./test-trial.cjs')(harness);
  require('./test-progression.cjs')(harness);
  require('./test-combat-run.cjs')(harness);
  require('./test-archer.cjs')(harness);
  require('./test-draft.cjs')(harness);
  require('./test-endless-rewards.cjs')(harness);
  require('./test-skills.cjs')(harness);
  require('./test-infinity.cjs')(harness);
  require('./test-enhance.cjs')(harness);

  // One local save, separate characters, one copy of each stored item.
  let saved;
  sandbox.localStorage.setItem=(key,value)=>{if(key==='dayless-v02')saved=JSON.parse(value);};
  run("state=fresh();otherHeroes={};state.weapon='staff';state.level=27;state.playerName='星火';state.gold=701;enterZone('camp');state.gear=[createGear('weapon','rare','sword',1)];openPanel('warehouse')");
  choose({storeGearIndex:'0'});
  assert.equal(saved.warehouse.gear.length,1);
  const sword=saved.warehouse.gear[0].id;
  run("$('#panel').close();running=false;showHeroList(1);previewClass('sword');originInput.value='白刃';creator.onsubmit({preventDefault(){}})");
  assert(run("state.weapon==='sword'&&state.level===1&&state.gold===0&&state.gear.length===0"));
  assert.equal(saved.activeSlot,1);
  assert(!saved.otherHeroes[0].warehouse);
  run("openPanel('warehouse')");
  choose({withdrawGearIndex:'0'});
  run("openPanel('inventory')");
  choose({equipIndex:'0'});
  assert.equal(saved.equipment.weapon.id,sword);
  run("$('#panel').close();running=false;showHeroList(2);previewClass('sword');originInput.value='第二把剑';creator.onsubmit({preventDefault(){}})");
  assert.equal(saved.activeSlot,2);
  assert.equal(saved.playerName,'第二把剑');
  assert.equal(saved.equipment.weapon,null);
  run("running=false;showHeroList(0);$('#enterHero').onclick()");
  assert(!run("slots.innerHTML.includes('新建角色')"));
  assert.equal(saved.playerName,'星火');
  assert.equal(saved.level,27);assert.equal(saved.gold,701);
  assert.equal(saved.otherHeroes[1].equipment.weapon.id,sword);
  assert(!saved.otherHeroes[1].otherHeroes&&!saved.otherHeroes[1].warehouse);
  assert.equal(saved.otherHeroes[2].weapon,saved.otherHeroes[1].weapon);
  assert.equal(saved.otherHeroes[2].playerName,'第二把剑');
  assert.equal(saved.warehouse.gear.length+saved.gear.length,0);
  console.log('Checked independent heroes, shared storage and a single cross-class weapon transfer');
  require('./test-practice.cjs')({run,advance,assert,querySelector,sandbox});
}
main().catch(error=>{console.error(error);process.exitCode=1;});
