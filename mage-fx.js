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
  function orb(c,a){
    const t=a.maxLife-a.life,spread=a.spread||0,speed=Math.abs(a.vx||390),head=a.x+a.w/2;
    const dist=a.originX==null?t*speed:Math.max(0,(head-a.originX)*a.dir-(a.tipX??40));
    const path=age=>{
      const d=Math.max(0,dist-(t-age)*speed),u=clamp(d/95);
      const gap=spread*(18*ease(d/65)+3*Math.sin(d*.024));
      return [d-dist,-(a.tipH??24)-15*ease(u)+gap+2*Math.sin(d*.04)];
    };
    const [x,y]=path(t),size=a.group?.bolts>1?.66:.86;
    c.save();c.translate(head,a.laneY);c.scale(a.dir,1);c.globalAlpha*=clamp(a.life/.09)*(a.talentEcho?.6:1);
    if(spread<=0&&t<.115)flare(c,-dist,-(a.tipH??24),9*(1-t/.115),'#70ffd1');
    trail(c,path,t,.16,8*size,'#48e7ab');
    for(let i=0;i<7;i++){
      const u=(i*.618+2*t)%1,[px,py]=path(t-u*.18);
      star(c,px,py+Math.sin(u*7+i)*9,2.6*(1-u),clamp(dist/35)*(1-u));
    }
    seed(c,x,y,size*(1+.06*Math.sin(t*23)),Math.atan2(y-path(t-.018)[1],speed*.018));
    if(a.group?.bind||a.group?.evo===2)wash(c,x,y,20,11,'#82eaff',.8);
    c.restore();
  }
  function seal(c,a){
    const t=a.maxLife-a.life,charge=clamp(t/a.delay),burst=clamp((t-a.delay)/(a.maxLife-a.delay));
    const r=Math.min(105,a.w/2)*ease(charge*2.5),power=1-burst;
    c.save();c.translate(a.x+a.w/2,a.laneY);c.globalAlpha*=clamp(a.life/.27)*(a.talentEcho?.72:1);
    wash(c,0,0,r*1.34,r*.45,'#003946',.88);
    wash(c,0,0,r*1.15,r*.43,'#4affae',.22+charge**3*.62);
    c.save();c.scale(1,.31);c.rotate(t*.9);
    c.beginPath();c.arc(0,0,r,0,tau);line(c,'#146c58',5);line(c,'#87ffd0',2.8);
    c.beginPath();c.arc(0,0,r*.91,-Math.PI/2,-Math.PI/2+tau*charge);line(c,'#fff8b1',3);
    for(let i=0;i<5;i++){
      c.rotate(tau/5);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(r*.46,-r*.5,r*.75,-r*.03,r,0);
      c.quadraticCurveTo(r*.69,r*.03,r*.54,r*.22);c.quadraticCurveTo(r*.25,r*.36,0,0);
      fill(c,'#085944b0');line(c,'#66ffc1',1.7);
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(r*.68,-r*.14,r*.64,r*.24,r*.39,r*.12);c.quadraticCurveTo(r*.3,0,r*.46,0);line(c,'#b8ffab',2);
    }c.restore();
    if(t+1e-8>=a.delay){
      const rise=ease(burst*3);
      const flash=clamp(1-burst*5);
      wash(c,0,-4,r,18,'#faffbd',flash);
      if(flash)for(const side of [-1,1])flare(c,side*r*.56,-4,13*flash,'#96ffb8');
      c.save();c.globalAlpha*=power**2;
      c.beginPath();c.ellipse(0,0,r*(.38+.78*rise),r*(.12+.24*rise),0,0,tau);line(c,'#f6ffb8',2.5*power);
      c.restore();
      wash(c,0,0,r*1.35,27,'#31ffaf',power);wash(c,0,-39*rise,38,82*rise,'#96ffab',power);
      for(let i=-2;i<=2;i++){
        const h=(98-19*Math.abs(i))*rise;
        const path=u=>[i*r*(.16+.23*u*u),-u*h];
        trail(c,path,1,1,9*power,'#68ffc0');
        star(c,...path(1),5*power,.96);
      }
      for(let i=0;i<15;i++){
        const q=i*2.4,x=Math.cos(q)*r*(.24+burst*.73),y=Math.sin(q)*12-ease(burst)*(27+i%5*18);
        wash(c,x,y,1.9,12*power,'#c4ff83',.85);star(c,x,y,2+i%3,.93);
      }
    }
    c.restore();
  }
  // A shard grows tip first. Two internal facets catch a different light from the rim.
  function shard(c,x,y,w,h,angle,sea=false){
    if(h<=0)return;
    c.save();c.translate(x,y);c.rotate(angle);
    const g=c.createLinearGradient(0,0,0,-h);
    g.addColorStop(0,sea?'#057f7ba6':'#3c46aecc');g.addColorStop(.48,sea?'#074751':'#5eb5f5');g.addColorStop(1,sea?'#095961':'#f6ffff');
    c.beginPath();c.moveTo(-w,0);c.lineTo(-w*.75,-h*.69);c.lineTo(w*.2,-h);c.lineTo(w,-h*.71);c.lineTo(w*.73,-h*.09);c.lineTo(0,2);c.closePath();
    fill(c,g);line(c,sea?'#309890':'#d6f8ff',.85);
    c.beginPath();c.moveTo(-w,0);c.lineTo(-w*.75,-h*.69);c.lineTo(w*.2,-h);c.lineTo(-w*.18,-h*.63);c.lineTo(0,-h*.19);
    fill(c,sea?'#1fbbb594':'#e7faffb3');
    c.beginPath();c.moveTo(w*.2,-h);c.lineTo(w,-h*.71);c.lineTo(w*.73,-h*.09);c.lineTo(-w*.18,-h*.63);fill(c,sea?'#022d42ab':'#606bd575');
    if(!sea&&h>30){
      c.beginPath();c.moveTo(-w*.83,-h*.49);c.lineTo(w,-h*.71);c.lineTo(-w*.08,-h*.41);c.lineTo(w*.83,-h*.5);c.lineTo(-w*.92,-h*.27);fill(c,'#e0ffff70');
      wash(c,0,-h*.78,w*1.25,h*.42,'#e4ffff',.65);
    }
    c.beginPath();c.moveTo(0,-h*.19);c.lineTo(-w*.18,-h*.63);c.lineTo(w*.2,-h);line(c,sea?'#72fdd385':'#ffffff',1);
    c.restore();
  }
  function roots(c,a){
    if(!a.gearProc)return frost(c,a);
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
  // The advancing front and receding tail also define the contact window.
  function mistSpan(a){
    const t=a.maxLife-a.life,tip=a.tipX??40;
    return {front:tip+(a.w-tip)*clamp((t-.04)/.15),back:a.w*clamp((t-.32)/.36)};
  }
  function frost(c,a){
    const t=a.maxLife-a.life,{front,back}=mistSpan(a),tip=a.tipX??40;
    if(front<=tip)return;
    const start=Math.max(tip,back),length=front-start;
    const h=a.tipH??(24+15*clamp((t-.13)/.055));
    const center=u=>-h+(h-36)*u+3*Math.sin(6*u-t*19)*u;
    c.save();c.translate(a.originX??a.x,a.laneY);c.scale(a.dir,1);
    c.globalAlpha*=clamp(a.life/.23)*clamp((t-.04)/.06)*(a.talentEcho?.62:1);
    if(t<.34)flare(c,tip,-h,8*clamp((.34-t)/.06),'#79e7ff');
    for(let i=0;i<15;i++){
      const u=(i*.618+t*2.4)%1,r=(5+20*u)*(.87+.13*Math.sin(i*9+t*26));
      const x=start+Math.max(0,length-r)*u;
      const y=center(u)+Math.sin(i*3.6+t*12)*r*.66;
      wash(c,x,y,r*1.24,r*1.16,'#48baff',.6);
      wash(c,x-r*.32,y-r*.24,r*1.25,r*.95,'#dafaff',.74);
    }
    for(let i=-1;i<=1;i++){
      const path=u=>[start+length*u,center(u)+u*(i*13+6*Math.sin(9*u-t*24+i))];
      trail(c,path,1,1,i===0?5:2.4,'#b9faff');
    }
    for(let i=0;i<5;i++){
      const u=(i*.21+2.15*t)%1,r=3+u*10,side=i%2?1:-1;
      const x=start+u*length,y=center(u)+side*u*17;
      c.save();c.translate(x,y);c.scale(1,side);c.globalAlpha*=Math.sin(u*Math.PI)*.78;
      trail(c,v=>[Math.cos(v*5)*(1-v)*r,Math.sin(v*5)*(1-v)*r],1,1,1.5,'#c0edff');
      c.restore();
    }
    for(let i=0;i<17;i++){
      const u=(i*.618+t*3.5)%1,x=start+u*length,y=center(u)+Math.sin(i*17)*u*32;
      if(i%3===0)star(c,x,y,1.4+u*2,.93);
      else wash(c,x,y,6,1.3,'#f1ffff',.96);
    }
    c.restore();
  }
  function iceSpike(c,a){
    const t=a.maxLife-a.life,rise=ease((t-a.delay+.024)/.089);
    c.save();c.translate(a.x+a.w/2,a.laneY);c.globalAlpha*=clamp(a.life/.22);
    wash(c,0,0,35,10,'#87eaff',ease(t/.13));
    if(rise>0){
      for(const i of [-1,1,0])shard(c,i*11,0,i?7:11,i?39*ease((t-a.delay)/.115):65*rise,i*.35);
      const u=clamp((t-a.delay)/.37);
      wash(c,0,-2,41,13,'#ebffff',clamp(1-5*u));
      for(let i=0;i<9;i++)star(c,Math.cos(i*2.4)*(15+u*23),-rise*(9+i*3)-41*u,3*(1-u),.95);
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
  function surge(c,t,x,y,size){
    // Crown of water with an uneven rim. Spray follows separate ballistic arcs.
    if(t<=0||t>=1)return;
    const height=Math.sin(Math.PI*t**.65),radius=(.22+.78*ease(t))*size*.78;
    c.save();c.translate(x,y);c.globalAlpha*=clamp((1-t)*2.5);
    wash(c,0,-size*.2,radius*1.5,size*.84,'#01ebda',height*.88);
    for(let i=0;i<13;i++){
      const f=Math.sin(i*13.9),k=1-Math.abs(f)*.46,dx=f*radius,h=size*height*k*(.54+.53*Math.sin(i*3.47)**2);
      const tip=dx*(1.2+t*.3)+Math.cos(i*3)*9;
      const curl=8*Math.sin(i*11+t*6),neck=tip-curl;
      c.beginPath();c.moveTo(dx*.45-12,1);c.bezierCurveTo(dx-11,-h*.47,neck-14,-h*.36,neck,-h*.73);
      c.bezierCurveTo(neck+5,-h*.86,tip-7,-h*.97,tip,-h);
      c.bezierCurveTo(tip+5,-h*.86,neck,-h*.8,neck+4,-h*.7);
      c.bezierCurveTo(neck+8,-h*.44,dx*.72+13,-h*.43,dx*.67+15,0);
      const g=c.createLinearGradient(0,0,0,-h);g.addColorStop(0,'#006c72aa');g.addColorStop(.55,'#16e4d7c4');g.addColorStop(1,'#ecfff9');fill(c,g);
      wash(c,neck,-h*.76,8,12,'#58ffdf',.48);
      c.beginPath();c.arc(tip,-h-3-t*9,1.4+i%2,0,tau);fill(c,'#67ffe6');
      const py=-size*(.55+i%4*.27)*4*t*(1-t);
      c.beginPath();c.ellipse(dx*1.23,py,1.4,2+i%3,f*.9,0,tau);fill(c,'#abfff3');
    }
    for(let i=0;i<27;i++){
      const q=i*5.1,dx=Math.sin(q)*radius*1.2,dy=-size*(.15+Math.sin(i)**2)*height;
      c.beginPath();c.arc(dx,dy,.9+i%3*.44,0,tau);line(c,'#9bffebbb',1);
    }
    wash(c,0,-5,radius,21,'#c3ffea',height);c.restore();
  }
  function waterImpact(c,age,radius){
    const hit=clamp(1-age/.135),spread=ease(age/.34),fade=clamp(1-age/.6);
    const r=radius*(.34+.96*spread);
    wash(c,0,0,r*1.4,32,'#42ffe9',fade);
    wash(c,0,-8,118,68,'#dafffb',hit);
    c.save();c.globalAlpha*=fade;
    c.beginPath();c.ellipse(0,-2,r,r*.23,0,0,tau);fill(c,'#0a8e9d8c');
    for(let i=0;i<3;i++){
      const w=r*(1-i*.24),q=age*8+2.4*i;
      c.beginPath();c.ellipse(0,-2,w,w*.22,0,q,q+4.8);line(c,'#8efdf1',3.8-i);
    }
    c.restore();
    c.beginPath();c.ellipse(0,0,r,r*.23,0,0,tau);line(c,'#b6fff3',.7+4*fade);
    if(hit>0){
      c.beginPath();c.ellipse(0,-9*hit,40+33*(1-hit),9+15*hit,0,0,tau);fill(c,'#b2ffef');
      wash(c,0,-6,124,9,'#fffde2',hit);
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      for(let i=0;i<3;i++){
        const u=clamp((age-i*.018)/.34);
        if(!u||u>=1)continue;
        const x=(radius+36-i*19)*ease(u),y=-(40+21*i)*4*u*(1-u);
        const path=v=>[x*v,3+y*v*v+9*v*(1-v)];
        c.save();c.globalAlpha*=clamp((1-u)*3);
        c.beginPath();c.moveTo(0,0);
        c.bezierCurveTo(x*.5,5,x*.57,y-8,x,y);
        c.quadraticCurveTo(x+14,y+5,x+12,y+15);
        c.bezierCurveTo(x+4,y,x*.74,y*.7,x*.83,0);
        const g=c.createLinearGradient(0,0,0,y);
        g.addColorStop(0,'#007685a3');g.addColorStop(.65,'#14d7c8');g.addColorStop(1,'#f0fffc');
        fill(c,g);line(c,'#71f8ed',1.3);
        trail(c,path,1,1,(10-i*2)*(1-u),'#68fff3');
        c.restore();
        star(c,x,y,5*(1-u),1-u);
      }
      c.restore();
    }
    for(let i=0;i<25;i++){
      const u=clamp(age/(.28+i%7*.057));
      if(u>=1)continue;
      const q=i*2.4,d=(.24+u)*(radius+Math.sin(i*13)*39),x=d*Math.cos(q);
      const y=d*Math.sin(q)*.22-(34+i%5*17)*4*u*(1-u);
      c.beginPath();c.ellipse(x,y,1.8,3+i%3,-Math.cos(q)*(1-2*u),0,tau);
      fill(c,i%3?'#a4fff5':'#34c4cd');
    }
  }
  function tornado(c,a,front=false){
    const t=a.maxLife-a.life,age=t-a.travelTime,x=a.x+a.w/2,s=.63*Math.min(1.16,Math.sqrt(a.w/116));
    const until=a.slamAt-t,landed=until<=1e-8,end=clamp(-until/(a.maxLife-a.slamAt));
    const dir=a.dir,dist=Math.max(0,(x-(a.originX??x))*dir/s),open=ease((age+.11)/.28);
    const g=a.group||{},ice=g.evo===2||g.freeze;
    c.save();c.translate(x,a.laneY??a.y+a.h);c.scale(dir*s,s);c.globalAlpha*=clamp(a.life/.29);
    if(a.talentEcho){
      // Separate the simultaneous card, talent and evolution wakes around the same hit centre.
      const q=t*3.9+(a.echoIndex-1)*tau/3,dx=Math.cos(q)*(22+54*open),dy=Math.sin(q)*(8+13*open);
      if((dy>0)===front){
        c.translate(dx,dy);c.globalAlpha*=clamp(t/.11);
        const h=(37+open*(g.evo===1?55:28))*(1-ease(end*4));
        for(let i=0;i<3;i++){
          const spin=t*9+i*tau/3;
          trail(c,u=>[Math.cos(spin+u*6)*(12+u*20),-u*h+8*Math.sin(spin+u*6)],1,1,7,ice?'#86cfffbb':'#3ddbc6cf');
        }
        wash(c,0,-h,30,20,'#1cbfa2',.82);flare(c,0,-h,13,'#acfff6');
        surge(c,end,0,0,63);
      }
      c.restore();return;
    }
    if(!front){
      // Plant both edges of the wake in world space so the wave leaves them behind.
      if(age<.78){
        c.save();c.globalAlpha*=clamp((.78-age)/.65)*clamp(t/.09);
        wash(c,-dist*.5,0,dist*.66,25,'#003b4c',.94);
        for(const side of [-1,1])for(let i=Math.max(0,Math.floor((dist-295)/21));i*21<dist;i++){
          const dx=i*21-dist,k=ease(-dx/41)*clamp(1+dx/295-Math.max(0,age)*.49),py=side*(11+3*Math.sin(i));
          wash(c,dx,py,23,10,'#00e4be',.43*k);
          shard(c,dx,py,10*k,k*(20+29*Math.sin(i*4+side)**2),.43+side*.15,!g.frostTide);
        }
        for(let i=0;i<3;i++){
          const path=u=>[-Math.min(dist,184)*u,-5-37*(1-u)**3+Math.sin(12*u+t*24+i)*6+i*5];
          trail(c,path,0,-1,4,'#59efdf');
        }
        c.restore();
      }
      if(age<.25){
        c.save();c.globalAlpha*=clamp(t/.08)*clamp((.25-age)/.3);
        for(let i=0;i<2;i++)surge(c,(t*(g.swift?4:3.2)+i*.5)%1,-i*23,0,(g.empowered?118:95)-17*i);
        for(let i=0;i<8;i++){
          const u=(t*2.55+i*.618)%1,px=18-78*u,h=Math.sin(u*Math.PI)*(44+i%4*17);
          c.beginPath();c.moveTo(px-8,3);c.lineTo(px+h*.4,-h);c.lineTo(px+7,0);
          const g=c.createLinearGradient(px,0,px,-h);g.addColorStop(0,'#078f93');g.addColorStop(.52,'#23f9d8');g.addColorStop(1,'#edfffb');fill(c,g);
          wash(c,px+h*.22,-h*.6,13,37,'#5fffd7',.77);
        }
        flare(c,8,-33,24,'#aefff3');wash(c,7,-34,57,54,'#7effe5',.6);c.restore();
      }
    }
    if(open>0){
      const radius=a.w/(2*s)*open,smash=ease(end*4);
      if(!front){
        wash(c,0,0,radius*1.49,51,'#006458',.92);
        c.beginPath();c.ellipse(0,0,radius,radius*.28,0,0,tau);fill(c,'#042d3be3');
        for(let i=0;i<4;i++){
          const q=i*tau/4+t*4;
          trail(c,u=>[Math.cos(u+q)*radius*u*.34,Math.sin(u+q)*radius*u*.086],2.7,2.6,3,'#06bdb8aa');
        }
        wash(c,0,-4,radius*.68,19,'#0bebcf',.53);
        if(until<.34&&!landed){
          const focus=clamp(until/.34);
          c.beginPath();c.ellipse(0,0,radius*(.26+focus),radius*(.07+.24*focus),0,0,tau);line(c,'#aefff0',1+3*(1-focus));
          wash(c,0,-2,65,20,'#001b2b',1-focus);
        }
        if(g.bind||g.swift)for(let i=0;i<5;i++){
          const q=i*tau/5-t*5,u=(t*1.7+i*.4)%1;
          const path=v=>[Math.cos(q+v*2)*radius*v,Math.sin(q+v*2)*radius*v*.28-4];
          trail(c,path,1-u,Math.min(1-u,.36),4,g.bind?'#b5f7ff':'#81fff0');
        }
      }
      for(let i=0;i<24;i++){
        const q=i*tau/24+.05*Math.sin(i*13),py=Math.sin(q)*radius*.27;
        if((py>0)!==front)continue;
        const px=Math.cos(q)*radius,k=(.51+.56*Math.sin(i*3.97)**2)*open;
        if(front&&Math.abs(px)<44)continue;
        shard(c,px*(1+smash*.43),py-Math.sin(end*Math.PI)*31,16*k*(1-smash),k*(front?29:54)*(1-smash),Math.cos(q)*.24+smash*(i%5-2),!(ice||g.frostTide&&i%3===0));
        wash(c,px,py,31,12,'#22d5bd',.39*k*(1-smash));
      }
      if(!front)surge(c,(age+.1)/.58,0,0,118);
      else{
        // Grow throughout the ascent, then fall at full size into the timed impact.
        const fallTime=.1,rise=clamp(age/(a.slamAt-a.travelTime-fallTime));
        const lift=rise*rise*(3-2*rise),fall=clamp(1-until/fallTime),drop=fall*(.3+.7*fall);
        const r=(8+66.52*rise)*clamp(age/.09),peak=192/s;
        const h=r*.86+(peak-r*.86)*lift*(1-drop);
        if(!landed&&age>0){
          if(drop>0)for(const side of [-1,1]){
            const x=side*r*.59;
            trail(c,u=>[x*(1-u*.45),-h-(peak-h+24)*u],0,-1,10,'#79fff2');
          }
          wash(c,0,-h*.52,r*.62,h*.7,'#09efdf',.27);
          // Three equally spaced streams wind from rotating triangular roots into the core.
          const streams=[0,1,2].map(i=>({i,q:t*10.5+i*tau/3})).sort((a,b)=>Math.sin(a.q)-Math.sin(b.q));
          for(const {i,q} of streams){
            const path=u=>{
              const angle=q-u*tau*1.15,orbit=r*(1.4-.4*u);
              return [Math.cos(angle)*orbit,-u*h+Math.sin(angle)*orbit*.22];
            };
            const color=['#45e8d5','#bcfff3','#3abdd9'][i],root=path(0);
            trail(c,path,.96,.96,r*.12,'#004e61ed',54);
            trail(c,path,.96,.96,r*.075,color,54);
            wash(c,root[0],root[1],r*.19,r*.075,color,.8);
          }
          for(let i=0;i<12;i++){
            const u=(age*1.8+i*.618)%1,dx=Math.sin(i*12.9+u*6)*r*.85;
            c.beginPath();c.ellipse(dx,-u*h,u*3,1+u*6,.17*Math.cos(i),0,tau);fill(c,'#63fbe6b5');
          }
          c.save();c.translate(0,-h);c.rotate(age*2.4);
          glow(c,0,0,r*2.1,'#09cfb5',.56);
          if(ice)for(let i=0;i<6;i++){
            const q=t*1.7+i*tau/6;
            shard(c,Math.sin(q)*r*.9,-Math.cos(q)*r*.9,r*.16,r*.6,q);
          }
          const g=c.createRadialGradient(-r*.13,r*.16,0,0,0,r);
          g.addColorStop(0,'#edfffb');g.addColorStop(.18,'#35ffdc');g.addColorStop(.64,'#097477');g.addColorStop(.92,'#023d51');g.addColorStop(1,'#56e6ba');
          c.beginPath();c.arc(0,0,r,0,tau);fill(c,g);
          for(let i=0;i<4;i++){
            const u=(t*1.54+i/4)%1,rx=r*(.55+.66*Math.sin(u*Math.PI)),py=r*(.95-2*u);
            c.beginPath();c.moveTo(-rx,py);c.bezierCurveTo(-rx*.55,py+r*.54,rx*.93,py-r*.22,rx,py-r*.38);
            c.quadraticCurveTo(rx*.61,py+r*.6,-rx,py);fill(c,i%2?'#035267db':'#00bbadcc');line(c,'#69f3e6a8',.8);
          }
          flare(c,-r*.1,r*.08,r*.42,'#78ffe1');
          for(let i=0;i<14;i++){
            const q=t*3+i*2.4,k=r*(1+.37*Math.sin(t*6+i)**2);
            c.beginPath();c.arc(k*Math.sin(q),k*Math.cos(q),.7+i%3*.4,0,tau);fill(c,'#7ff5ddbf');
          }c.restore();
        }
        if(landed)waterImpact(c,Math.max(0,-until),radius);
      }
    }
    c.restore();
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
      const r=(shield>=.15?51:43)*ease(t*4),ice=f.skill===1;
      wash(c,0,0,r,r,ice?'#69a8ff':'#26d9d4',.34);
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        c.beginPath();c.moveTo(0,r);c.bezierCurveTo(r,r*.55,r,-r*.28,r*.79,-r*.68);
        c.quadraticCurveTo(r*.34,-r*.72,0,-r*.93);line(c,ice?'#b7dbff':'#8cfdee',2);
        if(ice)shard(c,r*.72,r*.26,5,r*.87,.12);
        else flare(c,r*.79,r*(.5-t),9,'#89fff4');
        c.restore();
      }
    }
    c.restore();
  }
  function impact(c,f){
    const t=f.maxLife-f.life,u=clamp(t/f.maxLife),color=['#71ffab','#80ccff','#59ffe4'][f.skill];
    c.save();c.translate(f.x,f.y);c.scale(f.dir||1,1);
    const g=f.group||{};
    const flash=clamp(1-t/.19);
    if(flash)flare(c,0,0,14*flash,color);
    if(g.shatter&&flash){
      for(let i=0;i<6;i++){
        const q=i*tau/6+t*1.8,r=(1-flash)*33;
        shard(c,Math.sin(q)*r,-Math.cos(q)*r,4*flash,16*flash,q,f.skill===2);
      }
    }
    for(let i=0;i<7;i++){
      const q=i*2.4,r=(13+i%4*5)*ease(u),x=Math.cos(q)*r,y=Math.sin(q)*r-u*10;
      c.save();c.globalAlpha*=1-u;
      if(f.skill===1||g.freeze||g.evo===2||f.skill===0&&g.bind)shard(c,x,y,1.8,7,q+1.57);
      else{glow(c,x,y,5,color,.85);star(c,x,y,1.5+i%3,.9);}
      c.restore();
    }
    c.restore();
  }
  return {orb,seal,roots,mistSpan,iceSpike,frozen,tornado,meteor,crater,impact,recover};
})();
