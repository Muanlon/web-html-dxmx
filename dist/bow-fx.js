window.DaylessBowFX=(()=>{
  const tau=2*Math.PI,clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>1-(1-clamp(t))**3;
  const gold={edge:'#79401c',base:'#e78624',rim:'#ffcd64',light:'#fffada'};
  const jade={edge:'#215849',base:'#219888',rim:'#6cf4cc',light:'#edfff2'};
  const lightning={edge:'#463160',base:'#8064ef',rim:'#ffd467',light:'#fffde0'};
  const frost={edge:'#215272',base:'#42aeed',rim:'#94f8ff',light:'#f6ffff'};
  const black='#000000',opacity=.8,shadowColor=`rgba(0,0,0,${opacity})`;
  const ink={edge:black,base:black,rim:black,light:black};
  const colors=(kind,shadow,element)=>shadow||kind==='clone'?ink:element==='lightning'?lightning:element==='frost'?frost:kind==='split'||kind==='shard'?jade:gold;
  const lengths={basic:53,triple:60,heavy:78,split:82,shard:35,divine:160};
  // Apply opacity once to the assembled silhouette, including overlapping trails and sparks.
  const layer=document.createElement('canvas');
  const mask=layer.getContext('2d');
  function shadowLayer(c,x,y,w,h,paint,tint=true,alpha=opacity){
    // Leave transparent pixels around a cropped draw even when the next effect is smaller.
    const sw=Math.ceil(w*2)+4,sh=Math.ceil(h*2)+4;
    if(layer.width<sw)layer.width=sw;
    if(layer.height<sh)layer.height=sh;
    mask.clearRect(0,0,sw,sh);
    mask.save();mask.scale(2,2);mask.translate(-x,-y);
    paint(mask);mask.restore();
    if(tint){
      mask.save();mask.globalCompositeOperation='source-atop';
      mask.fillStyle=black;mask.fillRect(0,0,sw,sh);mask.restore();
    }
    c.save();c.globalAlpha*=alpha;c.drawImage(layer,0,0,w*2,h*2,x,y,w,h);c.restore();
  }
  function fill(c,color){c.fillStyle=color;c.fill();}
  function line(c,color,w){c.lineWidth=w;c.strokeStyle=color;c.stroke();}
  function glow(c,x,y,w,h,color,alpha){
    if(alpha<=0||w<=0||h<=0)return;
    c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=alpha;
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function spark(c,x,y,r,color){
    c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y,x,y-r*1.4);
    c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r*1.4);
    c.quadraticCurveTo(x,y,x-r,y);fill(c,color);
  }
  // Hold each fork briefly so the flash rate is independent of the frame rate.
  function arc(c,x1,y1,x2,y2,t,shadow){
    const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy),r=Math.min(12,d*.15),phase=Math.floor(t*16)*4.7;
    c.save();c.translate(x1,y1);c.rotate(Math.atan2(dy,dx));c.lineJoin='round';
    c.beginPath();c.moveTo(0,0);
    const n=d>80?10:5;
    for(let i=1;i<n;i++){
      const x=d*(i+.38*Math.sin(phase+i*5.3))/n,y=r*Math.sin(phase+i*i*2.48);
      c.lineTo(x,y);
      if(i===3&&d>75){c.lineTo(x+6,1.9*y);c.lineTo(x+9,1.55*y);c.lineTo(x+16,2.4*y);c.moveTo(x,y);}
    }
    c.lineTo(d,0);c.globalAlpha*=.83+.17*Math.sin(phase);
    if(shadow)line(c,c===mask?black:shadowColor,2.2);
    else{
      line(c,lightning.base+'5c',7);line(c,lightning.base,3.1);line(c,lightning.light,1.35);
    }
    c.restore();
  }
  // All arrowheads share the same anchor, including the buried tip after impact.
  function shaft(c,kind,k,element){
    const divine=kind==='divine';
    c.lineJoin='round';
    c.beginPath();c.moveTo(-58,0);c.lineTo(-9,0);line(c,k.edge,3.1);line(c,k.light,1.8);
    for(const side of [-1,1]){
      c.save();c.scale(1,side);
      if(element&&divine){
        c.beginPath();c.moveTo(-38,0);
        if(element==='lightning'){
          c.lineTo(-49,10);c.lineTo(-48,6);c.lineTo(-60,11);c.lineTo(-53,1);c.lineTo(-52,4);
        }else{
          c.lineTo(-47,6);c.lineTo(-59,9);c.lineTo(-53,1);
        }
        c.closePath();fill(c,k.base);line(c,k.edge,.76);
        c.beginPath();c.moveTo(-58,9);c.lineTo(-50,3.5);c.lineTo(-50,5.1);c.lineTo(-39,1);
        line(c,k.rim,1.1);
        c.beginPath();c.moveTo(-32,0);c.lineTo(-44,6);c.lineTo(-42,2);c.closePath();
        fill(c,k.rim);line(c,k.edge,.5);
        c.restore();continue;
      }
      c.beginPath();c.moveTo(-53,0);c.lineTo(-60,divine?8:5.5);c.quadraticCurveTo(-49,6,-43,1);c.lineTo(-40,0);
      fill(c,k.base);line(c,k.edge,.6);
      c.beginPath();c.moveTo(-55,5);c.quadraticCurveTo(-50,4,-44,.6);c.lineTo(-50,1);fill(c,k.rim);
      if(divine||kind==='split'){
        c.beginPath();c.moveTo(-12,0);c.quadraticCurveTo(-20,2,-26,8);
        c.quadraticCurveTo(-24,3,-20,2);c.lineTo(-23,2);c.quadraticCurveTo(-20,0,-12,0);
        fill(c,k.rim);line(c,k.edge,.55);
      }
      if(divine){
        c.beginPath();c.moveTo(-38,0);c.quadraticCurveTo(-51,2,-55,10);c.quadraticCurveTo(-52,7,-46,6);c.lineTo(-47,8);
        c.quadraticCurveTo(-44,7,-38,0);fill(c,k.base);line(c,k.edge,.6);
        c.beginPath();c.moveTo(-52,8);c.quadraticCurveTo(-46,3,-39,1);line(c,k.light,.72);
      }
      c.restore();
    }
    if(element&&divine){
      for(const side of [-1,1]){
        c.save();c.scale(1,side);c.beginPath();c.moveTo(0,0);c.lineTo(-18,7);
        if(element==='lightning'){c.lineTo(-16,4);c.lineTo(-26,6);}
        c.lineTo(-22,0);c.closePath();fill(c,side>0?k.base:k.rim);line(c,k.edge,.8);
        c.beginPath();c.moveTo(-1,0);c.lineTo(-17,6);c.lineTo(-14,2);fill(c,side>0?k.rim:k.light);
        c.restore();
      }
    }else{
      c.beginPath();c.moveTo(0,0);c.lineTo(-15,-6.5);c.lineTo(-11,0);c.lineTo(-15,6.5);c.closePath();
      fill(c,k.rim);line(c,k.edge,1.1);line(c,k.rim,.45);
      c.beginPath();c.moveTo(-.6,0);c.lineTo(-13,-5);c.lineTo(-10,0);fill(c,k.light);
    }
    c.beginPath();c.moveTo(-58,0);c.lineTo(-1,0);line(c,k.light,.68);
    if(divine){glow(c,-32,0,8,5,k.rim,.8);spark(c,-32,0,3,k.light);}
  }
  function arrow(c,x,y,angle,kind,shadow,time=0,element){
    const k=colors(kind,shadow,element),s=lengths[kind]/60,big=kind==='divine',strong=big||kind==='heavy'||kind==='split';
    if(shadow&&c!==mask){
      c.save();c.translate(x,y);c.rotate(angle);
      shadowLayer(c,-102*s,-19*s,134*s,38*s,m=>arrow(m,0,0,0,kind,true,time,element),false);
      c.restore();return;
    }
    c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
    glow(c,-32,0,60,strong?15:9,k.base,.8);
    const g=c.createLinearGradient(-9,0,-96,0);g.addColorStop(0,k.rim);g.addColorStop(1,k.base+'00');
    c.beginPath();c.moveTo(-9,-3);c.lineTo(-100,0);c.lineTo(-9,3);fill(c,g);
    if(strong)for(const side of [-1,1]){
      const y=side*(9+Math.sin(time*26+side)*3);
      c.beginPath();c.moveTo(-7,0);c.quadraticCurveTo(-28,y*1.6,-82,y);
      c.quadraticCurveTo(-34,y*1.2,-7,0);fill(c,g);
    }
    shaft(c,kind,k,element);glow(c,-7,0,14,10,k.rim,.62);spark(c,-4,0,strong?4.3:2,k.light);
    c.restore();
  }
  function charge(c,x,y,dir,p,kind,shadow,element){
    const k=colors(kind,shadow,element),power=kind==='divine'?1.4:kind==='triple'?.74:1;
    if(k===ink&&c!==mask)return shadowLayer(c,x-84,y-84,168,168,m=>charge(m,x,y,dir,p,kind,true,element),false);
    c.save();c.translate(x,y);c.scale(dir*power,power);c.globalAlpha*=ease(4*p);
    if(kind==='rain'||kind==='divine'){
      c.rotate(-1.19*ease(p*1.7));
      glow(c,16,0,27,3,k.rim,p);spark(c,28*ease(p),0,4*p,k.light);
    }
    glow(c,0,0,34+18*p,26+20*p,k.base,.32+.54*p);
    const r=8+33*(1-p)**2;
    for(let i=0;i<3;i++){
      const q=tau*i/3+p*3;
      c.beginPath();c.ellipse(0,0,r*.53,r,0,q,q+1.51);line(c,k.rim,1.5);
      spark(c,Math.cos(q)*r*.53,Math.sin(q)*r,2.8,k.light);
      for(let j=0;j<3;j++){
        const t=(p+i*.11+j*.27)%1,a=q+j*2.41,d=8+46*(1-t);
        spark(c,d*Math.cos(a),d*Math.sin(a),t*2.2,k.rim);
      }
    }
    glow(c,3,0,28,13,k.rim,.88*p);spark(c,3,0,3+10*p*p,k.light);
    c.restore();
  }
  function launch(c,x,y,dir,p,kind,shadow,element){
    const k=colors(kind,shadow,element),u=.1+.9*(1-(1-p)**1.28),dx=171*u,dy=-425*u;
    if(shadow&&c!==mask)return shadowLayer(c,x-(dir>0?56:208),y-470,264,560,m=>launch(m,x,y,dir,p,kind,true,element),false);
    c.save();c.translate(x,y);c.scale(dir,1);c.globalAlpha*=clamp((1-p)*5);
    glow(c,0,0,35,35,k.rim,clamp(1-4*p));
    const g=c.createLinearGradient(0,0,dx,dy);g.addColorStop(0,k.base+'00');g.addColorStop(1,k.rim);
    c.beginPath();c.moveTo(0,0);c.lineTo(dx-4,dy);c.lineTo(dx+4,dy);fill(c,g);
    for(let i=0;i<11;i++){
      const t=u-i*.045,v=u-t;
      if(t<=0)break;
      spark(c,171*t+v*24*Math.sin(i*7),-425*t,3-6*v,k.light);
    }
    arrow(c,dx,dy,-1.19,kind==='divine'?'heavy':'triple',shadow,p,element);c.restore();
  }
  function rock(c,x,y,r,q,i){
    c.save();c.translate(x,y);c.rotate(q);c.scale(r,r);
    c.beginPath();c.moveTo(-1,0);c.lineTo(-.45,-.74);c.lineTo(.59,-.55);c.lineTo(1,.26);
    c.lineTo(.4,.69);c.lineTo(-.74,.43);c.closePath();fill(c,'#67483b');line(c,'#422a22',.14);
    c.beginPath();c.moveTo(-1,0);c.lineTo(-.45,-.74);c.lineTo(.59,-.55);c.lineTo(.26,.08);c.lineTo(-.38,.18);
    fill(c,i%3?'#a6846f':'#c07a40');c.beginPath();c.moveTo(-.92,0);c.lineTo(-.45,-.7);c.lineTo(.53,-.52);line(c,'#eac494',.13);c.restore();
  }
  function impact(c,x,y,p,radius,shadow,behind,element){
    const k=colors('divine',shadow,element),s=radius/125,open=.36+.64*ease(p*9),flash=clamp(1-p*6);
    const time=p*1.6,reach=125*1.5*clamp(time/.12);
    if(shadow&&c!==mask)return shadowLayer(c,x-248,y-240,496,340,m=>impact(m,x,y,p,radius,true,behind,element),false);
    c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha*=clamp((1-p)*3.6);c.lineJoin='round';
    if(behind){
      c.save();c.scale(open,open);glow(c,0,2,128,41,'#2b1712',.9);
      const fissure=clamp(1-p*2.8);
      for(let i=0;i<15;i++){
        const a=tau*i/15,r=104+21*Math.sin(i*7)**2;
        c.save();c.scale(1,.29);c.rotate(a);
        c.beginPath();c.moveTo(59,0);c.lineTo(81,-5);c.lineTo(89,3);c.lineTo(r,-7);
        c.lineTo(88,8);c.lineTo(83,1);c.lineTo(59,9);fill(c,'#33201b');
        if(fissure){
          c.globalAlpha*=fissure;
          c.beginPath();c.moveTo(70,0);c.lineTo(82,-2);c.lineTo(89,5);c.lineTo(r-3,-6);line(c,k.rim,2);
        }
        c.restore();
      }
      for(const [w,h,offset,color] of [[92,25,0,'#9a6340'],[77,23,-2,'#59382c'],[63,16,2,'#38221e'],[55,11,7,'#714633']]){
        c.beginPath();
        for(let i=0;i<37;i++){
          const q=tau*i/36,d=1+.066*Math.cos(q*11)+.05*Math.sin(q*7);
          c.lineTo(w*d*Math.cos(q),offset+h*d*Math.sin(q));
        }
        fill(c,color);line(c,'#472821',1.1);
      }
      for(let i=0;i<37;i++){
        const q=i*2.4,r=3+6*Math.sin(i*19)**2;
        rock(c,81*Math.cos(q),21*Math.sin(q)-2,r,q*.52,i);
        rock(c,46*Math.cos(q)*Math.sin(i),7+7*Math.sin(q),r*.37,q,i);
      }
      c.restore();
    }
    // Keep elemental shafts readable through the pack gathered at the landing point.
    if(behind!==!!element){
      c.save();c.beginPath();c.rect(-64,-172/s,128,172/s+10);c.clip();
      c.translate(0,19*ease(p*22));c.rotate(Math.PI/2);c.scale(lengths.divine/60/s,lengths.divine/60/s);
      shaft(c,'divine',k,element);c.restore();
      for(let i=0;i<5;i++)rock(c,(i-2)*4,10+Math.cos(i*5),2.6+i%3,i*.8,i);
    }
    if(behind){
      glow(c,0,0,109,44,k.base,.64*(1-p));glow(c,0,-8,120,82,k.rim,flash);
    }else{
      if(flash){
        const r=element?reach:145-125*flash*flash;
        glow(c,0,-6,115,24,k.light,flash);
        c.save();c.globalAlpha*=flash;c.beginPath();c.ellipse(0,0,r,.26*r,0,0,tau);line(c,k.light,3*flash);c.restore();
      }
      if(element==='lightning'&&time<.42){
        c.save();c.globalAlpha*=clamp((.42-time)*5);
        for(let i=0;i<6;i++){
          const q=tau*i/6;
          arc(c,0,-12,reach*Math.cos(q),.26*reach*Math.sin(q),time+i*.17,shadow);
        }
        c.restore();
      }
      // Dust rolls out sideways, behind the first wave of airborne fragments.
      for(let i=0;i<18;i++){
        const t=clamp((p-.009*(i%5))/(.47+i%4*.09));
        if(!t||t===1)continue;
        const q=i*2.4,d=(55+i%6*12)*ease(t*2),dx=Math.cos(q)*d,dy=Math.sin(q)*d*.24-t*(20+i%5*12);
        const size=12+29*t,alpha=clamp(t*8)*(1-t)*.89;
        glow(c,dx,dy,size*1.34,size,shadow?black:element==='frost'?k.base:'#be8d62',alpha);
        glow(c,dx+7*Math.cos(q+t*6),dy-7,size*.9,size*.78,shadow?black:element==='frost'?k.light:'#ffdd9f',alpha*.7);
      }
      for(let i=0;i<31;i++){
        const t=clamp(p/(.23+.038*(i%7))),q=i*2.4,d=(.18+.82*t)*(90+43*Math.sin(i*13)**2);
        const dx=d*Math.cos(q),dy=d*.26*Math.sin(q),r=(1.8+i%6)*ease(t*5),h=(34+i%7*13)*4*t*(1-t);
        if(r)rock(c,dx,dy-h-r*.42,r,q+(1-t)*7,i);
        if(t<1)spark(c,dx*1.19,dy-h*(1.1+.39*Math.cos(q*5)),(1-t)*ease(t*9)*4,k.rim);
      }
      if(element==='lightning'){
        c.save();c.scale(1/s,1/s);
        const y=-71+15*Math.sin(time*12);
        glow(c,0,y,42,67,k.base,.68);
        for(const side of [-1,1]){
          const x=side*(29+8*Math.cos(time*23+side));
          arc(c,side*18,-117,-x,y-24,time,shadow);
          arc(c,-x,y-24,x,y+24,time+.1,shadow);
          arc(c,x,y+24,-side*12,0,time+.2,shadow);
        }
        glow(c,0,y,14,14,k.rim,.8);spark(c,0,y,7+3*Math.sin(time*42),k.light);
        c.restore();
      }
      if(element==='frost'){
        for(let i=0;i<11;i++){
          const a=i*2.4,h=(11+17*Math.sin(i*5)**2)*ease((time-.04-.013*i)/.15),x=Math.cos(a);
          if(!h)continue;
          c.save();c.translate(x*72,18*Math.sin(a));c.rotate(x*.45);
          c.beginPath();c.moveTo(-5,0);c.lineTo(-4,-h*.66);c.lineTo(0,-h);c.lineTo(5,-h*.47);c.lineTo(4,1);
          fill(c,k.base);line(c,k.edge,1);
          c.beginPath();c.moveTo(-5,0);c.lineTo(-4,-h*.66);c.lineTo(0,-h);c.lineTo(1,-h*.6);
          fill(c,k.rim);line(c,k.light,.8);c.restore();
        }
        for(let i=0;i<15;i++){
          const a=i*2.4+time*.46,u=(i*.618+time*1.4)%1,d=reach*(.18+.65*u);
          const x=Math.cos(a)*d,y=Math.sin(a)*d*.26-42*u*u,r=16+28*u,fade=Math.sin(u*Math.PI);
          glow(c,x,y,r*1.3,r*.58,k.rim,fade*.56);
          glow(c,x+7*Math.cos(8*u),y-6,r,r*.55,k.light,fade*.59);
          spark(c,x,y-r*.53,3*fade,k.light);
        }
      }
    }
    c.restore();
  }
  return {charge,launch,impact,arrow,shadowLayer,shadowColor,arc,rock,glow};
})();
