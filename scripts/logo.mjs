// Draws the Teqons logo and writes every version of it to brand/. Run: node scripts/logo.mjs
// brand/letters.json holds the outlines of "eqons" in Bricolage Grotesque ExtraBold (SIL Open Font License).
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const brand = join(dirname(fileURLToPath(import.meta.url)), '..', 'brand');
const letters = JSON.parse(readFileSync(join(brand, 'letters.json'), 'utf8')).letters;
const r2 = (v) => +v.toFixed(2);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Splits a path into contours of segments; each segment is its 2, 3 or 4 points. */
function parse(d, scale) {
  const out = []; let at, start, segs;
  for (const [, c, rest] of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const v = (rest.match(/-?\d*\.?\d+/g) || []).map((x) => x * scale);
    const add = (...pts) => { const s = [at, ...pts]; at = pts.at(-1); if (Math.hypot(s[0][0] - at[0], s[0][1] - at[1]) > 1e-6) segs.push(s); };
    if (c === 'M') { at = start = [v[0], v[1]]; segs = []; out.push(segs); for (let i = 2; i < v.length; i += 2) add([v[i], v[i + 1]]); }
    else if (c === 'H') v.forEach((x) => add([x, at[1]]));
    else if (c === 'V') v.forEach((y) => add([at[0], y]));
    else if (c === 'Z') add(start);
    else { const n = { L: 2, Q: 4, C: 6 }[c]; for (let i = 0; i < v.length; i += n) { const p = []; for (let j = 0; j < n; j += 2) p.push([v[i + j], v[i + j + 1]]); add(...p); } }
  }
  return out;
}
function split(s, t) { // both halves of a segment
  const left = [s[0]], right = [s.at(-1)]; let p = s;
  while (p.length > 1) { p = p.slice(1).map((q, i) => lerp(p[i], q, t)); left.push(p[0]); right.unshift(p.at(-1)); }
  return [left, right];
}
const length = (s) => { let sum = 0, a = s[0]; for (let i = 1; i <= 12; i++) { const b = split(s, i / 12)[0].at(-1); sum += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; } return sum; };
const turn = (a, b) => { const u = [a.at(-1)[0] - a.at(-2)[0], a.at(-1)[1] - a.at(-2)[1]], v = [b[1][0] - b[0][0], b[1][1] - b[0][1]]; return Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]); };
/** Rounds the outer corners of a letter and leaves its inner joins sharp. */
function soften(d, scale, radius) {
  return parse(d, scale).map((segs) => {
    const n = segs.length, area = segs.reduce((t, s) => t + s[0][0] * s.at(-1)[1] - s.at(-1)[0] * s[0][1], 0);
    const cut = segs.map((s, i) => { const k = turn(s, segs[(i + 1) % n]); return Math.abs(k) > .6 && Math.sign(k) === SOLID(area) ? Math.min(radius, length(s) * .46, length(segs[(i + 1) % n]) * .46) : 0; });
    const trimmed = segs.map((s, i) => { const L = length(s), a = cut[(i + n - 1) % n] / L, b = 1 - cut[i] / L; let q = s; if (b < 1) q = split(q, b)[0]; if (a > 0) q = split(q, a / b)[1]; return q; });
    const p = (pt) => `${r2(pt[0])} ${r2(pt[1])}`;
    return `M${p(trimmed[0][0])}` + trimmed.map((s, i) => ({ 2: 'L', 3: 'Q', 4: 'C' })[s.length] + s.slice(1).map(p).join(' ') + (cut[i] ? `Q${p(segs[i].at(-1))} ${p(trimmed[(i + 1) % n][0])}` : '')).join('') + 'Z';
  }).join('');
}
const SOLID = () => 1; // outer contours run clockwise on screen, holes the other way, so a right turn is always an outer corner

/** The T: h height, a arm, s stem, o left arm, far from the stem to the middle of the face, r face, lift how far it sits above the arm's middle. Stands on y = 0. */
function tee({ h, a, s, o, far, r, lift }) {
  const top = -h, under = top + a, k = a / 2, R = o + s, cx = R + far, cy = top + k - lift, f = a * .3, gap = r + a * .13 + 1;
  const x = (y) => cx - Math.sqrt(gap * gap - (y - cy) ** 2), n = (...v) => v.map(r2).join(' ');
  return { cx, cy, r, right: cx + r, R,
    d: `M${n(k, top)}H${n(x(top))}A${n(gap, gap)} 0 0 0 ${n(x(under), under)}H${n(R + f)}Q${n(R, under, R, under + f)}V${n(-s / 2)}A${n(s / 2, s / 2)} 0 0 1 ${n(o, -s / 2)}V${n(under + f)}Q${n(o, under, o - f, under)}H${n(k)}A${n(k, k)} 0 0 1 ${n(k, top)}Z` };
}

// The face is Teqli's creature: the same coral, the same slightly squashed circle, the same eyes.
const CORAL = '#FF7A5C', PLUM = '#1C1524';
const LOOKS = {
  '': { ink: '#011B33', face: CORAL },
  'on-dark': { ink: '#FFFFFF', face: CORAL },
  black: { ink: '#000000', face: '#000000', one: true }, // one colour: the eyes are holes
  white: { ink: '#FFFFFF', face: '#FFFFFF', one: true },
};
/** eyes: 1 is Teqli's normal size; small logos need bigger ones. */
function face({ cx, cy, r }, look, eyes = 1) {
  const X = (v) => r2(cx + v * r), Y = (v) => r2(cy + v * r), at = (...v) => v.map((c, i) => (i % 2 ? Y(c) : X(c))).join(' ');
  const body = `M${at(.07, -1)}C${at(.64, -1.02, 1, -.58, 1, -.03)}C${at(1, .56, .6, 1, .02, 1)}C${at(-.56, 1, -1, .55, -1, .02)}C${at(-1, -.55, -.52, -.98, .07, -1)}Z`;
  const rx = .275 * eyes, ry = .32 * eyes, pr = .14 * eyes * (eyes > 1 ? 1.15 : 1), ex = Math.max(.367, rx + .05), ey = -.13;
  const oval = (x) => `M${X(x - rx)} ${Y(ey)}a${r2(rx * r)} ${r2(ry * r)} 0 1 0 ${r2(2 * rx * r)} 0a${r2(rx * r)} ${r2(ry * r)} 0 1 0 ${r2(-2 * rx * r)} 0Z`;
  const pupils = [-ex, ex].map((x) => `<circle class="pupil" cx="${X(x + .074 * eyes)}" cy="${Y(ey + .108 * eyes)}" r="${r2(pr * r)}" fill="${look.one ? look.ink : PLUM}"/>`).join('');
  return `<g class="face">${look.one ? `<path fill="${look.face}" fill-rule="evenodd" d="${body}${oval(-ex)}${oval(ex)}"/>${pupils}` : `<path fill="${look.face}" d="${body}"/><g class="eyes"><path fill="#fff" d="${oval(-ex)}${oval(ex)}"/>${pupils}</g>`}</g>`;
}
/** The face's movement: it looks around, blinks, and now and then gives a small hop. It repeats every 9 seconds, and stays still for people who ask for less movement. */
export const MOVES = '.face,.eyes,.pupil{transform-box:fill-box;transform-origin:50% 50%}.face{transform-origin:50% 100%;animation:tq-hop 9s infinite}.eyes{animation:tq-blink 4.5s infinite}.pupil{animation:tq-look 9s ease-in-out infinite}' +
  '@keyframes tq-blink{0%,92%,100%{transform:none}96%{transform:scaleY(.08)}}' +
  '@keyframes tq-look{0%,16%,94%,100%{transform:none}22%,38%{transform:translate(-57%,-21%)}44%,58%{transform:translate(-54%,-71%)}64%,80%{transform:translate(7%,-68%)}}' +
  '@keyframes tq-hop{0%,82%,97%,100%{transform:none}84.5%{transform:scale(1.1,.86)}88.5%{transform:translateY(-37%) scale(.94,1.07)}92.5%{transform:scale(1.07,.91)}95%{transform:scale(.98,1.03)}}' +
  '@media(prefers-reduced-motion:reduce){.face,.eyes,.pupil{animation:none}}';
const paint = (t, look, rest = '', eyes = 1) => `<path fill="${look.ink}" d="${t.d}${rest}"/>${face(t, look, eyes)}`;
const shift = (d, by) => parse(d, 1).map((segs) => `M${r2(segs[0][0][0] + by)} ${r2(segs[0][0][1])}` + segs.map((s) => ({ 2: 'L', 3: 'Q', 4: 'C' })[s.length] + s.slice(1).map(([x, y]) => `${r2(x + by)} ${r2(y)}`).join(' ')).join('') + 'Z').join('');

const WORD = tee({ h: 88, a: 26, s: 24.5, o: 18, far: 26, r: 18, lift: 2 });
const style = (on) => (on ? `<style>${MOVES}</style>` : '');
/** The word "Teqons" with the mark as its T. The space above the T is room for the hop. */
export function wordmark(look = LOOKS[''], { moving = false, eyes = 1 } = {}) {
  let x = WORD.R + 3.5, rest = '';
  for (const g of letters) { rest += shift(soften(g.d, 100, 6), x); x += g.w * 100 - 2.2; }
  const room = moving ? 15 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${-96 - room} ${r2(x - 1)} ${119 + room}" role="img" aria-label="Teqons">${style(moving)}${paint(WORD, look, rest, eyes)}</svg>`;
}
const M = tee({ h: 86, a: 32, s: 32, o: 20, far: 29.6, r: 22.5, lift: 3 }), TALL = M.r - M.cy; // TALL: from the foot of the T to the top of the face
const placed = (look, box, size, eyes) => { const k = size / Math.max(TALL, M.right); return `<g transform="translate(${r2((box - M.right * k) / 2)} ${r2((box + TALL * k) / 2)}) scale(${r2(k * 1000) / 1000})">${paint(M, look, '', eyes)}</g>`; };
/** The T alone. */
export const mark = (look = LOOKS[''], { moving = false, eyes = 1 } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${moving ? -12 : 0} 100 ${moving ? 112 : 100}" role="img" aria-label="Teqons">${style(moving)}${placed(look, 100, 96, eyes)}</svg>`;
/** The T on a navy tile. round: how round the tile's corners are, 0 for a full square. */
export const appIcon = (round = 23, size = 64, eyes = 1.15) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Teqons"><defs><linearGradient id="tqtile" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0D3B69"/><stop offset="1" stop-color="#011B33"/></linearGradient></defs><rect width="100" height="100" rx="${round}" fill="url(#tqtile)"/>${placed(LOOKS['on-dark'], 100, size, eyes)}</svg>`;
export { LOOKS };

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const save = (name, svg) => writeFileSync(join(brand, `${name}.svg`), svg + '\n');
  for (const [k, look] of Object.entries(LOOKS)) { const end = k && `-${k}`; save(`teqons-logo${end}`, wordmark(look)); save(`teqons-mark${end}`, mark(look)); }
  save('teqons-logo-moving', wordmark(LOOKS[''], { moving: true })); save('teqons-logo-moving-on-dark', wordmark(LOOKS['on-dark'], { moving: true })); save('teqons-mark-moving', mark(LOOKS[''], { moving: true }));
  save('teqons-app-icon', appIcon()); save('teqons-app-icon-square', appIcon(0, 56)); save('favicon', appIcon(24, 86, 1.4));
  console.log('Logo written to brand/');
}
