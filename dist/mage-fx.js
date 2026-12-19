window.DaylessMageFX=(()=>{
  const tau=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n));
  function glow(c,x,y,r,color,alpha){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();}
  function star(c,x,y,r,alpha){c.save();c.globalAlpha*=alpha;c.translate(x,y);c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(r*.15,-r*.15,r,0);c.quadraticCurveTo(r*.15,r*.15,0,r);c.quadraticCurveTo(-r*.15,r*.15,-r,0);c.quadraticCurveTo(-r*.15,-r*.15,0,-r);c.fillStyle='#fff6d5';c.fill();c.restore();}
  // Shift uniformly scaled strips; the painted silhouette moves without stretching its axes.
  function flowingTexture(c,image,id,x,y,size,time,amplitude,speed){
    const cell=image.naturalWidth/2,rows=32;
    c.save();c.translate(x,y);
    for(let i=0;i<rows;i++){
      const u=i/rows,sh=Math.min(cell-i*cell/rows,cell/rows+1),shift=Math.sin(time*speed-u*9)*amplitude*(1-u);
      c.drawImage(image,id%2*cell,Math.floor(id/2)*cell+i*cell/rows,cell,sh,-size/2+shift,-size/2+u*size,size,sh*size/cell);
    }c.restore();
  }
  const ease=t=>1-(1-clamp(t))**3;
  function wash(c,x,y,w,h,color,alpha){
    if(w<=0||h<=0||alpha<=0)return;
    c.save();c.translate(x,y);c.scale(w,h);glow(c,0,0,1,color,alpha);c.restore();
  }
  function fill(c,color){c.fillStyle=color;c.fill();}
  function line(c,color,width){c.strokeStyle=color;c.lineWidth=width;c.stroke();}
  function flare(c,x,y,r,color){
    glow(c,x,y,r*2.1,color,.66);wash(c,x,y,r*3,r*.17,'#efffff',.96);
    star(c,x,y,r*.75,1);
  }
  // Trace the path the tip actually took. The taper widens just behind the tip.
  function trail(c,path,time,length,width,color,steps=18){
    const points=[];
    for(let j=0;j<=steps;j++)points.push(path(time-length*j/steps));
    c.beginPath();
    for(const side of [1,-1])for(let i=0;i<=steps;i++){
      const j=side>0?i:steps-i,p=points[j],a=points[Math.max(0,j-1)],b=points[Math.min(steps,j+1)];
      const dx=b[0]-a[0],dy=b[1]-a[1],u=j/steps,k=side*width*Math.sin(u*Math.PI)**.7*(1-u*.76)/(Math.hypot(dx,dy)||1);
      c.lineTo(p[0]-dy*k,p[1]+dx*k);
    }
    const g=c.createLinearGradient(...points[0],...points[steps]);
    g.addColorStop(0,'#f1fffb');g.addColorStop(.35,color);g.addColorStop(1,color.slice(0,7)+'00');fill(c,g);
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    line(c,g,.9);
  }
  function seed(c,x,y,size,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
    glow(c,0,0,39,'#47ffb6',.7);glow(c,5,0,23,'#bcff83',.8);
    c.beginPath();c.moveTo(16,0);c.quadraticCurveTo(4,-4,-1,-10);c.lineTo(-15,0);c.lineTo(-1,10);c.quadraticCurveTo(4,4,16,0);
    fill(c,'#afff7f');line(c,'#edffd0',1);
    c.beginPath();c.moveTo(-19,0);c.lineTo(-2,-6);c.lineTo(8,0);c.lineTo(-2,5);c.lineTo(-8,0);c.lineTo(-2,-2);c.lineTo(1,0);line(c,'#309d72',2.4);line(c,'#fafed1',1.1);
    wash(c,5,0,23,8,'#ebff98',.64);star(c,12,0,6,1);c.restore();
  }
  // The shell turns in flight, then splits along the same seams on contact.
  const crust=[
    [-.68,-.59,-.39,-.85,.19,-.92,.07,-.73,.12,-.43,-.23,-.16,-.36,-.5],
    [.29,-.9,.74,-.58,.92,-.26,.6,-.31,.5,-.16,.17,-.41],
    [.95,-.16,.9,.26,.58,.74,.29,.61,.18,.26,.29,.06,.61,-.22],
    [.51,.8,.04,.95,-.38,.84,-.2,.61,.09,.35,.18,.65],
    [-.48,.79,-.84,.41,-.96,-.02,-.62,.06,-.29,-.08,-.05,.25,-.22,.53],
    [-.94,-.13,-.73,-.54,-.47,-.4,-.36,-.14,-.58,-.08]
  ];
  function fireCore(c,r,spin,split=0){
    c.save();c.rotate(spin);c.scale(r,r);
    const molten=c.createRadialGradient(-.25,-.25,0,0,0,1);
    molten.addColorStop(0,'#fffbd0');molten.addColorStop(.66,'#ffbf39');molten.addColorStop(1,'#ff5320');
    c.save();c.globalAlpha*=1-split;
    c.beginPath();c.arc(0,0,1,0,tau);fill(c,molten);line(c,'#fff4a3',.085);c.restore();
    for(const p of crust){
      c.save();c.translate(p[2]*split*.66,p[3]*split*.66);c.rotate(p[0]*split*.41);
      c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      c.closePath();fill(c,p[1]<0?'#853020':'#571a12');line(c,'#f66a21',.046);
      c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.lineTo(p[4],p[5]);c.lineTo(p[2]*.71,p[3]*.71);fill(c,'#ee4b17aa');
      c.restore();
    }
    c.restore();
  }
  function fireSparks(c,t,r,n){
    c.save();c.globalAlpha*=1-t;
    for(let i=0;i<n;i++){
      const q=2.4*i,d=r*(.17+ease(t)*(.84+.47*Math.sin(i*7))),x=Math.cos(q),y=Math.sin(q);
      c.beginPath();c.ellipse(d*x,d*y+r*(.4*t*t-.24*t),r*(.032+.09*(1-t)),1.3,q,0,tau);
      fill(c,i%3?'#ffde74':'#ff6931');
    }
    c.restore();
  }
  function fireCast(c,x,y,t,dir,reduced=false){
    const r=32*(.35+.65*ease(t*3));
    c.save();c.translate(x,y);c.scale(dir,1);c.globalAlpha*=clamp((1-t)*1.7);
    glow(c,0,0,r*1.55,'#ff4016',.85);glow(c,0,0,r,'#ffca26',1);
    wash(c,6,0,r*1.24,r*.16,'#fff7a5',1);star(c,0,0,r*.56,1);
    fireSparks(c,t,r,reduced?5:15);c.restore();
  }
  function orb(c,a,reduced=false){
    const t=a.maxLife-a.life,spread=a.spread||0,speed=Math.abs(a.vx||390),head=a.x+a.w/2;
    const dist=a.originX==null?t*speed:Math.max(0,(head-a.originX)*a.dir-(a.tipX??40));
    const height=d=>-(a.tipH??24)-15*ease(d/95)+spread*(18*ease(d/65)+3*Math.sin(d*.024))+2*Math.sin(d*.04);
    const y=height(dist),r=(a.group?.bolts>1?8.4:12.5)*(1+.055*Math.sin(t*23)),length=Math.min(dist,speed*.31);
    c.save();c.translate(head,a.laneY);c.scale(a.dir,1);c.globalAlpha*=clamp(a.life/.09)*(a.talentEcho?.6:1);
    if(!reduced)for(let i=0;i<8;i++){
      const u=(t*3+i*.618)%1,d=u*length;
      wash(c,-d,height(dist-d)+Math.sin(i*7)*r-u*10,r*(1+u),r*1.4,'#33121a',.74*Math.sin(u*Math.PI));
      glow(c,-d,height(dist-d),r*1.9,'#ff4515',.63*(1-u));
    }
    glow(c,0,y,r*3.7,'#ff4d13',.87);
    // Taper each flame along the actual fan trajectory, even at point blank.
    if(length>0)for(const [w,color] of [[1.42,'#f52d0c'],[1.06,'#ff7e16'],[.7,'#ffdd4c'],[.34,'#ffffcd']]){
      const g=c.createLinearGradient(0,0,-length,0);
      g.addColorStop(0,color);g.addColorStop(.38,color+'dd');g.addColorStop(1,color+'00');
      c.beginPath();
      for(const side of [1,-1])for(let i=0;i<=12;i++){
        const u=side>0?i/12:1-i/12,d=u*length,q=19*u-28*t+side*w*3;
        const width=r*w*(1-u)**.7*(1+.28*Math.sin(q)+.18*Math.cos(2.4*q));
        const py=height(dist-d)+side*width+u*4*Math.sin(q);
        c.quadraticCurveTo(-d+side*5,py+side*width*.22,-d,py);
      }
      fill(c,g);
    }
    for(let i=0;i<(reduced?5:17);i++){
      const u=(t*3.2+i*.618)%1,d=u*length,dy=Math.sin(i*11+u*2)*r*(1+u)-7*u;
      c.beginPath();c.ellipse(-d,height(dist-d)+dy,4*(1-u),1.5*(1-u),-.15,0,tau);
      fill(c,i%4===0?'#461820':i%2?'#ffde64':'#ff5722');
    }
    c.translate(0,y);glow(c,0,0,r*1.95,'#ffc936',1);
    fireCore(c,r,t*8+spread);c.restore();
  }
  function fireBurst(c,x,y,t,r,reduced=false){
    const rise=ease(t*2.3),size=r*(.17+.59*rise),split=ease((t-.18)*2.6),power=1-t;
    c.save();c.translate(x,y);c.globalAlpha*=clamp(power*2);
    glow(c,0,0,r*1.45,'#ff4115',power);
    if(!reduced)for(let i=0;i<14;i++){
      const q=2.4*i,d=r*(.26+rise*(.54+.36*Math.sin(i*5))+.51*t),ash=r*.045*power;
      const dx=d*Math.cos(q),dy=d*Math.sin(q)+r*(t*t*.59-t*.29);
      glow(c,dx,dy,r*.31,'#411815',split*.49);
      c.beginPath();c.ellipse(dx,dy,ash,ash*.54,q+t*7,0,tau);fill(c,'#4d1815');
    }
    c.save();c.globalAlpha*=power;
    for(let i=0;i<2;i++){
      c.beginPath();c.arc(0,0,r*(.25+.83*ease(t*2.6)-i*.14),0,tau);
      line(c,'#ff451c',5*power);line(c,i?'#ff8d25':'#ffde75',1.6*power);
    }
    c.restore();
    c.save();c.globalAlpha*=clamp((.72-t)*4);
    fireCore(c,size,t*1.9,split);
    glow(c,0,0,size*1.35,'#ffffbb',clamp(1-t*4));
    c.restore();
    glow(c,0,0,r,'#ff791b',clamp((.67-t)*3));
    glow(c,0,0,r*.68,'#fff7ac',clamp((.55-t)*4));
    for(let i=0;i<(reduced?8:16);i++){
      const q=i*2.4,d=size*(.52+.67*split+.19*Math.sin(i*8)),x=Math.cos(q)*d,y=Math.sin(q)*d-t*r*.19;
      const w=r*(.29+.12*Math.cos(i*8))*rise*power;
      glow(c,x,y,w*2,'#ff4c15',.92);
      c.save();c.translate(x,y);c.rotate(q+.52*Math.sin(i*9+t*13));c.scale(w,w);
      c.beginPath();c.moveTo(-1,-.56);c.quadraticCurveTo(.16,-1.6,.94,-.64);c.lineTo(.56,-.65);
      c.quadraticCurveTo(1.54,.12,1.6,.54);c.quadraticCurveTo(.93,.17,.42,.27);
      c.quadraticCurveTo(.92,.59,1.1,1);c.bezierCurveTo(.27,.65,-1.25,.95,-1,-.56);
      fill(c,'#ff671ccb');
      c.beginPath();c.moveTo(-.8,-.23);c.quadraticCurveTo(-.29,-1,.71,-.07);c.quadraticCurveTo(.21,-.24,.08,.09);
      c.quadraticCurveTo(.59,.21,.63,.56);c.quadraticCurveTo(-.89,.5,-.8,-.23);fill(c,'#ffdf5edb');c.restore();
    }
    const flash=clamp(1-t*3);
    wash(c,0,0,r*1.5,r*.14,'#ffcf54',power);glow(c,0,0,r*.94,'#fff39b',flash);
    star(c,0,0,r*(.16+.42*flash),power);
    fireSparks(c,t,r,reduced?9:26);c.restore();
  }
  function seal(c,a,reduced=false){
    const t=a.maxLife-a.life,charge=clamp(t/a.delay),burst=clamp((t-a.delay)/(a.maxLife-a.delay));
    const r=Math.min(105,a.w/2)*ease(charge*2.5),power=1-burst;
    c.save();c.translate(a.x+a.w/2,a.laneY);c.globalAlpha*=clamp(a.life/.27)*(a.talentEcho?.72:1);
    wash(c,0,0,r*1.3,r*.45,'#66160e',.92);
    wash(c,0,0,r,r*.32,'#ff6713',.24+charge**3*.67);
    c.save();c.scale(1,.31);c.rotate(-t*1.6);
    c.beginPath();c.arc(0,0,r,0,tau);line(c,'#ab3516',6);line(c,'#ff9e27',2.8);
    c.beginPath();c.arc(0,0,r*.91,0,tau*charge);line(c,'#fff8ae',3);
    for(let i=0;i<6;i++){
      c.rotate(tau/6);c.beginPath();c.moveTo(0,0);c.lineTo(r*.41,r*.15);c.lineTo(r*.62,r*.09);c.lineTo(r*.86,r*.25);
      c.lineTo(r*.61,r*.16);c.lineTo(r*.39,r*.25);fill(c,'#ffe786');
    }
    c.restore();
    if(burst>0){
      const rise=ease(burst*3);
      wash(c,0,-5,r*1.3,25,'#fff299',power);
      for(let i=-2;i<=2;i++){
        const h=(105-22*Math.abs(i))*rise;
        const path=u=>[i*r*(.16+.23*u*u)+7*Math.sin(u*8-9*burst+i),-u*h];
        trail(c,path,1,1,20*power,'#ff5015');trail(c,path,1,1,10*power,'#ffde5d');
      }
      fireBurst(c,0,-r*.52*rise,burst,r*.76,reduced);
    }
    c.restore();
  }
  // A shard grows tip first. Two internal facets catch a different light from the rim.
  function shard(c,x,y,w,h,angle){
    if(h<=0)return;
    c.save();c.translate(x,y);c.rotate(angle);
    const g=c.createLinearGradient(0,0,0,-h);
    g.addColorStop(0,'#3c46aecc');g.addColorStop(.48,'#5eb5f5');g.addColorStop(1,'#f6ffff');
    c.beginPath();c.moveTo(-w,0);c.lineTo(-w*.75,-h*.69);c.lineTo(w*.2,-h);c.lineTo(w,-h*.71);c.lineTo(w*.73,-h*.09);c.lineTo(0,2);c.closePath();
    fill(c,g);line(c,'#d6f8ff',.85);
    c.beginPath();c.moveTo(-w,0);c.lineTo(-w*.75,-h*.69);c.lineTo(w*.2,-h);c.lineTo(-w*.18,-h*.63);c.lineTo(0,-h*.19);
    fill(c,'#e7faffb3');
    c.beginPath();c.moveTo(w*.2,-h);c.lineTo(w,-h*.71);c.lineTo(w*.73,-h*.09);c.lineTo(-w*.18,-h*.63);fill(c,'#606bd575');
    if(h>30){
      c.beginPath();c.moveTo(-w*.83,-h*.49);c.lineTo(w,-h*.71);c.lineTo(-w*.08,-h*.41);c.lineTo(w*.83,-h*.5);c.lineTo(-w*.92,-h*.27);fill(c,'#e0ffff70');
      wash(c,0,-h*.78,w*1.25,h*.42,'#e4ffff',.65);
    }
    c.beginPath();c.moveTo(0,-h*.19);c.lineTo(-w*.18,-h*.63);c.lineTo(w*.2,-h);line(c,'#ffffff',1);
    c.restore();
  }
  function roots(c,a){
    // The staff relic pulses three times over the same spore patch.
    const t=a.maxLife-a.life,p=t*2%1,r=a.w*.5*ease(t/.18);
    c.save();c.translate(a.x+a.w/2,a.laneY);c.globalAlpha*=clamp(a.life/.23);
    wash(c,0,-3,r*1.38,25,'#138465',.9);
    c.beginPath();c.ellipse(0,0,r*(.36+.64*ease(p)),r*.26,0,0,tau);line(c,'#9dffba',2*(1-p)+.3);
    for(let i=0;i<13;i++){
      const u=(t*1.32+i*.618)%1,q=i*2.4+t,dx=Math.cos(q)*r*(.5+u*.34),dy=Math.sin(q)*12-u*54;
      const k=Math.sin(u*Math.PI);
      if(i%3===0)seed(c,dx,dy,.4*k,q-1.5);
      else{glow(c,dx,dy,8,'#57ffac',k);star(c,dx,dy,3*k,k);}
    }
    c.restore();
  }
  function frozen(c,e){
    const r=Math.min(27,e.w*.48);
    c.save();c.translate(e.x+e.w/2,e.y+e.h);c.globalAlpha*=clamp(e.frozen/.2);
    wash(c,0,-r,r*1.8,r*1.66,'#83dcff',.6);
    for(let i=-2;i<=2;i++)shard(c,i*r*.34,0,r*.24,r*(.52+.32*Math.abs(i)),i*.18);
    star(c,-r,-r*1.13,4+Math.sin(e.animTime*11),.9);c.restore();
  }
  function rubble(c,x,y,r,angle,i){
    const tip=-.18+.38*Math.sin(i*7),rock=i%3;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r*(.66+.24*Math.sin(i*4.6)));
    c.beginPath();c.moveTo(-1,.2);c.lineTo(-.73,-.61);c.lineTo(tip,-1);c.lineTo(.71,-.63);c.lineTo(1,.14);c.lineTo(.43,.78);c.lineTo(-.56,.7);c.closePath();
    fill(c,rock?'#654942':'#754528');line(c,'#422b24',.13);
    c.beginPath();c.moveTo(-1,.2);c.lineTo(-.73,-.61);c.lineTo(tip,-1);c.lineTo(.71,-.63);c.lineTo(.19,.32);c.lineTo(-.5,.42);
    fill(c,rock===1?'#ae8b71':rock?'#928279':'#ad6f41');
    c.beginPath();c.moveTo(-.73,-.61);c.lineTo(tip,-1);c.lineTo(.71,-.63);c.lineTo(.04,-.34);
    fill(c,rock?'#d9b992':'#e6a45c');c.restore();
  }
  function crater(c,f){
    const age=f.maxLife-f.life,scale=Math.min(1.18,Math.sqrt(f.radius/84)),open=.42+.58*ease(age/.14);
    c.save();c.translate(f.x,f.y);c.scale(scale,scale);c.globalAlpha*=clamp(f.life/.56);c.lineJoin='round';
    c.save();c.scale(open,open);
    wash(c,0,4,114,36,'#311d19',.95);
    function layer(w,h,y,color){
      c.beginPath();
      for(let i=0;i<36;i++){
        const q=i*tau/36,k=1+.054*Math.sin(i*8)+.045*Math.cos(i*4.9);
        c.lineTo(Math.cos(q)*w*k,y+Math.sin(q)*h*k);
      }
      c.closePath();fill(c,color);
    }
    layer(87,24,0,'#593528');
    layer(83,22,-2,'#b07647');
    const wall=c.createLinearGradient(0,-19,0,17);
    wall.addColorStop(0,'#925537');wall.addColorStop(.42,'#472821');wall.addColorStop(1,'#a6693f');
    layer(65,18,-1,wall);line(c,'#42251d',1.5);
    for(let i=0;i<18;i++){
      const q=i*Math.PI/18,x=62*Math.cos(q),y=-17*Math.sin(q),d=4+4*Math.sin(i*5)**2;
      c.beginPath();c.moveTo(x,y);c.lineTo(x*.86,y+d+3);c.lineTo(x-d,y+2);fill(c,i%2?'#c385514d':'#3b1e1ca8');
    }
    layer(54,11,5,'#815036');layer(46,8,6,'#99633e');
    for(let i=0;i<42;i++){
      const q=i*2.4,k=Math.sqrt(i/42),x=48*Math.cos(q)*k,y=5+10*Math.sin(q)*k;
      if(i%4===0)rubble(c,x,y,2+i%5,-.4*Math.cos(i),i);
      else{c.beginPath();c.ellipse(x,y,1+i%3,.77,Math.sin(i)*.24,0,tau);fill(c,i%3?'#5f3729':'#ce9357');}
    }
    for(let i=0;i<32;i++){
      const q=i*tau/32+.04*Math.sin(i*4),x=Math.cos(q),y=Math.sin(q),r=4+6*Math.sin(i*4.1)**2;
      rubble(c,x*(73+r*.4),y*20-3,r,x*.51,i);
      rubble(c,x*(61+r*.7)+3,y*18-1,r*.49,-y*.49,i+1);
    }
    c.restore();
    const burst=clamp(1-age/.32),dust=clamp(1-age/.79);
    wash(c,0,-5,74,29,'#ff8b34',clamp(1-age/.95));
    if(burst){
      const r=105-82*burst*burst;
      wash(c,0,-11,112,86,'#ffb041',burst);wash(c,0,-6,99,32,'#fff5bd',burst);
      c.save();c.globalAlpha*=burst;
      c.beginPath();c.ellipse(0,0,r,r*.25,0,0,tau);line(c,'#ffe2a1',burst*3);c.restore();
    }
    if(dust)for(let i=0;i<18;i++){
      const q=i*2.4,k=1-dust,r=(72+i%5*9)*ease(k*1.7),x=Math.cos(q)*r,y=Math.sin(q)*r*.19-(17+i%5*12)*k;
      wash(c,x,y,17+24*k,14+28*k,i%3?'#b67d50':'#e9b977',.88*dust);
      wash(c,x,y-8,14+10*k,8+14*k,'#ffe0a5',.46*dust);
    }
    // The same chips remain on the rim after a short bounce.
    for(let i=0;i<26;i++){
      const q=i*2.4,duration=.39+.075*(i%6),t=clamp(age/duration),bounce=clamp((age-duration)/.14);
      const h=620*(duration**2*t*(1-t)+.14**2*bounce*(1-bounce));
      const d=(78+24*Math.sin(i*9)**2)*(.17+.78*t+.05*bounce),x=Math.cos(q)*d,y=Math.sin(q)*d*.26;
      const r=2.4+i%7;
      c.beginPath();c.ellipse(x,y+2,r*1.21,r*.34,0,0,tau);fill(c,'#3a211e66');
      rubble(c,x,y-r*.32-h,r,Math.cos(i)*.42+(1-t)*Math.sin(i*9)*6,i);
    }
    c.restore();
  }
  function meteor(c,a,image){
    const age=a.maxLife-a.life;
    if(age>=a.delay)return;
    const fall=(age/a.delay)**2,dx=a.impactX-a.startX,dy=a.impactY-a.startY;
    c.save();c.translate(a.startX+dx*fall,a.startY+dy*fall);c.rotate(Math.atan2(dy,dx));
    wash(c,-27,0,107,49,'#ff7724',.55);
    for(let i=-1;i<=1;i++){
      const y=i*18,tip=y+8*Math.sin(age*29+i*4),x=-129+i*i*24+11*Math.cos(age*24+i*3);
      const g=c.createLinearGradient(-15,0,x,0);
      g.addColorStop(0,'#ffeb93');g.addColorStop(.55,'#ff8525ca');g.addColorStop(1,'#ff532400');
      c.beginPath();c.moveTo(-4,y-11);c.bezierCurveTo(-51,y-20,-56,tip+5,x,tip);c.bezierCurveTo(-86,tip+16,-54,y+5,-4,y+12);fill(c,g);
    }
    if(image?.naturalWidth){
      c.save();c.rotate(-Math.PI/4);
      flowingTexture(c,image,3,-24,-26,145,age,3.1,29);c.restore();
    }else rubble(c,0,0,30,age*4,1);
    for(let i=0;i<17;i++){
      const u=(age*3.7+i*.618)%1,x=-12-u*115,y=Math.sin(i*18+u*1.7)*(28+21*u);
      glow(c,x,y,5,'#ff982e',1-u);
      c.beginPath();c.ellipse(x,y,5*(1-u),1-u,0,0,tau);fill(c,'#ffdc81');
    }
    c.restore();
  }
  function recover(c,f,x,y){
    const {mana,heal,shield}=f.branch,t=1-f.life/f.maxLife;
    c.save();c.translate(x,y);c.globalAlpha*=clamp((1-t)*4);
    for(const side of [-1,1]){
      if(side<0?!mana:!heal)continue;
      const color=side<0?'#58bfff':'#95ff9f',u=ease(t/.93);
      const path=v=>[(f.x-x)*(1-v)+side*12*Math.sin(v*Math.PI),(f.y-y)*(1-v)-(52+side*18)*Math.sin(v*Math.PI)];
      trail(c,path,u,Math.min(.28,u),7,color);
      const [px,py]=path(u);flare(c,px,py,12,color);glow(c,px,py,17,color,.66);
    }
    if(shield){
      const r=(shield>=.15?51:43)*ease(t*4),chain=f.skill===1;
      wash(c,0,0,r,r,chain?'#69a8ff':'#ffb54c',.34);
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        c.beginPath();c.moveTo(0,r);c.bezierCurveTo(r,r*.55,r,-r*.28,r*.79,-r*.68);
        c.quadraticCurveTo(r*.34,-r*.72,0,-r*.93);line(c,chain?'#b7dbff':'#ffeb9d',2);
        const h=r*(.5-t),z=r*.79;
        c.beginPath();c.moveTo(z,h-15);c.lineTo(z-6,h+2);c.lineTo(z+4,h-2);c.lineTo(z-2,h+15);
        line(c,chain?'#bdedff':'#ffeb9d',2);flare(c,z,h,9,chain?'#8bdaff':'#ffcd65');
        c.restore();
      }
    }
    c.restore();
  }
  return {orb,seal,fireCast,fireBurst,roots,frozen,meteor,crater,recover};
})();
