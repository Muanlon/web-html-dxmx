(() => {
  'use strict';

  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const miniCanvas = document.querySelector('#miniMap');
  const miniCtx = miniCanvas.getContext('2d');
  const W = canvas.width, H = canvas.height, GROUND = 452, SAVE_KEY = 'core-adventure-v02';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const rects = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
  const pick = (a) => a[Math.floor(Math.random()*a.length)];
  const shuffle = (a) => {for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const escapeHtml = (text) => String(text).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const titleData={rookie:{name:'初来乍到',color:'#7fe2a4'},pathfinder:{name:'林地巡礼者',color:'#6ddcff'},skywalker:{name:'菌台行者',color:'#ffd66d'},eliteBronze:{name:'精英猎手 · 青铜',color:'#ff9d5c',tier:1},eliteSilver:{name:'精英猎手 · 白银',color:'#9ce8ff',tier:2},eliteGold:{name:'精英征服者 · 黄金',color:'#ffe36d',tier:3},eliteCrimson:{name:'灼界裁决者 · 绯红',color:'#ff6688',tier:4},eliteMythic:{name:'地心猎神 · 神话',color:'#e9a3ff',tier:5}};
  const iconData={leaf:{glyph:'✦',name:'菌光印记'},compass:{glyph:'⌖',name:'巡礼罗盘'},crystal:{glyph:'◆',name:'晶核徽记'},eliteBronze:{glyph:'♨',name:'灼根铜印'},eliteSilver:{glyph:'✹',name:'灼根银印'},eliteGold:{glyph:'♛',name:'灼根金印'},eliteCrimson:{glyph:'☄',name:'灼界绯印'},eliteMythic:{glyph:'✺',name:'猎神星印'},bountyBronze:{glyph:'◈',name:'赏金猎人徽章 · 青铜'},bountySilver:{glyph:'⟡',name:'赏金猎人徽章 · 白银'},bountyGold:{glyph:'✥',name:'赏金猎人徽章 · 黄金'},bountyCrimson:{glyph:'⛉',name:'赏金猎人徽章 · 绯红'},bountyMythic:{glyph:'⚜',name:'赏金猎人徽章 · 神话'}};
  const emoteData={wave:{glyph:'👋',name:'招呼'},mushroom:{glyph:'🍄',name:'菌菇庆祝'},cheer:{glyph:'✨',name:'晶光喝彩'}};
  const eliteMilestones=[{count:30,title:'eliteBronze',icon:'eliteBronze'},{count:100,title:'eliteSilver',icon:'eliteSilver'},{count:300,title:'eliteGold',icon:'eliteGold'},{count:500,title:'eliteCrimson',icon:'eliteCrimson'},{count:1000,title:'eliteMythic',icon:'eliteMythic'}];
  const bountyMilestones=[{count:30,icon:'bountyBronze'},{count:100,icon:'bountySilver'},{count:300,icon:'bountyGold'},{count:500,icon:'bountyCrimson'},{count:1000,icon:'bountyMythic'}];
  const eliteLocations=[{id:'settlement',name:'菌菇聚落',platforms:[1,2,3]},{id:'falls',name:'荧光菌瀑',platforms:[4,5,6]},{id:'outpost',name:'补给前哨',platforms:[7,8]}];
  const bountyDefs=[
    {id:'ember',name:'余烬追猎令',desc:'击败本次出现的灼根精英',gold:300,core:2,iron:12,spore:0,xp:180,reward:'300 金币 · 晶核 ×2 · 暗铁 ×12 · 180 EXP'},
    {id:'crystal',name:'晶核回收令',desc:'击败本次出现的灼根精英并回收晶核',gold:420,core:3,iron:0,spore:10,xp:220,reward:'420 金币 · 晶核 ×3 · 孢子 ×10 · 220 EXP'},
    {id:'deep',name:'地心高危悬赏',desc:'击败本次出现的灼根精英',gold:500,core:2,iron:8,spore:8,xp:300,reward:'500 金币 · 晶核 ×2 · 暗铁 ×8 · 孢子 ×8 · 300 EXP'}
  ];
  const chapterDefs=[
    {id:'verdant',name:'第一章 · 菌光深境',style:'菌光 / 腐化',boss:'腐根母体',sky:'#152b32',far:'#263e36',accent:'#76e6a4',subs:['荧孢林径','腐根峡谷','菌心深窟'],prefix:['荧孢','腐根','青苔','菌灯'],species:['菇兽','飞蛾','甲虫','藤灵']},
    {id:'ember',name:'第二章 · 熔脉遗城',style:'熔岩 / 遗迹',boss:'熔脉巨像',sky:'#3a201d',far:'#593127',accent:'#ff9859',subs:['赤铁矿廊','熔心遗址','炉心王座'],prefix:['熔甲','赤焰','灰烬','炉心'],species:['岩兽','火蝠','矿虫','傀儡']},
    {id:'tide',name:'第三章 · 沉潮空洞',style:'水晶 / 潮汐',boss:'渊潮女王',sky:'#112f3d',far:'#174e59',accent:'#65dcff',subs:['蓝晶水道','沉没圣堂','渊潮裂隙'],prefix:['潮鳞','蓝晶','深水','雾鳍'],species:['水灵','穴鱼','晶蟹','浮母']},
    {id:'storm',name:'第四章 · 雷云天井',style:'风暴 / 浮岛',boss:'裂空雷兽',sky:'#252849',far:'#38406a',accent:'#a9b8ff',subs:['风蚀悬桥','雷鸣天井','云巅祭坛'],prefix:['雷羽','风蚀','云脊','电弧'],species:['翼兽','云灵','雷蛛','浮鲸']},
    {id:'astral',name:'第五章 · 星核断层',style:'星界 / 虚空',boss:'星核吞噬者',sky:'#241735',far:'#3f2459',accent:'#e3a0ff',subs:['星砂断层','虚空王庭','星核终域'],prefix:['星壳','虚空','辉环','蚀光'],species:['星兽','影蛾','晶傀','噬灵']}
  ];
  const chapterOneThemes=[
    {name:'荧孢林径',style:'荧蓝孢光 / 湿润菌林',sky:'#102f38',far:'#1f4a43',ground:'#152b22',accent:'#71f0cf',haze:'rgba(65,224,203,.12)',prop:'spore',summary:'宽阔菌伞与荧露构成入门探索区，路线平缓、飞行怪较多。'},
    {name:'腐根峡谷',style:'赤腐根脉 / 断桥峡谷',sky:'#321d25',far:'#56342d',ground:'#2b211b',accent:'#ff9868',haze:'rgba(190,56,35,.15)',prop:'root',summary:'腐化根脉撕裂地层，窄桥、落差和装甲怪构成中段压力。'},
    {name:'菌心深窟',style:'紫晶菌核 / 共鸣深井',sky:'#211c3f',far:'#3b315c',ground:'#211d32',accent:'#bd9aff',haze:'rgba(121,82,224,.16)',prop:'crystal',summary:'晶簇与菌核共鸣的纵深区域，层数更高、法术怪与守卫更密集。'}
  ];
  const chapterOneMonsters={
    glowcap:{id:'verdant-glowcap',name:'荧帽菇兽',behavior:'mush',role:'近战',hp:1,damage:.9,speed:1,scale:.96,hue:0},
    lumenmoth:{id:'verdant-lumenmoth',name:'磷翼飞蛾',behavior:'moth',role:'飞行',hp:.82,damage:.9,speed:1.18,scale:.94,hue:0},
    dewbeetle:{id:'verdant-dewbeetle',name:'露甲菌虫',behavior:'mush',role:'装甲',hp:1.4,damage:1.02,speed:.76,scale:1.08,hue:35,damageTaken:.8},
    sporewisp:{id:'verdant-sporewisp',name:'孢光游灵',behavior:'moth',role:'迟缓',hp:1.05,damage:.88,speed:.9,scale:1.02,hue:55,statusAttack:'slow'},
    rootbeetle:{id:'verdant-rootbeetle',name:'腐根甲虫',behavior:'mush',role:'重甲',hp:1.62,damage:1.12,speed:.7,scale:1.14,hue:300,damageTaken:.72},
    vinewisp:{id:'verdant-vinewisp',name:'缚藤妖灵',behavior:'moth',role:'控制',hp:1.08,damage:1,speed:.88,scale:1.04,hue:270,statusAttack:'slow'},
    rotcharger:{id:'verdant-rotcharger',name:'赤苔冲兽',behavior:'mush',role:'突进',hp:1.18,damage:1.3,speed:1.32,scale:1.12,hue:315},
    acidmoth:{id:'verdant-acidmoth',name:'腐液蛾',behavior:'moth',role:'破甲',hp:.95,damage:1.18,speed:1.12,scale:1,hue:300,statusAttack:'armorBreak'},
    barkguard:{id:'verdant-barkguard',name:'枯木守卫',behavior:'mush',role:'守卫',hp:1.75,damage:1.06,speed:.64,scale:1.2,hue:25,damageTaken:.68},
    crystalwarden:{id:'verdant-crystalwarden',name:'晶孢守卫',behavior:'mush',role:'晶甲',hp:1.7,damage:1.16,speed:.72,scale:1.18,hue:85,damageTaken:.7},
    starspore:{id:'verdant-starspore',name:'星辉菌灵',behavior:'moth',role:'法术',hp:1.08,damage:1.32,speed:1.02,scale:1.06,hue:90},
    echojelly:{id:'verdant-echojelly',name:'共鸣浮菌',behavior:'moth',role:'迟缓',hp:1.22,damage:1.05,speed:.82,scale:1.12,hue:120,statusAttack:'slow'},
    prismcrawler:{id:'verdant-prismcrawler',name:'棱晶爬兽',behavior:'mush',role:'突进',hp:1.28,damage:1.28,speed:1.22,scale:1.08,hue:105}
  };
  const chapterOneMapPlans=[
    ['荧孢林径','荧露入口','horizontal',2,'glowcap','lumenmoth','荧露采集',5,'唤醒入口处的荧露孢子','开阔地面与低菌台'],
    ['荧孢林径','孢灯回廊','horizontal',3,'lumenmoth','sporewisp','孢灯巡护',6,'清除遮蔽孢灯的飞行生物','连续高低菌伞'],
    ['荧孢林径','菌伞台地','vertical',4,'glowcap','dewbeetle','菌伞净化',6,'登上菌伞台地并稳定生态','四层回环菌台'],
    ['荧孢林径','蓝露裂谷','vertical',5,'dewbeetle','lumenmoth','蓝露潮汐',7,'在潮汐前压制裂谷怪群','纵向湿壁与落水台'],
    ['荧孢林径','林径圣坛','horizontal',3,'sporewisp','glowcap','林径共生',7,'恢复林径圣坛的孢光循环','宽阔祭坛与双层侧台'],
    ['腐根峡谷','腐根前哨','horizontal',2,'rootbeetle','vinewisp','根潮前哨',6,'阻止腐根越过前哨','断裂根桥与防守区'],
    ['腐根峡谷','藤锁回廊','vertical',4,'vinewisp','rotcharger','藤锁解缚',7,'破除缠绕回廊的藤锁','狭长攀升通道'],
    ['腐根峡谷','赤苔断桥','horizontal',3,'rotcharger','barkguard','断桥突围',7,'击退占据断桥的冲兽','窄桥、缺口与侧台'],
    ['腐根峡谷','根须裂谷','vertical',6,'rootbeetle','acidmoth','根须暴动',8,'压制峡谷深处的暴动根群','六层交错根台'],
    ['腐根峡谷','腐液瀑径','horizontal',3,'acidmoth','vinewisp','腐液截流',8,'截断腐液瀑布的侵染源','瀑径长坡与避险高台'],
    ['腐根峡谷','枯木下层','vertical',5,'barkguard','rotcharger','枯木唤醒',8,'清理被腐化唤醒的枯木群','下沉井道与厚重木台'],
    ['腐根峡谷','峡谷根核','horizontal',3,'rootbeetle','acidmoth','根核封印',9,'重新封印峡谷根核','根核竞技场与环形侧台'],
    ['菌心深窟','晶孢入口','horizontal',3,'crystalwarden','starspore','晶孢校准',7,'校准入口晶簇的共鸣频率','晶簇坡面与三层平台'],
    ['菌心深窟','共鸣回廊','vertical',5,'starspore','echojelly','回声定位',8,'循着回声清除漂浮菌群','五层共鸣井道'],
    ['菌心深窟','紫晶菌台','horizontal',3,'crystalwarden','prismcrawler','紫晶守护',8,'保护尚未腐化的紫晶菌台','横向晶桥与防守高台'],
    ['菌心深窟','深窟晶井','vertical',7,'echojelly','prismcrawler','晶井共振',9,'稳定七层晶井的能量脉冲','七层纵向终局攀升'],
    ['菌心深窟','菌心祭坛','horizontal',3,'crystalwarden','starspore','菌心仪式',10,'完成首领战前的菌心净化','终章祭坛与对称战场']
  ];
  const activityTypes=['hunt','skill','climb','collect'];
  const activityTypeNames={hunt:'讨伐',skill:'技能共鸣',climb:'平台勘探',collect:'战利品回收'};
  const chapterOneMaps=chapterOneMapPlans.map((plan,index)=>{const [subName,name,orientation,layers,primary,secondary,activityName,goal,activityDesc,design]=plan,sub=chapterDefs[0].subs.indexOf(subName),local=chapterOneMapPlans.slice(0,index).filter(item=>item[0]===subName).length,theme=chapterOneThemes[sub],type=activityTypes[index%activityTypes.length],activityGoal=type==='hunt'?goal:type==='skill'?4+index%3:type==='climb'?Math.max(2,Math.min(layers-1,4)):6+(index%3)*2;return{id:`c1s${sub+1}m${local+1}`,chapter:0,sub,index:local,global:index,name:`${subName} · ${name}`,orientation,layers,minLevel:1+sub*8+local,maxLevel:10+sub*8+local,primary:chapterOneMonsters[primary],secondary:chapterOneMonsters[secondary],dominant:.72,seed:1100+index*17,theme,design,activity:{name:activityName,desc:activityDesc,type,goal:activityGoal,reward:index<5?'金币与孢子':index<12?'金币与暗铁':'金币与晶核'}};});
  const chapterOneSectionDefs=[
    {name:'林径点灯',requiredActivities:3,reward:'300金币 · 孢子×10 · 80 EXP'},
    {name:'峡谷断根',requiredActivities:4,reward:'500金币 · 暗铁×15 · 天赋点×1'},
    {name:'深窟共鸣',requiredActivities:3,reward:'700金币 · 晶核×3 · 稀有武器'}
  ];
  const seeded=(n)=>{const x=Math.sin(n*9283.17)*43758.5453;return x-Math.floor(x);};
  const fieldMaps=[...chapterOneMaps];let fieldIndex=chapterOneMaps.length;
  chapterDefs.slice(1).forEach((chapter,relativeChapterIndex)=>chapter.subs.forEach((sub,subIndex)=>{
    const chapterIndex=relativeChapterIndex+1;
    const count=5+((chapterIndex+subIndex*2)%4);
    for(let mapIndex=0;mapIndex<count;mapIndex++,fieldIndex++){
      const seed=(chapterIndex+1)*1000+(subIndex+1)*100+mapIndex,firstMap=chapterIndex===0&&subIndex===0&&mapIndex===0,vertical=!firstMap&&seeded(seed)>.68,layers=firstMap?2:vertical?3+Math.floor(seeded(seed+1)*6):2+Math.floor(seeded(seed+1)*2),group=Math.floor(fieldIndex/3),secondaryGroup=100+group;
      const monster=(g)=>({id:`${chapter.id}-${g}`,name:`${chapter.prefix[g%chapter.prefix.length]}${chapter.species[Math.floor(g/chapter.prefix.length)%chapter.species.length]}·${Math.floor(g/16)+1}`,behavior:g%3===1?'moth':'mush'});
      fieldMaps.push({id:`c${chapterIndex+1}s${subIndex+1}m${mapIndex+1}`,chapter:chapterIndex,sub:subIndex,index:mapIndex,global:fieldIndex,name:`${sub} · ${['入口','回廊','菌台','裂谷','瀑径','断桥','下层','深井'][mapIndex]}`,orientation:vertical?'vertical':'horizontal',layers,minLevel:1+chapterIndex*30+subIndex*8+mapIndex,maxLevel:10+chapterIndex*30+subIndex*8+mapIndex,primary:monster(group),secondary:monster(secondaryGroup),dominant:.72+seeded(seed+2)*.13,seed});
    }
  }));
  const fieldMapById=(id)=>fieldMaps.find(map=>map.id===id)||fieldMaps[0];

  const freshQuests=()=>({scouting:{status:'available',kills:0},armament:{status:'locked',gear:0},elite:{status:'locked',eliteKilled:false},boss:{status:'locked',bossKilled:false},jobTrial:{status:'locked'},gather:{status:'available',startIron:0},ecology:{status:'available',mush:0,moth:0},heights:{status:'available',platforms:[]},loot:{status:'available',gold:0,gear:0,potions:0},landmarks:{status:'available',marks:[]}});
  const fresh = () => ({
    level:1,xp:0,maxHp:100,hp:100,maxMp:100,mp:100,attack:14,defense:3,gold:0,iron:4,spore:2,core:0,
    weapon:'sword',element:'none',enhance:0,proficiency:1,talentPoints:1,talents:{power:0,vitality:0,element:0},
    unlockedSkills:1,jobs:{sword:false,staff:false,bow:false},jobUpgrades:{sword:false,staff:false,bow:false},routes:{sword:null,staff:null,bow:null},zone:'camp',checkpoint:false,bossDefeated:false,liberated:false,channel:1,lastChannelSwitchAt:0,eliteScheduleVersion:2,channels:{1:{eliteReady:false,eliteRespawnAt:Date.now()+7200000,eliteExpiresAt:0,eliteLocation:null,bounty:null},2:{eliteReady:false,eliteRespawnAt:Date.now()+7800000+Math.random()*6000000,eliteExpiresAt:0,eliteLocation:null,bounty:null}},
    auto:false,autoMode:'map',mapDeathLog:{},eliteKills:0,bountiesCompleted:0,bountyDaily:{date:'',count:0},blueprints:['雾钢长剑'],codex:Object.fromEntries([...Object.values(chapterOneMonsters).map(monster=>monster.name),'灼根精英','腐根母体'].map(name=>[name,false])),
    achievements:[],inventory:{potion:3},equipment:{weapon:null,armor:null,charm:null},gear:[],gearSeq:1,quests:freshQuests(),nextRegionUnlocked:false,jobPermit:false,questStage:0,
    playerName:'地心旅人',fieldMapId:'c1s1m1',unlockedFieldMaps:['c1s1m1'],visitedFieldMaps:[],fieldKills:{},mapActivities:{},chapterOneRewards:[],bossCleared:[],activeBossChapter:0,cosmetics:{titles:['rookie'],icons:['leaf'],emotes:['wave'],title:'rookie',icon:'leaf'}
  });
  let state = fresh(),loadedState={};
  try { loadedState=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}');state = {...state,...loadedState}; } catch(_) {}
  state.jobs={sword:false,staff:false,bow:false,...state.jobs};
  state.jobUpgrades={sword:false,staff:false,bow:false,...state.jobUpgrades};
  state.routes={sword:null,staff:null,bow:null,...state.routes};
  state.inventory={potion:3,...state.inventory};
  state.codex={...Object.fromEntries([...Object.values(chapterOneMonsters).map(monster=>monster.name),'灼根精英','腐根母体'].map(name=>[name,false])),...(state.codex||{})};
  state.equipment={weapon:null,armor:null,charm:null,...state.equipment};
  state.gear=Array.isArray(state.gear)?state.gear:[];state.gearSeq=state.gearSeq||1;
  state.eliteKills=Math.max(0,Number(state.eliteKills)||0);
  state.bountiesCompleted=Math.max(0,Number(state.bountiesCompleted)||0);
  state.channel=state.channel===2?2:1;state.lastChannelSwitchAt=Math.max(0,Number(state.lastChannelSwitchAt)||0);
  const scheduleMigrating=loadedState.eliteScheduleVersion!==2;if(!loadedState.channels){state.channels={1:{eliteReady:state.checkpoint?!!state.eliteReady:true,eliteRespawnAt:Number(state.eliteRespawnAt)||0,bounty:state.bounty||null},2:{eliteReady:false,eliteRespawnAt:0,bounty:null}};}
  [1,2].forEach(id=>{const line=state.channels[id]||{},ready=!!line.eliteReady,initialRespawn=Date.now()+7200000+(id===2?600000+Math.random()*6000000:0);state.channels[id]={eliteReady:ready,eliteRespawnAt:scheduleMigrating&&!ready?initialRespawn:Math.max(0,Number(line.eliteRespawnAt)||0),eliteExpiresAt:scheduleMigrating&&ready?Date.now()+1800000:Math.max(0,Number(line.eliteExpiresAt)||0),eliteLocation:line.eliteLocation||null,bounty:line.bounty||null};if(ready&&!state.channels[id].eliteLocation)state.channels[id].eliteLocation=pick(eliteLocations).id;if(state.channels[id].bounty&&!bountyDefs.some(def=>def.id===state.channels[id].bounty.id))state.channels[id].bounty=null;const location=eliteLocations.find(item=>item.id===state.channels[id].eliteLocation);if(state.channels[id].bounty&&!state.channels[id].bounty.location&&location)state.channels[id].bounty.location=`腐根林地 · 通道${id} · ${location.name}`;});state.eliteScheduleVersion=2;
  const bountyDate=new Date().toLocaleDateString('en-CA');state.bountyDaily=state.bountyDaily?.date===bountyDate?state.bountyDaily:{date:bountyDate,count:0};state.bountyDaily.count=clamp(Math.max(0,Number(state.bountyDaily.count)||0),0,3);
  state.playerName=typeof state.playerName==='string'&&state.playerName.trim()?state.playerName.trim().slice(0,12):'地心旅人';
  state.fieldMapId=fieldMapById(state.fieldMapId).id;state.unlockedFieldMaps=Array.isArray(state.unlockedFieldMaps)?state.unlockedFieldMaps.filter(id=>fieldMaps.some(map=>map.id===id)):[];if(!state.unlockedFieldMaps.includes('c1s1m1'))state.unlockedFieldMaps.unshift('c1s1m1');state.visitedFieldMaps=Array.isArray(state.visitedFieldMaps)?state.visitedFieldMaps.filter(id=>fieldMaps.some(map=>map.id===id)):[];state.fieldKills=state.fieldKills&&typeof state.fieldKills==='object'?state.fieldKills:{};state.mapActivities=state.mapActivities&&typeof state.mapActivities==='object'?state.mapActivities:{};state.chapterOneRewards=Array.isArray(state.chapterOneRewards)?state.chapterOneRewards.filter(index=>[0,1,2].includes(index)):[];state.bossCleared=Array.isArray(state.bossCleared)?state.bossCleared.filter(id=>chapterDefs.some(chapter=>chapter.id===id)):[];state.activeBossChapter=clamp(Number(state.activeBossChapter)||0,0,chapterDefs.length-1);
  state.autoMode=state.autoMode==='progress'?'progress':'map';state.mapDeathLog=state.mapDeathLog&&typeof state.mapDeathLog==='object'?state.mapDeathLog:{};
  state.cosmetics={titles:['rookie'],icons:['leaf'],emotes:['wave'],title:'rookie',icon:'leaf',...state.cosmetics};
  ['titles','icons','emotes'].forEach(key=>{if(!Array.isArray(state.cosmetics[key]))state.cosmetics[key]=[];});
  if(!state.cosmetics.titles.includes('rookie'))state.cosmetics.titles.unshift('rookie');if(!state.cosmetics.icons.includes('leaf'))state.cosmetics.icons.unshift('leaf');if(!state.cosmetics.emotes.includes('wave'))state.cosmetics.emotes.unshift('wave');
  const eliteCosmeticIds=eliteMilestones.map(item=>item.title);state.cosmetics.titles=state.cosmetics.titles.filter(id=>!eliteCosmeticIds.includes(id));state.cosmetics.icons=state.cosmetics.icons.filter(id=>!eliteCosmeticIds.includes(id));
  eliteMilestones.forEach(item=>{if(state.eliteKills>=item.count){state.cosmetics.titles.push(item.title);state.cosmetics.icons.push(item.icon);}});if(!state.cosmetics.titles.includes(state.cosmetics.title))state.cosmetics.title='rookie';if(!state.cosmetics.icons.includes(state.cosmetics.icon))state.cosmetics.icon='leaf';
  const bountyIconIds=bountyMilestones.map(item=>item.icon);state.cosmetics.icons=state.cosmetics.icons.filter(id=>!bountyIconIds.includes(id));bountyMilestones.forEach(item=>{if(state.bountiesCompleted>=item.count)state.cosmetics.icons.push(item.icon);});if(!state.cosmetics.icons.includes(state.cosmetics.icon))state.cosmetics.icon='leaf';
  const questDefaults=freshQuests();state.quests=state.quests||questDefaults;Object.keys(questDefaults).forEach(id=>state.quests[id]={...questDefaults[id],...state.quests[id]});
  if(state.quests.scouting.status==='claimed'&&state.quests.armament.status==='locked')state.quests.armament.status='claimed';
  if(state.liberated){state.quests.scouting.status=state.quests.armament.status=state.quests.elite.status=state.quests.boss.status='claimed';if(state.quests.jobTrial.status==='locked')state.quests.jobTrial.status='available';state.nextRegionUnlocked=true;}
  if(Object.values(state.jobs).some(Boolean)){state.jobPermit=true;state.quests.jobTrial.status='claimed';}
  const legacyCosmetics={gather:['emotes','cheer'],ecology:['emotes','mushroom'],heights:['titles','skywalker'],loot:['icons','crystal'],landmarks:['titles','pathfinder']};
  Object.entries(legacyCosmetics).forEach(([quest,[kind,id]])=>{if(state.quests[quest].status==='claimed'&&!state.cosmetics[kind].includes(id))state.cosmetics[kind].push(id);});
  if(state.quests.landmarks.status==='claimed'&&!state.cosmetics.icons.includes('compass'))state.cosmetics.icons.push('compass');

  const player = {x:120,y:GROUND-60,w:38,h:60,vx:0,vy:0,dir:1,onGround:false,platformId:0,autoAirDir:1,autoLandingX:null,autoJumpCd:0,autoTarget:null,autoTargetTime:0,autoFailed:new Set(),autoSkillDelay:0,autoMoveDir:0,autoPendingDir:0,autoPendingTime:0,autoTurnCd:0,inv:0,dash:0,dashCd:0,dashDir:1,attackCd:0,attackTime:0,animTime:0,coyote:0,jumpBuffer:0,stepCd:0,buffCd:0,lastCombatAt:0,emote:null,emoteTime:0,skillCd:[0,0,0,0,0],buffs:{attack:0,defense:0,xp:0,swordFury:0,staffGrace:0,bowFocus:0,eliteBlessing:0,weakness:0,lost:0,slow:0,armorBreak:0}};
  let keys = {}, mobileInput={left:false,right:false}, camera=0, cameraY=0, attacks=[], effects=[], enemies=[], particles=[], drops=[], respawns=[], damageNumbers=[], starfallUltimate=null, zoneWidth=3600, zoneHeight=H, last=0, running=false, toastTimer=0, nearby='', shake=0, buffSignature='', eliteTimerSignature='', autoAdvanceTimer=0,uiTick=0,miniMapTick=0,miniMapDue=true,idleDrawAt=0;
  const sceneGradients={zone:null,sky:null,mist:null,vignette:null};
  const audio=window.GameAudio;
  const soundAt=(name,x,type,volume=1)=>{const distance=Math.abs(x-(camera+W/2));if(distance>W*1.15)return;audio.sfx(name,{type,pan:clamp((x-camera-W/2)/(W*.55),-1,1),volume:volume*clamp(1-distance/(W*1.25),.12,1)});};
  const chatChannels={all:[],system:[],world:[],friends:[],nearby:[],guild:[]};
  let activeChatChannel='all';
  const loadArt = (src) => { const image=new Image(); image.src=src; return image; };
  const art = {
    far:loadArt('assets/bg-far-v4.png'), mid:loadArt('assets/bg-mid-v4.png'), near:loadArt('assets/bg-near-v4.png'),
    ground:loadArt('assets/ground-tile-v4.png'), platform:loadArt('assets/platform-v3.png'),
    hero:loadArt('assets/hero-sheet-v7.png'),staffHero:loadArt('assets/hero-staff-v7.png'),bowHero:loadArt('assets/hero-bow-v7.png'),enemy:loadArt('assets/enemy-sheet-v4.png'),boss:loadArt('assets/boss-v3.png'),npcGuide:loadArt('assets/npc-guide-v1.png'),npcMerchant:loadArt('assets/npc-merchant-v1.png'),npcSmith:loadArt('assets/npc-smith-v1.png'),npcHunter:loadArt('assets/npc-hunter-v1.png')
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

  function buildFieldLayout(map){
    const ps=[];
    if(map.orientation==='horizontal'){
      zoneWidth=3200+Math.floor(seeded(map.seed+3)*900);zoneHeight=H;ps.push({x:-40,y:GROUND,w:zoneWidth+80,h:120,kind:'ground'});
      for(let layer=1;layer<map.layers;layer++){const y=GROUND-layer*(map.sub===1?98:92),start=map.chapter===0&&map.sub===1?130+layer*170:180+layer*120,step=map.chapter===0&&map.sub===1?470:360;for(let x=start;x<zoneWidth-160;x+=step+Math.floor(seeded(map.seed+x)*150))ps.push({x,y,w:(map.chapter===0&&map.sub===1?210:260)+Math.floor(seeded(map.seed+x+1)*150),h:76});}
    }else{
      zoneWidth=1500+Math.floor(seeded(map.seed+3)*420);zoneHeight=H+(map.layers-2)*115;const groundY=zoneHeight-88;ps.push({x:-40,y:groundY,w:zoneWidth+80,h:120,kind:'ground'});
      for(let layer=1;layer<map.layers;layer++){const y=groundY-layer*95,x=map.chapter===0&&map.sub===2?(layer%2?110:zoneWidth-590):(layer%2?120:520),width=map.chapter===0&&map.sub===1?390:480;ps.push({x,y,w:width,h:76});if(layer%3===0)ps.push({x:zoneWidth/2-210,y:y+42,w:360,h:76});}
    }
    zonePlatforms.forest=ps;
  }

  function platforms(zone=state.zone){ return zonePlatforms[zone]||zonePlatforms.forest; }
  function basePlatformAt(zone,x){
    const hits=platforms(zone).filter(p=>x>=p.x&&x<=p.x+p.w).sort((a,b)=>b.y-a.y);
    return hits[0]||platforms(zone)[0];
  }
  function platformAt(zone,x,y){
    return platforms(zone).find(p=>x>=p.x&&x<=p.x+p.w&&Math.abs(p.y-y)<3)||basePlatformAt(zone,x);
  }
  function horizontalGap(a,b){return Math.max(0,Math.max(a.x,b.x)-Math.min(a.x+a.w,b.x+b.w));}
  function platformCenter(p){return p.x+p.w/2;}
  function takeoffPoint(from,to){const overlapLeft=Math.max(from.x,to.x),overlapRight=Math.min(from.x+from.w,to.x+to.w);if(overlapLeft<overlapRight)return clamp(platformCenter(to),overlapLeft+24,overlapRight-24);return platformCenter(to)>platformCenter(from)?from.x+from.w-28:from.x+28;}
  function platformRoute(start,goal,startX=player.x+player.w/2,goalX=startX,range=0){
    if(start===goal)return{path:[start],cost:Math.max(0,Math.abs(goalX-startX)-range)};const ps=platforms(),cost=ps.map(()=>Infinity),position=ps.map(platformCenter),previous=ps.map(()=>-1),open=new Set(ps.map((_,i)=>i));cost[start]=0;position[start]=startX;
    while(open.size){let from=-1;open.forEach(i=>{if(from<0||cost[i]<cost[from])from=i;});if(from<0||!Number.isFinite(cost[from]))break;open.delete(from);if(from===goal)break;const a=ps[from];for(const to of open){const b=ps[to],rise=a.y-b.y,fall=b.y-a.y,gap=horizontalGap(a,b),reachable=rise>0?rise<=105&&gap<=145:fall>0?fall<=210&&gap<=80:gap<=140;if(!reachable)continue;const transition=takeoffPoint(a,b),landing=clamp(transition,b.x+35,b.x+b.w-35),next=cost[from]+Math.abs(position[from]-transition)+Math.abs(a.y-b.y)*1.15+48;if(next>=cost[to])continue;cost[to]=next;position[to]=landing;previous[to]=from;}}
    if(!Number.isFinite(cost[goal]))return{path:[],cost:Infinity};const path=[];for(let node=goal;node>=0;node=previous[node])path.unshift(node);return{path,cost:cost[goal]+Math.max(0,Math.abs(goalX-position[goal])-range)};
  }

  const maps = {
    camp:{name:'地表营地',minLevel:1,maxLevel:10,sky:'#122e36',far:'#173b37',ground:'#182921'},
    forest:{name:state.liberated?'复苏的腐根林地':'腐根林地',minLevel:1,maxLevel:30,sky:state.liberated?'#19483d':'#152b32',far:state.liberated?'#236044':'#263e36',ground:'#18271f'},
    boss:{name:'腐根巢穴',minLevel:25,maxLevel:40,sky:'#281f2d',far:'#3b2632',ground:'#20191e'}
  };
  const campNpcs=[{id:'guide',x:190,name:'向导 · 莉亚',panel:'missions',color:'#77e6a3'},{id:'merchant',x:385,name:'补给官 · 诺拉',panel:'shop',color:'#f1c95e'},{id:'smith',x:560,name:'锻造师 · 布隆',panel:'forge',color:'#ef865d'},{id:'hunter',x:735,name:'猎魔人 · 维克',panel:'hunter',color:'#ff6f6f'}];
  const nearbyNpc=()=>state.zone==='camp'?campNpcs.find(npc=>Math.abs(player.x+player.w/2-npc.x)<58):null;
  const weaponData = {
    sword:{name:'雾钢长剑',range:82,preferred:62,min:42,color:'#bce9da'},
    staff:{name:'孢光法杖',range:210,preferred:165,min:112,color:'#72e6ff'},
    bow:{name:'风痕弓',range:290,preferred:235,min:158,color:'#f3d879'}
  };
  const weaponSkills={sword:['裂空','剑潮','旋刃','踏月','天穹断界'],staff:['孢光弹','藤脉爆发','星辉环','星陨','星界坠灭'],bow:['穿云箭','连射','箭雨','后跃射','苍穹箭域']};
  const weaponSkillIcons={sword:['◒','≈','⟲','➤','✹'],staff:['✦','♒','⊛','☄','✺'],bow:['➶','≋','☄','↶','✧']};
  const jobNames={sword:'剑圣',staff:'星咏者',bow:'风行者'};
  const buffData={sword:{name:'战意沸腾',icon:'♨',cost:24},staff:{name:'星泉祝福',icon:'✣',cost:24},bow:{name:'疾风专注',icon:'✧',cost:24}};
  const routeData={sword:[['melee','高伤近战','攻击 +8，近战斩击强化'],['control','控制远程','普攻转为减速剑气']],staff:[['burst','高爆发','法术攻击 +8'],['support','控制回复','技能附加控制，祝福回复强化']],bow:[['burst','爆发','攻击 +8'],['speed','高速','普攻速度大幅提升']]};
  const skillCosts=[12,20,28,36,54],skillCooldowns=[3,5,7,9,180];
  const xpNeeded=(level)=>Math.round(level<100?500*Math.pow(1.045,level-1):500*Math.pow(1.045,98)*2*Math.pow(1.07,level-100));
  const mapXpMultiplier=()=>{if(state.zone==='camp')return 1;const over=state.level-(maps[state.zone]?.maxLevel||state.level);return over>20?.05:over>=10?.5:over>=5?.8:1;};
  const potionData={hp:{color:'#ff6682',glyph:'♥',name:'生命药水'},mp:{color:'#5aa9ff',glyph:'◆',name:'魔力药水'},attack:{color:'#ff9b52',glyph:'⚔',name:'猛攻药水'},defense:{color:'#65dfae',glyph:'⬟',name:'守护药水'},exp:{color:'#d681ff',glyph:'✦',name:'经验药水'},xp:{color:'#ffe36e',glyph:'×2',name:'双倍经验药水'}};
  const gearQualities={common:{name:'普通',color:'#a9beb5',mult:1,value:22,salvage:1},uncommon:{name:'精良',color:'#67dc91',mult:1.35,value:45,salvage:2},rare:{name:'稀有',color:'#66a9ff',mult:1.8,value:90,salvage:4},epic:{name:'史诗',color:'#d787ff',mult:2.5,value:180,salvage:7}};
  const gearSlots={weapon:{name:'武器',icon:'⚔'},armor:{name:'防具',icon:'⬟'},charm:{name:'护符',icon:'✦'}};
  const weaponGear={sword:['雾钢短刃','腐根长剑'],staff:['菌辉法杖','星纹枝杖'],bow:['风痕猎弓','晶羽长弓']};
  const skillNames=()=>weaponSkills[state.weapon];
  const hasJob=()=>state.jobs[state.weapon];
  const jobSkillUpgraded=()=>state.jobUpgrades[state.weapon];
  const skillAvailable=(i)=>i<4?i<state.unlockedSkills:i===4&&hasJob();
  const activeRoute=()=>state.routes[state.weapon];
  const activeRange=()=>state.weapon==='sword'&&activeRoute()==='control'?230:weaponData[state.weapon].range;
  const skillCost=(i)=>Math.ceil(skillCosts[i]*(state.weapon==='staff'&&activeRoute()==='support'?.8:1));
  const buffActive=()=>player.buffs[state.weapon==='sword'?'swordFury':state.weapon==='staff'?'staffGrace':'bowFocus']>0;
  const gearStat=(gear,key)=>{if(!gear)return 0;const perLevel=gear.slot==='weapon'?(key==='attack'?2:0):gear.slot==='armor'?(key==='defense'?1:0):1;return (gear[key]||0)+(gear.enhance||0)*perLevel;};
  const equippedAttack=()=>Object.values(state.equipment).reduce((n,g)=>n+gearStat(g,'attack'),0);
  const equippedDefense=()=>Object.values(state.equipment).reduce((n,g)=>n+gearStat(g,'defense'),0);
  function createGear(slot,quality='common',weapon=state.weapon,level=state.level){
    const q=gearQualities[quality],scale=1+Math.min(150,Math.max(1,level)-1)*.035,base=slot==='weapon'?6:slot==='armor'?4:2,attack=slot==='armor'?0:Math.max(1,Math.round(base*scale*q.mult)),defense=slot==='weapon'?0:Math.max(1,Math.round(base*scale*q.mult));
    const names=slot==='weapon'?weaponGear[weapon]:slot==='armor'?['菌纤护甲','晶壳战衣']:['孢光护符','地心星坠'];
    return {id:`gear-${Date.now()}-${state.gearSeq++}`,slot,quality,weapon:slot==='weapon'?weapon:null,name:pick(names),icon:slot==='weapon'?{sword:'⚔',staff:'✦',bow:'➶'}[weapon]:gearSlots[slot].icon,attack,defense,enhance:0,value:Math.round(q.value*scale)};
  }
  function gearScore(gear){return gearStat(gear,'attack')*2+gearStat(gear,'defense');}
  function rollQuality(type){const r=Math.random();if(type==='boss')return r<.55?'epic':'rare';if(type==='elite')return r<.28?'epic':r<.78?'rare':'uncommon';return r<.08?'rare':r<.35?'uncommon':'common';}
  const questDefs={
    scouting:{type:'主线',name:'荧孢林径 · 点亮前路',desc:'击败 5 只荧孢林径普通怪物',reward:'120 金币 · 60 EXP'},
    armament:{type:'主线',name:'腐根峡谷 · 战备成长',desc:'击杀怪物并拾取 1 件掉落装备',reward:'精良护符 · 120 金币'},
    elite:{type:'主线',name:'菌心深窟 · 夺回补给点',desc:'击败灼根精英并激活补给点',reward:'稀有防具 · 180 金币'},
    boss:{type:'主线',name:'第一章终幕 · 腐根源头',desc:'完成区域探索，击败腐根母体并解放菌光深境',reward:'史诗武器 · 350 金币'},
    jobTrial:{type:'主线',name:'百级转职试炼',desc:'完成区域主线并达到 100 级，取得转职资格',reward:'转职资格 · 300 金币'},
    gather:{type:'支线',name:'腐根峡谷 · 前哨补给',desc:'在第一章探索地图收集 20 个暗铁',reward:'晶核 ×1 · 药剂 ×2 · 150 金币 · 表情「晶光喝彩」'},
    ecology:{type:'支线',name:'荧孢林径 · 生态调查',desc:'击败 3 只地栖怪物与 3 只飞行怪物',reward:'稀有护符 · 晶核 ×1 · 120 EXP · 表情「菌菇庆祝」'},
    heights:{type:'支线',name:'菌心深窟 · 晶井勘探',desc:'登上 3 个不同的高层平台',reward:'天赋点 ×1 · 生命上限 +20 · 150 EXP · 称号「菌台行者」'},
    loot:{type:'支线',name:'三境战利品研究',desc:'拾取 50 金币、1 件装备与 2 瓶药水',reward:'稀有武器 · 晶核 ×1 · 250 金币 · 图标「晶核徽记」'},
    landmarks:{type:'支线',name:'菌光深境巡礼',desc:'发现菌菇聚落、荧光菌瀑、补给前哨和巢穴入口',reward:'稀有防具 · 天赋点 ×1 · 魔力上限 +15 · 称号「林地巡礼者」· 图标「巡礼罗盘」'}
  };
  const mainQuestOrder=['scouting','armament','elite','boss','jobTrial'],sideQuestOrder=['landmarks','gather','ecology','heights','loot'],questOrder=[...mainQuestOrder,...sideQuestOrder];
  function questProgress(id){const q=state.quests[id];if(id==='scouting')return [Math.min(5,q.kills||0),5];if(id==='armament')return [Math.min(1,q.gear||0),1];if(id==='elite')return [(q.eliteKilled?1:0)+(state.checkpoint?1:0),2];if(id==='boss')return [state.liberated?1:0,1];if(id==='jobTrial')return [state.level>=100?1:0,1];if(id==='gather')return [q.status==='available'?0:Math.min(20,Math.max(0,state.iron-(q.startIron||0))),20];if(id==='ecology')return [Math.min(3,q.mush||0)+Math.min(3,q.moth||0),6];if(id==='heights')return [Math.min(3,(q.platforms||[]).length),3];if(id==='loot')return [(q.gold>=50?1:0)+(q.gear>=1?1:0)+(q.potions>=2?1:0),3];if(id==='landmarks')return [Math.min(4,(q.marks||[]).length),4];return [0,1];}
  function questMetric(id){const q=state.quests[id],[value,total]=questProgress(id);if(id==='ecology')return `菇兽 ${Math.min(3,q.mush||0)}/3 · 飞蛾 ${Math.min(3,q.moth||0)}/3`;if(id==='loot')return `金币 ${Math.min(50,q.gold||0)}/50 · 装备 ${Math.min(1,q.gear||0)}/1 · 药水 ${Math.min(2,q.potions||0)}/2`;return `${value}/${total}`;}
  function refreshQuests(){questOrder.forEach(id=>{const q=state.quests[id];if(q.status!=='active')return;const [value,total]=questProgress(id);if(value>=total){q.status='ready';notify(`任务完成 · ${questDefs[id].name}`);addChatMessage('system',`任务可提交 · ${questDefs[id].name}`,'xp');}});syncHud();}
  function acceptQuest(id){const q=state.quests[id];if(q.status!=='available')return;q.status='active';if(id==='gather')q.startIron=state.iron;notify(`已接取任务 · ${questDefs[id].name}`);refreshQuests();save(false);}
  function unlockCosmetic(kind,id){const key=kind==='title'?'titles':kind==='icon'?'icons':'emotes';if(!state.cosmetics[key].includes(id))state.cosmetics[key].push(id);}
  function claimQuest(id){const q=state.quests[id];if(q.status!=='ready')return;q.status='claimed';if(id==='scouting'){state.gold+=120;gainXp(60);state.quests.armament.status='available';state.questStage=Math.max(1,state.questStage);}if(id==='armament'){state.gold+=120;state.gear.push(createGear('charm','uncommon',state.weapon,state.level));state.quests.elite.status='available';state.questStage=Math.max(2,state.questStage);}if(id==='elite'){state.gold+=180;state.gear.push(createGear('armor','rare',state.weapon,state.level));state.quests.boss.status='available';state.questStage=Math.max(3,state.questStage);}if(id==='boss'){state.gold+=350;state.gear.push(createGear('weapon','epic',state.weapon,state.level));state.quests.jobTrial.status='available';state.nextRegionUnlocked=true;state.questStage=4;}if(id==='jobTrial'){state.gold+=300;state.jobPermit=true;state.questStage=5;}if(id==='gather'){state.gold+=150;state.inventory.potion+=2;state.core+=1;unlockCosmetic('emote','cheer');}if(id==='ecology'){state.core+=1;state.gear.push(createGear('charm','rare',state.weapon,state.level));gainXp(120);unlockCosmetic('emote','mushroom');}if(id==='heights'){state.talentPoints+=1;state.maxHp+=20;state.hp+=20;gainXp(150);unlockCosmetic('title','skywalker');}if(id==='loot'){state.gold+=250;state.core+=1;state.gear.push(createGear('weapon','rare',state.weapon,state.level));unlockCosmetic('icon','crystal');}if(id==='landmarks'){state.talentPoints+=1;state.maxMp+=15;state.mp+=15;state.gear.push(createGear('armor','rare',state.weapon,state.level));unlockCosmetic('title','pathfinder');unlockCosmetic('icon','compass');}audio.sfx('level');notify(`领取任务奖励 · ${questDefs[id].reward}`);addChatMessage('system',`任务完成 · ${questDefs[id].name}`,'xp');syncHud();save(false);}

  function save(show=true){
    localStorage.setItem(SAVE_KEY,JSON.stringify(state));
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
    $$('.chat-tabs button').forEach(button=>button.classList.toggle('active',button.dataset.chatChannel===activeChatChannel));const system=activeChatChannel==='system',input=$('#chatInput'),submit=$('#chatForm button');input.disabled=submit.disabled=system;input.placeholder=system?'系统频道仅显示冒险记录':activeChatChannel==='all'?'输入综合频道消息':'输入本地频道消息';
  }
  function addDamageNumber(x,y,value,critical=false,taken=false){damageNumbers.push({x,y,value:Math.max(1,Math.round(value)),critical,taken,life:1,maxLife:1,vy:critical?-52:-40,drift:(Math.random()-.5)*14});if(damageNumbers.length>40)damageNumbers.splice(0,damageNumbers.length-40);}
  function criticalChance(){if(state.weapon==='bow'&&activeRoute()==='burst')return .22;if(state.weapon==='sword'&&activeRoute()==='melee')return .18;return .12;}
  function channelState(){return state.channels[state.channel];}
  function refreshChannelElite(line=channelState(),channel=state.channel){const now=Date.now();if(line.eliteReady&&line.eliteExpiresAt&&now>=line.eliteExpiresAt){line.eliteReady=false;line.eliteExpiresAt=0;line.eliteRespawnAt=now+7200000;if(line.bounty&&['available','active'].includes(line.bounty.status))line.bounty.status='expired';if(channel===state.channel){enemies=enemies.filter(e=>e.type!=='elite');syncHud();}save(false);return;}if(!line.eliteReady&&line.eliteRespawnAt&&now>=line.eliteRespawnAt){line.eliteReady=true;line.eliteRespawnAt=0;line.eliteExpiresAt=now+1800000;line.eliteLocation=pick(eliteLocations).id;issueBounty(line,channel);save(false);}}
  function renderChannelSwitch(){const button=$('#channelSwitch'),cooldown=Math.max(0,15000-(Date.now()-state.lastChannelSwitchAt)),inCombat=Date.now()-player.lastCombatAt<5000;button.textContent=inCombat?`通道${state.channel} · 战斗中`:cooldown?`通道${state.channel} · ${Math.ceil(cooldown/1000)}s`:`通道${state.channel}`;button.classList.toggle('locked',inCombat||cooldown>0);button.setAttribute('aria-label',`当前通道${state.channel}，点击切换至通道${state.channel===1?2:1}`);button.title=inCombat?'脱离战斗 5 秒后可以切换':cooldown?`切线冷却剩余 ${Math.ceil(cooldown/1000)} 秒`:`切换至通道${state.channel===1?2:1}`;}
  function switchChannel(){const now=Date.now(),combatLeft=5000-(now-player.lastCombatAt),cooldown=15000-(now-state.lastChannelSwitchAt);if(combatLeft>0){notify(`战斗中无法切线 · ${Math.ceil(combatLeft/1000)} 秒后重试`);return;}if(cooldown>0){notify(`切线冷却中 · 剩余 ${Math.ceil(cooldown/1000)} 秒`);return;}const x=player.x;state.channel=state.channel===1?2:1;state.lastChannelSwitchAt=now;state.auto=false;refreshChannelElite();enterZone(state.zone,x,false);addChatMessage('system',`已切换至通道${state.channel}`);notify(`已切换至通道${state.channel}`);}
  function syncHud(){
    $('#hpBar').style.width=`${100*state.hp/state.maxHp}%`; $('#hpText').textContent=`${Math.ceil(state.hp)} / ${state.maxHp}`;
    $('#mpBar').style.width=`${100*state.mp/state.maxMp}%`; $('#mpText').textContent=`${Math.floor(state.mp)} / ${state.maxMp}`;
    const need=xpNeeded(state.level); $('#xpBar').style.width=`${clamp(100*state.xp/need,0,100)}%`; $('#xpText').textContent=`${Math.floor(state.xp).toLocaleString()} / ${need.toLocaleString()} EXP`; $('#levelText').textContent=state.level;
    const map=maps[state.zone],xpRate=mapXpMultiplier(),xpPercent=Math.round(xpRate*100);$('#zoneText').textContent=map.name;$('#miniMapZone').textContent=map.name;$('#mapLevel').textContent=`推荐 Lv.${map.minLevel}–${map.maxLevel}`;const xpBadge=$('#xpRateBadge');xpBadge.textContent=`地图经验 ${xpPercent}%`;xpBadge.className=`xp-rate-badge rate-${xpPercent}`;$('#zoneGrade').textContent=state.zone==='camp'?'安全区 · 菌光生态':state.zone==='boss'?'独立猎魔场 · 高危':`探索区 · ${chapterDefs[activeFieldMap().chapter].style}`;const returnBtn=$('#returnCampBtn');returnBtn.disabled=state.zone==='camp';returnBtn.title=state.zone==='camp'?'当前已在营地':'立即返回地表营地';
    const routeControls=$('#mapRouteControls'),currentField=state.zone==='forest'?activeFieldMap():null,previousField=currentField?adjacentFieldMap(currentField,-1):null,nextField=currentField?adjacentFieldMap(currentField,1):null;routeControls.classList.toggle('hidden',!currentField);$('#prevMapBtn').disabled=!previousField||!state.unlockedFieldMaps.includes(previousField.id);$('#prevMapBtn').textContent=previousField?`‹ ${previousField.name.split(' · ')[1]}`:'‹ 本章起点';$('#nextMapBtn').disabled=!nextField;$('#nextMapBtn').textContent=nextField?`${state.unlockedFieldMaps.includes(nextField.id)?nextField.name.split(' · ')[1]:`解锁 ${Math.min(8,state.fieldKills[currentField.id]||0)}/8`} ›`:'本章终点 ›';
    $('#goldText').textContent=state.gold;
    renderBuffs();
    $$('.skill').forEach((b,i)=>{if(i===4)b.classList.toggle('hidden',!hasJob());b.classList.toggle('locked',!skillAvailable(i));b.classList.toggle('no-mana',state.mp<skillCost(i));b.querySelector('b').textContent=skillNames()[i];b.dataset.icon=weaponSkillIcons[state.weapon][i];b.title=`${skillNames()[i]} · 消耗 ${skillCost(i)} MP · 冷却 ${skillCooldowns[i]} 秒`;});
    const buff=buffData[state.weapon];$('#buffBtn').querySelector('b').textContent=buff.name;$('#buffBtn').dataset.icon=buff.icon;$('#buffBtn').classList.toggle('no-mana',state.mp<buff.cost);$('#buffBtn').title=`${buff.name} · 消耗 ${buff.cost} MP`;
    $('#autoBtn').classList.toggle('active',state.auto);$('#autoBtn small').textContent=state.auto?(state.autoMode==='progress'?'ROUTE':'MAP'):'AUTO';$('#autoBtn b').textContent=state.auto?(state.autoMode==='progress'?'刷图挂机':'当前图挂机'):'自动战斗';$('#autoBtn').title=state.auto?`${state.autoMode==='progress'?'清图后自动前往下一张地图':'当前地图无限刷新'} · 点击切换模式`:'点击开启当前地图挂机';
    $('#objective').textContent='主线：'+objective('main');
    $('#sideObjective').textContent='支线：'+objective('side');
    const activityMap=state.zone==='forest'?activeFieldMap():null,activity=activityMap?.activity,activityState=activity?mapActivityState(activityMap):null;$('#activityObjective').textContent=activity?`区域活动：${activityTypeNames[activity.type]} · ${activity.name} · ${activityState.completed?'已完成':`${activityState.progress}/${activity.goal}`}`:'区域活动：进入第一章探索地图后开启';
    const bountyState=channelState().bounty,bounty=bountyDefs.find(def=>def.id===bountyState?.id),bountyStatus={available:'可接取',active:'进行中',claimed:'已完成',expired:'已过期'}[bountyState?.status];$('#bountyObjective').textContent=bounty?`悬赏：${bounty.name} · ${bountyStatus}`:'悬赏：当前无委托';
    renderEliteTimer();renderChannelSwitch();
  }
  function renderBuffs(){
    const buffs=[['attack','⚔','攻击 +6'],['defense','⬟','防御 +4'],['xp','×2','双倍经验'],['swordFury','♨','战意沸腾'],['staffGrace','✣','星泉祝福'],['bowFocus','✧','疾风专注'],['eliteBlessing','♛','精英余烬'],['weakness','▽','虚弱',true],['lost','◉','迷失',true],['slow','⌛','迟缓',true],['armorBreak','◇','破甲',true]].filter(([id])=>player.buffs[id]>0);
    const signature=buffs.map(([id])=>`${id}:${Math.ceil(player.buffs[id])}`).join('|');if(signature===buffSignature)return;buffSignature=signature;
    $('#buffHud').innerHTML=buffs.map(([id,glyph,name,debuff])=>`<span class="${debuff?'debuff':''}" title="${name} · 剩余 ${Math.ceil(player.buffs[id])} 秒" aria-label="${name}，剩余 ${Math.ceil(player.buffs[id])} 秒"><i>${glyph}</i><em>${Math.ceil(player.buffs[id])}</em></span>`).join('');
  }
  function renderEliteTimer(){
    const line=channelState(),bounty=line.bounty;let text=bounty?.status==='available'?'精英线索：接取悬赏后显示地点':'精英线索：当前无悬赏';if(bounty?.status==='active'){const left=Math.max(0,line.eliteExpiresAt-Date.now()),m=Math.floor(left/60000),s=Math.floor(left%60000/1000);text=`目标：${bounty.location||'位置确认中'} · ${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;}
    if(text===eliteTimerSignature)return;eliteTimerSignature=text;$('#eliteTimer').textContent=text;
  }
  function objective(type='main'){
    const order=type==='main'?mainQuestOrder:sideQuestOrder,tracked=order.find(id=>['active','ready'].includes(state.quests[id].status));
    if(tracked){const q=state.quests[tracked];return q.status==='ready'?`提交「${questDefs[tracked].name}」`:`${questDefs[tracked].name} · ${questMetric(tracked)}`;}
    if(order.some(id=>state.quests[id].status==='available'))return '与任务向导交谈并接取';
    if(type==='side')return '当前区域支线已完成';
    if(state.jobPermit)return '转职资格已取得 · 前往角色背包完成转职';
    if(state.nextRegionUnlocked)return '继续成长并准备深入下一地区';
    return state.zone==='camp'?'从营地进入探索地图':state.zone==='boss'?'击败章节首领并返回营地':'继续向地心深处探索';
  }
  const activeFieldMap=()=>fieldMapById(state.fieldMapId);
  function mapActivityState(map){const saved=state.mapActivities[map.id]||{};return{progress:Math.min(map.activity?.goal||0,Math.max(0,Number(saved.progress)||0)),completed:!!saved.completed,markers:Array.isArray(saved.markers)?saved.markers:[]};}
  function advanceMapActivity(map,event,amount=1,marker=null){if(!map.activity||map.activity.type!==event)return;const current=mapActivityState(map);if(current.completed)return;if(event==='climb'){if(marker===null||current.markers.includes(marker))return;current.markers.push(marker);}current.progress=Math.min(map.activity.goal,current.progress+amount);state.mapActivities[map.id]=current;if(current.progress>=map.activity.goal){current.completed=true;const gold=45+map.global*7;state.gold+=gold;if(map.sub===0)state.spore+=3;else if(map.sub===1)state.iron+=5;else state.core+=1;gainXp(30+map.global*5);audio.sfx('level');notify(`区域活动完成 · ${map.activity.name}`);addChatMessage('system',`区域活动完成 · ${map.activity.name} · ${map.activity.reward}`,'xp');}}
  const checkpointX=()=>Math.max(420,zoneWidth-520);
  const chapterMaps=(chapterIndex)=>fieldMaps.filter(map=>map.chapter===chapterIndex);
  const chapterVisited=(chapterIndex)=>chapterMaps(chapterIndex).filter(map=>state.visitedFieldMaps.includes(map.id)).length;
  function chapterOneSectionProgress(index){const maps=chapterOneMaps.filter(map=>map.sub===index),visited=maps.filter(map=>state.visitedFieldMaps.includes(map.id)).length,activities=maps.filter(map=>mapActivityState(map).completed).length,requiredActivities=chapterOneSectionDefs[index].requiredActivities,claimed=state.chapterOneRewards.includes(index);return{maps,visited,activities,requiredActivities,claimed,ready:visited===maps.length&&activities>=requiredActivities};}
  function claimChapterOneSection(index){const progress=chapterOneSectionProgress(index),def=chapterOneSectionDefs[index];if(progress.claimed||!progress.ready)return;state.chapterOneRewards.push(index);if(index===0){state.gold+=300;state.spore+=10;gainXp(80);}else if(index===1){state.gold+=500;state.iron+=15;state.talentPoints++;gainXp(120);}else{state.gold+=700;state.core+=3;state.gear.push(createGear('weapon','rare',state.weapon,state.level));gainXp(180);}audio.sfx('level');notify(`小节完成 · ${def.name}`);addChatMessage('system',`小节奖励 · ${def.name} · ${def.reward}`,'xp');}
  function bossRequirements(chapterIndex){
    const previous=chapterIndex===0||state.bossCleared.includes(chapterDefs[chapterIndex-1].id),main=chapterIndex===0?['claimed','active','ready'].includes(state.quests.boss.status):previous,side=chapterIndex===0?sideQuestOrder.every(id=>state.quests[id].status==='claimed'):previous,sections=chapterIndex!==0||chapterOneSectionDefs.every((_,index)=>state.chapterOneRewards.includes(index)),mapsNeeded=chapterIndex===0?chapterMaps(0).length:10,explored=chapterVisited(chapterIndex)>=mapsNeeded;
    return {previous,main,side,sections,explored,mapsNeeded,ready:previous&&main&&side&&sections&&explored&&!state.bossCleared.includes(chapterDefs[chapterIndex].id)};
  }
  function selectFieldMap(id){
    if(!state.unlockedFieldMaps.includes(id)){notify('该地图尚未解锁');return;}state.fieldMapId=id;$('#panel').close();enterZone('forest',110);addChatMessage('system',`区域传送 · ${activeFieldMap().name}`,'xp');
  }
  function adjacentFieldMap(map,direction){const candidate=fieldMaps[map.global+direction];return candidate&&candidate.chapter===map.chapter?candidate:null;}
  function travelField(direction){
    if(state.zone!=='forest')return;const current=activeFieldMap(),target=adjacentFieldMap(current,direction);if(!target){notify(direction<0?'已经到达本章第一张地图':'已经到达本章最后一张地图');return;}
    if(direction>0&&!state.unlockedFieldMaps.includes(target.id)){const kills=state.fieldKills[current.id]||0;if(kills<8){notify(`下一地图尚未解锁 · 当前击杀 ${kills}/8`);return;}state.unlockedFieldMaps.push(target.id);}
    if(direction<0&&!state.unlockedFieldMaps.includes(target.id)){notify('上一地图尚未解锁');return;}state.fieldMapId=target.id;enterZone('forest',110,false);notify(`进入 ${target.name}`);addChatMessage('system',`区域移动 · ${target.name}`,'xp');
  }
  function updateAutoProgress(dt){
    if(!state.auto||state.autoMode!=='progress'||state.zone!=='forest'){autoAdvanceTimer=0;return;}
    if(enemies.some(enemy=>!enemy.dead&&(enemy.type==='mush'||enemy.type==='moth'))){autoAdvanceTimer=0;return;}
    autoAdvanceTimer+=dt;if(autoAdvanceTimer<7)return;autoAdvanceTimer=0;
    const current=activeFieldMap(),next=adjacentFieldMap(current,1);
    if(!next){state.autoMode='map';enterZone('forest',110,false);notify('已到达本章最后一张地图 · 切换为当前图挂机');addChatMessage('system','刷图挂机结束 · 已到达本章终点','xp');return;}
    if(next.minLevel>state.level+10){state.autoMode='map';enterZone('forest',110,false);notify(`下一地图推荐 Lv.${next.minLevel} · 高于角色超过 10 级，停止自动推进`);addChatMessage('system',`刷图挂机暂停 · ${next.name} 等级过高`,'alert');return;}
    if(!state.unlockedFieldMaps.includes(next.id))state.unlockedFieldMaps.push(next.id);state.fieldMapId=next.id;enterZone('forest',110,false);notify(`刷图挂机 · 进入 ${next.name}`);addChatMessage('system',`自动推进 · ${next.name}`,'xp');
  }
  function handleAutoDeath(){
    if(!state.auto||state.zone!=='forest')return false;const now=Date.now(),map=activeFieldMap(),recent=(Array.isArray(state.mapDeathLog[map.id])?state.mapDeathLog[map.id]:[]).filter(time=>now-time<1800000);recent.push(now);state.mapDeathLog[map.id]=recent;
    if(recent.length<=10){save(false);return false;}const previous=adjacentFieldMap(map,-1);state.mapDeathLog[map.id]=[];
    if(!previous){state.auto=false;notify('半小时内死亡超过 10 次 · 已是本章首图，自动挂机停止');addChatMessage('system','挂机保护触发 · 本章无可后退地图','alert');save(false);return false;}
    state.fieldMapId=previous.id;state.autoMode='map';enterZone('forest',110,false);notify(`挂机保护 · 已退回 ${previous.name}`);addChatMessage('system',`半小时内死亡超过 10 次 · 自动退回 ${previous.name}`,'alert');return true;
  }
  function challengeBoss(chapterIndex){const requirements=bossRequirements(chapterIndex);if(!requirements.ready){notify('挑战条件尚未全部完成');return;}state.activeBossChapter=chapterIndex;state.bossDefeated=false;$('#panel').close();enterZone('boss',110);}
  function enterZone(zone,x=110,announce=true){
    state.zone=zone;if(zone==='forest'){const map=activeFieldMap(),theme=map.theme||chapterDefs[map.chapter];buildFieldLayout(map);maps.forest={name:map.name,minLevel:map.minLevel,maxLevel:map.maxLevel,sky:theme.sky,far:theme.far,ground:theme.ground||'#18271f'};if(!state.visitedFieldMaps.includes(map.id))state.visitedFieldMaps.push(map.id);}else{zoneWidth=zone==='camp'?960:1060;zoneHeight=H;}
    if(zone==='boss'){const chapter=chapterDefs[state.activeBossChapter];maps.boss={name:`${chapter.name} · 猎魔场`,minLevel:25+state.activeBossChapter*30,maxLevel:40+state.activeBossChapter*30,sky:chapter.sky,far:chapter.far,ground:'#20191e'};}
    player.x=x; const base=basePlatformAt(zone,x);player.y=base.y-player.h; player.vx=player.vy=0; player.onGround=true;player.platformId=platforms(zone).indexOf(base);player.autoTarget=null;player.autoTargetTime=0;player.autoFailed.clear();player.autoLandingX=null;player.autoMoveDir=player.autoPendingDir=0;player.autoPendingTime=player.autoTurnCd=0; camera=0;cameraY=Math.max(0,player.y-H*.55); attacks=[];effects=[]; drops=[];respawns=[];damageNumbers=[];starfallUltimate=null;autoAdvanceTimer=0;
    [1,2].forEach(id=>refreshChannelElite(state.channels[id],id));const line=channelState();if(!line.eliteReady&&!line.eliteRespawnAt)line.eliteRespawnAt=Date.now()+7200000;
    if(zone==='forest') spawnForest(); else if(zone==='boss') spawnBoss(); else enemies=[];
    audio.ambient(zone);audio.sfx('zone');syncHud(); save(false);if(announce)notify(`进入 ${maps[zone].name}`);
  }
  function spawnForest(){
    enemies=[];
    const map=activeFieldMap(),slots=[];platforms().forEach((p,platformId)=>{const count=platformId===0?Math.max(6,Math.floor(zoneWidth/430)):1+(platformId%3===0?1:0);for(let i=0;i<count;i++)slots.push({platformId,x:p.x+p.w*(i+1)/(count+1)});});
    shuffle(slots).forEach(({platformId,x},index)=>{const monster=seeded(map.seed+index*7)<map.dominant?map.primary:map.secondary,e=applyMonsterProfile(makeEnemy(x,monster.behavior,platformId),monster);enemies.push(e);});
    if(channelState().eliteReady)spawnElite(false);
  }
  function spawnReinforcement(){const map=activeFieldMap(),platformId=Math.floor(Math.random()*platforms().length),p=platforms()[platformId],monster=Math.random()<map.dominant?map.primary:map.secondary,x=p.x+55+Math.random()*Math.max(20,p.w-110),enemy=applyMonsterProfile(makeEnemy(x,monster.behavior,platformId),monster);enemies.push(enemy);effects.push({x,y:p.y-34,dir:1,kind:'respawn',life:.7,maxLife:.7,color:(map.theme||chapterDefs[map.chapter]).accent});soundAt('respawn',x,monster.behavior,.7);}
  function issueBounty(line=channelState(),channel=state.channel){if(line.bounty&&['available','active'].includes(line.bounty.status))return;const def=pick(bountyDefs),location=eliteLocations.find(item=>item.id===line.eliteLocation)||eliteLocations[0];line.bounty={id:def.id,status:'available',location:`${activeFieldMap().name} · 通道${channel} · ${location.name}`};syncHud();save(false);}
  function acceptBounty(){const line=channelState();if(!line.bounty||line.bounty.status!=='available')return;const today=new Date().toLocaleDateString('en-CA');if(state.bountyDaily.date!==today)state.bountyDaily={date:today,count:0};if(state.bountyDaily.count>=3){notify('今日悬赏接取次数已用完 · 明日重置');return;}line.bounty.status='active';state.bountyDaily.count++;const def=bountyDefs.find(item=>item.id===line.bounty.id);notify(`已接取悬赏 · ${def.name}`);addChatMessage('system',`悬赏线索 · ${line.bounty.location} · 今日 ${state.bountyDaily.count}/3`,'xp');syncHud();save(false);}
  function grantBountyMilestone(){const tier=[...bountyMilestones].reverse().find(item=>state.bountiesCompleted>=item.count);if(!tier)return;const before=state.cosmetics.icons.includes(tier.icon);unlockCosmetic('icon',tier.icon);if(!before)addChatMessage('system',`赏金猎人里程碑 · 解锁「${iconData[tier.icon].name}」`,'xp');}
  function completeBounty(){const bounty=channelState().bounty;if(!bounty)return;if(bounty.status!=='active'){if(bounty.status==='available'){bounty.status='expired';addChatMessage('system','精英已被击败 · 未接取的悬赏已过期','alert');}return;}const def=bountyDefs.find(item=>item.id===bounty.id);state.gold+=def.gold;state.core+=def.core;state.iron+=def.iron;state.spore+=def.spore;gainXp(def.xp);state.bountiesCompleted++;bounty.status='claimed';grantBountyMilestone();audio.sfx('level');notify(`悬赏完成 · ${def.name}`);addChatMessage('system',`悬赏完成 · ${def.name} · ${def.reward}（累计 ${state.bountiesCompleted}）`,'xp');}
  function spawnElite(){if(state.zone!=='forest'||enemies.some(e=>e.type==='elite'&&!e.dead))return;const line=channelState(),location=eliteLocations.find(item=>item.id===line.eliteLocation)||eliteLocations[0],candidates=location.platforms.filter(id=>platforms()[id]);const platformId=pick(candidates.length?candidates:platforms().map((_,id)=>id)),p=platforms()[platformId],x=platformCenter(p),elite=makeEnemy(x,'elite',platformId);elite.displayName=`${activeFieldMap().primary.name} · 精英`;if(!line.eliteExpiresAt)line.eliteExpiresAt=Date.now()+1800000;enemies.push(elite);effects.push({x,y:p.y-70,dir:1,kind:'eliteRespawn',life:1.2,maxLife:1.2,color:chapterDefs[activeFieldMap().chapter].accent});issueBounty(line,state.channel);}
  function makeEnemy(x,type,platformId=0){
    const stats={mush:[42,7,30,36],moth:[34,6,32,28],elite:[620,22,96,128],boss:[420,10,112,116]}[type];
    const foothold=platforms()[platformId]||platforms()[0];x=clamp(x,foothold.x+18,foothold.x+foothold.w-stats[2]-18);
    const patrolRadius=type==='boss'?260:type==='elite'?180:130,depth=state.zone==='forest'?Math.floor(Math.max(0,x)/800):state.zone==='boss'?5:0,rank=type==='elite'||type==='boss'?3:type==='moth'?1:0,variance=Math.floor(Math.random()*3)-1,map=state.zone==='forest'?activeFieldMap():null,baseLevel=state.zone==='boss'?25+state.activeBossChapter*30:map?(type==='elite'?map.maxLevel+5:map.minLevel+depth+rank):state.level+depth+rank,level=clamp(baseLevel+variance,map?map.minLevel:1,map&&type!=='elite'?map.maxLevel:200),hp=Math.round(stats[0]*(1+(level-1)*.11)*(type==='elite'||type==='boss'?10:1)),damage=Math.max(1,Math.round(stats[1]*(1+(level-1)*.05))),baseXp={mush:12,moth:13,elite:55,boss:130}[type],xpReward=Math.round(baseXp*(1+(level-1)*.07));
    const maxPoise=type==='elite'?Math.round(90+(level-1)*3):0;
    return {x,y:type==='moth'?foothold.y-92:foothold.y-stats[3],floorY:foothold.y,platformId,minX:Math.max(foothold.x+12,x-patrolRadius),maxX:Math.min(foothold.x+foothold.w-stats[2]-12,x+patrolRadius),homeX:x,w:stats[2],h:stats[3],level,xpReward,hp,maxHp:hp,damage,type,vx:0,dir:-1,hit:0,stun:0,slow:0,vulnerable:0,healthLayer:type==='elite'||type==='boss'?3:1,layerFade:[0,0,0],maxPoise,poise:maxPoise,dead:false,phase:Math.random()*6,soundStep:Math.random(),attackCd:.4+Math.random(),debuffCd:type==='boss'?4:0,debuffIndex:0,attackTime:0,animTime:Math.random()};
  }
  function applyMonsterProfile(enemy,profile){enemy.displayName=profile.name;enemy.monsterId=profile.id;enemy.role=profile.role;enemy.maxHp=enemy.hp=Math.round(enemy.maxHp*(profile.hp||1));enemy.damage=Math.max(1,Math.round(enemy.damage*(profile.damage||1)));enemy.speedMult=profile.speed||1;enemy.artScale=profile.scale||1;enemy.hue=profile.hue||0;enemy.damageTaken=profile.damageTaken||1;enemy.statusAttack=profile.statusAttack||'';return enemy;}
  function applyEnemyStatus(enemy){if(enemy.statusAttack==='slow')player.buffs.slow=Math.max(player.buffs.slow,3);if(enemy.statusAttack==='armorBreak')player.buffs.armorBreak=Math.max(player.buffs.armorBreak,4);}
  function spawnBoss(){const chapter=chapterDefs[state.activeBossChapter],boss=makeEnemy(620,'boss',0);boss.displayName=chapter.boss;boss.level=Math.max(boss.level,25+state.activeBossChapter*30);boss.maxHp=boss.hp=Math.round(boss.maxHp*(1+state.activeBossChapter*.9));enemies=state.bossCleared.includes(chapter.id)?[]:[boss];}
  function grantEliteMilestone(){
    const tier=[...eliteMilestones].reverse().find(item=>state.eliteKills>=item.count);if(!tier)return;
    const before=state.cosmetics.titles.includes(tier.title);unlockCosmetic('title',tier.title);unlockCosmetic('icon',tier.icon);if(!before)addChatMessage('system',`精英猎杀里程碑 · 解锁「${titleData[tier.title].name}」与「${iconData[tier.icon].name}」`,'xp');
  }
  function damageEnemy(e,amount,knock=0){
    if(e.dead||e.hit>0)return false;player.lastCombatAt=Date.now();e.hp-=amount;e.hit=.16;e.vx=knock;shake=Math.max(shake,e.type==='boss'||e.type==='elite'?7:3);burst(e.x+e.w/2,e.y+e.h/2,e.type==='boss'?'#f59a74':e.type==='elite'?'#ff9b55':'#b6ef9e',e.type==='elite'?14:8);soundAt('enemyHit',e.x+e.w/2,e.type,e.type==='boss'||e.type==='elite'?1:.72);
    if((e.type==='elite'||e.type==='boss')&&e.hp>0){const nextLayer=Math.max(1,Math.ceil(e.hp/e.maxHp*3));if(nextLayer<e.healthLayer){for(let layer=nextLayer;layer<e.healthLayer;layer++)e.layerFade[layer]=.8;e.healthLayer=nextLayer;shake=10;effects.push({x:e.x+e.w/2,y:e.y+e.h/2,dir:1,kind:'eliteRespawn',life:.7,maxLife:.7,color:'#b9bcc4'});notify(`${e.type==='boss'?'首领':'精英'}生命层破碎 · 剩余 ${nextLayer} 层`);}}
    if(e.hp<=0){
      e.dead=true;player.autoFailed.clear();player.autoTargetTime=0;soundAt('enemyDeath',e.x+e.w/2,e.type,1); const names={mush:e.displayName||'穴居菇兽',moth:e.displayName||'腐化飞蛾',elite:e.displayName||'灼根精英',boss:e.displayName||chapterDefs[state.activeBossChapter].boss};if(state.codex[names[e.type]]!==undefined)state.codex[names[e.type]]=true;
      const reward={mush:[2,1,6],moth:[1,2,8],elite:[8,5,32],boss:[12,8,90]}[e.type],xpRate=mapXpMultiplier();state.iron+=reward[0];state.spore+=reward[1];const earnedXp=gainXp(e.xpReward,true);addChatMessage('system',`击败 Lv.${e.level} ${names[e.type]} · 获得 ${earnedXp} EXP${xpRate<1?` · 地图经验 ${Math.round(xpRate*100)}%`:''}`,'xp');spawnGold(e,reward[2]);spawnPotion(e);spawnGear(e);
      if(state.zone==='forest'&&(e.type==='mush'||e.type==='moth')&&((state.checkpoint&&!(state.auto&&state.autoMode==='progress'))||(state.auto&&state.autoMode==='map')))respawns.push(2+Math.random());
      if(e.type==='elite'){const line=channelState();state.core+=1;state.eliteKills++;line.eliteReady=false;line.eliteExpiresAt=0;line.eliteRespawnAt=Date.now()+7200000;player.buffs.eliteBlessing=120;completeBounty();grantEliteMilestone();notify(`全地图播报 · 通道${state.channel}灼根精英已被击败 · 余烬增益 120 秒`);addChatMessage('system',`全地图播报 · ${state.playerName} 在通道${state.channel}击败灼根精英（累计 ${state.eliteKills}）`,'alert');save(false);}
      else if(e.type==='boss'){const chapter=chapterDefs[state.activeBossChapter];state.core+=3; state.bossDefeated=true;if(!state.bossCleared.includes(chapter.id))state.bossCleared.push(chapter.id);state.questStage=Math.max(state.questStage,3);if(state.activeBossChapter+1<chapterDefs.length){const next=chapterMaps(state.activeBossChapter+1)[0];if(next&&!state.unlockedFieldMaps.includes(next.id))state.unlockedFieldMaps.push(next.id);}notify(`${chapter.boss}已击败！可从左侧出口返回营地`);addChatMessage('system',`章节首领讨伐成功 · ${chapter.boss}`,'alert'); save(false);}
      else notify(`击败 ${names[e.type]} · 获得材料`);
      if(state.zone==='forest'&&(e.type==='mush'||e.type==='moth')){const map=activeFieldMap(),kills=state.fieldKills[map.id]=(state.fieldKills[map.id]||0)+1;advanceMapActivity(map,'hunt');if(kills===8){const next=fieldMaps[map.global+1];if(next&&next.chapter===map.chapter&&!state.unlockedFieldMaps.includes(next.id)){state.unlockedFieldMaps.push(next.id);notify(`区域探索完成 · 解锁 ${next.name}`);addChatMessage('system',`新地图解锁 · ${next.name}`,'xp');}}}
      if(state.quests.scouting.status==='active'&&(e.type==='mush'||e.type==='moth'))state.quests.scouting.kills=(state.quests.scouting.kills||0)+1;
      if(state.quests.ecology.status==='active'&&e.type==='mush')state.quests.ecology.mush=(state.quests.ecology.mush||0)+1;
      if(state.quests.ecology.status==='active'&&e.type==='moth')state.quests.ecology.moth=(state.quests.ecology.moth||0)+1;
      if(state.quests.elite.status==='active'&&e.type==='elite')state.quests.elite.eliteKilled=true;
      if(state.quests.boss.status==='active'&&e.type==='boss')state.quests.boss.bossKilled=true;
      burst(e.x+e.w/2,e.y+e.h/2,'#f3cf78',18);refreshQuests();syncHud();
    }
    return true;
  }
  function gainXp(n,applyMapPenalty=false){
    const earned=Math.max(1,Math.round(n*(player.buffs.xp>0?2:1)*(applyMapPenalty?mapXpMultiplier():1)));state.xp+=earned;state.proficiency+=.35;
    const unlock=clamp(Math.floor(state.proficiency),1,4);
    if(unlock>state.unlockedSkills){state.unlockedSkills=unlock; notify(`武器熟练度提升 · 解锁 ${skillNames()[unlock-1]}`);}
    while(state.xp>=xpNeeded(state.level)){state.xp-=xpNeeded(state.level); state.level++; state.maxHp+=12;state.maxMp+=6;state.mp=state.maxMp; state.hp=state.maxHp; state.attack+=2; state.talentPoints++;audio.sfx('level'); notify(`探险者等级提升至 ${state.level}`);addChatMessage('system',`等级提升 · 当前等级 ${state.level}`);}refreshQuests();return earned;
  }
  function playerHit(amount,from,sourceType=''){
    if(player.inv>0||player.dash>0)return;player.lastCombatAt=Date.now(); const reduced=Math.max(1,amount-state.defense-equippedDefense()-(player.buffs.defense>0?4:0)-(player.buffs.eliteBlessing>0?5:0)),critical=Math.random()<.08,dealt=Math.round(reduced*(critical?1.6:1)*(player.buffs.armorBreak>0?1.4:1)); state.hp-=dealt;addDamageNumber(player.x+player.w/2,player.y-4,dealt,critical,true); player.inv=sourceType==='elite'?.9:.7;const knock=sourceType==='elite'?0:sourceType==='boss'?80:180;player.vx=knock?(from<player.x?knock:-knock):0;shake=Math.max(shake,6);burst(player.x+15,player.y+20,'#ff7c78',10);audio.sfx('playerHit');
    if(state.hp<=0){audio.sfx('enemyDeath',{type:'boss',volume:.7});state.hp=state.maxHp;if(handleAutoDeath()){syncHud();return;}enterZone(state.zone,state.zone==='boss'?110:state.checkpoint?checkpointX():110); notify('探险者倒下，已在最近落脚点复苏');}
    syncHud();
  }
  function burst(x,y,color,count){for(let i=0;i<count;i++)particles.push({x,y,vx:(Math.random()-.5)*180,vy:(Math.random()-.8)*180,life:.55+Math.random()*.3,color});if(particles.length>160)particles.splice(0,particles.length-160);}
  function attackPower(){const routeBonus=(state.weapon==='sword'&&activeRoute()==='melee')||(state.weapon==='staff'&&activeRoute()==='burst')||(state.weapon==='bow'&&activeRoute()==='burst')?8:0,buffBonus=state.weapon==='sword'&&player.buffs.swordFury>0?6:state.weapon==='staff'&&player.buffs.staffGrace>0?4:0,power=state.attack+state.enhance*3+state.talents.power*2+equippedAttack()+(player.buffs.attack>0?6:0)+(player.buffs.eliteBlessing>0?10:0)+routeBonus+buffBonus;return Math.max(1,Math.round(power*(player.buffs.weakness>0?.6:1)));}
  function spawnGold(e,total){const count=clamp(Math.ceil(total/8),1,6),base=Math.floor(total/count),extra=total-base*count;for(let i=0;i<count;i++)drops.push({kind:'gold',x:e.x+e.w/2,y:e.y+e.h/2,vx:(Math.random()-.5)*150,vy:-170-Math.random()*90,value:base+(i===0?extra:0),floorY:e.floorY-8,life:0,collectAt:3+Math.random()*2,spin:Math.random()*6});}
  function spawnPotion(e){const chance=e.type==='boss'?1:e.type==='elite'?.65:.3;if(Math.random()>chance)return;const type=pick(['hp','hp','mp','mp','attack','defense','exp','xp']),data=potionData[type];drops.push({kind:'potion',potion:type,color:data.color,glyph:data.glyph,x:e.x+e.w/2,y:e.y+e.h/2,vx:(Math.random()-.5)*130,vy:-210-Math.random()*60,floorY:e.floorY-10,life:0,collectAt:1.2+Math.random()*.8,spin:Math.random()*6});}
  function spawnGear(e){const chance=e.type==='boss'?1:e.type==='elite'?.8:.16;if(Math.random()>chance)return;const slot=pick(e.type==='boss'?['weapon','armor','charm']:['weapon','armor','armor','charm']),gear=createGear(slot,rollQuality(e.type),pick(['sword','staff','bow']),state.level);drops.push({kind:'gear',gear,color:gearQualities[gear.quality].color,glyph:gear.icon,x:e.x+e.w/2,y:e.y+e.h/2,vx:(Math.random()-.5)*120,vy:-235-Math.random()*45,floorY:e.floorY-12,life:0,collectAt:2+Math.random(),spin:Math.random()*6});}
  function usePotion(type){const data=potionData[type];if(type==='hp')state.hp=Math.min(state.maxHp,state.hp+Math.ceil(state.maxHp*.35));if(type==='mp')state.mp=Math.min(state.maxMp,state.mp+Math.ceil(state.maxMp*.4));if(type==='attack')player.buffs.attack=15;if(type==='defense')player.buffs.defense=15;if(type==='exp')gainXp(20+state.level*5);if(type==='xp')player.buffs.xp=20;effects.push({x:player.x+player.w/2,y:player.y+22,dir:1,kind:'potionUse',life:.75,maxLife:.75,color:data.color});burst(player.x+player.w/2,player.y+28,data.color,12);audio.sfx('potion');notify(`拾取 ${data.name} · 已自动使用`);syncHud();}
  function useBuff(){if(player.buffs.lost>0){notify(`迷失中 · 只能躲避 · ${Math.ceil(player.buffs.lost)} 秒`);return;}const data=buffData[state.weapon];if(player.buffCd>0){notify(`增益技能冷却 ${Math.ceil(player.buffCd)} 秒`);return;}if(state.mp<data.cost){notify(`MP 不足 · 需要 ${data.cost}`);return;}state.mp-=data.cost;player.buffCd=20;player.buffs.swordFury=player.buffs.staffGrace=player.buffs.bowFocus=0;if(state.weapon==='sword')player.buffs.swordFury=14;if(state.weapon==='staff'){player.buffs.staffGrace=14;const ratio=activeRoute()==='support'?.32:.18;state.hp=Math.min(state.maxHp,state.hp+Math.ceil(state.maxHp*ratio));state.mp=Math.min(state.maxMp,state.mp+(activeRoute()==='support'?32:20));}if(state.weapon==='bow')player.buffs.bowFocus=14;effects.push({x:player.x+player.w/2,y:player.y+24,dir:1,kind:'buffAura',life:1,maxLife:1,color:weaponData[state.weapon].color});burst(player.x+player.w/2,player.y+28,weaponData[state.weapon].color,20);audio.sfx('buff');notify(`${data.name} · 持续 14 秒`);syncHud();}
  function combatMods(kind){return ({cleave:{knock:85,stun:.25},wave:{knock:120,slow:.9},spin:{knock:55,stun:.7},dash:{knock:180,stun:.45},orbBig:{slow:1.5},rootBurst:{knock:35,stun:1.2},nova:{knock:95,slow:1.4},meteor:{knock:170,stun:1.1},pierce:{knock:125},powerArrow:{knock:230,stun:.55},rain:{slow:2,stun:.2}}[kind]||{});}
  function poiseDamage(kind){return ({cleave:15,wave:20,spin:25,dash:32,orbBig:24,rootBurst:38,nova:30,meteor:48,pierce:18,powerArrow:42,rain:22,starfallPulse:36}[kind]||7);}
  function damageElitePoise(e,kind){if(e.type!=='elite'||e.dead||e.vulnerable>0)return;e.poise=Math.max(0,e.poise-poiseDamage(kind));if(e.poise<=0){e.poise=e.maxPoise;e.stun=Math.max(e.stun,3);e.vulnerable=4;shake=14;effects.push({x:e.x+e.w/2,y:e.y+e.h/2,dir:1,kind:'eliteRespawn',life:1,maxLife:1,color:'#d8fff6'});burst(e.x+e.w/2,e.y+e.h/2,'#d8fff6',24);notify('精英硬直击破 · 进入虚弱 4 秒');}}
  const bossDebuffs=[['weakness','虚弱',7,'#c57aff'],['lost','迷失',4,'#ff5e9d'],['slow','迟缓',6,'#6edbff'],['armorBreak','破甲',7,'#ff765e']];
  function castBossDebuff(e){const [key,name,duration,color]=bossDebuffs[e.debuffIndex%bossDebuffs.length];e.debuffIndex++;e.debuffCd=9;e.attackCd=Math.max(e.attackCd,.8);player.buffs[key]=duration;effects.push({x:player.x+player.w/2,y:player.y+28,dir:1,kind:'buffAura',life:1,maxLife:1,color});burst(player.x+player.w/2,player.y+26,color,18);audio.sfx('enemyAttack');notify(`腐根诅咒 · ${name} ${duration} 秒`);addChatMessage('system',`首领施加负面状态 · ${name}`,'alert');renderBuffs();}
  function addAttack(spec){if(state.weapon==='sword'&&activeRoute()==='control'){spec.slow=Math.max(spec.slow||0,1.1);spec.stun=Math.max(spec.stun||0,.22);}if(state.weapon==='staff'&&activeRoute()==='support'){spec.slow=Math.max(spec.slow||0,1.5);spec.stun=Math.max(spec.stun||0,.38);}attacks.push({...spec,hits:new Set()});}
  function fireProjectile(kind,mult,speed,life,w,h,delay=0,yOffset=0){
    const dir=player.dir,color=weaponData[state.weapon].color,damage=attackPower()*mult;
    setTimeout(()=>{const x=dir>0?player.x+player.w:player.x-w;addAttack({x,y:player.y+18+yOffset,w,h,life,maxLife:life,damage,dir,color,kind,vx:dir*speed,...combatMods(kind)});effects.push({x:player.x+player.w/2,y:player.y+30,dir,kind:kind==='arrow'||kind==='pierce'||kind==='powerArrow'?'bowShot':'staffCast',life:.4,maxLife:.4,color});},delay);
  }
  function doAttack(mult=1,range=activeRange(),kind){
    if(player.buffs.lost>0){if(player.attackCd<=0){notify(`迷失中 · 攻击无效 · ${Math.ceil(player.buffs.lost)} 秒`);player.attackCd=.5;}return;}
    if(player.attackCd>0)return;player.attackCd=(state.weapon==='sword'?.34:state.weapon==='staff'?.48:.42)*(state.weapon==='bow'&&player.buffs.bowFocus>0?.62:1);player.attackTime=.4;audio.attack(state.weapon);
    if(state.weapon==='sword'&&activeRoute()==='control'&&!kind){launchWave();return;}
    if(state.weapon==='staff'&&!kind){fireProjectile('orb',mult,380,.7,54,86,0,-42);return;}
    if(state.weapon==='bow'&&!kind){fireProjectile('arrow',mult,670,.58,78,88,0,-42);return;}
    kind=kind||'slash';const x=player.dir>0?player.x+player.w:player.x-range,color=kind==='cleave'?'#69f0c5':weaponData[state.weapon].color,life=kind==='cleave'?.42:.32;
    addAttack({x,y:player.y-12,w:range,h:78,life,maxLife:life,damage:attackPower()*mult,dir:player.dir,color,kind,vx:0,...combatMods(kind)});effects.push({x:player.x+player.w/2,y:player.y+28,dir:player.dir,kind,life:.42,maxLife:.42,color});
  }
  function launchWave(delay=0){
    setTimeout(()=>{const x=player.dir>0?player.x+player.w:player.x-64;addAttack({x,y:player.y-8,w:64,h:68,life:.58,maxLife:.58,damage:attackPower()*1.15,dir:player.dir,color:'#7de8ff',kind:'wave',vx:player.dir*430,...combatMods('wave')});effects.push({x:player.x+player.w/2,y:player.y+30,dir:player.dir,kind:'wave',life:.45,maxLife:.45,color:'#7de8ff'});},delay);
  }
  function castSkyDomain(damage){
    const enhanced=jobSkillUpgraded(),duration=enhanced?5:3,pulses=duration*2,castZone=state.zone;
    for(let n=0;n<pulses;n++)setTimeout(()=>{if(state.zone!==castZone)return;const x=camera;addAttack({x,y:0,w:W,h:H,life:.52,maxLife:.52,damage:damage*(enhanced?1.25:1.15),dir:player.dir,color:'#fff09b',kind:'rain',vx:0,knock:90,slow:2.5,stun:.3});effects.push({x:x+W/2,y:H-92,dir:1,kind:'rainMark',life:.52,maxLife:.52,color:'#fff09b'});},n*500);
    notify(`苍穹箭域 · 全屏覆盖 ${duration} 秒`);
  }
  function castStarfallUltimate(damage){
    const enhanced=jobSkillUpgraded(),duration=enhanced?5:4,pulses=duration*2,castZone=state.zone;
    starfallUltimate={life:duration,maxLife:duration,zone:castZone,enhanced};
    for(let n=0;n<pulses;n++)setTimeout(()=>{if(state.zone!==castZone||!starfallUltimate)return;addAttack({x:0,y:0,w:zoneWidth,h:H,life:.46,maxLife:.46,damage:damage*(enhanced?1.45:1.2),dir:player.dir,color:'#ffd36f',kind:'starfallPulse',vx:0,slow:1.2,stun:.18});shake=Math.max(shake,n===pulses-1?9:3);},n*500);
    notify(`星界坠灭 · 星体降临 ${duration} 秒`);
  }
  function useSkill(i){
    if(player.buffs.lost>0){notify(`迷失中 · 技能无效 · ${Math.ceil(player.buffs.lost)} 秒`);return;}
    if(!skillAvailable(i)){notify(i===4?'完成 100 级转职后解锁职业技能':`熟练度 ${i+1} 解锁 ${skillNames()[i]}`);return;}
    const cost=skillCost(i);if(player.skillCd[i]>0)return;if(state.mp<cost){notify(`MP 不足 · 需要 ${cost}`);return;}state.mp-=cost;player.skillCd[i]=skillCooldowns[i];player.attackTime=i===4?.72:.42;if(state.zone==='forest')advanceMapActivity(activeFieldMap(),'skill');audio.skill(state.weapon,i,jobSkillUpgraded());syncHud();
    const damage=attackPower();
    effects.push({x:player.x+player.w/2,y:player.y+28,dir:1,kind:'skillSigil',weapon:state.weapon,rank:i,life:i===4?.9:.52,maxLife:i===4?.9:.52,color:weaponData[state.weapon].color});
    if(state.weapon==='sword')effects.push({x:player.x+player.w/2,y:player.y+30,dir:player.dir,kind:'swordAccent',rank:i,life:i===4?1.15:.62,maxLife:i===4?1.15:.62,color:'#8effcf'});
    if(state.weapon==='staff')effects.push({x:player.x+player.w/2,y:player.y+25,dir:1,kind:'mageAccent',rank:i,life:i===4?1.35:.78,maxLife:i===4?1.35:.78,color:i>=3?'#ffb45f':'#72e6ff'});
    if(state.weapon==='sword'){
      if(i===0)doAttack(1.5,160,'cleave');if(i===1){launchWave();launchWave(130);}
      if(i===2){addAttack({x:player.x-75,y:player.y-52,w:180,h:150,life:.38,maxLife:.38,damage:damage*2,dir:player.dir,color:'#7de3cf',kind:'spin',vx:0,...combatMods('spin')});effects.push({x:player.x+player.w/2,y:player.y+28,dir:player.dir,kind:'spin',life:.48,maxLife:.48,color:'#7de3cf'});}
      if(i===3){player.vy=-320;player.vx=player.dir*430;addAttack({x:player.x-25,y:player.y-15,w:100,h:82,life:.45,maxLife:.45,damage:damage*2.8,dir:player.dir,color:'#f2d87f',kind:'dash',vx:player.dir*240,...combatMods('dash')});effects.push({x:player.x+player.w/2,y:player.y+30,dir:player.dir,kind:'dash',life:.5,maxLife:.5,color:'#f2d87f'});}
      if(i===4){const width=jobSkillUpgraded()?560:370,x=player.dir>0?player.x+20:player.x-width+20;addAttack({x,y:player.y-145,w:width,h:jobSkillUpgraded()?300:220,life:jobSkillUpgraded()?1.2:.92,maxLife:jobSkillUpgraded()?1.2:.92,damage:damage*(jobSkillUpgraded()?7.2:5.6),dir:player.dir,color:'#d9fff1',kind:'jobBlade',vx:0,knock:jobSkillUpgraded()?310:240,stun:jobSkillUpgraded()?2:1.2});effects.push({x:x+width/2,y:player.y+20,dir:player.dir,kind:'jobBurst',life:jobSkillUpgraded()?1.3:1,maxLife:jobSkillUpgraded()?1.3:1,color:'#8effcf'});}
    }
    if(state.weapon==='staff'){
      if(i===0)fireProjectile('orbBig',1.8,390,.9,72,104,0,-52);if(i===1){const x=player.dir>0?player.x+70:player.x-230;addAttack({x,y:player.y-95,w:210,h:155,life:.68,maxLife:.68,damage:damage*2.1,dir:player.dir,color:'#70f0b3',kind:'rootBurst',vx:0,...combatMods('rootBurst')});effects.push({x:x+105,y:player.y+55,dir:1,kind:'staffPulse',life:.7,maxLife:.7,color:'#70f0b3'});}
      if(i===2){addAttack({x:player.x-120,y:player.y-100,w:280,h:220,life:.75,maxLife:.75,damage:damage*2.4,dir:player.dir,color:'#8ae8ff',kind:'nova',vx:0,...combatMods('nova')});effects.push({x:player.x+player.w/2,y:player.y+35,dir:1,kind:'staffPulse',life:.8,maxLife:.8,color:'#8ae8ff'});}
      if(i===3){const target=player.autoTarget&&!player.autoTarget.dead?player.autoTarget.x+player.autoTarget.w/2:player.x+player.dir*210,x=clamp(target-95,25,zoneWidth-215),ground=basePlatformAt(state.zone,target).y,impactX=x+95,impactY=ground-20,startX=player.x+player.w/2-player.dir*230,startY=Math.max(-90,player.y-270);addAttack({x,y:ground-250,w:190,h:250,life:1.1,maxLife:1.1,delay:.62,damage:damage*3.4,dir:player.dir,color:'#ffb45f',kind:'meteor',vx:0,startX,startY,impactX,impactY,...combatMods('meteor')});effects.push({x:impactX,y:ground-8,dir:1,kind:'meteorMark',life:1.1,maxLife:1.1,color:'#ff8a55'});}
      if(i===4)castStarfallUltimate(damage);
    }
    if(state.weapon==='bow'){
      if(i===0)fireProjectile('pierce',2,820,.8,112,92,0,-44);if(i===1){fireProjectile('arrow',.85,720,.65,82,86,0,-42);fireProjectile('arrow',.85,720,.65,82,86,90,-52);fireProjectile('arrow',.85,720,.65,82,86,180,-32);}
      if(i===2){const x=player.dir>0?player.x+70:player.x-310;addAttack({x,y:player.y-210,w:310,h:270,life:1.15,maxLife:1.15,damage:damage*2.2,dir:player.dir,color:'#f1d36c',kind:'rain',vx:0,...combatMods('rain')});effects.push({x:x+155,y:player.y+38,dir:1,kind:'rainMark',life:1.15,maxLife:1.15,color:'#f1d36c'});}
      if(i===3){const shotDir=player.dir;player.attackTime=.72;player.vy=-250;player.dash=.3;player.dashCd=1;player.dashDir=-shotDir;player.inv=.5;effects.push({x:player.x+player.w/2,y:player.y+28,dir:shotDir,kind:'bowCharge',life:.62,maxLife:.62,color:'#ffe373'});fireProjectile('powerArrow',3.2,980,.85,190,92,280,-48);}
      if(i===4)castSkyDomain(damage);
    }
    burst(player.x+15,player.y+24,weaponData[state.weapon].color,12);
  }
  function interact(){
    if(state.zone==='camp'){const npc=nearbyNpc();if(npc){openPanel(npc.panel);audio.sfx('zone',{volume:.45});return;}if(player.x<75){notify(state.nextRegionUnlocked?'下一地区将在后续版本开放':'完成腐根林地主线后解锁下一地区');return;}if(player.x>840){enterZone('forest');return;}}
    if(state.zone==='forest'&&player.x<130&&adjacentFieldMap(activeFieldMap(),-1)){travelField(-1);return;}
    if(state.zone==='forest'&&player.x>zoneWidth-150&&adjacentFieldMap(activeFieldMap(),1)){travelField(1);return;}
    if(state.zone==='forest'&&Math.abs(player.x-checkpointX())<130){
      if(!state.checkpoint){const eliteAlive=enemies.some(e=>e.type==='elite'&&!e.dead);if(eliteAlive){notify('精英领域仍在笼罩，无法激活');return;}state.checkpoint=true;state.questStage=2;refreshQuests();notify('补给点已激活 · 进度已保存');save(false);}
      else if(state.bossDefeated&&!state.liberated){state.liberated=true;state.questStage=4;refreshQuests();save(false);enterZone('camp');notify('腐根林地已解放 · 生态开始复苏');}
      else {state.hp=state.maxHp;state.mp=state.maxMp;save(false);notify('生命与魔力已恢复，仓库已同步');}
      syncHud(); return;
    }
    if(state.zone==='boss'&&player.x<170){enterZone('camp',110);return;}
  }
  function worldPoint(event){const rect=canvas.getBoundingClientRect();return{x:(event.clientX-rect.left)*W/rect.width+camera,y:(event.clientY-rect.top)*H/rect.height+cameraY};}
  function clickableAt(x,y){
    if(state.zone==='camp'){
      const npc=campNpcs.find(n=>Math.abs(x-n.x)<52&&y>240&&y<GROUND+10);if(npc)return{kind:'npc',npc};
      if(x<85&&y>250&&y<455)return{kind:'next'};
      if(x>830&&x<955&&y>240&&y<455)return{kind:'forest'};
    }
    if(state.zone==='forest'&&x<130&&adjacentFieldMap(activeFieldMap(),-1))return{kind:'fieldPrev'};
    if(state.zone==='forest'&&x>zoneWidth-130&&adjacentFieldMap(activeFieldMap(),1))return{kind:'fieldNext'};
    if(state.zone==='forest'&&Math.abs(x-checkpointX())<75&&Math.abs(y-basePlatformAt('forest',checkpointX()).y)<150)return{kind:'checkpoint'};
    if(state.zone==='boss'&&x<110&&y>320&&y<470)return{kind:'bossExit'};
    return null;
  }
  function activateWorldTarget(target){
    audio.unlock();
    if(target.kind==='npc'){openPanel(target.npc.panel);audio.sfx('zone',{volume:.45});return;}
    if(target.kind==='next'){notify(state.nextRegionUnlocked?'下一地区将在后续版本开放':'完成腐根林地主线后解锁下一地区');return;}
    if(target.kind==='forest'){enterZone('forest');return;}
    if(target.kind==='fieldPrev'){travelField(-1);return;}
    if(target.kind==='fieldNext'){travelField(1);return;}
    if(target.kind==='checkpoint'){if(!state.checkpoint){const eliteAlive=enemies.some(e=>e.type==='elite'&&!e.dead);if(eliteAlive){notify('精英领域仍在笼罩，无法激活');return;}state.checkpoint=true;state.questStage=2;refreshQuests();notify('补给点已激活 · 进度已保存');save(false);}else if(state.bossDefeated&&!state.liberated){state.liberated=true;state.questStage=4;refreshQuests();save(false);enterZone('camp');notify('腐根林地已解放 · 生态开始复苏');}else{state.hp=state.maxHp;state.mp=state.maxMp;save(false);notify('生命与魔力已恢复，仓库已同步');}syncHud();return;}
    if(target.kind==='bossExit')enterZone('camp',110);
  }

  function selectAutoTarget(){
    const start=clamp(player.platformId,0,platforms().length-1),startX=player.x+player.w/2;
    return enemies.filter(e=>{if(e.dead||player.autoFailed.has(e))return false;const route=platformRoute(start,e.platformId,startX,e.x+e.w/2,activeRange()*.9);e.autoRouteCost=route.cost;return route.path.length&&(e.type==='elite'||e.type==='boss'||route.path.length<=4);}).sort((a,b)=>a.autoRouteCost-b.autoRouteCost)[0]||null;
  }
  function doDodge(dir=player.dir){
    if(player.dash>0||player.dashCd>0)return false;
    if(state.weapon==='staff'){
      const p=platforms()[clamp(player.platformId,0,platforms().length-1)],oldX=player.x;
      player.x=clamp(player.x+dir*138,p.x+12,p.x+p.w-player.w-12);player.vx=0;player.inv=.38;player.dashCd=.7;
      effects.push({x:oldX+player.w/2,y:player.y+30,dir,kind:'teleport',life:.42,maxLife:.42,color:'#8ae8ff'},{x:player.x+player.w/2,y:player.y+30,dir,kind:'teleport',life:.42,maxLife:.42,color:'#8ae8ff'});audio.sfx('teleport');return true;
    }
    player.dash=.2;player.dashCd=.65;player.dashDir=dir;player.inv=Math.max(player.inv,.24);effects.push({x:player.x+player.w/2,y:player.y+34,dir,kind:state.weapon==='bow'?'bowLift':'evade',life:.34,maxLife:.34,color:weaponData[state.weapon].color});audio.sfx('dash');return true;
  }
  function performJump(){
    audio.sfx(state.weapon==='staff'?'teleport':'jump');
    if(state.weapon==='staff'){
      const oldY=player.y;effects.push({x:player.x+player.w/2,y:oldY+34,dir:player.dir,kind:'teleport',life:.45,maxLife:.45,color:'#8ae8ff'});player.y=Math.max(28,player.y-105);player.vy=-245;player.inv=Math.max(player.inv,.28);effects.push({x:player.x+player.w/2,y:player.y+34,dir:player.dir,kind:'teleport',life:.45,maxLife:.45,color:'#8ae8ff'});
    }else if(state.weapon==='bow'){
      player.vy=-540;player.vx+=player.dir*70;effects.push({x:player.x+player.w/2,y:player.y+player.h,dir:player.dir,kind:'bowLift',life:.55,maxLife:.55,color:'#f3d879'});
    }else{
      player.vy=-500;effects.push({x:player.x+player.w/2,y:player.y+player.h,dir:player.dir,kind:'swordLeap',life:.42,maxLife:.42,color:'#bce9da'});
    }
    player.onGround=false;player.coyote=0;player.jumpBuffer=0;
  }

  function tryAutoEvade(target){
    const contactGap=Math.max(0,Math.max(player.x,target.x)-Math.min(player.x+player.w,target.x+target.w)),pc=player.x+player.w/2,tc=target.x+target.w/2,evadeDistance=state.weapon==='sword'?3:weaponData[state.weapon].min;
    if((state.weapon==='sword'?contactGap:Math.abs(tc-pc))>evadeDistance||!player.onGround||player.dash>0||player.dashCd>0)return false;const start=clamp(player.platformId,0,platforms().length-1),p=platforms()[start],toward=Math.sign(tc-pc)||player.dir,retreat=-toward,travel=132,room=retreat<0?player.x-p.x:p.x+p.w-(player.x+player.w);
    const blocked=enemies.some(e=>e!==target&&!e.dead&&e.platformId===start&&((e.x+e.w/2-pc)*retreat)>-8&&((e.x+e.w/2-pc)*retreat)<travel+38);if(room<travel||blocked)return false;
    if(!doDodge(retreat))return false;player.dashCd=2.8;player.dir=toward;return true;
  }
  function faceAuto(dir){if(!dir||dir===player.dir||player.autoTurnCd>0)return;player.dir=dir;player.autoTurnCd=.28;}
  function autoDirection(target){
    const playerCenter=player.x+player.w/2,targetCenter=target.x+target.w/2;
    if(player.dash>0)return 0;
    if(!player.onGround){if(player.autoLandingX!==null){const airDelta=player.autoLandingX-playerCenter;return Math.abs(airDelta)>10?Math.sign(airDelta):0;}return player.autoAirDir;}
    const start=clamp(player.platformId,0,platforms().length-1),goal=target.platformId,path=platformRoute(start,goal,playerCenter,targetCenter).path;
    if(start===goal){
      const d=targetCenter-playerCenter,abs=Math.abs(d),toward=Math.sign(d)||player.dir;
      if(tryAutoEvade(target))return 0;if(abs<=activeRange()*.92){player.vx=0;if(abs>28)faceAuto(toward);autoCombatAttack();return 0;}return toward;
    }
    if(path.length<2)return 0;
    const from=platforms()[start],to=platforms()[path[1]];
    if(to.y<from.y){
      const takeoff=takeoffPoint(from,to),d=takeoff-playerCenter,landingX=clamp(takeoff,to.x+player.w/2+18,to.x+to.w-player.w/2-18),airDir=Math.sign(landingX-playerCenter)||player.dir;
      if(Math.abs(d)>24)return Math.sign(d);
      if(player.autoJumpCd>0){player.vx=0;return 0;}player.autoLandingX=landingX;player.autoAirDir=airDir;faceAuto(airDir);player.jumpBuffer=.12;player.autoJumpCd=.35;return airDir;
    }
    const landingX=clamp(targetCenter,to.x+35,to.x+to.w-35),overlapLeft=Math.max(from.x,to.x),overlapRight=Math.min(from.x+from.w,to.x+to.w);
    if(overlapRight-overlapLeft>player.w+24){const dropX=clamp(targetCenter,overlapLeft+player.w/2+12,overlapRight-player.w/2-12),d=dropX-playerCenter;if(Math.abs(d)>24)return Math.sign(d);player.vx=0;player.autoLandingX=landingX;player.autoAirDir=Math.sign(landingX-playerCenter)||player.dir;player.y+=8;player.vy=80;player.onGround=false;return player.autoAirDir;}
    const edgeDir=platformCenter(to)>platformCenter(from)?1:-1;player.autoLandingX=landingX;player.autoAirDir=edgeDir;return edgeDir;
  }
  function autoCombatAttack(){
    if(player.buffs.lost>0)return;
    if(player.buffCd<=0&&!buffActive()&&state.mp>=buffData[state.weapon].cost){useBuff();player.autoSkillDelay=.5;return;}
    if(player.autoSkillDelay<=0){for(let i=skillNames().length-1;i>=0;i--){if(skillAvailable(i)&&player.skillCd[i]<=0&&state.mp>=skillCost(i)){useSkill(i);player.autoSkillDelay=.8;return;}}}
    doAttack();
  }

  function updateRealtimeHud(){
    renderBuffs();nearby='';if(state.zone==='camp'){const npc=nearbyNpc();if(npc)nearby=`与${npc.name}交谈`;else if(player.x<75)nearby=state.nextRegionUnlocked?'查看下一地区入口':'查看封锁入口';else if(player.x>840)nearby=`进入 ${activeFieldMap().name}`;}if(state.zone==='forest'&&player.x<130&&adjacentFieldMap(activeFieldMap(),-1))nearby='返回上一地图';else if(state.zone==='forest'&&player.x>zoneWidth-150&&adjacentFieldMap(activeFieldMap(),1))nearby=state.unlockedFieldMaps.includes(adjacentFieldMap(activeFieldMap(),1).id)?'进入下一地图':`下一地图 · 击杀 ${Math.min(8,state.fieldKills[activeFieldMap().id]||0)}/8`;else if(state.zone==='forest'&&Math.abs(player.x-checkpointX())<130)nearby=state.checkpoint?'使用补给点':'激活补给点';if(state.zone==='boss'&&player.x<170)nearby='返回营地';
    $('#prompt').classList.toggle('hidden',!nearby);if(nearby)$('#prompt').textContent=`${matchMedia('(hover:none) and (pointer:coarse)').matches||innerWidth<=760?'点击互动':'按 E'} · ${nearby}`;
    const renderLayerBars=(selector,enemy)=>{$$(selector).forEach((row,index)=>{const amount=clamp(enemy.hp/enemy.maxHp*3-index,0,1),breaking=amount<=0&&enemy.layerFade[index]>0,active=index===Math.max(0,enemy.healthLayer-1);row.classList.toggle('active',active&&!breaking);row.classList.toggle('waiting',index<enemy.healthLayer-1);row.classList.toggle('breaking',breaking);row.classList.toggle('gone',amount<=0&&!breaking);row.querySelector('i').style.width=`${100*(amount>0?amount:breaking?1:0)}%`;});};
    const boss=enemies.find(e=>e.type==='boss'&&!e.dead),elite=enemies.find(e=>e.type==='elite'&&!e.dead);$('#bossHud').classList.toggle('hidden',!boss);if(boss){$('#bossName').textContent=`Lv.${boss.level} · ${boss.displayName} · ${Math.ceil(boss.hp)} / ${boss.maxHp}`;renderLayerBars('#bossBars span',boss);}$('#eliteHud').classList.toggle('hidden',!elite);if(elite){$('#eliteName').textContent=`Lv.${elite.level} · ${elite.displayName||'灼根精英'} · ${Math.ceil(elite.hp)} / ${elite.maxHp}`;renderLayerBars('#eliteBars span',elite);$('#elitePoiseBar').style.width=`${100*elite.poise/elite.maxPoise}%`;$('#eliteDefenseIcon').classList.toggle('hidden',elite.vulnerable>0);$('#eliteWeakIcon').classList.toggle('hidden',elite.vulnerable<=0);$('#eliteStatus').textContent=elite.vulnerable>0?`硬直击破 · 受到伤害 +50% · ${elite.vulnerable.toFixed(1)} 秒`:`领域侵染 · 小怪伤害 +35% · 减伤 58%`;}
    $$('.skill').forEach((b,i)=>{const cover=b.querySelector('span');cover.style.height=`${100*player.skillCd[i]/skillCooldowns[i]}%`;cover.textContent=player.skillCd[i]>0?`${Math.ceil(player.skillCd[i])}s`:'';});$('#buffBtn').querySelector('span').style.height=`${100*player.buffCd/20}%`;renderEliteTimer();renderChannelSwitch();
  }

  function update(dt){
    uiTick-=dt;miniMapTick-=dt;if(miniMapTick<=0){miniMapTick=1/12;miniMapDue=true;}
    if(!running)return;
    const oldMp=Math.floor(state.mp);state.mp=Math.min(state.maxMp,state.mp+3.5*dt);if(Math.floor(state.mp)!==oldMp)syncHud();
    const manualMove=(keys['KeyD']||keys['ArrowRight']||mobileInput.right?1:0)-(keys['KeyA']||keys['ArrowLeft']||mobileInput.left?1:0);
    let desiredMove=manualMove;
    if(manualMove)player.autoLandingX=null;
    if(keys['Space']||keys['KeyW']||keys['ArrowUp']){player.jumpBuffer=.12;keys['Space']=keys['KeyW']=keys['ArrowUp']=false;}
    player.jumpBuffer=Math.max(0,player.jumpBuffer-dt);player.coyote=player.onGround ? .11 : Math.max(0,player.coyote-dt);
    if(state.auto&&state.zone!=='camp'&&!manualMove){
      if(!player.autoTarget||player.autoTarget.dead||!enemies.includes(player.autoTarget)||player.autoFailed.has(player.autoTarget)){player.autoTarget=selectAutoTarget();player.autoTargetTime=0;}
      else{
        const start=clamp(player.platformId,0,platforms().length-1),goal=player.autoTarget.platformId;
        if(!platformRoute(start,goal,player.x+player.w/2,player.autoTarget.x+player.autoTarget.w/2).path.length){player.autoFailed.add(player.autoTarget);player.autoTarget=selectAutoTarget();player.autoTargetTime=0;}
        else if(player.autoTarget.type==='elite'||player.autoTarget.type==='boss')player.autoTargetTime=0;
        else if((player.autoTargetTime+=dt)>=3){player.autoFailed.add(player.autoTarget);player.autoTarget=selectAutoTarget();player.autoTargetTime=0;}
      }
      if(player.autoTarget)desiredMove=autoDirection(player.autoTarget);
    }
    if(manualMove){player.autoMoveDir=player.autoPendingDir=0;player.autoPendingTime=0;}
    else if(state.auto&&player.onGround&&player.dash<=0){const requested=Math.sign(desiredMove);if(requested&&player.autoMoveDir&&requested!==player.autoMoveDir){if(player.autoPendingDir!==requested){player.autoPendingDir=requested;player.autoPendingTime=.18;}desiredMove=0;if(player.autoPendingTime<=0){player.autoMoveDir=requested;player.autoPendingDir=0;desiredMove=requested;}}else{if(requested)player.autoMoveDir=requested;player.autoPendingDir=0;player.autoPendingTime=0;}}
    if(player.dash>0){player.dash-=dt;player.vx=player.dashDir*520;}
    else{const speed=(player.attackTime>0?185:240)*(player.buffs.slow>0?.62:1);player.vx+=(desiredMove*speed-player.vx)*Math.min(1,dt*(desiredMove?14:18));if(desiredMove){if(!state.auto||manualMove)player.dir=desiredMove;else faceAuto(desiredMove);}}
    if(player.jumpBuffer>0&&player.coyote>0)performJump();
    const wasGrounded=player.onGround,fallSpeed=player.vy,previousBottom=player.y+player.h;
    player.vy+=900*dt;player.x+=player.vx*dt;player.y+=player.vy*dt;player.x=clamp(player.x,20,state.zone==='camp'?900:zoneWidth-player.w-15);
    player.onGround=false;
    if(player.vy>=0){
      const landing=platforms().filter(p=>player.x+player.w*.72>p.x&&player.x+player.w*.28<p.x+p.w&&previousBottom<=p.y+3&&player.y+player.h>=p.y).sort((a,b)=>a.y-b.y)[0];
      if(landing){player.y=landing.y-player.h;player.vy=0;player.onGround=true;player.platformId=platforms().indexOf(landing);player.autoLandingX=null;if(state.zone==='forest'&&player.platformId>0){advanceMapActivity(activeFieldMap(),'climb',1,player.platformId);if(state.quests.heights.status==='active'){const visited=state.quests.heights.platforms||(state.quests.heights.platforms=[]);if(!visited.includes(player.platformId)){visited.push(player.platformId);refreshQuests();save(false);}}}if(!wasGrounded&&fallSpeed>130)audio.sfx('land',{volume:clamp(fallSpeed/520,.35,1)});}
    }
    if(player.y>zoneHeight+80){const respawnX=state.zone==='forest'&&state.checkpoint?checkpointX():110,base=basePlatformAt(state.zone,respawnX);player.x=respawnX;player.y=base.y-player.h;player.platformId=platforms().indexOf(base);player.vx=player.vy=0;player.onGround=true;state.hp=Math.max(1,state.hp-10);notify('跌落后回到最近落脚点');syncHud();}
    player.animTime+=dt;player.stepCd=Math.max(0,player.stepCd-dt);if(player.onGround&&Math.abs(player.vx)>55&&player.attackTime<=0&&player.stepCd<=0){audio.sfx('step',{volume:clamp(Math.abs(player.vx)/240,.45,1)});player.stepCd=.28;}player.inv=Math.max(0,player.inv-dt);player.dashCd=Math.max(0,player.dashCd-dt);player.attackCd=Math.max(0,player.attackCd-dt);player.attackTime=Math.max(0,player.attackTime-dt);player.autoJumpCd=Math.max(0,player.autoJumpCd-dt);player.autoSkillDelay=Math.max(0,player.autoSkillDelay-dt);player.autoPendingTime=Math.max(0,player.autoPendingTime-dt);player.autoTurnCd=Math.max(0,player.autoTurnCd-dt);player.buffCd=Math.max(0,player.buffCd-dt);player.emoteTime=Math.max(0,player.emoteTime-dt);if(!player.emoteTime)player.emote=null;player.skillCd=player.skillCd.map(v=>Math.max(0,v-dt));Object.keys(player.buffs).forEach(k=>player.buffs[k]=Math.max(0,player.buffs[k]-dt));
    const eliteActive=enemies.some(e=>e.type==='elite'&&!e.dead);
    enemies.forEach(e=>{
      if(e.dead)return;e.enraged=eliteActive&&(e.type==='mush'||e.type==='moth');e.animTime+=dt;e.hit=Math.max(0,e.hit-dt);e.stun=Math.max(0,e.stun-dt);e.slow=Math.max(0,e.slow-dt);e.vulnerable=Math.max(0,(e.vulnerable||0)-dt);e.layerFade=e.layerFade.map(v=>Math.max(0,v-dt));e.attackCd-=dt;e.debuffCd-=dt;e.attackTime=Math.max(0,e.attackTime-dt);
      const d=player.x+player.w/2-(e.x+e.w/2),near=Math.abs(d)<330,speedScale=(e.slow>0?.45:1)*(e.enraged?1.15:1)*(e.speedMult||1);e.dir=Math.sign(d)||e.dir;
      if(e.type==='boss'&&near&&e.debuffCd<=0&&e.stun<=0)castBossDebuff(e);
      if(e.stun>0){e.attackTime=0;e.vx*=Math.pow(.05,dt);e.y=e.type==='moth'?e.floorY-100+Math.sin(e.animTime*3+e.phase)*5:e.floorY-e.h;}
      else if(e.type==='moth'){
        const flySpeed=(near&&Math.abs(d)>55?Math.sign(d)*88:Math.sin(e.animTime+e.phase)*24)*speedScale;e.vx+=(flySpeed-e.vx)*Math.min(1,dt*4);
        if(near&&Math.abs(d)<=65&&e.attackCd<=0){e.attackCd=e.enraged?1.1:1.4;e.attackTime=.48;effects.push({x:e.x+e.w/2,y:e.y+e.h/2,dir:e.dir,kind:'enemyDive',life:.5,maxLife:.5,color:'#d76dff'});soundAt('enemyAttack',e.x+e.w/2,e.type);const canHit=player.inv<=0&&player.dash<=0;playerHit(e.damage*(e.enraged?1.35:1),e.x,e.type);if(canHit)applyEnemyStatus(e);}
        const dive=e.attackTime>0?Math.sin((.48-e.attackTime)/.48*Math.PI)*48:0;
        e.y=e.floorY-100+Math.sin(e.animTime*4+e.phase)*16+dive;
      }else{
        if(near&&Math.abs(d)>e.w*.72){const chase=Math.sign(d)*(e.type==='boss'?62:54)*speedScale;e.vx+=(chase-e.vx)*Math.min(1,dt*5);}
        else if(near&&e.attackCd<=0){e.attackCd=e.type==='boss'?1.05:e.enraged?1.05:1.35;e.attackTime=e.type==='boss'?.55:.38;effects.push({x:e.x+e.w/2,y:e.y+e.h*.55,dir:e.dir,kind:e.type==='boss'?'enemyBoss':'enemySpore',life:e.type==='boss'?.65:.42,maxLife:e.type==='boss'?.65:.42,color:e.type==='boss'?'#ff4a8b':'#d37bff'});soundAt('enemyAttack',e.x+e.w/2,e.type);const canHit=player.inv<=0&&player.dash<=0;playerHit(e.damage*(e.enraged?1.35:1),e.x,e.type);if(canHit)applyEnemyStatus(e);}
        else if(!near&&Math.abs(e.vx)<8)e.vx=(e.x>e.homeX?-1:1)*(e.type==='boss'?38:25)*speedScale;
        e.y=e.floorY-e.h;
      }
      e.vx*=Math.pow(.45,dt);e.x+=e.vx*dt;
      e.soundStep-=dt;if(near&&Math.abs(e.vx)>18&&e.soundStep<=0){soundAt('enemyMove',e.x+e.w/2,e.type,.5);e.soundStep=e.type==='moth'?.62:.86;}
      if(e.x<=e.minX||e.x>=e.maxX){e.x=clamp(e.x,e.minX,e.maxX);e.vx*=-.65;e.dir=e.vx<0?-1:1;}
    });
    attacks.forEach(a=>{a.life-=dt;a.x+=(a.vx||0)*dt;const active=a.maxLife-a.life>=(a.delay||0);if(active)enemies.forEach(e=>{if(!e.dead&&!a.hits.has(e)&&rects(a,e)){a.hits.add(e);if(state.auto&&e===player.autoTarget)player.autoTargetTime=0;const resist=e.type==='boss'?.45:e.type==='elite'?.65:1,critical=Math.random()<criticalChance(),vulnerable=e.type==='elite'&&e.vulnerable>0?1.5:1,defense=(e.type==='boss'?.35:e.type==='elite'?.42:e.enraged?.78:1)*(e.damageTaken||1),dealt=Math.max(1,Math.round(a.damage*(critical?1.75:1)*vulnerable*defense));if(damageEnemy(e,dealt,a.dir*(a.knock||13)*resist)){addDamageNumber(e.x+e.w/2,e.y-5,dealt,critical,false);damageElitePoise(e,a.kind);}e.stun=Math.max(e.stun,(a.stun||0)*resist);e.slow=Math.max(e.slow,(a.slow||0)*resist);effects.push({x:e.x+e.w/2,y:e.y+e.h/2,dir:a.dir,kind:a.kind==='arrow'||a.kind==='pierce'||a.kind==='powerArrow'?'impactPierce':a.kind==='orb'||a.kind==='orbBig'||a.kind==='nova'||a.kind==='meteor'||a.kind==='starfallPulse'?'impactMagic':'impactSlash',life:.34,maxLife:.34,color:a.color});}});});attacks=attacks.filter(a=>a.life>0);
    if(starfallUltimate){if(starfallUltimate.zone!==state.zone||((starfallUltimate.life-=dt)<=0))starfallUltimate=null;}
    effects.forEach(f=>f.life-=dt);effects=effects.filter(f=>f.life>0);if(effects.length>80)effects.splice(0,effects.length-80);shake=Math.max(0,shake-dt*24);
    particles.forEach(p=>{p.life-=dt;p.vy+=300*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;});particles=particles.filter(p=>p.life>0);
    damageNumbers.forEach(d=>{d.life-=dt;d.x+=d.drift*dt;d.y+=d.vy*dt;d.vy+=20*dt;});damageNumbers=damageNumbers.filter(d=>d.life>0);
    drops.forEach(d=>{d.life+=dt;const px=player.x+player.w/2,py=player.y+player.h/2,dx=px-d.x,dy=py-d.y,dist=Math.hypot(dx,dy);if(d.life<d.collectAt){d.vy+=420*dt;d.vx*=Math.pow(.2,dt);d.x+=d.vx*dt;d.y+=d.vy*dt;const floor=d.floorY??basePlatformAt(state.zone,d.x).y-8;if(d.y>floor){d.y=floor;d.vy=-Math.abs(d.vy)*.24;}}else{d.vx+=dx*dt*18;d.vy+=dy*dt*18;d.vx*=Math.pow(.28,dt);d.vy*=Math.pow(.28,dt);d.x+=d.vx*dt;d.y+=d.vy*dt;}if(d.life>=d.collectAt&&dist<26){d.picked=true;if(state.zone==='forest')advanceMapActivity(activeFieldMap(),'collect');if(d.kind==='potion'){if(state.quests.loot.status==='active')state.quests.loot.potions=(state.quests.loot.potions||0)+1;usePotion(d.potion);}else if(d.kind==='gear'){state.gear.push(d.gear);if(state.quests.armament.status==='active')state.quests.armament.gear=(state.quests.armament.gear||0)+1;if(state.quests.loot.status==='active')state.quests.loot.gear=(state.quests.loot.gear||0)+1;audio.sfx('level',{volume:.55});notify(`获得${gearQualities[d.gear.quality].name}装备 · ${d.gear.name}`);addChatMessage('system',`装备掉落 · ${d.gear.name}`,'xp');}else{state.gold+=d.value;if(state.quests.loot.status==='active')state.quests.loot.gold=(state.quests.loot.gold||0)+d.value;audio.sfx('coin',{volume:.65});burst(d.x,d.y,'#ffd55d',5);}refreshQuests();save(false);}});drops=drops.filter(d=>!d.picked);
    enemies=enemies.filter(e=>!e.dead);updateAutoProgress(dt);
    [1,2].forEach(id=>refreshChannelElite(state.channels[id],id));if(state.zone==='forest'&&channelState().eliteReady)spawnElite();if(state.zone==='forest'&&((state.checkpoint&&!(state.auto&&state.autoMode==='progress'))||(state.auto&&state.autoMode==='map'))){respawns=respawns.map(v=>v-dt);const ready=respawns.filter(v=>v<=0).length;respawns=respawns.filter(v=>v>0);for(let i=0;i<ready;i++)spawnReinforcement();}else respawns=[];
    camera+=(clamp(player.x-W*.42,0,Math.max(0,(state.zone==='camp'?960:zoneWidth)-W))-camera)*Math.min(1,dt*6);cameraY+=(clamp(player.y-H*.55,0,Math.max(0,zoneHeight-H))-cameraY)*Math.min(1,dt*6);
    if(state.zone==='forest'&&state.quests.landmarks.status==='active'){const mark=player.x>=3300?3:player.x>=2600?2:player.x>=1100?1:player.x>=180?0:-1,names=['菌菇聚落','荧光菌瀑','补给前哨','巢穴入口'],marks=state.quests.landmarks.marks||(state.quests.landmarks.marks=[]);if(mark>=0&&!marks.includes(mark)){marks.push(mark);notify(`发现探索地标 · ${names[mark]}`);addChatMessage('system',`区域探索 · ${names[mark]}`,'xp');refreshQuests();save(false);}}
    if(uiTick<=0){uiTick=1/12;updateRealtimeHud();}
  }

  function drawEliteAtmosphere(){
    if(!enemies.some(e=>e.type==='elite'&&!e.dead))return;const pulse=.2+Math.sin(player.animTime*2.5)*.04,glow=ctx.createRadialGradient(W*.5,H*.45,80,W*.5,H*.45,620);glow.addColorStop(0,'rgba(255,75,48,.04)');glow.addColorStop(.55,`rgba(126,12,24,${pulse})`);glow.addColorStop(1,'rgba(18,0,6,.5)');ctx.fillStyle='rgba(22,0,5,.22)';ctx.fillRect(0,0,W,H);ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(255,55,40,.18)';for(let i=0;i<20;i++){const x=(i*157+player.animTime*28)%W,y=(i*71+37)%H;ctx.beginPath();ctx.arc(x,y,1.5+i%3,0,Math.PI*2);ctx.fill();}ctx.save();ctx.filter='blur(10px)';ctx.shadowBlur=24;ctx.shadowColor='rgba(255,24,42,.7)';ctx.strokeStyle=`rgba(255,35,48,${.2+Math.sin(player.animTime*4)*.05})`;ctx.lineWidth=20;ctx.strokeRect(8,8,W-16,H-16);ctx.restore();
  }
  function prepareSceneGradients(){
    const m=maps[state.zone],key=`${state.zone}:${m.sky}`;if(sceneGradients.zone!==key){const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,m.sky);sky.addColorStop(1,'#071117');sceneGradients.zone=key;sceneGradients.sky=sky;}if(!sceneGradients.mist){const mist=ctx.createLinearGradient(0,250,0,540);mist.addColorStop(0,'rgba(92,231,220,0)');mist.addColorStop(.65,'rgba(92,231,220,.08)');mist.addColorStop(1,'rgba(4,14,18,.26)');sceneGradients.mist=mist;}if(!sceneGradients.vignette){const vignette=ctx.createRadialGradient(W/2,H/2,180,W/2,H/2,560);vignette.addColorStop(.55,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,5,8,.5)');sceneGradients.vignette=vignette;}}
  function isWorldVisible(x,y,w=0,h=0,margin=96){return x+w>=camera-margin&&x<=camera+W+margin&&y+h>=cameraY-margin&&y<=cameraY+H+margin;}
  function draw(){
    prepareSceneGradients();ctx.fillStyle=sceneGradients.sky;ctx.fillRect(0,0,W,H);
    drawBackgroundArt();
    ctx.save();ctx.translate(-camera+(shake?((Math.random()-.5)*shake):0),-cameraY+(shake?((Math.random()-.5)*shake):0));
    if(state.zone==='forest')drawSectionProps();drawPlatforms();
    if(state.zone==='camp')drawCamp();else if(state.zone==='forest')drawForestProps();else drawBossProps();
    attacks.forEach(a=>{if(isWorldVisible(a.x,a.y,a.w,a.h,180))drawAttack(a);});effects.forEach(f=>{if(isWorldVisible(f.x,f.y,0,0,320))drawEffect(f);});
    drops.forEach(d=>{if(isWorldVisible(d.x,d.y,0,0,32))drawDrop(d);});enemies.forEach(e=>{if(!e.dead&&isWorldVisible(e.x,e.y,e.w,e.h,96))drawEnemy(e);});drawPlayer();particles.forEach(p=>{if(!isWorldVisible(p.x,p.y,0,0,24))return;ctx.globalAlpha=clamp(p.life*2,0,1);ctx.shadowBlur=8;ctx.shadowColor=p.color;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();});damageNumbers.forEach(d=>{if(isWorldVisible(d.x,d.y,0,0,48))drawDamageNumber(d);});ctx.shadowBlur=0;ctx.globalAlpha=1;ctx.restore();drawEliteAtmosphere();
    if(starfallUltimate)drawStarfallUltimate();
    ctx.fillStyle=sceneGradients.vignette;ctx.fillRect(0,0,W,H);
    if(miniMapDue){drawMiniMap();miniMapDue=false;}
  }
  function drawMiniMap(){
    const mw=miniCanvas.width,mh=miniCanvas.height,pad=8,worldW=state.zone==='forest'?zoneWidth:960,worldH=state.zone==='forest'?zoneHeight:H,sx=(mw-pad*2)/worldW,sy=(mh-14)/worldH;
    miniCtx.clearRect(0,0,mw,mh);const bg=miniCtx.createLinearGradient(0,0,0,mh);bg.addColorStop(0,'#102c32');bg.addColorStop(1,'#07151c');miniCtx.fillStyle=bg;miniCtx.fillRect(0,0,mw,mh);
    miniCtx.fillStyle='rgba(117,233,178,.08)';miniCtx.fillRect(pad+clamp(camera,0,Math.max(0,worldW-W))*sx,3+clamp(cameraY,0,Math.max(0,worldH-H))*sy,Math.min(W,worldW)*sx,Math.min(H,worldH)*sy);miniCtx.strokeStyle='rgba(143,238,192,.25)';miniCtx.lineWidth=1;miniCtx.strokeRect(pad+clamp(camera,0,Math.max(0,worldW-W))*sx+.5,3.5+clamp(cameraY,0,Math.max(0,worldH-H))*sy,Math.min(W,worldW)*sx-1,Math.min(H,worldH)*sy-1);
    platforms().forEach((p,i)=>{const x=pad+clamp(p.x,0,worldW)*sx,y=5+p.y*sy,w=Math.max(2,Math.min(p.w,worldW-Math.max(0,p.x))*sx);miniCtx.fillStyle=i===0?'#39705a':'#5aac79';miniCtx.fillRect(x,y,w,i===0?5:3);});
    const marker=(x,y,color,r=2)=>{miniCtx.fillStyle=color;miniCtx.shadowBlur=r>2?7:3;miniCtx.shadowColor=color;miniCtx.beginPath();miniCtx.arc(pad+clamp(x,0,worldW)*sx,5+clamp(y,0,worldH)*sy,r,0,Math.PI*2);miniCtx.fill();miniCtx.shadowBlur=0;};
    if(state.zone==='camp'){campNpcs.forEach(n=>marker(n.x,GROUND-58,n.color,2.2));marker(35,GROUND-70,state.nextRegionUnlocked?'#76bdff':'#65727b',3);marker(890,GROUND-88,'#72eca9',3);}
    if(state.zone==='forest'){const current=activeFieldMap(),previous=adjacentFieldMap(current,-1),next=adjacentFieldMap(current,1);if(previous)marker(55,basePlatformAt('forest',55).y-72,'#72eca9',3);if(next)marker(zoneWidth-65,basePlatformAt('forest',zoneWidth-65).y-72,state.unlockedFieldMaps.includes(next.id)?'#ffe77d':'#7a8781',3);marker(checkpointX(),basePlatformAt('forest',checkpointX()).y-115,state.checkpoint?'#80f3a5':'#7a8781',3);}
    if(state.zone==='boss')marker(35,GROUND-38,'#72eca9',3);
    enemies.filter(e=>!e.dead).forEach(e=>marker(e.x+e.w/2,e.y+e.h/2,e.type==='boss'?'#ff4d88':e.type==='elite'?'#ffb35c':e.type==='moth'?'#65dfff':'#d77dff',e.type==='boss'?3.5:e.type==='elite'?3:1.8));
    const px=pad+clamp(player.x+player.w/2,0,worldW)*sx,py=5+clamp(player.y+player.h/2,0,worldH)*sy;miniCtx.save();miniCtx.translate(px,py);miniCtx.rotate(player.dir>0?Math.PI/2:-Math.PI/2);miniCtx.fillStyle='#fff4a8';miniCtx.shadowBlur=9;miniCtx.shadowColor='#ffe46b';miniCtx.beginPath();miniCtx.moveTo(0,-5);miniCtx.lineTo(4,4);miniCtx.lineTo(0,2);miniCtx.lineTo(-4,4);miniCtx.closePath();miniCtx.fill();miniCtx.restore();
  }
  function drawStarfallUltimate(){
    const u=starfallUltimate,t=clamp(1-u.life/u.maxLife,0,1),fade=Math.min(1,t*5,(1-t)*7),x=W*(.7-.08*t),y=-125+(H*.86+125)*(t*t*(3-2*t)),r=(u.enhanced?124:108)+Math.sin(t*18)*3;
    ctx.save();ctx.globalAlpha=.82*fade;ctx.fillStyle='#02030d';ctx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation='lighter';for(let i=0;i<34;i++){const sx=(i*97+31)%W,sy=(i*53+17)%H,pulse=.25+.55*Math.abs(Math.sin(t*8+i));ctx.globalAlpha=fade*pulse;ctx.fillStyle=i%4?'#9abfff':'#fff3bb';ctx.beginPath();ctx.arc(sx,sy,1+i%3*.45,0,Math.PI*2);ctx.fill();}
    ctx.globalCompositeOperation='source-over';const trail=ctx.createLinearGradient(x,y-r*2,x+90,y-310);trail.addColorStop(0,'rgba(255,190,93,.72)');trail.addColorStop(.45,'rgba(118,94,255,.32)');trail.addColorStop(1,'rgba(68,86,255,0)');ctx.globalAlpha=fade*.75;ctx.fillStyle=trail;ctx.beginPath();ctx.moveTo(x-r*.72,y-r*.45);ctx.quadraticCurveTo(x+20,y-210,x+98,y-340);ctx.lineTo(x+185,y-315);ctx.quadraticCurveTo(x+r*.65,y-125,x+r*.72,y-r*.35);ctx.closePath();ctx.fill();
    ctx.shadowBlur=55;ctx.shadowColor='#ff9b54';const glow=ctx.createRadialGradient(x-r*.3,y-r*.35,6,x,y,r);glow.addColorStop(0,'#fffbd2');glow.addColorStop(.2,'#ffc96d');glow.addColorStop(.5,'#ce5c55');glow.addColorStop(.78,'#53345f');glow.addColorStop(1,'#15152e');ctx.globalAlpha=fade;ctx.fillStyle=glow;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffce74';ctx.lineWidth=5;ctx.stroke();ctx.shadowBlur=0;
    ctx.globalAlpha=fade*.72;ctx.fillStyle='#40233f';for(let i=0;i<9;i++){const a=i*2.17+1.2,cr=8+i%3*5;ctx.beginPath();ctx.ellipse(x+Math.cos(a)*r*.56,y+Math.sin(a)*r*.48,cr*1.45,cr,a*.4,0,Math.PI*2);ctx.fill();}
    ctx.strokeStyle='#ffe29a';ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.globalAlpha=fade*(.55-i*.13);ctx.beginPath();ctx.ellipse(x,y,r+18+i*17,(r+18+i*17)*.26,-.16,0,Math.PI*2);ctx.stroke();}ctx.restore();
  }
  function drawDrop(d){ctx.save();ctx.translate(d.x,d.y);const homing=d.life>=d.collectAt,pulse=1+Math.sin(d.life*7+d.spin)*.09;ctx.scale(pulse,homing?pulse:Math.abs(Math.cos(d.life*5+d.spin))*.34+.66);ctx.shadowBlur=homing?24:14;ctx.shadowColor=d.kind==='coin'?'#ffcf47':d.color;ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(0,11,12,3,0,0,Math.PI*2);ctx.fill();if(d.kind==='potion'){ctx.fillStyle=d.color;ctx.strokeStyle='#efffff';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-8,-8,16,18,5);ctx.fill();ctx.stroke();ctx.fillStyle='#e9ffff';ctx.fillRect(-5,-13,10,5);ctx.fillStyle='#102330';ctx.font=d.glyph==='×2'?'bold 7px sans-serif':'bold 10px sans-serif';ctx.textAlign='center';ctx.fillText(d.glyph,0,5);}else if(d.kind==='gear'){ctx.fillStyle='rgba(5,15,24,.9)';ctx.strokeStyle=d.color;ctx.lineWidth=2.5;ctx.beginPath();ctx.roundRect(-13,-13,26,26,6);ctx.fill();ctx.stroke();ctx.fillStyle=d.color;ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.fillText(d.glyph,0,6);}else{ctx.fillStyle='#ffd557';ctx.strokeStyle='#fff0a0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#9c6517';ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.fillText('G',0,3);}if(!homing&&d.life>.6){ctx.globalAlpha=.55+.35*Math.sin(d.life*6);ctx.strokeStyle=d.kind==='coin'?'#ffe99a':d.color;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,(d.kind==='gear'?19:14)+Math.sin(d.life*4)*2,0,Math.PI*2);ctx.stroke();}ctx.restore();}
  function drawDamageNumber(d){const alpha=clamp(d.life*1.6,0,1),text=d.critical?`暴击 ${d.value}`:`${d.taken?'-':''}${d.value}`;ctx.save();ctx.globalAlpha=alpha;ctx.textAlign='center';ctx.textBaseline='bottom';ctx.font=d.critical?'900 20px sans-serif':'900 13px sans-serif';ctx.lineWidth=d.critical?5:3;ctx.strokeStyle='rgba(2,7,10,.86)';ctx.fillStyle=d.critical?(d.taken?'#ff825c':'#ffd84f'):(d.taken?'#ff6d78':'#effff4');ctx.shadowBlur=d.critical?14:7;ctx.shadowColor=ctx.fillStyle;ctx.strokeText(text,d.x,d.y);ctx.fillText(text,d.x,d.y);ctx.restore();}
  function drawAttack(a){
    const t=1-a.life/a.maxLife,alpha=Math.sin(clamp(t,0,1)*Math.PI);ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=a.color;ctx.fillStyle=a.color;ctx.shadowBlur=26;ctx.shadowColor=a.color;ctx.lineCap='round';ctx.lineJoin='round';
    if(a.kind==='jobBlade'){ctx.translate(a.x+a.w/2,a.y+a.h/2);ctx.scale(a.dir,1);for(let i=0;i<11;i++){ctx.globalAlpha=alpha*(1-i*.065);ctx.strokeStyle=i%3===0?'#ffffff':i%2?'#79ffd0':'#d7fff1';ctx.lineWidth=27-i*1.9;ctx.beginPath();ctx.moveTo(-a.w*.52-i*9,a.h*.38-i*8);ctx.quadraticCurveTo(0,-a.h*.72-i*3,a.w*.54+i*10,-a.h*.32+i*5);ctx.stroke();}ctx.globalAlpha=alpha*.8;ctx.rotate(t*1.8);ctx.strokeStyle='#fff8bd';ctx.lineWidth=4;for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(34+i%2*12,0);ctx.lineTo(125+t*75,0);ctx.stroke();ctx.fillStyle=i%2?'#ffffff':'#8effcf';ctx.beginPath();ctx.arc(52+i%3*13,0,2.5+i%2,0,Math.PI*2);ctx.fill();}ctx.rotate(-t*3.5);ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,a.w*(.28+i*.06),a.h*(.18+i*.05),0,0,Math.PI*2);ctx.stroke();}}
    else if(a.kind==='wave'){const g=ctx.createLinearGradient(a.x,a.y,a.x+a.w,a.y);g.addColorStop(0,'rgba(125,232,255,0)');g.addColorStop(.42,'#7de8ff');g.addColorStop(.72,'#f4ffff');g.addColorStop(1,'rgba(125,232,255,0)');ctx.strokeStyle=g;for(let i=0;i<5;i++){ctx.globalAlpha=alpha*(1-i*.16);ctx.lineWidth=15-i*2.6;ctx.beginPath();ctx.moveTo(a.x-i*13,a.y+a.h*(.86-i*.07));ctx.quadraticCurveTo(a.x+a.w*.5,a.y-30-i*6,a.x+a.w+i*12,a.y+a.h*(.24+i*.07));ctx.stroke();}ctx.globalAlpha=alpha;ctx.strokeStyle='#ffffff';ctx.lineWidth=2;for(let i=0;i<7;i++){const x=a.x+a.w*(.18+i*.12),y=a.y+a.h*(.55-Math.sin(i*1.4+t*5)*.32);ctx.beginPath();ctx.moveTo(x-8,y+5);ctx.lineTo(x+8,y-5);ctx.stroke();ctx.fillStyle='#cffff6';ctx.beginPath();ctx.arc(x,y,2.4,0,Math.PI*2);ctx.fill();}}
    else if(a.kind==='spin'){ctx.translate(a.x+a.w/2,a.y+a.h/2);ctx.rotate(t*Math.PI*3);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.globalAlpha=alpha*(1-i*.12);ctx.lineWidth=12-i*2;ctx.beginPath();ctx.arc(0,0,a.w*.3+i*7,-.75,.7);ctx.stroke();ctx.strokeStyle=i%2?'#f7ffff':a.color;}ctx.globalAlpha=alpha*.35;ctx.strokeStyle=a.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,a.w*.44,0,Math.PI*2);ctx.stroke();}
    else if(a.kind==='dash'){for(let i=0;i<6;i++){ctx.globalAlpha=alpha*(1-i*.13);ctx.lineWidth=13-i*1.6;ctx.beginPath();ctx.moveTo(a.x-a.dir*i*22,a.y+10+i*11);ctx.lineTo(a.x+a.w-a.dir*i*13,a.y-5+i*8);ctx.stroke();}ctx.globalAlpha=alpha;ctx.fillStyle='#fff4ba';ctx.beginPath();ctx.moveTo(a.x+a.w*.7,a.y+4);ctx.lineTo(a.x+a.w,a.y+a.h*.42);ctx.lineTo(a.x+a.w*.7,a.y+a.h*.75);ctx.lineTo(a.x+a.w*.78,a.y+a.h*.38);ctx.closePath();ctx.fill();}
    else if(a.kind==='orb'||a.kind==='orbBig'){const r=Math.min(a.w,a.h)/2;ctx.translate(a.x+r,a.y+r);ctx.save();ctx.scale(a.dir,1);for(let i=0;i<6;i++){ctx.globalAlpha=alpha*(.12+i*.06);ctx.strokeStyle=i%2?'#eaffff':a.color;ctx.lineWidth=9-i;ctx.beginPath();ctx.moveTo(-r-i*14,(i-2.5)*5);ctx.quadraticCurveTo(-r*.55,Math.sin(t*8+i)*14,-r*.15,0);ctx.stroke();}ctx.restore();ctx.save();ctx.rotate(t*6);const g=ctx.createRadialGradient(-r*.2,-r*.25,2,0,0,r);g.addColorStop(0,'#fff');g.addColorStop(.18,'#dfffff');g.addColorStop(.4,a.color);g.addColorStop(.78,'rgba(38,162,193,.42)');g.addColorStop(1,'rgba(45,238,210,0)');ctx.fillStyle=g;ctx.globalAlpha=.62+alpha*.36;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#eaffff';ctx.lineWidth=2.5;for(let i=0;i<4;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.ellipse(0,0,r*1.08,r*(.34+i*.05),0,0,Math.PI*2);ctx.stroke();}for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.fillStyle=i%2?'#fff':'#72e6ff';ctx.beginPath();ctx.arc(r*.82,0,2.4+i%2,0,Math.PI*2);ctx.fill();}ctx.restore();ctx.fillStyle='#ffffff';ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(-r*.18,-r*.22,r*.16,0,Math.PI*2);ctx.fill();}
    else if(a.kind==='arrow'||a.kind==='pierce'||a.kind==='powerArrow'){const power=a.kind==='powerArrow',pierce=a.kind==='pierce',half=a.w/2,head=power?28:pierce?17:12,shaft=power?8:pierce?6:4;ctx.translate(a.x+half,a.y+a.h/2);ctx.scale(a.dir,1);if(power||pierce){for(let i=0;i<(power?7:5);i++){const y=(i-(power?3:2))*(power?10:8);ctx.globalAlpha=alpha*(.2+(i%3)*.12);ctx.strokeStyle=i%2?'#fff5b5':a.color;ctx.lineWidth=power?4:2.5;ctx.beginPath();ctx.moveTo(-half-(power?55:35)-i*10,y);ctx.lineTo(half-head-18,y*.25);ctx.stroke();}}ctx.globalAlpha=alpha;ctx.shadowBlur=power?32:18;ctx.strokeStyle=power?'#ffd85e':a.color;ctx.lineWidth=shaft;ctx.beginPath();ctx.moveTo(-half+16,0);ctx.lineTo(half-head+3,0);ctx.stroke();ctx.strokeStyle='#fffbe3';ctx.lineWidth=power?2.5:1.5;ctx.stroke();ctx.fillStyle=power?'#fff0a0':'#fff7c2';ctx.beginPath();ctx.moveTo(half,0);ctx.lineTo(half-head,-head*.55);ctx.lineTo(half-head+5,0);ctx.lineTo(half-head,head*.55);ctx.closePath();ctx.fill();ctx.strokeStyle=power?'#ffd85e':'#fff0a2';ctx.lineWidth=power?5:3;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(-half+26,0);ctx.lineTo(-half+4,side*(power?13:8));ctx.lineTo(-half+15,0);ctx.stroke();}for(let i=1;i<(power?6:pierce?4:2);i++){ctx.globalAlpha=alpha*(.52-i*.07);ctx.strokeStyle=i%2?'#fff5b8':a.color;ctx.lineWidth=Math.max(2,shaft-i);ctx.beginPath();ctx.moveTo(-half-i*(power?30:22),0);ctx.lineTo(-half+46-i*9,0);ctx.stroke();}}
    else if(a.kind==='rootBurst'){for(let i=0;i<8;i++){const x=a.x+12+i*a.w/8,h=a.h*(.35+.62*Math.sin(clamp(t*1.4+i*.08,0,1)*Math.PI));ctx.globalAlpha=alpha*(.75+(i%3)*.1);ctx.strokeStyle=i%2?'#a9f08e':a.color;ctx.lineWidth=9-i%3*2;ctx.beginPath();ctx.moveTo(x,a.y+a.h);ctx.quadraticCurveTo(x+(i%2?22:-22),a.y+a.h-h*.55,x+(i%2?9:-9),a.y+a.h-h);ctx.stroke();ctx.fillStyle='#d9ffb6';ctx.beginPath();ctx.ellipse(x+(i%2?11:-11),a.y+a.h-h*.55,8,3,i%2?.6:-.6,0,Math.PI*2);ctx.fill();}}
    else if(a.kind==='nova'){ctx.translate(a.x+a.w/2,a.y+a.h/2);for(let i=0;i<6;i++){ctx.globalAlpha=alpha*(1-i*.12);ctx.strokeStyle=i%2?'#efffff':a.color;ctx.lineWidth=10-i*1.35;ctx.beginPath();ctx.arc(0,0,18+i*18+t*68,0,Math.PI*2);ctx.stroke();}ctx.rotate(t*2);ctx.globalAlpha=alpha*.9;ctx.lineWidth=3;for(let ring=0;ring<2;ring++){ctx.beginPath();for(let i=0;i<16;i++){const r=i%2?(ring?58:38):(ring?98:70),a0=i*Math.PI/8;const x=Math.cos(a0)*r,y=Math.sin(a0)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.stroke();ctx.rotate(-t*3);}for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.fillStyle=i%2?'#fff':'#72e6ff';ctx.beginPath();ctx.moveTo(76+t*35,0);ctx.lineTo(66+t*25,-5);ctx.lineTo(66+t*25,5);ctx.closePath();ctx.fill();}}
    else if(a.kind==='rain'){const storm=ctx.createLinearGradient(0,a.y,0,a.y+a.h);storm.addColorStop(0,'rgba(255,238,126,.28)');storm.addColorStop(.35,'rgba(243,211,108,.08)');storm.addColorStop(1,'rgba(243,211,108,0)');ctx.fillStyle=storm;ctx.globalAlpha=alpha*.8;ctx.beginPath();ctx.ellipse(a.x+a.w/2,a.y+16,a.w*.46,28,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff1a0';ctx.lineWidth=2;ctx.setLineDash([9,7]);ctx.beginPath();ctx.ellipse(a.x+a.w/2,a.y+a.h-6,a.w*.43,15,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);for(let i=0;i<24;i++){const x=a.x+12+((i*83)%Math.max(20,a.w-24)),drop=((t*470+i*53)%a.h),len=54+(i%4)*7,y=a.y+drop;ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/2);ctx.globalAlpha=alpha*(.52+(i%4)*.12);ctx.shadowBlur=18;ctx.shadowColor=a.color;ctx.strokeStyle=i%3?'#ffe879':'#fffbd2';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-len/2+9,0);ctx.lineTo(len/2-11,0);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.3;ctx.stroke();ctx.fillStyle='#fff2a5';ctx.beginPath();ctx.moveTo(len/2,0);ctx.lineTo(len/2-14,-7);ctx.lineTo(len/2-10,0);ctx.lineTo(len/2-14,7);ctx.closePath();ctx.fill();ctx.strokeStyle='#ffe879';ctx.lineWidth=3;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(-len/2+13,0);ctx.lineTo(-len/2-3,side*7);ctx.lineTo(-len/2+5,0);ctx.stroke();}ctx.restore();if(drop>a.h-34){ctx.globalAlpha=alpha*.7;ctx.strokeStyle='#ffd95f';ctx.lineWidth=3;for(let r=0;r<4;r++){ctx.beginPath();ctx.moveTo(x,a.y+a.h-7);ctx.lineTo(x+Math.cos(r*Math.PI/2)*22,a.y+a.h-7+Math.sin(r*Math.PI/2)*8);ctx.stroke();}}}}
    else if(a.kind==='meteor'){const fall=clamp(t/.62,0,1),ease=fall*fall*(3-2*fall),cx=a.startX+(a.impactX-a.startX)*ease,cy=a.startY+(a.impactY-a.startY)*ease,r=30+fall*15,dx=a.impactX-a.startX,dy=a.impactY-a.startY,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;ctx.globalAlpha=.35+fall*.65;for(let i=0;i<8;i++){ctx.strokeStyle=i%3===0?'#fff3b0':i%2?'#ffb14f':'#ff6946';ctx.lineWidth=20-i*1.8;ctx.globalAlpha=(.16+i*.07)*alpha;ctx.beginPath();ctx.moveTo(cx-ux*(80+i*22)-uy*(i-3.5)*8,cy-uy*(80+i*22)+ux*(i-3.5)*8);ctx.lineTo(cx-ux*r*.55-uy*(i-3.5)*5,cy-uy*r*.55+ux*(i-3.5)*5);ctx.stroke();}for(let i=0;i<10;i++){const dist=r+18+(i%4)*14,ang=i*1.7+t*5;ctx.globalAlpha=alpha*(.35+i%3*.14);ctx.fillStyle=i%2?'#ffd36f':'#ff704d';ctx.beginPath();ctx.arc(cx-ux*dist+Math.cos(ang)*14,cy-uy*dist+Math.sin(ang)*14,2+i%3,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=.45+fall*.55;const g=ctx.createRadialGradient(cx-r*.28,cy-r*.32,4,cx,cy,r);g.addColorStop(0,'#fffde2');g.addColorStop(.18,'#fff09c');g.addColorStop(.42,'#ffc059');g.addColorStop(.72,'#df4e35');g.addColorStop(1,'#4b2136');ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffcf72';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#7a3032';for(let i=0;i<5;i++){const ang=i*1.4+1;ctx.beginPath();ctx.arc(cx+Math.cos(ang)*r*.45,cy+Math.sin(ang)*r*.38,4+i%2*2,0,Math.PI*2);ctx.fill();}if(fall>.88){ctx.globalAlpha=(fall-.88)*7;ctx.strokeStyle='#ffca67';ctx.lineWidth=8;for(let i=0;i<12;i++){const ang=i*Math.PI/6;ctx.beginPath();ctx.moveTo(a.impactX+Math.cos(ang)*22,a.impactY);ctx.lineTo(a.impactX+Math.cos(ang)*(95+i%3*18),a.impactY+Math.sin(ang)*(22+i%2*8));ctx.stroke();}ctx.strokeStyle='#fff0a0';ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(a.impactX,a.impactY,42+i*34,10+i*5,0,0,Math.PI*2);ctx.stroke();}}}
    else{const start=a.dir>0?-1.3:1.84,end=a.dir>0?.9:4.04;for(let i=0;i<4;i++){ctx.globalAlpha=alpha*(1-i*.18);ctx.strokeStyle=i===0?'rgba(255,255,255,.5)':i===1?'#f9ffff':a.color;ctx.lineWidth=(a.kind==='cleave'?22:14)-i*3;ctx.beginPath();ctx.ellipse(a.x+a.w/2-a.dir*i*3,a.y+a.h/2,a.w/2+i*5,a.h/2+i*3,0,start,end);ctx.stroke();}ctx.fillStyle='#fff';for(let i=0;i<5;i++){const sx=a.x+a.w*(.35+i*.11),sy=a.y+a.h*(.14+i%2*.18);ctx.beginPath();ctx.arc(sx,sy,2+i%2,0,Math.PI*2);ctx.fill();}}
    ctx.restore();
  }
  function drawEffect(f){
    const t=1-f.life/f.maxLife,alpha=1-t;ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.dir||1,1);ctx.globalAlpha=alpha;ctx.strokeStyle=f.color;ctx.fillStyle=f.color;ctx.shadowBlur=18;ctx.shadowColor=f.color;ctx.lineCap='round';
    if(f.kind==='skillSigil'){const sword=f.weapon==='sword',staff=f.weapon==='staff',rings=f.rank===4?5:3;ctx.rotate(t*(sword?6:staff?-3.5:4));for(let i=0;i<rings;i++){ctx.globalAlpha=alpha*(1-i*.12);ctx.strokeStyle=i%2?'#fff':f.color;ctx.lineWidth=f.rank===4?5-i*.65:3.5-i*.55;ctx.setLineDash(i%2?[8,7]:[]);ctx.beginPath();ctx.arc(0,0,16+i*13+t*(f.rank===4?46:22),0,Math.PI*2);ctx.stroke();}ctx.setLineDash([]);if(sword){ctx.rotate(-t*10);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.strokeStyle=i%2?'#ffffff':'#9effd9';ctx.lineWidth=5-i*.7;ctx.beginPath();ctx.moveTo(-38-t*16,16);ctx.quadraticCurveTo(0,-22,44+t*22,-15);ctx.stroke();}for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.fillStyle=i%2?'#fff6b6':'#8effcf';ctx.fillRect(34+t*18,-2,16+i%3*4,4);}}else if(staff){for(let ring=0;ring<2;ring++){ctx.rotate((ring?1:-1)*t*5);ctx.beginPath();for(let i=0;i<16;i++){const r=i%2?24+ring*17:43+ring*20,a=i*Math.PI/8;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.stroke();}for(let i=0;i<10;i++){ctx.rotate(Math.PI/5);ctx.fillStyle=i%2?'#fff':f.color;ctx.beginPath();ctx.arc(42+t*25,0,3+i%2,0,Math.PI*2);ctx.fill();}}else{for(let i=0;i<(f.rank===4?12:6);i++){ctx.rotate(Math.PI/(f.rank===4?6:3));ctx.fillStyle=i%2?'#fff':f.color;ctx.beginPath();ctx.moveTo(28+t*22,0);ctx.lineTo(38+t*30,-4);ctx.lineTo(38+t*30,4);ctx.closePath();ctx.fill();}}}
    else if(f.kind==='swordAccent'){const power=1+f.rank*.16;ctx.globalCompositeOperation='lighter';ctx.scale(f.dir,1);for(let layer=0;layer<5;layer++){ctx.globalAlpha=alpha*(.62-layer*.09);ctx.strokeStyle=layer%2?'#ffffff':layer===2?'#fff0a6':f.color;ctx.lineWidth=(12-layer*1.8)*power;ctx.beginPath();ctx.moveTo(-48-layer*8,30-layer*4);ctx.quadraticCurveTo(0,-78-layer*11,86+layer*18,-24+layer*3);ctx.stroke();}ctx.scale(f.dir,1);ctx.rotate(-t*4);ctx.lineWidth=2.2;for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);const inner=28+f.rank*5,outer=58+f.rank*12+t*48;ctx.strokeStyle=i%3===0?'#fff5ad':i%2?'#dffff4':'#75efbf';ctx.globalAlpha=alpha*(.42+(i%3)*.16);ctx.beginPath();ctx.moveTo(inner,0);ctx.lineTo(outer,0);ctx.stroke();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(outer-8,0,2+i%2,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=alpha*.32;ctx.strokeStyle=f.color;ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(0,24,72+f.rank*16+t*42,18+f.rank*3,0,0,Math.PI*2);ctx.stroke();}
    else if(f.kind==='mageAccent'){const power=1+f.rank*.13,radius=44+f.rank*10;ctx.globalCompositeOperation='lighter';ctx.translate(0,-12);for(let ring=0;ring<4;ring++){ctx.save();ctx.rotate((ring%2?1:-1)*t*(2.5+ring));ctx.globalAlpha=alpha*(.5-ring*.07);ctx.strokeStyle=ring%2?'#efffff':f.color;ctx.lineWidth=4-ring*.55;ctx.setLineDash(ring%2?[6+ring*2,7]:[]);ctx.beginPath();ctx.arc(0,0,(radius+ring*16+t*20)*power,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);const points=8+ring*2;for(let i=0;i<points;i++){ctx.rotate(Math.PI*2/points);ctx.fillStyle=i%2?'#ffffff':f.color;ctx.beginPath();ctx.moveTo((radius+ring*16)*power,0);ctx.lineTo((radius+ring*16+9)*power,-4);ctx.lineTo((radius+ring*16+9)*power,4);ctx.closePath();ctx.fill();}ctx.restore();}ctx.save();ctx.rotate(-t*3);ctx.globalAlpha=alpha*.72;ctx.strokeStyle='#ffffff';ctx.lineWidth=2.2;ctx.beginPath();for(let i=0;i<16;i++){const r=i%2?radius*.56:radius,a=i*Math.PI/8;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.stroke();ctx.restore();for(let i=0;i<14;i++){const a=i*Math.PI*2/14+t*(i%2?2:-2),r=(radius+32+t*55)*power;ctx.globalAlpha=alpha*(.35+i%4*.13);ctx.fillStyle=i%3?'#ffffff':f.color;ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r*.72,2+i%3,0,Math.PI*2);ctx.fill();}const glow=ctx.createRadialGradient(0,0,2,0,0,radius*.75);glow.addColorStop(0,'rgba(255,255,255,.92)');glow.addColorStop(.22,f.color);glow.addColorStop(1,'rgba(80,220,255,0)');ctx.globalAlpha=alpha*.42;ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,radius*.75,0,Math.PI*2);ctx.fill();}
    else if(f.kind==='buffAura'){for(let i=0;i<4;i++){ctx.globalAlpha=alpha*(1-i*.15);ctx.strokeStyle=i%2?'#fff':f.color;ctx.lineWidth=5-i;ctx.beginPath();ctx.ellipse(0,18-t*45,25+i*13+t*18,8+i*4,0,0,Math.PI*2);ctx.stroke();}for(let i=0;i<10;i++){const a=i*Math.PI/5-t*3,r=28+t*55;ctx.fillStyle=i%2?'#fff':f.color;ctx.beginPath();ctx.arc(Math.cos(a)*r,-15+Math.sin(a)*r*.7,3+i%3,0,Math.PI*2);ctx.fill();}}
    else if(f.kind==='jobBurst'){ctx.rotate(t*2.4);for(let i=0;i<5;i++){ctx.globalAlpha=alpha*(1-i*.14);ctx.strokeStyle=i%2?'#fff7bb':f.color;ctx.lineWidth=10-i*1.4;ctx.beginPath();ctx.arc(0,0,28+i*24+t*75,0,Math.PI*2);ctx.stroke();}for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(34,0);ctx.lineTo(105+t*95,0);ctx.stroke();}}
    else if(f.kind==='eliteRespawn'){ctx.globalAlpha=alpha*.9;for(let i=0;i<5;i++){ctx.strokeStyle=i%2?'#fff2a8':f.color;ctx.lineWidth=7-i;ctx.beginPath();ctx.ellipse(0,-t*50,22+i*18,8+i*5,t*2,0,Math.PI*2);ctx.stroke();}for(let i=0;i<10;i++){const a=i*Math.PI/5+t*4,r=35+t*85;ctx.fillStyle=i%2?'#fff':f.color;ctx.beginPath();ctx.arc(Math.cos(a)*r,-30+Math.sin(a)*r*.4,3+i%3,0,Math.PI*2);ctx.fill();}}
    else if(f.kind==='enemySpore'){for(let i=0;i<7;i++){const a=i*.9+t*2,r=10+t*48;ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r*.55,5+t*4,0,Math.PI*2);ctx.fill();}}
    else if(f.kind==='enemyDive'){ctx.lineWidth=7;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-35-i*16,-20+i*10);ctx.lineTo(18+i*8,12+i*5);ctx.stroke();}}
    else if(f.kind==='enemyBoss'){ctx.lineWidth=6;for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(20+t*15,0);ctx.lineTo(72+t*35,0);ctx.stroke();}}
    else if(f.kind==='spin'){ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,35+t*70,0,Math.PI*2);ctx.stroke();}
    else if(f.kind==='dash'){ctx.lineWidth=5;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(-20-i*22,-22+i*10);ctx.lineTo(-90-i*28,-22+i*10);ctx.stroke();}}
    else if(f.kind==='evade'){ctx.lineWidth=5;for(let i=0;i<6;i++){ctx.globalAlpha=alpha*(1-i*.13);ctx.beginPath();ctx.moveTo(8-i*12,-24+i*8);ctx.lineTo(72+i*16,-24+i*8);ctx.stroke();}ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,22+t*24,-1.1,1.1);ctx.stroke();}
    else if(f.kind==='swordLeap'){ctx.lineWidth=4;for(let i=0;i<4;i++){ctx.globalAlpha=alpha*(1-i*.18);ctx.beginPath();ctx.arc(0,8,18+i*12+t*20,Math.PI,Math.PI*2);ctx.stroke();}ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(-10,5);ctx.quadraticCurveTo(0,-28-t*24,10,5);ctx.stroke();}
    else if(f.kind==='bowLift'){ctx.lineWidth=3;for(let i=0;i<7;i++){const x=(i-3)*8;ctx.globalAlpha=alpha*(.45+(i%3)*.18);ctx.beginPath();ctx.moveTo(x,12);ctx.quadraticCurveTo(x+f.dir*8,-15-t*36,x+f.dir*18,-42-t*50);ctx.stroke();}ctx.fillStyle='#fff5b2';for(let i=0;i<4;i++){ctx.beginPath();ctx.arc((i-1.5)*15,-8-t*32,2+i%2,0,Math.PI*2);ctx.fill();}}
    else if(f.kind==='staffCast'){ctx.rotate(t*2);ctx.lineWidth=3;for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.arc(28+t*38,0,3+i%2*2,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(46+t*34,0);ctx.stroke();}ctx.strokeStyle='#fff';ctx.globalAlpha=alpha*.8;ctx.beginPath();ctx.arc(0,0,20+t*12,0,Math.PI*2);ctx.stroke();}
    else if(f.kind==='staffPulse'){ctx.globalAlpha=alpha*.85;ctx.rotate(t*1.5);for(let i=0;i<4;i++){ctx.strokeStyle=i%2?'#f2ffff':f.color;ctx.lineWidth=6-i;ctx.beginPath();ctx.arc(0,0,18+i*22+t*42,0,Math.PI*2);ctx.stroke();}ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<12;i++){const r=i%2?34:70,a=i*Math.PI/6;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.stroke();for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(42+t*55,0,3,0,Math.PI*2);ctx.fill();}}
    else if(f.kind==='bowShot'){ctx.lineWidth=4;for(let i=0;i<7;i++){ctx.globalAlpha=alpha*(1-i*.11);ctx.beginPath();ctx.moveTo(-14-i*14,-18+i*6);ctx.lineTo(-72-i*20,-18+i*6);ctx.stroke();}ctx.globalAlpha=alpha;ctx.strokeStyle='#fff7c5';ctx.lineWidth=3;ctx.beginPath();ctx.arc(-3,0,28,-1.08,1.08);ctx.stroke();ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(10,-24);ctx.lineTo(-8,0);ctx.lineTo(10,24);ctx.stroke();ctx.fillStyle='#fff4a5';ctx.beginPath();ctx.moveTo(22,0);ctx.lineTo(-2,-8);ctx.lineTo(4,0);ctx.lineTo(-2,8);ctx.closePath();ctx.fill();}
    else if(f.kind==='bowCharge'){ctx.globalAlpha=alpha*.9;ctx.strokeStyle='#fff0a1';for(let i=0;i<4;i++){ctx.lineWidth=5-i;ctx.beginPath();ctx.arc(12,0,18+i*12-t*8,0,Math.PI*2);ctx.stroke();}for(let i=0;i<10;i++){const a=i*Math.PI/5+t*3,r=70*(1-t)+12;ctx.fillStyle=i%2?'#fff':'#ffd95e';ctx.beginPath();ctx.arc(12+Math.cos(a)*r,Math.sin(a)*r*.65,3+i%3,0,Math.PI*2);ctx.fill();}ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-52,0);ctx.lineTo(48,0);ctx.stroke();}
    else if(f.kind==='teleport'){ctx.lineWidth=5;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,18+i*12,45+t*30,0,0,Math.PI*2);ctx.stroke();}}
    else if(f.kind==='impactSlash'){for(let ring=0;ring<3;ring++){ctx.rotate((ring?1:-1)*t*2);ctx.lineWidth=6-ring*1.7;ctx.strokeStyle=ring===1?'#ffffff':ring===2?'#fff0a6':f.color;for(let i=0;i<9;i++){ctx.rotate(Math.PI*2/9);ctx.beginPath();ctx.moveTo(5+ring*4,0);ctx.lineTo(24+t*40+ring*8,0);ctx.stroke();}}ctx.strokeStyle='#fff';ctx.lineWidth=2.5;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,8+i*7+t*23,-1.1+i*.25,1.1+i*.2);ctx.stroke();}}
    else if(f.kind==='impactPierce'){ctx.lineWidth=3;for(let i=0;i<7;i++){const y=(i-3)*7;ctx.globalAlpha=alpha*(1-Math.abs(i-3)*.1);ctx.beginPath();ctx.moveTo(-38-t*28,y);ctx.lineTo(24+t*22,y*.28);ctx.stroke();}ctx.strokeStyle='#fff8c4';for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.beginPath();ctx.moveTo(Math.cos(a)*8,Math.sin(a)*8);ctx.lineTo(Math.cos(a)*(28+t*30),Math.sin(a)*(18+t*18));ctx.stroke();}ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(8,0,5+t*8,0,Math.PI*2);ctx.fill();}
    else if(f.kind==='impactMagic'){ctx.rotate(t*4);for(let i=0;i<5;i++){ctx.strokeStyle=i%2?'#efffff':f.color;ctx.lineWidth=5-i*.7;ctx.beginPath();ctx.arc(0,0,8+i*9+t*28,0,Math.PI*2);ctx.stroke();}ctx.rotate(-t*8);ctx.lineWidth=2.5;ctx.beginPath();for(let i=0;i<12;i++){const r=i%2?18+t*20:42+t*35,a=i*Math.PI/6;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.stroke();for(let i=0;i<10;i++){ctx.rotate(Math.PI/5);ctx.fillStyle=i%2?'#fff':'#72e6ff';ctx.beginPath();ctx.arc(22+t*42,0,2.5+i%2,0,Math.PI*2);ctx.fill();}}
    else if(f.kind==='rainMark'){ctx.globalAlpha=alpha*.75;ctx.strokeStyle='#ffe778';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.beginPath();ctx.ellipse(0,0,118+t*28,20+t*5,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(72,0);ctx.lineTo(106+t*24,0);ctx.stroke();}}
    else if(f.kind==='meteorMark'){ctx.globalAlpha=.45+alpha*.45;ctx.strokeStyle=t>.5?'#ffdf78':'#ff7152';for(let i=0;i<4;i++){ctx.lineWidth=6-i;ctx.beginPath();ctx.ellipse(0,0,28+i*18+t*35,8+i*5,0,0,Math.PI*2);ctx.stroke();}ctx.rotate(t*2);ctx.lineWidth=3;for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(22,0);ctx.lineTo(62+t*35,0);ctx.stroke();}}
    else if(f.kind==='potionUse'){ctx.globalAlpha=alpha*.9;ctx.lineWidth=4;for(let i=0;i<4;i++){ctx.strokeStyle=i%2?'#fff':f.color;ctx.beginPath();ctx.arc(0,0,12+i*11+t*35,0,Math.PI*2);ctx.stroke();}for(let i=0;i<8;i++){const a=i*Math.PI/4-t*3,r=18+t*55;ctx.fillStyle=i%2?'#fff':f.color;ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r,3+i%2,0,Math.PI*2);ctx.fill();}}
    else if(f.kind==='respawn'){ctx.lineWidth=4;for(let i=0;i<3;i++){ctx.globalAlpha=alpha*(1-i*.2);ctx.beginPath();ctx.ellipse(0,-t*42,18+i*11,8+i*3,t*2,0,Math.PI*2);ctx.stroke();}ctx.fillStyle='#eaffef';for(let i=0;i<6;i++){const a=i*Math.PI/3+t*3;ctx.beginPath();ctx.arc(Math.cos(a)*(20+t*22),-18+Math.sin(a)*12,3,0,Math.PI*2);ctx.fill();}}
    else{ctx.lineWidth=f.kind==='cleave'?8:4;ctx.beginPath();ctx.arc(0,0,28+t*(f.kind==='cleave'?90:58),-.8,.9);ctx.stroke();}
    ctx.restore();
  }
  function drawBackgroundArt(){
    const theme=state.zone==='forest'?activeFieldMap().theme:null,tint=state.zone==='boss'?'rgba(50,3,32,.38)':state.zone==='camp'?'rgba(4,31,30,.12)':theme?.haze||'rgba(0,18,24,.05)';
    drawParallaxLayer(art.far,.08,H+8,-4,state.zone==='camp'?.86:1);
    drawParallaxLayer(art.mid,.2,H*.92,28,.72);
    drawParallaxLayer(art.near,.38,H*.82,-14,.82);
    ctx.save();ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);
    ctx.fillStyle=sceneGradients.mist;ctx.fillRect(0,170,W,370);ctx.restore();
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
  function drawSectionProps(){
    const map=activeFieldMap(),theme=map.theme;if(!theme)return;ctx.save();ctx.globalAlpha=.5;ctx.strokeStyle=theme.accent;ctx.fillStyle=theme.accent;ctx.shadowColor=theme.accent;ctx.shadowBlur=18;
    if(theme.prop==='spore'){for(let x=130;x<zoneWidth;x+=420){const y=basePlatformAt('forest',x).y;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-12,y-48,x,y-76);ctx.stroke();ctx.beginPath();ctx.ellipse(x,y-78,30,11,0,Math.PI,Math.PI*2);ctx.fill();for(let i=0;i<5;i++){ctx.globalAlpha=.18+i*.06;ctx.beginPath();ctx.arc(x-70+i*31,y-112-(i%2)*24,3+i%2,0,Math.PI*2);ctx.fill();}}}
    if(theme.prop==='root'){ctx.lineWidth=13;for(let x=90;x<zoneWidth;x+=510){const y=basePlatformAt('forest',x).y;ctx.beginPath();ctx.moveTo(x-70,y);ctx.bezierCurveTo(x-45,y-80,x+55,y-95,x+82,y-172);ctx.stroke();ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+12,y-72);ctx.lineTo(x-34,y-126);ctx.moveTo(x+45,y-111);ctx.lineTo(x+104,y-142);ctx.stroke();ctx.lineWidth=13;}}
    if(theme.prop==='crystal'){for(let x=120;x<zoneWidth;x+=390){const y=basePlatformAt('forest',x).y;for(let i=0;i<3;i++){const h=42+i*22,dx=(i-1)*22;ctx.beginPath();ctx.moveTo(x+dx-12,y);ctx.lineTo(x+dx,y-h);ctx.lineTo(x+dx+13,y);ctx.closePath();ctx.globalAlpha=.2+i*.12;ctx.fill();ctx.stroke();}}}
    ctx.restore();
  }
  function drawPlatforms(){
    platforms().forEach(p=>{
      if(!isWorldVisible(p.x,p.y,p.w,p.h,64))return;
      ctx.save();ctx.shadowBlur=18;ctx.shadowColor='rgba(34,233,155,.25)';
      if(p.kind==='ground'&&art.ground.complete&&art.ground.naturalWidth){
        const sy=Math.round(art.ground.naturalHeight*.28),sh=art.ground.naturalHeight-sy,tileW=art.ground.naturalWidth*(p.h/sh);
        const first=Math.max(0,Math.floor((camera-64-p.x)/tileW)),last=Math.min(p.x+p.w,camera+W+64);
        for(let x=p.x+first*tileW;x<last;x+=tileW){const dw=Math.min(tileW,p.x+p.w-x),sw=art.ground.naturalWidth*(dw/tileW);ctx.drawImage(art.ground,0,sy,sw,sh,x,p.y-2,dw+1,p.h+2);}
      }
      else if(art.platform.complete&&art.platform.naturalWidth){const sh=519,sw=Math.min(2172,sh*(p.w/p.h)),sx=(2172-sw)/2;ctx.drawImage(art.platform,sx,205,sw,sh,p.x,p.y-3,p.w,p.h+3);}
      else{ctx.fillStyle='#294d35';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle='#86d957';ctx.fillRect(p.x,p.y,p.w,8);}
      ctx.shadowBlur=0;ctx.restore();
    });
  }
  function drawCampNpc(npc){
    const image={guide:art.npcGuide,merchant:art.npcMerchant,smith:art.npcSmith,hunter:art.npcHunter}[npc.id],height=npc.id==='hunter'?132:npc.id==='smith'?122:116,width=image?.naturalWidth?Math.min(npc.id==='hunter'?105:96,height*image.naturalWidth/image.naturalHeight):78;ctx.save();ctx.translate(npc.x,GROUND);ctx.fillStyle='rgba(0,0,0,.34)';ctx.beginPath();ctx.ellipse(0,3,width*.38,7,0,0,Math.PI*2);ctx.fill();if(image?.complete&&image.naturalWidth){ctx.shadowBlur=18;ctx.shadowColor=npc.color;ctx.drawImage(image,-width/2,-height,width,height);ctx.shadowBlur=0;}ctx.fillStyle='#dff7e7';ctx.strokeStyle='rgba(2,10,13,.9)';ctx.lineWidth=3;ctx.textAlign='center';ctx.font='bold 9px sans-serif';ctx.strokeText(npc.name,0,-height-8);ctx.fillText(npc.name,0,-height-8);
    if(npc.id==='guide'){const ready=questOrder.some(id=>state.quests[id].status==='ready'),available=questOrder.some(id=>state.quests[id].status==='available');if(ready||available){ctx.fillStyle=ready?'#ffe36e':'#72e9a3';ctx.shadowBlur=12;ctx.shadowColor=ctx.fillStyle;ctx.font='900 21px sans-serif';ctx.fillText(ready?'?':'!',0,-height-30);}}
    ctx.restore();
  }
  function drawCamp(){
    campNpcs.forEach(drawCampNpc);
    ctx.save();ctx.shadowBlur=state.nextRegionUnlocked?26:7;ctx.shadowColor=state.nextRegionUnlocked?'#66b8ff':'#54626a';ctx.strokeStyle=state.nextRegionUnlocked?'#7cc8ff':'#48555d';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(35,365,28,70,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle=state.nextRegionUnlocked?'rgba(82,159,255,.16)':'rgba(20,28,34,.5)';ctx.fill();ctx.fillStyle='#b9d4df';ctx.font='bold 8px sans-serif';ctx.fillText(state.nextRegionUnlocked?'下一地区 · 已解锁':'下一地区 · 封锁',4,282);
    ctx.shadowBlur=28;ctx.shadowColor='#54edaf';ctx.strokeStyle='#82f1b4';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(890,360,48,86,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='rgba(82,218,139,.15)';ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#d7f6df';ctx.font='bold 10px sans-serif';ctx.fillText('探索地图入口',850,260);ctx.restore();
  }
  function drawForestProps(){
    const x=checkpointX(),ground=basePlatformAt('forest',x).y;ctx.save();ctx.shadowBlur=state.checkpoint?28:8;ctx.shadowColor='#65f0a0';ctx.fillStyle=state.checkpoint?'#8cf4ad':'#455b54';ctx.fillRect(x-7,ground-110,14,110);ctx.beginPath();ctx.arc(x,ground-115,25,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#e1f6e7';ctx.font='bold 11px sans-serif';ctx.fillText(state.checkpoint?'已激活补给点':'失活补给点',x-47,ground-150);ctx.restore();
    const current=activeFieldMap(),previous=adjacentFieldMap(current,-1),next=adjacentFieldMap(current,1),drawPortal=(px,label,color,locked=false)=>{const floor=basePlatformAt('forest',px).y,t=player.animTime;ctx.save();ctx.translate(px,floor-68);ctx.globalAlpha=locked?.48:.9;ctx.strokeStyle=color;ctx.fillStyle='rgba(5,18,25,.42)';ctx.lineWidth=4;ctx.shadowBlur=20;ctx.shadowColor=color;ctx.beginPath();ctx.ellipse(0,0,30+Math.sin(t*3)*2,60,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#effff5';ctx.textAlign='center';ctx.font='bold 10px sans-serif';ctx.fillText(label,0,-75);if(locked){ctx.font='bold 17px sans-serif';ctx.fillText('🔒',0,7);}ctx.restore();};if(previous)drawPortal(55,'上一地图','#76e8bc');if(next){const unlocked=state.unlockedFieldMaps.includes(next.id);drawPortal(zoneWidth-65,unlocked?'下一地图':`击杀 ${Math.min(8,state.fieldKills[current.id]||0)}/8`,unlocked?'#ffe47b':'#75847e',!unlocked);}
    if(!state.checkpoint){ctx.fillStyle='rgba(194,68,58,.08)';ctx.fillRect(0,0,zoneWidth,zoneHeight);}
  }
  function drawBossProps(){ctx.fillStyle='rgba(195,32,92,.2)';for(let i=0;i<12;i++){ctx.beginPath();ctx.arc(210+i*260,GROUND-30-(i%3)*44,65+(i%2)*25,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#f1b4c0';ctx.font='bold 11px sans-serif';ctx.fillText('出口',35,400);}
  function drawPersistentBuffAura(){
    const t=player.animTime;
    if(player.buffs.bowFocus>0){ctx.save();ctx.globalAlpha=.68;ctx.strokeStyle='#ffe781';ctx.fillStyle='rgba(255,226,92,.08)';ctx.shadowBlur=18;ctx.shadowColor='#ffe26e';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,1,31+Math.sin(t*5)*3,9,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.rotate(t*1.6);for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(34,0);ctx.lineTo(44,0);ctx.stroke();}ctx.restore();}
    if(player.buffs.staffGrace>0){ctx.save();ctx.translate(0,-43);ctx.globalAlpha=.58;ctx.strokeStyle='#7deaff';ctx.shadowBlur=20;ctx.shadowColor='#5fddff';ctx.lineWidth=2.5;ctx.rotate(t*.65);ctx.beginPath();ctx.arc(0,0,34+Math.sin(t*3)*2,0,Math.PI*2);ctx.stroke();ctx.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6,r=i%2?18:31;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.stroke();for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.beginPath();ctx.arc(Math.cos(a)*41,Math.sin(a)*41,3,0,Math.PI*2);ctx.fillStyle='#e9fdff';ctx.fill();}ctx.restore();}
    if(player.buffs.swordFury>0){ctx.save();ctx.globalAlpha=.72;ctx.strokeStyle='#bfffe4';ctx.fillStyle='#fff4ae';ctx.shadowBlur=16;ctx.shadowColor='#76f0bd';ctx.lineWidth=3;for(let i=0;i<6;i++){const a=t*2+i*Math.PI/3,x=Math.cos(a)*35,y=-34+Math.sin(a)*25;ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI/2);ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(8,0);ctx.stroke();ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(3,-3);ctx.lineTo(3,3);ctx.closePath();ctx.fill();ctx.restore();}ctx.restore();}
  }
  function drawPlayerIdentity(){
    const cx=player.x+player.w/2,footY=player.y+player.h,title=titleData[state.cosmetics.title]||titleData.rookie,icon=iconData[state.cosmetics.icon]||iconData.leaf,tier=title.tier||0,titleY=footY-132,t=player.animTime;
    ctx.save();ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=tier>=4?4:3;ctx.strokeStyle=tier>=4?'rgba(28,3,12,.94)':'rgba(2,9,13,.86)';ctx.font=`900 ${tier>=4?10:9}px sans-serif`;ctx.shadowColor=title.color;ctx.shadowBlur=tier?5+tier*3+Math.sin(t*4)*tier:0;if(tier===5){const gradient=ctx.createLinearGradient(cx-70,titleY,cx+70,titleY);gradient.addColorStop(0,'#7ff7ff');gradient.addColorStop(.28,'#e9a3ff');gradient.addColorStop(.56,'#fff08a');gradient.addColorStop(.8,'#ff7f9e');gradient.addColorStop(1,'#7ff7ff');ctx.fillStyle=gradient;}else ctx.fillStyle=title.color;ctx.strokeText(title.name,cx,titleY);ctx.fillText(title.name,cx,titleY);ctx.shadowBlur=0;
    if(tier>=3){const count=tier+1;for(let i=0;i<count;i++){const a=t*(tier>=5?2.4:1.5)+i*Math.PI*2/count,rx=ctx.measureText(title.name).width/2+9+(tier-3)*3,x=cx+Math.cos(a)*rx,y=titleY-3+Math.sin(a)*7;ctx.fillStyle=tier===5?['#7ff7ff','#fff08a','#ff8cab'][i%3]:title.color;ctx.shadowBlur=6+tier*2;ctx.shadowColor=ctx.fillStyle;ctx.beginPath();ctx.moveTo(x,y-3);ctx.lineTo(x+2,y);ctx.lineTo(x,y+3);ctx.lineTo(x-2,y);ctx.closePath();ctx.fill();}}
    if(tier>=4){ctx.globalAlpha=.5+.25*Math.sin(t*5);ctx.strokeStyle=title.color;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,titleY-3,ctx.measureText(title.name).width/2+14,11+tier,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;ctx.shadowBlur=0;}
    ctx.font='900 10px sans-serif';ctx.fillStyle='#f4fff7';ctx.strokeStyle='rgba(2,9,13,.86)';ctx.lineWidth=3;const nameWidth=ctx.measureText(state.playerName).width,gap=ctx.measureText('字').width;ctx.strokeText(state.playerName,cx,footY-117);ctx.fillText(state.playerName,cx,footY-117);ctx.textAlign='right';ctx.strokeText(icon.glyph,cx-nameWidth/2-gap,footY-117);ctx.fillText(icon.glyph,cx-nameWidth/2-gap,footY-117);ctx.textAlign='center';
    if(player.emote&&player.emoteTime>0){const emote=emoteData[player.emote]||emoteData.wave,bob=Math.sin(player.animTime*7)*3,x=cx+42,y=footY-150+bob;ctx.fillStyle='rgba(247,255,250,.94)';ctx.strokeStyle='rgba(41,104,83,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-17,y-17,34,30,11);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x-8,y+12);ctx.lineTo(x-13,y+21);ctx.lineTo(x+1,y+12);ctx.fill();ctx.font='18px sans-serif';ctx.fillStyle='#173128';ctx.fillText(emote.glyph,x,y+6);}
    ctx.restore();
  }
  function drawPlayer(){
    let row=0,frame=Math.floor(player.animTime*4)%4;
    if(player.dash>0){row=2;frame=1;}
    else if(player.attackTime>0){row=2;frame=player.attackTime>.17?2:3;}
    else if(!player.onGround){row=2;frame=player.vy<40?0:1;}
    else if(Math.abs(player.vx)>28){row=1;frame=Math.floor(player.animTime*10)%4;}
    ctx.save();const footY=player.y+player.h;ctx.translate(player.x+player.w/2,footY);ctx.scale(player.dir,1);if(player.inv>0&&Math.floor(player.inv*14)%2)ctx.globalAlpha=.35;drawPersistentBuffAura();
    ctx.fillStyle='rgba(0,0,0,.36)';ctx.beginPath();ctx.ellipse(0,2,25,6,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=16;ctx.shadowColor='#55e4c0';
    const heroArt=state.weapon==='staff'?art.staffHero:state.weapon==='bow'?art.bowHero:art.hero;
    if(heroArt.complete&&heroArt.naturalWidth){const fw=heroArt.naturalWidth/4,fh=heroArt.naturalHeight/3,size=114,bottom=[[.89,.89,.89,.89],[.834,.812,.834,.834],[.884,.785,.884,.884]][row][frame];ctx.drawImage(heroArt,frame*fw,row*fh,fw,fh,-size/2,-size*bottom,size,size);}else{ctx.fillStyle='#56c89a';ctx.fillRect(-16,-52,32,52);}
    ctx.shadowBlur=0;ctx.restore();drawPlayerIdentity();
  }
  function drawEnemy(e){
    ctx.save();const cx=e.x+e.w/2,footY=e.type==='moth'?e.y+e.h/2:e.floorY;ctx.fillStyle='rgba(0,0,0,.36)';ctx.beginPath();ctx.ellipse(cx,e.type==='moth'?e.y+e.h+13:footY+2,e.type==='boss'?64:e.type==='elite'?80:26,e.type==='elite'?12:7,0,0,Math.PI*2);ctx.fill();
    const names={mush:e.displayName||'穴居菇兽',moth:e.displayName||'腐化飞蛾',elite:'灼根精英',boss:e.displayName||chapterDefs[state.activeBossChapter].boss},status=e.enraged?'狂暴':e.stun>0?'眩晕':e.slow>0?'减速':e.hit>0?'受击':e.attackTime>0?'攻击':Math.abs(e.vx)>18?'移动':'警戒',barW=e.type==='boss'?124:86,top=e.y-(e.type==='boss'?34:29);if(e.type!=='elite'){ctx.textAlign='center';ctx.font='bold 9px sans-serif';ctx.fillStyle='rgba(3,10,15,.82)';ctx.beginPath();ctx.roundRect(cx-barW/2,top-13,barW,12,4);ctx.fill();ctx.fillStyle=e.enraged?'#ff7868':e.stun>0?'#ffe56e':e.slow>0?'#7ddcff':e.type==='boss'?'#ffc0d1':'#e3f4e9';ctx.fillText(`Lv.${e.level} · ${names[e.type]} · ${e.role||status}`,cx,top-4);ctx.fillStyle='rgba(0,0,0,.78)';ctx.fillRect(cx-barW/2,top,barW,7);const hpColor=e.type==='boss'?'#ff4d7e':e.enraged?'#ff594f':'#77e59c';ctx.fillStyle=hpColor;ctx.shadowBlur=8;ctx.shadowColor=hpColor;ctx.fillRect(cx-barW/2+1,top+1,(barW-2)*(e.hp/e.maxHp),5);ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.font='bold 7px sans-serif';ctx.fillText(`${Math.max(0,Math.ceil(e.hp))}/${e.maxHp}`,cx,top+6);}
    if(e.stun>0){ctx.fillStyle='#ffe66d';ctx.shadowBlur=8;ctx.shadowColor='#ffd84d';for(let i=0;i<3;i++){const a=e.animTime*4+i*Math.PI*2/3;ctx.beginPath();ctx.arc(cx+Math.cos(a)*22,top-19+Math.sin(a)*5,3,0,Math.PI*2);ctx.fill();}ctx.shadowBlur=0;}
    if(e.enraged){ctx.strokeStyle='rgba(255,55,45,.75)';ctx.lineWidth=3;ctx.shadowBlur=16;ctx.shadowColor='#ff2f28';ctx.beginPath();ctx.ellipse(cx,footY-3,e.w*.72,10+Math.sin(e.animTime*5)*2,0,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;}ctx.translate(cx,footY);ctx.scale(e.dir*(e.artScale||1),e.artScale||1);ctx.shadowBlur=e.type==='boss'?28:e.type==='elite'?38:e.enraged?24:14;ctx.shadowColor=e.type==='boss'?'#ff4a97':e.type==='elite'?(e.vulnerable>0?'#fff09a':'#ff642e'):e.enraged?'#ff3c32':e.type==='moth'?'#54e9ff':'#b676ff';const filters=[];if(e.hue)filters.push(`hue-rotate(${e.hue}deg)`);if(e.hit>0)filters.push('brightness(2.2) saturate(.4)');ctx.filter=filters.join(' ')||'none';
    if(e.type==='boss'){
      const attack=e.attackTime>0?Math.sin((.55-e.attackTime)/.55*Math.PI):0,breathe=1+Math.sin(e.animTime*3)*.025;ctx.translate(attack*18,-attack*8);ctx.scale(breathe+attack*.09,1/breathe-attack*.06);
      if(art.boss.complete&&art.boss.naturalWidth)ctx.drawImage(art.boss,-94,-145.35,188,150);
    }else if(art.enemy.complete&&art.enemy.naturalWidth){
      const fw=art.enemy.naturalWidth/4,fh=art.enemy.naturalHeight/2,row=e.type==='moth'?1:0;
      let frame=e.attackTime>0?3:e.type==='moth'?Math.floor(e.animTime*10)%3:Math.abs(e.vx)>8?1+Math.floor(e.animTime*7)%2:0;
      const size=e.type==='elite'?248:e.type==='moth'?104:84,destY=e.type==='moth'?-size*[.438,.497,.553,.495][frame]:-size*.892;ctx.drawImage(art.enemy,frame*fw,row*fh,fw,fh,-size/2,destY,size,size);
    }else{ctx.fillStyle='#9b5aa5';ctx.fillRect(-e.w/2,-e.h,e.w,e.h);}
    ctx.filter='none';ctx.shadowBlur=0;
    ctx.restore();
  }

  function frame(t){requestAnimationFrame(frame);if(document.hidden){last=t;return;}const dt=Math.min(.033,(t-last)/1000||0);last=t;if(!running){if(t-idleDrawAt>=125){miniMapDue=true;draw();idleDrawAt=t;}return;}update(dt);draw();}

  const visualIcon=(glyph,color='#44c98a')=>`<span class="visual-icon" style="--icon:${color}">${glyph}</span>`;
  const itemSlot=(glyph,name,count='',className='')=>`<div class="item-slot ${className}"><span class="item-art">${glyph}</span><b>${name}</b>${count!==''?`<em>${count}</em>`:''}</div>`;
  const questSteps=()=>`<div class="quest-steps">${[0,1,2,3,4,5].map(i=>`<i class="${i<=state.questStage?'on':''}"></i>`).join('')}</div>`;
  const talentPips=(n)=>`<div class="talent-pips">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`;
  const systemTabs=(active)=>`<nav class="system-tabs">${[['inventory','▦ 背包'],['shop','● 商店'],['forge','⚒ 锻造'],['talents','✦ 天赋'],['codex','◉ 图鉴']].map(([id,label])=>`<button data-panel-jump="${id}" class="${active===id?'active':''}">${label}</button>`).join('')}</nav>${active==='inventory'?identityPanel():''}`;
  const equippedSlot=(slot)=>{const gear=state.equipment[slot];return `<div class="equip-slot ${gear?'filled':''}" style="--quality:${gear?gearQualities[gear.quality].color:'#49615b'}"><span>${gear?gear.icon:gearSlots[slot].icon}</span><small>${gearSlots[slot].name}</small><b>${gear?`${gearQualities[gear.quality].name} · ${gear.name}`:'未装备'}</b><em>${gear?`攻 ${gearStat(gear,'attack')} · 防 ${gearStat(gear,'defense')} · +${gear.enhance}`:'基础属性'}</em></div>`;};
  const gearCard=(gear,index)=>{const q=gearQualities[gear.quality],equipped=state.equipment[gear.slot],delta=gearScore(gear)-gearScore(equipped);return `<article class="gear-card" style="--quality:${q.color}"><div class="gear-icon">${gear.icon}</div><div><small>${q.name} · ${gearSlots[gear.slot].name}${gear.enhance?` · +${gear.enhance}`:''}</small><h3>${gear.name}</h3><p>攻击 ${gearStat(gear,'attack')} · 防御 ${gearStat(gear,'defense')} <strong class="${delta>=0?'up':'down'}">${delta>=0?'+':''}${delta}</strong></p></div><div class="gear-actions"><button data-equip-index="${index}">装备</button><button data-sell-index="${index}">出售 ${gear.value}</button><button data-salvage-index="${index}">分解</button></div></article>`;};
  const jobUpgradeText=()=>state.weapon==='bow'?`全屏箭域持续 ${jobSkillUpgraded()?5:3} 秒`:state.weapon==='sword'?(jobSkillUpgraded()?'断界范围、伤害与控制已强化':'强化后扩大断界范围并增强控制'):(jobSkillUpgraded()?'星体持续时间与每段伤害已强化':'全屏星体持续坠落，强化后延长至 5 秒');
  const jobPanel=()=>{const canJob=state.level>=100&&state.jobPermit;return `<section class="job-change ${hasJob()?'complete':''}">${visualIcon(hasJob()?(jobSkillUpgraded()?'150':'✹'):'100','#c99b47')}<div><small>CLASS ADVANCEMENT</small><h3>${hasJob()?jobNames[state.weapon]:'百级转职'}</h3><p>${hasJob()?`职业技能「${skillNames()[4]}」 · ${jobUpgradeText()}`:`等级 ${state.level}/100 · 主线转职资格：${state.jobPermit?'已取得':'未取得'}。完成「百级转职试炼」后才能转职。`}</p></div>${hasJob()?(jobSkillUpgraded()?`<span class="job-badge">技能已强化</span>`:`<button data-job-upgrade ${state.level<150?'disabled':''}>${state.level>=150?'强化职业技能':`150级强化 · ${state.level}/150`}</button>`):`<button data-job-change ${canJob?'':'disabled'}>${canJob?'完成转职':state.level<100?'等级不足':'完成主线获取资格'}</button>`}</section>`;};
  const routePanel=()=>hasJob()?`<section class="route-panel"><div><small>GROWTH ROUTE</small><h3>选择成长路线</h3><p>路线会写入存档，Demo 阶段可随时切换。</p></div><div class="route-options">${routeData[state.weapon].map(([id,name,desc])=>`<button data-route="${id}" class="${activeRoute()===id?'active':''}"><b>${name}</b><span>${desc}</span></button>`).join('')}</div></section>`:'';
  const identityPanel=()=>{const title=titleData[state.cosmetics.title]||titleData.rookie,icon=iconData[state.cosmetics.icon]||iconData.leaf,name=escapeHtml(state.playerName),tier=title.tier||0;return `<section class="identity-panel"><div class="identity-preview"><small>PLAYER IDENTITY</small><strong class="title-effect tier-${tier}" style="--title-color:${title.color};color:${title.color}">${title.name}${tier?`<em>Lv.${tier}</em>`:''}</strong><b style="--name-chars:${[...state.playerName].length}"><i>${icon.glyph}</i><span>${name}</span></b></div><div class="identity-editor"><label>玩家名字 <span><input id="profileNameInput" maxlength="12" value="${name}"><button data-save-name>保存</button></span></label><div class="cosmetic-sections"><div><small>称号</small><div class="cosmetic-grid">${state.cosmetics.titles.map(id=>{const data=titleData[id];return `<button data-profile-title="${id}" class="title-option tier-${data.tier||0} ${state.cosmetics.title===id?'active':''}" style="--cosmetic:${data.color}">${data.name}${data.tier?` · Lv.${data.tier}`:''}</button>`;}).join('')}</div></div><div><small>图标</small><div class="cosmetic-grid">${state.cosmetics.icons.map(id=>`<button data-profile-icon="${id}" class="${state.cosmetics.icon===id?'active':''}">${iconData[id].glyph} ${iconData[id].name}</button>`).join('')}</div></div><div><small>表情 · 点击使用</small><div class="cosmetic-grid">${state.cosmetics.emotes.map(id=>`<button data-profile-emote="${id}">${emoteData[id].glyph} ${emoteData[id].name}</button>`).join('')}</div></div></div></div></section>`;};
  const questGlyph={scouting:'◆',armament:'▣',elite:'♛',boss:'☠',jobTrial:'✹',gather:'⛏',ecology:'◉',heights:'⌁',loot:'●',landmarks:'⌖'};
  const questCard=(id)=>{const q=state.quests[id],def=questDefs[id],[value,total]=questProgress(id),status={locked:'未解锁',available:'可接取',active:'进行中',ready:'可提交',claimed:'已完成'}[q.status];return `<article class="quest-card ${q.status}"><div class="quest-glyph">${questGlyph[id]}</div><div><small>${def.type} · ${status}</small><h3>${def.name}</h3><p>${def.desc}</p><div class="quest-progress"><i style="width:${100*value/total}%"></i></div><em>${questMetric(id)} · 奖励：${def.reward}</em></div>${q.status==='available'?`<button data-quest-accept="${id}">接取任务</button>`:q.status==='ready'?`<button data-quest-claim="${id}">领取奖励</button>`:`<span class="quest-state">${status}</span>`}</article>`;};
  const bountyCard=()=>{const bounty=channelState().bounty,def=bountyDefs.find(item=>item.id===bounty?.id),status={available:'可接取',active:'进行中',claimed:'已完成',expired:'已过期'}[bounty?.status],daily=state.bountyDaily.count;const next=bountyMilestones.find(item=>state.bountiesCompleted<item.count),progress=next?`${state.bountiesCompleted}/${next.count}`:`${state.bountiesCompleted} · 最高级`;if(!def)return `<article class="quest-card bounty locked"><div class="quest-glyph">◈</div><div><small>通道${state.channel}悬赏 · 暂无委托</small><h3>精英悬赏</h3><p>精英踪迹出现后，悬赏板会静默生成委托。</p><em>今日 ${daily}/3 · 徽章进度 ${progress}</em></div><span class="quest-state">等待线索</span></article>`;const location=bounty.status==='available'?'接取后显示目标地图与刷新位置':`目标位置：${bounty.location||'腐根林地 · 位置确认中'}`;return `<article class="quest-card bounty ${bounty.status}"><div class="quest-glyph">◈</div><div><small>通道${state.channel}悬赏 · ${status}</small><h3>${def.name}</h3><p>${location}</p><div class="quest-progress"><i style="width:${next?100*state.bountiesCompleted/next.count:100}%"></i></div><em>今日 ${daily}/3 · 徽章 ${progress} · 奖励：${def.reward}</em></div>${bounty.status==='available'?`<button data-bounty-accept ${daily>=3?'disabled':''}>${daily>=3?'今日次数已满':'接取悬赏'}</button>`:`<span class="quest-state">${status}</span>`}</article>`;};
  const chapterOneOverview=()=>`<section class="chapter-one-overview"><header><div><small>CHAPTER 01 CONTENT</small><h3>菌光深境 · 三境探索进度</h3></div><span>${chapterOneMaps.filter(map=>mapActivityState(map).completed).length}/${chapterOneMaps.length} 活动</span></header><div>${chapterOneThemes.map((theme,index)=>{const progress=chapterOneSectionProgress(index),def=chapterOneSectionDefs[index];return `<article style="--section:${theme.accent}"><b>${theme.name} · ${def.name}</b><small>${theme.style}</small><p>${theme.summary}</p><em>探索 ${progress.visited}/${progress.maps.length} · 活动 ${progress.activities}/${progress.requiredActivities}</em><strong>${def.reward}</strong><button data-section-claim="${index}" ${progress.ready&&!progress.claimed?'':'disabled'}>${progress.claimed?'奖励已领取':progress.ready?'领取小节奖励':'完成探索后领取'}</button></article>`;}).join('')}</div></section>`;
  const hunterPanel=()=>chapterDefs.map((chapter,chapterIndex)=>{const mapsInChapter=chapterMaps(chapterIndex),requirements=bossRequirements(chapterIndex),cleared=state.bossCleared.includes(chapter.id),mapsHtml=chapter.subs.map((sub,subIndex)=>{const subMaps=mapsInChapter.filter(map=>map.sub===subIndex),theme=chapterIndex===0?chapterOneThemes[subIndex]:null;return `<section class="hunter-sub" style="${theme?`--section:${theme.accent}`:''}"><h4>${sub} · ${subMaps.length} 张地图${theme?`<small>${theme.style} · ${theme.summary}</small>`:''}</h4><div class="hunter-maps">${subMaps.map(map=>{const unlocked=state.unlockedFieldMaps.includes(map.id),visited=state.visitedFieldMaps.includes(map.id),active=state.fieldMapId===map.id,activity=map.activity?mapActivityState(map):null;return `<button data-field-map="${map.id}" class="${active?'active':''} ${visited?'visited':''}" ${unlocked?'':'disabled'}><b>${unlocked?map.name:'未解锁区域'}</b><span>${map.orientation==='vertical'?'纵向':'横向'} · ${map.layers}层 · Lv.${map.minLevel}-${map.maxLevel}</span><em>${unlocked?`${map.primary.name}为主 · ${map.secondary.name}${map.design?` · ${map.design}`:''}`:'完成前置地图后开放'}</em>${activity?`<strong class="map-activity ${activity.completed?'done':''}">${activity.completed?'✓ ':''}${activityTypeNames[map.activity.type]} · ${map.activity.name} · ${activity.progress}/${map.activity.goal}</strong>`:''}</button>`;}).join('')}</div></section>`;}).join('');return `<article class="hunter-chapter" style="--chapter:${chapter.accent}"><header><div><small>${chapter.style}</small><h3>${chapter.name}</h3></div><span>${chapterVisited(chapterIndex)}/${mapsInChapter.length} 已探索</span></header>${mapsHtml}<section class="boss-contract ${requirements.ready?'ready':''} ${cleared?'cleared':''}"><div><small>独立猎魔场 · 普通地图不会刷新 Boss</small><h3>挑战 ${chapter.boss}</h3><p>${cleared?'已讨伐':`前章 ${requirements.previous?'✓':'✕'} · 主线 ${requirements.main?'✓':'✕'} · 支线 ${requirements.side?'✓':'✕'} · 小节 ${requirements.sections?'✓':'✕'} · 探索 ${chapterVisited(chapterIndex)}/${requirements.mapsNeeded}`}</p></div><button data-boss-challenge="${chapterIndex}" ${requirements.ready?'':'disabled'}>${cleared?'已完成':'进入挑战'}</button></section></article>`;}).join('');
  const panels={
    hunter:()=>({k:'DEMON HUNTER',t:'猎魔委托与区域图鉴',h:`<div class="hunter-intro"><img src="assets/npc-hunter-v1.png" alt="猎魔人维克"><div><small>猎魔人 · 维克</small><h3>Boss 只存在于独立猎魔场</h3><p>解锁区域、完成对应主线与支线后，才可传送挑战。每张普通地图最多两类怪物，同类最多连续出现三张地图。</p></div></div><div class="hunter-atlas">${hunterPanel()}</div>`}),
    missions:()=>({k:'FIELD LOG',t:'任务日志',h:`<div class="visual-hero">${visualIcon(state.nextRegionUnlocked?'✓':'◆','#39b986')}<div class="visual-copy"><h3>地心探索任务线</h3><p><strong>悬赏</strong>提供限时精英目标；<strong>主线</strong>推进三个小节；<strong>支线</strong>引导地图探索与成长。</p>${questSteps()}</div></div>${chapterOneOverview()}<div class="quest-columns"><section class="quest-section bounty"><h3>◈ 随机精英悬赏</h3><p>最高优先级 · 每日最多接取3次；接取后显示精英所在地。</p><div class="quest-list">${bountyCard()}</div></section><section class="quest-section main"><h3>◆ 主线任务 · 深入菌光深境</h3><p>${objective('main')}</p><div class="quest-list">${mainQuestOrder.map(questCard).join('')}</div></section><section class="quest-section side"><h3>◇ 支线任务 · 三境探索</h3><p>${objective('side')}</p><div class="quest-list">${sideQuestOrder.map(questCard).join('')}</div></section></div><section class="region-unlock ${state.nextRegionUnlocked?'open':''}">${visualIcon(state.nextRegionUnlocked?'✦':'◇',state.nextRegionUnlocked?'#67b8ff':'#586c72')}<div><small>NEXT REGION</small><h3>${state.nextRegionUnlocked?'下一地区入口已解锁':'下一地区入口封锁中'}</h3><p>${state.nextRegionUnlocked?'已完成菌光深境区域主线；完成成长与转职准备后继续深入。':'探索第一章全部17张地图并完成主线、支线后解锁。'}</p></div></section>`}),
    settings:()=>({k:'GAME OPTIONS',t:'游戏设置',h:`<section class="settings-panel"><div><small>AUDIO</small><h3>声音设置</h3><p>控制背景环境音、角色动作、攻击、受击与技能音效。</p></div><button class="sound-control ${audio.isMuted()?'muted':''}" data-sound-toggle>${audio.isMuted()?'声音已关闭':'声音已开启'}</button></section>`}),
    inventory:()=>({k:'CHARACTER & PACK',t:'角色与背包',h:`${systemTabs('inventory')}<div class="inventory-overview"><div class="paperdoll"><div class="paperdoll-character" style="background-image:url('assets/${state.weapon==='staff'?'hero-staff-v7.png':state.weapon==='bow'?'hero-bow-v7.png':'hero-sheet-v7.png'}')"></div><span class="paperdoll-slot weapon">${{sword:'⚔',staff:'✦',bow:'➶'}[state.weapon]} ${state.equipment.weapon?.name||weaponData[state.weapon].name}</span><span class="paperdoll-slot pack">▣ ${state.gear.length} 件装备</span></div><div class="character-stats"><h3>LEVEL ${state.level} · ${hasJob()?jobNames[state.weapon]:'探险者'}</h3><div class="stat-grid"><span>生命<b>${Math.ceil(state.hp)} / ${state.maxHp}</b></span><span>魔力<b>${Math.floor(state.mp)} / ${state.maxMp}</b></span><span>攻击<b>${attackPower()}</b></span><span>防御<b>${state.defense+equippedDefense()+(player.buffs.defense>0?4:0)}</b></span><span>装备攻击<b>+${equippedAttack()}</b></span><span>熟练度<b>${state.proficiency.toFixed(1)}</b></span></div><div class="cost-row"><span class="cost-chip">● ${state.gold} 金币</span><span class="cost-chip">⛏ ${state.iron} 暗铁</span><span class="cost-chip">◉ ${state.spore} 孢子</span></div></div></div><div class="equipment-row">${Object.keys(gearSlots).map(equippedSlot).join('')}</div><h3 class="section-title">装备背包 · ${state.gear.length} 件</h3><div class="gear-grid">${state.gear.length?state.gear.map(gearCard).join(''):'<p class="empty-gear">击败怪物或前往商店获取装备。</p>'}</div>${jobPanel()}${routePanel()}<div class="slot-grid">${itemSlot('⛏','暗铁',state.iron)}${itemSlot('◉','腐化孢子',state.spore)}${itemSlot('◆','异星晶核',state.core)}${itemSlot('✚','生命药剂',state.inventory.potion)}${itemSlot('●','金币',state.gold)}</div>`}),
    shop:()=>({k:'CAMP SUPPLY',t:'营地商店',h:`${systemTabs('shop')}<div class="visual-hero">${visualIcon('●','#d7a83c')}<div class="visual-copy"><h3>补给官 · 诺拉</h3><p>金币 ${state.gold}。购买的装备会直接进入背包，可在角色页比较属性。</p></div></div><div class="shop-grid">${[['potion','✚','生命药剂','拾取后可在后续区域使用',25],['weapon','⚔','随机武器箱','获得当前等级的精良武器',120],['armor','⬟','菌纤防具箱','获得当前等级的精良防具',100],['charm','✦','孢光护符箱','获得当前等级的精良护符',90],['iron','⛏','锻造暗铁 ×5','用于单件装备强化',50]].map(([id,icon,name,desc,cost])=>`<article class="shop-card">${visualIcon(icon,id==='weapon'?'#6dafff':id==='armor'?'#6ed696':'#c99b47')}<div><h3>${name}</h3><p>${desc}</p></div><button data-buy="${id}" data-cost="${cost}" ${state.gold<cost?'disabled':''}>购买 · ${cost} G</button></article>`).join('')}</div>`}),
    forge:()=>({k:'CAMP WORKSHOP',t:'锻造工坊',h:`${systemTabs('forge')}<div class="visual-hero">${visualIcon('⚒','#b6753d')}<div class="visual-copy"><h3>菌光前哨锻造台</h3><p>消耗暗铁强化指定装备；强化属性会立即计入角色面板。</p></div></div><div class="forge-equipment">${Object.entries(state.equipment).map(([slot,gear])=>{const cost=gear?3+gear.enhance*2:0;return `<article class="visual-card"><div class="visual-card-head">${visualIcon(gear?gear.icon:gearSlots[slot].icon,gear?gearQualities[gear.quality].color:'#556b64')}<div><h3>${gear?gear.name:`未装备${gearSlots[slot].name}`}</h3><p>${gear?`强化 +${gear.enhance} · 攻 ${gearStat(gear,'attack')} · 防 ${gearStat(gear,'defense')}`:'先在背包中装备物品'}</p></div></div><div class="cost-row"><span class="cost-chip">⛏ ${state.iron}/${cost||'-'}</span></div><button data-enhance-slot="${slot}" ${!gear||state.iron<cost?'disabled':''}>强化这件装备</button></article>`;}).join('')}</div><div class="recipe-grid"><div class="visual-card"><div class="visual-card-head">${visualIcon('🔥','#d85b3d')}<div><h3>火元素重铸</h3><p>为当前职业武器注入火元素</p></div></div><div class="cost-row"><span class="cost-chip">⛏ ${state.iron}/8</span><span class="cost-chip">◉ ${state.spore}/4</span></div><button data-do="forge" ${state.iron<8||state.spore<4?'disabled':''}>开始重铸</button></div><div class="visual-card"><div class="visual-card-head">${visualIcon('◆','#3da7a4')}<div><h3>晶核加工</h3><p>4 个孢子加工为 1 个晶核</p></div></div><div class="cost-row"><span class="cost-chip">◉ ${state.spore}/4</span></div><button data-do="process" ${state.spore<4?'disabled':''}>加工材料</button></div></div>`}),
    talents:()=>({k:'WEAPON MASTERY',t:'天赋星盘',h:`${systemTabs('talents')}<div class="visual-hero">${visualIcon('✦','#5c77c8')}<div class="visual-copy"><h3>${weaponData[state.weapon].name} · 熟练度 ${state.proficiency.toFixed(1)}</h3><p>已解锁 ${state.unlockedSkills+(hasJob()?1:0)}/${hasJob()?5:4} 技能 · 可用天赋点 <strong>${state.talentPoints}</strong></p><div class="cost-row">${skillNames().filter((_,i)=>i<4||hasJob()).map((n,i)=>`<span class="cost-chip">${skillAvailable(i)?weaponSkillIcons[state.weapon][i]:'🔒'} ${n}</span>`).join('')}</div></div></div><div class="talent-tree">${[['power','⚔','锋刃','攻击 +2','#93644b'],['vitality','♥','坚韧','生命 +10','#9b4658'],['element','✧','元素共鸣','强化技能表现','#3d8697']].map(([id,g,n,d,c])=>`<div class="visual-card talent-node">${visualIcon(g,c)}<h3>${n}</h3><p>${d}</p>${talentPips(state.talents[id])}<button data-talent="${id}" ${state.talentPoints<=0||state.talents[id]>=3?'disabled':''}>投入 1 点</button></div>`).join('')}</div>`}),
    codex:()=>({k:'RESTORATION ARCHIVE',t:'生态图鉴',h:`${systemTabs('codex')}<div class="codex-grid">${Object.entries(state.codex).map(([name,found])=>{const monster=Object.values(chapterOneMonsters).find(item=>item.name===name),elite=name==='灼根精英',boss=name==='腐根母体',glyph=boss?'☠':elite?'♛':monster?.behavior==='moth'?'✦':'♠',color=boss?'#a9385f':elite?'#b2633f':monster?.behavior==='moth'?'#6ac9d8':'#74a85e',desc=boss?'首领 · 腐化核心':elite?'精英 · 高威胁':monster?`${monster.behavior==='moth'?'飞行':'地栖'} · ${monster.role}`:'区域生物';return `<div class="visual-card codex-card ${found?'':'unknown'}">${visualIcon(found?glyph:'?',color)}<h3>${found?name:'未发现生物'}</h3><p>${found?desc:'击败后解锁档案'}</p></div>`;}).join('')}</div><div class="weapon-strip">${Object.entries(weaponData).map(([id,v])=>`<button data-weapon="${id}" class="${state.weapon===id?'active':''}">${visualIcon({sword:'⚔',staff:'✦',bow:'➶'}[id],v.color)}<span><b>${v.name}</b><small>${id==='sword'?'近战':id==='staff'?'法术远程':'物理远程'}</small></span></button>`).join('')}</div>`})
  };
  function openPanel(id){const p=panels[id]();$('#panel').dataset.id=id;$('#panelKicker').textContent=p.k;$('#panelTitle').textContent=p.t;$('#panelBody').innerHTML=p.h;if(!$('#panel').open)$('#panel').show();}
  function rerenderPanel(){const id=$('#panel').dataset.id;if(id)openPanel(id);}
  $$('[data-panel]').forEach(b=>b.addEventListener('click',()=>openPanel(b.dataset.panel)));
  $('#closePanel').onclick=()=>$('#panel').close();
  $('#panelBody').addEventListener('click',(e)=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.panelJump){openPanel(b.dataset.panelJump);return;}
    if(b.dataset.sectionClaim!==undefined){claimChapterOneSection(+b.dataset.sectionClaim);syncHud();save(false);openPanel('missions');return;}
    if(b.dataset.fieldMap){selectFieldMap(b.dataset.fieldMap);return;}
    if(b.dataset.bossChallenge!==undefined){challengeBoss(+b.dataset.bossChallenge);return;}
    if(b.hasAttribute('data-sound-toggle')){audio.unlock();const muted=audio.setMuted(!audio.isMuted());if(!muted)audio.ambient(state.zone);notify(muted?'声音已关闭':'声音已开启');openPanel('settings');return;}
    if(b.hasAttribute('data-bounty-accept')){acceptBounty();openPanel('missions');return;}
    if(b.dataset.questAccept){acceptQuest(b.dataset.questAccept);openPanel('missions');return;}
    if(b.dataset.questClaim){claimQuest(b.dataset.questClaim);openPanel('missions');return;}
    if(b.hasAttribute('data-save-name')){const name=$('#profileNameInput').value.trim().slice(0,12);if(name){state.playerName=name;notify(`玩家名字已更新 · ${name}`);}else{notify('玩家名字不能为空');return;}}
    if(b.dataset.profileTitle&&state.cosmetics.titles.includes(b.dataset.profileTitle)){state.cosmetics.title=b.dataset.profileTitle;notify(`已佩戴称号 · ${titleData[b.dataset.profileTitle].name}`);}
    if(b.dataset.profileIcon&&state.cosmetics.icons.includes(b.dataset.profileIcon)){state.cosmetics.icon=b.dataset.profileIcon;notify(`已佩戴图标 · ${iconData[b.dataset.profileIcon].name}`);}
    if(b.dataset.profileEmote&&state.cosmetics.emotes.includes(b.dataset.profileEmote)){player.emote=b.dataset.profileEmote;player.emoteTime=3;audio.sfx('buff',{volume:.42});notify(`使用表情 · ${emoteData[b.dataset.profileEmote].name}`);save(false);$('#panel').close();return;}
    if(b.dataset.do==='forge'&&state.iron>=8&&state.spore>=4){state.iron-=8;state.spore-=4;state.element='fire';notify('锻造完成 · 获得火属性实例');}
    if(b.dataset.do==='process'&&state.spore>=4){state.spore-=4;state.core++;notify('加工完成 · 异星晶核 +1');}
    if(b.dataset.equipIndex!==undefined){const index=+b.dataset.equipIndex,gear=state.gear[index];if(gear){const old=state.equipment[gear.slot];state.equipment[gear.slot]=gear;state.gear.splice(index,1);if(old)state.gear.push(old);if(gear.slot==='weapon')state.weapon=gear.weapon;audio.sfx('buff',{volume:.55});notify(`已装备 · ${gear.name}`);}}
    if(b.dataset.sellIndex!==undefined){const index=+b.dataset.sellIndex,gear=state.gear[index];if(gear){state.gear.splice(index,1);state.gold+=gear.value;audio.sfx('coin');notify(`出售 ${gear.name} · 获得 ${gear.value} 金币`);}}
    if(b.dataset.salvageIndex!==undefined){const index=+b.dataset.salvageIndex,gear=state.gear[index];if(gear){const amount=gearQualities[gear.quality].salvage;state.gear.splice(index,1);state.iron+=amount;notify(`分解 ${gear.name} · 暗铁 +${amount}`);}}
    if(b.dataset.buy){const cost=+b.dataset.cost;if(state.gold>=cost){state.gold-=cost;if(b.dataset.buy==='potion')state.inventory.potion++;else if(b.dataset.buy==='iron')state.iron+=5;else{const gear=createGear(b.dataset.buy,'uncommon',state.weapon,state.level);gear.value=Math.floor(cost*.55);state.gear.push(gear);}audio.sfx('coin');notify('购买成功 · 物品已进入背包');}}
    if(b.dataset.enhanceSlot){const gear=state.equipment[b.dataset.enhanceSlot];if(gear){const cost=3+gear.enhance*2;if(state.iron>=cost){state.iron-=cost;gear.enhance++;audio.sfx('buff',{volume:.5});notify(`${gear.name} 强化成功 · +${gear.enhance}`);}}}
    if(b.hasAttribute('data-job-change')&&state.level>=100&&state.jobPermit&&!hasJob()){state.jobs[state.weapon]=true;player.skillCd[4]=0;effects.push({x:player.x+player.w/2,y:player.y+28,dir:1,kind:'jobBurst',life:1.4,maxLife:1.4,color:weaponData[state.weapon].color});burst(player.x+player.w/2,player.y+20,'#fff3a6',34);notify(`转职成功 · ${jobNames[state.weapon]} · 解锁 ${skillNames()[4]}`);}
    if(b.hasAttribute('data-job-upgrade')&&hasJob()&&state.level>=150&&!jobSkillUpgraded()){state.jobUpgrades[state.weapon]=true;player.skillCd[4]=0;effects.push({x:player.x+player.w/2,y:player.y+28,dir:1,kind:'jobBurst',life:1.6,maxLife:1.6,color:'#fff3a6'});burst(player.x+player.w/2,player.y+20,'#fff3a6',42);notify(`150级强化完成 · ${skillNames()[4]}`);addChatMessage('system',`职业技能强化 · ${skillNames()[4]}`,'alert');}
    if(b.dataset.route&&hasJob()){state.routes[state.weapon]=b.dataset.route;notify(`成长路线已切换 · ${b.querySelector('b').textContent}`);}
    if(b.dataset.talent&&state.talentPoints>0){state.talentPoints--;state.talents[b.dataset.talent]++;if(b.dataset.talent==='vitality'){state.maxHp+=10;state.hp+=10;}notify('天赋已生效');}
    if(b.dataset.weapon){state.weapon=b.dataset.weapon;if(state.equipment.weapon&&state.equipment.weapon.weapon!==state.weapon){state.gear.push(state.equipment.weapon);state.equipment.weapon=null;}player.attackCd=player.attackTime=0;player.autoTarget=null;player.autoTargetTime=0;attacks=[];effects=[];notify(`已切换 ${weaponData[state.weapon].name}`);}
    syncHud();save(false);const id=$('#panel').dataset.id;$('#panel').close();openPanel(id);
  });

$('#startBtn').onclick=()=>{audio.unlock();$('#startScreen').classList.add('hidden');running=true;enterZone(state.zone||'camp',state.zone==='forest'&&state.checkpoint?2960:110);};
  $('#resetBtn').onclick=()=>{localStorage.removeItem(SAVE_KEY);state=fresh();syncHud();notify('存档已清除');};
  $('#autoBtn').onclick=()=>{if(!state.auto){state.auto=true;state.autoMode='map';notify('当前地图挂机已开启 · 怪物无限刷新');}else if(state.autoMode==='map'){state.autoMode='progress';respawns=[];autoAdvanceTimer=0;notify('刷图挂机已开启 · 清图后自动推进');}else{state.auto=false;autoAdvanceTimer=0;notify('自动战斗已关闭');}player.autoTarget=null;player.autoTargetTime=0;player.autoFailed.clear();player.autoMoveDir=player.autoPendingDir=0;player.autoPendingTime=player.autoTurnCd=0;syncHud();save(false);};
  $('#returnCampBtn').onclick=()=>{if(state.zone==='camp')return;state.auto=false;enterZone('camp',110);};
  $('#prevMapBtn').onclick=()=>travelField(-1);$('#nextMapBtn').onclick=()=>travelField(1);
  $('#channelSwitch').onclick=switchChannel;
  canvas.addEventListener('click',event=>{if(!running)return;const point=worldPoint(event),target=clickableAt(point.x,point.y);if(target)activateWorldTarget(target);});
  canvas.addEventListener('mousemove',event=>{if(!running){canvas.style.cursor='default';return;}const point=worldPoint(event);canvas.style.cursor=clickableAt(point.x,point.y)?'pointer':'default';});
  canvas.addEventListener('mouseleave',()=>canvas.style.cursor='default');
  $$('[data-mobile-move]').forEach(button=>{const key=button.dataset.mobileMove==='-1'?'left':'right',release=()=>{mobileInput[key]=false;button.classList.remove('active');};button.addEventListener('pointerdown',event=>{event.preventDefault();audio.unlock();mobileInput[key]=true;button.classList.add('active');button.setPointerCapture?.(event.pointerId);});button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);});
  $('[data-mobile-action="jump"]').addEventListener('pointerdown',event=>{event.preventDefault();audio.unlock();if(running)player.jumpBuffer=.12;});
  $('[data-mobile-action="interact"]').addEventListener('pointerdown',event=>{event.preventDefault();audio.unlock();if(running)interact();});
  addEventListener('blur',()=>{mobileInput.left=mobileInput.right=false;$$('[data-mobile-move]').forEach(button=>button.classList.remove('active'));});
  $('#buffBtn').onclick=()=>useBuff();
  $$('.chat-tabs button').forEach(button=>button.onclick=()=>{activeChatChannel=button.dataset.chatChannel;renderChat();if(activeChatChannel!=='system'&&!$('#chatWindow').classList.contains('compact'))$('#chatInput').focus();});
  $('#chatToggle').onclick=()=>{const compact=$('#chatWindow').classList.toggle('compact');$('#chatToggle').textContent=compact?'+':'−';$('#chatToggle').setAttribute('aria-label',compact?'恢复完整聊天高度':'半高显示聊天');if(compact)$('#chatInput').blur();};
  $('#chatInput').onkeydown=(event)=>{if(event.key==='Escape'){$('#chatWindow').classList.add('compact');$('#chatToggle').textContent='+';$('#chatToggle').setAttribute('aria-label','恢复完整聊天高度');event.currentTarget.blur();}};
  $('#chatForm').onsubmit=(event)=>{event.preventDefault();if(activeChatChannel==='system')return;const input=$('#chatInput'),text=input.value.trim();if(!text)return;const icon=iconData[state.cosmetics.icon]||iconData.leaf,sendChannel=activeChatChannel==='all'?'world':activeChatChannel;addChatMessage(sendChannel,`${icon.glyph} ${state.playerName}：${text}`);input.value='';input.focus();};
  $$('[data-action="attack"]').forEach(b=>b.onclick=()=>doAttack());$$('[data-action="dash"]').forEach(b=>b.onclick=()=>doDodge());$$('[data-skill]').forEach(b=>b.onclick=()=>useSkill(+b.dataset.skill));
  addEventListener('keydown',(e)=>{if(e.target.matches('input,textarea'))return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(e.code==='KeyJ')doAttack();if(e.code==='KeyK')doDodge();if(e.code==='KeyR')useBuff();if(e.code==='KeyQ'){const ids=Object.keys(weaponData),next=ids[(ids.indexOf(state.weapon)+1)%ids.length];state.weapon=next;if(state.equipment.weapon&&state.equipment.weapon.weapon!==next){state.gear.push(state.equipment.weapon);state.equipment.weapon=null;}player.attackCd=player.attackTime=0;player.autoTarget=null;player.autoTargetTime=0;attacks=[];effects=[];syncHud();save(false);notify(`已切换 ${weaponData[state.weapon].name}`);}if(/^Digit[1-5]$/.test(e.code))useSkill(+e.code.at(-1)-1);if(e.code==='KeyE')interact();});
  addEventListener('keyup',(e)=>keys[e.code]=false);addEventListener('beforeunload',()=>save(false));
  addChatMessage('system','系统频道已连接 · 战斗记录将在这里显示','alert');renderChat();syncHud();requestAnimationFrame(frame);
})();
