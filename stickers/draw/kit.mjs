// TeqMoji kit: Teq the mascot, hands, the sticker outline and motion. Everything is drawn here from basic shapes.
import { layout, PEN } from './letters.mjs';

export const C = { navy: '#011B33', red: '#BC2229', gold: '#FFBE3D', sky: '#8FD3FF', green: '#2FA866', pink: '#F0608F', purple: '#8B5CF6', blue: '#3B82E0', white: '#fff', cream: '#FFF3DC', brown: '#8A4B24', grey: '#C9D3E0', orange: '#F07A28' };
const OUT = 26, INK = 6; // white border, ink line
const n = (v) => +v.toFixed(2);

const rad = (id, stops, at = 'cx=".36" cy=".3" r=".78"') => `<radialGradient id="${id}" ${at}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
const DEFS = rad('tb', [[0, '#FFE7A3'], [.5, '#FFBE3D'], [1, '#EE8A1C']]) + rad('th', [[0, '#FFE1A0'], [1, '#F29A26']], 'cx=".38" cy=".32" r=".8"') +
  rad('qb', [[0, '#FFD3DF'], [.5, '#F98BAC'], [1, '#DB4A7C']]) + rad('qh', [[0, '#FFCBD9'], [1, '#EE6C95']], 'cx=".38" cy=".32" r=".8"') + rad('tr', [[0, '#F0525A'], [1, '#BC2229']], 'cx=".35" cy=".3" r=".75"');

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
const artOf = (ps) => ps.map((q) => `<path d="${q.d}" fill="${q.fill || 'none'}"${q.w ? ` stroke="${q.ink}" stroke-width="${q.w}" ${ROUND}` : ''}${q.extra ? ' ' + q.extra : ''}/>`).join('');
const silOf = (ps, sc) => ps.filter((q) => !q.nosil).map((q) => `<path d="${q.d}"${q.fill ? '' : ' fill="none"'} stroke-width="${n(OUT / sc + (q.fill ? 0 : q.w))}"/>`).join('');

// ---- Teq's face ----
const ln = (d, w = 7, c = C.navy) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${ROUND}/>`;
const fl = (d, c, o) => `<path d="${d}" fill="${c}"${o ? ` opacity="${o}"` : ''}/>`;
const HEART = 'M0 9C-13 1 -11 -10 -5 -9.500C-1.500 -9.200 0 -6 0 -4.500C0 -6 1.500 -9.200 5 -9.500C11 -10 13 1 0 9Z';
function eye(kind, x, y, side, id) {
  const at = (s, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
  switch (kind) {
    case 'open': return at(fl(ell(0, 0, 15, 21), C.navy) + fl(circ(5, -8, 5.5), '#fff') + fl(circ(-5, 8, 2.5), '#fff'));
    case 'shiny': return at(fl(ell(0, 0, 19, 25), C.navy) + ln('M-15 9Q0 22 15 9', 4, '#7FC8F8') + fl(circ(6, -9, 8), '#fff') + fl(circ(-7, 5, 4), '#fff'));
    case 'heart': return at(`<path d="${HEART}" fill="url(#tr)" stroke="${C.navy}" stroke-width="2"/>`, 2.5);
    case 'star': return at(`<path d="M0 -24L6 -8L23 -7L10 4L14 20L0 11L-14 20L-10 4L-23 -7L-6 -8Z" fill="#fff" stroke="${C.navy}" stroke-width="6" ${ROUND}/>`);
    case 'naira': return at(fl(ell(0, 0, 21, 25), '#fff') + `<path d="${ell(0, 0, 21, 25)}" fill="none" stroke="${C.navy}" stroke-width="5"/>` + ln('M-8 11V-11L8 11V-11', 5, C.green) + ln('M-13 -3H13M-13 4H13', 3.5, C.green));
    case 'dead': return at(ln('M-11 -11L11 11M11 -11L-11 11', 8));
    case 'happy': return at(ln('M-15 6Q0 -18 15 6', 8));
    case 'closed': return at(ln('M-15 -2Q0 12 15 -2', 8));
    case 'half': return at(fl('M-16 -2A16 17 0 0 0 16 -2Z', C.navy) + fl(circ(5, 5, 3.5), '#fff') + ln('M-20 -3H20'));
    case 'squint': return at(ln(`M${12 * side} -12L${-12 * side} 0L${12 * side} 12`, 8));
    default: { // wide, up, side, down, roll: white eyes with a pupil
      const [px, py, pr] = { wide: [0, 0, 11], tiny: [0, 0, 6], up: [2 * side, -11, 11], side: [9, 2, 11], left: [-9, 2, 11], down: [0, 11, 11], roll: [3 * side, -15, 10] }[kind];
      return at(`<clipPath id="${id}"><path d="${ell(0, 0, 20, 25)}"/></clipPath>` + fl(ell(0, 0, 20, 25), '#fff') + `<g clip-path="url(#${id})">${fl(circ(px, py, pr), C.navy)}${fl(circ(px + 4, py - 4, pr / 3), '#fff')}` +
        `${kind === 'roll' ? fl('M-20 -25H20V-11H-20Z', 'url(#th)') : ''}</g><path d="${ell(0, 0, 20, 25)}" fill="none" stroke="${C.navy}" stroke-width="5"/>${kind === 'roll' ? ln('M-21 -11Q0 -15 21 -11', 6) : ''}`);
    }
  }
}
const MOUTH = {
  none: '',
  smile: ln('M-22 34Q0 56 22 34'), flat: ln('M-15 38H15'), smirk: ln('M-16 40Q4 48 20 30'), pout: ln('M-12 46Q0 34 12 46'), meh: ln('M-12 43L16 36'),
  wavy: ln('M-22 40q5.500 -8 11 0t11 0t11 0t11 0', 6), small_o: fl(ell(0, 40, 8, 9), C.navy),
  bigsmile: `<path d="M-24 30Q0 34 24 30Q22 60 0 60Q-22 60 -24 30Z" fill="${C.navy}" stroke="${C.navy}" stroke-width="4" ${ROUND}/>` + fl('M-12 54Q0 44 12 54Q6 59 0 59Q-6 59 -12 54Z', C.red),
  grin: `<path d="M-32 28Q0 34 32 28Q30 68 0 68Q-30 68 -32 28Z" fill="${C.navy}" stroke="${C.navy}" stroke-width="4" ${ROUND}/>` + fl('M-27 32Q0 37 27 32L25 41Q0 46 -25 41Z', '#fff') + fl('M-15 62Q0 50 15 62Q8 67 0 67Q-8 67 -15 62Z', C.red),
  O: fl(ell(0, 42, 14, 19), C.navy) + fl(ell(0, 52, 8, 5), C.red),
  wail: `<path d="M-27 60Q-28 28 0 28Q28 28 27 60Q0 48 -27 60Z" fill="${C.navy}" stroke="${C.navy}" stroke-width="4" ${ROUND}/>` + fl('M-13 51Q0 38 13 51Q0 47 -13 51Z', C.red),
  teeth: `<path d="${rr(-28, 28, 56, 24, 11)}" fill="#fff" stroke="${C.navy}" stroke-width="6"/>` + ln('M-26 40H26M-12 30V50M2 30V50M15 30V50', 3),
  tongue: ln('M-24 32Q0 46 24 32') + `<path d="M-2 40V54A10 10 0 0 0 18 54V37" fill="${C.red}" stroke="${C.navy}" stroke-width="5" ${ROUND}/>`,
  kiss: ln('M-4 30Q10 32 2 39Q12 43 -4 49', 6),
};
const BROW = {
  '': '', raise: ln('M-52 -56Q-38 -68 -24 -56M24 -56Q38 -68 52 -56'), worried: ln('M-54 -50L-26 -62M26 -62L54 -50'), angry: ln('M-54 -62L-24 -50M24 -50L54 -62'),
  one: ln('M-54 -60Q-38 -76 -22 -62M24 -50L52 -52'), flat: ln('M-52 -58H-26M26 -58H52'),
};
const BODY = 'M0 -104C68 -104 104 -56 104 8C104 72 62 104 0 104C-62 104 -104 72 -104 8C-104 -56 -68 -104 0 -104Z';
const HANDS = {
  mitt: [['M-28.600 -8.300a10 15 -35 1 0 17.200 24.600a10 15 -35 1 0 -17.200 -24.600Z', 'M-20 -8C-22 -30 -8 -38 4 -36C18 -34 24 -24 22 -4C22 18 12 28 0 28C-14 28 -20 16 -20 -8Z'], 'M-6 -36V-22M7 -36V-22'],
  fist: [[rr(-24, -20, 48, 42, 20)], 'M-8 -18V-6M6 -18V-6'],
  thumb: [[rr(-12, -50, 20, 40, 10), rr(-24, -20, 50, 42, 18)], 'M4 -6H24M4 8H24'],
  down: [[rr(-12, 12, 20, 40, 10), rr(-24, -20, 50, 42, 18)], 'M4 -6H24M4 8H24'],
  point: [[rr(0, -22, 50, 20, 10), rr(-24, -20, 44, 42, 18)], 'M-4 6H18'],
  up: [[rr(-10, -54, 20, 44, 10), rr(-24, -20, 48, 42, 18)], 'M-8 4H14'],
  peace: [['M-25 -50a9 9 0 0 1 17.500 -4L1 -14L-16 -10Z', 'M27 -50a9 9 0 0 0 -17.500 -4L1 -14L18 -10Z', rr(-24, -20, 48, 42, 18)], ''],
};

/** One sticker. Add parts back to front; text always goes last. */
export class Scene {
  constructor() { this.nodes = []; this.css = new Map(); this.ids = 0; this.body = []; }
  node(art, sil, motions = []) { this.nodes.push({ art, sil, motions: motions.filter(Boolean) }); return this; }
  /** Draw pieces at x, y. `m` is its motion, `p` the pivot (its own centre by default), `follow` makes it move with Teq. */
  put(pieces, x = 0, y = 0, { s = 1, r = 0, m, p, flip = 1, follow = false } = {}) {
    const tf = `transform="translate(${n(x)} ${n(y)}) rotate(${r}) scale(${n(s * flip)} ${n(s)})"`;
    return this.node(`<g ${tf}>${artOf(pieces)}</g>`, `<g ${tf}>${silOf(pieces, s)}</g>`, [...(follow ? this.body : []), m && { f: m, p: p || [x, y] }]);
  }
  hand(kind, x, y, { r = 0, s = 1, flip = false, m, p, pink = false, follow = true } = {}) {
    const [shapes, lines] = HANDS[kind];
    return this.put([...shapes.map((d) => pc(d, pink ? 'url(#qh)' : 'url(#th)')), ...(lines ? [top(lines, null, 4, C.navy, 'opacity=".55"')] : [])], x, y, { s, r, flip: flip ? -1 : 1, m, p, follow });
  }
  /** Teq. `on` adds pieces on the body (hats, glasses), `behind` adds pieces behind it. */
  teq(x = 256, y = 206, { s = 1.06, r = 0, eyes = 'open', mouth = 'smile', brow = '', cheeks = true, feet = true, dx = 0, on = [], behind = [], tears = false, sweat, antenna = true, pink = false, m = M.bob() } = {}) {
    const fill = pink ? 'url(#qb)' : 'url(#tb)', limb = pink ? 'url(#qh)' : 'url(#th)', tf = `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`;
    const outline = [...behind, ...(feet ? [pc(ell(-46, 100, 30, 15), limb), pc(ell(46, 100, 30, 15), limb)] : []),
      ...(antenna ? [pc('M0 -102C0 -120 6 -132 16 -140'), pc(circ(20, -146, 13), 'url(#tr)'), top(circ(16, -150, 4), '#fff', 0, '', 'opacity=".8"')] : []), pc(BODY, fill)];
    const [el, er] = Array.isArray(eyes) ? eyes : [eyes, eyes], id = () => `e${this.ids++}`;
    const blinks = (k) => ['open', 'shiny', 'wide', 'up', 'side', 'left', 'down', 'tiny'].includes(k);
    const look = (k, ex, side) => { const e = eye(k, ex + dx, -14, side, id()); return blinks(k) ? this.move(e, { f: M.blink(), p: [ex + dx, -14] }) : e; };
    const drop = (tx, ph) => this.move(`<path d="M${tx} 14C${tx + 11} 28 ${tx + 12} 40 ${tx} 42C${tx - 12} 40 ${tx - 11} 28 ${tx} 14Z" fill="${C.sky}" stroke="${C.navy}" stroke-width="4" ${ROUND}/>`, { f: M.fall(44, ph, 0), p: [tx, 30] });
    const face = () => `<ellipse cx="-46" cy="-62" rx="26" ry="14" transform="rotate(-32 -46 -62)" fill="#fff" opacity=".55"/><circle cx="-72" cy="-34" r="6" fill="#fff" opacity=".45"/>` +
      (cheeks ? `<ellipse cx="-64" cy="24" rx="16" ry="10" fill="#F2575F" opacity=".38"/><ellipse cx="64" cy="24" rx="16" ry="10" fill="#F2575F" opacity=".38"/>` : '') +
      BROW[brow] + look(el, -38, -1) + look(er, 38, 1) + `<g transform="translate(${dx} 0)">${MOUTH[mouth]}</g>` + (tears ? drop(-50, 0) + drop(50, .5) : '') +
      (sweat ? `<path d="M${sweat[0]} ${sweat[1]}c12 16 14 26 0 30c-14 -4 -12 -14 0 -30Z" fill="${C.sky}" stroke="${C.navy}" stroke-width="4" ${ROUND}/>` : '') + artOf(on);
    this.body = m ? [{ f: m, p: [x, y + 104 * s] }] : [];
    return this.node(() => `<g ${tf}>${artOf(outline)}${face()}</g>`, `<g ${tf}>${silOf([...outline, ...on], s)}</g>`, this.body);
  }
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
  /** t: null = still, 0..1 = one frame, 'css' = animated SVG. fit = [scale, dx, dy] keeps every frame inside the safe area. */
  svg(title, t = null, fit = [1, 0, 0], size = 512, box = '0 0 512 512') {
    this.t = t; this.css = new Map(); this.ids = 0;
    const wrap = (s, ms) => ms.reduceRight((a, m) => this.move(a, m), s);
    const sil = (c) => this.nodes.map((q) => wrap(typeof q.sil === 'function' ? q.sil(c) : q.sil, q.motions)).join('');
    const layers = `<g fill="${C.navy}" stroke="${C.navy}" ${ROUND} opacity=".2" transform="translate(0 8)">${sil(C.navy)}</g><g fill="#fff" stroke="#fff" ${ROUND}>${sil('#fff')}</g>` +
      this.nodes.map((q) => wrap(typeof q.art === 'function' ? q.art() : q.art, q.motions)).join('');
    const style = this.css.size ? `<style>${[...this.css].map(([k, c]) => `@keyframes ${c}{${k}}.${c}{animation:${c} ${SECONDS}s linear infinite}`).join('')}@media (prefers-reduced-motion:reduce){g{animation:none!important}}</style>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${size}" height="${size}"><title>TeqMoji: ${title.replace(/&/g, '&amp;')}</title><defs>${DEFS}</defs>${style}<g transform="translate(${fit[1]} ${fit[2]}) scale(${fit[0]})">${layers}</g></svg>`;
  }
}
export const SECONDS = 2;
