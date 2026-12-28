import { test } from './plain.mjs';
import assert from 'node:assert/strict';
import { THREE } from '../tools/three.mjs';
import { makeTower } from '../tower/tower.js';
import { plainTower } from '../tower/format.js';
import { towerData, COLS } from '../tower/material.js';
import { signAtlas } from '../tower/sign.atlas.js';
import { SIZE } from '../tower/sign.field.js';

test('the practice street uses small signs beyond the full-size texture budget', () => {
  const towers = ['one', 'two'].map(id => makeTower(THREE, plainTower(id)));
  for (const rows of [0, 1, 2]) {
    const atlas = signAtlas(THREE, towers, rows);
    assert.equal(atlas.big.image.height, SIZE.h * Math.max(1, rows));
    assert.ok(atlas.small.image.data.some(Boolean));
    const data = towerData(THREE, towers, rows).image.data;
    for (const i of [0, 1]) {
      const start = (i * COLS + 7) * 4;
      assert.equal(data[start], i < rows ? i : -1);
      assert.equal(data[start + 1], i);
    }
  }
});
