// Builds the Teqons Figma plugin into packages/figma/dist/.
//   node packages/figma/build.mjs
// Figma plugin windows cannot load other files, so the renderer and every drawing are put inside ui.html.
// It reads from packages/core, so running it again after icons change keeps the plugin in step.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const core = join(root, 'packages', 'core');
const read = (...p) => readFileSync(join(...p), 'utf8');

// 1. The renderer, made into a plain script that hands out only what the window needs.
const renderSrc = read(core, 'src', 'render.js');
if (/^\s*import\s/m.test(renderSrc)) throw new Error('render.js now imports other files: teach build.mjs to bundle them.');
const render = `const { renderTeqon, DEFAULTS, STYLES } = (() => {\n${renderSrc.replace(/^export\s+/gm, '')}\nreturn { renderTeqon, DEFAULTS, STYLES };\n})();`;

// 2. The drawings (icons.json) and the sections (from icons.js).
const icons = JSON.parse(read(core, 'src', 'icons.json'));
const { categories } = await import(new URL('../core/src/icons.js', import.meta.url));
const names = Object.keys(icons);
const listed = new Set(Object.values(categories).flat());
const missing = names.filter((n) => !listed.has(n));
const unknown = [...listed].filter((n) => !icons[n]);
if (unknown.length) throw new Error(`Sections name icons that have no drawing: ${unknown.slice(0, 10).join(', ')}`);
for (const n of ['wallet', 'search', 'swap', 'refresh']) if (!icons[n]) throw new Error(`The window uses the icon "${n}", which is gone.`);

// 3. The Teqons mark for the header (our own logo, see brand/LICENCE.md).
const mark = read(root, 'brand', 'teqons-mark.svg').trim().replace(/ role="img" aria-label="Teqons"/, ' aria-hidden="true"');

const version = JSON.parse(read(here, 'package.json')).version;
const json = (v) => JSON.stringify(v).replace(/<\/(script)/gi, '<\\/$1');
const fill = (text, pairs) => {
  for (const [key, value] of Object.entries(pairs)) {
    const at = `/*@${key}@*/`;
    if (!text.includes(at)) throw new Error(`The template has no ${at}`);
    text = text.split(at).join(value);
  }
  return text;
};

const html = fill(read(here, 'src', 'ui.template.html'), {
  RENDER: render.replace(/<\/(script)/gi, '<\\/$1'),
  ICONS: json(icons),
  CATEGORIES: json(categories),
  MARK: mark,
  VERSION: version,
});
const code = `// Teqons for Figma ${version}. Built by build.mjs from src/code.js: edit that file, not this one.\n` + read(here, 'src', 'code.js');

const out = join(here, 'dist');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'ui.html'), html);
writeFileSync(join(out, 'code.js'), code);

const kb = (s) => `${(Buffer.byteLength(s) / 1024).toFixed(0)} KB`;
console.log(`Teqons for Figma ${version}: ${names.length} icons in ${Object.keys(categories).length} sections` +
  (missing.length ? ` (${missing.length} without a section go under "More")` : ''));
console.log(`  dist/ui.html  ${kb(html)}`);
console.log(`  dist/code.js  ${kb(code)}`);
