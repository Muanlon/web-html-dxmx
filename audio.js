(() => {
  'use strict';

  const SOUND_KEY='dayless-muted',LEGACY_SOUND_KEY='core-adventure-muted';
  let muted=(localStorage.getItem(SOUND_KEY)??localStorage.getItem(LEGACY_SOUND_KEY))==='1';
  let ctx,master,mix,combat,attacks,noiseBuffer,music,musicTimer,musicZone,foot=0;
  const lastSound=new Map(),contacts=new Map();
  // Sample rate and audio timing must not advance the game's spawn and loot rolls.
  let soundSeed=1;
  const soundRandom=()=>((soundSeed=Math.imul(soundSeed,1664525)+1013904223>>>0)/4294967296);
  const skillImpacts={sporeBurst:.1,iceSpike:.095,waterSlam:.16,meteorLand:.15,arrowSplit:.075,divineLand:.2};
  const limits={...skillImpacts,rainLand:.064,enemyMove:.12,enemyAttack:.09,enemyDeath:.085,coin:.065,drip:.8,blocked:.38,break:.2,respawn:.12,level:.18};

  const channels={ambient:[],skill:[]},volumes={};
  for(const key of Object.keys(channels)){
    const saved=Number(localStorage.getItem('dayless-volume-'+key)??100);
    volumes[key]=saved>=0&&saved<=100?saved:100;
  }
  let environment,skillMix,skillAttacks,skillHits;
  function volumeBus(key,target){
    const bus=ctx.createGain();
    bus.gain.value=volumes[key]/100;
    bus.connect(target);channels[key].push(bus);
    return bus;
  }
  function setVolume(key,percent){
    volumes[key]=percent;
    localStorage.setItem('dayless-volume-'+key,percent);
    for(const bus of channels[key])bus.gain.setTargetAtTime(percent/100,ctx.currentTime,.015);
  }

  function unlock(){
    if(muted||document.hidden)return;
    if(!ctx){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      ctx=new Audio();
      master=ctx.createGain();master.gain.value=.52;master.connect(ctx.destination);
      const compressor=ctx.createDynamicsCompressor();
      compressor.threshold.value=-9;compressor.knee.value=6;compressor.ratio.value=5;compressor.attack.value=.003;compressor.release.value=.075;
      mix=ctx.createGain();mix.connect(compressor);compressor.connect(master);
      // Keep attacks and impacts out of the cave reflections, especially on rapid hits.
      combat=ctx.createGain();combat.connect(compressor);
      attacks=ctx.createGain();attacks.connect(combat);
      // Independent faders keep the existing dry hits, ducking and cave reflections.
      environment=volumeBus('ambient',mix);
      skillMix=volumeBus('skill',mix);
      skillAttacks=volumeBus('skill',attacks);
      skillHits=volumeBus('skill',combat);
      const wall=ctx.createBiquadFilter();wall.type='lowpass';wall.frequency.value=2100;mix.connect(wall);
      for(const [seconds,level,pan] of [[.119,.14,-.48],[.243,.078,.55]]){
        const echo=ctx.createDelay(),send=ctx.createGain(),side=ctx.createStereoPanner();
        echo.delayTime.value=seconds;send.gain.value=level;side.pan.value=pan;
        wall.connect(echo);echo.connect(send);send.connect(side);side.connect(compressor);
      }
      noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const samples=noiseBuffer.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=soundRandom()*2-1;
      soundSeed=1;
    }
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume();
  }

  // Render each contact once. A short filtered crack and independently decaying
  // resonances keep the leading edge audible even on small phone speakers.
  function contactBuffer(kind){
    if(contacts.has(kind))return contacts.get(kind);
    const rate=ctx.sampleRate,buffer=ctx.createBuffer(1,Math.ceil(rate*.18),rate);
    const data=buffer.getChannelData(0),noise=noiseBuffer.getChannelData(0),step=2*Math.PI/rate;
    function ring(hz,bend,level,tail,delay=0){
      const decay=Math.exp(-6/(rate*tail)),drop=Math.exp(-1/(rate*.006));
      let phase=0;
      for(let i=Math.round(delay*rate);i<data.length&&level>.0001;i++){
        data[i]+=level*Math.sin(phase);
        phase+=step*(hz+bend);bend*=drop;level*=decay;
      }
    }
    function crack(hz,level,tail,delay=0){
      const decay=Math.exp(-6/(rate*tail)),lo=1-Math.exp(-step*hz*.42),hi=1-Math.exp(-step*hz*1.9);
      let slow=0,fast=0;
      level*=Math.sqrt(rate/48000);
      for(let i=Math.round(delay*rate);i<data.length&&level>.0001;i++){
        slow+=(noise[i]-slow)*lo;fast+=(noise[i]-fast)*hi;
        data[i]+=(fast-slow)*level;level*=decay;
      }
    }
    if(kind==='sole'){
      // Heel, then the softer toe a fraction later.
      crack(1070,.86,.056);ring(154,119,.33,.105);ring(365,91,.13,.055);
      crack(680,.65,.063,.035);ring(213,48,.16,.066,.036);
    }else if(kind==='blade'){
      crack(2280,.67,.043);ring(1250,32,.145,.125);ring(2120,90,.092,.086);
      ring(358,157,.24,.09);
    }else if(kind==='string'){
      crack(2650,.74,.029);ring(277,97,.29,.155);ring(563,142,.148,.124);
      ring(1118,203,.106,.071);crack(1230,.53,.035,.012);
    }else if(kind==='crystal'){
      crack(1980,.61,.032);ring(659,-46,.205,.178);ring(990,-70,.14,.16);
      ring(1661,58,.082,.112,.012);
    }else if(kind==='sword'){
      crack(2910,1.36,.037);ring(136,313,.46,.105);
      ring(1370,180,.19,.062);ring(3390,15,.087,.039);crack(1540,.82,.04,.008);
    }else if(kind==='bow'){
      crack(3350,1.22,.026);ring(191,355,.47,.077);ring(786,120,.22,.043);
      crack(1420,1.05,.033,.009);ring(425,64,.25,.062,.01);
    }else if(kind==='staff'){
      crack(2980,1.19,.036);ring(142,245,.44,.102);
      ring(1175,105,.205,.101);ring(2810,35,.117,.074);ring(1760,30,.105,.084,.009);
    }else if(kind==='critical'){
      crack(3500,.98,.029);ring(1790,265,.22,.074);ring(2790,60,.12,.052,.004);
    }else if(kind==='shield'){
      // Hollow wood and a short, rising crystal chord. No flesh or critical layer.
      crack(1310,1.34,.038);ring(368,76,.39,.076);ring(880,-48,.23,.132);
      ring(1320,-33,.145,.111,.008);crack(2050,.55,.03,.012);
    }else if(kind==='weight'){
      ring(94,143,.46,.13);ring(202,80,.34,.083);crack(620,.86,.059,.004);
    }else{
      crack(1740,1.61,.052);ring(102,283,.55,.14);ring(354,209,.265,.088);
      crack(845,1.21,.045,.013);ring(166,95,.22,.087,.013);
    }
    const fade=rate*.00045;
    for(let i=0;i<data.length;i++)data[i]=Math.tanh(data[i]*Math.min(1,i/fade,(data.length-i)/fade));
    contacts.set(kind,buffer);
    return buffer;
  }

  // Voices for one event share position, level and sample-accurate start time.
  function voices({pan=0,volume=1}={},bus=mix){
    const now=ctx.currentTime,out=ctx.createGain();
    out.gain.value=volume;
    if(pan){
      const side=ctx.createStereoPanner();side.pan.value=Math.max(-1,Math.min(1,pan));out.connect(side);side.connect(bus);
    }else out.connect(bus);
    function play(source,signal,start,duration,level,attack){
      const env=ctx.createGain(),end=start+duration;
      env.gain.setValueAtTime(0,start);
      env.gain.linearRampToValueAtTime(level,start+attack);
      env.gain.exponentialRampToValueAtTime(level*.38,start+attack+(duration-attack)*.28);
      env.gain.exponentialRampToValueAtTime(.0001,end);
      signal.connect(env);env.connect(out);
      if(source.buffer)source.start(start,soundRandom()*1.7);
      else source.start(start);
      source.stop(end+.01);
    }
    function tone(from,to,duration,level,delay=0,wave='sine',attack=.006){
      const start=now+delay,osc=ctx.createOscillator();
      osc.type=wave;osc.frequency.setValueAtTime(from,start);
      osc.frequency.exponentialRampToValueAtTime(to,start+duration*.68);
      play(osc,osc,start,duration,level,attack);
    }
    function rush(from,to,duration,level,delay=0,attack=.008){
      const start=now+delay,source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
      source.buffer=noiseBuffer;source.loop=true;source.connect(filter);
      filter.type='bandpass';filter.frequency.setValueAtTime(from,start);
      filter.frequency.exponentialRampToValueAtTime(to,start+duration*.7);
      play(source,filter,start,duration,level,attack);
    }
    function chime(notes,level,spacing=.065,delay=0,duration=.48){
      notes.forEach((note,i)=>{
        tone(note*1.008,note,duration,level,delay+i*spacing);
        tone(note*2.01,note*2,duration*.42,level*.22,delay+i*spacing);
      });
    }
    function thump(pitch,level,delay=0){
      tone(pitch,pitch*.37,.31,level,delay,'triangle',.003);
      rush(1700,230,.21,level,delay,.002);
    }
    function contact(kind,pitch,level,delay=0){
      const source=ctx.createBufferSource(),gain=ctx.createGain();
      source.buffer=contactBuffer(kind);source.playbackRate.value=pitch;gain.gain.value=level;
      source.connect(gain);gain.connect(out);source.start(now+delay);
    }
    // A short windup leads into the same release frame used by the projectile.
    function release(weapon,pitch,level,delay=.04){
      if(weapon==='sword'){
        rush(560,3020*pitch,.092,.48*level,delay-.04,.029);
        rush(2180*pitch,340,.126,.43*level,delay,.004);
        contact('blade',pitch,.8*level,delay-.014);
      }else if(weapon==='bow'){
        rush(880,2450,.061,.24*level,delay-.04,.014);
        contact('string',pitch,.87*level,delay);
        rush(3660*pitch,680,.135,.41*level,delay+.006,.009);
      }else{
        rush(560,2830,.122,.34*level,delay-.04,.032);
        tone(294*pitch,826*pitch,.154,.145*level,delay-.033,'triangle',.011);
        contact('crystal',pitch,.93*level,delay);
      }
    }
    return {tone,rush,chime,thump,contact,release};
  }

  function duck(bus,level,now){
    const gain=bus.gain;
    if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(now);
    else gain.cancelScheduledValues(now);
    gain.setTargetAtTime(level,now,.003);
    gain.setTargetAtTime(1,now+.031,.039);
  }

  function sfx(name,options={}){
    if(muted||document.hidden)return;
    unlock();if(!ctx)return;
    const {type,critical,weapon,last,blocked}=options,heavy=type==='boss'||type==='elite';
    const pitch=.95+soundRandom()*.1;
    if(name==='enemyHit'||name==='playerHit'){
      const now=ctx.currentTime,hurt=name==='playerHit',gap=now-(lastSound.get(name)??-10);
      // Share one body across simultaneous targets, but keep a late critical cue.
      const accent=!blocked&&critical&&now-(lastSound.get('critical')??-10)>.07;
      if(!hurt&&(!volumes.skill||now-(lastSound.get('playerHit')??-10)<.06))return;
      if(gap<.04&&!accent)return;
      const {contact}=voices(options,hurt?combat:skillHits);
      const weight=Math.max(.5,Math.min(1.5,options.weight??1)),rapid=gap<.14;
      if(gap>=.04){
        lastSound.set(name,now);
        const level=(hurt?1.04:rapid?.73:.96)*Math.min(1.06,.6+.4*weight);
        const rate=pitch*(heavy?.93:1)*(1-.19*(weight-1));
        const material=blocked?'shield':hurt?'hurt':weapon||'sword';
        contact(material,rate,level,hurt?0:.003);
        if(!blocked&&weight>1)contact('weight',pitch,level*(weight-1),.008);
        // Let the confirmed hit briefly cut through both the windup and the cave bed.
        duck(attacks,hurt?.43:1-(rapid?.22:.38)*volumes.skill/100,now);
        duck(mix,blocked?.74:hurt?.48:1-(.11+.18*weight)*volumes.skill/100,now);
      }
      if(accent){lastSound.set('critical',now);contact('critical',pitch,rapid?.51:.78,.009);}
      return;
    }
    if(limits[name]){
      const key=name+(heavy?'Heavy':'')+(critical?'Critical':'');
      if(ctx.currentTime-(lastSound.get(key)??-10)<limits[name])return;
      lastSound.set(key,ctx.currentTime);
    }
    let bus=mix;
    if(name==='drip')bus=environment;
    else if(name==='enemyAttack')bus=attacks;
    else if(skillImpacts[name])bus=skillHits;
    else if(name==='sword'||name==='staff'||name==='bow'||name==='rainLand')bus=skillAttacks;
    else if(options.skill||name==='dash'||name==='teleport'||name==='starPulse')bus=skillMix;
    const {tone,rush,chime,thump,contact,release}=voices(options,bus);
    switch(name){
      case 'sporeBurst':
        rush(530,2620,.13,.23,0,.003);tone(310,740,.13,.12,0,'triangle',.003);tone(1109,1480,.15,.062,.021);break;
      case 'iceSpike':
        contact('crystal',1.42*pitch,.52);rush(5200,870,.125,.29,.005,.002);tone(1920,2340,.122,.055,.018);break;
      case 'waterSlam':
        contact('weight',.9*pitch,.58);tone(157,48,.26,.29,.004,'triangle',.003);
        rush(3460,610,.15,.37,0,.002);rush(850,3680,.21,.28,.024,.026);
        tone(490*pitch,931,.083,.062,.053);break;
      case 'meteorLand':
        contact('weight',.73*pitch,.61);thump(169,.33,.005);tone(94,44,.41,.21,.012);
        rush(2790,390,.24,.4,0,.002);rush(1410,240,.31,.21,.067);break;
      case 'arrowSplit':
        contact('string',1.58*pitch,.54);rush(3520,1180,.12,.32,.004,.003);
        rush(2120,5400,.11,.26,.025);tone(1380,2180,.1,.065,.018);break;
      case 'divineLand':
        contact('bow',.68*pitch,.64);contact('weight',.82,.67,.007);
        thump(195,.36,.005);tone(112,40,.55,.21,.018);
        rush(3290,370,.26,.4,.006,.003);rush(950,165,.63,.34,.072,.084);
        for(const delay of [.063,.116,.198,.27])rush(3100*pitch,650,.09,.26-delay*.65,delay,.002);
        break;
      case 'rainLand':
        contact('bow',pitch*1.1,.52);
        tone(1080*pitch,728,.082,.068,.004,'triangle');
        break;
      case 'step':{
        foot^=1;
        const speed=options.speed??1,rock=options.zone!=='camp',toe=.026+soundRandom()*.024;
        contact('sole',pitch*(foot?1.05:.96),(.42+.24*speed)*(foot?1:.91));
        rush(rock?2850:1470,640,.084,(rock?.18:.12)*speed,toe,.003);
        if(rock)rush(3520*pitch,1420,.041,.105*speed,toe+.017+soundRandom()*.021,.002);
        break;
      }
      case 'land':
        thump(156,.35);rush(3200,420,.28,.26,.032);break;
      case 'enemyMove':
        if(type==='moth'){rush(760,1510,.2,.11);tone(210,170,.17,.05,0,'triangle');}
        else{rush(580,135,.14,.17);tone(122,60,.13,.08);}
        break;
      case 'jump':
        rush(430,1800,.26,.33);tone(150,338,.21,.11,0,'triangle');break;
      case 'dash':
        rush(700,3400,.23,.48,0,.046);rush(2100,320,.26,.32,.065);tone(245,60,.21,.14);break;
      case 'teleport':
        tone(350,1240,.24,.18);rush(3500,700,.3,.24,.06);chime([988,1480],.09,.04,.135);break;
      case 'sword':
      case 'staff':
      case 'bow':
        release(name,pitch,1);break;
      case 'break':
        thump(172,.44);rush(5300,380,.4,.53);chime([1397,1047,784,523],.105,.044);break;
      case 'enemyAttack':
        tone(type==='moth'?335:heavy?95:174,type==='moth'?622:heavy?203:246,heavy?.34:.226,heavy?.27:.15,0,'triangle',.024);
        rush(610,heavy?1480:2750,.194,.29,0,.026);if(heavy)thump(117,.29,.071);break;
      case 'enemyDeath':
        tone(heavy?154:360,55,heavy?.85:.18,heavy?.32:.14,.05,'triangle');
        rush(1900,130,heavy?.88:.21,heavy?.36:.26,.055);
        if(heavy){thump(175,.4,.2);chime([440,330,220],.11,.103,.19,.84);}
        break;
      case 'draft':chime([587,880,1175],.085,.056,0,.34);break;
      case 'choose':rush(470,2100,.21,.16,0,.046);chime([784,1175,1568],.072,.05,0,.38);break;
      case 'coin':chime([1319,1760],.09,.055,0,.22);break;
      case 'potion':tone(250,610,.13,.12);chime([587,740,988],.11,.074,.055);break;
      case 'buff':rush(260,1800,.43,.21,0,.145);chime([330,494,659,988],.12,.076);break;
      case 'zone':tone(147,220,.86,.13,0,'triangle',.065);chime([440,554,659],.1,.101,.082,.85);break;
      case 'respawn':rush(280,1450,.36,.18,0,.089);tone(147,415,.44,.11);break;
      case 'level':chime([440,554,659,880,1319],.16,.079,.02,.78);tone(220,220,.86,.12,.3,'triangle');break;
      case 'drip':tone(530*pitch,1170*pitch,.112,.074);tone(1180,810,.29,.028,.042);break;
      case 'ui':rush(3350,950,.064,.16);tone(740,660,.086,.076,0,'triangle');break;
      case 'blocked':tone(188,140,.12,.1,0,'triangle');tone(140,123,.14,.075,.076,'triangle');break;
      case 'starPulse':
        thump(last?123:166,last?.53:.28);rush(1300,260,.45,.27,.02);
        if(last)chime([659,494,330],.15,.08,.04,.86);break;
    }
  }

  function skill(weapon,rank,enhanced=false,fallTime=.62){
    if(muted||document.hidden)return;
    unlock();if(!ctx)return;
    const shortCast=rank===0||(weapon==='sword'&&rank<=2)||(weapon==='bow'&&rank===1);
    const {tone,rush,chime,thump,release}=voices({},shortCast?skillAttacks:skillMix);
    if(rank===0&&weapon!=='bow')release(weapon,.9,1.19);
    if(weapon==='sword'){
      if(rank===0)tone(182,69,.15,.2,.037);
      if(rank===1){release(weapon,1.09,.87);release(weapon,.88,1.09,.17);}
      if(rank===2)for(const delay of [0,.117,.234])release(weapon,.96+delay,.84,delay+.04);
      if(rank===3){thump(206,.33);rush(450,4600,.36,.49,0,.082);tone(216,730,.34,.17,0,'triangle');chime([988,1480],.1,.05,.19);}
      if(rank===4){rush(470,3850,.47,.53,0,.12);chime([659,988,1319],.15,.047);thump(149,.52,.14);rush(4350,184,.8,.62,.16);tone(750,77,.58,.22,.15,'triangle');if(enhanced)thump(134,.42,.399);}
    }else if(weapon==='staff'){
      if(rank===0)chime([740,1109],.079,.032,.04,.18);
      if(rank===1){rush(950,4920,.29,.32,.02,.035);rush(3150,1480,.22,.26,.082,.028);tone(1109,1480,.14,.065,.044);}
      if(rank===2){
        tone(207,93,.26,.18,0,'triangle');rush(520,2190,.52,.34,0,.043);
        for(const delay of [.08,.28,.48])rush(2670,570,.28,.22,delay,.051);
      }
      if(rank===3){tone(940,109,fallTime,.15,0,'triangle',fallTime*.58);rush(2950,270,fallTime,.42,0,fallTime*.8);}
      if(rank===4){chime([1319,988,659,494,330],.164,.084,0,1.24);rush(4650,164,1.3,.4,0,.23);tone(262,64,1.15,.23,0,'triangle');}
    }else if(weapon==='bow'){
      if(rank===3){
        rush(2100,210,.39,.38,0,.052);rush(370,2330,.38,.28,.065,.12);
        tone(440,147,.36,.14,0,'triangle');tone(147,440,.39,.096,.064);
        return;
      }
      if(rank===0){release(weapon,1.03,.84,.04);release(weapon,1.16,.9,.16);}
      const start=rank===0?.2:0,shot=rank===0||rank===4?.48:.32,draw=shot-start;
      rush(440,2840,draw,rank===4?.41:.26,start,draw*.8);
      tone(192,rank===4?1320:608,draw,.107,start,'triangle',draw*.77);
      release(weapon,[.78,.94,1.17,0,.68][rank],rank===2?.93:1.18,shot);
      if(rank===0)thump(224,.21,shot);
      if(rank===2||rank===4){
        rush(910,4210,.38,.37,shot,.045);tone(440,1490,.31,.082,shot);
        if(rank===4){thump(178,.32,shot);chime([494,740,988],.11,.055,shot,.53);}
      }
    }
    if(rank===4&&enhanced)chime([1760,1976,2637],.065,.062,.43,.92);
  }

  function stopAmbience(){
    clearTimeout(musicTimer);
    if(music)music.gain.setTargetAtTime(0,ctx.currentTime,.08);
    music=null;musicZone=null;
  }
  function ambient(zone){
    if(muted||musicZone===zone)return;
    unlock();if(!ctx)return;
    stopAmbience();
    musicZone=zone;music=ctx.createGain();music.gain.value=.54;music.connect(environment);
    const boss=zone==='boss',camp=zone==='camp',bar=boss?2.16:camp?3.2:3.72;
    const roots=boss?[45,45,46,43,45,48,46,40]:camp?[50,57,54,55,50,54,59,57]:[50,48,46,45,50,53,48,43];
    const melody=boss?[69,70,72,64,69,76,70,68]:camp?[74,76,81,79,78,76,74,73]:[69,72,65,64,74,69,67,62];
    const hz=n=>440*2**((n-69)/12);
    let index=0,next=ctx.currentTime+.04;
    function score(){
      // Schedule on the audio clock, with lookahead to keep phrases steady on mobile.
      const now=ctx.currentTime;
      if(next-now>.25){musicTimer=setTimeout(score,(next-now-.24)*1000);return;}
      if(next<now)next=now+.04;
      const delay=next-now,root=hz(roots[index]),note=hz(melody[index]);
      const bed=voices({},music),lead=voices({pan:index%2?.24:-.24},music);
      bed.rush(camp?880:boss?315:570,220,bar*1.45,.115,delay,bar*.39);
      bed.tone(root,root,bar*1.32,.14,delay,'triangle',.19);
      bed.tone(root*1.5,root*1.497,bar*1.26,.09,delay,'sine',.38);
      lead.chime([note/2,note],.088,bar*.375,delay+bar*.125,bar*.52);
      if(camp)lead.chime([root*3,root*4],.093,bar*.125,delay+bar*.625,1.05);
      else if(boss)for(const beat of [0,.375,.5,.75])bed.thump(beat===0?194:141,beat===0?.22:.145,delay+bar*beat);
      else if(index%2)lead.tone(note*1.5,note*1.5,2.3,.088,delay+bar*.57,'sine',.22);
      index=(index+1)%roots.length;next+=bar;
      musicTimer=setTimeout(score,(next-ctx.currentTime-.24)*1000);
    }
    score();
  }

  function setMuted(value){
    muted=value;localStorage.setItem(SOUND_KEY,muted?'1':'0');
    if(master)master.gain.setTargetAtTime(muted?0:.52,ctx.currentTime,.015);
    if(muted)stopAmbience();
    return muted;
  }
  document.addEventListener('visibilitychange',()=>{
    if(!ctx)return;
    if(document.hidden)ctx.suspend();
    else unlock();
  });
  document.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(event.isTrusted&&button&&!button.matches('[data-action],[data-skill],[data-mobile-action],[data-sound-toggle],#startBtn,[data-pick]'))sfx('ui');
  },true);
  window.GameAudio={unlock,sfx,attack:sfx,skill,ambient,setVolume,getVolume:key=>volumes[key],setMuted,isMuted:()=>muted};
})();
