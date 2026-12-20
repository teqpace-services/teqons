// Inline site/ into one self-contained HTML file: dist/site/index.html
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wordmark, mark, appIcon, LOOKS } from './logo.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const r = (p) => readFileSync(join(root, p), 'utf8');
// The renderer gets its own scope, so its helper names can't clash with the page's.
const render = `const { renderTeqon, normalise, DEFAULTS, STYLES, STYLE_SHORT, WEIGHTS } = (() => {\n${r('packages/core/src/render.js').replace(/^export /gm, '')}\nreturn { renderTeqon, normalise, DEFAULTS, STYLES, STYLE_SHORT, WEIGHTS };\n})();`;
const plain = (p) => r(p).replace(/^import .*;\n/gm, '').replace(/^export /gm, '');
// glow.mjs reuses some helper names from kit.mjs, so it gets its own scope too.
const draw = (f) => plain(`stickers/draw/${f}.mjs`);
const stickers = `const { PACKS, FITS } = (() => {\n${['letters', 'kit', 'props'].map(draw).join('\n')}\nconst { Glow } = (() => {\nconst { hairOf } = (() => {\n${draw('hair')}\nreturn { hairOf };\n})();\n${draw('glow')}\nreturn { Glow };\n})();\n${['packs', 'fits'].map(draw).join('\n')}\nreturn { PACKS, FITS };\n})();`;
// The Examples page shows these files as code and runs the .html ones. '</script' is split so it can't end our own script.
const code = {};
for (const f of readdirSync(join(root, 'site/examples')).sort()) { const [id, kind] = f.split('.'); (code[id] ??= {})[kind] = r(`site/examples/${f}`); }
const exampleCode = `window.TEQON_EXAMPLES = ${JSON.stringify(code).replace(/<\/script/g, '<\\/script')};`;
writeFileSync(join(root, 'site/example-code.js'), exampleCode + '\n'); // for opening site/index.html without the build
const tags = `const { defineTeqonElement } = (({ icons, names, categories }, { renderTeqon, normalise, DEFAULTS, STYLES, STYLE_SHORT, WEIGHTS }) => {\n${plain('packages/core/src/index.js')}\nreturn { defineTeqonElement };\n})({ icons: window.TEQONS, names: Object.keys(window.TEQONS), categories: window.TEQON_CATEGORIES }, { renderTeqon, normalise, DEFAULTS, STYLES, STYLE_SHORT, WEIGHTS });`;
const examples = `const { examplesView, colour } = (() => {\n${plain('site/examples.js').replace(/<\/script/g, '<\\/script')}\nreturn { examplesView, colour };\n})();`;
const docs = `const { docsView } = (() => {\n${plain('site/docs.js').replace(/<\/script/g, '<\\/script')}\nreturn { docsView };\n})();`;
const docsText = `const { DOCS, ON_NPM } = (() => {\n${plain('site/docs-text.js').replace(/<\/script/g, '<\\/script')}\nreturn { DOCS, ON_NPM };\n})();`;
const app = r('site/app.js').replace(/^import .*;\n/gm, '');
let html = r('site/index.html')
  .replace('<!--wordmark-->', () => wordmark(LOOKS[''], { moving: true, eyes: 1.25 })).replace('<!--mark-->', () => mark(LOOKS[''], { moving: true, eyes: 1.25 }))
  .replace('href="favicon.svg"', () => `href="data:image/svg+xml,${encodeURIComponent(appIcon(24, 86, 1.4))}"`)
  .replace('<script src="./icons.js"></script>', () => `<script>${r('site/icons.js')}</script>`)
  .replace('<script src="./example-code.js"></script>', () => `<script>${exampleCode}</script>`)
  .replace('<script type="module" src="./app.js"></script>', () => `<script type="module">\n${render}\n${stickers}\n${tags}\n${docsText}\n${examples}\n${docs}\n${app}\n</script>`);
mkdirSync(join(root, 'dist/site'), { recursive: true });
writeFileSync(join(root, 'dist/site/index.html'), html);
console.log('dist/site/index.html', (html.length / 1024).toFixed(0) + ' KB');
