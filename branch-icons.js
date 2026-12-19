// Skill silhouette plus its branch mechanic. Shared by the tree and draft cards.
window.DaylessBranchIcons=(()=>{
  const cache=new Map();
  const roots={
    sword:[
      '<path d="M12 47 42 13 49 9 46 20 22 46 17 41M12 38l15 14"/>',
      '<path d="M10 47Q46 39 50 12L42 18Q33 36 10 39M9 31Q32 26 39 12"/>',
      '<path d="M15 25A19 19 0 1 1 15 44M10 17l3 14 14-2M19 43l25-25 4 9-20 23Z"/>',
      '<path d="m23 48 22-31 7-5-1 12-22 29M8 24h18M5 33h15M9 42h10"/>'
    ],
    staff:[
      '<path d="M19 18Q33 5 45 20 53 37 39 47 22 52 16 38 11 28 19 18ZM26 19q13-5 17 9M8 16l5 4M48 48l6 4"/>',
      '<path d="M10 48Q26 51 25 33 16 21 26 13 23 28 36 31 48 30 48 15 58 37 40 45M22 47q14-8 9-21M7 52h48"/>',
      '<path d="M10 15Q31 4 51 15 51 24 13 24 13 34 45 32 44 40 21 39 21 47 36 47L31 55M12 16q20 7 37 0M14 25q16 7 29 0M20 34q10 4 20 0"/>',
      '<path d="m14 43 7-14 15-7 11 9-5 16-16 7ZM29 25 45 8M37 27 54 15M17 28 31 8M25 35l10-4 5 8-10 7Z"/>'
    ]
  };
  const signs={
    power:'<path d="m20 5-8 13h8l-4 14 17-19h-10l5-8Z"/>',
    range:'<path d="M5 20V6h14M6 6l14 14M35 20V6H21M35 6 21 20"/>',
    mana:'<path d="M20 3Q5 18 12 26q8 9 16 0 7-8-8-23ZM16 19q-3 5 2 7"/>',
    break:'<path d="m7 6 13-4 13 4-2 16-11 9L9 22ZM23 3l-8 12 9 2-8 13"/>',
    lightning:'<path d="M23 3 9 18H19L14 34 34 13H23L29 3ZM5 7l4 3m23 16 4 3"/>',
    stun:'<path d="m20 2 3 8 10-4-5 10 8 5-11 2-4 10-4-10-12-1 9-7-3-10 8 6Z"/>',
    slow:'<path d="M20 2v31M7 9l26 17M7 26 33 9M15 5l5 5 5-5M15 29l5-5 5 5M6 17l7-2-1-7M34 17l-7-2 1-7"/>',
    echo:'<path d="M7 12a12 12 0 1 1 1 15M3 6l2 11 11-2M13 12l11 13M24 12 13 25"/>',
    heal:'<path d="M20 31Q0 19 6 9q8-8 14 2 7-10 14-2 6 10-14 22ZM17 13v12m-6-6h12"/>',
    shield:'<path d="m6 7 14-5 14 5-2 14-12 12-12-12ZM20 9v16m-6-10h12"/>',
    crit:'<circle cx="20" cy="17" r="12"/><path d="M20 1v9M20 24v10M3 17h11m12 0h11M18 17l15-15"/>',
    pull:'<path d="M2 5 14 17 3 17m11 0V6M38 5 26 17h11m-11 0V6M7 32l11-10m-2 11 2-11-11 1M34 32 23 22l1 11m-1-11 11 1"/>',
    knock:'<path d="M5 10h18l-5-6m5 6-5 6M5 25h18l-5-6m5 6-5 6M31 3q-7 15 0 28"/>',
    speed:'<path d="M5 5 19 17 5 30M19 5l14 12-14 13"/>',
    draw:'<path d="M8 3Q46 17 8 32L15 17ZM4 17H34M27 10L34 17L27 24"/>',
    feather:'<path d="M5 32L27 10M10 25Q4 5 34 3L32 15L22 17H29Q22 27 10 25Z"/>',
    bind:'<path d="M18 11Q29 0 34 6T24 22M22 24Q11 35 6 29T16 13M12 24L28 10"/>',
    hunt:'<path d="M9 6L4 4L10 15L20 19L30 15L36 4M15 21L20 30L25 21M11 15L15 6M29 15L25 6"/>',
    shock:'<path d="M4 28Q20 13 36 28M7 18Q20 5 33 18M4 9Q20 -3 36 9"/>',
    serrated:'<path d="M6 30L11 16L14 19L16 9L20 12L34 3L26 19L29 21L19 23L22 26Z"/>',
    split:'<path d="M20 32V6M20 23L5 9H14M5 9V18M20 23L35 9H26M35 9V18"/>',
    branch:'<path d="M20 32V22L9 15V3M9 14L2 8M20 22L31 15V3M31 14L38 8"/>',
    spread:'<path d="M4 17H36M13 7L4 17L13 27M27 7L36 17L27 27"/>',
    multi:'<path d="M7 5V23L3 17M20 2V31L15 25M32 7V25L27 19"/>',
    storm:'<path d="M8 8C18 -3 40 8 25 14C10 20 2 9 7 9M6 17Q15 26 34 17M12 25Q20 32 27 25"/>',
    ink:'<path d="M20 2Q0 31 20 31T20 2ZM14 21Q24 23 26 16"/>',
    clock:'<path d="M19 4A13 13 0 1 1 18 4ZM19 10V17L26 21"/>',
    dagger:'<path d="M6 30L15 21L24 8L34 3L30 14L16 24M8 17L20 29"/>',
    duo:'<path d="M5 4L34 31M35 4L6 31M3 12L11 4M28 4L36 12"/>',
    follow:'<path d="M3 28L7 16Q0 5 12 4Q24 5 17 16L22 28ZM23 5Q36 1 31 16L36 28H29"/>',
    heart:'<path d="M20 31Q1 20 6 9Q13 0 20 11Q27 0 34 9Q39 20 20 31ZM22 10L16 18L23 20L18 28"/>',
    wind:'<path d="M3 12H19C33 12 20 -4 16 6M6 19H30C40 19 33 6 29 11M10 26H24L20 32"/>',
    flame:'<path d="M15 3Q17 17 5 17Q4 31 20 31Q37 30 32 9L25 18Q26 7 15 3Z"/>',
    mark:'<path d="M7 4q13-4 26 0v25q-13-4-26 0ZM13 9l12 13M25 9 13 22M13 31h15"/>',
    evolve:'<path d="m20 1 4 10 11-4-5 11 8 7-12-1-6 11-5-11-12 1 8-8L6 6l11 5Z"/>'
  };
  const fireball=`<path stroke="#512b23" stroke-width="3" stroke-linejoin="round" fill="#b94429" d="M3 5Q18 21 34 19L24 6Q38 17 48 20Q64 27 60 46C54 67 24 65 20 47L6 28L21 34Q9 24 3 5Z"/>
    <path fill="#ee7835" d="M9 13Q20 26 41 24L34 17Q60 26 58 44Q54 60 38 58Q26 56 18 37L29 41Q15 30 9 13Z"/>
    <path fill="#ffcf63" d="M14 19Q24 29 42 28A14 14 0 1 1 28 42Q28 33 14 19ZM5 28L15 31L10 24ZM41 7L48 15L42 13Z"/>
    <circle cx="42" cy="42" r="11" fill="#c5512c"/>
    <path fill="#fff1af" d="M29 38Q35 24 51 32L43 34L37 41L36 36ZM31 44L39 42L45 38L41 45L51 49Q47 55 36 52L41 48Z"/>`;
  const fireSeal=`<circle cx="32" cy="32" r="26" fill="#913526" stroke="#4c2b22" stroke-width="3"/>
    <circle cx="32" cy="32" r="23" fill="none" stroke="#ffbe60" stroke-width="3"/>
    <path fill="#fa8639" d="M23 48Q11 40 20 25L24 33Q36 22 30 5Q44 17 40 29L48 21Q54 52 31 52Z"/>
    <path fill="#ffed9c" d="M36 23Q38 35 29 40L27 35Q19 47 31 50Q47 48 36 23ZM3 11L17 15L12 21ZM47 15L61 8L53 21ZM3 54L11 43L17 50ZM48 49L53 43L61 56Z"/>`;
  const chain=`<path stroke="#527cc1" stroke-width="8" fill="none" stroke-linejoin="round" d="M7 34L15 33L20 45L33 44L41 32L49 35L56 24"/>
    <path stroke="#def4ff" stroke-width="3" fill="none" d="M7 34L15 33L20 45L33 44L41 32L49 35L56 24"/>
    <path fill="#d5f8ff" d="M7 24L10 31L16 33L10 36L7 43L5 36L0 33L5 31ZM56 15L58 21L64 24L58 27L56 33L53 26L48 24L53 21ZM29 30L35 40L47 44L34 48L30 60L26 49L13 46L25 41Z"/>`;
  const bolt=`<path stroke="#303a51" stroke-width="2.5" stroke-linejoin="round" fill="#75baff" d="M29 3L14 30L26 28L21 39L31 36L28 49L46 22L35 23L46 5Z"/>
    <path fill="#f1ffff" d="M32 6L19 27L31 24L26 35L35 31L29 47L42 25L31 27L41 6Z"/>`;
  const halo=`<g stroke-linejoin="round" stroke="#623d27" stroke-width="2.5">
      <ellipse cx="32" cy="45" rx="29" ry="14" fill="#ab5e2c"/>
      <path fill="#e6a443" d="M26 43L21 19L27 22L21 3L40 3L36 21L43 16L38 44Z"/>
    </g>
    <ellipse cx="32" cy="45" rx="27" ry="12" fill="none" stroke="#ffd370" stroke-width="3"/>
    <path fill="#fff4b5" d="M27 3L31 28L25 24L30 41L17 45L29 47L32 56L36 47L49 45L36 41L40 22L33 29L36 3ZM4 18L12 33L15 28L14 40L22 44L14 46L11 52L9 46L3 43L10 41ZM53 13L48 30L53 27L51 40L44 42L51 45L53 52L55 45L62 42L55 40L59 21L54 24Z"/>`;
  const orrery=`<circle cx="32" cy="29" r="23" fill="#403b61" stroke="#996537" stroke-width="3"/>
    <path d="M6 23L17 13L32 26L42 14L56 18M32 3V59" fill="none" stroke="#a8e3ef" stroke-width="2.5"/>
    <g fill="none" stroke="#f1bb60" stroke-width="3.5"><ellipse cx="32" cy="29" rx="29" ry="12" transform="rotate(-23 32 29)"/><ellipse cx="32" cy="50" rx="14" ry="6"/></g>
    <path fill="#fff1b4" d="M32 4Q35 23 49 26Q35 29 32 46Q29 30 15 26Q29 22 32 4Z"/>
    <circle cx="17" cy="13" r="4" fill="#c8f4ff"/><circle cx="55" cy="28" r="4" fill="#ffb25a"/><circle cx="11" cy="43" r="4" fill="#ffe6a0"/>`;
  const mageArt={
    0:[fireball,
      `<g transform="translate(20 0) scale(.7)">${fireball}</g><g transform="translate(0 20) scale(.7)">${fireball}</g>`,
      `<g transform="translate(29 0) scale(.54)">${fireball}</g><g transform="translate(14 14) scale(.54)">${fireball}</g><g transform="translate(0 29) scale(.54)">${fireball}</g>`,fireSeal],
    1:[chain+bolt,
      `${chain}${bolt}<path fill="#b6f5ff" d="M4 6L17 16L10 17L14 27ZM50 40L62 48L54 48L60 59L44 45L51 45Z"/>`,
      `${chain}<g transform="translate(20 1) scale(.8)">${bolt}</g><g transform="translate(-6 6) scale(.9)">${bolt}</g>`],
    2:[halo],
    6:[orrery]
  };
  const gold='#ffda88',mana='#90d6ff',frost='#c7efff',heal='#b9eb99',breakArmor='#ffa579',echo='#f4c1ff';
  // In tree order for each spell, with both evolutions last.
  const mageMarks={
    0:['power','split','mana','flame','break','stun','speed','shock','heal','duo','bind'],
    1:['stun','branch','mana','lightning','break','bind','clock','echo','shield','duo','mark'],
    2:['power','spread','mana','range','break','pull','speed','echo','shield','shock','stun'],
    6:['power','stun','clock','shock','break','shield','wind','hunt','echo','crit','mana']
  };
  function mageRune(id,tier,option){
    if(tier===-1)return `<g transform="translate(3 3) scale(.9)">${mageArt[id][option]??mageArt[id][0]}</g>`;
    const stage=id===0?Math.min(3,tier+1):id===1&&tier===1&&option===0?2:0;
    const key=mageMarks[id][tier*3+option],sign=signs[key];
    const accent={mana,heal,shield:heal,break:breakArmor,echo,lightning:frost,bind:frost,stun:echo,flame:breakArmor}[key]||gold;
    // Keep the lower right free for the learned checkmark.
    return `<g transform="translate(12 3) scale(.75)">${mageArt[id][stage]}</g>
      <g transform="translate(4 26) scale(.91)" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g stroke="#31261f" stroke-width="9">${sign}</g><g stroke="${accent}" stroke-width="4">${sign}</g>
      </g>`;
  }
  const arrow=(x,y,angle,size,light,dark)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
    <path stroke="#3e2b21" stroke-width="3.5" stroke-linejoin="round" fill="${dark}" d="M0 0Q-11 -2 -23 -11L-17 -3H-42L-49 -8H-60L-55 0L-60 8H-48L-42 3H-17L-23 11Z"/>
    <path fill="${light}" d="M0 0Q-11 -2 -23 -11L-17 -3H-42L-49 -8H-60L-55 0Z"/>
    <path fill="#fff5c4" d="M-2 0L-20 -5L-15 0L-53 1L-49 3L-16 2Z"/>
  </g>`;
  const hood=`<path fill="#645085" stroke="#322436" stroke-width="3" stroke-linejoin="round" d="M2 51L10 38Q-1 11 21 3Q39 4 45 29L39 38L48 51L24 57L14 50Z"/>
    <path fill="#c1a7ee" d="M3 50L12 37Q0 13 21 4Q38 7 44 28Q24 8 15 29L18 37L28 44L36 38L28 49L13 43Z"/>
    <path fill="#30283d" d="M14 30Q25 11 43 28L35 38L27 42L18 37Z"/>
    <path fill="#f6edff" d="M17 29Q24 33 29 32Q22 40 17 29M40 28L33 32Q38 36 40 28M7 25Q9 9 21 6L16 14L18 13Z"/>`;
  const bowArt=[
    arrow(33,4,-45,.67,'#ffd896','#d37547')+arrow(60,31,-45,.67,'#ffd896','#d37547')+arrow(56,8,-45,1.14,'#ffe797','#ef9031'),
    `<path fill="#dc854b" stroke="#44271b" stroke-width="2" d="M26 35L10 42L4 53L10 53L9 61L20 55L29 39Z"/>`+
    arrow(24,3,-90,.65,'#9fe3bc','#46a78f')+arrow(61,40,0,.65,'#9fe3bc','#46a78f')+arrow(57,7,-45,.8,'#ffedb2','#e88647')+
    `<path fill="#fff8cc" d="M24 25Q27 38 40 39Q27 42 24 54Q22 41 9 39Q22 36 24 25"/>`,
    `<path fill="#9fe7da" d="M2 49Q16 53 24 53L28 60Q10 59 2 49M39 53Q51 53 62 49Q54 59 35 60Z"/>`+
    arrow(12,43,90,.68,'#b0dfec','#619fc0')+arrow(52,46,90,.66,'#b0dfec','#619fc0')+arrow(32,61,90,.96,'#f2ffdc','#79cbbe'),
    `<g opacity=".79" transform="translate(24 0) scale(.8)">${hood}</g><g transform="translate(1 5)">${hood}</g>`,
    `<circle cx="29" cy="35" r="24" fill="#923f30" stroke="#efbf79" stroke-width="5"/>
      <circle cx="29" cy="35" r="14" fill="#6e3729" stroke="#ffdf98" stroke-width="5"/>
      <circle cx="29" cy="35" r="6" fill="#fff4d4"/>`+arrow(29,35,135,.75,'#abefd3','#419b89'),
    `<path fill="#459583" stroke="#3d2923" stroke-width="3" stroke-linejoin="round" d="M2 20Q31 19 60 5Q57 16 43 24L56 21Q49 35 35 38L45 38Q34 52 18 51L4 60L13 48L22 42L5 41L25 34L1 31L27 26Z"/>
      <path fill="#a6ebc7" d="M3 20Q31 20 59 6Q55 13 25 26ZM16 32L53 23Q49 30 29 34ZM19 46Q28 40 42 39L28 46Z"/>
      <path fill="#fff2c1" d="M3 59Q17 40 50 20Q30 42 3 59M5 20Q35 18 60 5Q42 17 19 22Z"/>`,
    `<path fill="#e38838" stroke="#4c291f" stroke-width="3" stroke-linejoin="round" d="M32 62L14 33L25 38L24 27Q12 22 6 4L27 14L32 2L37 14L58 4Q53 22 40 27L39 38L50 33Z"/>
      <path fill="#ffd374" d="M32 60L16 35L27 40L26 24Q14 21 7 5L28 16L32 3ZM40 16L57 6L43 19Z"/>
      <path fill="#fff9d4" d="M32 8L37 21L32 52L27 21ZM2 36L18 45L24 57L10 53L16 51ZM62 36L47 45L40 57L54 53L48 51Z"/>
      <path fill="#53c1ac" d="M32 15L35 21L32 35L29 21Z"/>`
  ];
  // Lv.2–4 in groups of three, followed by the two evolution choices.
  const bowMarks=[
    ['power','feather','mana','draw','break','bind','speed','crit','hunt','stun','shock'],
    ['serrated','feather','mana','spread','break','slow','split','speed','crit','branch','stun'],
    ['multi','spread','mana','shock','break','bind','speed','hunt','crit','storm','draw'],
    ['ink','clock','mana','draw','dagger','bind','speed','duo','heal','follow','heart'],
    ['power','clock','speed','heal','crit','shield','stun','mana','echo','flame','evolve'],
    ['draw','speed','mana','feather','bind','shield','wind','crit','echo','clock','evolve'],
    ['power','stun','clock','shock','break','shield','wind','crit','echo','lightning','slow']
  ];
  function bowRune(id,tier,option){
    if(tier===-1)return bowArt[id];
    const key=bowMarks[id][tier*3+option],sign=signs[key];
    const accent={mana,lightning:'#ffed92',slow:frost,heal,break:breakArmor,bind:echo,ink:echo,heart:breakArmor,shield:heal,wind:heal}[key]||gold;
    const art=id===6&&tier===3?bowArt[id].replace('#e38838',option?'#3789bf':'#7750e9').replace('#ffd374',option?'#91f0ff':'#c5a8ff'):bowArt[id];
    return `<g transform="translate(12 0) scale(.8)">${art}</g>
      <g transform="translate(1 26)" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g stroke="#31261f" stroke-width="9">${sign}</g><g stroke="${accent}" stroke-width="4">${sign}</g>
      </g>`;
  }
  function icon(weapon,id,tier,option,description,name){
    const key=[weapon,id,tier,option,name].join('/');if(cache.has(key))return cache.get(key);
    const content=weapon==='bow'?bowRune(id,tier,option):weapon==='staff'&&mageArt[id]?mageRune(id,tier,option):branchRune(weapon,id,tier,option,description);
    const url='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${content}</svg>`);
    cache.set(key,url);return url;
  }
  function branchRune(weapon,id,tier,option,description){
    const desc=description;
    const kind=/追加|回响|双影/.test(desc)?'echo':/牵引|拉向/.test(desc)?'pull':/护盾|吸收|减伤|受到伤害降低/.test(desc)?'shield':/回复.*生命|恢复.*生命|吸血/.test(desc)?'heal':/眩晕|震晕|冻结/.test(desc)?'stun':/削韧|硬直|削减/.test(desc)?'break':/魔力|消耗|回蓝/.test(desc)?'mana':/减速|凝霜/.test(desc)?'slow':/范围|穿透|攻击.*个目标/.test(desc)?'range':/暴击|半血|首领/.test(desc)?'crit':/击退|震退/.test(desc)?'knock':/冷却|移速|无敌/.test(desc)?'speed':/标记|剑痕|风印|持续|持续时间/.test(desc)?'mark':tier===3?'evolve':'power';
    const color={sword:'#edce89',staff:'#a5d9c2'}[weapon],accent={mana:'#8ac3da',heal:'#a6d28c',shield:'#c7b482',stun:'#c0a4d2',slow:'#abced8'}[kind]||'#f1d8a4';
    const root=id<4?roots[weapon][id]:id===4?'<path d="M30 6Q14 25 23 31q-4-15 11-18-2 12 10 20 9 15-10 22-24 2-24-16 1-12 11-18-6 17 8 18"/>':id===5?roots[weapon][3]:roots[weapon][0]+roots[weapon][2];
    return `<g fill="none" stroke="#30251c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${root}</g><g fill="${color}70" stroke="${color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${root}</g><g transform="translate(${option===1?27:29} ${tier===2?28:27}) scale(.86)"><path fill="#30261e" stroke="#9e8055" stroke-width="1" d="M1 0Q19-5 38 0L38 30Q20 38 1 30Z"/><g fill="${accent}30" stroke="${accent}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${signs[kind]}</g></g>`;
  }
  return {icon};
})();
