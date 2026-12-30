// Indexed pixel art only. Loading never imports a drawing or an external asset.
const hex = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
const colours = a => Array.isArray(a) && a.length >= 2 && a.length <= 16 && a.every(hex);
const only = (o, keys) => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).every(k => keys.includes(k));
const option = (v,min,max) => v === undefined || (Number.isInteger(v) && v>=min && v<=max);
const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;

export function bootError(b) {
  if (!only(b, ['sky','palette','scenery','sprites','stars']) || !colours(b.sky) || b.sky.length !== 2 || !colours(b.palette))
    return 'needs two sky colours and 2–16 palette colours (#rrggbb)';
  if (b.stars !== undefined && !int(b.stars, 100)) return 'stars must be 0–100';
  const scenery = b.scenery === undefined ? [] : b.scenery;
  if (!Array.isArray(scenery) || scenery.length > 96 ||
    scenery.some(p => !Array.isArray(p) || p.length < 7 || p.length > 65 || !(p.length % 2) ||
      !int(p[0], b.palette.length - 1) || p.slice(1).some((v,i) => !int(v, i%2 ? 180 : 320))))
    return 'scenery needs up to 96 polygons [palette index,x,y,...] inside 320 by 180';
  if (!Array.isArray(b.sprites) || !b.sprites.length || b.sprites.length > 32) return 'needs 1–32 sprites';
  let pixels = 0;
  for (const [i,s] of b.sprites.entries()) {
    if (!only(s, ['x','y','scale','dx','dy','period','phase','frames']) ||
      !int(s.x,320) || !int(s.y,180) || !option(s.scale,1,5) ||
      !option(s.dx,-100,100) || !option(s.dy,-75,75) ||
      !option(s.period,400,6000) || !option(s.phase,0,6000) ||
      !Array.isArray(s.frames) || !s.frames.length || s.frames.length>6) return 'sprite '+i+' needs a centre, bounded timing and 1–6 frames';
    const h=s.frames[0]?.length, w=s.frames[0]?.[0]?.length;
    if (!int(w-1,95) || !int(h-1,79)) return 'sprite '+i+' exceeds 96 by 80 pixels or is empty';
    for (const frame of s.frames) {
      if ((pixels+=w*h)>24000) return 'exceeds 24000 sprite pixels across frames';
      if (!Array.isArray(frame) || frame.length!==h || frame.some(row => typeof row !== 'string' || row.length!==w ||
        !/^[.0-9a-f]+$/.test(row) || [...row].some(c => parseInt(c,16)>=b.palette.length)))
        return 'sprite '+i+' needs equal rectangular frames with . or lowercase palette indices';
    }
  }
  return '';
}
