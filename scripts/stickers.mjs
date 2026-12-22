// Draws every TeqMoji pack and makes the chat app files. Needs rsvg-convert, magick, img2webp, cwebp and ffmpeg.
//   node scripts/stickers.mjs           SVGs (still and animated), tray icons, pack.json      -> stickers/<pack>
//   node scripts/stickers.mjs naija     just the packs you name
//   node scripts/stickers.mjs --chat    also WhatsApp and Telegram files, one zip per pack    -> dist/stickers (not in git)
import { mkdirSync, writeFileSync, rmSync, statSync, readdirSync, mkdtempSync, existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir, cpus } from 'node:os';
import { PACKS } from '../stickers/draw/packs.mjs';
import { SECONDS } from '../stickers/draw/kit.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), run = promisify(execFile);
const tmp = mkdtempSync(join(tmpdir(), 'teqmoji-')), chat = process.argv.includes('--chat');
const FPS = 15, N = FPS * SECONDS, SAFE = [14, 498];
const LIMIT = { still: 100e3, anim: 500e3, tray: 50e3, webm: 256e3 };
const REDRAWN = { naija: 3, teqpace: 2, 'every-day': 2, hustle: 3 }; // raise a pack's number when its drawings change, or WhatsApp keeps the old ones
const RULES = 'https://github.com/teqpace-services/teqons/blob/main/stickers/LICENCE.md';
const LICENCE = `TeqMoji stickers by Teqpace. Copyright (c) 2026 Teqpace Services Ltd.\nFree to chat with and to share unchanged. Please ask us before you sell them, change them or use the characters as a brand.\nFull licence: ${RULES}\n`;

async function pool(items, fn) { const q = [...items]; await Promise.all(cpus().map(async () => { while (q.length) await fn(q.shift()); })); }
const png = async (svg, out, w = 512) => { writeFileSync(`${out}.svg`, svg); await run('rsvg-convert', ['--unlimited', '-w', String(w), '-o', out, `${out}.svg`]); };

/** Every frame on one picture, measured: the scale and shift that keep the whole movement inside the safe area. */
async function fit(scene, key) {
  let all = '';
  for (const t of [null, ...Array(12).keys()]) {
    const i = t === null ? 'r' : t;
    all += scene.svg('', t === null ? null : t / 12, [1, 0, 0], 512, '0 0 512 512').replace('<svg ', '<svg overflow="visible" ').replace(/id="(\w+)"/g, `id="$1_${i}"`).replace(/url\(#(\w+)\)/g, `url(#$1_${i})`);
  }
  const f = join(tmp, `${key}-fit.png`);
  await png(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-192 -192 896 896">${all}</svg>`, f, 896);
  const { stdout } = await run('magick', [f, '-alpha', 'extract', '-threshold', '4%', '-format', '%@', 'info:']);
  const [, w, h, x, y] = stdout.match(/(\d+)x(\d+)\+(\d+)\+(\d+)/).map(Number), x0 = x - 192, y0 = y - 192, room = SAFE[1] - SAFE[0];
  if (scene.look) { const z = Math.min(1.15, room / w, room / h); return [z, 256 - z * (x0 + w / 2), 256 - z * (y0 + h / 2)].map((v) => +v.toFixed(3)); } // the new Teq fills the sticker
  const k = Math.min(1, room / w, room / h), place = (a, len) => Math.min(Math.max(a * k + 256 - 256 * k, SAFE[0]), SAFE[1] - len * k) - a * k;
  return [k, place(x0, w), place(y0, h)].map((v) => +v.toFixed(3));
}
/** WhatsApp stops on the first frame, so start where everything is visible and the eyes are open. */
const start = (scene) => {
  const ms = scene.nodes.flatMap((n) => n.motions), cost = (t) => ms.reduce((a, { f }) => { const q = f(t); return a + (1 - (q.o ?? 1)) * 4 + Math.abs(q.y ?? 0) / 200; }, t > .7 && t < 1 ? 1 : 0);
  return [...Array(N).keys()].map((i) => i / N).reduce((a, t) => (cost(t) < cost(a) - 1e-9 ? t : a), 0);
};
const under = async (file, limit, qs, make) => { for (const q of qs) { await make(q); if (statSync(file).size <= limit) return q; } throw new Error(`${file} is over ${limit / 1000} KB`); };

const only = process.argv.slice(2).filter((a) => !a.startsWith('--')); // pack names, or none for all
for (const p of PACKS.filter((q) => !only.length || only.includes(q.id))) {
  const dir = join(root, 'stickers', p.id); rmSync(dir, { recursive: true, force: true }); mkdirSync(join(dir, 'animated'), { recursive: true });
  const fits = {};
  await pool(p.stickers, async (s) => {
    const scene = s.scene(), f = fits[s.id] = await fit(scene, `${p.id}-${s.id}`);
    writeFileSync(join(dir, `${s.id}.svg`), scene.svg(s.phrase, null, f) + '\n');
    writeFileSync(join(dir, 'animated', `${s.id}.svg`), scene.svg(s.phrase, 'css', f) + '\n');
  });
  const trayFit = await fit(p.tray, `${p.id}-tray`);
  writeFileSync(join(dir, 'tray.svg'), p.tray.svg(p.name, null, trayFit) + '\n');
  writeFileSync(join(dir, 'pack.json'), JSON.stringify({ id: p.id, name: p.name, about: p.about, publisher: 'Teqpace', licence: RULES, tray: 'tray.svg', stickers: p.stickers.map((s) => ({ id: s.id, phrase: s.phrase, emoji: s.emoji, fit: fits[s.id] })) }, null, 1) + '\n');
  console.log(p.id, p.stickers.length, 'stickers');
  if (!chat) continue;

  const out = join(root, 'dist/stickers', p.id); rmSync(out, { recursive: true, force: true });
  for (const d of ['whatsapp-still', 'whatsapp-animated', 'telegram-animated', 'png']) mkdirSync(join(out, d), { recursive: true });
  mkdirSync(join(root, 'dist/stickers/preview'), { recursive: true });
  const size = { still: 0, anim: 0, webm: 0, slow: 0, low: 72 }, name = (s) => `${String(p.stickers.indexOf(s) + 1).padStart(2, '0')}-${s.id}`;
  await pool(p.stickers, async (s) => {
    const scene = s.scene(), f = fits[s.id], d = join(tmp, `${p.id}-${s.id}`), t0 = start(scene), nm = name(s); mkdirSync(d);
    const pic = join(out, 'png', `${nm}.png`); await png(scene.svg(s.phrase, null, f), join(d, 'still.png'));
    await run('magick', [join(d, 'still.png'), '-strip', pic]);
    const still = join(out, 'whatsapp-still', `${nm}.webp`);
    await under(still, LIMIT.still, [88, 78, 65], (q) => run('cwebp', ['-quiet', '-q', String(q), '-alpha_q', '90', '-m', '6', pic, '-o', still]));
    scene.shadow = false; // a soft shadow takes 40% of a moving file, and the white edge is enough in a chat
    for (let i = 0; i < N; i++) await png(scene.svg(s.phrase, (t0 + i / N) % 1, f), join(d, `f${String(i).padStart(2, '0')}.png`));
    const anim = join(out, 'whatsapp-animated', `${nm}.webp`), seq = (skip) => [...Array(N).keys()].filter((i) => !skip || i % 3 !== 2).flatMap((i) => ['-d', skip ? '100' : String(i % 3 ? 67 : 66), join(d, `f${String(i).padStart(2, '0')}.png`)]);
    // Busy stickers get 10 frames a second in place of 15.
    const [q15, slow] = await under(anim, LIMIT.anim, [[72], [60], [50], [72, 1], [60, 1], [45, 1], [20, 1]], ([q, skip]) => run('img2webp', ['-loop', '0', '-lossy', '-q', String(q), '-m', '4', ...seq(skip), '-o', anim]));
    if (slow) { size.slow++; size.low = Math.min(size.low, q15); }
    const webm = join(out, 'telegram-animated', `${nm}.webm`);
    await under(webm, LIMIT.webm, [30, 38, 46, 54], (q) => run('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(d, 'f%02d.png'), '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', String(q), '-b:v', '0', '-an', webm]));
    size.still = Math.max(size.still, statSync(still).size); size.anim = Math.max(size.anim, statSync(anim).size); size.webm = Math.max(size.webm, statSync(webm).size);
    // the glow is slow to draw live, so the site shows these light moving pictures
    await run('magick', ['mogrify', '-resize', '280x280', join(d, 'f*.png')]);
    await run('img2webp', ['-loop', '0', '-lossy', '-q', '40', '-m', '4', ...seq(1), '-o', join(root, 'dist/stickers/preview', `${s.id}.webp`)]);
    rmSync(d, { recursive: true });
  });
  const tray = join(out, 'whatsapp-still', 'tray.png'); await png(p.tray.svg(p.name, null, trayFit), join(tmp, 'tray.png'), 96); await run('magick', [join(tmp, 'tray.png'), '-strip', tray]);
  if (statSync(tray).size > LIMIT.tray) throw new Error('tray icon too big');
  await run('cp', [tray, join(out, 'whatsapp-animated', 'tray.png')]);
  // The file WhatsApp's own sample sticker apps read (github.com/WhatsApp/stickers).
  for (const animated of [false, true]) writeFileSync(join(out, animated ? 'whatsapp-animated' : 'whatsapp-still', 'contents.json'), JSON.stringify({ android_play_store_link: '', ios_app_store_link: '', sticker_packs: [{
    identifier: `teqmoji-${p.id}${animated ? '-animated' : ''}`, name: `TeqMoji ${p.name}`, publisher: 'Teqpace', tray_image_file: 'tray.png', image_data_version: String(REDRAWN[p.id] ?? 1), publisher_website: 'https://teqpace.com', privacy_policy_website: '',
    license_agreement_website: RULES, ...(animated ? { animated_sticker_pack: true } : {}), stickers: p.stickers.map((s) => ({ image_file: `${name(s)}.webp`, emojis: s.emoji.slice(0, 3), accessibility_text: `Teq, a small ${p.palette === 'teqpace' ? 'navy' : 'gold'} character${p.hair ? '' : ' with a red wave of hair'}, with text that reads “${s.phrase}”.` })) }] }, null, 2) + '\n');
  for (const d of readdirSync(out)) writeFileSync(join(out, d, 'LICENCE.txt'), LICENCE);
  for (const [z, d] of [['whatsapp-animated', 'whatsapp-animated'], ['whatsapp-still', 'whatsapp-still'], ['telegram-animated', 'telegram-animated'], ['png', 'png']]) {
    const zip = join(root, 'dist/stickers', `teqmoji-${p.id}-${z}.zip`); if (existsSync(zip)) rmSync(zip); await run('zip', ['-q', '-r', '-j', '-X', zip, join(out, d)]);
  }
  console.log('  largest: still', Math.round(size.still / 1000), 'KB, animated', Math.round(size.anim / 1000), 'KB, Telegram', Math.round(size.webm / 1000), 'KB;', size.slow, 'at 10 frames a second, lowest quality there', size.low);
}
rmSync(tmp, { recursive: true, force: true });
