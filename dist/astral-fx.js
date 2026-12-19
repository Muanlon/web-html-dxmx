// All layers follow the cast clock, including the smaller character-creation stage.
window.drawAstralSky=function(c,u,width,height,cx,floorY,reduced){
  const t=1-u.life/u.maxLife;
  if(!(t>0&&t<1))return;
  const tau=2*Math.PI,{cos,sin}=Math,ivory='#fff9d6',gold='#ffcb73';
  const fade=(a,b)=>{const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f);};
  const scale=Math.min(width/710,height/540,floorY/395);
  if(scale<=0)return;
  const W=width/scale,H=height/scale,X=-cx/scale,Y=-floorY/scale;
  c.save();c.translate(cx,floorY);c.scale(scale,scale);
  c.beginPath();c.rect(X,Y,W,H);c.clip();
  const alpha=c.globalAlpha*fade(0,.035)*fade(1,.9);
  c.lineCap='round';c.lineJoin='round';
  function glow(x,y,w,h,color,a){
    c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=a;
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.4,color+'80');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function star(x,y,r){
    const s=r*.14;
    c.beginPath();c.moveTo(x,y-r*1.3);
    c.quadraticCurveTo(x+s,y-s,x+r,y);c.quadraticCurveTo(x+s,y+s,x,y+r*1.3);
    c.quadraticCurveTo(x-s,y+s,x-r,y);c.quadraticCurveTo(x-s,y-s,x,y-r*1.3);
    c.fillStyle=ivory;c.fill();
  }
  function gild(w,color=ivory){
    if(!reduced){c.strokeStyle='#ffad4738';c.lineWidth=w*3.5;c.stroke();}
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function ring(y,r,h,w,start=0,span=tau){
    c.beginPath();c.ellipse(0,y,r,h,0,start,start+span);gild(w);
  }
  function orb(x,y,r,color){
    glow(x,y,r*3,r*3,color,.75);
    const g=c.createRadialGradient(x-r*.3,y-r*.4,.1,x,y,r);
    g.addColorStop(0,ivory);g.addColorStop(.5,color);g.addColorStop(1,'#392a50');
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=g;c.fill();gild(.8);
  }
  const bloom=fade(.05,.115)*fade(.27,.21),rise=fade(.26,.4),open=1-(1-fade(.4,.55))**3;
  // The tall character preview has a much larger hero than the battlefield.
  const seedY=width<height*1.25?Y*.6:-148;
  const flash=fade(.376,.402)*fade(.49,.402),sky=fade(.03,.09),y=seedY*(1-rise)+Y*.71*rise;
  c.globalAlpha=alpha*sky*(.48+.24*Math.max(open,bloom));c.fillStyle='#0c102e';c.fillRect(X,Y,W,H);
  c.globalAlpha=alpha*sky;
  glow(0,y,320+open*340,230+open*120,'#403683',.62);
  // Keep the dust on stable paths while it rises out of the floor seal.
  const r=96+open*190;
  for(let i=1;i<=(reduced?65:195);i++){
    const x=X+W*(i*.618034%1),z=Y+H*((i*i*.26795+t*.07)%1);
    c.globalAlpha=alpha*sky*(.45+.35*sin(i*8+t*23));
    if(i%9===0)star(x,z,1.7+i%4);
    else{c.fillStyle=i%3?ivory:'#a6edff';c.fillRect(x,z,1.5,1.5);}
    if(open>0){
      const a=i*2.4+t,f=(i*.724+2*t)%1,d=r*(.93+.14*sin(i*17));
      c.globalAlpha=alpha*open*(1-f);
      c.fillStyle=gold;c.fillRect(d*cos(a),d*.19*sin(a)-f*f*92,2,2);
      c.fillRect(410*cos(a),105*sin(a)-324+i%34,1.7,1.7);
    }
  }
  c.globalAlpha=alpha*(1-.6*rise+.58*open);
  glow(0,0,r*1.36,36,gold,.45);ring(0,r,r*.19,1.55);ring(0,r*.92,r*.175,.7);
  for(let i=0;i<8;i++){
    const a=i*tau/8+t*3;
    ring(0,r*.76,r*.144,1,a,.59);star(cos(a)*r,sin(a)*r*.19,4);
  }
  if(bloom>0){
    c.globalAlpha=alpha*bloom;
    c.save();c.translate(0,y);c.scale(bloom,bloom);
    // Turquoise and amethyst vapour around the dark seed.
    for(let i=0;i<(reduced?16:40);i++){
      const a=i*2.4+t*1.5,d=155+50*sin(i*17+t*6);
      glow(d*cos(a),d*.62*sin(a),74,46,i%3?'#73dcff':'#e296f4',.34);
      if(!reduced){
        c.beginPath();c.ellipse(0,0,d,d*.62,0,a,a+.22);
        c.quadraticCurveTo(d*cos(a+.13),(d*.62+11)*sin(a+.13),d*cos(a),d*.62*sin(a));
        c.fillStyle=i%3?'#c7fcff45':'#ffe0ff59';c.fill();
      }
    }
    for(let i=0;i<5;i++){
      const a=-1.7+i*1.22+t*.4,points=[];
      c.beginPath();c.moveTo(0,0);
      for(let j=1;j<=5;j++){
        const b=a+.15*sin(i*3+j*2+t*5),x=cos(b)*49*j,z=sin(b)*28*j;
        c.lineTo(x,z);points.push([x,z]);
      }
      gild(1.6);
      for(const [j,[x,z]] of points.entries()){
        if(j===4)glow(x,z,28,28,ivory,.8);
        star(x,z,5+2*sin(i+j+t*45));
      }
    }
    glow(0,0,69,69,gold,.8);c.beginPath();c.arc(0,0,12,0,tau);c.fillStyle='#160f27';c.fill();gild(2);
    c.restore();
  }
  c.globalAlpha=alpha*(1-bloom);
  const light=16+flash*90;
  glow(0,y,light*3,light*3,'#adeaff',.9);glow(0,y,light*4,light*.24,ivory,1);star(0,y,16+flash*32);
  if(rise>0){
    c.globalAlpha=alpha*rise;
    glow(0,y*.5,26+flash*47,-y*.75,ivory,.58+flash*.4);
    glow(0,y*.5,5,-y*.84,'#f6fbff',.9);
    glow(0,0,r*1.2,17,'#fff3c1',open*.64);
    for(let i=0;i<36;i++){
      const h=(i/36+t*1.6)%1,a=h*16+t*7;
      star(sin(a)*50*sin(h*Math.PI),y*h,1.8+1.3*cos(a));
    }
    for(let i=1;i<=3;i++){
      const z=y+(30+i*39)*rise,k=rise*(19+i*9+open*34);
      ring(z,k,k*.18,1.3);star(cos(i+t*10)*k,z+sin(i+t*10)*k*.18,5);
    }
  }
  if(open>0){
    c.globalAlpha=alpha*open;
    c.save();c.translate(0,y);c.scale(open,open);
    glow(0,0,220,118,gold,.34);ring(0,42,20,1);ring(0,57,28,.65);
    ring(0,134,68,1);ring(0,203,100,1.4);
    c.setLineDash([1.5,8]);ring(0,172,85,1.35,t*2);c.setLineDash([]);
    orb(203*cos(t*5),100*sin(t*5),7,'#93e1ff');
    // Moon phases and their eclipses orbit the zenith.
    for(let i=0;i<28;i++){
      const a=i*tau/28+t*3,d=8+1.5*sin(a);
      c.save();c.translate(153*cos(a),76*sin(a));c.rotate(a);c.scale(.77,1);
      c.beginPath();c.arc(0,0,d,0,tau);c.fillStyle=ivory;c.fill();c.clip();
      c.beginPath();c.arc(d*1.9*cos(a),0,d*.92,0,tau);c.fillStyle='#392a50';c.fill();c.restore();
    }
    c.translate(0,62);c.rotate(-.075+.09*sin(7*t));
    ring(0,308,109,2.4);ring(0,314,113,.7,t*5,1.7);ring(0,314,113,.7,t*5+Math.PI,1.7);
    for(let i=0;i<3;i++){
      const a=t*6+i*tau/3,x=308*cos(a),z=109*sin(a),d=11+3*sin(a);
      orb(x,z,d,['#ff8653','#6abaf9',gold][i]);
      c.beginPath();c.ellipse(x,z,d*1.58,d*.38,-.46,0,Math.PI);gild(1.3);
    }
    c.restore();
    // Slivers fall outside the hub so the actor stays readable.
    for(let i=0;i<(reduced?6:u.enhanced?20:13);i++){
      const f=(i*.392+t*(2.6+i%4*.4))%1,x=(i%2?1:-1)*(155+i*87%(W*.34))-f*66,z=Y*(1-f);
      const len=Y*(.19+i%5*.039),dx=len/Y*66;
      c.globalAlpha=alpha*open*Math.min(1,(1-f)*11);
      const g=c.createLinearGradient(x,z,x+dx,z+len);
      g.addColorStop(0,ivory);g.addColorStop(1,'#ffed9a00');
      c.beginPath();c.moveTo(x+dx,z+len);c.lineTo(x+2,z);c.lineTo(x-2,z);c.fillStyle=g;c.fill();
      glow(x,z,13,20,gold,.86);star(x,z,6);
    }
  }
  c.restore();
};
