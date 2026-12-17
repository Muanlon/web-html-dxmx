window.DaylessPrologue={
  play({host,name,weapon,finish,sound}){
    const hero='<i class="p-hero" style="background-image:url(assets/hero-'+weapon+'-ink-v4.fine.webp)"></i>';
    const scenes=[
      ['lamps','无昼前哨','我们住在看不见太阳的地方。\n每当地脉点亮万家灯火，清晨就到了。','zone',''],
      ['nest','菌心深窟','可今天，先醒来的是菌脉母巢。\n它的根须缠紧了地脉。','break','<i class="p-boss"></i>'],
      ['road','荧孢林径','一路上，石碑的光接连熄灭。\n你循着最后一只晶翼虫的微光，赶回了前哨。','respawn','<i class="p-stone"></i>'+hero+'<i class="p-firefly"></i>'],
      ['return','向导 · 莉亚',name+'，打开任务，接下「点亮前路」。\n先去荧孢林径击退魔物，把清晨带回来。','buff','<i class="p-guide"></i>'+hero]
    ];
    host.innerHTML=`<section class="dayless-story" aria-label="序章" tabindex="-1">
      <div class="p-scene" aria-hidden="true"></div>
      <header><b>序章　未至的清晨</b><div class="p-progress" aria-hidden="true"></div>
        <button type="button" class="p-skip">跳过 <span>»</span></button>
      </header>
      <div class="p-caption" aria-live="polite"><b></b><p></p></div>
      <button type="button" class="p-next"></button>
    </section>`;
    const story=host.firstElementChild,scene=story.querySelector('.p-scene');
    let index=-1,timer;
    function advance(skip=false){
      clearTimeout(timer);
      if(skip||++index===scenes.length){
        story.remove();
        finish();
        return;
      }
      const [shot,where,line,cue,actors]=scenes[index];
      const last=index===scenes.length-1,duration=last?6500:5500;
      story.style.setProperty('--p-duration',duration+'ms');
      scene.innerHTML=`<div class="p-${shot}"><div class="p-land"></div>${actors}</div>`;
      story.querySelector('.p-caption b').textContent=where;
      story.querySelector('.p-caption p').textContent=line;
      story.querySelector('.p-progress').innerHTML=scenes.map((_,i)=>`<i class="${i===index?'now':i<index?'seen':''}"></i>`).join('');
      story.querySelector('.p-next').textContent=last?'进入前哨  ›':'下一幕  ›';
      sound(cue,{volume:.62});
      timer=setTimeout(advance,duration);
    }
    story.onclick=e=>advance(!!e.target.closest('.p-skip'));
    story.onkeydown=e=>{
      e.stopPropagation();
      if(!['Enter',' ','Escape','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      if(!e.repeat)advance(e.key==='Escape'||(e.key!=='ArrowRight'&&e.target.matches('.p-skip')));
    };
    story.focus({preventScroll:true});
    advance();
  }
};
