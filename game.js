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

  const fresh = () => ({
    level:1,xp:0,maxHp:100,hp:100,attack:14,defense:3,iron:4,spore:2,core:0,
    weapon:'sword',element:'none',enhance:0,proficiency:1,talentPoints:1,talents:{power:0,vitality:0,element:0},
    unlockedSkills:1,zone:'camp',checkpoint:false,bossDefeated:false,liberated:false,
    auto:false,blueprints:['雾钢长剑'],codex:{'穴居菇兽':false,'腐化飞蛾':false,'灼根精英':false,'腐根母体':false},
    achievements:[],inventory:{potion:3},questStage:0
  });
  let state = fresh();
  try { state = {...state,...JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')}; } catch(_) {}

  const player = {x:120,y:GROUND-60,w:38,h:60,vx:0,vy:0,dir:1,onGround:false,inv:0,dash:0,attackCd:0,skillCd:[0,0,0,0]};
  let keys = {}, camera=0, attacks=[], enemies=[], particles=[], drops=[], zoneWidth=3600, last=0, running=false, toastTimer=0, nearby='';
  const loadArt = (src) => { const image=new Image(); image.src=src; return image; };
  const art = {
    background:loadArt('assets/map-bg-v3.png'), platform:loadArt('assets/platform-v3.png'),
    hero:loadArt('assets/hero-v3.png'), mush:loadArt('assets/enemy-mush-v3.png'),
    moth:loadArt('assets/enemy-moth-v3.png'), boss:loadArt('assets/boss-v3.png')
  };
  const zonePlatforms = {
    camp:[{x:-40,y:452,w:1040,h:120,kind:'ground'}],
    forest:[
      {x:-40,y:452,w:820,h:120,kind:'ground'},{x:760,y:452,w:760,h:120,kind:'ground'},
      {x:1450,y:452,w:820,h:120,kind:'ground'},{x:2200,y:452,w:760,h:120,kind:'ground'},
      {x:2890,y:452,w:760,h:120,kind:'ground'},
      {x:380,y:340,w:280,h:78},{x:820,y:285,w:310,h:78},{x:1280,y:350,w:310,h:78},
      {x:1740,y:280,w:330,h:78},{x:2210,y:335,w:300,h:78},{x:2670,y:270,w:300,h:78},
      {x:3090,y:350,w:290,h:78}
    ],
    boss:[{x:-40,y:452,w:1100,h:120,kind:'ground'},{x:310,y:322,w:260,h:78},{x:720,y:285,w:250,h:78}]
  };

  function platforms(zone=state.zone){ return zonePlatforms[zone]||zonePlatforms.forest; }
  function basePlatformAt(zone,x){
    const hits=platforms(zone).filter(p=>x>=p.x&&x<=p.x+p.w).sort((a,b)=>b.y-a.y);
    return hits[0]||platforms(zone)[0];
  }
  function platformAt(zone,x,y){
    return platforms(zone).find(p=>x>=p.x&&x<=p.x+p.w&&Math.abs(p.y-y)<3)||basePlatformAt(zone,x);
  }

  const maps = {
    camp:{name:'地表营地',sky:'#122e36',far:'#173b37',ground:'#182921'},
    forest:{name:state.liberated?'复苏的腐根林地':'腐根林地',sky:state.liberated?'#19483d':'#152b32',far:state.liberated?'#236044':'#263e36',ground:'#18271f'},
    boss:{name:'腐根巢穴',sky:'#281f2d',far:'#3b2632',ground:'#20191e'}
  };
  const weaponData = {
    sword:{name:'雾钢长剑',range:72,color:'#bce9da'},
    staff:{name:'孢光法杖',range:150,color:'#85d9ff'},
    bow:{name:'风痕弓',range:220,color:'#e8d184'}
  };
  const skillNames=['裂空','剑潮','旋刃','踏月'];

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
    $$('.skill').forEach((b,i)=>b.classList.toggle('locked',i>=state.unlockedSkills));
    $('#autoBtn').classList.toggle('active',state.auto);
    $('#objective').textContent='目标：'+objective();
  }
  function objective(){
    if(state.liberated) return '腐根林地已解放；继续收集材料与培养装备';
    if(state.zone==='camp') return state.bossDefeated?'返回腐根林地激活补给点完成解放':'从营地进入腐根林地';
    if(state.zone==='boss') return '击败区域首领「腐根母体」';
    if(!state.checkpoint) return '深入林地，击败精英并激活补给点';
    if(!state.bossDefeated) return '前往林地尽头，进入腐根巢穴';
    return '在补给点返回营地，完成区域解放';
  }
  function enterZone(zone,x=110){
    state.zone=zone; player.x=x; player.y=basePlatformAt(zone,x).y-player.h; player.vx=player.vy=0; player.onGround=true; camera=0; attacks=[]; drops=[];
    if(zone==='forest') spawnForest(); else if(zone==='boss') spawnBoss(); else enemies=[];
    syncHud(); save(false); notify(`进入 ${maps[zone].name}`);
  }
  function spawnForest(){
    enemies=[];
    [[580,'mush',340],[930,'moth',285],[1180,'mush',452],[1410,'mush',350],[2320,'mush',335],[2780,'moth',270],[3190,'mush',350]]
      .forEach(([x,type,y])=>enemies.push(makeEnemy(x,type,y)));
    if(!state.checkpoint) enemies.push(makeEnemy(1900,'elite',280));
  }
  function makeEnemy(x,type,floorY=GROUND){
    const stats={mush:[42,7,30,36],moth:[34,6,32,28],elite:[190,12,48,64],boss:[720,17,112,116]}[type];
    const foothold=platformAt(state.zone,x,floorY);
    return {x,y:type==='moth'?foothold.y-105:foothold.y-stats[3],floorY:foothold.y,minX:foothold.x+12,maxX:foothold.x+foothold.w-stats[2]-12,w:stats[2],h:stats[3],hp:stats[0],maxHp:stats[0],damage:stats[1],type,vx:0,hit:0,dead:false,phase:0,attackCd:0};
  }
  function spawnBoss(){ enemies=state.bossDefeated?[]:[makeEnemy(620,'boss',452)]; }
  function damageEnemy(e,amount,knock=0){
    if(e.dead||e.hit>0)return; e.hp-=amount; e.hit=.16; e.vx=knock; burst(e.x+e.w/2,e.y+e.h/2,e.type==='boss'?'#f59a74':'#b6ef9e',8);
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
    if(unlock>state.unlockedSkills){state.unlockedSkills=unlock; notify(`武器熟练度提升 · 解锁 ${skillNames[unlock-1]}`);}
    while(state.xp>=state.level*35){state.xp-=state.level*35; state.level++; state.maxHp+=12; state.hp=state.maxHp; state.attack+=2; state.talentPoints++; notify(`探险者等级提升至 ${state.level}`);}
  }
  function playerHit(amount,from){
    if(player.inv>0||player.dash>0)return; const reduced=Math.max(1,amount-state.defense); state.hp-=reduced; player.inv=.7; player.vx=from<player.x?180:-180; burst(player.x+15,player.y+20,'#ff7c78',10);
    if(state.hp<=0){state.hp=state.maxHp; enterZone(state.zone==='boss'?'forest':state.zone,state.checkpoint?2980:110); notify('探险者倒下，已在最近补给点复苏');}
    syncHud();
  }
  function burst(x,y,color,count){for(let i=0;i<count;i++)particles.push({x,y,vx:(Math.random()-.5)*180,vy:(Math.random()-.8)*180,life:.55+Math.random()*.3,color});}
  function doAttack(mult=1,range=weaponData[state.weapon].range){
    if(player.attackCd>0)return; player.attackCd=.33; const x=player.dir>0?player.x+player.w:player.x-range;
    attacks.push({x,y:player.y+8,w:range,h:42,life:.12,damage:(state.attack+state.enhance*3+state.talents.power*2)*mult,dir:player.dir,color:weaponData[state.weapon].color});
  }
  function useSkill(i){
    if(i>=state.unlockedSkills){notify(`熟练度 ${i+1} 解锁 ${skillNames[i]}`);return;}
    if(player.skillCd[i]>0)return; const cds=[3,5,7,9];player.skillCd[i]=cds[i];
    if(i===0)doAttack(1.5,160); if(i===1){doAttack(1.15,230);setTimeout(()=>doAttack(1.15,230),120);} if(i===2)attacks.push({x:player.x-75,y:player.y-52,w:180,h:150,life:.28,damage:(state.attack+state.enhance*3)*2,dir:player.dir,color:'#7de3cf'}); if(i===3){player.vy=-320;player.vx=player.dir*430;attacks.push({x:player.x-25,y:player.y-15,w:90,h:82,life:.45,damage:(state.attack+state.enhance*3)*2.8,dir:player.dir,color:'#f2d87f'});}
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

  function update(dt){
    if(!running)return; const move=(keys['KeyD']||keys['ArrowRight']?1:0)-(keys['KeyA']||keys['ArrowLeft']?1:0);
    if(player.dash>0){player.dash-=dt;player.vx=player.dir*520;}else{player.vx+=(move*230-player.vx)*Math.min(1,dt*12);if(move)player.dir=move;}
    if((keys['Space']||keys['KeyW']||keys['ArrowUp'])&&player.onGround){player.vy=-480;player.onGround=false;keys['Space']=keys['KeyW']=keys['ArrowUp']=false;}
    const previousBottom=player.y+player.h;
    player.vy+=900*dt;player.x+=player.vx*dt;player.y+=player.vy*dt;player.x=clamp(player.x,20,state.zone==='camp'?900:zoneWidth-player.w-15);
    player.onGround=false;
    if(player.vy>=0){
      const landing=platforms().filter(p=>player.x+player.w*.72>p.x&&player.x+player.w*.28<p.x+p.w&&previousBottom<=p.y+3&&player.y+player.h>=p.y).sort((a,b)=>a.y-b.y)[0];
      if(landing){player.y=landing.y-player.h;player.vy=0;player.onGround=true;}
    }
    if(player.y>H+80){const respawnX=state.zone==='forest'&&state.checkpoint?2980:110;player.x=respawnX;player.y=basePlatformAt(state.zone,respawnX).y-player.h;player.vx=player.vy=0;player.onGround=true;state.hp=Math.max(1,state.hp-10);notify('跌落后回到最近落脚点');syncHud();}
    player.inv=Math.max(0,player.inv-dt);player.attackCd=Math.max(0,player.attackCd-dt);player.skillCd=player.skillCd.map(v=>Math.max(0,v-dt));
    if(state.auto&&state.zone!=='camp'){
      const target=enemies.filter(e=>!e.dead).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0];
      if(target){const d=target.x-player.x;player.dir=Math.sign(d)||1;if(Math.abs(d)>weaponData[state.weapon].range*.72)player.vx=player.dir*180;else doAttack();}
    }
    enemies.forEach(e=>{
      if(e.dead)return;e.hit=Math.max(0,e.hit-dt);e.attackCd-=dt;const d=player.x-e.x;
      if(Math.abs(d)<360){if(Math.abs(d)>e.w*.65)e.vx+=Math.sign(d)*(e.type==='boss'?45:70)*dt;else if(e.attackCd<=0){e.attackCd=e.type==='boss'?1.05:1.35;playerHit(e.damage,e.x);}}
      if(e.type==='moth')e.y=e.floorY-105+Math.sin(performance.now()/320+e.x)*20;else e.y=e.floorY-e.h;
      e.vx*=.92;e.x=clamp(e.x+e.vx,e.minX,e.maxX);
    });
    attacks.forEach(a=>{a.life-=dt;enemies.forEach(e=>{if(!e.dead&&rects(a,e)){damageEnemy(e,a.damage,a.dir*13);e.hit=.1;}});});attacks=attacks.filter(a=>a.life>0);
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
    ctx.save();ctx.translate(-camera,0);
    drawPlatforms();
    if(state.zone==='camp')drawCamp();else if(state.zone==='forest')drawForestProps();else drawBossProps();
    attacks.forEach(a=>{ctx.save();ctx.globalAlpha=clamp(a.life*5,0,1);ctx.shadowBlur=20;ctx.shadowColor=a.color;ctx.strokeStyle=a.color;ctx.lineCap='round';ctx.lineWidth=10;ctx.beginPath();ctx.ellipse(a.x+a.w/2,a.y+a.h/2,a.w/2,a.h/2,0,-.65,1.15);ctx.stroke();ctx.globalAlpha*=.65;ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();ctx.restore();});
    enemies.forEach(drawEnemy);drawPlayer();particles.forEach(p=>{ctx.globalAlpha=clamp(p.life*2,0,1);ctx.shadowBlur=8;ctx.shadowColor=p.color;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();});ctx.shadowBlur=0;ctx.globalAlpha=1;ctx.restore();
    const vignette=ctx.createRadialGradient(W/2,H/2,180,W/2,H/2,560);vignette.addColorStop(.55,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,5,8,.5)');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);
  }
  function drawBackgroundArt(){
    if(!art.background.complete||!art.background.naturalWidth)return;
    const tint=state.zone==='boss'?'rgba(50,3,32,.38)':state.zone==='camp'?'rgba(4,31,30,.12)':'rgba(0,18,24,.05)';
    const tileW=1020,tileH=574,offset=-(camera*.12)%tileW;
    ctx.save();ctx.globalAlpha=state.zone==='camp'?.82:.96;
    for(let x=offset-tileW;x<W+tileW;x+=tileW)ctx.drawImage(art.background,x,-8,tileW,tileH);
    ctx.globalAlpha=1;ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);
    const mist=ctx.createLinearGradient(0,250,0,540);mist.addColorStop(0,'rgba(92,231,220,0)');mist.addColorStop(.65,'rgba(92,231,220,.08)');mist.addColorStop(1,'rgba(4,14,18,.26)');ctx.fillStyle=mist;ctx.fillRect(0,170,W,370);ctx.restore();
  }
  function drawPlatforms(){
    platforms().forEach(p=>{
      ctx.save();ctx.shadowBlur=18;ctx.shadowColor='rgba(34,233,155,.25)';
      if(art.platform.complete&&art.platform.naturalWidth)ctx.drawImage(art.platform,0,205,2172,519,p.x,p.y-4,p.w,p.h);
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
    ctx.save();const bob=player.onGround&&Math.abs(player.vx)>25?Math.sin(performance.now()/85)*2:0;const footY=player.y+player.h+bob;ctx.translate(player.x+player.w/2,footY);ctx.scale(player.dir,1);if(player.inv>0&&Math.floor(player.inv*14)%2)ctx.globalAlpha=.35;
    ctx.fillStyle='rgba(0,0,0,.36)';ctx.beginPath();ctx.ellipse(0,2,25,6,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=16;ctx.shadowColor='#55e4c0';
    if(art.hero.complete&&art.hero.naturalWidth)ctx.drawImage(art.hero,-49,-76,96,76);else{ctx.fillStyle='#56c89a';ctx.fillRect(-16,-52,32,52);}
    ctx.shadowBlur=0;ctx.restore();
  }
  function drawEnemy(e){
    ctx.save();const cx=e.x+e.w/2,footY=e.type==='moth'?e.y+e.h/2:e.floorY;ctx.fillStyle='rgba(0,0,0,.36)';ctx.beginPath();ctx.ellipse(cx,e.type==='moth'?e.y+e.h+12:footY+2,e.type==='boss'?64:e.type==='elite'?40:26,7,0,0,Math.PI*2);ctx.fill();
    const source=e.type==='moth'?art.moth:e.type==='boss'?art.boss:art.mush;
    const size=e.type==='boss'?[188,150]:e.type==='elite'?[112,86]:e.type==='moth'?[94,64]:[76,58];
    ctx.translate(cx,footY);if(player.x>e.x)ctx.scale(-1,1);ctx.shadowBlur=e.type==='boss'?28:14;ctx.shadowColor=e.type==='boss'?'#ff4a97':e.type==='moth'?'#54e9ff':'#b676ff';if(e.hit>0)ctx.filter='brightness(2.2) saturate(.4)';
    if(source.complete&&source.naturalWidth)ctx.drawImage(source,-size[0]/2,-size[1],size[0],size[1]);else{ctx.fillStyle='#9b5aa5';ctx.fillRect(-e.w/2,-e.h,e.w,e.h);}
    ctx.filter='none';ctx.shadowBlur=0;ctx.setTransform(1,0,0,1,0,0);ctx.translate(-camera,0);
    if(e.type==='elite'||e.type==='boss'){ctx.fillStyle='rgba(0,0,0,.72)';ctx.fillRect(e.x,e.y-17,e.w,7);ctx.fillStyle=e.type==='boss'?'#ff4d7e':'#ffad58';ctx.shadowBlur=8;ctx.shadowColor=ctx.fillStyle;ctx.fillRect(e.x,e.y-17,e.w*(e.hp/e.maxHp),7);}
    ctx.restore();
  }

  function frame(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(frame);}

  const panels={
    missions:()=>({k:'FIELD LOG',t:'任务日志',h:`<div class="card"><h3>${state.liberated?'✓ 地下森林：区域解放':'主线 · 腐根林地的异变'}</h3><p>${objective()}</p><div class="progress-line"><i style="width:${[10,30,55,80,100][state.questStage]}%"></i></div><small>完成奖励：异星晶核 ×3、生态复苏</small></div><div class="grid" style="margin-top:10px"><div class="card"><h3>日常委托</h3><p>收集暗铁 10 / ${state.iron}</p></div><div class="card"><h3>区域状态</h3><p>${state.liberated?'生态恢复中，原生植物重新出现。':'异星侵蚀，空气中弥漫腐化孢子。'}</p></div></div>`}),
    inventory:()=>({k:'PACK & STORAGE',t:'背包与装备',h:`<div class="grid"><div class="card"><h3>当前武器</h3><p><strong>${weaponData[state.weapon].name} +${state.enhance}</strong><br>${{none:'无属性',fire:'火属性 · 灼烧',wind:'风属性 · 范围',thunder:'雷属性 · 连锁'}[state.element]}<br>攻击 ${state.attack+state.enhance*3}</p></div><div class="card"><h3>六部位防具</h3><p>雾行者 2/6 · 移动 +6%</p><span class="tag">头盔</span><span class="tag">肩甲</span><span class="tag">衣服</span><span class="tag">护臂</span><span class="tag">腰带</span><span class="tag">鞋子</span></div></div><div class="list-row"><span>暗铁 · 基础锻造材料</span><b>${state.iron}</b></div><div class="list-row"><span>腐化孢子 · 地区材料</span><b>${state.spore}</b></div><div class="list-row"><span>异星晶核 · 稀有突破材料</span><b>${state.core}</b></div><div class="list-row"><span>生命药剂 · 战斗消耗品</span><b>${state.inventory.potion}</b></div>`}),
    forge:()=>({k:'CAMP WORKSHOP',t:'锻造与强化',h:`<div class="grid"><div class="card"><h3>元素重铸 · 火</h3><p>给当前武器注入火元素，攻击附加灼烧表现。</p><small>消耗：暗铁 8 · 孢子 4</small><br><button data-do="forge" ${state.iron<8||state.spore<4?'disabled':''}>开始锻造</button></div><div class="card"><h3>武器强化 +${state.enhance}</h3><p>Demo 阶段强化必定成功，基础攻击永久提升。</p><small>消耗：暗铁 ${3+state.enhance*2}</small><br><button data-do="enhance" ${state.iron<3+state.enhance*2?'disabled':''}>强化武器</button></div><div class="card"><h3>材料加工</h3><p>将 4 个腐化孢子加工为 1 个异星晶核。</p><button data-do="process" ${state.spore<4?'disabled':''}>加工材料</button></div><div class="card"><h3>装备分解</h3><p>分解一件重复的测试防具，获得 3 暗铁。</p><button data-do="salvage">分解测试防具</button></div></div>`}),
    talents:()=>({k:'WEAPON MASTERY',t:'武器熟练与天赋',h:`<div class="card"><h3>${weaponData[state.weapon].name}</h3><p>熟练度 ${state.proficiency.toFixed(1)} · 已解锁 ${state.unlockedSkills}/4 技能 · 可用天赋点 <strong>${state.talentPoints}</strong></p>${skillNames.map((n,i)=>`<span class="tag">${i<state.unlockedSkills?'✓ ':'🔒 '}${n}</span>`).join('')}</div><div class="grid" style="margin-top:10px">${[['power','锋刃','每级攻击 +2'],['vitality','坚韧','每级生命 +10'],['element','元素共鸣','强化元素技能表现']].map(([id,n,d])=>`<div class="card"><h3>${n} ${state.talents[id]}/3</h3><p>${d}</p><button data-talent="${id}" ${state.talentPoints<=0||state.talents[id]>=3?'disabled':''}>投入 1 点</button></div>`).join('')}</div>`}),
    codex:()=>({k:'RESTORATION ARCHIVE',t:'生态图鉴',h:`<div class="grid">${Object.entries(state.codex).map(([n,v])=>`<div class="card"><h3>${v?n:'？？？'}</h3><p>${v?'已完成首次记录。生态档案永久保存。':'尚未遭遇该生物。'}</p></div>`).join('')}</div><div class="card" style="margin-top:10px"><h3>武器切换测试</h3><p>同类成长共享，实例元素与攻击距离不同。</p>${Object.entries(weaponData).map(([id,v])=>`<button data-weapon="${id}">${state.weapon===id?'✓ ':''}${v.name}</button>`).join(' ')}</div>`})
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
    if(b.dataset.weapon){state.weapon=b.dataset.weapon;notify(`已装备 ${weaponData[state.weapon].name}`);}
    syncHud();save(false);const id=$('#panel').dataset.id;$('#panel').close();openPanel(id);
  });

  $('#startBtn').onclick=()=>{$('#startScreen').classList.add('hidden');running=true;enterZone(state.zone||'camp',state.zone==='forest'&&state.checkpoint?2960:110);};
  $('#resetBtn').onclick=()=>{localStorage.removeItem(SAVE_KEY);state=fresh();syncHud();notify('存档已清除');};
  $('#autoBtn').onclick=()=>{state.auto=!state.auto;syncHud();notify(state.auto?'自动战斗已开启':'自动战斗已关闭');};
  $$('[data-action="attack"]').forEach(b=>b.onclick=()=>doAttack());$$('[data-action="dash"]').forEach(b=>b.onclick=()=>{if(player.dash<=0)player.dash=.2;});$$('[data-skill]').forEach(b=>b.onclick=()=>useSkill(+b.dataset.skill));
  addEventListener('keydown',(e)=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(e.code==='KeyJ')doAttack();if(e.code==='KeyK'&&player.dash<=0)player.dash=.2;if(/^Digit[1-4]$/.test(e.code))useSkill(+e.code.at(-1)-1);if(e.code==='KeyE')interact();});
  addEventListener('keyup',(e)=>keys[e.code]=false);addEventListener('beforeunload',()=>save(false));
  syncHud();requestAnimationFrame(frame);
})();
