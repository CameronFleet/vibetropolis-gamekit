import {CAPACITY,seatX} from './couch.js';
import {tau} from './sculpt.js';

const {sin,cos,exp,PI}=Math;
const ivory='#fff3d5', ink='#18132e', sides=[-1,1];

export function upholster(shop,{sofa,fabric,accent,trim,shell}) {
  const {pad,pipe,drum,bead,welt}=shop;
  const paint=sofa==='paintbox', monster=sofa==='tentacles', music=sofa==='spectrum', glove=sofa==='dugout';
  const tufts=sofa==='tufted', wave=sofa==='wave', racing=sofa==='racing';
  const swatches=paint ? [fabric,accent,trim,'#5779ff'] :
    music ? [trim,fabric,'#ffbb41',accent] : Array(CAPACITY).fill(fabric);
  // Tapered feet and a sprung base. The skirt curves around the sides so
  // there is still a continuous silhouette between the separate cushions.
  for(const s of sides)for(const z of [.51,1.48]) {
    drum(s*1.95,.167,z,.067,.19,shell,'y',.112,10);
    drum(s*1.95,.107,z,.081,.044,glove?ivory:accent,'y',.081,10);
  }
  pad(0,.32,1,4.52,.29,1.38,shell,6);
  pad(0,.29,1.04,4.46,.07,1.39,glove?ivory:trim,6,null,0);
  pad(0,.392,1.461,4.25,.35,.355,shell,5);
  for(let i=0;i<CAPACITY;i++){
    const x=seatX(i), c=swatches[i], edge=glove?'#ffbc68':paint||music?ivory:trim;
    // A loaded seat bows in the middle and swells at the front seam.
    const seat=pad(x,.47,.91,.963,.29,1.115,c,4.4,(a,b,k)=>[
      a*(1-.025*k),b-.17*Math.max(0,b)*(1-a*a)*(1-k*k),k
    ]);
    welt(seat,-.89,.012,edge);
    const high=music?[.97,1.12,1.01,1.10][i]:monster?1.04+.065*(i%2):glove?1.09:
      wave?.96+.1*cos(x*2.1):1.045;
    const h=high-.32;
    // Each back pillow leans away from the sitter. Pull the fabric inward
    // at the buttons. Use this same surface for the welt and leather laces.
    const back=pad(x,.32+h/2,1.486,.981,h,.422,c,glove?2.9:monster?2.5:3.6,(a,b,k)=>{
      const tuck=tufts||music||glove?exp(-11*(a*a+(b-.04)**2)):0;
      const roll=music||wave?.094*sin(a*2+i*1.45):glove?.05*cos(a*4):.023*cos(a*3);
      const folds=.085*cos(12*a+2*b)*exp(-15*(b+.79)**2);
      return [a*(.966+.026*b)+b*x*.026,b+roll*(b+1)/2,k*(1-.39*tuck+folds)+.21*b];
    },1,24,16);
    for (const face of [-1,1])welt(back,.75*face,glove?.018:.012,edge);
    if (tufts||music||glove) {
      for(const face of sides)bead(x,.325+h/2,1.487+face*.134,.09,.086,.05,glove?'#732d1b':shell);
    }
    if (glove) {
      for(let j=0;j<11;j++) {
        const t=(j+.5)*PI/11;
        pipe([back(t-.042,.54),back(t,.735),back(t+.042,.89)],.014,ivory,false,3);
      }
    }
    if (paint) {
      // Small embroidered paint daubs double as seat numbers.
      for(let j=0;j<=i;j++)bead(x+(j-i/2)*.132,.737,1.702,.098,.098,.028,ivory);
    }
    if (racing)for(const s of sides)pipe([back(-PI*.5+s*.28,1),[x+.125*s,.72,1.707],back(PI*.5-s*.28,.78)],.028,trim);
    if (monster) {
      // Four pairs of eyes. One pair is looking the other way.
      for(const s of sides){
        bead(x+.127*s,.753,1.689,.23,.201,.088,ivory);
        bead(x+.127*s+(i===2?.043:-.043),.753,1.728,.085,.102,.033,ink);
      }
    }
  }
  for(const s of sides){
    const ax=2.118*s;
    // Rolled arms wrap around the ends of the skirt.
    pad(ax,.52,1,.464,.74,1.35,fabric,3.7, (a,b,k)=>[a+.12*s*b,b+.16*k,k]);
    if(monster) {
      tentacle(shop,s,fabric,accent,trim);
    } else if (glove) {
      pad(ax,.71,.91,.47,.43,1.15,fabric,3);
      baseball(shop,ax,.828,1.42,.302,accent);
      baseball(shop,ax,.715,.5,.255,accent);
    } else if(music) {
      pad(ax,.788,.964,.56,.55,1.23,shell,2.75);
      for(const d of sides) {
        const z=.974+d*.59;
        drum(ax,.8,z,.307,.094,s===1?accent:trim);
        drum(ax,.8,z+d*.065,.254,.063,ink);
        drum(ax,.8,z+d*.102,.19,.066,ivory);
        const angle=s*.61;
        pipe([[ax,.8,z+d*.138],[ax+.148*sin(angle),.8+.148*cos(angle),z+d*.138]],.018,ink,false,2);
      }
    } else {
      const col=paint?(s<0?trim:fabric):racing?accent:fabric;
      const roll=pad(ax,.79,.968,.49,.493,1.406,col,2.8);
      for(const d of sides)welt(roll,d*.913,.018,paint?ivory:trim);
      if(paint) {
        for(const d of sides){
          const z=.974+.494*d;
          drum(ax,.79,z,.248,.158,'#aac4db');
          for(const q of sides)drum(ax,.79,z+.063*q,.255,.016,ivory);
          drum(ax,.79,z+.141*d,.232,.143,accent);
          drum(ax,.79,z+.227*d,.161,.051,ink);
          bead(ax,.79,z+.25*d,.208,.208,.072,col);
        }
      }
    }
  }
}

function baseball({bead,pipe},x,y,z,r,c) {
  bead(x,y,z,2*r,2*r,2*r,ivory);
  // The seams run over the sphere. Stitch direction follows the curved seam.
  for(const s of sides){
    const point=(t,a=0)=>{
      const u=s*(.47+.205*cos(2*t)+a),v=(r+.006)*cos(u);
      return [x+(r+.006)*sin(u),y+v*cos(t),z+v*sin(t)];
    };
    pipe(Array.from({length:24},(_,i)=>point(i*tau/24)),.007,c,true,30);
    for(let i=0;i<18;i++){
      const t=i*tau/18;
      pipe([point(t-.053,-.12),point(t),point(t+.053,.12)],.009,c,false,2);
    }
  }
}

function tentacle({pipe,bead},s,fabric,accent,trim) {
  const curl=t=>{
    const a=(1.71*t-.58)*PI, r=.57-.385*t;
    return [s*(2.383+r*cos(a)),.933+r*sin(a),1.404-.83*(1-t)**6];
  };
  const path=Array.from({length:21},(_,i)=>curl(i/20));
  pipe(path,.162,fabric,false,36);
  bead(...path.at(-1),.328,.325,.323,fabric);
  for(let j=0;j<10;j++){
    const [x,y,z]=curl(.171+.083*j);
    bead(x,y,z+.151,.13,.13,.061,accent);
    bead(x,y,z+.18,.065,.065,.024,j===9?trim:'#702573');
  }
}
