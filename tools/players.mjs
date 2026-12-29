// Both the street and the room server use the GameKit manifest choice.
export function roomMode(game) {
  return game?.players ?? (game?.view === '3d' ? 'single' : undefined);
}

export function showsVisitors(game) {
  const mode = roomMode(game);
  return game?.view === '3d' && !!mode && typeof mode === 'object' && !mode.turns;
}
