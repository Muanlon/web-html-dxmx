window.DaylessBadges={
  rims:new Map(),
  ids:['leaf','compass','crystal','eliteBronze','eliteSilver','eliteGold','eliteCrimson','eliteMythic','bountyBronze','bountySilver','bountyGold','bountyCrimson','bountyMythic'],
  rank(id){return /Mythic/.test(id)?5:/Crimson/.test(id)?4:/Gold/.test(id)?3:/Silver/.test(id)?2:/Bronze/.test(id)?1:0;},
  color(id){return ['#a7bb7d','#c48f59','#abd6d5','#e5bd6d','#d77872','#c3a1de'][this.rank(id)];},
  html(id){const n=Math.max(0,this.ids.indexOf(id));return `<span class="profile-badge badge-rank-${this.rank(id)}" data-badge="${id}" style="background-position:${n%4*100/3}% ${Math.floor(n/4)*100/3}%;--badge-color:${this.color(id)}" aria-hidden="true"></span>`;},
  preview(id){return `<canvas class="badge-live-preview" data-badge-preview="${this.ids.includes(id)?id:'leaf'}" width="96" height="96" aria-hidden="true"></canvas>`;},
  previews(nodes,image,time){
    for(const node of nodes){
      const c=node.getContext('2d');c.clearRect(0,0,96,96);c.save();c.scale(3,3);
      this.draw(c,image,node.dataset.badgePreview,16,16,24,time);c.restore();
    }
  },
  draw(c,image,id,x,y,size,time){
    if(!image?.naturalWidth)return;
    const n=Math.max(0,this.ids.indexOf(id)),rank=this.rank(id),cell=image.naturalWidth/4,color=this.color(id);
    if(!this.rims.has(id)){
      const mask=document.createElement('canvas'),rim=document.createElement('canvas');mask.width=mask.height=rim.width=rim.height=192;
      const m=mask.getContext('2d'),r=rim.getContext('2d');
      m.drawImage(image,n%4*cell,Math.floor(n/4)*cell,cell,cell,0,0,192,192);
      m.globalCompositeOperation='source-in';m.fillStyle='#fff0bd';m.fillRect(0,0,192,192);
      for(let i=0;i<8;i++){const a=i*Math.PI/4;r.drawImage(mask,Math.cos(a)*(5+rank*.4),Math.sin(a)*(5+rank*.4));}
      r.globalCompositeOperation='destination-out';r.drawImage(mask,0,0);this.rims.set(id,rim);
    }
    c.save();c.shadowColor=color;c.shadowBlur=(5+rank*1.2)*(.85+.15*Math.sin(time*2));
    c.drawImage(this.rims.get(id),x-size/2,y-size/2,size,size);
    c.shadowBlur=0;c.filter='brightness(1.3)';
    c.drawImage(image,n%4*cell,Math.floor(n/4)*cell,cell,cell,x-size/2,y-size/2,size,size);
    c.filter='none';
    c.shadowBlur=3+rank;const f=(time*(.2+rank*.025))%1;
    c.fillStyle='#f6db9c';c.globalAlpha=Math.sin(f*Math.PI)*(.35+rank*.1);
    c.beginPath();c.arc(x-size*.3+size*.6*f,y-size*.2-Math.sin(f*Math.PI)*size*.15,.45+rank*.1,0,Math.PI*2);c.fill();
    if(rank>=3){c.fillStyle=color;c.beginPath();c.arc(x+Math.cos(time)*size*.43,y+Math.sin(time)*size*.33,.6,0,Math.PI*2);c.fill();}
    c.restore();
  }
};
