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
  const spore=`<path stroke-linejoin="round" stroke="#392d21" stroke-width="3" fill="#35816a" d="M4 59Q11 49 13 31Q16 11 44 10Q56 10 54 23Q50 43 30 46Q16 48 4 59Z"/>
     <path fill="#78c68a" d="M8 54Q18 38 16 30Q22 10 48 12Q25 20 23 35Q43 22 52 22Q41 40 26 41Z"/>
     <path fill="#d0f6a4" d="M7 56Q28 31 28 19L28 29L45 17Q37 32 30 33L39 34Q26 35 7 56M17 29Q21 14 39 13Q25 18 17 29"/>
     <path fill="#ffdf87" d="M44 2Q47 17 62 20Q48 23 44 39Q40 23 25 20Q41 16 44 2"/>
     <path fill="#fffdd5" d="M44 6Q46 18 59 20Q46 22 44 34Q42 22 30 20Q42 18 44 6"/>`;
  const seal=`<circle cx="32" cy="32" r="24" stroke="#392d21" stroke-width="4" fill="#326358"/>
     <circle cx="32" cy="32" r="23" stroke="#9fe7a5" stroke-width="4" fill="none"/>
     <path fill="#79c881" d="M7 7L32 21L57 7L43 32L57 57L32 43L7 57L21 32Z"/>
     <path fill="#ffe295" d="M32 1Q36 28 63 32Q36 36 32 63Q28 36 1 32Q28 28 32 1"/>
     <path fill="#fffdd5" d="M32 15L37 27L49 32L37 37L32 49L27 37L15 32L27 27Z"/>`;
  const mist=`<path stroke-linejoin="round" stroke="#392e25" stroke-width="3" fill="#497bab" d="M3 59Q13 48 14 32Q13 19 25 18C23 3 44 0 48 14C61 11 66 29 55 35C61 45 48 55 39 49Q29 47 21 54L26 47Q16 49 3 59Z"/>
     <path fill="#89cbe8" d="M6 56Q16 46 16 32Q17 19 28 21C23 8 43 1 46 17C59 12 65 34 47 33C60 39 49 52 37 45Q29 42 24 49Q28 41 34 40Q29 35 6 56"/>
     <path fill="#d6f7ff" d="M6 56C21 42 16 22 28 23Q22 29 22 36C37 18 49 34 38 36Q45 27 27 38ZM28 21C23 9 41 3 45 17Q33 7 28 21M41 24C53 6 65 32 49 30Q59 19 41 24M18 52Q34 35 49 42Q31 42 18 52"/>
     <path fill="#e3fbff" d="M11 13L13 19L18 21L13 23L11 29L9 23L4 21L9 19ZM46 51L50 56L46 62L42 56ZM56 3L59 7L56 11L53 7Z"/>`;
  const ice=`<path stroke-linejoin="round" stroke="#392e25" stroke-width="3" fill="#4778ad" d="M27 56L13 44L5 17L25 29L32 48L40 26L59 16L52 43L37 56Z"/>
     <path fill="#a5dcf5" d="M6 19L24 30L28 52ZM58 18L51 42L35 56Z"/>
     <path stroke-linejoin="round" stroke="#35414b" stroke-width="2.5" fill="#659ece" d="M32 3L45 26L37 56L27 58L19 26Z"/>
     <path fill="#c1edff" d="M32 4L34 23L27 56L20 26ZM34 23L44 26L32 4Z"/>
     <path fill="#f4ffff" d="M32 4L27 26L20 26ZM34 23L37 25L28 55ZM6 19L22 30L16 32ZM58 18L43 36L42 27Z"/>
     <path fill="#9fc9ef" d="M10 52L15 57L5 58ZM49 54L60 49L57 58Z"/>`;
  const snowflake='M16 4V28M5 10L27 22M5 22L27 10M11 6L16 11L21 6M11 26L16 21L21 26';
  const mageArt=[
    [spore,
      `<g transform="scale(.7)">${spore}</g><g transform="translate(18 20) scale(.7)">${spore}</g>`,
      `<g transform="scale(.56)">${spore}</g><g transform="translate(14 14) scale(.56)">${spore}</g><g transform="translate(28 28) scale(.56)">${spore}</g>`,seal],
    [mist,
      `${mist}<g transform="translate(18 2) scale(1.4)" stroke-linecap="round" fill="none"><path stroke="#335882" stroke-width="6" d="${snowflake}"/><path stroke="#e8fcff" stroke-width="3" d="${snowflake}"/></g>`,
      `${mist}<g transform="translate(20 1) scale(.71)">${ice}</g>`],
    [`<path stroke-linejoin="round" stroke="#382e26" stroke-width="3" fill="#287e92" d="M4 15Q14 17 22 27Q21 13 12 8Q28 6 33 22Q43 4 58 16Q48 14 45 24C66 25 66 46 45 53Q31 57 30 61Q9 57 10 38Q11 24 4 15Z"/>
     <path fill="#62d1c2" d="M5 16Q16 20 23 33Q25 17 14 9Q28 10 32 28Q42 7 57 16Q42 13 40 28C63 25 66 45 43 51Q22 56 14 45Q26 51 43 44C57 37 45 28 29 35L13 41Q15 25 5 16Z"/>
     <path fill="#dcfff0" d="M12 35C23 19 60 17 58 34C56 51 19 52 20 39C21 30 45 28 43 36Q41 41 32 39Q42 35 35 34C19 35 23 48 43 41C62 34 49 15 12 35M18 50Q39 54 55 44Q46 56 28 56Z"/>
     <path fill="#a7f1de" d="M37 15Q33 2 41 3Q49 5 37 15M10 30Q1 32 3 25Q6 21 10 30M55 24Q58 15 62 20Q64 25 55 24"/>`]
  ];
  // Rows follow the skill tree: three upgrades, then the two evolutions.
  const gold='#ffda88',mana='#90d6ff',frost='#c7efff',heal='#b9eb99',breakArmor='#ffa579',echo='#f4c1ff';
  const mageMarks=[
    [ // Spore bolts: focus/spread/mana, power/break/freeze, haste/echo/heal, twins/freeze
      [[gold,'M17 4L20 13L29 16L20 19L17 29L13 19L4 16L13 13Z'],[gold,'M4 16H28M11 8L4 16L11 24M21 8L28 16L21 24'],[mana,'M16 4Q-5 29 16 29Q37 29 16 4ZM11 19Q10 23 15 23']],
      [[gold,'M15 4L6 19H15L12 29L27 13H18L22 4Z'],[breakArmor,'M17 4L4 8L6 21L16 29L26 21L28 8ZM18 5L13 15L19 17L14 27'],[frost,snowflake]],
      [[gold,'M5 6L15 16L5 26M17 6L27 16L17 26'],[echo,'M5 13A12 12 0 1 1 7 24M4 5L5 14L14 13'],[heal,'M16 28C-7 13 7 -2 16 11C25 -2 39 13 16 28Z']],
      [[gold,'M11 12L14 18L20 21L14 23L11 29L9 23L3 21L9 18ZM23 3L25 8L29 10L25 12L23 17L21 12L17 10L21 8Z'],[frost,snowflake]]
    ],
    [ // Frost mist: freeze/area/mana, spikes/break/bind, haste/echo/ward, bloom/prison
      [[frost,snowflake],[gold,'M4 16H28M11 8L4 16L11 24M21 8L28 16L21 24'],[mana,'M16 4Q-5 29 16 29Q37 29 16 4ZM11 19Q10 23 15 23']],
      [[frost,'M4 12L12 18L16 4L20 18L28 12L23 26H9Z'],[breakArmor,'M5 6L9 23L16 28L24 23L28 6M17 4L12 13H20L15 21'],[frost,'M5 5H27M5 27H27M7 5Q7 13 16 16Q25 19 25 27M25 5Q25 13 16 16Q7 19 7 27']],
      [[gold,'M16 5A11 11 0 1 1 15 5ZM16 11V17L21 20'],[echo,'M4 21L10 8L16 21L10 28ZM16 21L23 4L29 21L23 28Z'],[heal,'M4 8L16 4L28 8L26 21L16 29L6 21ZM16 11V21M11 16H21']],
      [[gold,'M4 11Q14 12 16 27Q4 26 4 11ZM28 11Q18 12 16 27Q28 26 28 11ZM11 13L16 4L21 13'],[frost,'M6 27V10L10 5M26 27V10L22 5M16 4V28M4 13H28M4 23H28']]
    ],
    [ // Water vortex: power/area/mana, spread/break/pull, haste/echo/shield, twins/freeze
      [[gold,'M16 28Q3 22 5 9L16 5L27 9Q29 22 16 28ZM16 20V11M11 16L16 11L21 16'],[gold,'M4 18Q16 -2 28 18M5 27Q16 12 27 27'],[mana,'M16 4Q-6 28 16 28Q38 28 16 4ZM6 20Q10 15 16 19T26 18']],
      [[gold,'M5 16A11 6 0 1 0 27 16A11 6 0 1 0 5 16M6 6Q16 1 26 6M6 26Q16 31 26 26'],[breakArmor,'M4 8L12 4L9 14L16 17L10 27L4 23ZM21 5L28 9L27 24L18 28L23 16L17 13Z'],[frost,'M4 4L12 12H4M12 12V4M28 28L20 20H28M20 20V28M28 4L21 11M4 28L11 21']],
      [[gold,'M5 14A11 11 0 1 1 8 24M4 6L5 15L14 14'],[echo,'M4 13Q18 16 16 9Q14 3 9 7M6 20Q30 26 28 14Q26 8 21 12M10 27H20'],[frost,'M4 8L16 4L28 8Q29 23 16 29Q3 23 4 8ZM6 17Q11 11 16 16T26 15']],
      [[gold,'M5 25C0 4 22 0 21 11Q20 17 14 12M27 7C32 28 10 32 11 21Q12 15 18 20'],[frost,'M16 4Q-6 29 16 29Q38 29 16 4ZM16 13V23M11 15L21 21M11 21L21 15']]
    ]
  ];
  function mageRune(id,tier,option){
    if(tier===-1)return mageArt[id][option]??mageArt[id][0];
    const stage=id===0?Math.min(3,tier+1):id===1&&tier===1&&option===0?2:0;
    const [color,d]=mageMarks[id][tier][option];
    // Keep the lower right free for the learned checkmark.
    return `<g transform="translate(12 0) scale(.82)">${mageArt[id][stage]}</g>
      <g transform="translate(2 25) scale(1.15)" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path stroke="#31261f" stroke-width="8" d="${d}"/><path stroke="${color}" stroke-width="3.8" d="${d}"/>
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
