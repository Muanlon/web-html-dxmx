(() => {
  'use strict';

  let ctx=null,master=null,ambience=null,ambienceNodes=[],ambientTimer=0,muted=localStorage.getItem('core-adventure-muted')==='1';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function unlock(){
    if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();ambience=ctx.createGain();master.gain.value=muted?0:.24;ambience.gain.value=.18;ambience.connect(master);master.connect(ctx.destination);}
    if(ctx.state==='suspended')ctx.resume();
  }
  function output(pan=0,destination=master){
    const gain=ctx.createGain(),panner=ctx.createStereoPanner();panner.pan.value=clamp(pan,-1,1);gain.connect(panner);panner.connect(destination);return gain;
  }
  function tone(from,to,duration,options={}){
    if(!ctx||muted)return;const now=ctx.currentTime+(options.delay||0),osc=ctx.createOscillator(),gain=output(options.pan||0,options.destination||master);osc.type=options.type||'sine';osc.frequency.setValueAtTime(from,now);osc.frequency.exponentialRampToValueAtTime(Math.max(20,to),now+duration);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime((options.attack??.45)*(options.volume??1),now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);osc.connect(gain);osc.start(now);osc.stop(now+duration+.02);
  }
  function noise(duration,options={}){
    if(!ctx||muted)return;const length=Math.ceil(ctx.sampleRate*duration),buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<length;i++)data[i]=Math.random()*2-1;const now=ctx.currentTime+(options.delay||0),source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=output(options.pan||0);source.buffer=buffer;filter.type=options.filter||'bandpass';filter.frequency.value=options.frequency||900;filter.Q.value=options.q||.7;gain.gain.setValueAtTime((options.attack??.28)*(options.volume??1),now);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);source.connect(filter);filter.connect(gain);source.start(now);source.stop(now+duration+.02);
  }
  function chord(notes,duration,options={}){notes.forEach((note,i)=>tone(note,note*(options.rise||1.01),duration,{...options,delay:(options.delay||0)+i*.025,volume:(options.volume??.75)/notes.length}));}
  function sfx(name,options={}){
    unlock();if(muted)return;const pan=options.pan||0,v=options.volume??1,type=options.type||'mush';
    if(name==='step'){noise(.07,{pan,volume:.18*v,frequency:320});tone(95,65,.08,{pan,volume:.18*v,type:'triangle'});}
    else if(name==='enemyMove'){if(type==='moth')tone(170,235,.1,{pan,volume:.08*v,type:'sawtooth'});else{noise(.06,{pan,volume:.1*v,frequency:240});tone(70,55,.07,{pan,volume:.08*v,type:'triangle'});}}
    else if(name==='jump'){tone(170,430,.2,{pan,volume:.42*v,type:'triangle'});noise(.11,{pan,volume:.16*v,frequency:700});}
    else if(name==='land'){tone(105,52,.16,{pan,volume:.4*v,type:'triangle'});noise(.13,{pan,volume:.28*v,frequency:230});}
    else if(name==='dash'){noise(.2,{pan,volume:.42*v,frequency:1250,q:1.4});tone(380,110,.22,{pan,volume:.3*v,type:'sawtooth'});}
    else if(name==='teleport'){tone(240,980,.22,{pan,volume:.34*v,type:'sine'});tone(820,180,.3,{pan,volume:.25*v,type:'triangle',delay:.05});}
    else if(name==='sword'){noise(.18,{pan,volume:.48*v,frequency:1700,q:1.6});tone(520,125,.19,{pan,volume:.34*v,type:'sawtooth'});}
    else if(name==='staff'){chord([330,495,660],.28,{pan,volume:.65*v,rise:1.7,type:'sine'});}
    else if(name==='bow'){tone(150,720,.09,{pan,volume:.35*v,type:'triangle'});noise(.09,{pan,volume:.25*v,frequency:2200,delay:.04});}
    else if(name==='playerHit'){noise(.2,{pan,volume:.55*v,frequency:520});tone(180,72,.25,{pan,volume:.5*v,type:'sawtooth'});}
    else if(name==='enemyHit'){noise(.13,{pan,volume:.3*v,frequency:type==='boss'?260:650});tone(type==='boss'?100:240,type==='boss'?58:125,.18,{pan,volume:.24*v,type:'square'});}
    else if(name==='enemyAttack'){tone(type==='moth'?360:type==='boss'?105:190,type==='moth'?120:58,.28,{pan,volume:(type==='boss'?.55:.3)*v,type:'sawtooth'});noise(.15,{pan,volume:.24*v,frequency:type==='boss'?220:780});}
    else if(name==='enemyDeath'){tone(type==='boss'?145:310,48,type==='boss'?.75:.34,{pan,volume:(type==='boss'?.7:.35)*v,type:'sawtooth'});noise(type==='boss'?.7:.28,{pan,volume:.3*v,frequency:type==='boss'?180:480});}
    else if(name==='coin'){tone(880,1320,.13,{pan,volume:.22*v,type:'sine'});tone(1320,1760,.12,{pan,volume:.16*v,type:'sine',delay:.08});}
    else if(name==='potion'){chord([440,660,880],.32,{pan,volume:.5*v,rise:1.35});}
    else if(name==='buff'){chord([260,390,520,780],.55,{pan,volume:.7*v,rise:1.25,type:'sine'});}
    else if(name==='zone'){tone(160,260,.65,{volume:.25,type:'triangle'});chord([330,440,660],.8,{volume:.28,delay:.14});}
    else if(name==='respawn'){tone(90,360,.42,{pan,volume:.22*v,type:'triangle'});}
    else if(name==='level'){chord([330,440,550,660,880],.7,{volume:.75,rise:1.2,delay:.02});}
  }
  function attack(weapon){sfx(weapon);}
  function skill(weapon,rank,enhanced=false){
    unlock();if(muted)return;const power=1+rank*.1;
    if(weapon==='sword'){noise(.25+rank*.05,{volume:.48*power,frequency:1500+rank*180,q:1.8});for(let i=0;i<=rank;i++)tone(720+i*70,110,.24,{volume:.22*power,type:'sawtooth',delay:i*.07});}
    if(weapon==='staff'){chord([220+rank*45,330+rank*65,550+rank*75],.45+rank*.09,{volume:.75*power,rise:rank===4?.62:1.8,type:'sine'});tone(120+rank*30,680+rank*140,.5,{volume:.25*power,type:'triangle'});}
    if(weapon==='bow'){tone(130,900+rank*170,.12,{volume:.42*power,type:'triangle'});for(let i=0;i<=rank;i++)noise(.08,{volume:.16,frequency:2400,delay:.08+i*.07});}
    if(rank===4&&weapon==='staff'){tone(62,38,enhanced?5:4,{volume:.55,type:'sine'});for(let i=0;i<(enhanced?10:8);i++){tone(180+i*16,70,.36,{volume:.16,type:'sawtooth',delay:i*.5});noise(.25,{volume:.13,frequency:180,delay:i*.5});}}
    if(rank===4&&weapon==='bow')for(let i=0;i<(enhanced?10:6);i++)noise(.16,{volume:.18,frequency:2100,delay:i*.5});
  }
  function stopAmbience(){ambienceNodes.forEach(node=>{try{node.stop();}catch(_){}});ambienceNodes=[];clearInterval(ambientTimer);}
  function ambient(zone){
    unlock();stopAmbience();if(muted)return;const length=ctx.sampleRate*2,buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<length;i++)data[i]=Math.random()*2-1;const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;filter.type='lowpass';filter.frequency.value=zone==='boss'?260:zone==='forest'?650:950;gain.gain.value=zone==='boss'?.22:zone==='forest'?.12:.08;source.connect(filter);filter.connect(gain);gain.connect(ambience);source.start();ambienceNodes.push(source);
    const drone=ctx.createOscillator(),droneGain=ctx.createGain();drone.type='sine';drone.frequency.value=zone==='boss'?48:zone==='forest'?76:110;droneGain.gain.value=zone==='boss'?.12:.035;drone.connect(droneGain);droneGain.connect(ambience);drone.start();ambienceNodes.push(drone);
    ambientTimer=setInterval(()=>{if(document.hidden||muted)return;if(zone==='forest')tone(620,940,.35,{volume:.045,pan:Math.random()*1.6-.8,type:'sine'});if(zone==='camp')tone(900,1350,.22,{volume:.035,pan:Math.random()*1.6-.8,type:'sine'});if(zone==='boss')tone(72,45,.8,{volume:.05,type:'triangle'});},2200+Math.random()*1400);
  }
  function setMuted(value){muted=value;localStorage.setItem('core-adventure-muted',muted?'1':'0');if(master)master.gain.setTargetAtTime(muted?0:.24,ctx.currentTime,.03);if(muted)stopAmbience();return muted;}
  window.GameAudio={unlock,sfx,attack,skill,ambient,setMuted,isMuted:()=>muted};
})();
