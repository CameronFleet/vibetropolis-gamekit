export const CAPACITY=4;
export const seatX=i=>(i-(CAPACITY-1)/2)*.96;
// Shared by the maker tools and street. A deck is bounded data, never server code.
export function couchRules(g) {
  const c=g.couch;
  if (c===undefined && g.front?.machine!=='couch') return [];
  if (g.view!=='2d'||g.front?.machine!=='couch'||g.players?.room!==CAPACITY||g.players.share||g.players.turns)
    return ['Couch consoles need view "2d", front.machine "couch" and players { "room": 4 }'];
  if (!c || !['draw','bluff','dial','estimate','custom'].includes(c.mode))
    return ['couch.mode must be draw, bluff, dial, estimate or custom'];
  if (c.design!==undefined) {
    const issues=designRules(c.design);
    if (issues.length) return issues;
  }
  const min=c.mode==='bluff'?3:2;
  if (!Number.isInteger(c.minPlayers)||c.minPlayers<min||c.minPlayers>CAPACITY)
    return ['couch.minPlayers must be an integer from '+min+' to 4'];
  if (c.mode==='custom') return c.cards===undefined?[]:['Custom games cannot supply couch.cards'];
  const text=(s,n)=>typeof s==='string' && s.trim() && s.length<=n && !/[<>\x00-\x1f]/.test(s);
  const valid=a=>{
    if (c.mode==='draw'||c.mode==='bluff') return text(a,40);
    if (!Array.isArray(a)||a.length!==2) return false;
    if (c.mode==='dial') return text(a[0],30)&&text(a[1],30);
    return text(a[0],120)&&Number.isFinite(a[1])&&Math.abs(a[1])<=1e9;
  };
  return Array.isArray(c.cards)&&c.cards.length>=2&&c.cards.length<=64&&c.cards.every(valid)
    ? [] : ['couch.cards needs 2–64 valid cards for '+c.mode+' (guide/flat-game.md)'];
}

// Geometry stays in the host. Makers mix a TV profile, a four-seat sofa and
// four paint colours. The street and close camera share the same palette.
export const BEZELS=['pencil','marquee','radio','scoreboard','sketchbook','inkblot','tuner','stadium'];
export const SOFAS=['piped','tufted','wave','racing','paintbox','tentacles','spectrum','dugout'];
export const PAINTS=['shell','trim','fabric','accent'];
const looks={
  draw:['sketchbook','paintbox','#253968','#45e8d3','#fa486e','#ffc339'],
  bluff:['inkblot','tentacles','#28134e','#c9fa4b','#8143d6','#ff619d'],
  dial:['tuner','spectrum','#382047','#5cebef','#11a3a4','#ff7850'],
  estimate:['stadium','dugout','#13356a','#ffcf49','#be592b','#fa413c'],
};
export function consoleDesign(mode,design={}) {
  const [bezel,sofa,shell,trim,fabric,accent]=looks[mode]||looks.draw;
  return {bezel,sofa,shell,trim,fabric,accent,...design};
}
function designRules(d) {
  if (!d || typeof d!=='object'||Array.isArray(d)||
      Object.keys(d).some(k=>!['bezel','sofa',...PAINTS].includes(k)))
    return ['couch.design accepts bezel, sofa, shell, trim, fabric and accent'];
  if (d.bezel!==undefined && !BEZELS.includes(d.bezel)) return ['couch.design.bezel must be '+BEZELS.join(', ')];
  if (d.sofa!==undefined && !SOFAS.includes(d.sofa)) return ['couch.design.sofa must be '+SOFAS.join(', ')];
  return PAINTS.filter(k=>d[k]!==undefined && !(typeof d[k]==='string'&&/^#[0-9a-f]{6}$/i.test(d[k])))
    .map(k=>'couch.design.'+k+' must be a #rrggbb colour');
}
