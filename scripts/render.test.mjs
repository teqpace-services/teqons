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
test('tile works for every style, and badge still works', () => {
  for (const style of [...STYLES, 'badge']) for (const tile of [false, true]) assert.match(teqon('wallet', { style, tile }), /<\/svg>$/);
  assert.match(teqon('wallet', { style: 'badge' }), /viewBox="0 0 32 32"/);
});
test('line is the default and old names still work', () => {
  assert.equal(teqon('wallet'), teqon('wallet', { style: 'line' }));
  assert.doesNotMatch(teqon('wallet'), /filter/);
  assert.equal(teqon('wallet', { style: 'duotone' }).replace(/tq\d+/g, ''), teqon('wallet').replace(/tq\d+/g, ''));
  assert.match(teqon('wallet', { style: 'soft3d' }), /feSpecularLighting/);
});
test('mono uses one colour', () => {
  assert.doesNotMatch(teqon('bank', { style: 'mono' }), /#BC2229/i);
});
test('unknown icon throws', () => assert.throws(() => teqon('nope')));
test('every icon sits in exactly one section', async () => {
  const { categories } = await import('../packages/core/src/index.js');
  const all = Object.values(categories).flat();
  assert.equal(all.length, new Set(all).size);
  assert.deepEqual([...all].sort(), [...names].sort());
});
test('the naira sign is there', () => assert.ok(names.includes('naira')));
test('short and long option names give the same icon', async () => {
  const { ti } = await import('../packages/core/src/index.js');
  const clean = (x) => x.replace(/tq\d+/g, '');
  assert.equal(clean(ti('wallet', { v: '3d', t: true, sz: 40, w: 'b', c: 's', p: '#123456', s: '#abcdef' })),
    clean(teqon('wallet', { variant: 'soft3d', tile: true, size: 40, weight: 'bold', corners: 'sharp', primary: '#123456', secondary: '#abcdef' })));
  assert.equal(teqon('wallet', { v: 'm' }), teqon('wallet', { style: 'mono' }));
  assert.match(teqon('wallet', { primary: '#111111', p: '#222222' }), /#111111/); // long wins
});
