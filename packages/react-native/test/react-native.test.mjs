// Run: node --import ./test/setup.mjs --test test/*.test.mjs   (needs react and react-test-renderer installed)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import TestRenderer from 'react-test-renderer';
import * as pkg from '../src/index.js';
import { STYLES, renderTeqon } from '@teqons/core';
import * as D from '@teqons/core/drawings';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const warn = console.error;
console.error = (...a) => { if (!/react-test-renderer is deprecated/.test(String(a[0]))) warn(...a); };

const { Teqon, Ti, createTeqon, WalletTeqon, HeartTeqon } = pkg;
const pascal = (s) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
const names = Object.keys(JSON.parse(readFileSync(new URL('../../core/src/icons.json', import.meta.url), 'utf8')));

// Render and return the props each SvgXml got.
function mount(...elements) {
  let r;
  TestRenderer.act(() => { r = TestRenderer.create(h('wrap', null, ...elements)); });
  const found = r.root.findAll((n) => n.type === 'svg-xml').map(({ props: { xml, override } }) => ({ xml, ...override }));
  r.unmount();
  return found;
}

test('a component for every icon', () => {
  assert.ok(names.length > 2500);
  for (const n of names) {
    const C = pkg[`${pascal(n)}Teqon`];
    assert.equal(typeof C, 'function', n);
    assert.equal(C.displayName, `Teqon(${n})`);
  }
  assert.equal(Object.keys(pkg).filter((k) => /^[A-Z]\w*Teqon$/.test(k) && k !== 'Teqon').length, names.length);
});

test('every style draws the same SVG as @teqons/core', () => {
  const pick = ['wallet', 'heart', 'abacus', 'zebra', 'ai-chat', names[1234]];
  for (const style of STYLES) for (const tile of [false, true]) {
    const got = mount(...pick.map((n) => h(pkg[`${pascal(n)}Teqon`], { variant: style, tile })));
    assert.equal(got.length, pick.length);
    got.forEach(({ xml, width }, i) => {
      // Each icon has its own id prefix (tq + React's id); swap it for a fixed one to compare.
      const want = renderTeqon(D[pascal(pick[i])], { style, tile, id: 'ID' }).replace(/ aria-hidden="true"/, '');
      const own = / id="(tq[\w-]+)"/.exec(xml)?.[1];
      assert.equal(own ? xml.replaceAll(own, 'ID') : xml, want, `${pick[i]} ${style}`);
      assert.doesNotMatch(xml, /aria-hidden|role=|<title|color-mix|undefined|NaN/);
      assert.equal(width, 24);
    });
  }
});

test('gradients get a different id in each icon on screen', () => {
  for (const style of ['aurora', 'frost', 'gel', 'solid']) {
    const got = mount(h(WalletTeqon, { variant: style }), h(WalletTeqon, { variant: style }), h(Ti, { n: 'wallet', v: style }));
    const ids = got.map(({ xml }) => [...xml.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    for (const list of ids) assert.ok(list.length > 0, style);
    const all = ids.flat();
    assert.equal(new Set(all).size, all.length, `${style}: ids repeat`);
    // every url(#…) points at an id in the same icon
    got.forEach(({ xml }, i) => { for (const [, ref] of xml.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids[i].includes(ref), `${style} ${ref}`); });
  }
});

test('size, colours, look and labels', () => {
  const [a, b, c, d, e] = mount(
    h(WalletTeqon, { size: 40, variant: 'gel', tile: true, secondary: '#3FA34D', testID: 'w' }),
    h(Ti, { n: 'heart', v: 'g', t: true, sz: 32, l: 'Like' }),
    h(Teqon, { name: 'heart', style: 'mono', color: 'teal' }),
    h(HeartTeqon, { style: { margin: 4 }, primary: 'rgb(255, 0, 0)', color: 'blue' }),
    h(createTeqon('wallet'), { variant: 'aurora', secondary: 'hsl(120, 100%, 25%)' }),
  );
  assert.equal(a.width, 40); assert.equal(a.height, 40); assert.equal(a.testID, 'w');
  assert.match(a.xml, /viewBox="0 0 32 32"/);
  assert.equal(a.accessibilityElementsHidden, true);
  assert.equal(b.width, 32); assert.equal(b.accessibilityLabel, 'Like'); assert.equal(b.accessibilityRole, 'image');
  assert.match(c.xml, /stroke="#008080"/); assert.equal(c.width, 24); assert.equal(c.style, undefined);
  assert.deepEqual(d.style, { margin: 4 }); assert.match(d.xml, /stroke="#ff0000"/); assert.doesNotMatch(d.xml, /#0000ff/);
  assert.doesNotMatch(e.xml, /color-mix/);
  assert.throws(() => mount(h(Teqon, { name: 'no-such-icon' })), /Unknown Teqon/);
});

test('labels on the web use aria', () => {
  globalThis.TEQON_OS = 'web';
  try {
    const [a, b] = mount(h(WalletTeqon), h(WalletTeqon, { title: 'Wallet' }));
    assert.equal(a['aria-hidden'], true); assert.equal(a.accessibilityElementsHidden, undefined);
    assert.equal(b.role, 'img'); assert.equal(b['aria-label'], 'Wallet');
  } finally { delete globalThis.TEQON_OS; }
});
