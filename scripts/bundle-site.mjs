// Inline site/ into one self-contained HTML file: dist/site/index.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const r = (p) => readFileSync(join(root, p), 'utf8');
// The renderer gets its own scope, so its helper names can't clash with the page's.
const render = `const { renderTeqon, STYLES, STYLE_SHORT } = (() => {\n${r('packages/core/src/render.js').replace(/^export /gm, '')}\nreturn { renderTeqon, STYLES, STYLE_SHORT };\n})();`;
const plain = (p) => r(p).replace(/^import .*;\n/gm, '').replace(/^export /gm, '');
// glow.mjs reuses some helper names from kit.mjs, so it gets its own scope too.
const draw = (f) => plain(`stickers/draw/${f}.mjs`);
const stickers = `const { PACKS, FITS } = (() => {\n${['letters', 'kit', 'props'].map(draw).join('\n')}\nconst { Glow } = (() => {\nconst { hairOf } = (() => {\n${draw('hair')}\nreturn { hairOf };\n})();\n${draw('glow')}\nreturn { Glow };\n})();\n${['packs', 'fits'].map(draw).join('\n')}\nreturn { PACKS, FITS };\n})();`;
const app = r('site/app.js').replace(/^import .*;\n/gm, '');
let html = r('site/index.html')
  .replace('<script src="./icons.js"></script>', () => `<script>${r('site/icons.js')}</script>`)
  .replace('<script type="module" src="./app.js"></script>', () => `<script type="module">\n${render}\n${stickers}\n${app}\n</script>`);
mkdirSync(join(root, 'dist/site'), { recursive: true });
writeFileSync(join(root, 'dist/site/index.html'), html);
console.log('dist/site/index.html', (html.length / 1024).toFixed(0) + ' KB');
