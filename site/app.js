import { renderTeqon, STYLES, STYLE_SHORT } from '../packages/core/src/render.js';
import { PACKS } from '../stickers/draw/packs.mjs';
import { FITS } from '../stickers/draw/fits.mjs';
import { examplesView } from './examples.js';
import { docsView } from './docs.js';

const icons = window.TEQONS;
const names = Object.keys(icons);
const cats = window.TEQON_CATEGORIES || { All: names };
const stickers = PACKS.flatMap((p) => p.stickers.map((s, i) => ({ ...s, pack: p.id, file: `${String(i + 1).padStart(2, '0')}-${s.id}`, fit: FITS[p.id][s.id] })));
const catOf = {};
for (const [c, ms] of Object.entries(cats)) for (const n of ms) catOf[n] = c;
const $ = (s) => document.querySelector(s);
const state = { primary: '#011B33', secondary: '#FF7A5C', style: 'line', tile: false, weight: 'regular', corners: 'round', canvas: 'light', q: '', cat: null, picked: null };
const STYLE_LABEL = { line: 'Line', mono: 'Mono', solid: 'Solid', duo: 'Duo', 'duo-outline': 'Duo outline', sticker: 'Sticker', 'sticker-duo': 'Sticker duo', aurora: 'Aurora', frost: 'Frost', gel: 'Gel 3D' };

const PRESETS = [
  ['Teqpace', '#011B33', '#FF7A5C'], ['Forest', '#123524', '#3FA34D'], ['Ocean', '#0B2545', '#13A8D6'],
  ['Sunset', '#3D0C11', '#F28C28'], ['Violet', '#1E1035', '#8B5CF6'], ['Snow', '#EAF0F7', '#FF7A5C'], ['Mono', '#1A1A1A', '#1A1A1A'],
];

function opts(extra = {}) {
  return { primary: state.primary, secondary: state.secondary, style: state.style, tile: state.tile, weight: state.weight, corners: state.corners, ...extra };
}

// Hero: a few large glass tiles floating on the right, one for each style.
const HERO_STYLES = ['sticker', 'line', 'frost', 'aurora', 'sticker', 'solid', 'gel'];
function stage() {
  const picks = [['wallet', 108, 18, 8, -6], ['naira-circle', 86, 58, 2, 5], ['chat', 74, 70, 58, -4], ['shield-tick', 92, 12, 60, 6],
    ['camera', 64, 44, 40, -3], ['heart', 58, 82, 30, 4], ['bell', 52, 4, 36, -5]];
  $('#stage').insertAdjacentHTML('beforeend', picks.filter(([n]) => icons[n]).map(([n, size, x, y, r], i) =>
    `<div class="float" style="left:${x}%;top:${y}%;--r:${r}deg;--d:${(size / 40).toFixed(2)};width:${size}px;height:${size}px">${renderTeqon(icons[n], { style: HERO_STYLES[i], size: Math.round(size * 0.62) })}</div>`).join(''));
  const st = $('#stage');
  addEventListener('pointermove', (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    st.style.setProperty('--mx', x.toFixed(3)); st.style.setProperty('--my', y.toFixed(3));
  }, { passive: true });
  $('#s-icons').textContent = names.length;
  $('#s-sections').textContent = Object.keys(cats).length;
  $('#s-stickers').textContent = stickers.length;
}

// Cells are built empty; each section paints its icons only when it scrolls near the screen,
// and repaints only if the look changed since it was last painted.
const cell = (n, i) =>
  `<button class="cell${state.picked === n ? ' on' : ''}" data-n="${n}" title="${n} · ${catOf[n]}" style="--i:${i % 14}"><i class="ic"></i><span>${n}</span></button>`;
let look = 0;          // bumps whenever colours/style/tile/weight/corners change
const near = new Set(); // sections currently near the viewport
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) { near.add(e.target); paint(e.target, false); } else near.delete(e.target);
  }
}, { rootMargin: '700px 0px' });

function paint(box, animate) {
  if (+box.dataset.look === look) return;
  const first = !box.dataset.look;
  box.dataset.look = look;
  const size = state.tile || /^sticker|outline/.test(state.style) ? 46 : 36, o = opts({ size }), mine = look;
  box.classList.remove('rise', 'pop');
  void box.offsetWidth; // restart the CSS animation
  box.classList.add(first ? 'rise' : animate ? 'pop' : 'x');
  // Paint in small batches, one per frame, so the first icons show at once and the page never freezes.
  const cells = [...box.children];
  const step = (from) => {
    if (mine !== look) return; // a newer look took over
    for (const b of cells.slice(from, from + 28)) b.firstChild.innerHTML = renderTeqon(icons[b.dataset.n], o);
    if (from + 28 < cells.length) requestAnimationFrame(() => step(from + 28));
  };
  step(0);
}

// Look changed: repaint what is on or near screen now, the rest when it scrolls in. One paint per frame at most.
let queued = false;
function restyle() {
  look++;
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    for (const box of near) paint(box, true);
    detail();
  });
}

function chips() {
  $('#cats').innerHTML = [['', 'All', names.length], ...Object.entries(cats).map(([c, ms]) => [c, c, ms.length])]
    .map(([v, l, k]) => `<button class="chip${(state.cat || '') === v ? ' on' : ''}" data-c="${v}">${l}<small>${k}</small></button>`).join('');
}

function grid() {
  const q = state.q.trim().toLowerCase();
  const match = (n) => !q || n.includes(q) || catOf[n].toLowerCase().includes(q);
  const sections = Object.entries(cats)
    .filter(([c]) => !state.cat || c === state.cat)
    .map(([c, ms]) => [c, ms.filter(match)])
    .filter(([, ms]) => ms.length);
  const total = sections.reduce((t, [, ms]) => t + ms.length, 0);
  $('#count').textContent = `${total} of ${names.length}`;
  io.disconnect(); near.clear();
  $('#grid').innerHTML = sections.map(([c, ms]) =>
    `<section><h2>${c} <small>${ms.length}</small></h2><div class="cells">${ms.map(cell).join('')}</div></section>`).join('')
    || '<p class="empty">No icons match. <a href="https://github.com/teqpace-services/teqons/issues/new?template=icon-request.yml" target="_blank" rel="noopener">Request one</a>.</p>';
  document.querySelectorAll('#grid .cells').forEach((box) => io.observe(box));
}

function detail() {
  const n = state.picked;
  $('#detail').classList.toggle('open', !!n);
  $('#detail').setAttribute('aria-hidden', String(!n));
  if (!n) return;
  $('#d-name').textContent = n;
  $('#d-cat').textContent = catOf[n];
  $('#d-big').innerHTML = renderTeqon(icons[n], opts({ size: 120 }));
  $('#d-row').innerHTML = STYLES.map((s) => `<div>${renderTeqon(icons[n], opts({ style: s, size: 36 }))}<small>${STYLE_LABEL[s]}</small></div>`).join('');
  // Snippets leave out anything that is already the default, so they stay as short as possible.
  const D = { primary: '#011B33', secondary: '#FF7A5C' };
  const pc = state.primary.toUpperCase() !== D.primary ? state.primary : null;
  const sc = state.secondary.toUpperCase() !== D.secondary ? state.secondary : null;
  const vShort = state.style === 'line' ? null : STYLE_SHORT[state.style];
  const wShort = { thin: 't', regular: null, bold: 'b' }[state.weight];
  const attrs = (pairs) => pairs.filter(([, v]) => v !== null && v !== false).map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${v}"`)).join('');
  const short = attrs([['n', n], ['v', vShort], ['t', state.tile], ['p', pc], ['s', sc], ['w', wShort], ['c', state.corners === 'sharp' ? 's' : null]]);
  const long = attrs([['name', n], ['variant', state.style === 'line' ? null : state.style], ['tile', state.tile], ['primary', pc], ['secondary', sc],
    ['weight', state.weight === 'regular' ? null : state.weight], ['corners', state.corners === 'sharp' ? 'sharp' : null]]);
  const jsx = short.replace(/ t(?= |$)/, ' t');
  const flutter = n.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()).replace(/^(new|switch|default|in|is)$/, '$1Icon');
  const hex = (c) => `Color(0xFF${c.slice(1).toUpperCase()})`;
  const dart = [
    state.style !== 'line' && `v: TeqonStyle.${state.style.replace(/-d/, 'D').replace(/-o/, 'O')}`, state.tile && 't: true',
    pc && `p: ${hex(pc)}`, sc && `s: ${hex(sc)}`,
    state.weight !== 'regular' && `w: ${state.weight === 'thin' ? 1.5 : 2.5}`, state.corners === 'sharp' && 'c: TeqonCorners.sharp',
  ].filter(Boolean).map((x) => ', ' + x).join('');
  const pas = n.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
  const fresh = window.TEQONS_NEW, isNew = fresh && !fresh.out && fresh.sections.includes(catOf[n]);
  $('#d-new').hidden = !isNew;
  if (isNew) $('#d-new').textContent = `New icon: the code works from version ${fresh.version}, which is on its way. The downloads work now.`;
  const longJsx = long.replace(/^ name="[^"]*"/, '');
  $('#d-code').textContent =
`<!-- Web -->
<ti${short}></ti>
<i${short.replace(/^ n=/, ' ti=')}></i>
<teq${long}></teq>

// React
<Ti${jsx} />
<${pas}Teqon${longJsx} />

// Flutter
Ti(Teqons.${flutter}${dart})`;
}

function render() { grid(); detail(); }
function pick(n) {
  document.querySelectorAll('.cell.on').forEach((x) => x.classList.remove('on'));
  if (n) document.querySelector(`.cell[data-n="${n}"]`)?.classList.add('on');
  state.picked = n; detail();
}

// Segmented controls and tabs: a pill slides under the active button.
function pill(group) {
  let p = group.querySelector('.pill');
  if (!p) { p = document.createElement('i'); p.className = 'pill'; group.prepend(p); }
  const on = group.querySelector('button.on');
  if (!on) return;
  p.style.width = on.offsetWidth + 'px';
  p.style.transform = `translateX(${on.offsetLeft - parseFloat(getComputedStyle(group).paddingLeft)}px)`;
}
const pills = () => document.querySelectorAll('.seg, .tabs').forEach(pill);

// Stickers are drawn in the browser. A pack is painted when it comes near the screen, and moves unless "Still" is on.
const stk = { still: matchMedia('(prefers-reduced-motion: reduce)').matches, near: new Set() };
const FILES = 'stickers'; // the ready-made chat files sit next to the page on the published site
const dataUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
const stickerSvg = (s, t) => s.scene().svg(s.phrase, t, s.fit);
function paintPack(el) {
  const key = stk.still ? 'still' : 'move'; if (el.dataset.drawn === key) return; el.dataset.drawn = key;
  el.querySelectorAll('img').forEach((img) => {
    const s = stickers[+img.dataset.i], svg = () => dataUrl(stickerSvg(s, stk.still ? null : 'css'));
    // Teq's glow is heavy to draw live, so the page uses ready-made moving pictures; without those files, draw them after all.
    img.onerror = () => { img.onerror = null; img.src = svg(); };
    previewIo.unobserve(img);
    if (!stk.still) previewIo.observe(img); else img.src = svg();
  });
}
// Moving pictures load one by one as they come near the screen, to save mobile data.
const previewIo = new IntersectionObserver((es) => { for (const { isIntersecting, target } of es) if (isIntersecting) { previewIo.unobserve(target); target.src = `${FILES}/preview/${stickers[+target.dataset.i].id}.webp`; } }, { rootMargin: '250px 0px' });
const packIo = new IntersectionObserver((es) => { for (const e of es) { if (e.isIntersecting) { stk.near.add(e.target); paintPack(e.target); } else stk.near.delete(e.target); } }, { rootMargin: '300px 0px' });
function stickerView() {
  $('#packs').innerHTML = PACKS.map((p) => `<a class="pack" href="#pack-${p.id}"><img alt="" src="${dataUrl(p.tray.svg(p.name, null, [.9, 25, 12]))}"><span><b>${p.name}</b><small>${p.stickers.length} stickers</small></span></a>`).join('');
  let i = 0;
  $('#stk-grid').innerHTML = PACKS.map((p) => `<section id="pack-${p.id}"><div class="pack-head"><div><h3>${p.name}</h3><p>${p.about}</p></div>
      <div class="get"><a href="${FILES}/teqmoji-${p.id}-whatsapp-animated.zip" download>WhatsApp, moving</a><a href="${FILES}/teqmoji-${p.id}-whatsapp-still.zip" download>WhatsApp, still</a><a href="${FILES}/teqmoji-${p.id}-telegram-animated.zip" download>Telegram</a></div></div>
      <div class="stk-grid">${p.stickers.map((s) => { const k = i++; return `<div class="stk"><img data-i="${k}" alt="${s.phrase}" width="512" height="512"><div class="row"><button data-i="${k}" data-k="png">PNG</button><button data-i="${k}" data-k="svg">SVG</button><button data-i="${k}" data-k="move" title="Moving SVG">Moving</button></div></div>`; }).join('')}</div></section>`).join('');
  document.querySelectorAll('#stk-grid section').forEach((el) => packIo.observe(el));
  $('#packs').onclick = (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({ behavior: stk.still ? 'auto' : 'smooth' }); };
  document.querySelectorAll('#stk-move button').forEach((b) => b.classList.toggle('on', (b.dataset.v === 'still') === stk.still));
  $('#stk-move').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; stk.still = b.dataset.v === 'still'; document.querySelectorAll('#stk-move button').forEach((x) => x.classList.toggle('on', x === b)); pill($('#stk-move')); stk.near.forEach(paintPack); };
}

// On claude.ai the page is sandboxed, so use the platform's downloads capability; elsewhere fall back to a plain link.
const dl = window.claude?.use ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null);
async function download(name, text, type) {
  const blob = text instanceof Blob ? text : new Blob([text], { type });
  const d = await dl;
  if (d) { try { await d.save({ filename: name, data: blob }); } catch {} return; }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(url), 500);
}

function toPng(svg, size) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const c = Object.assign(document.createElement('canvas'), { width: size, height: size });
      c.getContext('2d').drawImage(img, 0, 0, size, size);
      c.toBlob(res, 'image/png');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

function bind() {
  $('#presets').innerHTML = PRESETS.map(([l, p, s]) =>
    `<button class="preset" data-p="${p}" data-s="${s}" title="${l}"><i style="background:${p}"></i><i style="background:${s}"></i></button>`).join('');
  $('#presets').onclick = (e) => {
    const b = e.target.closest('.preset'); if (!b) return;
    state.primary = $('#primary').value = b.dataset.p; state.secondary = $('#secondary').value = b.dataset.s; restyle();
  };
  $('#primary').oninput = (e) => { state.primary = e.target.value; restyle(); };
  $('#secondary').oninput = (e) => { state.secondary = e.target.value; restyle(); };
  const seg = (key, apply) => {
    $(`#${key}`).onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      $(`#${key}`).querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      pill($(`#${key}`));
      apply(b.dataset.v);
    };
  };
  for (const key of ['style', 'weight', 'corners']) seg(key, (v) => { state[key] = v; restyle(); });
  seg('tile', (v) => { state.tile = v === 'on'; restyle(); });
  seg('canvas', (v) => { state.canvas = v; document.body.classList.toggle('dark-canvas', v === 'dark'); });

  let typing;
  $('#q').oninput = (e) => { clearTimeout(typing); typing = setTimeout(() => { state.q = e.target.value; grid(); }, 90); };
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== $('#q')) { e.preventDefault(); $('#q').focus(); }
    if (e.key === 'Escape' && state.picked) pick(null);
  });
  $('#cats').onclick = (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    state.cat = b.dataset.c || null;
    document.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', x === b));
    b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    grid();
    const top = $('#icons-view').getBoundingClientRect().top + scrollY - 8;
    if (scrollY > top) scrollTo({ top, behavior: 'smooth' });
  };
  $('#grid').onclick = (e) => { const b = e.target.closest('.cell'); if (b) pick(b.dataset.n); };
  $('#d-close').onclick = () => pick(null);
  $('#d-svg').onclick = () => download(`${state.picked}.svg`, renderTeqon(icons[state.picked], opts({ size: 24 })), 'image/svg+xml');
  $('#d-png').onclick = async () => {
    const blob = await toPng(renderTeqon(icons[state.picked], opts({ size: 512 })), 512);
    download(`${state.picked}-512.png`, blob, 'image/png');
  };
  $('#d-copy').onclick = async () => {
    try { await navigator.clipboard.writeText(renderTeqon(icons[state.picked], opts())); $('#d-copy').textContent = 'Copied'; }
    catch { $('#d-copy').textContent = 'Copy blocked'; }
    setTimeout(() => ($('#d-copy').textContent = 'Copy SVG'), 1400);
  };
  $('#all').onclick = () => {
    const sprite = names.map((n) => renderTeqon(icons[n], opts()).replace(/^<svg[^>]*viewBox="([^"]*)"[^>]*>/, `<symbol id="teqon-${n}" viewBox="$1">`).replace(/<\/svg>$/, '</symbol>'));
    download(`teqons-${state.style}${state.tile ? '-tile' : ''}-sprite.svg`, `<svg xmlns="http://www.w3.org/2000/svg">${sprite.join('')}</svg>`, 'image/svg+xml');
  };

  const VIEWS = { icons: $('#icons-view'), docs: $('#docs'), examples: $('#examples'), stickers: $('#stickers') };
  const open = (tab, at) => {
    document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x.dataset.tab === tab));
    for (const [name, view] of Object.entries(VIEWS)) view.hidden = name !== tab;
    const show = VIEWS[tab];
    show.classList.remove('enter'); void show.offsetWidth; show.classList.add('enter');
    if (tab === 'examples') examplesView(show);
    if (tab === 'docs') docsView(show, at);
    if (tab !== 'icons') pick(null);
    pills();
  };
  document.querySelector('.tabs').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    open(b.dataset.tab);
    try { history.replaceState(null, '', b.dataset.tab === 'icons' ? location.pathname + location.search : `#${b.dataset.tab}`); } catch {}
  };
  // A link such as …/#examples or …/#docs-web opens that tab and goes straight to it.
  // …/#icon-wallet opens one icon, for the links on the icon pages.
  const follow = () => { const one = location.hash.replace('#icon-', ''); if (Object.hasOwn(icons, one)) { open('icons'); pick(one); return; } const [tab, at] = location.hash.slice(1).split('-'); if (Object.hasOwn(VIEWS, tab)) { open(tab, at); VIEWS[tab].scrollIntoView({ behavior: 'instant' }); } };
  addEventListener('hashchange', follow); setTimeout(follow, 60);
  $('#stk-grid').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const s = stickers[+b.dataset.i];
    if (b.dataset.k === 'png') download(`${s.id}-512.png`, await toPng(stickerSvg(s, null), 512), 'image/png');
    else download(`${s.id}${b.dataset.k === 'move' ? '-moving' : ''}.svg`, stickerSvg(s, b.dataset.k === 'move' ? 'css' : null), 'image/svg+xml');
  };
}

bind(); stage(); chips(); render(); stickerView();
pills(); addEventListener('resize', pills);
document.fonts?.ready.then(pills);
