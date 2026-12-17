(() => {
  let tip, focus, current, until;
  const panelTips = [
    ['build', '[data-build]', '按需建设前哨，材料足够时可修建'],
    ['forge', '[data-enhance-slot]', '用暗铁强化已穿戴的装备'],
    ['storage', '[data-storage-stack]:enabled', '点物品存取，所有角色共用仓库'],
    ['hotbar', '[data-bind-quick]:enabled', '绑定到快捷栏，战斗中点按使用'],
    ['feat', '[data-feat]:enabled', '成就已达成，点这里领取奖励'],
    ['upgrade', '[data-job-upgrade]:enabled', '强化转职技能，提升百连奖励'],
    ['path', '[data-route]', '选择成长路线，随时可以切换']
  ];

  // Main objectives follow actual quest state. Short combat tips appear once per save.
  function nextHint({gameDoc, state, player, currentMainQuest, handheld, keyName}) {
    const $ = selector => gameDoc.querySelector(selector);
    const main = currentMainQuest(), status = state.quests[main]?.status;
    const ready = status === 'ready', action = ready || status === 'available';
    const camp = state.zone === 'camp', first = main === 'scouting';
    const panel = $('#panel[open]')?.dataset.id;
    const once = id => !state.tutorial[id] || (id === current && performance.now() < until);
    const control = (id, label) => handheld ? label : keyName(state.keyBindings[id]);
    if ($('.adjusting-controls, #debugEditor:not(.hidden), #chatWindow:not(.compact)')) return;
    if (panel) {
      const content = $('[data-inventory-subpanel-overlay]:not([hidden])') || $('#panel');
      if (state.jobPermit && !state.jobs[state.weapon]) {
        if (content.querySelector('[data-job-change]:enabled')) return [$('[data-job-change]'), '完成转职，解锁百连绝技'];
        if (content.querySelector('[data-inventory-subpanel="growth"]')) return [$('[data-inventory-subpanel="growth"]'), '进入职业成长，完成转职'];
      }
      for (const [id, selector, text] of panelTips) {
        const target = once(id) && content.querySelector(selector);
        if (target) return [target, text, id];
      }
      if (panel === 'journey') {
        if (action) {
          const button = $(`[data-main="${main}"],[data-quest-${ready?'claim':'accept'}="${main}"]`);
          if (button) return [button, ready ? '领取奖励，解锁下一步' : first ? '接取主线，击败 5 只小怪' : '接取下一段主线'];
          if ($(`[data-stage="${main}"]`)) return [$(`[data-stage="${main}"]`), '查看当前主线'];
        }
        if (main && !state.trackedTasks.main && $('[data-track="main"]')) return [$('[data-track="main"]'), '追踪后，主线进度显示在左侧'];
        if (camp && first && status === 'active') {
          const depart = $('.j-actions [data-field-map]');
          return depart ? [depart, '出征，前往荧孢林径'] : [$('[data-journal="route"]'), '回到旅程，准备出征'];
        }
        if (status === 'active' && main === 'boss' && $('[data-boss-challenge]')) return [$('[data-boss-challenge]'), '挑战母巢，解锁下一章'];
        if (camp && !first && $('.j-lead') && once('camp')) return [$('[data-journal="camp"]'), '在营地页建设前哨，解锁常驻增益', 'camp'];
        if ($('[data-plan="skill"]') && once('plan')) return [$('[data-plan="skill"]'), '选两招，普通出征时自动携带', 'plan'];
        if ($('[data-endless]:enabled') && !state.run?.endless && once('endless')) return [$('[data-endless]'), '开启无限挂机，击杀掉落战技卡', 'endless'];
        if (!camp && $('.j-current .active') && !action) {
          if (first) return [$('#closePanel'), '回到战场，击败 5 只小怪'];
          if (main === 'armament') return [$('#closePanel'), '回到战场，击杀并拾取一件装备'];
          if (main === 'boss') return [$('[data-journal="route"]'), '去旅程查看首领挑战入口'];
        }
        if (!first && once('goals')) return [$('[data-goal][aria-pressed="true"]'), '点图标查看目标，六项全亮可开启无限', 'goals'];
      }
      if (panel === 'campTravel' && camp && first && !action) {
        if ($('[data-field-map]')) return [$('[data-field-map]'), '普通出征，进入战斗'];
        return [$('[data-piece="c1s1m1"]') || $('[data-atlas-chapter="0"]'), '选择已点亮的荧露入口'];
      }
      if (panel === 'inventory' && state.talentPoints && !$('.inventory-name-mask:not([hidden])')) {
        if ($('[data-inventory-subpanel-overlay]:not([hidden])')) {
          if (once('talent')) return [$('[data-talent]:enabled'), '投入天赋点，强化当前职业', 'talent'];
        } else if (once('talentTab')) return [$('[data-inventory-subpanel="talents"]'), '打开天赋，分配升级获得的点数', 'talentTab'];
      }
      return;
    }
    if (action) {
      if (state.tasksCollapsed && state.trackedTasks.main) return [$('#taskToggle'), '展开当前任务'];
      const task = $(`[data-task="${main}"]`);
      if (task) return [task, ready ? '任务完成！点这里直接领奖' : first ? '点开主线，查看第一项任务' : '点这里跟进下一段主线'];
      return $('.mobile-utility.expanded') ? [$('#journeyBtn'), '打开行记，查看主线'] : [$('#menuToggle'), '展开菜单，找到行记'];
    }
    if (state.jobPermit && !state.jobs[state.weapon] && once('job')) return [$('.player-avatar-frame'), '点击头像，进入职业成长完成转职', 'job'];
    if (camp) {
      if (first) return [$('#openAtlas'), '点小地图，选择出征地点'];
      if (status === 'active' && once('return')) return [$('#openAtlas'), '点小地图，再次出征推进主线', 'return'];
      return;
    }
    if (state.zone === 'boss' && once('boss')) return [$('#bossHud:not(.hidden)'), '击破硬直条，趁首领僵直集中攻击', 'boss'];
    if (state.zone !== 'forest') return;
    if (first && !state.auto && !state.quests.scouting.kills) {
      if (once('move')) {
        const keys = ['up','left','down','right'].map(k=>keyName(state.keyBindings[k])).join(' ');
        return handheld ? [$('#mobileMoveStick'), '拖动摇杆，靠近敌人', 'move'] : [$('#openAtlas'), `按 ${keys} 移动，靠近敌人`, 'move'];
      }
      return [$('[data-action="attack"]'), `长按${control('attack','攻击')}，就绪战技自动释放`];
    }
    if (once('skills') && state.run?.slots.length) return [$('#buffHud [data-skill]'), '战技冷却结束，攻击时自动释放', 'skills'];
    if (!state.auto && !player.dashCd && once('dodge')) return [$('[data-action="dash"]'), `敌人蓄力时，按${control('dodge','闪避')}躲开攻击`, 'dodge'];
    if (main === 'armament' && !state.fieldLoot && once('drop')) return [$(state.auto?'#autoBtn':'[data-action="attack"]'), '点掉落提示穿戴装备，超时收入背包', 'drop'];
    if (state.fieldLoot && once('gear')) return [$('[data-panel="inventory"]'), '打开背包，查看穿戴和装备评分', 'gear'];
    if ($('#eliteHud:not(.hidden)') && once('elite')) return [$('#elitePoiseBar').parentElement, '打空硬直条，精英僵直时伤害更高', 'elite'];
    if (main === 'boss' && once('regions')) return [$('#openAtlas'), '逐图推进到章末，再去行记挑战母巢', 'regions'];
    if (main === 'jobTrial' && once('trial')) return [$('.player-avatar-frame'), '达到 100 级后，领取主线转职资格', 'trial'];
    if (once('auto') && !state.auto) return [$('#autoBtn'), '点一次挂机清怪，再点自动推进', 'auto'];
  }

  function clear() {
    focus?.removeAttribute('data-guided');
    tip?.remove();
    current = focus = null;
  }

  function update(context) {
    const {gameDoc, state, save} = context;
    if (!state.tutorial || state.tutorial.skipped) return clear();
    const draft = gameDoc.querySelector('#draft[open]');
    if (draft) {
      if (!state.tutorial.card && !state.run.slots.length) {
        const label = gameDoc.createElement('span');
        label.textContent = state.auto ? '点卡选招，超时选推荐' : '点卡选招，后续可升级或替换';
        draft.querySelector('footer').prepend(label);
        state.tutorial.card = true;
        save(false);
      }
      return clear();
    }
    let [target, text, id] = nextHint(context) || [];
    let box = target?.getBoundingClientRect();
    if (!box?.width) return clear();
    const wrap = gameDoc.querySelector('.game-wrap'), frame = wrap.getBoundingClientRect();
    const body = !target.closest('.journal-tabs,.inventory-shortcuts') && target.closest('.inventory-subpanel-body,#panelBody')?.getBoundingClientRect();
    if (body && (box.bottom > body.bottom+1 || box.top < body.top-1)) {
      if (id !== 'talent' && id !== 'forge') return clear();
      target = target.closest('.inventory-subpanel-dialog')?.querySelector('[data-inventory-subpanel-title]') || gameDoc.querySelector('#panelTitle');
      text = (box.bottom > body.bottom ? '往下看，' : '往上看，') + text;
      box = target.getBoundingClientRect();
    }
    if (!tip) {
      tip = gameDoc.createElement('aside');
      tip.id = 'trailHint';
      tip.innerHTML = '<span role="status"></span><button type="button" aria-label="跳过后续引导">跳过引导</button>';
      tip.lastElementChild.onclick = () => { state.tutorial.skipped = true; clear(); save(false); };
    }
    if (focus !== target) {
      focus?.removeAttribute('data-guided');
      focus = target;
      focus.setAttribute('data-guided','');
    }
    if (id && !state.tutorial[id]) {
      state.tutorial[id] = true;
      until = performance.now() + 4500;
      save(false);
    }
    current = id;
    if (tip.firstElementChild.textContent !== text) tip.firstElementChild.textContent = text;
    if (!tip.isConnected) wrap.append(tip);
    const x = box.left + box.width/2 - frame.left - wrap.clientLeft;
    const left = Math.max(6, Math.min(x-tip.offsetWidth/2, wrap.clientWidth-tip.offsetWidth-6));
    const below = box.top-frame.top < tip.offsetHeight+18 || box.top < frame.top+frame.height*.38;
    tip.classList.toggle('below', below);
    tip.style.left = left+'px';
    tip.style.top = ((below ? box.bottom+10 : box.top-tip.offsetHeight-10)-frame.top-wrap.clientTop)+'px';
    tip.style.setProperty('--pin', (x-left)+'px');
  }
  window.DaylessTutorial = {update};
})();
