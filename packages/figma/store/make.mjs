// Makes the two pictures the Figma Community asks for: icon.png (128 × 128) and cover.png (1920 × 1080). Needs Google Chrome; it runs without a window.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wordmark, appIcon, LOOKS } from '../../../scripts/logo.mjs';
import { teqon } from '../../core/src/index.js';
const here = dirname(fileURLToPath(import.meta.url)), tmp = mkdtempSync(join(tmpdir(), 'teqfig-'));
const shot = (html, w, h, out) => {
  writeFileSync(join(tmp, 'p.html'), `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0}svg{display:block}</style>${html}`);
  execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--user-data-dir=${join(tmp, 'profile')}`, '--hide-scrollbars', '--default-background-color=00000000', `--window-size=${w},${h}`, `--screenshot=${join(here, out)}`, `file://${join(tmp, 'p.html')}`], { stdio: 'ignore' });
};
shot(appIcon(0, 56).replace('<svg ', '<svg width="512" height="512" '), 512, 512, 'icon.png');
execFileSync('sips', ['-z', '128', '128', join(here, 'icon.png')], { stdio: 'ignore' });
const logo = wordmark(LOOKS['']), [, , w, h] = logo.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
const icons = ['wallet', 'heart', 'camera', 'rocket', 'bell', 'cart', 'chat', 'star', 'luggage', 'shield-tick', 'gift', 'atom'], looks = ['gel', 'sticker', 'aurora', 'solid', 'frost', 'line', 'sticker-duo', 'duo', 'sticker', 'aurora', 'gel', 'line'];
shot(`<style>body{width:1920px;height:1080px;padding:0 0 0 120px;display:flex;align-items:center;gap:90px;overflow:hidden;font-family:-apple-system,"Inter",sans-serif;color:#0B1526;background:radial-gradient(1000px 700px at 4% 0,#FFD9CF,transparent),radial-gradient(1000px 700px at 98% 0,#C9E6FF,transparent),radial-gradient(1100px 700px at 62% 112%,#DDD5FF,transparent),#F5F7FB}
.t{width:760px;flex:none}h1{font-size:128px;line-height:1;letter-spacing:-.045em;margin:70px 0 28px;font-weight:800}p{font-size:40px;line-height:1.35;margin:0;color:#33415A}
.g{display:grid;grid-template-columns:repeat(4,232px);gap:28px;transform:rotate(-8deg)}.g div{height:232px;border-radius:56px;background:rgba(255,255,255,.88);box-shadow:0 20px 50px rgba(15,27,42,.12);display:grid;place-items:center}</style>
<div class="t">${logo.replace('<svg ', `<svg width="${Math.round((96 * w) / h)}" height="96" `)}<h1>One icon,<br>ten looks</h1><p>2,981 icons for Figma. Your two colours, any size, no internet needed.</p></div><div class="g">${icons.map((n, i) => `<div>${teqon(n, { style: looks[i], size: 136 })}</div>`).join('')}</div>`, 1920, 1080, 'cover.png');
console.log('packages/figma/store: icon.png and cover.png are ready');
