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
  // Stamp a narrow rim from the actual weapon alpha, then diffuse its light outwards.
  // No pixel reads: this works for local files as well as the deployed game.
  function weapon(mask,rank,enhance){
    const light=document.createElement('canvas'),w=mask.width;
    light.width=light.height=w;
    const c=light.getContext('2d'),color=qualities[rank]||qualities[0],radius=1.4+.54*rank+.115*enhance;
    for(let i=0;i<8;i++)c.drawImage(mask,radius*Math.cos(tau*i/8),radius*Math.sin(tau*i/8));
    c.globalCompositeOperation='source-in';
    c.fillStyle=color;c.fillRect(0,0,w,w);
    c.globalCompositeOperation='destination-over';
    c.shadowColor=color;
    for(const blur of [5+2*rank+.41*enhance,10+5*rank+enhance]){
      c.shadowBlur=blur;c.drawImage(mask,0,0);
    }
    if(enhance){
      c.globalAlpha=enhance/18;c.shadowBlur=19+rank*3+enhance*1.3;c.drawImage(mask,0,0);
      c.globalAlpha=1;
    }
    c.shadowBlur=0;c.globalCompositeOperation='destination-out';c.drawImage(mask,0,0);
    return light;
  }

  // One side of each set's crest, in local coordinates above the sole.
  // Keep the ink silhouette and its inlay separate so light can sweep across both.
  const sets={
    trail:['#fb9137','#fff0b2',
      'M0 0 Q75 -27 126 -139 Q127 -105 93 -64 L122 -86 Q102 -33 56 -24 L99 -30 Q64 7 0 0Z',
      'M4 0 Q80 -33 117 -116 Q80 -16 4 0 M55 -30 L98 -61 L72 -34 Z'],
    spore:['#1edab2','#adfff2',
      'M7 0 Q78 -38 68 -96 C15 -75 30 -142 80 -144 C128 -145 141 -86 82 -96 Q82 -45 7 0 M72 -9 Q92 -22 93 -55 C63 -56 94 -98 117 -77 Q137 -55 101 -53 Q97 -22 72 -9Z',
      'M38 -107 Q72 -126 114 -107 Q82 -86 38 -107 M86 -60 Q108 -70 120 -60 Q100 -51 86 -60 M56 -121 l6 -10 l6 7 Z M79 -127 l3 -12 l6 10 Z'],
    crystal:['#437dff','#95faff',
      'M20 2 L44 -129 L87 -177 L97 -118 L53 -14 L92 -71 L126 -91 L119 -50 L50 1 Z',
      'M23 -2 L70 -114 L87 -177 L44 -129 L70 -114 L97 -118 L67 -103 Z M43 0 L107 -51 L126 -91 L92 -71 L106 -51 Z'],
    root:['#78cb30','#f6ff98',
      'M0 1 Q79 -36 75 -95 Q44 -111 82 -165 Q107 -126 81 -95 Q82 -77 75 -60 Q89 -85 122 -92 Q120 -47 71 -49 Q48 -9 0 1 M39 -43 Q54 -63 25 -103 Q76 -89 39 -43 M68 -4 Q90 -44 123 -26 Q98 -26 68 -4Z',
      'M76 -91 L81 -145 L83 -119 Z M68 -49 Q94 -65 111 -83 Q98 -56 68 -49 M39 -38 L36 -83 L46 -62 Z'],
    rift:['#ff3a21','#ffcf54',
      'M7 0 Q66 -34 32 -100 Q53 -96 65 -74 C53 -105 104 -137 82 -179 Q135 -151 96 -81 Q107 -94 121 -93 Q93 -63 117 -63 Q90 0 7 0Z',
      'M13 -3 Q74 -29 55 -78 Q84 -50 71 -100 L98 -143 Q77 -61 87 -53 L100 -66 Q86 -21 13 -3Z'],
    star:['#9865ff','#ffe994',
      'M87 -163 C-5 -129 13 -28 114 -42 C11 5 -34 -145 87 -163Z M88 -152 L99 -116 L124 -105 L99 -93 L88 -58 L78 -94 L52 -105 L78 -117Z',
      'M88 -145 L88 -67 L82 -101 L61 -105 L87 -105 L117 -105 L96 -110Z M0 -4 Q37 -20 60 -4 Q25 6 0 -4Z'],
    core:['#ffac28','#75fff5',
      'M2 0 Q32 -30 37 -87 L65 -125 L70 -91 L126 -182 L107 -105 L85 -80 L122 -110 L99 -55 L76 -42 L110 -53 L77 -16 L57 -15 L66 -1Z',
      'M32 -11 L72 -86 L63 -53 L108 -145 L97 -102 L63 -53 L104 -85 L85 -56 L49 -29 L91 -42 L62 -22 Z M35 -55 L42 -90 L61 -110 L54 -78Z']
  };
  for(const set of Object.values(sets)){
    set[2]=new Path2D(set[2]);set[3]=new Path2D(set[3]);
  }

  // A tapered trail follows the same ellipse as its moving point of light.
  function streak(c,y,rx,ry,a,len,color,light){
    const start=a-len,x=rx*Math.cos(a),end=y+ry*Math.sin(a);
    const g=c.createLinearGradient(rx*Math.cos(start),y+ry*Math.sin(start),x,end);
    g.addColorStop(0,color+'00');g.addColorStop(.65,color);g.addColorStop(1,'#ffffe4');
    c.beginPath();c.ellipse(0,y,rx,ry,0,start,a,len<0);c.strokeStyle=g;
    c.save();c.globalAlpha*=.22;c.lineWidth=10;c.stroke();c.restore();
    c.lineWidth=3;c.stroke();glow(c,x,end,y?23:14,color,.85);gem(c,x,end,y?10:7,light,true);
  }
  function suit(c,id,rank,t,enhance,front){
    if(!sets[id])return;
    const [color,light,shape,inlay]=sets[id],pulse=Math.sin(t*2.6),power=enhance/18;
    const r=116+rank*10+power*24,h=19+rank*1.6+power*3;
    c.lineJoin='round';c.globalAlpha*=Math.min(1,.8+.05*rank+.17*power);
    if(front){
      // The near rim and an arc of light float over the boots, clear of the face and weapon.
      c.globalCompositeOperation='screen';
      c.beginPath();c.ellipse(0,0,r,h,0,0,Math.PI);
      c.lineWidth=7+power*5;c.strokeStyle=color+'7a';c.stroke();
      c.lineWidth=3;c.strokeStyle=light;c.stroke();
      const y=-62-power*18+pulse*4,ry=32+power*8;
      const ribbon=c.createLinearGradient(-r,0,r,0);
      ribbon.addColorStop(0,light);ribbon.addColorStop(.5,color+'61');ribbon.addColorStop(1,light);
      c.beginPath();c.ellipse(0,y,r*.9,ry,0,0,Math.PI);
      c.lineWidth=3+power*2;c.strokeStyle=ribbon;c.stroke();
      glow(c,0,y+ry,22+power*16,color,.7);gem(c,0,y+ry,8+rank+power*6,light,true);
      if(rank>=2||enhance>=6){
        c.beginPath();c.ellipse(0,0,r-14,h-6,0,0,tau);c.lineWidth=2;c.stroke();
        for(let i=0;i<12;i++){
          const a=i*tau/12+t*.26;
          gem(c,(r-7)*Math.cos(a),(h-3)*Math.sin(a),i%3?2:4,light);
        }
      }
      if(rank>=3||enhance>=6)for(const side of [-1,1]){
        c.save();c.scale(side,1);
        streak(c,0,r,h,t*2.1,1.3+power*.55,color,light);
        if(enhance>=12){
          const f=t*.58%1;c.save();c.globalAlpha*=Math.sin(f*Math.PI);
          streak(c,y,r*.9,ry,Math.PI/2*(1-f),-.86,color,light);c.restore();
        }
        if(enhance===18){
          // Curl the crest down to the central gem, leaving the upper silhouette clear.
          c.globalAlpha*=.82+.12*pulse;
          c.translate(0,y+ry-120);
          c.beginPath();c.moveTo(0,0);
          c.bezierCurveTo(90,11,r,-9,r*.94,-91);
          c.bezierCurveTo(r*.81,-25,78,-9,0,0);
          c.fillStyle=ribbon;c.fill();
          gem(c,r*.73,-21,10+pulse*3,light,true);
          gem(c,r*.51,-11,5-pulse*2,light);
        }
        c.restore();
      }
      return;
    }
    glow(c,0,-222,146+rank*13+power*38,color,.29+.062*rank+.038*pulse+.24*power);
    c.save();c.scale(1,h/r);glow(c,0,0,r*1.32,color,.76+.1*pulse);c.restore();
    c.beginPath();c.ellipse(0,0,r,h,0,Math.PI,tau);
    c.lineWidth=7;c.strokeStyle=color+'65';c.stroke();
    c.lineWidth=2.6;c.strokeStyle=light;c.stroke();
    const size=.76+.06*rank+.09*power;
    const ink=c.createLinearGradient(34,-8,85,-156);
    ink.addColorStop(0,color+'2c');ink.addColorStop(.52,color+'d5');ink.addColorStop(1,light);
    const accent=c.createLinearGradient(8,-16,85,-112);
    accent.addColorStop(0,light+'7c');accent.addColorStop(.56,'#fff9d4');accent.addColorStop(1,light);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.translate(58-rank*2,-172-rank*3-power*17);
      c.rotate(pulse*.037);c.scale(size,size);
      glow(c,82,-90,103,color,.47+.06*pulse+.22*power);
      c.globalAlpha*=Math.min(1,.77+rank*.055+.16*power);
      c.strokeStyle='#23132776';c.lineWidth=6;c.stroke(shape);
      c.fillStyle=ink;c.fill(shape);c.strokeStyle=light;c.lineWidth=2.6;c.stroke(shape);
      c.fillStyle=accent;c.fill(inlay);
      if(rank>=3||enhance>=6){
        const v=((t*(.64+.21*power))%1)*310-60;
        const band=c.createLinearGradient(0,31-v,21,-31-v);
        band.addColorStop(0,'#fff8bd00');band.addColorStop(.54,'#fffbdcae');band.addColorStop(1,'#fff8bd00');
        c.globalCompositeOperation='lighter';c.fillStyle=band;c.fill(shape);c.strokeStyle=band;c.lineWidth=5;c.stroke(shape);
      }
      c.restore();
    }
    c.globalCompositeOperation='lighter';
    for(let i=0;i<5+rank*3+Math.floor(enhance/3);i++){
      const f=(t*.34+i*.618)%1,angle=t*.83+i*2.4;
      const x=Math.cos(angle)*(r+9*Math.sin(i)),y=-8-f*(108+rank*27)+Math.sin(angle)*12;
      const radius=(4+rank)*Math.sin(f*Math.PI);
      if(id==='spore'){
        c.fillStyle=light;c.beginPath();c.arc(x,y,radius*.76,0,tau);c.fill();
      }else gem(c,x,y,radius,i%2?light:color,id!=='crystal'&&id!=='rift');
      if(i%3===0)glow(c,x,y,14+radius,color,.52);
    }
    if(rank===4||enhance>=12)for(const side of [-1,1]){
      const phase=(t*.48)%1;
      c.save();c.scale(side,1);c.globalAlpha*=Math.sin(phase*Math.PI);
      streak(c,-124,r+12,150+power*23,1.28-2.78*phase,-1.05,color,light);c.restore();
    }
  }
  return {weapon,suit};
})();
