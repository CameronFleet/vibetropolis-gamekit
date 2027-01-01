import {sculpt} from './sculpt.js';
import {bezel} from './bezels.js';
import {upholster} from './sofa.js';

export function consoleGeometry(T,design,empty) {
  const shop=sculpt(T);
  const {pad,box,puff}=shop;
  // A low braided rug, with contact shadows under the stand and sofa.
  const mat=(w,d,y,c)=>pad(0,y,0,w,.024,d,c,6,null,1,48,4);
  mat(6.34,3.52,.034,design.shell);
  mat(6.21,3.43,.042,design.trim);
  mat(6.115,3.35,.051,design.shell);
  if (empty) {
    empty(box,puff);
    return shop.build();
  }
  for(const [z,w,d] of [[1,4.67,1.44],[-1.22,5.64,.93]])pad(0,.061,z,w,.022,d,'#0d1222',4,null,1,24,4);
  bezel(shop,design);
  const sofaStart=shop.count;
  upholster(shop,design);
  const geo=shop.build();
  geo.userData.sofaStart=sofaStart;
  return geo;
}

// A live title card in the aisle. The maker preview uses the same artwork.
export function marquee(ctx,{bezel,shell,trim,accent},name,id=1,seats=[],locked=false) {
  const paper=bezel==='sketchbook', blot=bezel==='inkblot', dial=bezel==='tuner', field=bezel==='stadium';
  const light='#fff6df', dark='#121934', mid=paper?dark:trim;
  ctx.save();
  ctx.lineCap=ctx.lineJoin='round';
  ctx.textAlign='center';
  function line(c,w,points) {
    ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  }
  const fill=ctx.createRadialGradient(512,252,20,512,252,566);
  fill.addColorStop(0,paper?'#fff8df':field?'#0e624c':shell);
  fill.addColorStop(1,paper?'#ffeec9':field?'#092837':'#0b1023');
  ctx.fillStyle=fill;ctx.fillRect(0,0,1024,512);
  if(paper){
    for(let j=0;j<12;j++)line('#3281ae36',3,[[0,25+j*44],[1024,25+j*44]]);
    line('#f04c694a',4,[[76,0],[76,512]]);
    line(trim,22,[[141,323],[416,295],[813,280],[916,283]]);
    line('#f34e75',8,[[172,337],[651,305],[880,314]]);
    for(const [x,y] of [[134,121],[886,388]]){
      line(accent,9,Array.from({length:11},(_,i)=>{
        const a=i*Math.PI/5,r=i%2?15:41;return [x+Math.sin(a)*r,y-Math.cos(a)*r];
      }));
    }
  }else if(blot){
    for(let i=0;i<19;i++){
      const h=62+Math.sin(i*7)*41, x=19+55*i;
      line('#6233b9',60,[[x,-18],[x,h-23]]);
    }
    for(const s of [-1,1])for(let i=0;i<13;i++){
      const x=512+s*(452+Math.cos(i*5)*46),y=144+i*28;
      ctx.fillStyle=i%2?accent:trim;
      ctx.beginPath();ctx.arc(x,y,5+Math.abs(Math.sin(i*4))*10,0,Math.PI*2);ctx.fill();
    }
  }else if(dial){
    for(const s of [-1,1])for(let i=0;i<7;i++){
      const x=512+s*(485-i*18),h=50+Math.cos(i*3)*22+21*Math.sin(i*5.2);
      line(s<0?trim:accent,11,[[x,238-h],[x,238+h]]);
    }
    for(let i=0;i<41;i++) {
      const x=152+i*18;
      line(i===20?light:i<20?trim:accent,4,[[x,334],[x,334-(i%5?10:23)]]);
    }
  }else if(field){
    for(let i=0;i<16;i++){
      ctx.fillStyle='#a8ffce09';ctx.fillRect(i*68,0,34,512);
    }
    for(const s of [-1,1]){
      const x=512+450*s;
      for(let j=0;j<17;j++)line('#d3ffe887',3,[[x,48+26*j],[x-s*(j%4?12:37),48+26*j]]);
    }
    line('#ffffff42',4,[[62,51],[62,461],[962,461],[962,51],[62,51]]);
  }
  const label=(s,y,h,col)=>{
    ctx.font='800 '+h+'px ui-monospace,monospace';
    ctx.fillStyle=col;
    ctx.fillText(s,512,y,886);
  };
  label('PARTY GAMES   /   '+String(id).padStart(2,'0'),blot?145:112,35,mid);
  ctx.save();
  ctx.translate(512,blot?286:271);
  if(paper||blot)ctx.rotate(-.05);
  const title=field?name.toUpperCase():name;
  ctx.font=(dial||field?'italic ':'')+'900 '+(dial?134:blot?140:115)+'px system-ui,sans-serif';
  const max=dial?692:790;
  ctx.lineWidth=13;ctx.strokeStyle=paper?light:dark;ctx.strokeText(title,0,0,max);
  ctx.fillStyle=paper?accent:blot?accent:field?'#d93333':trim;
  ctx.fillText(title,0,8,max);
  ctx.fillStyle=paper?dark:blot?trim:light;ctx.fillText(title,0,0,max);
  ctx.restore();
  label(locked?'INVITE ONLY':seats.filter(Boolean).length+' / 4  SEATED',398,39,mid);
  for(let i=0;i<4;i++){
    const x=410+i*68;
    line(seats[i]?mid:paper?'#211e5244':'#efe4ff52',9,[[x-22,431],[x+22,431]]);
  }
  ctx.restore();
}

export function screen(T) {
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d'), map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const tv=new T.Mesh(new T.PlaneGeometry(4.82,2.48),new T.MeshBasicMaterial({map}));
  tv.position.set(0,2.29,-1.125);
  return {tv,ctx,map};
}
