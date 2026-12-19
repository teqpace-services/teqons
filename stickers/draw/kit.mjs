// TeqMoji kit: colours, basic shapes, lettering and motion. Teq is drawn in glow.mjs.
import { layout, PEN } from './letters.mjs';

export const C = { navy: '#011B33', red: '#BC2229', gold: '#FFBE3D', sky: '#8FD3FF', green: '#2FA866', pink: '#F0608F', purple: '#8B5CF6', blue: '#3B82E0', white: '#fff', cream: '#FFF3DC', brown: '#8A4B24', grey: '#C9D3E0', orange: '#F07A28' };
const INK = 6; // ink line
const n = (v) => +v.toFixed(2);

// ---- motion: functions of t (0..1, looping) that return { x, y, r, sx, sy, o } ----
const S1 = (t, k = 1, ph = 0) => Math.sin(2 * Math.PI * (k * t + ph));
const frac = (v) => v - Math.floor(v);
export const M = {
  bob: (a = 7, ph = 0) => (t) => ({ y: -a * S1(t, 1, ph), sx: 1 + .012 * S1(t, 1, ph + .5), sy: 1 + .02 * S1(t, 1, ph) }),
  sway: (d = 5, k = 1, ph = 0) => (t) => ({ r: d * S1(t, k, ph) }),
  shake: (a = 4, k = 8) => (t) => ({ x: a * S1(t, k) }),
  pulse: (a = .08, k = 2, ph = 0) => (t) => { const s = 1 + a * S1(t, k, ph); return { sx: s, sy: s }; },
  jump: (h = 26, k = 2) => (t) => { const u = Math.abs(Math.sin(Math.PI * k * t)), q = Math.max(0, .18 - u) / .18; return { y: -h * u, sx: 1 + .06 * q, sy: 1 - .07 * q }; },
  twinkle: (ph = 0, k = 1) => (t) => { const s = .72 + .28 * S1(t, k, ph); return { sx: s, sy: s, r: 8 * S1(t, k, ph) }; },
  spin: () => (t) => ({ r: 360 * t }),
  rise: (h = 50, ph = 0) => (t) => { const u = frac(t + ph); return { y: h * (.5 - u), o: Math.min(1, 5 * u, 5 * (1 - u)) }; },
  fall: (h = 60, ph = 0, d = 60) => (t) => { const u = frac(t + ph); return { y: h * (u - .5), r: d * (u - .5), o: Math.min(1, 5 * u, 5 * (1 - u)) }; },
  dash: (a = 14, ph = 0) => (t) => ({ x: a * S1(t, 3, ph) }),
  nod: (d = 6) => (t) => ({ r: d * Math.max(0, S1(t, 2)) }),
  pop: (ph = 0) => (t) => { const u = frac(t + ph), s = u < .12 ? 1 + .14 * Math.sin(Math.PI * u / .12) : 1; return { sx: s, sy: s }; },
  drive: () => (t) => ({ y: 3 * S1(t, 6), r: 1.5 * S1(t, 3) }),
  blink: (ph = 0) => (t) => { const u = frac(t + ph), d = Math.abs(u - .85); return { sy: d < .05 ? .12 + .88 * d / .05 : 1 }; },
};

// ---- shapes: every piece is drawn once as art and once as outline ----
/** A piece: path, fill (null for a line), ink width, ink colour. `nosil` pieces sit on top of others and add nothing to the border. */
export const pc = (d, fill = null, w = INK, ink = C.navy, extra = '') => ({ d, fill, w, ink, extra });
export const top = (d, fill = null, w = 5, ink = C.navy, extra = '') => ({ d, fill, w, ink, extra, nosil: 1 });
export const circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
export const ell = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
export const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
const ROUND = 'stroke-linecap="round" stroke-linejoin="round"';
export class Scene {
  constructor() { this.nodes = []; this.css = new Map(); this.ids = 0; this.body = []; }
  node(art, sil, motions = []) { this.nodes.push({ art, sil, motions: motions.filter(Boolean) }); return this; }
  text(phrase, { y = 442, size = 92, color = C.navy, r = -3, m = M.pop(), x = 256, max = 440 } = {}) {
    const { width, letters } = layout(phrase), k = Math.min(size / 100, (max - PEN) / width), ink = color === C.navy ? 0 : 9;
    const run = (c, w) => letters.map((l) => `<path transform="translate(${n(l.x)} ${l.lift}) rotate(${l.tilt} ${n(l.w / 2)} -26)" d="${l.d}" stroke="${c}" stroke-width="${n(w)}"/>`).join('');
    const tf = `transform="translate(${x} ${y}) rotate(${r}) scale(${n(k)}) translate(${n(-width / 2)} 0)" fill="none" ${ROUND}`;
    return this.node(`<g ${tf}>${ink ? run(C.navy, PEN + ink) : ''}${run(color, PEN)}</g>`, (c) => `<g ${tf}>${run(c, PEN + ink + 25 / k)}</g>`, [m && { f: m, p: [x, y - 30 * k] }]);
  }
  /** Wrap markup in its motion: a fixed pose at time t, or a CSS class for the animated SVG. */
  move(inner, { f, p }) {
    const T = (v) => { const q = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1, ...v }; return [q, (u, d) => `translate(${n(p[0] + q.x)}${u}${d}${n(p[1] + q.y)}${u}) rotate(${n(q.r)}${u && 'deg'}) scale(${n(q.sx)}${d}${n(q.sy)}) translate(${n(-p[0])}${u}${d}${n(-p[1])}${u})`]; };
    if (this.t === null) return inner;
    if (this.t !== 'css') { const [q, s] = T(f(this.t)); return `<g transform="${s('', ' ')}"${q.o < 1 ? ` opacity="${n(Math.max(0, q.o))}"` : ''}>${inner}</g>`; }
    const N = 24, frames = [...Array(N + 1)].map((_, i) => { const [q, s] = T(f(i === N ? 0 : i / N)); return `${n(i / N * 100)}%{transform:${s('px', ',')}${q.o === 1 ? '' : `;opacity:${n(Math.max(0, q.o))}`}}`; }).join('');
    if (!this.css.has(frames)) this.css.set(frames, `m${this.css.size}`);
    return `<g class="${this.css.get(frames)}">${inner}</g>`;
  }
}

export const SECONDS = 2;
