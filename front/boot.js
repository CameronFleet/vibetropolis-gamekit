import { bootError } from './boot-format.js';

export const BOOT_MS = 3500;
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?-+&.:/ ';
const rows = [
 '0e11111f111111','1e11111e11111e','0f10101010100f','1e11111111111e','1f10101e10101f',
 '1f10101e101010','0f10101711110f','1111111f111111','1f04040404041f','0702020212120c',
 '11121418141211','1010101010101f','111b1515111111','11191513111111','0e11111111110e',
 '1e11111e101010','0e11111115120d','1e11111e141211','0f10100e01011e','1f040404040404',
 '1111111111110e','11111111110a04','1111111515150a','11110a040a1111','11110a04040404','1f01020408101f',
 '0e11131519110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202',
 '1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e',
 '04040404040004','0e110102040004','0000001f000000','0004041f040400','0c12140815120d',
 '00000000000606','00060600060600','01010204081010','00000000000000'
].map(s=>s.match(/../g).map(hex=>parseInt(hex,16)));

function letters(ctx, text, cy, size, colour, dy = 0) {
  const width = (text.length * 6 - 1) * size;
  const left = Math.round((320-width)/2);
  ctx.fillStyle = colour;
  for (let i=0;i<text.length;i++) {
    const glyph=rows[chars.indexOf(text[i])];
    for (let j=0;j<7;j++) for (let k=0;k<5;k++)
      if(glyph[j] & (16>>k)) ctx.fillRect(left+(i*6+k)*size,cy+j*size+dy,size,size);
  }
}

function title(ctx, name, accent) {
  const latin=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
  if(latin.length && latin.length<=25 && [...latin].every(c=>chars.includes(c))){
    const n=Math.min(4,Math.floor(294/(latin.length*6-1))), top=Math.round(27-3.5*n);
    letters(ctx,latin,top,n,'#0b0925',5);
    letters(ctx,latin,top,n,accent,3);
    const fill=ctx.createLinearGradient(0,top,0,top+7*n);
    fill.addColorStop(0,'white'); fill.addColorStop(.55,'#fff8d4');fill.addColorStop(1,accent);
    letters(ctx,latin,top,n,fill);
  }else{
    // Preserve names outside the pixel alphabet.
    ctx.font='bold 19px monospace';ctx.textAlign='center';
    ctx.fillStyle=accent;ctx.fillText(name,160,36,294);
    ctx.fillStyle='white';ctx.fillText(name,160,34,294);
  }
}

function fallback(accent) {
  return {
    sky:['#100d2c','#392754'],palette:[accent,'#fff7c5','#412564','#f96999'],stars:72,
    sprites:[{x:160,y:94,scale:4,dy:4,period:2100,frames:[[
      '.......1.......','......101......','.....10001.....','.....10001.....',
      '....1000001....','..11000000011..','110000000000011','.1000200020001.',
      '..10020002001..','...100000001...','...100333001...','..10000000001..',
      '..10001110001..','.10111...11101.','.11.........11.'
    ]]}],
  };
}

// Return a pure time sampler for the host, still previews and frame-by-frame review.
export function bootPainter(canvas, game, height=180) {
  canvas.width=320; canvas.height=height;
  // On an upright display give the title and meter their own sky and
  // foreground, keeping the sprite proportions and the hero in the middle.
  const extra=height-180, zoom=1+Math.min(.45,extra/680);
  const floor=Math.round(height/2+90*zoom);

  const ctx=canvas.getContext('2d',{alpha:false});
  const light=game.front?.light ?? game.colour;
  const accent=typeof light==='string' && /^#[0-9a-f]{6}$/i.test(light)?light:'#8df9fd';
  const custom=game.front?.boot;
  const b=custom && !bootError(custom)?custom:fallback(accent);
  const sky=ctx.createLinearGradient(0,0,0,floor);
  const shade=ctx.createLinearGradient(0,floor-32,0,floor);
  shade.addColorStop(0,'#09081d00');shade.addColorStop(1,'#09081d');
  sky.addColorStop(0,b.sky[0]);sky.addColorStop(1,b.sky[1]);
  const sprites=b.sprites.map(s=>({...s,images:s.frames.map(frame=>{
    const image=canvas.ownerDocument.createElement('canvas');
    image.width=frame[0].length; image.height=frame.length;
    const pen=image.getContext('2d');
    frame.forEach((row,y)=>[...row].forEach((c,x)=>{
      if(c!=='.'){pen.fillStyle=b.palette[parseInt(c,16)];pen.fillRect(x,y,1,1)}
    }));
    return image;
  })}));
  ctx.imageSmoothingEnabled=false;
  return (ms,calm=false,attract=false)=>{
    const time=calm?0:ms;
    ctx.fillStyle=sky; ctx.fillRect(0,0,320,height);
    for(let i=0;i<Math.round((b.stars??46)*floor/180);i++){
      const x=(83*i+13*i*i+7)%320,y=(43*i+9*i*i+15)%(floor-18);
      ctx.globalAlpha=.58+.38*Math.sin(time*.003+i*13);
      ctx.fillStyle=i%3?'white':accent;
      ctx.fillRect(x,y,1,1);
      if(i%9===0){ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3)}
    }
    ctx.globalAlpha=1;
    ctx.save();
    ctx.translate(160,height/2);ctx.scale(zoom,zoom);ctx.translate(-160,-90);
    for(const [index,...p] of b.scenery??[]){
      ctx.fillStyle=b.palette[index];ctx.beginPath();ctx.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
      ctx.closePath();ctx.fill();
    }
    for(const s of sprites){
      const z=((time+(s.phase??0))%(s.period??1600))/(s.period??1600);
      const wave=Math.sin(2*Math.PI*z);
      const image=s.images[Math.floor(z*s.images.length)];
      const w=image.width*(s.scale??1),h=image.height*(s.scale??1);
      ctx.drawImage(image,Math.round(s.x+wave*(s.dx??0)-w/2),Math.round(s.y+wave*(s.dy??0)-h/2),w,h);
    }
    ctx.restore();
    if(attract) return;
    if(extra>0){
      ctx.fillStyle=shade;ctx.fillRect(0,floor-32,320,height);
    }
    ctx.save();
    ctx.translate(0,Math.round(extra*.20));
    title(ctx,game.name,accent);
    ctx.restore();
    ctx.save();
    ctx.translate(160,159+Math.round(extra*.78));ctx.scale(zoom,zoom);ctx.translate(-160,-159);
    ctx.fillStyle='#09081dea';ctx.fillRect(78,145,164,29);
    ctx.fillStyle=accent;ctx.fillRect(78,145,2,29);ctx.fillRect(240,145,2,29);
    letters(ctx,'LOADING',150,1,'#fff7e3');
    // Elapsed intro, never a claim about download progress.
    const count=Math.min(23,1+Math.floor(22*ms/BOOT_MS));
    for(let i=0;i<23;i++){
      ctx.fillStyle=i<count?(i===count-1?'#fffde4':accent):'#413958';
      ctx.fillRect(92+6*i,162,5,6);
    }
    ctx.restore();
    ctx.fillStyle='#00001d11';
    for(let y=1;y<height;y+=2)ctx.fillRect(0,y,320,1);
  };
}

// The host owns time, focus, cancellation and the real ready signal.
export function bootCard(parent,game,onBack) {
  const panel=document.createElement('div'), canvas=document.createElement('canvas');
  panel.dataset.cabinetBoot=game.id;
  panel.setAttribute('role','status');
  panel.setAttribute('aria-label','Loading '+game.name);
  panel.style.cssText='position:absolute;inset:0;display:grid;place-items:center;background:#0c091d;overflow:hidden;z-index:0;pointer-events:auto';
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;image-rendering:pixelated';
  const art=game.front?.boot;
  if(art && !bootError(art)) panel.style.background='linear-gradient('+art.sky[0]+', '+art.sky[1]+')';
  panel.append(canvas);
  if(onBack){
    panel.style.position='fixed';
    panel.style.zIndex='9';
    const back=document.createElement('button');
    back.type='button';
    back.textContent='← Back';
    back.style.cssText='position:absolute;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));background:#14112acc;color:white;border:1px solid #fff6;border-radius:8px;min-height:44px;padding:6px 14px;font:600 14px system-ui;cursor:pointer';
    back.onclick=onBack;
    panel.append(back);
  }
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  parent.append(panel);
  const height=()=>Math.max(180,Math.min(800,Math.round(320*panel.clientHeight/(panel.clientWidth||1))));
  let paint=bootPainter(canvas,game,height());
  const start=performance.now();
  const resize=new ResizeObserver(()=>{
    if(canvas.height!==height()){
      paint=bootPainter(canvas,game,height());
      paint(performance.now()-start,calm.matches);
    }
  });
  resize.observe(panel);
  let id, last=-100;
  const tick=now=>{
    const elapsed=Math.max(0,now-start);
    if(now-last>=1000/30 || elapsed>=BOOT_MS && last-start<BOOT_MS){
      paint(elapsed,calm.matches);
      last=now;
    }
    if(!calm.matches || elapsed<BOOT_MS) id=requestAnimationFrame(tick);
  };
  tick(start);
  if(!calm.matches) panel.animate([{opacity:0},{opacity:1}],{duration:180});
  return {
    until:start+BOOT_MS,
    remove(reveal=false){
      resize.disconnect();
      cancelAnimationFrame(id);
      if(!reveal || calm.matches) return panel.remove();
      panel.style.pointerEvents='none';
      const fade=panel.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});
      fade.onfinish=()=>panel.remove();
    },
  };
}
