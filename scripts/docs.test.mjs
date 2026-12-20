import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DOCS } from '../site/docs-text.js';
import { icons, STYLES } from '../packages/core/src/index.js';
const places = ['flutter', 'web', 'react', 'design'].map((p) => DOCS[p]);
const codes = (d) => [...d.steps, ...(d.recipes ?? []), ...(d.find ? [d.find] : [])].map((x) => x.code).concat(d.all).filter(Boolean);
test('the Docs page only names icons and styles that exist', () => {
  const ok = (n) => assert.ok(Object.hasOwn(icons, n), `no icon called ${n}`);
  for (const d of places) { ok(d.icon); for (const s of d.steps) for (const [n, o] of s.show ?? []) { ok(n); assert.ok(STYLES.includes(o.style ?? 'line')); } }
  for (const c of codes(DOCS.web)) for (const [, n, v] of c.matchAll(/<ti[^>]* n="([^"]+)"(?: v="([^"]+)")?/g)) { ok(n); if (v) assert.ok(STYLES.includes(v)); }
  for (const c of codes(DOCS.flutter)) for (const [, n] of c.matchAll(/Teqons\.(\w+)/g)) ok(n.replace(/[A-Z]/g, (x) => '-' + x.toLowerCase()));
  for (const c of codes(DOCS.react)) for (const [, n] of c.matchAll(/\b([A-Z]\w*)Teqon\b/g)) ok(n.replace(/[A-Z]/g, (x, i) => (i ? '-' : '') + x.toLowerCase()));
  for (const c of codes(DOCS.web)) for (const [, n] of c.matchAll(/"ti ti-([a-z-]+)/g)) ok(n.replace(/ .*/, ''));
  assert.deepEqual(DOCS.styles.map(([s]) => s), STYLES);
});
