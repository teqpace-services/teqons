import { renderTeqon, STYLES } from '../packages/core/src/render.js';

const icons = window.TEQONS;
const names = Object.keys(icons);
const $ = (s) => document.querySelector(s);
const state = { primary: '#011B33', secondary: '#BC2229', style: 'duotone', weight: 'regular', corners: 'round', q: '', picked: null };

const PRESETS = [
  ['Teqpace', '#011B33', '#BC2229'], ['Forest', '#123524', '#3FA34D'], ['Ocean', '#0B2545', '#13A8D6'],
  ['Sunset', '#3D0C11', '#F28C28'], ['Violet', '#1E1035', '#8B5CF6'], ['Mono', '#1A1A1A', '#1A1A1A'],
];

function opts(extra = {}) { return { primary: state.primary, secondary: state.secondary, style: state.style, weight: state.weight, corners: state.corners, ...extra }; }

function grid() {
  const q = state.q.trim().toLowerCase();
  const shown = names.filter((n) => !q || n.includes(q));
  $('#count').textContent = `${shown.length} of ${names.length}`;
  $('#grid').innerHTML = shown.map((n) =>
    `<button class="cell${state.picked === n ? ' on' : ''}" data-n="${n}" title="${n}">${renderTeqon(icons[n], opts({ size: 34 }))}<span>${n}</span></button>`).join('');
}

function detail() {
  const n = state.picked;
  $('#detail').hidden = !n;
  if (!n) return;
  $('#d-name').textContent = n;
  $('#d-big').innerHTML = renderTeqon(icons[n], opts({ size: 112 }));
  $('#d-row').innerHTML = STYLES.map((s) => `<div>${renderTeqon(icons[n], opts({ style: s, size: 44 }))}<small>${s}</small></div>`).join('');
  const pas = n.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
  const flutter = n.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
  const w = state.weight === 'regular' ? '' : ` weight="${state.weight}"`;
  const c = state.corners === 'round' ? '' : ` corners="sharp"`;
  const fw = { thin: ', weight: 1.5', regular: '', bold: ', weight: 2.5' }[state.weight];
  const fc = state.corners === 'round' ? '' : ', corners: TeqonCorners.sharp';
  $('#d-code').textContent =
`<!-- Web -->
<teq-on name="${n}" style-name="${state.style}" primary="${state.primary}" secondary="${state.secondary}"${w}${c}></teq-on>

// React
<${pas}Teqon variant="${state.style}" primary="${state.primary}" secondary="${state.secondary}"${w}${c} />

// Flutter
TeqonIcon(Teqons.${flutter}, style: TeqonStyle.${state.style}${fw}${fc})`;
}

function render() { grid(); detail(); }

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
    state.primary = $('#primary').value = b.dataset.p; state.secondary = $('#secondary').value = b.dataset.s; render();
  };
  $('#primary').oninput = (e) => { state.primary = e.target.value; render(); };
  $('#secondary').oninput = (e) => { state.secondary = e.target.value; render(); };
  for (const key of ['style', 'weight', 'corners']) {
    $(`#${key}`).onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      state[key] = b.dataset.v;
      $(`#${key}`).querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      render();
    };
  }
  $('#q').oninput = (e) => { state.q = e.target.value; grid(); };
  $('#grid').onclick = (e) => { const b = e.target.closest('.cell'); if (!b) return; state.picked = b.dataset.n; render(); };
  $('#d-close').onclick = () => { state.picked = null; render(); };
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
    download(`teqons-${state.style}-sprite.svg`, `<svg xmlns="http://www.w3.org/2000/svg">${sprite.join('')}</svg>`, 'image/svg+xml');
  };
}

bind(); render();
