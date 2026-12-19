window.DaylessSkills=(()=>{
  const type=i=>i<4?'主动':i<6?'被动':'终极';
  const rune=icon=>typeof icon==='string'?`<i aria-hidden="true" class="tree-rune" style="background-image:url('${icon}');background-position:center;background-size:100% 100%"></i>`:`<i aria-hidden="true" class="tree-rune" style="background-position:${icon[0]*100/6}% ${icon[1]*100/6}%"></i>`;

  function render({skills,roleName,order,points,spent,currentSpent,training,pair,locked,selected,tier,option,pick,refund}){
    const {name,levels,level,chosen}=skills[selected],branch=levels[tier][option];
    function art(i,action='skill'){
      const skill=skills[i],slot=(action==='slot'?pick:pair).indexOf(i);
      return `<button class="tree-art ${i<4?'':i<6?'passive':'ultimate'}" data-tree-action="${action}" data-value="${i}"
        aria-pressed="${action==='slot'?slot!==-1:selected===i}" aria-label="${type(i)} · ${skill.name} Lv.${skill.level}${slot<0?'':' 出战位 '+(slot+1)}">
        ${rune(skill.icon)}${slot<0?'':'<em>'+(slot+1)+'</em>'}</button>`;
    }
    const ribbon=[order,[4,5],[6]].map(group=>
      `<div class="tree-group"><span>${type(group[0])}</span>${group.map(i=>art(i)).join('')}</div>`
    ).join('');

    let paths='';
    const lanes=levels.map((row,k)=>{
      const nodes=row.map((node,j)=>{
        const learnt=chosen[k]===j,active=k===tier&&j===option,available=chosen[k]==null&&k<=level;
        if(k){
          const x=25*(k-1),start=100*((chosen[k-1]??0)+.5)/levels[k-1].length,end=100*(j+.5)/row.length;
          paths+=`<path class="${learnt?'lit':available?'future':''}" d="M${x} ${start} C${x+12} ${start} ${x+13} ${end} ${x+25} ${end}"/>`;
        }
        return `<button data-tree-action="branch" data-value="${k},${j}" class="tree-node ${learnt?'learnt':available?'':'dim'}${k===4?' evolution':''}"
          aria-pressed="${active}" aria-label="第${k+1}级 ${node.name}${learnt?' 已习得':''}"><span>${rune(node.icon)}</span></button>`;
      }).join('');
      return `<div class="tree-lane">${nodes}<b>Lv.${k+1}${k===4?' 进化':''}</b></div>`;
    }).join('');

    const known=chosen[tier]!=null,unlock=tier===4&&level===4;
    const hint=known?(chosen[tier]===option?'已习得':'已选其他分支'):unlock?'升至五级后再选方向':tier===4?'进化 · 二选一':'强化 · 三选一';
    const cost=known?hint:tier>level?'需先升至 Lv.'+tier:!points?'技能点不足':unlock?'解锁进化 · 1 点':tier===4?'确认进化 · 1 点':'学习分支 · 1 点';
    const state=skills[selected].trigger||(selected<4?(pair.includes(selected)?'出战中':'未出战'):selected===5?'闪避触发':'连击触发');
    return `<section class="skill-tree"${pick||refund?' inert':''}>
      <header><strong><small>DAYLESS</small>技能</strong><span>${roleName}</span>
        <div class="tree-score">技能点 <b>${points}</b></div>
        <button class="tree-setup" data-tree-action="refund" ${spent?'':'disabled'}>重置技能</button>
        ${training?'<span>全技能试用</span>':`<button class="tree-setup" data-tree-action="equip" ${locked?'disabled':''}>出战　${pair.length} / 2</button>`}
        <button data-close-inventory-subpanel aria-label="关闭技能">×</button>
      </header>
      <nav>${ribbon}</nav>
      <div class="tree-bar"><strong>${name}</strong><b>Lv.${level}</b><small>${locked?'本局主动技能由卡片决定':type(selected)+'　·　'+state}</small></div>
      <div class="tree-field"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${paths}</svg>${lanes}</div>
      <footer>${rune(branch.icon)}
        <div aria-live="polite"><strong>${branch.name}</strong><small>${hint}</small><p>${branch.description}</p></div>
        <button class="tree-apply" data-tree-action="go" ${known||tier>level||!points?'disabled':''}>${cost}</button>
      </footer>
    </section>${refund?`<div class="tree-pick" role="dialog" aria-label="重置技能点">
      <section><strong>重置技能点</strong>
        <button class="tree-setup" data-tree-action="reset" data-value="one" ${currentSpent?'':'disabled'}>重置「${name}」 · 返还 ${currentSpent} 点</button>
        <button class="tree-setup" data-tree-action="reset" data-value="all">重置全部技能 · 返还 ${spent} 点</button>
        <button class="tree-setup" data-tree-action="cancel">取消</button>
      </section></div>`:''}${pick?`<div class="tree-pick" role="dialog" aria-label="选择出战技能">
      <section><strong>选择出战技能</strong>
        <div>${order.map(i=>`<div>${art(i,'slot')}<span>${skills[i].name}</span></div>`).join('')}</div>
        <footer><button class="tree-setup" data-tree-action="cancel">取消</button>
          <button class="tree-apply" data-tree-action="confirm" ${pick.length!==2?'disabled':''}>确认　${pick.length} / 2</button></footer>
      </section></div>`:''}`;
  }
  return {render};
})();
