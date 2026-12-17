import { test } from 'node:test';
import assert from 'node:assert/strict';
import { teqon, names, STYLES } from '../packages/core/src/index.js';

test('every icon renders in every style without leftover tokens', () => {
  for (const n of names) for (const style of STYLES) {
    const s = teqon(n, { style, weight: 'bold', corners: 'sharp' });
    assert.match(s, /^<svg[\s\S]*<\/svg>$/);
    assert.doesNotMatch(s, /\{[PSW]/, `${n}/${style}`);
  }
});
test('undefined options fall back to defaults', () => {
  assert.match(teqon('bank', { size: undefined, primary: undefined }), /width="24".*#011B33/s);
});
test('mono uses one colour', () => {
  assert.doesNotMatch(teqon('bank', { style: 'mono' }), /#BC2229/i);
});
test('unknown icon throws', () => assert.throws(() => teqon('nope')));
