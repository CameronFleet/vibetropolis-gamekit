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
