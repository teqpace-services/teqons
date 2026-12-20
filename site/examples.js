// The Examples page. Each example is three files in site/examples: web.html, jsx and dart.
// The live demo is the Web file itself, run inside its own little document (a shadow root), so the code shown is the code running.
import { defineTeqonElement } from '../packages/core/src/index.js';

// 'steps' is what the pretend finger taps, with the wait in milliseconds before each tap.
const EXAMPLES = [
  { id: 'order', title: 'Follow an order', about: 'Each stop fills with colour as the order reaches it. Tap Pay now to start.', steps: [['.pay', 900], [null, 5200]] },
  { id: 'ring', title: 'One icon, ten looks', about: 'All ten styles of one drawing. Tap any of them to bring it to the top.',
    steps: [7, 9, 5, 2, 10, 1].map((n) => [`button:nth-of-type(${n})`, 1500]) },
  { id: 'basket', title: 'Fill a basket', about: 'Stickers make choices easy to spot. Tap a dish to add it.', steps: [2, 4, 1, 3].map((n) => [`.dishes button:nth-child(${n})`, 1100]) },
  { id: 'menu', title: 'A bottom menu', about: 'Quiet outlines when off, full colour when on.', steps: [2, 3, 4, 1].map((n) => [`button:nth-of-type(${n})`, 1200]) },
  { id: 'switch', title: 'Like, favourite, remind', about: 'The same icon shows both states, just by changing its style.', steps: [1, 2, 3, 1, 2, 3].map((n) => [`button:nth-child(${n})`, 1100]) },
];
const LANGS = { dart: 'Flutter', jsx: 'React', html: 'Web' };
const SETUP = `<script type="module">
  import { defineTeqonElement } from '@teqons/core'; // npm install @teqons/core
  defineTeqonElement();
</script>

`;
const CODE = window.TEQON_EXAMPLES; // filled in by scripts/bundle-site.mjs: { order: { html, jsx, dart }, … }
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
let lang = 'dart';

const safe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** Colours comments, texts, tags, names of widgets, keywords and numbers. */
export function colour(code) {
  const parts = /(\/\*[\s\S]*?\*\/|(?<![:'"])\/\/[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(<\/?[a-z][\w-]*|\/?>)|\b(import|from|export|default|function|return|const|let|class|extends|with|final|static|late|if|else|for|in|of|new|null|true|false|void|super|this|override|required)\b|\b([A-Z]\w*)|((?<![\w#])-?\.?\d[\w.]*)/g;
  let out = '', at = 0;
  for (const m of code.matchAll(parts)) {
    const kind = ['c', 's', 't', 'k', 'n', 'd'][m.slice(1).findIndex((x) => x !== undefined)];
    out += safe(code.slice(at, m.index)) + `<span class="${kind}">${safe(m[0])}</span>`;
    at = m.index + m[0].length;
  }
  return out + safe(code.slice(at));
}
const source = (id, kind) => (kind === 'html' ? SETUP : '') + CODE[id][kind].trim();

/** Puts the Web file on the page and runs it. */
function run(stage, html) {
  const root = stage.querySelector('.live').attachShadow({ mode: 'open' });
  const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
  root.innerHTML = html.replace(/<script>[\s\S]*<\/script>/, '') + (still ? '<style>*, ::before, ::after { animation: none !important; transition: none !important; }</style>' : '');
  defineTeqonElement(root);
  new Function('document', script)(root);
  return root;
}

/** Taps through the example while it is on screen, until the visitor takes over. */
async function play(stage, root, steps) {
  const finger = stage.querySelector('.finger'), life = { seen: false, over: still };
  new IntersectionObserver(([e]) => { life.seen = e.isIntersecting; }, { threshold: .6 }).observe(stage);
  const stop = () => { life.over = true; stage.classList.remove('auto'); };
  stage.addEventListener('pointerdown', stop, { once: true });
  stage.addEventListener('keydown', stop, { once: true });
  for (let i = 0; !life.over; i = (i + 1) % steps.length) {
    while (!life.seen && !life.over) await wait(300);
    const [target, before] = steps[i];
    await wait(before);
    if (!target || life.over || !life.seen) continue;
    const el = root.querySelector(target), a = el.getBoundingClientRect(), b = stage.getBoundingClientRect();
    finger.style.translate = `${a.x + a.width / 2 - b.x}px ${a.y + a.height / 2 - b.y}px`;
    stage.classList.add('auto');
    await wait(650);
    if (life.over) return;
    finger.classList.add('down');
    await wait(140);
    el.click();
    finger.classList.remove('down');
  }
}

function showCode(view) {
  view.querySelectorAll('.example').forEach((ex) => {
    ex.querySelector('code').innerHTML = colour(source(ex.dataset.id, lang));
    ex.querySelector('pre').scrollTop = 0;
    ex.querySelectorAll('.langs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  });
}

let built = false;
export function examplesView(view) {
  if (built) return;
  built = true;
  view.querySelector('#example-list').innerHTML = EXAMPLES.map((e) => `<article class="example" data-id="${e.id}" id="example-${e.id}">
    <div class="stage-side"><h3>${e.title}</h3><p>${e.about}</p>
      <div class="demo"><div class="live"></div><i class="finger" aria-hidden="true"></i></div></div>
    <div class="code"><header><div class="langs" role="group" aria-label="Language">${Object.entries(LANGS).map(([k, l]) => `<button data-lang="${k}">${l}</button>`).join('')}</div><button class="copy">Copy code</button></header><pre tabindex="0"><code></code></pre></div>
  </article>`).join('');
  EXAMPLES.forEach((e) => {
    const stage = view.querySelector(`#example-${e.id} .demo`);
    play(stage, run(stage, CODE[e.id].html), e.steps);
  });
  showCode(view);
  view.onclick = async (e) => {
    const pick = e.target.closest('.langs button'), copy = e.target.closest('.copy');
    if (pick) {
      // Every example switches language together; keep the one being read where it is.
      const top = pick.getBoundingClientRect().top;
      lang = pick.dataset.lang;
      showCode(view);
      scrollBy({ top: pick.getBoundingClientRect().top - top, behavior: 'instant' });
    }
    if (copy) {
      try { await navigator.clipboard.writeText(source(copy.closest('.example').dataset.id, lang)); copy.textContent = 'Copied'; } catch { copy.textContent = 'Copy blocked'; }
      setTimeout(() => { copy.textContent = 'Copy code'; }, 1400);
    }
  };
}
