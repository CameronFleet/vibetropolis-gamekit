// SHA-256 computed over unmodified npm three package files, including the MIT notices.
// The renderer contains links in a deprecation message and two WGSL comments.
const [gpu187, gpu188] = [
  'eafead3154ec06093f3108bddceab360f048a6fcebd7c085d5aae0ab5404bd25', // r187 three.webgpu.js
  'cf1021e078851e348be9d23a128a6bdf39a1691fa21f37ebd0a0fb762d89bbaa', // r188 three.webgpu.js
];
export const webgpu = new Set([gpu187, gpu188]);
// r188 three.tsl.js is a single long named re-export plus a side-effect import.
export const tslExports = '7239bf3ed3aa6d7ca720cb7fb7d518457f53633057e578b4b001114b5e4259f9';
export const releases = {
  '0.128.0': [
    'ffb3e7d06010b75b3ab9ee862085e75073f028986116e454615fdfe69dd66084', // build/three.js
  ],
  '0.169.0': [
    '0a3368c165eea773490aec7b77c22de70e3eac288503409256fdbf4d12578416', // build/three.module.js
  ],
  '0.180.0': [
    'eb077d2417f61d3e6d9264c317cabc4ea35769ed6b0ab533067292a550784c20',
    'c8211c69345d2e9949dc7a8ac969380497aa0600a5a8ac6a459c8cd02dd9cb8a',
    '65e1f76c3c0e0726d5370c25e00e1c855365a942fa5490c639371cd4d10bfc74',
    'c1b7c9bd2cddff2e3f3a0723f618a3d364a47450e3d25771d21faed88410bec8',
    'fda7e946b8e0b5ab39b779206589e7a1079a22eb24efb89d7223e03fdfb1f751',
    'bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601',
  ],
  '0.187.0': [
    gpu187,
    'd8f3cdb8b85b799a5631bd9a8d77e185d88ce1eb1bb051f48b332728a5423e3f', // three.tsl.js
    '613e370f76638fdef83926642bf256dc9615684922de1ce1f63a8583e5d78578',
    '104f56145899722094556490d787aae0617cc2fc3382f31df02d724ea1aee341',
    '8b378ebe60e2fe500158cb0ac71cb5e8b7d92953c2abcc63a0eb90499653b5bc',
  ],
  '0.188.0': [
    gpu188, tslExports,
    'b263a84f0545951c07f7d22929f6e1ddedaecefd9b683ba45353441bb8fdde18', // three.nodes.js
    'd1b39908842386771ba74ea324af1e0e9778f9c3667a95fb2e4bef07038519a7',
    '39285d39d35cc2200d6f702a4ecdd72289ee905fdc47efee823b3b254221e25d',
    '8b378ebe60e2fe500158cb0ac71cb5e8b7d92953c2abcc63a0eb90499653b5bc',
  ],
};
