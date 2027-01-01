// Cabinet-local metres. +z faces the player. Shared by the practice street and arcade.
import { rgb } from '../tower/format.js';
import { SHAPE } from './format.js';
export const KIND = { tile: 0, brick: 1, timber: 2, metal: 3, cloth: 4, sign: 5, glow: 6, floor: 7 };
const DARK = [0.012, 0.014, 0.018],
  WARM = [1, 0.72, 0.4],
  CREAM = [0.72, 0.66, 0.52];

// Ear clipping lets offline review count the exact same triangles as the renderer.
function triangles(points, emit) {
  const turn=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x);
  const p=points.slice();
  if(p.reduce((sum,v,i)=>sum+turn([0,0],v,p[(i+1)%p.length]),0)<0) p.reverse();
  while(p.length>=3){
    const i=p.findIndex((b,i)=>{
      const a=p.at(i-1), c=p[(i+1)%p.length];
      return turn(a,b,c)>0 && !p.some(q=>q!==a&&q!==b&&q!==c&&turn(a,b,q)>=0&&turn(b,c,q)>=0&&turn(c,a,q)>=0);
    });
    if(i<0) break;
    emit([p.at(i-1),p[i],p[(i+1)%p.length]]);
    p.splice(i,1);
  }
}

export function shape(front, lot) {
  const [wall,trim,accent]=front.colours.map(rgb), light=rgb(front.light);
  const {art,machine}=front, profile=art?.profile, [w,h]=SHAPE[front.screen], scale=Math.min(.62/w,.5/h);
  const screen={w:w*scale,h:h*scale,y:1.31,z:.093};
  const P = { position: [], normal: [], colour: [], kind: [], uv: [] };
  // a flat piece, its corners counted against the clock. k: [kind, how bright it shines by itself, its turn in a row of lamps]; uv: a corner of the sign's picture for each
  const face = (c, n, col, k, uv) => {
    for (const i of c.length===3?[0,1,2]:[0,1,2,0,2,3]) {
      P.position.push(...c[i]);
      P.normal.push(...n);
      P.colour.push(...col);
      P.kind.push(k[0], k[1] || 0, k[2] ?? -1);
      P.uv.push(...(uv ? uv[i] : [0, 0]));
    }
  };
  const box = (x0, x1, y0, y1, z0, z1, col, k, sides = 'flrtb', uv) => {
    const a = [x0, y0, z1], b = [x1, y0, z1], c = [x1, y1, z1], d = [x0, y1, z1], e = [x0, y0, z0], f = [x1, y0, z0], g = [x1, y1, z0], h = [x0, y1, z0];
    if (sides.includes('f')) face([a, b, c, d], [0, 0, 1], col, k, uv);
    if (sides.includes('k')) face([f, e, h, g], [0, 0, -1], col, k);
    if (sides.includes('l')) face([e, a, d, h], [-1, 0, 0], col, k);
    if (sides.includes('r')) face([b, f, g, c], [1, 0, 0], col, k);
    if (sides.includes('t')) face([d, c, g, h], [0, 1, 0], col, k);
    if (sides.includes('b')) face([e, f, b, a], [0, -1, 0], col, k);
  };
  const metal=[KIND.metal], glow=[KIND.glow,1.2], frontN=[0,0,1];
  const plate=(x,y,z,w,h,c,k=metal,uv)=>face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],frontN,c,k,uv);
  const casing=profile==='round'?[[1,.38],[1.05,.34],[1.08,.24],[1.16,.16],[1.52,.16],[1.6,.25],[1.65,.31],[1.79,.31],[1.84,.24]]:
    profile==='stepped'?[[1,.38],[1.07,.38],[1.07,.19],[1.54,.19],[1.54,.26],[1.62,.26],[1.62,.35],[1.84,.35]]:
    [[1,.38],[1.09,.18],[1.52,.14],[1.64,.33],[1.84,.33]];
  const edge=[[.04,.24],[.8,.26],[.88,.38],...casing];
  box(-.36,.36,0,.85,-.36,.22,wall,[KIND[front.material]],'flrtk');
  box(-.36,.36,.85,1.84,-.36,.087,DARK,metal,'flrtk');
  box(-.36,.36,1.604,1.838,.087,.29,wall,metal);
  box(-.36,.36,.846,.953,.08,.38,accent,metal);
  box(-.36,.36,.95,.97,.08,.38,DARK,metal);
  plate(0,.87,.381,.71,.025,light,glow);
  for(const s of [-1,1]){
    const X=.397*s, n=[s,0,0];
    for(let i=1;i<edge.length;i++){
      const [a,b]=edge[i-1],[y,z]=edge[i];
      for(const x of [X,.36*s]) face([[x,a,-.38],[x,a,b],[x,y,z],[x,y,-.38]],n,wall,metal);
      face([[X,a,b],[s*.36,a,b],[s*.36,y,z],[X,y,z]],frontN,trim,[KIND.glow,.78]);
    }
    box(Math.min(X,s*.36),Math.max(X,s*.36),.04,1.84,-.38,-.36,wall,metal,'k');
    face([[X,1.84,-.38],[X,1.84,edge.at(-1)[1]],[s*.36,1.84,edge.at(-1)[1]],[s*.36,1.84,-.38]],[0,1,0],trim,metal);
    if(!art) [light,trim,accent,WARM].forEach((col,i)=>{
      const u=.18-i*.04;
      face([[s*.399,.05,u],[s*.399,.05,u-.038],[s*.399,1.82,u-.43],[s*.399,1.82,u-.392]],n,col,glow);
      plate(s*(.2+i*.034),.04,.222,.032,.8,col,glow);
    });
    for(let i=0;i<6;i++)plate(s*(.22+i*.018),1.567,.091,.009,.03,trim);
  }
  // Routed coin door, return cups and two illuminated slots.
  box(-.106,.106,.35,.66,.221,.245,trim,metal);
  plate(0,.36,.247,.195,.29,DARK);
  for(const s of [-1,1]){
    plate(s*.046,.54,.25,.055,.076,[1,.08,.015],glow);
    plate(s*.046,.56,.251,.009,.047,DARK);
    plate(s*.046,.397,.251,.061,.055,trim);
    plate(s*.046,.406,.252,.045,.04,DARK);
  }
  // Turned buttons and ball tops.
  function lathe(x,z,rings,col,k){
    const at=([y,r],i)=>[x+Math.cos(i*Math.PI/4)*r,y,z+Math.sin(i*Math.PI/4)*r];
    for(let j=1;j<rings.length;j++) for(let i=0;i<8;i++){
      const a=rings[j-1],b=rings[j];
      face([at(a,i),at(a,i+1),at(b,i+1),at(b,i)],[Math.cos(i*.785),.5,Math.sin(i*.785)],col,k);
    }
  }
  const controls=art?.controls;
  for(const s of [-1,1]){
    const x=s*.167;
    if(!controls && machine==='shooter'){
      box(x-.025,x+.025,.97,1.045,.26,.31,trim,metal);
      box(x-.04,x+.04,1.04,1.09,.15,.39,accent,glow);
    }else if(!controls && machine==='couch'){
      for(const i of [-1,1]){
        const n=x+i*.055;
        box(n-.043,n+.043,.97,1.015,.16,.28,trim,metal);
        box(n-.043,n+.043,1.015,1.068,.16,.195,accent,glow);
      }
    }else if(!controls && machine==='console'){
      box(x-.1,x+.1,.97,1.01,.18,.29,trim,metal);
    }else if(!controls && machine==='tabletop'){
      lathe(x,.24,[[.97,.065],[1,.065],[1,.027],[1.04,.027],[1.04,0]],light,glow);
    }else if(controls==='ball'){
      if(s<0) lathe(0,.239,[[.97,.069],[1,.059],[1.022,.04],[1.033,0]],accent,glow);
    }else if(s<0||controls!=='stick'){
      box(x-.06,x-.04,.97,1.056,.22,.24,CREAM,metal);
      lathe(x-.05,.23,[[1.038,.018],[1.061,.034],[1.084,.024],[1.092,0]],s<0?accent:light,glow);
    }
    for(let i=0;i<6;i++) lathe(x+.024+(i%3)*.043,.215+Math.floor(i/3)*.056,[[.97,.018],[.985,.018],[.989,0]],i<3?light:accent,glow);
  }
  const a=screen.w/2+.016,b=screen.h/2+.016;
  if(front.frame==='bulbs'){
    for(const s of [-1,1])for(let i=-5;i<=5;i++){
      plate(a*s,1.3+i*b/5,.096,.017,.017,WARM,[6,2,i&3]);
      if(Math.abs(i)<5)plate(i*a/5,1.3+s*b,.096,.017,.017,WARM,[6,2,i&3]);
    }
  }else if(front.frame==='neon')for(const s of [-1,1]){
    plate(a*s,1.31-b,.097,.009,b*2,light,glow);
    plate(0,1.306+b*s,.097,a*2,.009,light,glow);
  }
  plate(0,1.62,.292,.705,.201,light,[KIND.sign],[[0,.77],[1,.77],[1,0],[0,0]]);
  const length=[...front.word].length;
  plate(0,.718,.224,length*.042,.056,light,[KIND.sign],[[0,1],[length/8,1],[length/8,.77],[0,.77]]);
  for(const y of [1.607,1.827]) plate(0,y,.294,.71,.009,front.top==='sign'?accent:light,glow);
  let wide=.82, high=art?2.117:1.84;
  if(art) {
    for(const [i,[hex,g,depth,...points]] of (art.fins||[]).entries()){
      const poly=[], col=rgb(hex), z=.303+i*.003;
      for(let j=0;j<points.length;j+=2)poly.push([.34+(points[j]/100-.34)*Math.min(1,(lot.width/2-.35)/.35),points[j+1]/100]);
      for(const [x,y] of poly){wide=Math.max(wide,2*x);high=Math.max(high,y)}
      for(const s of [-1,1]){
        const at=([x,y],d)=>[s*x,y,d];
        triangles(poly,t=>{
          face(t.map(p=>at(p,z)),frontN,col,[6,g+.18]);
          face(t.map(p=>at(p,z-depth)),[0,0,-1],col,metal);
        });
        for(let j=0;j<poly.length;j++){
          const a=poly.at(j-1),b=poly[j];
          face([at(a,z),at(b,z),at(b,z-depth),at(a,z-depth)],[s,0,0],col,[6,.16+g*.32]);
        }
      }
    }
    function print(list,project,n,thick=false){
      list.forEach(([hex,power,...coords],i)=>{
        const poly=[];
        for(let j=0;j<coords.length;j+=2)poly.push(coords.slice(j,j+2));
        const at=p=>project(...p,i*.00038), ink=rgb(hex);
        triangles(poly,t=>face(t.map(at),n,ink,[6,.21+power]));
        if(thick && !i)for(let j=0;j<poly.length;j++){
          const a=at(poly.at(j-1)),b=at(poly[j]);
          face([a,b,[b[0],b[1],.12],[a[0],a[1],.12]],n,trim,metal);
        }
      });
    }
    for(const s of [-1,1])print(art.side,(x,y,d)=>[s*(.398+d),1.79-y*.017,-.35+x*.0046],[s,0,0]);
    print(art.apron,(x,y,d)=>[x*.0068-.34,.804-y*.0073,.221+d],frontN);
    print(art.crown,(x,y,d)=>[x*.008-.4,2.117-y*.0028,.23+d],frontN,true);
  }
  return {...P,tris:P.position.length/9,screen,wide,depth:.82,high,open:.45,wall:1.18,boxes:[[-.4,-.38,.4,.38]]};
}
