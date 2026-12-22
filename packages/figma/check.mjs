// Checks the built plugin without Figma:
//   1. every icon draws in every style with the renderer bundled in dist/ui.html
//   2. dist/ui.html opens in headless Chrome with no errors, the grid fills, search and clicks work
// Run after build.mjs:  node packages/figma/check.mjs
// Chrome is found at CHROME=/path/to/chrome or the usual macOS and Linux places; step 2 is skipped without it.
// It does NOT run the plugin inside Figma: code.js is only syntax-checked (node --check dist/code.js).
import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const file = join(here, 'dist', 'ui.html');
const html = readFileSync(file, 'utf8');
let failed = 0;
const ok = (cond, what) => { console.log(`${cond ? '  ok ' : '  FAIL'} ${what}`); if (!cond) failed++; };

// ---- 1. the bundled renderer, run in Node ----
console.log('Renderer and data inside ui.html');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const box = {};
vm.createContext(box);
vm.runInContext(scripts[0] + '\n' + scripts[1] + '\nthis.out = { renderTeqon, STYLES, ICONS, CATEGORIES };', box);
const { renderTeqon, STYLES, ICONS, CATEGORIES } = box.out;
const names = Object.keys(ICONS);
ok(names.length > 2000, `${names.length} icons, ${Object.keys(CATEGORIES).length} sections`);
ok(STYLES.length === 10, `10 styles: ${STYLES.join(', ')}`);
let drawn = 0, bad = [];
for (const style of STYLES) for (const tile of [false, true]) for (const n of names) {
  try {
    const svg = renderTeqon(ICONS[n], { style, tile, size: 24, primary: '#011B33', secondary: '#FF7A5C' });
    if (!svg.startsWith('<svg') || !svg.endsWith('</svg>') || svg.includes('undefined') || svg.includes('NaN')) bad.push(`${n}/${style}${tile ? '/tile' : ''}`);
    else drawn++;
  } catch (e) { bad.push(`${n}/${style}: ${e.message}`); }
}
ok(!bad.length, `${drawn} SVGs drawn (every icon x 10 styles x with and without tile)${bad.length ? `; problems: ${bad.slice(0, 5).join('; ')}` : ''}`);
const other = renderTeqon(ICONS.wallet, { style: 'gel', primary: '#7B61FF', secondary: '#34A866', size: 48 });
ok(/width="48"/.test(other) && !/color-mix/.test(other), 'custom colours and size give plain hex colours (Figma reads those)');

// ---- 2. the window, in headless Chrome ----
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && existsSync(p));
if (!chrome) {
  console.log('\nNo Chrome found: skipped the window check. Set CHROME=/path/to/chrome to run it.');
  process.exit(failed ? 1 : 0);
}
console.log('\nThe window (dist/ui.html) in headless Chrome, 380 x 640');
const profile = mkdtempSync(join(tmpdir(), 'teqons-figma-check-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
  '--no-default-browser-check', '--disable-extensions', '--window-size=380,640', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const cleanup = () => { try { proc.kill(); } catch {} try { rmSync(profile, { recursive: true, force: true }); } catch {} };
try {
  const wsUrl = await new Promise((res, rej) => {
    let buf = '';
    const t = setTimeout(() => rej(new Error('Chrome did not start')), 20000);
    proc.stderr.on('data', (d) => { buf += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf); if (m) { clearTimeout(t); res(m[1]); } });
  });
  const port = new URL(wsUrl).port;
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0; const waiting = new Map(), problems = [];
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') problems.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) problems.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') problems.push(m.params.entry.text);
  });
  const cdp = (method, params = {}) => new Promise((r) => { const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const js = async (expr) => {
    const r = await cdp('Runtime.evaluate', { expression: `{ ${expr} }`, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'evaluate failed');
    return r.result.result.value;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  await cdp('Runtime.enable'); await cdp('Log.enable'); await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 380, height: 640, deviceScaleFactor: 1, mobile: false });
  // Catch what the window sends to Figma (in a plain tab, parent is the window itself).
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__sent = []; addEventListener("message", (e) => window.__sent.push(e.data));' });
  const t0 = Date.now();
  await cdp('Page.navigate', { url: pathToFileURL(file).href });
  for (let i = 0; i < 100 && !(await js('document.body && document.body.dataset.ready === "1"').catch(() => false)); i++) await sleep(100);
  ok(await js('document.body.dataset.ready === "1"'), `window started (${Date.now() - t0} ms including load)`);
  await sleep(300);
  const cells = await js('document.querySelectorAll("#scroll .cell").length');
  ok(cells > 20 && cells < 400, `grid shows ${cells} cells (only the rows in view are drawn, not all ${names.length})`);
  ok(await js('document.querySelectorAll("#scroll .cell svg").length') === cells, 'every cell has its SVG');
  ok(await js('document.querySelectorAll("#styles .style").length') === 10, '10 style buttons');
  ok(await js('document.querySelectorAll("#cats .chip").length') === Object.keys(CATEGORIES).length + 1, 'All + one chip per section');
  ok((await js('document.querySelector("#count").textContent')).includes('2,545') || names.length !== 2545, `count reads "${await js('document.querySelector("#count").textContent')}"`);

  // scroll to the bottom: rows are swapped, the page stays small
  await js('const s = document.querySelector("#scroll"); s.scrollTop = s.scrollHeight; s.dispatchEvent(new Event("scroll")); 1');
  await sleep(200);
  const lastName = names[names.length - 1];
  const bottom = await js('[...document.querySelectorAll("#scroll .cell")].map((c) => c.dataset.n)');
  const lastCat = Object.values(CATEGORIES).at(-1);
  ok(bottom.includes(lastCat.at(-1)) && bottom.length < 400, `scrolled to the end: last icon "${lastCat.at(-1)}" is drawn, ${bottom.length} cells in the page`);
  void lastName;

  // search
  await js('const q = document.querySelector("#q"); q.value = "arrow left"; q.dispatchEvent(new Event("input")); 1');
  await sleep(400);
  const found = await js('[...document.querySelectorAll("#scroll .cell")].map((c) => c.dataset.n)');
  const fits = (n) => ['arrow', 'left'].every((t) => n.includes(t) || Object.keys(CATEGORIES).some((c) => c.toLowerCase().includes(t) && CATEGORIES[c].includes(n)));
  ok(found.length > 0 && found.every(fits), `search "arrow left": ${found.length} cells, e.g. ${found.slice(0, 3).join(', ')}`);
  await js('const q = document.querySelector("#q"); q.value = "zzqqxx"; q.dispatchEvent(new Event("input")); 1');
  await sleep(400);
  ok(await js('!!document.querySelector(".empty") && document.querySelectorAll("#scroll .cell").length === 0'), 'a search with no results shows the empty message');
  await js('document.querySelector("#clear").click(); 1');
  await sleep(300);

  // a section
  const sec = Object.keys(CATEGORIES)[3];
  await js(`[...document.querySelectorAll("#cats .chip")].find((c) => c.dataset.c === ${JSON.stringify(sec)}).click(); 1`);
  await sleep(300);
  ok((await js('document.querySelector("#all").textContent')).includes(String(CATEGORIES[sec].length)), `section "${sec}": button reads "${await js('document.querySelector("#all").textContent')}"`);

  // style, colour, size, then click an icon: the message to Figma carries the SVG
  await js('document.querySelector(\'#styles [data-s="gel"]\').click(); 1');
  await js('document.querySelector("#sw-p").click(); const h = document.querySelector("#pop-hex"); h.value = "#7b61ff"; h.dispatchEvent(new Event("input")); document.body.click(); 1');
  await js('const z = document.querySelector("#size"); z.value = "48"; z.dispatchEvent(new Event("change")); 1');
  await sleep(200);
  await js('window.__sent.length = 0; document.querySelector("#scroll .cell").click(); 1');
  await sleep(100);
  const sent = await js('window.__sent.map((d) => d && d.pluginMessage).filter((m) => m && m.type === "insert")');
  const msg = sent[0];
  ok(!!msg && msg.style === 'gel' && msg.primary === '#7B61FF' && /^<svg[^>]+width="48"/.test(msg.svg), `click sends {type:"insert"} for "${msg && msg.name}" in gel, #7B61FF, 48 px (${msg ? msg.svg.length : 0} chars of SVG)`);

  // add all of a section
  await js('window.__sent.length = 0; document.querySelector("#all").click(); 1');
  await sleep(200);
  const many = (await js('window.__sent.map((d) => d && d.pluginMessage).filter((m) => m && m.type === "insert-many")'))[0];
  ok(!!many && many.items.length === CATEGORIES[sec].length && many.items.every((i) => i.svg.startsWith('<svg')), `"Add all" sends ${many ? many.items.length : 0} SVGs for "${sec}"`);

  // saved choices come back from Figma
  await js('postMessage({ pluginMessage: { type: "prefs", prefs: { style: "frost", primary: "#123456", secondary: "#ABCDEF", size: 64, tile: true, weight: "bold", corners: "sharp" }, recent: ["wallet", "heart"] } }, "*"); 1');
  await sleep(300);
  ok(await js('document.querySelector("#styles .on").dataset.s === "frost" && document.querySelector("#size").value === "64" && document.querySelector("#tile").getAttribute("aria-pressed") === "true"'), 'saved choices from Figma are applied (style, size, tile)');

  const shot = await cdp('Page.captureScreenshot', { format: 'png' });
  if (process.env.SHOT) { (await import('node:fs')).writeFileSync(process.env.SHOT, Buffer.from(shot.result.data, 'base64')); console.log(`  screenshot: ${process.env.SHOT}`); }

  ok(!problems.length, problems.length ? `console errors: ${problems.slice(0, 5).join(' | ')}` : 'no errors or warnings in the console');
  ws.close();
} catch (e) {
  ok(false, `window check stopped: ${e.message}`);
} finally {
  cleanup();
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed (outside Figma).');
process.exit(failed ? 1 : 0);
