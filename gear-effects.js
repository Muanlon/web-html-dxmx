// Draw light separately from the paper sprites so it never changes hitboxes,
// occlusion masks or the time at which attacks land.
window.DaylessGearFX=(()=>{
  const tau=Math.PI*2;
  function glow(c,x,y,r,color,alpha){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function gem(c,x,y,r,color,star=false){
    c.save();c.translate(x,y);c.beginPath();c.moveTo(0,-r);
    for(let i=0;i<4;i++){
      if(star)c.lineTo(.18*r,-.18*r);
      c.lineTo(r,0);c.rotate(tau/4);
    }
    c.fillStyle=color;c.fill();c.restore();
  }
  const qualities=['#ffeac3','#64fcad','#57bcff','#c277ff','#ffc341'];
  // Use the weapon's local transform, including the flipped bow and root blade.
  function weapon(c,job,shape,rank,t){
    const [x,y,tx,ty,ex,ey]=shape;
    const color=qualities[rank]||qualities[0],pulse=.5+.5*Math.sin(t*4);
    c.shadowBlur=0;c.globalCompositeOperation='lighter';
    for(let i=0;i<(job===2?2:1);i++){
      const dx=(i?ex:tx)-x,dy=(i?ey:ty)-y,len=Math.hypot(dx,dy);
      c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
      const head=job===2?len*.69:job===1?len-33:len-7;
      const phase=(t*.68+.36*i)%1;
      const arc=job===2?(i?1:-1)*14:0;
      if(job===2)c.rotate(Math.atan2(arc,head));
      if(rank>0){
        glow(c,head,0,20+rank*5+pulse*5,color,.54+rank*.055);
        const edge=c.createLinearGradient(18,0,len,0);
        edge.addColorStop(0,color+'00');edge.addColorStop(.68,color+'bd');edge.addColorStop(1,'#fff9ce');
        c.beginPath();c.moveTo(18,0);c.quadraticCurveTo(head*.62,arc*.48,head,0);
        c.strokeStyle=edge;c.lineWidth=3.5+rank*1.65;c.globalAlpha*=.58;c.stroke();
        c.lineWidth=2.2;c.strokeStyle='#fff4ce';c.stroke();
      }
      // Silver glint, then green pulse, blue shards, twin violet streamers, solar sparks.
      const along=24+(head-24)*phase;
      gem(c,along,phase*(1-phase)*arc,(8+rank*1.6)*Math.sin(phase*Math.PI),'#fff8cf',true);
      if(rank>=2){
        for(let j=0;j<rank;j++){
          const f=(t*.8+j/rank)%1;
          gem(c,head-22+33*f,Math.sin(t*3+j*4)*17,(2+rank)*Math.sin(f*Math.PI),color,rank>2);
        }
      }
      if(rank>=3){
        for(const side of [-1,1]){
          const a=side*(15+6*Math.sin(5*t+side));
          c.fillStyle=color;c.beginPath();c.moveTo(22,side*4);
          c.bezierCurveTo(head*.64,a+arc*.28,head-14,a*1.6,head+13,0);
          c.quadraticCurveTo(head-6,a*2.5+arc*.28,22,side*4);c.fill();
        }
        gem(c,head,0,9+5*pulse,'#fff8cb',true);
      }
      if(rank===4){
        c.translate(head,0);if(job===2)c.scale(.72,.72);c.rotate(t*1.4);c.strokeStyle='#ffe797';c.lineWidth=2.5;
        c.beginPath();c.rect(-13,-13,26,26);c.stroke();
        for(let j=0;j<4;j++){gem(c,25,0,6,'#ffae37',true);c.rotate(tau/4);}
      }
      c.restore();
    }
  }

  const colors={
    trail:['#f8ab58','#ffe9ad'],spore:['#20e4c5','#c6ffe2'],crystal:['#4aa5ff','#d5ffff'],
    root:['#8dd756','#ecff95'],rift:['#ff482d','#ffbb54'],star:['#8671ff','#ffe29c'],core:['#ffb329','#65ffff']
  };
  function crest(c,id,color,light,p){
    c.fillStyle=color;c.strokeStyle=light;c.lineWidth=2.5;c.lineJoin='round';c.beginPath();
    switch(id){
      case 'trail':
        c.moveTo(8,5);c.quadraticCurveTo(81,7,110,-61-p);
        c.quadraticCurveTo(90,-4,36,-4);c.quadraticCurveTo(73,-12,79,-32);break;
      case 'spore':
        c.ellipse(62,0,23,8,0,0,Math.PI);
        c.bezierCurveTo(44,-25,82,-25,85,0);c.quadraticCurveTo(66,-5,39,0);break;
      case 'crystal':
        c.moveTo(24,0);c.lineTo(16,-52);c.lineTo(50,-91-p);c.lineTo(61,-50);
        c.lineTo(24,0);c.lineTo(50,-91-p);break;
      case 'root':
        c.moveTo(0,0);c.bezierCurveTo(58,-6,36,-61,93,-55-p);
        c.bezierCurveTo(70,-52,74,-18,44,-21);c.quadraticCurveTo(46,-36,74,-48);break;
      case 'rift':
        c.moveTo(14,0);c.lineTo(40,-49);c.lineTo(40,-25);c.lineTo(76,-80-p);
        c.lineTo(66,-45);c.lineTo(84,-55);c.lineTo(55,-8);c.lineTo(64,-34);break;
      case 'star':
        c.arc(39,-32,40,0,Math.PI*1.36);
        c.bezierCurveTo(13,-8,62,-3,79,-32);break;
      case 'core':
        c.moveTo(0,0);c.quadraticCurveTo(36,-17,50,-58);
        c.lineTo(93,-87-p);c.lineTo(71,-53);c.lineTo(88,-60);c.lineTo(54,-26);
        c.lineTo(71,-31);c.lineTo(33,-5);c.lineTo(48,-21);break;
    }
    c.fill();c.stroke();
  }
  // Coordinates are relative to the planted foot. Each pair of wings, vines or
  // crystals opens farther as the lowest quality in the six-piece set rises.
  function suit(c,id,rank,t){
    if(!colors[id])return;
    const [color,light]=colors[id],p=Math.sin(t*2.7),r=83+rank*14;
    c.shadowBlur=0;c.globalAlpha*=.6+rank*.095;
    glow(c,0,-90,145+rank*15,color,.28+.09*rank);
    c.lineWidth=2.6;c.strokeStyle=light;
    for(let i=0;i<1+Math.floor(rank/2);i++){
      c.beginPath();c.ellipse(0,-5,r-i*13,15+rank*2-i*3,0,0,tau);c.stroke();
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.translate(53,-32-rank*9);
      if(id==='spore')c.translate(-18,-52-p*8);
      const size=.52+rank*.14;
      c.scale(size,size);crest(c,id,color,light,p*7);
      if(rank>=2){
        c.translate(23,34);c.scale(.62,.62);crest(c,id,color,light,-p*6);
      }
      c.restore();
    }
    c.globalCompositeOperation='lighter';
    for(let j=0;j<6+rank*4;j++){
      const f=(t*.34+j*.618)%1,angle=t*.83+j*2.4;
      const x=Math.cos(angle)*(r+7*Math.sin(j)),y=-8-f*(104+rank*26)+Math.sin(angle)*17;
      const size=(4+rank)*Math.sin(f*Math.PI);
      if(id==='spore'){
        c.fillStyle=light;c.beginPath();c.arc(x,y,size*.76,0,tau);c.fill();
      }else gem(c,x,y,size,j%2?light:color,id!=='crystal'&&id!=='rift');
      if(j%3===0)glow(c,x,y,14+size,color,.52);
    }
    if(rank===4){
      c.strokeStyle=light;c.lineWidth=2.4;
      for(let j=0;j<8;j++){
        const a=t*.45+j*tau/8;
        c.beginPath();c.ellipse(0,-157,142,125,0,a,a+.52);c.stroke();
        gem(c,142*Math.cos(a),-157+125*Math.sin(a),9,light,true);
      }
    }
  }
  return {weapon,suit};
})();
