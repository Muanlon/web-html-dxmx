(() => {
  'use strict';
  // Shared ink drawings, painted with each district's stone, foliage and mineral colours.
  const art=`<defs>
    <radialGradient id="landLight" cx=".4" cy=".38" r=".7">
      <stop stop-color="#fff2bc" stop-opacity=".32"/><stop offset=".7" stop-color="#251c26" stop-opacity=".13"/><stop offset="1" stop-color="#150f17" stop-opacity=".42"/>
    </radialGradient>
    <pattern id="strata" patternUnits="userSpaceOnUse" width="112" height="83">
      <path d="M2 21q12-8 26-3l12-2m13 50q14-3 29-2l10-7M83 8l9-3M36 46l8-1" fill="none" stroke="#fff0b4" stroke-opacity=".19" stroke-width="2"/>
      <path d="M0 26q15-9 31-4l22-5M43 72l20-6 16 3 15-10 16 1M15 52l5-4m0 5 7-6m42-13 14-3" fill="none" stroke="#23171c" stroke-opacity=".3" stroke-linecap="round" stroke-width="1.6"/>
      <path d="m9 34 13-3 9 2-12 3m32 4 8-5 6 2-9 5M87 75l10-5 9 4-6 2" fill="#241822" opacity=".12"/>
      <path d="M40 10q1-5 6-4l4 3-5 2zm38 40q0-6 7-6l6 5-8 2z" fill="#ffe7a2" stroke="#271d1a" stroke-width="2" opacity=".32"/>
    </pattern>
    <g id="sprig"><path fill="var(--leaf)" d="M-11 0q-2-8-10-12 11-2 15 5l-1-13q9 4 10 14 3-9 14-10L11-6l9-2L13 1Z"/><path fill="none" d="m-8-7 6 6m8 0 5-6"/></g>
    <g id="gem">
      <path fill="var(--deep)" d="M-10-6l-3-31L0-56l13 18-4 31L0 0Z"/>
      <path fill="var(--mineral)" d="M-13-37 0-56l13 18L0-31v27l-10-2Z"/>
      <path fill="#fff5cd" d="m0-56 1 24-14-5Z"/><path fill="none" stroke="#fff6d9" stroke-width="1.5" d="M-10-34l10 5 10-6M-7-31l1 14"/>
    </g>
    <g id="crystals">
      <use href="#gem" transform="translate(-15 0) rotate(-33) scale(.72)"/>
      <use href="#gem" transform="translate(3 1) rotate(8) scale(1.17)"/>
      <use href="#gem" transform="translate(18 2) rotate(39) scale(.63)"/>
      <use href="#sprig" transform="translate(-17 4) scale(.72)"/>
      <path fill="#ffefac" stroke="none" d="m-20-64 2 7 6 2-6 2-2 8-2-8-6-2 6-2zm40 15 2 5 5 1-5 2-2 6-1-6-5-2 5-1Z"/>
    </g>
    <g id="cap">
      <path fill="#edbd7e" d="M-13 0Q0-10-5-35l12-1Q4-6 16-1q-21-5-29 1Z"/>
      <path fill="#9d5a46" d="M-29-31Q-28-45 0-47t30 16q-27 16-59 0Z"/>
      <path d="m-18-34 7 6m5-5 2 7m10-8-2 7m15-7-8 6" stroke-width="2" stroke="#ffda9e"/>
      <path fill="var(--mineral)" d="M-30-32c-1-8 5-26 23-29q25-5 37 23c6 18-16-3-36 4q-23 8-24 2Z"/>
      <path fill="var(--deep)" stroke="none" opacity=".55" d="M-26-32Q6-39 12-55l14 18q-22-4-52 5Z"/>
      <path fill="#fffada" stroke="none" d="M-20-44q8-16 24-13l-6 2q-11 3-18 11Z"/><g fill="#fff7bc" stroke="none"><ellipse cx="-9" cy="-46" rx="5" ry="3" transform="rotate(-19 -9 -46)"/><circle cx="4" cy="-51" r="3"/><circle cx="13" cy="-43" r="2"/></g>
    </g>
    <g id="grove">
      <use href="#cap" transform="translate(-5 -2) rotate(-8)"/>
      <use href="#cap" transform="translate(22 0) scale(.65) rotate(14)"/>
      <use href="#cap" transform="translate(-25 4) scale(.47) rotate(-18)"/>
      <use href="#sprig" transform="translate(5 4) scale(.7)"/>
    </g>
    <g id="root">
      <path fill="#b7623f" d="M-39 0q26-9 24-26l-17-8-6-18 12 12 18 1-12-20 3-12L0-48l16-20-4 21-12 11 19-2L36-55l-4 21-23 11Q7-8 37 0l-28-3L-1 7l-3-11-18 7 10-11Z"/>
      <path fill="none" stroke="#fabb69" stroke-width="3" d="M-23-4q20-10 14-33m7 7 28-6M-5-46l-10-13"/>
      <use href="#sprig" transform="translate(-28 -44) scale(.79)"/>
      <use href="#sprig" transform="translate(16 -53) scale(.7)"/>
      <use href="#cap" transform="translate(20 3) scale(.55)"/>
    </g>
    <g id="spire">
      <path fill="var(--stone)" d="M-18-4l6-40h24l6 40-15 6Z"/>
      <path fill="#423037" d="M5-42h7l6 38L3 2Z"/>
      <path fill="var(--stone)" d="M-16-37l-4-14 8-2 1 6 6-1v-7l8 1 1 6 6-1 1-5 9 2-4 14-11 3Z"/>
      <path stroke="#ffe2a0" stroke-width="2" fill="none" d="m-12-42 15 3 10-2m-23 9-3 19"/>
      <path fill="var(--mineral)" d="M-7-17v-9l4-5 3 5v9Z"/>
    </g>
    <g id="gate">
      <use href="#spire" transform="translate(-25 -7) scale(.74)"/>
      <use href="#spire" transform="translate(21 -5) scale(.86)"/>
      <path fill="var(--stone)" d="M-25 1l2-33L0-50l23 18L27 1Z"/>
      <path fill="var(--deep)" d="M-28-32 0-59l28 27-9-1L0-44l-19 12Z"/>
      <path fill="#221c26" d="M-12 2v-19l12-12 11 12L12 2Z"/><path fill="var(--mineral)" d="M-7 2v-17l7-8 5 8V2ZM-6-38l6-7 5 7-5 6Z"/>
      <path fill="var(--stone)" d="M-15-1h30l7 9h-45Z"/><path d="M-15 3h30" fill="none"/>
    </g>
    <g id="peak">
      <path fill="var(--stone)" d="M-44-3l10-12 14-12 9-18 20-1 13 22 10 5L44-2 9 3Z"/>
      <path fill="#342635" d="m-9-2 9-23 10-19 11 21 8 5L42-2 6 3Z"/>
      <path fill="var(--mineral)" d="M-13-43Q0-49 12-44l9 18-11-7-2 16-8-17-17 24 2-18-9 3Z"/>
      <path d="M-13-43Q2-38 10-44m-17-8-6-9m11 6 4-12m7 15 9-8" fill="none" stroke="#ffeaac" stroke-width="3"/>
    </g>
    <g id="falls">
      <path fill="var(--stone)" d="M-45-8l9-27 9-5 7-13 14 8 16-3 11-9 9 14 13 32-18 12h-51Z"/>
      <path fill="var(--deep)" d="m-28-39 22-6 25-5-8 15-24 5Z"/>
      <path fill="var(--mineral)" d="M-14-35Q-8-3-34-1q9 12 66 3Q11-4 12-38Z"/>
      <path fill="none" stroke="#fff3cb" d="M-9-32q2 28-10 30M4-29 7-9m-15 8L3-3M14 2l8-1"/>
      <use href="#gem" transform="translate(26 -8) rotate(21) scale(.48)"/>
    </g>
    <g id="bolt">
      <path fill="var(--stone)" d="M-37-16 9-30l26 7-3 14L4 8l-14-9-9 4Z"/>
      <path fill="var(--leaf)" d="M-38-16 0-32l35 9-27 11-21 3Z"/>
      <path fill="var(--mineral)" d="M-4-65l27-5-20 27 17-4-38 41 10-27-13 2Z"/>
      <path stroke="#fff9d4" fill="none" d="m-13-39 12-21 12-3"/>
    </g>
    <g id="star">
      <circle cy="-33" r="25" fill="var(--deep)"/><circle cy="-33" r="20" stroke="var(--mineral)" fill="none"/>
      <ellipse cy="-33" rx="42" ry="11" transform="rotate(-24 0 -33)" fill="none" stroke="#ffd583"/>
      <path fill="var(--mineral)" d="M0-69l8 27 18 8-18 7L0 2l-7-29-19-7 19-8Z"/><path fill="#fff3bc" stroke="none" d="M0-52l4 14 9 4-9 3-4 13-3-13-10-3 10-4Z"/>
    </g>
    <g id="crossing">
      <path fill="var(--stone)" d="M-45-7l7-27 18-4 8 24-8 12Zm60-9 8-22 18 9 5 24-22 3Z"/>
      <path fill="var(--mineral)" d="M-20 2q23-10 41 0L9 5l-19 2Z"/>
      <path fill="#c58b51" d="M-32-36Q0-18 31-36v8Q2-8-32-28Z"/>
      <path fill="none" d="M-31-28v-24m62 24v-24m-62 5q31 21 62 0m-48 8v15M0-36v15m17-18v15"/>
      <use href="#sprig" transform="translate(-31 -36) scale(.64)"/>
      <use href="#gem" transform="translate(34 -28) rotate(14) scale(.39)"/>
    </g>
    <g id="mine">
      <path fill="var(--stone)" d="M-41-4l7-28 14-9 4-13 23-6 12 16 14 7L44-4 0 1Z"/>
      <path fill="var(--deep)" d="M-29-3l18-31-1-8 21-9-9 22 17-5L37-4Z"/>
      <path fill="#261c25" d="M-19-3v-28H14v28Z"/>
      <path fill="#bd7745" d="M-24 0l3-30h-6v-7h51v8h-5l5 28h-9l-3-28h-25l-2 29Z"/>
      <path fill="none" stroke="#ffdb93" stroke-width="2" d="m-21-34 30 1M-20-26l-1 14"/>
      <path fill="var(--mineral)" d="M-7-24h10l-1 12h-8Z"/><path d="M-2-29v5"/>
      <use href="#gem" transform="translate(-26 -4) rotate(-32) scale(.44)"/>
    </g>
    <g id="altar">
      <path fill="var(--stone)" d="M-37 1l9-8-2-9h58l-1 9L39 1ZM-30-8h57M-16-16l6-18 9 8 11-8 7 18Z"/>
      <path fill="var(--mineral)" d="M0-66l14 19L0-29l-13-17Z"/>
      <path fill="#fff1b5" d="m0-57 6 10-6 9-5-9Z"/>
      <path fill="none" stroke="var(--mineral)" d="m-21-59-7 16 5 12m45-28 7 16-5 12"/>
      <use href="#sprig" transform="translate(23 -12) scale(.65)"/>
    </g>
    <g id="well">
      <ellipse cy="-6" rx="40" ry="12" fill="var(--deep)"/>
      <path fill="var(--mineral)" d="M-32-5q22-10 60-3-23 12-60 3Z"/>
      <use href="#cap" transform="translate(-13 -10) scale(.84)"/>
      <use href="#gem" transform="translate(12 -4) rotate(23) scale(.82)"/>
      <use href="#sprig" transform="translate(-27 1) scale(.6)"/>
    </g>
    <g id="seal"><path d="M-6 0v-4a6 6 0 0 1 12 0v4" fill="none" stroke="currentColor" stroke-width="3.5"/><rect x="-9" y="-2" width="18" height="13" rx="3" fill="currentColor"/><path stroke="#342d32" stroke-width="3" d="M0 2v5"/></g>
  </defs>`;
  // Paths run between neighbouring districts. Counts follow the existing map plans.
  const routes={
    5:[[77,241],[75,102],[176,167],[266,248],[282,105]],
    6:[[75,240],[80,96],[178,140],[178,255],[277,227],[284,85]],
    7:[[69,237],[75,102],[176,79],[183,175],[173,266],[278,223],[284,106]],
    8:[[79,266],[67,174],[84,80],[181,121],[171,232],[268,264],[290,173],[272,77]]
  };
  // Ground, cliff, stone, foliage, mineral, then the district's landmarks.
  const biomes=[
    [
      ['#438363','#104343','#97704c','#b8d965','#58f5df','well crystals grove falls altar'],
      ['#a56444','#562436','#bc7654','#e7a343','#ff985a','spire root crossing mine falls root crystals'],
      ['#7964a1','#452b67','#a893aa','#c281d6','#e6a7ff','mine crystals grove well altar']
    ],[
      ['#af7946','#692a23','#bc7d50','#e7b15f','#ffbf49','mine peak gate crystals crossing spire'],
      ['#bd5c3b','#762133','#a4634a','#ffbc52','#ff9343','peak mine falls altar spire crossing crystals peak'],
      ['#8a4653','#472237','#b86a4b','#e59068','#ff6651','mine crystals peak spire altar gate']
    ],[
      ['#368c9b','#1c4868','#789991','#62d5ad','#67f8ff','falls crystals well spire mine crossing gate'],
      ['#4c759b','#293c69','#7f87a5','#b9ca8b','#74edea','spire falls gate crystals altar'],
      ['#5868a4','#253266','#897eaa','#839fe8','#a6b2ff','crystals crossing spire well star falls gate']
    ],[
      ['#7d869e','#404065','#aa9f87','#b5d576','#c3edff','spire bolt peak crystals crossing falls altar gate'],
      ['#606cb2','#34286a','#9c93b6','#929cec','#98edff','bolt crystals bolt peak spire bolt'],
      ['#9369ae','#412957','#9686b6','#ba92fa','#f9d991','crystals crossing spire star bolt mine crystals altar']
    ],[
      ['#74639b','#352866','#b791a3','#8da2f0','#f6b7fe','crystals star peak mine crossing'],
      ['#905698','#3e245d','#967ab2','#b785df','#ef96ff','spire gate star crystals crossing mine altar'],
      ['#af577e','#4e1f58','#c1919a','#d78bad','#ffe8a3','star crystals gate peak altar']
    ]
  ];
  const paint=([land,deep,stone,leaf,mineral])=>`--land:${land};--deep:${deep};--stone:${stone};--leaf:${leaf};--mineral:${mineral}`;
  const round=n=>Math.round(n*10)/10;

  // Clip to each neighbour's perpendicular bisector. Both pieces share the same puzzle seam.
  function territory(p,points){
    let cell=[[0,0],[1080,0],[1080,348],[0,348]];
    for(const q of points){
      if(q===p)continue;
      const side=([x,y])=>(x-(q.x+p.x)/2)*(q.x-p.x)+(y-(q.y+p.y)/2)*(q.y-p.y);
      const clipped=[];
      cell.forEach((a,i)=>{
        const b=cell[(i+1)%cell.length],u=side(a),v=side(b);
        if(u<=0)clipped.push(a);
        if((u<=0)!==(v<=0))clipped.push(a.map((n,k)=>n+(b[k]-n)*u/(u-v)));
      });
      cell=clipped;
    }
    const path=[];
    cell.forEach(([x,y],i)=>{
      const [bx,by]=cell[(i+1)%cell.length],dx=bx-x,dy=by-y,len=Math.hypot(dx,dy);
      path.push(`${round(x)},${round(y)}`);
      if(len<43)return;
      const sign=(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy))*(Math.sin((x+bx+y+by)*.05)>0?1:-1);
      const size=Math.min(1,len/90);
      for(const [along,across] of [[-21,0],[-8,2],[-9,8],[-12,12],[-9,18],[0,21],[9,18],[12,12],[9,8],[8,2],[21,0]]){
        path.push(`${round(x+dx/2+(along*dx-across*sign*dy)*size/len)},${round(y+dy/2+(along*dy+across*sign*dx)*size/len)}`);
      }
    });
    return 'M'+path.join(' ')+'Z';
  }
  function coastline(chapter){
    const coast=[];
    for(const bottom of [false,true]){
      for(let i=0;i<=94;i++){
        const t=bottom?94-i:i,edge=Math.max(0,7-Math.min(t,94-t));
        const wave=15*Math.sin(.21*t+chapter*3+bottom)+7*Math.sin(t*.45-chapter)+3*Math.cos(t*1.9);
        const cleft=Math.max(0,1-Math.abs((t+15)%32-16)/4)*Math.min(t,94-t,5)*7;
        coast.push(`${23+t*11},${round((bottom?314-edge*edge*1.15-cleft:29+edge*edge*1.15+cleft)+wave)}`);
      }
      const x=bottom?25:1055,s=bottom?1:-1;
      coast.push(`${x+7*s},${bottom?200:135} ${x-12*s},170 ${x-4*s},${bottom?135:200}`);
    }
    return 'M'+coast.join(' ')+'Z';
  }
  // The live markers move on the canvas. Only redraw the ink and rocks on a region change.
  function blend(chapter,id){
    return `<linearGradient id="${id}">${biomes[chapter].map(([land],i)=>`<stop offset="${.15+.35*i}" stop-color="${land}"/>`).join('')}</linearGradient>`;
  }
  function miniature(zone,chapter,sub,merged=false){
    const camp=zone==='camp',boss=zone==='boss',biome=biomes[chapter][sub];
    const landmarks=biome[5].split(' ');
    const left=camp?'grove':landmarks[0],right=camp?'gate':boss?'altar':landmarks.at(-1);
    return `${art}${merged?blend(chapter,'mini-union'):''}<g style="${paint(biome)}" stroke-linejoin="round">
      <path id="mini-shelf" fill="${merged?'url(#mini-union)':'var(--land)'}" stroke="#e8bc74" stroke-width="1.4"
        d="M4 52 10 41 22 39 38 32 45 34 57 32 73 39 90 34 104 35 122 29 135 31 146 36 160 34 165 38 182 34 195 39 207 36 219 46 217 55 221 64 217 76 196 81 184 79 167 83 153 80 144 83 127 78 110 81 90 78 79 82 62 79 53 82 33 80 27 82 9 76 3 65 6 59Z"/>
      <clipPath id="mini-outline"><use href="#mini-shelf"/></clipPath>
      <g clip-path="url(#mini-outline)">
        <rect width="224" height="104" fill="url(#landLight)"/>
        <rect width="448" height="208" transform="scale(.5)" fill="url(#strata)"/>
        ${merged?'<path fill="none" stroke="#ffed9e" stroke-width="2" d="M112 43c-17-21-17 21 0 0s17 21 0 0Z"/>':'<path fill="none" stroke="#311f26" stroke-width="1.4" opacity=".66" d="M73 39 67 52q-4 6 2 4c9-4 9 10 0 7q-5-2-3 3l8 15M156 33l-8 15q-1 5-4 2c-8-3-9 10 0 8q5-3 5 3l9 23"/>'}
        <path d="M0 75q55-5 113-1t111-1v12H0Z" fill="var(--deep)" opacity=".45"/>
      </g>
      <g class="atlas-drawing">
        <use href="#${left}" transform="translate(28 46) scale(.36)"/>
        <use href="#${merged?'gate':right}" transform="translate(196 46) scale(.36)"/>
      </g>
      <path fill="#e9bf75" d="m32 16 3-3 3 3-3 3zm154 0 3-3 3 3-3 3Z"/>
      <path fill="none" stroke="#d29955" opacity=".68" d="M38 16h12m124 0h12M8 94h21m166 0h21"/>
    </g>`;
  }
  function board(maps,chapter,selected,unlocked,location,hunt){
    const groups=biomes[chapter];
    const counts=groups.map((_,i)=>maps.filter(m=>m.sub===i).length);
    const points=maps.map((map,i)=>{
      const [x,y]=routes[counts[map.sub]][map.index],flip=(chapter+map.sub)%2;
      return {map,x:Math.round(map.sub*360+x+6*Math.sin(i*31+chapter)),y:Math.round((flip?345-y:y)+5*Math.sin(i*3+chapter)),open:unlocked.includes(map.id)};
    });
    const land=[],trail=[],icons=[];
    points.forEach((p,i)=>{
      const {x,y,open,map}=p,theme=groups[map.sub],active=map===selected;
      const landmark=theme[5].split(' ')[map.index],scale=counts[map.sub]===8?.86:1;
      const state=(open?'lit':'sealed')+(map.id===hunt?' hunted':'');
      const tag=(map.id===location?'当前所在 · ':'')+(map.id===hunt?'精英悬赏':open?'已解锁':'未解锁');
      land.push(`<g class="atlas-tile ${state}" data-piece="${map.id}" role="button" tabindex="0" aria-pressed="${active}" aria-label="${map.name}，${tag}" style="${paint(theme)}" fill="var(--land)">
        <title>${map.name} · ${tag}</title><path id="tile-${map.id}" d="${territory(p,points)}"/><use href="#tile-${map.id}" class="atlas-light"/><use href="#tile-${map.id}" class="atlas-seam"/>
      </g>`);
      const prev=points[i-1];
      if(prev)trail.push(`<path class="${prev.open&&open?'mapped':''}" d="M${prev.x} ${prev.y+22} L${x} ${y+22}"/>`);
      icons.push(`<g class="atlas-site" data-site="${map.id}" transform="translate(${x} ${y+13})" style="${paint(theme)}">
        <title>${map.name} · ${tag}</title><g class="atlas-drawing ${state}">
          <ellipse rx="43" ry="11" fill="#1d1721" opacity=".5" stroke="none"/>
          <use href="#${landmark}" transform="scale(${i%2?-scale:scale} ${scale})"/>
        </g>
        <g transform="translate(0 10)" data-pin="${map.id}" class="atlas-pin ${active?'chosen':''} ${state}">
          <circle r="16"/>${open?`<text y="6">${i+1}</text>`:'<use href="#seal" transform="scale(.79)"/>'}
          <path d="M-8 24 0 17 8 24 0 32Z"/>
          ${map.id===location?`<g class="atlas-position" transform="translate(-26 -33)">
            <title>当前所在</title><clipPath id="atlas-face"><circle r="22"/></clipPath>
            <circle r="24"/><image href="assets/hud-player-portrait-ink-v2.fine.webp" x="-22" y="-22" width="44" height="44" clip-path="url(#atlas-face)"/>
          </g>`:''}
          ${map.id===hunt?'<g transform="translate(27 -36)"><path d="M-16 -16 0 -10 16 -16 12 6 0 16 -12 6Z" fill="#9e211b" stroke="#ffb192" stroke-width="2"/><path d="M-8 -5 -2 -2 -4 1 -8 -1 M8 -5 2 -2 4 1 8 -1 M0 3 -3 8 3 8" fill="#ffebc2"/></g>':''}
        </g></g>`);
    });
    return chart(chapter,land.join(''),`<use class="atlas-choice" href="#tile-${selected.id}"/>`,
      `<g class="atlas-trail">${trail.join('')}</g>${icons.join('')}`);
  }
  function chart(chapter,land,choice,marks){
    return `<svg class="atlas-chart" viewBox="0 0 1080 348" ${choice?'role="group" aria-label="选择出征地点"':'aria-hidden="true"'}>
      <defs><path id="coast" d="${coastline(chapter)}"/><clipPath id="province"><use href="#coast"/></clipPath></defs>
      <g stroke-linejoin="round">
        <use href="#coast" fill="none" stroke="#bc955c" stroke-opacity=".12" stroke-width="34"/>
        <use href="#coast" fill="none" stroke="#271b19" stroke-width="30"/>
        <use href="#coast" transform="translate(0 11)" fill="#49342d" stroke="#130f10" stroke-width="7"/>
        <use href="#coast" transform="translate(0 6)" fill="#996947" stroke="#2e2121" stroke-width="3"/>
        <use href="#coast" fill="#392824" stroke="#e3bd7f" stroke-width="6"/>
        <g clip-path="url(#province)">${land}<image href="assets/xuan-ui-v1.webp" width="1080" height="348" preserveAspectRatio="xMidYMid slice" opacity=".22" pointer-events="none" style="mix-blend-mode:soft-light"/>${choice}</g>
        ${marks}
      </g></svg>`;
  }
  function united(chapter,here){
    const groups=biomes[chapter],symbol=['grove','peak','falls','bolt','star'][chapter];
    const land=`${blend(chapter,'union')}
      <use href="#coast" fill="url(#union)"/><use href="#coast" class="atlas-light"/><use href="#coast" fill="url(#strata)"/>
      <path id="circuit" d="M540 177C80 -125 80 479 540 177S1000 479 540 177Z" fill="none"/>
      <use href="#circuit" stroke="#2b1834" opacity=".45" stroke-width="19"/>
      <use href="#circuit" stroke="#ffcc74" stroke-width="5"/>
      <use href="#circuit" class="atlas-current"/>`;
    const props=[[0,'crystals',105,198,1],[0,symbol,290,216,1.6],[1,'spire',430,99,.7],[1,'gate',540,213,2.15],
      [1,'altar',651,284,.8],[2,['mine','mine','crossing','star','peak'][chapter],790,213,1.5],[2,'crystals',968,168,.94]];
    const marks=props.map(([i,art,x,y,s])=>`<g class="atlas-drawing" style="${paint(groups[i])}" transform="translate(${x} ${y}) scale(${s})">
      <ellipse fill="#291b26" opacity=".54" stroke="none" rx="41" ry="9"/><use href="#${art}"/></g>`).join('');
    return chart(chapter,land,'',marks+(here?`<g class="atlas-position" transform="translate(540 83)">
      <clipPath id="atlas-face"><circle r="26"/></clipPath><circle r="28"/>
      <image href="assets/hud-player-portrait-ink-v2.fine.webp" x="-26" y="-26" width="52" height="52" clip-path="url(#atlas-face)"/></g>`:''));
  }
  const emblem=i=>`<svg viewBox="-52 -77 104 96" aria-hidden="true"><g class="atlas-drawing" style="${paint(biomes[i][0])}"><use href="#${['grove','peak','falls','bolt','star'][i]}"/></g></svg>`;
  window.DaylessAtlas={board,united,emblem,miniature};
})();
