window.drawDaylessHelm=(()=>{
  // Eye position, tilt in degrees and relative head size in each 362px frame.
  const response=[[165,101,-31,93],[235,183,19,94],[209,130,4,90],[201,138,2,95]];
  const head={
    sword:[
      [217,106,0,100],[217,106,0,100],[217,101,0,100],[221,111,0,100],
      [232,121,7,96],[231,117,7,96],[232,119,7,96],[238,122,7,96],
      [233,186,12,96],[208,100,4,96],[205,143,11,93],[229,155,10,93]
    ],
    staff:[
      [219,104,2,96],[218,101,2,96],[220,104,2,96],[219,109,2,96],
      [225,112,6,94],[228,112,6,94],[230,114,6,94],[234,116,6,94],
      [223,174,5,94],[203,85,5,89],[207,132,5,93],[218,144,9,93]
    ],
    bow:[
      [226,103,-2,95],[203,99,-2,95],[199,101,-2,95],[207,109,-2,95],
      [242,126,2,96],[233,118,2,96],[231,124,7,96],[229,123,7,96],
      [234,178,3,96],[206,92,-4,94],[163,136,1,96],[208,144,3,96]
    ]
  };
  // Eye anchor, scale, facing and the open visor traced in a 300-unit tile.
  const fit={
    trail:[206,212,.77,-1,'M99 170 Q152 144 259 202','L276 239 L154 255 L140 208'],
    spore:[204,218,.71,-1,'M99 181 Q131 169 222 204','L260 276 L170 272 L114 234'],
    crystal:[204,199,.75,-1,'M142 184 Q184 152 236 171 Q228 206 217 240','L212 262 L154 262'],
    root:[212,188,.74,1,'M131 195 L144 172 L239 139 L254 176','L274 226 L228 237 L195 241 L154 231'],
    rift:[202,217,.70,-1,'M181 207 L163 194 L144 171 Q178 167 217 201 L239 180 L224 205 L224 253','L224 265 L195 280'],
    star:[199,195,.73,-1,'M151 162 Q191 112 220 181 L232 154 L229 214 L222 249','L218 260 L172 253 L153 216'],
    core:[203,210,.72,1,'M173 199 L153 181 L153 161 Q187 149 212 185 L235 171 L229 199 L235 255','L236 258 L179 281']
  };
  return (c,weapon,index,gear,atlas)=>{
    const [x,y,tilt,size]=index<12?head[weapon][index]:response[index-12];
    const [ax,ay,s,flip,opening,edge]=fit[gear.setId],tile=atlas.naturalWidth/4;
    c.save();
    // Leave room for raised sword/staff in the windup pose.
    if(index===14&&weapon!=='bow')c.clip(new Path2D('M-48 -48 H323 L229 101 L216 108 L218 124 L229 153 L279 208 H-48 Z'));
    c.translate(x,y);c.rotate(tilt*Math.PI/180);c.scale(size/100,size/100);
    // Tuck the forelock beneath the helmet while preserving the side curls.
    c.save();
    c.clip(new Path2D('M-89 -117 L69 -122 L81 20 L28 20 L20 -4 L14 -26 L-14 -32 L-70 -49 L-95 -34 Z'));
    c.clearRect(-100,-128,182,150);
    c.restore();
    c.globalCompositeOperation='destination-over';
    c.fillStyle='#34221d';
    c.fill(new Path2D('M-40 -49 H16 Q28 -34 20 1 L-36 -2 Z'));
    c.globalCompositeOperation='source-over';
    c.scale(s,s);c.translate(-ax,-ay);
    c.save();
    const hole=new Path2D(opening+edge+'Z');hole.rect(0,0,300,300);
    c.clip(hole,'evenodd');
    if(flip<0){c.translate(300,0);c.scale(-1,1);}
    c.drawImage(atlas,0,tile,tile,tile,0,0,300,300);
    c.restore();
    c.strokeStyle='#271a16';c.lineWidth=3;c.lineJoin='round';
    c.stroke(new Path2D(opening));
    c.restore();
  };
})();
