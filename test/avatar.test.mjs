import {test, expect} from 'bun:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {gameAvatar} from '../tools/avatar.mjs';
test('one optional fixed AvatarKit character per game',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'avatar-'));
  try {
    expect(gameAvatar(dir)).toBeUndefined();
    for (const bad of ['[]', '{}', ' '.repeat(200001)]) {
      fs.writeFileSync(dir+'/avatar.json',bad);
      expect(()=>gameAvatar(dir)).toThrow(/avatar.json/);
    }
  } finally {fs.rmSync(dir,{recursive:true,force:true})}
});

test('the preview guide motion passes the game avatar validator and rejects invalid joint rotations', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'game-motion-'));
  try {
    const guide = fs.readFileSync(new URL('../guide/preview.md', import.meta.url), 'utf8');
    const {motion} = JSON.parse(guide.split('### Animate the game avatar')[1].split('```json')[1].split('```')[0]);
    const character = JSON.parse(fs.readFileSync(new URL('../node_modules/@threejsverse/avatarkit/examples/lighthouse.json', import.meta.url)));
    const write = () => fs.writeFileSync(path.join(dir, 'avatar.json'), JSON.stringify({...character, motion}));
    write();
    expect(gameAvatar(dir).motion).toEqual(motion);
    motion.emote.keys[1].leftUpperArm[2] = 360;
    write();
    expect(() => gameAvatar(dir)).toThrow(/avatar.json/);
  } finally {
    fs.rmSync(dir, {recursive:true, force:true});
  }
});
