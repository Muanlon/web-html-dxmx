// Materials are bound to the monster's home range, including in merged chapter maps.
window.DaylessForge=(maps,sets,maxLevel=299)=>{
  const max=18,ratio=5,grades=['初级','中级','高级'];
  const kinds=[
    ['sword','锋刃石',100],['staff','法辉晶',95],['bow','弓弦丝',90],['armor','岩鳞甲',85],
    ['helmet','硬骨片',70],['offhand','淬火铜',80],['charm','灵髓珠',75],['boots','风纹革',65]
  ];
  const materials={},pools=new Map();
  const band=m=>m.chapter<3?m.chapter:3+(m.chapter-3)*2+(m.sub>0?1:0);
  sets.forEach((set,i)=>{
    const region=maps.filter(m=>band(m)===i),end=(sets[i+1]?.level||maxLevel+1)-1;
    const species=new Map();
    region.forEach((map,n)=>{
      map.minLevel=set.level+Math.round(n*(end-set.level-9)/(region.length-1));
      map.maxLevel=map.minLevel+9;
      map.gearLevel=set.level;
      for(const monster of [map.primary,map.secondary]){
        if(!species.has(monster.id))species.set(monster.id,{map,monster});
      }
    });
    const pool=new Map();
    [...species.values()].forEach(({map,monster},n)=>{
      const keys=[];
      for(const offset of [0,1]){
        const index=n<4?2*n+offset:(n-4+offset*(2+Math.floor((n-4)/8)))%8;
        const [type,name,base]=kinds[index],key=set.id+'-'+type;
        materials[key]??={set,name,base,index,map,monster};
        keys.push(key);
      }
      pool.set(monster.id,keys);
    });
    pools.set(set.id,pool);
  });
  function drops(map,profileId,level=map.minLevel){
    const set=sets.findLast(s=>s.level<=level);
    if(!set||set!==sets[band(map)])return [];
    return pools.get(set.id).get(profileId)||[];
  }
  function dropLevel(level,roll=Math.random()){
    const next=sets.find(s=>s.level>level);
    if(next&&level>=next.level-5&&roll<.05)return next.level;
    return sets.findLast(s=>s.level<=level)?.level||1;
  }
  function recipe(gear){
    const n=gear.enhance||0;
    if(n>=max)return null;
    const type=gear.slot==='weapon'?gear.weapon||gear.profession:gear.slot;
    const key=(gear.setId||sets[0].id)+'-'+(type||'sword');
    const {base}=materials[key];
    return {key,tier:Math.floor(n/6),count:base+Math.ceil(base*(n*.1+n*n*.003))};
  }
  function enhance(ores,gear){
    const cost=recipe(gear);
    if(!cost||!(ores[cost.key]?.[cost.tier]>=cost.count))return false;
    ores[cost.key][cost.tier]-=cost.count;
    gear.enhance=(gear.enhance||0)+1;
    return true;
  }
  function fuse(ores,key,tier,n){
    const stock=ores[key];
    if(!materials[key]||!stock||![0,1].includes(tier)||!Number.isSafeInteger(n)||n<1||stock[tier]<n*ratio)return false;
    stock[tier]-=n*ratio;
    stock[tier+1]+=n;
    return true;
  }
  return {max,ratio,grades,materials,drops,dropLevel,recipe,enhance,fuse};
};
