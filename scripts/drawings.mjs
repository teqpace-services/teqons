// Reads every drawing in icons/draw and returns it in the compact form the renderers use (see packages/core/src/render.js).
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { colourOf } from '../icons/colours.mjs';

const dir = join(dirname(fileURLToPath(import.meta.url)), '../icons/draw');
// 7.500 -> 7.5, 0.800 -> .8
const trim = (s) => s.replace(/(\d*)\.(\d+)/g, (_, i, f) => { const t = f.replace(/0+$/, ''); return t ? `${i === '0' ? '' : i}.${t}` : i || '0'; });
const NAMES = { line: 'l', lineOut: 'lo', lineIn: 'li', cut: 'c', lcut: 'lc', st: 'w', aw: 'a', f: 'f' };
const SECTION = Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(dir, '../categories.json'), 'utf8'))).flatMap(([s, names]) => names.map((n) => [n, s])));
const FLAGS = { lm: 'm', back: 'k', thin: 't', nogap: 'g' };

export async function loadDrawings() {
  const icons = {}, sections = {};
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.mjs') && f !== 'parts.mjs').sort()) {
    const { ICONS, TITLE, GROUPS, COLOURS = {} } = await import(join(dir, file));
    for (const [, names, title = TITLE] of GROUPS) (sections[title] ??= []).push(...names);
    for (const [name, [b, i, o, extra = {}]] of Object.entries(ICONS)) {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) throw new Error(`${file}: bad icon name "${name}"`);
      if (icons[name]) throw new Error(`"${name}" is drawn twice (second time in ${file})`);
      const d = { b: trim(b), i: trim(i), o: trim(o) };
      for (const [k, v] of Object.entries(extra)) {
        if (k === 'badge') { if (trim(v)) d.y = trim(v).length; }
        else if (NAMES[k]) { if (v !== undefined) d[NAMES[k]] = typeof v === 'string' ? trim(v) : v; }
        else if (FLAGS[k]) { if (v) d[FLAGS[k]] = 1; }
        else throw new Error(`${file}: "${name}" has an unknown option "${k}"`);
      }
      const text = JSON.stringify(d);
      if (/undefined|NaN/.test(text)) throw new Error(`${file}: "${name}" has a broken number`);
      if (/#(?!000\b|fff\b)[0-9a-f]{3,8}\b/i.test(text)) throw new Error(`${file}: "${name}" has a hard-coded colour`);
      if (!d.b && !d.l) throw new Error(`${file}: "${name}" has no body`);
      d.x = colourOf(name, SECTION[name], 'badge' in extra, COLOURS[name]);
      icons[name] = d;
    }
  }
  return { icons: Object.fromEntries(Object.keys(icons).sort().map((k) => [k, icons[k]])), sections };
}
