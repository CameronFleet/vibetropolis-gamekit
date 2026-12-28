// Walks in the street as a player does: at phone size with a thumb that is pushed up and held, at laptop size with the key W.
//   const { go, halt } = walker(page, 'iphone')   await go() sets off, straight ahead; await halt() lets go. Twice go() is still one thumb
export function walker(page, size) {
  const { width, height } = page.viewportSize(), x = width / 2, y = height * .8; let down = false;
  if (size !== 'iphone') return { go: () => page.keyboard.down('w'), halt: () => page.keyboard.up('w') };
  return { async go() { if (down) return; down = true; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y - 70, { steps: 4 }); }, async halt() { down = false; await page.mouse.up(); } };
}
