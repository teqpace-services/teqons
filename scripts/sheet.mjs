// Contact sheet for checking drawings: node scripts/sheet.mjs out.png name1 name2 ... (or --all, or --style mono)
// Renders each master in duotone at 48px with its name, then converts with rsvg-convert.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { renderTeqon } from '../packages/core/src/render.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let [out, ...names] = process.argv.slice(2);
let style = 'duotone';
const si = names.indexOf('--style'); if (si >= 0) { style = names[si + 1]; names.splice(si, 2); }
if (names[0] === '--all') names = readdirSync(join(root, 'icons')).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)).sort();
const tok = (svg) => svg.match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1]
  .replace(/stroke-width="([\d.]+)"/g, 'stroke-width="{W:$1}"').replace(/#FB8500/gi, '{S}').replace(/#023047/gi, '{P}');
const cols = 10, cw = 112, ch = 96;
const rows = Math.ceil(names.length / cols);
const cells = names.map((n, i) => {
  const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
  const f = join(root, 'icons', n + '.svg');
  const body = existsSync(f)
    ? renderTeqon(tok(readFileSync(f, 'utf8')), { size: 48, style }).replace('<svg ', `<svg x="${x + 32}" y="${y + 10}" `)
    : `<rect x="${x + 32}" y="${y + 10}" width="48" height="48" fill="#fdd"/>`;
  return body + `<text x="${x + cw / 2}" y="${y + 80}" font-family="Helvetica" font-size="10" text-anchor="middle" fill="#444">${n}</text>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * cw}" height="${rows * ch}"><rect width="100%" height="100%" fill="#fff"/>${cells.join('')}</svg>`;
const tmp = out.replace(/\.png$/, '') + '.svg';
writeFileSync(tmp, svg);
execFileSync('rsvg-convert', ['-o', out, tmp]);
console.log(out, names.length, 'icons');
