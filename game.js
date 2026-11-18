(() => {
  'use strict';

  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, GROUND = 452, SAVE_KEY = 'core-adventure-v01';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const rects = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
  const pick = (a) => a[Math.floor(Math.random()*a.length)];
  const shuffle = (a) => {for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

  const fresh = () => ({
    level:1,xp:0,maxHp:100,hp:100,attack:14,defense:3,iron:4,spore:2,core:0,
    weapon:'sword',element:'none',enhance:0,proficiency:1,talentPoints:1,talents:{power:0,vitality:0,element:0},
    unlockedSkills:1,zone:'camp',checkpoint:false,bossDefeated:false,liberated:false,
    auto:false,blueprints:['雾钢长剑'],codex:{'穴居菇兽':false,'腐化飞蛾':false,'灼根精英':false,'腐根母体':false},
    achievements:[],inventory:{potion:3},questStage:0
  });
  let state = fresh();
  try { state = {...state,...JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')}; } catch(_) {}

  const player = {x:120,y:GROUND-60,w:38,h:60,vx:0,vy:0,dir:1,onGround:false,platformId:0,autoAirDir:1,inv:0,dash:0,attackCd:0,attackTime:0,animTime:0,coyote:0,jumpBuffer:0,skillCd:[0,0,0,0]};
  let keys = {}, camera=0, attacks=[], effects=[], enemies=[], particles=[], drops=[], zoneWidth=3600, last=0, running=false, toastTimer=0, nearby='', shake=0;
  const loadArt = (src) => { const image=new Image(); image.src=src; return image; };
  const art = {
    far:loadArt('assets/bg-far-v4.png'), mid:loadArt('assets/bg-mid-v4.png'), near:loadArt('assets/bg-near-v4.png'),
    ground:loadArt('assets/ground-tile-v4.png'), platform:loadArt('assets/platform-v3.png'),
    hero:loadArt('assets/hero-sheet-v7.png'),staffHero:loadArt('assets/hero-staff-v7.png'),bowHero:loadArt('assets/hero-bow-v7.png'),enemy:loadArt('assets/enemy-sheet-v4.png'), boss:loadArt('assets/boss-v3.png')
  };
  const zonePlatforms = {
    camp:[{x:-40,y:452,w:1040,h:120,kind:'ground'}],
    forest:[
      {x:-40,y:452,w:3700,h:120,kind:'ground'},
      {x:250,y:360,w:380,h:78},{x:560,y:275,w:420,h:78},{x:980,y:355,w:420,h:78},
      {x:1370,y:265,w:430,h:78},{x:1790,y:350,w:430,h:78},{x:2200,y:260,w:430,h:78},
      {x:2600,y:350,w:430,h:78},{x:2990,y:270,w:420,h:78}
    ],
    boss:[{x:-40,y:452,w:1100,h:120,kind:'ground'},{x:240,y:360,w:380,h:78},{x:540,y:270,w:400,h:78}]
  };

  function platforms(zone=state.zone){ return zonePlatforms[zone]||zonePlatforms.forest; }
  function basePlatformAt(zone,x){
    const hits=platforms(zone).filter(p=>x>=p.x&&x<=p.x+p.w).sort((a,b)=>b.y-a.y);
    return hits[0]||platforms(zone)[0];
  }
  function platformAt(zone,x,y){
    return platforms(zone).find(p=>x>=p.x&&x<=p.x+p.w&&Math.abs(p.y-y)<3)||basePlatformAt(zone,x);
  }
  function horizontalGap(a,b){return Math.max(0,Math.max(a.x,b.x)-Math.min(a.x+a.w,b.x+b.w));}
  function platformPath(start,goal){
    if(start===goal)return [start];const ps=platforms(),queue=[start],previous=new Map([[start,-1]]);
    while(queue.length){const from=queue.shift(),a=ps[from];for(let to=0;to<ps.length;to++){if(previous.has(to)||to===from)continue;const b=ps[to],rise=a.y-b.y,fall=b.y-a.y,gap=horizontalGap(a,b);const reachable=rise>0?rise<=105&&gap<=145:fall>0?fall<=210&&gap<=80:gap<=140;if(!reachable)continue;previous.set(to,from);if(to===goal){const path=[to];let n=from;while(n>=0){path.unshift(n);n=previous.get(n);}return path;}queue.push(to);}}
    return [];
  }
  function platformCenter(p){return p.x+p.w/2;}
  function takeoffPoint(from,to){const overlapLeft=Math.max(from.x,to.x),overlapRight=Math.min(from.x+from.w,to.x+to.w);if(overlapLeft<overlapRight)return clamp(platformCenter(to),overlapLeft+24,overlapRight-24);return platformCenter(to)>platformCenter(from)?from.x+from.w-28:from.x+28;}

  const maps = {
    camp:{name:'地表营地',sky:'#122e36',far:'#173b37',ground:'#182921'},
    forest:{name:state.liberated?'复苏的腐根林地':'腐根林地',sky:state.liberated?'#19483d':'#152b32',far:state.liberated?'#236044':'#263e36',ground:'#18271f'},
    boss:{name:'腐根巢穴',sky:'#281f2d',far:'#3b2632',ground:'#20191e'}
  };
  const weaponData = {
    sword:{name:'雾钢长剑',range:72,color:'#bce9da'},
    staff:{name:'孢光法杖',range:190,color:'#72e6ff'},
    bow:{name:'风痕弓',range:270,color:'#f3d879'}
  };
  const weaponSkills={sword:['裂空','剑潮','旋刃','踏月'],staff:['孢光弹','藤脉爆发','星辉环','闪烁'],bow:['穿云箭','连射','箭雨','后跃射']};
  const skillNames=()=>weaponSkills[state.weapon];

  function save(show=true){
    localStorage.setItem(SAVE_KEY,JSON.stringify(state));
    if(show) notify('进度已保存');
  }
  function notify(text){
    const el=$('#toast'); el.textContent=text; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),1700);
  }
  function syncHud(){
    $('#hpBar').style.width=`${100*state.hp/state.maxHp}%`; $('#hpText').textContent=`${Math.ceil(state.hp)} / ${state.maxHp}`;
    const need=state.level*35; $('#xpBar').style.width=`${100*state.xp/need}%`; $('#levelText').textContent=state.level;
    $('#zoneText').textContent=maps[state.zone].name; $('#weaponText').textContent=`${weaponData[state.weapon].name} · ${{none:'无属性',fire:'火',wind:'风',thunder:'雷'}[state.element]}`;
    $('#ironText').textContent=state.iron; $('#sporeText').textContent=state.spore; $('#coreText').textContent=state.core;
    $$('.skill').forEach((b,i)=>{b.classList.toggle('locked',i>=state.unlockedSkills);b.querySelector('b').textContent=skillNames()[i];});
    $('#autoBtn').classList.toggle('active',state.auto);
    $('#objective').textContent='目标：'+objective();
  }
  function objective(){
    if(state.liberated) return '腐根林地已解放；继续收集材料与培养装备';
    if(state.zone==='camp') return state.bossDefeated?'返回腐根林地激活补给点完成解放':'从营地进入腐根林地';
    if(state.zone==='boss') return state.bossDefeated?'从左侧出口返回补给点':'击败区域首领「腐根母体」';
    if(!state.checkpoint) return '深入林地，击败精英并激活补给点';
    if(!state.bossDefeated) return '前往林地尽头，进入腐根巢穴';
    return '在补给点返回营地，完成区域解放';
  }
  function enterZone(zone,x=110){
    state.zone=zone; player.x=x; const base=basePlatformAt(zone,x);player.y=base.y-player.h; player.vx=player.vy=0; player.onGround=true;player.platformId=platforms(zone).indexOf(base); camera=0; attacks=[];effects=[]; drops=[];
    if(zone==='forest') spawnForest(); else if(zone==='boss') spawnBoss(); else enemies=[];
    syncHud(); save(false); notify(`进入 ${maps[zone].name}`);
  }
  function spawnForest(){
    enemies=[];
    const groundSlots=shuffle([360,690,1020,1360,1700,2040,2380,2720,3060,3330]);
    const groundCount=7+Math.floor(Math.random()*3);
    groundSlots.slice(0,groundCount).forEach(x=>enemies.push(makeEnemy(x+(Math.random()-.5)*70,Math.random()<.27?'moth':'mush',0)));
    const extraPlatforms=new Set(shuffle(platforms().slice(1).map((_,i)=>i+1)).slice(0,3+Math.floor(Math.random()*3)));
    for(let platformId=1;platformId<platforms().length;platformId++){
      const p=platforms()[platformId],count=extraPlatforms.has(platformId)?2:1;
      for(let i=0;i<count;i++){const x=p.x+p.w*(count===1 ? .5 : i ? .72 : .28);enemies.push(makeEnemy(x+(Math.random()-.5)*28,Math.random()<.3?'moth':'mush',platformId));}
    }
    if(!state.checkpoint){const elitePlatform=4+Math.floor(Math.random()*4),p=platforms()[elitePlatform];enemies.push(makeEnemy(platformCenter(p),'elite',elitePlatform));}
  }
  function makeEnemy(x,type,platformId=0){
    const stats={mush:[42,7,30,36],moth:[34,6,32,28],elite:[190,12,48,64],boss:[420,10,112,116]}[type];
    const foothold=platforms()[platformId]||platforms()[0];x=clamp(x,foothold.x+18,foothold.x+foothold.w-stats[2]-18);
    const patrolRadius=type==='boss'?260:type==='elite'?180:130;
    return {x,y:type==='moth'?foothold.y-92:foothold.y-stats[3],floorY:foothold.y,platformId,minX:Math.max(foothold.x+12,x-patrolRadius),maxX:Math.min(foothold.x+foothold.w-stats[2]-12,x+patrolRadius),homeX:x,w:stats[2],h:stats[3],hp:stats[0],maxHp:stats[0],damage:stats[1],type,vx:0,dir:-1,hit:0,dead:false,phase:Math.random()*6,attackCd:.4+Math.random(),attackTime:0,animTime:Math.random()};
  }
  function spawnBoss(){ enemies=state.bossDefeated?[]:[makeEnemy(620,'boss',0)]; }
  function damageEnemy(e,amount,knock=0){
    if(e.dead||e.hit>0)return; e.hp-=amount; e.hit=.16; e.vx=knock;shake=Math.max(shake,e.type==='boss'?7:3);burst(e.x+e.w/2,e.y+e.h/2,e.type==='boss'?'#f59a74':'#b6ef9e',8);
    if(e.hp<=0){
      e.dead=true; const names={mush:'穴居菇兽',moth:'腐化飞蛾',elite:'灼根精英',boss:'腐根母体'}; state.codex[names[e.type]]=true;
      const reward={mush:[2,1,12],moth:[1,2,13],elite:[8,5,55],boss:[12,8,130]}[e.type]; state.iron+=reward[0]; state.spore+=reward[1]; gainXp(reward[2]);
      if(e.type==='elite'){state.core+=1; notify('精英已净化 · 获得异星晶核');}
      if(e.type==='boss'){state.core+=3; state.bossDefeated=true; state.questStage=Math.max(state.questStage,3); notify('区域首领已击败！返回补给点'); save(false);}
      else notify(`击败 ${names[e.type]} · 获得材料`);
      burst(e.x+e.w/2,e.y+e.h/2,'#f3cf78',18); syncHud();
    }
  }
  function gainXp(n){
    state.xp+=n; state.proficiency+=.35;
    const unlock=clamp(Math.floor(state.proficiency),1,4);
    if(unlock>state.unlockedSkills){state.unlockedSkills=unlock; notify(`武器熟练度提升 · 解锁 ${skillNames()[unlock-1]}`);}
    while(state.xp>=state.level*35){state.xp-=state.level*35; state.level++; state.maxHp+=12; state.hp=state.maxHp; state.attack+=2; state.talentPoints++; notify(`探险者等级提升至 ${state.level}`);}
  }
  function playerHit(amount,from){
    if(player.inv>0||player.dash>0)return; const reduced=Math.max(1,amount-state.defense); state.hp-=reduced; player.inv=.7; player.vx=from<player.x?180:-180;shake=Math.max(shake,6);burst(player.x+15,player.y+20,'#ff7c78',10);
    if(state.hp<=0){state.hp=state.maxHp; enterZone(state.zone,state.zone==='boss'?110:state.checkpoint?2980:110); notify('探险者倒下，已在最近落脚点复苏');}
    syncHud();
  }
  function burst(x,y,color,count){for(let i=0;i<count;i++)particles.push({x,y,vx:(Math.random()-.5)*180,vy:(Math.random()-.8)*180,life:.55+Math.random()*.3,color});}
  function addAttack(spec){attacks.push({...spec,hits:new Set()});}
  function fireProjectile(kind,mult,speed,life,w,h,delay=0,yOffset=0){
    const dir=player.dir,color=weaponData[state.weapon].color,damage=(state.attack+state.enhance*3+state.talents.power*2)*mult;
    setTimeout(()=>{const x=dir>0?player.x+player.w:player.x-w;addAttack({x,y:player.y+18+yOffset,w,h,life,maxLife:life,damage,dir,color,kind,vx:dir*speed});effects.push({x:player.x+player.w/2,y:player.y+30,dir,kind:kind==='arrow'||kind==='pierce'?'bowShot':'staffCast',life:.4,maxLife:.4,color});},delay);
  }
  function doAttack(mult=1,range=weaponData[state.weapon].range,kind){
    if(player.attackCd>0)return;player.attackCd=state.weapon==='sword'?.34:state.weapon==='staff'?.48:.42;player.attackTime=.4;
    if(state.weapon==='staff'&&!kind){fireProjectile('orb',mult,380,.7,54,86,0,-42);return;}
    if(state.weapon==='bow'&&!kind){fireProjectile('arrow',mult,670,.58,78,88,0,-42);return;}
    kind=kind||'slash';const x=player.dir>0?player.x+player.w:player.x-range,color=kind==='cleave'?'#69f0c5':weaponData[state.weapon].color,life=kind==='cleave'?.42:.32;
    addAttack({x,y:player.y-12,w:range,h:78,life,maxLife:life,damage:(state.attack+state.enhance*3+state.talents.power*2)*mult,dir:player.dir,color,kind,vx:0});effects.push({x:player.x+player.w/2,y:player.y+28,dir:player.dir,kind,life:.42,maxLife:.42,color});
  }
  function launchWave(delay=0){
    setTimeout(()=>{const x=player.dir>0?player.x+player.w:player.x-64;addAttack({x,y:player.y-8,w:64,h:68,life:.58,maxLife:.58,damage:(state.attack+state.enhance*3)*1.15,dir:player.dir,color:'#7de8ff',kind:'wave',vx:player.dir*430});effects.push({x:player.x+player.w/2,y:player.y+30,dir:player.dir,kind:'wave',life:.45,maxLife:.45,color:'#7de8ff'});},delay);
  }
  function useSkill(i){
    if(i>=state.unlockedSkills){notify(`熟练度 ${i+1} 解锁 ${skillNames()[i]}`);return;}
    if(player.skillCd[i]>0)return; const cds=[3,5,7,9];player.skillCd[i]=cds[i];player.attackTime=.42;
    const damage=state.attack+state.enhance*3;
    if(state.weapon==='sword'){
      if(i===0)doAttack(1.5,160,'cleave');if(i===1){launchWave();launchWave(130);}
      if(i===2){addAttack({x:player.x-75,y:player.y-52,w:180,h:150,life:.38,maxLife:.38,damage:damage*2,dir:player.dir,color:'#7de3cf',kind:'spin',vx:0});effects.push({x:player.x+player.w/2,y:player.y+28,dir:player.dir,kind:'spin',life:.48,maxLife:.48,color:'#7de3cf'});}
      if(i===3){player.vy=-320;player.vx=player.dir*430;addAttack({x:player.x-25,y:player.y-15,w:100,h:82,life:.45,maxLife:.45,damage:damage*2.8,dir:player.dir,color:'#f2d87f',kind:'dash',vx:player.dir*240});effects.push({x:player.x+player.w/2,y:player.y+30,dir:player.dir,kind:'dash',life:.5,maxLife:.5,color:'#f2d87f'});}
    }
    if(state.weapon==='staff'){
      if(i===0)fireProjectile('orbBig',1.8,390,.9,72,104,0,-52);if(i===1){const x=player.dir>0?player.x+70:player.x-230;addAttack({x,y:player.y-95,w:210,h:155,life:.68,maxLife:.68,damage:damage*2.1,dir:player.dir,color:'#70f0b3',kind:'rootBurst',vx:0});}
      if(i===2){addAttack({x:player.x-120,y:player.y-100,w:280,h:220,life:.75,maxLife:.75,damage:damage*2.4,dir:player.dir,color:'#8ae8ff',kind:'nova',vx:0});}
      if(i===3){const oldX=player.x;effects.push({x:oldX,y:player.y+30,dir:player.dir,kind:'teleport',life:.5,maxLife:.5,color:'#8ae8ff'});player.x=clamp(player.x+player.dir*230,20,zoneWidth-player.w-15);player.inv=.45;effects.push({x:player.x,y:player.y+30,dir:player.dir,kind:'nova',life:.45,maxLife:.45,color:'#8ae8ff'});}
    }
    if(state.weapon==='bow'){
      if(i===0)fireProjectile('pierce',2,820,.8,112,92,0,-44);if(i===1){fireProjectile('arrow',.85,720,.65,82,86,0,-42);fireProjectile('arrow',.85,720,.65,82,86,90,-52);fireProjectile('arrow',.85,720,.65,82,86,180,-32);}
      if(i===2){const x=player.dir>0?player.x+70:player.x-310;addAttack({x,y:player.y-190,w:280,h:250,life:.9,maxLife:.9,damage:damage*2.2,dir:player.dir,color:'#f1d36c',kind:'rain',vx:0});}
      if(i===3){player.vx=-player.dir*360;player.inv=.35;fireProjectile('pierce',2.5,900,.75,126,94,0,-45);effects.push({x:player.x,y:player.y+35,dir:player.dir,kind:'dash',life:.45,maxLife:.45,color:'#f1d36c'});}
    }
    burst(player.x+15,player.y+24,weaponData[state.weapon].color,12);
  }
  function interact(){
    if(state.zone==='camp'&&player.x>720){enterZone('forest');return;}
    if(state.zone==='forest'&&player.x>2890&&player.x<3160){
      if(!state.checkpoint){const eliteAlive=enemies.some(e=>e.type==='elite'&&!e.dead);if(eliteAlive){notify('精英领域仍在笼罩，无法激活');return;}state.checkpoint=true;state.questStage=2;notify('补给点已激活 · 进度已保存');save(false);}
      else if(state.bossDefeated&&!state.liberated){state.liberated=true;state.questStage=4;save(false);enterZone('camp');notify('腐根林地已解放 · 生态开始复苏');}
      else {state.hp=state.maxHp;save(false);notify('生命已恢复，仓库已同步');}
      syncHud(); return;
    }
    if(state.zone==='forest'&&player.x>3370){if(!state.checkpoint){notify('先激活补给点');return;}enterZone('boss');return;}
    if(state.zone==='boss'&&state.bossDefeated&&player.x<170){enterZone('forest',3300);return;}
  }

  function autoDirection(target){
    const playerCenter=player.x+player.w/2,targetCenter=target.x+target.w/2;
    if(!player.onGround)return player.autoAirDir;
    const start=clamp(player.platformId,0,platforms().length-1),goal=target.platformId,path=platformPath(start,goal);
    if(start===goal){const d=targetCenter-playerCenter,reach=weaponData[state.weapon].range*.72;player.dir=Math.sign(d)||player.dir;if(Math.abs(d)<=reach){doAttack();return 0;}return Math.sign(d);}
    if(path.length<2)return Math.sign(targetCenter-playerCenter);
    const from=platforms()[start],to=platforms()[path[1]];
    if(to.y<from.y){
      const takeoff=takeoffPoint(from,to),d=takeoff-playerCenter,airDir=Math.sign(platformCenter(to)-playerCenter)||player.dir;
      if(Math.abs(d)>24)return Math.sign(d);
      player.autoAirDir=airDir;player.dir=airDir;player.jumpBuffer=.12;return airDir;
    }
    const landingX=clamp(targetCenter,to.x+35,to.x+to.w-35),dropDir=landingX<platformCenter(from)?-1:1;player.autoAirDir=dropDir;return dropDir;
  }

  function update(dt){
    if(!running)return;
    const manualMove=(keys['KeyD']||keys['ArrowRight']?1:0)-(keys['KeyA']||keys['ArrowLeft']?1:0);
    let desiredMove=manualMove;
    if(keys['Space']||keys['KeyW']||keys['ArrowUp']){player.jumpBuffer=.12;keys['Space']=keys['KeyW']=keys['ArrowUp']=false;}
    player.jumpBuffer=Math.max(0,player.jumpBuffer-dt);player.coyote=player.onGround ? .11 : Math.max(0,player.coyote-dt);
    if(state.auto&&state.zone!=='camp'&&!manualMove){
      const target=enemies.filter(e=>!e.dead).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0];
      if(target)desiredMove=autoDirection(target);
    }
    if(player.dash>0){player.dash-=dt;player.vx=player.dir*520;}
    else{const speed=player.attackTime>0?185:240;player.vx+=(desiredMove*speed-player.vx)*Math.min(1,dt*(desiredMove?14:18));if(desiredMove)player.dir=desiredMove;}
    if(player.jumpBuffer>0&&player.coyote>0){player.vy=-480;player.onGround=false;player.coyote=0;player.jumpBuffer=0;}
    const previousBottom=player.y+player.h;
    player.vy+=900*dt;player.x+=player.vx*dt;player.y+=player.vy*dt;player.x=clamp(player.x,20,state.zone==='camp'?900:zoneWidth-player.w-15);
    player.onGround=false;
    if(player.vy>=0){
      const landing=platforms().filter(p=>player.x+player.w*.72>p.x&&player.x+player.w*.28<p.x+p.w&&previousBottom<=p.y+3&&player.y+player.h>=p.y).sort((a,b)=>a.y-b.y)[0];
      if(landing){player.y=landing.y-player.h;player.vy=0;player.onGround=true;player.platformId=platforms().indexOf(landing);}
    }
    if(player.y>H+80){const respawnX=state.zone==='forest'&&state.checkpoint?2980:110,base=basePlatformAt(state.zone,respawnX);player.x=respawnX;player.y=base.y-player.h;player.platformId=platforms().indexOf(base);player.vx=player.vy=0;player.onGround=true;state.hp=Math.max(1,state.hp-10);notify('跌落后回到最近落脚点');syncHud();}
    player.animTime+=dt;player.inv=Math.max(0,player.inv-dt);player.attackCd=Math.max(0,player.attackCd-dt);player.attackTime=Math.max(0,player.attackTime-dt);player.skillCd=player.skillCd.map(v=>Math.max(0,v-dt));
    enemies.forEach(e=>{
      if(e.dead)return;e.animTime+=dt;e.hit=Math.max(0,e.hit-dt);e.attackCd-=dt;e.attackTime=Math.max(0,e.attackTime-dt);
      const d=player.x+player.w/2-(e.x+e.w/2),near=Math.abs(d)<330;e.dir=Math.sign(d)||e.dir;
      if(e.type==='moth'){
        const flySpeed=near&&Math.abs(d)>55?Math.sign(d)*88:Math.sin(e.animTime+e.phase)*24;e.vx+=(flySpeed-e.vx)*Math.min(1,dt*4);
        if(near&&Math.abs(d)<=65&&e.attackCd<=0){e.attackCd=1.4;e.attackTime=.48;effects.push({x:e.x+e.w/2,y:e.y+e.h/2,dir:e.dir,kind:'enemyDive',life:.5,maxLife:.5,color:'#d76dff'});playerHit(e.damage,e.x);}
        const dive=e.attackTime>0?Math.sin((.48-e.attackTime)/.48*Math.PI)*48:0;
        e.y=e.floorY-100+Math.sin(e.animTime*4+e.phase)*16+dive;
      }else{
        if(near&&Math.abs(d)>e.w*.72){const chase=Math.sign(d)*(e.type==='boss'?62:54);e.vx+=(chase-e.vx)*Math.min(1,dt*5);}
        else if(near&&e.attackCd<=0){e.attackCd=e.type==='boss'?1.05:1.35;e.attackTime=e.type==='boss'?.55:.38;effects.push({x:e.x+e.w/2,y:e.y+e.h*.55,dir:e.dir,kind:e.type==='boss'?'enemyBoss':'enemySpore',life:e.type==='boss'?.65:.42,maxLife:e.type==='boss'?.65:.42,color:e.type==='boss'?'#ff4a8b':'#d37bff'});playerHit(e.damage,e.x);}
        else if(!near&&Math.abs(e.vx)<8)e.vx=(e.x>e.homeX?-1:1)*(e.type==='boss'?38:25);
        e.y=e.floorY-e.h;
      }
      e.vx*=Math.pow(.45,dt);e.x+=e.vx*dt;
      if(e.x<=e.minX||e.x>=e.maxX){e.x=clamp(e.x,e.minX,e.maxX);e.vx*=-.65;e.dir=e.vx<0?-1:1;}
    });
    attacks.forEach(a=>{a.life-=dt;a.x+=(a.vx||0)*dt;enemies.forEach(e=>{if(!e.dead&&!a.hits.has(e)&&rects(a,e)){a.hits.add(e);damageEnemy(e,a.damage,a.dir*13);e.hit=.1;}});});attacks=attacks.filter(a=>a.life>0);
    effects.forEach(f=>f.life-=dt);effects=effects.filter(f=>f.life>0);shake=Math.max(0,shake-dt*24);
    particles.forEach(p=>{p.life-=dt;p.vy+=300*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;});particles=particles.filter(p=>p.life>0);
    enemies=enemies.filter(e=>!e.dead);
    camera+=(clamp(player.x-W*.42,0,Math.max(0,(state.zone==='camp'?960:zoneWidth)-W))-camera)*Math.min(1,dt*6);
    nearby='';if(state.zone==='camp'&&player.x>700)nearby='进入腐根林地';if(state.zone==='forest'&&player.x>2890&&player.x<3160)nearby=state.checkpoint?'使用补给点':'激活补给点';if(state.zone==='forest'&&player.x>3370)nearby='进入腐根巢穴';if(state.zone==='boss'&&state.bossDefeated&&player.x<170)nearby='离开巢穴';
    $('#prompt').classList.toggle('hidden',!nearby);if(nearby)$('#prompt').textContent=`按 E · ${nearby}`;
    const boss=enemies.find(e=>e.type==='boss'&&!e.dead);$('#bossHud').classList.toggle('hidden',!boss);if(boss)$('#bossBar').style.width=`${100*boss.hp/boss.maxHp}%`;
    $$('.skill').forEach((b,i)=>b.querySelector('span').style.height=`${100*player.skillCd[i]/[3,5,7,9][i]}%`);
  }

  function draw(){
    const m=maps[state.zone];
    const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,m.sky);grad.addColorStop(1,'#071117');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
    drawBackgroundArt();
    ctx.save();ctx.translate(-camera+(shake?((Math.random()-.5)*shake):0),shake?((Math.random()-.5)*shake):0);
    drawPlatforms();
    if(state.zone==='camp')drawCamp();else if(state.zone==='forest')drawForestProps();else drawBossProps();
    attacks.forEach(drawAttack);effects.forEach(drawEffect);
    enemies.forEach(drawEnemy);drawPlayer();particles.forEach(p=>{ctx.globalAlpha=clamp(p.life*2,0,1);ctx.shadowBlur=8;ctx.shadowColor=p.color;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();});ctx.shadowBlur=0;ctx.globalAlpha=1;ctx.restore();
    const vignette=ctx.createRadialGradient(W/2,H/2,180,W/2,H/2,560);vignette.addColorStop(.55,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,5,8,.5)');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);
  }
  function drawAttack(a){
    const t=1-a.life/a.maxLife,alpha=Math.sin(clamp(t,0,1)*Math.PI);ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=a.color;ctx.fillStyle=a.color;ctx.shadowBlur=22;ctx.shadowColor=a.color;ctx.lineCap='round';
    if(a.kind==='wave'){ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(a.x,a.y+a.h*.78);ctx.quadraticCurveTo(a.x+a.w*.5,a.y-18,a.x+a.w,a.y+a.h*.3);ctx.stroke();ctx.globalAlpha*=.7;ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();}
    else if(a.kind==='spin'){ctx.translate(a.x+a.w/2,a.y+a.h/2);ctx.rotate(t*Math.PI*2);for(let i=0;i<3;i++){ctx.rotate(Math.PI*2/3);ctx.lineWidth=7-i;ctx.beginPath();ctx.arc(0,0,a.w*.36+i*9,-.8,.65);ctx.stroke();}}
    else if(a.kind==='dash'){ctx.lineWidth=12;for(let i=0;i<4;i++){ctx.globalAlpha=alpha*(1-i*.18);ctx.beginPath();ctx.moveTo(a.x-a.dir*i*24,a.y+16+i*12);ctx.lineTo(a.x+a.w-a.dir*i*10,a.y+2+i*8);ctx.stroke();}}
    else if(a.kind==='orb'||a.kind==='orbBig'){const r=Math.min(a.w,a.h)/2;ctx.translate(a.x+r,a.y+r);ctx.rotate(t*5);ctx.globalAlpha=.38+alpha*.55;ctx.beginPath();ctx.arc(0,0,r*.72,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.ellipse(0,0,r,r*.42,0,0,Math.PI*2);ctx.stroke();}}
    else if(a.kind==='arrow'||a.kind==='pierce'){ctx.translate(a.x+a.w/2,a.y+a.h/2);ctx.scale(a.dir,1);ctx.lineWidth=a.kind==='pierce'?8:5;ctx.beginPath();ctx.moveTo(-a.w/2,0);ctx.lineTo(a.w/2-12,0);ctx.stroke();ctx.beginPath();ctx.moveTo(a.w/2-22,-10);ctx.lineTo(a.w/2,0);ctx.lineTo(a.w/2-22,10);ctx.stroke();if(a.kind==='pierce'){ctx.globalAlpha*=.45;ctx.lineWidth=3;for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(-a.w/2-i*22,-i*3);ctx.lineTo(a.w/4-i*12,-i*3);ctx.stroke();}}}
    else if(a.kind==='rootBurst'){ctx.lineWidth=8;for(let i=0;i<7;i++){const x=a.x+18+i*a.w/7,h=a.h*(.35+.6*Math.sin((t+i*.13)*Math.PI));ctx.beginPath();ctx.moveTo(x,a.y+a.h);ctx.quadraticCurveTo(x+(i%2?18:-18),a.y+a.h-h*.55,x+(i%2?8:-8),a.y+a.h-h);ctx.stroke();}}
    else if(a.kind==='nova'){ctx.translate(a.x+a.w/2,a.y+a.h/2);ctx.lineWidth=7;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,(28+i*24)+t*52,0,Math.PI*2);ctx.stroke();}for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(75+t*55,0);ctx.stroke();}}
    else if(a.kind==='rain'){ctx.lineWidth=4;for(let i=0;i<12;i++){const x=a.x+((i*67)%a.w),drop=((t*310+i*37)%a.h);ctx.beginPath();ctx.moveTo(x,a.y+drop-32);ctx.lineTo(x-12,a.y+drop);ctx.stroke();ctx.beginPath();ctx.moveTo(x-18,a.y+drop-9);ctx.lineTo(x-12,a.y+drop);ctx.lineTo(x-4,a.y+drop-8);ctx.stroke();}}
    else{ctx.lineWidth=a.kind==='cleave'?16:10;ctx.beginPath();ctx.ellipse(a.x+a.w/2,a.y+a.h/2,a.w/2,a.h/2,0,a.dir>0?-1.15:1.95,a.dir>0?.85:3.95);ctx.stroke();ctx.globalAlpha*=.8;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}
    ctx.restore();
  }
  function drawEffect(f){
    const t=1-f.life/f.maxLife,alpha=1-t;ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.dir||1,1);ctx.globalAlpha=alpha;ctx.strokeStyle=f.color;ctx.fillStyle=f.color;ctx.shadowBlur=18;ctx.shadowColor=f.color;ctx.lineCap='round';
    if(f.kind==='enemySpore'){for(let i=0;i<7;i++){const a=i*.9+t*2,r=10+t*48;ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r*.55,5+t*4,0,Math.PI*2);ctx.fill();}}
    else if(f.kind==='enemyDive'){ctx.lineWidth=7;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-35-i*16,-20+i*10);ctx.lineTo(18+i*8,12+i*5);ctx.stroke();}}
    else if(f.kind==='enemyBoss'){ctx.lineWidth=6;for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(20+t*15,0);ctx.lineTo(72+t*35,0);ctx.stroke();}}
    else if(f.kind==='spin'){ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,35+t*70,0,Math.PI*2);ctx.stroke();}
    else if(f.kind==='dash'){ctx.lineWidth=5;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(-20-i*22,-22+i*10);ctx.lineTo(-90-i*28,-22+i*10);ctx.stroke();}}
    else if(f.kind==='staffCast'){ctx.lineWidth=4;for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.arc(30+t*35,0,4+t*3,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(42+t*30,0);ctx.stroke();}}
    else if(f.kind==='bowShot'){ctx.lineWidth=4;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-18-i*15,-12+i*8);ctx.lineTo(-65-i*20,-12+i*8);ctx.stroke();}}
    else if(f.kind==='teleport'){ctx.lineWidth=5;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,18+i*12,45+t*30,0,0,Math.PI*2);ctx.stroke();}}
    else{ctx.lineWidth=f.kind==='cleave'?8:4;ctx.beginPath();ctx.arc(0,0,28+t*(f.kind==='cleave'?90:58),-.8,.9);ctx.stroke();}
    ctx.restore();
  }
  function drawBackgroundArt(){
    const tint=state.zone==='boss'?'rgba(50,3,32,.38)':state.zone==='camp'?'rgba(4,31,30,.12)':'rgba(0,18,24,.05)';
    drawParallaxLayer(art.far,.08,H+8,-4,state.zone==='camp'?.86:1);
    drawParallaxLayer(art.mid,.2,H*.92,28,.72);
    drawParallaxLayer(art.near,.38,H*.82,-14,.82);
    ctx.save();ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);
    const mist=ctx.createLinearGradient(0,250,0,540);mist.addColorStop(0,'rgba(92,231,220,0)');mist.addColorStop(.65,'rgba(92,231,220,.08)');mist.addColorStop(1,'rgba(4,14,18,.26)');ctx.fillStyle=mist;ctx.fillRect(0,170,W,370);ctx.restore();
  }
  function drawParallaxLayer(image,factor,height,y,alpha){
    if(!image.complete||!image.naturalWidth)return;
    const scale=height/image.naturalHeight,tileW=image.naturalWidth*scale,shift=camera*factor,start=Math.floor(shift/tileW)-1,end=start+Math.ceil(W/tileW)+3;
    ctx.save();ctx.globalAlpha=alpha;
    for(let i=start;i<end;i++){
      const x=i*tileW-shift;
      if(Math.abs(i)%2){ctx.save();ctx.translate(x+tileW,y);ctx.scale(-1,1);ctx.drawImage(image,0,0,tileW+1,height);ctx.restore();}
      else ctx.drawImage(image,x,y,tileW+1,height);
    }
    ctx.restore();
  }
  function drawPlatforms(){
    platforms().forEach(p=>{
      ctx.save();ctx.shadowBlur=18;ctx.shadowColor='rgba(34,233,155,.25)';
      if(p.kind==='ground'&&art.ground.complete&&art.ground.naturalWidth){
        const sy=Math.round(art.ground.naturalHeight*.28),sh=art.ground.naturalHeight-sy,tileW=art.ground.naturalWidth*(p.h/sh);
        for(let x=p.x;x<p.x+p.w;x+=tileW){const dw=Math.min(tileW,p.x+p.w-x),sw=art.ground.naturalWidth*(dw/tileW);ctx.drawImage(art.ground,0,sy,sw,sh,x,p.y-2,dw+1,p.h+2);}
      }
      else if(art.platform.complete&&art.platform.naturalWidth){const sh=519,sw=Math.min(2172,sh*(p.w/p.h)),sx=(2172-sw)/2;ctx.drawImage(art.platform,sx,205,sw,sh,p.x,p.y-3,p.w,p.h+3);}
      else{ctx.fillStyle='#294d35';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle='#86d957';ctx.fillRect(p.x,p.y,p.w,8);}
      ctx.shadowBlur=0;ctx.restore();
    });
  }
  function drawCamp(){
    ctx.save();ctx.fillStyle='rgba(6,25,28,.72)';ctx.strokeStyle='rgba(151,245,199,.32)';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(72,332,320,66,14);ctx.fill();ctx.stroke();ctx.fillStyle='#e8fff0';ctx.font='bold 15px sans-serif';ctx.fillText('主营地 · 菌光前哨',102,370);
    ctx.shadowBlur=28;ctx.shadowColor='#54edaf';ctx.strokeStyle='#82f1b4';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(810,360,55,92,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='rgba(82,218,139,.15)';ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#d7f6df';ctx.font='bold 11px sans-serif';ctx.fillText('地下入口',780,255);ctx.restore();
  }
  function drawForestProps(){
    ctx.save();ctx.shadowBlur=state.checkpoint?28:8;ctx.shadowColor='#65f0a0';ctx.fillStyle=state.checkpoint?'#8cf4ad':'#455b54';ctx.fillRect(3010,GROUND-110,14,110);ctx.beginPath();ctx.arc(3017,GROUND-115,25,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#e1f6e7';ctx.font='bold 11px sans-serif';ctx.fillText(state.checkpoint?'已激活补给点':'失活补给点',2970,GROUND-150);ctx.restore();
    ctx.save();ctx.shadowBlur=30;ctx.shadowColor='#ef527b';ctx.strokeStyle='#ef7890';ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(3470,360,54,90,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='rgba(174,63,83,.18)';ctx.fill();ctx.restore();
    if(!state.checkpoint){ctx.fillStyle='rgba(194,68,58,.08)';ctx.fillRect(0,0,zoneWidth,H);}
  }
  function drawBossProps(){ctx.fillStyle='rgba(195,32,92,.2)';for(let i=0;i<12;i++){ctx.beginPath();ctx.arc(210+i*260,GROUND-30-(i%3)*44,65+(i%2)*25,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#f1b4c0';ctx.font='bold 11px sans-serif';ctx.fillText('出口',35,400);}
  function drawPlayer(){
    let row=0,frame=Math.floor(player.animTime*4)%4;
    if(player.attackTime>0){row=2;frame=player.attackTime>.17?2:3;}
    else if(!player.onGround){row=2;frame=player.vy<40?0:1;}
    else if(Math.abs(player.vx)>28){row=1;frame=Math.floor(player.animTime*10)%4;}
    ctx.save();const footY=player.y+player.h;ctx.translate(player.x+player.w/2,footY);ctx.scale(player.dir,1);if(player.inv>0&&Math.floor(player.inv*14)%2)ctx.globalAlpha=.35;
    ctx.fillStyle='rgba(0,0,0,.36)';ctx.beginPath();ctx.ellipse(0,2,25,6,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=16;ctx.shadowColor='#55e4c0';
    const heroArt=state.weapon==='staff'?art.staffHero:state.weapon==='bow'?art.bowHero:art.hero;
    if(heroArt.complete&&heroArt.naturalWidth){const fw=heroArt.naturalWidth/4,fh=heroArt.naturalHeight/3,size=114,bottom=[[.89,.89,.89,.89],[.834,.812,.834,.834],[.884,.785,.884,.884]][row][frame];ctx.drawImage(heroArt,frame*fw,row*fh,fw,fh,-size/2,-size*bottom,size,size);}else{ctx.fillStyle='#56c89a';ctx.fillRect(-16,-52,32,52);}
    ctx.shadowBlur=0;ctx.restore();
  }
  function drawEnemy(e){
    ctx.save();const cx=e.x+e.w/2,footY=e.type==='moth'?e.y+e.h/2:e.floorY;ctx.fillStyle='rgba(0,0,0,.36)';ctx.beginPath();ctx.ellipse(cx,e.type==='moth'?e.y+e.h+13:footY+2,e.type==='boss'?64:e.type==='elite'?40:26,7,0,0,Math.PI*2);ctx.fill();
    if(e.type==='elite'||e.type==='boss'){ctx.fillStyle='rgba(0,0,0,.72)';ctx.fillRect(e.x,e.y-17,e.w,7);ctx.fillStyle=e.type==='boss'?'#ff4d7e':'#ffad58';ctx.shadowBlur=8;ctx.shadowColor=ctx.fillStyle;ctx.fillRect(e.x,e.y-17,e.w*(e.hp/e.maxHp),7);ctx.shadowBlur=0;}
    ctx.translate(cx,footY);ctx.scale(e.dir,1);ctx.shadowBlur=e.type==='boss'?28:14;ctx.shadowColor=e.type==='boss'?'#ff4a97':e.type==='moth'?'#54e9ff':'#b676ff';if(e.hit>0)ctx.filter='brightness(2.2) saturate(.4)';
    if(e.type==='boss'){
      const attack=e.attackTime>0?Math.sin((.55-e.attackTime)/.55*Math.PI):0,breathe=1+Math.sin(e.animTime*3)*.025;ctx.translate(attack*18,-attack*8);ctx.scale(breathe+attack*.09,1/breathe-attack*.06);
      if(art.boss.complete&&art.boss.naturalWidth)ctx.drawImage(art.boss,-94,-145.35,188,150);
    }else if(art.enemy.complete&&art.enemy.naturalWidth){
      const fw=art.enemy.naturalWidth/4,fh=art.enemy.naturalHeight/2,row=e.type==='moth'?1:0;
      let frame=e.attackTime>0?3:e.type==='moth'?Math.floor(e.animTime*10)%3:Math.abs(e.vx)>8?1+Math.floor(e.animTime*7)%2:0;
      const size=e.type==='elite'?124:e.type==='moth'?104:84,destY=e.type==='moth'?-size*[.438,.497,.553,.495][frame]:-size*.892;ctx.drawImage(art.enemy,frame*fw,row*fh,fw,fh,-size/2,destY,size,size);
    }else{ctx.fillStyle='#9b5aa5';ctx.fillRect(-e.w/2,-e.h,e.w,e.h);}
    ctx.filter='none';ctx.shadowBlur=0;
    ctx.restore();
  }

  function frame(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(frame);}

  const panels={
    missions:()=>({k:'FIELD LOG',t:'任务日志',h:`<div class="card"><h3>${state.liberated?'✓ 地下森林：区域解放':'主线 · 腐根林地的异变'}</h3><p>${objective()}</p><div class="progress-line"><i style="width:${[10,30,55,80,100][state.questStage]}%"></i></div><small>完成奖励：异星晶核 ×3、生态复苏</small></div><div class="grid" style="margin-top:10px"><div class="card"><h3>日常委托</h3><p>收集暗铁 10 / ${state.iron}</p></div><div class="card"><h3>区域状态</h3><p>${state.liberated?'生态恢复中，原生植物重新出现。':'异星侵蚀，空气中弥漫腐化孢子。'}</p></div></div>`}),
    inventory:()=>({k:'PACK & STORAGE',t:'背包与装备',h:`<div class="grid"><div class="card"><h3>当前武器</h3><p><strong>${weaponData[state.weapon].name} +${state.enhance}</strong><br>${{none:'无属性',fire:'火属性 · 灼烧',wind:'风属性 · 范围',thunder:'雷属性 · 连锁'}[state.element]}<br>攻击 ${state.attack+state.enhance*3}</p></div><div class="card"><h3>六部位防具</h3><p>雾行者 2/6 · 移动 +6%</p><span class="tag">头盔</span><span class="tag">肩甲</span><span class="tag">衣服</span><span class="tag">护臂</span><span class="tag">腰带</span><span class="tag">鞋子</span></div></div><div class="list-row"><span>暗铁 · 基础锻造材料</span><b>${state.iron}</b></div><div class="list-row"><span>腐化孢子 · 地区材料</span><b>${state.spore}</b></div><div class="list-row"><span>异星晶核 · 稀有突破材料</span><b>${state.core}</b></div><div class="list-row"><span>生命药剂 · 战斗消耗品</span><b>${state.inventory.potion}</b></div>`}),
    forge:()=>({k:'CAMP WORKSHOP',t:'锻造与强化',h:`<div class="grid"><div class="card"><h3>元素重铸 · 火</h3><p>给当前武器注入火元素，攻击附加灼烧表现。</p><small>消耗：暗铁 8 · 孢子 4</small><br><button data-do="forge" ${state.iron<8||state.spore<4?'disabled':''}>开始锻造</button></div><div class="card"><h3>武器强化 +${state.enhance}</h3><p>Demo 阶段强化必定成功，基础攻击永久提升。</p><small>消耗：暗铁 ${3+state.enhance*2}</small><br><button data-do="enhance" ${state.iron<3+state.enhance*2?'disabled':''}>强化武器</button></div><div class="card"><h3>材料加工</h3><p>将 4 个腐化孢子加工为 1 个异星晶核。</p><button data-do="process" ${state.spore<4?'disabled':''}>加工材料</button></div><div class="card"><h3>装备分解</h3><p>分解一件重复的测试防具，获得 3 暗铁。</p><button data-do="salvage">分解测试防具</button></div></div>`}),
    talents:()=>({k:'WEAPON MASTERY',t:'武器熟练与天赋',h:`<div class="card"><h3>${weaponData[state.weapon].name}</h3><p>熟练度 ${state.proficiency.toFixed(1)} · 已解锁 ${state.unlockedSkills}/4 技能 · 可用天赋点 <strong>${state.talentPoints}</strong></p>${skillNames().map((n,i)=>`<span class="tag">${i<state.unlockedSkills?'✓ ':'🔒 '}${n}</span>`).join('')}</div><div class="grid" style="margin-top:10px">${[['power','锋刃','每级攻击 +2'],['vitality','坚韧','每级生命 +10'],['element','元素共鸣','强化元素技能表现']].map(([id,n,d])=>`<div class="card"><h3>${n} ${state.talents[id]}/3</h3><p>${d}</p><button data-talent="${id}" ${state.talentPoints<=0||state.talents[id]>=3?'disabled':''}>投入 1 点</button></div>`).join('')}</div>`}),
    codex:()=>({k:'RESTORATION ARCHIVE',t:'生态图鉴',h:`<div class="grid">${Object.entries(state.codex).map(([n,v])=>`<div class="card"><h3>${v?n:'？？？'}</h3><p>${v?'已完成首次记录。生态档案永久保存。':'尚未遭遇该生物。'}</p></div>`).join('')}</div><div class="card" style="margin-top:10px"><h3>武器切换</h3><p>长剑近战、法杖施法、弓箭远程各有独立动作和四个技能。游戏中按 Q 也可切换。</p>${Object.entries(weaponData).map(([id,v])=>`<button data-weapon="${id}">${state.weapon===id?'✓ ':''}${v.name}</button>`).join(' ')}</div>`})
  };
  function openPanel(id){const p=panels[id]();$('#panelKicker').textContent=p.k;$('#panelTitle').textContent=p.t;$('#panelBody').innerHTML=p.h;$('#panel').showModal();}
  function rerenderPanel(){const id=$('#panel').dataset.id;if(id)openPanel(id);}
  $$('.top-actions [data-panel]').forEach(b=>b.addEventListener('click',()=>{$('#panel').dataset.id=b.dataset.panel;openPanel(b.dataset.panel);}));
  $('#closePanel').onclick=()=>$('#panel').close();$('#saveBtn').onclick=()=>save();
  $('#panelBody').addEventListener('click',(e)=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.do==='forge'&&state.iron>=8&&state.spore>=4){state.iron-=8;state.spore-=4;state.element='fire';notify('锻造完成 · 获得火属性实例');}
    if(b.dataset.do==='enhance'){const c=3+state.enhance*2;if(state.iron>=c){state.iron-=c;state.enhance++;notify(`强化成功 +${state.enhance}`);}}
    if(b.dataset.do==='process'&&state.spore>=4){state.spore-=4;state.core++;notify('加工完成 · 异星晶核 +1');}
    if(b.dataset.do==='salvage'){state.iron+=3;notify('分解完成 · 暗铁 +3');b.disabled=true;}
    if(b.dataset.talent&&state.talentPoints>0){state.talentPoints--;state.talents[b.dataset.talent]++;if(b.dataset.talent==='vitality'){state.maxHp+=10;state.hp+=10;}notify('天赋已生效');}
    if(b.dataset.weapon){state.weapon=b.dataset.weapon;player.attackCd=player.attackTime=0;attacks=[];effects=[];notify(`已装备 ${weaponData[state.weapon].name}`);}
    syncHud();save(false);const id=$('#panel').dataset.id;$('#panel').close();openPanel(id);
  });

  $('#startBtn').onclick=()=>{$('#startScreen').classList.add('hidden');running=true;enterZone(state.zone||'camp',state.zone==='forest'&&state.checkpoint?2960:110);};
  $('#resetBtn').onclick=()=>{localStorage.removeItem(SAVE_KEY);state=fresh();syncHud();notify('存档已清除');};
  $('#autoBtn').onclick=()=>{state.auto=!state.auto;syncHud();notify(state.auto?'自动战斗已开启':'自动战斗已关闭');};
  $$('[data-action="attack"]').forEach(b=>b.onclick=()=>doAttack());$$('[data-action="dash"]').forEach(b=>b.onclick=()=>{if(player.dash<=0)player.dash=.2;});$$('[data-skill]').forEach(b=>b.onclick=()=>useSkill(+b.dataset.skill));
  addEventListener('keydown',(e)=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(e.code==='KeyJ')doAttack();if(e.code==='KeyK'&&player.dash<=0)player.dash=.2;if(e.code==='KeyQ'){const ids=Object.keys(weaponData),next=(ids.indexOf(state.weapon)+1)%ids.length;state.weapon=ids[next];player.attackCd=player.attackTime=0;attacks=[];effects=[];syncHud();notify(`已切换 ${weaponData[state.weapon].name}`);}if(/^Digit[1-4]$/.test(e.code))useSkill(+e.code.at(-1)-1);if(e.code==='KeyE')interact();});
  addEventListener('keyup',(e)=>keys[e.code]=false);addEventListener('beforeunload',()=>save(false));
  syncHud();requestAnimationFrame(frame);
})();
