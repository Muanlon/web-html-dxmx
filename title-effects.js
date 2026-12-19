window.DaylessTitles={
  styles:{'初来乍到':[0,12,'◆'],'菌脉巡礼者':[1,18,'❧'],'补给守望者':[2,15,'✧'],'无瑕守护者':[3,22,'◇'],'精英猎手 · 青铜':[4,19,'✦'],'精英猎手 · 白银':[5,27,'❈'],'精英征服者 · 黄金':[6,32,'♛'],'菌脉裁决者 · 绯红':[7,38,'❖'],'地心猎神 · 神话':[8,46,'✵']},
  previews(canvases,titles,time){
    for(const canvas of canvases){
      const title=titles[canvas.dataset.titlePreview];if(!title)continue;
      const c=canvas.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,240,48);
      c.font='900 12px sans-serif';c.textAlign='center';this.draw(c,title,120,28,time);
      c.fillStyle=title.color;c.strokeStyle='#160e0d';c.lineWidth=2;c.strokeText(title.name,120,28);c.fillText(title.name,120,28);
    }
  },
  draw(c,title,x,y,time){
    const tier=title.tier||0,w=c.measureText(title.name).width/2+13,h=10;
    const [style,speed]=this.styles[title.name]||this.styles['初来乍到'];
    const accent=['#91ad72','#87ada0','#c9ad69','#9cb7a0','#bc885e','#a9b6b3','#d7b16e','#bf7c79','#b5a3bc'][style];
    c.save();c.translate(x,y-4);
    c.beginPath();
    if(style===0){
      c.moveTo(-w-5,-h+2);c.lineTo(-w+3,0);c.lineTo(-w-5,h-1);c.quadraticCurveTo(0,h+3,w+5,h-1);c.lineTo(w-3,0);c.lineTo(w+5,-h+2);c.quadraticCurveTo(0,-h-1,-w-5,-h+2);
    }else if(style===1){
      c.moveTo(-w,2);c.quadraticCurveTo(-w-8,-h-8,-w+11,-h);c.quadraticCurveTo(-w/2,-h-9,-12,-h);c.quadraticCurveTo(0,-h-7,12,-h);c.quadraticCurveTo(w/2,-h-9,w-11,-h);c.quadraticCurveTo(w+8,-h-8,w,2);c.quadraticCurveTo(w-4,h+3,w-12,h);c.lineTo(-w+12,h);c.quadraticCurveTo(-w-5,h+3,-w,2);
    }else if(style===2){
      c.moveTo(-w-2,-h);c.lineTo(-w+11,-h-2);c.lineTo(w+2,-h);c.lineTo(w,h-2);c.lineTo(w-9,h+2);c.lineTo(-w-3,h);c.lineTo(-w+1,2);c.lineTo(-w-3,-3);
    }else if(style===3){
      c.moveTo(-w+8,-h-2);c.lineTo(-15,-h);c.lineTo(0,-h-6);c.lineTo(15,-h);c.lineTo(w-8,-h-2);c.lineTo(w+2,-4);c.lineTo(w-1,6);c.lineTo(w-12,h+1);c.lineTo(9,h);c.lineTo(0,h+6);c.lineTo(-9,h);c.lineTo(-w+12,h+1);c.lineTo(-w-2,5);c.lineTo(-w-1,-5);
    }else{
      c.moveTo(-w+8,-h);c.lineTo(-12,-h);c.lineTo(-9,-h-3-tier*.5);c.lineTo(0,-h);c.lineTo(9,-h-3-tier*.5);c.lineTo(12,-h);c.lineTo(w-8,-h);c.lineTo(w+2,0);c.lineTo(w-8,h);c.lineTo(12,h);c.lineTo(0,h+3+tier*.5);c.lineTo(-12,h);c.lineTo(-w+8,h);c.lineTo(-w-2,0);
    }
    c.closePath();
    const base=c.createLinearGradient(0,-h,0,h);base.addColorStop(0,'#70543b');base.addColorStop(.45,'#3c2e25');base.addColorStop(1,'#51402f');
    c.fillStyle=base;c.fill();c.strokeStyle='#241a16';c.lineWidth=2;c.stroke();
    c.strokeStyle=tier>=2?accent:'#b89a6a';c.lineWidth=.8+tier*.09;
    c.shadowColor=accent;c.shadowBlur=(1.5+tier*1.7)*(.85+.15*Math.sin(time*(1+style*.2)));c.stroke();
    if(tier>=2){c.globalAlpha=.35;c.shadowBlur=4+tier*2;c.stroke();c.globalAlpha=1;}
    c.shadowBlur=0;
    c.save();c.clip();
    c.strokeStyle='#d5ba8620';c.lineWidth=.45;
    for(let n=0;n<9;n++){const py=-h+3+n*2;c.beginPath();c.moveTo(-w,py);c.quadraticCurveTo(Math.sin(n*2+style)*w*.4,py+1.5,w,py-.6);c.stroke();}
    const sweep=(time*speed)%(2*w+38)-w-19;
    const glow=c.createLinearGradient(sweep-12,0,sweep+12,0);glow.addColorStop(0,accent+'00');glow.addColorStop(.5,accent+(tier>=3?'45':'20'));glow.addColorStop(1,accent+'00');
    c.fillStyle=glow;c.fillRect(-w,-h,w*2,h*2);c.restore();
    if(style===0){
      c.strokeStyle='#cdb283';c.lineWidth=.65;for(const side of [-1,1])for(let n=0;n<4;n++){c.beginPath();c.moveTo(side*(w-9),-6+n*4);c.lineTo(side*(w-5),-5+n*4);c.stroke();}
    }else if(style===1){
      for(let n=0;n<4;n++){const f=(time*.2+n*.27)%1;c.globalAlpha=Math.sin(f*Math.PI)*.65;c.fillStyle='#b1d0b0';c.beginPath();c.arc((n%2?1:-1)*(w-8+n*2),-3-f*14,1.2,0,Math.PI*2);c.fill();}c.globalAlpha=1;
    }else if(style===2){
      for(const side of [-1,1]){c.fillStyle='#deb779';c.beginPath();c.arc(side*(w-7),-5,1.2,0,Math.PI*2);c.fill();c.strokeStyle='#302219';c.beginPath();c.moveTo(side*(w-9),-4);c.lineTo(side*(w-3),-6);c.stroke();}
    }else if(style===3){
      c.strokeStyle='#b7d4bd';c.lineWidth=.7;c.globalAlpha=.45+.3*Math.sin(time*2);for(const side of [-1,1]){c.beginPath();c.arc(side*(w-2),0,8,time*.5,time*.5+1.7);c.stroke();}c.globalAlpha=1;
    }
    for(let n=0;n<1+Math.floor(tier/2);n++){
      const f=(time*speed/(4*w+4*h)+n/(1+Math.floor(tier/2)))%1,d=f*(4*w+4*h);
      const px=d<2*w?-w+d:d<2*w+2*h?w:d<4*w+2*h?w-(d-2*w-2*h):-w;
      const py=d<2*w?-h:d<2*w+2*h?-h+d-2*w:d<4*w+2*h?h:h-(d-4*w-2*h);
      c.save();c.strokeStyle='#edcea0';c.shadowColor=accent;c.shadowBlur=3+tier*1.7;c.lineWidth=.8+tier*.08;
      c.beginPath();c.moveTo(px-2-tier*.35,py);c.quadraticCurveTo(px,py-.7,px+2+tier*.35,py);c.stroke();c.restore();
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.translate(w-3,0);
      c.strokeStyle='#c6a572';c.lineWidth=.8;c.beginPath();c.moveTo(-7,-h+3);c.quadraticCurveTo(5,-8,4,0);c.quadraticCurveTo(5,8,-7,h-3);c.stroke();
      c.fillStyle=accent;c.shadowColor=accent;c.shadowBlur=2+tier;
      c.beginPath();c.moveTo(0,-3);c.lineTo(2,0);c.lineTo(0,3);c.lineTo(-2,0);c.closePath();c.fill();
      if(tier>=3){c.globalAlpha=.45+.35*Math.sin(time*2+side);c.fillRect(-10,-h-2,2,2);}
      c.restore();
    }
    c.save();c.fillStyle=accent;c.strokeStyle='#38291e';c.lineWidth=.8;c.shadowColor=accent;c.shadowBlur=1+tier;
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.translate(w+1,0);c.beginPath();
      if(style===0){c.moveTo(0,-4);c.quadraticCurveTo(7,-5,7,1);c.quadraticCurveTo(5,6,0,4);c.quadraticCurveTo(5,0,0,-4);}
      else if(style===1){c.moveTo(-3,0);c.quadraticCurveTo(-1,-10,6,-7);c.quadraticCurveTo(12,0,7,0);c.lineTo(5,0);c.lineTo(5,6);c.lineTo(2,6);c.lineTo(2,0);}
      else if(style===2){c.moveTo(-2,-4);c.lineTo(6,-4);c.lineTo(8,5);c.lineTo(-3,5);c.closePath();c.moveTo(0,-4);c.quadraticCurveTo(2,-10,5,-4);}
      else if(style===3){c.moveTo(-3,4);c.lineTo(-2,-3);c.lineTo(2,-8);c.lineTo(6,-3);c.lineTo(6,4);}
      else{c.moveTo(-2,4);c.lineTo(-3,-3);c.lineTo(1,-7-tier*.4);c.lineTo(6,-3);c.lineTo(5,4);}
      c.closePath();c.fill();c.stroke();c.strokeStyle='#e0c89888';c.beginPath();c.moveTo(0,3);c.lineTo(3,-4);c.stroke();c.restore();
    }
    c.restore();
    c.restore();
  }
};
