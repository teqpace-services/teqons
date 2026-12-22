// A page for every icon and every section, so search engines can find them: dist/site/icon/…, dist/site/section/…, plus sitemap.xml and robots.txt.
// Run after scripts/build.mjs. The pages are not kept in git; scripts/deploy-site.sh publishes them.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTeqon } from '../packages/core/src/render.js';
import { icons, categories } from '../packages/core/src/icons.js';
import { mark, appIcon, LOOKS } from './logo.mjs';
import { DOCS } from '../site/docs-text.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), out = join(root, 'dist/site'), SITE = 'https://teqons.teqpace.com';
const NEW = JSON.parse(readFileSync(join(root, 'icons/new.json'), 'utf8'));
const names = Object.keys(icons), count = names.length.toLocaleString('en');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const words = (s) => s[0].toUpperCase() + s.slice(1).replaceAll('-', ' ');
const pascal = (s) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()).replace(/^(new|switch|default|in|is)$/, '$1Icon'); // as in scripts/build.mjs
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const sectionOf = Object.fromEntries(Object.entries(categories).flatMap(([c, ms]) => ms.map((n) => [n, c])));
const write = (path, text) => { const p = join(out, path); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); };
const small = (n) => `<a href="/icon/${n}/">${renderTeqon(icons[n], { size: 34, id: `s-${n}` })}<span>${words(n)}</span></a>`;

const page = ({ path, title, about, body, script = '' }) => write(`${path}index.html`, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<link rel="canonical" href="${SITE}/${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Teqons">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:url" content="${SITE}/${path}">
<meta property="og:image" content="${SITE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F5F7FB">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="stylesheet" href="/pages.css">
</head>
<body>
<header><a class="logo" href="/" aria-label="Teqons home">${mark(LOOKS[''])}</a><nav><a href="/icon/">All icons</a><a href="/#docs">How to use</a><a href="https://github.com/teqpace-services/teqons">GitHub</a></nav></header>
<main>${body}</main>
<footer>${count} free, open-source icons by <a href="https://teqpace.com">Teqpace</a>. MIT licence: use them in personal and paid work.</footer>
${script}</body>
</html>
`);

const script = `<script>
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const box = b.closest('[data-look]'), svg = box && box.querySelector('svg').outerHTML;
  if (b.dataset.do === 'save') {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    a.download = document.body.querySelector('h1').dataset.name + '-' + box.dataset.look + '.svg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); return;
  }
  const was = b.textContent;
  try { await navigator.clipboard.writeText(svg || b.parentElement.querySelector('code').textContent); b.textContent = 'Copied'; } catch { b.textContent = 'Copy blocked'; }
  setTimeout(() => { b.textContent = was; }, 1400);
});
</script>
`;

for (const d of ['icon', 'section']) rmSync(join(out, d), { recursive: true, force: true });
for (const n of names) {
  const c = sectionOf[n], list = categories[c], at = list.indexOf(n), w = words(n);
  const near = Array.from({ length: Math.min(12, list.length - 1) }, (_, i) => list[(at + 1 + i) % list.length]);
  const code = [['Web', `<ti n="${n}"></ti>`], ['React', `<${pascal(n)}Teqon />`], ['Flutter', `TeqIcon(Teqons.${camel(n)})`]];
  const isNew = NEW.sections.includes(c);
  page({
    path: `icon/${n}/`, script,
    title: `${w} icon: free SVG in 10 styles | Teqons`,
    about: `Free ${w.toLowerCase()} icon in 10 styles: line, mono, solid, duo, stickers, gradient, frosted glass and 3D. Download the SVG or use it in web, React and Flutter apps. MIT licence.`,
    body: `<p class="crumbs"><a href="/icon/">All icons</a> › <a href="/section/${slug(c)}/">${c}</a></p>
<h1 data-name="${n}">${w} icon</h1>
<p class="lead">One drawing, ten looks. Take the one that suits your page. Free for personal and paid work.</p>
<div class="looks">${DOCS.styles.map(([id, label, use]) => `<div data-look="${id}"><div class="pic">${renderTeqon(icons[n], { style: id, size: 96, id: `t-${n}-${id}` })}</div><h2>${label}</h2><p>${use}</p><div><button data-do="save">Download</button><button data-do="copy">Copy</button></div></div>`).join('')}</div>
<p><a class="cta" href="/#icon-${n}">Change its colours, or get a PNG</a></p>
<h2>Use it in code</h2>
${isNew ? `<p class="note">${NEW.out ? `This icon needs Teqons ${NEW.version} or newer.` : `This icon is new. The code below works from version ${NEW.version}, which is on its way. The downloads above work now.`}</p>` : ''}
<div class="codes">${code.map(([k, v]) => `<div><b>${k}</b><code>${esc(v)}</code><button>Copy</button></div>`).join('')}</div>
<p>First time? <a href="/#docs">See how to add Teqons to your project</a>.</p>
<h2>More from ${c}</h2>
<div class="grid">${near.map(small).join('')}</div>`,
  });
}
for (const [c, list] of Object.entries(categories)) page({
  path: `section/${slug(c)}/`,
  title: `${c} icons: ${list.length} free SVG icons | Teqons`,
  about: `${list.length} free ${c} icons, each in 10 styles from line to 3D: ${list.slice(0, 6).map((n) => words(n).toLowerCase()).join(', ')} and more. SVG, React and Flutter. MIT licence.`,
  body: `<p class="crumbs"><a href="/icon/">All icons</a></p><h1>${c} icons</h1><p class="lead">${list.length} icons. Open one to see its ten looks and download it.</p><div class="grid">${list.map(small).join('')}</div>`,
});
page({
  path: 'icon/', title: `All ${count} icons, by section | Teqons`,
  about: `Browse ${count} free, open-source icons in ${Object.keys(categories).length} sections. Every icon comes in 10 styles, from line to stickers, frosted glass and 3D.`,
  body: `<h1>All icons</h1><p class="lead">${count} icons in ${Object.keys(categories).length} sections. Want to search and change colours? <a href="/">Use the icon browser</a>.</p><div class="sections">${Object.entries(categories).map(([c, list]) => `<a href="/section/${slug(c)}/"><span>${list.slice(0, 4).map((n) => renderTeqon(icons[n], { size: 30, id: `a-${n}` })).join('')}</span><b>${c}</b><small>${list.length} icons</small></a>`).join('')}</div>`,
});
const paths = ['', 'icon/', ...Object.keys(categories).map((c) => `section/${slug(c)}/`), ...names.map((n) => `icon/${n}/`)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${SITE}/${p}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write('favicon.svg', appIcon(24, 86, 1.4));
for (const f of ['pages.css', 'og.png']) copyFileSync(join(root, 'site', f), join(out, f));
console.log(`${paths.length} pages in the sitemap`);
