import { test } from 'node:test';
import assert from 'node:assert/strict';
import { teqon, ti, names, icons, categories, STYLES, STYLE_SHORT } from '../packages/core/src/index.js';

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
test('every icon has sticker colours that stand apart', () => {
  for (const n of names) {
    const { x, y = 0, o } = icons[n];
    assert.match(x, /^[roygtbvpwckshd]{2}[roygtbvpwckshdn][poygkv][roygtbvpwckshd]?$/, n);
    assert.ok(x[0] !== x[1] || !o, `${n}: accent is the same colour as the body`);
    assert.notEqual(x[0], x[2], `${n}: details are the same colour as the body`);
    if (y) assert.ok(o.slice(0, y).endsWith('>') && o[y] === '<', `${n}: the badge starts in the wrong place`);
  }
});
test('mono uses one colour', () => {
  for (const n of names) assert.doesNotMatch(teqon(n, { style: 'mono' }), /#FF7A5C/i);
});
test('custom colours replace Teqpace navy and coral in every style', () => {
  for (const style of STYLES) for (const tile of [false, true]) {
    const s = teqon('wallet', { style, tile, p: '#123524', s: '#3FA34D' });
    for (const c of ['#011B33', '#FF7A5C', '#FF6F55', '#FF7253', '#2E5C92', '#C9D3E0', '#DB4B2B', '#DCE6F1']) assert.ok(!s.toUpperCase().includes(c), `${style}: ${c}`);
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
  for (const style of STYLES) assert.equal(clean(ti('bell', { v: STYLE_SHORT[style] })), clean(teqon('bell', { variant: style })));
  assert.match(teqon('wallet', { primary: '#111111', p: '#222222' }), /#111111/); // long wins
});
test('every sticker draws still, as a frame and moving, and fits WhatsApp packs', async () => {
  const { PACKS } = await import('../stickers/draw/packs.mjs'), { FITS } = await import('../stickers/draw/fits.mjs');
  const ids = PACKS.flatMap((p) => p.stickers.map((s) => s.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const p of PACKS) {
    assert.ok(p.stickers.length >= 3 && p.stickers.length <= 30, p.id);
    for (const s of p.stickers) {
      assert.ok(FITS[p.id][s.id], `${s.id}: run npm run stickers`);
      for (const t of [null, 0.4, 'css']) {
        const svg = s.scene().svg(s.phrase, t, FITS[p.id][s.id]);
        assert.doesNotMatch(svg, /undefined|NaN|<text|font-family/, s.id);
        const have = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
        for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(have.has(ref), `${s.id}: ${ref}`);
      }
    }
  }
});
test('the one-file site can draw every sticker', async () => {
  const { execFileSync } = await import('node:child_process'), { readFileSync } = await import('node:fs');
  execFileSync(process.execPath, [new URL('./bundle-site.mjs', import.meta.url).pathname]);
  const html = readFileSync(new URL('../dist/site/index.html', import.meta.url), 'utf8'), end = 'return { PACKS, FITS };\n})();';
  const code = html.slice(html.indexOf('const { PACKS, FITS } = '), html.indexOf(end) + end.length);
  const { PACKS, FITS } = new Function(`${code}\nreturn { PACKS, FITS };`)(), real = (await import('../stickers/draw/packs.mjs')).PACKS;
  PACKS.forEach((p, i) => p.stickers.forEach((s, j) => assert.equal(s.scene().svg(s.phrase, 'css', FITS[p.id][s.id]), real[i].stickers[j].scene().svg(s.phrase, 'css', FITS[p.id][s.id]), s.id)));
});
test('classes on <i> pick the icon and its look', async () => {
  const { renderTeqonElement } = await import('../packages/core/src/index.js');
  const el = (cls, attrs = {}) => ({ localName: 'i', classList: cls.split(' '), style: {}, hasAttribute: (n) => n in attrs, getAttribute: (n) => attrs[n] ?? null });
  const draw = (...a) => { const e = el(...a); renderTeqonElement(e); return clean(e.innerHTML); };
  assert.equal(draw('ti ti-wallet ti-gel ti-tile ti-32'), clean(teqon('wallet', { style: 'gel', tile: true, size: 32 })));
  assert.equal(draw('ti ti-wallet ti-bold ti-sharp'), clean(teqon('wallet', { weight: 'bold', corners: 'sharp' })));
  assert.equal(draw('ti ti-wallet ti-gel ti-32', { v: 'm', sz: '20' }), clean(teqon('wallet', { style: 'mono', size: 20 }))); // attributes win
  assert.equal(draw('ti ti-wallet'), clean(teqon('wallet')));
});
test('every path is complete, so strict readers such as Flutter can draw it', () => {
  const NEED = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
  const bad = [];
  for (const n of names) for (const [, d] of teqon(n, { style: 'duo' }).concat(teqon(n, { style: 'line' })).matchAll(/ d="([^"]*)"/g)) {
    if (d && !/^\s*[Mm]/.test(d)) bad.push(`${n}: ${d.slice(0, 60)}`);
    for (const [, c, args] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
      const k = NEED[c.toUpperCase()], got = c.toUpperCase() === 'A' ? null : (args.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).length;
      if (k === undefined || (got !== null && (k ? !got || got % k : got))) bad.push(`${n}: ${c}${args.slice(0, 60)}`);
    }
  }
  assert.deepEqual(bad, []);
});
test('icon names start with a letter, so every language can use them', () => {
  for (const n of names) assert.match(n, /^[a-z][a-z0-9-]*$/);
});

test('the duo body never fades into a white page', () => {
  const body = (primary) => [...teqon('airplane', { style: 'duo', primary }).matchAll(/fill="(#[0-9a-f]{6})"/gi)].map((m) => m[1].toUpperCase()).find((c) => c !== '#FFFFFF' && c !== '#000000');
  assert.equal(body('#011B33'), '#C9D3E0'); // the tuned shade
  for (const c of ['#5B3DF0', '#0B6E4F', '#0A4DA2', '#FFB020', '#EAF0F7', '#FFFFFF']) {
    const hex = body(c), rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    assert.ok((Math.max(...rgb) + Math.min(...rgb)) / 510 < 0.84, `${c} gives ${hex}`);
  }
});
