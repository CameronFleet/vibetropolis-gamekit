// The lamps' light, worked out once for every corner.

export function lampLight(all) {
  const { P, N, F, faces, lamps } = all;
  // ---- what the lamps throw on the walls, once per corner: no light is worked out while the game runs
  const nv = P.length / 3,
    L = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) {
    const x = P[i * 3],
      y = P[i * 3 + 1],
      z = P[i * 3 + 2],
      a = N[i * 3],
      b = N[i * 3 + 1],
      c = N[i * 3 + 2];
    if (F[i * 4] > 1.5) continue;
    for (const l of lamps) {
      const dx = l[0] - x,
        dy = l[1] - y,
        dz = l[2] - z,
        d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > 900) continue;
      const d = Math.sqrt(d2) + 0.01,
        f = ((Math.max(0, ((dx * a + dy * b + dz * c) / d) * 0.8 + 0.2) * l[3] * 5) / (d2 + 3)) * (1 - d2 / 900);
      for (let j = 0; j < 3; j++) L[i * 3 + j] += f * l[4][j];
    }
  }
  for (const [a, b, w, h] of faces) for (let i = a; i < b; i++) L.set([w, h, 0], i * 3); // a sign's face shines by itself: here stands how large it is
  return L;
}
