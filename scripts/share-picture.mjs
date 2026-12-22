// Makes site/og.png (1200 × 630), the picture people see when a Teqons link is shared. Needs Google Chrome; it runs without a window.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wordmark, LOOKS } from './logo.mjs';
import { teqon, STYLES, names } from '../packages/core/src/index.js';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), tmp = mkdtempSync(join(tmpdir(), 'teqshare-'));
const logo = wordmark(LOOKS['']), [, , w, h] = logo.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
const show = ['line', 'solid', 'sticker', 'aurora', 'frost', 'gel'];
writeFileSync(join(tmp, 'p.html'), `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0}svg{display:block}
body{width:1200px;height:630px;padding:64px 72px;font-family:-apple-system,"Inter",sans-serif;color:#0B1526;background:radial-gradient(640px 420px at 4% 0,#FFD9CF,transparent),radial-gradient(660px 440px at 98% 0,#C9E6FF,transparent),radial-gradient(760px 440px at 62% 112%,#DDD5FF,transparent),#F5F7FB;display:flex;flex-direction:column;justify-content:space-between}
h1{font-size:82px;line-height:1.02;letter-spacing:-.045em;margin:0;font-weight:800}p{font-size:29px;margin:16px 0 0;color:#33415A;font-weight:500}
.row{display:flex;gap:18px}.row div{flex:1;height:164px;border-radius:36px;background:rgba(255,255,255,.85);box-shadow:0 14px 34px rgba(15,27,42,.1);display:grid;place-items:center}</style>
${logo.replace('<svg ', `<svg width="${Math.round((64 * w) / h)}" height="64" `)}<div><h1>One icon, ${STYLES.length === 10 ? 'ten' : STYLES.length} looks.</h1><p>${names.length.toLocaleString('en')} free, open-source icons for web, React and Flutter</p></div>
<div class="row">${show.map((style) => `<div>${teqon('wallet', { style, size: 104 })}</div>`).join('')}</div>`);
execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--user-data-dir=${join(tmp, 'profile')}`, '--hide-scrollbars', '--window-size=1200,630', `--screenshot=${join(root, 'site/og.png')}`, `file://${join(tmp, 'p.html')}`], { stdio: 'ignore' });
console.log('site/og.png is ready');
