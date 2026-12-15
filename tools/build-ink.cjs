// Bake the game's stroke shader once. No per-frame readback, including on file:// and mobile.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const dist = path.join(__dirname, '../dist');
const assets = path.join(dist, 'assets');

function strokeScale(name) {
  if (/^(hero|npc-|enemy|boss|hud|gear|ambient)/.test(name)) return .5;
  if (/^(bg-far|bg-mid|camp-background)/.test(name)) return .25;
  return 1 / 3;
}

function renderInk(src, width, height, scale, name) {
  const out = Buffer.from(src);
  const light = new Uint8Array(width * height);
  const hist = new Uint32Array(48);
  for (let i = 0; i < light.length; i++) {
    const p = i * 4;
    light[i] = src[p+3] < 96 ? 255 : (src[p]+2*src[p+1]+src[p+2]) >> 2;
    if (light[i] < hist.length) hist[light[i]]++;
  }
  // The different atlases use different brown-black inks. Exclude shadow fills.
  let ink = 12;
  for (let i = 13; i <= 38; i++) if (hist[i] > hist[ink]) ink = i;
  const camp = name.startsWith('camp-'), far = name.startsWith('bg-far');
  const limit = ink + (camp ? 5 : far ? 7 : 16);
  const axes = [1, width, width+1, width-1];
  const trim = new Float32Array(light.length);
  const distance = new Float32Array(light.length);
  const ring = [];
  const mid = name.startsWith('bg-mid');
  // Start propagation one pixel inside clean paint to avoid retaining the old AA fringe.
  for (let i = width+1; i < light.length-width-1; i++) {
    if (src[i*4+3] < 96) { distance[i] = Infinity; continue; }
    if (light[i] >= limit && light[i-1] >= limit && light[i+1] >= limit &&
        light[i-width] >= limit && light[i+width] >= limit) continue;
    distance[i] = 99;
    ring.push(i);
    let shortest = camp ? 11 : far ? 22 : 38;
    for (const step of axes) {
      const x = i%width, diagonal = step > 1 && step !== width;
      const max = step === width ? 38 : Math.min(38,x,width-1-x);
      let a = 1, b = 1;
      while (a < max && light[i-a*step] < limit) a++;
      while (b < max && light[i+b*step] < limit) b++;
      const span = (a+b-1)*(diagonal ? Math.SQRT2 : 1);
      if (span >= shortest || a >= max || b >= max) continue;
      const outer = src[(i-a*step)*4+3] < 96 || src[(i+b*step)*4+3] < 96;
      shortest = span;
      trim[i] = span*(1-scale)*(outer ? 1 : .5);
    }
  }
  // A chamfer distance field keeps the AA edge continuous on tight curves and corners.
  for (const i of ring) distance[i] = Math.min(distance[i],distance[i-1]+1,distance[i-width]+1,
    distance[i-width-1]+1.414,distance[i-width+1]+1.414);
  const layers = Array.from({length:400},()=>[]);
  for (let n = ring.length-1; n >= 0; n--) {
    const i = ring[n];
    const d = distance[i] = Math.min(distance[i],distance[i+1]+1,distance[i+width]+1,
      distance[i+width-1]+1.414,distance[i+width+1]+1.414);
    if (d < 40) layers[Math.floor(d*10)].push(i);
  }
  const neighbors = [-width-1,-width,-width+1,-1,1,width-1,width,width+1];
  for (const layer of layers) for (const i of layer) {
    let r=0, g=0, b=0, sum=0;
    for (const offset of neighbors) {
      const j = i+offset;
      if (distance[j] >= distance[i]-.09 || !src[j*4+3]) continue;
      const w = Math.min(1,distance[i]-distance[j]+.3);
      // Sample beyond the original ink fringe on the large, pale stalactites.
      const p = 4*(mid && !distance[j] && distance[j+offset] === 0 ? j+offset : j);
      r += out[p]*w; g += out[p+1]*w; b += out[p+2]*w; sum += w;
    }
    if (sum) { out[4*i]=r/sum; out[4*i+1]=g/sum; out[4*i+2]=b/sum; }
  }
  // Smooth the brush-width estimate, not the colour or source silhouette.
  const temp = new Float32Array(light.length);
  for (let pass=0; pass<4; pass++) {
    const from = pass%2 ? temp : trim, to = pass%2 ? trim : temp;
    for (const i of ring) {
      let t=from[i]*2, n=2, narrow=from[i];
      for (const offset of neighbors) if (distance[i+offset] > 0 && distance[i+offset] < 99) {
        if(distance[i+offset]>1.5&&from[i+offset]>0)narrow=Math.min(narrow,from[i+offset]);
        t+=from[i+offset]; n++;
      }
      // Keep joins continuous when several brush strokes meet.
      to[i]=Math.min(t/n,narrow+1.25);
    }
  }
  for (const i of ring) {
    const guard = Math.min(1,trim[i]*2);
    const opacity = 1-guard*Math.min(1, Math.max(0, .5+(1.5+trim[i]-distance[i])/1.8));
    for (let c = 0; c < 3; c++) {
      const p = i*4+c;
      out[p] = Math.round(out[p]+(src[p]-out[p])*opacity);
    }
  }
  return out;
}

// Bake the fibres in sprite space. A fixed cell for the spring keeps its paper
// stationary across all eight animation frames.
async function bakePaper(file) {
  const {data,info}=await sharp(path.join(assets,file)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const spring=file.includes('spring'),platform=file.includes('platform');
  const w=info.width/(spring?4:1),h=info.height/(spring?2:1);
  const size=platform?2350:spring?550:Math.max(w,h);
  const paper=await sharp(path.join(assets,'xuan-paper-v1.webp')).resize(size,size)
    .greyscale().raw().toBuffer();
  const wash=await sharp(paper,{raw:{width:size,height:size,channels:1}})
    .extract({left:0,top:0,width:Math.ceil(w/4),height:Math.ceil(h/4)})
    .resize(w,h,{fit:'fill'}).greyscale().raw().toBuffer();
  for(let y=0;y<info.height;y++) for(let x=0;x<info.width;x++){
    const p=(y*info.width+x)*4;
    if(!data[p+3])continue;
    const u=x%w,v=y%h,light=(data[p]+data[p+1]*2+data[p+2])/4;
    const pigment=Math.min(1,Math.max(0,(light-32)/52),(255-light)/52);
    const fibre=paper[v*size+u]-128;
    const value=(fibre*.24+(wash[v*w+u]-128)*.17-3)*pigment;
    for(let c=0;c<3;c++){
      const toned=data[p+c]+value+(light-data[p+c])*.09*pigment;
      data[p+c]=Math.max(0,Math.min(255,Math.round(toned)));
    }
  }
  await sharp(data,{raw:info}).webp({quality:96,alphaQuality:100,smartSubsample:true})
    .toFile(path.join(assets,file.replace('.webp','.paper.webp')));
}

async function build() {
  // Smaller, lower contrast paper behind type and tiny ability symbols.
  await sharp(path.join(assets,'xuan-paper-v1.webp')).resize(448).linear(.48,66.56)
    .webp({quality:87}).toFile(path.join(assets,'xuan-ui-v1.webp'));
  const refs = ['game.js','index.html','style.css','base.css'].map(file =>
    fs.readFileSync(path.join(dist,file),'utf8')).join('\n');
  const textures = new Set(refs.match(/[\w-]+-ink-v\d+(?=\.png|\.fine\.webp)/g));
  for(const name of new Set(refs.match(/cave-[\w-]+(?=\.paper\.webp)/g)))await bakePaper(name+'.webp');
  for (const name of textures) {
    const {data,info} = await sharp(path.join(assets,name+'.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const scale = strokeScale(name);
    const pixels = renderInk(data,info.width,info.height,scale,name);
    const output = await sharp(pixels,{raw:info}).webp({quality:95,alphaQuality:100,smartSubsample:true})
      .toFile(path.join(assets,name+'.fine.webp'));
    console.log(name,scale,output.size);
  }
}

if (require.main === module) build();
module.exports = {renderInk,strokeScale,bakePaper};
