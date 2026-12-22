// The new Teq: a small flame of light with hands and feet. Same calls as kit.mjs (teq, hand, put, text), so a pose can be drawn in either style.
import { C, M, Scene, SECONDS, rr } from './kit.mjs';
import { layout, PEN } from './letters.mjs';
import { hairOf } from './hair.mjs';
const n = (v) => +v.toFixed(2), ROUND = 'stroke-linecap="round" stroke-linejoin="round"';
const el = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const pa = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const st = (d, c, w, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const lin = (id, stops, a = [0, 0, 0, 1]) => `<linearGradient id="${id}" x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}">${stops.map((c, i) => { const [k, o] = [].concat(c); return `<stop offset="${n(i / (stops.length - 1))}" stop-color="${k}"${o === undefined ? '' : ` stop-opacity="${o}"`}/>`; }).join('')}</linearGradient>`;
const rad = (id, stops, a = [.5, .5, .5]) => `<radialGradient id="${id}" cx="${a[0]}" cy="${a[1]}" r="${a[2]}">${stops.map(([o, c, p = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${p}"/>`).join('')}</radialGradient>`;
const BLUR = [2, 4, 8, 16].map((b) => `<filter id="b${b}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('');
const HEART = 'M0 26C-34 4 -30 -24 -13 -25C-5 -25 0 -19 0 -13C0 -19 5 -25 13 -25C30 -24 34 4 0 26Z';
const STAR = (r) => `M0 ${-r}Q${n(r * .16)} ${n(-r * .16)} ${r} 0Q${n(r * .16)} ${n(r * .16)} 0 ${r}Q${n(-r * .16)} ${n(r * .16)} ${-r} 0Q${n(-r * .16)} ${n(-r * .16)} 0 ${-r}Z`;
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const FLAME = {
  up: 'M-24 -164C-28 -142 -12 -130 8 -124C26 -118 48 -108 68 -88C102 -58 114 -16 104 26C94 80 52 108 0 108C-54 108 -98 78 -106 24C-112 -26 -86 -62 -64 -86C-50 -106 -44 -134 -24 -164Z',
  low: 'M-14 -108C22 -114 60 -100 80 -74C106 -44 114 -8 106 32C98 84 54 108 0 108C-54 108 -98 84 -106 32C-114 -16 -92 -62 -58 -88C-46 -98 -30 -106 -14 -108Z',
  sharp: 'M-70 -158C-62 -134 -50 -124 -36 -128C-30 -148 -20 -154 -8 -168C-6 -148 8 -132 26 -126C42 -118 60 -106 76 -86C106 -54 114 -16 104 28C94 80 52 108 0 108C-54 108 -98 78 -106 24C-112 -26 -98 -62 -78 -88C-72 -106 -74 -130 -70 -158Z',
};
// The red wave of the Teqpace logo: over the brow, down, then up into a curl. It never changes colour, only shape.
const WAVE = {
  up: 'M-102 -22C-98 -66 -72 -102 -38 -94C-8 -86 2 -68 34 -72C70 -77 82 -100 84 -122C86 -146 108 -156 126 -140', low: 'M-104 -12C-100 -58 -72 -94 -36 -88C-6 -82 14 -70 46 -74C86 -78 116 -62 120 -34C122 -18 134 -12 142 -20', sharp: 'M-102 -22C-96 -70 -70 -102 -38 -92C-12 -82 6 -68 34 -78C58 -88 60 -114 84 -116C104 -118 104 -138 128 -146',
  curl: 'M-102 -22C-98 -66 -72 -102 -38 -94C-8 -86 4 -68 36 -74C78 -82 112 -106 102 -136C94 -156 64 -150 70 -128',
};
/** A ribbon from a path: full in the middle, fine at the ends. */
function ribbon(path, w, head = .06) {
  const v = path.match(/-?[\d.]+/g).map(Number), pts = []; let [x, y] = v;
  for (let i = 2; i < v.length; i += 6) { const [a, b, c, d, e, f] = v.slice(i, i + 6); for (let t = i === 2 ? 0 : .05; t <= 1.001; t += .05) { const u = 1 - t; pts.push([u ** 3 * x + 3 * u * u * t * a + 3 * u * t * t * c + t ** 3 * e, u ** 3 * y + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * f]); } [x, y] = [e, f]; }
  const N = pts.length, L = [], R = [];
  pts.forEach(([px, py], i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(N - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, t = i / (N - 1), h = w * Math.sin(Math.PI * (head * .5 + t * (1 - head * .5))) ** .7 * Math.min(1, t / .14) + .8; L.push([px - dy / l * h, py + dx / l * h]); R.push([px + dy / l * h, py - dx / l * h]); });
  const j = (a) => a.map((p) => p.map((z) => z.toFixed(1)).join(' ')).join('L');
  return { d: `M${j(L)}L${j([...R].reverse())}Z`, edge: `M${j(R.slice(2, -4))}` };
}
/** Ids and class names carry a tag made from the sticker's title, so several stickers can sit in one page. */
const unique = (title, s) => { const u = '_' + [...title].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36); return s.replace(/id="(\w+)"/g, `id="$1${u}"`).replace(/url\(#(\w+)\)/g, `url(#$1${u})`).replace(/(["} .]|keyframes )a(\d+)(?=[{" ])/g, `$1a$2${u}`); };


/** Two colour sets. c: body from tip to belly. eye: iris and the light in it. hand: top, bottom. word: lettering. Eyes and hands never share the body's colour. */
export const PALETTES = {
  // Teq's own colours: always gold, with red hair, hands and feet
  teq: { c: ['#FF8F1F', '#FFAA2B', '#FFC445', '#FFE594'], core: '#FFF6CC', ink: '#011B33', eye: ['#123A9C', '#5CC4FF'], hand: ['#C9202E', '#F8544A'], word: ['#1E3A8A', '#011B33'], blush: '#FF5A3C' },
  // Teqpace logo colours only: navy #011B33, red #BC2229 and white
  teqpace: { c: ['#0B3F70', '#011B33', '#04294B', '#1F5F9E'], core: '#2C74B8', heart: '#3E8FD8', ink: '#FFFFFF', dark: '#011B33', eye: ['#0B4A86', '#6CC0FF'], hand: ['#BC2229', '#EE4A45'], word: ['#0B3F70', '#011B33'], maw: '#E8323F', tongue: '#FFC9C9', blush: '#E8323F',
    props: { '#FFBE3D': '#BC2229', '#8FD3FF': '#2E74B5', '#8B5CF6': '#2E74B5', '#2FA866': '#0B3F70' } },
};
const EY = -2, EX = 42, TEETH = (w) => pa(`M${-w} -2Q0 6 ${w} -2L${w - 2} 7Q0 15 ${-w + 2} 7Z`, '#fff'), TONG0 = '#FF7FA0', MAW0 = '#6B0B35'; let PUP = '#000', MAW = MAW0, TONG = TONG0, LASH = true; // pupil and mouth colours of the Teq being drawn

function eye(kind, s, ink, id, lid) {
  const ball = ({ k = 1, wet, star } = {}) => `<g transform="scale(${k})">${el(0, 0, 31, 40, '#fff')}${el(0, 0, 26, 35, 'url(#ey)')}<clipPath id="${id}">${el(0, 0, 26, 35, '#000')}</clipPath><g clip-path="url(#${id})">${el(0, 26, 20, 13, 'url(#eg)', 'filter="url(#b4)"')}${el(0, -3, 12, 17, PUP, 'opacity=".6"')}${wet ? el(0, 35, 27, 13, '#DFF6FF', 'opacity=".9"') : ''}</g>` +
    (star ? pa(STAR(20), '#fff', 'transform="translate(-4 -9)"') + pa(STAR(9), '#fff', 'transform="translate(11 15)"') : el(-8, -14, 10, 12.5, '#fff') + el(10, 11, 5, 6, '#fff', 'opacity=".9"') + (wet ? el(-10, 15, 4, 4.5, '#fff') : '')) + '</g>';
  const lash = st(s < 0 ? 'M-30 -20Q-36 -23 -40 -30M-21 -32Q-26 -36 -28 -42' : 'M30 -20Q36 -23 40 -30M21 -32Q26 -36 28 -42', ink, 5);
  const look = (x, y, r = 15) => el(0, 0, 30, 38, '#fff') + `<clipPath id="${id}">${el(0, 0, 30, 38, '#000')}</clipPath><g clip-path="url(#${id})">${el(0, -38, 34, 16, PUP, 'opacity=".12" filter="url(#b4)"')}${el(x, y, r, r * 1.15, 'url(#ey)')}${el(x, y, r * .5, r * .6, PUP)}${el(x - r * .35, y - r * .4, r * .32, r * .36, '#fff')}${kind === 'roll' ? pa('M-34 -42H34V-9Q0 -17 -34 -9Z', lid) : ''}</g>${kind === 'roll' ? st('M-31 -9Q0 -17 31 -9', ink, 7) : ''}`;
  const arc = (f) => pa(f > 0 ? 'M-30 12C-22 -26 22 -26 30 12C33 18 26 20 24 14C16 -8 -16 -8 -24 14C-26 20 -33 18 -30 12Z' : 'M-30 -6C-22 22 22 22 30 -6C33 -12 26 -14 24 -8C16 8 -16 8 -24 -8C-26 -14 -33 -12 -30 -6Z', ink);
  switch (kind) {
    case 'open': return ball({ k: 1.04 }) + (LASH ? lash : '');
    case 'shiny': return ball({ k: 1.14, wet: 1 });
    case 'star': return ball({ k: 1.1, star: 1 });
    case 'heart': return pa(HEART, '#fff', 'transform="scale(1.4)" stroke="#fff" stroke-width="9" stroke-linejoin="round"') + pa(HEART, 'url(#eh)', 'transform="scale(1.35)"') + el(-15, -16, 7, 9, '#fff', 'opacity=".9" transform="rotate(-25 -15 -16)"');
    case 'naira': return el(0, 0, 30, 38, '#fff') + st('M-11 16V-16L11 16V-16', '#12906A', 7) + st('M-18 -5H18M-18 6H18', '#12906A', 4.5);
    case 'dead': return st('M-15 -15L15 15M15 -15L-15 15', ink, 10);
    case 'happy': return arc(1);
    case 'closed': return arc(-1) + (LASH ? st(s < 0 ? 'M-28 2L-36 7' : 'M28 2L36 7', ink, 5) : '');
    case 'half': return `<clipPath id="h${id}"><path d="M-44 -2Q0 -10 44 -2V60H-44Z"/></clipPath><g clip-path="url(#h${id})">${ball({ k: 1.02 })}</g>` + pa('M-34 -2Q0 -15 34 -2Q38 3 32 5Q0 -5 -32 5Q-38 3 -34 -2Z', ink);
    case 'squint': return st(s < 0 ? 'M-19 -17L19 2L-19 19' : 'M19 -17L-19 2L19 19', ink, 10);
    default: return look(...({ wide: [0, 2, 14], tiny: [0, 2, 8], up: [2 * s, -15], side: [12, 2], left: [-12, 2], down: [0, 15], roll: [4 * s, -8] }[kind] || [0, 0]));
  }
}
const BLINKS = ['open', 'shiny', 'wide', 'up', 'side', 'left', 'down', 'tiny', 'star'];
const mouth = (k, ink) => `<g transform="translate(0 43)">${({
  none: '', smile: st('M-20 0Q0 20 20 0', ink, 7), flat: st('M-14 7H14', ink, 7), smirk: st('M-17 8Q6 13 21 -4', ink, 7), pout: st('M-14 13Q0 -1 14 13', ink, 7), meh: st('M-13 12L15 4', ink, 7), wavy: st('M-22 8q5.5 -9 11 0t11 0t11 0t11 0', ink, 6.5), small_o: el(0, 9, 8, 9.5, MAW),
  bigsmile: pa('M-24 -4Q0 4 24 -4Q24 29 0 29Q-24 29 -24 -4Z', MAW) + pa('M-14 21Q0 8 14 21Q9 29 0 29Q-9 29 -14 21Z', TONG), grin: pa('M-32 -7Q0 2 32 -7Q32 35 0 35Q-32 35 -32 -7Z', MAW) + TEETH(27) + pa('M-17 26Q0 13 17 26Q9 35 0 35Q-9 35 -17 26Z', TONG),
  O: el(0, 12, 15, 19, MAW) + el(0, 23, 9, 6, TONG), wail: pa('M-28 30Q-30 -4 0 -4Q30 -4 28 30Q0 18 -28 30Z', MAW) + pa('M-14 21Q0 8 14 21Q0 17 -14 21Z', TONG), teeth: `<path d="${rr(-30, -6, 60, 27, 12)}" fill="#fff" stroke="${ink}" stroke-width="6"/>` + st('M-27 7.5H27M-13 -3V18M0 -3V18M13 -3V18', ink, 2.5),
  tongue: st('M-22 -2Q0 14 22 -2', ink, 7) + pa('M-1 8V22A10 10 0 0 0 19 22V4Z', TONG), kiss: st('M-4 -4Q10 -2 2 6Q12 10 -4 16', ink, 6.5),
}[k] ?? '')}</g>`;
const BROW = { '': '', raise: ['M-58 -50Q-42 -62 -26 -52', 'M26 -52Q42 -62 58 -50'], worried: ['M-62 -44Q-44 -50 -28 -58', 'M62 -44Q44 -50 28 -58'], angry: ['M-66 -50Q-42 -44 -20 -30', 'M66 -50Q42 -44 20 -30'], one: ['M-62 -48Q-44 -64 -24 -54', 'M22 -40Q42 -46 62 -40'], flat: ['M-60 -48H-26', 'M26 -48H60'] };

// ---- hands: [shapes back to front, finger lines] ----
const H = {
  mitt: [['M-29 -9a11 16 -35 1 0 18 26a11 16 -35 1 0 -18 -26Z', 'M-21 -7C-23 -20 -22 -31 -15 -33C-10 -34 -8 -31 -7 -28C-8 -36 -5 -42 1 -42C7 -42 9 -37 9 -30C10 -36 14 -38 18 -36C25 -33 24 -18 23 -4C22 19 12 29 0 29C-14 29 -21 17 -21 -7Z'], 'M-7 -28V-15M9 -30V-15'],
  fist: [[rr(-25, -21, 50, 44, 20)], 'M-9 -18V-5M5 -18V-5M-22 9Q-8 13 4 7'], down: [['M-27 -4C-27 8 -20 14 -16 22C-12 30 -13 38 -12 46C-11 58 8 60 11 46C13 36 9 28 6 20L8 0L-20 -12Z', rr(-27, -25, 56, 43, 17)], 'M6 7H28M6 -3H28M6 -13H25'], // the curved thumb of `like`, upside down
  like: [['M-27 4C-27 -8 -20 -14 -16 -22C-12 -30 -13 -38 -12 -46C-11 -58 8 -60 11 -46C13 -36 9 -28 6 -20L8 0L-20 12Z', rr(-27, -18, 56, 43, 17)], 'M6 -7H28M6 3H28M6 13H25'],
  point: [[rr(0, -22, 54, 21, 10.5), rr(-25, -21, 46, 45, 18)], 'M2 6H20M2 14H17'], up: [[rr(-25, -60, 20, 54, 10), rr(-25, -21, 50, 45, 18)], 'M-3 -18V-5M10 -18V-5M-21 6Q-6 12 7 4'],
  peace: [['M-26 -54a10 10 0 0 1 19 -4L2 -14L-17 -10Z', 'M28 -54a10 10 0 0 0 -19 -4L0 -14L19 -10Z', rr(-25, -21, 50, 44, 18)], 'M-20 5Q-6 -3 8 5'],
};
const GROW = 1.3;
const tint = (f, t) => /^#[0-9a-f]{6}$/i.test(f) ? mix(f, t < 0 ? '#1A0B4A' : '#FFFFFF', Math.abs(t)) : /^#[0-9a-f]{3}$/i.test(f) ? tint('#' + [...f.slice(1)].map((q) => q + q).join(''), t) : f;

export class Glow extends Scene {
  constructor(palette = 'teq', look = {}) { super(); this.mood = PALETTES[palette]; this.look = look; this.at = [256, 206]; this.defs = ''; this.g = 0; }
  /** Props: same shapes, no ink line. Each fill gets light from above and a soft rim. */
  piece(ps, sc = 1) {
    const deep = mix(this.mood.word[1], '#1A0B4A', .15);
    const swap = this.mood.props || {}; ps = ps.map((q) => ({ ...q, fill: swap[q.fill] || q.fill, ink: swap[q.ink] || q.ink }));
    return ps.map((q) => { const navy = (c) => c === '#011B33';
      if (!q.fill) return `<path d="${q.d}" fill="none" stroke="${navy(q.ink) ? deep : q.ink}" stroke-width="${q.w}" ${ROUND} ${q.extra}/>`;
      const f = navy(q.fill) ? '#12345C' : q.fill === 'url(#tr)' ? '#D42A36' : q.fill; if (f.startsWith('url')) return `<path d="${q.d}" fill="${f}" ${q.extra}/>`;
      const k = this.g++, light = /^#(fff|ffffff|fff3dc|e6ecf3|dce9f8)$/i.test(f), edge = light && q.w ? ' stroke="#4C74B4" stroke-width="3.5" stroke-linejoin="round"' : ''; this.defs += lin(`pg${k}`, [tint(f, .14), f, light ? '#A9C4F2' : tint(f, -.1)], [.25, 0, .7, 1]) + `<clipPath id="pc${k}"><path d="${q.d}"/></clipPath>`;
      return `<path d="${q.d}" fill="url(#pg${k})"${edge} ${q.extra}/>` + (q.w ? `<g clip-path="url(#pc${k})"><path d="${q.d}" fill="none" stroke="#fff" stroke-width="3" opacity=".45" filter="url(#b2)"/></g>` : ''); }).join('');
  }
  border(ps, sc) { return ps.filter((q) => !q.nosil).map((q) => `<path d="${q.d}"${q.fill ? '' : ' fill="none"'} stroke-width="${n(20 / sc + (q.fill ? 0 : q.w))}"/>`).join(''); }
  put(ps, x = 0, y = 0, { s = 1, r = 0, m, p, flip = 1, follow = false, held = follow } = {}) {
    // Held things move and grow with the hands; everything else only steps back a little to make room.
    if (held) { const [cx, cy] = Array.isArray(held) ? held : this.at, go = ([a, b]) => [cx + (a - cx) * (GROW + .04), cy + (b - cy) * GROW]; [x, y] = go([x, y]); s *= 1.3; if (p) p = go(p); }
    else { x = 256 + (x - 256) * 1.16; y = 206 + (y - 206) * 1.12; s *= x === 256 && Math.abs(y - 206) < 25 ? 1.3 : 1.14; if (p) p = [256 + (p[0] - 256) * 1.16, 206 + (p[1] - 206) * 1.12]; }
    const tf = `transform="translate(${n(x)} ${n(y)}) rotate(${r}) scale(${n(s * flip)} ${n(s)})"`;
    return this.node(`<g ${tf}>${this.piece(ps, s)}</g>`, `<g ${tf}>${this.border(ps, s)}</g>`, [...(follow ? this.body : []), m && { f: m, p: p || [x, y] }]);
  }
  hand(kind, x, y, { r = 0, s = 1, flip = false, m, p, pink, follow = true } = {}) {
    const [cx, cy] = this.at, near = Math.abs(x - cx) < 60, X = cx + (x - cx) * (GROW + .04), Y = cy + (y - cy) * GROW + (near ? 14 : 0), z = s * (near ? 1.24 : 1.36), [shapes, lines] = H[kind], { hand: h, ink } = this.mood, over = Math.hypot(X - cx, Y - cy) < 160;
    const tf = `transform="translate(${n(X)} ${n(Y)}) rotate(${r}) scale(${n(z * (flip ? -1 : 1))} ${n(z)})"`, all = (a) => shapes.map((d) => `<path d="${d}" ${a}/>`).join(''), id = `hc${this.g++}`, last = shapes[shapes.length - 1];
    const art = `<g ${tf}>${over ? `<g filter="url(#b4)" opacity=".35" transform="translate(0 5)">${all(`fill="${this.mood.dark || ink}" stroke="${this.mood.dark || ink}" stroke-width="6"`)}</g>` : ''}${all('fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"')}` +
      `${all('fill="url(#hand)"')}<clipPath id="${id}">${all('')}</clipPath><g clip-path="url(#${id})">${shapes.length > 1 ? `<path d="${last}" fill="none" stroke="${mix(h[0], this.mood.dark || ink, .35)}" stroke-width="7" opacity=".45" filter="url(#b2)"/><path d="${last}" fill="url(#hand)"/>` : ''}${all('fill="none" stroke="#fff" stroke-width="6" opacity=".5" filter="url(#b2)"')}</g>` +
      `${lines ? st(lines, mix(h[0], this.mood.dark || ink, .45), 3.5, 'opacity=".6"') : ''}${el(-12, -8, 4, 8, '#fff', 'opacity=".6" transform="rotate(12 -12 -8)"')}</g>`;
    const move = p ? [cx + (p[0] - cx) * GROW, cy + (p[1] - cy) * GROW] : [X, Y];
    return this.node(art, `<g ${tf}>${shapes.map((d) => `<path d="${d}" stroke-width="${n(22 / z)}"/>`).join('')}</g>`, [...(follow ? this.body : []), m && { f: m, p: move }]);
  }
  teq(x = 256, y = 206, { s = 1.06, r = 0, eyes = 'open', mouth: mk = 'smile', brow = '', cheeks = true, feet = true, dx = 0, on = [], behind = [], tears = false, sweat, antenna = true, pink = false, m = M.bob() } = {}) {
    // Under a hat or an umbrella the flame settles. `pink` is Teq's friend: the navy Teq.
    const { flame = 'up', wave = 'up' } = antenna ? pink ? { wave: 'curl' } : this.look : { flame: 'low', wave: behind.length ? 'curl' : 'low' }, mood = pink ? PALETTES.teqpace : this.mood;
    const own = (v) => pink ? v.replace(/(url\(#|id=")(fill|hand|core|wave|tear|ey|eg|eh|body)(\)|")/g, '$1$2q$3') : v;
    PUP = mood.dark || mood.ink; this.at = [x, y]; this.foot = y + 133 * s * GROW * .98; const z = s * GROW * .98, { c, core, ink, hand: h, eye: ec } = mood, hair = !pink && this.look.hair ? hairOf(this.look.hair) : null, d = hair ? hair.head : FLAME[flame], wv = ribbon(WAVE[wave], 14), tf = `transform="translate(${x} ${y}) rotate(${r}) scale(${n(z)})"`;
    LASH = !hair?.man; if (hair) this.defs += hair.defs;
    this.defs += own(lin('fill', c, [.35, 0, .6, 1]) + lin('hand', h, [.3, 0, .6, 1]) + rad('core', [[0, mood.heart || '#fff', .95], [.35, core, .8], [1, core, 0]]) + lin('wave', mood.wave || ['#FF8A7A', '#E8323F', '#BC2229', '#FF5A5F'], [0, 0, 1, 0]) + lin('tear', ['#8FD8FF', '#2F9BFF', '#0F5BEA']) + lin('ey', [PUP, ec[0], ec[1]]) + lin('eg', [ec[1], ec[1]]) + rad('eh', [[0, '#FF6F8F'], [.5, '#EE1248'], [1, '#A0002F']], [.4, .3, .8]) + `<clipPath id="body"><path d="${d}"/></clipPath>`);
    // short legs and round feet; each foot is its own piece so it can tap
    const leg = (q) => `M${q * 44 - 17} 84H${q * 44 + 17}V112H${q * 44 - 17}Z`, foot = (q) => `M${q * 48 - 34} 122C${q * 48 - 34} 102 ${q * 48 - 18} 98 ${q * 48} 98C${q * 48 + 18} 98 ${q * 48 + 34} 102 ${q * 48 + 34} 122C${q * 48 + 34} 130 ${q * 48 + 26} 133 ${q * 48} 133C${q * 48 - 26} 133 ${q * 48 - 34} 130 ${q * 48 - 34} 122Z`;
    const legs = feet ? [-1, 1].map((q) => pa(leg(q), mix(h[0], mood.dark || ink, .18)) + pa(foot(q), 'url(#hand)') + el(q * 48 - 8, 108, 14, 5, '#fff', 'opacity=".5"') + st(`M${q * 48 - 9} 132V124M${q * 48 + 9} 132V124`, mix(h[0], mood.dark || ink, .45), 3.5, 'opacity=".55"')).join('') : '';
    const flick = (v) => this.move(v, { f: (t) => ({ r: 4 * Math.sin(4 * Math.PI * t) }), p: [30, -72] });
    const [a, b] = Array.isArray(eyes) ? eyes : [eyes, eyes], look = (k, q) => { const e = `<g transform="translate(${q * EX + dx} ${EY})">${eye(k, q, ink, `e${this.ids++}`, c[1])}</g>`; return BLINKS.includes(k) ? this.move(e, { f: M.blink(), p: [q * EX + dx, EY] }) : e; };
    const DROP = 'M0 -26C13 -2 17 11 11 21C6 29 -6 29 -11 21C-17 11 -13 -2 0 -26Z', drop = (tx, ty, k, ph) => `<g transform="translate(${tx} ${ty}) scale(${k})">${pa(DROP, '#fff', 'stroke="#fff" stroke-width="8" stroke-linejoin="round"') + pa(DROP, 'url(#tear)') + el(-3, 10, 3, 5, '#fff', 'opacity=".9"')}</g>`;
    const fall = (tx, ph) => this.move(drop(tx, 48, .9), { f: M.fall(44, ph, 0), p: [tx, 48] });
    const face = () => pa(d, 'url(#fill)') + `<g clip-path="url(#body)">${el(0, 70, 92, 66, 'url(#core)')}${el(-70, -20, 34, 80, c[0], 'filter="url(#b16)" opacity=".35"')}${el(84, 10, 30, 90, c[2], 'filter="url(#b16)" opacity=".5"')}${st(d, core, 13, 'filter="url(#b8)" opacity=".6"')}${el(-26, -134, 34, 40, c[0], 'filter="url(#b8)" opacity=".75"')}${st(d, '#fff', 5, 'filter="url(#b2)" opacity=".55"')}</g>` +
      pa('M-92 -14C-90 -32 -86 -44 -78 -50C-74 -52 -72 -48 -74 -44C-80 -34 -82 -24 -82 -12C-82 -4 -92 -4 -92 -14Z', '#fff', 'opacity=".7"') + el(-86, 10, 4.5, 6.5, '#fff', 'opacity=".6"') + (cheeks ? el(-74, 38, 20, 11, mood.blush || '#FF3D7F', 'filter="url(#b4)" opacity=".6"') + el(74, 38, 20, 11, mood.blush || '#FF3D7F', 'filter="url(#b4)" opacity=".6"') : '') +
      (hair ? hair.front : flick(pa(wv.d, '#7A0F2E', 'transform="translate(0 6)" filter="url(#b4)" opacity=".4"') + pa(wv.d, 'url(#wave)') + st(wv.edge, '#FFD9D2', 3, 'opacity=".9"'))) + look(a, -1) + look(b, 1) + (BROW[brow] ? BROW[brow].map((q) => st(q, ink, brow === 'angry' ? 10 : 7)).join('') : '') + `<g transform="translate(${dx} 0)">${mouth(mk, ink)}</g>` + (tears ? fall(-58, 0) + fall(58, .5) : '') + (sweat ? drop(sweat[0] * 1.12, sweat[1] + 44, .8) : '') + this.worn(on);
    this.body = m ? [{ f: m, p: [x, y + 130 * z] }] : [];
    const w = n(20 / z), sil = () => `<g ${tf}>${behind.length ? this.border(behind, z) : ''}<path d="${d}" stroke-width="${w}"/>${hair ? hair.sil(w) : flick(`<path d="${wv.d}" stroke-width="${w}"/>`)}${feet ? [-1, 1].map((q) => `<path d="${foot(q)}" stroke-width="${w}"/>`).join('') : ''}${on.length ? this.border(on, z) : ''}</g>`;
    const back = this.piece(behind, z), maw = mood.maw || MAW0;
    return this.node(() => (MAW = maw, TONG = mood.tongue || TONG0, PUP = mood.dark || ink, '') + own(`<g ${tf}>${hair ? hair.back : ''}${back}${legs}${face()}${hair?.over || ''}</g>`), sil, this.body);
  }
  /** Sunglasses get their own glass; anything else worn is drawn as a prop. */
  worn(on) {
    if (!on.length) return ''; if (!this.look.shades) return this.piece(on);
    const g = 'M-38 -20Q0 -27 38 -20Q43 26 2 29Q-43 26 -38 -20Z'; this.defs += lin('sh', ['#011B33', '#0B3A78', '#2F8BFF'], [0, 0, 1, 1]);
    return st('M-96 -16L-80 -18M96 -16L80 -18M-12 -16Q0 -24 12 -16', '#011B33', 9) + [-1, 1].map((q) => `<g transform="translate(${q * 46} -4)">${st(g, '#fff', 9)}${pa(g, 'url(#sh)')}${pa('M-24 -16L-7 -18L-20 16L-31 6Z', '#fff', 'opacity=".5"')}${pa('M4 -18L11 -18L-4 22L-11 21Z', '#fff', 'opacity=".25"')}</g>`).join('');
  }
  /** Bold flat lettering: navy, or red with a navy edge. It sits just under the feet. */
  text(phrase, o = {}) {
    const { width } = layout(phrase), color = [C.red, C.orange].includes(o.color) ? C.red : C.navy, k = Math.min(Math.min(o.size || 92, 92) / 100, ((o.max || 440) - PEN) / width);
    return super.text(phrase, { ...o, color: this.look.color || color, size: Math.min(o.size || 92, 92), y: this.foot + 17 + 86 * k });
  }
  svg(title, t = null, fit = [1, 0, 0], size = 512, box = '0 0 512 512') {
    this.t = t; this.css = new Map(); this.ids = 0; const keep = this.defs;
    const wrap = (s, ms) => ms.reduceRight((a, m) => this.move(a, m), s), sil = (c) => this.nodes.map((q) => wrap(typeof q.sil === 'function' ? q.sil(c) : q.sil, q.motions)).join('');
    const shade = this.shadow === false ? '' : `<g fill="#1A1150" stroke="#1A1150" ${ROUND} opacity=".22" filter="url(#b4)" transform="translate(0 7)">${sil('#1A1150')}</g>`;
    const layers = `${shade}<g fill="#fff" stroke="#fff" ${ROUND}>${sil('#fff')}</g>` + this.nodes.map((q) => wrap(typeof q.art === 'function' ? q.art() : q.art, q.motions)).join('');
    const css = this.css.size ? `<style>${[...this.css].map(([k, c]) => `@keyframes a${c.slice(1)} {${k}}.a${c.slice(1)} {animation:a${c.slice(1)} ${SECONDS}s linear infinite}`).join('')}@media (prefers-reduced-motion:reduce){g{animation:none!important}}</style>` : '';
    const out = unique(title, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${size}" height="${size}"><title>TeqMoji: ${title.replace(/&/g, '&amp;')}</title><defs>${BLUR}${this.defs}</defs>${css}<g transform="translate(${fit[1]} ${fit[2]}) scale(${fit[0]})">${layers.replace(/class="m(\d+)"/g, 'class="a$1"')}</g></svg>`); this.defs = keep; return out;
  }
}
