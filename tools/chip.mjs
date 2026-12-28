// Drawing with a graphics chip in a hidden Chrome (browser.mjs). Left to itself it never uses one. Tried on a Mac; where these don't work, browser.mjs goes on without.
export const FLAGS = ['--enable-gpu', '--ignore-gpu-blocklist', ...({ darwin: ['--use-angle=metal'], win32: ['--use-angle=d3d11'], linux: ['--use-angle=gl-egl'] }[process.platform] || [])];
export const NOCHIP = "CAREFUL: Chrome found no graphics chip here and draws with the processor. Its times, freezes and loading are many times worse than a player's, so don't judge your game by them and don't turn its picture down for them. What is seen counts, with small differences.";
// name: what draws, in the browser's own words, '' if nothing can
export const slowChip = name => !name || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
