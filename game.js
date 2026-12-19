(() => {
  'use strict';

  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const miniCanvas = document.querySelector('#miniMap');
  const miniW=miniCanvas.width,miniH=miniCanvas.height,miniScale=3;
  miniCanvas.width=miniW*miniScale;miniCanvas.height=miniH*miniScale;
  const miniCtx = miniCanvas.getContext('2d');
  miniCtx.scale(miniScale,miniScale);
  const DESIGN_W = 1920, DESIGN_H = 1080, RENDER_SCALE = 2, BASE_W = DESIGN_W/RENDER_SCALE, H = DESIGN_H/RENDER_SCALE, GROUND = 452, FIELD_GROUND = 380, GROUND_WALK_OFFSET = 40, GROUND_LANE_MIN = -35, GROUND_LANE_MAX = 35, GROUND_ART_TOP_RISE = 39, SAVE_KEY = 'dayless-v02', LEGACY_SAVE_KEY = 'core-adventure-v02';
  let W = BASE_W, controlLeft = 0, controlRight = 0;
  ctx.setTransform(RENDER_SCALE,0,0,RENDER_SCALE,0,0);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';miniCtx.imageSmoothingEnabled=true;miniCtx.imageSmoothingQuality='high';
  let gameDoc=document;
  const $ = (s) => gameDoc.querySelector(s);
  const $$ = (s) => [...gameDoc.querySelectorAll(s)];
  const phoneScreen=$('#phoneScreen');
  function onGameWindow(type,listener,capture=false){
    addEventListener(type,listener,capture);
    phoneScreen.contentWindow?.addEventListener(type,listener,capture);
  }
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const rects = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
  const pick = (a) => a[Math.floor(Math.random()*a.length)];
  const shuffle = (a) => {for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const escapeHtml = (text) => String(text).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const titleData={rookie:{name:'初来乍到',color:'#7fe2a4'},pathfinder:{name:'菌脉巡礼者',color:'#6ddcff'},skywalker:{name:'补给守望者',color:'#ffd66d'},guardian:{name:'无瑕守护者',color:'#93ffda'},eliteBronze:{name:'精英猎手 · 青铜',color:'#ff9d5c',tier:1},eliteSilver:{name:'精英猎手 · 白银',color:'#9ce8ff',tier:2},eliteGold:{name:'精英征服者 · 黄金',color:'#ffe36d',tier:3},eliteCrimson:{name:'菌脉裁决者 · 绯红',color:'#ff6688',tier:4},eliteMythic:{name:'地心猎神 · 神话',color:'#e9a3ff',tier:5}};
  const iconData={leaf:{glyph:'✦',name:'菌光印记'},compass:{glyph:'⌖',name:'巡礼罗盘'},crystal:{glyph:'◆',name:'晶核徽记'},eliteBronze:{glyph:'♨',name:'菌脉铜印'},eliteSilver:{glyph:'✹',name:'菌脉银印'},eliteGold:{glyph:'♛',name:'菌脉金印'},eliteCrimson:{glyph:'☄',name:'异变绯印'},eliteMythic:{glyph:'✺',name:'猎神星印'},bountyBronze:{glyph:'◈',name:'赏金猎人徽章 · 青铜'},bountySilver:{glyph:'⟡',name:'赏金猎人徽章 · 白银'},bountyGold:{glyph:'✥',name:'赏金猎人徽章 · 黄金'},bountyCrimson:{glyph:'⛉',name:'赏金猎人徽章 · 绯红'},bountyMythic:{glyph:'⚜',name:'赏金猎人徽章 · 神话'}};
  const emoteData={wave:{glyph:'👋',name:'招呼'},mushroom:{glyph:'🍄',name:'菌菇庆祝'},cheer:{glyph:'✨',name:'晶光喝彩'}};
  const eliteMilestones=[{count:30,title:'eliteBronze',icon:'eliteBronze'},{count:100,title:'eliteSilver',icon:'eliteSilver'},{count:300,title:'eliteGold',icon:'eliteGold'},{count:500,title:'eliteCrimson',icon:'eliteCrimson'},{count:1000,title:'eliteMythic',icon:'eliteMythic'}];
  const bountyMilestones=[{count:30,icon:'bountyBronze'},{count:100,icon:'bountySilver'},{count:300,icon:'bountyGold'},{count:500,icon:'bountyCrimson'},{count:1000,icon:'bountyMythic'}];
  const eliteLocations=[{id:'settlement',name:'菌菇聚落地面',platforms:[0]},{id:'falls',name:'荧光菌瀑地面',platforms:[0]},{id:'outpost',name:'补给前哨地面',platforms:[0]}];
  const bountyDefs=[
    {id:'ember',name:'异变追猎令',desc:'击败本次出现的菌脉异变精英',gold:300,core:2,iron:12,spore:0,xp:180,reward:'300 金币 · 晶核 ×2 · 暗铁 ×12 · 180 EXP'},
    {id:'crystal',name:'晶脉回收令',desc:'击败菌脉异变精英并回收晶核',gold:420,core:3,iron:0,spore:10,xp:220,reward:'420 金币 · 晶核 ×3 · 孢子 ×10 · 220 EXP'},
    {id:'deep',name:'地心高危悬赏',desc:'击败本次出现的菌脉异变精英',gold:500,core:2,iron:8,spore:8,xp:300,reward:'500 金币 · 晶核 ×2 · 暗铁 ×8 · 孢子 ×8 · 300 EXP'}
  ];
  const chapterDefs=[
    {id:'verdant',name:'第一章 · 菌光深境',style:'无昼菌脉 / 根岩共生层',boss:'失序菌脉母巢',sky:'#152b32',far:'#263e36',accent:'#76e6a4',subs:['荧孢林径','腐根峡谷','菌心深窟'],prefix:['荧孢','腐根','晶脉','菌心'],species:['触感菌生体','根纤寄生体','矿菌共生体']},
    {id:'ember',name:'第二章 · 熔脉遗城',style:'熔岩矿层 / 地底遗迹',boss:'熔脉巨像',sky:'#3a201d',far:'#593127',accent:'#ff9859',subs:['赤铁矿廊','熔心遗址','炉心王座'],prefix:['熔甲','赤焰','灰烬','炉心'],species:['岩兽','火蝠','矿虫','傀儡']},
    {id:'tide',name:'第三章 · 沉潮空洞',style:'地下暗河 / 潮汐晶窟',boss:'渊潮女王',sky:'#112f3d',far:'#174e59',accent:'#65dcff',subs:['蓝晶水道','沉没圣堂','渊潮裂隙'],prefix:['潮鳞','蓝晶','深水','雾鳍'],species:['水灵','穴鱼','晶蟹','浮母']},
    {id:'storm',name:'第四章 · 雷脉天井',style:'雷脉洞穴 / 磁浮岩层',boss:'裂空雷兽',sky:'#252849',far:'#38406a',accent:'#a9b8ff',subs:['风蚀岩桥','雷鸣天井','悬晶祭坛'],prefix:['雷羽','磁岩','晶脊','电弧'],species:['翼兽','电灵','雷蛛','晶鲸']},
    {id:'astral',name:'第五章 · 星核断层',style:'星晶地层 / 地心虚空',boss:'星核吞噬者',sky:'#241735',far:'#3f2459',accent:'#e3a0ff',subs:['星砂断层','虚空王庭','星核终域'],prefix:['星壳','虚空','辉环','蚀光'],species:['星兽','影蛾','晶傀','噬灵']}
  ];
  const chapterOneThemes=[
    {name:'荧孢林径',style:'荧蓝孢光 / 湿润菌林',sky:'#102f38',far:'#1f4a43',ground:'#152b22',accent:'#71f0cf',haze:'rgba(65,224,203,.12)',prop:'spore',summary:'宽阔菌伞与荧露构成入门探索区，路线平缓、飞行怪较多。'},
    {name:'腐根峡谷',style:'赤腐根脉 / 断桥峡谷',sky:'#321d25',far:'#56342d',ground:'#2b211b',accent:'#ff9868',haze:'rgba(190,56,35,.15)',prop:'root',summary:'腐化根脉撕裂地层，窄桥、落差和装甲怪构成中段压力。'},
    {name:'菌心深窟',style:'紫晶菌核 / 共鸣深井',sky:'#211c3f',far:'#3b315c',ground:'#211d32',accent:'#bd9aff',haze:'rgba(121,82,224,.16)',prop:'crystal',summary:'晶簇与菌核共鸣的纵深区域，层数更高、法术怪与守卫更密集。'}
  ];
  const chapterOneMonsters={
    blindcap:{id:'dayless-blindcap',name:'盲触灯菇',behavior:'mush',role:'触根感知',hp:1,damage:.88,speed:.9,scale:1.02},
    echomoth:{id:'dayless-echomoth',name:'回声穴蛾',behavior:'moth',role:'声波飞行',hp:.82,damage:.92,speed:1.16,scale:.98},
    rockclaw:{id:'dayless-rockclaw',name:'岩壳菌螯',behavior:'mush',role:'岩壳钳击',hp:1.45,damage:1.04,speed:.76,scale:1.1,damageTaken:.8},
    rootdigger:{id:'dayless-rootdigger',name:'根甲掘兽',behavior:'mush',role:'根甲掘进',hp:1.62,damage:1.16,speed:.74,scale:1.15,damageTaken:.74},
    tendrilleech:{id:'dayless-tendrilleech',name:'缚须根蛭',behavior:'mush',role:'缚须控制',hp:1.16,damage:1.04,speed:.9,scale:1.08,statusAttack:'slow',poisonous:true},
    redhorn:{id:'dayless-redhorn',name:'赤脉角兽',behavior:'mush',role:'赤脉冲撞',hp:1.35,damage:1.34,speed:1.25,scale:1.16,statusAttack:'armorBreak'},
    resonancebladder:{id:'dayless-resonancebladder',name:'共鸣浮囊',behavior:'moth',role:'共鸣脉冲',hp:1.18,damage:1.16,speed:.84,scale:1.08,statusAttack:'slow'},
    crystalwarden:{id:'dayless-crystalwarden',name:'晶脉壳卫',behavior:'mush',role:'晶脉重甲',hp:1.82,damage:1.2,speed:.68,scale:1.2,damageTaken:.68},
    prismbeast:{id:'dayless-prismbeast',name:'棱甲裂兽',behavior:'mush',role:'棱甲裂击',hp:1.38,damage:1.32,speed:1.2,scale:1.12}
  };
  const chapterOneCodexNames=[...Object.values(chapterOneMonsters).map(monster=>monster.name),'菌脉异变体','失序菌脉母巢'];
  const legacyChapterOneCodexMap={荧帽菇兽:'盲触灯菇',磷翼飞蛾:'回声穴蛾',露甲菌虫:'岩壳菌螯',孢光游灵:'回声穴蛾',腐根甲虫:'根甲掘兽',枯木守卫:'根甲掘兽',缚藤妖灵:'缚须根蛭',腐液蛾:'缚须根蛭',赤苔冲兽:'赤脉角兽',星辉菌灵:'共鸣浮囊',共鸣浮菌:'共鸣浮囊',晶孢守卫:'晶脉壳卫',棱晶爬兽:'棱甲裂兽',灼根精英:'菌脉异变体',腐根母体:'失序菌脉母巢'};
  const chapterOneMapPlans=[
    ['荧孢林径','荧露入口','horizontal',2,'blindcap','echomoth','荧露采集',5,'观察盲触灯菇并收集荧露','开阔地面与低菌台'],
    ['荧孢林径','孢灯回廊','horizontal',3,'echomoth','rockclaw','回声巡护',6,'清除扰乱孢灯节律的穴蛾','连续高低菌伞'],
    ['荧孢林径','菌伞台地','vertical',4,'blindcap','rockclaw','菌伞共生',6,'稳定灯菇与菌螯的共生区','环形菌丛'],
    ['荧孢林径','蓝露裂谷','vertical',5,'rockclaw','echomoth','蓝露潮汐',7,'在潮汐前压制岩壳菌螯','湿壁与瀑布'],
    ['荧孢林径','林径圣坛','horizontal',3,'blindcap','echomoth','林径共鸣',7,'恢复触根与回声的孢光循环','宽阔祭坛与菌石'],
    ['腐根峡谷','腐根前哨','horizontal',2,'rootdigger','tendrilleech','根潮前哨',6,'阻止寄生根群越过前哨','断裂根桥与防守区'],
    ['腐根峡谷','藤锁回廊','vertical',4,'tendrilleech','redhorn','藤锁解缚',7,'斩断缚须根蛭的寄生锁','狭长攀升通道'],
    ['腐根峡谷','赤苔断桥','horizontal',3,'rootdigger','redhorn','断桥突围',7,'击退占据断桥的赤脉角兽','断桥与苔石'],
    ['腐根峡谷','根须裂谷','vertical',6,'redhorn','tendrilleech','根须暴动',8,'压制裂谷中的腐根暴动','交错根须'],
    ['腐根峡谷','腐液瀑径','horizontal',3,'rootdigger','tendrilleech','腐液截流',8,'截断掘兽带出的侵染源','瀑径与岩壁'],
    ['腐根峡谷','枯木下层','vertical',5,'tendrilleech','redhorn','根纤围猎',8,'清理枯木层的寄生根群','下沉井道与枯木'],
    ['腐根峡谷','峡谷根核','horizontal',3,'redhorn','rootdigger','根核封印',9,'重新封印失控的腐根脉核','根核竞技场'],
    ['菌心深窟','晶孢入口','horizontal',3,'resonancebladder','crystalwarden','晶脉校准',7,'校准浮囊与壳卫的共鸣频率','晶簇与矿岩'],
    ['菌心深窟','共鸣回廊','vertical',5,'resonancebladder','prismbeast','回声定位',8,'循着回声压制共鸣浮囊','共鸣井道'],
    ['菌心深窟','紫晶菌台','horizontal',3,'crystalwarden','prismbeast','紫晶守护',8,'保护尚未失序的晶脉壳卫','晶桥与矿脉'],
    ['菌心深窟','深窟晶井','vertical',7,'prismbeast','resonancebladder','晶井共振',9,'稳定裂兽扰动的晶井脉冲','深层晶井'],
    ['菌心深窟','菌心祭坛','horizontal',3,'crystalwarden','resonancebladder','菌心仪式',10,'封闭通往失序母巢的菌脉','终章祭坛与对称战场']
  ];
  const activityTypes=['hunt','skill','collect'];
  const activityTypeNames={hunt:'讨伐',skill:'技能共鸣',collect:'战利品回收'};
  const chapterOneMaps=chapterOneMapPlans.map((plan,index)=>{const [subName,name,_orientation,_layers,primary,secondary,activityName,goal,activityDesc,design]=plan,sub=chapterDefs[0].subs.indexOf(subName),local=chapterOneMapPlans.slice(0,index).filter(item=>item[0]===subName).length,theme=chapterOneThemes[sub],type=activityTypes[index%activityTypes.length],activityGoal=type==='hunt'?goal:type==='skill'?4+index%3:6+(index%3)*2;return{id:`c1s${sub+1}m${local+1}`,chapter:0,sub,index:local,global:index,name:`${subName} · ${name}`,orientation:'horizontal',layers:1,primary:chapterOneMonsters[primary],secondary:chapterOneMonsters[secondary],dominant:.72,seed:1100+index*17,theme,design,activity:{name:activityName,desc:activityDesc,type,goal:activityGoal,reward:index<5?'金币与孢子':index<12?'金币与暗铁':'金币与晶核'}};});
  const chapterOneSectionDefs=[
    {name:'林径点灯',requiredActivities:3,reward:'300金币 · 孢子×10 · 80 EXP'},
    {name:'峡谷断根',requiredActivities:4,reward:'500金币 · 暗铁×18 · 120 EXP'},
    {name:'深窟共鸣',requiredActivities:3,reward:'700金币 · 晶核×3 · 稀有武器 · 180 EXP'}
  ];
  const seeded=(n)=>{const x=Math.sin(n*9283.17)*43758.5453;return x-Math.floor(x);};
  const fieldMaps=[...chapterOneMaps];let fieldIndex=chapterOneMaps.length;
  // Each group of three has a ground, flying and ground profile, in that order.
  const chapterMotions={
    ember:['rotcharger','acidmoth','rootbeetle'],
    tide:['dewbeetle','lumenmoth','glowcap'],
    storm:['barkguard','sporewisp','crystalwarden'],
    astral:['prismcrawler','starspore','crystalwarden']
  };
  chapterDefs.slice(1).forEach((chapter,relativeChapterIndex)=>chapter.subs.forEach((sub,subIndex)=>{
    const chapterIndex=relativeChapterIndex+1;
    const count=5+((chapterIndex+subIndex*2)%4);
    for(let mapIndex=0;mapIndex<count;mapIndex++,fieldIndex++){
      const seed=(chapterIndex+1)*1000+(subIndex+1)*100+mapIndex,group=Math.floor(fieldIndex/3),secondaryGroup=100+group;
      const monster=(g)=>({id:`${chapter.id}-${g}`,name:`${chapter.prefix[g%chapter.prefix.length]}${chapter.species[Math.floor(g/chapter.prefix.length)%chapter.species.length]}·${Math.floor(g/16)+1}`,behavior:g%3===1?'moth':'mush',motionId:'verdant-'+chapterMotions[chapter.id][g%3]});
      fieldMaps.push({id:`c${chapterIndex+1}s${subIndex+1}m${mapIndex+1}`,chapter:chapterIndex,sub:subIndex,index:mapIndex,global:fieldIndex,name:`${sub} · ${['入口','回廊','菌台','裂谷','瀑径','断桥','下层','深井'][mapIndex]}`,orientation:'horizontal',layers:1,primary:monster(group),secondary:monster(secondaryGroup),dominant:.72+seeded(seed+2)*.13,seed});
    }
  }));
  const fieldMapById=(id)=>fieldMaps.find(map=>map.id===id)||fieldMaps[0];

  const freshQuests=()=>({scouting:{status:'available',kills:0},armament:{status:'locked',gear:0},elite:{status:'locked',eliteKilled:false},boss:{status:'locked',bossKilled:false},jobTrial:{status:'locked'},gather:{status:'available',startIron:0},ecology:{status:'available',mush:0,moth:0},heights:{status:'available'},loot:{status:'available',gold:0,gear:0,potions:0},landmarks:{status:'available',marks:[]}});
  const talentIds={
    sword:'foundation vitality resource mobility discipline awakening damage frenzy bleed bloodRush lifesteal execution control impact breaker guard prison immovable wave resonance piercingQi moonStep bladeStorm swordDomain counter battleFlow domination'.split(' '),
    staff:'foundation vitality resource mobility discipline awakening ice frostSpread iceLance frostArmor frostNova absoluteZero wood regrowth overgrowth seedDrain vinePrison worldTree star orbit gravity comet starEcho astralFall seasons cycleMaster frozenBloom'.split(' '),
    bow:'foundation vitality resource mobility discipline awakening speed multishot tailwind rapidStep windQuiver barrage crit weakpoint puncture steadyAim armorPierce headshot trap barbed storm retreatShot snare skyNet rhythm mobileHunter endless'.split(' ')
  };
  const freshTalents=()=>Object.fromEntries(Object.entries(talentIds).map(([weapon,ids])=>[weapon,Object.fromEntries(ids.map(id=>[id,0]))]));
  const MAX_LEVEL=299,MAX_TALENT_POINTS=155,TALENT_VERSION=4;
  const defaultKeyBindings={left:'KeyA',right:'KeyD',up:'KeyW',down:'KeyS',attack:'KeyJ',dodge:'KeyK',item1:'Digit6',item2:'Digit7',item3:'Digit8'};
  const keyBindingDefs=[['left','左方向'],['right','右方向'],['up','上方向'],['down','下方向'],['attack','攻击'],['dodge','闪避'],['item1','道具格 1'],['item2','道具格 2'],['item3','道具格 3']];
  const keyName=code=>({Space:'空格',ShiftLeft:'左 Shift',ShiftRight:'右 Shift',ControlLeft:'左 Ctrl',ControlRight:'右 Ctrl',AltLeft:'左 Alt',AltRight:'右 Alt'}[code]||(code.startsWith('Key')?code.slice(3):code.startsWith('Digit')?code.slice(5):code.replace('Arrow','方向').replace('Left','左').replace('Right','右').replace('Up','上').replace('Down','下')));
  const fresh = () => ({
    trackedTasks:{},tasksCollapsed:true,endlessQuests:{},
    level:1,xp:0,maxHp:100,hp:100,maxMp:100,mp:100,attack:14,defense:3,gold:0,iron:4,spore:2,core:0,
    weapon:'sword',element:'none',enhance:0,proficiency:1,talentPoints:1,talents:freshTalents(),
    run:null,continuation:null,draftPlans:{},skillPaths:{},skillPair:null,jobs:{sword:false,staff:false,bow:false},jobUpgrades:{sword:false,staff:false,bow:false},routes:{sword:null,staff:null,bow:null},zone:'camp',bossDefeated:false,liberated:false,channel:1,eliteScheduleVersion:2,channels:{1:restoreEliteSchedule()},
    exploration:{},recovery:{},campLevels:{},records:{},fieldLoot:0,
    auto:false,autoMode:'map',mapDeathLog:{},eliteKills:0,bountiesCompleted:0,bountyDaily:{date:'',count:0},blueprints:['雾钢长剑'],codex:Object.fromEntries(chapterOneCodexNames.map(name=>[name,false])),gearCodex:{},
    achievements:[],ores:{},inventory:{potion:3,mushroomCap:0,venom:0},warehouse:{iron:0,spore:0,core:0,potion:0,gear:[]},equipment:{weapon:null,offhand:null,helmet:null,charm:null,armor:null,boots:null},gear:[],gearSeq:1,quests:freshQuests(),nextRegionUnlocked:false,jobPermit:false,questStage:0,
    playerName:'地心旅人',damageMode:'stack',effectLevel:'full',vibration:true,talentVersion:TALENT_VERSION,keyBindings:{...defaultKeyBindings},quickItems:[null,null,null],fieldMapId:'c1s1m1',unlockedFieldMaps:['c1s1m1'],visitedFieldMaps:[],fieldKills:{},mapActivities:{},mapEdits:{},campEdit:null,chapterOneRewards:[],bossCleared:[],activeBossChapter:0,cosmetics:{titles:['rookie'],icons:['leaf'],emotes:['wave'],title:'rookie',icon:'leaf'}
  });
  let state = fresh(),loadedState={},practice=null;
  try { loadedState=JSON.parse(localStorage.getItem(SAVE_KEY)||localStorage.getItem(LEGACY_SAVE_KEY)||'{}');state = {...state,...loadedState}; } catch(_) {}
  // The active hero stays at the save root for existing saves. Inactive slots never own a copy of the vault.
  // Older saves keyed inactive heroes by weapon. Numbered slots allow duplicate classes.
  let activeSlot=loadedState.activeSlot??0,otherHeroes=loadedState.otherHeroes||{};
  if(loadedState.activeSlot==null)otherHeroes=Object.fromEntries(Object.values(otherHeroes).map((hero,i)=>[i+1,hero]));
  delete state.activeSlot;
  delete state.otherHeroes;
  if(!['sword','staff','bow'].includes(state.weapon))state.weapon='sword';
  if(!loadedState.level)state.firstRun='create';
  state.jobs={sword:false,staff:false,bow:false,...state.jobs};
  state.jobUpgrades={sword:false,staff:false,bow:false,...state.jobUpgrades};
  state.routes={sword:null,staff:null,bow:null,...state.routes};
  if(state.talentVersion!==TALENT_VERSION){state.talents=freshTalents();state.talentPoints=Math.min(MAX_TALENT_POINTS,Math.max(1,Number(state.level)||1));state.talentVersion=TALENT_VERSION;}
  else{
    // Points spent on other talent trees before jobs were fixed return to this hero.
    const saved=state.talents?.[state.weapon];
    state.talents=freshTalents();
    const tree=state.talents[state.weapon];
    for(const id of Object.keys(tree))tree[id]=clamp(Number(saved?.[id])||0,0,5);
    const spent=Object.values(tree).reduce((sum,n)=>sum+n,0),earned=Math.min(MAX_TALENT_POINTS,Math.max(1,Number(state.level)||1));
    if(spent>earned){state.talents=freshTalents();state.talentPoints=earned;}else state.talentPoints=earned-spent;
  }
  state.inventory={potion:3,mushroomCap:0,venom:0,...state.inventory};
  function retireItems(hero){
    const removed=['bounceMushroom','advancedBounceMushroom','corrosivePotion'];
    for(const id of removed)delete hero.inventory?.[id];
    if(Array.isArray(hero.quickItems))hero.quickItems=hero.quickItems.map(id=>removed.includes(id)?null:id);
  }
  retireItems(state);
  state.keyBindings=Object.fromEntries(Object.entries(defaultKeyBindings).map(([id,key])=>[id,state.keyBindings?.[id]||key]));
  {const used=new Set(Object.entries(state.keyBindings).filter(([action])=>!['up','down'].includes(action)&&!action.startsWith('item')).map(([,code])=>code)),fallbacks=['KeyW','KeyS','ArrowUp','ArrowDown','Numpad8','Numpad2','KeyI','KeyM','KeyT','KeyG'];['up','down'].forEach(action=>{if(used.has(state.keyBindings[action]))state.keyBindings[action]=fallbacks.find(code=>!used.has(code));used.add(state.keyBindings[action]);});}
  {const used=new Set(Object.entries(state.keyBindings).filter(([action])=>!action.startsWith('item')).map(([,code])=>code)),fallbacks=['Digit6','Digit7','Digit8','Digit9','Digit0','Numpad1','Numpad2','Numpad3','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12'];['item1','item2','item3'].forEach(action=>{if(used.has(state.keyBindings[action]))state.keyBindings[action]=fallbacks.find(code=>!used.has(code));used.add(state.keyBindings[action]);});}
  state.quickItems=(Array.isArray(state.quickItems)?state.quickItems.slice(0,3):[null,null,null]).map(id=>id==='potion'?id:null);while(state.quickItems.length<3)state.quickItems.push(null);
  state.warehouse={iron:0,spore:0,core:0,potion:0,gear:[],...(state.warehouse||{})};state.warehouse.gear=Array.isArray(state.warehouse.gear)?state.warehouse.gear:[];
  const loadedCodex=state.codex||{};state.codex=Object.fromEntries(chapterOneCodexNames.map(name=>[name,!!loadedCodex[name]||Object.entries(legacyChapterOneCodexMap).some(([oldName,newName])=>newName===name&&loadedCodex[oldName])]));
  state.gearCodex={...(state.gearCodex||{})};
  state.equipment={weapon:null,offhand:null,helmet:null,charm:null,armor:null,boots:null,...state.equipment};
  state.gear=Array.isArray(state.gear)?state.gear:[];state.gearSeq=state.gearSeq||1;
  state.eliteKills=Math.max(0,Number(state.eliteKills)||0);
  state.bountiesCompleted=Math.max(0,Number(state.bountiesCompleted)||0);
  state.damageMode=state.damageMode==='cumulative'?'cumulative':'stack';
  state.effectLevel=state.effectLevel==='reduced'?'reduced':'full';state.vibration=state.vibration!==false;
  function restoreEliteSchedule(saved={}){
    const now=Date.now(),current=saved.channel===2?2:1;
    // Keep an accepted bounty when merging old saves, preferring the last visited line on ties.
    const lines=[saved.channels?.[current],saved.channels?.[3-current]].filter(Boolean);
    const line=lines.find(item=>item.bounty?.status==='active'&&(!item.eliteExpiresAt||item.eliteExpiresAt>now))||lines[0]||saved;
    const ready=!!line.eliteReady,migrate=saved.eliteScheduleVersion!==2;
    const eliteLocation=line.eliteLocation||(ready?pick(eliteLocations).id:null);
    const bounty=bountyDefs.some(def=>def.id===line.bounty?.id)?{...line.bounty}:null;
    if(bounty){
      const location=eliteLocations.find(item=>item.id===eliteLocation);
      if(bounty.location)bounty.location=bounty.location.replace(/ · 通道[12] · /,' · ');
      else if(location)bounty.location=`腐根林地 · ${location.name}`;
    }
    return {eliteReady:ready,eliteLocation,bounty,
      eliteRespawnAt:migrate&&!ready?now+7200000:Math.max(0,Number(line.eliteRespawnAt)||0),
      eliteExpiresAt:migrate&&ready?now+1800000:Math.max(0,Number(line.eliteExpiresAt)||0)};
  }
  state.channel=1;state.channels={1:restoreEliteSchedule(loadedState)};state.eliteScheduleVersion=2;
  delete state.lastChannelSwitchAt;
  const bountyDate=new Date().toLocaleDateString('en-CA');state.bountyDaily=state.bountyDaily?.date===bountyDate?state.bountyDaily:{date:bountyDate,count:0};state.bountyDaily.count=clamp(Math.max(0,Number(state.bountyDaily.count)||0),0,3);
  state.playerName=typeof state.playerName==='string'&&state.playerName.trim()?state.playerName.trim().slice(0,12):'地心旅人';
  state.fieldMapId=fieldMapById(state.fieldMapId).id;state.unlockedFieldMaps=Array.isArray(state.unlockedFieldMaps)?state.unlockedFieldMaps.filter(id=>fieldMaps.some(map=>map.id===id)):[];if(!state.unlockedFieldMaps.includes('c1s1m1'))state.unlockedFieldMaps.unshift('c1s1m1');state.visitedFieldMaps=Array.isArray(state.visitedFieldMaps)?state.visitedFieldMaps.filter(id=>fieldMaps.some(map=>map.id===id)):[];state.fieldKills=state.fieldKills&&typeof state.fieldKills==='object'?state.fieldKills:{};state.mapActivities=state.mapActivities&&typeof state.mapActivities==='object'?state.mapActivities:{};state.chapterOneRewards=Array.isArray(state.chapterOneRewards)?state.chapterOneRewards.filter(index=>[0,1,2].includes(index)):[];state.bossCleared=Array.isArray(state.bossCleared)?state.bossCleared.filter(id=>chapterDefs.some(chapter=>chapter.id===id)):[];state.activeBossChapter=clamp(Number(state.activeBossChapter)||0,0,chapterDefs.length-1);
  // A legacy restoration shortcut is not a completed route. Keep exploration and rewards separately.
  function restoreRoutes(){
    const opened=new Set(state.unlockedFieldMaps);
    const gap=fieldMaps.findIndex(m=>!opened.has(m.id)||m.chapter&&!m.sub&&!m.index&&!state.bossCleared.includes(chapterDefs[m.chapter-1].id));
    state.unlockedFieldMaps=fieldMaps.slice(0,gap<0?fieldMaps.length:gap).map(m=>m.id);
    if(!state.unlockedFieldMaps.includes(state.fieldMapId))state.fieldMapId=state.unlockedFieldMaps.at(-1);
    delete state.supplyTasks;delete state.activatedSupplyPoints;delete state.checkpoint;
  }
  restoreRoutes();
  state.mapEdits=state.mapEdits&&typeof state.mapEdits==='object'?state.mapEdits:{};
  state.campEdit=state.campEdit&&typeof state.campEdit==='object'?state.campEdit:null;
  state.autoMode=state.autoMode==='progress'?'progress':'map';state.mapDeathLog=state.mapDeathLog&&typeof state.mapDeathLog==='object'?state.mapDeathLog:{};
  state.cosmetics={titles:['rookie'],icons:['leaf'],emotes:['wave'],title:'rookie',icon:'leaf',...state.cosmetics};
  ['titles','icons','emotes'].forEach(key=>{if(!Array.isArray(state.cosmetics[key]))state.cosmetics[key]=[];});
  if(!state.cosmetics.titles.includes('rookie'))state.cosmetics.titles.unshift('rookie');if(!state.cosmetics.icons.includes('leaf'))state.cosmetics.icons.unshift('leaf');if(!state.cosmetics.emotes.includes('wave'))state.cosmetics.emotes.unshift('wave');
  const eliteCosmeticIds=eliteMilestones.map(item=>item.title);state.cosmetics.titles=state.cosmetics.titles.filter(id=>!eliteCosmeticIds.includes(id));state.cosmetics.icons=state.cosmetics.icons.filter(id=>!eliteCosmeticIds.includes(id));
  eliteMilestones.forEach(item=>{if(state.eliteKills>=item.count){state.cosmetics.titles.push(item.title);state.cosmetics.icons.push(item.icon);}});if(!state.cosmetics.titles.includes(state.cosmetics.title))state.cosmetics.title='rookie';if(!state.cosmetics.icons.includes(state.cosmetics.icon))state.cosmetics.icon='leaf';
  const bountyIconIds=bountyMilestones.map(item=>item.icon);state.cosmetics.icons=state.cosmetics.icons.filter(id=>!bountyIconIds.includes(id));bountyMilestones.forEach(item=>{if(state.bountiesCompleted>=item.count)state.cosmetics.icons.push(item.icon);});if(!state.cosmetics.icons.includes(state.cosmetics.icon))state.cosmetics.icon='leaf';
  const questDefaults=freshQuests();state.quests=state.quests||questDefaults;Object.keys(questDefaults).forEach(id=>state.quests[id]={...questDefaults[id],...state.quests[id]});
  if(!loadedState.quests?.armament&&state.quests.scouting.status==='claimed'&&state.quests.elite.status!=='locked')state.quests.armament.status='claimed';
  if(state.liberated&&!loadedState.quests?.boss){state.quests.scouting.status=state.quests.armament.status=state.quests.elite.status=state.quests.boss.status='claimed';if(state.quests.jobTrial.status==='locked')state.quests.jobTrial.status='available';state.nextRegionUnlocked=true;}
  if(state.bossCleared.includes(chapterDefs[0].id)){
    state.liberated=true;
    if(state.quests.boss.status==='active')state.quests.boss.status='ready';
  }
  if(state.quests.elite.status==='active'&&state.eliteKills)state.quests.elite.status='ready';
  if(Object.values(state.jobs).some(Boolean)){state.jobPermit=true;state.quests.jobTrial.status='claimed';}
  const legacyCosmetics={gather:['emotes','cheer'],ecology:['emotes','mushroom'],heights:['titles','skywalker'],loot:['icons','crystal'],landmarks:['titles','pathfinder']};
  Object.entries(legacyCosmetics).forEach(([quest,[kind,id]])=>{if(state.quests[quest].status==='claimed'&&!state.cosmetics[kind].includes(id))state.cosmetics[kind].push(id);});
  if(state.quests.landmarks.status==='claimed'&&!state.cosmetics.icons.includes('compass'))state.cosmetics.icons.push('compass');

  const player = {x:120,y:GROUND-60,w:38,h:60,vx:0,vy:0,laneOffset:0,dir:1,onGround:false,platformId:0,autoTarget:null,autoTargetTime:0,autoFailed:new Set(),autoMoveDir:0,autoPendingDir:0,autoPendingTime:0,autoTurnCd:0,inv:0,dash:0,dashCd:0,dashX:1,dashY:0,attackCd:0,attackTime:0,releaseAt:0,hurtTime:0,leapTime:0,animTime:0,stride:null,lastCombatAt:0,emote:null,emoteTime:0,skillCd:[0,0,0,0,0],talentCounters:{},talentRhythm:'',shield:0,shieldTime:0,counterReady:false,buffs:{swift:0,talentGuard:0,attack:0,defense:0,xp:0,swordFury:0,staffGrace:0,bowFocus:0,bowHaste:0,eliteBlessing:0,weakness:0,lost:0,slow:0,armorBreak:0}};
  const pendingAttacks=[];
  let bowShadow=null;
  function resetTalentCombat(){
    clearCombatInput();
    player.retaliation=null;
    pendingAttacks.length=0;attacks=[];starfallUltimate=null;
    player.buffs.swordFury=player.buffs.staffGrace=player.buffs.bowFocus=player.buffs.bowHaste=0;
    bowShadow=null;
    player.talentCounters={};
    player.talentRhythm='';player.counterReady=false;player.shield=player.shieldTime=player.buffs.swift=player.buffs.talentGuard=0;
    comboPeak=comboBurst=comboDecay=perfectSlow=comboCount=comboTimer=0;
    for(const e of enemies){e.swordWounds=e.snareHits=0;e.mark=null;}
  }
  function scheduleAttack(fn,delay){
    pendingAttacks.push({fn,remaining:delay/1000});
  }
  // Advance volleys, echoes and charge releases on the same clock as their poses.
  function updateAttackQueue(dt){
    const count=pendingAttacks.length;
    if(!count)return;
    let keep=0;
    for(let i=0;i<count;i++){
      const event=pendingAttacks[i];
      if((event.remaining-=dt)<=1e-8)event.fn();
      else pendingAttacks[keep++]=event;
    }
    pendingAttacks.splice(keep,count-keep);
  }
  function healStaff(amount){
    const overflow=Math.max(0,state.hp+amount-state.maxHp);
    state.hp=Math.min(state.maxHp,state.hp+amount);
    if(overflow&&talentRank('worldTree')){
      player.shield=Math.min(Math.floor(state.maxHp*.2),player.shield+overflow);
      player.shieldTime=8;
    }
  }
  function shortenSkills(seconds){
    for(let i=0;i<4;i++)player.skillCd[i]=Math.max(0,player.skillCd[i]-seconds);
  }
  let keys = {}, mobileInput={left:false,right:false,axis:0,axisY:0}, camera=0, cameraY=0, attacks=[], effects=[], enemies=[], particles=[], drops=[], respawns=[], damageNumbers=[], foregroundDecor=[], foregroundDetails=[], foregroundLandmarks=[], ambientJellies=[], starfallUltimate=null, clickMoveTarget=null, zoneWidth=3600, zoneHeight=H, last=0, running=false, toastTimer=0, nearby='', shake=0, hitStop=0, comboCount=0,comboTimer=0,damageFlash=0,combatBanner=null,buffSignature='',autoAdvanceTimer=0,uiTick=0,miniMapTick=0,miniMapDue=true,idleDrawAt=0;
  const mapEditor={enabled:false,selection:null,drag:null,nudgeDirty:false};let pendingBinding=null,inventoryFilter='all',codexTab='monsters',selectedTalentNode='';
  const sceneGradients={zone:null,sky:null};
  const occlusionCanvas=document.createElement('canvas'),occlusionCtx=occlusionCanvas.getContext('2d');occlusionCanvas.width=168*RENDER_SCALE;occlusionCanvas.height=144*RENDER_SCALE;occlusionCtx.imageSmoothingQuality=ctx.imageSmoothingQuality;
  const audio=window.GameAudio;
  const haptic=pattern=>{if(state.vibration&&navigator.vibrate&&(matchMedia('(hover:none) and (pointer:coarse)').matches||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)))navigator.vibrate(pattern);};
  // Combat always uses the same 960-unit field, independent of aspect ratio and camera easing.
  const combatViewX=()=>fieldX(player.x-BASE_W*.42,0,zoneWidth-BASE_W);
  const soundAt=(name,x,type,volume=1,extra={})=>{
    const offset=x-combatViewX()-BASE_W/2,distance=Math.abs(offset);
    if(distance>BASE_W*1.15)return;
    audio.sfx(name,{...extra,type,pan:clamp(offset/(BASE_W*.55),-1,1),volume:volume*clamp(1-distance/(BASE_W*1.25),.12,1)});
  };
  const chatChannels={all:[],system:[],world:[],friends:[],nearby:[],guild:[]};
  let activeChatChannel='all';
  const loadArt = (src) => { const image=new Image(); image.src=src; return image; };
  const monsterArtSources={},monsterImages={};
  const monsterArt=(id)=>monsterArtSources[id]?(monsterImages[id]||(monsterImages[id]=loadArt(monsterArtSources[id]))):null;
  const monsterAnimationSources={
    'verdant-rotcharger':'assets/enemy-rotcharger-anim-ink-v1.png','verdant-acidmoth':'assets/enemy-acidmoth-anim-ink-v1.png','verdant-rootbeetle':'assets/enemy-rootbeetle-anim-ink-v1.png',
    'verdant-dewbeetle':'assets/enemy-dewbeetle-anim-ink-v1.png','verdant-lumenmoth':'assets/enemy-lumenmoth-anim-ink-v1.png','verdant-glowcap':'assets/enemy-glowcap-anim-ink-v1.png',
    'verdant-barkguard':'assets/enemy-barkguard-anim-ink-v1.png','verdant-sporewisp':'assets/enemy-sporewisp-anim-ink-v1.png','verdant-crystalwarden':'assets/enemy-crystalwarden-anim-ink-v1.png',
    'verdant-prismcrawler':'assets/enemy-prismcrawler-anim-ink-v1.png','verdant-starspore':'assets/enemy-starspore-anim-ink-v1.png',
    'dayless-blindcap':'assets/enemy-blindcap-anim-ink-v2.fine.webp','dayless-echomoth':'assets/enemy-echomoth-anim-ink-v2.fine.webp','dayless-rockclaw':'assets/enemy-rockclaw-anim-ink-v2.fine.webp',
    'dayless-rootdigger':'assets/enemy-rootdigger-anim-ink-v2.fine.webp','dayless-tendrilleech':'assets/enemy-tendrilleech-anim-ink-v2.fine.webp','dayless-redhorn':'assets/enemy-redhorn-anim-ink-v2.fine.webp',
    'dayless-resonancebladder':'assets/enemy-resonancebladder-anim-ink-v2.fine.webp','dayless-crystalwarden':'assets/enemy-crystalwarden-c1-anim-ink-v2.fine.webp','dayless-prismbeast':'assets/enemy-prismbeast-anim-ink-v2.fine.webp'
  },monsterAnimationImages={};
  const monsterAnimationArt=(id)=>monsterAnimationSources[id]?(monsterAnimationImages[id]||(monsterAnimationImages[id]=loadArt(monsterAnimationSources[id]))):null;
  // Transparent space below the feet in the walk, attack and hurt rows.
  const monsterFootAnchors={
    'dayless-blindcap':[.17,.19,.18],'dayless-rockclaw':[.18,.22,.22],'dayless-rootdigger':[.20,.23,.22],
    'dayless-tendrilleech':[.16,.21,.17],'dayless-redhorn':[.14,.18,.16],'dayless-crystalwarden':[.17,.21,.18],
    'dayless-prismbeast':[.19,.22,.19],'verdant-rotcharger':[.08,.12,.12],'verdant-rootbeetle':[.12,.17,.15],
    'verdant-dewbeetle':[.16,.17,.17],'verdant-glowcap':[.08,.10,.09],'verdant-barkguard':[.12,.11,.11],
    'verdant-crystalwarden':[.08,.12,.12],'verdant-prismcrawler':[.22,.28,.31],
    // Flying species also appear as ground-based elites.
    'dayless-echomoth':[.15,.20,.26],'dayless-resonancebladder':[.10,.15,.17],
    'verdant-acidmoth':[.07,.11,.09],'verdant-lumenmoth':[.10,.12,.10],
    'verdant-sporewisp':[.10,.10,.12],'verdant-starspore':[.07,.08,.07]
  };
  const monsterAnimations={
    'verdant-glowcap':{fly:false,walkDuration:.68,attackDuration:.46,hitDuration:.3,hitAt:.62,walk:[[0,0,0,-.025,1,1],[.25,-1,0,.045,1.04,.96],[.5,0,0,.025,1,1],[.75,1,0,-.045,1.04,.96],[1,0,0,-.025,1,1]],attack:[[0,0,0,0,1,1],[.3,-4,0,-.09,.94,1.06],[.62,14,0,.1,1.12,.88],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.35,-7,0,-.11,.9,1.1],[.7,2,0,.05,1.06,.94],[1,0,0,0,1,1]]},
    'verdant-lumenmoth':{fly:true,walkDuration:.52,attackDuration:.5,hitDuration:.34,hitAt:.58,walk:[[0,0,-3,-.05,1.06,.94],[.25,-2,3,.04,.94,1.06],[.5,0,-4,.05,1.08,.92],[.75,2,2,-.04,.95,1.05],[1,0,-3,-.05,1.06,.94]],attack:[[0,0,0,0,1,1],[.28,-5,-10,-.15,.92,1.08],[.58,18,13,.18,1.13,.87],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.3,-8,5,-.28,.88,1.12],[.68,3,-4,.13,1.08,.92],[1,0,0,0,1,1]]},
    'verdant-dewbeetle':{fly:false,walkDuration:.82,attackDuration:.52,hitDuration:.32,hitAt:.66,walk:[[0,0,0,-.012,1,1],[.25,-1,0,.025,1.03,.97],[.5,0,0,.012,1,1],[.75,1,0,-.025,1.03,.97],[1,0,0,-.012,1,1]],attack:[[0,0,0,0,1,1],[.38,-3,0,-.06,.9,1.1],[.66,11,0,.055,1.14,.86],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.4,-5,0,-.055,.94,1.06],[.75,1,0,.025,1.03,.97],[1,0,0,0,1,1]]},
    'verdant-sporewisp':{fly:true,walkDuration:.9,attackDuration:.62,hitDuration:.38,hitAt:.68,walk:[[0,0,-5,-.025,1.03,.97],[.25,-1,2,.025,.97,1.03],[.5,0,5,.025,1.03,.97],[.75,1,-1,-.025,.97,1.03],[1,0,-5,-.025,1.03,.97]],attack:[[0,0,0,0,1,1],[.36,-2,-6,-.08,.82,1.18],[.68,9,0,.04,1.22,.78],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.3,-6,1,-.18,.84,1.16],[.62,2,-3,.1,1.12,.88],[1,0,0,0,1,1]]},
    'verdant-rootbeetle':{fly:false,walkDuration:.96,attackDuration:.58,hitDuration:.34,hitAt:.7,walk:[[0,0,0,-.01,1,1],[.25,-.6,0,.018,1.02,.98],[.5,0,0,.01,1,1],[.75,.6,0,-.018,1.02,.98],[1,0,0,-.01,1,1]],attack:[[0,0,0,0,1,1],[.42,-4,0,-.045,.88,1.12],[.7,13,0,.04,1.16,.84],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.38,-4,0,-.045,.96,1.04],[.72,1,0,.018,1.02,.98],[1,0,0,0,1,1]]},
    'verdant-vinewisp':{fly:true,walkDuration:.78,attackDuration:.66,hitDuration:.4,hitAt:.72,walk:[[0,0,-4,-.04,1.02,.98],[.25,-2,1,.045,.98,1.02],[.5,0,5,.04,1.02,.98],[.75,2,0,-.045,.98,1.02],[1,0,-4,-.04,1.02,.98]],attack:[[0,0,0,0,1,1],[.35,-3,-5,-.16,.9,1.1],[.72,14,3,.2,1.12,.88],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.32,-7,2,-.22,.88,1.12],[.66,2,-2,.12,1.1,.9],[1,0,0,0,1,1]]},
    'verdant-rotcharger':{fly:false,walkDuration:.48,attackDuration:.44,hitDuration:.3,hitAt:.6,walk:[[0,0,0,-.045,1.05,.95],[.25,-2,0,.06,.96,1.04],[.5,0,0,.045,1.05,.95],[.75,2,0,-.06,.96,1.04],[1,0,0,-.045,1.05,.95]],attack:[[0,0,0,0,1,1],[.24,-7,0,-.12,.84,1.16],[.6,23,0,.1,1.2,.8],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.28,-10,0,-.15,.88,1.12],[.64,4,0,.08,1.1,.9],[1,0,0,0,1,1]]},
    'verdant-acidmoth':{fly:true,walkDuration:.46,attackDuration:.54,hitDuration:.36,hitAt:.64,walk:[[0,0,-2,-.07,1.09,.91],[.25,-3,3,.07,.91,1.09],[.5,0,-4,.07,1.09,.91],[.75,3,2,-.07,.91,1.09],[1,0,-2,-.07,1.09,.91]],attack:[[0,0,0,0,1,1],[.32,-6,-7,-.18,.86,1.14],[.64,21,10,.16,1.16,.84],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.3,-9,5,-.32,.84,1.16],[.68,3,-4,.16,1.12,.88],[1,0,0,0,1,1]]},
    'verdant-barkguard':{fly:false,walkDuration:1.08,attackDuration:.72,hitDuration:.38,hitAt:.74,walk:[[0,0,0,-.008,1,1],[.25,-.5,0,.014,1.015,.985],[.5,0,0,.008,1,1],[.75,.5,0,-.014,1.015,.985],[1,0,0,-.008,1,1]],attack:[[0,0,0,0,1,1],[.45,-2,0,-.08,.92,1.08],[.74,10,0,.09,1.1,.9],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.4,-3,0,-.035,.97,1.03],[.76,1,0,.015,1.015,.985],[1,0,0,0,1,1]]},
    'verdant-crystalwarden':{fly:false,walkDuration:1,attackDuration:.68,hitDuration:.36,hitAt:.72,walk:[[0,0,0,-.01,1,1],[.25,-.7,0,.016,1.018,.982],[.5,0,0,.01,1,1],[.75,.7,0,-.016,1.018,.982],[1,0,0,-.01,1,1]],attack:[[0,0,0,0,1,1],[.42,-3,0,-.07,.9,1.1],[.72,12,0,.075,1.12,.88],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.36,-4,0,-.05,.95,1.05],[.72,1,0,.02,1.02,.98],[1,0,0,0,1,1]]},
    'verdant-starspore':{fly:true,walkDuration:.7,attackDuration:.7,hitDuration:.4,hitAt:.76,walk:[[0,0,-6,-.03,1.04,.96],[.25,-1,1,.03,.96,1.04],[.5,0,6,.03,1.04,.96],[.75,1,0,-.03,.96,1.04],[1,0,-6,-.03,1.04,.96]],attack:[[0,0,0,0,1,1],[.48,-1,-8,-.05,.76,1.24],[.76,7,0,.03,1.28,.72],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.32,-6,2,-.2,.82,1.18],[.68,2,-3,.11,1.14,.86],[1,0,0,0,1,1]]},
    'verdant-echojelly':{fly:true,walkDuration:1.04,attackDuration:.76,hitDuration:.42,hitAt:.74,walk:[[0,0,-5,-.018,1.02,.98],[.25,-1,2,.018,.98,1.02],[.5,0,5,.018,1.02,.98],[.75,1,-1,-.018,.98,1.02],[1,0,-5,-.018,1.02,.98]],attack:[[0,0,0,0,1,1],[.46,-2,-4,-.06,.78,1.22],[.74,8,1,.04,1.26,.74],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.34,-5,1,-.15,.86,1.14],[.7,2,-2,.08,1.1,.9],[1,0,0,0,1,1]]},
    'verdant-prismcrawler':{fly:false,walkDuration:.44,attackDuration:.46,hitDuration:.3,hitAt:.62,walk:[[0,0,0,-.05,1.06,.94],[.25,-2,0,.065,.94,1.06],[.5,0,0,.05,1.06,.94],[.75,2,0,-.065,.94,1.06],[1,0,0,-.05,1.06,.94]],attack:[[0,0,0,0,1,1],[.28,-6,0,-.14,.82,1.18],[.62,22,0,.12,1.2,.8],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.28,-9,0,-.16,.86,1.14],[.64,3,0,.09,1.12,.88],[1,0,0,0,1,1]]}
  };
  Object.assign(monsterAnimations,{
    'dayless-blindcap':{...monsterAnimations['verdant-glowcap'],fly:false,walkDuration:.76},
    'dayless-echomoth':{...monsterAnimations['verdant-lumenmoth'],fly:true,walkDuration:.58},
    'dayless-rockclaw':{...monsterAnimations['verdant-dewbeetle'],fly:false,walkDuration:.86},
    'dayless-rootdigger':{...monsterAnimations['verdant-rootbeetle'],fly:false,walkDuration:.94,attackDuration:.62},
    'dayless-tendrilleech':{...monsterAnimations['verdant-vinewisp'],fly:false,walkDuration:.88,attackDuration:.7},
    'dayless-redhorn':{...monsterAnimations['verdant-rotcharger'],fly:false,walkDuration:.5,attackDuration:.46},
    'dayless-resonancebladder':{...monsterAnimations['verdant-echojelly'],fly:true,walkDuration:1.02,attackDuration:.78},
    'dayless-crystalwarden':{...monsterAnimations['verdant-crystalwarden'],fly:false,walkDuration:1.02,attackDuration:.72},
    'dayless-prismbeast':{...monsterAnimations['verdant-prismcrawler'],fly:false,walkDuration:.48,attackDuration:.5}
  });
  const defaultMonsterAnimation={fly:false,walkDuration:.72,attackDuration:.48,hitDuration:.32,hitAt:.64,walk:[[0,0,0,-.02,1,1],[.25,-1,0,.03,1.03,.97],[.5,0,0,.02,1,1],[.75,1,0,-.03,1.03,.97],[1,0,0,-.02,1,1]],attack:[[0,0,0,0,1,1],[.35,-4,0,-.08,.9,1.1],[.64,14,0,.08,1.14,.86],[1,0,0,0,1,1]],hit:[[0,0,0,0,1,1],[.35,-6,0,-.1,.9,1.1],[.7,2,0,.05,1.06,.94],[1,0,0,0,1,1]]};
  const sampleMonsterPose=(frames,progress)=>{progress=clamp(progress,0,1);let a=frames[0],b=frames[frames.length-1];for(let i=1;i<frames.length;i++){if(progress<=frames[i][0]){a=frames[i-1];b=frames[i];break;}}const mix=b[0]===a[0]?0:(progress-a[0])/(b[0]-a[0]);return{x:a[1]+(b[1]-a[1])*mix,y:a[2]+(b[2]-a[2])*mix,r:a[3]+(b[3]-a[3])*mix,sy:a[5]+(b[5]-a[5])*mix};};
  let bossImage=null,bossAnimationImage=null;const bossArt=()=>bossImage||(bossImage=loadArt('assets/boss-mycelial-broodnest-anim-ink-v3.fine.webp')),bossAnimationArt=()=>bossAnimationImage||(bossAnimationImage=loadArt('assets/boss-mycelial-broodnest-anim-ink-v3.fine.webp'));
  const art = {
    mageFx:loadArt('assets/mage-spells-painted-v1.webp'),
    far:loadArt('assets/bg-far-underground-ink-v8.fine.webp'), mid:loadArt('assets/bg-mid-underground-ink-v11.fine.webp'), near:loadArt('assets/bg-near-ink-v4.fine.webp'), campBackground:loadArt('assets/camp-background-underground-ink-v4.fine.webp'),
    loot:loadArt('assets/loot-icons-scene-v2.webp'),ores:loadArt('assets/forge-materials-scene-v4.webp'),badges:loadArt('assets/profile-badges-scene-v1.webp'),combat:loadArt('assets/combat-arts-v2.webp'),heroResponse:loadArt('assets/hero-response-v1.webp'),
    ledge:loadArt('assets/cave-ledge-foreground-v1.png'),
    barriers:loadArt('assets/cave-barriers-v1.png'),
    ground:loadArt('assets/ground-plane-underground-ink-v16.fine.webp'),platformMedium:loadArt('assets/cave-platform-medium-v4.paper.webp'),platformLarge:loadArt('assets/cave-platform-large-v4.paper.webp'),platformShort:loadArt('assets/cave-platform-short-v4.paper.webp'),decor:loadArt('assets/cave-decor-v4.paper.webp'),detail:loadArt('assets/cave-detail-v4.paper.webp'),landmark:loadArt('assets/cave-landmark-v4.paper.webp'),ambientJelly:loadArt('assets/ambient-crystalwing-cavebug-sheet-ink-v2.fine.webp'),
    hero:loadArt('assets/hero-sword-ink-v4.fine.webp'),staffHero:loadArt('assets/hero-staff-ink-v4.fine.webp'),bowHero:loadArt('assets/hero-bow-ink-v4.fine.webp'),enemy:loadArt('assets/enemy-sheet-ink-v5.fine.webp'),npcGuideIdle:loadArt('assets/npc-guide-idle-sheet-ink-v2.fine.webp'),npcMerchantIdle:loadArt('assets/npc-merchant-idle-sheet-ink-v2.fine.webp'),npcSmithIdle:loadArt('assets/npc-smith-idle-sheet-ink-v2.fine.webp'),npcHunterIdle:loadArt('assets/npc-hunter-idle-sheet-ink-v2.fine.webp'),npcWarehouseIdle:loadArt('assets/npc-warehouse-idle-sheet-ink-v2.fine.webp'),npcInteractCue:loadArt('assets/npc-interact-cue-sheet-ink-v3.fine.webp')
  };
  const zonePlatforms = {
    camp:[
      {x:-40,y:452,w:1040,h:120,kind:'ground'},
      {x:60,y:402,w:120,h:70,sizeClass:'small'},
      {x:170,y:320,w:130,h:70,sizeClass:'small'},
      {x:285,y:390,w:120,h:70,sizeClass:'small'},
      {x:570,y:290,w:140,h:70,sizeClass:'small'},
      {x:730,y:350,w:140,h:70,sizeClass:'small'}
    ],
    forest:[{x:-40,y:FIELD_GROUND,w:3700,h:180,kind:'ground'}],
    boss:[{x:-100,y:FIELD_GROUND,w:1260,h:180,kind:'ground'}]
  };

  function buildFieldLayout(map){
    zoneWidth=5200+Math.floor(seeded(map.seed+3)*900);zoneHeight=H;
    zonePlatforms.forest=[{x:-40,y:FIELD_GROUND,w:zoneWidth+80,h:180,kind:'ground'}];
  }

  function buildForegroundDecor(map){
    foregroundDecor=[];foregroundDetails=[];foregroundLandmarks=[];const ground=platforms('forest')[0],sizes=[34,52,68,38,92,50,82,92],rockSizes=[24,40,28,72],decorRatios=[293/170,261/254,426/298,260/190,324/348,314/195,332/329,406/305],rockRatios=[311/137,371/217,384/147,330/347];
    const spacing=230,count=Math.max(1,Math.floor(ground.w/spacing)),step=ground.w/(count+1);for(let i=0;i<count;i++){const seed=map.seed+i*31,frame=Math.floor(seeded(seed+2)*8),scale=.76+seeded(seed+3)*.28,size=sizes[frame]*scale,margin=Math.min(ground.w*.28,size*decorRatios[frame]*.5),rawX=ground.x+step*(i+1)+(seeded(seed+1)-.5)*Math.min(78,step*.48),x=clamp(rawX,ground.x+margin,ground.x+ground.w-margin);if(x<150||x>zoneWidth-150)continue;const front=seeded(seed+4)>.62,y=front?ground.y+20+seeded(seed+6)*8:ground.y+8;foregroundDecor.push({x,y,frame,size,front,flip:seeded(seed+5)>.5?-1:1});}
    const rockCount=Math.max(2,Math.floor(ground.w/620));for(let i=0;i<rockCount;i++){const seed=map.seed+i*47,frame=Math.floor(seeded(seed+2)*4),scale=.74+seeded(seed+3)*.3,size=rockSizes[frame]*scale,margin=Math.min(ground.w*.28,size*rockRatios[frame]*.5),rawX=ground.x+ground.w*(i+1)/(rockCount+1)+(seeded(seed+1)-.5)*Math.min(95,ground.w/(rockCount+1)*.46),x=clamp(rawX,ground.x+margin,ground.x+ground.w-margin);if(x<150||x>zoneWidth-150)continue;foregroundDetails.push({kind:'rock',x,y:ground.y+8,frame,size,front:frame===3&&seeded(seed+4)>.48,flip:seeded(seed+5)>.5?-1:1});}
    const landmarkSizes=[126,134,130,142,232,250,260,250],landmarkRatios=[370/217,390/222,390/216,330/227,370/406,410/419,415/420,410/425],landmarkCount=Math.max(4,Math.floor(ground.w/820)),landmarkStep=ground.w/(landmarkCount+1);
    for(let i=0;i<landmarkCount;i++){const seed=map.seed+701+i*83,frame=i%2?4+Math.floor(seeded(seed+2)*4):Math.floor(seeded(seed+2)*4),size=landmarkSizes[frame]*(.9+seeded(seed+3)*.18),margin=size*landmarkRatios[frame]/2,rawX=ground.x+landmarkStep*(i+1)+(seeded(seed+1)-.5)*Math.min(170,landmarkStep*.42),x=clamp(rawX,ground.x+margin,ground.x+ground.w-margin);if(x<620||x>zoneWidth-180)continue;foregroundLandmarks.push({x,y:ground.y+8,frame,size,flip:seeded(seed+5)>.5?-1:1});}
    ensureEditorZOrder();
  }

  function applySavedMapEdit(map){
    const edit=state.mapEdits[map.id];if(!edit)return;
    const savedGround=edit.platforms?.find(p=>p.kind==='ground'),ground=zonePlatforms.forest[0];
    if(savedGround){ground.front=!!savedGround.front;if(Number.isFinite(savedGround.z))ground.z=savedGround.z;}
    // Preserve hand-placed decor, omitting objects anchored to the retired floating ledge.
    const grounded=item=>item.platformId===-1||!item.platformId;
    if(Array.isArray(edit.decor))foregroundDecor=edit.decor.filter(grounded).map(item=>({...item}));
    if(Array.isArray(edit.details))foregroundDetails=edit.details.filter(grounded).map(item=>({...item}));
    ensureEditorZOrder();
  }
  const editorItems=()=>[...foregroundDecor.map((item,index)=>({kind:'decor',index,item})),...foregroundDetails.map((item,index)=>({kind:'detail',index,item}))];
  const editorLayerItems=()=>[...platforms('forest').map((item,index)=>({kind:'platform',index,item})),...editorItems()];
  function ensureEditorZOrder(){const items=editorLayerItems(),finite=items.filter(entry=>Number.isFinite(entry.item.z)),missing=items.filter(entry=>!Number.isFinite(entry.item.z));let next=finite.length?Math.min(...finite.map(entry=>entry.item.z))-missing.length:0;missing.forEach(entry=>entry.item.z=next++);items.sort((a,b)=>a.item.z-b.item.z).forEach((entry,index)=>entry.item.z=index);}
  const editorItemZ=entry=>Number(entry.item.z)||0;
  const editorResourceName=entry=>entry.item.editorType==='flower'?'花草':entry.item.editorType==='grass'?'草丛':entry.item.kind==='vine'?'藤蔓':entry.item.kind==='rock'?'石头':'近景素材';
  const decorCrops=[{sx:76,sy:211,sw:293,sh:170},{sx:522,sy:124,sw:261,sh:254},{sx:893,sy:81,sw:426,sh:298},{sx:1425,sy:192,sw:260,sh:190},{sx:55,sy:468,sw:324,sh:348},{sx:499,sy:623,sw:314,sh:195},{sx:941,sy:487,sw:332,sh:329},{sx:1346,sy:509,sw:406,sh:305}];
  const detailCrops=[{sx:75,sy:247,sw:311,sh:137},{sx:475,sy:163,sw:371,sh:217},{sx:919,sy:235,sw:384,sh:147},{sx:1382,sy:36,sw:330,sh:347},{sx:98,sy:452,sw:239,sh:299},{sx:560,sy:452,sw:186,sh:399},{sx:907,sy:453,sw:393,sh:382},{sx:1410,sy:454,sw:300,sh:364}];
  const resourceCrop=entry=>(entry.kind==='decor'?decorCrops:detailCrops)[entry.item.frame];
  function editorResourceBounds(entry){
    const {item}=entry,crop=resourceCrop(entry),w=item.size*(crop?crop.sw/crop.sh:1);
    return {x:item.x-w/2,y:item.kind==='vine'?item.y:item.y-item.size,w,h:item.size};
  }
  const editorPlatformGroupBounds=platform=>({x:platform.x,y:platform.y-86,w:platform.w,h:110});
  const editorLayerBounds=entry=>entry.kind==='platform'?editorPlatformGroupBounds(entry.item):editorResourceBounds(entry);
  const editorBoundsOverlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
  const editorLayerPeers=selected=>{const selectedBounds=editorLayerBounds(selected);return editorLayerItems().filter(entry=>entry.item===selected.item||editorBoundsOverlap(selectedBounds,editorLayerBounds(entry))).sort((a,b)=>a.item.z-b.item.z);};
  const editorAlphaCache=new Map();
  function editorImageOpaque(image,crop,dest,x,y,flip=false){if(x<dest.x||x>dest.x+dest.w||y<dest.y||y>dest.y+dest.h)return false;if(!image?.complete||!image.naturalWidth)return true;const key=`${image.src}|${crop.sx},${crop.sy},${crop.sw},${crop.sh}`;let mask=editorAlphaCache.get(key);if(!mask){try{const canvas=document.createElement('canvas'),context=canvas.getContext('2d',{willReadFrequently:true});canvas.width=Math.ceil(crop.sw);canvas.height=Math.ceil(crop.sh);context.drawImage(image,crop.sx,crop.sy,crop.sw,crop.sh,0,0,crop.sw,crop.sh);mask={data:context.getImageData(0,0,canvas.width,canvas.height).data,w:canvas.width,h:canvas.height};editorAlphaCache.set(key,mask);}catch{return true;}}let u=(x-dest.x)/dest.w;if(flip)u=1-u;const v=(y-dest.y)/dest.h,px=clamp(Math.floor(u*mask.w),0,mask.w-1),py=clamp(Math.floor(v*mask.h),0,mask.h-1);return mask.data[(py*mask.w+px)*4+3]>24;}
  function groundTile(platform){
    const image=art.ground,h=platform.h+GROUND_ART_TOP_RISE,sw=image.naturalWidth-8,w=h*sw/image.naturalHeight;
    // Overlap mirrored tiles by one unit without stretching their artwork.
    return {w,h,y:platform.y-GROUND_ART_TOP_RISE,step:w-1,crop:{sx:4,sy:0,sw,sh:image.naturalHeight}};
  }
  function editorPlatformOpaque(platform,x,y){
    if(platform.kind==='ground'){
      const image=art.ground;
      if(x<platform.x||x>platform.x+platform.w)return false;
      if(!image?.complete||!image.naturalWidth)return y>=platform.y&&y<=platform.y+platform.h;
      const tile=groundTile(platform),index=Math.floor((x-platform.x)/tile.step);
      return editorImageOpaque(image,tile.crop,{x:platform.x+index*tile.step,y:tile.y,w:tile.w,h:tile.h},x,y,index%2===1);
    }
    const {image,crop,bounds}=platformSprite(platform);
    return editorImageOpaque(image,crop,bounds,x,y);
  }
  function platformSprite(platform){
    let image,crop,lip;
    if(platform.sizeClass==='large'){image=art.platformLarge;crop={sx:25,sy:246,sw:2122,sh:215};lip=34;}
    else if(platform.sizeClass==='medium'){image=art.platformMedium;crop={sx:266,sy:245,sw:1641,sh:296};lip=36;}
    else{image=art.platformShort;crop={sx:464,sy:181,sw:1247,sh:393};lip=62;}
    const scale=platform.w/crop.sw;
    return {image,crop,bounds:{x:platform.x,y:platform.y-3-lip*scale,w:platform.w,h:crop.sh*scale}};
  }
  function editorResourceOpaque(entry,x,y){
    const crop=resourceCrop(entry),image=entry.kind==='decor'?art.decor:art.detail;
    return !!crop&&editorImageOpaque(image,crop,editorResourceBounds(entry),x,y,entry.item.flip<0);
  }
  function editorResourceBase(entry){const item=entry.item,addedBase={flower:34,grass:48,rock:30,vine:76}[item.editorType];return item.editorBaseSize||addedBase||(item.kind==='vine'?[66,108,122,98][item.frame-4]:item.kind==='rock'?[24,40,28,72][item.frame]:[34,52,68,38,92,50,82,92][item.frame])||item.size;}
  function editorResourceScale(entry){return Math.round(entry.item.size/editorResourceBase(entry)*100);}
  function ensureEditorAnchors(){editorItems().forEach(({item})=>{if(item.platformId!==-1)item.platformId=0;});}
  function saveMapEdit(message='地图修改已自动保存'){
    if(state.zone!=='forest')return;ensureEditorAnchors();ensureEditorZOrder();state.mapEdits[state.fieldMapId]={platforms:platforms('forest').map(p=>({...p})),decor:foregroundDecor.map(d=>({...d})),details:foregroundDetails.map(d=>({...d}))};save(false);miniMapDue=true;const status=$('#debugStatus');if(status)status.textContent=`${message} · ${new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}`;
  }
  function setMapEditor(enabled){
    if(practice){notify('练功房请使用目标与装备配置');return;}
    if(enabled&&(!running||!['forest','camp'].includes(state.zone))){notify('当前场景不支持调试编辑');return;}
    if(mapEditor.enabled===enabled)return;if(enabled)collectPendingDrops();if(!enabled)(state.zone==='camp'?saveCampEdit:saveMapEdit)('编辑完成并保存');mapEditor.enabled=enabled;mapEditor.selection=mapEditor.drag=null;mapEditor.nudgeDirty=false;$('#debugEditor').classList.toggle('hidden',!enabled);canvas.classList.toggle('editing-map',enabled);state.auto=false;clearControls();
    if(enabled){syncHud();if(state.zone==='forest')ensureEditorAnchors();enemies=[];attacks=[];effects=[];particles=[];drops=[];respawns=[];updateEditorButtons();$('#debugStatus').textContent=state.zone==='camp'?'点击 NPC 或站立平台并拖动':'点击资产后方向键微调 1 像素 · WASD 移动视野';$('#panel').close();notify(state.zone==='camp'?'营地调试模式已开启':'地图调试模式已开启 · 拖动地面资源');}
    else{const zone=state.zone,x=clamp(player.x,40,zoneWidth-80);enterZone(zone,x,false);notify('场景编辑已保存 · 正式布局已更新');}
  }
  function editorHit(x,y){
    if(state.zone==='camp'){
      for(const npc of [...campNpcs].reverse()){const scale=npc.scale||1;if(Math.abs(x-npc.x)<52*scale&&y>=npc.y-145*scale&&y<=npc.y+12*scale)return{kind:'campNpc',item:npc};}
      const ps=platforms('camp');for(let index=ps.length-1;index>0;index--){const p=ps[index];if(editorPlatformOpaque(p,x,y))return{kind:'campPlatform',index,item:p};}return null;
    }
    for(const entry of editorLayerItems().sort((a,b)=>editorItemZ(b)-editorItemZ(a))){if(entry.kind==='platform'){if(editorPlatformOpaque(entry.item,x,y))return entry;}else if(editorResourceOpaque(entry,x,y))return entry;}return null;
  }
  function editorSelectionScale(selected){if(!selected)return 1;if(['platform','campPlatform'].includes(selected.kind))return selected.item.w/(selected.item.editorBaseW||selected.item.w);if(selected.kind==='campNpc')return selected.item.scale||1;if(['decor','detail'].includes(selected.kind))return editorResourceScale(selected)/100;return 1;}
  function updateEditorButtons(){const selected=mapEditor.selection,resource=state.zone==='forest'&&selected&&['decor','detail'].includes(selected.kind),layered=state.zone==='forest'&&selected&&['decor','detail','platform'].includes(selected.kind),scalable=selected&&['decor','detail','platform','campPlatform','campNpc'].includes(selected.kind)&&!(selected.kind==='platform'&&selected.item.kind==='ground'),scale=editorSelectionScale(selected),maxScale=selected&&['decor','detail'].includes(selected.kind)?3:1.5,peers=layered?editorLayerPeers(selected):[],zIndex=layered?peers.findIndex(entry=>entry.item===selected.item):-1;$('#editorDeleteBtn').disabled=!resource;$('#editorLayerBtn').disabled=!layered;$('#editorLayerBtn').textContent=layered&&selected.item.front?'取消遮挡':'可遮挡';$('#editorLayerBtn').classList.toggle('active',!!layered&&!!selected.item.front);$('#editorZBackBtn').disabled=!layered||zIndex<=0;$('#editorZFrontBtn').disabled=!layered||zIndex<0||zIndex>=peers.length-1;$('#editorScaleDownBtn').disabled=!scalable||scale<=.5;$('#editorScaleUpBtn').disabled=!scalable||scale>=maxScale;$$('[data-editor-add]').forEach(button=>button.disabled=state.zone!=='forest');}
  function changeEditorZ(direction){const selected=mapEditor.selection;if(!selected||!['decor','detail','platform'].includes(selected.kind))return;ensureEditorZOrder();const peers=editorLayerPeers(selected),index=peers.findIndex(entry=>entry.item===selected.item),target=peers[index+direction];if(!target)return;const z=selected.item.z;selected.item.z=target.item.z;target.item.z=z;updateEditorButtons();saveMapEdit(`已在当前重叠组${direction>0?'向前':'向后'}移动一层`);}
  function addEditorResource(type){
    if(!mapEditor.enabled)return;const x=camera+W/2,y=cameraY+H/2,vine=type==='vine',p=platforms('forest')[0],item=vine?{editorType:type,kind:'vine',x:clamp(x,p.x+22,p.x+p.w-22),y:p.y+22,frame:4,size:76,front:false,flip:1,platformId:0}:type==='rock'?{editorType:type,kind:'rock',x:clamp(x,p.x+18,p.x+p.w-18),y:p.y+8,frame:0,size:30,front:false,flip:1,platformId:0}:{editorType:type,x:clamp(x,p.x+18,p.x+p.w-18),y:p.y+8,frame:type==='flower'?0:1,size:type==='flower'?34:48,front:false,flip:1,platformId:0};
    ensureEditorZOrder();item.z=Math.max(-1,...editorLayerItems().map(entry=>entry.item.z))+1;const list=vine||type==='rock'?foregroundDetails:foregroundDecor;list.push(item);mapEditor.selection={kind:vine||type==='rock'?'detail':'decor',index:list.length-1,item};updateEditorButtons();saveMapEdit(`已新增${type==='flower'?'花草':type==='grass'?'草丛':type==='rock'?'石头':'藤蔓'}`);
  }
  function deleteEditorSelection(){const selected=mapEditor.selection;if(!selected||!['decor','detail'].includes(selected.kind))return;(selected.kind==='decor'?foregroundDecor:foregroundDetails).splice(selected.index,1);mapEditor.selection=null;updateEditorButtons();saveMapEdit('已删除选中资源');}
  function scaleEditorSelection(factor){
    const selected=mapEditor.selection;if(!selected)return;
    const delta=factor<1?-.1:.1;
    if(selected.kind==='campNpc'){selected.item.scale=clamp(Math.round(((selected.item.scale||1)+delta)*10)/10,.5,1.5);selected.item.x=clamp(selected.item.x,52*selected.item.scale,BASE_W-52*selected.item.scale);selected.item.y=clamp(selected.item.y,145*selected.item.scale,H-12*selected.item.scale);updateEditorButtons();saveCampEdit(`${selected.item.name}尺寸 ${Math.round(selected.item.scale*100)}%`);return;}
    if(selected.kind==='campPlatform'){
      const p=selected.item,oldX=p.x,oldW=p.w,baseW=p.editorBaseW||oldW,currentScale=oldW/baseW,nextScale=clamp(Math.round((currentScale+delta)*10)/10,.5,1.5),center=oldX+oldW/2,nextW=Math.round(baseW*nextScale),nextX=clamp(center-nextW/2,20,BASE_W-nextW-20),ratio=nextW/oldW;
      p.editorBaseW=baseW;
      p.x=nextX;p.w=nextW;
      campNpcs.filter(npc=>Math.abs(npc.y-p.y)<2&&npc.x>=oldX&&npc.x<=oldX+oldW).forEach(npc=>npc.x=clamp(nextX+(npc.x-oldX)*ratio,nextX+24,nextX+nextW-24));
      updateEditorButtons();saveCampEdit(`平台长度 ${Math.round(nextScale*100)}% · 可调范围 50%–150%`);return;
    }
    if(!['decor','detail'].includes(selected.kind))return;const base=editorResourceBase(selected),nextScale=clamp(Math.round((selected.item.size/base+delta)*10)/10,.5,3);selected.item.editorBaseSize=base;selected.item.size=Math.round(base*nextScale);const bounds=editorResourceBounds(selected),half=bounds.w/2;selected.item.x=clamp(selected.item.x,half,zoneWidth-half);selected.item.y=selected.item.kind==='vine'?clamp(selected.item.y,0,zoneHeight-selected.item.size):clamp(selected.item.y,selected.item.size,zoneHeight);updateEditorButtons();saveMapEdit(`${editorResourceName(selected)}尺寸 ${Math.round(nextScale*100)}%`);
  }
  function drawMapEditor(){
    if(!mapEditor.enabled)return;ctx.save();const selected=mapEditor.selection;if(state.zone==='camp'){ctx.setLineDash([7,5]);platforms('camp').forEach((p,index)=>{if(!index)return;ctx.strokeStyle=selected?.kind==='campPlatform'&&selected.index===index?'#fff1a2':'rgba(255,208,92,.65)';ctx.lineWidth=selected?.kind==='campPlatform'&&selected.index===index?4:2;ctx.strokeRect(p.x,p.y-42,p.w,48);});campNpcs.forEach(npc=>{const active=selected?.kind==='campNpc'&&selected.item===npc,scale=npc.scale||1;ctx.strokeStyle=active?'#76e9ff':'rgba(118,233,255,.62)';ctx.lineWidth=active?4:2;ctx.strokeRect(npc.x-48*scale,npc.y-145*scale,96*scale,152*scale);});ctx.setLineDash([]);ctx.restore();return;}editorItems().forEach(entry=>{const active=selected?.kind===entry.kind&&selected.index===entry.index,b=editorResourceBounds(entry);ctx.fillStyle=active?'#fff2a0':'rgba(255,206,84,.7)';ctx.strokeStyle='#3c2b11';ctx.lineWidth=2;ctx.beginPath();ctx.arc(entry.item.x,b.y+b.h/2,active?7:4,0,Math.PI*2);ctx.fill();ctx.stroke();if(!active)return;const text=`已选中：${editorResourceName(entry)} · ${editorResourceScale(entry)}% · ${entry.item.front?'角色前景':'角色后景'}`;ctx.font='bold 10px sans-serif';const tw=ctx.measureText(text).width,labelX=clamp(b.x,camera+8,camera+W-tw-20),labelY=Math.max(cameraY+70,b.y-34);ctx.fillStyle='rgba(53,43,26,.94)';ctx.strokeStyle='#ffe181';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(labelX,labelY,tw+14,23,5);ctx.fill();ctx.stroke();ctx.fillStyle='#fff2bd';ctx.fillText(text,labelX+7,labelY+15);});ctx.restore();
  }
  function drawGroundEditorOutline(){const selected=mapEditor.selection;if(!mapEditor.enabled||state.zone!=='forest'||selected?.kind!=='platform'||selected.item.kind!=='ground')return;const p=selected.item;ctx.save();ctx.setLineDash([8,5]);ctx.strokeStyle='#fff1a2';ctx.lineWidth=4;ctx.strokeRect(p.x,p.y-4,p.w,p.h+4);ctx.setLineDash([]);ctx.restore();}

  function platforms(zone=state.zone){ return zonePlatforms[zone]||zonePlatforms.forest; }
  const actorFloorY=(platform,laneOffset=0)=>platform.y+((state.zone==='forest'||state.zone==='boss')&&platform.kind==='ground'?GROUND_WALK_OFFSET+clamp(laneOffset,GROUND_LANE_MIN,GROUND_LANE_MAX):0);
  function basePlatformAt(zone,x){
    const hits=platforms(zone).filter(p=>x>=p.x&&x<=p.x+p.w).sort((a,b)=>b.y-a.y);
    return hits[0]||platforms(zone)[0];
  }
  function platformAt(zone,x,y){
    return platforms(zone).find(p=>x>=p.x&&x<=p.x+p.w&&Math.abs(p.y-y)<3)||basePlatformAt(zone,x);
  }
  function setClickMoveTarget(point){
    const worldLimit=state.zone==='camp'?900:zoneWidth-player.w-15;
    const x=fieldX(point.x,20+player.w/2,worldLimit+player.w/2);
    const laneOffset=state.zone==='camp'?null:clamp(point.y-actorFloorY(platforms()[0]),GROUND_LANE_MIN,GROUND_LANE_MAX);
    state.auto=false;player.autoTarget=null;player.autoTargetTime=0;player.autoFailed.clear();
    player.autoMoveDir=player.autoPendingDir=0;player.autoPendingTime=player.autoTurnCd=0;
    clickMoveTarget={zone:state.zone,x,laneOffset};syncHud();
  }

  const maps = {
    camp:{name:'无昼前哨',minLevel:1,maxLevel:10,sky:'#6f7d70',far:'#4c6256',ground:'#253129'},
    forest:{name:state.liberated?'复苏的菌光根窟':'菌光根窟',minLevel:1,maxLevel:30,sky:state.liberated?'#728f7a':'#637a70',far:state.liberated?'#476653':'#465a52',ground:'#252f28'},
    boss:{name:'失序菌脉母巢',minLevel:25,maxLevel:40,sky:'#725c62',far:'#4f3d42',ground:'#292326'}
  };
  const CAMP_CENTER_X=BASE_W/2,CAMP_CENTER_Y=GROUND;
  const campNpcs=[{id:'guide',x:120,y:402,scale:1,name:'向导 · 莉亚',panel:'missions',color:'#6d9c78'},{id:'merchant',x:235,y:320,scale:1,name:'补给官 · 诺拉',panel:'shop',color:'#c89a43'},{id:'smith',x:640,y:290,scale:1,name:'锻造师 · 布隆',panel:'forge',color:'#b86443'},{id:'hunter',x:345,y:390,scale:1,name:'猎魔人 · 维克',panel:'hunter',color:'#a44747'},{id:'warehouse',x:800,y:350,scale:1,name:'仓管员 · 罗德',panel:'warehouse',color:'#9f8255'}];
  function applyCampEdit(){
    if(state.campEdit){const edit=state.campEdit;if(Array.isArray(edit.platforms)&&edit.platforms.length===zonePlatforms.camp.length-1)edit.platforms.forEach((saved,index)=>Object.assign(zonePlatforms.camp[index+1],saved));if(edit.npcs)campNpcs.forEach(npc=>{const saved=edit.npcs[npc.id];if(saved){npc.x=Number(saved.x)||npc.x;npc.y=Number(saved.y)||npc.y;npc.scale=clamp(Number(saved.scale)||1,.5,1.5);}});}
  }
  function saveCampEdit(message='营地修改已自动保存'){if(state.zone!=='camp')return;state.campEdit={platforms:zonePlatforms.camp.slice(1).map(({x,y,w,editorBaseW})=>({x,y,w,editorBaseW})),npcs:Object.fromEntries(campNpcs.map(npc=>[npc.id,{x:npc.x,y:npc.y,scale:npc.scale||1}]))};save(false);miniMapDue=true;const status=$('#debugStatus');if(status)status.textContent=`${message} · ${new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}`;}
  const campNpcIdleAnimations={
    guide:{duration:9,sequence:[0,0,1,2,3,4,4,4,4,4,5,5,5,5,5,6,7,0]},
    merchant:{duration:3.2,sequence:[0,0,1,2,3,4,5,6,7,7]},
    smith:{duration:4.32,sequence:[0,1,2,3,4,5,6,6,6,7,7,7]},
    hunter:{duration:3.4,sequence:[0,0,1,2,3,4,5,6,7,7]},
    warehouse:{duration:5.2,sequence:[0,1,2,3,4,5,6,6,6,6,6,7,7]}
  };
  const nearbyNpc=()=>state.zone==='camp'?campNpcs.find(npc=>Math.abs(player.x+player.w/2-npc.x)<58*(npc.scale||1)&&Math.abs(player.y+player.h-npc.y)<90*(npc.scale||1)):null;
  const weaponData = {
    sword:{name:'雾钢长剑',range:82,preferred:62,min:42,color:'#d8c999'},
    staff:{name:'孢光法杖',range:210,preferred:165,min:112,color:'#68b7aa'},
    bow:{name:'风痕弓',range:290,preferred:235,min:158,color:'#d39a47'}
  };
  const weaponSkills={sword:['裂空斩','剑潮','旋刃','踏月','天穹断界'],staff:['火球术','连锁落雷','扩散天雷','星陨','星界坠灭'],bow:['三连击','分裂箭','箭雨','箭影分身','箭神一击']};
  const growth=(shape,first,second,rain=false)=>({
    steps:[rain?'每段 12 支，伤害 +20%':'伤害 +20%',shape,rain?'范围 +20%，冷却 −15%':'冷却时间 −15%'],
    evolutions:[first,second]
  });
  const skillGrowth={
    sword:[
      growth('斩击距离 +40%',['裂空冲斩','向前突进并追加一次 65% 斩击'],['裂空震荡','环形震退敌人，伤害 +45%，削韧翻倍']),
      growth('连续斩出三道剑气',['潮汐回流','追加反向穿行的剑气'],['惊涛','剑气增宽 60%，眩晕 1 秒']),
      growth('旋刃追加第二段斩击',['持续剑舞','扩大 25%，连续三段'],['吸附旋刃','向中心牵引并眩晕 1 秒']),
      growth('踏月时无敌 0.25 秒',['月影突袭','突进后追加 70% 残影'],['落月破阵','伤害 +50%，额外削韧 80%'])
    ],
    staff:[
      growth('三枚火球齐发，伤害提高 15%',['双生之印','印记追加一次 70% 威力的爆发'],['熔核震爆','震慑 1.6 秒，伤害 +30%']),
      growth('追雷再击，追加 60% 伤害',['双重闪击','追加一道 70% 威力连锁落雷'],['轰雷囚笼','麻痹时间增加 1.6 秒，削韧翻倍']),
      growth('扩散天雷范围 +25%',['雷域共振','追加一道 75% 威力扩散天雷'],['雷鸣震荡','麻痹 2 秒并恢复 10 点魔力']),
      growth('坠落前摇缩短至 0.4 秒',['连续坠星','追加两颗 55% 伤害陨星'],['巨型陨星','扩大 30%，伤害 +60%'])
    ],
    bow:[
      growth('第三箭伤害提高 45%',['震弦','第三箭眩晕 0.8 秒，削韧翻倍'],['绝响','第三箭伤害再提高 60%']),
      growth('扩大扇面',['连环分裂','每支命中的小箭再向后分裂 2 支，造成小箭 65% 伤害'],['爆裂箭簇','额外分裂 3 支，小箭伤害提高 35%']),
      growth('追加一段伤害，最多三段',['暴风箭雨','连续落下 45 支箭，减速更久'],['狩猎箭雨','落区收窄，对强敌伤害 +60%，削韧翻倍'],true),
      growth('强化影弦',['如影随形','分身存在时间再延长 3 秒'],['蚀心','分身伤害提高 35%，对半血以下目标再增伤 30%'])
    ]
  };
  const synergyText={
    bow:['分裂箭命中风印目标增伤 35%','箭雨引爆风印，手动刷新闪避','分身复制三连击，包括蓄力重箭','分裂箭命中缩短箭雨冷却','影箭命中后也能分裂','分身同步射出暗影箭雨'],
    sword:['剑潮引爆剑痕','旋刃追击剑痕','踏月命中缩短裂空冷却','旋刃命中追加剑气','踏月强化下次剑潮','踏月强化下次旋刃'],
    staff:['落雷命中灼印目标，额外麻痹 1 秒','火球命中缩短扩散天雷冷却','灼印与灼热互相引爆','连锁落雷强化下次扩散天雷','星陨引爆雷缚','雷痕与灼热互相引爆']
  };
  function skillSynergy(a,b){
    const pairs=['01','02','03','12','13','23'];
    return synergyText[state.weapon][pairs.indexOf(''+Math.min(a,b)+Math.max(a,b))]||'';
  }
  const jobNames={sword:'剑圣',staff:'星咏者',bow:'风行者'};
  const buffData={sword:{name:'战意沸腾',icon:'♨'},staff:{name:'星泉祝福',icon:'✣'},bow:{name:'精准',icon:'✧'}};
  const talentBranch=(branch,color,defs)=>defs.map(([id,tier,max,icon,name,desc,requires])=>({id,branch,tier,max,icon,name,desc,color,requires}));
  const weaponTalentData={
    sword:[
      ...talentBranch('共同根基','#c7a75c',[
        ['foundation',0,5,'◆','武艺根基','所有攻击伤害 +2%/点'],['vitality',1,5,'♥','强健体魄','受到的伤害降低 2%/点',[['foundation',3]]],['resource',1,5,'◉','内息循环','攻击技能消耗降低 3%/点',[['foundation',3]]],['mobility',2,5,'➤','轻身步法','移动速度 +3%/点',[['vitality',3]]],['discipline',2,5,'∞','凝神','普通技能冷却缩短 2%/点',[['resource',3]]],['awakening',3,1,'✦','剑心初醒','攻击 +5%，解锁三条剑道主枝',[['mobility',3],['discipline',3]]]]),
      ...talentBranch('血刃狂战','#a94d3f',[
        ['damage',0,5,'⚔','血刃磨砺','长剑伤害 +5%/点',[['awakening',1]]],['frenzy',1,5,'♨','狂热','按已损生命比例增伤至 +4%/点，普攻间隔至 −5%/点',[['damage',3]]],['bleed',1,5,'〆','裂伤','每击叠 1 层，每层后续增伤 2.5%，上限 2 层/点',[['damage',3]]],['bloodRush',2,5,'➤','浴血追击','击杀缩短闪避 0.12 秒/点、普通技能 0.08 秒/点',[['frenzy',3]]],['lifesteal',2,5,'♥','噬血','命中裂伤敌人回复伤害的 0.6%/点',[['bleed',3]]],['execution',3,1,'✖','猩红处决','目标生命 ≤30% 时增伤 45%',[['bloodRush',3],['lifesteal',3]]]]),
      ...talentBranch('震岳控制','#477d91',[
        ['control',0,5,'⟲','震岳劲','击退 +12%/点，眩晕 +0.06 秒/点',[['awakening',1]]],['impact',1,5,'◇','强震','对减速或眩晕敌人增伤 5%/点',[['control',3]]],['breaker',1,5,'⬟','破势','对精英的硬直伤害 +12%/点',[['control',3]]],['guard',2,5,'▣','稳山','击中受控敌人防御 +4，持续 1 秒再加 0.35 秒/点',[['impact',3]]],['prison',2,5,'▦','剑狱积蓄','每（25−阶数×2）连击使下次技能触发剑狱，眩晕 2 秒',[['breaker',3]]],['immovable',3,1,'♜','不动如山','剑狱追加 140% 伤害的震荡领域',[['guard',3],['prison',3]]]]),
      ...talentBranch('剑气远程','#4c8b88',[
        ['wave',0,5,'≈','剑气入门','剑气伤害和速度 +5%/点，宽度 +8%/点，普攻射程 +18/点',[['awakening',1]]],['resonance',1,5,'◈','剑鸣共振','每（25−阶数×2）连击使下次技能追加 12%/点 回响，剑潮冷却 −2%/点',[['wave',3]]],['piercingQi',1,5,'➶','贯气','每组剑气多穿透 1 个目标/点',[['wave',3]]],['moonStep',2,5,'☾','踏月追风','闪避冷却 −6%/点，踏月冷却 −3%/点',[['resonance',3]]],['bladeStorm',2,5,'✺','旋刃风暴','旋刃范围 +8%/点，持续时间 +6%/点',[['piercingQi',3]]],['swordDomain',3,1,'✹','万剑领域','普通技能后向最近敌人追加一道剑气',[['moonStep',3],['bladeStorm',3]]]]),
      {id:'counter',branch:'剑道融汇',tier:4,max:5,gate:25,requires:[['damage',1],['control',1],['wave',1]],icon:'↶',name:'闪身反击',desc:'闪避后下一击增伤 12%/点',color:'#9b7654'},
      {id:'battleFlow',branch:'剑道融汇',tier:5,max:5,gate:45,requires:[['counter',3]],icon:'∞',name:'攻防流转',desc:'斩击、旋刃或踏月、剑气三类交替时增伤 3%/点',color:'#b08a57'},
      {id:'domination',branch:'剑道融汇',tier:6,max:1,gate:70,requires:[['battleFlow',5]],icon:'♛',name:'剑道宗师',desc:'击破精英硬直恢复 12% 生命并重置闪避',color:'#d4aa61'}],
    staff:[
      ...talentBranch('共同根基','#9aa985',[
        ['foundation',0,5,'◆','灵能根基','所有法术伤害 +2%/点'],['vitality',1,5,'♥','魔力护体','受到的伤害降低 2%/点',[['foundation',3]]],['resource',1,5,'◉','法力循环','攻击技能消耗降低 3%/点',[['foundation',3]]],['mobility',2,5,'➤','浮光步','移动速度 +3%/点',[['vitality',3]]],['discipline',2,5,'∞','咏唱专注','普通技能冷却缩短 2%/点',[['resource',3]]],['awakening',3,1,'✦','灵核初醒','攻击 +5%，解锁三条法术主枝',[['mobility',3],['discipline',3]]]]),
      ...talentBranch('寒霜控制','#4d91ba',[
        ['ice',0,5,'❄','寒霜亲和','减速 +0.25 秒/点，冻结 +0.06 秒/点',[['awakening',1]]],['frostSpread',1,5,'✣','霜痕扩散','对减速目标增伤 5%/点',[['ice',3]]],['iceLance',1,5,'➶','冰棱穿透','每组法术多命中 1 个目标/点',[['ice',3]]],['frostArmor',2,5,'◇','寒冰护体','冻结命中时防御 +4，持续 1 秒再加 0.4 秒/点',[['frostSpread',3]]],['frostNova',2,5,'⊛','冰环','非全屏控制法术范围 +4%/点',[['iceLance',3]]],['absoluteZero',3,1,'✺','绝对零度','每 15 连击使下次技能冻结目标 1.8 秒',[['frostArmor',3],['frostNova',3]]]]),
      ...talentBranch('森灵召生','#4f8f62',[
        ['wood',0,5,'♧','森灵亲和','法术增伤 4%/点，施法恢复 1% 生命和 2 魔力/点',[['awakening',1]]],['regrowth',1,5,'♥','复苏','森灵亲和回复量 +20%/点',[['wood',3]]],['overgrowth',1,5,'⌘','蔓生','非全屏法术范围 +6%/点',[['wood',3]]],['seedDrain',2,5,'◉','汲取种子','击杀恢复 0.6% 生命和 1 魔力/点',[['regrowth',3]]],['vinePrison',2,5,'♒','藤牢','法术附加 0.04 秒/点 缠绕',[['overgrowth',3]]],['worldTree',3,1,'♜','世界树庇护','施法防御 +4 持续 4 秒。法术溢出治疗转 8 秒护盾，上限生命 20%',[['seedDrain',3],['vinePrison',3]]]]),
      ...talentBranch('星辉爆发','#aa744c',[
        ['star',0,5,'✦','星辉共鸣','扩散天雷、星陨与星界坠灭增伤 5%/点',[['awakening',1]]],['orbit',1,5,'⊙','星轨','星系法术多命中 1 人/点，非全屏范围 +4%/点',[['star',3]]],['gravity',1,5,'◒','引力','星陨向落点牵引，最大速度 +36/点',[['star',3]]],['comet',2,5,'☄','彗星连坠','星陨冷却 −3%/点，10%/点 概率追加 45% 伤害星陨',[['orbit',3]]],['starEcho',2,5,'✧','星海回声','每（25−阶数×2）连击使下次扩散天雷或星陨追加 10%/点 伤害回响',[['gravity',3]]],['astralFall',3,1,'✺','诸星陨落','星陨和星界坠灭追加 3 轮轰炸，每轮伤害 60%',[['comet',3],['starEcho',3]]]]),
      {id:'seasons',branch:'元素融汇',tier:4,max:5,gate:25,requires:[['ice',1],['wood',1],['star',1]],icon:'☯',name:'三相轮转',desc:'每 5 连击轮转，依次强化森灵回复 15%/点、伤害 6%/点、减速 0.2 秒/点',color:'#728f7d'},
      {id:'cycleMaster',branch:'元素融汇',tier:5,max:5,gate:45,requires:[['seasons',3]],icon:'∞',name:'元素循环','desc':'每次施法缩短普通技能冷却 0.05 秒/点',color:'#8ca07a'},
      {id:'frozenBloom',branch:'元素融汇',tier:6,max:1,gate:70,requires:[['cycleMaster',5]],icon:'❈',name:'霜木星华',desc:'对同时减速和眩晕的目标增伤 35%',color:'#a4bd85'}],
    bow:[
      ...talentBranch('共同根基','#b69d58',[
        ['foundation',0,5,'◆','猎术根基','所有箭术伤害 +2%/点'],['vitality',1,5,'♥','猎人韧性','受到的伤害降低 2%/点',[['foundation',3]]],['resource',1,5,'◉','呼吸循环','攻击技能消耗降低 3%/点',[['foundation',3]]],['mobility',2,5,'➤','游猎步法','移动速度 +3%/点',[['vitality',3]]],['discipline',2,5,'∞','专注装填','普通技能冷却缩短 2%/点',[['resource',3]]],['awakening',3,1,'✦','猎心初醒','攻击 +5%，解锁三条箭术主枝',[['mobility',3],['discipline',3]]]]),
      ...talentBranch('迅捷 · 连射','#b58b3c',[
        ['speed',0,5,'➶','疾射','普攻攻速 +6%/点，箭速 +5%/点',[['awakening',1]]],['multishot',1,5,'≋','快弓','普通箭伤害提高 8%/点',[['speed',3]]],['tailwind',1,5,'⌁','顺风','技能重置普攻并缩短闪避冷却 0.15 秒/点',[['speed',3]]],['rapidStep',2,5,'↶','迅步','射击移速 +4%/点，闪避冷却 −6%/点',[['multishot',3]]],['windQuiver',2,5,'♨','风之箭袋','每连击增加普攻攻速 2%/点，叠至 5 层后循环',[['tailwind',3]]],['barrage',3,1,'☄','无尽箭幕','每 15 连击追加 3 支 60% 伤害的追击箭',[['rapidStep',3],['windQuiver',3]]]]),
      ...talentBranch('精准 · 暴击','#a95f46',[
        ['crit',0,5,'✦','鹰眼','技能暴击率 +3%/点，技能暴击伤害 +10%/点',[['awakening',1]]],['weakpoint',1,5,'◎','弱点追猎','目标生命 ≤50% 时技能增伤 5%/点',[['crit',3]]],['puncture',1,5,'➤','破甲箭','暴击对精英的硬直伤害 +35%/点',[['crit',3]]],['steadyAim',2,5,'⊕','稳固瞄准','水平距离超过 210 时技能增伤 4%/点',[['weakpoint',3]]],['armorPierce',2,5,'◇','穿甲','暴击无视目标减伤的 4%/点',[['puncture',3]]],['headshot',3,1,'✹','致命狙击','目标生命 ≥80% 时暴击增伤 60%',[['steadyAim',3],['armorPierce',3]]]]),
      ...talentBranch('精准 · 控场','#627f67',[
        ['trap',0,5,'⌘','控场箭术','箭雨宽度 +8%/点，高度 +5%/点，减速 +0.2 秒/点',[['awakening',1]]],['barbed',1,5,'〆','倒钩箭','命中减速 +0.08 秒/点',[['trap',3]]],['storm',1,5,'☂','暴雨箭阵','箭雨总伤害 +6%/点，普通箭雨分 3 段，持续 +0.08 秒/点',[['trap',3]]],['retreatShot',2,5,'↶','影猎','箭影分身伤害 +6%/点，分身暴击率 +3%/点',[['barbed',3]]],['snare',2,5,'▦','束缚箭','同目标间隔 1.5 秒内连中 3 次，禁锢 0.4 秒再加 0.12 秒/点',[['storm',3]]],['skyNet',3,1,'✧','天罗箭域','每 30 连击展开大范围箭域，禁锢 0.8 秒、减速 3 秒',[['retreatShot',3],['snare',3]]]]),
      {id:'rhythm',branch:'双流融汇',tier:4,max:5,gate:25,requires:[['speed',1],['crit',1],['trap',1]],icon:'∞',name:'狩猎节奏',desc:'普攻与技能交替时增伤 8%/点',color:'#a38350'},
      {id:'mobileHunter',branch:'双流融汇',tier:5,max:5,gate:45,requires:[['rhythm',3]],icon:'➤',name:'游猎者',desc:'普通技能冷却缩短，移动每秒 0.03 秒/点，闪避或暴击 0.08 秒/点',color:'#b39358'},
      {id:'endless',branch:'双流融汇',tier:6,max:1,gate:70,requires:[['mobileHunter',5]],icon:'♛',name:'永续猎杀',desc:'暴击额外缩短普通技能冷却 0.4 秒',color:'#d1a85d'}]
  };
  const talentRank=(id,weapon=state.weapon)=>state.talents[weapon]?.[id]||0;
  const talentSpent=(weapon=state.weapon)=>Object.values(state.talents[weapon]||{}).reduce((sum,n)=>sum+n,0);
  const talentNode=id=>weaponTalentData[state.weapon].find(node=>node.id===id);
  const talentAvailable=node=>(node.gate||0)<=talentSpent()&&(node.requires||[]).every(([id,rank])=>talentRank(id)>=rank);
  const routeData={sword:[['melee','高伤近战','攻击 +8，近战斩击强化'],['control','控制远程','普攻转为减速剑气']],staff:[['burst','高爆发','法术攻击 +8'],['support','控制回复','技能附加控制，祝福回复强化']],bow:[['burst','精准','攻击 +8，技能暴击率 +10%'],['speed','迅捷','普通攻击速度 +25%']]};
  const skillCosts=[12,20,28,36,0],skillCooldowns=[3,5,7,9,0];
  const skillCooldown=i=>{let factor=1;if(i<4)factor-=.02*talentRank('discipline');if(i===3)factor-=.03*talentRank('moonStep');if(state.weapon==='staff'&&i===3)factor-=.03*talentRank('comet');if(state.weapon==='sword'&&i===1)factor-=.02*talentRank('resonance');return skillCooldowns[i]*Math.max(.45,factor)*(i<4&&hasBranch(runSkill(i),4,0)?.85:1);};
  const xpNeeded=(level)=>Math.round(level<100?500*Math.pow(1.045,level-1):500*Math.pow(1.045,98)*2*Math.pow(1.07,level-100));
  const mapXpMultiplier=()=>{if(state.zone==='camp')return 1;const over=state.level-(maps[state.zone]?.maxLevel||state.level);return (over>20?.05:over>=10?.5:over>=5?.8:1)*(state.zone==='forest'&&!inEndless()&&recoveryPercent()===100?1.1:1);};
  const potionData={hp:{color:'#ff6682',glyph:'♥',name:'生命药水'},mp:{color:'#5aa9ff',glyph:'◆',name:'魔力药水'},attack:{color:'#ff9b52',glyph:'⚔',name:'猛攻药水'},defense:{color:'#65dfae',glyph:'⬟',name:'守护药水'},exp:{color:'#d681ff',glyph:'✦',name:'经验药水'},xp:{color:'#ffe36e',glyph:'×2',name:'双倍经验药水'}};
  const quickItemData={potion:{glyph:'✚',name:'生命药剂',desc:'恢复 35% 生命'}};
  const quickItemCount=id=>quickItemData[id]?Math.max(0,Number(state.inventory[id])||0):0;
  const gearQualities={common:{name:'普通',color:'#a9beb5',mult:1,value:22,salvage:1},uncommon:{name:'精良',color:'#67dc91',mult:1.35,value:45,salvage:2},rare:{name:'稀有',color:'#66a9ff',mult:1.8,value:90,salvage:4},epic:{name:'史诗',color:'#d787ff',mult:2.5,value:180,salvage:7},legendary:{name:'传说',color:'#e7ad4f',mult:3.35,value:360,salvage:12}};
  const equipmentSets=[
    {id:'trail',level:1,name:'初行者',atlas:'gear-set-01-ink-v1.fine.webp',iconAtlas:'gear-icons-01-scene-v2.webp',power:1,theme:'荒土与旧铁'},
    {id:'spore',level:40,name:'荧孢巡游',atlas:'gear-set-40-ink-v1.fine.webp',iconAtlas:'gear-icons-40-scene-v2.webp',power:2,theme:'菌光与孢子'},
    {id:'crystal',level:80,name:'晶脉勘探',atlas:'gear-set-80-ink-v1.fine.webp',iconAtlas:'gear-icons-80-scene-v2.webp',power:3,theme:'晶矿与冷玉'},
    {id:'root',level:120,name:'古根守望',atlas:'gear-set-120-ink-v1.fine.webp',iconAtlas:'gear-icons-120-scene-v2.webp',power:4,theme:'古木与藤根'},
    {id:'rift',level:160,name:'赤隙征伐',atlas:'gear-set-160-ink-v1.fine.webp',iconAtlas:'gear-icons-160-scene-v2.webp',power:5,theme:'赤隙与黑铁'},
    {id:'star',level:210,name:'星渊逐光',atlas:'gear-set-210-ink-v1.fine.webp',iconAtlas:'gear-icons-210-scene-v2.webp',power:6,theme:'星辉与古金'},
    {id:'core',level:255,name:'地心王权',atlas:'gear-set-255-ink-v1.fine.webp',iconAtlas:'gear-icons-255-scene-v2.webp',power:8,theme:'地心核心与王权金'}
  ];
  const forge=window.DaylessForge(fieldMaps,equipmentSets,MAX_LEVEL);
  const gearSlots={weapon:{name:'主武器',icon:'⚔'},offhand:{name:'副武器',icon:'◈'},helmet:{name:'头盔',icon:'◒'},charm:{name:'护符',icon:'✦'},armor:{name:'衣服',icon:'⬟'},boots:{name:'鞋子',icon:'⌁'}};
  const weaponGearNames={sword:'长剑',staff:'法杖',bow:'长弓'};
  const gearSlotOrder=['weapon','offhand','helmet','charm','armor','boots'];
  const gearQualityOrder=['common','uncommon','rare','epic','legendary'];
  const setForLevel=level=>[...equipmentSets].reverse().find(set=>level>=set.level)||equipmentSets[0];
  const gearArtIndex=(slot,weapon=state.weapon)=>slot==='weapon'?{sword:0,staff:1,bow:2}[weapon]:{offhand:3,helmet:4,charm:5,armor:6,boots:7}[slot];
  const gearSheets=new Map();
  function gearSheet(id){
    if(!gearSheets.has(id))gearSheets.set(id,loadArt('assets/'+equipmentSets.find(set=>set.id===id).atlas));
    return gearSheets.get(id);
  }
  function gearIconSheet(id){
    const key='icon:'+id;
    if(!gearSheets.has(key))gearSheets.set(key,loadArt('assets/'+equipmentSets.find(set=>set.id===id).iconAtlas));
    return gearSheets.get(key);
  }
  gearSheet(setForLevel(state.level).id);
  const gearArtStyle=(setId,slot,weapon=state.weapon)=>{const set=equipmentSets.find(item=>item.id===setId);if(!set)return'';const index=gearArtIndex(slot,weapon),x=index%4/3*100,y=Math.floor(index/4)*100;return `--gear-atlas:url('assets/${set.iconAtlas}');--gear-x:${x}%;--gear-y:${y}%`};
  const gearArtHtml=(gear,extra='')=>gear?.setId?`<span class="gear-art ${extra}" style="${gearArtStyle(gear.setId,gear.slot,gear.weapon)}"></span>`:`<span class="gear-art-fallback ${extra}">${gear?.icon||gearSlots[gear?.slot]?.icon||'◇'}</span>`;
  function qualityUpgradeCost(gear){const step=gearQualityOrder.indexOf(gear.quality)+1,set=equipmentSets.find(item=>item.id===gear.setId),factor=Math.max(1,step+(set?.power||1)-1),profession=gear.profession||state.weapon;return profession==='sword'?{iron:factor*5,spore:0,core:Math.max(0,step-2)}:profession==='staff'?{iron:0,spore:factor*4,core:Math.max(0,step-1)}:{iron:factor*3,spore:factor*2,core:Math.max(0,step-2)};}
  const canAffordGearUpgrade=cost=>state.iron>=cost.iron&&state.spore>=cost.spore&&state.core>=cost.core;
  const skillNames=()=>weaponSkills[state.weapon];
  const hasJob=()=>state.jobs[state.weapon];
  const jobSkillUpgraded=()=>state.jobUpgrades[state.weapon];
  // Only the build travels with the player. Actors and transient combat effects belong to the scene.
  const runSlots=()=>state.run?.slots||[];
  const runSkill=id=>runSlots().find(s=>s.id===id)||null;
  const runBoost=key=>state.run?.[key]||0;
  const runSkillName=s=>s.evo?skillGrowth[state.weapon][s.id].evolutions[s.evo-1][0]:skillNames()[s.id];
  const draftOpen=()=>!!$('#draft').open;
  const skillBrief={
    sword:['正面斩击，留下剑痕','剑气贯穿，引爆剑痕','近身旋斩，横扫周围','突进斩击，穿过敌群'],
    bow:['速射两箭，短蓄力后射出第三箭，轻微击退并留下风印','蓄力命中后分裂 3 支小箭，追击目标身后的敌人','蓄力斜射上空，向前方降下 9 支箭，减速并引爆风印','召唤随行剪影 6 秒，同步动作、普攻及全部技能，造成 40% 伤害'],
    staff:['火球命中首个敌人时爆裂并留下灼印','电弧连接前方三个落点，依次引下雷击','主雷落下后，冲击波与两圈金雷向外扩散，留下雷痕','陨星坠落，引爆灼印或雷痕']
  };
  const runPlan=()=>state.draftPlans?.[state.weapon]||{order:[],evo:1,swap:false,refresh:false};
  const draftRolls=()=>2+Number(state.proficiency>=4)+Number(campLevel('lab')>=2);
  const draftDuration=3.5;
  let draftStep=null,recommendation=null,draftLeft=0,draftStamp=0;
  // A second tap or a late touch can land on the map as the card dialog disappears.
  let closedAutoDraft=null;
  function isDraftFollowup(event){
    if(!state.auto||!closedAutoDraft||performance.now()>=closedAutoDraft.until)return false;
    const {left,top,width,height}=closedAutoDraft.rect;
    return event.clientX>=left&&event.clientX<=left+width&&event.clientY>=top&&event.clientY<=top+height;
  }
  const inEndless=()=>state.zone==='forest'&&state.run?.endless;
  const yieldKills=60;
  const yieldCard=c=>c.kind==='boost'&&(c.key==='xp'||c.key==='loot');
  const preferredYield=cards=>cards.filter(yieldCard).sort((a,b)=>b.mult-a.mult)[0];
  const yieldLeft=key=>Math.max(0,(runBoost(key).until||0)-state.run.kills);
  function endlessMultiplier(key){
    if(!inEndless())return 1;
    const bonus=runBoost(key);
    // onCardKill counts the current enemy before its XP and loot are awarded.
    if(key==='xp'||key==='loot')return bonus.until>=state.run.kills?bonus.mult:1;
    return 1+bonus*.1;
  }
  // Keep player, camera and projectiles continuous. Only distant scenery and mobs change laps.
  const fieldX=(x,min,max)=>inEndless()?x:clamp(x,min,max);
  const lapShift=(x,center)=>Math.round((center-x)/zoneWidth)*zoneWidth;
  const sceneryX=x=>inEndless()?x+lapShift(x,camera+W/2):x;
  // Four active skills, the combo and dodge passives, then the finisher.
  // Each path stores three choices, the Lv.5 unlock and a separate evolution choice.
  const skillPath=id=>state.skillPaths?.[id]||[];
  const skillSpent=()=>Object.values(state.skillPaths||{}).reduce((n,path)=>n+path.length,0);
  const skillPoints=()=>(practice?35:Math.min(35,state.level))-skillSpent();
  const trained=(id,tier,option)=>skillPath(id)[tier-2]===option;
  const evolved=(id,option)=>skillPath(id)[4]===option;
  const skillPair=()=>state.skillPair||[...new Set([...runPlan().order,0,2])].slice(0,2);
  function explorationSkills(){
    const ids=practice&&!practice.travel?[0,1,2,3]:skillPair();
    return ids.map(id=>{
      const path=skillPath(id);
      return {id,level:Math.min(5,path.length+1),evo:(path[4]??-1)+1,branches:path.slice(0,3)};
    });
  }
  // Old cards used the first option at every tier. Bonus branches do not consume a slot.
  const hasBranch=(slot,tier,option)=>!!slot&&(
    slot.level>=tier&&(slot.branches?.[tier-2]??0)===option||slot.extras?.includes((tier-2)*3+option));
  const cardBuild=run=>!!run&&run.zone==='forest'&&!!run.endless;
  function refreshLoadout(){
    for(const run of [state.run,state.continuation]){
      if(!run||cardBuild(run))continue;
      run.slots=explorationSkills();
    }
    syncHud();
  }
  const skillNode=(icon,name,description)=>({icon:[icon%7,Math.floor(icon/7)],name,description});
  const classSkillIcon=(weapon,id,stage=0)=>Number.isInteger(id)&&(weapon==='staff'&&(id<3||id===6)||weapon==='bow')?window.DaylessBranchIcons.icon(weapon,id,-1,stage,'',''):null;
  function skillEmblem(weapon,id,slot){
    const stage=!slot?0:id===0?Math.min(3,slot.level-1):id===1?(hasBranch(slot,3,0)?2:Number(slot.level>=2)):0;
    const icon=classSkillIcon(weapon,id,stage);
    return icon?`<i style="background-image:url('${icon}');background-size:contain;background-position:center"></i>`:'<i></i>';
  }
  function skillBranchEffects(slot){
    const result={};
    if(!slot)return result;
    window.DaylessSkillBranches[state.weapon][slot.id].forEach((row,tier)=>row.forEach((branch,option)=>{
      if(hasBranch(slot,tier+2,option))for(const [key,value] of Object.entries(branch[3]))result[key]=(result[key]||0)+value;
    }));
    return result;
  }
  function activeBranches(id){
    const g=skillGrowth[state.weapon][id],node=skillNode;
    return [
      ...window.DaylessSkillBranches[state.weapon][id].map(row=>row.map(([icon,name,description])=>node(icon,name,description))),
      g.evolutions.map(([name,desc],j)=>node([5,4][j],name,desc))
    ].map((row,tier)=>row.map((branch,option)=>({...branch,icon:window.DaylessBranchIcons.icon(state.weapon,id,tier,option,branch.description,branch.name)})));
  }
  function skillTree(){
    const w=state.weapon,row={sword:0,staff:7,bow:14}[w],node=skillNode;
    const add=(icon,name,description,levels,id)=>{
      const path=skillPath(id),base=node(icon,name,description);
      base.icon=classSkillIcon(w,id)??base.icon;
      const branches=levels.map((row,tier)=>row.map((branch,option)=>({...branch,icon:window.DaylessBranchIcons.icon(w,id,tier,option,branch.description,branch.name)})));
      return {...base,trigger:w==='bow'?(id===4?'常驻 · 连击强化':id===5?'常驻 · 闪避强化':null):null,level:Math.min(5,path.length+1),chosen:[0,...path.slice(0,3),...path.slice(4)],levels:[[base],...branches]};
    };
    const active=skillBrief[w].map((brief,id)=>add(row+id+2,skillNames()[id],
      brief+' · '+skillCosts[id]+' MP · 基础冷却 '+skillCooldowns[id]+' 秒',activeBranches(id),id));
    const effect={sword:'攻击、攻速、吸血与削韧提升',bow:'技能暴击率再 +15%，暴击伤害再 +30%',staff:'回蓝、减少消耗并扩大范围'}[w];
    const counter={sword:'反斩',staff:'残影爆裂'}[w];
    const ultimate=hasJob()?skillNames()[4]:comboFinisher[w];
    return [...active,
      add(row+1,buffData[w].name,(w==='bow'?'技能暴击率 +10%，暴伤 +25%。':'')+'首次 '+passiveStart()+' 连及每 50 连，'+effect+'。',[
        [node(0,'鼓舞','增益期间伤害提高 10%'),node(1,'长燃','持续时间延长 2 秒'),node(23,'热身','首次触发降至 6 连击')],
        [node(43,'沸血','触发时恢复 6% 生命'),node(16,'锐气','增益期间暴击率提高 12%'),node(42,'无畏','增益期间受到伤害降低 20%')],
        [node(3,'战吼','触发时震晕身边普通敌人 1 秒'),node(39,'涌泉','触发时恢复 20% 魔力'),node(23,'流火','触发时重置闪避冷却')],
        [node(1,'长明','每次触发额外延长 4 秒'),node(28,'战歌','触发时重置所有主动技能冷却')]
      ],4),
      w==='bow'?add(23,'迅捷','普攻攻速常驻 +15%。完美闪避后 4 秒内再 +25%，主动技能冷却缩短 0.8 秒。',[
        [node(0,'轻弦','迅捷期间普攻增伤 25%'),node(16,'疾行','完美闪避后额外获得 2 秒移速加成 30%'),node(39,'凝气','完美闪避时恢复 12 点魔力')],
        [node(3,'乘风','迅捷期间再提高 20% 普攻攻速'),node(47,'绊足','迅捷期间普攻使目标减速 1 秒'),node(42,'轻甲','完美闪避后获得 2 秒护盾，吸收 10% 生命值的伤害')],
        [node(43,'清风','完美闪避时清除减速'),node(41,'锁喉','迅捷期间普通射击暴击率提高 25%'),node(23,'灵巧','闪避冷却缩短 15%')],
        [node(11,'长风','迅捷额外持续 3 秒'),node(24,'游龙','完美闪避后立即恢复闪避')]
      ],5):add(23,'灵步','完美闪避触发'+counter+'，主动技能冷却缩短 0.8 秒。',[
        [node(0,'反击',counter+'伤害提高 25%'),node(16,'疾行','额外获得 2 秒移速加成 30%'),node(39,'专注','触发时恢复 12 点魔力')],
        [node(3,'双影','追加一次 60% 威力的反击'),node(47,'定身','反击额外眩晕 0.6 秒'),node(42,'轻甲','获得 2 秒护盾，吸收 10% 生命值的伤害')],
        [node(43,'清风','完美闪避时清除减速'),node(41,'锁喉','反击必定暴击'),node(23,'灵巧','闪避冷却缩短 15%')],
        [node(11,'镜影','完美闪避后追加一次完整反击'),node(24,'游龙','完美闪避后立即恢复闪避')]
      ],5),
      add(row+6,ultimate,'每 '+finisherStep()+' 连触发'+ultimate+'。'+(hasJob()?classTraits[w][2]:'转职后强化为'+skillNames()[4]+'。'),[
        [node(0,'裁决','终极技能伤害提高 25%'),node(16,'震荡','首次命中追加 1 秒眩晕'),node(39,'共鸣','触发间隔缩短至 80 连击')],
        [node(3,'追击','首次命中时追加一次范围冲击'),node(47,'碎甲','削减硬直翻倍'),node(42,'庇护','获得 3 秒护盾，吸收 15% 生命值的伤害')],
        [node(43,'涤荡','清除减速、虚弱、破甲与迷失'),node(41,'破灭','对精英和首领伤害提高 35%'),node(23,'回响','触发后连击保护时间延长至 8 秒')],
        w==='bow'?[
          node(6,'天星 · 雷电','终极必暴击。转职后巨箭麻痹中心 2 秒，向外围放电造成 40% 伤害。'),
          node(10,'地鸣 · 冰霜','重置主动技能并回满魔力。转职后巨箭冻结中心 2 秒，外围移速降低 55%、攻速降低 40%，持续 3 秒。')
        ]:[node(6,'天星','终极技能必定暴击'),node(10,'地鸣','触发时重置主动技能并恢复全部魔力')]
      ],6)
    ];
  }
  function prepareRun(zone,mapId,requestedEndless){
    const old=state.run,field=zone==='forest',sameMap=field&&old?.zone==='forest'&&old.map===mapId;
    const endless=field&&!!(requestedEndless??(sameMap&&old.endless))&&endlessUnlocked(fieldMapById(mapId));
    const same=field?sameMap&&old.endless===endless:old?.zone===zone&&old.chapter===state.activeBossChapter&&old.rank===huntRank;
    const carry=zone==='boss'&&old?.zone==='forest'&&!old.endless&&fieldMapById(old.map).chapter===state.activeBossChapter;
    if(zone==='camp')state.run=null;
    else{
      state.continuation=null;
      if(!same&&!carry){
        const normal=!endless;
        state.run={slots:normal?explorationSkills():[],fromCards:!normal,queue:[],rolls:normal?0:draftRolls(),kills:0,dry:0,picks:0,attack:0,passive:0};
        if(endless){
          Object.assign(state.run,{defeated:0,eliteDue:ELITE_INTERVAL,bossDue:BOSS_INTERVAL});
          const chest=chapterMaps(fieldMapById(mapId).chapter).find(m=>state.exploration[m.id]?.chestRoll);
          if(chest){state.run.rolls++;delete state.exploration[chest.id].chestRoll;}
        }
      }
      if(same&&endless){
        // Snap pre-v247 saves to the new intervals without skipping a pending wave at a boundary.
        const run=state.run;
        run.eliteDue=Math.ceil(run.eliteDue/ELITE_INTERVAL)*ELITE_INTERVAL;
        run.bossDue=Math.ceil(run.bossDue/BOSS_INTERVAL)*BOSS_INTERVAL;
      }
      Object.assign(state.run,{zone,map:mapId,endless,chapter:field?fieldMapById(mapId).chapter:state.activeBossChapter,rank:huntRank});
      if(!endless){
        if(state.run.fromCards){state.run.attack=0;state.run.passive=0;}
        state.run.slots=explorationSkills();state.run.queue=[];state.run.rolls=0;
      }
      state.run.fromCards=endless;
      for(const card of state.run.queue)card.age=1;
    }
    draftStep=recommendation=null;
    if(draftOpen())$('#draft').close();
    player.skillCd.fill(0);
  }
  function canResume(run){
    return run.zone==='forest'?state.unlockedFieldMaps.includes(run.map)&&(!run.endless||endlessUnlocked(fieldMapById(run.map))):run.zone==='boss'&&!state.bossDefeated&&chapterDefs[run.chapter]&&bossRequirements(run.chapter).explored;
  }
  function resumeRun(){
    const run=state.continuation;
    if(!run||state.zone!=='camp'||!canResume(run))return;
    state.run=run;state.activeBossChapter=run.chapter;huntRank=run.rank;
    if(run.zone==='boss')state.bossDefeated=false;
    $('#panel').close();enterZone(run.zone,110,true,run.map);
  }
  function queueCard(e,rare=false){
    if(!inEndless())return;
    const run=state.run;
    run.queue.push({rare,age:0,x:e.x+e.w/2,y:e.floorY-14});
    if(rare)run.rolls++;
    save(false);
  }
  function cardDropRules(){
    const upgrades=runSlots().reduce((sum,s)=>sum+s.level-1,0);
    const levelScale=1+.5*(state.level-1)/(MAX_LEVEL-1);
    return {chance:.08*.75**upgrades/levelScale,minKills:4+upgrades,pity:Math.round((12+3*upgrades)*levelScale)};
  }
  function onCardKill(e){
    if(!inEndless()||e.expedition?.kind==='trial')return;
    const run=state.run,n=++run.kills,rare=e.type==='elite';
    if(!rare&&n!==1&&n!==3){
      if(n<3||run.queue.length)return;
      const {chance,minKills,pity}=cardDropRules();
      run.dry++;
      if(run.dry<minKills||run.dry<pity&&Math.random()>=chance)return;
    }
    run.dry=0;
    queueCard(e,rare||n>3&&Math.random()<Math.min(.12,state.proficiency*.01));
  }
  function drawCardDrop(card){
    const t=card.age,u=clamp((t-.5)/.32,0,1)**2;
    const x=card.x+(player.x+player.w*.5-card.x)*u,y=card.y+(player.y+player.h*.5-card.y)*u;
    const tint=card.rare?'#ffcb69':'#82f3d7';
    ctx.save();ctx.translate(x,y-Math.sin(Math.min(1,t/.42)*Math.PI)*42-5);
    ctx.rotate((1-Math.min(1,t/.45))*1.5+.12*Math.sin(t*10));
    fxHalo(0,0,34,tint,.68);
    ctx.fillStyle='#2d2120';ctx.strokeStyle=tint;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.roundRect(-10,-14,20,28,3);ctx.fill();ctx.stroke();
    ctx.strokeRect(-7,-11,14,22);fxSpark(0,0,8,tint,1);
    fxSpark(10,-13,4,'#fff3bc',.95);ctx.restore();
  }
  function dealBoosts(count,previous){
    if(!count)return [];
    const pool=['power','haste','attack','passive'].filter(key=>runBoost(key)<3).map(key=>({kind:'boost',key}));
    if(runSlots().some(s=>player.skillCd[s.id]>0))pool.push({kind:'boost',key:'cooldown'});
    if(state.weapon==='bow'&&runSkill(3)&&!runBoost('stationaryShadow'))pool.push({kind:'boost',key:'stationaryShadow'});
    if(state.level<MAX_LEVEL&&!yieldLeft('xp'))pool.push({kind:'boost',key:'xp',mult:Math.random()<.25?3:2});
    if(!yieldLeft('loot'))pool.push({kind:'boost',key:'loot',mult:Math.random()<.35?2:1.5});
    const favorYield=Math.random()<.5;
    const rank=c=>Number(previous.some(p=>p.key===c.key))*2-Number(favorYield&&yieldCard(c));
    return shuffle(pool).sort((a,b)=>rank(a)-rank(b)).slice(0,count);
  }
  function dealCards(previous=[]){
    const {slots}=state.run,ids=shuffle([0,1,2,3].filter(id=>!runSkill(id)));
    const unused=id=>!previous.some(c=>c.id===id);
    ids.sort((a,b)=>Number(unused(b))-Number(unused(a)));
    if(slots.length<2)return ids.slice(0,3).map(id=>({kind:'learn',id}));
    const offer=slots.filter(s=>s.level<5).map(s=>{
      if(s.level===4)return {kind:'upgrade',id:s.id};
      const last=previous.find(c=>c.kind==='upgrade'&&c.id===s.id);
      return {kind:'upgrade',id:s.id,choice:pick([0,1,2].filter(i=>i!==last?.choice))};
    });
    const branches=[];
    for(const s of slots){
      for(let n=0;n<Math.min(s.level-1,3)*3;n++){
        if(!hasBranch(s,2+Math.floor(n/3),n%3))branches.push({kind:'branch',id:s.id,extra:n});
      }
    }
    const full=2-offer.length;
    const count=full===2?1+Number(Math.random()<.8):Number(Math.random()<(full ? .65 : .35));
    const boosts=dealBoosts(count,previous);
    // Reserve an upgrade until both skills are maxed. A reroll always allows swapping.
    if(offer.length===2&&(boosts.length||branches.length&&Math.random()<.4))offer.pop();
    const swap=state.auto&&runPlan().swap&&runPlan().order.some(id=>ids.includes(id));
    const skillLimit=full===2&&!previous.length&&!swap?3:2;
    if(branches.length&&offer.length+boosts.length<skillLimit){
      const fresh=branches.filter(c=>!previous.some(p=>p.id===c.id&&p.extra===c.extra));
      offer.push(pick(fresh.length?fresh:branches));
    }
    const replacements=ids.map(id=>({kind:'replace',id}));
    const evolutions=slots.filter(s=>s.evo&&!offer.some(c=>c.id===s.id)).map(s=>({kind:'evolve',id:s.id,evo:3-s.evo}));
    offer.push(...boosts);
    if(offer.length<3)offer.push(replacements.shift());
    if(offer.length<3)offer.push(...shuffle([...evolutions,...replacements]).slice(0,3-offer.length));
    return offer;
  }
  function slotFromCard(c){
    if(c.kind==='learn')return {id:c.id,level:1,evo:0};
    const old=c.kind==='replace'?runSlots()[c.index]:runSkill(c.id);
    if(c.kind==='branch')return {...old,extras:[...old.extras||[],c.extra]};
    const next={...old,id:c.id,evo:c.evo||0};
    if(c.kind==='upgrade'){
      next.level++;
      if(next.level<5){
        next.branches=[...old.branches||[]];next.branches[old.level-1]=c.choice??0;
      }
    }
    return next;
  }
  function cardInfo(c,index){
    const {kind,id,evo}=c,name=skillNames()[id],growth=skillGrowth[state.weapon][id];
    const card={action:String(index),id,kind,name,level:0};
    if(kind==='boost'){
      if(yieldCard(c)){
        const xp=c.key==='xp',label=xp?'经验':'掉落';
        return {...card,kind:'income',tag:'收益',name:label+' ×'+c.mult,icon:xp?[6,6]:[0,3],
          description:xp?'击杀经验提高至 '+c.mult+' 倍':(c.mult===2?'必定':'50% 概率')+'额外结算一次装备与材料掉落',detail:'接下来 '+yieldKills+' 次击杀'};
      }
      if(c.key==='stationaryShadow')return {...card,name:'多重影分身',icon:classSkillIcon('bow',3),tag:'分身',
        description:'多召唤一个驻守原地、自动射击的分身',detail:'本局 · 随箭影分身一同消散'};
      const [label,desc,icon]={
        power:['战意昂扬','本局攻击力 +10%',[1,0]],haste:['疾风连击','本局普攻速度 +10%',[2,3]],
        attack:['锋刃淬炼','本局普通攻击伤害 +8%',[0,0]],passive:['余韵','本局职业被动持续时间 +1 秒',[1,1]],
        cooldown:['瞬息','立即重置两项技能的冷却',[1,3]]
      }[c.key];
      return {...card,icon,name:label,tag:'增益',description:desc,detail:c.key==='cooldown'?'本次生效':`第 ${runBoost(c.key)+1} / 3 层`};
    }
    if(evo){
      const [title,desc]=growth.evolutions[evo-1];
      return {...card,icon:activeBranches(id)[3][evo-1].icon,kind:'evolve',name:title,level:5,tag:kind==='evolve'?'重塑':'进化',description:desc,detail:name+' · '+(evo===1?'分支一':'分支二')};
    }
    if(kind==='branch'){
      const extra=activeBranches(id)[Math.floor(c.extra/3)][c.extra%3];
      return {...card,icon:extra.icon,name:extra.name,tag:'额外分支',description:extra.description,detail:name+' · 本局叠加'};
    }
    if(kind==='upgrade'){
      const level=runSkill(id).level+1;
      if(level<5){
        const branch=activeBranches(id)[level-2][c.choice??0];
        return {...card,icon:branch.icon,tag:'升级',level,description:branch.description,detail:'分支 · '+branch.name};
      }
      return {...card,tag:'升级',level,description:'选择一种进化形态',detail:growth.evolutions.map(v=>v[0]).join(' / ')};
    }
    if(kind==='replace'&&c.index!==undefined){
      const old=runSlots()[c.index],other=runSlots()[1-c.index];
      return {...card,id:old.id,name:runSkillName(old),level:old.level,tag:`替换槽 ${c.index+1}`,description:`改为 ${name} Lv.${old.level}`,detail:skillSynergy(id,other.id)};
    }
    const first=runSlots()[0];
    return {...card,tag:kind==='learn'?'习得':'换招',level:kind==='learn'?1:0,description:skillBrief[state.weapon][id],
      detail:kind==='replace'?'自选替换位置，继承等级':first?skillSynergy(first.id,id):`消耗 ${skillCost(id)} MP`};
  }
  function draftModel(){
    const run=state.run,card=run.queue[0],choices=draftStep?.options||card.offer;
    const replace=draftStep?.replace;
    return {title:draftStep?(replace?'替换哪一招？':'选择进化方向'):['选择第一项技能','选择第二项技能'][run.slots.length]||'选择技能或增益',
      subtitle:draftStep?(replace?'继承等级、分支与剩余冷却比例':'本关生效 · 保留之前的强化'):card.rare?'精良卡片 · 已增加一次刷新':`本关第 ${run.picks+1} 次选择 · 最多携带两项技能`,
      recommendation,highlight:recommendation?.action??String(choices.indexOf(preferredYield(choices))),choices:choices.map(cardInfo),canBack:!!draftStep,canSkip:!draftStep&&run.slots.length===2,
      refreshes:run.rolls,canRefresh:!draftStep&&run.rolls>0&&run.slots.length!==1};
  }
  function applyCard(c){
    const run=state.run,slots=run.slots;
    if(c?.kind==='boost'){
      const info=cardInfo(c);
      if(yieldCard(c))run[c.key]={mult:c.mult,until:run.kills+yieldKills};
      else if(c.key==='cooldown')slots.forEach(s=>player.skillCd[s.id]=0);
      else if(c.key==='stationaryShadow'){run.stationaryShadow=1;activateStationaryShadow();}
      else run[c.key]=Math.min(3,runBoost(c.key)+1);
      addChatMessage('system',`增益 · ${info.name} · ${info.detail}`,'xp');
    }else if(c){
      const next=slotFromCard(c),index=c.index??slots.findIndex(s=>s.id===c.id);
      if(index<0)slots.push(next);
      else{
        const old=slots[index],left=player.skillCd[old.id]/skillCooldown(old.id);
        slots[index]=next;player.skillCd[old.id]=0;
        player.skillCd[next.id]=left*skillCooldown(next.id);
      }
      addChatMessage('system',`技能 · ${runSkillName(next)} Lv.${next.level}${c.kind==='branch'?' · '+cardInfo(c).name:''}`,'xp');
    }
    run.queue.shift();run.picks++;draftStep=recommendation=null;
    if(c)trackYield('cards');
    if(draftOpen()){
      const dialog=$('#draft');
      closedAutoDraft=state.auto?{rect:dialog.getBoundingClientRect(),until:performance.now()+400}:null;
      dialog.close();clearControls();audio.sfx(c?'choose':'ui');
    }
    syncHud();save(false);
  }
  function chooseCard(action){
    if(!draftOpen())return;
    const run=state.run,card=run.queue[0],model=draftModel();
    if(action==='skip'&&model.canSkip)return applyCard(null);
    if(action==='back'&&draftStep)draftStep=draftStep.back;
    else if(action==='refresh'&&model.canRefresh){
      card.offer=dealCards(card.offer);run.rolls--;save(false);
    }else{
      const c=(draftStep?.options||card.offer)[+action];
      if(!c)return;
      if(c.kind==='replace'&&c.index===undefined)draftStep={replace:true,options:[0,1].map(index=>({...c,index}))};
      else if(['upgrade','replace'].includes(c.kind)&&!c.evo&&slotFromCard(c).level===5)draftStep={back:draftStep,options:[1,2].map(evo=>({...c,evo}))};
      else return applyCard(c);
    }
    showDraftChoices();audio.sfx('ui');
  }
  // Use one snapshot for the highlighted button and the action taken on timeout.
  function recommendDraft(options){
    const income=preferredYield(options);
    if(income)return {action:String(options.indexOf(income)),reason:'优先收益 · '+cardInfo(income).name,card:income};
    const {order,evo,swap}=runPlan(),slots=runSlots();
    const tough=state.zone==='boss'||enemies.some(e=>!e.dead&&(e.type==='elite'||e.type==='boss')&&Math.abs(e.x-player.x)<BASE_W/2);
    const map=activeFieldMap(),flying=inEndless()?enemies.some(e=>!e.dead&&e.type==='moth'&&Math.abs(e.x-player.x)<180):map.primary.behavior==='moth';
    const resonance=!inEndless()&&map.activity?.type==='skill'&&!mapActivityState(map).completed;
    const style=tough?'strong':resonance?'quick':flying?'air':'crowd';
    const ranking={
      strong:{bow:[0,3,1,2],sword:[0,3,1,2],staff:[3,0,1,2]},
      quick:{bow:[0,1,2,3],sword:[0,1,2,3],staff:[0,1,2,3]},
      air:{bow:[0,2,1,3],sword:[1,2,3,0],staff:[0,2,3,1]},
      crowd:{bow:[2,1,3,0],sword:[2,1,0,3],staff:[2,3,1,0]}
    }[style][state.weapon];
    const priority=[...order,...ranking.filter(id=>!order.includes(id))];
    const rank=id=>priority.indexOf(id);
    let card,reason;
    if(draftStep?.replace){
      const keep=rank(slots[0].id)<=rank(slots[1].id)?0:1;
      card=options[1-keep];
      reason=`保留${runSkillName(slots[keep])}`;
    }else if(draftStep){
      card=options[(evo||1)-1];
      reason='按进化偏好选择';
    }else{
      const desired=order.map(id=>options.find(c=>c.id===id&&(c.kind==='learn'||swap&&c.kind==='replace'))).find(Boolean);
      card=desired||priority.map(id=>options.find(c=>c.id===id&&(c.kind==='learn'||c.kind==='upgrade'))).find(Boolean);
      if(card){
        reason=order.includes(card.id)?'按挂机偏好选择':{strong:'集中火力应对强敌',quick:'优先完成技能共鸣',air:'优先应对飞行怪',crowd:'优先清理怪群'}[style];
      }else{
        const combat=options.find(c=>c.key==='power'||c.key==='haste');
        card=options.find(c=>c.key==='stationaryShadow')||(slots.every(s=>s.level===5)&&combat)||options.find(c=>c.kind==='branch')||options.find(c=>c.kind==='boost');
        reason=card?'保留技能，追加强化':'保留当前技能';
      }
    }
    const action=card?String(options.indexOf(card)):'skip';
    if(card?.kind==='replace'&&card.index===undefined){
      const index=rank(slots[0].id)>rank(slots[1].id)?0:1;
      card={...card,index};
      reason=`替换${runSkillName(slots[index])}`;
    }
    if(card&&['upgrade','replace'].includes(card.kind)&&!card.evo&&slotFromCard(card).level===5){
      card={...card,evo:evo||1};
      reason+=` · ${runSkillName(slotFromCard(card))}`;
    }
    return {action,reason,card};
  }
  // A modal dialog lives in the viewport, while the game may sit above the QR panel.
  function positionDraft(){
    const {top,height}=canvas.getBoundingClientRect(),style=$('#draft').style;
    const viewHeight=gameDoc.defaultView?.innerHeight||innerHeight;
    const start=Math.max(0,top),end=Math.min(viewHeight,top+height);
    style.setProperty('--draft-offset',`${(start+end-viewHeight)/2}px`);
    style.setProperty('--draft-height',`${end-start}px`);
  }
  function showDraftChoices(){
    const card=state.run.queue[0],dialog=$('#draft');
    recommendation=state.auto?recommendDraft(draftStep?.options||card.offer):null;
    draftLeft=draftDuration;
    dialog.style.setProperty('--draft-left','1');
    renderDraft(draftModel());
    draftStamp=performance.now();
  }
  function tickDraft(){
    if(!recommendation)return;
    const now=performance.now();
    draftLeft=Math.max(0,draftLeft-(now-draftStamp)/1000);
    draftStamp=now;
    $('#draft').style.setProperty('--draft-left',String(draftLeft/draftDuration));
    if(draftLeft<1e-6)applyCard(recommendation.card);
  }
  function updateDraft(dt){
    const run=state.run;
    if(!run||!inEndless())return;
    for(const card of run.queue)card.age=Math.min(1,card.age+dt);
    const card=run.queue[0];
    if(!card||card.age<.82||(!state.auto&&$('#panel').open))return;
    if(!card.offer){
      card.offer=dealCards();
      const plan=runPlan(),wanted=plan.order.find(id=>!runSkill(id));
      if(state.auto&&plan.refresh&&run.rolls&&!card.offer.some(yieldCard)&&wanted!==undefined&&(run.slots.length<2||plan.swap)&&!card.offer.some(c=>c.id===wanted)){
        card.offer=dealCards(card.offer);run.rolls--;
      }
    }
    clearControls();positionDraft();showDraftChoices();$('#draft').showModal();audio.sfx('draft');save(false);
  }
  $('#draft').addEventListener('cancel',e=>e.preventDefault());
  $('#draft').addEventListener('click',e=>{
    const button=e.target.closest('[data-pick]');
    if(!button)return;
    e.preventDefault();e.stopPropagation();
    chooseCard(button.dataset.pick);
  });
  onGameWindow('keydown',e=>{
    if(!draftOpen())return;
    e.stopImmediatePropagation();
    if(e.repeat){e.preventDefault();return;}
    if(['Digit1','Digit2','Digit3','Numpad1','Numpad2','Numpad3'].includes(e.code)){
      e.preventDefault();chooseCard(String(+e.code.at(-1)-1));
    }else if(e.code==='Escape'){e.preventDefault();chooseCard('back');}
  },true);
  const activeRoute=()=>state.routes[state.weapon];
  const activeRange=()=>state.weapon==='sword'&&activeRoute()==='control'?230+18*talentRank('wave'):weaponData[state.weapon].range+(state.weapon==='sword'?18*talentRank('wave'):0);
  const skillCost=i=>Math.ceil(skillCosts[i]*Math.max(.25,1-(i<4?skillBranchEffects(runSkill(i)).cost||0:0))*(state.weapon==='staff'&&activeRoute()==='support'?.8:1)*(1-.03*talentRank('resource'))*(player.buffs.staffGrace>0?.5:1));
  function gearStat(gear,key){
    if(!gear)return 0;
    const suffix=key==='attack'?'Attack':'Defense',base=(gear[key]||0)+(gear['affix'+suffix]||0);
    const n=gear.enhance||0,weight=n+Math.max(0,n-6)+Math.max(0,n-12);
    const flat=gear.slot==='weapon'?(key==='attack'?2:0):['armor','helmet','boots'].includes(gear.slot)?(key==='defense'?1:0):1;
    return base+(gear['inherited'+suffix]||0)+n*flat+Math.round(base*.025*weight);
  }
  function gearSetBonus(set,count){
    const tier=Math.min(3,Math.floor(count/2));
    return {attack:set.power*[0,1,3,6][tier],defense:set.power*[0,1,2,4][tier]};
  }
  function equippedSetBonuses(equipment=state.equipment){
    const counts={},total={attack:0,defense:0};
    for(const gear of Object.values(equipment))if(gear)counts[gear.setId]=(counts[gear.setId]||0)+1;
    for(const [id,count] of Object.entries(counts)){
      const set=equipmentSets.find(item=>item.id===id);
      if(!set)continue;
      const bonus=gearSetBonus(set,count);total.attack+=bonus.attack;total.defense+=bonus.defense;
    }
    return total;
  }
  const equippedAttack=(equipment=state.equipment)=>Object.values(equipment).reduce((n,g)=>n+gearStat(g,'attack'),0)+equippedSetBonuses(equipment).attack;
  const equippedDefense=(equipment=state.equipment)=>Object.values(equipment).reduce((n,g)=>n+gearStat(g,'defense'),0)+equippedSetBonuses(equipment).defense;
  function createGear(slot,quality='common',weapon=state.weapon,level=state.level){
    const q=gearQualities[quality],set=setForLevel(level),base={weapon:8,offhand:4,helmet:5,charm:3,armor:7,boots:4}[slot]||3,scale=1+set.level*.018,attack=['weapon','offhand','charm'].includes(slot)?Math.max(1,Math.round(base*scale*q.mult)):0,defense=slot==='weapon'?0:Math.max(1,Math.round(base*scale*q.mult)),focus={sword:'力量与控制',staff:'术能与回复',bow:'攻速与暴击'}[weapon],affixAttack=Math.max(0,Math.round(set.power*q.mult*(weapon==='sword'?1:weapon==='bow'?.9:.75))),affixDefense=Math.max(0,Math.round(set.power*q.mult*(weapon==='staff'?.65:.4))),slotName=slot==='weapon'?weaponGearNames[weapon]:gearSlots[slot].name;
    return rollGearTraits({id:`gear-${Date.now()}-${state.gearSeq++}`,slot,quality,weapon:slot==='weapon'?weapon:null,profession:weapon,setId:set.id,levelReq:set.level,name:`${set.name}${slotName}`,icon:gearSlots[slot].icon,attack,defense,affixAttack,affixDefense,focus,enhance:0,value:Math.round(q.value*scale)});
  }
  const gearTraits={
    echo:['回响','技能有 15% 概率以半伤重放一次'],
    chain:['连锁','首次命中向附近敌人弹射一道箭光'],
    hunt:['猎杀','对生命低于 30% 的敌人增伤 25%'],
    break:['破甲','硬直削减量提高 35%'],
    siphon:['虹吸','暴击恢复伤害的 5% 为生命'],
    shadow:['残影','闪避时在原地留下残影斩'],
    charge:['蓄势','连续命中 3 次普攻，下次技能增伤 35%'],
    crystal:['晶化','命中有 12% 概率使普通敌人结晶 0.65 秒']
  };
  const relics={
    sword:['深渊裂刃','裂空额外释放两道小型剑气'],
    bow:['回声长弓','箭矢命中后向附近敌人弹射'],
    staff:['菌心法典','法术命中后留下持续 1.5 秒的孢子区域']
  };
  function rollGearTraits(gear){
    if(gear.quality!=='common'&&!gear.trait)gear.trait=pick(Object.keys(gearTraits));
    if(gear.slot==='weapon'&&gear.quality==='legendary'&&relics[gear.weapon]){gear.relic=true;gear.name=relics[gear.weapon][0];}
    return gear;
  }
  // Existing items keep their identity, enhancements and inherited attributes.
  const gearJobs={sword:'长剑士',staff:'法师',bow:'弓箭手'};
  const foreignJob=gear=>{
    const id=gear.weapon||gear.profession;
    return id&&id!==state.weapon?gearJobs[id]:'';
  };
  function enforceGearClass(){
    for(const slot of gearSlotOrder){
      const gear=state.equipment[slot];
      if(gear&&foreignJob(gear)){state.gear.push(gear);state.equipment[slot]=null;}
    }
  }
  enforceGearClass();
  for(const gear of [...state.gear,...Object.values(state.equipment),...state.warehouse.gear]){
    if(gear&&!gear.id)gear.id=`gear-${Date.now()}-${state.gearSeq++}`;
    if(gear&&!gear.trait&&gearQualityOrder.includes(gear.quality))rollGearTraits(gear);
  }
  const gearAffix=id=>gearSlotOrder.some(slot=>state.equipment[slot]?.trait===id);
  const hasRelic=()=>state.equipment.weapon?.relic&&state.equipment.weapon.weapon===state.weapon;
  function gearSkill(i,group){
    if(gearAffix('echo')&&Math.random()<.15){
      group.echo=(group.echo||0)+.5;
      battleCue(player.x-player.dir*65,player.y-34,'回响','#a4ecff');
    }
    const counters=player.talentCounters;
    if(gearAffix('charge')&&counters.gearCharge>=3)group.bonus=(group.bonus||1)*1.35;
    counters.gearCharge=0;
    if(state.weapon==='sword'&&hasRelic()&&i===0){
      const dir=player.dir,x=player.x+player.w/2-20,y=player.y,laneY=y+player.h,damage=attackPower()*.55;
      for(const offset of [-1,1])scheduleAttack(()=>addAttack({kind:'wave',gearProc:true,x,y:y+offset*12,w:40,h:48,laneY,
        damage,dir,vx:dir*525,life:.5,maxLife:.5,color:'#7de8ff'}),offset<0?85:210);
    }
  }
  const gearHitBonus=(a,e)=>gearAffix('hunt')&&e.hp<e.maxHp*.3?1.25:1;
  function gearOnHit(a,e,dealt,critical){
    if(a.gearProc||a.group.passive)return;
    if(critical&&gearAffix('siphon'))state.hp=Math.min(state.maxHp,state.hp+Math.max(1,Math.round(dealt*.05)));
    const x=e.x+e.w/2,y=e.y+e.h/2;
    if(!e.dead&&!e.maxPoise&&gearAffix('crystal')&&Math.random()<.12){
      e.stun=Math.max(e.stun,.65);burst(x,y,'#9efcff',12);battleCue(x,enemyBarY(e)-16,'晶化','#9efcff');
    }
    // Count one basic attack and emit one bounce or spore field per cast.
    if(a.group.gearHit)return;
    a.group.gearHit=true;
    if(!a.target&&a.group.skill===undefined&&['slash','orb','arrow','wave'].includes(a.kind)&&gearAffix('charge')&&player.talentCounters.gearCharge!==3){
      const counters=player.talentCounters;
      counters.gearCharge=player.animTime-counters.lastBasic<=2?counters.gearCharge+1:1;
      counters.lastBasic=player.animTime;
      if(counters.gearCharge===3)battleCue(player.x-player.dir*65,player.y-34,'蓄势就绪','#ffde85');
    }
    const chain=gearAffix('chain'),bow=state.weapon==='bow'&&hasRelic();
    if(chain||bow){
      const dist=t=>Math.abs(t.x+t.w/2-x);
      const target=enemies.filter(t=>!t.dead&&t!==e&&dist(t)<240&&Math.abs(t.floorY-e.floorY)<=30).sort((l,r)=>dist(l)-dist(r))[0];
      if(target)for(const group of bowCasts(attackGroup(1))){
        trackingArrow(x,y-(group.shadow?18:0),target,(chain?.45:0)+(bow?.7:0),true,group);
      }
    }
    if(state.weapon==='staff'&&hasRelic())addAttack({kind:'rootBurst',gearProc:true,x:x-67,y:e.floorY-115,w:134,h:126,
      laneY:e.floorY,damage:attackPower()*.28,dir:1,life:1.5,maxLife:1.5,nextTick:1,delay:0,color:'#83f3ac'});
  }
  function gearDodge(dx){
    if(!gearAffix('shadow')||state.zone==='camp')return;
    const dir=Math.sign(dx)||player.dir;
    for(const group of bowCasts(attackGroup(3)))addAttack({kind:'slash',gearProc:true,group,
      x:player.x+player.w/2-72+(group.shadow?shadowOffset(dir):0),y:player.y-14,w:144,h:86,damage:attackPower()*.95,dir,
      delay:.1,life:.32,maxLife:.32,color:'#ffce85',talentEcho:true});
  }
  function rollQuality(type){const r=Math.random();if(type==='boss')return r<.18?'legendary':r<.72?'epic':'rare';if(type==='elite')return r<.06?'legendary':r<.32?'epic':r<.8?'rare':'uncommon';return r<.01?'legendary':r<.08?'epic':r<.25?'rare':r<.58?'uncommon':'common';}
  const questDefs={
    scouting:{type:'主线',name:'荧孢林径 · 点亮前路',desc:'击败 5 只荧孢林径普通怪物',reward:'120 金币 · 60 EXP'},
    armament:{type:'主线',name:'腐根峡谷 · 战备成长',desc:'击杀怪物并拾取 1 件掉落装备',reward:'精良护符 · 120 金币'},
    elite:{type:'主线',name:'菌心深窟 · 菌脉异变',desc:'击败菌脉异变精英',reward:'稀有防具 · 180 金币'},
    boss:{type:'主线',name:'第一章终幕 · 菌脉失序',desc:'依次推进至第一章终点，在猎魔场击败失序菌脉母巢',reward:'史诗武器 · 350 金币'},
    jobTrial:{type:'主线',name:'百级转职试炼',desc:'完成区域主线并达到 100 级，取得转职资格',reward:'转职资格 · 300 金币'},
    gather:{type:'支线',name:'腐根峡谷 · 前哨补给',desc:'在第一章探索地图收集 20 个暗铁',reward:'晶核 ×1 · 药剂 ×2 · 150 金币 · 表情「晶光喝彩」'},
    ecology:{type:'支线',name:'荧孢林径 · 生态调查',desc:'击败 3 只地栖怪物与 3 只飞行怪物',reward:'稀有护符 · 晶核 ×1 · 120 EXP · 表情「菌菇庆祝」'},
    heights:{type:'支线',name:'菌光深境 · 地脉巡查',desc:'探索 3 张已解锁的地图',reward:'生命上限 +20 · 150 EXP · 称号「补给守望者」'},
    loot:{type:'支线',name:'三境战利品研究',desc:'拾取 50 金币、1 件装备与 2 瓶药水',reward:'稀有武器 · 晶核 ×1 · 250 金币 · 图标「晶核徽记」'},
    landmarks:{type:'支线',name:'菌光深境巡礼',desc:'发现菌菇聚落、荧光菌瀑、补给前哨和巢穴入口',reward:'稀有防具 · 魔力上限 +15 · 称号「林地巡礼者」· 图标「巡礼罗盘」'}
  };
  const mainQuestOrder=['scouting','armament','elite','boss','jobTrial'],sideQuestOrder=['landmarks','gather','ecology','heights','loot'],questOrder=[...mainQuestOrder,...sideQuestOrder];
  const currentMainQuest=()=>mainQuestOrder.find(id=>state.quests[id].status!=='claimed');
  // Older saves pinned the active chapter and individual stages independently.
  for(const id of Object.keys(state.trackedTasks)){
    if(mainQuestOrder.includes(id)){
      state.trackedTasks.main=true;
      delete state.trackedTasks[id];
    }else if(state.quests[id]?.status==='claimed'||fieldMaps.some(m=>m.id===id))delete state.trackedTasks[id];
  }
  function trackButton(id,label='追踪'){
    if(mainQuestOrder.includes(id)||state.quests[id]?.status==='claimed'||(id==='main'&&!currentMainQuest()))return '';
    const pinned=!!state.trackedTasks[id];
    return `<button type="button" data-track="${id}" data-label="${label}" aria-pressed="${pinned}">${pinned?'取消'+label:label}</button>`;
  }
  const landmarkStops=[['菌菇聚落',250],['荧光菌瀑',1170],['补给前哨',2670],['巢穴入口',3370]];
  function questDestination(id){
    const first=chapterOneMaps[0],unlocked=m=>state.unlockedFieldMaps.includes(m.id);
    if(id==='boss'||id==='heights'){
      const next=id==='heights'&&fieldMaps.find(m=>unlocked(m)&&!state.visitedFieldMaps.includes(m.id));
      if(next)return {map:next,kind:'visit',action:'探索'};
      if(id==='boss'&&bossRequirements(0).ready)return {map:first,kind:'boss',action:'挑战母巢'};
      return {map:chapterOneMaps.findLast(unlocked),kind:'progress',action:'前往探索'};
    }
    if(id==='elite'||id==='bounty')return {map:fieldMapById(bountyTarget()),kind:'elite',action:'追击精英'};
    if(id==='landmarks'){
      const [name,x]=landmarkStops.find((_,i)=>!state.quests.landmarks.marks?.includes(i))||landmarkStops[3];
      return {map:state.zone==='forest'&&!temporaryHunt()&&!inEndless()?activeFieldMap():first,kind:'walk',action:'寻路 · '+name,x};
    }
    const map=id==='jobTrial'?fieldMaps.findLast(m=>unlocked(m)&&m.minLevel<=state.level):first;
    const action={scouting:'击败 5 只小怪',armament:'击怪拾取装备',gather:'击怪收集暗铁',ecology:'狩猎菇兽和飞蛾',loot:'击怪收集掉落',jobTrial:'刷怪升至 100 级'}[id];
    return {map,kind:'kill',action};
  }
  function questDirection(id){
    const {map,kind,action}=questDestination(id);
    if(kind==='boss'||kind==='walk')return action;
    return action+' · '+map.name.split(' · ').pop();
  }
  function followMapTarget(map,kind,match=regularMob){
    $('#panel').close();clearControls();clickMoveTarget=null;
    if(kind==='boss'){
      if(state.zone!=='boss'||state.activeBossChapter!==map.chapter||state.bossDefeated)challengeBoss(map.chapter);
      return;
    }
    if(kind==='elite'){
      if(bountyTarget()&&!state.unlockedFieldMaps.includes(map.id)&&channelState().bounty?.status!=='active'){
        openPanel('missions');selectMission('bounty');notify('先接取悬赏 · 临时前往精英所在地图');return;
      }
      if(bountyTarget())travelToBounty(channelState().bounty,map.id);
      else if(state.zone!=='forest'||inEndless()||temporaryHunt())enterZone('forest',110,true,map.id,false);
      ensureQuestElite();
      match=e=>e.type==='elite'&&!e.expedition;
    }else{
      if(!state.unlockedFieldMaps.includes(map.id)){notify('请先完成前一关');return;}
      if(state.zone!=='forest'||inEndless()||state.fieldMapId!==map.id||kind==='kill'&&!enemies.some(e=>!e.dead&&match(e)))enterZone('forest',110,true,map.id,false);
    }
    if(kind==='visit'){state.auto=false;refreshQuests();syncHud();save(false);return;}
    if(kind==='progress'){
      const site=explorationSites.filter(s=>!s.done&&s.kind!=='terrain'&&s.kind!=='trial'&&(s.kind!=='trader'||state.gold>=40||state.spore>=2))
        .sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0];
      if(site&&!site.remaining){
        state.auto=false;interactExploration(site);syncHud();save(false);
        notify('前往'+site.name+' · 完成探索开启下一关');return;
      }
      if(site)match=e=>e.expedition===site;
    }
    state.auto=true;state.autoMode=kind==='progress'?'progress':'map';autoAdvanceTimer=0;
    player.autoFailed.clear();player.autoMoveDir=player.autoPendingDir=0;player.autoPendingTime=player.autoTurnCd=0;
    player.autoTargetTime=0;player.autoDistance=Infinity;
    player.autoTarget=enemies.filter(e=>!e.dead&&match(e)).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0]||selectAutoTarget();
    syncHud();save(false);notify(kind==='elite'?'自动追击精英':kind==='progress'?'自动清怪 · 开启下一关':'自动战斗 · '+map.name);
  }
  function followQuest(id){
    const q=state.quests[id];
    if(id==='bounty'){refreshChannelElite();if(!bountyTarget()||channelState().bounty?.status!=='active')return;}
    else{
      if(q?.status==='ready'){claimQuest(id);return;}
      if(q?.status==='available')acceptQuest(id);
      if(q?.status!=='active')return;
      if(id==='armament'&&drops.some(d=>!d.picked&&d.kind==='gear')){collectPendingDrops();$('#panel').close();return;}
    }
    const {map,kind,action,x}=questDestination(id);
    if(kind==='walk'){
      $('#panel').close();clearControls();
      if(state.zone!=='forest'||inEndless()||state.fieldMapId!==map.id)enterZone('forest',110,true,map.id,false);
      setClickMoveTarget({x,y:actorFloorY(platforms()[0])});notify(action);return;
    }
    const match=id==='ecology'?e=>regularMob(e)&&(q[e.type]||0)<3:undefined;
    followMapTarget(map,kind,match);
  }
  function trackedRows(){
    const rows=[];
    function add(type,title,status,progress,description,icon,id=icon,hint=''){
      const color=status==='ready'?'done ready':status==='active'?'active':'pending';
      const text=status==='ready'?'领奖':status==='active'?progress:'未开始';
      rows.push(`<button type="button" class="${color}" data-task="${id}"${hint?' data-step="'+hint+'"':''}><span><i data-quest-icon="${icon}" aria-hidden="true"></i>${type?type+'·':''}${title}</span><b>${text}</b><small>${description}</small></button>`);
    }
    const bounty=channelState().bounty;
    if(bounty?.status==='active'){
      const def=bountyDefs.find(item=>item.id===bounty.id);
      add('悬赏',def.name,'active','0/1',bounty.location?`追击精英 · ${escapeHtml(bounty.location)}`:def.desc,'bounty');
    }
    addChapterGuides(add);
    const pins=state.trackedTasks,main=currentMainQuest();
    for(const id of questOrder){
      const def=questDefs[id],q=state.quests[id];
      if(q.status==='claimed'||q.status==='locked'||(!pins[id]&&!(main===id&&pins.main)))continue;
      const boss=id==='boss'&&q.status==='active'&&bossRequirements(0);
      const progress=boss&&!boss.ready?`${boss.visited}/${boss.mapsNeeded}`:id==='jobTrial'?`${state.level}/100`:questProgress(id).join('/');
      let description=q.status==='available'?'点击接取 · '+def.desc:'› '+questDirection(id);
      if(q.status==='active'&&(id==='loot'||id==='ecology'))description='› '+questMetric(id);
      add(def.type,def.name.split(' · ').at(-1),q.status,progress,description,id);
    }
    return rows;
  }
  let taskMarkup='';
  // On touch screens the system scrollbar usually disappears when scrolling stops.
  const taskList=$('#trackedTasks');
  function updateTaskScroll(){
    const {clientHeight:h,scrollHeight:total,scrollTop}=taskList;
    const thumb=h<total&&taskList.offsetWidth===taskList.clientWidth?Math.max(10,h*h/total):0;
    const style=$('#taskTracker').style;
    style.setProperty('--task-size',thumb+'px');
    style.setProperty('--task-y',(thumb?scrollTop*(h-thumb)/(total-h):0)+'px');
  }
  taskList.addEventListener('scroll',updateTaskScroll,{passive:true});
  if(window.ResizeObserver)new ResizeObserver(updateTaskScroll).observe(taskList);
  function renderTrackedTasks(){
    const list=taskList,closed=state.tasksCollapsed;
    const rows=closed&&!inEndless()?'':trackedRows().join('');
    $('#taskTracker').style.display=inEndless()&&!rows?'none':'';
    list.hidden=closed;
    $('#taskToggle').setAttribute('aria-expanded',String(!closed));
    if(closed)return;
    const html=rows||'<div class="pending">在任务中选择追踪</div>';
    if(html!==taskMarkup){
      const previous=list.firstElementChild?.dataset.task;
      list.innerHTML=html;taskMarkup=html;
      if(previous!==list.firstElementChild?.dataset.task)list.scrollTop=0;
      updateTaskScroll();
    }
  }
  $('#taskToggle').onclick=()=>{
    state.tasksCollapsed=!state.tasksCollapsed;
    renderTrackedTasks();save(false);
  };
  $('#trackedTasks').onclick=e=>{
    const id=e.target.closest('[data-task]')?.dataset.task;
    if(!id||draftOpen()||mapEditor.enabled||touchDraft)return;
    if(id.startsWith('infinity:'))return followInfinity(Number(id.split(':')[1]));
    followQuest(id);
  };
  function toggleTaskPin(button){
    const id=button.dataset.track,on=!state.trackedTasks[id];
    if(on){state.trackedTasks[id]=true;state.tasksCollapsed=false;}
    else delete state.trackedTasks[id];
    button.setAttribute('aria-pressed',String(on));
    button.textContent=(on?'取消':'')+button.dataset.label;
    renderTrackedTasks();save(false);
  }
  function questProgress(id){const q=state.quests[id];if(id==='scouting')return [Math.min(5,q.kills||0),5];if(id==='armament')return [Math.min(1,q.gear||state.fieldLoot||0),1];if(id==='elite')return [q.eliteKilled||state.eliteKills?1:0,1];if(id==='boss')return [state.liberated?1:0,1];if(id==='jobTrial')return [state.level>=100?1:0,1];if(id==='gather')return [q.status==='available'?0:Math.min(20,Math.max(0,state.iron-(q.startIron||0))),20];if(id==='ecology')return [Math.min(3,q.mush||0)+Math.min(3,q.moth||0),6];if(id==='heights')return [Math.min(3,state.visitedFieldMaps.length),3];if(id==='loot')return [(q.gold>=50?1:0)+(q.gear>=1?1:0)+(q.potions>=2?1:0),3];if(id==='landmarks')return [Math.min(4,(q.marks||[]).length),4];return [0,1];}
  function questMetric(id){const q=state.quests[id],[value,total]=questProgress(id);if(id==='ecology')return `菇兽 ${Math.min(3,q.mush||0)}/3 · 飞蛾 ${Math.min(3,q.moth||0)}/3`;if(id==='loot')return `金币 ${Math.min(50,q.gold||0)}/50 · 装备 ${Math.min(1,q.gear||0)}/1 · 药水 ${Math.min(2,q.potions||0)}/2`;return `${value}/${total}`;}
  function refreshQuests(){
    for(const id of questOrder){
      const q=state.quests[id];
      if(q.status==='active'){
        const [value,total]=questProgress(id);
        if(value>=total)q.status='ready';
      }
      if(q.status==='ready')claimQuest(id);
    }
    syncHud();
  }
  function acceptQuest(id){
    const q=state.quests[id];if(q.status!=='available')return;
    q.status='active';state.trackedTasks[mainQuestOrder.includes(id)?'main':id]=true;state.tasksCollapsed=false;
    if(id==='elite'&&state.zone==='forest')ensureQuestElite();
    if(id==='gather')q.startIron=state.iron;
    notify(`已接取任务 · ${questDefs[id].name}`);refreshQuests();save(false);
  }
  function followMainQuest(){
    const next=currentMainQuest();
    if(!next){delete state.trackedTasks.main;return;}
    if(next===mainQuestOrder[0]||!['locked','available'].includes(state.quests[next].status))return;
    state.quests[next].status='available';
    acceptQuest(next);
  }
  function unlockCosmetic(kind,id){const key=kind==='title'?'titles':kind==='icon'?'icons':'emotes';if(!state.cosmetics[key].includes(id))state.cosmetics[key].push(id);}
  function claimQuest(id){const q=state.quests[id];if(q.status!=='ready')return;q.status='claimed';delete state.trackedTasks[id];
    if(id==='scouting'){state.gold+=120;gainXp(60);state.questStage=Math.max(1,state.questStage);}if(id==='armament'){state.gold+=120;state.gear.push(createGear('charm','uncommon',state.weapon,state.level));state.questStage=Math.max(2,state.questStage);}if(id==='elite'){state.gold+=180;state.gear.push(createGear('armor','rare',state.weapon,state.level));state.questStage=Math.max(3,state.questStage);}if(id==='boss'){state.gold+=350;state.gear.push(createGear('weapon','epic',state.weapon,state.level));state.nextRegionUnlocked=true;state.questStage=4;}if(id==='jobTrial'){state.gold+=300;state.jobPermit=true;state.questStage=5;}if(id==='gather'){state.gold+=150;state.inventory.potion+=2;state.core+=1;unlockCosmetic('emote','cheer');}if(id==='ecology'){state.core+=1;state.gear.push(createGear('charm','rare',state.weapon,state.level));gainXp(120);unlockCosmetic('emote','mushroom');}if(id==='heights'){state.maxHp+=20;state.hp+=20;gainXp(150);unlockCosmetic('title','skywalker');}if(id==='loot'){state.gold+=250;state.core+=1;state.gear.push(createGear('weapon','rare',state.weapon,state.level));unlockCosmetic('icon','crystal');}if(id==='landmarks'){state.maxMp+=15;state.mp+=15;state.gear.push(createGear('armor','rare',state.weapon,state.level));unlockCosmetic('title','pathfinder');unlockCosmetic('icon','compass');}
    if(mainQuestOrder.includes(id))followMainQuest();
    else{
      const next=sideQuestOrder.slice(sideQuestOrder.indexOf(id)+1).find(key=>state.quests[key].status!=='claimed');
      if(next&&state.quests[next].status==='available')acceptQuest(next);
    }
    audio.sfx('level');notify(`领取任务奖励 · ${questDefs[id].reward}`);addChatMessage('system',`任务完成 · ${questDefs[id].name}`,'xp');syncHud();save(false);}

  function save(show=true){
    if(practice)return;
    localStorage.setItem(SAVE_KEY,JSON.stringify({...state,activeSlot,otherHeroes}));
    if(show) notify('进度已保存');
  }
  function notify(text){
    const el=$('#toast'); el.textContent=text; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),1700);
  }
  function addChatMessage(channel,text,type=''){
    const list=chatChannels[channel];if(!list||channel==='all')return;const message={channel,text,type,time:new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})};list.push(message);chatChannels.all.push(message);if(list.length>10)list.splice(0,list.length-10);if(chatChannels.all.length>10)chatChannels.all.splice(0,chatChannels.all.length-10);if(channel===activeChatChannel||activeChatChannel==='all')renderChat();
  }
  function renderChat(){
    const box=$('#chatMessages'),list=chatChannels[activeChatChannel];box.replaceChildren();
    if(!list.length){const empty=document.createElement('div');empty.className='chat-empty';empty.textContent='该频道暂无消息';box.append(empty);}
    list.forEach(message=>{const row=document.createElement('div'),time=document.createElement('time'),text=document.createElement('span');row.className=`chat-message ${message.channel} ${message.type||''}`;time.textContent=message.time;text.textContent=message.text;row.append(time,text);box.append(row);});box.scrollTop=box.scrollHeight;
    $$('.chat-tabs button').forEach(button=>button.classList.toggle('active',button.dataset.chatChannel===activeChatChannel));const system=activeChatChannel==='system',input=$('#chatInput'),submit=$('#chatForm button');input.disabled=submit.disabled=system;input.placeholder=system?'系统频道仅显示探索记录':activeChatChannel==='all'?'输入综合频道消息':'输入本地频道消息';
  }
  function addDamageNumber(x,y,value,critical=false,taken=false,group=null){
    value=Math.max(1,Math.round(value));
    const cumulative=state.damageMode==='cumulative'&&!taken;
    const current=cumulative&&damageNumbers.find(d=>d.cumulative&&d.group===group&&d.hold>0);
    if(current){
      value+=current.value;critical=critical||current.critical;
      damageNumbers.splice(damageNumbers.indexOf(current),1);
    }
    const size=critical?26:taken?23:20,life=cumulative?.42:taken?.88:.76;
    const half=Math.ceil((String(value).length+(taken?1:0))*size*.38)+(critical?22:4);
    // Clear the nameplate and keep simultaneous hits on neighbouring targets in separate columns.
    const aboveName=player.y+player.h-154;
    y=taken?aboveName:y-36;
    if(Math.abs(x-player.x-player.w/2)<half+Math.max(40,state.playerName.length*5+14))y=Math.min(y,aboveName);
    y=Math.max(y,cameraY+size+12);
    if(taken)x+=(player.hitDir||0)*24;
    const other=damageNumbers.find(d=>d.group!==group&&Math.abs(d.y-y)<32&&Math.abs(d.x-x)<half+d.half);
    if(other)x+=clamp(other.x-x+(x<other.x?-1:1)*(half+other.half+5),-58,58);
    if(x>=camera&&x<=camera+W)x=clamp(x,camera+half+8,camera+W-half-8);
    let top=y-size-6,stack=0;
    for(let i=damageNumbers.length-1;i>=0;i--){
      const d=damageNumbers[i];
      if(d.group===group&&++stack>3){damageNumbers.splice(i,1);continue;}
      if(Math.abs(d.x-x)>=half+d.half||d.y>y+d.size+5||d.y<top-12)continue;
      d.y=Math.min(d.y,top);top=d.y-d.size-5;
      d.pulse=0;d.stacked=true;
    }
    damageNumbers.push({x,y,value,critical,taken,group,cumulative,hold:cumulative?.8:0,pulse:1,life,size,half});
    if(damageNumbers.length>40)damageNumbers.shift();
  }
  function criticalChance(skill=true){
    if(practice?.crit!==undefined)return practice.crit/100;
    const bow=state.weapon==='bow';
    let rate=state.weapon==='sword'&&activeRoute()==='melee'?.18:.12;
    if(bow&&skill)rate+=.1+.03*talentRank('crit')+(activeRoute()==='burst'?.1:0)+(player.buffs.bowFocus>0?.15:0);
    if(bow&&!skill&&player.buffs.bowHaste>0&&trained(5,4,1))rate+=.25;
    if(classBuff()&&trained(4,3,1)&&(!bow||skill))rate+=.12;
    return Math.min(.75,rate+(comboCount>=30?.08:0));
  }
  const criticalMultiplier=(skill=true)=>practice?.critDamage!==undefined?practice.critDamage/100:1.75+
    (skill&&state.weapon==='bow'?.25+.1*talentRank('crit')+(player.buffs.bowFocus>0?.3:0):0);
  function channelState(){return state.channels[1];}
  {
    const b=channelState().bounty;
    if(b&&['available','active'].includes(b.status)){
      const target=fieldMaps.find(m=>m.id===b.mapId||b.location?.startsWith(m.name))||activeFieldMap();
      b.mapId=target.id;b.location=target.name;
    }
  }
  function refreshChannelElite(){
    if(practice)return;
    const line=channelState(),now=Date.now();
    if(line.eliteReady&&line.eliteExpiresAt&&now>=line.eliteExpiresAt){
      line.eliteReady=false;line.eliteExpiresAt=0;line.eliteRespawnAt=now+7200000;
      if(line.bounty&&['available','active'].includes(line.bounty.status))line.bounty.status='expired';
      enemies=enemies.filter(e=>e.type!=='elite'||e.expedition||inEndless());syncHud();save(false);return;
    }
    if(!line.eliteReady&&line.eliteRespawnAt&&now>=line.eliteRespawnAt){
      line.eliteReady=true;line.eliteRespawnAt=0;line.eliteExpiresAt=now+1800000;
      const targets=fieldMaps.filter(m=>m.id!==state.fieldMapId&&m.minLevel<=state.level+10);
      issueBounty(line,targets.length?pick(targets):activeFieldMap());
    }
  }
  function syncHud(){
    syncAutoReport();renderTrackedTasks();showBountyOffer();
    $('#avatarLevel').textContent=`Lv.${state.level}`;
    const terrain=$('#miniTerrain'),field=activeFieldMap();
    const chapter=state.zone==='camp'?0:state.zone==='boss'?state.activeBossChapter:field.chapter;
    const sub=state.zone==='camp'?0:state.zone==='boss'?2:field.sub;
    const region=state.zone+'-'+chapter+'-'+sub+(inEndless()?'-infinite':'');
    if(terrain.dataset.region!==region){
      terrain.innerHTML=window.DaylessAtlas.miniature(state.zone,chapter,sub,inEndless());
      terrain.dataset.region=region;miniMapDue=true;
    }
    $('#journeyBtn').dataset.ready=mainQuestOrder.some(id=>state.quests[id].status==='ready')?'yes':'no';
    gameDoc.documentElement.dataset.weapon=state.weapon;
    gameDoc.documentElement.dataset.zone=state.zone;
    $('#hpBar').style.width=`${100*state.hp/state.maxHp}%`; $('#hpText').textContent=`${Math.ceil(state.hp)} / ${state.maxHp}`;
    $('#mpBar').style.width=`${100*state.mp/state.maxMp}%`; $('#mpText').textContent=`${Math.floor(state.mp)} / ${state.maxMp}`;
    const need=xpNeeded(state.level);$('#xpBar').style.width=state.level>=MAX_LEVEL?'100%':`${clamp(100*state.xp/need,0,100)}%`;$('#xpText').textContent=state.level>=MAX_LEVEL?'MAX · 299':`${Math.floor(state.xp).toLocaleString()} / ${need.toLocaleString()}`;
    const map=maps[state.zone],xpRate=mapXpMultiplier(),xpPercent=Math.round(xpRate*100);$('#zoneText').textContent=map.name;$('#miniMapZone').textContent=map.name;$('#mapLevel').textContent=state.zone==='forest'?`Lv.${map.minLevel}–${map.maxLevel} · ${inEndless()?'无限模式':'复苏 '+recoveryPercent()+'%'}`:`推荐 Lv.${map.minLevel}–${map.maxLevel}`;const xpBadge=$('#xpRateBadge');xpBadge.textContent=`地图经验 ${xpPercent}%`;xpBadge.className=`xp-rate-badge rate-${xpPercent}`;$('#zoneGrade').textContent=state.zone==='camp'?'安全区 · 菌光生态':state.zone==='boss'?'独立猎魔场 · 高危':`探索区 · ${chapterDefs[activeFieldMap().chapter].style}`;
    $('#mapRouteControls').classList.add('hidden');
    renderBuffs();
    $('[data-action="attack"] kbd').textContent=keyName(state.keyBindings.attack);$$('[data-action="attack"]').forEach(button=>button.title='攻击时优先释放就绪技能 · 长按连续攻击');$('[data-action="dash"] kbd').textContent=keyName(state.keyBindings.dodge);
    $$('.item-dock [data-quick-slot]').forEach((button,index)=>{const id=state.quickItems[index],item=quickItemData[id],count=quickItemCount(id);button.dataset.item=id||'';button.classList.toggle('empty',!item||count<=0);button.querySelector('kbd').textContent=keyName(state.keyBindings[`item${index+1}`]);button.querySelector('i').textContent=item?.glyph||'＋';button.querySelector('b').textContent=item?.name||`道具 ${index+1}`;button.querySelector('em').textContent=count;button.title=item?`${item.name} · ${item.desc} · 剩余 ${count}`:`道具格 ${index+1} · 请在背包中绑定`;});
    const autoBtn=$('#autoBtn'),endless=inEndless();
    $('#killProgress').hidden=!endless;
    if(endless){
      renderKillMeter('elite',ELITE_INTERVAL);
      renderKillMeter('boss',BOSS_INTERVAL);
    }
    autoBtn.classList.toggle('active',state.auto);
    autoBtn.textContent=!state.auto?'挂机':endless?'无限中':state.autoMode==='progress'?'刷图中':'挂机中';
    autoBtn.title=endless?(state.auto?'停止挂机，保留无限模式技能':'继续无限挂机 · 收集材料与装备'):state.auto?(state.autoMode==='progress'?'清图后自动推进 · 点击停止':'当前图清怪 · 点击切换自动推进'):'点击自动清怪 · 在任务页查看无限模式';
    gameWrap.classList.toggle('auto-active',state.auto);
  }
  function renderKillMeter(type,limit){
    const run=state.run,remaining=run[type+'Due']-run.defeated;
    const count=clamp(limit-remaining,0,limit),meter=$('#'+type+'Meter');
    const label=$('#'+type+'Kills'),text=count+'/'+limit;
    if(label.textContent===text)return;
    label.textContent=text;
    meter.style.setProperty('--fill',100*count/limit+'%');
    meter.classList.toggle('ready',remaining<=0);
  }
  function renderBuffs(){
    const duration=id=>Math.ceil(id==='defense'?Math.max(player.buffs.defense,player.buffs.talentGuard):player.buffs[id]);
    const buffs=[['attack','⚔','攻击 +6'],['defense','⬟','防御 +4'],['xp','×2','双倍经验'],['swift','➤','疾行'],['swordFury','♨','战意沸腾'],['staffGrace','✣','星泉祝福'],['bowFocus','✧','精准'],['bowHaste','➤','迅捷'],['eliteBlessing','♛','精英余烬'],['weakness','▽','虚弱',true],['lost','◉','迷失',true],['slow','⌛','迟缓',true],['armorBreak','◇','破甲',true]].filter(([id])=>duration(id)>0);
    const shield=Math.ceil(player.shield||0);
    const skills=runSlots().map(slot=>{
      const {id,level,evo}=slot,cost=skillCost(id),cd=Math.ceil(player.skillCd[id]);
      const status=cd?'cooling':state.mp<cost?'no-mana':'ready';
      const text=cd?`${cd}s`:status==='no-mana'?'MP':level;
      const label=`${runSkillName(slot)} Lv.${level} · ${cost} MP · ${cd?'冷却 '+cd+' 秒':status==='no-mana'?'魔力不足':'就绪'}`;
      return `<span data-skill="${id}" class="${status}${evo?' evolved':''}" title="${label}" aria-label="${label}">${skillEmblem(state.weapon,id,slot)}<em>${text}</em></span>`;
    }).join('');
    const yields=inEndless()?['xp','loot'].map(key=>{
      const left=yieldLeft(key);
      if(!left)return '';
      const label=(key==='xp'?'经验':'掉落')+' ×'+runBoost(key).mult;
      return `<span class="draft-yield" data-yield="${key}"><b>${label}</b>余 ${left} 只</span>`;
    }).join(''):'';
    const attack=runBoost('attack'),passive=runBoost('passive');
    const power=runBoost('power')*10,haste=runBoost('haste')*10;
    const boosts=[
      [comboCount>=10,'haste',comboBonuses[10],'5%'],
      [comboCount>=20,'recharge',comboBonuses[20],'15%'],
      [comboCount>=30,'critical',comboBonuses[30],'8%'],
      [comboBurst>0,'burst',comboBonuses[75],Math.ceil(comboBurst)+'s'],
      [power,'cardPower','攻击力 +'+power+'%',power+'%'],
      [haste,'cardHaste','普攻速度 +'+haste+'%',haste+'%'],
      [attack,'blade','锋刃淬炼 · 普攻伤害 +'+8*attack+'%',8*attack+'%'],
      [passive,'echo','余韵 · 被动持续 +'+passive+' 秒','+'+passive+'s']
    ].filter(([active])=>active).map(([,id,label,value])=>`<span data-buff="${id}" title="${label}" aria-label="${label}"><i></i><em>${value}</em></span>`).join('');
    const multi=runBoost('stationaryShadow')&&runSkill(3);
    const shadow=bowShadow||multi?`<span data-buff="bowShadow" title="${multi?'多重影分身 · 额外召唤驻守分身':'箭影分身'}">${skillEmblem('bow',3)}<em>${bowShadow?Math.ceil(bowShadow.life):'×2'}</em></span>`:'';
    const signature=skills+shadow+yields+boosts+'|'+shield+'|'+buffs.map(([id])=>`${id}:${duration(id)}`).join('|');if(signature===buffSignature)return;buffSignature=signature;
    $('#buffHud').innerHTML=skills+shadow+yields+boosts+(shield?`<span data-buff="shield" title="护盾 · 吸收 ${shield} 点伤害"><i></i><em>${shield}</em></span>`:'')+buffs.map(([id,glyph,name,debuff])=>`<span data-buff="${id}" class="${debuff?'debuff':''}" title="${name} · 剩余 ${duration(id)} 秒" aria-label="${name}，剩余 ${duration(id)} 秒">${id==='bowFocus'||id==='bowHaste'?skillEmblem('bow',id==='bowFocus'?4:5):'<i>'+glyph+'</i>'}<em>${duration(id)}</em></span>`).join('');
  }
  function eliteTimerText(){
    const line=channelState(),bounty=line.bounty;let text=bounty?.status==='available'?'精英已出现 · 接取并传送':'精英线索：当前无悬赏';if(bounty?.status==='active'){const left=Math.max(0,line.eliteExpiresAt-Date.now()),m=Math.floor(left/60000),s=Math.floor(left%60000/1000);text=`目标：${bounty.location||'位置确认中'} · ${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;}
    return text;
  }
  const activeFieldMap=()=>fieldMapById(state.fieldMapId);
  const campLevel=id=>state.campLevels[id]||0;
  const FIELD_KILL_GOAL=500;
  function fieldKillProgress(map){
    const kills=state.fieldKills[map.id]||0;
    return `${Math.min(FIELD_KILL_GOAL,kills)}/${FIELD_KILL_GOAL}`;
  }
  const recoveryGoals=[`完成活动或累计击败 ${FIELD_KILL_GOAL} 只`,'解决遭遇','探索密室','击败精英或章节首领'];
  function recoverySteps(map){
    const flags=state.recovery[map.id]||{},events=state.exploration[map.id]||{};
    return [
      state.mapActivities[map.id]?.completed||state.fieldKills[map.id]>=FIELD_KILL_GOAL||flags.clear&&flags.restored,
      flags.event||flags.repair||events.event,flags.secret||events.secret,
      flags.elite||state.bossCleared.includes(chapterDefs[map.chapter].id)
    ];
  }
  function recoveryPercent(map=activeFieldMap()){
    return state.recovery[map.id]?.restored?100:25*recoverySteps(map).filter(Boolean).length;
  }
  // Chapter objectives count only ordinary kills and their newly awarded materials.
  const infinityLines=[
    [['净化荧露','hunt',8,0],['收集菌种','spore',20],['巡护菌脉','patrol',4]],
    [['重铸炉芯','iron',30],['清理熔心','hunt',12,1],['镇守矿道','patrol',6]],
    [['探查暗河','patrol',7],['回收潮孢','spore',36],['肃清裂隙','hunt',14,2]],
    [['斩断电弧','hunt',12,1],['巡视雷脉','patrol',8],['引雷矿石','iron',48]],
    [['星核采样','spore',50],['校准星轨','patrol',10],['终域决战','hunt',18,2]]
  ];
  const chapterEndlessReady=i=>{
    const id=chapterDefs[i].id;
    return state.bossCleared.includes(id)&&state.endlessQuests[id]?.step===infinityLines[i].length;
  };
  const endlessUnlocked=map=>chapterEndlessReady(map.chapter);
  function infinityObjective(i){
    const def=chapterDefs[i],q=state.endlessQuests[def.id],maps=chapterMaps(i);
    const [title,type,goal,sub]=infinityLines[i][q?.step||0];
    const hunt=type==='hunt',patrol=type==='patrol',district=patrol?def.subs.findIndex((_,j)=>(q?.counts[j]||0)<goal):sub;
    const map=hunt||patrol?maps.find(m=>m.sub===district):state.zone==='forest'&&activeFieldMap().chapter===i?activeFieldMap():maps[0];
    const count=q?.counts[patrol?district:0]||0;
    const target=hunt?'击败'+map.primary.name:patrol?'击败普通怪':'收集'+(type==='iron'?'暗铁':'孢子');
    const where=hunt?map.name.split(' · ')[1]:patrol?def.subs[district]:'本章任意关卡';
    return {title,type,goal,map,count,where,target,match:e=>regularMob(e)&&(!hunt||e.profileId===map.primary.id)};
  }
  function announceInfinity(i,text,sub){
    if(!chapterEndlessReady(i))state.tasksCollapsed=false;
    state.tutorial??={};
    combatBanner={text,sub,time:4};
    addChatMessage('system',chapterDefs[i].name+' · '+text+' · '+sub,'xp');
  }
  function advanceInfinity(e,reward){
    const map=activeFieldMap(),i=map.chapter,def=chapterDefs[i],q=state.endlessQuests[def.id];
    if(!q||inEndless()||temporaryHunt()||endlessUnlocked(map)||!state.bossCleared.includes(def.id))return;
    const step=infinityObjective(i),patrol=step.type==='patrol',slot=patrol?map.sub:0;
    if(!step.match(e)||step.type==='hunt'&&map.id!==step.map.id||q.counts[slot]>=step.goal)return;
    const amount=step.type==='iron'?reward[0]:step.type==='spore'?reward[1]:1;
    q.counts[slot]=Math.min(step.goal,q.counts[slot]+amount);
    if(q.counts[slot]!==step.goal){save(false);return;}
    if(!patrol||q.counts.every(n=>n>=step.goal)){q.step++;q.counts=[0,0,0];}
    if(endlessUnlocked(map))announceInfinity(i,'本章无限模式已解锁','章节地图 › 开启无限模式 › 点击整图传送');
    else{
      const next=infinityObjective(i);
      announceInfinity(i,'下一步 · '+next.title,'点击当前任务 › '+next.where+' · '+next.target);
    }
    save(false);
  }
  function chapterGuide(i){
    const def=chapterDefs[i],q=state.endlessQuests[def.id],maps=chapterMaps(i),name=def.name.split(' · ')[1];
    if(!state.bossCleared.includes(def.id)){
      const req=bossRequirements(i),map=maps.findLast(m=>state.unlockedFieldMaps.includes(m.id));
      const text=!map?'先完成上一章':!req.main?'跟随主线，接取首领任务':req.ready?'挑战'+def.boss:'前往'+map.name;
      return {title:'主线·'+name,progress:req.visited+'/'+maps.length,text,action:!req.main?'查看主线':req.ready?'挑战首领':'前往探索',map};
    }
    if(chapterEndlessReady(i))return {title:'无限·'+name,progress:'已完成',text:'本章无限地图已解锁',action:inEndless()&&combatChapter()===i?'切换普通图':'打开无限图'};
    const obj=infinityObjective(i);
    return {title:'无限·'+name+' '+(q?q.step+1:1)+'/3',progress:q?obj.count+'/'+obj.goal:'接取',text:obj.where+' · '+obj.target+(q?'':' ×'+obj.goal),action:q?'前往目标':'接取并前往',obj};
  }
  function followInfinity(i){
    const def=chapterDefs[i],guide=chapterGuide(i);
    if(!state.bossCleared.includes(def.id)){
      const req=bossRequirements(i);
      if(!guide.map){notify('请先击败上一章首领');return;}
      if(!req.main){openPanel('missions');selectMission(currentMainQuest());return;}
      followMapTarget(guide.map,req.ready?'boss':'progress');return;
    }
    if(guide.obj){
      state.endlessQuests[def.id]??={step:0,counts:[0,0,0]};
      state.tasksCollapsed=false;
      followMapTarget(guide.obj.map,'kill',guide.obj.match);
      return;
    }
    openPanel('campTravel');
    $('#panelBody').innerHTML=campTravelPanel(chapterMaps(i)[0],!(inEndless()&&combatChapter()===i));
  }
  function addChapterGuides(add){
    const current=combatChapter();
    for(const i of new Set([current,...chapterDefs.keys()])){
      const def=chapterDefs[i],q=state.endlessQuests[def.id];
      if(!state.bossCleared.includes(def.id)){
        if(!i||!state.unlockedFieldMaps.includes(chapterMaps(i)[0].id))continue;
      }else if(chapterEndlessReady(i))continue;
      const g=chapterGuide(i);
      const hint=g.obj?(q?'step'+q.step:'accept'):'story';
      add('',g.title,'active',g.progress,'› '+g.text,'boss','infinity:'+i,hint);
    }
  }
  function routeComplete(map){
    return state.recovery[map.id]?.swept||recoverySteps(map).slice(0,3).some(Boolean);
  }
  function unlockRoute(map){
    if(!state.unlockedFieldMaps.includes(map.id)||!routeComplete(map))return false;
    const next=fieldMaps[map.global+1];
    if(next&&next.chapter!==map.chapter&&!state.bossCleared.includes(chapterDefs[map.chapter].id))return false;
    if(!next)return false;
    if(state.unlockedFieldMaps.includes(next.id))return true;
    state.unlockedFieldMaps.push(next.id);
    combatBanner={text:'新路线已开放',sub:next.name+' · 从任务出发',time:2.8};
    haptic([22,35,38]);addChatMessage('system','新地图解锁 · '+next.name,'xp');return true;
  }
  function markRecovery(flag,map=activeFieldMap()){
    if(!state.unlockedFieldMaps.includes(map.id))return;
    const data=state.recovery[map.id]??={};
    if(flag)data[flag]=true;
    const percent=recoveryPercent(map);
    if(map.id===state.fieldMapId)unlockRoute(map);
    if(percent<100||data.restored)return;
    data.restored=true;state.core++;trackYield('core',1);
    const text='地脉复苏 · '+map.name;
    addChatMessage('system',text+' · 晶核 +1 · 本图战斗经验永久 +10%','xp');
    combatBanner={text:'地脉完全复苏',sub:'密室内可领取复苏宝匣',time:3.6};
    if(map.id===state.fieldMapId)audio.sfx('level');
  }
  let huntRank=0,huntTime=0;
  function stabilizeChapter(chapter){
    if(state.activeBossChapter===0)state.liberated=true;
    if(huntRank){
      const key=chapter.id+'-'+huntRank,time=Math.max(.1,Math.round(huntTime*10)/10);
      state.records[key]=Math.min(state.records[key]||Infinity,time);
      state.core+=huntRank;
      combatBanner={text:'回响试炼完成 · '+time+' 秒',sub:'最佳 '+state.records[key]+' 秒 · 额外晶核 +'+huntRank,time:4};
    }else{
      for(const map of chapterMaps(state.activeBossChapter))if(state.visitedFieldMaps.includes(map.id))markRecovery('boss',map);
      addChatMessage('system',chapter.name+' · 地脉已稳定，可领取主线奖励','xp');
    }
    refreshQuests();
  }
  let autoReport=null,oreRevision=0;
  function trackYield(key,amount=1){
    if(state.auto&&autoReport)autoReport[key]+=amount;
  }
  function recordLoot(gear,salvaged){
    trackYield('gear');
    if(gearQualityOrder.indexOf(gear.quality)>=2)trackYield('rare');
    if(salvaged){trackYield('iron',salvaged);trackYield('salvaged');}
  }
  function syncAutoReport(){
    if(state.auto&&!autoReport)autoReport={seconds:0,kills:0,cards:0,gear:0,rare:0,salvaged:0,xp:0,gold:0,iron:0,spore:0,core:0,cap:0,venom:0,stored:0,ores:0};
    if(state.auto||!autoReport)return;
    state.lastReport=autoReport;autoReport=null;
    const r=state.lastReport;
    addChatMessage('system',`挂机结束 · 击败 ${r.kills} 只 · ${r.xp} EXP · ${r.gold} 金币 · 战报可查看明细`,'xp');
  }
  function mapActivityState(map){const saved=state.mapActivities[map.id]||{};return{progress:Math.min(map.activity?.goal||0,Math.max(0,Number(saved.progress)||0)),completed:!!saved.completed};}
  function advanceMapActivity(map,event,amount=1){if(inEndless()||!state.unlockedFieldMaps.includes(map.id)||!map.activity||map.activity.type!==event)return;const current=mapActivityState(map);if(current.completed)return;current.progress=Math.min(map.activity.goal,current.progress+amount);state.mapActivities[map.id]=current;if(current.progress>=map.activity.goal){current.completed=true;markRecovery('activity');const gold=45+map.global*7;state.gold+=gold;trackYield('gold',gold);trackYield(['spore','iron','core'][map.sub],[3,5,1][map.sub]);if(map.sub===0)state.spore+=3;else if(map.sub===1)state.iron+=5;else state.core+=1;gainXp(30+map.global*5);audio.sfx('level');notify(`区域活动完成 · ${map.activity.name}`);addChatMessage('system',`区域活动完成 · ${map.activity.name} · ${map.activity.reward}`,'xp');save(false);}}
  const fieldSpawnX=()=>zoneWidth/2-player.w/2;
  function markPlayerOffense(){player.lastCombatAt=Date.now();}
  const chapterMaps=(chapterIndex)=>fieldMaps.filter(map=>map.chapter===chapterIndex);
  const chapterVisited=(chapterIndex)=>chapterMaps(chapterIndex).filter(map=>state.visitedFieldMaps.includes(map.id)).length;
  function chapterOneSectionProgress(index){const maps=chapterOneMaps.filter(map=>map.sub===index),visited=maps.filter(map=>state.visitedFieldMaps.includes(map.id)).length,activities=maps.filter(map=>mapActivityState(map).completed).length,requiredActivities=chapterOneSectionDefs[index].requiredActivities,claimed=state.chapterOneRewards.includes(index);return{maps,visited,activities,requiredActivities,claimed,ready:visited===maps.length&&activities>=requiredActivities};}
  function claimChapterOneSection(index){const progress=chapterOneSectionProgress(index),def=chapterOneSectionDefs[index];if(progress.claimed||!progress.ready)return;state.chapterOneRewards.push(index);if(index===0){state.gold+=300;state.spore+=10;gainXp(80);}else if(index===1){state.gold+=500;state.iron+=18;gainXp(120);}else{state.gold+=700;state.core+=3;state.gear.push(createGear('weapon','rare',state.weapon,state.level));gainXp(180);}audio.sfx('level');notify(`小节完成 · ${def.name}`);addChatMessage('system',`小节奖励 · ${def.name} · ${def.reward}`,'xp');}
  function bossRequirements(chapterIndex){
    const chapter=chapterDefs[chapterIndex],previous=chapterIndex===0||state.bossCleared.includes(chapterDefs[chapterIndex-1].id);
    const main=chapterIndex!==0||['claimed','active','ready'].includes(state.quests.boss.status);
    const maps=chapterMaps(chapterIndex),last=maps.at(-1),mapsNeeded=maps.length;
    const explored=state.unlockedFieldMaps.includes(last.id)&&routeComplete(last);
    const visited=explored?mapsNeeded:Math.max(0,maps.filter(m=>state.unlockedFieldMaps.includes(m.id)).length-1);
    return {previous,main,visited,mapsNeeded,explored,ready:previous&&main&&explored&&!state.bossCleared.includes(chapter.id)};
  }
  function selectFieldMap(id){
    if(!state.unlockedFieldMaps.includes(id)){notify('该地图尚未解锁');return;}
    if(inEndless()){state.auto=false;syncAutoReport();}
    $('#panel').close();enterZone('forest',110,true,id,false);addChatMessage('system',`区域传送 · ${activeFieldMap().name}`,'xp');
  }
  function adjacentFieldMap(map,direction){const candidate=fieldMaps[map.global+direction];return candidate&&candidate.chapter===map.chapter?candidate:null;}
  function updateAutoProgress(dt){
    if(!state.auto||inEndless()||state.zone!=='forest'||temporaryHunt()){autoAdvanceTimer=0;return;}
    const needElite=state.autoMode==='map'||state.quests.elite.status==='active'||channelState().bounty?.status==='active';
    if(enemies.some(enemy=>!enemy.dead&&(enemy.type==='mush'||enemy.type==='moth'||enemy.expedition||enemy.type==='elite'&&needElite))){autoAdvanceTimer=0;return;}
    autoAdvanceTimer+=dt;if(autoAdvanceTimer<7)return;autoAdvanceTimer=0;
    if(state.autoMode==='progress')markRecovery('swept');
    const next=adjacentFieldMap(activeFieldMap(),1);
    if(state.autoMode==='map'||!next||next.minLevel>state.level+10){
      collectPendingDrops();state.auto=false;
      notify(state.autoMode==='map'?'清怪完成 · 打开任务查看本图进度':!next?'已到达本章终点 · 自动推进结束':`下一地图推荐 Lv.${next.minLevel} · 已停止自动推进`);
      syncHud();save(false);return;
    }
    if(!state.unlockedFieldMaps.includes(next.id))return;
    enterZone('forest',110,false,next.id);notify(`刷图挂机 · 进入 ${next.name}`);addChatMessage('system',`自动推进 · ${next.name}`,'xp');
  }
  function handleAutoDeath(){
    if(!state.auto||state.zone!=='forest')return false;const now=Date.now(),map=activeFieldMap(),key=inEndless()?'endless-'+map.chapter:map.id,recent=(state.mapDeathLog[key]||[]).filter(time=>now-time<1800000);recent.push(now);state.mapDeathLog[key]=recent;
    if(recent.length<=10){save(false);return false;}let previous=adjacentFieldMap(map,-1);
    while(previous&&!state.unlockedFieldMaps.includes(previous.id))previous=adjacentFieldMap(previous,-1);
    state.mapDeathLog[key]=[];
    if(!previous){state.auto=false;notify('半小时内死亡超过 10 次 · 无已解锁的退路，自动挂机停止');addChatMessage('system','挂机保护触发 · 本章无可后退地图','alert');save(false);return false;}
    state.autoMode='map';enterZone('forest',110,false,previous.id);notify(`挂机保护 · 已退回 ${previous.name}`);addChatMessage('system',`半小时内死亡超过 10 次 · 自动退回 ${previous.name}`,'alert');return true;
  }
  function challengeBoss(chapterIndex,rank=0){const requirements=bossRequirements(chapterIndex),eligible=requirements.explored&&rank>0&&rank<=campLevel('hunter')&&state.bossCleared.includes(chapterDefs[chapterIndex].id);if(rank?!eligible:!requirements.ready){notify('挑战条件尚未全部完成');return;}huntRank=rank;state.activeBossChapter=chapterIndex;state.bossDefeated=false;state.auto=false;$('#panel').close();enterZone('boss',110);}
  function buildAmbientJellies(){
    const count=clamp(Math.round(zoneWidth/650*Math.max(1,zoneHeight/H*.7)),8,22),minY=80,maxY=Math.max(minY+80,zoneHeight-150);
    ambientJellies=Array.from({length:count},()=>({x:Math.random()*zoneWidth,y:minY+Math.random()*(maxY-minY),size:66+Math.random()*42,phase:Math.random()*Math.PI*2,speed:(10+Math.random()*17)*(Math.random()<.5?-1:1),bob:12+Math.random()*24,bobSpeed:.45+Math.random()*.55,alpha:.72+Math.random()*.2}));
  }
  function enterZone(zone,x=110,announce=true,fieldMapId=state.fieldMapId,requestedEndless){
    if(practice&&!practice.travel){notify('请先退出练功房，再切换地图');return;}
    if(!state.unlockedFieldMaps.includes(fieldMapId)){
      if(zone==='forest'){
        if(bountyTarget()!==fieldMapId||channelState().bounty.status!=='active')return;
        requestedEndless=false;
      }else{
        const back=channelState().bounty?.returnMap;
        fieldMapId=state.unlockedFieldMaps.includes(back)?back:state.unlockedFieldMaps.at(-1);
      }
    }
    collectPendingDrops();
    prepareRun(zone,fieldMapId,requestedEndless);
    state.fieldMapId=fieldMapId;
    resetTalentCombat();
    if(zone!=='boss')huntRank=0;
    huntTime=0;
    state.zone=zone;
    if(zone==='forest'){
      const map=activeFieldMap(),chapter=chapterDefs[map.chapter],theme=map.theme||chapter;
      const region=inEndless()?chapterMaps(map.chapter):[map];
      buildFieldLayout(map);buildForegroundDecor(map);applySavedMapEdit(map);buildAmbientJellies();
      maps.forest={name:inEndless()?chapter.name.split(' · ')[1]+' · 无限':map.name,minLevel:region[0].minLevel,maxLevel:region.at(-1).maxLevel,sky:theme.sky,far:theme.far,ground:theme.ground||'#18271f'};
      if(!inEndless()&&!temporaryHunt()&&!state.visitedFieldMaps.includes(map.id)){
        state.visitedFieldMaps.push(map.id);
        if(campLevel('supply')){state.inventory.potion+=campLevel('supply');addChatMessage('system','前哨补给 · 生命药剂 +'+campLevel('supply'),'xp');}
      }
    }else{zoneWidth=zone==='camp'?960:1060;zoneHeight=H;foregroundDecor=[];foregroundDetails=[];foregroundLandmarks=[];ambientJellies=[];}
    if(zone==='boss'){const chapter=chapterDefs[state.activeBossChapter];maps.boss={name:`${chapter.name} · 猎魔场`,minLevel:chapterMaps(state.activeBossChapter).at(-1).minLevel,maxLevel:chapterMaps(state.activeBossChapter).at(-1).maxLevel,sky:chapter.sky,far:chapter.far,ground:'#20191e'};}
    const atFieldSpawn=zone==='forest'&&x===110;if(atFieldSpawn)x=fieldSpawnX();player.x=x;player.laneOffset=0;const base=atFieldSpawn?platforms('forest')[0]:basePlatformAt(zone,x);player.y=actorFloorY(base,player.laneOffset)-player.h; player.vx=player.vy=0; player.onGround=true;player.platformId=platforms(zone).indexOf(base);player.autoTarget=null;player.autoTargetTime=0;player.autoFailed.clear();player.autoMoveDir=player.autoPendingDir=0;player.autoPendingTime=player.autoTurnCd=0;player.lastCombatAt=0;clickMoveTarget=null;camera=targetCameraX();cameraY=clamp(player.y-H*.55,0,Math.max(0,zoneHeight-H)); attacks=[];effects=[]; drops=[];respawns=[];damageNumbers=[];starfallUltimate=null;autoAdvanceTimer=0;
    player.stride=null;player.attackTime=player.hurtTime=player.leapTime=shake=hitStop=damageFlash=0;impactAge=1;combatBanner=null;lastDripTime=player.animTime;
    refreshChannelElite();const line=channelState();if(!line.eliteReady&&!line.eliteRespawnAt)line.eliteRespawnAt=Date.now()+7200000;
    if(zone==='forest'){
      spawnForest();
      if(!combatBanner)combatBanner={text:maps.forest.name,sub:runSlots().length?`技能 ${runSlots().map(runSkillName).join(' · ')}`:'普攻击败首只敌人 · 自动拾取技能卡',time:3.2};
    }else if(zone==='boss')beginBossRoom();
    else enemies=[];
    resetExploration();
    if(zone==='forest'&&!inEndless())markRecovery(null);
    if($('#panel').open&&$('#panel').dataset.id==='campTravel')openPanel('campTravel');
    audio.ambient(zone);audio.sfx('zone');syncHud(); save(false);if(announce)notify(`进入 ${maps[zone].name}`);
  }
  // Only discoveries and claimed rewards survive travel. Combatants belong to the current visit.
  const fieldEncounters={
    rescue:['受伤的勘探员','“我得把这张图送回营地。能帮我走出这片菌林吗？”'],
    mine:['裸露的矿脉','岩层正在松动，只来得及采下一种矿物。'],
    ambush:['失联的巡队','行囊旁的足迹还很新，岩壁后传来爪子刮擦的声音。'],
    stele:['黯淡的地脉晶簇','晶簇中的两股能量逐渐微弱。用暗铁修补引流支架，就能带走两道祝福。'],
    treasure:['寻宝怪的巢穴','金币沿着洞口散落。一只携宝的异兽正在附近觅食。'],
    trader:['游商的行囊','“下一站是无昼前哨。离开之前，还能做一笔生意。”']
  };
  const fieldTerrain=[
    ['荧光孢子','恢复生命与法力，照亮暗墙','#9dffcd'],
    ['腐蚀根须','腐蚀并减速周围敌人','#ffa274'],
    ['晶体脉冲','震晕敌人、削韧并缩短技能冷却','#c7afff']
  ];
  let explorationSites=[],inspectingSite=null,guardTrial=null;
  const guardWaves=[[-205,205],[195,-230,295],[-255,205]];
  function offerGuardTrial(){
    const site=explorationSites.find(s=>s.kind==='secret');
    if(!site||recoveryPercent()!==100)return;
    explorationSites.splice(explorationSites.indexOf(site),0,{kind:'trial',name:'地脉守护',x:site.x,color:'#97f3d6'});
  }
  function trialRecordHtml(){
    const records=Object.values(state.exploration),wins=records.filter(r=>r.guardWins).length,perfect=records.filter(r=>r.guardPerfect).length;
    const last=state.exploration[state.lastGuardMap];
    return `<h4>地脉守护 <strong>${wins} / ${fieldMaps.length} 张</strong></h4><p>完全复苏并领取密室宝匣后，在原地互动。手动守住晶簇并击退三波来敌，每图首通奖励 2 晶核。<br>无损守护　${perfect} 张 · ${perfect?'已解锁':'首次无损解锁'}称号「无瑕守护者」${last?'<br>最近通关　'+fieldMapById(state.lastGuardMap).name+' · 最佳 '+last.guardBest+' 秒 · 共 '+last.guardWins+' 次':''}</p>`;
  }
  function finishGuard(reason){
    const {site,elapsed,integrity}=guardTrial;
    guardTrial=null;
    enemies=enemies.filter(e=>e.expedition!==site);
    let text=reason;
    if(!reason){
      const id=activeFieldMap().id,record=state.exploration[id],time=Math.ceil(elapsed*10)/10;
      if(!record.guardWins)state.core+=2;
      record.guardWins=(record.guardWins||0)+1;record.guardBest=Math.min(record.guardBest||Infinity,time);
      state.lastGuardMap=id;
      text='守护成功 · '+time+' 秒'+(record.guardWins===1?' · 首通晶核 +2':' · 最佳 '+record.guardBest+' 秒');
      if(integrity===100){
        record.guardPerfect=true;
        text+=state.cosmetics.titles.includes('guardian')?' · 晶簇无损':' · 解锁称号「无瑕守护者」';
        unlockCosmetic('title','guardian');
      }
      audio.sfx('level');burst(site.x,platforms()[0].y-40,site.color,28);
      save(false);
    }
    addChatMessage('system',text,reason?'alert':'xp');notify(text);syncHud();
  }
  function defeatTrialEnemy(e){
    e.deathFade=.22;e.deathTime=e.deathDuration=e.hitDuration+e.deathFade;
    e.attackHitPending=false;
    burst(e.x+e.w/2,e.y+e.h/2,'#ffe29b',12);
    soundAt('enemyDeath',e.x+e.w/2,e.type,1);
    if(!guardTrial||guardTrial.site!==e.expedition||--guardTrial.remaining)return;
    if(++guardTrial.wave===guardWaves.length)finishGuard();
    else{guardTrial.wait=1.5;guardTrial.breached=false;}
  }
  function erodingCrystal(e,site){
    return !e.dead&&e.expedition===site&&e.stun<=0&&e.hit<=0&&Math.abs(e.x+e.w/2-site.x)<=80;
  }
  function updateGuardTrial(dt){
    const trial=guardTrial,{site,wave}=trial;
    if(state.auto||Math.abs(player.x+player.w/2-site.x)>430)return finishGuard(state.auto?'切换挂机 · 守护结束':'离开晶簇 · 守护结束');
    trial.elapsed+=dt;
    if(trial.elapsed>=60)return finishGuard('守护超时 · 可在晶簇重试');
    if(trial.wait>0){
      trial.wait-=dt;
      if(trial.wait>0)return;
      const map=activeFieldMap();
      trial.remaining=guardWaves[wave].length;
      guardWaves[wave].forEach((offset,i)=>{
        const elite=wave===2&&i===0,profile=i%2?map.secondary:map.primary;
        const e=makeEnemy(site.x+offset,elite?'elite':profile.behavior);
        if(elite){
          setMonsterMotion(e,map.primary.behavior==='mush'?map.primary:map.secondary);
          e.level=map.minLevel+3;e.maxHp=e.hp=Math.round(300*(1+.11*(e.level-1)));
          e.damage=Math.round(9*(1+.05*(e.level-1)));e.maxPoise=e.poise=54+e.level*2;e.displayName='侵蚀者 · 裂心';
        }else{
          applyMonsterProfile(e,profile);e.displayName='侵蚀 · '+profile.name;
        }
        e.expedition=site;e.x-=e.w/2;e.dir=-Math.sign(offset);e.minX=site.x-335;e.maxX=site.x+335-e.w;
        enemies.push(e);burst(e.x+e.w/2,e.floorY,'#ff8a62',14);
      });
      audio.sfx('break',{volume:.48});
    }
    trial.breached=false;
    for(const e of enemies){
      if(e.dead||e.expedition!==site)continue;
      e.patrolPause=0;e.patrolTargetX=site.x-e.w/2;e.patrolTargetLane=0;
      if(!erodingCrystal(e,site))continue;
      trial.breached=true;trial.integrity-=dt*(e.maxPoise?7:4);
    }
    if(trial.integrity<=0)finishGuard('晶簇破碎 · 可在原地重试');
  }
  function resetExploration(){
    if(guardTrial)addChatMessage('system','离开守护区域 · 挑战结束','alert');
    explorationSites=[];inspectingSite=null;guardTrial=null;
    if(state.zone!=='forest'||temporaryHunt()||inEndless())return;
    const map=activeFieldMap(),record=state.exploration[map.id]??={},visit=record.visits=(record.visits||0)+1;
    // Find a gap in the scenery and the initial patrols without changing the combat RNG.
    const scenery=[...foregroundDecor,...foregroundLandmarks];
    const position=(fraction,seed)=>{
      const start=Math.round(zoneWidth*(fraction+.06*(seeded(seed)-.5)));
      let best=start,score=-Infinity;
      for(let x=start-160;x<=start+160;x+=16){
        let room=115;
        for(const e of enemies)room=Math.min(room,Math.abs(e.x+e.w/2-x)-e.w/2);
        for(const item of scenery)room=Math.min(room,Math.abs(item.x-x)-item.size*.5);
        if(room>score){score=room;best=x;}
      }
      return best;
    };
    const [name,tip,color]=fieldTerrain[map.sub];
    for(const fraction of [.17,.59])explorationSites.push({kind:'terrain',name,tip,color,x:position(fraction,map.seed+fraction),cooldown:0});
    const kinds=Object.keys(fieldEncounters),kind=kinds[Math.floor(seeded(map.seed+visit*71)*kinds.length)];
    if(!record.event)explorationSites.push({kind,name:fieldEncounters[kind][0],color:'#ffda80',x:position(.36,map.seed+visit*19)});
    explorationSites.push({kind:'secret',name:'暗墙裂缝',color:'#9ee7ff',x:position(.8,map.seed+419),found:record.secret,done:record.secret});
    if(record.bonus)offerGuardTrial();
  }
  function explorationHint(){
    if(state.zone!=='forest'||!explorationSites.length)return '';
    if(guardTrial)return '地脉守护 · 击退晶簇周围的侵蚀者，靠近晶簇互动可退出';
    const site=explorationSites.find(s=>s.kind!=='terrain'&&!s.done);
    if(!site)return '本图探索完成';
    const dir=site.x>player.x+player.w/2?'右':'左';
    return site.remaining?'击败守卫 · 剩余 '+site.remaining:site.kind==='secret'&&!site.found?(dir==='右'?'透光岩缝 →':'← 透光岩缝'):Math.abs(site.x-player.x-player.w/2)<96?'点击'+site.name:dir==='右'?site.name+' →':'← '+site.name;
  }
  function updateExploration(dt){
    if(mapEditor.enabled)return;
    if(guardTrial)updateGuardTrial(dt);
    const record=state.exploration[activeFieldMap().id];
    for(const s of explorationSites){
      if(s.cooldown>0)s.cooldown=Math.max(0,s.cooldown-dt);
      if(s.kind==='secret'){
        s.bonus=record.secret&&recoveryPercent()===100&&!record.bonus;
        s.done=record.secret&&!s.bonus;
        if(s.bonus)s.name='复苏宝匣';
        if(!s.found&&Math.abs(s.x-player.x-player.w/2)<190+80*campLevel('stone'))s.found=true;
      }
      if(!s.done&&!s.noticed&&Math.abs(s.x-player.x-player.w/2)<155){
        s.noticed=true;
        addChatMessage('system',s.name+' · '+(state.auto?'关闭挂机后可互动':s.tip||'靠近后互动'),'xp');
      }
    }
  }
  function explorationAt(x,y){
    const site=explorationSites.find(s=>!s.done&&(s.kind!=='secret'||s.found)&&Math.abs(x-s.x)<59&&y>platforms()[0].y-177&&y<platforms()[0].y+24);
    return site?{kind:'explore',site}:null;
  }
  function useTerrain(s){
    const sub=activeFieldMap().sub;
    if(sub===0){
      state.hp=Math.min(state.maxHp,state.hp+Math.ceil(state.maxHp*.12));state.mp=Math.min(state.maxMp,state.mp+Math.ceil(state.maxMp*.25));
      explorationSites.find(site=>site.kind==='secret').found=true;
    }else{
      if(sub===2)shortenSkills(2);
      for(const e of enemies){
        if(e.dead||Math.abs(e.x+e.w/2-s.x)>235)continue;
        if(sub===1){
          e.slow=Math.max(e.slow,5);
          const amount=Math.ceil(e.maxHp*(e.maxPoise?.02:.18));
          addDamageNumber(e.x+e.w/2,enemyBarY(e),amount,false,false,e);damageEnemy(e,amount);
        }else if(e.maxPoise)damagePoise(e,'nova',false);
        else e.stun=Math.max(e.stun,1.8);
        burst(e.x+e.w/2,e.y+e.h/2,s.color,8);
      }
    }
    s.cooldown=24;audio.sfx('buff');burst(s.x,platforms()[0].y,s.color,18);
    effects.push({x:s.x,y:platforms()[0].y+22,kind:['potionUse','rootBurst','eliteRespawn'][sub],color:s.color,dir:1,life:.75,maxLife:.75});
    notify(s.name+' · '+s.tip);syncHud();
  }
  function interactExploration(s){
    if(!s||s.done||mapEditor.enabled||!explorationSites.includes(s))return false;
    if(state.auto){notify('关闭挂机后可互动');return true;}
    if(Math.abs(s.x-player.x-player.w/2)>=96){setClickMoveTarget({x:s.x,y:actorFloorY(platforms()[0])});clickMoveTarget.site=s;return true;}
    if(!player.onGround||player.platformId!==0){notify('请落地后互动');return true;}
    if(s.remaining){notify('击败守卫 · 剩余 '+s.remaining);return true;}
    if(s.cooldown){notify(s.name+' · '+Math.ceil(s.cooldown)+' 秒后恢复');return true;}
    if(s.kind==='terrain')useTerrain(s);
    else{inspectingSite=s;openPanel('explore');audio.sfx('zone',{volume:.45});}
    return true;
  }
  function explorationGold(secret){return Math.round((100+activeFieldMap().minLevel*3)*(secret?1+campLevel('stone')*.1:1));}
  function explorationPanel(){
    const s=inspectingSite,secret=s.kind==='secret',reward=explorationGold(secret);
    let [title,desc]=fieldEncounters[s.kind]||['暗墙裂缝','岩缝里透出一线蓝光。推开松动的岩板，背后似乎另有洞天。'];
    const choices={
      rescue:[['aid','包扎伤口','生命药剂 −1 · 孢子 +8'],['fight','护送回营','击败两只追兵 · 晶核 +1']],
      mine:[['iron','开采暗铁','暗铁 +10'],['core','剥离晶簇','晶核 +1']],
      ambush:[['fight','引出伏兵','击败三只伏兵 · 暗铁 +8']],
      stele:[['attack','烈焰刻印','攻击提升 60 秒'],['defense','守护刻印','防御提升 60 秒'],['repair','修复晶簇','暗铁 −4 · 双印 60 秒']],
      treasure:[['fight','引出寻宝怪','击败后获得 '+reward+' 金币']],
      trader:[['buy','购买药剂','金币 −40 · 生命药剂 +3'],['sell','出售孢子','孢子 −2 · 金币 +60']],
      secret:[['enter','推开岩板','进入隐秘洞室']]
    };
    let options=choices[s.kind];
    if(s.kind==='trial'){
      const record=state.exploration[state.fieldMapId];
      title='地脉守护';
      desc=guardTrial?'守护已暂停。离开晶簇或开启挂机也会结束本次挑战。':'60 秒内击退三波来敌。红圈预告来袭方向，晶簇内的敌人会持续侵蚀它。击退或击晕能打断侵蚀。晶簇无损通关可获称号「无瑕守护者」。';
      options=guardTrial?[['resume','继续守护','第 '+(guardTrial.wave+1)+' 波 · 晶簇 '+Math.floor(guardTrial.integrity)+'%'],['retreat','结束挑战','可在原地重试']]:
        [['guard',record.guardWins?'再次挑战':'开始守护',record.guardWins?'最佳 '+record.guardBest+' 秒 · 已守护 '+record.guardWins+' 次':'每张图首次守护成功 · 晶核 +2']];
    }
    if(secret&&s.entered){
      title='隐秘洞室';desc='微光沿着岩缝汇入石匣。可以直接取走宝藏，或将守藏者引到洞外，击败它赢得双倍金币和晶核。';
      options=[['chest','开启石匣',reward+' 金币 · 晶核 +1 · 首次无限模式刷新 +1'],['fight','挑战守藏者',reward*2+' 金币 · 晶核 +2 · 计入本图精英']];
    }
    if(s.bonus){title='复苏宝匣';desc='地脉已经完全复苏，岩壁深处凝出了新的晶核。';options=[['bonus','领取复苏奖励','晶核 +2']];}
    return {k:activeFieldMap().name,t:title,h:`<section class="explore-scene ${s.entered||s.bonus?'vault':s.kind}"><i aria-hidden="true"></i><p>${desc}</p></section><div class="explore-choices">${options.map(([id,label,detail])=>`<button data-explore="${id}"><b>${label}</b><span>${detail}</span></button>`).join('')}</div>`};
  }
  function handleExplorationAction(action){
    const s=inspectingSite;
    if(!s||s.done||s.remaining||state.auto)return;
    if(action==='enter'){s.entered=true;openPanel('explore');audio.sfx('break');return;}
    if(action==='aid'&&!state.inventory.potion){notify('需要一瓶生命药剂');return;}
    if(action==='buy'&&state.gold<40){notify('需要 40 金币');return;}
    if(action==='sell'&&state.spore<2){notify('需要 2 份孢子');return;}
    if(action==='repair'&&state.iron<4){notify('需要 4 份暗铁');return;}
    inspectingSite=null;$('#panel').close();
    if(s.kind==='trial'){
      if(action==='guard'&&!guardTrial&&state.exploration[state.fieldMapId].bonus&&recoveryPercent()===100){
        guardTrial={site:s,wave:0,remaining:0,wait:1.5,integrity:100,elapsed:0};
        audio.sfx('buff');notify('守住晶簇 · 靠近互动可退出');
      }else if(action==='retreat'&&guardTrial)finishGuard('已退出地脉守护');
      return;
    }
    if(action!=='fight'){completeExploration(s,action);return;}
    const map=activeFieldMap();s.remaining=s.kind==='ambush'?3:s.kind==='rescue'?2:1;
    for(let i=0;i<s.remaining;i++){
      const profile=i%2?map.secondary:map.primary,guardian=s.kind==='secret';
      const e=makeEnemy(s.x+[95,-120,180][i],guardian?'elite':profile.behavior);
      if(guardian){
        setMonsterMotion(e,map.primary.behavior==='mush'?map.primary:map.secondary);
        e.displayName=['守藏者 · 夜露','守藏者 · 根缚','守藏者 · 碎晶'][map.sub];
        e.level=map.minLevel+3;e.maxHp=e.hp=Math.round(370*(1+.11*(e.level-1)));
        e.damage=Math.round(10*(1+.05*(e.level-1)));e.maxPoise=e.poise=55+e.level*2;
      }else{
        applyMonsterProfile(e,profile);e.displayName=(s.kind==='treasure'?'寻宝怪':'守卫')+' · '+profile.name;
        e.maxHp=e.hp=Math.round(e.hp*(s.kind==='treasure'?2:1.3));
      }
      e.expedition=s;e.minX=s.x-220;e.maxX=s.x+220;e.patrolTargetX=s.x;
      enemies.push(e);burst(e.x,e.y,s.color,12);
    }
    audio.sfx('break');combatBanner={text:s.name,sub:'击败标记的敌人 · '+s.remaining+' 只',time:2.5};
  }
  function onExplorationKill(e){
    const s=e.expedition;
    if(!s.done&&--s.remaining===0)completeExploration(s,'fight');
  }
  function completeExploration(s,action){
    const record=state.exploration[activeFieldMap().id],secret=s.kind==='secret';
    let reward='';
    if(s.bonus){state.core+=2;reward='晶核 +2';record.bonus=true;offerGuardTrial();}
    else if(secret){const n=action==='fight'?2:1,gold=n*explorationGold(true);state.core+=n;state.gold+=gold;trackYield('core',n);trackYield('gold',gold);reward=gold+' 金币 · 晶核 +'+n;}
    else if(action==='aid'){state.inventory.potion--;state.spore+=8;reward='孢子 +8';}
    else if(action==='iron'){state.iron+=10;reward='暗铁 +10';}
    else if(action==='buy'){state.gold-=40;state.inventory.potion+=3;reward='生命药剂 +3';}
    else if(action==='sell'){state.gold+=60;state.spore-=2;reward='金币 +60';}
    else if(action==='repair'){state.iron-=4;player.buffs.attack=Math.max(60,player.buffs.attack);player.buffs.defense=Math.max(60,player.buffs.defense);reward='双重祝福 60 秒';}
    else if(s.kind==='stele'){player.buffs[action]=Math.max(60,player.buffs[action]);reward=action==='attack'?'烈焰刻印':'守护刻印';}
    else if(s.kind==='treasure'){const gold=explorationGold(false);state.gold+=gold;trackYield('gold',gold);reward=gold+' 金币';}
    else if(s.kind==='ambush'){state.iron+=8;trackYield('iron',8);reward='暗铁 +8';}
    else{state.core++;trackYield('core');reward='晶核 +1';}
    s.done=true;
    if(action==='chest'){record.chestRoll=true;reward+=' · 首次无限模式刷新 +1';}
    if(s.kind==='rescue')state.rescued=true;
    if(!s.bonus){const flag=secret?'secret':'event';record[flag]=true;markRecovery(action==='repair'?'repair':flag);
      const xp=gainXp((secret?90:55)+activeFieldMap().minLevel*3);reward+=' · '+xp+' EXP';
    }
    const text=s.name+' · '+reward;addChatMessage('system',text,'xp');notify(text);audio.sfx('level',{volume:.55});
    burst(s.x,platforms()[0].y-42,s.color,18);syncHud();save(false);
  }
  function drawExplorationMap(marker){
    for(const s of explorationSites)if(!s.done&&(s.kind!=='secret'||s.found))marker(s.x,platforms()[0].y-141,s.cooldown?'#786e65':s.color,s.kind==='terrain'?2:3);
  }
  function drawGuardTrial(){
    const {site,wave,wait,breached,elapsed,integrity,remaining}=guardTrial;
    const t=state.effectLevel==='reduced'?0:player.animTime,ground=actorFloorY(platforms()[0]);
    const color=breached?'#ff9971':site.color;
    ctx.save();ctx.translate(site.x,ground);
    fxHalo(0,-33,92,color,.34,74);
    fxRing(0,0,80,21,color,.93,2);
    fxRing(0,0,86,24,color,.88,2,0,-Math.PI/2,-Math.PI/2+Math.PI*2*integrity/100);
    if(breached)for(const e of enemies){
      if(!erodingCrystal(e,site))continue;
      const x=e.x+e.w/2-site.x,y=e.y+e.h*.6-ground;
      fxBeam(0,-58,x,y,-16,3,'#ff744a',.84);
      fxSpark(x,y,9+2*Math.sin(16*t),'#ffcf97',.96);
    }
    if(wait>0)for(const x of guardWaves[wave]){
      const pulse=.6+Math.cos(10*t)*.18;
      fxRing(x,0,38,11,'#ff744a',pulse,3);
      fxHalo(x,0,47,'#ff7948',pulse,15);
      fxSpark(x,-26+wait*7,14,'#ffe195',.94);
    }
    ctx.restore();
    // Keep the defense readout below the elite bar, even when the player chases a flank.
    ctx.save();ctx.translate(camera+W*.5,cameraY+H*.36);
    ctx.fillStyle='#172322ee';ctx.strokeStyle=color;ctx.lineWidth=1;
    ctx.beginPath();ctx.roundRect(-144,-16,288,35,8);ctx.fill();ctx.stroke();
    ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff1ca';
    ctx.fillText(`第 ${wave+1}/3 波`,-105,4);
    ctx.fillStyle=wait>0||breached?'#ffae76':site.color;
    ctx.fillText(wait>0?'来袭':breached?'被侵蚀':'剩 '+remaining+' 只',-39,4);
    ctx.fillStyle=elapsed>=50?'#ff9971':'#fff1ca';ctx.fillText(Math.ceil(60-elapsed)+' 秒',21,4);
    ctx.fillStyle=color;ctx.fillText('晶簇 '+Math.floor(integrity)+'%',94,4);
    ctx.fillStyle='#080d12';ctx.fillRect(-133,10,266,3);
    ctx.fillStyle=color;ctx.fillRect(-133,10,266*integrity/100,3);
    ctx.restore();
  }
  function drawExploration(){
    if(mapEditor.enabled)return;
    const y=platforms()[0].y+8,sub=activeFieldMap().sub;
    for(const s of explorationSites){
      if(s.done||!isWorldVisible(s.x,y,0,0,180))continue;
      const terrain=s.kind==='terrain',hidden=s.kind==='secret'&&!s.found,near=Math.abs(s.x-player.x-player.w/2)<96;
      const color=s.cooldown?'#b5a893':s.color,t=state.effectLevel==='reduced'?0:player.animTime;
      ctx.save();ctx.translate(s.x,y);drawGroundShadow(0,0,47,6);
      if(!hidden&&!s.cooldown)fxHalo(0,-27,64,color,.32+.08*Math.sin(t*3));
      if(s.kind==='trial')drawGrowth(art.landmark,crystalCrop,0,0,guardTrial?86:68);
      else if(s.kind==='rescue'||s.kind==='trader')drawCampNpc({id:s.kind==='rescue'?'hunter':'merchant',name:'',x:0,y:0,scale:.77});
      else{
        const image=terrain&&sub===0?art.decor:s.kind==='stele'?art.decor:s.kind==='treasure'||s.kind==='ambush'?art.loot:art.landmark;
        const lootCell=art.loot.naturalWidth/4;
        const crop=image===art.decor?[520,122,265,260]:image===art.loot?[3*lootCell,lootCell,lootCell,lootCell]:s.kind==='secret'?[52,153,370,217]:terrain&&sub===1?[462,149,390,222]:[1390,143,330,227];
        const [sx,sy,sw,sh]=crop,h=terrain?51:s.kind==='stele'?97:67,w=h*sw/sh;
        if(image.naturalWidth)ctx.drawImage(image,sx,sy,sw,sh,-w/2,-h,w,h);
      }
      if(!hidden&&guardTrial?.site!==s){
        const text=s.remaining?'剩余 '+s.remaining:s.cooldown?Math.ceil(s.cooldown)+' 秒':near&&!state.auto?'点击 · '+s.name:s.name;
        const top=-163,base=terrain?-55:-92;
        if(!s.cooldown){
          ctx.strokeStyle=color+'70';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,top+6);ctx.lineTo(0,base);ctx.stroke();
          fxSpark(0,base+3*Math.sin(t*4),8,color,1);
        }
        ctx.textAlign='center';ctx.font='bold 12px sans-serif';
        const w=ctx.measureText(text).width+18;
        ctx.fillStyle='#211811dd';ctx.strokeStyle=color;ctx.lineWidth=near?1.3:.7;
        ctx.beginPath();ctx.roundRect(-w/2,top-16,w,22,5);ctx.fill();ctx.stroke();
        ctx.fillStyle=color;ctx.fillText(text,0,top);
      }
      ctx.restore();
    }
    if(guardTrial)drawGuardTrial();
  }
  const ELITE_INTERVAL=300,BOSS_INTERVAL=1000;
  let monsterCycle=[];
  function nextChapterMonster(){
    if(!monsterCycle.length){
      const profiles=chapterMaps(combatChapter()).flatMap(home=>[home.primary,home.secondary].map(p=>({...p,home})));
      monsterCycle=shuffle([...new Map(profiles.map(p=>[p.home.gearLevel+'-'+p.id,p])).values()]);
    }
    return monsterCycle.pop();
  }
  function spawnChapterThreat(){
    const run=state.run,boss=run.defeated>=run.bossDue;
    if(!boss&&run.defeated<run.eliteDue)return;
    // A single warning bar is shared. Overlapping waves wait for the previous threat.
    if(enemies.some(e=>!e.dead&&(e.type==='elite'||e.type==='boss')))return;
    const i=combatChapter(),chapter=chapterDefs[i],x=player.x+(player.dir<0?-310:260);
    const home=boss?chapterMaps(i).at(-1):pick(chapterMaps(i));
    const e=makeEnemy(x,boss?'boss':'elite',0,home);
    if(boss){
      e.displayName=chapter.boss;e.maxHp=e.hp=Math.round(e.hp*(1+i*.9));bossAnimationArt();
    }else{
      const profile=pick([home.primary,home.secondary]);
      e.displayName=profile.name+' · 精英';setMonsterMotion(e,profile);
    }
    enemies.push(e);
    effects.push({x:e.x,y:e.floorY-70,dir:1,kind:'eliteRespawn',life:1.2,maxLife:1.2,color:chapter.accent});
    combatBanner={text:boss?'章节首领降临':'精英现身',sub:e.displayName+' · '+(e.x>player.x?'右侧 →':'← 左侧'),time:3};
  }
  function spawnForest(){
    enemies=[];
    if(temporaryHunt()){spawnElite();return;}
    const map=activeFieldMap(),slots=[],p=platforms()[0],platformId=0,seed=map.seed,[min,max]=platformEnemyRange(p),count=min+Math.floor(seeded(seed)*(max-min+1));enemySpawnPositions(p,count,seed).forEach(x=>slots.push({platformId,x}));
    monsterCycle=[];
    shuffle(slots).forEach(({platformId,x},index)=>{const monster=inEndless()?nextChapterMonster():seeded(map.seed+index*7)<map.dominant?map.primary:map.secondary,e=applyMonsterProfile(makeEnemy(x,monster.behavior,platformId,monster.home),monster);enemies.push(e);});
    if(inEndless()){spawnChapterThreat();return;}
    ensureQuestElite();
    if(channelState().eliteReady)spawnElite(false);
  }
  function enemySpawnPositions(p,count,seed){
    const step=(p.w-130)/count;
    return Array.from({length:count},(_,i)=>p.x+65+step*(i+.4+.2*seeded(seed+i*19)));
  }
  const platformEnemyRange=p=>p.kind==='ground'?(inEndless()?[60,90]:[30,60]):p.sizeClass==='large'?[4,8]:p.sizeClass==='medium'?[2,5]:[1,3];
  const regularMob=e=>!e.expedition&&(e.type==='mush'||e.type==='moth');
  function spawnReinforcement(){
    const map=activeFieldMap(),p=platforms()[0],alive=enemies.filter(e=>!e.dead&&e.platformId===0);
    if(alive.filter(regularMob).length>=platformEnemyRange(p)[1])return;
    // Sample more gaps in crowded rooms, keeping new enemies away from the player.
    const candidates=enemySpawnPositions(p,Math.max(12,alive.length+1),Date.now()+enemies.length*31);
    let x,best=-1;
    for(const sample of candidates){
      const pos=inEndless()?sample+lapShift(sample,player.x):sample;
      if(Math.abs(pos-player.x)<140)continue;
      let gap=Infinity;
      for(const e of alive){
        const distance=Math.abs(pos-e.x);
        gap=Math.min(gap,inEndless()?Math.min(distance,Math.abs(zoneWidth-distance)):distance);
      }
      if(gap>best){best=gap;x=pos;}
    }
    const monster=inEndless()?nextChapterMonster():Math.random()<map.dominant?map.primary:map.secondary;
    enemies.push(applyMonsterProfile(makeEnemy(x,monster.behavior,0,monster.home),monster));
    effects.push({x,y:p.y-34,dir:1,kind:'respawn',life:.7,maxLife:.7,color:(map.theme||chapterDefs[map.chapter]).accent});
    soundAt('respawn',x,monster.behavior,.7);
  }
  function temporaryHunt(){
    return state.zone==='forest'&&!state.unlockedFieldMaps.includes(state.fieldMapId);
  }
  function bountyTarget(){
    const line=channelState(),b=line.bounty;
    return line.eliteReady&&(b?.status==='available'||b?.status==='active')?b.mapId:null;
  }
  function issueBounty(line,map=activeFieldMap()){
    if(['available','active'].includes(line.bounty?.status))return;
    const def=pick(bountyDefs);
    delete state.trackedTasks.bounty;
    line.bounty={id:def.id,status:'available',mapId:map.id,location:map.name};
    syncHud();save(false);
  }
  const offer=$('#bountyOffer');
  function showBountyOffer(){
    if(practice){offer.hidden=true;return;}
    const b=channelState().bounty;
    const visible=running&&b?.status==='available'&&!b.dismissed&&bountyTarget()&&!$('#panel').open&&!draftOpen()&&!mapEditor.enabled&&!touchDraft;
    offer.hidden=!visible;
    if(!visible)return;
    const today=new Date().toLocaleDateString('en-CA');
    const limited=state.bountyDaily.date===today&&state.bountyDaily.count>=3;
    const key=b.id+b.mapId+limited;
    if(offer.dataset.key===key)return;
    offer.dataset.key=key;
    const def=bountyDefs.find(item=>item.id===b.id);
    offer.innerHTML=`<div><strong>精英悬赏 · ${def.name}</strong><span>${b.location}${state.unlockedFieldMaps.includes(b.mapId)?'':' · 临时通行'}</span>
      <small>${def.reward}</small></div>
      <button data-decline>暂不接取</button><button data-accept ${limited?'disabled':''}>${limited?'今日已满':'接取并传送'}</button>`;
  }
  offer.onclick=event=>{
    const b=channelState().bounty;
    if(b?.status!=='available')return;
    if(event.target.closest('[data-decline]')){b.dismissed=true;offer.hidden=true;save(false);}
    else if(event.target.closest('[data-accept]'))acceptBounty();
  };
  function acceptBounty(){
    refreshChannelElite();
    const b=channelState().bounty,target=bountyTarget();
    if(!target)return;
    if(b.status==='active'){travelToBounty(b,target);return;}
    const today=new Date().toLocaleDateString('en-CA');
    if(state.bountyDaily.date!==today)state.bountyDaily={date:today,count:0};
    if(state.bountyDaily.count>=3){notify('今日悬赏接取次数已用完 · 明日重置');return;}
    b.status='active';state.bountyDaily.count++;state.tasksCollapsed=false;
    travelToBounty(b,target);
    const def=bountyDefs.find(item=>item.id===b.id);
    notify(`已接取悬赏 · ${def.name}`);
    addChatMessage('system',`悬赏目标 · ${b.location} · 今日 ${state.bountyDaily.count}/3`,'xp');
    syncHud();save(false);
  }
  function travelToBounty(b,target){
    if(!state.unlockedFieldMaps.includes(target)&&!temporaryHunt())b.returnMap=state.zone==='forest'?state.fieldMapId:null;
    $('#panel').close();clearControls();offer.hidden=true;
    if(state.zone!=='forest'||inEndless()||state.fieldMapId!==target)enterZone('forest',110,false,target,false);
    else spawnElite();
    const elite=enemies.find(e=>e.type==='elite'&&!e.expedition&&!e.dead);
    if(elite){
      const left=elite.x>zoneWidth/2;
      player.x=left?elite.x-165:elite.x+elite.w+125;player.dir=left?1:-1;
      player.laneOffset=elite.laneOffset;player.y=elite.floorY-player.h;
      player.autoTarget=null;clickMoveTarget=null;player.vx=player.vy=0;camera=targetCameraX();miniMapDue=true;
    }
  }
  function grantBountyMilestone(){const tier=[...bountyMilestones].reverse().find(item=>state.bountiesCompleted>=item.count);if(!tier)return;const before=state.cosmetics.icons.includes(tier.icon);unlockCosmetic('icon',tier.icon);if(!before)addChatMessage('system',`赏金猎人里程碑 · 解锁「${iconData[tier.icon].name}」`,'xp');}
  function completeBounty(){const bounty=channelState().bounty;if(!bounty)return;if(bounty.status!=='active'){if(bounty.status==='available'){bounty.status='expired';addChatMessage('system','精英已被击败 · 未接取的悬赏已过期','alert');}return;}const def=bountyDefs.find(item=>item.id===bounty.id);for(const key of ['gold','core','iron','spore'])trackYield(key,def[key]);state.gold+=def.gold;state.core+=def.core;state.iron+=def.iron;state.spore+=def.spore;gainXp(def.xp);state.bountiesCompleted++;bounty.status='claimed';grantBountyMilestone();audio.sfx('level');notify(`悬赏完成 · ${def.name}`);addChatMessage('system',`悬赏完成 · ${def.name} · ${def.reward}（累计 ${state.bountiesCompleted}）`,'xp');}
  function ensureQuestElite(){
    if(inEndless()||state.eliteKills||state.quests.elite.status!=='active'||state.quests.elite.eliteKilled)return;
    const line=channelState();
    if(!line.eliteReady){
      line.eliteReady=true;line.eliteRespawnAt=0;line.eliteExpiresAt=Date.now()+1800000;
    }
    spawnElite();
  }
  function spawnElite(){
    if(state.zone!=='forest'||inEndless()||enemies.some(e=>e.type==='elite'&&!e.expedition&&!e.dead))return;
    const line=channelState(),map=activeFieldMap(),p=platforms()[0];
    if(bountyTarget()&&bountyTarget()!==map.id)return;
    const quest=!state.eliteKills&&state.quests.elite.status==='active';
    const positions=enemySpawnPositions(p,5,Date.now());
    const elite=makeEnemy(quest?positions[0]:positions[Math.floor(positions.length/2)],'elite',0);
    elite.displayName=`${map.primary.name} · 精英`;setMonsterMotion(elite,map.primary);
    if(quest){
      elite.level=clamp(state.level+2,map.minLevel,map.maxLevel);
      elite.maxHp=elite.hp=Math.round(1240*(1+.11*(elite.level-1)));
      elite.damage=Math.round(10*(1+.05*(elite.level-1)));
      elite.maxPoise=elite.poise=90+(elite.level-1)*3;
    }
    if(!line.eliteExpiresAt)line.eliteExpiresAt=Date.now()+1800000;
    enemies.push(elite);
    effects.push({x:elite.x,y:p.y-70,dir:1,kind:'eliteRespawn',life:1.2,maxLife:1.2,color:chapterDefs[map.chapter].accent});
    combatBanner={text:'精英威胁出现',sub:`${elite.displayName} · 注意重击预警`,time:2.6};issueBounty(line);
  }
  function makeEnemy(x,type,platformId=0,home){
    const stats={mush:[42,7,30,36],moth:[34,6,32,28],elite:[620,22,96,128],boss:[420,10,112,116]}[type];
    const foothold=platforms()[platformId]||platforms()[0];x=fieldX(x,foothold.x+18,foothold.x+foothold.w-stats[2]-18);
    const edgeMin=inEndless()?x-zoneWidth/2:foothold.x+12,edgeMax=inEndless()?x+zoneWidth/2:foothold.x+foothold.w-stats[2]-12,
      wideGround=foothold.kind==='ground'&&state.zone==='forest'&&Math.random()<.28,groundRadius=220+Math.random()*850,minX=foothold.kind==='ground'?(wideGround?edgeMin:Math.max(edgeMin,x-groundRadius)):edgeMin,maxX=foothold.kind==='ground'?(wideGround?edgeMax:Math.min(edgeMax,x+groundRadius)):edgeMax,depth=state.zone==='forest'?Math.floor((inEndless()?x+lapShift(x,zoneWidth/2):Math.max(0,x))/800):state.zone==='boss'?5:0,rank=type==='elite'||type==='boss'?3:type==='moth'?1:0,variance=Math.floor(Math.random()*3)-1,map=home||maps[state.zone],
      level=type==='boss'?map.maxLevel:type==='elite'?map.maxLevel+Math.min(0,variance):clamp(map.minLevel+depth+rank+variance,map.minLevel,map.maxLevel),hp=Math.round(stats[0]*(1+(level-1)*.11)*(type==='elite'||type==='boss'?10:1)),damage=Math.max(1,Math.round(stats[1]*(1+(level-1)*.05))),baseXp={mush:12,moth:13,elite:55,boss:130}[type],xpReward=Math.round(baseXp*(1+(level-1)*.07));
    const maxPoise=type==='elite'||type==='boss'?Math.round(90+(level-1)*3):0,laneOffset=(state.zone==='forest'||state.zone==='boss')&&foothold.kind==='ground'?GROUND_LANE_MIN+Math.random()*(GROUND_LANE_MAX-GROUND_LANE_MIN):0,floorY=actorFloorY(foothold,laneOffset);
    return {x,home:home?.id,y:type==='moth'?floorY-92:floorY-stats[3],floorY,laneOffset,platformId,minX,maxX,homeX:x,patrolTargetX:minX+Math.random()*Math.max(1,maxX-minX),patrolTargetLane:GROUND_LANE_MIN+Math.random()*(GROUND_LANE_MAX-GROUND_LANE_MIN),patrolPause:Math.random()*.8,widePatrol:wideGround,w:stats[2],h:stats[3],level,xpReward,hp,maxHp:hp,damage,type,vx:0,dir:-1,hit:0,hitDuration:.32,stun:0,slow:0,hpLosses:[],healthLayer:maxPoise?3:1,poiseBroken:false,maxPoise,poise:maxPoise,dead:false,phase:Math.random()*6,soundStep:Math.random(),attackCd:.4+Math.random(),debuffCd:type==='boss'?4:0,debuffIndex:0,attackTime:0,attackDuration:.48,attackHitPending:false,animState:'idle',animStateTime:0,animTime:Math.random()};
  }
  function chooseEnemyPatrolTarget(enemy){const {minX:min,maxX:max}=enemy;enemy.patrolTargetX=min+Math.random()*Math.max(0,max-min);enemy.patrolTargetLane=GROUND_LANE_MIN+Math.random()*(GROUND_LANE_MAX-GROUND_LANE_MIN);enemy.patrolPause=.25+Math.random()*1.1;}
  function setMonsterMotion(enemy,profile){
    enemy.profileId=profile.id;
    enemy.monsterId=profile.motionId||profile.id;
    const animation=monsterAnimations[enemy.monsterId]||defaultMonsterAnimation;
    enemy.attackDuration=animation.attackDuration;enemy.hitDuration=animation.hitDuration;
    monsterArt(enemy.monsterId);monsterAnimationArt(enemy.monsterId);
  }
  function applyMonsterProfile(enemy,profile){enemy.displayName=profile.name;setMonsterMotion(enemy,profile);enemy.role=profile.role;enemy.maxHp=enemy.hp=Math.round(enemy.maxHp*(profile.hp||1));enemy.damage=Math.max(1,Math.round(enemy.damage*(profile.damage||1)));enemy.speedMult=profile.speed||1;enemy.artScale=profile.scale||1;enemy.hue=profile.hue||0;enemy.damageTaken=profile.damageTaken||1;enemy.statusAttack=profile.statusAttack||'';enemy.poisonous=!!profile.poisonous;return enemy;}
  function applyEnemyStatus(enemy){if(enemy.statusAttack==='slow')player.buffs.slow=Math.max(player.buffs.slow,3);if(enemy.statusAttack==='armorBreak')player.buffs.armorBreak=Math.max(player.buffs.armorBreak,4);}
  function beginBossRoom(){
    spawnBoss();
    combatBanner={text:'高危首领战',sub:`目标 · 击败${chapterDefs[state.activeBossChapter].boss}`,time:3.2};
  }
  function spawnBoss(){const chapter=chapterDefs[state.activeBossChapter],boss=makeEnemy(620,'boss',0);boss.displayName=chapter.boss;boss.maxHp=boss.hp=Math.round(boss.maxHp*(1+state.activeBossChapter*.9));if(huntRank){boss.maxHp=boss.hp=Math.round(boss.hp*(1+.55*huntRank));boss.damage=Math.round(boss.damage*(1+.2*huntRank));boss.displayName+=' · 回响 '+huntRank;}bossAnimationArt();enemies=!huntRank&&state.bossCleared.includes(chapter.id)?[]:[boss];}
  function grantEliteMilestone(){
    const tier=[...eliteMilestones].reverse().find(item=>state.eliteKills>=item.count);if(!tier)return;
    const before=state.cosmetics.titles.includes(tier.title);unlockCosmetic('title',tier.title);unlockCosmetic('icon',tier.icon);if(!before)addChatMessage('system',`精英猎杀里程碑 · 解锁「${titleData[tier.title].name}」与「${iconData[tier.icon].name}」`,'xp');
  }
  // Only the strongest contact in a cluster drives the camera and the brief hit pause.
  let impactAge=1,impactDir=1,impactForce=0;
  function hitImpulse(dir,force){
    if(impactAge<.085&&force<=impactForce)return;
    if(impactAge>=.085||impactAge===0){
      const pause=clamp((force-.4)*.045,.006,.05);
      hitStop=Math.max(hitStop,state.effectLevel==='reduced'?pause*.45:pause);
      if(force>=1.15&&impactAge>0)haptic(force>=1.4?21:12);
    }
    impactAge=0;impactForce=force;impactDir=dir;
    shake=Math.max(shake,force*force*2.6);
  }
  // Each hit holds its own white segment for 0.12s, then drains over 0.2s.
  function enemyTrailHp(e){
    let hp=e.hp;
    for(const loss of e.hpLosses)hp+=loss.amount*Math.min(1,loss.time/.2);
    return hp;
  }
  function damageEnemy(e,amount,knock=0,critical=false,weight=1){
    if(e.dead)return false;
    if(practice)practice.damage+=Math.max(0,amount);
    player.lastCombatAt=Date.now();
    e.hpLosses.push({amount:Math.min(e.hp,amount),time:.32});
    e.hp=Math.max(0,e.hp-amount);
    if(e.maxPoise)uiTick=0;
    e.hit=e.hitDuration||.32;e.hitDir=Math.sign(knock)||player.dir;e.hitWeight=weight;
    if(e.hp>0&&e.maxPoise&&e.attackHitPending){
      // Keep a braced windup on its original clock and footprint until staggered.
      e.vx=0;
    }else{
      e.animState='hit';e.animStateTime=0;e.attackHitPending=false;e.attackTime=0;e.vx=e.poiseBroken?0:knock;
    }
    const left=combatViewX();
    if(e.x+e.w>=left&&e.x<=left+BASE_W&&e.y+e.h>=0&&e.y<=H)hitImpulse(e.hitDir,weight);
    soundAt('enemyHit',e.x+e.w/2,e.type,e.type==='boss'||e.type==='elite'?1:.72,{weapon:state.weapon,critical,weight});
    if((e.type==='elite'||e.type==='boss')&&e.hp>0){const nextLayer=Math.max(1,Math.ceil(e.hp/e.maxHp*3));if(nextLayer<e.healthLayer){e.healthLayer=nextLayer;shake=10;audio.sfx('break');effects.push({x:e.x+e.w/2,y:e.y+e.h/2,dir:1,kind:'eliteRespawn',life:.7,maxLife:.7,color:'#b9bcc4'});notify(`${e.type==='boss'?'首领':'精英'}生命层破碎 · 剩余 ${nextLayer} 层`);}}
    if(e.hp<=0){
      if(practice){
        if(practice.immortal){e.hp=e.maxHp;e.hpLosses=[];e.healthLayer=e.maxPoise?3:1;}
        else{e.dead=true;e.deathTime=e.deathDuration=.65;e.deathFade=.3;soundAt('enemyDeath',e.x+e.w/2,e.type);}
        return true;
      }
      e.dead=true;
      if(e.expedition?.kind==='trial'){defeatTrialEnemy(e);return true;}
      onCardKill(e);
      if(e.expedition)onExplorationKill(e);e.deathFade=(e.type==='boss'||e.type==='elite') ? .3 : .22;e.deathTime=(e.hitDuration||.32)+e.deathFade;e.deathDuration=e.deathTime;player.autoFailed.clear();player.autoTargetTime=0;if(state.weapon==='sword'&&talentRank('bloodRush')){player.dashCd=Math.max(0,player.dashCd-.12*talentRank('bloodRush'));shortenSkills(.08*talentRank('bloodRush'));}if(state.weapon==='staff'&&talentRank('seedDrain')){healStaff(Math.ceil(state.maxHp*.006*talentRank('seedDrain')));state.mp=Math.min(state.maxMp,state.mp+talentRank('seedDrain'));}soundAt('enemyDeath',e.x+e.w/2,e.type,1); const names={mush:e.displayName||'穴居菌生体',moth:e.displayName||'浮游菌生体',elite:e.expedition?e.displayName:'菌脉异变体',boss:e.displayName||chapterDefs[state.activeBossChapter].boss};if(state.codex[names[e.type]]!==undefined)state.codex[names[e.type]]=true;
      const reward={mush:[2,1,6],moth:[1,2,8],elite:[8,5,32],boss:[12,8,90]}[e.type],xpRate=mapXpMultiplier();
      // Fractional loot grants a chance at an extra independent roll, not a duplicate of the first item.
      const loot=endlessMultiplier('loot'),rolls=loot%1?Math.floor(loot+Math.random()):loot;
      const iron=reward[0]*rolls,spore=reward[1]*rolls;
      state.iron+=iron;state.spore+=spore;
      trackYield('kills');trackYield('iron',iron);trackYield('spore',spore);
      if(state.zone==='forest'){
        const map=activeFieldMap(),n=1+(inEndless()?state.run.defeated:state.fieldKills[map.id]||0);
        if(e.type==='mush'||e.type==='moth'){
          if(campLevel('warehouse')&&n%10===0){state.warehouse.iron+=campLevel('warehouse');trackYield('stored',campLevel('warehouse'));}
          if((inEndless()||recoveryPercent(map)>=75)&&n%20===0){state.core+=rolls;trackYield('core',rolls);addChatMessage('system','复苏矿脉 · 晶核 +'+rolls,'xp');}
        }
      }
      const earnedXp=gainXp(e.xpReward,true);addChatMessage('system',`击败 Lv.${e.level} ${names[e.type]} · 获得 ${earnedXp} EXP${xpRate<1?` · 地图经验 ${Math.round(xpRate*100)}%`:''}`,'xp');spawnGold(e,reward[2]);spawnPotion(e);
      for(let i=0;i<rolls;i++){spawnGear(e);spawnOre(e);spawnMushroomCap(e);spawnVenom(e);}
      if(inEndless()){
        if(regularMob(e)){
          state.run.defeated++;respawns.push(.8+Math.random()*.8);
        }else{
          const boss=e.type==='boss',cores=(boss?3:1)*rolls;
          state.run[e.type+'Due']+=boss?BOSS_INTERVAL:ELITE_INTERVAL;
          state.core+=cores;trackYield('core',cores);
          notify('无限 · '+e.displayName+' · 晶核 +'+cores);
        }
        spawnChapterThreat();
      }else if(e.type==='elite'&&e.expedition){markRecovery('elite');}
      else if(e.type==='elite'){const line=channelState();state.core+=1;trackYield('core');state.eliteKills++;markRecovery('elite');line.eliteReady=false;line.eliteExpiresAt=0;line.eliteRespawnAt=Date.now()+7200000;player.buffs.eliteBlessing=120;completeBounty();grantEliteMilestone();notify(`全地图播报 · 菌脉异变精英已被击败 · 菌脉增益 120 秒`);addChatMessage('system',`全地图播报 · ${state.playerName} 击败菌脉异变精英（累计 ${state.eliteKills}）`,'alert');save(false);}
      else if(e.type==='boss'){const chapter=chapterDefs[state.activeBossChapter];state.core+=3;trackYield('core',3); state.bossDefeated=true;if(!state.bossCleared.includes(chapter.id))state.bossCleared.push(chapter.id);stabilizeChapter(chapter);state.questStage=Math.max(state.questStage,3);unlockRoute(chapterMaps(state.activeBossChapter).at(-1));if(!huntRank)announceInfinity(state.activeBossChapter,'章节通关 · 无限任务已开启','点击左侧「当前任务」接取 · 三步解锁本章无限图');addChatMessage('system',`章节首领讨伐成功 · ${chapter.boss}`,'alert'); save(false);}
      else notify(`击败 ${names[e.type]} · 获得材料`);
      if(state.zone==='forest'&&!inEndless()&&(e.type==='mush'||e.type==='moth')){
        const map=activeFieldMap();state.fieldKills[map.id]=(state.fieldKills[map.id]||0)+1;
        advanceMapActivity(map,'hunt');if(state.fieldKills[map.id]===FIELD_KILL_GOAL){markRecovery('clear');save(false);}
        advanceInfinity(e,reward);
      }
      if(state.zone==='forest'&&state.quests.scouting.status==='active'&&(e.type==='mush'||e.type==='moth'))state.quests.scouting.kills=(state.quests.scouting.kills||0)+1;
      if(state.quests.ecology.status==='active'&&e.type==='mush')state.quests.ecology.mush=(state.quests.ecology.mush||0)+1;
      if(state.quests.ecology.status==='active'&&e.type==='moth')state.quests.ecology.moth=(state.quests.ecology.moth||0)+1;
      if(!inEndless()&&state.quests.elite.status==='active'&&e.type==='elite'&&!e.expedition)state.quests.elite.eliteKilled=true;
      if(!inEndless()&&state.quests.boss.status==='active'&&e.type==='boss')state.quests.boss.bossKilled=true;
      burst(e.x+e.w/2,e.y+e.h/2,'#f3cf78',18);refreshQuests();syncHud();
    }
    return true;
  }
  function gainXp(n,applyMapPenalty=false){
    const earned=Math.max(1,Math.round(n*(player.buffs.xp>0?2:1)*(applyMapPenalty?mapXpMultiplier():1)))*(applyMapPenalty?endlessMultiplier('xp'):1);state.xp+=earned;trackYield('xp',earned);if(applyMapPenalty)state.proficiency+=state.auto?.08:.125;
    if(applyMapPenalty&&state.proficiency>=4&&state.proficiency-(state.auto?.08:.125)<4)notify('熟练度达到 4 · 下轮选卡额外刷新一次');
    while(state.level<MAX_LEVEL&&state.xp>=xpNeeded(state.level)){state.xp-=xpNeeded(state.level);state.level++;state.maxHp+=12;state.maxMp+=6;state.mp=state.maxMp;state.hp=state.maxHp;state.attack+=2;if(state.level<=MAX_TALENT_POINTS)state.talentPoints++;audio.sfx('level');notify(`探险者等级提升至 ${state.level}${state.level<=MAX_TALENT_POINTS?' · 获得 1 天赋点':''}${state.level<=35?' · 技能点 +1':''}`);addChatMessage('system',`等级提升 · 当前等级 ${state.level}${state.level<=MAX_TALENT_POINTS?' · 天赋点 +1':''}${state.level<=35?' · 技能点 +1':''}`);}if(state.level>=MAX_LEVEL)state.xp=0;refreshQuests();return earned;
  }
  const defensePower=(hero=state,buffs=player.buffs)=>hero.defense+equippedDefense(hero.equipment)+(buffs.defense>0||buffs.talentGuard>0?4:0)+(buffs.eliteBlessing>0?5:0);
  function playerHit(amount,from,sourceType='',attacker=null){
    if(player.inv>0||player.dash>0)return;player.lastCombatAt=Date.now(); const reduced=Math.max(1,amount-defensePower()),critical=Math.random()<.08,incoming=Math.max(1,Math.round(reduced*(classBuff()&&trained(4,3,2)?.8:1)*(1-.02*talentRank('vitality'))*(critical?1.6:1)*(player.buffs.armorBreak>0?1.4:1))),absorbed=Math.min(incoming,player.shield),dealt=incoming-absorbed;
    if(attacker&&inRetaliationRange(attacker)){
      const previous=player.retaliation?player.retaliation.previous:player.autoTarget;
      player.retaliation={attacker,previous,until:player.animTime+1,returnDir:player.retaliation?.returnDir};
    }
    const blocked=absorbed>0&&!dealt,dir=from<player.x+player.w/2?1:-1;
    const weight=blocked?.5:clamp((sourceType==='boss'?1.25:sourceType==='elite'?1.12:.86)+Math.min(.23,dealt/state.maxHp)+(critical?.25:0),.5,1.5);
    player.shield-=absorbed;state.hp-=dealt;if(practice?.life)state.hp=Math.max(1,state.hp);player.inv=sourceType==='elite'?.9:.7;
    player.hitDir=dir;player.hitWeight=weight;player.hurtTime=blocked?0:.26;
    damageFlash=blocked?0:state.effectLevel==='reduced'?.16:.32;
    if(dealt){
      comboCount=Math.floor(comboCount*.75);
      if(!comboCount)comboPeak=comboTimer=0;
      addDamageNumber(player.x+player.w/2,player.y-4,dealt,critical,true,player);
      player.vx=dir*(sourceType==='elite'?0:sourceType==='boss'?80:180);
      hitImpulse(dir,weight);
      if(weight<1.15)haptic(12);
    }
    audio.sfx('playerHit',{type:sourceType,critical,weight,blocked});
    effects.push({x:player.x+player.w/2-dir*13,y:player.y+player.h*.38,kind:'playerHit',dir,blocked,critical,weight,life:.34,maxLife:.34,color:'#ff795e'});
    if(state.hp<=0){audio.sfx('enemyDeath',{type:'boss',volume:.7});state.hp=state.maxHp;if(handleAutoDeath()){syncHud();return;}enterZone(state.zone,110); notify(state.zone==='forest'?'探险者倒下，已在地图中央复苏':'探险者倒下，已在最近落脚点复苏');}
    syncHud();
  }
  function burst(x,y,color,count){count=Math.max(1,Math.ceil(count*(state.effectLevel==='reduced'?.32:.6)));for(let i=0;i<count;i++)particles.push({x,y,vx:(Math.random()-.5)*180,vy:(Math.random()-.8)*180,life:.55+Math.random()*.3,color});const limit=state.effectLevel==='reduced'?42:90;if(particles.length>limit)particles.splice(0,particles.length-limit);}
  function attackPower(hero=state,buffs=player.buffs){
    const route=hero.routes[hero.weapon],talents=hero.talents[hero.weapon];
    const routeBonus=route===(hero.weapon==='sword'?'melee':'burst')?8:0;
    const power=hero.attack+hero.enhance*3+equippedAttack(hero.equipment)+(buffs.attack>0?6:0)+(buffs.eliteBlessing>0?10:0)+routeBonus;
    return Math.max(1,Math.round(power*(buffs.swordFury>0?1.25:1)*(1+.02*(talents?.foundation||0)+.05*(talents?.awakening||0))*(buffs.weakness>0?.6:1)*(hero===state?endlessMultiplier('power'):1)));
  }
  function spawnGold(e,total){const count=clamp(Math.ceil(total/8),1,6),base=Math.floor(total/count),extra=total-base*count;for(let i=0;i<count;i++)drops.push({kind:'gold',x:e.x+e.w/2,y:e.y+e.h/2,vx:(Math.random()-.5)*150,vy:-170-Math.random()*90,value:base+(i===0?extra:0),floorY:e.floorY-8,life:0,collectAt:3+Math.random()*2,spin:Math.random()*6});}
  function collectDrop(d){
    d.picked=true;
    if(state.zone==='forest')advanceMapActivity(activeFieldMap(),'collect');
    if(d.kind==='potion'){if(state.quests.loot.status==='active')state.quests.loot.potions=(state.quests.loot.potions||0)+1;usePotion(d.potion);}
    else if(d.kind==='gear'){const salvaged=receiveGearDrop(d.gear);state.fieldLoot++;recordLoot(d.gear,salvaged);collectGearCodex(d.gear);burst(d.x,d.y,d.color,5+gearQualityOrder.indexOf(d.gear.quality)*4);if(state.quests.armament.status==='active')state.quests.armament.gear=(state.quests.armament.gear||0)+1;if(state.quests.loot.status==='active')state.quests.loot.gear=(state.quests.loot.gear||0)+1;audio.sfx('level',{volume:.55});addChatMessage('system',salvaged?`自动分解 · ${gearName(d.gear)} · 暗铁 +${salvaged}`:`${state.equipment[d.gear.slot]===d.gear?'自动穿戴':'获得'}${gearQualities[d.gear.quality].name}装备 · ${gearName(d.gear)}`,'xp');}
    else if(d.kind==='ore'){
      const stock=state.ores[d.key]??=[0,0,0],ore=forge.materials[d.key];
      stock[0]+=d.value;oreRevision++;trackYield('ores',d.value);
      burst(d.x,d.y,d.color,5);
      if(stock[0]===d.value||!state.auto)addChatMessage('system',`初级${ore.name} · Lv.${ore.set.level} ×${d.value}`,'xp');
    }
    else if(d.kind==='mushroomCap'){state.inventory.mushroomCap++;trackYield('cap');audio.sfx('coin',{volume:.55});burst(d.x,d.y,'#d9a76f',7);notify('获得锻造材料 · 蘑菇盖');addChatMessage('system','材料掉落 · 蘑菇盖','xp');}
    else if(d.kind==='venom'){state.inventory.venom++;trackYield('venom');audio.sfx('coin',{volume:.55});burst(d.x,d.y,'#8fdb50',8);notify('获得锻造材料 · 毒液');addChatMessage('system','材料掉落 · 毒液','xp');}
    else{state.gold+=d.value;trackYield('gold',d.value);if(state.quests.loot.status==='active')state.quests.loot.gold=(state.quests.loot.gold||0)+d.value;audio.sfx('coin',{volume:.65});burst(d.x,d.y,'#ffd55d',5);}
  }
  function collectPendingDrops(){
    if(!drops.length)return;
    for(const d of drops)if(!d.picked)collectDrop(d);
    drops=[];refreshQuests();save(false);
  }
  function spawnPotion(e){const chance=e.type==='boss'?1:e.type==='elite'?.65:.3;if(Math.random()>chance)return;const type=pick(['hp','hp','mp','mp','attack','defense','exp','xp']),data=potionData[type];drops.push({kind:'potion',potion:type,color:data.color,x:e.x+e.w/2,y:e.y+e.h/2,vx:(Math.random()-.5)*130,vy:-210-Math.random()*60,floorY:e.floorY-10,life:0,collectAt:1.2+Math.random()*.8,spin:Math.random()*6});}
  function spawnOre(e){
    if(e.scout||state.zone==='camp')return;
    const boss=e.type==='boss',elite=e.type==='elite';
    if(!boss&&!elite&&Math.random()>=.45)return;
    const map=e.home?fieldMapById(e.home):state.zone==='boss'?chapterMaps(state.activeBossChapter).at(-1):activeFieldMap();
    const pool=forge.drops(map,e.profileId||map.primary.id,e.level);
    if(!pool.length)return;
    drops.push({kind:'ore',key:pick(pool),value:boss?60:elite?24:4+Math.floor(Math.random()*5),color:'#8ae6cf',
      x:e.x+e.w/2,y:e.y+e.h/2,vx:(Math.random()-.5)*140,vy:-210,floorY:e.floorY-10,life:0,collectAt:1.4,spin:Math.random()*6});
  }
  function spawnGear(e){
    const first=!inEndless()&&!state.firstWeaponDrop&&state.quests.armament.status!=='claimed'&&state.zone==='forest'&&state.fieldMapId==='c1s1m1'&&state.fieldKills.c1s1m1===4;
    if(first)state.firstWeaponDrop=true;
    const needsGear=['armament','loot'].some(id=>state.quests[id].status==='active'&&!state.quests[id].gear)&&!drops.some(d=>d.kind==='gear');
    const chance=first||e.type==='boss'?1:e.type==='elite'?.5:needsGear?.16:.02;
    if(Math.random()>=chance)return;
    const slot=first?'weapon':pick(e.type==='boss'?gearSlotOrder:['weapon','offhand','helmet','charm','armor','armor','boots']);
    const roll=first?0:Math.random();
    const job=roll<.8?state.weapon:Object.keys(gearJobs).filter(id=>id!==state.weapon)[roll<.9?0:1];
    const gear=createGear(slot,first?'rare':rollQuality(e.type),job,forge.dropLevel(e.level));
    gearSheet(gear.setId);
    drops.push({kind:'gear',gear,color:gearQualities[gear.quality].color,x:e.x+e.w/2,y:e.y+e.h/2,vx:(Math.random()-.5)*120,vy:-235-Math.random()*45,floorY:e.floorY-12,life:0,collectAt:2+Math.random(),spin:Math.random()*6});}
  function spawnMushroomCap(e){if(e.type!=='mush'||Math.random()>.2)return;drops.push({kind:'mushroomCap',color:'#d9a76f',x:e.x+e.w/2,y:e.y+e.h/2,vx:(Math.random()-.5)*120,vy:-215-Math.random()*50,floorY:e.floorY-10,life:0,collectAt:1.5+Math.random()*.8,spin:Math.random()*6});}
  function spawnVenom(e){if(!e.poisonous||Math.random()>.2)return;drops.push({kind:'venom',color:'#8fdb50',x:e.x+e.w/2,y:e.y+e.h/2,vx:(Math.random()-.5)*120,vy:-220-Math.random()*45,floorY:e.floorY-10,life:0,collectAt:1.5+Math.random()*.8,spin:Math.random()*6});}
  function usePotion(type){const data=potionData[type];if(type==='hp')state.hp=Math.min(state.maxHp,state.hp+Math.ceil(state.maxHp*.35));if(type==='mp')state.mp=Math.min(state.maxMp,state.mp+Math.ceil(state.maxMp*.4));if(type==='attack')player.buffs.attack=15;if(type==='defense')player.buffs.defense=15;if(type==='exp')gainXp(20+state.level*5);if(type==='xp')player.buffs.xp=20;effects.push({x:player.x+player.w/2,y:player.y+22,dir:1,kind:'potionUse',life:.75,maxLife:.75,color:data.color});burst(player.x+player.w/2,player.y+28,data.color,12);audio.sfx('potion');notify(`拾取 ${data.name} · 已自动使用`);syncHud();}
  function useInventoryItem(id){const item=quickItemData[id];if(!item||quickItemCount(id)<=0){notify(item?`${item.name} 数量不足`:'无法使用该道具');return;}if(id==='potion'){if(state.hp>=state.maxHp){notify('生命值已满');return;}state.inventory.potion--;state.hp=Math.min(state.maxHp,state.hp+Math.ceil(state.maxHp*.35));effects.push({x:player.x+player.w/2,y:player.y+22,dir:1,kind:'potionUse',life:.75,maxLife:.75,color:potionData.hp.color});burst(player.x+player.w/2,player.y+28,potionData.hp.color,12);audio.sfx('potion');notify('使用生命药剂 · 恢复 35% 生命');save(false);syncHud();return;}}
  function useQuickItem(slot){const id=state.quickItems[slot];if(!id){notify(`道具格 ${slot+1} 尚未绑定`);return;}useInventoryItem(id);}
  const passiveStart=()=>trained(4,2,2)?6:8;
  const finisherStep=()=>trained(6,2,2)?80:100;
  const classBuff=()=>Math.max(player.buffs.swordFury,player.buffs.staffGrace,player.buffs.bowFocus)>0;
  function branchShield(share,duration){
    player.shield=Math.max(player.shield,Math.ceil(state.maxHp*share));
    player.shieldTime=Math.max(player.shieldTime,duration);
  }
  function triggerClassPassive(){
    const time=(comboCount<50?4:6)+runBoost('passive')+(trained(4,2,1)?2:0)+(evolved(4,0)?4:0);
    if(trained(4,3,0))state.hp=Math.min(state.maxHp,state.hp+Math.ceil(state.maxHp*.06));
    if(trained(4,4,0)){
      for(const e of enemies)if(!e.dead&&!e.maxPoise&&Math.abs(e.x-player.x)<180)e.stun=Math.max(1,e.stun);
    }
    if(trained(4,4,1))state.mp=Math.min(state.maxMp,state.mp+Math.ceil(state.maxMp*.2));
    if(trained(4,4,2))player.dashCd=0;
    if(evolved(4,1))player.skillCd.fill(0);
    if(state.weapon==='bow')player.buffs.bowFocus=time;
    if(state.weapon==='sword')player.buffs.swordFury=time;
    if(state.weapon==='staff'){
      player.buffs.staffGrace=time;
      state.mp=Math.min(state.maxMp,state.mp+(activeRoute()==='support'?32:20));
    }
    battleCue(player.x+player.w/2,player.y-120,buffData[state.weapon].name+' · '+time+' 秒',weaponData[state.weapon].color);
    syncHud();
  }
  const attackTargetCaps={slash:1,orb:1,arrow:1,cleave:3,wave:5,spin:6,dash:4,jobBlade:12,orbBig:2,rootBurst:4,nova:6,meteor:8,rain:8,divine:12,starfallPulse:12};
  const skillTargetCaps={sword:[3,5,6,4,12],staff:[2,4,6,8,12],bow:[3,28,8,1,12]};
  const attackGroup=(maxTargets)=>({maxTargets,targets:new Set()});
  function combatMods(kind){return ({cleave:{knock:85,stun:.25},wave:{knock:120,slow:.9},spin:{knock:55,stun:.7},dash:{knock:180,stun:.45},orbBig:{slow:1.5},rootBurst:{knock:18},nova:{knock:95,slow:1.4},meteor:{knock:170,stun:1.1},rain:{slow:2,stun:.2}}[kind]||{});}
  function poiseDamage(kind,elite){const base=({cleave:15,wave:20,spin:25,dash:32,orbBig:24,rootBurst:38,nova:30,meteor:48,heavy:19,split:21,shard:9,divine:85,rain:22,starfallPulse:36}[kind]||7);return base*(elite&&state.weapon==='sword'?1+.12*talentRank('breaker'):1);}
  const POISE_BREAK_TIME=4,POISE_EMPTY_TIME=.4;
  function damagePoise(e,kind,critical,factor=1){
    if(!e.maxPoise||e.dead||e.poiseBroken)return;
    const elite=e.type==='elite',puncture=elite&&state.weapon==='bow'&&critical?1+.35*talentRank('puncture'):1;
    e.poise=Math.max(0,e.poise-poiseDamage(kind,elite)*puncture*factor*(player.buffs.swordFury>0?1.3:1)*(gearAffix('break')?1.35:1));
    if(e.poise>0)return;
    e.poiseBroken=true;e.stun=POISE_BREAK_TIME;e.vx=0;e.laneMoving=false;
    e.attackTime=0;e.attackHitPending=false;e.animState='hit';
    shake=14;audio.sfx('break',{skill:true});
    if(elite&&state.weapon==='sword'&&talentRank('domination')){state.hp=Math.min(state.maxHp,state.hp+Math.ceil(state.maxHp*.12));player.dashCd=0;}
    effects.push({x:e.x+e.w/2,y:e.y+e.h/2,dir:1,kind:'eliteRespawn',life:1,maxLife:1,color:'#d8fff6'});
    burst(e.x+e.w/2,e.y+e.h/2,'#d8fff6',24);
    notify((elite?'精英硬直击破 · 进入虚弱 ':'首领硬直击破 · 僵直 ')+POISE_BREAK_TIME+' 秒');
  }
  function updateEnemyMeters(e,elapsed){
    if(!e.hpLosses.length&&!e.poiseBroken)return;
    for(let i=e.hpLosses.length-1;i>=0;i--)if((e.hpLosses[i].time-=elapsed)<=0)e.hpLosses.splice(i,1);
    if(e.poiseBroken&&!e.dead){
      e.coreFlash=Math.max(0,(e.coreFlash||0)-elapsed);
      e.stun=Math.max(0,e.stun-elapsed);
      if(e.stun<1e-8){e.stun=0;e.poiseBroken=false;uiTick=0;}
      e.poise=e.maxPoise*(1-Math.min(1,e.stun/(POISE_BREAK_TIME-POISE_EMPTY_TIME)));
    }
    if(e.maxPoise)renderEnemyBars(e);
  }
  let comboPeak=0,comboBurst=0,comboDecay=0,perfectSlow=0;
  const comboBonuses={10:'攻速 +5%',20:'技能恢复 +15%',30:'暴击 +8%',75:'技能伤害 +20%'};
  const comboFinisher={sword:'天穹剑阵',staff:'星辉共振',bow:'追风连矢'};
  function battleCue(x,y,text,color){
    effects.push({kind:'battleCue',x,y,text,color,life:.85,maxLife:.85});
  }
  function triggerFinisher(e){
    const cx=e.x+e.w/2;
    battleCue(cx,enemyBarY(e)-28,hasJob()?skillNames()[4]:comboFinisher[state.weapon],'#ffe280');
    const group={...attackGroup(12),passive:true,finisher:true,bonus:trained(6,2,0)?1.25:1,
      poise:trained(6,3,1)?2:1,guaranteed:evolved(6,0)};
    if(trained(6,3,2))branchShield(.15,3);
    if(trained(6,4,0))player.buffs.weakness=player.buffs.slow=player.buffs.armorBreak=player.buffs.lost=0;
    if(trained(6,4,2))comboTimer=8;
    if(evolved(6,1)){player.skillCd.fill(0);state.mp=state.maxMp;}
    if(hasJob()){
      if(state.weapon==='bow'){
        group.aim=cx;
        group.element=['lightning','frost'][skillPath(6)[4]];
        if(group.element){group.aimLane=e.floorY;group.maxTargets=Infinity;}
      }
      audio.skill(state.weapon,4,jobSkillUpgraded());
      castSkill(4,group);
    }else if(state.weapon==='bow'){
      chaseVolley(e,5,.8,group);
    }
    else addAttack({kind:state.weapon==='sword'?'jobBlade':'nova',x:cx-170,y:e.floorY-160,w:340,h:215,laneY:e.floorY,damage:attackPower()*3.5,dir:player.dir,color:'#d9fff1',life:.75,maxLife:.75,maxTargets:8,stun:.45,group});
  }
  function countHit(e){
    comboCount++;comboTimer=Math.max(comboTimer,e.dead?4:3);comboDecay=0;
    if(comboCount<=comboPeak)return;
    comboPeak=comboCount;
    const counters=player.talentCounters;
    if(state.weapon==='bow'){
      if(comboCount%15===0&&talentRank('barrage'))chaseVolley(e,3,.6);
      if(comboCount%30===0&&talentRank('skyNet')){
        for(const group of bowCasts(attackGroup(12)))addAttack({x:combatViewX(),y:0,w:BASE_W,h:H,life:1.2,maxLife:1.2,
          damage:attackPower()*1.15,dir:player.dir,color:'#d7e58a',kind:'rain',vx:0,slow:3,stun:.8,gearProc:true,group});
      }
    }else{
      const sword=state.weapon==='sword',echo=talentRank(sword?'resonance':'starEcho');
      if(echo&&comboCount%(25-echo*2)===0)counters.echo=true;
      const prison=talentRank('prison');
      if(sword&&prison&&comboCount%(25-prison*2)===0)counters.prison=true;
      if(!sword&&talentRank('absoluteZero')&&comboCount%15===0)counters.freeze=true;
    }
    const passive=comboCount===passiveStart()||comboCount%50===0,finisher=comboCount%finisherStep()===0;
    if(!passive&&!finisher&&!comboBonuses[comboCount]&&comboCount%75)return;
    const x=player.x+player.w/2,y=player.y+28,color=weaponData[state.weapon].color;
    audio.sfx(comboCount>=50?'level':'buff',{volume:.55,skill:true});
    burst(x,y,color,comboCount>=50?24:10);
    effects.push({kind:'buffAura',x,y,dir:1,color,life:.6,maxLife:.6});
    if(comboCount<=30&&comboBonuses[comboCount])battleCue(x,y-106,comboBonuses[comboCount],color);
    if(passive)triggerClassPassive();
    if(comboCount%75===0)comboBurst=5;
    if(finisher)triggerFinisher(e);
  }
  function nextComboBonus(){
    const next=n=>n*(1+Math.floor(comboPeak/n));
    const threshold=Math.min(...[passiveStart(),10,20,30,next(50),next(75),next(finisherStep())].filter(n=>n>comboPeak));
    const label=threshold%finisherStep()===0?(hasJob()?skillNames()[4]:comboFinisher[state.weapon]):
      threshold===passiveStart()||threshold%50===0?buffData[state.weapon].name:threshold%75===0?comboBonuses[75]:comboBonuses[threshold];
    return `再 ${threshold-comboCount} 连 · ${label}`;
  }
  function tickCombo(dt){
    comboBurst=Math.max(0,comboBurst-dt);
    comboTimer=Math.max(0,comboTimer-dt);
    if(comboCount&&comboTimer===0&&(comboDecay-=dt)<=0){
      comboCount=Math.floor(comboCount*.8);comboDecay=.16;
      if(!comboCount){comboPeak=0;player.talentCounters.echo=player.talentCounters.prison=player.talentCounters.freeze=false;}
    }
  }
  function skillLink(a,e){
    if(a.group.skill===undefined||a.talentEcho)return 1;
    const mark=e.markUntil>e.animTime?e.mark:null;
    const sigil=a.kind==='orbBig'?'灼印':a.kind==='nova'?'雷痕':null,fire=a.kind==='meteor';
    const reaction=mark==='剑痕'&&a.kind==='wave'?'剑痕引爆':mark==='风印'&&a.kind==='rain'?'风印引爆':
      (['灼印','雷痕'].includes(mark)&&fire||mark==='灼热'&&sigil)?'元素共鸣':mark==='雷缚'&&fire?'雷缚引爆':null;
    if(reaction){
      e.mark=null;
      const x=e.x+e.w/2,color=state.weapon==='bow'?'#ffe280':state.weapon==='staff'?'#a6deff':'#97ffe2';
      burst(x,e.y+e.h/2,color,16);
      if(!a.group.reacted){
        a.group.reacted=true;
        if(mark==='风印'&&a.h<H&&!state.auto){a.wind=true;player.dashCd=0;}
        battleCue(x+(Math.sign(x-player.x-player.w/2)||player.dir)*96,enemyBarY(e)-22,reaction,color);audio.sfx('break',{volume:.52,skill:true});
      }
      return 1.7;
    }
    if(mark==='剑痕'&&a.kind==='spin'||mark==='风印'&&a.kind==='split')return 1.35;
    const next=a.kind==='cleave'?'剑痕':a.kind==='heavy'?'风印':sigil?sigil:fire?'灼热':a.kind==='rootBurst'&&(runSkill(3)||a.group.branch?.markTime)?'雷缚':null;
    if(next){e.mark=next;e.markUntil=e.animTime+4+(a.group.branch?.markTime||0);}
    else if(mark&&a.group.branch?.markTime)e.markUntil=Math.max(e.markUntil,e.animTime+4+a.group.branch.markTime);
    return 1;
  }
  function coreHit(a,e){
    if(!e.poiseBroken)return false;
    const cx=e.x+e.w/2,cy=e.y+e.h*.6;
    // A travelling projectile hits the front edge before it reaches the target's centre.
    return (a.vx||a.x<cx+12&&a.x+a.w>cx-12)&&a.y<cy+12&&a.y+a.h>cy-12;
  }
  const hitWeights={arrow:.54,orb:.68,rain:.62,starfallPulse:.74,slash:.9,wave:.78,spin:.87,cleave:1.12,dash:1.18,orbBig:.86,fireSeal:1.24,rootBurst:.72,returnBolt:1.16,nova:.79,meteor:1.45,jobBlade:1.32,triple:.56,heavy:1.15,split:.98,shard:.58,divine:1.5};
  // Normalize lane depth separately so the center matches the projected impact ellipse.
  const divineDistance=(a,e)=>Math.hypot((e.x+e.w/2-a.x-a.w/2)/(a.w/2),(e.floorY-a.laneY)/RAIN_REACH);
  function divineWave(a){
    const shadow=a.group.shadow;
    const shock=a.element==='lightning'&&{...a,kind:'shock',element:null,damage:a.damage*.4,hits:new Set(),
      group:{...a.group,targets:new Set(),triggered:true}};
    for(const e of enemies){
      if(e.dead)continue;
      const distance=divineDistance(a,e);
      if(distance<=.4||distance>1.5)continue;
      if(!shock){
        if(!e.chill||!shadow)e.chillShadow=shadow;
        e.chill=3;e.slow=Math.max(e.slow,3);
      }else{
        resolveAttackHit(shock,e);
        effects.push({kind:'divineArc',x:a.x+a.w/2,y:a.laneY-28,enemy:e,shadow,life:.24,maxLife:.24});
      }
    }
  }
  function resolveAttackHit(a,e){
    const firstTarget=!a.group.targets.has(e);
    a.hits.add(e);a.group.targets.add(e);
    if(state.auto&&e===player.autoTarget)player.autoTargetTime=0;
    const branch=a.group.branch||{};
    const skill=a.group.skill!==undefined||a.group.finisher===true;
    const resist=e.type==='boss'?.45:e.type==='elite'?.65:1,critical=a.group.guaranteed||a.kind==='heavy'&&branch.sure||Math.random()<criticalChance(skill)+(a.criticalBonus||0)+(branch.crit||0);
    const core=coreHit(a,e),vulnerable=e.poiseBroken?1.5:1,rawDefense=(e.type==='boss'?.35:e.type==='elite'?.42:e.enraged?.78:1)*(e.damageTaken||1);
    const armorPierce=state.weapon==='bow'&&critical?.04*talentRank('armorPierce'):0,defense=rawDefense+Math.max(0,1-rawDefense)*armorPierce;
    const ratio=e.hp/e.maxHp,controlled=e.stun>0||e.slow>0;
    // Check the incoming mark before skillLink replaces it.
    const shockCombo=a.kind==='rootBurst'&&e.mark==='灼印'&&e.markUntil>e.animTime;
    const bonus=(classBuff()&&trained(4,2,0)?1.1:1)*(a.group.finisher&&e.maxPoise&&trained(6,4,1)?1.35:1)*(ratio<.5?1+(branch.execute||0):1)*(controlled?1+(branch.controlled||0):1)*(regularMob(e)?1:1+(branch.elite||0))*skillLink(a,e)*(comboBurst>0&&a.group.skill<4?1.2:1)*(core?1.25:1);
    let damage=a.damage*bonus*(critical?criticalMultiplier(skill):1)*vulnerable*defense*gearHitBonus(a,e),knock=a.dir*(a.knock||13),stun=a.stun;
    if(branch.pull)knock=clamp((a.x+a.w/2-e.x-e.w/2)*4,-branch.pull,branch.pull);
    if(state.weapon==='sword'){
      const cap=2*talentRank('bleed');
      if(a.kind==='cleave'&&a.group.evo===2)knock=(Math.sign(e.x+e.w/2-a.x-a.w/2)||a.dir)*245;
      if(a.kind==='spin'&&a.group.evo===2)knock=clamp((a.x+a.w/2-e.x-e.w/2)*4,-290,290);
      if(ratio<=.3&&talentRank('execution'))damage*=1.45;
      if(controlled)damage*=1+.05*talentRank('impact');
      if(cap){
        damage*=1+.025*Math.min(cap,e.swordWounds||0);
        e.swordWounds=Math.min(cap,(e.swordWounds||0)+1);
      }
    }else if(state.weapon==='staff'){
      if(a.radii){
        if(a.slammed)knock=(Math.sign(e.x+e.w/2-a.x-a.w/2)||a.dir)*155;
        else if(!branch.pull)knock=a.dir*8;
      }
      if(e.slow>0)damage*=1+.05*talentRank('frostSpread');
      if(shockCombo)stun+=1;
      if(e.slow>0&&e.stun>0&&talentRank('frozenBloom'))damage*=1.35;
      if(a.kind==='meteor'&&talentRank('gravity')){
        const dx=a.impactX-(e.x+e.w/2),limit=36*talentRank('gravity');
        knock=clamp(dx*3.8,-limit,limit);
      }
    }else{
      if(skill&&ratio<=.5)damage*=1+.05*talentRank('weakpoint');
      if(a.kind==='rain'&&a.group.evo===2&&e.maxPoise)damage*=1.6;
      if(a.kind==='divine')knock=(Math.sign(e.x+e.w/2-a.x-a.w/2)||a.dir)*215;
      if(skill&&Math.abs(e.x+e.w/2-(player.x+player.w/2))>210)damage*=1+.04*talentRank('steadyAim');
      if(critical&&ratio>=.8&&talentRank('headshot'))damage*=1.6;
      const snare=talentRank('snare');
      if(snare){
        e.snareHits=player.animTime-e.lastArrowTime<=1.5?e.snareHits+1:1;
        e.lastArrowTime=player.animTime;
        if(e.snareHits===3){e.snareHits=0;stun=Math.max(stun,.4+.12*snare);}
      }
    }
    const dealt=Math.max(1,Math.round(damage));
    const weight=clamp((a.slammed?1.48:hitWeights[a.kind]||1)+(critical?.32:0)+(e.hp<=dealt?.15:0)-(a.talentEcho?.2:0),.5,1.5);
    if(!damageEnemy(e,dealt,knock*resist,critical,weight))return;
    if(a.kind==='split'||a.kind==='shard')splitArrow(a,e);
    if(firstTarget&&!a.talentEcho){
      const x=e.x+e.w/2,laneY=e.floorY;
      if(a.kind==='orbBig'&&a.group.seal){
        const radius=a.group.wide?99:84;
        addAttack({kind:'fireSeal',x:x-radius,y:laneY-110,w:radius*2,h:120,laneY,dir:a.dir,
          damage:attackPower()*.95*(1+(branch.sealPower||0)),color:'#ff9446',life:1,maxLife:1,delay:.45,
          group:{...attackGroup(6),passive:true,echo:a.group.evo===1?.7:0}});
      }
      if(a.kind==='rootBurst'&&a.group.shape){
        addAttack({kind:'returnBolt',x:x-29,y:laneY-82,w:58,h:90,laneY,dir:a.dir,spikeTarget:e,
          damage:attackPower()*2.1*.6*a.group.bonus,color:'#adeaff',life:.66,maxLife:.66,delay:.18,
          group:{...attackGroup(1),passive:true}});
      }
    }
    if(a.group.finisher&&!a.group.triggered){
      a.group.triggered=true;
      if(trained(6,2,1))stun+=1;
      if(trained(6,3,0)){
        const x=a.group.shadow&&a.kind==='divine'?a.x+a.w/2:e.x+e.w/2;
        addAttack({kind:'nova',x:x-115,y:e.floorY-145,w:230,h:160,laneY:e.floorY,
          damage:attackPower()*1.5,dir:a.dir,color:'#fff1af',life:.55,maxLife:.55,
          group:{...attackGroup(8),passive:true,shadow:a.group.shadow,bonus:a.group.shadowPower}});
      }
    }
    if(a.group.skill!==undefined&&!a.group.linked&&!a.talentEcho&&!a.group.shadow){
      if(branch.heal)state.hp=Math.min(state.maxHp,state.hp+Math.ceil(state.maxHp*branch.heal));
      if(branch.mana)state.mp=Math.min(state.maxMp,state.mp+branch.mana);
      if(branch.shield)branchShield(branch.shield,3);
      if(state.weapon==='staff'&&a.group.skill<3&&(branch.mana||branch.heal||branch.shield)){
        effects.push({kind:'impactReturn',x:e.x+e.w/2,y:e.y+e.h/2,branch,skill:a.group.skill,life:.65,maxLife:.65});
      }
      if(branch.dodge)player.dashCd=Math.max(0,player.dashCd-branch.dodge);
      a.group.linked=true;
      if(a.kind==='spin'&&runSkill(1))launchWave(80,{...attackGroup(4),passive:true},true);
      const cool=a.kind==='dash'?0:a.kind==='split'||a.kind==='orbBig'?2:-1;
      if(cool>=0&&runSkill(cool))player.skillCd[cool]=Math.max(0,player.skillCd[cool]-1);
    }
    if(!a.gearProc&&!a.talentEcho&&!a.group.passive&&(a.group.comboHits||0)<5){
      a.group.comboHits=(a.group.comboHits||0)+1;countHit(e);
    }
    if(core){
      e.coreFlash=.18;
      if(a.group.skill!==undefined&&!a.group.coreHit){a.group.coreHit=true;burst(e.x+e.w/2,e.y+e.h*.6,a.group.shadow?bowFX.shadowColor:'#fff6aa',16);}
    }
    addDamageNumber(e.x+e.w/2,enemyBarY(e)+9,dealt,critical,false,e);damagePoise(e,a.kind,critical,(a.kind==='rain'&&a.group.evo===2||a.kind==='heavy'&&a.group.evo===1?2:a.group.poise||1)*(1+(branch.poise||0)));
    gearOnHit(a,e,dealt,critical);
    if(state.weapon==='sword'){
      if(controlled&&talentRank('guard'))player.buffs.talentGuard=Math.max(player.buffs.talentGuard,1+.35*talentRank('guard'));
      if(player.buffs.swordFury>0)state.hp=Math.min(state.maxHp,state.hp+Math.max(1,Math.round(dealt*.03)));
      if(e.swordWounds&&talentRank('lifesteal'))state.hp=Math.min(state.maxHp,state.hp+Math.max(1,Math.round(dealt*.006*talentRank('lifesteal'))));
    }
    if(state.weapon==='staff'&&stun>0&&talentRank('frostArmor'))player.buffs.talentGuard=Math.max(player.buffs.talentGuard,1+.4*talentRank('frostArmor'));
    if(state.weapon==='bow'&&critical&&!a.group.shadow)shortenSkills(.08*talentRank('mobileHunter')+.4*talentRank('endless'));
    if(a.element&&divineDistance(a,e)<=.4&&!e.dead){
      const control=a.element==='frost'?'frozen':'paralyzed';
      if(!e[control]||!a.group.shadow)e.controlShadow=a.group.shadow;
      e[control]=2;e.vx=0;e.attackTime=0;e.attackHitPending=false;e.animState='hit';
    }
    if(!e.poiseBroken)e.stun=Math.max(e.stun,stun*resist,e.frozen||0,e.paralyzed||0);
    if((a.nodes||a.radii&&a.group.evo===2)&&!e.poiseBroken&&stun>0){
      e.paralyzed=Math.max(e.paralyzed||0,stun*resist);e.controlShadow=false;
    }
    if(e.stun>0&&e.attackHitPending){e.attackTime=0;e.attackHitPending=false;e.animState='hit';}
    e.slow=Math.max(e.slow,a.slow*resist);
    const kind=state.weapon==='bow'?'impactPierce':state.weapon==='staff'?'impactMagic':'impactSlash';
    const orb=a.kind==='orb',x=orb?(a.dir>0?e.x:e.x+e.w):e.x+e.w/2-a.dir*e.w*.18,y=orb?a.y+a.h/2:e.y+e.h*.48;
    if(a.kind==='orbBig')soundAt('fireBurst',x,'staff',a.talentEcho?.5:.85);
    const impactLife=orb?.18:a.kind==='orbBig'?.5:.34,impactSkill=a.kind==='fireSeal'?0:a.kind==='returnBolt'?1:a.kind==='starfallPulse'&&!a.gearProc?4:a.group.skill;
    effects.push({weight,critical,shadow:a.group.shadow,attackKind:a.kind,skill:impactSkill,group:kind==='impactMagic'?a.group:null,talentEcho:a.talentEcho,x,y,ground:e.floorY,dir:a.dir,kind,life:impactLife,maxLife:impactLife,color:a.color,
      stopped:!a.target&&(a.kind==='arrow'||a.kind==='orbBig'||a.group.targets.size>=a.group.maxTargets),travel:(x-a.originX)*a.dir,offset:a.y+a.h/2-y});
  }
  const bossDebuffs=[['weakness','虚弱',7,'#c57aff'],['lost','迷失',4,'#ff5e9d'],['slow','迟缓',6,'#6edbff'],['armorBreak','破甲',7,'#ff765e']];
  function castBossDebuff(e){const [key,name,duration,color]=bossDebuffs[e.debuffIndex%bossDebuffs.length];e.debuffIndex++;e.attackCd=Math.max(e.attackCd,.8);player.buffs[key]=duration;effects.push({x:player.x+player.w/2,y:player.y+28,dir:1,kind:'buffAura',life:1,maxLife:1,color});burst(player.x+player.w/2,player.y+26,color,18);audio.sfx('enemyAttack');notify(`腐根诅咒 · ${name} ${duration} 秒`);addChatMessage('system',`首领施加负面状态 · ${name}`,'alert');renderBuffs();}
  function scaleAttack(spec,sx,sy=sx){
    spec.x-=spec.w*(sx-1)*.5;
    spec.y-=spec.h*(sy-1)*(['meteor','rootBurst','rain'].includes(spec.kind)?1:.5);
    spec.w*=sx;spec.h*=sy;
  }
  const releaseDelay=.04;
  const contactDelay={slash:releaseDelay,cleave:releaseDelay,spin:releaseDelay,dash:releaseDelay,jobBlade:.085,rootBurst:.075,nova:.09,rain:.15,starfallPulse:.15};
  const chainBeats=[.54,.83,1.12],stormBeats=[.4,.55,.71,.94],stormRadii=[.27,.42,.62,1];
  const chainLength=270;
  const staffArea=(skill,control,orbit=0)=>1+(skill&&player.buffs.staffGrace>0?.2:0)+.06*talentRank('overgrowth')+.04*orbit+(control?.04*talentRank('frostNova'):0);
  const chainReach=slot=>chainLength*(1+(skillBranchEffects(slot).range||0))*staffArea(true,slot.level>=2||talentRank('ice')||talentRank('vinePrison')||player.talentCounters.freeze||activeRoute()==='support');
  function applySkillShape(spec,group){
    const {kind}=spec,{evo}=group;
    if(group.branch?.range)scaleAttack(spec,1+group.branch.range);
    if(group.shape||kind==='spin'&&evo===1){
      if(kind==='nova')scaleAttack(spec,1.25);
      if(kind==='spin'){
        const waves=evo===1?3:2;
        spec.ticks=waves;spec.nextTick=1;spec.life=spec.maxLife=.34*waves;
        spec.damage*=.7;
        if(evo===1)scaleAttack(spec,1.25);
      }
    }
    if(evo===2){
      if(kind==='cleave'||kind==='dash'){
        spec.damage*=kind==='cleave'?1.45:1.5;group.poise=kind==='dash'?1.8:2;
      }
      if(kind==='cleave'){
        spec.x=player.x+player.w/2-spec.w;spec.w*=2;spec.knock=245;
        effects.push({kind:'spin',x:player.x+player.w/2,y:player.y+28,dir:spec.dir,color:spec.color,life:.5,maxLife:.5});
      }
      if(kind==='wave'){scaleAttack(spec,1.6,1.2);spec.stun+=1;}
      if(kind==='spin')spec.stun=1;
      if(kind==='orbBig'){spec.stun=1.6;spec.damage*=1.3;}
      if(kind==='rootBurst'){spec.stun+=1.6;group.poise=2;}
      if(kind==='nova')spec.stun=2;
      if(kind==='meteor'){scaleAttack(spec,1.3);spec.damage*=1.6;}
    }
  }
  function addAttack(spec){
    const group=spec.group||attackGroup(spec.maxTargets||attackTargetCaps[spec.kind]||1),kind=spec.kind;
    spec.damage*=group.bonus||1;
    spec.stun=spec.stun||0;spec.slow=spec.slow||0;
    if(group.skill!==undefined)applySkillShape(spec,group);
    spec.stun+=group.branch?.stun||0;spec.slow+=group.branch?.slow||0;
    if(group.branch?.knock)spec.knock=(spec.knock||13)+group.branch.knock;
    if(spec.vx&&group.branch?.speed)spec.vx*=1+group.branch.speed;
    if(state.weapon==='sword'){
      const control=talentRank('control'),lost=1-state.hp/state.maxHp;
      spec.damage*=1+.05*talentRank('damage')+.04*talentRank('frenzy')*lost;
      spec.knock=(spec.knock||13)*(1+.12*control);spec.stun+=.06*control;
      if(kind==='wave'){
        const wave=talentRank('wave');
        if(spec.dir<0)spec.x-=spec.w*.08*wave;
        spec.damage*=1+.05*wave;spec.w*=1+.08*wave;spec.vx*=1+.05*wave;
        if(!group.prepared)group.maxTargets+=talentRank('piercingQi');
      }
      if(kind==='spin'){
        const storm=talentRank('bladeStorm');scaleAttack(spec,1+.08*storm);spec.life*=1+.06*storm;spec.maxLife=spec.life;
      }
      if(!group.prepared){
        const style=kind==='wave'?'wave':kind==='spin'||kind==='dash'?'control':'blade';
        group.flow=player.talentRhythm&&player.talentRhythm!==style ? .03*talentRank('battleFlow') : 0;
        player.talentRhythm=style;
      }
      spec.damage*=1+group.flow;
      if(player.counterReady&&talentRank('counter')){spec.damage*=1+.12*talentRank('counter');player.counterReady=false;}
      if(group.prison)spec.stun=Math.max(spec.stun,2);
      if(activeRoute()==='control'){spec.slow=Math.max(spec.slow,1.1);spec.stun=Math.max(spec.stun,.22);}
    }else if(state.weapon==='staff'){
      const ice=talentRank('ice'),wood=talentRank('wood'),stellar=['nova','meteor','starfallPulse'].includes(kind);
      const orbit=stellar?talentRank('orbit'):0;
      if(!group.prepared&&kind!=='orb')group.maxTargets+=talentRank('iceLance')+orbit;
      spec.damage*=1+.04*wood+(stellar?.05*talentRank('star'):0)+(group.season===2?.06*talentRank('seasons'):0);
      spec.slow+=.25*ice+(group.season===0?.2*talentRank('seasons'):0);
      spec.stun+=.06*ice+.04*talentRank('vinePrison');
      if(group.freeze)spec.stun=Math.max(spec.stun,1.8);
      if(activeRoute()==='support'){spec.slow=Math.max(spec.slow,1.5);spec.stun=Math.max(spec.stun,.38);}
      if(spec.h<H)scaleAttack(spec,staffArea(group.skill!==undefined,spec.stun||spec.slow,orbit));
      if(ice>Math.max(wood,talentRank('star')))spec.color='#8edcff';else if(wood>=talentRank('star')&&wood)spec.color='#78d18a';
    }else{
      if(spec.vx)spec.vx*=1+.05*talentRank('speed');
      spec.slow+=.08*talentRank('barbed');
      if(kind==='rain'){
        const trap=talentRank('trap'),storm=talentRank('storm');
        spec.damage*=1+.06*storm;spec.slow+=.2*trap;
        if(spec.h<H){
          const stormForm=group.evo===1,hunt=group.evo===2;
          const width=1+.08*trap+(group.swift?.2:0);
          scaleAttack(spec,hunt?width*.62:width,1+.05*trap);
          spec.arrowsPerWave=stormForm?15:group.empowered?12:9;
          spec.ticks=stormForm||storm?3:group.shape?2:1;
          if(stormForm)spec.slow+=1;
          spec.life=spec.maxLife=spec.life+.08*storm+.14*(spec.ticks-1);
          if(spec.ticks>1){
            spec.damage*=(stormForm?1.75:group.shape?1.4:1)/spec.ticks;
            spec.nextTick=1;
          }
        }
      }
    }
    group.prepared=true;
    if(kind==='rain'&&spec.h<H)spec.x=fieldX(spec.x,0,zoneWidth-spec.w);
    const attack={delay:contactDelay[kind]||0,laneY:player.y+player.h,originX:player.x+player.w/2,...spec,group,hits:new Set()};
    if(group.shadow)attack.color=bowFX.shadowColor;
    if(attack.nodes){
      attack.x=attack.originX-(attack.dir>0?0:attack.w);
      // Keep three distinct contacts, snapping each third of the path to a nearby foe.
      const step=attack.w/3;
      attack.nodes=chainBeats.map((_,i)=>{
        const mid=step*(i+.5);
        let dx=mid,dy=[7,-19,4][i],best=step*.5;
        for(const e of enemies){
          const d=(e.x+e.w/2-attack.originX)*attack.dir,offset=e.floorY-attack.laneY;
          if(e.dead||Math.abs(offset)>30||Math.abs(d-mid)>=best)continue;
          best=Math.abs(d-mid);dx=clamp(d,mid-step*.33,mid+step*.33);dy=offset;
        }
        return {dx,dy};
      });
    }
    if(kind==='rain'){attack.rainSeed=player.animTime+(group.shadow?17:0);attack.arrows=rainArrows(attack);}
    if(kind==='orbBig'){
      for(let i=0;i<group.bolts;i++){
        const spread=group.bolts===1?0:2*i/(group.bolts-1)-1;
        // Fan out together, with distinct contacts at range and the same maximum reach.
        const pace=1+.12*(group.bolts-1-i),life=attack.life/pace;
        attacks.push({...attack,spread,vx:attack.vx*pace,life,maxLife:life,hits:new Set()});
      }
    }else attacks.push(attack);
    // Echoes copy the resolved attack once, before a moving projectile changes position.
    let echoIndex=0;
    function repeat(factor,delay){
      const echo={...attack,damage:attack.damage*factor,talentEcho:true,hits:new Set()};
      if(state.weapon==='staff'&&group.skill<3)echo.echoIndex=++echoIndex;
      scheduleAttack(()=>attacks.push(echo),delay);
    }
    if(group.evo===1){
      if(kind==='cleave')repeat(.65,170);
      if(kind==='dash'||kind==='rootBurst')repeat(.7,230);
      if(kind==='nova')repeat(.75,170);
      if(kind==='meteor'){repeat(.55,250);repeat(.55,500);}
    }
    if(group.echo&&kind!=='shard')repeat(group.echo,state.weapon==='sword'?180:260);
    if(group.branch?.echo)repeat(group.branch.echo,group.branch.echoDelay||180);
    if(kind==='meteor'&&talentRank('comet')&&Math.random()<.1*talentRank('comet'))repeat(.45,380);
    return attack;
  }
  function fireProjectile(kind,mult,speed,life,w,h,delay=0,yOffset=0,group=null){
    const dir=player.dir,color=group?.shadow?bowFX.shadowColor:weaponData[state.weapon].color,damage=attackPower()*mult;
    scheduleAttack(()=>{
      const orb=kind==='orb',magic=orb||kind==='orbBig';
      const x=magic?player.x+player.w/2+dir*(orb?40:26)-w/2:dir>0?player.x:player.x+player.w-w;
      const y=orb?player.y+player.h-24-h/2-leapHeight():player.y+18+yOffset;
      const offset=group?.shadow?shadowOffset(dir):0,originX=player.x+player.w/2+offset;
      addAttack({x:x+offset,y,originX,launchY:magic?undefined:player.y+player.h-42-leapHeight(),w,h,life,maxLife:life,damage,dir,color,kind,vx:dir*speed,group,...combatMods(kind)});
      if(kind==='orbBig')effects.push({kind:'fireCast',x:originX+dir*37,y:player.y+player.h-24,dir,life:.25,maxLife:.25});
      if(magic)return;
      effects.push({x:originX,y:player.y+21-leapHeight(),dir,kind:'bowShot',shadow:group?.shadow,life:.31,maxLife:.31,color});
    },delay+releaseDelay*1000);
  }
  function attackInterval(basic=true){
    const swordFrenzy=state.weapon==='sword'?.05*talentRank('frenzy')*(1-state.hp/state.maxHp):0;
    const tempo=(comboCount>=10?1.05:1)*(basic?endlessMultiplier('haste'):1);
    if(state.weapon==='bow'){
      const haste=player.buffs.bowHaste>0?.25+(trained(5,3,0)?.2:0):0;
      const speed=1.15+haste+.06*talentRank('speed')+.02*talentRank('windQuiver')*(comboCount%6)+(activeRoute()==='speed'?.25:0);
      return .42/speed/tempo;
    }
    return (state.weapon==='sword'?.34:.48)/(player.buffs.swordFury>0?1.2:1)*(1-swordFrenzy)/tempo;
  }
  function doAttack(mult=1,range=activeRange(),kind,group=null){
    clickMoveTarget=null;
    if(player.buffs.lost>0){if(player.attackCd<=0){notify(`迷失中 · 攻击无效 · ${Math.ceil(player.buffs.lost)} 秒`);player.attackCd=.5;}return;}
    if(player.attackCd>0&&!kind)return;
    if(!kind)mult*=1+.08*runBoost('attack');
    markPlayerOffense();player.attackCd=attackInterval(!kind);player.hurtTime=0;player.attackTime=.4;player.releaseAt=.4-releaseDelay;if(!kind)audio.attack(state.weapon);
    if(state.weapon==='sword'&&activeRoute()==='control'&&!kind){launchWave(0,{...attackGroup(1),bonus:mult});return;}
    if(state.weapon==='staff'&&!kind){fireProjectile('orb',mult,380,.7,20,20);return;}
    if(state.weapon==='bow'&&!kind){
      const rhythm=talentRank('rhythm');
      if(player.talentRhythm==='skill'&&rhythm)mult*=1+.08*rhythm;
      player.talentRhythm='basic';
      mult*=(1+.08*talentRank('multishot'))*(player.buffs.bowHaste>0&&trained(5,2,0)?1.25:1);
      player.shotDir=player.dir;
      const shot=attackGroup(1);
      if(player.buffs.bowHaste>0&&trained(5,3,1))shot.branch={slow:1};
      for(const group of bowCasts(shot))fireProjectile('arrow',mult,670,.58,78,88,0,-42,group);
      return;
    }
    kind=kind||'slash';const x=player.dir>0?player.x:player.x-range,color=kind==='cleave'?'#69f0c5':weaponData[state.weapon].color,life=kind==='cleave'?.42:.32;
    addAttack({x,y:player.y-12,w:range+player.w,h:78,life,maxLife:life,damage:attackPower()*mult,dir:player.dir,color,kind,vx:0,group,...combatMods(kind)});effects.push({x:player.x+player.w/2,y:player.y+28,dir:player.dir,kind,life:.42,maxLife:.42,color});
  }
  function launchWave(delay=0,group=null,seek=false,returning=false){
    const castDir=player.dir;
    scheduleAttack(()=>{
      const center=player.x+player.w/2;
      let dir=seek?player.dir:castDir;
      if(seek){
        let nearest=Infinity;
        for(const e of enemies){
          const dx=e.x+e.w/2-center;
          if(!e.dead&&Math.abs(dx)<nearest){nearest=Math.abs(dx);dir=Math.sign(dx)||player.dir;}
        }
      }
      const x=returning?center+dir*218-32:dir>0?player.x+player.w:player.x-64;
      if(returning)dir=-dir;
      addAttack({x,y:player.y-8,w:64,h:68,life:.58,maxLife:.58,damage:attackPower()*1.15,dir,color:'#7de8ff',kind:'wave',vx:dir*430,group,...combatMods('wave')});effects.push({x:player.x+player.w/2,y:player.y+30,dir,kind:'wave',life:.45,maxLife:.45,color:'#7de8ff'});
    },delay+releaseDelay*1000);
  }
  const bowFX=window.DaylessBowFX;
  const divineColor=element=>element==='lightning'?'#ac99ff':element==='frost'?'#82eaff':'#ffdf8c';
  const bowKinds=['triple','split','rain','clone','divine'],bowRelease=[.48,.32,.32,.13,.48];
  // Keep both bows facing the cast while the player can still move in either direction.
  const heroFacing=()=>state.weapon==='bow'&&player.attackTime>.055&&player.dash<=0?player.shotDir||player.dir:player.dir;
  const shadowOffset=(dir=heroFacing())=>fieldX(player.x-62*dir,0,zoneWidth-player.w)-player.x;
  const bowCasts=source=>bowShadow?[source,shadowGroup(source)]:[source];
  function activateStationaryShadow(){
    if(!inEndless()||!runBoost('stationaryShadow')||!bowShadow||!runSkill(3))return;
    const dir=heroFacing(),x=player.x+player.w/2-dir*124,y=actorFloorY(platforms()[0],player.laneOffset);
    bowShadow.stationary={x,y,dir,cd:0,pose:0};
    burst(x,y-40,bowFX.shadowColor,14);
  }
  function updateStationaryShadow(dt){
    const s=bowShadow.stationary;
    if(!runSkill(3)){delete bowShadow.stationary;return;}
    s.pose=Math.max(0,s.pose-dt);
    if((s.cd-=dt)>0)return;
    let target,nearest=activeRange();
    for(const e of enemies){
      if(e.dead)continue;
      const cx=e.x+e.w/2,dx=cx+lapShift(cx,s.x)-s.x,distance=Math.hypot(dx,e.floorY-s.y);
      if(distance<nearest){nearest=distance;target=e;s.dir=Math.sign(dx)||s.dir;}
    }
    if(!target){s.cd=.1;return;}
    s.cd=attackInterval();s.pose=.26;
    scheduleAttack(()=>{
      if(bowShadow?.stationary!==s||target.dead||!runSkill(3))return;
      // Launch on the target's lap without changing the sentry's anchor.
      const x=s.x+lapShift(s.x,target.x+target.w/2),y=s.y-42;
      trackingArrow(x,y,target,1+.08*runBoost('attack'),false,shadowGroup({maxTargets:1,stationary:true}));
      effects.push({x,y,dir:s.dir,kind:'bowShot',shadow:true,life:.31,maxLife:.31,color:bowFX.shadowColor});
    },90);
  }
  function shadowGroup(source){
    // The clone copies the cast, never its MP cost, on-cast rewards or combo triggers.
    const {branch,bonus,evo}=bowShadow,art=source.skill!==undefined||source.finisher;
    const power=bonus*(1+((art?branch.skill:branch.basic)||0))*(1+.06*talentRank('retreatShot'));
    const mods={...source.branch};
    for(const [k,v] of Object.entries({slow:branch.slow,controlled:branch.controlled,crit:.03*talentRank('retreatShot'),execute:evo===2?.3:0})){
      if(v)mods[k]=(mods[k]||0)+v;
    }
    return {...source,...attackGroup(source.maxTargets),branch:mods,passive:true,shadow:true,shadowPower:power,bonus:(source.bonus||1)*power};
  }
  function castBow(i,group,damage,counterX){
    const dir=player.dir,origin=player.x+player.w/2,kind=bowKinds[i],element=group.element;
    const charge=bowRelease[i];
    player.shotDir=dir;player.attackTime=charge+.19;player.releaseAt=.19;
    player.attackCd=Math.max(player.attackCd,charge+.065);
    if(i===3){
      const b=group.branch,life=6+(b.duration||0)+(group.evo===1?3:0);
      bowShadow={life,branch:b,evo:group.evo,bonus:.4*group.bonus*(group.evo===2?1.35:1)};
      activateStationaryShadow();
      if(b.dodge)player.dashCd=Math.max(0,player.dashCd-b.dodge);
      if(b.heal)state.hp=Math.min(state.maxHp,state.hp+Math.ceil(state.maxHp*b.heal));
      if(b.shield)branchShield(b.shield,3);
      effects.push({kind:'bowDraw',style:kind,dir,x:origin,y:player.y,shadow:true,life:.4,maxLife:.4});
      burst(origin+shadowOffset(),player.y+18,bowFX.shadowColor,14);
      return;
    }
    const ahead=(group.aim-origin)*dir;
    const aim=counterX??(i===4&&ahead>=0&&ahead<420?group.aim:origin+dir*195);
    const laneY=group.aimLane!=null&&aim===group.aim?group.aimLane:actorFloorY(platforms()[0],player.laneOffset);
    for(const source of bowCasts(group)){
      const shadow=source.shadow,xAtRelease=()=>player.x+player.w/2+(shadow?shadowOffset(dir):0);
      effects.push({kind:'bowDraw',style:kind,element,x:origin,y:player.y,dir,life:charge,maxLife:charge,shadow});
      if(i<2){
        const shoot=(type,mult,delay,offset)=>scheduleAttack(()=>{
          const cx=xAtRelease(),heavy=type==='heavy',split=type==='split',speed=heavy?920:split?820:745;
          const y=player.y+player.h-41-leapHeight()+offset;
          addAttack({kind:type,bowArrow:true,originX:cx,x:cx+dir*29-6,y:y-6,w:12,h:12,vx:dir*speed,life:.64,maxLife:.64,
            dir,group:source,damage:damage*mult,knock:heavy?68:12,stun:heavy&&group.evo===1?.8:0,
            color:split?'#6cf4cc':'#ffdb89'});
        },delay);
        if(i===0){
          shoot('triple',.68,40,-4);shoot('triple',.68,160,4);
          shoot('heavy',1.26*(1+(group.branch.heavy||0))*(group.evo===2?1.6:1),charge*1000,0);
        }else shoot('split',1.85,charge*1000,0);
        continue;
      }
      scheduleAttack(()=>{
        const x=xAtRelease()+dir*35,y=player.y+player.h-44-leapHeight();
        effects.push({kind:'bowLaunch',style:kind,element,x,y,dir,life:.4,maxLife:.4,shadow});
        if(i===2){
          scheduleAttack(()=>addAttack({x:aim-155,y:laneY-270,laneY,w:310,h:270,life:1.15,maxLife:1.15,damage:damage*2.2,
            dir,color:'#f1d36c',kind:'rain',vx:0,group:source,...combatMods('rain')}),320);
        }else{
          const enhanced=jobSkillUpgraded(),r=enhanced?156:124,center=fieldX(aim,20,zoneWidth-20);
          // Both hits cover the aimed target. Mirror the offset inward near the map edge.
          const offset=dir*70,tip=center+offset;
          const cx=shadow?(!inEndless()&&(tip<20||tip>zoneWidth-20)?center-offset:tip):center;
          addAttack({kind:'divine',element,x:cx-r,y:laneY-245,w:r*2,h:255,laneY,dir,delay:.62,life:.7,maxLife:.7,
            group:source,damage:damage*(enhanced?10.5:7.5),stun:element?0:enhanced?1.6:1.1,color:divineColor(element)});
        }
      },charge*1000);
    }
  }
  function splitArrow(a,e){
    const group=a.group,branch=group.branch,secondary=a.kind==='shard';
    if(secondary&&(group.evo!==1||a.secondary))return;
    const dir=a.dir,x=e.x+e.w/2,y=e.y+e.h*.48,reach=1+(branch.fan||0);
    const count=secondary?2:3+(branch.shards||0)+(group.evo===2?3:0);
    const power=secondary?a.basePower*.65:a.damage/(group.bonus||1)*.52*(1+(branch.shardPower||0))*(group.evo===2?1.35:1);
    const reserved=group.reserved??=new Set();
    reserved.add(e);
    const targets=enemies.filter(t=>!t.dead&&t!==e&&!reserved.has(t)&&(t.x+t.w/2-x)*dir>0&&
      Math.abs(t.x+t.w/2-x)<315*reach&&Math.abs(t.floorY-e.floorY)<46*reach)
      .sort((l,r)=>dir*(l.x+l.w/2-r.x-r.w/2));
    if(!group.shadow)soundAt('arrowSplit',x,'bow',secondary?.55:1);
    burst(x,y,group.shadow?bowFX.shadowColor:'#73f2cd',8);
    for(let j=0;j<count;j++){
      const target=targets[j],fan=(j%2?1:-1)*(1+Math.floor(j/2)) / Math.ceil(count/2);
      if(target)reserved.add(target);
      const dx=target?target.x+target.w/2-x:dir*255*reach,flight=.08+Math.abs(dx)/760;
      addAttack({kind:'shard',secondary,basePower:power,dir,group,target,originX:x,originY:y,x:x-4,y:y-4,w:8,h:8,
        toX:x+dx,toY:y+fan*(fan>0?30:100),bend:fan*(fan>0?26:64),life:flight+.02,maxLife:flight+.02,delay:flight,damage:power,color:a.color});
    }
  }
  function moveShard(a,t){
    const e=a.target;
    if(e&&(e.dead||!enemies.includes(e)||(e.x+e.w/2-a.originX)*a.dir<=0)){a.life=0;return;}
    const dx=(e?e.x+e.w/2:a.toX)-a.originX,dy=(e?e.y+e.h*.48:a.toY)-a.originY;
    a.x=a.originX+dx*t-a.w/2;
    a.y=a.originY+dy*t+4*a.bend*t*(1-t)-a.h/2;
    a.angle=Math.atan2(dy+4*a.bend*(1-2*t),dx);
    if(t>=1){if(e)resolveAttackHit(a,e);a.life=0;}
  }
  function castStarfallUltimate(damage,group=attackGroup(12)){
    const enhanced=jobSkillUpgraded(),duration=enhanced?5:4,pulses=duration*2,castZone=state.zone;
    starfallUltimate={life:duration,maxLife:duration,zone:castZone,enhanced};
    // The orbit opens at 40%, with the last impact just before the sky fades.
    const sky=starfallUltimate;
    for(let n=0;n<pulses;n++){
      const at=duration*(.4+.5*n/(pulses-1));
      scheduleAttack(()=>{
        if(state.zone!==castZone||starfallUltimate!==sky)return;
        addAttack({x:inEndless()?player.x-zoneWidth/2:0,y:0,w:zoneWidth,h:H,life:.46,maxLife:.46,damage:damage*(enhanced?1.45:1.2),
          dir:player.dir,color:'#ffd36f',kind:'starfallPulse',vx:0,slow:1.2,stun:.18,lastPulse:n===pulses-1,group});
      },(at-contactDelay.starfallPulse)*1000);
    }
    notify(`星界坠灭 · 星体降临 ${duration} 秒`);
  }
  function useSkill(i){
    const active=i<4&&runSkill(i);
    if(!active||player.skillCd[i]>0)return;
    clickMoveTarget=null;
    if(player.buffs.lost>0){notify(`迷失中 · 技能无效 · ${Math.ceil(player.buffs.lost)} 秒`);return;}
    const cost=skillCost(i);
    if(state.mp<cost){audio.sfx('blocked');notify('MP 不足 · 需要 '+cost);return;}
    markPlayerOffense();
    state.mp-=cost;player.skillCd[i]=skillCooldown(i);player.hurtTime=0;player.attackTime=.42;player.releaseAt=player.attackTime-releaseDelay;
    // Snapshot the card so changing a slot never mutates projectiles already in flight.
    const {evo}=active,counters=player.talentCounters,empowered=hasBranch(active,2,0);
    const group={...attackGroup(skillTargetCaps[state.weapon][i]),skill:i,evo,
      empowered,bonus:empowered?1.2:1,wide:hasBranch(active,2,1),shape:hasBranch(active,3,0),
      shatter:hasBranch(active,3,1),bind:hasBranch(active,3,2),swift:hasBranch(active,4,0),
      execute:hasBranch(active,4,1),drain:hasBranch(active,4,2)};
    group.branch=skillBranchEffects(active);group.maxTargets+=group.branch.targets||0;
    if(state.weapon==='sword'){
      if(counters.echo){group.echo=.12*talentRank('resonance');counters.echo=false;}
      group.prison=counters.prison;counters.prison=false;
    }else if(state.weapon==='staff'){
      const wood=talentRank('wood'),seasons=talentRank('seasons');
      if(i===0){
        group.bolts=Math.min(3,active.level);
        group.seal=active.level>=4;
        if(group.shape)group.bonus*=1.15;
      }
      if(i>=2&&counters.echo){group.echo=.1*talentRank('starEcho');counters.echo=false;}
      group.freeze=counters.freeze;counters.freeze=false;
      if(seasons)group.season=Math.floor(comboCount/5)%3;
      const healScale=1+.2*talentRank('regrowth')+(group.season===1?.15*seasons:0);
      if(wood){healStaff(Math.ceil(state.maxHp*.01*wood*healScale));state.mp=Math.min(state.maxMp,state.mp+Math.ceil(2*wood*healScale));}
      if(talentRank('worldTree'))player.buffs.talentGuard=Math.max(player.buffs.talentGuard,4);
      if(talentRank('cycleMaster'))shortenSkills(.05*talentRank('cycleMaster'));
    }else{
      if(player.talentRhythm==='basic')group.bonus*=1+.08*talentRank('rhythm');
      player.talentRhythm='skill';
      if(talentRank('tailwind')){player.attackCd=0;player.dashCd=Math.max(0,player.dashCd-.15*talentRank('tailwind'));}
    }
    const last=counters.lastSkill;
    if(last!==undefined&&last!==i&&runSkill(last)&&player.animTime-counters.lastCast<4){
      const stormCombo=state.weapon==='staff'&&last===1&&i===2;
      if((state.weapon==='sword'&&last===3&&(i===1||i===2))||
         stormCombo)group.bonus*=1.35;
    }
    counters.lastSkill=i;counters.lastCast=player.animTime;
    gearSkill(i,group);
    if(state.zone==='forest')advanceMapActivity(activeFieldMap(),'skill');
    audio.skill(state.weapon,i,false,group.shape?.4:.62);
    castSkill(i,group);
    syncHud();
  }
  function castSkill(i,group){
    const damage=attackPower(),{shape,evo}=group;
    const attacker=player.retaliation?.attacker,counterX=attacker&&!horizontalInput()?attacker.x+attacker.w/2:null;
    if(evo)battleCue(player.x+player.w/2,player.y-95,skillGrowth[state.weapon][i].evolutions[evo-1][0],weaponData[state.weapon].color);
    if(state.weapon==='sword'||state.weapon==='staff'&&i===3)effects.push({x:player.x+player.w/2,y:player.y+28,dir:1,kind:'skillSigil',weapon:state.weapon,rank:i,life:i===4?.9:.52,maxLife:i===4?.9:.52,color:weaponData[state.weapon].color});
    if(state.weapon==='sword')effects.push({x:player.x+player.w/2,y:player.y+30,dir:player.dir,kind:'swordAccent',rank:i,life:i===4?1.15:.62,maxLife:i===4?1.15:.62,color:'#8effcf'});
    if(state.weapon==='staff'&&i===3){const ice=talentRank('ice'),wood=talentRank('wood');effects.push({x:player.x+player.w/2,y:player.y+25,dir:1,kind:'mageAccent',rank:i,life:.78,maxLife:.78,color:ice>wood?'#8edcff':wood?'#78d18a':'#ffb45f'});}
    if(state.weapon==='sword'){
      if(i===0){
        if(evo===1){
          player.dash=.16;player.dashX=player.dir;player.dashY=0;
          effects.push({x:player.x+player.w/2,y:player.y+24,dir:player.dir,kind:'dash',life:.35,maxLife:.35,color:'#89f4dc'});
        }
        doAttack(1.5,shape?224:160,'cleave',group);
      }
      if(i===1){
        for(let n=0;n<(shape?3:2);n++)launchWave(n*130,group);
        if(evo===1)launchWave(500,group,false,true);
      }
      if(i===2){addAttack({x:player.x-75,y:player.y-52,w:180,h:150,life:.38,maxLife:.38,damage:damage*2,dir:player.dir,color:'#7de3cf',kind:'spin',vx:0,group,...combatMods('spin')});effects.push({x:player.x+player.w/2,y:player.y+28,dir:player.dir,kind:'spin',life:.48,maxLife:.48,color:'#7de3cf'});}
      if(i===3){if(shape)player.inv=Math.max(player.inv,.25);player.vy=-320;player.vx=player.dir*430;addAttack({x:player.x-25,y:player.y-15,w:100,h:82,life:.45,maxLife:.45,damage:damage*2.8,dir:player.dir,color:'#f2d87f',kind:'dash',vx:player.dir*240,group,...combatMods('dash')});effects.push({x:player.x+player.w/2,y:player.y+30,dir:player.dir,kind:'dash',life:.5,maxLife:.5,color:'#f2d87f'});}
      if(i===4){const width=jobSkillUpgraded()?560:370,x=player.dir>0?player.x+20:player.x-width+20;addAttack({x,y:player.y-145,w:width,h:jobSkillUpgraded()?300:220,life:jobSkillUpgraded()?1.2:.92,maxLife:jobSkillUpgraded()?1.2:.92,damage:damage*(jobSkillUpgraded()?7.2:5.6),dir:player.dir,color:'#d9fff1',kind:'jobBlade',vx:0,knock:jobSkillUpgraded()?310:240,stun:jobSkillUpgraded()?2:1.2,group});effects.push({x:x+width/2,y:player.y+20,dir:player.dir,kind:'jobBurst',life:jobSkillUpgraded()?1.3:1,maxLife:jobSkillUpgraded()?1.3:1,color:'#8effcf'});}
    }
    if(state.weapon==='staff'){
      if(i===0)fireProjectile('orbBig',1.8*[1,.65,.5][group.bolts-1],390,.9,24,84,0,-67,group);
      if(i===1){
        addAttack({x:player.x,y:player.y+player.h-99,w:chainLength,h:105,life:1.85,maxLife:1.85,damage:damage*2.1,
          dir:player.dir,color:'#96dbff',kind:'rootBurst',nodes:true,beats:chainBeats,delay:chainBeats[0],group,...combatMods('rootBurst')});
      }
      if(i===2){
        if(evo===2)state.mp=Math.min(state.maxMp,state.mp+10);
        const origin=player.x+player.w/2,floor=player.y+player.h,reach=240*(1+(group.branch.speed||0));
        const aim=enemies.filter(e=>!e.dead&&Math.abs(e.floorY-floor)<=46&&(e.x+e.w/2-origin)*player.dir>=-e.w/2&&
          Math.abs(e.x+e.w/2-origin)<=reach).sort((a,b)=>Math.abs(a.x+a.w/2-origin)-Math.abs(b.x+b.w/2-origin))[0];
        const center=fieldX(counterX??(aim?aim.x+aim.w/2:origin+player.dir*reach),30,zoneWidth-30);
        addAttack({x:center-160,y:floor-150,w:320,h:170,laneY:aim?.floorY??floor,life:1.68,maxLife:1.68,
          beats:stormBeats,radii:stormRadii,delay:stormBeats[0],slamAt:stormBeats[3],damage:damage*.65,
          dir:player.dir,color:'#ffdb86',kind:'nova',group,...combatMods('nova')});
      }
      if(i===3){const target=counterX??(player.autoTarget&&!player.autoTarget.dead?player.autoTarget.x+player.autoTarget.w/2:player.x+player.dir*210),x=fieldX(target-95,25,zoneWidth-215),ground=actorFloorY(basePlatformAt(state.zone,target)),impactX=x+95,impactY=ground-20,startX=player.x+player.w/2-player.dir*230,startY=Math.max(-90,player.y-270);const meteor=addAttack({x,y:ground-250,w:190,h:250,life:1.1,maxLife:1.1,delay:shape?.4:.62,damage:damage*3.4,dir:player.dir,color:'#ffb45f',kind:'meteor',vx:0,startX,startY,impactX,impactY,group,...combatMods('meteor')});effects.push({x:impactX,y:ground-8,dir:1,kind:'meteorMark',radius:meteor.w*.5,life:meteor.delay,maxLife:meteor.delay,color:'#ff8a55'});}
      if(i===4)castStarfallUltimate(damage,group);
    }
    if(state.weapon==='bow')return castBow(i,group,damage,counterX);
    if(state.weapon==='sword'&&talentRank('swordDomain')&&i<4)launchWave(260,{...attackGroup(3),passive:true},true);
    if(state.weapon==='sword'&&talentRank('immovable')&&group.prison)addAttack({x:player.x-150,y:player.y-110,w:340,h:190,life:.9,maxLife:.9,damage:damage*1.4,dir:player.dir,color:'#78c9c0',kind:'spin',vx:0,knock:80,stun:2,gearProc:true,group:attackGroup(8)});
    if(state.weapon==='staff'&&talentRank('astralFall')&&i>=3)for(let pulse=0;pulse<3;pulse++)scheduleAttack(()=>addAttack({x:combatViewX(),y:0,w:BASE_W,h:H,life:.36,maxLife:.36,damage:damage*.6,dir:player.dir,color:'#ffc878',kind:'starfallPulse',vx:0,knock:120,stun:.35,gearProc:true,group:attackGroup(12)}),450+pulse*270);
    burst(player.x+15,player.y+24,weaponData[state.weapon].color,12);
  }
  function worldPoint(event){const rect=canvas.getBoundingClientRect();return{x:(event.clientX-rect.left)*W/rect.width+camera,y:(event.clientY-rect.top)*H/rect.height+cameraY};}
  function clickableAt(x,y){
    if(state.zone==='camp'){
      if(state.rescued&&Math.abs(x-surveyorX())<32&&y>CAMP_CENTER_Y-102&&y<CAMP_CENTER_Y)return {kind:'surveyor'};
      const npc=campNpcs.find(n=>{const scale=n.scale||1;return Math.abs(x-n.x)<58*scale&&y>n.y-150*scale&&y<n.y+18*scale;});if(npc)return{kind:'npc',npc};
    }
    if(state.zone==='boss'&&x<110&&y>320&&y<470)return{kind:'bossExit'};
    return state.zone==='forest'?explorationAt(x,y):null;
  }
  function activateWorldTarget(target){
    audio.unlock();clickMoveTarget=null;
    if(target.kind==='explore'){interactExploration(target.site);return;}
    if(target.kind==='npc'){openPanel(target.npc.panel);audio.sfx('zone',{volume:.45});return;}
    if(target.kind==='surveyor'){journeyTab='records';openPanel('journey');return;}
    if(target.kind==='bossExit')enterZone('camp',110);
  }

  // Allow tapping the nearby label when the exit lies behind the movement stick.
  $('#prompt').onclick=()=>{
    if(!running||mapEditor.enabled||draftOpen()||$('#panel').open)return;
    if(state.zone==='boss'&&player.x<170)activateWorldTarget({kind:'bossExit'});
    else if(state.zone==='camp'&&state.rescued&&Math.abs(player.x+player.w/2-surveyorX())<40)activateWorldTarget({kind:'surveyor'});
  };

  function inRetaliationRange(e){
    return e.platformId===player.platformId&&Math.hypot(e.x+e.w/2-player.x-player.w/2,e.floorY-player.y-player.h)<=100;
  }
  function retaliationTarget(){
    const focus=player.retaliation;
    if(!focus)return null;
    const e=focus.attacker;
    if(state.auto||horizontalInput()||clickMoveTarget||player.dash>0)focus.returnDir=null;
    if(!e.dead&&player.animTime<focus.until&&inRetaliationRange(e)&&enemies.includes(e))return e;
    if(player.autoTarget===e)player.autoTarget=focus.previous;
    if(focus.returnDir)player.dir=focus.returnDir;
    player.retaliation=null;
    return null;
  }
  function selectAutoTarget(){
    const startX=player.x+player.w/2;
    player.autoDistance=Infinity;player.autoTargetTime=0;
    if(player.autoFailed.size&&!enemies.some(e=>!e.dead&&!player.autoFailed.has(e)))player.autoFailed.clear();
    if(inEndless()){
      const threat=enemies.find(e=>!e.dead&&!player.autoFailed.has(e)&&!regularMob(e));
      if(threat)return threat;
    }
    const range=activeRange()*.9,distance=e=>Math.max(0,Math.abs(e.x+e.w/2-startX)-range);
    return enemies.filter(e=>!e.dead&&!player.autoFailed.has(e)).sort((a,b)=>distance(a)-distance(b))[0]||null;
  }
  function strikeInRange(e,y=e.y){
    return Math.abs(player.x+player.w/2-e.x-e.w/2)<=enemyTellRange(e)&&
      Math.abs(player.y+player.h/2-y-e.h/2)<=e.h+45&&Math.abs(e.floorY-player.y-player.h)<=24;
  }
  function imminentStrike(e){
    if(e.dead||e.stun>0||e.poiseBroken||e.evaded||!e.attackHitPending||!(e.attackDamage>0))return false;
    const animation=monsterAnimations[e.monsterId]||defaultMonsterAnimation;
    const remaining=e.attackTime-e.attackDuration*(1-animation.hitAt);
    return remaining>1e-8&&remaining<=.16+1e-8&&strikeInRange(e,e.type==='moth'?e.floorY-52:e.y);
  }
  function trackingArrow(x,y,target,mult,gearProc=false,group=null){
    const dir=Math.sign(target.x+target.w/2-x)||player.dir;
    addAttack({kind:'arrow',target,gearProc,group,x:x-26,y:y-8,w:52,h:16,originX:x,originY:y,dir,color:'#ffda67',
      damage:attackPower()*mult,life:.24,maxLife:.24,delay:.19});
  }
  function chaseVolley(target,count,mult,source=attackGroup(1)){
    for(const group of bowCasts(source))for(let i=0;i<count;i++)scheduleAttack(()=>{
      const x=player.x+player.w/2+(group?.shadow?shadowOffset():0),y=player.y+10+i*6;
      const victim=!target.dead?target:enemies.find(e=>!e.dead&&Math.abs(e.x-x)<360&&Math.abs(e.floorY-player.y-player.h)<=46);
      if(!victim)return;
      trackingArrow(x,y,victim,mult,true,group);
      if(!group?.shadow)audio.attack('bow');
    },i*85);
  }
  function movementEffect(f){
    effects.push(f);
    if(bowShadow)effects.push({...f,shadow:true,x:f.x+shadowOffset(Math.sign(f.dir)),color:bowFX.shadowColor});
  }
  function perfectDodge(e){
    e.evaded=true;perfectSlow=.24;if(comboCount)comboTimer=4;shortenSkills(.8);
    const x=player.x+player.w/2,y=player.y+player.h,dir=Math.sign(e.x+e.w/2-x)||player.dir,color='#afffea';
    battleCue(x-dir*78,y-151,'完美闪避',color);audio.sfx('buff',{volume:.8,skill:true});haptic(16);
    movementEffect({kind:'afterimage',x,y,dir:player.dir,color,life:.42,maxLife:.42});
    if(trained(5,2,1))player.buffs.swift=2;
    if(trained(5,2,2))state.mp=Math.min(state.maxMp,state.mp+12);
    if(trained(5,3,2))branchShield(.1,2);
    if(trained(5,4,0))player.buffs.slow=0;
    if(state.weapon==='bow'){
      player.buffs.bowHaste=4+runBoost('passive')+(evolved(5,0)?3:0);
      battleCue(x,y-110,'迅捷 · '+player.buffs.bowHaste+' 秒','#84f8de');
      return;
    }
    const counter=scale=>{
      const group={...attackGroup(6),bonus:scale*(trained(5,2,0)?1.25:1),bind:trained(5,3,1),guaranteed:trained(5,4,1),passive:scale!==1};
      if(state.weapon==='sword'){
        addAttack({kind:'dash',x:dir>0?x-28:x-160,y:y-100,w:188,h:116,dir,color,damage:attackPower()*2.3,life:.36,maxLife:.36,stun:.32,group});
      }else{
        scheduleAttack(()=>addAttack({kind:'nova',x:x-145,y:y-158,w:290,h:200,laneY:y,dir,color,damage:attackPower()*2.4,life:.64,maxLife:.64,slow:1.4,group}),260);
      }
    };
    counter(1);
    if(trained(5,3,0))scheduleAttack(()=>counter(.6),160);
    if(evolved(5,0))scheduleAttack(()=>counter(1),320);
  }
  function doDodge(forcedDirection=null){
    clickMoveTarget=null;
    if(player.dash>0||player.dashCd>0)return false;
    let dx,dy;if(typeof forcedDirection==='number'){dx=forcedDirection;dy=0;}else{dx=(keys[state.keyBindings.right]?1:0)-(keys[state.keyBindings.left]?1:0)||mobileInput.axis;dy=state.zone==='camp'?0:(keys[state.keyBindings.down]?1:0)-(keys[state.keyBindings.up]?1:0)||mobileInput.axisY;if(!dx&&!dy)dx=player.dir;const length=Math.hypot(dx,dy)||1;dx/=length;dy/=length;}const support=platforms()[player.platformId],laneGround=player.onGround&&(state.zone==='forest'||state.zone==='boss')&&support?.kind==='ground';
    const threat=forcedDirection===null&&!state.auto&&player.inv<=0&&enemies.find(imminentStrike);
    if(threat)perfectDodge(threat);
    const dodgeTime=threat&&evolved(5,1)?0:trained(5,4,2)?.85:1;
    gearDodge(dx);
    if(state.weapon==='staff'){
      const oldX=player.x,oldY=player.y;player.x=fieldX(player.x+dx*138,20,(state.zone==='camp'?900:zoneWidth)-player.w-15);
      if(laneGround&&dy){player.laneOffset=clamp(player.laneOffset+dy*52,GROUND_LANE_MIN,GROUND_LANE_MAX);player.y=actorFloorY(support,player.laneOffset)-player.h;player.vy=0;}
      else{
        const limit=dy>0?actorFloorY(platforms()[0],player.laneOffset):zoneHeight+70;
        player.y=clamp(player.y+dy*138,20,limit-player.h);player.vy=dy*80;if(dy)player.onGround=false;
      }
      player.vx=0;player.inv=.38;player.dashCd=.7*dodgeTime;if(dx)player.dir=Math.sign(dx);
      effects.push({x:oldX+player.w/2,y:oldY+30,dir:dx||player.dir,kind:'teleport',life:.42,maxLife:.42,color:'#8ae8ff'},{x:player.x+player.w/2,y:player.y+30,dir:dx||player.dir,kind:'teleport',life:.42,maxLife:.42,color:'#8ae8ff'});audio.sfx('teleport');return true;
    }
    player.dash=.2;player.dashCd=.65*dodgeTime;if(state.weapon==='bow')player.dashCd*=1-.06*talentRank('rapidStep');if(state.weapon==='sword')player.dashCd*=1-.06*talentRank('moonStep');player.dashX=dx;player.dashY=dy;if(dy&&!laneGround)player.onGround=false;if(dx)player.dir=Math.sign(dx);if(state.weapon==='sword'&&talentRank('counter'))player.counterReady=true;if(state.weapon==='bow'&&talentRank('mobileHunter'))shortenSkills(.08*talentRank('mobileHunter'));player.inv=Math.max(player.inv,.24);movementEffect({x:player.x+player.w/2,y:player.y+34,dir:dx||player.dir,kind:state.weapon==='bow'?'bowLift':'evade',life:.34,maxLife:.34,color:weaponData[state.weapon].color});audio.sfx('dash');return true;
  }
  function tryAutoEvade(target){
    const contactGap=Math.max(0,Math.max(player.x,target.x)-Math.min(player.x+player.w,target.x+target.w)),pc=player.x+player.w/2,tc=target.x+target.w/2,evadeDistance=state.weapon==='sword'?3:weaponData[state.weapon].min;
    if((state.weapon==='sword'?contactGap:Math.abs(tc-pc))>evadeDistance||!player.onGround||player.dash>0||player.dashCd>0)return false;const start=clamp(player.platformId,0,platforms().length-1),p=platforms()[start],toward=Math.sign(tc-pc)||player.dir,retreat=-toward,travel=132,room=retreat<0?player.x-p.x:p.x+p.w-(player.x+player.w);
    const blocked=enemies.some(e=>e!==target&&!e.dead&&e.platformId===start&&((e.x+e.w/2-pc)*retreat)>-8&&((e.x+e.w/2-pc)*retreat)<travel+38);if((!inEndless()&&room<travel)||blocked)return false;
    if(!doDodge(retreat))return false;player.dashCd=2.8*(trained(5,4,2)?.85:1);player.dir=toward;return true;
  }
  function faceAuto(dir){if(!dir||dir===player.dir||player.autoTurnCd>0)return;player.dir=dir;player.autoTurnCd=.28;}
  function autoDirection(target){
    const playerCenter=player.x+player.w/2,targetCenter=target.x+target.w/2;
    if(player.dash>0||!player.onGround)return 0;
    const d=targetCenter-playerCenter,abs=Math.abs(d),toward=Math.sign(d)||player.dir,laneReady=Math.abs((target.laneOffset||0)-player.laneOffset)<=16;
    if(queuedAction||player.animTime<manualUntil)return abs<=activeRange()*.92?0:toward;
    const retaliating=target===player.retaliation?.attacker;
    if(laneReady&&!retaliating&&tryAutoEvade(target))return 0;
    if(abs<=activeRange()*.92){
      const chain=state.weapon==='staff'&&runSkill(1);
      if(chain&&player.skillCd[1]<=0&&state.mp>=skillCost(1)&&abs>chainReach(chain))return toward;
      player.vx=0;
      if(retaliating)player.dir=toward;
      else if(abs>28)faceAuto(toward);
      if(laneReady&&player.buffs.lost<=0)performAttack();
      return 0;
    }
    return toward;
  }
  function clickMoveDirection(){
    const target=clickMoveTarget;if(!target||target.zone!==state.zone){clickMoveTarget=null;return 0;}
    if(player.dash>0||!player.onGround)return 0;
    const delta=target.x-player.x-player.w/2;
    if(Math.abs(delta)>9)return Math.sign(delta);
    if(target.laneOffset===null||Math.abs(target.laneOffset-player.laneOffset)<.01){
      clickMoveTarget=null;
      if(target.site)interactExploration(target.site);
    }
    player.vx=0;return 0;
  }
  function performAttack(){
    if(player.attackCd>0||player.dash>0)return;
    const ready=runSlots().find(slot=>{
      const id=slot.id;
      if(player.skillCd[id]>0||state.mp<skillCost(id))return false;
      if(state.weapon!=='staff'||id!==1)return true;
      const reach=chainReach(slot),origin=player.x+player.w/2;
      return enemies.some(e=>{
        const d=(e.x+e.w/2-origin)*player.dir;
        return !e.dead&&d+e.w/2>=0&&d-e.w/2<=reach&&Math.abs(e.floorY-player.y-player.h)<=30;
      });
    });
    if(!ready||player.buffs.lost>0)return doAttack();
    player.attackCd=state.weapon==='bow'?.42:attackInterval(false);
    useSkill(ready.id);
    // Tailwind can reset the interval. Let the shot leave before the next attack.
    player.attackCd=Math.max(player.attackCd,player.attackTime-player.releaseAt+.065);
  }

  function renderEnemyBars(e){
    const trail=enemyTrailHp(e);
    $$('#'+e.type+'Bars span').forEach((row,index)=>{
      const amount=clamp(e.hp/e.maxHp*3-index,0,1),end=clamp(trail/e.maxHp*3-index,0,1);
      row.classList.toggle('waiting',index<e.healthLayer-1);
      row.style.setProperty('--trail',(end>amount?end*100:0)+'%');
      row.style.setProperty('--loss',(end-amount)*100+'%');
      row.querySelector('i').style.width=amount*100+'%';
    });
    const poise=$('#'+e.type+'PoiseBar');
    poise.classList.toggle('recovering',e.poiseBroken);
    poise.style.width=(e.dead?0:100*e.poise/e.maxPoise)+'%';
  }
  function updateRealtimeHud(){
    showBountyOffer();
    if($('#panel').open){
      const id=$('#panel').dataset.id;
      if(id==='inventory')syncInventory();
      if(id==='characterDetails')syncCharacterStats();
    }
    renderBuffs();nearby='';if(state.zone==='camp'&&state.rescued&&Math.abs(player.x+player.w/2-surveyorX())<40)nearby='查看成就';if(state.zone==='boss'&&player.x<170)nearby='返回营地';
    const prompt=$('#prompt');prompt.classList.toggle('hidden',!nearby);if(nearby){prompt.dataset.questIcon=state.zone==='boss'?'landmarks':'elite';prompt.textContent=nearby;let anchorX=player.x+player.w/2,anchorY=player.y-38;prompt.style.left=`${clamp((anchorX-camera)/W*100,12,88)}%`;prompt.style.top=`${clamp((anchorY-cameraY)/H*100,16,74)}%`;}
    const boss=enemies.find(e=>e.type==='boss'&&(!e.dead||e.hpLosses.length));
    const elite=enemies.filter(e=>e.type==='elite'&&(!e.dead||e.hpLosses.length)).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0];
    $('#bossHud').classList.toggle('hidden',!boss);
    $('#eliteHud').classList.toggle('hidden',!elite||!!boss);
    if(boss){
      $('#bossName').textContent=boss.poiseBroken?`核心显露 · 伤害 +50% · ${boss.stun.toFixed(1)} 秒`:`Lv.${boss.level} · ${boss.displayName} · ${Math.ceil(boss.hp)} / ${boss.maxHp}`;
      renderEnemyBars(boss);
    }
    if(elite){
      $('#eliteName').textContent=`Lv.${elite.level} · ${elite.displayName||'菌脉异变体'} · ${Math.ceil(elite.hp)} / ${elite.maxHp}`;
      renderEnemyBars(elite);
      $('#eliteDefenseIcon').classList.toggle('hidden',elite.poiseBroken);
      $('#eliteWeakIcon').classList.toggle('hidden',!elite.poiseBroken);
      $('#eliteStatus').textContent=elite.poiseBroken?`硬直击破 · 受到伤害 +50% · ${elite.stun.toFixed(1)} 秒`:elite.expedition?.kind==='trial'?'侵蚀者 · 减伤 58%':elite.expedition?'密室守藏者 · 减伤 58%':'菌脉侵染 · 小怪伤害 +35% · 减伤 58%';
    }
    const activeHud=boss?$('#bossHud'):elite?$('#eliteHud'):null;
    if(activeHud!==enemyHud){enemyHud=activeHud;syncCombatSlot();}
    if($('#panel').open&&$('#panel').dataset.id==='journey'&&journeyTab==='missions'){
      const timer=$('#eliteTimer');
      if(timer){
        const text=eliteTimerText();
        if(timer.textContent!==text)timer.textContent=text;
      }
    }
  }

  function targetCameraX(){
    if(practice)return (zoneWidth-W)/2;
    if(inEndless())return player.x-W*.42;
    const width=state.zone==='camp'?BASE_W:zoneWidth;
    const target=width<=W?(width-W)/2:clamp(player.x-W*.42,0,width-W);
    return clamp(target,player.x+player.w+controlRight-W,player.x-controlLeft);
  }
  function beginEnemyAttack(e,animation,d){
    const boss=e.type==='boss',flying=e.type==='moth';
    e.castingCurse=boss&&e.debuffCd<=0;
    const windup=e.castingCurse?.88:boss?.70:e.type==='elite'?.56:.40;
    e.attackDuration=Math.max(animation.attackDuration,windup/animation.hitAt);
    const cooldown=flying?(e.enraged?1.1:1.4):boss||e.enraged?1.05:1.35;
    e.attackCd=Math.max(cooldown,e.attackDuration+.28);
    e.dir=Math.sign(d)||e.dir;e.vx=0;e.laneMoving=false;
    e.attackTime=e.attackDuration;e.attackHitPending=true;e.evaded=false;e.attackDamage=e.damage*(e.enraged?1.35:1);
    e.animState='attack';e.animStateTime=0;
    effects.push({source:e,x:e.x+e.w/2,y:e.floorY,dir:e.dir,kind:boss?'enemyBoss':flying?'enemyDive':'enemySpore',life:e.attackDuration,maxLife:e.attackDuration});
    soundAt('enemyAttack',e.x+e.w/2,e.type);
  }
  function update(dt,elapsed=dt,uiElapsed=elapsed){
    if(!running)return;
    if(practice){
      if($('#panel').open&&$('#panel').dataset.id==='practice')return;
      if(practice.life)state.hp=state.maxHp;
      if(practice.mana)state.mp=state.maxMp;
      if(practice.cooldown){player.skillCd.fill(0);player.dashCd=0;}
      $('#practiceDamage').textContent='累计伤害 '+Math.round(practice.damage).toLocaleString();
    }
    if(draftOpen())return tickDraft();
    if(gearOffers.length&&offer.hidden&&!$('#panel').open)tickGearOffer(uiElapsed);
    updateDraft(dt);
    if(draftOpen())return;
    if($('#panel').open&&($('#panel').dataset.id==='explore'||['journey','campTravel'].includes($('#panel').dataset.id)&&!state.auto))return;
    // Recovery runs even during brief hit pauses, independently of attack frequency.
    for(const e of enemies)updateEnemyMeters(e,elapsed);
    if(state.auto&&autoReport)autoReport.seconds+=elapsed;
    if(state.zone==='boss'&&huntRank&&!state.bossDefeated&&!enemies.some(e=>e.scout))huntTime+=elapsed;
    if(perfectSlow>0){dt*=.42;perfectSlow=Math.max(0,perfectSlow-elapsed);}
    if(dt<=0)return;
    if(state.zone==='forest')updateExploration(dt);
    const attacker=retaliationTarget();
    uiTick-=dt;miniMapTick-=dt;if(miniMapTick<=0){miniMapTick=1/12;miniMapDue=true;}
    if(!$('#panel').open){
      if(queuedAction&&actionCooldown(queuedAction.id)<=0){
        const id=queuedAction.id;queuedAction=null;pressAction(id);
      }
      else if(queuedAction&&(queuedAction.time-=dt)<=0)queuedAction=null;
      if(!queuedAction&&player.animTime>=manualUntil&&(heldAttack!==null||keys[state.keyBindings.attack])&&actionCooldown('attack')<=0&&player.buffs.lost<=0)pressAction('attack');
    }
    impactAge+=dt;player.hurtTime=Math.max(0,player.hurtTime-dt);player.leapTime=Math.max(0,player.leapTime-dt);
    tickCombo(dt);damageFlash=Math.max(0,damageFlash-dt);if(combatBanner){combatBanner.time-=dt;if(combatBanner.time<=0)combatBanner=null;}
    const oldMp=Math.floor(state.mp);state.mp=Math.min(state.maxMp,state.mp+3.5*dt);if(Math.floor(state.mp)!==oldMp)syncHud();
    const keyboardLane=(keys[state.keyBindings.down]?1:0)-(keys[state.keyBindings.up]?1:0),manualMove=horizontalInput(),manualLane=keyboardLane||mobileInput.axisY,manualInput=manualMove||manualLane;
    const magnitude=Math.max(1,Math.hypot(manualMove,manualLane));
    let desiredMove=manualMove/magnitude,desiredLane=manualLane/magnitude;
    if(manualInput)clickMoveTarget=null;
    if(state.auto&&state.zone!=='camp'&&!manualInput){
      const target=player.autoTarget;
      if(attacker){player.autoTarget=attacker;player.autoTargetTime=0;player.autoDistance=Infinity;}
      else if(!target||target.dead||!enemies.includes(target)||player.autoFailed.has(target))player.autoTarget=selectAutoTarget();
      else if(target.type!=='elite'&&target.type!=='boss'){
        const distance=Math.hypot(player.x+player.w/2-target.x-target.w/2,player.y+player.h-target.floorY);
        if(distance<player.autoDistance-12){player.autoDistance=distance;player.autoTargetTime=0;}
        else if((player.autoTargetTime+=dt)>=3){player.autoFailed.add(target);player.autoTarget=selectAutoTarget();}
      }
      if(player.autoTarget){desiredMove=autoDirection(player.autoTarget);const support=platforms()[player.platformId];if(player.onGround&&support?.kind==='ground'&&player.autoTarget.platformId===player.platformId)desiredLane=Math.abs((player.autoTarget.laneOffset||0)-player.laneOffset)>8?Math.sign((player.autoTarget.laneOffset||0)-player.laneOffset):0;}
    }
    else if(clickMoveTarget&&!manualInput)desiredMove=clickMoveDirection();
    if(manualInput){player.autoMoveDir=player.autoPendingDir=0;player.autoPendingTime=0;}
    else if(state.auto&&player.onGround&&player.dash<=0){const requested=Math.sign(desiredMove);if(requested&&player.autoMoveDir&&requested!==player.autoMoveDir){if(player.autoPendingDir!==requested){player.autoPendingDir=requested;player.autoPendingTime=.18;}desiredMove=0;if(player.autoPendingTime<=0){player.autoMoveDir=requested;player.autoPendingDir=0;desiredMove=requested;}}else{if(requested)player.autoMoveDir=requested;player.autoPendingDir=0;player.autoPendingTime=0;}}
    const startX=player.x,startLane=player.laneOffset,dashing=player.dash>0;
    const playerSupport=platforms()[player.platformId],onLaneGround=player.onGround&&(state.zone==='forest'||state.zone==='boss')&&playerSupport?.kind==='ground';
    if(player.dash>0){player.dash-=dt;player.vx=player.dashX*520;if(onLaneGround&&player.dashY){player.laneOffset=clamp(player.laneOffset+player.dashY*520*dt,GROUND_LANE_MIN,GROUND_LANE_MAX);player.y=actorFloorY(playerSupport,player.laneOffset)-player.h;player.vy=0;}else player.vy=player.dashY*520;}
    else{
      const speed=(player.attackTime>0?185*(1+.04*talentRank('rapidStep')):240)*(player.buffs.swift>0?1.3:1)*(player.buffs.slow>0?.62:1)*(1+.03*talentRank('mobility'))*(player.buffs.bowHaste>0?1.1:1);
      if(onLaneGround&&clickMoveTarget){
        const dx=desiredMove?clickMoveTarget.x-player.x-player.w/2:0,dy=((clickMoveTarget.laneOffset??0)-player.laneOffset)/.62;
        const distance=Math.max(speed*dt,Math.hypot(dx,dy));
        desiredMove=dx/distance;desiredLane=dy/distance;
      }
      player.vx+=(desiredMove*speed-player.vx)*Math.min(1,dt*(desiredMove?14:18));if(onLaneGround&&desiredLane){player.laneOffset=clamp(player.laneOffset+desiredLane*speed*.62*dt,GROUND_LANE_MIN,GROUND_LANE_MAX);player.y=actorFloorY(playerSupport,player.laneOffset)-player.h;}if(desiredMove&&player.animTime>=manualUntil){if(!state.auto||manualMove)player.dir=Math.sign(desiredMove);else faceAuto(desiredMove);}
    }
    const wasGrounded=player.onGround,fallSpeed=player.vy;
    if(player.dash<=0)player.vy+=900*dt;
    player.x=fieldX(player.x+player.vx*dt,20,state.zone==='camp'?900:zoneWidth-player.w-15);
    player.y+=player.vy*dt;
    const floorY=actorFloorY(platforms()[0],player.laneOffset);
    player.onGround=player.y+player.h>=floorY&&player.vy>=0;
    if(player.onGround){
      player.y=floorY-player.h;player.vy=0;player.platformId=0;
      if(!wasGrounded&&fallSpeed>130)audio.sfx('land',{volume:clamp(fallSpeed/520,.35,1)});
    }
    if(player.y>zoneHeight+80){const atFieldSpawn=state.zone==='forest',respawnX=atFieldSpawn?fieldSpawnX():110,base=atFieldSpawn?platforms('forest')[0]:basePlatformAt(state.zone,respawnX);player.x=respawnX;player.laneOffset=0;player.y=actorFloorY(base,player.laneOffset)-player.h;player.platformId=platforms().indexOf(base);player.vx=player.vy=0;player.onGround=true;state.hp=Math.max(1,state.hp-10);notify(atFieldSpawn?'跌落后回到地图中央':'跌落后回到最近落脚点');syncHud();}
    if(player.shield>0&&(player.shieldTime-=dt)<=0)player.shield=player.shieldTime=0;
    if(state.weapon==='bow'&&(desiredMove||desiredLane)&&talentRank('mobileHunter'))shortenSkills(.03*talentRank('mobileHunter')*dt);
    player.animTime+=dt;
    if(bowShadow&&(bowShadow.life-=dt)<=0)bowShadow=null;
    if(bowShadow?.stationary)updateStationaryShadow(dt);
    // Measure real ground travel, undoing the depth scale. Footfalls land on run frames 0 and 2.
    const speed=Math.min(1,Math.hypot(player.x-startX,(player.laneOffset-startLane)/.62)/(240*dt));
    if(wasGrounded&&player.onGround&&!dashing&&player.hurtTime<=0&&player.attackTime<=.055&&speed>.1){
      const stride=player.stride??1.4,next=stride+(3+6*speed)*dt;
      if(Math.floor(next/2)!==Math.floor(stride/2))audio.sfx('step',{zone:state.zone,speed,volume:(.25+.15*speed)/3});
      player.stride=next%4;
    }else player.stride=null;
    player.inv=Math.max(0,player.inv-dt);player.dashCd=Math.max(0,player.dashCd-dt);player.attackCd=Math.max(0,player.attackCd-dt);player.attackTime=Math.max(0,player.attackTime-dt);player.autoPendingTime=Math.max(0,player.autoPendingTime-dt);player.autoTurnCd=Math.max(0,player.autoTurnCd-dt);player.emoteTime=Math.max(0,player.emoteTime-dt);if(!player.emoteTime)player.emote=null;player.skillCd=player.skillCd.map(v=>Math.max(0,v-dt*(1+(comboCount>=20?.15:0)+(player.buffs.staffGrace>0?.30:0))));Object.keys(player.buffs).forEach(k=>player.buffs[k]=Math.max(0,player.buffs[k]-dt));
    const eliteActive=enemies.some(e=>e.type==='elite'&&!e.expedition&&!e.dead);
    enemies.forEach(e=>{
      if(e.dead){e.deathTime=Math.max(0,(e.deathTime||0)-dt);e.hit=Math.max(0,e.hit-dt);e.animState='hit';e.animStateTime+=dt;return;}const animation=monsterAnimations[e.monsterId]||defaultMonsterAnimation,knockedBack=e.hit>0,support=platforms()[e.platformId];if(support)e.floorY=actorFloorY(support,e.laneOffset||0);e.enraged=eliteActive&&(e.type==='mush'||e.type==='moth');e.animTime+=dt;e.hit=Math.max(0,e.hit-dt);
      const attackDt=e.chill>0?dt*.6:dt;
      e.attackCd-=attackDt;e.debuffCd-=attackDt;e.attackTime=Math.max(0,e.attackTime-attackDt);
      e.slow=Math.max(0,e.slow-dt);
      if(e.chill>0)e.chill=Math.max(0,e.chill-dt);
      if(e.frozen>0)e.frozen=Math.max(0,e.frozen-dt);
      if(e.paralyzed>0)e.paralyzed=Math.max(0,e.paralyzed-dt);
      if(!e.poiseBroken)e.stun=Math.max(0,e.stun-dt,e.frozen||0,e.paralyzed||0);
      if(e.paralyzed>0||e.frozen>0&&state.weapon==='bow')e.vx=0;
      if(inEndless()){
        const shift=lapShift(e.x+e.w/2,player.x+player.w/2);
        if(shift){
          e.x+=shift;e.minX+=shift;e.maxX+=shift;e.homeX+=shift;e.patrolTargetX+=shift;
        }
      }
      if(e.poiseBroken){e.animState='hit';return;}
      if(practice&&!practice.moving){
        e.x=clamp(e.x+e.vx*dt,12,zoneWidth-e.w-12);e.vx*=Math.exp(-dt*12);e.y=e.type==='moth'?e.floorY-92:e.floorY-e.h;
        e.animState=e.hit>0?'hit':'idle';e.animStateTime+=dt;return;
      }
      const d=player.x+player.w/2-(e.x+e.w/2),playerSupport=platforms()[player.platformId],playerFloor=playerSupport?actorFloorY(playerSupport,player.laneOffset):player.y+player.h,laneDelta=playerFloor-e.floorY,sameLayer=Math.abs(laneDelta)<=18,engaged=e.platformId===player.platformId&&Math.abs(d)<=140,near=engaged&&sameLayer&&Math.abs(d)<=100,speedScale=(e.slow>0?.45:1)*(e.enraged?1.15:1)*(e.speedMult||1);
      e.patrolPause=Math.max(0,(e.patrolPause||0)-dt);if(e.patrolTargetX===undefined||e.patrolTargetX<e.minX||e.patrolTargetX>e.maxX||Math.abs(e.patrolTargetX-e.x)<18){if(e.patrolPause<=0)chooseEnemyPatrolTarget(e);}const patrolDir=e.patrolPause>0?0:Math.sign(e.patrolTargetX-e.x),patrolLaneDir=Math.abs((e.patrolTargetLane||0)-e.laneOffset)>3?Math.sign((e.patrolTargetLane||0)-e.laneOffset):0,laneDir=engaged?Math.sign(laneDelta):patrolLaneDir;if(support?.kind==='ground'&&e.attackTime<=0&&!knockedBack&&e.stun<=0){const laneSpeed=(e.type==='boss'?38:e.type==='elite'?46:e.type==='moth'?64:54)*speedScale;e.laneOffset=clamp(e.laneOffset+laneDir*laneSpeed*dt,GROUND_LANE_MIN,GROUND_LANE_MAX);e.floorY=actorFloorY(support,e.laneOffset);}
      if(!knockedBack&&e.attackTime<=0)e.dir=(engaged?Math.sign(d):patrolDir)||e.dir;
      const flying=e.type==='moth',reach=flying?65:Math.min(94,enemyTellRange(e)-8);
      e.laneMoving=!!laneDir&&support?.kind==='ground'&&e.attackTime<=0&&!knockedBack;
      if(e.stun>0){e.attackTime=0;e.attackHitPending=false;e.vx*=Math.pow(.05,dt);}
      else if(e.attackTime<=0&&(!knockedBack||(e.maxPoise&&e.hitDuration-e.hit>=.16))){
        if(e.expedition?.kind==='treasure'&&Math.abs(d)<190){
          const escape=d>0?-1:1,room=escape>0?e.maxX-e.x:e.x-e.minX;
          e.vx+=((room>10?escape*114:0)*speedScale-e.vx)*Math.min(1,dt*8);
        }else if(near&&Math.abs(d)<=reach&&e.attackCd<=0)beginEnemyAttack(e,animation,d);
        else if(flying){
          const flySpeed=(engaged&&Math.abs(d)>55?Math.sign(d)*88:engaged?0:patrolDir*58)*speedScale;
          e.vx+=(flySpeed-e.vx)*Math.min(1,dt*4);
        }else if(engaged&&Math.abs(d)>reach){const chase=Math.sign(d)*(e.type==='boss'?62:54)*speedScale;e.vx+=(chase-e.vx)*Math.min(1,dt*5);}
        else if(!engaged){const patrolSpeed=patrolDir*(e.type==='boss'?42:e.type==='elite'?38:34)*speedScale;e.vx+=(patrolSpeed-e.vx)*Math.min(1,dt*3);}
        if(near&&Math.abs(d)<=reach&&e.vx*d>0)e.vx*=Math.exp(-18*dt);
      }
      const phase=1-e.attackTime/e.attackDuration;
      if(flying){
        const dive=phase<animation.hitAt?(phase/animation.hitAt)**3:((1-phase)/(1-animation.hitAt))**2;
        e.y=e.floorY-100+Math.sin(e.animTime*4+e.phase)*(e.stun>0?5:16)*(1-dive)+48*dive;
      }else e.y=e.floorY-e.h;
      if(e.attackHitPending&&phase>=animation.hitAt){
        e.attackHitPending=false;
        if(e.castingCurse)e.debuffCd=9;
        if(!e.evaded&&strikeInRange(e)&&player.inv<=0&&player.dash<=0){
          playerHit(e.attackDamage,e.x+e.w/2,e.type,e);
          applyEnemyStatus(e);
          if(e.castingCurse)castBossDebuff(e);
        }
      }
      const animState=e.attackTime>0?'attack':e.hit>0?'hit':Math.abs(e.vx)>8||e.laneMoving?'walk':'idle';if(animState!==e.animState){e.animState=animState;e.animStateTime=0;}else e.animStateTime+=dt;
      e.vx*=Math.pow(.45,dt);e.x+=e.vx*dt;
      e.soundStep-=dt;if(near&&Math.abs(e.vx)>18&&e.soundStep<=0){soundAt('enemyMove',e.x+e.w/2,e.type,.5);e.soundStep=e.type==='moth'?.62:.86;}
      if(e.x<=e.minX||e.x>=e.maxX){e.x=clamp(e.x,e.minX,e.maxX);e.vx*=-.65;chooseEnemyPatrolTarget(e);}
      if(!knockedBack&&e.attackTime<=0&&Math.abs(e.vx)>4)e.dir=Math.sign(e.vx);
    });
    updateAttackQueue(dt);
    attacks.forEach(a=>{
      // Landed arrows stay visible without extending the damage window.
      if(a.kind==='rain'&&a.life<=0){a.life-=dt;return;}
      if(a.kind==='rain'&&a.h<H&&!a.talentEcho&&!a.group.shadow){
        const age=a.maxLife-a.life+1e-8;
        const arrow=a.arrows.find(p=>age<p.land&&age+dt>=p.land);
        if(arrow)soundAt('rainLand',arrow.x,'bow',.58);
      }
      const age=a.maxLife-a.life;
      a.life-=dt;
      if(a.spikeTarget&&age<a.delay&&!a.spikeTarget.dead){
        const e=a.spikeTarget;
        a.x=e.x+(e.w-a.w)/2;a.y+=e.floorY-a.laneY;a.laneY=e.floorY;
      }
      const elapsed=age+dt+1e-8;
      if(a.kind==='shard'){moveShard(a,Math.min(1,elapsed/a.delay));return;}
      if(a.beats){
        // A chain visits each sector once. Expanding waves hit the centre again on every pulse.
        const beat=a.beats.findIndex(at=>age+1e-8<at&&elapsed>=at);
        if(beat<0)return;
        a.beat=beat;
        if(a.radii){a.hits.clear();a.slammed=beat===3;}
        if(!a.talentEcho){
          const x=a.nodes?a.originX+a.dir*a.nodes[beat].dx:a.x+a.w/2;
          soundAt(a.nodes?'chainBolt':'thunderRing',x,'staff',a.slammed||!beat?1:.68);
          if(isWorldVisible(x,a.laneY,0,0,0))shake=Math.max(shake,a.slammed?4:2);
        }
      }
      a.x+=(a.vx||0)*dt;
      const eruption=a.kind==='divine'||a.kind==='fireSeal'||a.kind==='returnBolt'||a.kind==='meteor';
      const active=elapsed>=a.delay&&(!eruption||age+1e-8<a.delay);
      if(a.lastPulse!==undefined&&active&&age+1e-8<a.delay){
        audio.sfx('starPulse',{last:a.lastPulse});
        shake=Math.max(shake,a.lastPulse?7:2);
      }
      if(eruption&&active){
        if(a.kind==='divine'){
          const x=a.x+a.w/2;
          if(a.element)scheduleAttack(()=>divineWave(a),120);
          effects.push({kind:'divineCrater',element:a.element,x,y:a.laneY,radius:a.w/2,shadow:a.group.shadow,life:1.6,maxLife:1.6});
          if(!a.group.shadow){soundAt('divineLand',x,'bow');shake=Math.max(shake,9);}
        }else if(a.kind==='meteor'){
          effects.push({kind:'meteorCrater',x:a.impactX,y:a.impactY+12,radius:a.w*.44,life:2.8,maxLife:2.8});
          soundAt('meteorLand',a.impactX,'staff',a.talentEcho?.55:1);
          shake=Math.max(shake,a.talentEcho?2:5);
        }else soundAt(a.kind==='returnBolt'?'chainBolt':'fireBurst',a.x+a.w/2,'staff',a.talentEcho?.6:1);
      }
      if(a.target){
        const e=a.target;
        if(e.dead||!enemies.includes(e)){a.life=0;return;}
        if(a.group.stationary)a.originX+=lapShift(a.originX,e.x+e.w/2);
        const t=Math.min(1,(a.maxLife-a.life)/a.delay);
        a.x=a.originX+(e.x+e.w/2-a.originX)*t-a.w/2;
        a.y=a.originY+(e.y+e.h/2-a.originY)*t-a.h/2-160*t*(1-t);
        a.dir=Math.sign(e.x+e.w/2-a.originX)||a.dir;
        if(active){resolveAttackHit(a,e);a.life=0;}
        return;
      }
      if(a.nextTick&&a.nextTick<(a.ticks||3)){
        const next=a.delay+a.maxLife*a.nextTick/(a.ticks||3);
        if(elapsed>=next){a.hits.clear();a.nextTick++;}
      }
      if(!active)return;
      const px=player.x+player.w/2,py=player.y+player.h/2;
      const laneReach=a.h>=H?Infinity:a.kind==='rain'||a.kind==='divine'?RAIN_REACH:['meteor','starfallPulse','nova','jobBlade','fireSeal'].includes(a.kind)?46:30;
      const bolt=a.bowArrow||a.kind==='orb'||a.kind==='orbBig';
      const candidates=enemies.filter(e=>{
        if(e.dead||a.hits.has(e)||Math.abs(e.floorY-a.laneY)>laneReach||a.spikeTarget&&e!==a.spikeTarget)return false;
        if(a.element)return divineDistance(a,e)<=1;
        if(a.kind==='rain'||a.kind==='divine')return a.x<e.x+e.w&&a.x+a.w>e.x;
        if(bolt){
          // Test the swept flight path in this lane, including short enemies under the upper arc.
          const prev=age===0?a.originX:a.x+a.w/2-a.vx*dt,tip=a.x+a.w/2+a.dir*a.w/2;
          return Math.min(prev,tip)<e.x+e.w&&Math.max(prev,tip)>e.x;
        }
        if(a.nodes){
          const d=(e.x+e.w/2-a.originX)*a.dir,step=a.w/3;
          return d+e.w/2>=step*a.beat&&d-e.w/2<=step*(a.beat+1);
        }
        if(a.radii)return Math.abs(e.x+e.w/2-a.x-a.w/2)<=a.w/2*a.radii[a.beat]+e.w/2;
        return rects(a,e);
      }).sort((left,right)=>bolt?(a.dir>0?left.x-right.x:right.x+right.w-left.x-left.w):
        left===attacker?-1:right===attacker?1:Math.hypot(left.x+left.w/2-px,left.y+left.h/2-py)-Math.hypot(right.x+right.w/2-px,right.y+right.h/2-py));
      for(const e of candidates){
        if(a.radii?a.hits.size>=a.group.maxTargets:!bolt&&!a.group.targets.has(e)&&a.group.targets.size>=a.group.maxTargets)continue;
        resolveAttackHit(a,e);
        const spent=bolt||a.kind==='arrow';
        if(spent){a.life=0;break;}
      }
    });attacks=attacks.filter(a=>a.life>0||a.kind==='rain'&&a.life>-ARROW_HOLD);
    if(starfallUltimate){if(starfallUltimate.zone!==state.zone||((starfallUltimate.life-=dt)<=0))starfallUltimate=null;}
    effects.forEach(f=>f.life-=f.source?.chill>0?dt*.6:dt);effects=effects.filter(f=>f.life>0);if(effects.length>80)effects.splice(0,effects.length-80);shake=Math.max(0,shake*Math.exp(-dt*13)-dt*5);
    particles.forEach(p=>{p.life-=dt;p.vy+=300*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;});particles=particles.filter(p=>p.life>0);
    damageNumbers.forEach(d=>{
      d.pulse=Math.max(0,d.pulse-dt*5);
      if(d.hold>0){
        d.hold-=dt;
        if(d.hold<=0){
          d.pulse=.7;
          if(d.critical&&state.effectLevel!=='reduced')burst(d.x,d.y-10,'#ff9a42',6);
        }
      }else{
        d.life-=dt;
        d.y-=dt*(state.effectLevel==='reduced'?12:21+38*d.pulse);
      }
    });
    damageNumbers=damageNumbers.filter(d=>d.life>0);
    drops.forEach(d=>{d.life+=dt;const px=player.x+player.w/2,py=player.y+player.h/2,dx=px-d.x,dy=py-d.y,dist=Math.hypot(dx,dy);if(d.life<d.collectAt){d.vy+=420*dt;d.vx*=Math.pow(.2,dt);d.x+=d.vx*dt;d.y+=d.vy*dt;const floor=d.floorY??basePlatformAt(state.zone,d.x).y-8;if(d.y>floor){d.y=floor;d.vy=-Math.abs(d.vy)*.24;}}else{d.vx+=dx*dt*18;d.vy+=dy*dt*18;d.vx*=Math.pow(.28,dt);d.vy*=Math.pow(.28,dt);d.x+=d.vx*dt;d.y+=d.vy*dt;}if(d.life>=d.collectAt&&dist<26){collectDrop(d);refreshQuests();save(false);}});drops=drops.filter(d=>!d.picked);
    enemies=enemies.filter(e=>!e.dead||e.deathTime>0||e.scout);updateAutoProgress(dt);
    refreshChannelElite();
    if(temporaryHunt()&&bountyTarget()!==state.fieldMapId){
      const back=channelState().bounty?.returnMap;
      $('#panel').close();
      if(back&&state.unlockedFieldMaps.includes(back))enterZone('forest',110,false,back);
      else{state.auto=false;enterZone('camp',560,false);}
      return;
    }
    if(state.zone==='forest'&&!inEndless()){if(channelState().eliteReady)spawnElite();else ensureQuestElite();}
    if(inEndless()){
      for(let i=respawns.length-1;i>=0;i--)if((respawns[i]-=dt)<=0){
        respawns.splice(i,1);spawnReinforcement();
      }
    }
    camera+=(targetCameraX()-camera)*Math.min(1,dt*6);cameraY+=(clamp(player.y-H*.55,0,Math.max(0,zoneHeight-H))-cameraY)*Math.min(1,dt*6);
    if(state.zone==='forest'&&!temporaryHunt()&&!inEndless()&&state.quests.landmarks.status==='active'){const mark=player.x>=3300?3:player.x>=2600?2:player.x>=1100?1:player.x>=180?0:-1,names=['菌菇聚落','荧光菌瀑','补给前哨','巢穴入口'],marks=state.quests.landmarks.marks||(state.quests.landmarks.marks=[]);if(mark>=0&&!marks.includes(mark)){marks.push(mark);notify(`发现探索地标 · ${names[mark]}`);addChatMessage('system',`区域探索 · ${names[mark]}`,'xp');refreshQuests();save(false);}}
    if(uiTick<=0){uiTick=1/12;updateRealtimeHud();}
  }

  function drawEliteAtmosphere(){
    if(state.effectLevel==='reduced'||!enemies.some(e=>e.type==='elite'&&!e.dead&&isWorldVisible(e.x,e.y,e.w,e.h,180)))return;
    const t=player.animTime,glow=ctx.createRadialGradient(W*.5,H*.5,H*.32,W*.5,H*.5,W*.58);
    glow.addColorStop(0,'rgba(124,33,27,0)');glow.addColorStop(1,`rgba(175,49,27,${.26+Math.sin(t*3)*.06})`);
    ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(255,146,77,.46)';
    for(let i=0;i<14;i++){const x=(i*157+Math.sin(t+i)*26)%W,y=H-(i*71+t*(12+i))%H;ctx.beginPath();ctx.arc(x,y,.7+i%3*.38,0,Math.PI*2);ctx.fill();}
  }
  let enemyHud=null,compactCombatSlot=null;
  // Measure the DOM bars only when they appear or the viewport changes.
  function syncCombatSlot(){
    compactCombatSlot=null;
    if(!enemyHud)return;
    const game=canvas.getBoundingClientRect(),hud=enemyHud.getBoundingClientRect();
    const unit=game.height/H,scale=Math.min(unit,hud.width/292);
    const bottom=hud.top+hud.height-game.top;
    compactCombatSlot={y:bottom/unit,scale:scale/unit};
    $('#toast').style.setProperty('--after-combat',`${bottom+76*scale}px`);
  }
  function drawCombatOverlay(){
    const hpRatio=state.hp/state.maxHp,reduced=state.effectLevel==='reduced';
    ctx.save();
    if(hpRatio<.3){
      const danger=(1-hpRatio/.3)*(reduced?.32:.46+Math.sin(player.animTime*4)*.09);
      ctx.strokeStyle=`rgba(209,48,45,${danger})`;ctx.lineWidth=8;ctx.strokeRect(2,2,W-4,H-4);
    }
    if(damageFlash>0){
      // Knockback points away from the attacker. Light only the edge the hit came from.
      const weight=player.hitWeight||1,t=clamp(damageFlash/(reduced?.16:.32),0,1);
      const reach=H*(reduced?.13:.16+.085*weight),intensity=t*t*(reduced?.36:.54+.19*weight);
      ctx.save();
      if(player.hitDir<0){ctx.translate(W,0);ctx.scale(-1,1);}
      const edge=ctx.createLinearGradient(0,0,reach,0);
      edge.addColorStop(0,'#ff9569');edge.addColorStop(.08,'#ed4c38');edge.addColorStop(.42,'rgba(195,25,34,.46)');edge.addColorStop(1,'rgba(175,18,25,0)');
      ctx.globalAlpha=intensity;ctx.fillStyle=edge;ctx.fillRect(0,0,reach,H);
      if(!reduced){
        const y=H*.52;
        for(const side of [-1,1])fxRibbon(0,y+side*H*.18,reach*.51,y+side*9,-side*8,6,'#ffd5a7',intensity*.75);
        fxSpark(reach*.52,y,7+weight*5,'#fff2c5',intensity);
      }
      ctx.restore();
    }
    if(compactCombatSlot&&(combatBanner||comboCount>=3)){
      const {y,scale}=compactCombatSlot;
      ctx.translate(W/2,y);ctx.scale(scale,scale);ctx.translate(-W/2,-60);
    }
    if(combatBanner&&comboCount<3){const alpha=clamp(combatBanner.time<.5?combatBanner.time*2:combatBanner.time>2.7?(3.2-combatBanner.time)*2:1,0,1);ctx.globalAlpha=alpha;ctx.textAlign='center';ctx.fillStyle='rgba(22,18,14,.78)';ctx.strokeStyle='rgba(238,204,118,.55)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(W*.5-146,70,292,41,8);ctx.fill();ctx.stroke();ctx.font='900 15px sans-serif';ctx.fillStyle='#fff0bc';ctx.fillText(combatBanner.text,W*.5,88);ctx.font='700 8px sans-serif';ctx.fillStyle='#d7cda9';ctx.fillText(combatBanner.sub,W*.5,103);ctx.globalAlpha=1;}
    if(comboCount>=3){
      const kick=clamp((comboTimer-2.83)/.17,0,1),scale=reduced?1:1+.14*kick*kick;
      ctx.globalAlpha=comboTimer>0?1:.64;
      ctx.translate(W*.5,H*.18);ctx.scale(scale,scale);ctx.textAlign='center';ctx.lineJoin='round';
      ctx.font=`900 ${comboCount>=30?28:24}px sans-serif`;
      ctx.lineWidth=2;ctx.strokeStyle='#4e271b';ctx.fillStyle=comboCount>=30?'#ffbc58':'#ffe19b';
      ctx.strokeText(`${comboCount} 连击`,0,0);ctx.fillText(`${comboCount} 连击`,0,0);
      ctx.fillStyle='rgba(38,27,24,.72)';ctx.fillRect(-33,5,66,2);ctx.fillStyle='#ffe2a3';ctx.fillRect(-33,5,66*Math.min(1,comboTimer/3),2);
      ctx.font='800 13px sans-serif';ctx.fillStyle='#fffada';ctx.strokeStyle='#241815';ctx.lineWidth=3;
      const remaining=Math.max(player.buffs.swordFury,player.buffs.staffGrace,player.buffs.bowFocus);
      const rhythm=remaining>0?buffData[state.weapon].name+'  '+remaining.toFixed(1)+'s':comboBurst>0?comboBonuses[75]+'  '+comboBurst.toFixed(1)+'s':
        nextComboBonus();
      ctx.strokeText(rhythm,0,23);ctx.fillText(rhythm,0,23);
    }
    ctx.restore();
  }
  function prepareSceneGradients(){
    const m=maps[state.zone],key=`${state.zone}:${m.sky}`;if(sceneGradients.zone!==key){const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,m.sky);sky.addColorStop(1,'#071117');sceneGradients.zone=key;sceneGradients.sky=sky;}}
  function isWorldVisible(x,y,w=0,h=0,margin=96){return x+w>=camera-margin&&x<=camera+W+margin&&y+h>=cameraY-margin&&y<=cameraY+H+margin;}
  function draw(){
    prepareSceneGradients();ctx.fillStyle=sceneGradients.sky;ctx.fillRect(0,0,W,H);
    drawBackgroundArt();
    const tremor=state.effectLevel==='reduced'?0:shake;
    let drop=0;
    if(tremor&&!reduceMotion){
      const slam=attacks.find(a=>a.slammed&&!a.talentEcho&&a.maxLife-a.life<a.slamAt+.16&&isWorldVisible(a.x,a.y,a.w,a.h,0));
      if(slam){
        const t=slam.maxLife-slam.life-slam.slamAt;
        drop=4.5*Math.cos(t*55)*Math.exp(-t*20);
      }
    }
    const viewX=-camera+impactDir*Math.cos(impactAge*68)*tremor*.52,viewY=-cameraY-Math.cos(impactAge*49)*tremor*.29+drop;
    ctx.save();ctx.translate(viewX,viewY);
    const front=[];
    if(state.zone==='forest'){drawSectionProps();drawEnvironmentItems(front);drawForegroundLandmarks();drawExploration();}else drawPlatforms();
    if(state.zone==='camp')drawCamp();else if(state.zone==='boss'&&!practice)drawBossProps();
    if(starfallUltimate){
      ctx.save();ctx.translate(-viewX,-viewY);
      window.drawAstralSky(ctx,starfallUltimate,W,H,player.x+player.w/2+viewX,player.y+player.h+viewY,state.effectLevel==='reduced');
      ctx.restore();
    }
    const frontEffects=[];
    // Tall eruptions behind the actors. Their contact sparks stay on top.
    for(const a of attacks)if(a.kind==='rain'&&a.life>0&&a.h<H&&!a.talentEcho&&isWorldVisible(a.x,a.y,a.w,a.h,180))drawRainField(a);
    for(const a of attacks)if(backAttack(a)&&isWorldVisible(a.x,a.y,a.w,a.h,180))drawAttack(a);
    for(const f of effects){
      if(!isWorldVisible(f.x,f.y,0,0,320))continue;
      if(f.kind==='divineCrater'){bowFX.impact(ctx,f.x,f.y,1-f.life/f.maxLife,f.radius,f.shadow,true,f.element);frontEffects.push(f);}
      else if(f.kind==='divineArc'||f.kind==='bowDraw'||f.kind==='bowLaunch'||f.kind.startsWith('impact')||f.kind==='battleCue'||f.kind==='playerHit'||f.kind==='potionUse'||f.kind==='enemyDive'||f.kind==='enemySpore')frontEffects.push(f);
      else drawEffect(f);
    }
    for(const card of state.run?.queue||[])if(card.age<.82)drawCardDrop(card);
    drops.forEach(d=>{if(isWorldVisible(d.x,d.y,0,0,d.gear?118:32))drawDrop(d);});
    const visibleEnemies=enemies.filter(e=>isWorldVisible(e.x,e.y,e.w,e.h,96));
    drawActors(visibleEnemies,front);
    for(const e of visibleEnemies){
      if(e.dead)continue;
      if(e.frozen>0)drawBowLayer(e.controlShadow,e.x-60,e.y-50,e.w+120,e.h+96,c=>window.DaylessMageFX.frozen(c,e));
      if(e.paralyzed>0)bowFX.arc(ctx,e.x,e.y+e.h*.24,e.x+e.w,e.y+e.h*.76,2-e.paralyzed,e.controlShadow);
      if(e.chill>0&&!e.frozen){
        const x=e.x+e.w/2,y=e.y+e.h;
        drawBowLayer(e.chillShadow,x-50,y-34,100,48,c=>{
          c.save();
          fxRing(x,y-2,22,5,'#85e9ff',.65,1.5,0,e.animTime*2,e.animTime*2+Math.PI*1.65,c);
          fxSpark(x+16,y-9+3*Math.cos(e.animTime*6),6,'#e7ffff',.9,c);c.restore();
        });
      }
    }
    for(const a of attacks)if(!backAttack(a)&&isWorldVisible(a.x,a.y,a.w,a.h,180))drawAttack(a);
    frontEffects.forEach(drawEffect);
    visibleEnemies.forEach(drawEnemyStatus);
    drawPlayerIdentity();
    particles.forEach(p=>{if(!isWorldVisible(p.x,p.y,0,0,24))return;ctx.globalAlpha=clamp(p.life*1.8,0,1);ctx.shadowBlur=0;ctx.fillStyle=p.color;ctx.beginPath();ctx.moveTo(p.x,p.y-3);ctx.lineTo(p.x+3,p.y);ctx.lineTo(p.x,p.y+3);ctx.lineTo(p.x-3,p.y);ctx.closePath();ctx.fill();});ctx.globalAlpha=1;damageNumbers.forEach(d=>{if(isWorldVisible(d.x,d.y,0,0,48))drawDamageNumber(d);});ctx.shadowBlur=0;ctx.globalAlpha=1;drawMapEditor();drawGroundEditorOutline();ctx.restore();drawEliteAtmosphere();
    drawCaveLedge();
    if(!mapEditor.enabled&&art.ledge.naturalWidth){
      const box=heroDrawBounds(viewX,viewY);
      if(box.y+box.h>H-170&&(box.x<140||box.x+box.w>W-140))drawOccludedHero(box,drawCaveLedge);
    }
    drawCombatOverlay();
    if(miniMapDue){drawMiniMap();miniMapDue=false;}
  }
  function drawMiniMap(){
    const pad=10,sx=(miniW-pad*2)/zoneWidth,sy=49/zoneHeight;
    const origin=inEndless()?player.x+player.w/2-zoneWidth/2:0;
    const xAt=x=>pad+clamp(x-origin,0,zoneWidth)*sx,yAt=y=>32+clamp(y,0,zoneHeight)*sy;
    const c=miniCtx;
    c.clearRect(0,0,miniW,miniH);c.save();
    if(zoneWidth>W){
      const left=xAt(clamp(camera,origin,origin+zoneWidth-W)),top=yAt(cameraY)+9;
      c.fillStyle='#ffe9aa24';c.strokeStyle='#ffe297a3';c.lineWidth=1;
      c.fillRect(left,top,W*sx,35);c.strokeRect(left,top,W*sx,35);
    }
    platforms().forEach((p,i)=>{
      const x=xAt(origin+p.x),y=yAt(p.y),w=xAt(origin+p.x+p.w)-x;
      c.fillStyle='#422c2b';c.fillRect(x,y,w,i?3:4);
      c.fillStyle=i?'#efc488':'#edcf93';c.fillRect(x,y,w,1.6);
    });
    function marker(x,y,color,r=2,diamond=false){
      const cx=xAt(x),cy=yAt(y);
      c.beginPath();
      if(diamond){c.moveTo(cx,cy-r);c.lineTo(cx+r,cy);c.lineTo(cx,cy+r);c.lineTo(cx-r,cy);c.closePath();}
      else c.arc(cx,cy,r,0,Math.PI*2);
      c.strokeStyle='#2e1c20';c.lineWidth=1.5;c.stroke();c.fillStyle=color;c.fill();
    }
    if(state.zone==='camp'){
      if(state.rescued)marker(surveyorX(),CAMP_CENTER_Y-43,'#93fada');
      campNpcs.forEach(n=>marker(n.x,n.y-58*(n.scale||1),n.color,2.6));
    }else if(state.zone==='forest'){
      drawExplorationMap(marker);
    }else marker(35,FIELD_GROUND-38,'#93ffcf',4,true);
    for(const e of enemies){
      if(e.dead)continue;
      const boss=e.type==='boss',elite=e.type==='elite';
      marker(e.x+e.w/2,e.y+e.h/2,boss?'#ff506a':elite?'#ffac46':e.type==='moth'?'#90e4ff':'#eda1f1',boss?5:elite?4:2,boss||elite);
    }
    c.translate(xAt(player.x+player.w/2),yAt(player.y+player.h/2));
    c.beginPath();c.arc(0,0,6.4,0,Math.PI*2);c.fillStyle='#18362d';c.fill();
    c.strokeStyle='#83ffda';c.lineWidth=1.5;c.stroke();
    c.rotate(player.dir>0?Math.PI/2:-Math.PI/2);
    c.fillStyle='#ffe191';c.beginPath();c.moveTo(0,-5);c.lineTo(3.7,3.6);c.lineTo(0,2);c.lineTo(-3.7,3.6);c.closePath();c.fill();
    c.restore();
  }
  function drawGroundShadow(x,y,rx,ry,alpha=.34){ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const shadow=ctx.createRadialGradient(0,0,0,0,0,1);shadow.addColorStop(0,`rgba(12,10,8,${alpha})`);shadow.addColorStop(.42,`rgba(12,10,8,${alpha*.68})`);shadow.addColorStop(.78,`rgba(12,10,8,${alpha*.18})`);shadow.addColorStop(1,'rgba(12,10,8,0)');ctx.fillStyle=shadow;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore();}
  const lootFrames={hp:0,mp:1,attack:2,defense:3,exp:4,xp:5,gold:6,mushroomCap:8,venom:9};
  function drawGearLight(d,rank,fade){
    const full=state.effectLevel!=='reduced',t=d.life,color=d.color;
    ctx.save();ctx.globalAlpha=fade;ctx.globalCompositeOperation='lighter';
    const radius=21+rank*3,h=[0,27,54,81,110][rank];
    const halo=ctx.createRadialGradient(0,3,2,0,3,radius);
    halo.addColorStop(0,color+'85');halo.addColorStop(1,color+'00');
    ctx.fillStyle=halo;ctx.fillRect(-radius,3-radius,radius*2,radius*2);
    ctx.strokeStyle=color;ctx.lineWidth=1.1;
    ctx.beginPath();ctx.ellipse(0,13,15+rank*1.7,4,0,0,Math.PI*2);ctx.stroke();
    if(rank){
      const beam=ctx.createLinearGradient(0,8,0,-h);
      beam.addColorStop(0,color+'a8');beam.addColorStop(.52,color+'55');beam.addColorStop(1,color+'00');
      ctx.fillStyle=beam;
      const rays=rank>=3?3:1;
      for(let i=0;i<rays;i++){
        const x=i===0?0:i===1?-10:10,w=i?2:4+rank;
        ctx.beginPath();ctx.moveTo(x-w,11);ctx.lineTo(x+w,11);ctx.lineTo(x*1.7+w*.42,-h);ctx.lineTo(x*1.7-w*.42,-h);ctx.fill();
      }
      ctx.fillStyle=color;
      for(let i=0;i<rank;i++){
        const p=full?(t*.56+i/rank)%1:(i+.5)/rank,x=(i%2?-1:1)*(12+4*Math.sin(i*7+p*4)),y=-p*h*.72-6,r=2+Math.sin(p*Math.PI)*2;
        ctx.globalAlpha=fade*(full?Math.sin(p*Math.PI):1);
        ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.6,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.6,y);ctx.fill();
      }
      if(rank===4){
        ctx.globalAlpha=fade;ctx.fillStyle='#ffe393';ctx.beginPath();
        ctx.moveTo(-7,-40);ctx.lineTo(-9,-48);ctx.lineTo(-4,-45);ctx.lineTo(0,-51);ctx.lineTo(4,-45);ctx.lineTo(9,-48);ctx.lineTo(7,-40);ctx.closePath();ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawDrop(d){
    const gear=d.gear,coin=d.kind==='gold',homing=d.life>=d.collectAt,t=d.life;
    const ore=d.kind==='ore'&&forge.materials[d.key];
    const image=gear?gearIconSheet(gear.setId):ore?art.ores:art.loot;
    if(!image.complete||!image.naturalWidth)return;
    const index=gear?gearArtIndex(gear.slot,gear.weapon):ore?ore.index:lootFrames[d.potion||d.kind];
    const fw=image.naturalWidth/4,fh=image.naturalHeight/(gear||ore?2:4);
    const rank=gear?gearQualityOrder.indexOf(gear.quality):0;
    const size=gear?32+rank*1.5:coin?17:d.kind==='potion'?26:23;
    ctx.save();ctx.translate(d.x,d.y);
    if(!homing)drawGroundShadow(0,d.floorY-d.y+(gear?14:9),size*.62,4,.42);
    if(gear)drawGearLight(d,rank,homing?.25:1);
    const full=state.effectLevel!=='reduced',floating=full&&!homing&&t>.7;
    ctx.translate(0,(gear?-4:0)+(floating?Math.sin(t*4+d.spin)*1.8:0));
    if(full&&!homing){
      if(coin)ctx.rotate(Math.sin(t*5+d.spin)*.24);
      else ctx.rotate(Math.sin(t*5+d.spin)*Math.max(.04,.35-t*.4));
    }
    if(!coin){ctx.shadowColor=gear?d.color:'#34201a';ctx.shadowBlur=gear?5+rank:3;}
    ctx.drawImage(image,index%4*fw,Math.floor(index/4)*fh,fw,fh,-size/2,-size/2,size,size);
    ctx.restore();
  }
  // Local-space brush marks. Keep the bright edge narrow so silhouettes read through a cast.
  function fxRibbon(x,y,ex,ey,bend,width,color,alpha,c=ctx){
    const dx=ex-x,dy=ey-y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,cx=x+dx*.5+nx*bend,cy=y+dy*.5+ny*bend;
    c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(cx-nx*width,cy-ny*width,ex,ey);c.quadraticCurveTo(cx+nx*width,cy+ny*width,x,y);c.fill();
  }
  function fxSpark(x,y,r,color,alpha,c=ctx){
    c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);
    for(const side of [1,-1]){c.quadraticCurveTo(x,y,x+r*.74*side,y);c.quadraticCurveTo(x,y,x,y+r*side);}
    c.fill();
  }
  function fxHalo(x,y,r,color,alpha,ry=r,c=ctx){
    if(state.effectLevel==='reduced'||alpha<=0||r<=0||ry<=0)return;
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=alpha;
    c.translate(x,y);c.scale(r,ry);
    const glow=c.createRadialGradient(0,0,0,0,0,1);
    glow.addColorStop(0,color);glow.addColorStop(1,'transparent');
    c.fillStyle=glow;c.fillRect(-1,-1,2,2);c.restore();
  }
  function fxBeam(x,y,ex,ey,bend,width,color,alpha){
    if(state.effectLevel!=='reduced')fxRibbon(x,y,ex,ey,bend,width*2.2,color,alpha*.19);
    fxRibbon(x,y,ex,ey,bend,width,color,alpha*.88);
    fxRibbon(x,y,ex,ey,bend,width*.34,'#fffde9',alpha);
  }
  function fxRing(x,y,rx,ry,color,alpha,width=1.5,rotation=0,start=0,end=Math.PI*2,c=ctx){
    c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.ellipse(x,y,rx,ry,rotation,start,end);c.stroke();
  }
  function fxShards(t,r,color,alpha,count=10){
    const travel=t*(2-t),gravity=t*t*r*.35;
    for(let i=0;i<(state.effectLevel==='reduced'?3:count);i++){
      const angle=i*2.4+.3,x=r*Math.cos(angle)*(.63+i%4*.14),y=r*Math.sin(angle)*(.42+i%3*.2),tail=travel*.83;
      fxRibbon(x*tail,y*tail+gravity,x*travel,y*travel+gravity,1,2+i%3,i%3?color:'#fff9dd',alpha);
    }
  }
  function drawDamageNumber(d){
    const reduced=state.effectLevel==='reduced',kick=d.pulse*d.pulse;
    const scale=1+kick*(reduced?.05:d.critical?.26:d.taken?.21:.16);
    const alpha=clamp(d.life/.23,0,1)*(d.stacked?.87:1);
    const text=(d.taken?'−':'')+d.value,size=d.size;
    const ink=d.taken?'#64232d':d.critical?'#723319':'#46291f';
    const color=d.taken?'#ff6958':d.critical?'#ff9b27':'#ffe4a8';
    ctx.save();ctx.translate(Math.round(d.x*2)/2,Math.round(d.y*2)/2);ctx.scale(scale,scale);
    ctx.globalAlpha=alpha;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineJoin='round';
    ctx.font='900 '+size+'px "Segoe UI",sans-serif';
    if(d.critical&&!d.stacked){
      ctx.translate(6,0);
      const edge=ctx.measureText(text).width/2;
      ctx.font='900 11px "Microsoft YaHei",sans-serif';ctx.lineWidth=2;ctx.strokeStyle=ink;
      ctx.strokeText('暴击',-edge-13,-5);ctx.fillStyle=d.taken?'#ffac94':'#ffe68e';ctx.fillText('暴击',-edge-13,-5);
      if(!reduced)fxSpark(edge+8,-size*.57,5+kick*5,'#fff2ad',alpha);
      ctx.font='900 '+size+'px "Segoe UI",sans-serif';
    }
    const tint=ctx.createLinearGradient(0,-size*.74,0,0);
    tint.addColorStop(0,d.taken?'#ffded2':'#fffde9');tint.addColorStop(.82,color);
    ctx.lineWidth=size*.092;ctx.strokeStyle=ink;ctx.fillStyle=ink;
    ctx.fillText(text,0,1.6);ctx.strokeText(text,0,0);ctx.fillStyle=tint;ctx.fillText(text,0,0);
    ctx.restore();
  }
  // Painted accents share a sheet. All motion, trails and contacts use game coordinates.
  const combatFrames={
    ember:[115,56,270,327],jade:[480,36,316,355],tide:[928,27,250,363],
    crystal:[75,478,295,280],vine:[477,438,277,366],comet:[791,522,432,192],
    arrow:[39,958,375,108],star:[459,834,334,349],flare:[834,829,368,323]
  };
  function fxArt(frame,x,y,w,h,alpha,angle=0,c=ctx){
    const sheet=art.combat;
    if(!sheet.complete||!sheet.naturalWidth||alpha<=0||w<1||h<1)return;
    c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=Math.min(1,alpha);
    const [sx,sy,sw,sh]=combatFrames[frame];
    // Arrows follow the tip, vines rise from the floor. Fit other art inside its effect.
    const scale=frame==='arrow'?w/sw:frame==='vine'?h/sh:Math.min(w/sw,h/sh);
    c.drawImage(sheet,sx,sy,sw,sh,-sw*scale/2,-sh*scale/2,sw*scale,sh*scale);c.restore();
  }
  function drawMeteor(a,alpha){window.DaylessMageFX.meteor(ctx,a,art.mageFx);}
  const ARROW_HOLD=.5,RAIN_REACH=46;
  function rainDepth(a){
    const floor=actorFloorY(platforms()[0]);
    if(a.h>=H)return {center:floor,radius:26};
    const back=Math.max(floor+GROUND_LANE_MIN,a.laneY-RAIN_REACH),front=Math.min(floor+GROUND_LANE_MAX,a.laneY+RAIN_REACH);
    return {center:(front+back)/2,radius:(front-back)/2};
  }
  // One schedule drives flight, ground contact, sound and the half-second hold.
  function rainArrows(a){
    const sky=a.h>=H,count=sky?18:a.arrowsPerWave*a.ticks,seed=a.rainSeed;
    const {center,radius}=rainDepth(a),step=(a.maxLife-a.delay-.03)/(count-1);
    // Damage ticks stay independent of the continuous stream of arrows.
    const lanes=Array.from({length:count},(_,i)=>i);
    lanes.sort((l,r)=>seeded(seed+l)-seeded(seed+r));
    return lanes.map((lane,i)=>{
      const jitter=i===0||i===count-1?0:(seeded(seed+count+i)-.5)*.4;
      const x=a.x+a.w*(lane+.1+.8*seeded(seed+2*count+i))/count;
      const y=center+radius*(sky?1:.82)*(2*seeded(seed+3*count+i)-1);
      return {x,y,i,land:a.delay+(i+jitter)*step,flight:a.delay};
    });
  }
  function drawRainField(a){
    if(a.group.shadow)return;
    const {center,radius}=rainDepth(a),age=a.maxLife-a.life,r=a.w*.5;
    const open=1-(1-Math.min(1,age/.18))**3,alpha=open*Math.min(1,a.life/.26);
    const tint=a.wind?'#53ffd7':a.group.evo===1?'#8deaff':a.group.evo===2?'#ff834e':'#ffbc47',light=a.wind?'#daffef':'#fff0ad';
    ctx.save();ctx.translate(a.x+r,center);
    fxHalo(0,0,r*1.18,tint,alpha*.32,radius*1.6);
    fxRing(0,0,r,radius,tint,alpha*.75,2);
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      fxRing(0,0,r*.94,radius-5,light,alpha,1.3,0,-1.12,1.12);
      fxSpark(r,0,10,light,alpha);
      ctx.restore();
    }
    ctx.restore();
  }
  function rainDebris(c,age,seed,full){
    const t=age/.32;
    if(full)for(const side of [-1,1]){
      const x=side*(3+18*t*(2-t)),y=-2-t*13;
      bowFX.glow(c,x,y,8+12*t,5+10*t,'#dfad7e',1-t*t);
      bowFX.glow(c,x*.66,y*.52,8+9*t,4+5*t,'#ffe0a7',.84*(1-t));
    }
    for(let j=0;j<(full?6:2);j++){
      const r=seeded(seed*7+j),u=t/(.72+.28*r);
      if(u>=1)continue;
      const x=(j%2?1:-1)*(2+u*(16+18*seeded(seed*19+j+1))),y=-4*u*(1-u)*(9+15*r);
      bowFX.rock(c,x,y,(j<2?3.5:2)*Math.min(1,4*(1-u)),6*u+r*4,j);
    }
  }
  function drawArrowRain(a){
    const sky=a.h>=H,full=state.effectLevel!=='reduced',age=a.maxLife-a.life;
    const color=a.wind?'#62ffde':a.group.evo===1?'#8deaff':a.group.evo===2?'#ff834e':'#ffb637',alpha=a.talentEcho?.52:1;
    for(const {x,y,land,flight,i} of a.arrows){
      const since=age-land;
      if(since < -flight||since>=ARROW_HOLD-1e-8)continue;
      const tipY=since<0?y+((1+since/flight)**2-1)*a.h:y;
      const scale=.58,length=scale*(sky?95:a.group.evo===2?116:86+6*(i%3)),fade=alpha*Math.min(1,(ARROW_HOLD-since)/.09);
      ctx.save();ctx.translate(x,tipY);
      if(a.group.shadow){
        ctx.globalAlpha=fade;
        bowFX.shadowLayer(ctx,-44,-68,88,80,c=>{
          if(since>=0&&since<.32)rainDebris(c,since,i,full);
          c.scale(scale,scale);bowFX.arrow(c,0,0,Math.PI/2,'triple',true,age);
        });
        ctx.restore();continue;
      }
      if(since<0){
        fxBeam(0,-length*1.8,0,0,0,5,color,alpha*.94);
        fxHalo(0,-16,18,color,alpha*.84,43);
        if(full)fxSpark(0,-3,7,'#fff8cf',alpha);
      }else{
        if(full){
          fxRing(0,0,4,1.2,'#602d18',fade*.7,1.5);
          const t=Math.min(1,since/.15),flash=alpha*(1-t);
          fxHalo(0,0,27,color,flash,12);fxSpark(0,0,14*(1-t),'#fff8cf',flash);
          fxRing(0,0,3+t*20,1+t*4,color,flash,1.5);
        }
        ctx.globalAlpha=fade;
        if(since<.32)rainDebris(ctx,since,i,full);
      }
      ctx.rotate(Math.PI/2);
      fxArt('arrow',-length*.46,0,length,length*.288,fade*(since<0?1:.86));
      ctx.restore();
    }
  }
  function drawVolley(a,alpha){
    const sky=a.h>=H,wholeMap=a.w===zoneWidth,width=wholeMap?W:a.w;
    const ground=sky?actorFloorY(platforms()[0]):a.laneY;
    const full=state.effectLevel!=='reduced',count=sky?(full?18:8):(full?9:5);
    const color=a.lastPulse?'#ffd983':'#78aeff',castTime=player.animTime-(a.maxLife-a.life);
    const period=a.maxLife/(a.nextTick?3:1),phase=(a.maxLife-a.life)%period;
    ctx.save();ctx.translate(wholeMap?camera:a.x,ground);
    for(let i=0;i<count;i++){
      const land=a.delay+(i*.618%1)*(a.lastPulse?.055:period-a.delay-.1);
      const p=1+(phase-land)/Math.min(land,sky?.23:.35);
      if(p<0||phase>land+.1)continue;
      const x=width*(i+.5+.33*Math.sin(i*7.9+castTime*6))/count,y=(sky?26:12)*Math.sin(i*12);
      const depth=p<1?(p*p-1)*.72:(phase-land)*2.8;
      if(depth<0){
        const tipX=x+depth*73*a.dir,tipY=y+depth*(sky?H:a.h)*1.35;
        const length=127;
        ctx.save();ctx.translate(tipX,tipY);ctx.rotate(Math.atan2((sky?H:a.h)*1.35,73*a.dir));
        fxBeam(-length*1.5,0,0,0,1,8,color,alpha*.84);
        fxHalo(-12,0,53,color,alpha*.74,22);
        fxArt('star',0,0,39,39,alpha,p*3);
        ctx.restore();
      }else{
        const fade=alpha*(1-depth/.28);
        fxHalo(x,y,53,color,fade,22);fxSpark(x,y,26*fade,'#fff8cf',fade);
        fxRing(x,y,5+depth*96,2+depth*20,color,fade,2);
      }
    }
    ctx.restore();
  }
  const backAttack=a=>a.kind==='rootBurst'&&!a.nodes||a.kind==='fireSeal'||a.kind==='nova'||a.kind==='meteor'&&a.maxLife-a.life>=a.delay;
  function drawBowLayer(shadow,x,y,w,h,paint){
    if(shadow)bowFX.shadowLayer(ctx,x,y,w,h,paint);
    else paint(ctx);
  }
  function drawDivine(x,y,r,age,delay,shadow=false,element){
    if(age>=delay)return;
    const t=clamp((age-delay+.29)/.29,0,1),pulse=age/delay;
    const drop=510*(1-t*t),top=t>0?drop+280:44;
    drawBowLayer(shadow,x-r-4,y-top,2*r+8,top+80,c=>{
      c.save();
      fxRing(x,y,r,r*.26,element?divineColor(element):'#f4b352',.85*pulse,2,0,0,Math.PI*2,c);
      fxRing(x,y,r*(1-pulse),r*.26*(1-pulse),element==='frost'?'#ecffff':'#fff2bc',pulse,1.5,0,0,Math.PI*2,c);
      c.restore();
      if(t>0)bowFX.arrow(c,x,y-drop,Math.PI/2,'divine',shadow,age,element);
    });
  }
  function drawAttack(a){
    const t=clamp(1-a.life/a.maxLife,0,1),alpha=Math.min(1,(1-t)*3)*(a.talentEcho?.55:1);
    if(a.kind==='divine')return drawDivine(a.x+a.w/2,a.laneY,a.w/2,a.maxLife-a.life,a.delay,a.group.shadow,a.element);
    if(a.bowArrow||a.kind==='shard'){
      const tip=a.kind==='shard'?0:a.dir*a.w/2;
      return bowFX.arrow(ctx,a.x+a.w/2+tip,a.y+a.h/2,a.angle??(a.dir===1?0:Math.PI),a.kind,a.group.shadow,a.maxLife-a.life);
    }
    if(a.target){
      const e=a.target,u=clamp((a.maxLife-a.life)/a.delay,0,1);
      const angle=Math.atan2(e.y+e.h/2-a.originY+160*(2*u-1),e.x+e.w/2-a.originX);
      if(a.group.shadow)return bowFX.arrow(ctx,a.x+a.w/2,a.y+a.h/2,angle,'basic',true,u);
      ctx.save();ctx.translate(a.x+a.w/2,a.y+a.h/2);ctx.rotate(angle);
      fxBeam(-60,0,12,0,4,6,a.color,alpha);fxArt('arrow',0,0,62,22,alpha);fxSpark(26,0,10,'#fffada',alpha);
      ctx.restore();return;
    }
    if(a.kind==='meteor')return drawMeteor(a,alpha);
    const reduced=state.effectLevel==='reduced';
    if(a.kind==='orbBig')return window.DaylessMageFX.orb(ctx,a,reduced);
    if(a.kind==='fireSeal')return window.DaylessMageFX.seal(ctx,a,reduced);
    if(a.nodes||a.kind==='returnBolt')return window.DaylessStormFX.chain(ctx,a,reduced);
    if(a.radii)return window.DaylessStormFX.spread(ctx,a,reduced);
    if(a.kind==='rootBurst')return window.DaylessMageFX.roots(ctx,a);
    if(a.kind==='rain')return drawArrowRain(a);
    if(a.kind==='starfallPulse'){if(a.gearProc)drawVolley(a,alpha);return;}
    const w=a.w/2,h=a.h/2,full=state.effectLevel!=='reduced',light='#fffbd7';
    const sweep=1-(1-t)**3;
    ctx.save();ctx.translate(a.x+w,a.y+h);ctx.scale(a.dir,1);
    const elapsed=a.maxLife-a.life;
    if(a.launchY!==undefined){
      const blend=Math.max(0,1-elapsed/.09)**2;
      const start=(a.originX-a.x-w)*a.dir+39-w;
      ctx.translate(start*blend,(a.launchY-a.y-h)*blend);
    }
    if(a.kind==='slash'||a.kind==='cleave'||a.kind==='wave'){
      if(a.kind==='wave'&&a.gearProc)ctx.scale(.68,.68);
      const wave=a.kind==='wave',heavy=a.kind==='cleave';
      const edge=wave?'#549ee7':heavy?'#46c9a1':'#e59535',r=wave?51:heavy?75:57;
      const length=wave?75:w*1.34,peak=wave?1:Math.min(1,elapsed/(heavy?.15:.112));
      const cut=1-(1-peak)**2,strength=alpha*(1-.44*t);
      ctx.translate(wave?0:w*.12,wave?0:cut*13-12);
      if(!wave){
        ctx.rotate(-.68+cut*.93);
        // Uncover the painted edge from hilt to tip, then let the trailing ink lift away.
        const top=Math.max(0,(t-.44)/.56);
        ctx.beginPath();ctx.rect(-length,-r+top*r*2,length*2,Math.max(0,cut-top)*r*2);ctx.clip();
      }
      const u=wave?0:cut*2-1,x=length*(.45-.9*u*u);
      drawBowLayer(a.group?.shadow,-length-2,-r-2,length*2+4,r*2+4,c=>{
        fxHalo(length*.31,0,r,edge,strength*.56,r*1.19,c);
        if(full)fxRibbon(-length*.44,-r,-length*.51,r,-length*1.95,4,'#fff6ce',.67*strength,c);
        fxArt(wave?'tide':heavy?'jade':'ember',0,0,length,r*2,strength,0,c);
        fxSpark(x,r*.9*u,17,light,strength,c);fxHalo(x,r*.9*u,32,edge,.68*strength,32,c);
      });
      if(wave)fxBeam(-Math.min(104,elapsed*430+26),0,x-4,0,-12,6,edge,strength);
    }else if(a.kind==='spin'){
      const r=w*(.75+.36*sweep);
      for(let i=0;i<3;i++){
        const angle=7.3*t*(1.56-.56*t)+i*Math.PI*2/3;
        ctx.save();ctx.translate(Math.cos(angle)*r*.74,Math.sin(angle)*r*.74*.72);ctx.rotate(angle);
        fxHalo(r*.04,0,r*.67,'#15e6bd',.64*alpha);
        fxArt('jade',0,0,r*.92,r*1.72,alpha,.49);
        fxSpark(r*.26,-12,14,light,alpha);ctx.restore();
      }
      fxRing(0,0,r,r*.72,'#95ffde',alpha*.86,1.3);
    }else if(a.kind==='dash'){
      const handX=a.talentEcho?(a.originX-a.x-w)*a.dir+34:(player.x+player.w/2-a.x-w)*a.dir+34;
      const handY=(a.talentEcho?a.laneY:player.y+player.h)-31-a.y-h;
      fxBeam(handX,handY,w*.63,-12,-20,13,'#e5a048',alpha);
      fxArt('ember',w*.24,-9,83,124,alpha,-.8+sweep*.85);
      fxShards(sweep,65,'#ffde71',alpha,7);
    }else if(a.kind==='jobBlade'){
      const r=h*.78;
      if(full){
        const burst=clamp((t-.18)*3.3,0,1),strength=alpha*Math.sin(Math.PI*burst);
        fxHalo(0,12,w*.78,'#31f9bf',strength*.68,r*1.32);
        fxArt('star',0,8,143,143,strength*.72,t*2);
        fxBeam(0,r,-7,-r*1.81,-5,16,'#a3ffeb',strength);
      }
      for(let i=0;i<3;i++){
        const p=(t-i*.13)*1.95;
        if(p<0||p>=1)continue;
        const y=i===1?-r:i===2?0:r,x=w*(1-2*Math.max(0,1-p*2.7)**2),s=alpha*(1-p);
        fxBeam(-w,y,x,-x*y/w,-16,i===2?23:12,i===1?'#56b7ff':'#48efc2',s);
        fxArt(i===1?'tide':'jade',x,-x*y/w,w*.67,r*1.69,s,-Math.atan2(y,w));
        fxHalo(x,-x*y/w,102,'#16ffc9',s*.88);fxSpark(x,-x*y/w,36,light,s);
      }
      fxShards(t,w,'#56ffd6',alpha,16);
    }else if(a.kind==='orb'){
      const r=w,shine=Math.min(1,a.life/.08),tail=Math.min(r*3,elapsed*Math.abs(a.vx));
      fxHalo(-tail*.5,0,tail, '#52eadd',shine*.48,r*1.28);
      fxHalo(0,0,r*(2.6+.2*Math.sin(elapsed*26)),'#66f5eb',shine*.82);
      const light=ctx.createRadialGradient(-r*.16,-r*.2,0,0,0,r);
      light.addColorStop(0,'#fffef0');light.addColorStop(.44,'#efffff');
      light.addColorStop(.82,'#6af6ed');light.addColorStop(1,'#278fbe');
      ctx.fillStyle=light;ctx.globalAlpha=shine;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
      fxRing(0,0,r,r,'#dcfffc',shine*.9,1);
      fxSpark(-r*.54,-r*.65,3.6,'#ffffff',shine);
    }else if(a.kind==='nova'){
      const r=w*(.15+.85*(1-(1-t)**5));ctx.rotate(sweep*.85+t*.52);
      drawBowLayer(a.group?.shadow,-160,-160,320,320,c=>{
        for(let i=0;i<8;i++){
          const shift=i%2?.12:0,shine=alpha*clamp((t-shift)*9,0,1);
          if(!shine)continue;
          const x=r*(.91+.06*Math.cos(i*4)),size=(i%2?30:53)*(1-.38*t);
          c.save();c.rotate(i*Math.PI/4);
          fxRing(0,0,x,x,'#b0e6ee',shine*.8,1.8,0,-.66,-.08,c);
          if(full)fxRibbon(x*.38,-x*.36,x,0,-x*.23,6,'#91cfdf',shine*.73,c);
          fxHalo(x,0,45,'#73a7e7',shine*.54,45,c);
          fxArt('star',x,0,size,size,shine,t*2+i*.34,c);c.restore();
        }
      });
    }else if(a.kind==='arrow'&&a.group?.shadow){
      bowFX.arrow(ctx,w,0,0,'basic',true,elapsed);
    }else if(a.kind==='arrow'){
      const length=76;
      const tip=w,tail=tip-clamp(elapsed*Math.abs(a.vx)+32,0,length*1.42);
      fxHalo((tip+tail)*.5,0,length*.85,'#ec9e3f',alpha*.68,length*.28);
      fxBeam(tail,0,tip,0,0,length*.09,'#ffc654',alpha);
      const shaft=Math.min(length,Math.max(26,tip-tail));
      fxArt('arrow',tip-shaft*.49,0,shaft,shaft*.28,alpha);
      fxSpark(tip-4,0,length*.15,light,alpha);
    }
    ctx.restore();
  }
  function drawEffect(f){
    const t=clamp(1-f.life/f.maxLife,0,1),alpha=1-t,ease=t*(2-t),kind=f.kind,color=f.color,full=state.effectLevel!=='reduced';
    if(f.source&&(f.source.dead||f.source.attackTime<=0))return;
    if(kind==='meteorCrater')return window.DaylessMageFX.crater(ctx,f);
    if(kind==='impactReturn')return window.DaylessMageFX.recover(ctx,f,player.x+player.w/2,player.y+player.h*.45-leapHeight());
    if(kind==='fireCast')return window.DaylessMageFX.fireCast(ctx,f.x,f.y,t,f.dir,!full);
    if(kind==='impactMagic'){
      if(f.skill===0)return window.DaylessMageFX.fireBurst(ctx,f.x,f.y,t,f.attackKind==='fireSeal'?42:f.group.bolts>1?49:65,!full);
      if(f.skill===1||f.skill===2||f.skill===4)return window.DaylessStormFX.hit(ctx,f,!full);
    }
    if(kind==='battleCue'){
      ctx.save();ctx.translate(clamp(f.x,camera+39,camera+W-39),f.y-16*ease);ctx.textAlign='center';ctx.lineJoin='round';
      ctx.font='900 15px sans-serif';ctx.lineWidth=3;ctx.strokeStyle='#241b24';ctx.fillStyle=color;ctx.globalAlpha=Math.min(1,alpha*3);
      ctx.strokeText(f.text,0,0);ctx.fillText(f.text,0,0);ctx.restore();return;
    }
    if(kind==='afterimage'){
      if(f.shadow)return drawBowShadow(f.x,f.y,f.dir,alpha,c=>drawHeroFrame(c,art.bowHero,2,1,.785));
      ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.dir,1);
      fxHalo(0,-44,54,color,alpha*.75,85);
      const hero=currentHeroArt();
      if(hero.naturalWidth){
        ctx.globalAlpha=.58*alpha;ctx.globalCompositeOperation='lighter';
        drawHeroFrame(ctx,hero,2,1,.785);
      }
      ctx.restore();return;
    }
    if(kind==='divineArc'){
      const e=f.enemy;
      ctx.save();ctx.globalAlpha=alpha;
      bowFX.arc(ctx,f.x,f.y,e.x+e.w/2,e.y+e.h*.5,t*f.maxLife,f.shadow);
      ctx.restore();return;
    }
    if(kind==='divineCrater')return bowFX.impact(ctx,f.x,f.y,t,f.radius,f.shadow,false,f.element);
    if(kind==='bowDraw'){
      const p=f.style==='triple'?(t-.42)/.58:t;
      const x=player.x+player.w/2+(f.shadow?shadowOffset(f.dir):0);
      if(p>0)bowFX.charge(ctx,x+f.dir*35,player.y+player.h-44-leapHeight(),f.dir,p,f.style,f.shadow,f.element);
      return;
    }
    if(kind==='bowLaunch')return bowFX.launch(ctx,f.x,f.y,f.dir,t,f.style,f.shadow,f.element);
    ctx.save();ctx.translate(f.source?f.source.x+f.source.w/2:f.x,f.y);
    ctx.scale(Math.sign(f.dir)||1,1);
    if(f.shadow&&kind.startsWith('impact')){
      bowFX.shadowLayer(ctx,-32,-32,64,64,c=>{
        fxHalo(0,0,32,'#000',alpha,32,c);
        fxSpark(0,0,16*alpha,'#000',alpha,c);
        fxRing(0,0,6+ease*19,6+ease*19,'#000',alpha,1.5,0,0,Math.PI*2,c);
      },false);
      ctx.restore();return;
    }
    if(kind==='impactMagic'&&f.attackKind==='orb'){
      const r=9+ease*12;
      fxHalo(0,0,30,'#60fff0',alpha*.9);
      fxRing(0,0,r,r,'#a4fffa',alpha,alpha*2+.5);
      fxSpark(0,0,15*alpha,'#f5ffff',alpha);
      ctx.restore();return;
    }
    if(kind==='playerHit'||kind.startsWith('impact')){
      const hurt=kind==='playerHit',magic=kind==='impactMagic',pierce=kind==='impactPierce',slash=kind==='impactSlash';
      const rain=f.attackKind==='rain'||f.attackKind==='starfallPulse';
      const tint=hurt?'#f3704c':f.critical?'#f19535':pierce||f.attackKind==='slash'?'#ffbc59':
        f.attackKind==='starfallPulse'?'#94b9ff':f.attackKind==='rootBurst'?'#9de662':color;
      const r=42*f.weight,flash=Math.max(0,1-t*2.45)*(full?1:.62);
      if(f.blocked){
        // The convex side of the guard faces the incoming attack.
        ctx.translate(-12-ease*4,0);
        fxHalo(0,0,42,'#69e0bd',alpha*.63,66);
        fxArt('jade',0,0,37,92,alpha,Math.PI);
        fxSpark(-15,0,24*flash,'#fffbd8',flash);
        if(full)fxRing(16,0,34+ease*18,47+ease*14,'#d7ffed',alpha,2*alpha+.3,0,2.12,4.16);
        ctx.restore();return;
      }
      // A close shot can arrive on its first active frame. Keep its shaft visible at contact.
      if(pierce&&f.stopped&&!rain&&t<.48){
        const trail=1-(t/.48)**2,power=f.attackKind==='heavy';
        const length=clamp(f.travel-12,35,power?140:f.skill===1?66:96);
        ctx.save();ctx.rotate(Math.atan2(-f.offset,Math.max(f.travel,35)));
        const tip=6+t*28;
        fxBeam(-length-8,0,tip,0,0,power?10:5,tint,trail*.77);
        fxArt('arrow',tip-length*.5,0,length,length*.3,trail);
        ctx.restore();
      }
      if(rain&&t<.52){
        ctx.save();ctx.rotate(magic?1.41:Math.PI/2);
        fxBeam(-106,0,14,0,0,6,tint,flash*.9);
        if(magic)fxArt('star',0,0,44,44,flash,ease);
        else fxSpark(0,0,26*(1-ease),'#ffefae',flash);
        ctx.restore();
      }
      fxHalo(0,0,r*1.42,tint,flash*.55);
      if(magic||f.critical)fxRing(0,0,6+ease*r,7+ease*r,tint,alpha*.67,alpha*2+.4,t,t*5,t*5+4.6);
      // Ink chips follow the strike, then fall. Keep the centre readable on a rapid volley.
      const angle=rain?1.3:slash?.64:hurt?-.36:0;
      const count=full?(f.critical?9:6):3;
      for(let i=0;i<count;i++){
        const ray=angle+Math.sin(i*7.63+f.x)*1.15+(i%4===3?Math.PI:0);
        const distance=r*(.61+i%3*.32)*ease,dx=Math.cos(ray)*distance,dy=Math.sin(ray)*distance;
        const fall=t*t*r*.7,tail=.4+t*.58;
        fxRibbon(dx*tail,dy*tail+fall,dx,dy+fall,2,(i%3+3)*alpha,i%2?tint:'#fff3bc',alpha);
      }
      ctx.rotate(angle);
      if(slash||hurt||f.critical){
        fxRibbon(-r*.86,0,r*1.21,0,-11,16*flash,'#733d29',flash*.78);
        fxBeam(-r*.86,0,r*1.21,0,-11,10*flash,tint,flash);
      }
      if(f.critical)fxHalo(0,0,r*1.4,'#ffb529',flash*.48,12);
      fxSpark(0,0,r*.69*flash,'#fffcea',flash);
    }else if(kind==='enemyDive'||kind==='enemyBoss'||kind==='enemySpore'){
      const e=f.source,boss=kind==='enemyBoss',r=enemyTellRange(e),hitAt=(monsterAnimations[e.monsterId]||defaultMonsterAnimation).hitAt;
      // The effect is created partway through an update. Use the attack clock for contact.
      const phase=1-e.attackTime/e.attackDuration,charge=clamp(phase/hitAt,0,1),burst=clamp((phase-hitAt)/(1-hitAt),0,1);
      const force=charge*charge*(1-burst),ink='#452137',edge=e.castingCurse?'#d799ff':boss?'#ff6741':'#ffac43';
      ctx.translate(0,e.floorY-f.y);
      if(kind==='enemyDive'){
        const x=r*(.36+.64*charge**3),y=-80+74*charge**3,tail=-34+26*charge;
        fxRibbon(tail,-96,x,y,24,15,ink,force);
        fxBeam(tail,-96,x,y,24,8,edge,force);
        if(full)fxRibbon(tail-11,-82,x-13,y-1,22,3,'#ffdb83',force);
        fxSpark(x,y,11,'#fff1c0',force);
      }else for(const side of [-1,1]){
        if(boss){
          // Crooked root teeth, with a warm bevel against the dark ground.
          for(let i=0;i<(full?3:1);i++){
            const x=(r-7-17*i)*side,h=(i===1?86:55-i*4)*force,tip=x+side*(5-i*9);
            fxRibbon(x,9,tip,-h,-side*17,17,ink,force);
            fxRibbon(x,7,tip,-h,-side*16,11,edge,force);
            fxRibbon(x,5,tip,-h,-side*19,4,'#ffe7a1',force);
          }
        }else if(monsterAnimations[e.monsterId]?.fly===false&&!/blindcap|tendrilleech|glowcap/.test(e.monsterId)){
          // Dust curls out along the ground when a heavy claw or horn lands.
          const x=side*(r-4),sweep=charge**4*(1-burst);
          fxRibbon(0,3,x,1,side*11,6,ink,sweep);
          fxRibbon(0,2,x,0,side*10,3,'#ffda89',sweep);
          if(full)for(let i=0;i<3;i++){
            const dx=x-side*(i*8+3),dy=(i===1?32:19)*sweep;
            fxRibbon(dx,1,dx+side*(8-i*5),-dy,side*2,4,edge,sweep);
          }
        }else{
          const x=side*(r-5)*(.48+.52*charge),y=-32+25*charge;
          fxRibbon(0,-26,x,y,-side*17,5,edge,force);
          ctx.globalAlpha=force;ctx.fillStyle=ink;ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fill();
          ctx.fillStyle=edge;ctx.beginPath();ctx.arc(x,y,4.5,0,Math.PI*2);ctx.fill();
          fxSpark(x-1,y-1,3.5,'#fff8df',force);
        }
      }
      if(!e.attackHitPending&&phase>=hitAt){
        fxRing(0,0,r*(1-.08*burst),23,edge,1-burst,3-2*burst);
        if(full)for(const side of [-1,1])fxSpark(side*(r-4),-23*burst,12*(1-burst),'#fff4bf',1-burst);
      }
    }else if(kind==='skillSigil'||kind==='rainMark'||kind==='meteorMark'){
      const sigil=kind==='skillSigil',rain=kind==='rainMark',meteor=kind==='meteorMark';
      const radius=f.radius||(sigil?(f.rank===4?90:54):102);
      const r=radius*(.79+.21*ease),strength=Math.min(1,alpha*3)*.78;
      const y=sigil?31:rain?(f.maxLife<1?actorFloorY(platforms()[0])-f.y:18):0;
      fxHalo(0,y,r*1.15,color,strength*.54,33);
      fxRing(0,y,r,14,color,strength,1.8);
      if(meteor||rain)fxRing(0,y,r*(1-.55*t),12*(1-.55*t),'#ffebb9',alpha,1.3);
      if(full){
        for(let i=0;i<8;i++){
          const angle=i*Math.PI/4+t*1.2,x=Math.cos(angle)*r,dy=Math.sin(angle)*14;
          fxRing(0,y,r*.89,11,'#fff2bd',strength*.87,1,0,angle,angle+.46);
          if(i%2===0)fxSpark(x,y+dy,7,'#fff7bc',strength);
          else fxRibbon(x,y+dy,x*.95,y+dy-17*ease,2,3,color,alpha);
        }
      }
    }else if(kind==='swordAccent'||kind==='mageAccent'||kind==='jobBurst'){
      const r=kind==='mageAccent'&&f.rank===3?33+ease*12:41+(f.rank||0)*9+ease*16;
      if(kind==='swordAccent'){
        for(let i=0;i<3;i++){
          const y=32-i*11;
          fxRibbon(-r,y,r*.48,y-15,-r*(.81+i*.11),i?3:8,i?color:'#fff5c2',alpha*.8);
        }
      }else{
        for(let i=0;i<3;i++){
          const a=t*3+i*2.094;
          fxRing(0,0,r,r,color,alpha*.82,1.45,0,a,a+1.4);
          fxArt('star',Math.cos(a)*r,Math.sin(a)*r,19,19,alpha,a);
        }
        if(full)fxShards(t,r*1.38,color,alpha,9);
      }
    }else if(kind==='bowShot'){
      const r=14+ease*22,edge='#ffdb63',glow='#ff9727',shine=alpha;
      ctx.translate(36+ease*11,-3);
      drawBowLayer(f.shadow,-60,-44,120,88,c=>{
        fxHalo(0,0,59,glow,shine*.86,41,c);
        fxSpark(0,0,25*shine,'#fff7c8',shine,c);
        for(let i=0;i<3;i++){
          const a=i*2.094+ease*4;
          fxRing(0,0,r*.38,r,edge,alpha*.88,1.9,0,a,a+1.68,c);
          fxSpark(Math.cos(a)*r*.38,Math.sin(a)*r,6,edge,alpha,c);
        }
        for(const side of [-1,1])fxRibbon(-28,side*17,44,side*2,side*10,4,edge,alpha,c);
      });
    }else if(kind==='slash'||kind==='cleave'||kind==='wave'||kind==='spin'){
      fxRing(0,28,18+ease*47,5+ease*7,color,alpha*.75,2,0,t*4,t*4+4.7);
    }else if(kind==='dash'||kind==='evade'||kind==='bowLift'||kind==='swordLeap'){
      const leap=kind==='swordLeap'||kind==='bowLift'&&f.maxLife>.4;
      if(leap)ctx.rotate(-1.42);else if(kind!=='dash')ctx.rotate(Math.atan2(player.dashY,Math.abs(player.dashX)));
      const length=26+ease*(leap?52:95);
      const tint=f.shadow?'#000':color;
      drawBowLayer(f.shadow,-60,-44,192,88,c=>{
        fxHalo(length*.48,0,69,tint,alpha*.51,24,c);
        for(let i=-2;i<=2;i++){
          fxRibbon(-24+ease*24,i*9,length,i*15,i*9,i?3:6,i%2?tint:'#fff0ca',alpha*.84,c);
          if(full)fxSpark(length*.74-i*13,i*14,6,tint,alpha,c);
        }
        if(f.shadow)fxSpark(length*.55,0,28,tint,alpha,c);
        else if(kind!=='dash')fxArt(kind==='swordLeap'?'jade':'ember',length*.55,0,48,79,alpha*.7);
      });
    }else if(kind==='teleport'){
      const r=5+Math.sin(t*Math.PI)*27;fxRing(0,0,r,54,color,alpha,2.5,-.17);
      fxHalo(0,0,53,'#4387ff',alpha*.82,95);
      fxRibbon(-9,62,9,-65,0,13*alpha,'#befbff',alpha);
      for(const side of [-1,1])fxArt('star',side*r,side*(ease-.5)*74,30,30,alpha,t*4);
      if(full)fxShards(t,67,color,alpha*.9);
    }else if(kind==='buffAura'||kind==='potionUse'||kind==='respawn'||kind==='eliteRespawn'||kind==='rootBurst'){
      const potion=kind==='potionUse',r=kind==='eliteRespawn'?95:potion?32:51;
      fxRing(0,21-55*t,r,10,color,alpha,2);fxHalo(0,-10,r,color,alpha*.48);
      if(!potion)for(const side of [-1,1]){
        fxRibbon(-side*r,24,side*r,24,-side*r*2,6,color,alpha);
        fxSpark(side*r*Math.sin(t*Math.PI),19-70*ease,11,'#fff8cd',alpha);
      }
      for(let i=0;i<(full?9:4);i++){
        const x=r*Math.cos(i*2.4+t),y=29-ease*(58+i%4*14);
        if(potion&&i%2){ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.fillRect(x-5,y-1.5,10,3);ctx.fillRect(x-1.5,y-5,3,10);}
        else fxSpark(x,y,4+i%4,i%2?color:'#fffce7',alpha);
      }
    }
    ctx.restore();
  }
  // Keep the lanterns above the camp warm, and lower contrast behind the actors.
  const campShade=ctx.createLinearGradient(0,0,0,H);
  campShade.addColorStop(0,'rgba(11,13,26,.14)');
  campShade.addColorStop(.32,'rgba(11,13,26,.33)');
  campShade.addColorStop(.61,'rgba(11,13,26,.42)');
  campShade.addColorStop(.85,'rgba(11,13,26,.24)');
  function drawBackgroundArt(){
    if(state.zone==='camp'&&art.campBackground.complete&&art.campBackground.naturalWidth){
      const image=art.campBackground,scale=Math.max(W/image.naturalWidth,H/image.naturalHeight),width=image.naturalWidth*scale,height=image.naturalHeight*scale;
      ctx.drawImage(image,(W-width)/2,(H-height)/2,width,height);
      ctx.fillStyle=campShade;ctx.fillRect(0,0,W,H);
      return;
    }
    drawParallaxLayer(art.far,.08,H+8,-4);
    drawCaveDrips(art.far,.08,H+8,-4,[[59,348,382],[154,248,387],[228,219,404],[298,299,477],[460,235,463],[540,342,444],[741,245,516],[833,312,516],[961,181,493],[1077,164,574],[1338,128,448],[1398,186,436],[1468,153,437],[1606,165,465],[1766,174,459],[1808,204,480],[1888,276,474],[2037,349,436]],0);
    drawParallaxLayer(art.mid,.2,H*.86,-4);
    drawCaveDrips(art.mid,.2,H*.86,-4,[[523,246,603],[750,203,623],[1626,205,450]],1);
    if(state.zone==='forest'&&!mapEditor.enabled){
      ctx.fillStyle='rgba(13,18,31,'+(.23*(1-recoveryPercent()/100))+')';ctx.fillRect(0,0,W,H);
    }
    lastDripTime=player.animTime;
  }
  function drawCaveLedge(c=ctx){
    if(mapEditor.enabled||!art.ledge.naturalWidth)return;
    // Keep both crystal clusters intact. Mirror only low centre rocks to fill wide screens.
    const image=art.ledge,sw=image.naturalWidth,sh=image.naturalHeight,width=W+8;
    const targetWidth=(state.zone==='camp'?180:224)*sw/sh,extra=Math.max(0,width-targetWidth);
    const pairs=Math.max(1,Math.ceil(extra/(targetWidth*.8))),span=Math.round(extra/(pairs*2));
    const scale=(width-span*pairs*2)/sw,h=sh*scale,edge=(width-(2*pairs-1)*span)/2;
    const shift=Math.round(clamp(camera*.0015,0,6)*RENDER_SCALE)/RENDER_SCALE;
    c.save();c.translate(-1-shift,H-h+2);
    c.drawImage(image,0,0,edge/scale,sh,0,0,edge,h);
    c.drawImage(image,sw-edge/scale,0,edge/scale,sh,width-edge,0,edge,h);
    for(let i=0;span>0&&i<2*pairs-1;i++){
      c.save();c.translate(edge+(i%2?i:i+1)*span,0);if(!(i%2))c.scale(-1,1);
      c.drawImage(image,sw-edge/scale,0,span/scale,sh,0,0,span,h);c.restore();
    }
    c.restore();
  }
  let lastDripTime=0;
  function drawCaveDrips(image,factor,height,y,anchors,layer){
    if((state.zone!=='forest'&&state.zone!=='boss')||!image.complete||!image.naturalWidth)return;
    const reduced=state.effectLevel==='reduced',scale=height/image.naturalHeight,tileW=image.naturalWidth*scale-1,shift=camera*factor,first=Math.floor(shift/tileW)-1,last=first+Math.ceil(W/tileW)+3,time=player.animTime;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    for(let tile=first;tile<last;tile++)for(let index=0;index<anchors.length;index++){
      if(reduced&&(index+layer)%2)continue;
      const mirrored=Math.abs(tile)%2,[sx,sy,base]=anchors[index];
      const x=tile*tileW-shift+(mirrored?image.naturalWidth-sx:sx)*scale;
      if(x<-20||x>W+20)continue;
      const cycle=3*(2.45+(index%4)*.31+layer*.24),age=(time+index*2.137+Math.abs(tile)*.81+layer*.46)%cycle;
      const startY=y+sy*scale,endY=y+base*scale,fall=Math.sqrt(2*(endY-startY)/830);
      const grow=1.5,impact=grow+fall;
      if(age>impact+.36)continue;
      ctx.save();ctx.translate(x,startY);ctx.shadowBlur=reduced?0:5;ctx.shadowColor='#a2efe0';
      if(age<impact){
        const p=Math.max(0,(age-grow)/fall),size=Math.min(1,age/grow);
        ctx.translate(0,5*size+(endY-startY-5)*p*p);ctx.scale(size,size);
        ctx.globalAlpha=layer?.96:.8;
        ctx.fillStyle='#93c9bb';ctx.strokeStyle='#395450';ctx.lineWidth=.7;
        ctx.beginPath();ctx.moveTo(0,-6.8-p*6);ctx.bezierCurveTo(1,-3,3.6,-1,3.6,2.6);
        ctx.bezierCurveTo(3.6,8.2,-3.6,8.2,-3.6,2.6);ctx.quadraticCurveTo(-3.6,0,0,-6.8-p*6);ctx.fill();ctx.stroke();
        ctx.fillStyle='#fffad5';ctx.beginPath();ctx.ellipse(-1.25,2,.9,2,.28,0,Math.PI*2);ctx.fill();
      }else{
        const p=(age-impact)/.36;
        if(age-impact<time-lastDripTime&&running&&!mapEditor.enabled)audio.sfx('drip',{pan:clamp(x*2/W-1,-1,1),volume:layer?.85:.48});
        ctx.translate(0,endY-startY);ctx.globalAlpha=(1-p)*.75;ctx.shadowBlur=0;
        ctx.strokeStyle='#c1efe2';ctx.lineWidth=.9;ctx.beginPath();ctx.ellipse(0,0,2+p*13,.6+p*2,0,0,Math.PI*2);ctx.stroke();
        if(!reduced)for(const dir of [-1,1]){ctx.fillStyle='#c1efe2';ctx.beginPath();ctx.arc(dir*(3+8*p),-Math.sin(p*Math.PI)*(dir>0?9:6),1.35-p,0,Math.PI*2);ctx.fill();}
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function drawParallaxLayer(image,factor,height,y){
    if(!image.complete||!image.naturalWidth)return;
    const scale=height/image.naturalHeight,width=image.naturalWidth*scale,tileW=width-1,shift=camera*factor,start=Math.floor(shift/tileW)-1,end=start+Math.ceil(W/tileW)+3;
    ctx.save();
    for(let i=start;i<end;i++){
      const x=i*tileW-shift;
      if(Math.abs(i)%2){ctx.save();ctx.translate(x+width,y);ctx.scale(-1,1);ctx.drawImage(image,0,0,width,height);ctx.restore();}
      else ctx.drawImage(image,x,y,width,height);
    }
    ctx.restore();
  }
  function drawGrowth(image,crop,x,y,h){
    if(!image.complete||!image.naturalWidth)return;
    const {sx,sy,sw,sh}=crop,w=h*sw/sh;
    ctx.drawImage(image,sx,sy,sw,sh,x-w/2,y-h,w,h);
  }
  const crystalCrop={sx:1390,sy:143,sw:330,sh:227};
  function drawRecoveryLife(percent){
    if(percent<25)return;
    ctx.save();
    const y=platforms()[0].y+9,t=player.animTime;
    const count=inEndless()?Math.round(zoneWidth/550):zoneWidth/550,step=zoneWidth/count;
    for(let i=0;i<count;i++){
      ctx.globalAlpha=1;
      const x=sceneryX(325+i*step+seeded(i+activeFieldMap().seed)*90);
      if(!isWorldVisible(x-130,y-130,260,130))continue;
      if(percent>=75&&i%2===0){
        ctx.save();ctx.translate(x+50,y-4);
        const stream=ctx.createLinearGradient(0,-117,0,0);
        stream.addColorStop(0,'#6ecfba00');stream.addColorStop(.45,'#8cddd866');stream.addColorStop(1,'#9ce8edc0');
        ctx.fillStyle=stream;ctx.beginPath();ctx.moveTo(-14,-115);
        ctx.bezierCurveTo(-10,-90,-6,-20,-15,0);ctx.lineTo(16,0);ctx.bezierCurveTo(7,-25,14,-75,9,-115);ctx.fill();
        if(state.effectLevel!=='reduced')for(let j=0;j<8;j++){
          const py=(t*105+j*43)%118-118;
          ctx.fillStyle='#e2ffef';ctx.globalAlpha=.55*(1+py/118);ctx.fillRect(Math.sin(j*21)*8,py,1.4,9);
        }
        ctx.restore();fxRing(x+50,y-6,20+3*Math.cos(t*4),3,'#8bdfdb',.85,1.5);
      }
      fxHalo(x,y-19,54,percent===100?'#80ffd6':'#ffc16d',.32+.08*Math.sin(t*2+i),33);
      drawGrowth(art.decor,decorCrops[i%2?5:1],x,y,30+i%3*6);
      if(percent>=50){
        fxHalo(x-67,y-26,74,'#83efda',.45,52);
        drawGrowth(art.landmark,crystalCrop,x-67,y,percent===100?71:49);
      }
      if(percent===100){
        drawGrowth(art.decor,decorCrops[6],x+96,y,70);
        if(state.effectLevel!=='reduced')for(let j=0;j<6;j++)fxSpark(x-115+j*40,y-27-(j*13+t*19)%66,2.8,'#d9ffaf',.55+.4*Math.sin(j+t*2));
      }
    }
    ctx.restore();
  }
  function drawSectionProps(){
    const map=activeFieldMap(),theme=map.theme||chapterDefs[map.chapter],percent=recoveryPercent(map);
    if(!mapEditor.enabled)drawRecoveryLife(percent);
    if(art.ambientJelly.complete&&art.ambientJelly.naturalWidth){const fw=art.ambientJelly.naturalWidth/4,fh=art.ambientJelly.naturalHeight/2;ambientJellies.forEach((jelly,i)=>{if(percent<50&&i%2)return;const x=sceneryX(((jelly.x+player.animTime*jelly.speed)%zoneWidth+zoneWidth)%zoneWidth),y=jelly.y+Math.sin(player.animTime*jelly.bobSpeed+jelly.phase)*jelly.bob,frame=Math.floor(player.animTime*3+jelly.phase*1.27)%8;if(!isWorldVisible(x-jelly.size/2,y-jelly.size/2,jelly.size,jelly.size,90))return;ctx.save();ctx.globalAlpha=jelly.alpha;ctx.drawImage(art.ambientJelly,frame%4*fw,Math.floor(frame/4)*fh,fw,fh,x-jelly.size/2,y-jelly.size/2,jelly.size,jelly.size);ctx.restore();});}
    if(state.effectLevel==='reduced')return;
    ctx.save();ctx.fillStyle=theme.accent;ctx.shadowColor=theme.accent;ctx.shadowBlur=5;
    for(let i=0;i<22;i++){
      const t=player.animTime,phase=i*3.71+t*(.37+i%5*.08);
      const x=camera+((i*137-camera*.38)%(W+50)+(W+50))%(W+50)-25+Math.cos(phase)*9;
      const y=FIELD_GROUND-14-(i*73+t*(4+i%7))%250;
      ctx.globalAlpha=(.19+.16*Math.sin(phase))*clamp((y-116)/60,0,1);
      ctx.beginPath();ctx.ellipse(x,y,.7+i%3*.28,theme.prop==='crystal'?2.1:1.1,phase,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  const barrierCrops=[[25,68,719,411],[793,69,719,411],[24,560,721,404],[790,562,726,403]];
  function drawCaveBarriers(ground){
    if(!art.barriers.naturalWidth||state.zone==='camp')return;
    // Fill the camera overhang beyond the two movement limits, behind all actors.
    const y=actorFloorY(ground,GROUND_LANE_MAX)-9,w=Math.max(380,controlLeft+36,(W-zoneWidth)/2+64);
    for(const side of [-1,1]){
      const x=side<0?20:zoneWidth-15;
      if(side<0?camera>x+24:camera+W<x-24)continue;
      const index=state.zone==='boss'?state.activeBossChapter:activeFieldMap().global;
      const [sx,sy,sw,sh]=barrierCrops[(index+(side<0?1:0))%4],h=w*sh/sw;
      ctx.save();ctx.translate(x,y);ctx.scale(side,1);
      drawGroundShadow(w*.49,-3,w*.56,12,.62);
      ctx.drawImage(art.barriers,sx,sy,sw,sh,0,-h,w,h);
      ctx.restore();
    }
  }
  function drawPlatform(p,platformId,c=ctx){
    const loop=inEndless()&&p.kind==='ground';
    if(!loop&&!isWorldVisible(p.x,p.y,p.w,p.h,64))return;
    c.save();c.shadowBlur=c!==ctx||p.kind==='ground'?0:8;c.shadowColor='rgba(188,231,184,.18)';
    if(p.kind==='ground'&&art.ground.complete&&art.ground.naturalWidth){
      const {w,h,y,step,crop}=groundTile(p),first=Math.floor((camera-64-p.x)/step),last=camera+W+64;
      for(let index=first,x=p.x+first*step;x<last;index++,x+=step){
        c.save();c.translate(index%2?x+w:x,y);if(index%2)c.scale(-1,1);
        c.drawImage(art.ground,crop.sx,crop.sy,crop.sw,crop.sh,0,0,w,h);c.restore();
      }
      if(c===ctx&&!loop)drawCaveBarriers(p);
    }
    else{
      const {image,crop,bounds}=platformSprite(p);
      if(p.kind!=='ground'&&image.complete&&image.naturalWidth)c.drawImage(image,crop.sx,crop.sy,crop.sw,crop.sh,bounds.x,bounds.y,bounds.w,bounds.h);
      else{const x=loop?camera-64:p.x,w=loop?W+128:p.w;c.fillStyle='#294d35';c.fillRect(x,p.y,w,p.h);c.fillStyle='#86d957';c.fillRect(x,p.y,w,8);}
    }
    c.shadowBlur=0;c.restore();
  }
  function drawPlatforms(entries=platforms().map((item,index)=>({item,index}))){entries.forEach(entry=>drawPlatform(entry.item,entry.index));}
  function drawForegroundLandmarks(){
    const crops=[{sx:52,sy:153,sw:370,sh:217},{sx:462,sy:149,sw:390,sh:222},{sx:910,sy:154,sw:390,sh:216},{sx:1390,sy:143,sw:330,sh:227},{sx:45,sy:424,sw:370,sh:406},{sx:448,sy:414,sw:410,sh:419},{sx:901,sy:410,sw:415,sh:420},{sx:1355,sy:407,sw:410,sh:425}];
    if(!art.landmark.complete||!art.landmark.naturalWidth)return;foregroundLandmarks.forEach(item=>{const c=crops[item.frame],h=item.size,w=h*c.sw/c.sh,x=sceneryX(item.x);if(!isWorldVisible(x-w/2,item.y-h,w,h,64))return;drawGroundShadow(x,item.y-1,w*.64,Math.min(10,h*.06),.49);ctx.save();ctx.translate(x,item.y);ctx.scale(item.flip,1);ctx.drawImage(art.landmark,c.sx,c.sy,c.sw,c.sh,-w/2,-h,w,h);ctx.restore();});
  }
  function drawEnvironmentEntry(entry,c=ctx){
    if(entry.kind==='platform')return drawPlatform(entry.item,entry.index,c);
    const {item}=entry,image=entry.kind==='decor'?art.decor:art.detail,crop=resourceCrop(entry);
    if(!crop||!image.complete||!image.naturalWidth)return;
    const {y,w,h}=entry.bounds;
    if(c===ctx&&item.kind!=='vine')drawGroundShadow(item.x,item.y,w*.6,Math.min(5,h*.085),.36);
    c.save();c.translate(item.x,y);c.scale(item.flip,1);
    c.drawImage(image,crop.sx,crop.sy,crop.sw,crop.sh,-w/2,0,w,h);c.restore();
  }
  function drawEnvironmentItems(front){
    // Preserve the editor's layer order between objects in the same depth band.
    for(const entry of editorLayerItems().sort((a,b)=>editorItemZ(a)-editorItemZ(b))){
      if(entry.kind==='platform'&&entry.item.kind==='ground'){drawEnvironmentEntry(entry);continue;}
      if(inEndless())entry.item={...entry.item,x:sceneryX(entry.item.x)};
      const {kind,item}=entry;
      entry.bounds=kind==='platform'?platformSprite(item).bounds:editorLayerBounds(entry);
      const {x,y,w,h}=entry.bounds;
      if(!isWorldVisible(x,y,w,h,40))continue;
      if(!item.front){drawEnvironmentEntry(entry);continue;}
      // Plants and rocks are planted at their base. Hanging roots start at their top.
      if(kind==='platform')entry.depth=Infinity;
      else entry.depth=item.kind==='vine'?item.y+item.size:item.y;
      front.push(entry);
    }
  }
  function drawActors(visibleEnemies,front){
    const support=platforms()[player.platformId];
    if(state.zone==='camp'){visibleEnemies.forEach(drawEnemy);drawPlayer();return;}
    // Vertical animation offsets do not change the actor's depth on the ground.
    const foot=player.onGround||!support?player.y+player.h:actorFloorY(support,player.laneOffset);
    const actors=visibleEnemies.map(enemy=>({foot:enemy.floorY,enemy}));
    actors.push({foot});
    actors.sort((a,b)=>a.foot-b.foot);
    const last=[];
    for(const entry of front){
      const actor=actors.find(a=>entry.depth<=a.foot||(entry.kind==='platform'&&entry.index===(a.enemy||player).platformId));
      if(actor)(actor.before??=[]).push(entry);
      else last.push(entry);
    }
    let playerDrawn=false;
    function drawLayer(entries){
      if(!entries?.length)return;
      for(const entry of entries)drawEnvironmentEntry(entry);
      if(!playerDrawn)return;
      const box=heroDrawBounds(),overlap=entries.filter(entry=>editorBoundsOverlap(box,entry.bounds));
      if(!overlap.length)return;
      // Restore the normal pose over the final five units on the far side of the seam.
      const depth=Math.max(...overlap.map(entry=>entry.depth));
      const t=clamp((depth-foot)/5,0,1);
      drawOccludedHero(box,c=>{for(const entry of overlap)drawEnvironmentEntry(entry,c);},t*t*(3-2*t));
    }
    for(const actor of actors){
      drawLayer(actor.before);
      if(actor.enemy)drawEnemy(actor.enemy);
      else{drawPlayer();playerDrawn=true;}
    }
    drawLayer(last);
  }
  // Include the full attack/recoil frames, beyond the much smaller movement hitbox.
  function heroDrawBounds(dx=0,dy=0){
    const cx=player.x+player.w/2+dx,foot=player.y+player.h+dy;
    const w=occlusionCanvas.width/RENDER_SCALE,h=occlusionCanvas.height/RENDER_SCALE;
    return {cx,foot,x:cx-w/2,y:foot-leapHeight()-116,w,h};
  }
  function drawOccludedHero(box,drawCover,strength=1){
    const heroArt=currentHeroArt();
    if(!heroArt.complete||!heroArt.naturalWidth)return;
    const {row,frame,bottom}=playerArtFrame(),c=occlusionCtx,s=RENDER_SCALE;
    // Align both layers to the same physical pixels even while the camera shakes.
    const {e,f}=ctx.getTransform(),x=(Math.floor(box.x*s+e)-e)/s,y=(Math.floor(box.y*s+f)-f)/s;
    c.clearRect(0,0,occlusionCanvas.width,occlusionCanvas.height);
    c.save();c.setTransform(s,0,0,s,-x*s,-y*s);
    drawCover(c);
    c.globalCompositeOperation='source-in';
    c.save();c.translate(box.cx,box.foot);c.scale(heroFacing(),1);
    drawHeroFrame(c,heroArt,row,frame,bottom);c.restore();
    // Keep the ink strokes visible inside the overlap, without an outer glow.
    c.globalCompositeOperation='source-atop';
    const light=c.createLinearGradient(0,box.y+16,0,box.y+116);
    light.addColorStop(0,'rgba(255,238,168,.62)');
    light.addColorStop(1,'rgba(246,183,85,.48)');
    c.globalAlpha=strength;c.fillStyle=light;c.fillRect(x,y,box.w,box.h);c.restore();
    ctx.save();ctx.globalAlpha=1-.2*strength;ctx.shadowBlur=0;
    ctx.drawImage(occlusionCanvas,x,y,box.w,box.h);ctx.restore();
  }
  function drawNpcInteractionCue(npc,height){
    if(mapEditor.enabled||nearbyNpc()!==npc)return;const image=art.npcInteractCue;if(!image.complete||!image.naturalWidth)return;const phase=player.animTime%2.2,frame=phase<1.62?Math.min(8,Math.floor(phase/.18)):8,fw=image.naturalWidth/3,fh=image.naturalHeight/3,sx=frame%3*fw,sy=Math.floor(frame/3)*fh,w=62,h=62,bob=Math.sin(player.animTime*4)*1.5;ctx.save();ctx.shadowColor='#d5a94f';ctx.shadowBlur=frame>=6?7:2;ctx.drawImage(image,sx,sy,fw,fh,42-w/2,-height-18-h+bob,w,h);ctx.restore();
  }
  function drawCampNpc(npc){
    const image={guide:art.npcGuideIdle,merchant:art.npcMerchantIdle,smith:art.npcSmithIdle,hunter:art.npcHunterIdle,warehouse:art.npcWarehouseIdle}[npc.id],height=npc.id==='hunter'?132:npc.id==='smith'?122:npc.id==='warehouse'?124:116,width=image?.naturalWidth?Math.min(npc.id==='hunter'?105:96,height*image.naturalWidth/image.naturalHeight):78,idle=campNpcIdleAnimations[npc.id],progress=player.animTime/idle.duration%1;ctx.save();ctx.translate(npc.x,npc.y);ctx.scale(npc.scale||1,npc.scale||1);drawGroundShadow(0,3,width*.38,7,.28);if(image?.complete&&image.naturalWidth){ctx.save();ctx.shadowBlur=9;ctx.shadowColor='rgba(18,10,16,.8)';ctx.shadowOffsetY=3;if(idle.sequence){const frame=idle.sequence[Math.min(idle.sequence.length-1,Math.floor(progress*idle.sequence.length))],fw=image.naturalWidth/4,fh=image.naturalHeight/2,size=132;ctx.drawImage(image,frame%4*fw,Math.floor(frame/4)*fh,fw,fh,-size/2,-size+7,size,size);}else{const pose=sampleMonsterPose(idle.frames,progress);ctx.translate(pose.x,pose.y);ctx.rotate(pose.r);const w=height*image.naturalWidth/image.naturalHeight;ctx.scale(pose.sy,pose.sy);ctx.drawImage(image,-w/2,-height,w,height);}ctx.restore();}ctx.shadowBlur=0;ctx.fillStyle='#fff0ce';ctx.strokeStyle='rgba(24,14,17,.96)';ctx.lineJoin='round';ctx.lineWidth=2;ctx.textAlign='center';ctx.font='bold 10px sans-serif';ctx.strokeText(npc.name,0,-height-8);ctx.fillText(npc.name,0,-height-8);
    if(npc.id==='guide'){const ready=questOrder.some(id=>state.quests[id].status==='ready'),available=questOrder.some(id=>state.quests[id].status==='available');if(ready||available){ctx.fillStyle=ready?'#ffe36e':'#72e9a3';ctx.shadowBlur=12;ctx.shadowColor=ctx.fillStyle;ctx.font='900 21px sans-serif';ctx.fillText(ready?'?':'!',0,-height-30);}}drawNpcInteractionCue(npc,height);
    ctx.restore();
  }
  const surveyorX=()=>CAMP_CENTER_X>650?CAMP_CENTER_X-222:CAMP_CENTER_X+222;
  function drawCampProgress(){
    if(mapEditor.enabled)return;
    for(const [id,level] of Object.entries(state.campLevels)){
      const npc=campNpcs.find(n=>n.id===facilities[id][2]);
      const x=npc?npc.x+(npc.id==='warehouse'?-1:1)*49*(npc.scale||1):CAMP_CENTER_X-61,y=npc?npc.y:CAMP_CENTER_Y;
      fxHalo(x,y-18,32+8*level,'#ffbd59',.5+.06*Math.cos(player.animTime*3+x),35);
      const gem=id==='lab'||id==='stone';
      drawGrowth(gem?art.landmark:art.decor,gem?crystalCrop:decorCrops[level===1?1:5],x,y,19+level*7);
      if(level>1)drawGrowth(art.decor,decorCrops[0],x-20,y,13);
      if(level===3){ctx.save();fxSpark(x,y-42,4,'#ffed98',.7);ctx.restore();}
    }
    if(state.rescued){
      const x=surveyorX(),y=CAMP_CENTER_Y-8,sheet=art.npcGuideIdle;
      const frame=3+Math.floor(player.animTime*1.8)%3,fw=sheet.naturalWidth/4,fh=sheet.naturalHeight/2;
      if(!sheet.complete||!fw)return;
      drawGroundShadow(x,y,21,5,.45);
      ctx.save();ctx.translate(x,y);ctx.scale(-1,1);
      ctx.drawImage(sheet,frame%4*fw,Math.floor(frame/4)*fh,fw,fh,-43,-81,86,86);ctx.restore();
      ctx.save();ctx.fillStyle='#cbe9c3';ctx.font='bold 10px sans-serif';ctx.textAlign='center';
      ctx.shadowColor='#100b09';ctx.shadowBlur=4;ctx.fillText('获救的勘探员',x,y-85);ctx.restore();
    }
  }
  function drawCamp(){
    drawCampProgress();campNpcs.forEach(drawCampNpc);
  }
  function drawBossProps(){
    const t=player.animTime;
    ctx.save();
    if(state.effectLevel!=='reduced'){
      const light=ctx.createRadialGradient(650,FIELD_GROUND,5,650,FIELD_GROUND,345);
      light.addColorStop(0,'rgba(255,137,56,.19)');light.addColorStop(.51,'rgba(86,35,70,.19)');light.addColorStop(1,'rgba(58,29,54,0)');
      ctx.fillStyle=light;ctx.fillRect(305,0,690,H);
      for(let i=0;i<19;i++){
        const phase=(i*.671+t*(.11+i%3*.03))%1;
        const x=85+i*137%934+Math.sin(i+t)*9,y=FIELD_GROUND+32-phase*224,glint=Math.sin(phase*Math.PI)*.7;
        fxRibbon(x-2,y+5,x+1,y-3,i%2?2:-1,2+i%3,'#ff9851',glint);
        if(i%3===0)fxSpark(x,y,3,'#fff0b9',glint);
      }
    }
    ctx.globalAlpha=1;ctx.textAlign='center';ctx.fillStyle='#ffefcb';ctx.font='bold 11px sans-serif';ctx.fillText('‹ 出口',45,FIELD_GROUND-12);
    ctx.restore();
  }
  function drawPersistentBuffAura(){
    const {bowFocus,staffGrace,swordFury}=player.buffs;
    if(!(bowFocus>0||staffGrace>0||swordFury>0||comboBurst>0))return;
    const color=comboBurst>0?'#ffae59':bowFocus>0?'#ffdd74':staffGrace>0?'#8aebff':'#87ffd4',t=player.animTime;
    ctx.save();fxRing(0,0,40,9,color,.62,1.4,0,t*2,t*2+5);
    if(state.effectLevel!=='reduced'){
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3+t*1.8,x=Math.cos(a)*39,y=Math.sin(a)*10-10-(t*.48+i/6)%1*45;
        if(staffGrace>0)fxSpark(x,y,5,color,.84);
        else if(swordFury>0)fxRibbon(x-3,y+11,x+3,y-10,2,3,color,.76);
        else for(const side of [-1,1])fxRibbon(x-side*4,y+6,x,y-2,0,2,color,.8);
      }
    }
    ctx.restore();
  }
  function drawPlayerIdentity(){
    const cx=player.x+player.w/2,footY=player.y+player.h-leapHeight(),title=titleData[state.cosmetics.title]||titleData.rookie,tier=title.tier||0,titleY=footY-140,t=player.animTime;
    ctx.save();
    ctx.font=`900 ${tier>=4?10:9}px sans-serif`;
    window.DaylessTitles.draw(ctx,title,cx,titleY,reduceMotion?1.2:t);
    ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=tier>=4?2:1.5;ctx.strokeStyle=tier>=4?'rgba(28,3,12,.94)':'rgba(2,9,13,.86)';ctx.font=`900 ${tier>=4?10:9}px sans-serif`;ctx.shadowColor=title.color;ctx.shadowBlur=tier?5+tier*3+Math.sin(t*4)*tier:0;if(tier===5){const gradient=ctx.createLinearGradient(cx-70,titleY,cx+70,titleY);gradient.addColorStop(0,'#7ff7ff');gradient.addColorStop(.28,'#e9a3ff');gradient.addColorStop(.56,'#fff08a');gradient.addColorStop(.8,'#ff7f9e');gradient.addColorStop(1,'#7ff7ff');ctx.fillStyle=gradient;}else ctx.fillStyle=title.color;ctx.strokeText(title.name,cx,titleY);ctx.fillText(title.name,cx,titleY);ctx.shadowBlur=0;
    if(tier>=3){const count=tier+1;for(let i=0;i<count;i++){const a=t*(tier>=5?2.4:1.5)+i*Math.PI*2/count,rx=ctx.measureText(title.name).width/2+9+(tier-3)*3,x=cx+Math.cos(a)*rx,y=titleY-3+Math.sin(a)*7;ctx.fillStyle=tier===5?['#7ff7ff','#fff08a','#ff8cab'][i%3]:title.color;ctx.shadowBlur=6+tier*2;ctx.shadowColor=ctx.fillStyle;ctx.beginPath();ctx.moveTo(x,y-3);ctx.lineTo(x+2,y);ctx.lineTo(x,y+3);ctx.lineTo(x-2,y);ctx.closePath();ctx.fill();}}
    if(tier>=4){ctx.globalAlpha=.5+.25*Math.sin(t*5);ctx.strokeStyle=title.color;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,titleY-3,ctx.measureText(title.name).width/2+14,11+tier,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;ctx.shadowBlur=0;}
    ctx.font='900 10px sans-serif';ctx.fillStyle='#f4fff7';ctx.strokeStyle='rgba(2,9,13,.86)';ctx.lineWidth=1.5;const nameWidth=ctx.measureText(state.playerName).width,gap=ctx.measureText('字').width;ctx.strokeText(state.playerName,cx,footY-117);ctx.fillText(state.playerName,cx,footY-117);
    const badgeX=cx-nameWidth/2-gap;
    window.DaylessBadges.draw(ctx,art.badges,state.cosmetics.icon,badgeX,footY-121,15,reduceMotion?1.2:t);
    ctx.restore();
    if(player.emote&&player.emoteTime>0){ctx.save();ctx.textAlign='center';const emote=emoteData[player.emote]||emoteData.wave,bob=Math.sin(player.animTime*7)*3,x=cx+42,y=footY-150+bob;ctx.fillStyle='rgba(247,255,250,.94)';ctx.strokeStyle='rgba(41,104,83,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-17,y-17,34,30,11);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x-8,y+12);ctx.lineTo(x-13,y+21);ctx.lineTo(x+1,y+12);ctx.fill();ctx.font='18px sans-serif';ctx.fillStyle='#173128';ctx.fillText(emote.glyph,x,y+6);ctx.restore();}
  }
  function leapHeight(){
    const t=player.leapTime/.38;
    return 4*28*t*(1-t);
  }
  const gearEffectTime=()=>reduceMotion?1.2:performance.now()*.001;
  function suitEffect(equipment){
    const id=equipment?.weapon?.setId;
    if(!id)return null;
    let rank=gearQualityOrder.length-1,enhance=forge.max;
    for(const slot of gearSlotOrder){
      const piece=equipment[slot];
      if(piece?.setId!==id)return null;
      rank=Math.min(rank,Math.max(0,gearQualityOrder.indexOf(piece.quality)));
      enhance=Math.min(enhance,piece.enhance||0);
    }
    return {id,rank,enhance};
  }
  function drawSuit(c,suit,front){
    c.save();c.filter='none';c.shadowBlur=0;
    c.translate(suit.x,suit.y);c.scale(suit.scale,suit.scale);
    window.DaylessGearFX.suit(c,suit.id,suit.rank,suit.t,suit.enhance,front);
    c.restore();
  }
  function drawHeroCell(c,hero,sheet,index,x,y,size,lit=false,stance=index,ground=y){
    const {weapon,equipment}=hero;
    const dressed=equipment&&gearSlotOrder.some(slot=>equipment[slot]?.setId);
    const sprite=dressed&&window.DaylessWeapons.frame(sheet,weapon,index,equipment,gearSheet);
    if(!sprite){
      window.DaylessWeapons.drawBase(c,sheet,weapon,index,x,y,size);
      return;
    }
    const margin=window.DaylessWeapons.pad*size/362,suit=lit&&suitEffect(equipment);
    if(suit){
      // Both layers share the same planted feet, even during a leap or a wide strike.
      const [lx,ly,,,rx,ry]=window.drawDaylessBoots.pose(weapon,stance);
      suit.scale=size/362;suit.t=gearEffectTime();
      suit.x=x+(lx+rx)/2*suit.scale;suit.y=ground+(Math.max(ly,ry)-8)*suit.scale;
      drawSuit(c,suit,false);
    }
    c.drawImage(sprite,x-margin,y-margin,size+2*margin,size+2*margin);
    if(suit)drawSuit(c,suit,true);
    const gear=equipment.weapon;
    if(lit&&gear){
      c.save();c.translate(x,y);c.scale(size/362,size/362);
      window.DaylessWeapons.shine(c,weapon,index,gear.setId,gearQualityOrder.indexOf(gear.quality),gearEffectTime(),Math.min(forge.max,gear.enhance||0));
      c.restore();
    }
  }
  function drawHeroFrame(c,heroArt,row,frame,bottom,lit=false){
    // Body and occlusion use the same planted foot and the same animation clock.
    const elapsed=player.releaseAt-player.attackTime,air=leapHeight();
    let pose=-1,dx=0;
    if(player.hurtTime>0&&player.dash<=0){
      const t=1-player.hurtTime/.26;
      pose=t<.46?0:1;
      dx=player.hitDir*heroFacing()*player.hitWeight*5*Math.sin(Math.PI*Math.sqrt(t));
    }else if(row===2&&frame>=2){
      if(elapsed<0&&elapsed>-.018)pose=2;
      if(elapsed>.125)pose=3;
      if(elapsed>=0)dx=(state.weapon==='sword'?6:-3)*Math.max(0,1-elapsed/.19)**2;
    }
    const reaction=pose>=0&&art.heroResponse.naturalWidth;
    const size=reaction?112:114,index=reaction?12+pose:row*4+frame;
    const x=reaction?-[202,123,139,150][pose]*.31:-57,y=reaction?-107:-114*bottom;
    const raised=row===1||row===2&&frame<2;
    c.translate(dx,-air);
    drawHeroCell(c,state,reaction?art.heroResponse:heroArt,index,x,y,size,lit,raised?0:index,air+(raised?-size*.89:y));
  }
  function playerArtFrame(){
    let row=0,frame=Math.floor(player.animTime*4)%4;
    if(player.dash>0&&!player.leapTime){row=2;frame=1;}
    else if(player.attackTime>.055){
      row=2;frame=player.attackTime>player.releaseAt+1e-8?2:3;
      if(state.weapon==='bow'&&effects.some(f=>f.kind==='bowDraw'&&f.style==='triple'&&
        (f.life<=.44&&f.life>.375||f.life<=.32&&f.life>.255)))frame=3;
    }
    else if(!player.onGround){row=2;frame=player.vy<40?0:1;}
    else if(player.stride!==null){row=1;frame=Math.floor(player.stride);}
    const runBottom={sword:[.884,.832,.884,.879],staff:[.885,.843,.876,.887],bow:[.885,.818,.893,.888]};
    return{row,frame,bottom:row===1?runBottom[state.weapon][frame]:[[.89,.89,.89,.89],[.884,.832,.884,.879],[.884,.785,.884,.884]][row][frame]};
  }
  const currentHeroArt=()=>state.weapon==='staff'?art.staffHero:state.weapon==='bow'?art.bowHero:art.hero;
  // Tint the actual dressed frame as one silhouette, independent of the world behind it.
  const bowCloneOpacity=.5;
  function drawBowShadow(x,y,dir,fade,paint,opacity){
    ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.globalAlpha=fade;
    bowFX.shadowLayer(ctx,-80,-129,160,160,paint,true,opacity);ctx.restore();
  }
  function drawPlayer(){
    const {row,frame,bottom}=playerArtFrame(),footY=player.y+player.h;
    if(bowShadow&&art.bowHero.naturalWidth){
      const s=bowShadow.stationary,fade=Math.min(1,bowShadow.life*3);
      if(s){
        const frame=s.pose>0?(s.pose>.17?10:11):Math.floor(player.animTime*4)%4;
        drawBowShadow(sceneryX(s.x),s.y,s.dir,fade,
          c=>drawHeroCell(c,state,art.bowHero,frame,-57,-114*(s.pose>0?.884:.89),114),bowCloneOpacity);
      }
      drawBowShadow(player.x+player.w/2+shadowOffset(),footY,heroFacing(),fade,
        c=>drawHeroFrame(c,art.bowHero,row,frame,bottom),bowCloneOpacity);
    }
    ctx.save();ctx.translate(player.x+player.w/2,footY);ctx.scale(heroFacing(),1);drawPersistentBuffAura();
    drawGroundShadow(0,2,25-leapHeight()*.19,6,.3-leapHeight()*.005);
    ctx.shadowBlur=5;ctx.shadowColor='rgba(33,25,19,.55)';
    if(player.hurtTime>.18)ctx.filter='brightness(1.23) saturate(.82)';
    const heroArt=currentHeroArt();
    if(heroArt.complete&&heroArt.naturalWidth){drawHeroFrame(ctx,heroArt,row,frame,bottom,true);}else{ctx.fillStyle='#56c89a';ctx.fillRect(-16,-52,32,52);}
    ctx.shadowBlur=0;ctx.restore();
  }
  function enemyTellRange(e){return e.type==='boss'?118:e.type==='moth'?82:Math.max(58,e.w*.82);}
  function enemyWarningProgress(e){
    const animation=monsterAnimations[e.monsterId]||defaultMonsterAnimation;
    return clamp((1-e.attackTime/e.attackDuration)/animation.hitAt,0,1);
  }
  function drawEnemyTelegraph(e,cx){
    if(!e.attackHitPending||e.attackTime<=0||e.dead)return;
    const p=enemyWarningProgress(e);
    const r=enemyTellRange(e),ink='#432037',edge=e.castingCurse?'#d799ff':p>.76?'#ff5438':'#ffa23f',paper='#fff2c0';
    ctx.save();ctx.translate(cx,e.floorY);ctx.lineJoin='round';
    // Constant footprint. The cream strokes meet at the actual hit frame.
    ctx.beginPath();ctx.moveTo(9-r,-24);ctx.quadraticCurveTo(0,-22,r-9,-24);
    ctx.quadraticCurveTo(r,-24,r,-14);ctx.lineTo(r,15);ctx.quadraticCurveTo(r,24,r-11,24);
    ctx.quadraticCurveTo(0,22,9-r,24);ctx.quadraticCurveTo(-r,24,-r,14);
    ctx.lineTo(-r,-15);ctx.quadraticCurveTo(-r,-24,9-r,-24);ctx.closePath();
    ctx.fillStyle=ink;ctx.globalAlpha=.38;ctx.fill();
    ctx.fillStyle=edge;ctx.globalAlpha=.09+.19*p;ctx.fill();
    ctx.strokeStyle=ink;ctx.globalAlpha=.86;ctx.lineWidth=2.7;ctx.stroke();
    ctx.strokeStyle=edge;ctx.lineWidth=1.7;ctx.stroke();
    for(const side of [-1,1]){
      const x=side*(r-3),start=side*(r-7),tip=start*(1-p);
      for(const y of [-23,23])fxRibbon(start,y,tip,y,0,3.5,paper,.98);
      fxSpark(tip,23,5,paper,.98);
      ctx.beginPath();ctx.moveTo(x,-9);ctx.lineTo(x-side*7,0);ctx.lineTo(x,9);
      ctx.strokeStyle=paper;ctx.lineWidth=2.2;ctx.stroke();
    }
    ctx.restore();
  }
  function drawEnemyWarning(e,cx){
    const p=enemyWarningProgress(e);
    const boss=e.type==='boss',ink='#432037',edge=e.castingCurse?'#d799ff':'#ffa23f',paper='#fff2c0';
    const dx=cx-player.x-player.w/2,clear=Math.max(58,state.playerName.length*5+24);
    const offset=Math.abs(enemyBarY(e)-30-(player.y+player.h-125))<33?Math.max(0,clear-Math.abs(dx)):0;
    ctx.save();ctx.translate(cx+(Math.sign(dx)||-e.dir)*offset,enemyBarY(e)-30);
    const scale=(boss?1.18:1)+(state.effectLevel==='reduced'?0:.14*p*p);
    ctx.scale(scale,scale);ctx.globalAlpha=1;
    ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(10,-5);ctx.lineTo(8,6);ctx.lineTo(0,12);
    ctx.lineTo(-8,6);ctx.lineTo(-10,-5);ctx.closePath();
    ctx.fillStyle=p>.78?'#af3429':ink;ctx.fill();ctx.strokeStyle=p>.78?paper:edge;ctx.lineWidth=1.7;ctx.stroke();
    if(e.castingCurse){
      ctx.fillStyle=paper;ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('咒',0,4);ctx.restore();return;
    }
    ctx.fillStyle=paper;ctx.beginPath();ctx.moveTo(-2.2,-6.5);ctx.lineTo(2.2,-6.5);ctx.lineTo(1.2,1.6);ctx.lineTo(-1.2,1.6);ctx.fill();
    ctx.beginPath();ctx.arc(0,5,1.7,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  function enemyBarY(e){
    if(e.type==='boss')return e.floorY-150;
    if(e.type==='elite')return e.floorY-175;
    return (e.type==='moth'?e.y+e.h/2:e.floorY)-(e.type==='moth'?52:88)*(e.artScale||1);
  }
  // The redhorn turns only for its two impact frames. The leech turns for the entire attack row.
  function monsterFrameFacesLeft(id,row,frame){
    if(id?.startsWith('verdant-'))return true;
    if(id==='dayless-redhorn')return row!==1||frame===0||frame===3;
    return id==='dayless-tendrilleech'&&row!==1;
  }
  // A few limbs extend into neighbouring atlas cells. Shift the cut only,
  // keeping the existing pixel scale, feet and hit boxes.
  const attackCuts={
    'verdant-rotcharger':[0,-8,0],'verdant-rootbeetle':[0,-20,4],'verdant-dewbeetle':[0,-24,0],
    'verdant-lumenmoth':[0,-17,0],'verdant-glowcap':[0,-4,0],'verdant-barkguard':[0,-1,0],
    'dayless-redhorn':[-5,-1,6],'dayless-tendrilleech':[-5,-5,7],
    'dayless-blindcap':[0,-16,0],'dayless-resonancebladder':[0,-15,0],
    'dayless-echomoth':[0,-6,0],'dayless-crystalwarden':[0,-2,0]
  };
  function drawEnemyStatus(e){
    if(e.dead&&!e.hpLosses.length)return;
    ctx.save();const cx=e.x+e.w/2;
    if(e.attackHitPending&&e.attackTime>0&&!e.dead)drawEnemyWarning(e,cx);
    if(!e.dead&&e.poiseBroken){
      const cy=e.y+e.h*.6,t=state.effectLevel==='reduced'?0:e.animTime*3,r=13+1.5*Math.sin(t*2)+7*(e.coreFlash||0)/.18;
      ctx.save();fxHalo(cx,cy,r*2.4,'#ff7a48',.86);
      fxRing(cx,cy,r,r,'#4b2534',1,4);fxRing(cx,cy,r,r,'#ffeb90',1,1.8);
      for(let i=0;i<4;i++)fxRing(cx,cy,r+5,r+5,'#fff7e1',.9,2,t+i*Math.PI/2,-.36,.36);
      fxSpark(cx,cy,r,'#fffadb',1);ctx.restore();
    }
    if(!e.dead&&e.mark&&e.markUntil>e.animTime){
      const x=cx+(e.type==='boss'?66:46),y=enemyBarY(e)-2;
      ctx.save();ctx.font='bold 10px sans-serif';ctx.lineWidth=2;ctx.strokeStyle='#34212c';
      ctx.fillStyle=e.mark==='灼热'||e.mark==='灼印'?'#ff9864':e.mark==='风印'?'#ffe597':'#adfff1';
      ctx.strokeText(e.mark,x,y);ctx.fillText(e.mark,x,y);
      ctx.fillRect(x,y+2,21*(e.markUntil-e.animTime)/4,1.5);ctx.restore();
    }
    const names={mush:e.displayName||'穴居菌生体',moth:e.displayName||'浮游菌生体',elite:e.displayName||'菌脉异变体',boss:e.displayName||chapterDefs[state.activeBossChapter].boss},barW=e.type==='boss'?124:86,top=enemyBarY(e),showBar=e.type==='boss'||e===player.autoTarget||e.hit>0||e.attackTime>0||e.hp<e.maxHp||Math.abs(cx-(player.x+player.w/2))<240;if(e.type!=='elite'&&showBar){ctx.textAlign='center';ctx.font='bold 9px sans-serif';ctx.fillStyle='rgba(27,23,24,.76)';ctx.beginPath();ctx.roundRect(cx-barW/2,top-13,barW,12,4);ctx.fill();ctx.fillStyle=e.enraged?'#ff7868':e.stun>0?'#ffe56e':e.slow>0?'#7ddcff':e.type==='boss'?'#ffc0d1':'#e3f4e9';ctx.fillText(`Lv.${e.level} · ${names[e.type]}`,cx,top-4);ctx.fillStyle='rgba(29,22,23,.82)';ctx.fillRect(cx-barW/2,top,barW,7);const hpColor=e.type==='boss'?'#ff4d7e':e.enraged?'#ff594f':'#77e59c';ctx.fillStyle=hpColor;ctx.shadowBlur=3;ctx.shadowColor=hpColor;const hpWidth=(barW-2)*e.hp/e.maxHp;
      ctx.fillRect(cx-barW/2+1,top+1,hpWidth,5);ctx.shadowBlur=0;ctx.fillStyle='#fff';
      if(e.hpLosses.length){
        // Anchor even a subpixel hit to the previous fill edge.
        const end=(barW-2)*enemyTrailHp(e)/e.maxHp,start=Math.max(0,Math.min(hpWidth,end-1));
        ctx.fillRect(cx-barW/2+1+start,top+1,end-start,5);
      }
      ctx.font='bold 7px sans-serif';ctx.fillText(`${Math.max(0,Math.ceil(e.hp))}/${e.maxHp}`,cx,top+6);}
    if(!e.dead&&e.stun>0){ctx.fillStyle='#ffe66d';ctx.shadowBlur=8;ctx.shadowColor='#ffd84d';for(let i=0;i<3;i++){const a=e.animTime*4+i*Math.PI*2/3;ctx.beginPath();ctx.arc(cx+Math.cos(a)*22,top-19+Math.sin(a)*5,3,0,Math.PI*2);ctx.fill();}ctx.shadowBlur=0;}
    ctx.restore();
  }
  // Choose a tucked or braced impact pose, skipping painted rear-up frames.
  const hurtPoses={
    'dayless-blindcap':[1,2],'dayless-echomoth':[2,1],'dayless-rockclaw':[1,2],
    'dayless-rootdigger':[2,3],'dayless-tendrilleech':[1,2],'dayless-redhorn':[2,3],
    'dayless-resonancebladder':[1,2],'dayless-crystalwarden':[0,2],'dayless-prismbeast':[2,3],
    'verdant-glowcap':[1,0],'verdant-lumenmoth':[2,0],'verdant-dewbeetle':[0,1],
    'verdant-rotcharger':[0,1],'verdant-prismcrawler':[1,0],'verdant-sporewisp':[2,0],
    'verdant-acidmoth':[2,0],'verdant-starspore':[1,0],'verdant-rootbeetle':[1,0],
    'verdant-barkguard':[0,1],'verdant-crystalwarden':[1,0]
  };
  function enemyArtFrame(e,animation){
    const hurt=hurtPoses[e.monsterId]||[1,2];
    if(e.animState==='attack'){
      const phase=1-e.attackTime/e.attackDuration,remaining=(animation.hitAt-phase)*e.attackDuration;
      if(e.hit>0&&e.hitDuration-e.hit<.11&&remaining>.12)return {row:2,frame:hurt[0]};
      const frame=phase<animation.hitAt*.44?0:phase<animation.hitAt?1:phase<animation.hitAt+(1-animation.hitAt)*.48?2:3;
      return {row:1,frame};
    }
    if(e.animState==='hit'){
      const progress=1-e.hit/e.hitDuration;
      return {row:2,frame:e.poiseBroken||e.dead||progress<.52?hurt[0]:progress<.78?hurt[1]:3};
    }
    const walking=e.animState==='walk',cycle=e.type==='boss'?.88:animation.walkDuration;
    return {row:0,frame:walking||e.type==='moth'?Math.floor(e.animStateTime*(walking?1:.58)/cycle*4)%4:0};
  }
  function drawEnemy(e){
    ctx.save();if(e.dead)ctx.globalAlpha=clamp(e.deathTime/(e.deathFade||.22),0,1);
    const cx=e.x+e.w/2,flying=e.type==='moth',footY=flying?e.y+e.h/2:e.floorY+1;
    const animation=monsterAnimations[e.monsterId]||defaultMonsterAnimation,{row,frame}=enemyArtFrame(e,animation);
    drawEnemyTelegraph(e,cx);drawGroundShadow(cx,e.floorY+2,e.type==='boss'?64:e.type==='elite'?80:26,e.type==='elite'?12:7,flying?.16:e.type==='boss'?.38:e.type==='elite'?.4:.34);
    const uniqueArt=monsterArt(e.monsterId),animationArt=monsterAnimationArt(e.monsterId);if(e.enraged){ctx.strokeStyle='rgba(255,55,45,.75)';ctx.lineWidth=1.6;ctx.shadowBlur=16;ctx.shadowColor='#ff2f28';ctx.beginPath();ctx.ellipse(cx,footY-3,e.w*.72,10+Math.sin(e.animTime*5)*2,0,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;}ctx.translate(cx,footY);
    if((e.hit>0||e.dead)&&e.hitDir){
      const t=e.dead?1-e.deathTime/e.deathDuration:1-e.hit/e.hitDuration;
      const kick=e.dead?1-(1-t)**4:Math.sin(Math.PI*Math.sqrt(t))*(1-t);
      const weight=e.hitWeight*(e.maxPoise?.45:1);
      ctx.translate(e.hitDir*weight*kick*(e.dead?12:5),flying?weight*kick*10:0);
    }
    if(row===1){
      const phase=1-e.attackTime/e.attackDuration,charge=phase/animation.hitAt;
      const push=charge<1?-Math.sin(Math.PI*charge**3):((1-phase)/(1-animation.hitAt))**2;
      ctx.translate(e.dir*push*(e.maxPoise?10:6),0);
    }
    ctx.scale(e.dir*(e.artScale||1),e.artScale||1);ctx.shadowBlur=e.type==='boss'?14:e.type==='elite'?16:e.enraged?10:e.type==='moth'?5:3;ctx.shadowColor=e.type==='boss'?'#ff4a97':e.type==='elite'?(e.poiseBroken?'#fff09a':'#ff642e'):e.enraged?'#ff3c32':e.type==='moth'?'#54e9ff':'#b676ff';const filters=[];if(!uniqueArt&&!animationArt&&e.hue)filters.push(`hue-rotate(${e.hue}deg)`);if(e.hit>0){const flash=clamp(1-((e.hitDuration||.32)-e.hit)/.09,0,1);if(flash)filters.push(`brightness(${1+flash*(state.effectLevel==='reduced'?.20:.40*(e.hitWeight||1))}) saturate(${1-.35*flash})`);}ctx.filter=filters.join(' ')||'none';
    if(e.type==='boss'){
      ctx.scale(-1,1); // All broodnest frames face left.
      const image=bossAnimationArt();if(image.complete&&image.naturalWidth){const fw=image.naturalWidth/4,fh=image.naturalHeight/3,ratio=fw/fh,h=158,w=h*ratio,footOffset=h*.19;ctx.drawImage(image,frame*fw,row*fh,fw,fh,-w/2,-h+footOffset,w,h);}else{const fallback=bossArt();if(fallback.complete&&fallback.naturalWidth){const fw=fallback.naturalWidth/4,fh=fallback.naturalHeight/3,ratio=fw/fh,h=158,w=h*ratio;ctx.drawImage(fallback,0,0,fw,fh,-w/2,-h,w,h);}}
    }else if(animationArt?.complete&&animationArt.naturalWidth){
      const fw=animationArt.naturalWidth/4,fh=animationArt.naturalHeight/3;const maxW=e.type==='elite'?226:flying?108:102,maxH=e.type==='elite'?188:flying?96:92,ratio=fw/fh,w=Math.min(maxW,maxH*ratio),h=w/ratio,footOffset=h*(monsterFootAnchors[e.monsterId]?.[row]??.13);
      if(monsterFrameFacesLeft(e.monsterId,row,frame))ctx.scale(-1,1);
      const cuts=row===1?attackCuts[e.monsterId]:row===2&&e.monsterId==='dayless-prismbeast'?[0,-5,0]:
        row===0&&e.monsterId==='verdant-rotcharger'?[2,0,0]:row===2&&e.monsterId==='verdant-dewbeetle'?[0,-1,0]:null;
      const left=cuts?.[frame-1]||0,right=cuts?.[frame]||0,sw=fw+right-left;
      const seam=e.monsterId==='dayless-rootdigger'&&frame<2?-6:e.monsterId==='dayless-echomoth'&&!frame?-2:0;
      const top=row===2?seam:0,sh=fh+(row===1?seam:-top);
      ctx.drawImage(animationArt,frame*fw+left,row*fh+top,sw,sh,
        -w/2+left*w/fw,(flying?-h*.52:-h+footOffset)+top*h/fh,w*sw/fw,h*sh/fh);
    }else if(uniqueArt?.complete&&uniqueArt.naturalWidth){
      ctx.scale(-1,1);
      const animation=monsterAnimations[e.monsterId]||defaultMonsterAnimation,flying=animation.fly&&e.type!=='elite';let frames,progress;if(e.animState==='hit'){frames=animation.hit;progress=1-e.hit/(e.hitDuration||animation.hitDuration);}else if(e.animState==='attack'){frames=animation.attack;progress=1-e.attackTime/(e.attackDuration||animation.attackDuration);}else if(e.animState==='walk'){frames=animation.walk;progress=e.animStateTime/animation.walkDuration%1;}else if(flying){frames=animation.walk;progress=e.animTime/(animation.walkDuration*1.7)%1;}else{frames=[[0,0,0,0,1,1],[.5,0,0,0,1.012,.988],[1,0,0,0,1,1]];progress=e.animTime*.7%1;}const pose=sampleMonsterPose(frames,progress),maxW=e.type==='elite'?226:flying?108:102,maxH=e.type==='elite'?188:flying?96:92,ratio=uniqueArt.naturalWidth/uniqueArt.naturalHeight,w=Math.min(maxW,maxH*ratio),h=w/ratio;ctx.translate(pose.x,pose.y);if(row===0)ctx.rotate(pose.r);ctx.scale(pose.sy,pose.sy);ctx.drawImage(uniqueArt,-w/2,flying?-h*.52:-h,w,h);
    }else if(art.enemy.complete&&art.enemy.naturalWidth){
      const fw=art.enemy.naturalWidth/4,fh=art.enemy.naturalHeight/2,row=e.type==='moth'?1:0;
      let frame=e.attackTime>0?3:e.type==='moth'?Math.floor(e.animTime*10)%3:Math.abs(e.vx)>8?1+Math.floor(e.animTime*7)%2:0;
      if(frame!==3)ctx.scale(-1,1); // Only the fallback attack column faces right.
      const size=e.type==='elite'?248:e.type==='moth'?104:84,destY=e.type==='moth'?-size*[.438,.497,.553,.495][frame]:-size*.892;ctx.drawImage(art.enemy,frame*fw,row*fh,fw,fh,-size/2,destY,size,size);
    }else{ctx.fillStyle='#9b5aa5';ctx.fillRect(-e.w/2,-e.h,e.w,e.h);}
    ctx.filter='none';ctx.shadowBlur=0;
    ctx.restore();
  }

  const title=$('#startScreen'),reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const menuAt=3.55,openingArt=[art.campBackground,art.hero,art.ambientJelly];
  let openingTime=reduceMotion?menuAt:0;
  // Keep the prologue independent of the saved weapon, zone and simulation clock.
  function drawOpening(t){
    const phase=(start,duration)=>clamp((t-start)/duration,0,1),arrival=phase(0,2.2),light=phase(1.4,1.4);
    const floor=446,x=W*.18+arrival*W*.21,guideX=x+85+Math.sin(t*2)*12,guideY=floor-130-Math.sin(t*2.5)*18;
    ctx.save();ctx.fillStyle='#161019';ctx.fillRect(0,0,W,H);
    const camp=art.campBackground;
    if(camp.naturalWidth){
      const scale=Math.max(W/camp.naturalWidth,H/camp.naturalHeight),w=camp.naturalWidth*scale,h=camp.naturalHeight*scale,left=(W-w)/2,top=(H-h)*.65;
      ctx.globalAlpha=.55+.45*light;ctx.drawImage(camp,left,top,w,h);ctx.globalAlpha=1;
      ctx.fillStyle='rgba(12,16,29,'+(.55-.4*light)+')';ctx.fillRect(0,0,W,H);
      for(const [u,v] of [[.269,.177],[.409,.141],[.49,.092],[.64,.125],[.709,.123],[.744,.458],[.12,.415]])fxHalo(left+w*u,top+h*v,60,'#ffb45c',light*.3*(.9+.1*Math.sin(t*4+u*27)));
    }
    drawGroundShadow(x,floor,62,10,.75);
    const row=arrival<1?1:0,index=Math.floor(t*(row?11:3))%4,cell=art.hero.naturalWidth/4;
    if(cell)ctx.drawImage(art.hero,index*cell,row*cell,cell,cell,x-91,floor-182*.95,182,182);
    fxHalo(guideX,guideY,40,'#a7e6ce',.35);
    fxSpark(guideX,guideY,5,'#eaffc0',.9);
    const wing=art.ambientJelly;
    if(wing.naturalWidth){const cw=wing.naturalWidth/4,ch=wing.naturalHeight/2;ctx.drawImage(wing,Math.floor(t*12)%4*cw,0,cw,ch,guideX-24,guideY-24,48,48*ch/cw);}
    for(let i=0;i<28;i++){const a=(t*.06+i*.618)%1;fxSpark((i*173.7)%W,490-a*449,1+i%3,i%4?'#e7bb79':'#9be7c2',Math.sin(a*Math.PI)*.48);}
    ctx.restore();
    if(t>=2.62)title.classList.add('awake');
    if(t>=menuAt)title.classList.add('ready');
  }
  let tutorialAt=0;
  function frame(t){
    requestAnimationFrame(frame);
    if(document.hidden){last=t;return;}
    window.DaylessTitles.previews($$('[data-title-preview]'),titleData,reduceMotion?1.2:t*.001);
    window.DaylessBadges.previews($$('[data-badge-preview]'),art.badges,reduceMotion?1.2:t*.001);
    if(menuOpenedAt!==null&&!touchDraft){
      const combat=Date.now()-player.lastCombatAt<5000;
      if(t-menuOpenedAt>=10000||state.zone!==menuZone||combat&&!menuInCombat)setUtilityMenu(false);
      menuInCombat=combat;
    }
    const elapsed=(t-last)/1000;last=t;
    if(!running){
      if(title.classList.contains('exited')||(handheld&&W<H))return;
      if(title.classList.contains('hidden')){
        if(creator.isConnected)drawCreation(t);
        return;
      }
      if(openingTime<menuAt&&t<2500&&!openingArt.every(img=>img.complete))return;
      if(!reduceMotion)openingTime+=Math.min(.1,elapsed);
      if(t-idleDrawAt>=(openingTime<menuAt?30:80)){drawOpening(openingTime);idleDrawAt=t;}
      return;
    }
    const dt=Math.min(.033,elapsed);
    if(state.tutorial&&t>=tutorialAt){
      tutorialAt=t+200;
      window.DaylessTutorial.update({gameDoc,state,player,save,currentMainQuest,keyName,handheld});
    }
    if(draftOpen()){tickDraft();return;}
    if(!mapEditor.enabled&&!touchDraft){const pause=Math.min(hitStop,dt);hitStop-=pause;update(dt-pause,dt,elapsed);}
    draw();
  }

  const visualIcon=(glyph,color='#44c98a')=>`<span class="visual-icon" style="--icon:${color}">${glyph}</span>`;
  const codexCardArt=(name)=>{const monster=Object.values(chapterOneMonsters).find(item=>item.name===name);if(monster)return monsterAnimationSources[monster.id];if(name==='菌脉异变体')return monsterAnimationSources['dayless-rootdigger'];if(name==='失序菌脉母巢')return 'assets/boss-mycelial-broodnest-anim-ink-v3.fine.webp';return'';};
  const codexQualityData={common:{name:'普通',color:'#aaa38f'},uncommon:{name:'精良',color:'#73b979'},rare:{name:'稀有',color:'#5c9ed6'},epic:{name:'史诗',color:'#a674cc'},legendary:{name:'传说',color:'#d69b42'}};
  const codexQualityByName={盲触灯菇:'common',回声穴蛾:'common',岩壳菌螯:'uncommon',根甲掘兽:'uncommon',缚须根蛭:'rare',赤脉角兽:'rare',共鸣浮囊:'epic',晶脉壳卫:'epic',棱甲裂兽:'epic',菌脉异变体:'legendary',失序菌脉母巢:'legendary'};
  function collectGearCodex(gear){if(!gear?.setId||!gear?.slot)return;const key=`${gear.setId}:${gear.slot}`,current=state.gearCodex[key],currentQuality=typeof current==='string'?current:current?'common':null,nextQuality=gear.quality||'common';if(!currentQuality||gearQualityOrder.indexOf(nextQuality)>gearQualityOrder.indexOf(currentQuality))state.gearCodex[key]=nextQuality;}
  function syncGearCodex(){[...state.gear,...Object.values(state.equipment).filter(Boolean),...(state.warehouse.gear||[])].forEach(collectGearCodex);}
  const codexTabsHtml=()=>`<nav class="codex-tabs"><button data-codex-tab="monsters" class="${codexTab==='monsters'?'active':''}">怪物图鉴</button><button data-codex-tab="equipment" class="${codexTab==='equipment'?'active':''}">装备图鉴</button></nav>`;
  const monsterCodexHtml=()=>`<div class="codex-grid">${Object.entries(state.codex).map(([name,found],index)=>{const monster=Object.values(chapterOneMonsters).find(item=>item.name===name),elite=name==='菌脉异变体',boss=name==='失序菌脉母巢',art=codexCardArt(name),desc=boss?'首领 · 失序生态核心':elite?'精英 · 菌脉异变':monster?`${monster.behavior==='moth'?'浮游':'地栖'} · ${monster.role}`:'区域生物',rank=boss?'boss':elite?'elite':'normal',qualityId=codexQualityByName[name]||'common',quality=codexQualityData[qualityId];return `<article class="codex-card ${found?'found':'unknown'} ${rank} quality-${qualityId}" style="--codex-quality:${quality.color}"><div class="codex-card-art">${art?`<i class="codex-sprite" style="background-image:url('${art}')" aria-label="${found?name:'未发现生物'}"></i>`:''}<span>${found?'':'?'}</span><small>NO.${String(index+1).padStart(2,'0')}</small><b class="codex-quality">${quality.name}</b></div><div class="codex-card-copy"><h3>${found?name:'未发现生物'}</h3><p>${found?desc:'击败该生物后解锁档案'}</p></div></article>`;}).join('')}</div>`;
  function gearSetFooter(set){
    const worn=Object.values(state.equipment).filter(g=>g?.setId===set.id).length;
    return `<footer>${[2,4,6].map(count=>{
      const bonus=gearSetBonus(set,count);
      return `<span class="${worn>=count?'active':''}">${count} 件累计 · 攻 +${bonus.attack} 防 +${bonus.defense}</span>`;
    }).join('')}</footer>`;
  }
  function equipmentCodexHtml(){syncGearCodex();return `<div class="equipment-codex-intro"><b>装备成长 · Lv.1–255</b><span>当前职业方向：${{sword:'长剑 · 力量与控制',staff:'法杖 · 术能与回复',bow:'弓箭 · 攻速与暴击'}[state.weapon]}</span><div class="equipment-quality-row">${gearQualityOrder.map(id=>`<i style="--quality:${gearQualities[id].color}">${gearQualities[id].name}</i>`).join('')}</div></div><div class="equipment-codex">${equipmentSets.map(set=>`<section class="equipment-set-card"><header><div><small>推荐等级 Lv.${set.level}</small><h3>${set.name}套装</h3><p>${set.theme} · 穿戴 ${Object.values(state.equipment).filter(g=>g?.setId===set.id).length}/6</p></div><b title="已收集部位">${gearSlotOrder.filter(slot=>state.gearCodex[`${set.id}:${slot}`]).length}/6</b></header><div class="equipment-set-slots">${gearSlotOrder.map(slot=>{const record=state.gearCodex[`${set.id}:${slot}`],found=!!record,qualityId=typeof record==='string'?record:'common',preview={setId:set.id,slot,weapon:slot==='weapon'?state.weapon:null};return `<article class="equipment-codex-item ${found?'found':'unknown'}" style="--quality:${gearQualities[qualityId].color}"><div class="equipment-codex-art">${gearArtHtml(preview)}${found?'':'<span>?</span>'}</div><b>${found?`${set.name}${slot==='weapon'?weaponGearNames[state.weapon]:gearSlots[slot].name}`:'未获取装备'}</b><small>${gearSlots[slot].name} · ${found?`最高${gearQualities[qualityId].name}`:'未收集'}</small></article>`;}).join('')}</div>${gearSetFooter(set)}</section>`).join('')}</div>`;}
  const quickBindPanel=()=>`<section class="quick-bind-panel"><header><h3>快捷道具栏</h3><small>选择道具绑定 · 点击快捷栏解除</small></header><div class="quick-bind-slots">${[0,1,2].map(slot=>{const id=state.quickItems[slot],item=quickItemData[id],count=quickItemCount(id);return `<button data-item="${id||''}" data-clear-quick="${slot}" title="${item?'点击解除绑定':'尚未绑定'}"><i>${item?.glyph||'＋'}</i><b>${item?.name||`道具格 ${slot+1}`}</b><small>${keyName(state.keyBindings[`item${slot+1}`])}</small><em>${count}</em></button>`;}).join('')}</div></section>`;
  function soundSettingsPanel(){
    const slider=(key,label)=>{
      const value=audio.getVolume(key);
      return `<label><span>${label}</span><input type="range" min="0" max="100" value="${value}" data-volume="${key}" aria-label="${label}"><b>${value}%</b></label>`;
    };
    return `<section class="settings-panel audio-settings">
      <div><small>AUDIO</small><h3>声音设置</h3></div>
      <button class="sound-control ${audio.isMuted()?'muted':'active'}" data-sound-toggle>${audio.isMuted()?'声音已关闭':'声音已开启'}</button>
      ${slider('ambient','背景音（环境）')}${slider('skill','技能音效')}
    </section>`;
  }
  const touchLayoutPanel=()=>handheld?`<section class="settings-panel"><div><small>TOUCH CONTROLS</small><h3>自定义按键位置</h3><p>选中按键调整大小和透明度，拖动改变位置。布局保存在本机。</p></div><button class="sound-control" data-layout="edit">调整布局</button></section>`:'';
  const keyBindingPanel=()=>`<section class="settings-panel key-settings"><div><small>KEY BINDINGS</small><h3>自定义按键</h3><p>点击一个操作，再按下新的键位。相同按键不能重复绑定，Esc 取消设置。</p></div><div class="key-binding-grid">${keyBindingDefs.map(([action,label])=>`<button data-bind-action="${action}" class="${pendingBinding===action?'awaiting':''}"><span>${label}</span><kbd>${pendingBinding===action?'请按键…':keyName(state.keyBindings[action])}</kbd></button>`).join('')}</div><button class="sound-control" data-reset-bindings>恢复默认键位</button></section>`;
  const presentationSettingsPanel=()=>`<section class="settings-panel"><div><small>VISUAL EFFECTS</small><h3>画面表现</h3><p>完整效果保留环境氛围与更多粒子；精简效果降低闪光、震屏和粒子密度。</p></div><div class="settings-options"><button class="sound-control ${state.effectLevel==='full'?'active':''}" data-effect-level="full">完整效果</button><button class="sound-control ${state.effectLevel==='reduced'?'active':''}" data-effect-level="reduced">精简效果</button></div></section><section class="settings-panel"><div><small>MOBILE FEEDBACK</small><h3>手机震动反馈</h3><p>在受击、暴击和区域完成时提供短促触觉反馈。</p></div><button class="sound-control ${state.vibration?'active':'muted'}" data-vibration-toggle>${state.vibration?'震动已开启':'震动已关闭'}</button></section>`;

  const talentPips=(n,max)=>`<div class="talent-pips">${Array.from({length:max},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`;
  function talentPreview(node,rank){
    const rate={foundation:2,vitality:2,resource:3,mobility:3,discipline:2,damage:5,impact:5,frostSpread:5,weakpoint:5,steadyAim:4,rhythm:8,comet:10,storm:6}[node.id];
    if(rate)return `${rate*rank}%`;
    if(['resonance','prison','starEcho'].includes(node.id))return rank?`每 ${25-2*rank} 连`:'未触发';
    if(node.id==='snare')return rank?`${(.4+.12*rank).toFixed(2)} 秒`:'未触发';
    return rank?`${rank} 阶`:'未激活';
  }
  function talentTreeHtml(){
    const nodes=weaponTalentData[state.weapon],selected=talentNode(selectedTalentNode)||nodes[0];
    const branches=[...new Set(nodes.map(n=>n.branch))],tree=nodes.filter(n=>n.branch===selected.branch);
    const rank=talentRank(selected.id),maxed=rank===selected.max,ready=talentAvailable(selected),available=Math.min(selected.max-rank,state.talentPoints);
    const tabs=branches.map(branch=>{
      const list=nodes.filter(n=>n.branch===branch),points=list.reduce((sum,n)=>sum+talentRank(n.id),0);
      const next=list.find(n=>talentAvailable(n)&&talentRank(n.id)<n.max);
      return `<button data-talent-node="${(next||list[0]).id}" aria-pressed="${selected.branch===branch}" style="--path:${list[0].color}">${branch}<small>${points} 点${next&&state.talentPoints?' · 可加':''}</small></button>`;
    }).join('');
    const positions=tree.length===3?[[20,50],[50,50],[80,50]]:[[12,50],[37,25],[37,75],[63,25],[63,75],[88,50]];
    const links=[],orbs=tree.map((n,i)=>{
      const learned=talentRank(n.id),open=talentAvailable(n);
      const [x,y]=positions[i];
      for(const [id,need] of n.requires||[]){
        const parent=tree.findIndex(t=>t.id===id);if(parent<0)continue;
        const [px,py]=positions[parent],m=(px+x)/2;
        links.push(`<path d="M${px} ${py} C${m} ${py} ${m} ${y} ${x} ${y}" class="${talentRank(id)>=need?'lit':''}"/>`);
      }
      return `<button class="talent-orb ${learned?'learned':open?'ready':'locked'} ${n.max===1?'keystone':''}" style="left:${x}%;top:${y}%" aria-pressed="${n===selected}" data-talent-node="${n.id}"><i></i><b>${learned}/${n.max}</b><span>${n.name}</span></button>`;
    }).join('');
    const needs=(selected.requires||[]).filter(([id,min])=>talentRank(id)<min).map(([id,min])=>`<button data-talent-node="${id}">${talentNode(id).name} ${talentRank(id)}/${min} ›</button>`);
    if(selected.gate>talentSpent())needs.unshift(`<span>本职业还需投入 ${selected.gate-talentSpent()} 点</span>`);
    return `<section class="mastery" style="--path:${selected.color}">
      <div class="mastery-score"><strong>可用 ${state.talentPoints} 点</strong><span>${weaponData[state.weapon].name} · 已投入 ${talentSpent()} 点</span><button data-refund-preview ${talentSpent()?'':'disabled'} title="免费返还当前职业全部天赋点">重置天赋</button></div>
      <nav aria-label="天赋分支">${tabs}</nav>
      <div class="mastery-body">
        <div class="mastery-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${links.join('')}</svg>${orbs}</div>
        <aside aria-live="polite"><h4>${selected.name}<span>${rank} / ${selected.max}</span></h4>
          ${talentPips(rank,selected.max)}<p>${selected.desc}</p>
          <div class="mastery-gain">${maxed?'已满阶 · '+talentPreview(selected,rank):talentPreview(selected,rank)+' → '+talentPreview(selected,rank+1)}</div>
          ${needs.length?`<div class="mastery-needs">前置条件 ${needs.join('')}</div>`:''}
          <div class="mastery-actions"><button data-talent="${selected.id}" ${!ready||!available?'disabled':''}>${maxed?'已满阶':!ready?'尚未解锁':available?'投入 1 点':'点数不足'}</button>
          ${available>1&&ready?`<button data-talent="${selected.id}" data-many>投入 ${available} 点</button>`:''}</div>
        </aside>
      </div></section>`;
  }
  const warehouseStacks={iron:'暗铁',spore:'腐化孢子',core:'异星晶核',potion:'生命药剂'};
  const packStackAmount=(id)=>id==='potion'?state.inventory.potion:state[id];
  function warehouseSide(stored){
    const gears=stored?state.warehouse.gear:state.gear,action=stored?'取回':'存入';
    const stacks=Object.entries(warehouseStacks).map(([id,name])=>{
      const count=stored?state.warehouse[id]:packStackAmount(id);
      return `<button class="inventory-cell ${count?'':'empty'}" data-item="${id}" data-storage-stack="${id}" data-storage-action="${stored?'withdraw':'store'}" title="${action} 1 件${name}" ${count?'':'disabled'}>
        <i></i><b>${name}</b><em>×${count}</em></button>`;
    });
    const cards=gears.map((gear,index)=>{
      const q=gearQuality(gear);
      return `<button class="inventory-cell gear" data-${stored?'withdraw':'store'}-gear-index="${index}" style="--quality:${q.color}" title="${action}${gearName(gear)} · ${q.name} · ${gearSlots[gear.slot]?.name||'装备'}">
        <i>${gearArtHtml(gear)}</i><b>${gear.name}</b><span>攻 ${gearStat(gear,'attack')} · 防 ${gearStat(gear,'defense')}</span>
        ${gearBadge(gear)}
        ${gear.locked||plannedGear(gear)?`<small>${gear.locked?'锁':'方案'}</small>`:''}</button>`;
    });
    return `<section class="inventory-pack"><header><b>${stored?'仓库':'背包'}</b><span>${stored?'← 点击取回':'点击存入 →'}</span></header>
      <div class="warehouse-items"><div class="warehouse-materials">${stacks.join('')}</div>
        <h3>装备 · ${gears.length}</h3><div class="warehouse-equipment">${cards.join('')||'<p class="pack-empty">暂无装备</p>'}</div>
      </div></section>`;
  }
  const warehousePanel=()=>`<div class="inventory-layout warehouse-columns">${warehouseSide(false)}${warehouseSide(true)}</div>`;
  function refreshWarehouse(){
    const offsets=$$('.warehouse-items').map(el=>el.scrollTop);
    syncHud();save(false);openPanel('warehouse');
    $$('.warehouse-items').forEach((el,i)=>el.scrollTop=offsets[i]);
  }
  const combatChapter=()=>state.zone==='boss'?state.activeBossChapter:activeFieldMap().chapter;
  const chapterVisible=i=>state.zone==='camp'||i===combatChapter();
  function atlasDestination(map){
    const open=state.unlockedFieldMaps.includes(map.id),prev=adjacentFieldMap(map,-1);
    const short=m=>m.name.split(' · ').pop(),camp=state.zone==='camp';
    const current=state.zone==='forest'&&!inEndless()&&map.id===state.fieldMapId;
    const hunt=map.id===bountyTarget();
    const text=hunt?(open?'精英悬赏':'悬赏临时通行')+' · '+bountyDefs.find(d=>d.id===channelState().bounty.id).name
      :open?`${map.primary.name} · ${map.secondary.name} · 装等 ${map.gearLevel}`
      :!prev?`击败上一章首领「${chapterDefs[map.chapter-1].boss}」开放`
      :`在「${short(prev)}」完成${prev.activity?'活动、':''}遭遇、密室或击败 ${FIELD_KILL_GOAL} 只敌人`;
    return `<div class="atlas-details">
      <h3>${short(map)} <span>Lv.${map.minLevel}–${map.maxLevel}</span></h3><p class="${hunt?'hunt-mark':''}">${text}</p>
    </div>${open?`<span class="atlas-recovery">${current?'当前所在 · ':''}地脉复苏 ${recoveryPercent(map)}%</span>`:''}
    ${current?'':hunt&&!open?`<button class="primary" data-bounty-accept>${channelState().bounty.status==='active'?'前往悬赏':'接取并传送'}</button>`
      :open?`<button class="primary" data-field-map="${map.id}">${camp?'普通出征':'传送'}</button>`:'<span class="atlas-locked">未解锁</span>'}
    ${camp?'':'<button data-home>返回营地</button>'}`;
  }
  function campTravelPanel(selected,merged=inEndless()){
    const unlocked=m=>state.unlockedFieldMaps.includes(m.id);
    const chapter=selected?.chapter??combatChapter(),maps=chapterMaps(chapter);
    selected??=state.zone==='boss'?maps.findLast(unlocked)||maps[0]:activeFieldMap();
    const target=bountyTarget();
    const location=state.zone==='forest'&&!inEndless()?state.fieldMapId:state.zone==='boss'?chapterMaps(state.activeBossChapter).at(-1).id:null;
    const heading=`<nav class="atlas-chapters" aria-label="出征章节">${chapterDefs.map((c,i)=>{
      const available=chapterMaps(i).some(unlocked),hunt=target&&fieldMapById(target).chapter===i;
      return `<button data-atlas-chapter="${i}" aria-pressed="${i===chapter}" class="${available?'':'sealed'}${hunt?' hunt-mark':''}" aria-label="${c.name}${available?'':'，未解锁'}">
        ${window.DaylessAtlas.emblem(i)}<span>${c.name.split(' · ')[1]}</span></button>`;
    }).join('')}</nav>`;
    const ready=endlessUnlocked(maps[0]),here=inEndless()&&chapter===combatChapter(),def=chapterDefs[chapter];
    const mode=ready?`<button class="atlas-mode" data-atlas-toggle="${selected.id}" aria-pressed="${!!merged}">
      <b aria-hidden="true">∞</b>无限模式<i></i></button>`:
      `<button class="atlas-mode" data-infinity-guide="${chapter}">${state.bossCleared.includes(def.id)?'无限任务 · 查看指引':'击败章节首领 · 开启无限任务'} ›</button>`;
    if(ready&&merged){
      const link=here?'disabled':`data-endless="${maps[0].id}"`;
      return `${heading}<div class="atlas-world">
        <div class="atlas-districts united"><div>${def.name}<span>${maps.length} 图合一${here?'':' · 点击版图传送'}</span></div></div>
        <button class="atlas-united" ${link} aria-label="${here?'当前所在':'传送至'}${def.name}无限地图">${window.DaylessAtlas.united(chapter,here)}</button>
        ${mode}</div>
        <footer class="atlas-destination"><div class="atlas-details">
          <h3>${def.name.split(' · ')[1]} · 无限</h3><p>全章怪物循环 · 装备和材料按怪物等级掉落</p>
        </div>${here?'<strong>当前所在</strong>':`<button class="primary" ${link}>传送</button>`}
        ${state.zone==='camp'?'':'<button data-home>返回营地</button>'}</footer>`;
    }
    return `${heading}<div class="atlas-world">
      <div class="atlas-districts">${chapterDefs[chapter].subs.map((sub,i)=>{
        const group=maps.filter(m=>m.sub===i),count=group.filter(unlocked).length;
        return `<div class="${count?'':'sealed'}">${sub}<span>${count} / ${group.length}</span></div>`;
      }).join('')}</div>
      ${window.DaylessAtlas.board(maps,chapter,selected,state.unlockedFieldMaps,location,target)}
      ${mode}
    </div><footer class="atlas-destination" aria-live="polite">${atlasDestination(selected)}</footer>`;
  }
  function selectAtlasPiece(piece){
    const map=fieldMapById(piece.dataset.piece);
    $('.atlas-tile[aria-pressed="true"]').setAttribute('aria-pressed','false');
    piece.setAttribute('aria-pressed','true');
    $('.atlas-choice').setAttribute('href','#tile-'+map.id);
    $('.atlas-pin.chosen').classList.remove('chosen');
    $(`[data-pin="${map.id}"]`).classList.add('chosen');
    $('.atlas-destination').innerHTML=atlasDestination(map);
    const toggle=$('[data-atlas-toggle]');
    if(toggle)toggle.dataset.atlasToggle=map.id;
  }
  const jobUpgradeText=()=>state.weapon==='bow'?(jobSkillUpgraded()?'巨箭伤害与落地塌陷范围已强化':'强化后扩大塌陷范围并提高伤害'):state.weapon==='sword'?(jobSkillUpgraded()?'断界范围、伤害与控制已强化':'强化后扩大断界范围并增强控制'):(jobSkillUpgraded()?'星体持续时间与每段伤害已强化':'全屏星体持续坠落，强化后延长至 5 秒');
  const jobPanel=()=>{const canJob=state.level>=100&&state.jobPermit;return `<section class="job-change ${hasJob()?'complete':''}">${visualIcon(hasJob()?(jobSkillUpgraded()?'150':'✹'):'100','#c99b47')}<div><small>CLASS ADVANCEMENT</small><h3>${hasJob()?jobNames[state.weapon]:'百级转职'}</h3><p>${hasJob()?`每 100 连自动释放「${skillNames()[4]}」 · ${jobUpgradeText()}`:`等级 ${state.level}/100 · 主线转职资格：${state.jobPermit?'已取得':'未取得'}。完成「百级转职试炼」后才能转职。`}</p></div>${hasJob()?(jobSkillUpgraded()?`<span class="job-badge">技能已强化</span>`:`<button data-job-upgrade ${state.level<150?'disabled':''}>${state.level>=150?'强化职业技能':`150级强化 · ${state.level}/150`}</button>`):`<button data-job-change ${canJob?'':'disabled'}>${canJob?'完成转职':state.level<100?'等级不足':'完成主线获取资格'}</button>`}</section>`;};
  const routePanel=()=>hasJob()?`<section class="route-panel"><div><small>GROWTH ROUTE</small><h3>选择成长路线</h3><p>路线会写入存档，Demo 阶段可随时切换。</p></div><div class="route-options">${routeData[state.weapon].map(([id,name,desc])=>`<button data-route="${id}" class="${activeRoute()===id?'active':''}"><b>${name}</b><span>${desc}</span></button>`).join('')}</div></section>`:'';
  const gearQuality=gear=>gearQualities[gear?.quality]||gearQualities.common;
  const relicCost={iron:24,spore:16,core:2};
  const recastCost=directed=>({iron:12-2*campLevel('forge'),spore:8-2*campLevel('lab'),core:directed?1:0});
  function forgeTrait({gearAction,slot,trait}){
    const gear=state.equipment[slot],craft=gearAction==='craft',cost=craft?relicCost:recastCost(trait);
    if(!canAffordGearUpgrade(cost))return;
    if(craft){
      if(!campLevel('lab'))return;
      const weapon=createGear('weapon','epic');
      weapon.relic=true;weapon.name=relics[weapon.weapon][0];
      state.gear.push(weapon);collectGearCodex(weapon);notify(weapon.name+' 已放入背包');
    }else{
      if(!gear||gear.quality==='common'||gear.locked||trait&&(campLevel('lab')<2||!gearTraits[trait]||trait===gear.trait))return;
      gear.trait=trait||pick(Object.keys(gearTraits).filter(id=>id!==gear.trait));
      notify(gearName(gear)+' · 新词条 '+gearTraits[gear.trait][0]);
    }
    state.iron-=cost.iron;state.spore-=cost.spore;state.core-=cost.core;
    audio.sfx('level',{volume:.55});save(false);syncHud();openPanel('forge');
  }
  function relicRecipe(){
    const [name,desc]=relics[state.weapon];
    return `<section class="relic-recipe"><i>${gearArtHtml({slot:'weapon',weapon:state.weapon,setId:setForLevel(state.level).id})}</i>
      <div><b>${name} · 史诗专武</b><p>${desc}。传说品质主武器也会激活专属效果。</p>
      <small>暗铁 ${state.iron}/${relicCost.iron}　孢子 ${state.spore}/${relicCost.spore}　晶核 ${state.core}/${relicCost.core}</small></div>
      <button data-gear-action="craft" ${campLevel('lab')&&canAffordGearUpgrade(relicCost)?'':'disabled'}>${campLevel('lab')?'锻造专武':'研究所 1 级解锁'}</button></section>`;
  }
  function recastOptions(gear){
    if(gear.quality==='common'||gear.locked)return `<p>${gear.locked?'解除锁定后可重铸词条':'提升至精良品质可获得词条'}</p>`;
    const cost=recastCost(false),directed=canAffordGearUpgrade(recastCost(true));
    return `<details class="gear-recast"><summary>重铸词条　暗铁 ${cost.iron} · 孢子 ${cost.spore}</summary>
      <p>替换此件装备的词条，保留强化与专属效果。${campLevel('lab')<2?'研究所 2 级解锁定向重铸。':'指定词条额外消耗 1 晶核。'}</p>
      <button data-gear-action="recast" data-slot="${gear.slot}" ${canAffordGearUpgrade(cost)?'':'disabled'}>随机重铸</button>
      ${campLevel('lab')<2?'':Object.entries(gearTraits).filter(([id])=>id!==gear.trait).map(([id,[name,desc]])=>
        `<button data-gear-action="recast" data-slot="${gear.slot}" data-trait="${id}" ${directed?'':'disabled'}>${name} · ${desc}</button>`).join('')}</details>`;
  }
  function characterEquipSlot(slot){
    const gear=state.equipment[slot],label=gearSlots[slot].name;
    return `<button class="character-equip-slot ${gear?'filled':''}" style="--quality:${gearQuality(gear).color}" data-worn="${slot}" title="${gear?gearName(gear):label+' · 未装备'}" ${gear?'':'disabled'}>
      <i>${gearArtHtml(gear||{slot,setId:'trail'})}</i><span>${label}</span>${gear?gearMarks(gear):''}</button>`;
  }
  // Use the same inherited affixes for the preview and the actual swap.
  function gearAfterSwap(gear,old){
    if(!old||!gear.setId||(gear.levelReq||0)<=(old.levelReq||0))return gear;
    const inheritedAttack=Math.max(gear.inheritedAttack||0,(old.inheritedAttack||0)+(old.affixAttack||0));
    const inheritedDefense=Math.max(gear.inheritedDefense||0,(old.inheritedDefense||0)+(old.affixDefense||0));
    if(inheritedAttack===(gear.inheritedAttack||0)&&inheritedDefense===(gear.inheritedDefense||0))return gear;
    return {...gear,inheritedAttack,inheritedDefense};
  }
  function gearChange(gear){
    const old=state.equipment[gear.slot],restricted=foreignJob(gear);
    if(restricted)return {old,next:gear,restricted,attack:0,defense:0};
    const next=gearAfterSwap(gear,old),equipment={...state.equipment,[gear.slot]:next};
    const before=equippedSetBonuses(),after=equippedSetBonuses(equipment);
    const delta=key=>gearStat(next,key)-gearStat(old,key)+after[key]-before[key];
    return {old,next,attack:delta('attack'),defense:delta('defense'),setAttack:after.attack-before.attack,setDefense:after.defense-before.defense};
  }
  const plannedGear=gear=>Object.values(state.gearPlans||{}).some(plans=>plans.some(plan=>plan?.[gear.slot]===gear.id));
  const premiumGear=gear=>gear.relic||['epic','legendary'].includes(gear.quality)||['echo','chain','shadow','crystal'].includes(gear.trait);
  const improvesGear=({attack,defense})=>attack>=0&&defense>=0&&attack+defense>0;
  const gearName=gear=>gear.name+(gear.enhance?`（+${gear.enhance}）`:'');
  function gearMarks(gear){
    return (premiumGear(gear)?'<em class="gear-star" title="高价值">★</em>':'')+(gear.enhance?`<em>+${gear.enhance}</em>`:'');
  }
  function gearBadge(gear){
    const change=gearChange(gear),marks=gearMarks(gear);
    if(change.restricted)return marks+`<strong class="gear-job">${change.restricted}</strong>`;
    return marks+(improvesGear(change)?'<strong title="装备攻防提升">↑</strong>':'');
  }
  function protectedDrop(gear){
    if(gear.locked||gear.enhance||plannedGear(gear)||premiumGear(gear))return true;
    const {attack,defense,restricted}=gearChange(gear);
    if(attack>0||defense>0||restricted)return true;
    const sameTrait=g=>g.trait===gear.trait;
    return gear.trait&&!gearAffix(gear.trait)&&!state.gear.some(sameTrait)&&!state.warehouse.gear.some(sameTrait);
  }
  const salvageTiers=gearQualityOrder.slice(0,3);
  function equipFromBag(index){
    const gear=state.gear[index],{old,next,restricted}=gearChange(gear);
    if(restricted){notify(restricted+'专用 · 可存入共享仓库');return;}
    state.equipment[gear.slot]=next;state.gear.splice(index,1);if(old)state.gear.push(old);
    collectGearCodex(next);audio.sfx('buff',{volume:.55});
    notify(`已装备 · ${gearName(gear)}${next!==gear?' · 旧装备附加属性已继承':''}`);
  }
  // Store the item in the bag first so saving or leaving during an offer cannot lose it.
  const gearOffers=[],offerDuration=3.5;
  let offerLeft=0;
  function dropUpgrade(gear){
    const change=gearChange(gear);
    return !change.restricted&&change.old&&change.attack+change.defense>0?change:null;
  }
  function tickGearOffer(elapsed){
    offerLeft-=elapsed;
    const gear=gearOffers[0];
    if(offerLeft<=0||!state.gear.includes(gear)||!dropUpgrade(gear)){gearOffers.shift();showGearOffer();return;}
    $('#quickEquip').style.setProperty('--remaining',offerLeft/offerDuration);
  }
  function showGearOffer(){
    const button=$('#quickEquip');
    while(gearOffers.length){
      const gear=gearOffers[0],change=dropUpgrade(gear);
      if(!state.gear.includes(gear)||!change){gearOffers.shift();continue;}
      const {next,attack,defense}=change,quality=gearQuality(gear);
      offerLeft=offerDuration;
      button.style.setProperty('--quality',quality.color);
      button.style.setProperty('--remaining',1);
      button.innerHTML=`${gearArtHtml(gear)}
        <span><strong>${gearName(gear)}</strong><small>${quality.name} · Lv.${gear.levelReq} · ${gearSlots[gear.slot].name}</small></span>
        <b>替换</b>
        <span class="offer-stats">攻击 ${gearStat(next,'attack')}　防御 ${gearStat(next,'defense')}<strong>评分 ${attack+defense>0?'+':''}${attack+defense}</strong></span>
        ${gearTraitHtml(gear)}<i></i>`;
      button.classList.remove('hidden');
      button.onclick=()=>{
        const index=state.gear.indexOf(gear);
        if(index>=0&&dropUpgrade(gear)){
          equipFromBag(index);syncHud();save(false);
        }
        gearOffers.shift();showGearOffer();
      };
      return;
    }
    button.onclick=null;button.classList.add('hidden');
  }
  function receiveGearDrop(gear){
    if(!state.equipment[gear.slot]&&!foreignJob(gear)){
      state.equipment[gear.slot]=gear;
      syncHud();
      return 0;
    }
    if(dropUpgrade(gear)){
      state.gear.push(gear);
      if(gearOffers.push(gear)===1)showGearOffer();
      return 0;
    }
    const needed=['armament','loot'].some(id=>state.quests[id].status==='active'&&!state.quests[id].gear);
    if(state.autoSalvage?.[gear.quality]&&salvageTiers.includes(gear.quality)&&!needed&&!protectedDrop(gear)){
      const amount=gearQualities[gear.quality].salvage;
      state.iron+=amount;return amount;
    }
    state.gear.push(gear);return 0;
  }
  function sortGear(){
    const priority=g=>g.locked?3:plannedGear(g)?2:premiumGear(g)?1:0;
    state.gear.sort((a,b)=>gearSlotOrder.indexOf(a.slot)-gearSlotOrder.indexOf(b.slot)||priority(b)-priority(a)
      ||gearQualityOrder.indexOf(b.quality)-gearQualityOrder.indexOf(a.quality)||(b.levelReq||0)-(a.levelReq||0)||a.name.localeCompare(b.name,'zh-CN'));
  }
  // Resolve every slot without moving items, including any pieces held in storage.
  function gearPlanPreview(plan){
    const next={},stored=[],pool=[...state.gear,...Object.values(state.equipment).filter(Boolean)];
    for(const slot of gearSlotOrder){
      if(!plan[slot]){next[slot]=null;continue;}
      const matches=g=>g.id===plan[slot]&&g.slot===slot;
      let gear=pool.find(matches);
      if(!gear){
        gear=state.warehouse.gear.find(matches);
        if(!gear)return {error:'缺少'+gearSlots[slot].name+'，请重新保存方案'};
        stored.push(gear);
      }
      if(foreignJob(gear))return {error:gearName(gear)+' 不适合当前职业'};
      next[slot]=gearAfterSwap(gear,state.equipment[slot]);
    }
    const error=stored.length&&state.zone!=='camp'?'仓库有 '+stored.length+' 件，前往营地取回':'';
    return {error,pool,next,stored,attack:equippedAttack(next)-equippedAttack(),defense:equippedDefense(next)-equippedDefense()};
  }
  function wearGearPlan(plan){
    const {error,pool,next,stored}=gearPlanPreview(plan);
    if(error){notify(error);return false;}
    if(stored.length)state.warehouse.gear=state.warehouse.gear.filter(g=>!stored.includes(g));
    state.gear=pool.filter(g=>g.id!==plan[g.slot]);
    state.equipment=next;audio.sfx('buff',{volume:.55});return true;
  }
  const gearDelta=n=>`<b class="${n>0?'gain':n<0?'loss':''}">${n>0?'+':''}${n}</b>`;
  let salvageSelection=null;
  const selectableSalvage=gear=>!gear.locked&&!plannedGear(gear);
  const selectedSalvage=()=>state.gear.filter(gear=>salvageSelection?.has(gear.id)&&selectableSalvage(gear));
  const salvageByQuality=quality=>state.gear.filter(gear=>gear.quality===quality&&selectableSalvage(gear));
  const salvageYield=items=>items.reduce((sum,gear)=>sum+gearQuality(gear).salvage,0);
  function salvageSettings(){
    return {k:'SALVAGE',t:'分解设置',h:`<div class="gear-tools"><section><b>掉落自动分解</b>${salvageTiers.map(id=>`<button data-gear-action="auto" data-i="${id}" aria-pressed="${!!state.autoSalvage?.[id]}">${gearQualities[id].name} ${state.autoSalvage?.[id]?'开':'关'}</button>`).join('')}</section>
      <p>自动分解只处理新掉落，保留锁定、方案、强化、任务、★ 高价值、跨职业、属性提升及未持有词条装备。</p>
      <p>手动分解时点击背包装备勾选，再统一确认。锁定和配装方案中的装备不可勾选；其他装备由你选择，分解后无法恢复。</p></div>`};
  }
  function gearTools(){
    const plans=state.gearPlans?.[state.weapon]||[];
    return {k:'LOADOUTS',t:weaponData[state.weapon].name+' · 配装',h:`<div class="gear-tools">
      ${[0,1,2].map(i=>{
        const plan=plans[i],active=plan&&gearSlotOrder.every(slot=>plan[slot]===(state.equipment[slot]?.id||null));
        const {next,error,attack,defense,stored}=plan?gearPlanPreview(plan):{};
        const items=next?Object.values(next).filter(Boolean):[];
        const traits=[...new Set(items.map(g=>gearTraits[g.trait]?.[0]).filter(Boolean))];
        const stats=!active&&next?`<span class="plan-stats">攻击 ${gearDelta(attack)}　防御 ${gearDelta(defense)}</span>`:'';
        return `<section><div><b>方案 ${i+1}${active?' · 穿戴中':''}</b>${stats}
          <small>${error||(!plan?'尚未保存':items.length+' 件 · '+(traits.join(' · ')||'无词条'))}</small></div>
          <button data-gear-action="save" data-i="${i}" ${active||!Object.values(state.equipment).some(Boolean)?'disabled':''}>${plan?'覆盖':'保存当前'}</button>
          ${plan?`<button data-gear-action="wear" data-i="${i}" ${active||error?'disabled':''}>${stored?.length?'取回并穿戴':'穿戴'}</button><button data-gear-action="clear" data-i="${i}">移除</button>`:''}</section>`;
      }).join('')}
      <p>攻防变化含套装和继承。方案中的空位会卸下对应装备，同名词条只生效一次。</p>
    </div>`};
  }
  function handleGearAction(b){
    const {gearAction:action,i,slot,sellIndex,salvageIndex}=b.dataset;
    const discard=sellIndex??salvageIndex;
    if(discard!==undefined){
      const gear=state.gear[discard];
      if(!gear||gear.locked||plannedGear(gear))return true;
      if(b.dataset.confirm!==gear.id){
        b.dataset.confirm=gear.id;b.textContent=sellIndex===undefined?'确认分解':'确认出售';
        if(premiumGear(gear)||gear.enhance)notify('此装备有强化或高价值效果，移除后无法恢复');
        return true;
      }
      closeInventorySubpanel();return false;
    }
    if(!action)return false;
    if(action==='salvageAll'){
      salvageSelection=new Set();inventoryFilter='equipment';openPanel('inventory');return true;
    }
    if(action==='salvagePick'){
      const gear=state.gear.find(gear=>gear.id===i);
      if(!salvageSelection||!gear||!selectableSalvage(gear))return true;
      if(salvageSelection.has(i))salvageSelection.delete(i);else salvageSelection.add(i);
      const top=$('.inventory-grid').scrollTop;openPanel('inventory');$('.inventory-grid').scrollTop=top;return true;
    }
    if(action==='salvageQuality'){
      if(!salvageSelection||!salvageTiers.includes(i))return true;
      const items=salvageByQuality(i),remove=items.length>0&&items.every(gear=>salvageSelection.has(gear.id));
      for(const gear of items)if(remove)salvageSelection.delete(gear.id);else salvageSelection.add(gear.id);
      const top=$('.inventory-grid').scrollTop;openPanel('inventory');$('.inventory-grid').scrollTop=top;return true;
    }
    if(action==='salvageCancel'){salvageSelection=null;openPanel('inventory');return true;}
    if(action==='salvageSettings'){openInventorySubpanel('salvageSettings',salvageSettings());return true;}
    if(action==='salvageConfirm'){
      const discarded=new Set(selectedSalvage());
      if(!discarded.size){notify('请先点选需要分解的装备');return true;}
      const amount=salvageYield([...discarded]);
      state.gear=state.gear.filter(gear=>!discarded.has(gear));state.iron+=amount;
      salvageSelection=null;
      save(false);syncHud();openPanel('inventory');
      notify(`已分解 ${discarded.size} 件所选装备 · 暗铁 +${amount}`);return true;
    }
    if(action==='manage'){openInventorySubpanel('gearTools',gearTools());return true;}
    if(action==='recast'){
      const gear=state.equipment[slot];
      if(!gear||gear.locked)return true;
      if((plannedGear(gear)||premiumGear(gear))&&b.dataset.confirm!==gear.id){
        b.dataset.confirm=gear.id;
        b.textContent=`确认替换${plannedGear(gear)?'方案中的':''}「${gearTraits[gear.trait][0]}」→ ${b.dataset.trait?gearTraits[b.dataset.trait][0]:'随机词条'}`;
        return true;
      }
    }
    if(action==='recast'||action==='craft'){forgeTrait(b.dataset);return true;}
    if(action==='lock'){
      const gear=slot?state.equipment[slot]:state.gear[i];
      gear.locked=!gear.locked;save(false);
      openInventorySubpanel('gear',gearComparison(gear,i));
      if(!slot){
        const cell=$(`[data-compare="${i}"]`);
        if(cell)cell.outerHTML=inventoryGearCell(gear,i);
      }
      return true;
    }
    if(action==='auto'){
      state.autoSalvage??={};state.autoSalvage[i]=!state.autoSalvage[i];
      save(false);openInventorySubpanel('salvageSettings',salvageSettings());return true;
    }else{
      state.gearPlans??={};
      const plans=state.gearPlans[state.weapon]??=[];
      if((action==='clear'||action==='save')&&plans[i]&&!b.dataset.confirm){
        b.dataset.confirm='1';b.textContent=action==='save'?'确认覆盖':'确认移除';return true;
      }
      if(action==='save')plans[i]=Object.fromEntries(gearSlotOrder.map(slot=>[slot,state.equipment[slot]?.id||null]));
      if(action==='clear')plans[i]=null;
      if(action==='wear'&&!wearGearPlan(plans[i]))return true;
      syncHud();openPanel('inventory');
    }
    save(false);openInventorySubpanel('gearTools',gearTools());return true;
  }
  function gearTraitHtml(gear){
    if(!gear)return '';
    const trait=gearTraits[gear.trait];
    return `${gear.relic?`<div class="gear-trait"><b>专属</b>${relics[gear.weapon][1]}</div>`:''}${trait?`<div class="gear-trait"><b>${trait[0]}</b>${trait[1]}</div>`:''}`;
  }
  function gearComparison(gear,index){
    const worn=index===undefined,{old,next,attack,defense,restricted,setAttack,setDefense}=gearChange(gear);
    const retained=Object.values(state.equipment).filter(g=>g&&g!==old);
    const duplicate=gear.trait&&retained.some(g=>g.trait===gear.trait);
    const lost=old?.trait&&old.trait!==gear.trait&&!retained.some(g=>g.trait===old.trait)?old.trait:null;
    const advice=old?.relic&&!gear.relic?'会失去专属效果':duplicate?'同名词条不叠加':improvesGear({attack,defense})?'↑ 推荐穿戴':'';
    const maxed=gear.enhance>=forge.max;
    const enhanceButton=`<button class="enhance-gear" ${worn?`data-enhance-slot="${gear.slot}"`:`data-enhance-index="${index}"`} ${maxed?'disabled':''}>${maxed?'强化已满':'强化'}</button>`;
    const card=(item,label)=>{
      const q=gearQuality(item);
      return `<section style="--quality:${q.color}"><small>${label}${item===next?enhanceButton:''}</small>
        <div><i>${gearArtHtml(item||{slot:gear.slot})}</i><div><b>${item?gearName(item):'未装备'}</b>
        <span>${item?`${q.name} · Lv.${item.levelReq||1} · ${gearSlots[item.slot].name}`:gearSlots[gear.slot].name}</span></div></div>
        <p>攻击 <b>${gearStat(item,'attack')}</b>防御 <b>${gearStat(item,'defense')}</b></p>${gearTraitHtml(item)}</section>`;
    };
    return {k:'EQUIPMENT',t:worn?'已穿戴装备':'装备对比',h:`<div class="gear-compare">${card(old,'当前穿戴')}${worn?'':card(next,restricted?restricted+'专用':'换装后')}</div>
      ${worn||restricted?'':`<div class="gear-delta">装备合计变化（含套装）<span>攻击 ${gearDelta(attack)}</span><span>防御 ${gearDelta(defense)}</span></div>
      <div class="gear-impact">${setAttack||setDefense?`<span>其中套装　攻 ${gearDelta(setAttack)}　防 ${gearDelta(setDefense)}</span>`:''}
        ${lost?`<span class="loss">失去 ${gearTraits[lost][0]}</span>`:''}</div>`}
      <div class="gear-options"><span>${premiumGear(gear)?'★ 高价值　':''}${plannedGear(gear)?'方案保护　':''}${worn||restricted?'':advice}</span>
      </div><div class="gear-footer"><span>${next!==gear?'已计入词缀继承　':''}${restricted?'可存入营地共享仓库，交给'+restricted:gear.focus||''}</span><div class="gear-options">
      ${worn?'':`<button data-salvage-index="${index}" ${gear.locked||plannedGear(gear)?'disabled':''}>分解 · 暗铁 +${gearQuality(gear).salvage}</button>`}
      <button data-gear-action="lock" ${worn?`data-slot="${gear.slot}"`:`data-i="${index}"`}>${gear.locked?'解除锁定':'锁定'}</button>
      ${worn?`<button data-unequip="${gear.slot}">卸下装备</button>`:restricted?'<button disabled>职业不符</button>':`<button data-equip-index="${index}">${old?'确认换装':'穿戴装备'}</button>`}</div></div>`};
  }
  function inventoryGearCell(gear,index){
    const q=gearQuality(gear);
    const selecting=salvageSelection!==null,selected=salvageSelection?.has(gear.id),available=selectableSalvage(gear);
    return `<button class="inventory-cell gear ${selected?'salvage-selected':''}" ${selecting?`data-gear-action="salvagePick" data-i="${gear.id}" aria-pressed="${!!selected}" ${available?'':'disabled'}`:`data-compare="${index}"`} style="--quality:${q.color}" title="${gearName(gear)} · ${q.name} · ${selecting?(available?'点击选择分解':'锁定或配装方案保护'):'点击比较'}">
      <i>${gearArtHtml(gear)}</i><b>${gear.name}</b>${gearBadge(gear)}
      ${selecting?`<span class="salvage-check" aria-hidden="true">${selected?'✓':available?'':'锁'}</span>`:''}
      ${gear.locked||plannedGear(gear)?`<small>${gear.locked?'锁':'方案'}</small>`:''}</button>`;
  }
  const packMaterials={iron:'暗铁',spore:'腐化孢子',core:'异星晶核',mushroomCap:'蘑菇盖',venom:'毒液'};
  const packCount=id=>state.inventory[id]??state[id];
  function inventoryGrid(){
    const cells=[];
    if(['all','equipment'].includes(inventoryFilter))cells.push(...state.gear.map(inventoryGearCell));
    for(const [id,item] of Object.entries({...quickItemData,...packMaterials})){
      const usable=!!quickItemData[id],count=packCount(id),tag=usable?'button':'div';
      if(inventoryFilter!=='all'&&inventoryFilter!==(usable?'items':'materials'))continue;
      cells.push(`<${tag} data-item="${id}" class="inventory-cell ${count?'':'empty'}" ${usable?`data-inspect-item="${id}"`:''}><i></i><b>${item.name||item}</b><em>×${count}</em></${tag}>`);
    }
    if(inventoryFilter==='all'||inventoryFilter==='materials')cells.push(...oreCells());
    if(!cells.length)return '<p class="pack-empty">背包中暂无装备</p>';
    while(cells.length<24)cells.push('<div class="inventory-cell vacant" aria-hidden="true"></div>');
    return cells.join('');
  }
  function inspectItem(id){
    const item=quickItemData[id],count=quickItemCount(id);
    return {k:'QUICK ITEMS',t:item.name,h:`<div class="pack-actions" data-item="${id}"><i></i><b>${item.desc}　×${count}</b><button data-use-item="${id}" ${count?'':'disabled'}>使用</button></div>
      <div class="pack-bind">${state.quickItems.map((bound,slot)=>`<button data-bind-quick="${id}" data-quick-slot="${slot}" ${count?'':'disabled'}>绑定至快捷栏 ${slot+1}<small>${quickItemData[bound]?.name||'空位'}</small></button>`).join('')}</div>`};
  }
  const subpanelShell=`<div class="inventory-subpanel-mask" data-inventory-subpanel-overlay hidden><section class="inventory-subpanel-dialog" data-inventory-subpanel-dialog><header><div><small data-inventory-subpanel-kicker></small><h3 data-inventory-subpanel-title></h3></div><button data-close-inventory-subpanel aria-label="关闭">×</button></header><div class="inventory-subpanel-body" data-inventory-subpanel-body></div></section></div>`;
  const inventoryPanel=()=>{
    const title=titleData[state.cosmetics.title]?.name||'初来乍到',name=escapeHtml(state.playerName);
    const selected=selectedSalvage(),selecting=salvageSelection!==null;
    return `<div class="inventory-layout">

      <section class="inventory-character">
        <header><span class="character-player-level" data-stat="level">Lv.${state.level}</span><button class="character-namebox" data-open-name-editor title="点击修改玩家名字">${name}</button><button class="character-loadouts" data-gear-action="manage">配装</button></header>
        <div class="inventory-character-stage">
          <button class="character-stage-title title-live-preview" data-inventory-subpanel="titleSelector" title="更换称号">${titlePreview(state.cosmetics.title)}</button>
          <button class="character-badge-slot" data-inventory-subpanel="badgeSelector" aria-label="选择已拥有的徽章" title="更换徽章 · ${iconData[state.cosmetics.icon]?.name||iconData.leaf.name}">${window.DaylessBadges.preview(state.cosmetics.icon)}</button>
          <canvas class="inventory-character-art" width="420" height="420" aria-label="当前装备外观"></canvas>
          ${gearSlotOrder.map(characterEquipSlot).join('')}
        </div>
        <button class="character-summary" data-inventory-subpanel="characterDetails"><span>攻击 <b data-stat="attack">${attackPower()}</b></span><span>防御 <b data-stat="defense">${defensePower()}</b></span><strong>详细属性 ›</strong></button>
        <nav class="inventory-shortcuts" aria-label="角色成长">
          <button data-inventory-subpanel="talents"><i></i>基本天赋</button>
          <button data-inventory-subpanel="codex"><i></i>图鉴</button>
          <button data-inventory-subpanel="battle"><i></i>技能</button>
        </nav>
      </section>
      <section class="inventory-pack">
        <nav class="inventory-filters">${[['all','全部'],['equipment','装备'],['items','道具'],['materials','材料']].map(([id,label])=>`<button data-inventory-filter="${id}" ${selecting&&id!=='equipment'?'disabled':''} class="${inventoryFilter===id?'active':''}">${label}</button>`).join('')}</nav>
        ${selecting?`<div class="salvage-toolbar"><strong>已选 ${selected.length} 件 · 暗铁 +${salvageYield(selected)}</strong><button data-gear-action="salvageSettings">分解设置</button><button data-gear-action="salvageCancel">取消</button><small>${selected.some(gear=>premiumGear(gear)||gear.enhance)?'含高价值或强化装备，确认分解后无法恢复':'点击装备勾选，再点击下方确认分解；锁定和配装方案中的装备不可选'}</small></div>`:''}
        <div class="inventory-grid">${inventoryGrid()}</div>
        ${inventoryFilter==='items'?quickBindPanel():''}
        <footer><span><i class="pack-coin"></i><b data-stat="gold">${state.gold.toLocaleString()}</b></span>${selecting?`<div class="salvage-quality-picks" aria-label="按品质选择装备">${salvageTiers.map(id=>{const items=salvageByQuality(id),count=items.filter(gear=>salvageSelection.has(gear.id)).length,checked=items.length>0&&count===items.length;return `<button type="button" role="checkbox" aria-checked="${checked?'true':count?'mixed':'false'}" data-gear-action="salvageQuality" data-i="${id}" ${items.length?'':'disabled'}><i>${checked?'✓':count?'−':''}</i>${gearQualities[id].name}</button>`;}).join('')}</div><button data-gear-action="salvageConfirm" ${selected.length?'':'disabled'}>确认分解（${selected.length}）</button>`:'<button data-gear-action="salvageAll">一键分解</button><button data-inventory-sort>整理背包</button>'}</footer>
      </section><div class="inventory-name-mask" data-name-editor-overlay hidden><section class="inventory-name-dialog"><button class="inventory-name-close" data-close-name-editor aria-label="关闭">×</button><small>PLAYER NAME</small><h3>修改角色名字</h3><p>角色名字会同步显示在角色头顶和聊天消息中，最多 12 个字符。</p><label class="profile-name-form"><input id="profileNameInput" maxlength="12" value="${name}" aria-label="角色名字"><button data-save-name>确认修改</button></label></section></div>${subpanelShell}</div>`;};
  const oreIcon=(key,tier=0)=>{
    const {index}=forge.materials[key];
    return `<i class="ore-icon grade-${tier}" style="background-position:${index%4*100/3}% ${index<4?0:100}%"></i>`;
  };
  function oreCells(){
    const cells=[];
    for(const [key,{name,set}] of Object.entries(forge.materials)){
      state.ores[key]?.forEach((count,tier)=>{
        if(!count)return;
        cells.push(`<button class="inventory-cell ore-cell grade-${tier}" data-ore="${key}" title="Lv.${set.level} · ${forge.grades[tier]}${name}">
          ${oreIcon(key,tier)}<b>${forge.grades[tier]}${name}</b><em>×${count}</em><small>${set.level}</small></button>`);
      });
    }
    return cells;
  }
  function oreSource(key){
    const {map,monster}=forge.materials[key],open=state.unlockedFieldMaps.includes(map.id);
    const here=state.zone==='forest'&&state.fieldMapId===map.id&&!inEndless();
    const travel=open&&!here&&(state.zone==='camp'||state.zone==='forest'&&combatChapter()===map.chapter);
    return `<div class="ore-source"><div><small>初级掉落 · Lv.${map.minLevel}–${map.maxLevel}</small>
      <b>${map.name} · ${monster.name}</b></div>
      <button data-field-map="${map.id}" ${travel?'':'disabled'}>${!open?'未解锁':here?'当前所在':travel?'前往采集':'回营后前往'}</button></div>`;
  }
  function enhancementPanel(gear){
    const n=gear.enhance||0,cost=forge.recipe(gear),next=cost?{...gear,enhance:n+1}:gear;
    const stats=['attack','defense'].map((key,i)=>{
      const value=gearStat(gear,key),after=gearStat(next,key);
      return `<span>${i?'防御':'攻击'} <b>${value}</b>${after>value?`<strong>→ ${after}</strong>`:''}</span>`;
    }).join('');
    const track=forge.grades.map((grade,i)=>`<div class="grade-${i}">
      <small>${grade}　+${6*i+1}–${6*i+6}</small><div>${Array.from({length:6},(_,j)=>`<i class="${i*6+j<n?'lit':''}"></i>`).join('')}</div></div>`).join('');
    const stock=cost&&(state.ores[cost.key]?.[cost.tier]||0);
    return `<section class="tempering">
      <div class="forge-target" style="--quality:${gearQuality(gear).color}">
        <i>${gearArtHtml(gear)}</i><div><b>${gearName(gear)}</b><div>${stats}</div></div>
        <strong>${cost?'+'+(n+1):'已满级'}</strong>
      </div>
      <div class="forge-track">${track}</div>
      ${cost?`<div class="forge-cost grade-${cost.tier}">
        ${oreIcon(cost.key,cost.tier)}<div><b>Lv.${forge.materials[cost.key].set.level} · ${forge.grades[cost.tier]}${forge.materials[cost.key].name}</b>
        <small>持有 <strong class="${stock>=cost.count?'enough':''}">${stock}</strong> / ${cost.count}</small></div>
        <button data-ore="${cost.key}">${state.zone==='camp'?'材料合成':'合成配方'}</button>
        <button class="primary" data-temper ${stock<cost.count?'disabled':''}>强化至 +${n+1}</button>
      </div>${oreSource(cost.key)}`:'<strong class="forge-max">✦　强化已达上限　✦</strong>'}
    </section>`;
  }
  function synthesisPanel(key){
    const {set,name,index}=forge.materials[key],stock=state.ores[key]||[0,0,0],smith=state.zone==='camp';
    const levels=equipmentSets.map(s=>`<option value="${s.id}" ${s===set?'selected':''}>Lv.${s.level} · ${s.name}</option>`).join('');
    const types=Object.entries(forge.materials).filter(([,ore])=>ore.set===set).map(([k,ore])=>
      `<button data-ore="${k}" aria-pressed="${k===key}" title="${ore.name}">${oreIcon(k)}<small>${ore.name}</small></button>`).join('');
    const grid=forge.grades.map((grade,i)=>{
      const qty=Math.floor(stock[i]/forge.ratio);
      return `<div class="grade-${i}">${oreIcon(key,i)}<b>${grade} · ${stock[i]}</b>
        <small>强化 +${i*6+1}–${i*6+6}</small>
        ${i===2?'<strong>最高阶</strong>':`<div>
          <button data-fuse="${i}" data-qty="1" ${!smith||!qty?'disabled':''}>合成${forge.grades[i+1]}</button>
          <button data-fuse="${i}" data-qty="${qty}" ${!smith||qty<2?'disabled':''}>全部 ×${qty}</button></div>`}</div>`;
    }).join('');
    return `<section class="fusion" data-material="${key}">
      <div><select data-ore-set aria-label="材料装等">${levels}</select><b>${['长剑','法杖','长弓','衣服','头盔','副武器','护符','鞋子'][index]} · ${name}</b>
      <small>${smith?'锻造师 · 布隆':'回营合成'}　${forge.ratio} 合 1</small></div>
      <nav>${types}</nav><div class="fusion-grades">${grid}</div>${oreSource(key)}</section>`;
  }
  let forgeTarget=null;
  function showWorkshop(key){
    const bag=$('#panel').dataset.id==='inventory',back=key&&forgeTarget;
    const body=key?synthesisPanel(key):enhancementPanel(forgeTarget);
    const header=`<div class="forge-nav"><button data-smith-back>‹ ${back?'返回强化':bag?'装备详情':'锻造工坊'}</button>
      <span>${key?'相同装等、同类材料合成':'强化必定成功 · 最高 +18'}</span></div>`;
    const h=(bag&&!forgeTarget?'':header)+body;
    if(bag)openInventorySubpanel('smith',{k:'CAMP WORKSHOP',t:key?'材料合成':'装备强化',h});
    else{
      $('#panelBody').innerHTML=`<div class="smith-panel">${h}</div>`;
      $('#panelBody').scrollTop=0;
    }
  }
  function workshopAction(b){
    const d=b.dataset,bag=$('#panel').dataset.id==='inventory';
    if(d.enhanceSlot||d.enhanceIndex!==undefined){
      forgeTarget=d.enhanceSlot?state.equipment[d.enhanceSlot]:state.gear[+d.enhanceIndex];
      if(forgeTarget)showWorkshop();
    }else if(d.ore!==undefined){
      if(!b.closest('.tempering,.fusion'))forgeTarget=null;
      const owned=Object.keys(state.ores).find(k=>state.ores[k].some(Boolean));
      showWorkshop(d.ore||owned||setForLevel(state.level).id+'-'+state.weapon);
    }else if(d.smithBack!==undefined){
      if(forgeTarget&&$('.fusion'))showWorkshop();
      else if(bag){
        const i=state.gear.indexOf(forgeTarget);
        openInventorySubpanel('gear',gearComparison(forgeTarget,i<0?undefined:i));
      }else openPanel('forge');
    }else if(d.temper!==undefined||d.fuse!==undefined){
      const key=$('.fusion')?.dataset.material;
      if(d.fuse!==undefined){
        if(state.zone!=='camp'||!forge.fuse(state.ores,key,+d.fuse,+d.qty))return true;
        notify(`合成${forge.grades[+d.fuse+1]}${forge.materials[key].name} ×${d.qty}`);
      }else{
        if(!forgeTarget||!(state.gear.includes(forgeTarget)||state.equipment[forgeTarget.slot]===forgeTarget))return true;
        if(!forge.enhance(state.ores,forgeTarget))return true;
        notify(gearName(forgeTarget)+' · 强化成功');
      }
      audio.sfx('level',{volume:.55});save(false);syncHud();
      if(bag){
        const top=$('.inventory-grid').scrollTop;
        openPanel('inventory');$('.inventory-grid').scrollTop=top;
      }
      showWorkshop(key);
    }else return false;
    return true;
  }
  $('#panelBody').addEventListener('change',e=>{
    if(e.target.hasAttribute('data-ore-set')){
      const type=$('.fusion').dataset.material.split('-')[1];
      showWorkshop(e.target.value+'-'+type);
    }
  });
  function forgeEquipmentCard(slot,gear){if(!gear)return `<article class="visual-card forge-gear-card"><div class="visual-card-head"><div class="gear-icon">${gearArtHtml({slot})}</div><div><h3>未装备${gearSlots[slot].name}</h3><p>先在背包中装备物品</p></div></div></article>`;const q=gearQualities[gear.quality]||gearQualities.common,cost=forge.recipe(gear),qualityCost=qualityUpgradeCost(gear),qualityIndex=gearQualityOrder.indexOf(gear.quality),nextQuality=gearQualityOrder[qualityIndex+1];return `<article class="visual-card forge-gear-card" style="--quality:${q.color}"><div class="visual-card-head"><div class="gear-icon">${gearArtHtml(gear)}</div><div><small>${q.name} · Lv.${gear.levelReq||1}</small><h3>${gearName(gear)}</h3><p>攻 ${gearStat(gear,'attack')} · 防 ${gearStat(gear,'defense')} · ${gear.focus||'通用属性'}</p></div></div>${gearTraitHtml(gear)}${recastOptions(gear)}<div class="forge-action"><div class="cost-row">${cost?`<span class="cost-chip">${forge.grades[cost.tier]}${forge.materials[cost.key].name} ${state.ores[cost.key]?.[cost.tier]||0}/${cost.count}</span>`:''}</div><button data-enhance-slot="${slot}" ${cost?'':'disabled'}>${cost?'强化 +'+((gear.enhance||0)+1):'强化已满'}</button></div><div class="forge-action"><div class="cost-row"><span class="cost-chip">⛏ ${state.iron}/${qualityCost.iron}</span><span class="cost-chip">◉ ${state.spore}/${qualityCost.spore}</span><span class="cost-chip">◆ ${state.core}/${qualityCost.core}</span></div><button data-quality-upgrade="${slot}" ${!nextQuality||!canAffordGearUpgrade(qualityCost)?'disabled':''}>${nextQuality?`提升至${gearQualities[nextQuality].name}`:'已达传说品质'}</button></div></article>`;}
  function titlePreview(id){const data=titleData[id]||titleData.rookie;return `<canvas class="title-preview" data-title-preview="${titleData[id]?id:'rookie'}" width="480" height="96" role="img" aria-label="${data.name} · 动态称号效果"></canvas>`;}
  const badgeSelectorPanel=()=>`<section class="badge-selector"><p>点击已拥有的徽章即可佩戴</p><div class="badge-selection">${state.cosmetics.icons.filter(id=>iconData[id]).map(id=>`<button data-profile-icon="${id}" class="badge-option ${state.cosmetics.icon===id?'active':''}" aria-pressed="${state.cosmetics.icon===id}">${window.DaylessBadges.html(id)}<b>${iconData[id].name}</b><small>${state.cosmetics.icon===id?'当前佩戴':'点击佩戴'}</small></button>`).join('')}</div></section>`;
  const titleSelectorPanel=()=>`<section class="profile-choice-panel"><small>PLAYER TITLE</small><h3>选择角色称号</h3><p>直接预览边框与流光效果，点击称号佩戴。</p><div class="title-selection-list">${state.cosmetics.titles.map(id=>{const data=titleData[id];return `<button data-profile-title="${id}" class="title-option title-live-preview tier-${data.tier||0} ${state.cosmetics.title===id?'active':''}" style="--cosmetic:${data.color}">${titlePreview(id)}<small>${data.tier?`称号等级 ${data.tier}`:'基础称号'} · ${state.cosmetics.title===id?'当前佩戴':'点击佩戴'}</small></button>`;}).join('')}</div></section>`;
  const identityPanel=()=>{const title=titleData[state.cosmetics.title]||titleData.rookie,name=escapeHtml(state.playerName),tier=title.tier||0;return `<section class="identity-panel"><div class="identity-preview"><small>PLAYER IDENTITY</small><strong class="title-effect tier-${tier}" style="--title-color:${title.color};color:${title.color}">${title.name}${tier?`<em>Lv.${tier}</em>`:''}</strong><b style="--name-chars:${[...state.playerName].length}">${window.DaylessBadges.html(state.cosmetics.icon)}<span>${name}</span></b></div><div class="identity-editor"><label>玩家名字 <span><input maxlength="12" value="${name}"><button data-save-name>保存</button></span></label><div class="cosmetic-sections"><div><small>称号</small><div class="cosmetic-grid">${state.cosmetics.titles.map(id=>{const data=titleData[id];return `<button data-profile-title="${id}" class="title-option tier-${data.tier||0} ${state.cosmetics.title===id?'active':''}" style="--cosmetic:${data.color}">${data.name}${data.tier?` · Lv.${data.tier}`:''}</button>`;}).join('')}</div></div><div><small>图标</small><div class="cosmetic-grid">${state.cosmetics.icons.map(id=>`<button data-profile-icon="${id}" class="${state.cosmetics.icon===id?'active':''}">${window.DaylessBadges.html(id)} ${iconData[id].name}</button>`).join('')}</div></div><div><small>表情 · 点击使用</small><div class="cosmetic-grid">${state.cosmetics.emotes.map(id=>`<button data-profile-emote="${id}">${emoteData[id].glyph} ${emoteData[id].name}</button>`).join('')}</div></div></div></div></section>`;};
  function characterStats(){
    const bonus=equippedSetBonuses();
    return {level:'Lv.'+state.level,gold:state.gold.toLocaleString(),hp:Math.ceil(state.hp)+' / '+state.maxHp,mp:Math.floor(state.mp)+' / '+state.maxMp,
      attack:attackPower(),defense:defensePower(),crit:Math.round(criticalChance()*100)+'%',critDamage:Math.round(criticalMultiplier()*100)+'%',
      shield:Math.ceil(player.shield),reduction:talentRank('vitality')*2+'%',proficiency:state.proficiency.toFixed(1),
      gearAttack:'+'+equippedAttack(),gearDefense:'+'+equippedDefense(),setAttack:'+'+bonus.attack,setDefense:'+'+bonus.defense};
  }
  function characterDetailsPanel(tab='characterDetails'){
    const stats=characterStats(),tabs=[['characterDetails','战斗属性'],['growth','职业成长']];
    const row=(key,label)=>`<div>${label}<b data-stat="${key}">${stats[key]}</b></div>`;
    const suit=suitEffect(state.equipment);
    const sets=equipmentSets.map(set=>{const n=Object.values(state.equipment).filter(g=>g?.setId===set.id).length;return n?`<span>${set.name}　${n}/6${suit?.id===set.id?' · '+gearQualities[gearQualityOrder[suit.rank]].name+'光效'+(suit.enhance?' +'+suit.enhance:''):''}</span>`:'';}).join('');
    return `<div class="character-details-panel"><nav class="inventory-filters">${tabs.map(([id,label])=>`<button data-inventory-subpanel="${id}" class="${tab===id?'active':''}">${label}</button>`).join('')}</nav>
      ${tab==='growth'?jobPanel()+routePanel():`<div class="stat-vitals">${row('hp','生命')}${row('mp','魔力')}</div>
      <div class="stat-columns"><section><h4>当前战斗属性</h4>${row('attack','攻击力')}${row('defense','防御力')}${row('crit',state.weapon==='bow'?'技能暴击率':'暴击率')}${row('critDamage',state.weapon==='bow'?'技能暴击伤害':'暴击伤害')}${row('shield','护盾值')}${row('reduction','天赋减伤')}</section>
      <section><h4>装备贡献</h4>${row('gearAttack','装备攻击')}${row('gearDefense','装备防御')}${row('setAttack','其中 · 套装攻击')}${row('setDefense','其中 · 套装防御')}${row('proficiency','武器熟练度')}
        <footer>${sets||'暂无套装'}</footer></section></div>`}</div>`;
  }
  function syncInventory(){
    const grid=$('.inventory-grid');
    if(!grid)return;
    const preview=$('.inventory-character-art'),body=currentHeroArt();
    if(preview&&body.naturalWidth){
      const c=preview.getContext('2d');
      c.clearRect(0,0,420,420);
      drawHeroCell(c,state,body,0,29,49,362,true);
    }
    const stamp=[state.gear.length,oreRevision,...Object.values(state.inventory),state.iron,state.spore,state.core].join('/');
    if(grid.dataset.pack!==stamp){
      if(grid.dataset.pack){
        const top=grid.scrollTop;
        grid.innerHTML=inventoryGrid();
        grid.scrollTop=top;
        const binds=$('.quick-bind-panel');
        if(binds)binds.outerHTML=quickBindPanel();
        if(currentInventorySubpanel()==='smith'&&grid.dataset.oreVersion!==String(oreRevision)){
          const key=$('.fusion')?.dataset.material;
          if(key||forgeTarget)showWorkshop(key);
        }
      }
      grid.dataset.oreVersion=String(oreRevision);grid.dataset.pack=stamp;
    }
    syncCharacterStats();
  }
  function syncCharacterStats(){
    const stats=characterStats();
    $$('#panel [data-stat]').forEach(el=>{const value=String(stats[el.dataset.stat]);if(el.textContent!==value)el.textContent=value;});
  }
  const questName=id=>questDefs[id].name.split(' · ').pop();
  function questCard(id){
    const q=state.quests[id],def=questDefs[id],main=mainQuestOrder.includes(id);
    const done=q.status==='claimed';
    const boss=id==='boss'&&q.status==='active'?bossRequirements(0):null,travel=boss&&!boss.ready;
    const [value,total]=travel?[boss.visited,boss.mapsNeeded]:questProgress(id);
    const pin=main?(id===currentMainQuest()?trackButton('main','追踪主线'):''):trackButton(id);
    const action=q.status==='available'?`<button class="primary" data-quest-accept="${id}">接取${def.type}</button>`
      :q.status==='ready'?`<button class="primary" data-quest-claim="${id}">领取奖励</button>`
      :done?'已完成':q.status!=='active'?'完成前置任务后解锁'
      :`<button class="primary" data-follow="${id}">${questDirection(id)}</button>`;
    return `<div class="j-current ${q.status}" data-journal-task="${id}" tabindex="-1">
      <div class="j-progress"><b>${travel?'逐图推进至第一章终点':id==='elite'&&q.status==='active'?'击败红色标记的菌脉异变精英':def.desc}</b>
        <strong>${done?'✓':travel?`${value}/${total}`:questMetric(id)}</strong></div>
      <div class="j-meter"><i style="width:${done?100:100*value/total}%"></i></div>
      <div class="j-cta">${action}${q.status==='locked'?'':pin}</div>
      <div class="j-pay">${journalIcon('chest')}${def.reward}</div>
    </div>`;
  }
  function bountyCard(){
    const b=channelState().bounty,daily=state.bountyDaily.count;
    const def=bountyDefs.find(item=>item.id===b?.id),next=bountyMilestones.find(item=>state.bountiesCompleted<item.count);
    const action=b?.status==='available'?`<button data-bounty-accept ${daily>=3?'disabled':''}>${daily>=3?'今日次数已满':'接取并传送'}</button>`
      :b?.status==='active'?'<button data-follow="bounty">追击精英</button>'
      :b?.status==='claimed'?'已完成':b?.status==='expired'?'已过期':'精英出现时会提示接取';
    return `<div class="j-current bounty" data-journal-task="bounty" tabindex="-1">
      <b id="eliteTimer">${eliteTimerText()}</b>
      <div class="j-pay">今日 ${daily}/3 · 徽章 ${state.bountiesCompleted}${next?'/'+next.count:' · 已满'} ${b?.status==='available'?escapeHtml(b.location||''):''}</div>
      <div class="j-cta">${action}</div>
      ${def?`<div class="j-pay">${journalIcon('chest')}${def.reward}</div>`:''}
    </div>`;
  }
  const chapterOneOverview=()=>`<section class="chapter-one-overview"><header><div><small>CHAPTER 01 CONTENT</small><h3>菌光深境 · 三境探索进度</h3></div><span>${chapterOneMaps.filter(map=>mapActivityState(map).completed).length}/${chapterOneMaps.length} 活动</span></header><div>${chapterOneThemes.map((theme,index)=>{const progress=chapterOneSectionProgress(index),def=chapterOneSectionDefs[index];return `<article style="--section:${theme.accent}"><b>${theme.name} · ${def.name}</b><small>${theme.style}</small><p>${theme.summary}</p><em>探索 ${progress.visited}/${progress.maps.length} · 活动 ${progress.activities}/${progress.requiredActivities}</em><strong>${def.reward}</strong><button data-section-claim="${index}" ${progress.ready&&!progress.claimed?'':'disabled'}>${progress.claimed?'奖励已领取':progress.ready?'领取小节奖励':'完成探索后领取'}</button></article>`;}).join('')}</div></section>`;
  const hunterPanel=()=>chapterDefs.map((chapter,chapterIndex)=>{if(!chapterVisible(chapterIndex))return '';const mapsInChapter=chapterMaps(chapterIndex),requirements=bossRequirements(chapterIndex),cleared=state.bossCleared.includes(chapter.id),mapsHtml=chapter.subs.map((sub,subIndex)=>{const subMaps=mapsInChapter.filter(map=>map.sub===subIndex),theme=chapterIndex===0?chapterOneThemes[subIndex]:null;return `<section class="hunter-sub" style="${theme?`--section:${theme.accent}`:''}"><h4>${sub} · ${subMaps.length} 张地图${theme?`<small>${theme.style} · ${theme.summary}</small>`:''}</h4><div class="hunter-maps">${subMaps.map(map=>{const unlocked=state.unlockedFieldMaps.includes(map.id),visited=state.visitedFieldMaps.includes(map.id),active=state.fieldMapId===map.id,activity=map.activity?mapActivityState(map):null;return `<button data-field-map="${map.id}" class="${active?'active':''} ${visited?'visited':''}" ${unlocked?'':'disabled'}><b>${unlocked?map.name:'未解锁区域'}</b><span>${map.orientation==='vertical'?'纵向':'横向'} · ${map.layers}层 · Lv.${map.minLevel}-${map.maxLevel}</span><em>${unlocked?`${map.primary.name}为主 · ${map.secondary.name}${map.design?` · ${map.design}`:''}`:'完成前置地图后开放'}</em>${activity?`<strong class="map-activity ${activity.completed?'done':''}">${activity.completed?'✓ ':''}${activityTypeNames[map.activity.type]} · ${map.activity.name} · ${activity.progress}/${map.activity.goal}</strong>`:''}</button>`;}).join('')}</div></section>`;}).join('');return `<article class="hunter-chapter" style="--chapter:${chapter.accent}"><header><div><small>${chapter.style}</small><h3>${chapter.name}</h3></div><span>${chapterVisited(chapterIndex)}/${mapsInChapter.length} 已探索</span></header>${mapsHtml}<section class="boss-contract ${requirements.ready?'ready':''} ${cleared?'cleared':''}"><div><small>独立猎魔场 · 普通地图不会刷新 Boss</small><h3>挑战 ${chapter.boss}</h3><p>${cleared?'已讨伐':`前章 ${requirements.previous?'✓':'✕'} · 主线 ${requirements.main?'✓':'✕'} · 推进地图 ${requirements.visited}/${requirements.mapsNeeded}`}</p></div><button data-boss-challenge="${chapterIndex}" ${requirements.ready?'':'disabled'}>${cleared?'已完成':'进入挑战'}</button></section></article>`;}).join('');
  const facilities={
    supply:['补给站','每级为每张新地图备 1 瓶生命药剂。','merchant'],
    warehouse:['共享仓库','每级让每 10 次普通击杀额外入库 1 暗铁。','warehouse'],
    lab:['晶核研究所','每级重铸少用 2 孢子。一级开放专武，二级开放定向重铸并增加一次选卡刷新。','guide'],
    forge:['锻造工坊','每级重铸少用 2 暗铁。','smith'],
    stone:['地脉勘测仪','每级扩大暗墙感知 80，密室金币增加 10%。','stone'],
    hunter:['猎魔营帐','每级开放一档回响试炼，挑战已击败的首领。','hunter']
  };
  const buildCosts=[[80,6,0],[220,14,1],[480,30,3]];
  const feats=[
    ['first','启程','首次进入战斗地图',()=>state.visitedFieldMaps.length>0],
    ['rift','岩壁之后','完成一次密室探索',()=>Object.values(state.exploration).some(s=>s.secret)],
    ['renew','重燃地脉','复苏一张地图',()=>Object.values(state.recovery).some(s=>s.restored)],
    ['collector','生态学者','记录 6 种生物',()=>Object.values(state.codex).filter(Boolean).length>=6],
    ['rebuild','灯火通明','六座设施全部达到一级',()=>Object.keys(facilities).every(id=>campLevel(id))],
    ['echo','余音','完成一次回响试炼',()=>Object.keys(state.records).length>0]
  ];
  function sideMission(){
    return sideQuestOrder.find(id=>['active','ready'].includes(state.quests[id].status))||
      sideQuestOrder.find(id=>state.quests[id].status==='available')||sideQuestOrder.at(-1);
  }
  function missionFocus(id=currentMainQuest()||mainQuestOrder.at(-1)){
    const side=sideQuestOrder.includes(id),order=side?sideQuestOrder:mainQuestOrder;
    const main=mainQuestOrder.includes(id)?id:currentMainQuest()||mainQuestOrder.at(-1);
    const sub=side?id:sideMission(),bounty=bountyDefs.find(item=>item.id===channelState().bounty?.id);
    const cards=[['主线',main,questName(main)],['支线',sub,questName(sub)],['悬赏','bounty',bounty?.name||'精英悬赏']];
    return `<div class="j-stages">${order.map(key=>`<button data-stage="${key}" class="${state.quests[key].status}" aria-pressed="${key===(side?id:main)}" title="${questDefs[key].name}">${questName(key)}</button>`).join('')}</div>
      <div class="j-types">${cards.map(([label,key,name])=>`<button data-mission="${key}" aria-pressed="${id===key}">${label}<i data-quest-icon="${key}"></i><b>${name}</b></button>`).join('')}</div>
      ${id==='bounty'?bountyCard():questCard(id)}`;
  }
  function selectMission(id){
    $('.j-missions').innerHTML=missionFocus(id);
    $('#panelBody').scrollTop=0;
  }
  function missionsPage(map,percent){
    const i=combatChapter(),cleared=state.bossCleared.includes(chapterDefs[i].id);
    return `${cleared?infinityPanel(i):''}
      <section class="j-missions">${missionFocus()}</section>
      ${cleared?'':infinityPanel(i)}
      ${routePage(map,percent)}
      <details class="j-rules"><summary>${journalIcon('records')} 菌光深境 · 分区奖励</summary>${chapterOneOverview()}</details>`;
  }
  let journeyTab='missions';
  const routeTabs={missions:'任务',camp:'营地',records:'成就与试炼',report:'挂机战报'};
  const journalPaths={
    route:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17',
    missions:'M5 5a3 3 0 0 1 3-3h12l-2 4v13a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-2h10v2a3 3 0 0 0 3 3M5 5v12m4-10h6m-6 5h4',
    camp:'M2 20 14 3M10 3l12 17H2m6 0 4-7 4 7',
    battle:'M5 19 21 3l-1 6L9 19m-6-4 6 6m-6 0 3-3m9-3 6 6m-6 0 6-6M8 11 4 8 3 3l8 7',
    records:'M6 3h12v5c0 9-12 9-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-5 1h10',
    report:'M3 3v18h18M7 17v-5m5 5V7m5 10V4',
    stone:'M3 16 8 3l5 5 4-3 4 12-9 5Zm5-13 4 19m1-14-1 14m5-17-5 17',
    event:'M5 22V4m0 1q4-5 9-1t7 0v10q-3 3-7 0t-9 1',
    secret:'M2 21 4 9l5-6h7l5 7 1 11Zm6 0v-9l4-4 4 4v9',
    elite:'M3 5l5 6 4-8 4 8 5-6-2 12H5Zm3 16h12',
    chest:'M2 10V8q0-4 4-4h12q4 0 4 4v12H2Zm0 0h8m4 0h8m-12-1h4v5h-4ZM6 5v4m12-4v4',
    guard:'M3 5l9-3 9 3v6q0 7-9 11-9-4-9-11Zm9 2v10m-4-6h8'
  };
  const journalIcon=id=>`<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${journalPaths[id]}"/></svg>`;
  function journeyPanel(){
    const map=activeFieldMap(),percent=recoveryPercent(map);
    const content={missions:missionsPage,camp:buildingPage,records:recordsPage,report:reportPage};
    return {k:'DAYLESS  /  QUESTS',t:'任务',h:`<nav class="journal-tabs" aria-label="任务、营地与战报">${Object.entries(routeTabs).map(([id,name])=>`<button data-journal="${id}" aria-pressed="${id===journeyTab}">${journalIcon(id)}${name}</button>`).join('')}</nav><div class="journal">${content[journeyTab](map,percent)}</div>`};
  }
  function infinityPanel(i){
    const def=chapterDefs[i],q=state.endlessQuests[def.id],cleared=state.bossCleared.includes(def.id);
    const g=chapterGuide(i),ready=chapterEndlessReady(i);
    let hint='逐关推进，击败'+def.boss+'后接取无限任务';
    if(ready)hint='在章节地图切换普通探索与无限模式';
    else if(g.obj){
      if(g.obj.type==='patrol')hint=def.subs.map((name,j)=>name+' '+(q?.counts[j]||0)+'/'+g.obj.goal).join('　');
      else hint=g.obj.type==='hunt'?'指定地点 · '+g.obj.map.name:'仅统计本步新获得的材料，不消耗库存';
    }
    return `<section class="j-endless infinity-chain">
      <div class="j-row"><h4>∞ ${def.name.split(' · ')[1]} · ${ready?'无限模式':'无限任务'}</h4>
        <button class="primary" data-infinity-guide="${i}" ${!cleared&&!g.map?'disabled':''}>${g.action} ›</button></div>
      ${cleared&&!ready?`<ol>${infinityLines[i].map(([title],j)=>`<li class="${j<(q?.step||0)?'done':j===(q?.step||0)?'now':''}">${j<(q?.step||0)?'✓':j+1} ${title}</li>`).join('')}</ol>`:''}
      <div class="j-tip"><strong>${g.text}${cleared&&!q?'':' · '+g.progress}</strong><br>${hint}</div>
    </section>`;
  }
  function fieldGoals(map){
    const record=state.exploration[map.id],steps=[...recoverySteps(map),record?.bonus,record?.guardWins>0];
    if(map.activity)steps[0]=mapActivityState(map).completed;
    const ready=steps.every(Boolean);
    if(!state.unlockedFieldMaps.includes(map.id))return '<section><h4>精英悬赏 · 临时通行</h4><p>仅限讨伐精英，结束后自动返回。地图进度不变。</p></section>';
    const task=map.activity,first=task?`${mapActivityState(map).progress}/${task.goal}`:fieldKillProgress(map);
    const goals=[
      ['battle',task?activityTypeNames[task.type]:'清怪',task?`${task.name} · ${task.type==='skill'?'施放技能':task.type==='collect'?'拾取战利品':'击败怪物'} ${first}`:`累计击败怪物 ${first}`],
      ['event','遭遇','手动探索光点，完成一次遭遇'],
      ['secret','密室','寻找透光岩缝，进入密室'],
      ['elite','精英','击败本图精英、密室守藏者或本章首领'],
      ['chest','宝匣','地脉复苏 100% 后，返回密室领取宝匣'],
      ['guard','守护','领取宝匣后，原地互动守护晶簇 3 波']
    ];
    const next=ready?-1:steps.findIndex(s=>!s);
    return `<section class="j-endless"><h4>${map.name} · 探索进度</h4>
      <div class="j-goals">${goals.map(([icon,label,tip],i)=>`<button class="${steps[i]?'done':''}" data-goal="${tip}" aria-pressed="${i===next}" aria-label="${label} · ${steps[i]?'已完成':'未完成'}">
        ${journalIcon(icon)}<b>${label}</b>${!i?`<small>${first}</small>`:''}</button>`).join('')}</div>
      <div class="j-tip" aria-live="polite">${ready?'本图探索已完成':goals[next][2]}</div>
    </section>`;
  }
  function routePage(map,percent){
    const camp=state.zone==='camp',boss=state.zone==='boss',next=adjacentFieldMap(map,1);
    const steps=recoverySteps(map),req=bossRequirements(map.chapter);
    const canTravel=m=>m&&state.unlockedFieldMaps.includes(m.id);
    const travel=(m,label)=>`<button data-field-map="${m.id}">${label} · ${m.name.split(' · ').pop()}</button>`;
    return `<div class="j-actions">
      ${camp&&state.continuation?'<button class="primary" data-resume-run>继续出征 · '+(state.continuation.zone==='boss'?'首领战':state.continuation.endless?chapterDefs[state.continuation.chapter].name+' · 无限':fieldMapById(state.continuation.map).name)+'</button>':''}
      ${!camp&&!boss&&!inEndless()&&canTravel(next)?travel(next,'下一站'):''}
      ${req.ready&&!boss?`<button class="primary" data-boss-challenge="${map.chapter}">挑战首领</button>`:''}
      <button data-panel-jump="campTravel">${journalIcon('route')}${camp?'选择地图':'章节地图'}</button>
      ${!camp?'<button data-home>返回前哨</button>':''}
      ${!camp&&!boss&&!temporaryHunt()&&!inEndless()&&!enemies.some(e=>regularMob(e)&&!e.dead)?travel(map,'重新清怪'):''}
      </div>
      ${camp&&state.continuation?'<p>新出征会结束上次冒险</p>':''}
      ${!boss&&!camp&&explorationHint()?`<div class="j-tip">${state.auto?'关闭挂机寻找光点':explorationHint()}</div>`:''}
      ${boss||inEndless()?'':temporaryHunt()?fieldGoals(map):`${fieldGoals(map)}
      <details class="j-rules"><summary>地脉复苏 <strong>${percent}%</strong><span class="j-meter"><i style="width:${percent}%"></i></span>路线提示</summary>
        <div class="j-checks">${recoveryGoals.map((title,i)=>`<span class="${steps[i]?'lit':''}">${steps[i]?'✓':'◇'} ${title}</span>`).join('')}</div>
        <p>下一站 · ${map.activity?'完成活动、':''}解决遭遇、探索密室、累计击败 ${FIELD_KILL_GOAL} 只怪或挂机推进清图，任选一项。</p>
        <p>复苏 · 每项 +25%。满进度可开启宝匣，本图战斗经验永久 +10%。</p>
        <p>25% 菌菇萌发 → 50% 晶簇发光 → 75% 溪流与晶核 → 100% 密室宝匣</p>
      </details>`}
      ${!temporaryHunt()&&!state.visitedFieldMaps.length?`<p>${handheld?'摇杆移动 · 长按攻击 · 轻点闪避':'WASD 移动 · 长按 '+keyName(state.keyBindings.attack)+' 攻击 · '+keyName(state.keyBindings.dodge)+' 闪避'} · 技能自动释放 · 首图第 5 次普通击杀掉落稀有武器</p>`:''}`;
  }
  function buildingPage(){
    return `<div class="j-row"><b>${state.zone==='camp'?'前哨建设':'返回前哨后可建设'}</b><span>${state.gold} 金币　${state.iron} 暗铁　${state.core} 晶核</span></div>
      <div class="j-grid buildings">${Object.entries(facilities).map(([id,[name,desc]])=>{
        const level=campLevel(id),cost=buildCosts[level];
        return `<section><h4>${name}<strong>${'◆'.repeat(level)}${'◇'.repeat(3-level)}</strong></h4><p>${desc}</p>
        ${cost?`<button data-build="${id}" ${state.zone==='camp'&&canBuild(cost)?'':'disabled'}>${level?'升级':'修建'} · ${cost[0]} 金 ${cost[1]} 铁${cost[2]?' '+cost[2]+' 核':''}</button>`:'<span class="lit">已建成 · 三级</span>'}</section>`;
      }).join('')}</div><div class="j-actions"><button data-panel-jump="inventory">装备与重铸</button><button data-journal="records">回响试炼</button>${state.zone==='camp'?'<button data-panel-jump="warehouse">查看仓库</button>':'<button data-home>返回前哨</button>'}</div>`;
  }
  let treeView;
  function showSkill(id){
    const path=skillPath(id);
    treeView={selected:id,tier:Math.min(4,path.length+1),option:path[4]??0,pick:null};
  }
  function battlePanel(reset=true){
    if(reset)showSkill(skillPair()[0]);
    const locked=!!cardBuild(state.run);
    const model={...treeView,roleName:gearJobs[state.weapon],skills:skillTree(),order:state.weapon==='sword'?[0,2,1,3]:[0,1,2,3],
      points:skillPoints(),spent:skillSpent(),currentSpent:skillPath(treeView.selected).length,training:!!practice,
      pair:locked||practice?runSlots().map(s=>s.id):skillPair(),locked};
    return {k:'DAYLESS',t:'技能',h:window.DaylessSkills.render(model)};
  }
  function applySkillChanges(ids){
    if(practice){
      player.skillCd.fill(0);
      for(const id of ids){
        const field=$('#lab-skill-'+id),path=skillPath(id);
        if(!field)continue;
        field.value=Math.min(5,path.length+1);
        for(let tier=0;tier<3;tier++)$('#lab-branch-'+id+'-'+tier).value=path[tier]??0;
        $('#lab-evo-'+id).value=(path[4]??-1)+1;
      }
    }
    refreshLoadout();save(false);audio.sfx('choose');
  }
  function treeAction(action,value){
    const v=treeView,id=v.selected,path=skillPath(id);
    if(action==='skill')showSkill(+value);
    if(action==='branch')[v.tier,v.option]=value.split(',').map(Number);
    if(action==='go'){
      if(skillPoints()<=0||path.length>=5||v.tier!==Math.min(4,path.length+1))return;
      state.skillPaths[id]=[...path,path.length===3?0:v.option];
      showSkill(id);
      if(path.length===3)treeView.option=v.option;
      applySkillChanges([id]);
    }
    if(action==='refund'&&skillSpent())v.refund=true;
    if(action==='reset'&&v.refund){
      const all=value==='all',count=all?skillSpent():path.length;
      if(!count)return;
      const ids=all?Object.keys(state.skillPaths):[id];
      for(const key of ids)delete state.skillPaths[key];
      showSkill(id);applySkillChanges(ids);
      notify(`已返还 ${count} 技能点`);
    }
    if(action==='equip'&&!practice&&!cardBuild(state.run))v.pick=skillPair().slice();
    if(action==='cancel'){v.pick=null;v.refund=false;}
    if(action==='slot'&&v.pick){
      const k=+value;
      if(v.pick.includes(k))v.pick=v.pick.filter(n=>n!==k);
      else{if(v.pick.length===2)v.pick.pop();v.pick.push(k);}
    }
    if(action==='confirm'&&v.pick?.length===2&&!practice&&!cardBuild(state.run)){
      state.skillPair=v.pick;v.pick=null;
      refreshLoadout();save(false);audio.sfx('choose');
    }
    openInventorySubpanel('battle',battlePanel(false));
  }
  function recordsPage(){
    return `<div class="j-row"><b>探索成就　${state.achievements.length} / ${feats.length}</b><span>每项奖励 1 晶核</span></div><div class="j-grid buildings">${feats.map(([id,name,desc,done])=>{
      const taken=state.achievements.includes(id);
      return `<section><h4>${name}</h4><p>${desc}</p><button data-feat="${id}" ${taken||!done()?'disabled':''}>${taken?'已领取':done()?'领取晶核':'未达成'}</button></section>`;
    }).join('')}</div>${trialRecordHtml()}<h4>回响试炼</h4><p>猎魔营帐每级解锁一档。每档增加首领 55% 生命、20% 伤害，通关额外获得等同档位的晶核。</p>
    ${chapterDefs.some((c,i)=>chapterVisible(i)&&state.bossCleared.includes(c.id))?chapterDefs.map((c,i)=>chapterVisible(i)&&state.bossCleared.includes(c.id)?`<div class="j-actions"><b>${c.boss}</b>${[1,2,3].map(rank=>`<button data-hunt="${i}" data-rank="${rank}" ${campLevel('hunter')<rank?'disabled':''}>回响 ${rank} · ${state.records[c.id+'-'+rank]?state.records[c.id+'-'+rank]+' 秒':'未挑战'}</button>`).join('')}</div>`:'').join(''):'<button data-panel-jump="hunter">前往猎魔场，完成首领首杀</button>'}`;
  }
  function reportPage(){
    const r=autoReport||state.lastReport;
    if(!r)return '<h4>还没有挂机记录</h4><p>普通探索点挂机清怪，再点自动推进，第三次停止。无限模式留在本图刷材料、装备，点击挂机可随时停止或继续。</p>';
    const stats={击败:r.kills,装备:r.gear,稀有及以上:r.rare,自动分解:r.salvaged,暗铁:r.iron,孢子:r.spore,晶核:r.core,入库暗铁:r.stored,强化材料:r.ores||0,蘑菇盖:r.cap,毒液:r.venom,经验:r.xp,金币:r.gold,采纳卡片:r.cards||0};
    return `<div class="j-lead"><small>${autoReport?'挂机中 · 打开时统计':'上次挂机战报'}</small><h3>${Math.floor(r.seconds/60)} 分 ${Math.floor(r.seconds%60)} 秒　·　击败 ${r.kills} 只</h3><p>已计入角色与背包，装备数含自动分解。</p></div><div class="j-stats">${Object.entries(stats).map(([k,v])=>`<section>${k}<strong>${v}</strong></section>`).join('')}</div><div class="j-actions"><button data-panel-jump="inventory">检查战利品</button><button data-journal="route">继续探索</button></div>`;
  }
  const canBuild=([gold,iron,core])=>state.gold>=gold&&state.iron>=iron&&state.core>=core;
  function handleJourneyAction(b){
    if(b.dataset.infinityGuide!==undefined){
      const i=Number(b.dataset.infinityGuide);
      if($('#panel').dataset.id==='campTravel'){
        openPanel('missions');
        const guide=$('.infinity-chain');
        guide.outerHTML=infinityPanel(i);
        $('.infinity-chain').scrollIntoView({block:'nearest'});
      }else followInfinity(i);
      return true;
    }
    if(b.dataset.endless){
      const id=b.dataset.endless,map=fieldMapById(id);
      if(!state.unlockedFieldMaps.includes(id)||!endlessUnlocked(map)){notify('击败本章首领并完成无限任务后开放');return true;}
      const start=!inEndless()||combatChapter()!==map.chapter;
      collectPendingDrops();state.auto=false;syncAutoReport();
      $('#panel').close();clearControls();state.auto=start;state.autoMode='map';
      enterZone('forest',110,false,start?chapterMaps(map.chapter)[0].id:id,start);
      notify(start?'无限挂机已开启 · 全章怪物循环出现':'已结束无限模式 · 返回普通探索');
      return true;
    }
    if(b.hasAttribute('data-resume-run')){resumeRun();return true;}
    const {journal,build,feat,hunt,rank}=b.dataset;
    if(journal){journeyTab=journal;$('#panelBody').scrollTop=0;}
    else if(build){
      const level=campLevel(build),cost=buildCosts[level];
      if(state.zone!=='camp'||!cost||!canBuild(cost))return true;
      state.gold-=cost[0];state.iron-=cost[1];state.core-=cost[2];state.campLevels[build]=level+1;
      audio.sfx('level');notify(`${facilities[build][0]} · ${level+1} 级`);
    }else if(feat){
      const item=feats.find(([id])=>id===feat);
      if(state.achievements.includes(feat)||!item[3]())return true;
      state.achievements.push(feat);state.core++;audio.sfx('level');notify('成就奖励 · 晶核 +1');
    }else if(hunt!==undefined){challengeBoss(+hunt,+rank);return true;}
    else if(b.hasAttribute('data-home')){state.auto=false;$('#panel').close();enterZone('camp',560);return true;}
    else return false;
    openPanel('journey');syncHud();save(false);return true;
  }
  const panels={
    explore:explorationPanel,
    journey:journeyPanel,
    campTravel:()=>({k:'DAYLESS · ATLAS',t:state.zone==='camp'?'出征版图':'章节地图',h:campTravelPanel()}),
    warehouse:()=>({k:'所有角色共用 · 每次存取一件',t:'共享仓库',h:warehousePanel()}),
    hunter:()=>({k:'DEMON HUNTER',t:'猎魔委托与区域图鉴',h:`<div class="hunter-intro"><img src="assets/npc-hunter-ink-v4.fine.webp" alt="猎魔人维克"><div><small>猎魔人 · 维克</small><h3>Boss 只存在于独立猎魔场</h3><p>逐图推进至本章终点后挑战首领，胜利后开放下一章。首章还需接取终幕主线。</p></div></div><div class="hunter-atlas">${hunterPanel()}</div>`}),
    settings:()=>({k:'GAME OPTIONS',t:'游戏设置',h:`
      <nav class="settings-session-actions" aria-label="游戏会话">
        <button class="sound-control" data-leave="roles">返回选角</button>
        <button class="sound-control" data-leave="exit">退出游戏</button>
      </nav>
      <section class="settings-panel debug-settings" aria-label="调试与练习">
        <button class="sound-control ${mapEditor.enabled?'active':''}" data-debug-toggle title="${state.zone==='forest'?'近景资源可移动与缩放。修改后自动保存。':state.zone==='camp'?'可移动和缩放 NPC 与站立平台，修改后自动保存。':'当前场景不支持调试编辑。'}">${mapEditor.enabled?'完成编辑并应用':'开启调试模式'}</button>
        <button class="sound-control" data-practice="enter" title="测试职业、技能分支、装备和材料，离开后恢复原角色。">${practice?'练功房配置':'进入练功房'}</button>
      </section>
      ${soundSettingsPanel()}${touchLayoutPanel()}${fullscreenPanel()}${handheld?'':keyBindingPanel()}
      <section class="settings-panel"><div><small>DAMAGE DISPLAY</small><h3>伤害数字模式</h3><p>逐条显示每次伤害，或在短时间内累计为一个总伤害数字。</p></div><div class="settings-options"><button class="sound-control ${state.damageMode==='stack'?'active':''}" data-damage-mode="stack">逐条堆叠</button><button class="sound-control ${state.damageMode==='cumulative'?'active':''}" data-damage-mode="cumulative">累计爆发</button></div></section>
      ${presentationSettingsPanel()}`}),
    inventory:()=>({k:'CHARACTER & PACK',t:'角色与背包',h:inventoryPanel()}),
    titleSelector:()=>({k:'PLAYER PROFILE',t:'称号列表',h:titleSelectorPanel()}),
    badgeSelector:()=>({k:'PLAYER BADGES',t:'选择徽章',h:badgeSelectorPanel()}),
    growth:()=>({k:'CHARACTER PROFILE',t:'职业成长',h:characterDetailsPanel('growth')}),
    characterDetails:()=>({k:'CHARACTER PROFILE',t:'角色详细属性',h:characterDetailsPanel()}),
    shop:()=>({k:'CAMP SUPPLY',t:'营地商店',h:`<div class="visual-hero">${visualIcon('●','#d7a83c')}<div class="visual-copy"><h3>补给官 · 诺拉</h3><p>金币 ${state.gold}。购买的装备会直接进入背包，可在角色页比较属性。</p></div></div><div class="shop-grid">${[['potion','✚','生命药剂','拾取后可在后续区域使用',25],['weapon','⚔','随机武器箱','获得当前等级的精良武器',120],['armor','⬟','菌纤防具箱','获得当前等级的精良防具',100],['charm','✦','孢光护符箱','获得当前等级的精良护符',90],['iron','⛏','锻造暗铁 ×5','用于装备升品与词条重铸',50]].map(([id,icon,name,desc,cost])=>`<article class="shop-card">${visualIcon(icon,id==='weapon'?'#6dafff':id==='armor'?'#6ed696':'#c99b47')}<div><h3>${name}</h3><p>${desc}</p></div><button data-buy="${id}" data-cost="${cost}" ${state.gold<cost?'disabled':''}>购买 · ${cost} G</button></article>`).join('')}</div>`}),
    forge:()=>({k:'CAMP WORKSHOP',t:'锻造工坊',h:`<div class="forge-nav smith-home"><div><b>锻造师 · 布隆</b><small>初级 +1–6　中级 +7–12　高级 +13–18</small></div><button class="primary" data-ore>材料合成 ›</button></div>${relicRecipe()}<div class="forge-equipment">${gearSlotOrder.map(slot=>forgeEquipmentCard(slot,state.equipment[slot])).join('')}</div><div class="recipe-grid"><div class="visual-card"><div class="visual-card-head">${visualIcon('🔥','#d85b3d')}<div><h3>火元素重铸</h3><p>为当前职业武器注入火元素</p></div></div><div class="cost-row"><span class="cost-chip">⛏ ${state.iron}/8</span><span class="cost-chip">◉ ${state.spore}/4</span></div><button data-do="forge" ${state.iron<8||state.spore<4?'disabled':''}>开始重铸</button></div><div class="visual-card"><div class="visual-card-head">${visualIcon('◆','#3da7a4')}<div><h3>晶核加工</h3><p>4 个孢子加工为 1 个晶核</p></div></div><div class="cost-row"><span class="cost-chip">◉ ${state.spore}/4</span></div><button data-do="process" ${state.spore<4?'disabled':''}>加工材料</button></div></div>`}),
    talents:()=>({k:'WEAPON MASTERY',t:'基本天赋',h:talentTreeHtml()}),
    battle:battlePanel,
    codex:()=>({k:'RESTORATION ARCHIVE',t:'收藏图鉴',h:`${codexTabsHtml()}${codexTab==='equipment'?equipmentCodexHtml():monsterCodexHtml()}`})
  };
  function practiceField(id,label,value,min=0,max=999999999){
    return `<label>${label}<input type="number" id="lab-${id}" min="${min}" max="${max}" value="${value}" step="1"></label>`;
  }
  function practiceSelect(id,label,items,value){
    return `<label>${label}<select id="lab-${id}">${items.map(([key,name])=>`<option value="${key}" ${String(key)===String(value)?'selected':''}>${escapeHtml(String(name))}</option>`).join('')}</select></label>`;
  }
  function practiceValue(id,fallback=0,min=0,max=999999999){
    const el=$('#lab-'+id),value=el?.value.trim();
    return value===''||value===undefined?fallback:clamp(Math.round(Number(value)||0),min,max);
  }
  function practicePanel(){
    const number=practiceField,select=practiceSelect,jobs=Object.entries(gearJobs),toggle=(id,label)=>`<label class="practice-check"><input id="lab-${id}" type="checkbox" ${practice[id]?'checked':''}>${label}</label>`;
    const skills=skillTree().map((skill,i)=>{
      const slot=i<4?runSkill(i):null,path=skillPath(i),level=slot?.level||Math.min(5,path.length+1);
      return `<div class="practice-skill"><b>${skill.name}</b>${select('skill-'+i,'等级',[1,2,3,4,5].map(n=>[n,'Lv.'+n]),level)}${[0,1,2].map(tier=>select('branch-'+i+'-'+tier,'Lv.'+(tier+2),skill.levels[tier+1].map((node,j)=>[j,node.name]),slot?.branches?.[tier]??path[tier]??0)).join('')}${select('evo-'+i,'进化',[[0,'无进化'],...skill.levels[4].map((node,j)=>[j+1,node.name])],slot?.evo??((path[4]??-1)+1))}</div>`;
    }).join('');
    const ores=Object.entries(forge.materials).flatMap(([key,ore])=>forge.grades.map((grade,i)=>['ore:'+key+':'+i,grade+ore.name+' · Lv.'+ore.set.level]));
    return {k:'TRAINING ROOM',t:'练功房 · 配置与验证',h:`<div class="practice-panel">
      <p class="practice-note">独立测试状态 · 离开后恢复原角色。配置窗口打开时暂停战斗，背包、锻造与技能页面均可正常测试。</p>
      <section><h3>角色与战斗</h3><div class="practice-fields">
      ${select('job','测试职业',jobs,state.weapon)}${number('level','角色等级',state.level,1,MAX_LEVEL)}${number('hp','生命上限',state.maxHp,1)}${number('mp','魔力上限',state.maxMp,1)}
      ${number('attack','基础攻击',state.attack,1)}${number('defense','基础防御',state.defense)}${number('crit','暴击率 %',practice.crit??Math.round(criticalChance()*100),0,100)}${number('critDamage','暴击伤害 %',practice.critDamage??Math.round(criticalMultiplier()*100),100,5000)}
      </div><div class="practice-options">${toggle('life','生命不减')}${toggle('mana','无限魔力')}${toggle('cooldown','无冷却')}${toggle('immortal','目标不死亡')}${toggle('moving','目标主动攻击')}${toggle('ultimate','终极技能进阶')}</div>
      <button class="primary" data-practice="player">应用角色与战斗设置</button><button data-practice="talents">基本天赋</button><button data-practice="battle">技能树</button></section>
      <section><h3>技能与升级分支</h3><p>每个技能单独配置。练功房可同时测试四个主动技能，两个被动与终极技能。</p>${skills}<button class="primary" data-practice="skills">应用技能配置</button></section>
      <section><h3>增益与异常状态</h3><div class="practice-fields">${select('buff','状态效果',Object.keys(player.buffs).map(key=>[key,({swift:'移速提升',talentGuard:'天赋防御',attack:'攻击提升',defense:'防御提升',xp:'经验提升',swordFury:'战意沸腾',staffGrace:'星泉祝福',bowFocus:'精准',bowHaste:'迅捷',eliteBlessing:'精英祝福',weakness:'虚弱',lost:'迷失',slow:'减速',armorBreak:'破甲'})[key]||key]),'attack')}${number('duration','持续秒数',15,1,600)}${number('combo','连击数',50,0,1000)}</div><button data-practice="buff">施加状态</button><button data-practice="buffClear">清除全部状态</button><button data-practice="combo">模拟连击触发</button></section>
      <section><h3>测试目标</h3><div class="practice-fields">${select('enemy','类型',[['mush','地面小怪'],['moth','飞行小怪'],['elite','精英'],['boss','章节首领']],practice.enemy)}${select('chapter','怪物章节',chapterDefs.map((c,i)=>[i,c.name]),practice.chapter)}
      ${number('count','数量',practice.count,1,20)}${number('enemyLevel','目标等级',practice.enemyLevel,1,MAX_LEVEL)}${number('enemyHp','单体生命',practice.enemyHp,1)}${number('enemyAttack','目标攻击',practice.enemyAttack)}${number('poise','精英 / 首领硬直',practice.poise,1,999999)}${number('distance','目标距离',practice.distance,60,600)}</div>
      <button class="primary" data-practice="targets">生成 / 重置目标</button><button data-practice="clear">清除目标与特效</button></section>
      <section><h3>自定义装备与套装</h3><div class="practice-fields">${select('set','套装外观',equipmentSets.map(s=>[s.id,s.name]),setForLevel(state.level).id)}${select('slot','部位',gearSlotOrder.map(id=>[id,gearSlots[id].name]),'weapon')}${select('quality','品质',gearQualityOrder.map(id=>[id,gearQualities[id].name]),'legendary')}
      ${number('gearLevel','装备等级',state.level,1,MAX_LEVEL)}${number('enhance','强化等级',0,0,18)}${select('trait','装备词条',[['','无词条'],...Object.entries(gearTraits).map(([id,v])=>[id,v[0]])],'')}
      ${number('gearAttack','装备攻击（留空自动）','')}${number('gearDefense','装备防御（留空自动）','')}${number('affixAttack','附加攻击（留空自动）','')}${number('affixDefense','附加防御（留空自动）','')}
      </div><button class="primary" data-practice="equip">生成并穿戴</button><button data-practice="set">生成并穿戴六件套</button><button data-practice="bag">生成到背包</button><button data-practice="drop">生成地面掉落</button><button data-practice="unequip">卸下全部装备</button></section>
      <section><h3>材料、道具与金币</h3><div class="practice-fields">${select('material','选择资源',[['gold','金币'],['iron','暗铁'],['spore','腐化孢子'],['core','异星晶核'],['inventory:potion','生命药剂'],['inventory:mushroomCap','蘑菇盖'],['inventory:venom','毒液'],...ores],'iron')}${number('amount','设为数量',10000)}</div>
      <button class="primary" data-practice="material">设置所选资源数量</button><button data-practice="stock">全部材料与金币补满</button><button data-practice="inventory">打开背包</button><button data-practice="forge">打开锻造</button></section>
      <div class="practice-footer"><button class="primary" data-practice="resume">开始验证 / 关闭配置</button><button data-practice="exit">退出练功房</button></div></div>${subpanelShell}`};
  }
  function enterPractice(){
    if(practice){openPanel('practice');return;}
    if(mapEditor.enabled)setMapEditor(false);
    clearControls();collectPendingDrops();save(false);
    practice={saved:structuredClone(state),buffs:{...player.buffs},x:player.x,lane:player.laneOffset,dir:player.dir,bossMap:{...maps.boss},
      life:true,mana:true,cooldown:true,immortal:true,moving:false,ultimate:false,enemy:'mush',chapter:0,count:1,enemyLevel:1,enemyHp:100000,enemyAttack:10,poise:150,distance:220,damage:0,travel:true};
    state=structuredClone(state);state.auto=false;state.tutorial=null;state.trackedTasks={};state.tasksCollapsed=true;player.buffs=Object.fromEntries(Object.keys(player.buffs).map(id=>[id,0]));
    state.channels=fresh().channels;state.level=Math.max(35,state.level);state.jobs[state.weapon]=true;state.jobUpgrades[state.weapon]=practice.ultimate;state.talentPoints=MAX_TALENT_POINTS-talentSpent();
    enterZone('boss',220,false);practice.travel=false;state.run.slots=explorationSkills();
    Object.assign(maps.boss,{name:'练功房',minLevel:1,maxLevel:MAX_LEVEL});explorationSites=[];enemies=[];combatBanner=null;gearOffers.length=0;$('#quickEquip').classList.add('hidden');offer.hidden=true;
    $('.game-wrap').classList.add('practice-mode');$('#practiceControls').hidden=false;
    if(handheld)applyTouchLayout(gameWrap.getBoundingClientRect());
    resetPracticeTargets();syncPracticeBar();openPanel('practice');$('#panelBody').scrollTop=0;
  }
  function leavePractice(){
    if(!practice)return;
    const session=practice,saved=structuredClone(session.saved);clearControls();$('#panel').close();
    practice.travel=true;state=structuredClone(saved);maps.boss=session.bossMap;
    enterZone(saved.zone,session.x,false,saved.fieldMapId,saved.run?.endless);
    state=saved;player.laneOffset=session.lane;player.dir=session.dir;player.y=actorFloorY(basePlatformAt(state.zone,player.x),player.laneOffset)-player.h;
    practice=null;pendingAttacks.length=0;gearOffers.length=0;$('#quickEquip').classList.add('hidden');resetTalentCombat();player.buffs=session.buffs;$('#practiceControls').hidden=true;$('.game-wrap').classList.remove('practice-mode');
    if(handheld)applyTouchLayout(gameWrap.getBoundingClientRect());
    camera=targetCameraX();syncHud();save(false);notify('已退出练功房 · 原角色数据已恢复');
  }
  function resetPracticeTargets(){
    attacks=[];pendingAttacks.length=0;effects=[];particles=[];damageNumbers=[];drops=[];respawns=[];starfallUltimate=null;practice.damage=0;
    resetTalentCombat();player.skillCd.fill(0);player.attackCd=player.dashCd=0;
    state.activeBossChapter=practice.chapter;const home=chapterMaps(practice.chapter)[0],center=zoneWidth/2,columns=Math.min(5,practice.count),rows=Math.ceil(practice.count/columns);
    const ground=actorFloorY(basePlatformAt(state.zone,center),0);
    clearControls();player.x=clamp(center-practice.distance-player.w/2,60,center-player.w-30);player.y=ground-player.h;player.laneOffset=0;player.dir=1;player.vx=player.vy=player.dash=0;player.onGround=true;
    camera=targetCameraX();cameraY=0;enemies=[];
    for(let i=0;i<practice.count;i++){
      const e=makeEnemy(center,practice.enemy,0,home),row=Math.floor(i/columns),rowCount=Math.min(columns,practice.count-row*columns),x=center+(i%columns-(rowCount-1)/2)*92-e.w/2,laneOffset=(row-(rows-1)/2)*16;
      if(e.type!=='boss'){
        const profiles=chapterMaps(practice.chapter).flatMap(m=>[m.primary,m.secondary]).filter(p=>p.behavior===(e.type==='moth'?'moth':'mush'));
        applyMonsterProfile(e,profiles[i%profiles.length]||home.primary);
      }
      Object.assign(e,{x,homeX:x,level:practice.enemyLevel,hp:practice.enemyHp,maxHp:practice.enemyHp,damage:practice.enemyAttack,laneOffset,floorY:ground+laneOffset,maxPoise:['elite','boss'].includes(e.type)?practice.poise:0});
      e.poise=e.maxPoise;e.y=e.floorY-(e.type==='moth'?92:e.h);e.displayName=e.type==='boss'?chapterDefs[practice.chapter].boss+' · 测试':(e.displayName||'测试目标');enemies.push(e);
    }
    player.autoTarget=enemies[0]||null;if(practice.enemy==='boss')bossAnimationArt();syncHud();
  }
  function syncPracticeBar(){
    if(!practice)return;
    $('#practiceSkills').innerHTML=skillNames().map((name,i)=>`<button data-practice="cast-${i}"><small>${i+1} · </small>${name}</button>`).join('')+`<button data-practice="passive">${state.weapon==='bow'?'精准':'职业被动'}</button><button data-practice="dodge">${state.weapon==='bow'?'迅捷<small> · </small>闪避':'完美闪避'}</button>`;
    $('#miniMapZone').textContent='练功房';$('#practiceDamage').textContent='累计伤害 '+Math.round(practice.damage).toLocaleString();
  }
  function practiceGear(slot){
    const level=practiceValue('gearLevel',state.level,1,MAX_LEVEL),set=equipmentSets.find(s=>s.id===$('#lab-set').value),g=createGear(slot,$('#lab-quality').value,state.weapon,level);
    Object.assign(g,{setId:set.id,levelReq:level,name:set.name+(slot==='weapon'?weaponGearNames[state.weapon]:gearSlots[slot].name),relic:false,enhance:practiceValue('enhance',0,0,18),trait:$('#lab-trait').value||null});
    for(const [key,id] of [['attack','gearAttack'],['defense','gearDefense'],['affixAttack','affixAttack'],['affixDefense','affixDefense']])g[key]=practiceValue(id,g[key]);
    return g;
  }
  function practiceAction(action){
    if(action==='enter'){enterPractice();return;}
    if(!practice)return;
    if(action==='exit'){leavePractice();return;}
    if(action==='config'){openPanel('practice');$('#panelBody').scrollTop=0;return;}
    if(action==='talents'||action==='battle'){openInventorySubpanel(action);return;}
    if(action==='inventory'||action==='forge'){openPanel(action);return;}
    if(action==='resume'){$('#panel').close();return;}
    if(action==='clear'){enemies=[];attacks=[];pendingAttacks.length=0;effects=[];particles=[];drops=[];starfallUltimate=null;syncHud();return;}
    if(action==='reset'){resetPracticeTargets();return;}
    if(action==='ready'){state.hp=state.maxHp;state.mp=state.maxMp;player.skillCd.fill(0);player.dashCd=player.attackCd=0;notify('生命、魔力和冷却已重置');return;}
    if(action==='buff'){player.buffs[$('#lab-buff').value]=practiceValue('duration',15,1,600);renderBuffs();notify('测试状态已施加');return;}
    if(action==='buffClear'){for(const key of Object.keys(player.buffs))player.buffs[key]=0;renderBuffs();notify('全部测试状态已清除');return;}
    if(action==='combo'){
      const target=enemies.find(e=>!e.dead);if(!target){notify('请先生成测试目标');return;}
      const count=practiceValue('combo',50,0,1000);comboCount=comboPeak=comboTimer=0;
      for(let n=0;n<count;n++)countHit(target);
      $('#panel').close();return;
    }
    if(action.startsWith('cast-')||action==='passive'||action==='dodge'){
      $('#panel').close();const id=Number(action.split('-')[1]);player.autoTarget=enemies.find(e=>!e.dead)||null;
      if(action==='passive')triggerClassPassive();else if(action==='dodge'){if(player.autoTarget)perfectDodge(player.autoTarget);else notify('请先生成测试目标');}
      else if(id===4){if(player.autoTarget)triggerFinisher(player.autoTarget);else notify('请先生成测试目标');}
      else useSkill(id);
      return;
    }
    if(action==='player'){
      const job=$('#lab-job').value,changed=job!==state.weapon;state.weapon=job;state.jobs[job]=true;state.level=practiceValue('level',35,1,MAX_LEVEL);
      for(const [key,id] of [['maxHp','hp'],['maxMp','mp'],['attack','attack'],['defense','defense']])state[key]=practiceValue(id,state[key],key==='defense'?0:1);
      state.hp=state.maxHp;state.mp=state.maxMp;
      // Unedited fields follow the current class, talents and buffs. Clearing restores this behaviour.
      for(const key of ['crit','critDamage']){
        const field=$('#lab-'+key);
        if(!field.value.trim())delete practice[key];
        else if(field.value!==field.defaultValue)practice[key]=key==='crit'?practiceValue(key,12,0,100):practiceValue(key,175,100,5000);
      }
      for(const flag of ['life','mana','cooldown','immortal','moving','ultimate'])practice[flag]=$('#lab-'+flag).checked;
      state.jobUpgrades[job]=practice.ultimate;
      if(changed){state.equipment=Object.fromEntries(gearSlotOrder.map(id=>[id,null]));state.skillPaths={};state.run.slots=explorationSkills();selectedTalentNode='';state.talentPoints=MAX_TALENT_POINTS-talentSpent();}
      resetPracticeTargets();syncPracticeBar();openPanel('practice');notify('测试角色设置已应用');return;
    }
    if(action==='skills'){
      for(let i=0;i<7;i++){
        const level=practiceValue('skill-'+i,1,1,5),branches=[0,1,2].map(t=>practiceValue('branch-'+i+'-'+t,0,0,2)),evo=level===5?practiceValue('evo-'+i,0,0,2):0;
        state.skillPaths[i]=branches.slice(0,Math.min(3,level-1));if(level===5){state.skillPaths[i].push(0);if(evo)state.skillPaths[i].push(evo-1);}
      }
      player.skillCd.fill(0);refreshLoadout();notify('七项技能与分支配置已应用');return;
    }
    if(action==='targets'){
      practice.enemy=$('#lab-enemy').value;
      for(const [key,min,max] of [['chapter',0,4],['count',1,20],['enemyLevel',1,MAX_LEVEL],['enemyHp',1,999999999],['enemyAttack',0,999999999],['poise',1,999999],['distance',60,600]])practice[key]=practiceValue(key,practice[key],min,max);
      resetPracticeTargets();$('#panel').close();return;
    }
    if(['equip','set','bag','drop'].includes(action)){
      const slots=action==='set'?gearSlotOrder:[$('#lab-slot').value];
      for(const slot of slots){
        const g=practiceGear(slot);
        if(action==='bag')state.gear.push(g);
        else if(action==='drop')drops.push({kind:'gear',gear:g,x:player.x+player.w/2+player.dir*85,y:player.y+20,vx:0,vy:-100,floorY:player.y+player.h-8,collectAt:2,life:0,spin:0,color:gearQualities[g.quality].color});
        else{if(state.equipment[slot])state.gear.push(state.equipment[slot]);state.equipment[slot]=g;}
      }
      syncHud();notify(action==='drop'?'已生成装备掉落':'测试装备已生成');return;
    }
    if(action==='unequip'){for(const slot of gearSlotOrder){if(state.equipment[slot])state.gear.push(state.equipment[slot]);state.equipment[slot]=null;}syncHud();notify('测试装备已全部卸下');return;}
    if(action==='material'){
      const [kind,key,tier]=$('#lab-material').value.split(':'),amount=practiceValue('amount');
      if(kind==='ore'){(state.ores[key]??=[0,0,0])[Number(tier)]=amount;oreRevision++;}
      else if(kind==='inventory')state.inventory[key]=amount;else state[kind]=amount;
      syncHud();notify('资源数量已设置');return;
    }
    if(action==='stock'){
      for(const key of ['gold','iron','spore','core'])state[key]=1000000;
      for(const key of Object.keys(state.inventory))state.inventory[key]=100000;
      for(const key of Object.keys(forge.materials))state.ores[key]=[100000,100000,100000];
      oreRevision++;syncHud();notify('测试材料、金币和道具已补满');
    }
  }
  $('#practiceControls').addEventListener('click',e=>{const action=e.target.closest('[data-practice]')?.dataset.practice;if(action)practiceAction(action);});
  function openPanel(id){
    if(id==='practice'&&!practice){enterPractice();return;}
    if(id==='missions'){journeyTab='missions';id='journey';}
    if(id!=='inventory'||!$('#panel').open)salvageSelection=null;
    clearControls();const p=id==='practice'?practicePanel():panels[id]();$('#panel').dataset.id=id;$('#panelKicker').textContent=p.k;$('#panelTitle').textContent=p.t;$('#panelBody').innerHTML=p.h;if(id==='inventory')syncInventory();if(!$('#panel').open)$('#panel').show();}
  function closeNameEditorOverlay(){const overlay=$('[data-name-editor-overlay]');if(!overlay||overlay.hidden)return false;overlay.hidden=true;return true;}
  function openInventorySubpanel(id,panel=panels[id]?.()){const overlay=$('[data-inventory-subpanel-overlay]'),dialog=$('[data-inventory-subpanel-dialog]');if(!overlay||!dialog||!panel)return;closeNameEditorOverlay();overlay.dataset.subpanel=id;dialog.dataset.size={characterDetails:'stats',growth:'stats',appearance:'stats',gear:'compare',item:'compare',titleSelector:'medium',codex:'large',talents:'talent',battle:'battle'}[id]||'medium';$('[data-inventory-subpanel-kicker]').textContent=panel.k;$('[data-inventory-subpanel-title]').textContent=panel.t;$('[data-inventory-subpanel-body]').innerHTML=panel.h;$('[data-inventory-subpanel-body]').scrollTop=0;overlay.hidden=false;}
  function closeInventorySubpanel(){const overlay=$('[data-inventory-subpanel-overlay]');if(!overlay||overlay.hidden)return false;overlay.hidden=true;delete overlay.dataset.subpanel;return true;}
  const currentInventorySubpanel=()=>{const overlay=$('[data-inventory-subpanel-overlay]');return overlay&&!overlay.hidden?overlay.dataset.subpanel||'': '';};
  function closePanelStep(){if(touchDraft)return editTouchLayout('cancel');if(closeNameEditorOverlay()||closeInventorySubpanel())return;if(['talents','codex','titleSelector'].includes($('#panel').dataset.id))openPanel('inventory');else $('#panel').close();}
  function rerenderPanel(){const id=$('#panel').dataset.id;if(id)openPanel(id);}
  $$('[data-panel]').forEach(b=>b.addEventListener('click',()=>openPanel(b.dataset.panel)));
  $('#closePanel').onclick=()=>{if(!closeNameEditorOverlay()&&!closeInventorySubpanel())$('#panel').close();};
  $('#panelBody').addEventListener('input',({target})=>{
    if(!target.dataset.volume)return;
    audio.setVolume(target.dataset.volume,target.valueAsNumber);
    target.nextElementSibling.textContent=target.value+'%';
  });
  $('#panelBody').addEventListener('keydown',e=>{
    if(!e.target.dataset.piece||!['Enter',' '].includes(e.key))return;
    e.preventDefault();selectAtlasPiece(e.target);
  });
  $('#panelBody').addEventListener('click',(e)=>{
    const site=e.target.closest('[data-site],[data-piece]');
    if(site?.dataset.site||site?.dataset.piece){
      selectAtlasPiece(site.dataset.site?$(`[data-piece="${site.dataset.site}"]`):site);return;
    }
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.practice){practiceAction(b.dataset.practice);return;}
    if(b.dataset.atlasToggle){
      $('#panelBody').innerHTML=campTravelPanel(fieldMapById(b.dataset.atlasToggle),b.getAttribute('aria-pressed')!=='true');
      $('[data-atlas-toggle]').focus({preventScroll:true});
      return;
    }
    if(b.dataset.atlasChapter!==undefined){
      if(b.getAttribute('aria-pressed')==='true')return;
      const chapter=+b.dataset.atlasChapter,maps=chapterMaps(chapter),current=activeFieldMap();
      const selected=current.chapter===chapter?current:maps.findLast(m=>state.unlockedFieldMaps.includes(m.id))||maps[0];
      $('#panelBody').innerHTML=campTravelPanel(selected,inEndless()&&chapter===combatChapter());
      $(`[data-atlas-chapter="${chapter}"]`).focus({preventScroll:true});
      return;
    }
    if(b.dataset.stage||b.dataset.mission){selectMission(b.dataset.stage||b.dataset.mission);return;}
    if(b.dataset.follow){followQuest(b.dataset.follow);return;}
    if(b.dataset.goal){
      const section=b.closest('.j-endless');
      section.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
      b.setAttribute('aria-pressed','true');
      const tip=section.querySelector('.j-tip');
      tip.textContent=(b.classList.contains('done')?'✓ 已完成 · ':'')+b.dataset.goal;
      tip.scrollIntoView({block:'nearest'});
      return;
    }
    if(b.dataset.track){toggleTaskPin(b);return;}
    if(b.dataset.leave){returnToTitle(b.dataset.leave);return;}
    if(b.dataset.layout){editTouchLayout(b.dataset.layout);return;}
    if(b.dataset.explore){handleExplorationAction(b.dataset.explore);return;}
    if(workshopAction(b)||handleGearAction(b)||handleJourneyAction(b))return;
    if(b.dataset.compare!==undefined){const i=+b.dataset.compare;openInventorySubpanel('gear',gearComparison(state.gear[i],i));return;}
    if(b.dataset.worn){openInventorySubpanel('gear',gearComparison(state.equipment[b.dataset.worn]));return;}
    if(b.dataset.inspectItem){openInventorySubpanel('item',inspectItem(b.dataset.inspectItem));return;}
    if(b.dataset.inventorySubpanel){
      if($('#panel').dataset.id==='inventory')openInventorySubpanel(b.dataset.inventorySubpanel);
      else{openPanel(b.dataset.inventorySubpanel);$('#panelBody').scrollTop=0;}
      return;
    }
    if(b.hasAttribute('data-close-inventory-subpanel')){closeInventorySubpanel();return;}
    if(b.hasAttribute('data-refund-preview')){b.removeAttribute('data-refund-preview');b.setAttribute('data-talent-reset','');b.textContent=`确认返还 ${talentSpent()} 点`;return;}
    if(b.dataset.treeAction){treeAction(b.dataset.treeAction,b.dataset.value);return;}
    if(b.dataset.talentNode){selectedTalentNode=b.dataset.talentNode;openInventorySubpanel('talents');return;}
    if(b.dataset.codexTab){codexTab=b.dataset.codexTab;openInventorySubpanel('codex');return;}
    if(b.hasAttribute('data-open-name-editor')){closeInventorySubpanel();const overlay=$('[data-name-editor-overlay]');overlay.hidden=false;requestAnimationFrame(()=>$('#profileNameInput')?.focus());return;}
    if(b.hasAttribute('data-close-name-editor')){closeNameEditorOverlay();return;}
    if(b.dataset.bindAction){pendingBinding=b.dataset.bindAction;openPanel('settings');notify('请按下新的键位 · Esc 取消');return;}
    if(b.hasAttribute('data-reset-bindings')){state.keyBindings={...defaultKeyBindings};pendingBinding=null;keys={};save(false);syncHud();notify('已恢复默认键位');openPanel('settings');return;}
    if(b.dataset.bindQuick){const slot=clamp(+b.dataset.quickSlot,0,2);state.quickItems[slot]=b.dataset.bindQuick;save(false);syncHud();notify(`${quickItemData[b.dataset.bindQuick].name} 已绑定至道具格 ${slot+1}`);openPanel('inventory');return;}
    if(b.dataset.clearQuick!==undefined){const slot=clamp(+b.dataset.clearQuick,0,2),item=quickItemData[state.quickItems[slot]];state.quickItems[slot]=null;save(false);syncHud();notify(item?`已解除 ${item.name} 的快捷绑定`:`道具格 ${slot+1} 尚未绑定`);openPanel('inventory');return;}
    if(b.dataset.useItem){closeInventorySubpanel();useInventoryItem(b.dataset.useItem);return;}
    if(b.dataset.storageStack){const id=b.dataset.storageStack,store=b.dataset.storageAction==='store',pack=packStackAmount(id),stored=state.warehouse[id];if(store&&pack>0){if(id==='potion')state.inventory.potion--;else state[id]--;state.warehouse[id]++;notify(`已存入 · ${warehouseStacks[id]} ×1`);}else if(!store&&stored>0){state.warehouse[id]--;if(id==='potion')state.inventory.potion++;else state[id]++;notify(`已取回 · ${warehouseStacks[id]} ×1`);}refreshWarehouse();return;}
    if(b.dataset.storeGearIndex!==undefined){const gear=state.gear.splice(+b.dataset.storeGearIndex,1)[0];if(gear){state.warehouse.gear.push(gear);notify(`已存入仓库 · ${gearName(gear)}`);}refreshWarehouse();return;}
    if(b.dataset.withdrawGearIndex!==undefined){const gear=state.warehouse.gear.splice(+b.dataset.withdrawGearIndex,1)[0];if(gear){state.gear.push(gear);notify(`已取回背包 · ${gearName(gear)}`);}refreshWarehouse();return;}
    if(b.dataset.panelJump){openPanel(b.dataset.panelJump);return;}
    if(b.dataset.inventoryFilter){inventoryFilter=b.dataset.inventoryFilter;openPanel('inventory');return;}
    if(b.hasAttribute('data-inventory-sort')){sortGear();save(false);notify('背包已按部位、锁定与价值整理');openPanel('inventory');return;}
    if(b.dataset.sectionClaim!==undefined){claimChapterOneSection(+b.dataset.sectionClaim);syncHud();save(false);openPanel('missions');return;}
    if(b.dataset.fieldMap){selectFieldMap(b.dataset.fieldMap);return;}
    if(b.dataset.bossChallenge!==undefined){challengeBoss(+b.dataset.bossChallenge);return;}
    if(b.hasAttribute('data-sound-toggle')){
      const muted=audio.setMuted(!audio.isMuted());
      if(!muted)audio.ambient(state.zone);
      b.classList.toggle('active',!muted);b.classList.toggle('muted',muted);
      b.textContent=muted?'声音已关闭':'声音已开启';
      return;
    }
    if(b.dataset.damageMode){state.damageMode=b.dataset.damageMode;damageNumbers=[];save(false);notify(state.damageMode==='cumulative'?'伤害显示 · 累计爆发':'伤害显示 · 逐条堆叠');openPanel('settings');return;}
    if(b.dataset.effectLevel){state.effectLevel=b.dataset.effectLevel==='reduced'?'reduced':'full';if(state.effectLevel==='reduced'){particles.splice(0,Math.max(0,particles.length-42));shake=Math.min(shake,3);}save(false);notify(state.effectLevel==='reduced'?'画面表现 · 精简效果':'画面表现 · 完整效果');openPanel('settings');return;}
    if(b.hasAttribute('data-vibration-toggle')){state.vibration=!state.vibration;if(state.vibration)haptic(25);save(false);notify(state.vibration?'手机震动已开启':'手机震动已关闭');openPanel('settings');return;}
    if(b.hasAttribute('data-fullscreen')){
      enterFullscreen().then(()=>{if($('#panel').open&&$('#panel').dataset.id==='settings')openPanel('settings');});
      return;
    }
    if(b.hasAttribute('data-debug-toggle')){setMapEditor(!mapEditor.enabled);return;}
    if(b.hasAttribute('data-bounty-accept')){acceptBounty();return;}
    const mission=b.dataset.questAccept||b.dataset.questClaim;
    if(mission){
      if(b.dataset.questAccept)acceptQuest(mission);else claimQuest(mission);
      openPanel('missions');
      if(sideQuestOrder.includes(mission))selectMission(state.quests[mission].status==='claimed'?sideMission():mission);
      return;
    }
    if(b.hasAttribute('data-save-name')){const name=b.parentElement.querySelector('input').value.trim().slice(0,12);if(!name){notify('玩家名字不能为空');return;}state.playerName=name;syncHud();save(false);notify(`玩家名字已更新 · ${name}`);rerenderPanel();return;}
    if(b.dataset.profileTitle&&state.cosmetics.titles.includes(b.dataset.profileTitle)){state.cosmetics.title=b.dataset.profileTitle;notify(`已佩戴称号 · ${titleData[b.dataset.profileTitle].name}`);}
    if(b.dataset.profileIcon&&state.cosmetics.icons.includes(b.dataset.profileIcon)){state.cosmetics.icon=b.dataset.profileIcon;syncHud();save(false);openPanel('inventory');notify(`已佩戴徽章 · ${iconData[b.dataset.profileIcon].name}`);return;}
    if(b.dataset.profileEmote&&state.cosmetics.emotes.includes(b.dataset.profileEmote)){player.emote=b.dataset.profileEmote;player.emoteTime=3;audio.sfx('buff',{volume:.42});notify(`使用表情 · ${emoteData[b.dataset.profileEmote].name}`);save(false);$('#panel').close();return;}
    if(b.dataset.do==='forge'&&state.iron>=8&&state.spore>=4){state.iron-=8;state.spore-=4;state.element='fire';notify('锻造完成 · 获得火属性实例');}
    if(b.dataset.do==='process'&&state.spore>=4){state.spore-=4;state.core++;notify('加工完成 · 异星晶核 +1');}
    if(b.dataset.unequip){
      const slot=b.dataset.unequip,gear=state.equipment[slot];
      state.gear.push(gear);state.equipment[slot]=null;closeInventorySubpanel();notify(`已卸下 · ${gearName(gear)}`);
    }
    if(b.dataset.equipIndex!==undefined){
      equipFromBag(+b.dataset.equipIndex);closeInventorySubpanel();
    }
    if(b.dataset.sellIndex!==undefined){const index=+b.dataset.sellIndex,gear=state.gear[index];if(gear){state.gear.splice(index,1);state.gold+=gear.value;audio.sfx('coin');notify(`出售 ${gearName(gear)} · 获得 ${gear.value} 金币`);}}
    if(b.dataset.salvageIndex!==undefined){const index=+b.dataset.salvageIndex,gear=state.gear[index];if(gear){const amount=gearQualities[gear.quality].salvage;state.gear.splice(index,1);state.iron+=amount;notify(`分解 ${gearName(gear)} · 暗铁 +${amount}`);}}
    if(b.dataset.buy){const cost=+b.dataset.cost;if(state.gold>=cost){state.gold-=cost;if(b.dataset.buy==='potion')state.inventory.potion++;else if(b.dataset.buy==='iron')state.iron+=5;else{const gear=createGear(b.dataset.buy,'uncommon',state.weapon,state.level);gear.value=Math.floor(cost*.55);state.gear.push(gear);}audio.sfx('coin');notify('购买成功 · 物品已进入背包');}}
    if(b.dataset.qualityUpgrade){const gear=state.equipment[b.dataset.qualityUpgrade],index=gear?gearQualityOrder.indexOf(gear.quality):-1;if(gear&&index>=0&&index<gearQualityOrder.length-1){const cost=qualityUpgradeCost(gear);if(canAffordGearUpgrade(cost)){state.iron-=cost.iron;state.spore-=cost.spore;state.core-=cost.core;const nextQuality=gearQualityOrder[index+1],ratio=gearQualities[nextQuality].mult/gearQualities[gear.quality].mult;gear.attack=Math.round((gear.attack||0)*ratio);gear.defense=Math.round((gear.defense||0)*ratio);gear.affixAttack=Math.round((gear.affixAttack||0)*ratio);gear.affixDefense=Math.round((gear.affixDefense||0)*ratio);gear.quality=nextQuality;rollGearTraits(gear);collectGearCodex(gear);audio.sfx('level',{volume:.55});notify(`${gearName(gear)} 已提升为${gearQualities[gear.quality].name}品质`);}}}
    if(b.hasAttribute('data-job-change')&&state.level>=100&&state.jobPermit&&!hasJob()){state.jobs[state.weapon]=true;player.skillCd[4]=0;effects.push({x:player.x+player.w/2,y:player.y+28,dir:1,kind:'jobBurst',life:1.4,maxLife:1.4,color:weaponData[state.weapon].color});burst(player.x+player.w/2,player.y+20,'#fff3a6',34);notify(`转职成功 · ${jobNames[state.weapon]} · 每 100 连触发 ${skillNames()[4]}`);}
    if(b.hasAttribute('data-job-upgrade')&&hasJob()&&state.level>=150&&!jobSkillUpgraded()){state.jobUpgrades[state.weapon]=true;player.skillCd[4]=0;effects.push({x:player.x+player.w/2,y:player.y+28,dir:1,kind:'jobBurst',life:1.6,maxLife:1.6,color:'#fff3a6'});burst(player.x+player.w/2,player.y+20,'#fff3a6',42);notify(`150级强化完成 · ${skillNames()[4]}`);addChatMessage('system',`职业技能强化 · ${skillNames()[4]}`,'alert');}
    if(b.dataset.route&&hasJob()){state.routes[state.weapon]=b.dataset.route;notify(`成长路线已切换 · ${b.querySelector('b').textContent}`);}
    if(b.hasAttribute('data-talent-reset')){const refunded=talentSpent();Object.keys(state.talents[state.weapon]).forEach(id=>state.talents[state.weapon][id]=0);state.talentPoints+=refunded;resetTalentCombat();selectedTalentNode='';audio.sfx('buff',{volume:.45});notify(`已重置 ${weaponData[state.weapon].name} 天赋 · 返还 ${refunded} 点`);}
    if(b.dataset.talent&&state.talentPoints>0){
      const node=talentNode(b.dataset.talent);
      if(node&&talentAvailable(node)&&talentRank(node.id)<node.max){
        const count=b.hasAttribute('data-many')?Math.min(state.talentPoints,node.max-talentRank(node.id)):1;
        state.talentPoints-=count;state.talents[state.weapon][node.id]+=count;
        audio.sfx(talentRank(node.id)===node.max?'level':'buff',{volume:.46});
        notify(`${node.name} · 当前 ${talentRank(node.id)}/${node.max}`);
      }
    }
    syncHud();save(false);
    const subpanel=currentInventorySubpanel(),id=$('#panel').dataset.id;
    if(subpanel){
      if(b.dataset.profileTitle||b.dataset.profileIcon)openPanel('inventory');
      openInventorySubpanel(subpanel);return;
    }
    if(id==='inventory'){
      const top=$('.inventory-grid').scrollTop;
      openPanel(id);$('.inventory-grid').scrollTop=top;return;
    }
    $('#panel').close();openPanel(id);
  });

  const root=document.documentElement;
  let handheld=matchMedia('(hover:none) and (pointer:coarse)').matches||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const fullscreen=()=>document.fullscreenElement||document.webkitFullscreenElement||navigator.standalone||matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches;
  const canFullscreen=()=>root.requestFullscreen?document.fullscreenEnabled!==false:root.webkitRequestFullscreen&&document.webkitFullscreenEnabled!==false;
  const launchTip=/iPhone|iPad|iPod/.test(navigator.userAgent)
    ?'用 Safari 打开，点「分享」→「添加到主屏幕」，再从主屏幕启动。'
    :'用系统浏览器打开，点「开始游戏」或从主屏幕启动。';
  let fullscreenDenied=false;
  function fullscreenPanel(){
    if(gameDoc!==document||fullscreen()||(!handheld&&!canFullscreen()))return '';
    const retry=canFullscreen();
    return '<section class="settings-panel"><div><h3>横屏全屏</h3><p>'+
      (retry&&!fullscreenDenied?'隐藏浏览器工具栏，铺满屏幕。':launchTip)+
      '</p></div>'+(retry?'<button class="sound-control" data-fullscreen>进入全屏</button>':'')+'</section>';
  }
  async function enterFullscreen(){
    if(!fullscreen()&&canFullscreen()){
      try{
        if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
        else await root.webkitRequestFullscreen();
        fullscreenDenied=false;
      }catch{fullscreenDenied=true;}
    }
    if(fullscreen()){
      try{await window.screen?.orientation?.lock?.('landscape');}catch{/* Rotation is controlled by the device. */}
    }
  }
  if(handheld&&!canFullscreen()&&!fullscreen())$('.rotate-device small').textContent=launchTip;
  function skipOpening(){
    title.classList.remove('exited');
    openingTime=menuAt;
    drawOpening(openingTime);
  }
  title.addEventListener('click',event=>{
    if(!event.target.closest('button,dialog')&&(!title.classList.contains('ready')||title.classList.contains('exited')))skipOpening();
  });
  onGameWindow('keydown',event=>{
    if(running||event.repeat||!['Space','Enter','Escape'].includes(event.code))return;
    if(!title.classList.contains('ready')||title.classList.contains('exited')){
      event.preventDefault();skipOpening();
    }
  });
  const firstRun=$('#firstRun'),creator=$('#createHero'),originInput=$('#originInput');
  const classTraits={
    sword:['近战', '力量 · 控制', '击退并震晕前方敌人'],
    staff:['中程', '术能 · 回复', '展开星座，升起星核，群星沿星轨轰击全场'],
    bow:['远程', '攻速 · 暴击', '向天蓄射，巨箭震裂地面。满级可选雷电麻痹或冰霜冻结']
  };
  const roster=$('#selectHero'),slots=$('#heroSlots');
  let demoSkill=0,demoAt=0,lastDemoTime=-1,selectedSlot=activeSlot,creationSlot=0;
  const heroSlot=index=>index===activeSlot&&state.firstRun!=='create'?state:otherHeroes[index];
  function showHeroList(index=activeSlot){
    const hero=heroSlot(index);
    if(!hero){
      creator.hidden=false;roster.hidden=true;
      creationSlot=index;
      originInput.value='';
      previewClass('sword');
      $('#creatorBack').focus({preventScroll:true});
      return;
    }
    creator.hidden=true;roster.hidden=false;
    selectedSlot=index;
    slots.innerHTML=[0,1,2].map(n=>{
      const h=heroSlot(n);
      return h?`<button data-slot="${n}" data-weapon="${h.weapon}" aria-pressed="${index===n}" aria-label="角色 ${n+1}，${gearJobs[h.weapon]}，${escapeHtml(h.playerName)}，等级 ${h.level}"><i></i><span>${escapeHtml(h.playerName)}</span></button>`:
        `<button data-slot="${n}" class="vacant" aria-label="空位 ${n+1}，新建角色"><b>?</b>新建角色</button>`;
    }).join('');
    const job=hero.jobs[hero.weapon]?jobNames[hero.weapon]:classTraits[hero.weapon][0];
    $('#heroOverview').innerHTML=`
      <header><b>${escapeHtml(hero.playerName)}</b><span>Lv.${hero.level}</span></header>
      <strong>${gearJobs[hero.weapon]}　·　${job}</strong>
      <div><span>生命 <b>${hero.maxHp}</b></span><span>魔力 <b>${hero.maxMp}</b></span>
      <span>攻击 <b>${attackPower(hero,{})}</b></span><span>防御 <b>${defensePower(hero,{})}</b></span></div>
      <footer>◆　${fieldMapById(hero.fieldMapId).name}</footer>`;
    $('#heroSlots [aria-pressed="true"]').focus({preventScroll:true});
  }
  slots.onclick=event=>{
    const button=event.target.closest('[data-slot]');
    if(button)showHeroList(+button.dataset.slot);
  };
  function previewClass(id){
    creator.dataset.weapon=id;
    originInput.removeAttribute('aria-invalid');
    $('#originLimit').removeAttribute('role');
    $('#originLimit').textContent='最多 12 个字符';
    for(const button of $$('.origin-classes button')){
      button.setAttribute('aria-pressed',button.dataset.class===id);
      if(button.dataset.class===id)$('#originName').textContent=button.textContent;
    }
    $('#originPath').textContent=weaponData[id].name+'　·　转职'+jobNames[id];
    $('#originTraits').innerHTML='<b>'+classTraits[id][0]+'　·　属性方向</b>'+classTraits[id][1];
    $('#originSkills').innerHTML=weaponSkills[id].map((name,i)=>
      `<button type="button" data-skill="${i}" aria-label="演示${name}">${skillEmblem(id,id!=='sword'&&i===4?6:i)}${i===4?'终技':name}</button>`).join('');
    previewSkill(4,!reduceMotion);
  }
  function previewSkill(i,play=true){
    const id=creator.dataset.weapon;
    demoSkill=i;demoAt=play?performance.now():-10000;
    for(const button of $$('#originSkills button'))button.setAttribute('aria-pressed',+button.dataset.skill===i);
    const desc=i===4?classTraits[id][2]:skillBrief[id][i];
    const detail=i===4?'转职后每 100 连击触发':`消耗 ${skillCosts[i]} MP　·　冷却 ${skillCooldowns[i]} 秒`;
    $('#originBrief').innerHTML=`<b>${weaponSkills[id][i]}</b><span>${desc}<small>${detail}</small></span>`;
    lastDemoTime=-1;
    if(play&&id!=='staff')audio.skill(id,i);
  }
  creator.onclick=event=>{
    const button=event.target.closest('button');
    if(button?.dataset.class)previewClass(button.dataset.class);
    if(button?.hasAttribute('data-skill'))previewSkill(+button.dataset.skill);
  };

  // Preview the combat artwork on a separate clock, without casting into a live run.
  function drawCreation(now){
    const selecting=creator.hidden;
    const id=selecting?heroSlot(selectedSlot).weapon:creator.dataset.weapon,i=demoSkill,age=selecting?10:(now-demoAt)/1000,t=id==='bow'?age:age-.26;
    if(now-idleDrawAt<(age>4.4?75:16))return;
    idleDrawAt=now;
    const mid=W*(selecting?.28:.239),floor=395,clock=reduceMotion?0:now*.001;
    const color=selecting?'#ffd270':{sword:'#80ffd2',staff:'#b5c4ff',bow:'#ffd270'}[id];
    ctx.save();
    const camp=art.campBackground;
    if(camp.naturalWidth){
      const s=Math.max(W/camp.naturalWidth,H/camp.naturalHeight);
      ctx.drawImage(camp,(W-camp.naturalWidth*s)/2,(H-camp.naturalHeight*s)*.6,camp.naturalWidth*s,camp.naturalHeight*s);
    }
    ctx.fillStyle=selecting?'#160c0c47':'#110d18a6';ctx.fillRect(0,0,W,H);
    ctx.translate(mid,0);
    if(id==='staff'&&i===4&&t>=0&&t<4){
      ctx.save();ctx.translate(-mid,0);window.drawAstralSky(ctx,{maxLife:4,life:4-t},mid*2.2,H,mid,floor,state.effectLevel==='reduced');ctx.restore();
    }
    fxHalo(0,279,215,color,.3,215);
    for(let j=0;j<28;j++){
      const u=(j*.618+clock*.056)%1;
      fxSpark(Math.sin(j*13+clock*.22)*234,410-363*u,1+j%4,color,.58*Math.sin(u*Math.PI));
    }
    const pulse=.5+.12*Math.sin(clock*2.4);
    drawGroundShadow(0,floor,181,31,.86);
    fxRing(0,floor,160,26,color,pulse,1.6);
    fxRing(0,floor,151,23,color,pulse*.82,1);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6+clock*.12;
      fxSpark(160*Math.cos(a),floor+26*Math.sin(a),j%3?3:7,color,pulse+.23);
    }
    ctx.globalAlpha=1;
    const advance=clamp(age/.24,0,1)*clamp((1.4-age)/.45,0,1);
    const lunge=i===3&&id==='sword'?Math.sin(Math.PI*clamp(t/.73,0,1)):0;
    const x=-55*advance+112*lunge,y=floor-17*lunge;
    drawGroundShadow(x,floor,71,12,.84);
    if(age<.75&&(id==='sword'||id==='staff'&&i===3))drawEffect({kind:'skillSigil',rank:i,x,y:floor-31,life:.75-age,maxLife:.75,color,radius:139});
    const hero={sword:art.hero,staff:art.staffHero,bow:art.bowHero}[id];
    const release=id==='bow'?(i===3?.43:bowRelease[i]):.26;
    const quick=id==='bow'&&!i&&(age>.04&&age<.1||age>.16&&age<.22);
    const row=age<release+.4?2:0,frame=!row?Math.floor(clock*3)%4:age<release&&!quick?2:3;
    if(hero.naturalWidth){
      const w=hero.naturalWidth/4,h=hero.naturalHeight/3,size=selecting?315:264;
      if(id==='bow'&&i===3&&t>=0&&t<3){
        ctx.save();ctx.translate(x-115,y);ctx.scale(size/114,size/114);
        drawBowShadow(0,0,1,Math.min(1,t*5,(3-t)*3),c=>c.drawImage(hero,frame*w,row*h,w,h,-57*w/h,-101,114*w/h,114),bowCloneOpacity);
        ctx.restore();
      }
      if(selecting){
        const selected=heroSlot(selectedSlot);
        drawHeroCell(ctx,selected,hero,frame,x-size/2,y-size*.887,size,true);
      }else ctx.drawImage(hero,frame*w,row*h,w,h,x-size*w/h/2,y-size*.887,size*w/h,size);
    }
    if(t>=0&&t<4){
      if(id==='staff'){
        if(lastDemoTime<0)audio.skill(id,i);
        if(i===0&&lastDemoTime<.48&&t>=.48)audio.sfx('fireBurst');
        if(i===1||i===2)for(const beat of i===1?chainBeats:stormBeats){
          if(lastDemoTime<beat&&t>=beat)audio.sfx(i===1?'chainBolt':'thunderRing');
        }
        if(i===4&&lastDemoTime<1.6&&t>=1.6)audio.sfx('starPulse');
        if(i===3&&lastDemoTime<.62&&t>=.62)audio.sfx('meteorLand');
        lastDemoTime=t;
      }
      if(id==='bow'){
        if(i===1&&lastDemoTime<.5&&t>=.5)audio.sfx('arrowSplit');
        if(i===4&&lastDemoTime<1.1&&t>=1.1)audio.sfx('divineLand');
        lastDemoTime=t;
      }
      drawSkillDemo(id,i,t,x,y);
    }
    ctx.restore();
  }
  function drawSkillDemo(id,i,t,x,y){
    const attack=(kind,cx,cy,w,h,maxLife,extra={},age=t)=>{
      if(age>=0&&age<maxLife)drawAttack({kind,x:cx-w/2,y:cy-h/2,w,h,life:maxLife-age,maxLife,dir:1,...extra});
    };
    const hand=x+55,aim=y-102;
    if(id==='sword'){
      if(i===0)attack('cleave',hand+60,aim,200,170,.62);
      if(i===1)attack('wave',hand+300*t,aim,150,180,.86);
      if(i===2)attack('spin',x,aim,350,250,.9);
      if(i===3)attack('dash',hand+55,aim,198,150,.65,{talentEcho:true,originX:x,laneY:y-71});
      if(i===4)attack('jobBlade',68,265,359,268,1.15);
    }else if(id==='staff'){
      const edge=W*.22;
      if(i===0){
        const target=Math.min(209,edge-28),speed=(target-37)/.48;
        if(t<.25)drawEffect({kind:'fireCast',x:37,y:y-55,dir:1,life:.25-t,maxLife:.25});
        if(t<.48)attack('orbBig',37+speed*t,y-70,24,84,.6,{originX:-55,tipX:92,tipH:55,laneY:y,vx:speed});
        if(t>=.48&&t<.98)window.DaylessMageFX.fireBurst(ctx,target,y-70,(t-.48)/.5,69,state.effectLevel==='reduced');
      }
      if(i===1)attack('rootBurst',60,y-50,270,105,1.85,{originX:-55,tipX:92,tipH:55,laneY:y,beats:chainBeats,
        nodes:[{dx:85,dy:10},{dx:159,dy:-24},{dx:236,dy:2}]});
      if(i===2)attack('nova',55,y-72,300,170,1.68,{laneY:y,beats:stormBeats,delay:stormBeats[0],radii:stormRadii});
      if(i===3){
        const delay=.62,impactX=115,impactY=y-20;
        attack('meteor',impactX,y-125,190,250,1.1,{delay,startX:-128,startY:-72,impactX,impactY});
        if(t>=delay&&t<delay+2.8)window.DaylessMageFX.crater(ctx,{x:impactX,y:impactY+12,radius:190*.44,maxLife:2.8,life:delay+2.8-t});
      }
    }else{
      const release=i===3?.43:bowRelease[i],kind=bowKinds[i],since=t-release;
      if(since<0&&(i!==0||t>.2))bowFX.charge(ctx,hand,aim,1,i===0?(t-.2)/.28:t/release,kind,i===3);
      const shot=(age,style,offset=0,shadow=false)=>{
        if(age>=0&&age<.58)bowFX.arrow(ctx,hand+age*590+offset,aim,0,style,shadow,age);
      };
      if(i===0){shot(t-.04,'triple');shot(t-.16,'triple');shot(since,'heavy');}
      if(i===1){
        if(t<.5)shot(since,'split');
        else if(t<.84)for(const a of [-.56,0,.56]){
          const d=(t-.5)*526;
          bowFX.arrow(ctx,hand+106+Math.cos(a)*d,aim+Math.sin(a)*d,a,'shard',false,t);
        }
      }
      if(i===3){shot(since,'basic');shot(since,'basic',-115,true);}
      if(i===2||i===4){
        if(since>=0&&since<.4)bowFX.launch(ctx,hand,aim,1,since/.4,kind,false);
        if(i===2){
          const arrows=Array.from({length:9},(_,j)=>({i:j,x:20+seeded(j+51)*160,y:y+seeded(j)*24-12,land:.15+.12*j,flight:.15}));
          attack('rain',100,190,180,370,1.65,{group:{},arrows},since-.32);
        }else if(since>=0&&since<.62)drawDivine(108,y,110,since,.62);
        else if(since>=.62&&since<2.22)for(const back of [true,false])bowFX.impact(ctx,108,y,(since-.62)/1.6,110,false,back);
      }
    }
  }
  function beginInCamp(){
    firstRun.hidden=true;
    delete state.firstRun;
    gameWrap.classList.remove('opening');
    applyCampEdit();syncViewport();running=true;
    state.auto=false;
    if(state.run)state.continuation=state.run;
    if(state.continuation&&!canResume(state.continuation))state.continuation=null;
    enterZone('camp',560);
    followMainQuest();refreshQuests();
    if(state.continuation)notify('任务 · 可继续上次出征');
    if(chapterDefs.some(({id},i)=>state.bossCleared.includes(id)&&!chapterEndlessReady(i))){
      state.tutorial??={};
      state.tasksCollapsed=false;renderTrackedTasks();
    }
  }
  function playPrologue(){
    firstRun.replaceChildren();
    window.DaylessPrologue.play({host:firstRun,name:state.playerName,weapon:state.weapon,sound:audio.sfx,finish:beginInCamp});
  }
  function returnToTitle(destination){
    if(practice)leavePractice();
    clearControls();collectPendingDrops();save(false);
    if(destination==='exit'&&(window.opener||history.length===1))window.close();
    if(destination)window.sessionStorage.setItem('dayless-return',gameDoc===document?destination:destination+'-preview');
    window.location.reload();
  }
  function openRoster(){
    title.classList.add('hidden');firstRun.hidden=false;
    showHeroList();
  }
  $('#startBtn').onclick=()=>{
    if(handheld&&gameDoc===document)enterFullscreen();
    audio.unlock();openRoster();
  };
  $('#creatorBack').onclick=()=>{
    if(heroSlot(selectedSlot)){showHeroList(selectedSlot);return;}
    firstRun.hidden=true;title.classList.remove('hidden');
    $('#startBtn').focus({preventScroll:true});
  };
  originInput.oninput=()=>{
    originInput.removeAttribute('aria-invalid');
    $('#originLimit').removeAttribute('role');
    $('#originLimit').textContent='最多 12 个字符';
  };
  function activateSlot(index){
    audio.unlock();
    if(handheld&&gameDoc===document&&!fullscreen())enterFullscreen();
    const hero=heroSlot(index);
    if(hero!==state){
      const {warehouse,gearSeq,...previous}=state;
      if(previous.firstRun!=='create')otherHeroes[activeSlot]=previous;
      activeSlot=index;
      delete otherHeroes[index];
      state={...fresh(),...hero,warehouse,gearSeq};retireItems(state);
      if(state.bountyDaily.date!==bountyDate)state.bountyDaily={date:bountyDate,count:0};
      restoreRoutes();enforceGearClass();
    }
  }
  $('#enterHero').onclick=()=>{
    activateSlot(selectedSlot);
    if(state.firstRun==='story'){save(false);playPrologue();}
    else beginInCamp();
  };
  creator.onsubmit=event=>{
    event.preventDefault();
    const name=originInput.value.trim();
    if(!name){
      originInput.setAttribute('aria-invalid','true');
      $('#originLimit').setAttribute('role','alert');
      $('#originLimit').textContent='请先输入名字';
      originInput.focus();return;
    }
    if(heroSlot(creationSlot))return;
    activateSlot(creationSlot);
    state.weapon=creator.dataset.weapon;
    state.playerName=name;
    state.trackedTasks.main=true;state.tasksCollapsed=false;
    state.tutorial={};state.firstRun='story';
    save(false);playPrologue();
  };
  const eraseDialog=$('#eraseDialog');
  $('#resetBtn').onclick=()=>eraseDialog.showModal();
  $('#cancelErase').onclick=()=>eraseDialog.close();
  $('#confirmErase').onclick=()=>{
    localStorage.removeItem(SAVE_KEY);localStorage.removeItem(LEGACY_SAVE_KEY);
    otherHeroes={};activeSlot=selectedSlot=0;state=fresh();state.firstRun='create';originInput.value='';originInput.oninput();syncHud();eraseDialog.close();
    $('#titleNotice').textContent='本机存档已清除';
  };
  $('#exitBtn').onclick=()=>{
    title.classList.add('exited');
    if(window.opener||history.length===1)window.close();
  };
  const utilityMenu=$('.mobile-utility'),menuToggle=$('#menuToggle');
  let menuOpenedAt=null,menuZone,menuInCombat;
  function setUtilityMenu(open){
    menuOpenedAt=open?performance.now():null;
    menuZone=state.zone;menuInCombat=Date.now()-player.lastCombatAt<5000;
    utilityMenu.classList.toggle('expanded',open);
    menuToggle.setAttribute('aria-expanded',String(open));
    menuToggle.setAttribute('aria-label',open?'收起任务和设置':'展开任务和设置');
  }
  menuToggle.onclick=()=>setUtilityMenu(menuOpenedAt===null);
  utilityMenu.addEventListener('click',event=>{
    if(menuOpenedAt!==null&&event.target!==menuToggle)menuOpenedAt=performance.now();
  });
  $('#openAtlas').onclick=()=>{
    if(!running||mapEditor.enabled||touchDraft||draftOpen())return;
    const panel=$('#panel');
    if(panel.open&&panel.dataset.id==='campTravel')panel.close();
    else openPanel('campTravel');
  };
  $('#journeyBtn').onclick=()=>{openPanel('missions');$('#panelBody').scrollTop=0;};
  // Closing the dialog restores focus to the button that started auto battle.
  $('#autoBtn').onkeydown=e=>{if(e.repeat&&e.key==='Enter')e.preventDefault();};
  $('#autoBtn').onclick=event=>{
    if(event?.detail&&isDraftFollowup(event))return;
    clickMoveTarget=null;
    if(!state.auto){
      clearControls();state.auto=true;state.autoMode='map';
      notify(inEndless()?'继续无限挂机 · 收集材料与装备':'自动清怪已开启 · 再次点击可自动推进');
    }else if(!inEndless()&&state.autoMode==='map'){
      state.autoMode='progress';autoAdvanceTimer=0;notify('刷图挂机已开启 · 清图后自动推进');
    }else{
      collectPendingDrops();state.auto=false;autoAdvanceTimer=0;syncAutoReport();
      if(state.lastReport?.kills){journeyTab='report';openPanel('journey');$('#panelBody').scrollTop=0;}else notify('自动战斗已关闭');
    }
    player.autoTarget=null;player.autoTargetTime=0;player.autoFailed.clear();player.autoMoveDir=player.autoPendingDir=0;player.autoPendingTime=player.autoTurnCd=0;syncHud();save(false);
  };
  $$('[data-editor-add]').forEach(button=>button.onclick=()=>addEditorResource(button.dataset.editorAdd));
  $('#editorDeleteBtn').onclick=deleteEditorSelection;
  $('#editorScaleDownBtn').onclick=()=>scaleEditorSelection(.9);
  $('#editorScaleUpBtn').onclick=()=>scaleEditorSelection(1.1);
  $('#editorLayerBtn').onclick=()=>{const selected=mapEditor.selection;if(!selected||!['decor','detail','platform'].includes(selected.kind))return;selected.item.front=!selected.item.front;updateEditorButtons();saveMapEdit(selected.item.front?'已设为可遮挡角色':'已取消角色遮挡');};
  $('#editorZBackBtn').onclick=()=>changeEditorZ(-1);
  $('#editorZFrontBtn').onclick=()=>changeEditorZ(1);
  $('#editorCloseBtn').onclick=()=>setMapEditor(false);
  canvas.addEventListener('pointerdown',event=>{if(!mapEditor.enabled)return;event.preventDefault();const point=worldPoint(event),selected=editorHit(point.x,point.y);mapEditor.selection=selected;updateEditorButtons();if(selected){if(state.zone==='camp'){$('#debugStatus').textContent=selected.kind==='campNpc'?`已选中 ${selected.item.name} · ${Math.round((selected.item.scale||1)*100)}% · 可自由移动`:'已选中营地站立平台 · 可自由移动与缩放';}else{$('#debugStatus').textContent=selected.kind==='platform'?'已选中底部地面 · 可调整层级与遮挡':`已选中${editorResourceName(selected)} · ${editorResourceScale(selected)}% · 可自由移动`;}const item=selected.item;mapEditor.drag={selected,startX:point.x,startY:point.y,itemX:item.x,itemY:item.y,passengers:selected.kind==='campPlatform'?campNpcs.filter(npc=>Math.abs(npc.y-item.y)<2&&npc.x>=item.x&&npc.x<=item.x+item.w):[]};canvas.setPointerCapture?.(event.pointerId);}else $('#debugStatus').textContent=state.zone==='camp'?'未选中对象 · 点击 NPC 或站立平台':'未选中对象 · 请点击地面或近景资源';});
  canvas.addEventListener('pointermove',event=>{if(!mapEditor.enabled||!mapEditor.drag)return;event.preventDefault();const point=worldPoint(event),drag=mapEditor.drag,selected=drag.selected,dx=point.x-drag.startX,dy=point.y-drag.startY;if(state.zone==='camp'){if(selected.kind==='campNpc'){const scale=selected.item.scale||1;selected.item.x=clamp(Math.round((drag.itemX+dx)/5)*5,52*scale,BASE_W-52*scale);selected.item.y=clamp(Math.round((drag.itemY+dy)/5)*5,145*scale,H-12*scale);$('#debugStatus').textContent=`${selected.item.name} · X ${selected.item.x} / Y ${selected.item.y} · ${Math.round(scale*100)}%`;}else if(selected.kind==='campPlatform'){const p=selected.item,nextX=clamp(Math.round((drag.itemX+dx)/5)*5,20,BASE_W-p.w-20),nextY=clamp(Math.round((drag.itemY+dy)/5)*5,80,GROUND-20),moveX=nextX-p.x,moveY=nextY-p.y;p.x=nextX;p.y=nextY;drag.passengers.forEach(npc=>{npc.x+=moveX;npc.y+=moveY;});$('#debugStatus').textContent=`营地平台 · X ${p.x} / Y ${p.y} · 长度 ${Math.round(editorSelectionScale(selected)*100)}%`;}miniMapDue=true;return;}if(selected.kind==='platform'){$('#debugStatus').textContent='底部地面 · 仅参与层级排序与遮挡';return;}else{const item=selected.item,bounds=editorResourceBounds(selected),half=bounds.w/2,rawX=drag.itemX+dx,rawY=drag.itemY+dy;item.platformId=-1;item.x=clamp(rawX,half,zoneWidth-half);item.y=item.kind==='vine'?clamp(rawY,0,zoneHeight-item.size):clamp(rawY,item.size,zoneHeight);$('#debugStatus').textContent=`${editorResourceName(selected)} · X ${Math.round(item.x)} / Y ${Math.round(item.y)} · ${editorResourceScale(selected)}% · 手动定位`;}miniMapDue=true;});
  const finishEditorDrag=event=>{if(!mapEditor.enabled||!mapEditor.drag)return;canvas.releasePointerCapture?.(event.pointerId);mapEditor.drag=null;(state.zone==='camp'?saveCampEdit:saveMapEdit)();};
  canvas.addEventListener('pointerup',finishEditorDrag);canvas.addEventListener('pointercancel',finishEditorDrag);
  canvas.addEventListener('click',event=>{if(!running||mapEditor.enabled||draftOpen()||isDraftFollowup(event))return;const point=worldPoint(event),target=clickableAt(point.x,point.y);if(target)activateWorldTarget(target);else setClickMoveTarget(point);});
  canvas.addEventListener('mousemove',event=>{if(!running){canvas.style.cursor='default';return;}const point=worldPoint(event);canvas.style.cursor=mapEditor.enabled?(editorHit(point.x,point.y)?'grab':'crosshair'):(clickableAt(point.x,point.y)?'pointer':'crosshair');});
  canvas.addEventListener('mouseleave',()=>canvas.style.cursor='default');
  const mobileStick=$('#mobileMoveStick'),mobileKnob=$('#mobileMoveKnob'),gameWrap=canvas.closest('.game-wrap');let mobileStickPointer=null,stickX=0,stickY=0;
  // Layout belongs to this device. Slot numbers stay stable across weapon and card changes.
  const layoutKey='dayless-touch-layout-v1';
  const touchControls=$$('.mobile-move,.mobile-utility button,#autoBtn,.skill-dock button,.item-dock button');
  const controlId=el=>el.id||el.dataset.panel||el.dataset.action||'item'+el.dataset.quickSlot;
  // Normalized centre, scale and opacity from the 912 × 420 phone layout.
  const defaultTouchLayout={
    mobileMoveStick:[0.16725774396929824,0.7114768618629093,1.2,0.44],
    attack:[0.9041769462719298,0.7090178716750372,1.4,1],
    dash:[0.8196014939692983,0.8638206845238096,1,1],
    item0:[0.8421223958333334,0.475390625,1,1],
    item1:[0.9026350054824561,0.475390625,1,1],
    item2:[0.9653405975877193,0.4706287202380952,1,1]
  };
  let savedLayout=defaultTouchLayout,touchDraft=null,layoutDrag=null,selectedControl=null;
  try{savedLayout={...defaultTouchLayout,...JSON.parse(localStorage.getItem(layoutKey))};}catch(_){}
  // Existing layouts have just the centre coordinates. New ones also store scale and opacity.
  function placeControl(el,position,area,base){
    if(!base){el.style.translate='';base=el.getBoundingClientRect();}
    const [x,y]=position;
    // Leave room for the other quick items when the phone is too narrow for their saved spacing.
    const slot=el.dataset.quickSlot;
    let reserve=slot!==undefined&&x===defaultTouchLayout['item'+slot][0]?(2-slot)*(base.width+3):0;
    // Raising the default dodge button above the test bar brings it level with attack.
    if(practice&&!touchDraft&&el.dataset.action==='dash'&&x===defaultTouchLayout.dash[0]&&savedLayout.attack?.[0]===defaultTouchLayout.attack[0]){
      reserve=area.right-$('.skill-dock .attack').getBoundingClientRect().left;
    }
    const left=clamp(x*area.width-base.width/2,6,area.width-base.width-6-reserve);
    const bottom=practice&&!touchDraft?$('#practiceControls').offsetTop-4:area.height-19;
    const top=clamp(y*area.height-base.height/2,5,bottom-base.height);
    el.style.translate=`${left+area.left-base.left}px ${top+area.top-base.top}px`;
  }
  function applyTouchLayout(area){
    layoutDrag=null;
    for(const el of touchControls){
      el.classList.remove('dragging');
      const pos=handheld&&(touchDraft||savedLayout)[controlId(el)];
      el.style.translate='';el.style.scale='';el.style.opacity='';
      if(!Array.isArray(pos)||pos.length<2||!pos.every(Number.isFinite))continue;
      el.style.scale=pos[2]||'';
      el.style.opacity=pos[3]??'';
      placeControl(el,pos,area);
    }
  }
  function selectLayoutKey(el){
    selectedControl?.classList.remove('selected-key');
    selectedControl=el;el.classList.add('selected-key');
    const name=el===mobileStick?'移动摇杆':el===menuToggle?'收起 / 展开':el.querySelector('b')?.textContent||el.textContent;
    $('#layoutHint').textContent=name+' · 拖动调整位置';
    $('#keyScale').value=Math.round((+el.style.scale||1)*100);
    $('#keyFade').value=Math.round((1-(+el.style.opacity||(el===mobileStick ? .44 : 1)))*100);
    for(const slider of $$('#panelBody input[type=range]'))slider.nextElementSibling.textContent=slider.value+'%';
  }
  function keyPosition(el,area){
    const r=el.getBoundingClientRect();
    return [(r.left+r.width/2-area.left)/area.width,(r.top+r.height/2-area.top)/area.height,
      +$('#keyScale').value/100,1-$('#keyFade').value/100];
  }
  function adjustLayoutKey(event){
    const el=selectedControl,area=gameWrap.getBoundingClientRect(),pos=keyPosition(el,area);
    event.target.nextElementSibling.textContent=event.target.value+'%';
    el.style.scale=pos[2];el.style.opacity=pos[3];
    placeControl(el,pos,area);
    touchDraft[controlId(el)]=keyPosition(el,area);
  }
  function editTouchLayout(action){
    if(action==='edit'){
      pendingBinding=null;clearControls();clickMoveTarget=null;
      touchDraft={...savedLayout};
      gameWrap.classList.add('adjusting-controls');
      $('#panelBody').innerHTML=`<div id="layoutHint" role="status"></div>
        <label>大小<input type="range" id="keyScale" min="60" max="160" step="5"><output></output></label>
        <label>透明度<input type="range" id="keyFade" min="0" max="80"><output></output></label>
        <button data-layout="reset">恢复默认</button><button data-layout="cancel">取消</button><button data-layout="save">保存</button>`;
      $('#panelBody').scrollTop=0;
      $('#keyScale').oninput=$('#keyFade').oninput=adjustLayoutKey;
      applyTouchLayout(gameWrap.getBoundingClientRect());
      selectLayoutKey($('.skill-dock .attack'));
      return;
    }
    if(action==='reset'){
      touchDraft={...defaultTouchLayout};applyTouchLayout(gameWrap.getBoundingClientRect());
      selectLayoutKey(selectedControl);$('#layoutHint').textContent='已恢复默认，保存后生效';
      return;
    }
    if(action==='save'){
      try{localStorage.setItem(layoutKey,JSON.stringify(touchDraft));}
      catch(_){$('#layoutHint').textContent='无法保存，请允许本地存储';return;}
      savedLayout=touchDraft;notify('按键布局已保存');
    }
    selectedControl.classList.remove('selected-key');
    selectedControl=null;touchDraft=null;gameWrap.classList.remove('adjusting-controls');
    $('#panel').close();clearControls();syncHud();
    applyTouchLayout(gameWrap.getBoundingClientRect());
  }
  // Mobile browsers can suppress the first synthetic click immediately after a drag.
  $('#panelBody').addEventListener('touchend',event=>{
    if(!touchDraft)return;
    const key=event.target.closest('[data-layout]'),point=event.changedTouches[0];
    if(!key)return;
    event.preventDefault();
    if(key.contains(gameDoc.elementFromPoint(point.clientX,point.clientY)))editTouchLayout(key.dataset.layout);
  },{passive:false});
  gameWrap.addEventListener('click',event=>{
    if(touchDraft&&!event.target.closest('#panel')){event.preventDefault();event.stopPropagation();}
  },true);
  gameWrap.addEventListener('pointerdown',event=>{
    if(!touchDraft||event.target.closest('#panel'))return;
    event.preventDefault();event.stopPropagation();
    const el=event.target.closest('button,.mobile-move');
    if(layoutDrag||!touchControls.includes(el)||event.button!==0)return;
    selectLayoutKey(el);
    const rect=el.getBoundingClientRect();
    el.style.translate='';
    const base=el.getBoundingClientRect();
    el.style.translate=`${rect.left-base.left}px ${rect.top-base.top}px`;
    layoutDrag={el,id:event.pointerId,area:gameWrap.getBoundingClientRect(),base,
      dx:rect.left+rect.width/2-event.clientX,dy:rect.top+rect.height/2-event.clientY};
    el.classList.add('dragging');gameWrap.setPointerCapture(event.pointerId);
  },true);
  function moveLayoutKey(event){
    if(layoutDrag?.id!==event.pointerId)return;
    const {el,area,base,dx,dy}=layoutDrag;
    layoutDrag.moved=true;
    placeControl(el,[(event.clientX+dx-area.left)/area.width,(event.clientY+dy-area.top)/area.height],area,base);
  }
  gameWrap.addEventListener('pointermove',moveLayoutKey);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])gameWrap.addEventListener(type,event=>{
    if(layoutDrag?.id!==event.pointerId)return;
    const {el,area,moved}=layoutDrag;
    if(type==='pointerup'&&moved){
      const a=el.getBoundingClientRect();
      const blocked=[...touchControls,...$$('#panel,.minimap,.bars,.chat-window,#taskTracker')].some(other=>{
        if(el===other)return false;
        const b=other.getBoundingClientRect();
        return a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;
      });
      if(!blocked)touchDraft[controlId(el)]=keyPosition(el,area);
      else $('#layoutHint').textContent='位置已占用，请移到空白处';
    }
    applyTouchLayout(area);
  });
  const syncViewport=()=>{
    const gameOnly=root.classList.contains('game-only')||!!fullscreen();
    gameWrap.classList.toggle('touch-input',handheld);
    if(gameDoc!==document)phoneScreen.style.setProperty('--phone-zoom',phoneStage.clientWidth/phoneScreen.offsetWidth);
    if(gameOnly)root.style.setProperty('--play-height',(window.visualViewport?.height||innerHeight)+'px');
    const rect=gameWrap.getBoundingClientRect();
    if(!rect.height||!rect.width)return;
    if(draftOpen())positionDraft();
    const nextW=Math.round(H*rect.width/rect.height);
    if(nextW!==W){
      W=nextW;canvas.width=W*RENDER_SCALE;canvas.height=DESIGN_H;
      ctx.setTransform(RENDER_SCALE,0,0,RENDER_SCALE,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      sceneGradients.zone='';miniMapDue=true;
    }
    const scale=Math.min(rect.width/W,rect.height/H);
    gameWrap.style.setProperty('--ui-scale',scale.toFixed(4));
    gameWrap.style.setProperty('--window-scale',Math.min(1,rect.width/1405,rect.height/788).toFixed(4));
    if(handheld){resetMobileStick();applyTouchLayout(rect);}
    // One framing rule, including room for the largest control layout at either edge.
    controlLeft=Math.ceil(Math.min(W*.32,W*.13+130));
    controlRight=Math.ceil(Math.min(W*.44,340));
    if(running)camera=targetCameraX();
    syncCombatSlot();
  };
  // Keep one live game. A separate viewport gives CSS and pointer events real phone coordinates.
  const phoneStage=$('#phoneStage'),phoneToggle=$('#phoneToggle');
  if(!handheld&&phoneScreen.contentDocument){
    const phoneDoc=phoneScreen.contentDocument;
    phoneDoc.documentElement.className='game-only';
    phoneDoc.documentElement.lang='zh-CN';
    for(const sheet of $$('link[rel="stylesheet"]'))phoneDoc.head.append(sheet.cloneNode());
    phoneScreen.contentWindow.addEventListener('blur',clearControls);
    phoneToggle.onclick=()=>{
      if(touchDraft){$('#layoutHint').textContent='请先保存或取消按键调整';return;}
      if(draftOpen())return;
      clearControls();pendingBinding=null;
      handheld=!handheld;
      gameDoc=handheld?phoneDoc:document;
      phoneStage.hidden=!handheld;
      if(handheld)phoneDoc.body.append(gameWrap);
      else{
        phoneStage.before(gameWrap);
        applyTouchLayout();
      }
      phoneToggle.textContent=handheld?'切回电脑':'切换到手机';
      phoneToggle.setAttribute('aria-pressed',String(handheld));
      syncHud();syncViewport();
      if($('#panel').open&&$('#panel').dataset.id==='settings')openPanel('settings');
      (handheld?phoneStage:gameWrap).scrollIntoView({block:'center'});
      phoneToggle.blur();
    };
  }
  addEventListener('scroll',()=>{if(draftOpen())positionDraft();},{passive:true});
  addEventListener('resize',syncViewport);addEventListener('orientationchange',syncViewport);
  window.visualViewport?.addEventListener('resize',syncViewport);
  document.addEventListener('fullscreenchange',syncViewport);
  document.addEventListener('webkitfullscreenchange',syncViewport);
  function resetMobileStick(){
    const pointer=mobileStickPointer;
    mobileStickPointer=null;
    if(pointer!==null&&mobileStick.hasPointerCapture?.(pointer))mobileStick.releasePointerCapture(pointer);
    mobileInput.axis=mobileInput.axisY=0;mobileInput.left=mobileInput.right=false;
    mobileStick.classList.remove('active');mobileStick.style.transform='';
    mobileKnob.style.transform='translate(-50%,-50%)';
  }
  const updateMobileStick=event=>{
    const rect=mobileStick.getBoundingClientRect(),maxRadius=rect.width*.33;
    const dx=event.clientX-stickX,dy=event.clientY-stickY,distance=Math.hypot(dx,dy);
    const fraction=Math.min(distance/maxRadius,1),ux=dx/(distance||1),uy=dy/(distance||1);
    const x=ux*fraction*mobileStick.offsetWidth*.33,y=uy*fraction*mobileStick.offsetHeight*.33;
    mobileKnob.style.transform=`translate(calc(-50% + ${x}px),calc(-50% + ${y}px))`;
    const speed=Math.max(0,(fraction-.14)/.86);
    mobileInput.axis=ux*speed;mobileInput.axisY=uy*speed;
    mobileInput.left=mobileInput.axis<0;mobileInput.right=mobileInput.axis>0;
  };
  function startMobileStick(event){
    if(!handheld||event.button!==0||!running||state.auto||mapEditor.enabled||$('#panel').open||draftOpen())return;
    // A fresh primary touch means the previous contact ended outside the web view.
    if(mobileStickPointer!==null){
      if(!event.isPrimary)return;
      resetMobileStick();
    }
    const area=gameWrap.getBoundingClientRect(),rect=mobileStick.getBoundingClientRect();
    const x=event.clientX-area.left,y=event.clientY-area.top;
    if(event.currentTarget===canvas){
      if(event.pointerType!=='touch'&&gameDoc===document)return;
      const nearStick=Math.hypot(event.clientX-rect.left-rect.width/2,event.clientY-rect.top-rect.height/2)<rect.width;
      if(!nearStick&&(savedLayout.mobileMoveStick||x>area.width*.4||y<area.height*.5))return;
      const point=worldPoint(event);
      if(clickableAt(point.x,point.y))return;
    }
    event.preventDefault();audio.unlock();clickMoveTarget=null;
    mobileStickPointer=event.pointerId;stickX=event.clientX;stickY=event.clientY;
    const left=clamp(x-rect.width/2,6,area.width-rect.width-6),top=clamp(y-rect.height/2,5,area.height-rect.height-19);
    const scale=+mobileStick.style.scale||1;
    mobileStick.style.transform=`translate(${(left+area.left-rect.left)/scale}px,${(top+area.top-rect.top)/scale}px)`;
    mobileStick.classList.add('active');
    // Some embedded browsers cancel the touch before capture can be established.
    try{mobileStick.setPointerCapture?.(event.pointerId);}
    catch{resetMobileStick();}
  }
  mobileStick.addEventListener('pointerdown',startMobileStick);
  canvas.addEventListener('pointerdown',startMobileStick);
  canvas.addEventListener('touchstart',event=>{if(mobileStickPointer!==null&&event.touches.length===1)event.preventDefault();},{passive:false});
  // Keep tracking outside the moving ring, including releases delivered to the canvas.
  onGameWindow('pointermove',event=>{
    if(event.pointerId!==mobileStickPointer)return;
    if(event.pointerType==='mouse'&&!event.buttons)resetMobileStick();
    else updateMobileStick(event);
  },true);
  const finishStick=event=>{if(event.pointerId===mobileStickPointer)resetMobileStick();};
  mobileStick.addEventListener('lostpointercapture',finishStick);
  for(const type of ['pointerup','pointercancel'])onGameWindow(type,finishStick,true);
  for(const type of ['touchend','touchcancel'])onGameWindow(type,event=>{
    if(mobileStickPointer!==null&&!event.touches.length)resetMobileStick();
  },true);
  onGameWindow('pagehide',resetMobileStick);
  let heldAttack=null,queuedAction=null,manualUntil=0;
  const horizontalInput=()=>((keys[state.keyBindings.right]?1:0)-(keys[state.keyBindings.left]?1:0))||mobileInput.axis;
  function clearCombatInput(){heldAttack=null;queuedAction=null;manualUntil=0;keys[state.keyBindings.attack]=false;}
  function clearControls(){keys={};clearCombatInput();resetMobileStick();}
  addEventListener('blur',clearControls);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){clearControls();if(running)collectPendingDrops();}
    else if(draftOpen())draftStamp=performance.now();
  });
  const actionCooldown=id=>Math.max(id==='attack'?player.attackCd:player.dashCd,player.dash);
  function pressAction(id){
    if(!running||mapEditor.enabled||$('#panel').open||draftOpen())return;
    if(id!=='attack'&&id!=='dash')return;
    if(id==='attack'&&queuedAction?.id==='dash')return;
    const wait=actionCooldown(id);
    if(wait>0){
      if(wait<=.12)queuedAction={id,time:.16}; // Allow one extra frame at 30 fps.
      return;
    }
    const prevDir=player.dir;
    if(id==='attack'){
      const e=retaliationTarget(),input=Math.sign(horizontalInput());
      if(e&&!input&&!state.auto)player.retaliation.returnDir??=player.dir;
      player.dir=input||(e&&Math.sign(e.x+e.w/2-player.x-player.w/2))||player.dir;
      performAttack();
    }else doDodge();
    if(actionCooldown(id)<=0){player.dir=prevDir;return;}
    // Keep movement responsive while the manual release takes priority over auto and hold.
    queuedAction=null;manualUntil=player.animTime+.08;
  }
  $$('.chat-tabs button').forEach(button=>button.onclick=()=>{activeChatChannel=button.dataset.chatChannel;renderChat();if(activeChatChannel!=='system'&&!$('#chatWindow').classList.contains('compact'))$('#chatInput').focus();});
  $('#chatToggle').onclick=()=>{const compact=$('#chatWindow').classList.toggle('compact');$('#chatToggle').textContent=compact?'+':'−';$('#chatToggle').setAttribute('aria-label',compact?'恢复完整聊天高度':'半高显示聊天');if(compact)$('#chatInput').blur();};
  $('#chatInput').onkeydown=(event)=>{if(event.key==='Escape'){$('#chatWindow').classList.add('compact');$('#chatToggle').textContent='+';$('#chatToggle').setAttribute('aria-label','恢复完整聊天高度');event.currentTarget.blur();}};
  $('#chatForm').onsubmit=(event)=>{event.preventDefault();if(activeChatChannel==='system')return;const input=$('#chatInput'),text=input.value.trim();if(!text)return;const icon=iconData[state.cosmetics.icon]||iconData.leaf,sendChannel=activeChatChannel==='all'?'world':activeChatChannel;addChatMessage(sendChannel,`${icon.glyph} ${state.playerName}：${text}`);input.value='';input.focus();};
  $$('[data-action]').forEach(button=>{
    const cast=()=>pressAction(button.dataset.action);
    button.addEventListener('pointerdown',event=>{
      if(event.button!==0||!running||mapEditor.enabled||$('#panel').open||draftOpen())return;
      event.preventDefault();audio.unlock();
      if(button.dataset.action==='attack'){heldAttack=event.pointerId;button.setPointerCapture(event.pointerId);}
      cast();
    });
    if(button.dataset.action==='attack')for(const type of ['pointerup','pointercancel','lostpointercapture']){
      button.addEventListener(type,event=>{if(heldAttack===event.pointerId)heldAttack=null;});
    }
    button.onclick=event=>{if(event.detail===0)cast();};
  });
  $$('.item-dock [data-quick-slot]').forEach(b=>b.onclick=()=>useQuickItem(+b.dataset.quickSlot));
  onGameWindow('keydown',(e)=>{if(e.key==='Escape'&&e.code!=='Escape'&&$('#panel').open){e.preventDefault();e.stopImmediatePropagation();closePanelStep();}},true);
  onGameWindow('keydown',(e)=>{if(draftOpen())return;if(pendingBinding){e.preventDefault();if(e.code==='Escape'){pendingBinding=null;notify('已取消按键设置');openPanel('settings');return;}if(['MetaLeft','MetaRight'].includes(e.code)){notify('Windows / Command 键由系统占用，无法可靠绑定');return;}const conflict=Object.entries(state.keyBindings).find(([action,code])=>action!==pendingBinding&&code===e.code);if(conflict){notify(`按键 ${keyName(e.code)} 已用于 ${keyBindingDefs.find(item=>item[0]===conflict[0])?.[1]}`);return;}state.keyBindings[pendingBinding]=e.code;pendingBinding=null;keys={};save(false);syncHud();notify(`按键设置完成 · ${keyName(e.code)}`);openPanel('settings');return;}if(e.code==='Escape'&&$('#panel').open){e.preventDefault();closePanelStep();return;}if(!running||$('#panel').open||e.target.matches('input,textarea'))return;if(Object.values(state.keyBindings).includes(e.code)||['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(mapEditor.enabled){const selected=mapEditor.selection,resource=selected&&['decor','detail'].includes(selected.kind),delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];if(resource&&delta){const item=selected.item,bounds=editorResourceBounds(selected),half=bounds.w/2;item.platformId=-1;item.x=clamp(item.x+delta[0],half,zoneWidth-half);item.y=item.kind==='vine'?clamp(item.y+delta[1],0,zoneHeight-item.size):clamp(item.y+delta[1],item.size,zoneHeight);mapEditor.nudgeDirty=true;miniMapDue=true;$('#debugStatus').textContent=`${editorResourceName(selected)} · X ${Math.round(item.x)} / Y ${Math.round(item.y)} · 方向键每次移动 1 像素`;return;}const step=e.shiftKey?240:100;if(['KeyA','ArrowLeft'].includes(e.code))camera=clamp(camera-step,0,Math.max(0,zoneWidth-W));if(['KeyD','ArrowRight'].includes(e.code))camera=clamp(camera+step,0,Math.max(0,zoneWidth-W));if(['KeyW','ArrowUp'].includes(e.code))cameraY=clamp(cameraY-step,0,Math.max(0,zoneHeight-H));if(['KeyS','ArrowDown'].includes(e.code))cameraY=clamp(cameraY+step,0,Math.max(0,zoneHeight-H));miniMapDue=true;return;}if(e.repeat)return;keys[e.code]=true;if(e.code===state.keyBindings.attack)pressAction('attack');if(e.code===state.keyBindings.dodge)pressAction('dash');for(let i=1;i<=3;i++)if(e.code===state.keyBindings[`item${i}`])useQuickItem(i-1);});
  onGameWindow('keyup',(e)=>{keys[e.code]=false;if(mapEditor.enabled&&mapEditor.nudgeDirty&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){mapEditor.nudgeDirty=false;const item=mapEditor.selection.item;saveMapEdit(`资产位置 X ${Math.round(item.x)} / Y ${Math.round(item.y)} 已保存`);}});addEventListener('beforeunload',()=>{if(running){collectPendingDrops();save(false);}});
  addChatMessage('system','系统频道已连接 · 战斗记录将在这里显示','alert');renderChat();syncHud();syncViewport();requestAnimationFrame(frame);
  // Reload between heroes to discard combat timers and transient effects from the old slot.
  const returning=window.sessionStorage?.getItem('dayless-return');
  if(returning){
    window.sessionStorage.removeItem('dayless-return');
    if(returning.endsWith('-preview'))phoneToggle.onclick?.();
    title.classList.add('ready');
    if(returning.startsWith('roles'))openRoster();
    else title.classList.add('exited');
  }

  function renderDraft({title,subtitle,choices,refreshes,canRefresh,canBack,canSkip,recommendation,highlight}){
    const slots=runSlots();
    const cards=choices.map(({action,tag,id,icon,name,level,description,detail,kind},i)=>{
      icon??=classSkillIcon(state.weapon,id);
      const imageIcon=typeof icon==='string',art=Array.isArray(icon)?icon.map(v=>v*100/6+'%').join(' '):id==null?'100% 66.6667%':`${(id+2)*100/6}% var(--weapon-y)`;
      const recommended=action===highlight;
      return `<button type="button" data-pick="${escapeHtml(action)}" class="draft-card ${kind}${recommended?' recommended':''}">
        <span class="draft-corner">${escapeHtml(tag)}${recommended?'<strong>推荐</strong>':''}<kbd>${i+1}</kbd></span>
        <i class="draft-emblem" aria-hidden="true" style="${imageIcon?`--branch-image:url('${icon}');--branch-size:100% 100%;--art:0% 0%`:`--art:${art}`}"></i>
        <b>${escapeHtml(name)}${level?` <small>Lv.${level}</small>`:''}</b>
        <span class="draft-copy">${escapeHtml(description)}</span>
        ${detail?`<span class="draft-detail">${escapeHtml(detail)}</span>`:''}
      </button>`;
    }).join('');
    const autoSkip=recommendation?.action==='skip';
    const timer=recommendation?`<p class="draft-hint"><b>${escapeHtml(recommendation.reason)}</b> · 超时自动${autoSkip?'跳过':'选择推荐'}</p>
      <div class="draft-timer" aria-hidden="true"><i></i></div>`:'';
    $('#draft').innerHTML=`<header><h2 tabindex="-1" autofocus>${escapeHtml(title)}</h2>${subtitle?`<p>${escapeHtml(subtitle)}</p>`:''}${timer}</header>
      <div class="draft-spread">${cards}</div>
      <footer>
        ${slots.length?`<span>已学${slots.map(s=>`<b>${escapeHtml(runSkillName(s))} <small>Lv.${s.level}</small></b>`).join('')}</span>`:''}
        ${canBack?'<button type="button" data-pick="back">返回</button>':''}
        ${canRefresh?`<button type="button" data-pick="refresh">刷新 <b>× ${refreshes}</b></button>`:''}
        ${canSkip?`<button type="button" data-pick="skip"${autoSkip?' class="recommended"':''}>${autoSkip?'推荐跳过':'跳过'}</button>`:''}
      </footer>`;
  }
})();
