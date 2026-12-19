// Contact sheet for checking drawings: node scripts/sheet.mjs out.png name1 name2 ... (or --all). Every style, side by side.
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { renderTeqon, STYLES } from '../packages/core/src/render.js';
import { loadDrawings } from './drawings.mjs';

const [out, ...args] = process.argv.slice(2);
const { icons } = await loadDrawings();
const names = args[0] === '--all' ? Object.keys(icons) : args;
const unknown = names.filter((n) => !icons[n]);
if (!out || !names.length || unknown.length) { console.error(unknown.length ? `No drawing for ${unknown.join(', ')}` : 'Usage: node scripts/sheet.mjs out.png name1 name2 ...'); process.exit(1); }
const per = 2, cw = STYLES.length * 60 + 40, ch = 84;
const cells = names.map((n, i) => {
  const x = (i % per) * cw + 20, y = Math.floor(i / per) * ch;
  return STYLES.map((style, j) => renderTeqon(icons[n], { size: 48, style }).replace('<svg ', `<svg x="${x + j * 60}" y="${y + 8}" `)).join('') +
    `<text x="${x}" y="${y + 72}" font-family="Helvetica" font-size="11" fill="#444">${n}</text>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${per * cw}" height="${Math.ceil(names.length / per) * ch}"><rect width="100%" height="100%" fill="#fff"/>${cells.join('')}</svg>`;
const tmp = out.replace(/\.png$/, '') + '.svg';
writeFileSync(tmp, svg);
execFileSync('rsvg-convert', ['--unlimited', '-o', out, tmp]);
console.log(out, names.length, 'icons');
