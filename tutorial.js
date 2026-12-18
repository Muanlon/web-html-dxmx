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
      if (panel === 'campTravel') {
        const toggle = $('[data-atlas-toggle][aria-pressed="false"]');
        if (toggle && once('merge')) return [toggle, '开启无限模式，合并本章地图', 'merge'];
        const travel = $('.atlas-destination [data-endless]');
        if (travel && once('portal')) return [travel, '点整张地图或传送按钮，开始无限挂机', 'portal'];
      }
      if (panel === 'journey') {
        const guide = $('.infinity-chain ol') && $('.infinity-chain [data-infinity-guide]');
        if (guide) {
          if (once('line')) return [guide, '完成三步任务，解锁本章无限图', 'line'];
          return;
        }
        if (action) {
          const button = $(`[data-quest-${ready?'claim':'accept'}="${main}"]`);
          if (button) return [button, ready ? '领取奖励，解锁下一步' : first ? '接取主线，击败 5 只小怪' : '接取下一段主线'];
          const story = $(`[data-stage="${main}"]`) || $(`[data-mission="${main}"]`);
          if (story) return [story, '查看当前主线'];
        }
        if (main && !state.trackedTasks.main && $('[data-track="main"]')) return [$('[data-track="main"]'), '追踪后，主线进度显示在左侧'];
        const follow = status === 'active' && $(`[data-follow="${main}"]`);
        if (follow && first) return [follow, '前往荧露入口，自动击败小怪'];
        if (follow && main === 'armament') return [follow, '自动击怪，拾取一件装备'];
        if (follow && main === 'elite') return [follow, '前往精英所在地图，追击目标'];
        if (follow && main === 'boss') return [follow, '逐图探索，抵达章末后挑战母巢'];
        if (status === 'active' && main === 'boss' && $('[data-boss-challenge]')) return [$('[data-boss-challenge]'), '挑战母巢，解锁下一章'];
        if (camp && !first && $('.j-missions') && once('camp')) return [$('[data-journal="camp"]'), '在营地页建设前哨，解锁常驻增益', 'camp'];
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
    const line = !state.tasksCollapsed && $('#trackedTasks [data-step]:not([data-step="story"])');
    if (line) {
      const step = line.dataset.step, key = line.dataset.task + step;
      if (once(key)) {
        const hints = {accept:'点击接取本章无限任务，自动前往目标', enter:'无限图已解锁，点这里查看整章地图', live:'击败普通怪，每30只出精英，每100只出首领'};
        return [line, hints[step] || '点击任务自动前往，按进度切换目标', key];
      }
      if (state.run?.endless || !action) return;
    }
    if (action) {
      if (state.tasksCollapsed && state.trackedTasks.main) return [$('#taskToggle'), '展开当前任务'];
      const task = $(`[data-task="${main}"]`);
      if (task) return [task, ready ? '任务完成！点这里直接领奖' : first ? '点主线接取，自动前往荧露入口' : '点这里接取并前往任务地点'];
      return $('.mobile-utility.expanded') ? [$('#journeyBtn'), '打开任务，查看主线'] : [$('#menuToggle'), '展开菜单，找到任务'];
    }
    if (state.jobPermit && !state.jobs[state.weapon] && once('job')) return [$('.player-avatar-frame'), '点击头像，进入职业成长完成转职', 'job'];
    if (camp) {
      const task = status === 'active' && $(`[data-task="${main}"]`);
      if (task && !state.tasksCollapsed && once('return')) return [task, '点主线，直接前往任务地点', 'return'];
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
      return [$('[data-action="attack"]'), `长按${control('attack','攻击')}，就绪技能自动释放`];
    }
    if (once('skills') && state.run?.slots.length) return [$('#buffHud [data-skill]'), '技能冷却结束，攻击时自动释放', 'skills'];
    if (!state.auto && !player.dashCd && once('dodge')) return [$('[data-action="dash"]'), `敌人蓄力时，按${control('dodge','闪避')}躲开攻击`, 'dodge'];
    if (main === 'armament' && !state.fieldLoot && once('drop')) return [$(state.auto?'#autoBtn':'[data-action="attack"]'), '空位自动穿戴，评分更高时点提示替换', 'drop'];
    if (state.fieldLoot && once('gear')) return [$('[data-panel="inventory"]'), '打开背包，查看穿戴和装备评分', 'gear'];
    if ($('#eliteHud:not(.hidden)') && once('elite')) return [$('#elitePoiseBar').parentElement, '打空硬直条，精英僵直时伤害更高', 'elite'];
    if (main === 'boss' && !state.tasksCollapsed && $('[data-task="boss"]') && once('regions')) return [$('[data-task="boss"]'), '点主线自动寻路，完成探索后再点前往下一关', 'regions'];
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
    const tracker = target.closest('#trackedTasks')?.getBoundingClientRect();
    if (tracker && (box.top < tracker.top - 1 || box.bottom > tracker.bottom + 1)) return clear();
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
    const below = box.top-frame.top < tip.offsetHeight+18 || (!target.closest('.infinity-chain') && box.top < frame.top+frame.height*.38);
    tip.classList.toggle('below', below);
    tip.style.left = left+'px';
    const edge = tracker || box;
    tip.style.top = ((below ? edge.bottom+10 : edge.top-tip.offsetHeight-10)-frame.top-wrap.clientTop)+'px';
    tip.style.setProperty('--pin', (x-left)+'px');
  }
  window.DaylessTutorial = {update};
})();
