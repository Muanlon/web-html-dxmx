// Lightning is drawn on the same clock and at the same positions as the hit tests.
window.DaylessStormFX=(()=>{
  const tau=Math.PI*2,sat=x=>Math.max(0,Math.min(1,x));
  const blue=['#5448be','#548aff','#97eaff','#f9ffff'],gold=['#9c4519','#ffac36','#ffe590','#fffdea'];
  function halo(c,x,y,w,h,color,alpha){
    if(alpha<=0)return;
    c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=alpha;
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.25,color+'a8');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function line(c,color,width){c.strokeStyle=color;c.lineWidth=width;c.stroke();}
  function glint(c,x,y,r,p){
    halo(c,x,y,r*2,r*1.6,p[1],.8);
    c.fillStyle=p[3];c.beginPath();
    for(let i=0;i<8;i++){
      const angle=i*tau/8,s=i%2?.17*r:r;
      c.lineTo(x+Math.cos(angle)*s,y+Math.sin(angle)*s*1.35);
    }
    c.fill();
  }
  // A broad crooked spine carries smaller, faster fractures. Both ends stay pinned.
  function arc(c,x,y,u,v,seed,w,p){
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy)||1,n=Math.min(37,Math.ceil(len/8)+2);
    c.beginPath();c.moveTo(x,y);
    for(let i=1;i<n;i++){
      const f=i/n,j=Math.sin(i*8.17+seed)*.46+Math.sin(i*3.83+seed*.7)*.31+Math.sin(i*.64+seed)*.72;
      const k=j*Math.min(.072,12/len)*Math.sin(Math.PI*f)**.5;
      c.lineTo(x+f*dx-k*dy,y+f*dy+k*dx);
    }
    c.lineTo(u,v);
    if(w>1){line(c,p[0]+'42',w*6);line(c,p[1]+'73',w*3.4);}
    line(c,p[2]+'c5',w*1.95);line(c,p[3],w);
  }
  function flash(c,x,y,t,s,p,seed,low){
    if(t<0||t>.54)return;
    c.save();c.translate(x,y);c.scale(s,s);
    const q=t/.54,b=1-(1-q)**4;
    c.globalAlpha*=1-q;
    halo(c,0,0,83,42,p[1],.72);
    if(t<.22){
      halo(c,0,0,100,17,p[2],1-t/.22);
      glint(c,0,0,29*(1-t/.22)+3,p);
    }
    for(let i=0;i<(low?6:15);i++){
      const angle=i*2.4+seed,dx=Math.cos(angle),dy=Math.sin(angle),
        d=(30+22*(i%4)/3)*b,h=d*dy*.34-(34+i%5*14)*4*q*(1-q);
      c.fillStyle=i%4?p[2]:'#493329';c.beginPath();
      c.moveTo(dx*d,h);c.lineTo(dx*(d-4),h+12*(1-q));c.lineTo(dx*d+3,h+4);c.closePath();c.fill();
      if(i%4===0){c.fillStyle='#b58962';c.fillRect(dx*d,h,2,2);}
    }
    c.restore();
  }
  function strike(c,x,y,t,s,p,seed,low){
    if(t<-.1||t>.73)return;
    c.save();c.translate(x,y);
    const frame=Math.floor(t*24),k=seed+frame*4.37;
    if(t>=0){
      const r=35*s*(.6+.4*sat(t*10));
      c.save();c.globalAlpha*=sat((.73-t)*2);
      halo(c,0,0,r*1.6,r*.54,'#241928',.91);
      c.beginPath();c.ellipse(0,0,r,r*.26,0,0,tau);line(c,p[2]+'9f',1.4);
      for(let i=0;i<5;i++){
        const a=seed+i*2.4;
        arc(c,0,0,r*Math.cos(a),r*.26*Math.sin(a),seed+i,.68,p);
      }
      c.restore();
    }
    if(t<.32){
      const a=sat((.32-t)/.23),w=(.42+3.3*a*a)*s,tip=-650*sat(-t*10)**2;
      c.save();c.globalAlpha*=a;
      halo(c,0,tip-190,(28+10*a)*s,400,p[1],.64);
      const slant=9*Math.cos(seed);
      if(p===gold){
        // The golden storm leaves a tapering shaft after the initial fork.
        const span=(1.2+13*a*a)*s;
        c.beginPath();c.moveTo(slant-span,-650);c.lineTo(-span*.26,tip);
        c.lineTo(span*.26,tip);c.lineTo(slant+span,-650);c.closePath();
        c.fillStyle=p[3];c.fill();line(c,'#fff7a988',span*.75);
        if(!low||s>1)arc(c,slant+span,-600,0,tip,k,w*.66,p);
        if(s>1)arc(c,-span*1.6,-590,0,tip,k+3,w*.83,p);
        halo(c,0,tip,68*s,70*s,p[2],a*.84);
      }else{
        arc(c,slant,-640,0,tip,k,w,p);
      }
      if(!low&&p===blue){
        for(const d of [-1,1]){
          const offset=d*(21+11*Math.cos(k+d));
          arc(c,offset,-465,0,tip,k+d*2,.38*w,p);
          arc(c,0,tip-225,offset*2.4,tip-80+d*19,k+d*7,.25*w,p);
        }
      }
      c.restore();
    }
    flash(c,0,0,t,s,p,seed,low);c.restore();
  }
  function chain(c,a,low){
    const age=a.maxLife-a.life,p=blue;
    c.save();c.lineJoin=c.lineCap='round';
    if(a.talentEcho)c.globalAlpha*=.55;
    if(a.spikeTarget){
      strike(c,a.x+a.w/2,a.laneY,age-a.delay,.72,p,9,low);
    }else{
      let x=a.originX+a.dir*(a.tipX||34),y=a.laneY-(a.tipH||32);
      if(age<.35)glint(c,x,y,3+13*Math.sin(age*Math.PI/.35),p);
      a.nodes.forEach(({dx,dy},i)=>{
        const at=a.beats[i],t=age-at,u=a.originX+a.dir*dx,ground=a.laneY+dy;
        const v=ground-(i===1?41:13)*sat(-t*8);
        const f=sat((age-.045-i*.125)/.145),until=i?a.beats[i-1]:at;
        if(f>0&&age<until+.12){
          c.save();c.globalAlpha*=sat((until+.12-age)*7);
          const k=i*19+Math.floor(age*22);
          arc(c,x,y,u*f+x*(1-f),v*f+y*(1-f),k,1.8,p);
          if(!low)arc(c,x,y-2,u*f+x*(1-f),v*f+y*(1-f),k+3,.85,p);
          c.restore();
        }
        if(f>0&&t<0){
          const j=u*f+x*(1-f),h=v*f+y*(1-f);
          glint(c,j,h,9+3*Math.sin(age*29-i)+7*sat(1+t*4),p);
          for(let m=0;m<3;m++){
            const b=m*tau/3+age*8;
            arc(c,j,h,j+24*Math.cos(b),h+12*Math.sin(b),m+age*23,.85,p);
          }
        }
        strike(c,u,ground,t,1,p,i*31+4+(a.echoIndex||0)*7,low);
        x=u;y=v;
      });
    }
    c.restore();
  }
  function spread(c,a,low){
    const age=a.maxLife-a.life,p=gold,r=a.w/2,t=age-a.delay;
    c.save();c.translate(a.x+r,a.laneY);c.lineJoin=c.lineCap='round';
    if(a.talentEcho)c.globalAlpha*=.5;
    if(t<0){
      const f=age/a.delay;
      halo(c,0,-60,84,90,p[1],.74*f);
      glint(c,0,-72-32*f,25*Math.sin(f*Math.PI),p);
      for(let j=0;j<3;j++){
        c.beginPath();
        for(let i=0;i<26;i++){
          const u=i/25,b=u*4+f*10+j*tau/3,s=(76-31*f)*(1-.42*u);
          c.lineTo(s*Math.cos(b),s*.3*Math.sin(b)-(32+92*f)*u);
        }
        line(c,p[1]+'6b',6);line(c,p[3],1.7);
      }
    }else if(t<.9){
      const f=sat(t/(a.beats[3]-a.delay)),radius=r*(.14+.86*f);
      c.save();c.scale(1,.255);c.globalAlpha*=sat((.9-t)*2.5);
      const g=c.createRadialGradient(0,0,0,0,0,radius);
      g.addColorStop(0,'#ffdf9355');g.addColorStop(.78,'#fac67b12');g.addColorStop(.96,'#ffdb77aa');g.addColorStop(1,'#ffd07a00');
      c.fillStyle=g;c.fillRect(-radius,-radius,2*radius,2*radius);
      for(let j=0;j<2;j++){
        c.beginPath();
        for(let i=0;i<=96;i++){
          const b=tau*i/96,s=radius*(1-j*.13)+Math.sin(b*13+t*15)*4+Math.cos(b*35)*2;
          c.lineTo(s*Math.cos(b),s*Math.sin(b));
        }
        line(c,p[2]+'74',6);line(c,p[3],1.9);
      }
      c.restore();
      if(!low)for(let j=0;j<40;j++){
        const b=j*2.4,d=radius*(.5+.5*Math.cos(j*21)),h=(t*1.25+j*.618)%1;
        c.save();c.globalAlpha*=sat((.9-t)*2.5)*(1-h);
        c.fillStyle=p[3];c.fillRect(d*Math.cos(b),d*.26*Math.sin(b)-h*80,1+j%2,2+j%5);c.restore();
      }
    }
    strike(c,0,0,t,1.55,p,21,low);
    for(let ring=2;ring<=3;ring++){
      const count=ring===2?4:low?6:10,d=r*a.radii[ring],phase=age-a.beats[ring];
      if(phase<-.1)continue;
      for(let i=0;i<count;i++){
        const b=tau*(i+.34+(a.echoIndex||0)*.33)/count;
        strike(c,d*Math.cos(b),d*.255*Math.sin(b),phase,ring===2?.82:.64,p,i*7+ring,low);
      }
    }
    c.restore();
  }
  function hit(c,f,low){
    const p=f.skill===1?blue:gold,t=f.maxLife-f.life;
    c.save();c.globalAlpha*=f.life/f.maxLife;
    if(f.skill===4){
      const x=f.x+55*f.dir;
      halo(c,f.x,f.y,33,80,p[1],.6);
      c.beginPath();c.moveTo(x,f.y-190);c.lineTo(f.x,f.y);line(c,'#ffdf9b55',9);line(c,'#fff1bf',1.5);
    }
    flash(c,f.x,f.y,t,f.skill===4?.92:.55,p,0,low);
    c.restore();
  }
  return {chain,spread,hit};
})();
