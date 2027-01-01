import {tau} from './sculpt.js';

const dark='#11132a', cream='#fff2d6', gold='#ffbf40', sides=[-1,1];
const {PI, sin, cos}=Math;

export function bezel(shop,design) {
  const {box,puff,pad}=shop;
  const {shell,accent,trim,bezel}=design;
  const fit={sketchbook,inkblot,tuner,stadium}[bezel];
  if(!fit)return classic(box,puff,design);
  // Recessed glass, gasket and case share a fixed 4.82 × 2.48 m aperture.
  pad(0,2.23,-1.487,5.83,3.02,.505,shell,10,null,0,40,12);
  puff(0,2.29,-1.317,5.241,2.902,.259,trim);
  box(0,2.29,-1.218,5.008,2.66,.13,dark);
  for(const s of sides) {
    pad(1.83*s,.44,-1.34,1.31,.72,.59,shell,6,null,0);
    box(1.83*s,.128,-1.31,1.39,.108,.72,accent);
  }
  fit(shop,design);
}

function sketchbook({box,drum,pad,pipe,bead},{shell,trim,accent,fabric}) {
  const paints=[fabric,accent,trim,'#5789ff'];
  // Loose pages, punch holes and brass loops around the top edge.
  for(let j=0;j<3;j++)
    box(0,2.318+j*.03,-1.325+j*.073,5.27-j*.05,3.13,.067,j===1?'#dcb478':cream,(j-1)*.021);
  box(0,2.29,-1.138,4.938,2.597,.02,shell);
  for(let i=-5;i<=5;i++) {
    const x=i*.425;
    drum(x,3.789,-1.128,.092,.058,dark);
    pipe([[x,3.79,-1.10],[x,3.83,-1.02],[x,4.132,-1.102],[x,4.155,-1.49],[x,3.71,-1.59]],.049,gold,false,14);
  }
  for (const s of sides) {
    const x=s*2.788, c=s<0?accent:trim;
    drum(x,2.28,-1.136,.255,2.7,c,'y',.255,8);
    drum(x,3.85,-1.136,.255,.46,'#ffc996','y',.078,8);
    drum(x,4.15,-1.136,.079,.158,dark,'y',.009,8);
    box(x-.085,2.298,-.888,.046,2.521,.024,cream);
    drum(x,.91,-1.136,.268,.32,'#95aaca','y');
    for(const y of [.81,.914,1.018])drum(x,y,-1.136,.272,.03,cream,'y');
    pad(x,.606,-1.136,.511,.358,.511,'#fa5c7a',3,null,0);
  }
  pad(0,.492,-1.19,5.25,.477,.86,shell,5,null,0);
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.589;
    drum(x,.491,-.743,.202,.091,cream);
    bead(x,.491,-.701,.334,.334,.122,paints[i%4]);
  }
}

function inkblot({pad,bead,pipe},{shell,accent,trim,fabric}) {
  pad(0,.507,-1.305,5.55,.604,.742,fabric,3);
  for (const s of sides) {
    // The case is a puddle of ink. A pair of hooded eyes peers over the glass.
    pad(.548*s,3.962,-1.346,1.36,1.26,.695,shell,2.3,null,0,24,12);
    bead(.54*s,4,-1.119,.948,.834,.456,cream);
    bead(.54*s-.156,3.959,-.933,.418,.507,.242,dark);
    bead(.54*s-.234,4.074,-.812,.108,.124,.05,cream,2);
    pipe([[s*.053,4.178,-.859],[s*.487,4.41,-.915],[s*.92,4.465,-.997]],.095,fabric,false,10);
    pipe([[s*1.01,3.763,-1.316],[s*1.486,3.91,-1.253],[s*2.165,3.846,-1.26],[s*2.744,3.52,-1.31],[s*2.825,2.328,-1.284],
      [s*2.67,.835,-1.25],[s*2.342,.563,-1.22]],.293,shell,false,34);
    for(let i=0;i<5;i++) {
      const x=s*(2.72+.139*sin(i*4)), y=1.38+i*.391;
      bead(x,y,-1.04,.296,.453,.224,i%2?accent:trim);
      bead(x,y,-.939,.139,.203,.048,dark);
    }
    for(const [x,y,d] of [[1.39,4.25,.26],[1.85,4.119,.15],[2.38,4.01,.284],[2.805,3.91,.423],[2.982,3.572,.265]])
      bead(s*x,y,-1.297,d,d*1.268,d,iColor(x));
  }
  function iColor(x){return x>2.5?fabric:accent}
  for(let i=0;i<11;i++){
    const h=.204+.465*(.5+.5*sin(i*12.1)),x=(i-5)*.458;
    pad(x,.945-h*.5,-1.063,.345,h,.29,i%2?fabric:shell,2.4,null,0);
    bead(x-.046,.976-h,-.964,.085,.096,.076,accent);
  }
}

function tuner({drum,box,pad,pipe,bead},{shell,trim,accent}) {
  // Dial pivots around the zero on the brass scale. Meter markings run
  // from the cool end to the warm end, like the clue on the TV.
  const spectrum=[trim,'#49e1ac','#e4f66a',gold,accent];
  const arc=(a,r)=>[1.725*cos(a)*r,3.657+.943*sin(a)*r];
  pad(0,3.616,-1.443,3.866,2.18,.552,shell,2,null,0,32,12);
  drum(0,3.63,-1.141,.195,.1,dark);
  for(let j=0;j<25;j++){
    const a=PI*(.066+.868*j/24);
    const tick=(r,z)=>[...arc(a,r),z];
    pipe([tick(j%6?.67:.51,-.967),tick(.926,-.967)],j%6?.04:.059,spectrum[4-Math.floor(j/5)],false,2,2);
  }
  pipe(Array.from({length:35},(_,i)=>[...arc(i*PI/34,1.04),-1.053]),.049,gold,false,40);
  pipe([[0,3.658,-.856],[...arc(1.054,.861),-.856]],.052,cream,false,2,2);
  drum(0,3.688,-.838,.141,.11,accent);
  pad(0,.504,-1.31,5.66,.687,.81,shell,4.25,null,0);
  for (const s of sides) {
    pad(2.753*s,2.093,-1.302,.745,3.496,.757,'#8e4128',4.5,null,0);
    for (const y of [1.06,1.883,2.716,3.406]){
      const x=s*2.764, r=y>3?.272:.355;
      drum(x,y,-.959,r,.212,gold);
      drum(x,y,-.839,r*.91,.057,dark);
      drum(x,y,-.818,r*.71,.05,'#39405b','z',r*.47);
      bead(x,y,-.782,.732*r,.732*r,.178,s>0?accent:trim);
    }
  }
  for(let i=0;i<29;i++){
    const h=.108+.381*(.5+.5*sin(i*1.4));
    box((i-14)*.152,.303+h/2,-.893,.087,h,.076,spectrum[Math.floor(i/6)],0,2);
  }
}

function stadium({box,drum,pad,pipe},{shell,trim,accent}) {
  // Lit seven-segment readout. " ? " is the unknown estimate.
  pad(0,.524,-1.34,5.826,.707,.76,shell,5,null,0);
  box(0,4.048,-1.404,2.636,.913,.509,trim);
  box(0,4.048,-1.115,2.516,.799,.117,dark);
  for(const [x,bars] of [[-.792,'bcfg'],[0,'abg'],[.792,'abdeg']]){
    for(const [j,name] of ['a','g','d'].entries())
      box(x,4.055+.284*(1-j),-1.042,.31,.058,.052,bars.includes(name)?trim:'#473b3a',0,2);
    for(const [j,name] of ['f','b','e','c'].entries())
      box(x+(j%2?.183:-.183),4.055+(j<2?.146:-.146),-1.042,.056,.213,.052,bars.includes(name)?trim:'#473b3a',0,2);
  }
  box(0,3.967,-1.029,.059,.155,.058,trim,0,2);
  drum(0,3.769,-1.039,.043,.062,trim,'z',.043,10,2);
  for (const s of sides) {
    const x=s*2.72;
    for(const j of [-1,1])box(s*2.189+.312*j,3.847,-1.439,.068,.658,.134,'#8d9cb0');
    box(s*2.189,4.291,-1.39,1.355,.72,.244,shell,.138*s);
    for (let i=-2;i<=2;i++)for(const j of [-1,1]){
      const a=s*2.189+i*.245,b=4.29+j*.158+i*.034*s;
      drum(a,b,-1.201,.115,.166,trim,'z',.111,10);
      drum(a,b,-1.102,.089,.048,cream,'z',.089,10,2);
    }
    pad(x,2.187,-1.28,.517,3.228,.58,accent,5,null,0);
    for(let i=0;i<14;i++)
      box(x,1.07+.181*i,-.985,i%2?.155:.343,.047,.028,cream);
    for(const dx of [-.4,0,.4])
      box(s*1.73+dx,.516,-.951,.225,.225,.074,cream,.785);
    pipe([[s*3,.382,-1.328],[s*3,3.933,-1.328]],.065,trim,false,2);
  }
  box(0,.5,-.947,.482,.482,.09,trim,.785);
  box(0,.5,-.895,.332,.332,.05,'#207358',.785);
}
function classic(box,puff,{bezel,shell,accent,trim}) {
  const dark='#131328', paper='#fff2c0';
  box(0,.5,-1.35,5.95,.88,.8,shell);
  box(0,.94,-1.35,6.04,.07,.85,accent);
  box(0,2.29,-1.48,5.86,2.92,.36,shell);
  box(0,2.29,-1.27,5.06,2.72,.1,trim);
  box(0,2.29,-1.19,4.98,2.65,.1,dark);
  for (const s of [-1,1]) {
    const x=s*2.71;
    box(1.5*s,.5,-.937,2.79,.68,.032,dark);
    for (let i=0;i<9;i++) box(1.5*s,.21+i*.07,-.907,2.53,.018,.03,shell);
    if (bezel==='pencil') {
      // Coloured pencil rails with brass ferrules, pink erasers and graphite tips.
      const c=s>0?'#4cbcec':accent;
      puff(x,2.3,-1.23,.33,2.24,.32,c);
      box(x-.075,2.3,-1.067,.039,2.14,.012,paper);
      puff(x,3.42,-1.23,.35,.21,.34,trim);
      puff(x,3.64,-1.23,.33,.25,.32,'#fe7b97');
      for(let i=0;i<5;i++) box(x,1.19-.065*i,-1.22,.31-.06*i,.069,.27,i===4?dark:paper);
      for(let i=0;i<7;i++) box(s*(i+.43)*.35,3.69,-1.25,.27,.08,.15,[accent,trim,c,'#f36b95'][i%4]);
    } else if (bezel==='marquee') {
      puff(x,2.29,-1.25,.4,2.94,.24,accent);
      for(let j=0;j<8;j++) puff(x,1.12+j*.34,-1.105,.16,.16,.1,j%2?trim:paper);
      for(let j=0;j<9;j++) for(const y of [.897,3.694])
        puff(s*(.16+j*.285),y,-1.21,.102,.102,.088,trim);
      puff(s*.285,3.735,-1.4,.53,.31,.39,accent);
      puff(s*.285,3.755,-1.16,.23,.13,.08,paper);
      puff(s*.265,3.755,-1.11,.095,.112,.034,dark);
    } else if (bezel==='radio') {
      for(let j=0;j<14;j++) box(x,1.08+j*.094,-1.26,.29,.04,.074,trim);
      for(const y of [2.75,3.31]) {
        puff(x,y,-1.24,.39,.39,.29,dark);puff(x,y,-1.11,.31,.31,.14,accent);
        box(x,y+.07,-1.023,.029,.15,.03,dark);
      }
      box(0,s===1?3.675:.89,-1.29,5.13,.076,.1,accent);
    } else {
      for (let i=0;i<2;i++) for(let j=0;j<14;j++) {
        box(x+(i-.5)*.151,1.1+j*.183,-1.23,.117,.139,.15,j<6+i*4?accent:trim);
      }
      for(let j=0;j<16;j++) box(s*(.08+j*.16),3.69,-1.27,.16,.127,.1,j%2?dark:paper);
    }
  }
}
