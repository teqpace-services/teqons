// Teqons renderer: turns a master icon (tokenised inner markup) into a styled SVG string.
// Tokens in master markup: {P} primary colour, {S} secondary colour, {W:n} stroke width scaled by weight.

export const DEFAULTS = Object.freeze({
  size: 24,
  primary: '#011B33',   // Teqpace navy
  secondary: '#BC2229', // Teqpace red
  style: 'line',        // line | mono | soft3d  (0.1 names still work: 'duotone' = line, 'badge' = line on a tile)
  tile: false,          // put the icon on a rounded tile
  weight: 'regular',    // thin | regular | bold, or a number (stroke width at 24px)
  corners: 'round',     // round | sharp
  title: undefined,
});

export const STYLES = ['line', 'mono', 'soft3d'];
export const WEIGHTS = { thin: 1.5, regular: 2, bold: 2.5 };

let uid = 0;

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(hex, other, t) {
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

// Closed shapes of the primary layer (rects, circles, ellipses, paths ending in z): the "body" a 3D style fills.
function bodies(markup) {
  const i = markup.indexOf('<g stroke="{S}">');
  const primary = i < 0 ? markup : markup.slice(0, i);
  return (primary.match(/<(rect|circle|ellipse)\b[^>]*\/>|<path d="[^"]*[zZ]"[^>]*\/>/g) || [])
    .join('').replace(/\s(stroke|stroke-width|fill)="[^"]*"/g, '');
}

// Soft lighting: blur the shape's alpha into a height map, light it from the top left, add a soft shadow.
function puffFilter(id, shadow, depth = 2.4) {
  return `<filter id="${id}" x="-25%" y="-25%" width="150%" height="160%" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur in="SourceAlpha" stdDeviation=".9" result="h"/>` +
    `<feSpecularLighting in="h" surfaceScale="${depth}" specularConstant="1" specularExponent="18" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="52"/></feSpecularLighting>` +
    `<feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>` +
    `<feDiffuseLighting in="h" surfaceScale="${depth}" diffuseConstant="1.05" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>` +
    `<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1" result="lit"/>` +
    `<feComposite in="s2" in2="lit" operator="arithmetic" k2=".75" k3="1" result="shine"/>` +
    `<feComposite in="shine" in2="SourceAlpha" operator="in" result="obj"/>` +
    `<feDropShadow in="obj" dx="0" dy="1.1" stdDeviation=".9" flood-color="${shadow}" flood-opacity=".35"/></filter>`;
}

// Every option has a long and a short name: { variant | style | v, tile | t, size | sz, primary | p, secondary | s,
// weight | w, corners | c, title | l }. Short values work too: v '3d' | 'm' | 'l', w 't' | 'r' | 'b', c 'r' | 's'.
const SHORT = { v: 'style', variant: 'style', t: 'tile', sz: 'size', p: 'primary', s: 'secondary', w: 'weight', c: 'corners', l: 'title', label: 'title' };
const VALUES = {
  style: { '3d': 'soft3d', l: 'line', m: 'mono' },
  weight: { t: 'thin', r: 'regular', b: 'bold' },
  corners: { r: 'round', s: 'sharp' },
};
export function normalise(options = {}) {
  const o = {};
  // Short names first, so a long name given alongside its short one wins.
  const entries = Object.entries(options).sort(([a], [b]) => (a in SHORT ? 0 : 1) - (b in SHORT ? 0 : 1));
  for (const [k, v] of entries) {
    if (v === undefined || v === null) continue;
    const key = SHORT[k] ?? k;
    o[key] = VALUES[key]?.[v] ?? v;
  }
  return o;
}

export function renderTeqon(markup, options = {}) {
  const given = normalise(options);
  const o = { ...DEFAULTS, ...given };
  let { style, tile } = o;
  if (style === 'badge') { style = 'line'; tile = true; }
  if (tile === '' ) tile = true;
  if (style === 'duotone' || style === 'puffy') style = 'line';
  if (!STYLES.includes(style)) style = DEFAULTS.style;
  tile = tile === true || tile === 'true';

  const w = typeof o.weight === 'number' ? o.weight : WEIGHTS[o.weight] ?? 2;
  const cap = o.corners === 'sharp' ? 'butt' : 'round';
  const join = o.corners === 'sharp' ? 'miter' : 'round';
  const title = o.title ? `<title>${esc(o.title)}</title>` : '';
  const a11y = o.title ? 'role="img"' : 'aria-hidden="true"';
  const id = `tq${++uid}`;
  const P = o.primary, S = o.secondary;
  const strokes = (stroke, accent, width = w) =>
    `<g fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="${cap}" stroke-linejoin="${join}">${fill(markup, stroke, accent, width)}</g>`;

  let defs = '', glyph = '';
  if (style === 'line' || style === 'mono') {
    glyph = strokes(P, style === 'mono' ? P : S);
  } else {
    // soft3d: a clay object in one colour family: tinted body, rich outline, deeper accent.
    const body = tile ? '#ffffff' : mix(S, '#ffffff', 0.75);
    const line = tile ? '#ffffff' : mix(S, '#ffffff', 0.15);
    const accent = tile ? mix(S, '#ffffff', 0.25) : mix(S, '#000000', 0.12);
    defs = puffFilter(`${id}f`, mix(S, '#000000', 0.55));
    glyph = `<g filter="url(#${id}f)"><g fill="${body}" fill-opacity="${tile ? 0.2 : 1}" stroke="none">${bodies(markup)}</g>` +
      `${strokes(line, accent, w * 1.4)}</g>`;
  }

  const open = (vb, d) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${o.size}" height="${o.size}" viewBox="${vb}" ${a11y}>${title}${d ? `<defs>${d}</defs>` : ''}`;
  if (!tile) return `${open('0 0 24 24', defs)}${glyph}</svg>`;

  // Tile: 32-unit canvas with the icon scaled into the middle.
  const r = o.corners === 'sharp' ? 7 : 10;
  let back;
  if (style === 'soft3d') {
    // Deep glass tile in the primary colour, with a soft top sheen.
    defs += `<linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(P, '#ffffff', 0.18)}"/><stop offset="1" stop-color="${mix(P, '#000000', 0.25)}"/></linearGradient>`;
    back = `<rect width="32" height="32" rx="${r}" fill="url(#${id}t)"/><rect x=".75" y=".75" width="30.5" height="14" rx="${r - 1}" fill="#fff" fill-opacity=".08"/>`;
  } else {
    back = `<rect width="32" height="32" rx="${r}" fill="${mix(S, '#ffffff', 0.86)}"/>`;
  }
  return `${open('0 0 32 32', defs)}${back}<g transform="translate(5 5) scale(0.9167)">${glyph}</g></svg>`;
}
