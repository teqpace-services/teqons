import { test } from 'node:test';
import assert from 'node:assert/strict';
import { teqon, ti, names, icons, categories, STYLES } from '../packages/core/src/index.js';

const clean = (s) => s.replace(/tq\d+/g, '');

test('every icon renders in every style, with and without a tile', () => {
  for (const n of names) for (const style of STYLES) for (const tile of [false, true]) {
    const s = teqon(n, { style, tile, weight: 'bold', corners: 'sharp' });
    assert.match(s, /^<svg[\s\S]*<\/svg>$/);
    assert.doesNotMatch(s, /undefined|NaN|\[object/, `${n}/${style}`);
    // every url(#x) must have its definition in the same icon
    const ids = new Set([...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    for (const [, ref] of s.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(ref), `${n}/${style}: ${ref} is missing`);
  }
});
test('tags are balanced in every drawing', () => {
  for (const n of names) for (const style of STYLES) {
    const open = [];
    for (const [, close, tag, , self] of teqon(n, { style }).matchAll(/<(\/?)([a-zA-Z]+)((?:"[^"]*"|[^">])*?)(\/?)>/g)) {
      if (close) assert.equal(open.pop(), tag, `${n}/${style}`); else if (!self) open.push(tag);
    }
    assert.equal(open.length, 0, `${n}/${style}`);
  }
});
test('undefined options fall back to defaults', () => {
  assert.match(teqon('bank', { size: undefined, primary: undefined }), /width="24".*#011B33/s);
});
test('line is the default and names from earlier versions still work', () => {
  assert.equal(clean(teqon('wallet')), clean(teqon('wallet', { style: 'line' })));
  assert.equal(clean(teqon('wallet', { style: 'duotone' })), clean(teqon('wallet')));
  for (const old of ['soft3d', '3d']) assert.equal(clean(teqon('wallet', { v: old })), clean(teqon('wallet', { style: 'gel' })));
  assert.equal(clean(teqon('wallet', { style: 'badge' })), clean(teqon('wallet', { style: 'line', tile: true })));
  assert.equal(clean(teqon('wallet', { style: 'nope' })), clean(teqon('wallet')));
});
test('mono uses one colour', () => {
  for (const n of names) assert.doesNotMatch(teqon(n, { style: 'mono' }), /#BC2229/i);
});
test('custom colours replace Teqpace navy and red in every style', () => {
  for (const style of STYLES) for (const tile of [false, true]) {
    const s = teqon('wallet', { style, tile, p: '#123524', s: '#3FA34D' });
    for (const c of ['#011B33', '#BC2229', '#FF4D5E', '#E5303B', '#2E5C92', '#C9D3E0', '#A3121D']) assert.ok(!s.toUpperCase().includes(c), `${style}: ${c}`);
  }
});
test('CSS colours work in every style', () => {
  for (const style of STYLES) for (const tile of [false, true]) {
    const s = teqon('wallet', { style, tile, p: 'currentColor', s: 'var(--accent)' });
    assert.doesNotMatch(s, /NaN/);
    assert.match(s, style === 'mono' ? /currentColor/ : /currentColor|var\(--accent\)/);
  }
});
test('weight changes stroke widths', () => {
  const width = (w) => +teqon('arrow-right', { w }).match(/stroke-width="([\d.]+)"/)[1];
  assert.ok(width('t') < width('r') && width('r') < width('b'));
  assert.equal(width(2), width('r'));
});
test('id gives the same output every time', () => {
  for (const style of STYLES) assert.equal(teqon('bell-off', { style, id: 'x' }), teqon('bell-off', { style, id: 'x' }));
});
test('option text is escaped', () => {
  assert.doesNotMatch(teqon('wallet', { title: '<script>', primary: '"><script>', id: '"><script>', size: '"><script>' }), /<script>/);
});
test('unknown icon throws', () => { assert.throws(() => teqon('nope')); assert.throws(() => teqon('constructor')); });
test('every icon sits in exactly one section', () => {
  const all = Object.values(categories).flat();
  assert.equal(all.length, new Set(all).size);
  assert.deepEqual([...all].sort(), [...names].sort());
});
test('the naira sign is there', () => assert.ok(icons.naira && names.includes('naira')));
test('short and long option names give the same icon', () => {
  assert.equal(clean(ti('wallet', { v: 'g', t: true, sz: 40, w: 'b', c: 's', p: '#123456', s: '#abcdef' })),
    clean(teqon('wallet', { variant: 'gel', tile: true, size: 40, weight: 'bold', corners: 'sharp', primary: '#123456', secondary: '#abcdef' })));
  for (const style of STYLES) assert.equal(clean(ti('bell', { v: style[0] })), clean(teqon('bell', { variant: style })));
  assert.match(teqon('wallet', { primary: '#111111', p: '#222222' }), /#111111/); // long wins
});
