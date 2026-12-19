// Teq with hair: ten styles in natural dark hair. The head is round (no flame tip) and the hair takes the place of the red wave.
const f = (v) => +v.toFixed(1), R = 'stroke-linecap="round" stroke-linejoin="round"';
const HEAD = 'M0 -106C60 -106 106 -58 106 4C106 64 62 108 0 108C-62 108 -106 64 -106 4C-106 -58 -60 -106 0 -106Z';
const HI = '#5B3A2E', MID = '#2C1A1A', LOW = '#150C12', SHINE = '#9C6B52', STREAK = '#E8323F'; // natural dark hair, red touches
const defs = `<linearGradient id="hair" x1=".3" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${HI}"/><stop offset=".45" stop-color="${MID}"/><stop offset="1" stop-color="${LOW}"/></linearGradient>` +
  `<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="-84" x2="0" y2="-22"><stop offset="0" stop-color="${MID}"/><stop offset=".45" stop-color="${MID}" stop-opacity=".75"/><stop offset="1" stop-color="${MID}" stop-opacity="0"/></linearGradient>`;
const fill = (d, e = '') => `<path d="${d}" fill="url(#hair)" ${e}/>`;
const line = (d, c, w, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" ${R}/>`;
const soft = (d) => `<path d="${d}" fill="none" stroke="#7A3B0E" stroke-width="9" opacity=".35" filter="url(#b4)" transform="translate(0 6)"/>`;
// a bumpy round shape
const cloud = (cx, cy, rx, ry, k, turn = 0) => { let d = ''; for (let i = 0; i <= k; i++) { const a = turn + i / k * 2 * Math.PI, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a), q = Math.PI * (rx + ry) / k * .58; d += i ? `A${f(q)} ${f(q)} 0 0 1 ${f(x)} ${f(y)}` : `M${f(x)} ${f(y)}`; } return d + 'Z'; };
// little coil marks, spread evenly inside an ellipse
const coils = (cx, cy, rx, ry, k, s = 7) => { let a = '', b = ''; for (let i = 0; i < k; i++) { const r = Math.sqrt((i + .5) / k) * .88, t = i * 2.39996, x = f(cx + rx * r * Math.cos(t)), y = f(cy + ry * r * Math.sin(t)), d = `M${x - s} ${y}a${s} ${s} 0 0 1 ${2 * s} 0a${f(s * .6)} ${f(s * .6)} 0 0 1 ${f(-s * 1.1)} 0`; if (i % 2) a += d; else b += d; } return line(a, SHINE, 2.6, .55) + line(b, LOW, 3, .7); };
const gloss = (d, w = 9) => line(d, '#fff', w, .28).replace('/>', ' filter="url(#b2)"/>');
// a rope of hair (loc or braid) along a cubic
const along = ([x0, y0, x1, y1, x2, y2, x3, y3], t) => { const u = 1 - t, p = (a, b, c, d) => u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d; return [p(x0, x1, x2, x3), p(y0, y1, y2, y3)]; };
const rope = (q, w, kind, tip) => {
  const d = `M${q[0]} ${q[1]}C${q.slice(2).join(' ')}`, len = Math.hypot(q[6] - q[0], q[7] - q[1]) * 1.1, k = Math.max(3, Math.round(len / (w * .72))); let marks = '';
  for (let i = 1; i < k; i++) { const [x, y] = along(q, i / k), [a, b] = along(q, i / k - .02), l = Math.hypot(x - a, y - b) || 1, ux = (x - a) / l, uy = (y - b) / l, h = w * .42; const P = (s, r) => `${f(x - uy * s * h + ux * r)} ${f(y + ux * s * h + uy * r)}`; marks += kind === 'braid' ? `M${P(-1, -w * .28)}L${P(0, w * .12)}L${P(1, -w * .28)}` : `M${P(-1, -w * .2)}L${P(1, w * .2)}`; }
  const [ex, ey] = [q[6], q[7]];
  return { d, w, art: line(d, LOW, w + 3) + line(d, MID, w) + line(d, HI, w * .4, .8) + line(marks, LOW, 2.6, .9) + (tip === 'bead' ? [0, -13].map((o) => `<rect x="${ex - w * .55}" y="${f(ey - 8 + o)}" width="${f(w * 1.1)}" height="11" rx="5" fill="${o ? '#FFC445' : '#E8323F'}" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>`).join('') : tip === 'dip' ? [.7, .82].map((t, i) => { const [x, y] = along(q, t), [a, b] = along(q, t - .02), g = f(Math.atan2(y - b, x - a) * 180 / Math.PI); return `<rect x="-4" y="${f(-w * .62)}" width="8" height="${f(w * 1.24)}" rx="4" fill="${i ? '#FFC445' : STREAK}" transform="translate(${f(x)} ${f(y)}) rotate(${g})"/>`; }).join('') : '') };
};
const ropes = (l) => ({ art: l.map((r) => r.art).join(''), sil: (w) => l.map((r) => `<path d="${r.d}" fill="none" stroke-width="${f(w + r.w + 3)}"/>`).join('') });
const closed = (...ds) => (w) => ds.map((d) => `<path d="${d}" stroke-width="${w}"/>`).join('');
const hoop = (q) => `<circle cx="${q * 106}" cy="40" r="15" fill="none" stroke="#fff" stroke-width="11"/><circle cx="${q * 106}" cy="40" r="15" fill="none" stroke="#E8323F" stroke-width="6"/>`;
const hoops = hoop(-1) + hoop(1), hoopSil = (w) => [-1, 1].map((q) => `<circle cx="${q * 106}" cy="40" r="18" stroke-width="${w}"/>`).join('');

// anything drawn inside a hair shape
let clips = 0; const inside = (d, art) => { const id = `cut${clips++}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${art}</g>`; };
// a fine streak, thick in the middle
const streak = (x0, y0, cx, cy, x1, y1, w, c = STREAK) => `<path d="M${x0} ${y0}Q${cx - w} ${cy - w} ${x1} ${y1}Q${cx + w} ${cy + w} ${x0} ${y0}Z" fill="${c}"/>`;
// the cap of hair on the head: crisp line (shape-up), soft line, or centre part
const TOP = 'C-106 -84 -62 -119 0 -119C62 -119 106 -84 ';
const CRISP = `M-99 -36${TOP}99 -36L90 -38C89 -54 84 -66 74 -70Q0 -84 -74 -70C-84 -66 -89 -54 -90 -38Z`;
const ROUND = `M-106 -14C-112 -84 -62 -120 0 -120C62 -120 112 -84 106 -14C100 -40 84 -62 58 -72Q0 -90 -58 -72C-84 -62 -100 -40 -106 -14Z`;
const PART = `M-107 -4C-114 -84 -62 -120 0 -120C62 -120 114 -84 107 -4C100 -36 62 -62 0 -94C-62 -62 -100 -36 -107 -4Z`;
const sideFade = `<path d="M-106 -8C-108 -60 -84 -92 -60 -100L-72 -68C-88 -60 -90 -40 -92 -10ZM106 -8C108 -60 84 -92 60 -100L72 -68C88 -60 90 -40 92 -10Z" fill="url(#fade)"/>`;
const make = (o) => ({ head: HEAD, defs, back: '', front: '', sil: () => '', ...o });

const STYLES = {
  // ---- male
  fade: () => { const w = [0, 1, 2, 3].map((i) => `M-100 ${-54 - i * 13}Q-76 ${-92 - i * 9} -50 ${-84 - i * 9}T0 ${-87 - i * 9}T50 ${-84 - i * 9}T100 ${-54 - i * 13}`).join('');
    return make({ front: soft(CRISP) + sideFade + fill(CRISP) + inside(CRISP, line(w, SHINE, 3.4, .75) + line('M44 -124L60 -64', '#FFC445', 4.5)), sil: closed(CRISP) }); },
  afro: () => { const a = cloud(0, -78, 112, 78, 17, .2), h = cloud(0, -104, 88, 30, 13, .1);
    return make({ back: fill(a), front: soft(h) + fill(CRISP) + fill(h) + coils(0, -100, 92, 46, 26) + gloss('M-82 -110Q-64 -146 -24 -154', 12) + streak(50, -146, 92, -126, 94, -80, 7), sil: closed(a) }); },
  locs: () => { const B = [[-70, -84, -120, -70, -132, -20, -124, 34], [-84, -60, -112, -30, -118, 20, -106, 58], [70, -84, 120, -70, 132, -20, 124, 34], [84, -60, 112, -30, 118, 20, 106, 58]].map((q, i) => rope(q, 19, 'loc', i === 2 ? 'dip' : ''));
    const F = [[-20, -118, -70, -116, -96, -84, -98, -44], [-8, -120, -48, -112, -70, -90, -74, -58], [4, -122, -18, -108, -36, -92, -44, -64], [10, -122, 8, -106, -4, -92, -10, -68], [14, -122, 34, -110, 34, -90, 28, -66], [18, -120, 60, -112, 70, -92, 64, -60], [22, -118, 84, -114, 102, -82, 98, -42]].map((q, i) => rope(q, 20, 'loc', [2, 5].includes(i) ? 'dip' : ''));
    const b = ropes(B), t = ropes(F); return make({ back: b.art, front: fill('M-98 -50C-100 -92 -58 -124 0 -124C58 -124 100 -92 98 -50Q0 -100 -98 -50Z') + t.art, sil: (w) => b.sil(w) + t.sil(w) }); },
  hightop: () => { const pts = [[-84, -70], [-92, -92], [-94, -116], [-92, -138], [-80, -156], [-58, -164], [-34, -169], [-10, -171], [14, -171], [38, -169], [60, -164], [80, -156], [92, -138], [94, -116], [92, -92], [84, -70]];
    const h = pts.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = pts[i - 1], q = f(Math.hypot(x - a, y - b) * .56); return `A${q} ${q} 0 0 1 ${x} ${y}`; }).join('') + 'Q0 -86 -84 -70Z';
    return make({ front: soft(CRISP) + sideFade + fill(CRISP) + fill(h) + coils(0, -120, 88, 48, 34) + gloss('M-76 -118Q-78 -146 -54 -152', 11) + inside(CRISP, line('M104 -66L74 -80M104 -52L78 -66', '#FFC445', 4)) + streak(34, -164, 84, -152, 84, -108, 6), sil: closed(CRISP, h) }); },
  beard: () => { const h = cloud(-4, -108, 80, 30, 12, .1), b = 'M-105 8C-96 10 -92 20 -84 26C-62 34 -48 26 -32 28Q0 34 32 28C48 26 62 34 84 26C92 20 96 10 105 8C112 70 66 124 0 124C-66 124 -112 70 -105 8ZM-34 50C-34 80 -18 88 0 88C18 88 34 80 34 50C34 38 14 37 0 41C-14 37 -34 38 -34 50Z';
    return make({ front: soft(CRISP) + sideFade + fill(CRISP) + fill(h) + coils(-4, -108, 78, 26, 18) + streak(30, -134, 66, -126, 68, -96, 6) + `<path d="${b}" fill="url(#hair)" fill-rule="evenodd"/>` + line('M-70 60q8 10 4 22M70 60q-8 10 -4 22M-44 94q8 6 6 14M44 94q-8 6 -6 14M0 98v14', SHINE, 3, .5), sil: closed(h, CRISP, b) }); },
  // ---- female
  braids: () => { const B = [], F = []; for (const q of [-1, 1]) { B.push(...[[40, -110, 150, -100, 150, -10, 142, 92], [50, -100, 128, -80, 126, 0, 118, 106]].map((v) => rope(v.map((z, i) => (i % 2 ? z : z * q)), 17, 'braid', 'bead'))); F.push(...[[4, -114, 70, -108, 112, -60, 110, 28], [4, -108, 60, -98, 96, -60, 98, -8]].map((v) => rope(v.map((z, i) => (i % 2 ? z : z * q)), 16, 'braid'))); }
    const b = ropes(B), t = ropes(F); return make({ back: b.art, front: soft(PART) + fill(PART) + t.art + line('M0 -120V-96', '#FFC445', 4), sil: (w) => b.sil(w) + t.sil(w) + closed(PART)(w) }); },
  puffs: () => { const a = cloud(-92, -112, 50, 47, 12), b = cloud(92, -112, 50, 47, 12);
    const ball = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff"/><circle cx="${x}" cy="${y}" r="10.5" fill="#E8323F"/><circle cx="${x - 3}" cy="${y - 4}" r="3" fill="#fff" opacity=".8"/>`, tie = (q) => ball(q * 50, -90) + ball(q * 68, -74);
    return make({ back: '', front: soft(PART) + fill(PART) + line('M0 -120V-96', '#FFC445', 4) + line('M-16 -104Q-50 -98 -72 -78M-40 -80Q-62 -72 -80 -56M16 -104Q50 -98 72 -78M40 -80Q62 -72 80 -56', SHINE, 3, .5) + fill(a) + fill(b) + coils(-92, -112, 44, 42, 15) + coils(92, -112, 44, 42, 15) + gloss('M-126 -116Q-120 -144 -94 -148') + gloss('M58 -124Q66 -146 92 -148') + tie(-1) + tie(1), sil: (w) => closed(a, b, PART)(w) }); },
  bantu: () => { const K = [[-86, -86, 24], [-46, -122, 26], [4, -136, 28], [52, -120, 26], [90, -84, 24]], c = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;
    const knot = ([x, y, r], i) => fill(c(x, y, r)) + line(`M${x - r * .62} ${y + r * .3}Q${x} ${y + r * .9} ${x + r * .66} ${y + r * .2}M${x + r * .6} ${y - r * .1}Q${x + r * .1} ${y - r * .8} ${x - r * .5} ${y - r * .25}Q${x - r * .3} ${y + r * .4} ${x + r * .2} ${y + r * .1}`, SHINE, 3.2, .65) + (i === 3 ? line(`M${x - r * .7} ${y - r * .35}Q${x} ${y - r * 1.1} ${x + r * .7} ${y - r * .35}`, STREAK, 5) : '');
    return make({ front: soft(ROUND) + K.map(knot).join('') + fill(ROUND) + line('M-70 -66Q-60 -90 -66 -104M-24 -80Q-18 -98 -22 -116M26 -80Q22 -98 28 -116M72 -66Q64 -88 72 -102', '#FFC445', 3.5), over: hoops, sil: (w) => closed(ROUND, ...K.map((k) => c(...k)))(w) + hoopSil(w) }); },
  shuku: () => { const bun = cloud(0, -148, 46, 34, 11, .3), L = [-92, -70, -46, -23, 0, 23, 46, 70, 92].map((x) => rope([x * 1.04, -8 - (1 - (x / 100) ** 2) * 60, x * 1.02, -70 - (1 - (x / 100) ** 2) * 26, x * .62, -108, x * .22, -124], 15, 'braid')), t = ropes(L);
    return make({ front: soft(ROUND) + fill(ROUND) + inside(ROUND, t.art) + line('M-104 -20C-98 -42 -84 -62 -58 -72Q0 -90 58 -72C84 -62 98 -42 104 -20', LOW, 4, .8) + fill(bun) + coils(0, -148, 40, 28, 12) + gloss('M-32 -152Q-24 -172 0 -174') + line('M-34 -120Q0 -108 34 -120', '#fff', 13) + line('M-34 -120Q0 -108 34 -120', '#E8323F', 8), over: hoops, sil: (w) => closed(ROUND, bun)(w) + hoopSil(w) }); },
  waves: () => { const b = 'M0 -126C80 -128 130 -84 132 -22C134 6 120 20 128 44C136 66 150 74 140 92C128 112 96 108 84 92L-84 92C-96 108 -128 112 -140 92C-150 74 -136 66 -128 44C-120 20 -134 6 -132 -22C-130 -84 -80 -128 0 -126Z', s = 'M-34 -118C40 -136 112 -96 108 -8C98 -40 70 -62 30 -74C-6 -84 -28 -96 -36 -106C-44 -78 -92 -66 -108 -2C-118 -62 -84 -110 -34 -118Z';
    return make({ back: fill(b) + line('M-118 -40C-128 0 -104 20 -114 52C-120 70 -128 78 -122 92M118 -40C128 0 104 20 114 52C120 70 128 78 122 92', SHINE, 4, .55), front: soft(s) + fill(s) + line('M-26 -106C30 -108 78 -86 98 -42M-14 -112C44 -118 88 -92 102 -56M-44 -100C-70 -86 -90 -62 -100 -34', SHINE, 3, .55) + inside(s, streak(-20, -104, 50, -100, 100, -36, 6)), sil: closed(b, s) }); },
};
const MEN = ['fade', 'afro', 'locs', 'hightop', 'beard'];
/** One hairstyle: head shape, art behind and in front of the face, and its outline. Men have no long lashes. */
export const hairOf = (style) => { clips = 0; return { man: MEN.includes(style), ...STYLES[style]() }; };
