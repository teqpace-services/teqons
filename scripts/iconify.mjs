// One-colour copies of the icons for Iconify and other tools that recolour icons themselves: dist/one-colour/<name>.svg, <name>-solid.svg and <name>-duo.svg.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTeqon } from '../packages/core/src/render.js';
import { icons } from '../packages/core/src/icons.js';
const out = join(dirname(fileURLToPath(import.meta.url)), '../dist/one-colour');
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const both = { primary: 'currentColor', secondary: 'currentColor' };
let made = 0;
for (const [style, end] of [['mono', ''], ['solid', '-solid'], ['duo', '-duo']]) for (const [n, d] of Object.entries(icons)) {
  if (end === '' && /-(solid|duo)$/.test(n)) throw new Error(`"${n}" would clash with a style ending`);
  // Duo's pale body is a mixed colour; here it is the same colour, see-through.
  const svg = renderTeqon(d, { style, ...both, id: `${n}${end}` }).replace(/fill="color-mix\([^"]*\)"/g, 'fill="currentColor" opacity=".3"');
  if (/color-mix|undefined/.test(svg)) throw new Error(`${n}${end}: more than one colour`);
  writeFileSync(join(out, `${n}${end}.svg`), svg + '\n'); made++;
}
console.log(`dist/one-colour: ${made} files`);
