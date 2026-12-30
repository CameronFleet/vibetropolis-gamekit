// Preview the same painter the host uses without starting the game.
import fs from 'node:fs';
import { openLocal } from './browser.mjs';
import { frontRules } from '../front/format.js';
const id=process.argv[2];
if(!/^[a-z0-9-]{2,40}$/.test(id)) throw Error('bun tools/boot.mjs <id>');
const game=JSON.parse(fs.readFileSync('games/'+id+'/game.json'));
const errors=frontRules(game.front);
if(game.view!=='2d'||errors.length) throw Error(errors.join('\n')||'Expected a 2D game');
const {page,close}=await openLocal({browser:process.env.B||'chromium'});
try {
  fs.mkdirSync('shots',{recursive:true});
  await page.setViewportSize({width:1280,height:720});
  await page.setContent('<style>body{margin:0}canvas{width:100vw;image-rendering:pixelated}</style><canvas></canvas>');
  const bundle=await Bun.build({entrypoints:['front/boot.js'],target:'browser',format:'esm'});
  if(!bundle.success) throw new AggregateError(bundle.logs);
  await page.evaluate(async ([code,g])=>{
    const source=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    try {
      const {bootPainter}=await import(source);
      window.paintBoot=bootPainter(document.querySelector('canvas'),g);
    } finally {URL.revokeObjectURL(source)}
  },[await bundle.outputs[0].text(), game]);
  for(const t of [250,1700,3250]){
    await page.evaluate(ms=>window.paintBoot(ms),t);
    await page.screenshot({path:'shots/boot-'+t+'.png',scale:'css'});
  }
  console.log(id,game.front?.boot?'custom scene':'fallback','in shots/boot-*.png');
} finally {await close()}
