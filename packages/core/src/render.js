// Teqons renderer: turns a master icon (tokenised inner markup) into a styled SVG string.
// Tokens in master markup: {P} primary colour, {S} secondary colour, {W:n} stroke width scaled by weight.

export const DEFAULTS = Object.freeze({
  size: 24,
  primary: '#011B33',   // Teqpace navy
  secondary: '#BC2229', // Teqpace red
  style: 'duotone',     // duotone | mono | badge | soft3d
  weight: 'regular',    // thin | regular | bold, or a number (stroke width at 24px)
  corners: 'round',     // round | sharp
  title: undefined,
});

export const STYLES = ['duotone', 'mono', 'badge', 'soft3d'];
export const WEIGHTS = { thin: 1.5, regular: 2, bold: 2.5 };

let uid = 0;

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(hex, other, t) {
  const a = hexToRgb(hex), b = hexToRgb(other);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function fill(markup, P, S, w) {
  return markup
    .replace(/\{P\}/g, P)
    .replace(/\{S\}/g, S)
    .replace(/\{W:([\d.]+)\}/g, (_, n) => +(parseFloat(n) * (w / 2)).toFixed(3));
}

export function renderTeqon(markup, options = {}) {
  const given = Object.fromEntries(Object.entries(options).filter(([, v]) => v !== undefined && v !== null));
  const o = { ...DEFAULTS, ...given };
  const w = typeof o.weight === 'number' ? o.weight : WEIGHTS[o.weight] ?? 2;
  const cap = o.corners === 'sharp' ? 'butt' : 'round';
  const join = o.corners === 'sharp' ? 'miter' : 'round';
  const title = o.title ? `<title>${esc(o.title)}</title>` : '';
  const a11y = o.title ? 'role="img"' : 'aria-hidden="true"';
  const open = (vb, extra = '') =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${o.size}" height="${o.size}" viewBox="${vb}" ${a11y}${extra}>${title}`;
  const strokeAttrs = (stroke) =>
    `fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="${join}"`;

  if (o.style === 'duotone' || o.style === 'mono') {
    const S = o.style === 'mono' ? o.primary : o.secondary;
    return `${open('0 0 24 24')}<g ${strokeAttrs(o.primary)}>${fill(markup, o.primary, S, w)}</g></svg>`;
  }

  // Badge styles: icon sits on a tile. 32-unit canvas, icon scaled into the middle.
  const r = o.corners === 'sharp' ? 7 : 16;
  const inner = (P, S) =>
    `<g transform="translate(5 5) scale(0.9167)"><g ${strokeAttrs(P)}>${fill(markup, P, S, w)}</g></g>`;

  if (o.style === 'badge') {
    const tile = mix(o.secondary, '#ffffff', 0.86);
    return `${open('0 0 32 32')}<rect width="32" height="32" rx="${r}" fill="${tile}"/>${inner(o.primary, o.secondary)}</svg>`;
  }

  // soft3d: gradient tile, top highlight, drop shadow, light glyph with a tinted accent.
  const id = `tq${++uid}`;
  const top = mix(o.secondary, '#ffffff', 0.25);
  const bottom = mix(o.secondary, '#000000', 0.25);
  const accent = mix(o.secondary, '#ffffff', 0.72);
  return (
    `${open('-2 -2 36 38')}<defs>` +
    `<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>` +
    `<linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
    `<filter id="${id}s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.4" flood-color="${bottom}" flood-opacity=".45"/></filter>` +
    `</defs>` +
    `<rect width="32" height="32" rx="${r}" fill="url(#${id}g)" filter="url(#${id}s)"/>` +
    `<rect x="1.5" y="1" width="29" height="14" rx="${Math.max(r - 2, 5)}" fill="url(#${id}h)"/>` +
    `<g filter="url(#${id}s)">${inner('#ffffff', accent)}</g></svg>`
  );
}
