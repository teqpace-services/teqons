// Puts the WhatsApp files into the Android app and checks WhatsApp's limits. Run `node scripts/stickers.mjs --chat` first. Needs webpinfo, cwebp and rsvg-convert.
import { readFileSync, writeFileSync, rmSync, mkdirSync, cpSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKS } from '../stickers/draw/packs.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), out = join(root, 'apps/teqmoji-android/app/src/main/assets');
const need = (ok, why) => { if (!ok) throw new Error(why); };
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const packs = [], order = ['guys', 'ladies', ...PACKS.map((p) => p.id).filter((id) => !/guys|ladies/.test(id))];
for (const id of order) for (const kind of ['animated', 'still']) {
  const p = PACKS.find((q) => q.id === id), dir = join(root, 'dist/stickers', id, `whatsapp-${kind}`), moving = kind === 'animated';
  need(existsSync(dir), `${dir} is missing: run node scripts/stickers.mjs --chat`);
  const c = JSON.parse(readFileSync(join(dir, 'contents.json'), 'utf8')).sticker_packs[0];
  need(c.stickers.length === p.stickers.length && c.stickers.length >= 3 && c.stickers.length <= 30, `${c.identifier}: number of stickers`);
  need(/^[\w .-]{1,128}$/.test(c.identifier), `${c.identifier}: id`); need(statSync(join(dir, 'tray.png')).size <= 50e3, `${c.identifier}: tray`);
  mkdirSync(join(out, c.identifier)); cpSync(join(dir, 'tray.png'), join(out, c.identifier, 'tray.png'));
  for (const s of c.stickers) {
    const f = join(dir, s.image_file), info = execFileSync('webpinfo', [f], { encoding: 'utf8' }), times = [...info.matchAll(/Duration: (\d+)/g)].map((m) => +m[1]), tag = `${c.identifier}/${s.image_file}`;
    need(statSync(f).size <= (moving ? 500e3 : 100e3), `${tag}: too big`);
    need(/Width: 512\b/i.test(info) && /Height: 512\b/i.test(info) || /Canvas size 512 x 512/i.test(info), `${tag}: not 512 x 512`);
    need(moving ? times.length > 1 && Math.min(...times) >= 8 && times.reduce((a, b) => a + b) <= 1e4 : !times.length, `${tag}: frames`);
    need(s.emojis.length >= 1 && s.emojis.length <= 3 && s.accessibility_text.length <= 125, `${tag}: emoji or description`);
    cpSync(f, join(out, c.identifier, s.image_file));
  }
  packs.push({ ...c, name: moving ? c.name : `${c.name} (still)`, title: p.name, about: p.about });
}
// Each pack's face for the ring on the first screen.
mkdirSync(join(out, 'faces'));
for (const id of order) {
  const png = join(out, 'faces', `${id}.png`), face = join(out, 'faces', `${id}.webp`);
  execFileSync('rsvg-convert', ['--unlimited', '-w', '256', '-h', '256', '-o', png, join(root, 'stickers', id, 'tray.svg')]);
  execFileSync('cwebp', ['-quiet', '-q', '90', png, '-o', face]); rmSync(png);
}
writeFileSync(join(out, 'contents.json'), JSON.stringify({ sticker_packs: packs }));
console.log(packs.length, 'packs,', packs.reduce((a, p) => a + p.stickers.length, 0), 'sticker files, all inside WhatsApp\'s limits');
