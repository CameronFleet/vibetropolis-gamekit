// Only the host chooses the game and release. Copy plain coordinates out of
// where() immediately, without keeping a reference to the game's frame.
const valid = n => Number.isFinite(n) && Math.abs(n) < 1e7;

export function gameVisit(game, where) {
  const visit = { id: game.id, build: game.stamp || game.build };
  if (valid(where?.x) && valid(where.z)) {
    visit.spot = { x: where.x, z: where.z };
    for (const k of ['y', 'yaw', 'look']) if (valid(where[k])) visit.spot[k] = where[k];
  }
  return visit;
}

// A different release may have moved the ground. The adapter still gets
// resume so it can restore its own progress and validate the arrival.
export function arrival(game, visit, anchor) {
  const same = visit.id === game.id && visit.build === (game.stamp || game.build);
  const p = same ? gameVisit(game, visit.spot).spot : null;
  const yaw = p?.yaw ?? anchor.yaw;
  return { x: anchor.x, z: anchor.z, ...p, yaw, look: p?.look ?? yaw, speed: 0, resume: true };
}
