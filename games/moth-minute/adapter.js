// A 2D game keeps its own round in the same slot as its best score.
const V = window.verse;
const go = async () => {
  const { S, start, rest } = window.moth, stats = () => ({ best: S.best, score: S.score });
  const saved = (await V.load?.())?.data;
  S.best = Math.max(S.best, +saved?.best || 0);
  let hidden = false;
  S.out = () => V.leave();
  const save = round => V.save?.({ best: S.best, round }).catch(e => console.warn('Moth Minute save', e.code));
  S.save = () => save(null);
  function checkpoint() {
    if (S.mode !== 'play' && S.mode !== 'held') return;
    const { t, score, glow, hurt, m, sparks, rain, clock } = S;
    save({ t, score, glow, hurt, m, sparks, rain, clock });
  }
  setInterval(checkpoint, 5000);
  addEventListener('keydown', e => { if (e.code === 'Escape') V.leave(); });
  V.join({
    enter(me, mouth, at) {
      start();
      const r = at?.resume && saved?.round;
      if (!r || !(r.t > 0 && r.t <= 60) || !Array.isArray(r.sparks) || !Array.isArray(r.rain) || !r.m) return;
      for (const k of ['t', 'score', 'glow', 'hurt', 'm', 'sparks', 'rain', 'clock']) S[k] = r[k];
    },
    checkpoint,
    leave() { rest(); S.save(); return stats(); },
    stats,
    pause(on) {
      if (on === hidden) return;
      hidden = on;
      if (on && S.mode === 'play') S.mode = 'held';
      else if (!on && S.mode === 'held') S.mode = 'play';
    },
  });
};
if (window.moth) go(); else addEventListener('load', go, { once: true });
