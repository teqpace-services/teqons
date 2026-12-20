// Makes the PNG pictures in brand/, the docs banner and the example app's icons from the logo. Needs Google Chrome (it runs without a window) ImageMagick and ffmpeg, on a Mac.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wordmark, mark, appIcon, LOOKS } from './logo.mjs';
import { teqon } from '../packages/core/src/index.js';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), tmp = mkdtempSync(join(tmpdir(), 'teqlogo-'));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
function shot(html, w, h, out) {
  writeFileSync(join(tmp, 'page.html'), `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent}svg{display:block}</style>${html}`);
  execFileSync(CHROME, ['--headless=new', `--user-data-dir=${join(tmp, 'profile')}`, '--hide-scrollbars', '--default-background-color=00000000', `--window-size=${w},${h}`, `--screenshot=${out}`, `file://${join(tmp, 'page.html')}`], { stdio: 'ignore' });
}
const sized = (svg, w, h = w) => svg.replace('<svg ', `<svg width="${w}" height="${h}" `);
const brand = (f) => join(root, 'brand', f), dark = LOOKS['on-dark'];
const [, , bw, bh] = wordmark().match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), H = Math.round((1600 * bh) / bw);
shot(sized(wordmark(), 1600, H), 1600, H, brand('teqons-logo.png'));
shot(sized(wordmark(dark), 1600, H), 1600, H, brand('teqons-logo-on-dark.png'));
shot(sized(mark(), 1024), 1024, 1024, brand('teqons-mark.png'));
shot(sized(appIcon(), 1024), 1024, 1024, brand('teqons-app-icon.png'));
const square = join(tmp, 'square.png');
shot(sized(appIcon(0, 56), 1024), 1024, 1024, square);

// The banner at the top of the guides. It has its own light background, so it also reads well on dark pages.
const row = [['wallet', 'gel'], ['heart', 'sticker'], ['camera', 'aurora'], ['bell', 'line'], ['cart', 'solid'], ['chat', 'frost'], ['rocket', 'sticker-duo'], ['star', 'duo']];
const moving = wordmark(LOOKS[''], { moving: true }), [, , mw, mh] = moving.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
const banner = (logo, h) => `<div style="width:1280px;height:400px;background:radial-gradient(600px 380px at 4% 0,#FFE0D8,transparent),radial-gradient(640px 420px at 98% 0,#CFE8FF,transparent),radial-gradient(700px 420px at 60% 110%,#E2DBFF,transparent),#F5F7FB;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:46px">${sized(logo, 520, h)}<div style="display:flex;gap:46px">${row.map(([n, style]) => teqon(n, { style, size: 68 })).join('')}</div></div>`;
const tall = Math.round((520 * mh) / mw), FPS = 15, FRAMES = 9 * FPS, EACH = 9;
shot(banner(moving, tall).replace('</style>', '.face,.eyes,.pupil{animation:none!important}</style>'), 1280, 400, brand('banner.png'));
// The moving one: every frame is the same page stopped at a later moment, several to a picture.
const frames = join(tmp, 'frames'); mkdirSync(frames);
for (let f = 0; f < FRAMES; f += EACH) {
  const sheet = join(tmp, 'sheet.png');
  shot(`<style>.face,.eyes,.pupil{animation-play-state:paused!important;animation-delay:var(--at)!important}</style>` + Array.from({ length: EACH }, (_, i) => `<div style="--at:-${((f + i) / FPS).toFixed(4)}s">${banner(moving, tall)}</div>`).join(''), 1280, 400 * EACH, sheet);
  // Only the face moves, so the rest of every frame is taken from the first one. That keeps the file small.
  for (let i = 0; i < EACH; i++) {
    const out = join(frames, `${String(f + i).padStart(3, '0')}.png`), whole = ['-crop', `1280x400+0+${400 * i}`, '+repage'];
    execFileSync('magick', f + i === 0 ? [sheet, ...whole, '-alpha', 'off', out] : [join(frames, '000.png'), '(', sheet, ...whole, '-crop', '110x130+435+10', '+repage', ')', '-geometry', '+435+10', '-composite', '-alpha', 'off', out]);
  }
}
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(frames, '%03d.png'), '-vf', 'split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle', '-loop', '0', brand('banner.gif')]);

// The example app's icons: every existing file keeps its own size.
const app = join(root, 'packages/flutter/example');
const size = (f) => execFileSync('magick', ['identify', '-format', '%w', f]).toString();
const fill = (dir, from, flat) => { if (existsSync(dir)) for (const f of readdirSync(dir).filter((x) => x.endsWith('.png'))) execFileSync('magick', [from, '-resize', `${size(join(dir, f))}x`, ...(flat ? ['-alpha', 'off'] : []), '-strip', join(dir, f)]); };
fill(join(app, 'ios/Runner/Assets.xcassets/AppIcon.appiconset'), square, true);
for (const d of readdirSync(join(app, 'android/app/src/main/res')).filter((x) => x.startsWith('mipmap'))) fill(join(app, 'android/app/src/main/res', d), brand('teqons-app-icon.png'));
fill(join(app, 'web/icons'), square, true);
execFileSync('magick', [brand('teqons-app-icon.png'), '-resize', '32x', '-strip', join(app, 'web/favicon.png')]);
console.log('PNG pictures and app icons are ready');
