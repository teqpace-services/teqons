import { icons, names, categories } from './icons.js';
import { renderTeqon, normalise, DEFAULTS, STYLES, STYLE_SHORT, WEIGHTS } from './render.js';

export { icons, names, categories, renderTeqon, normalise, DEFAULTS, STYLES, STYLE_SHORT, WEIGHTS };

/** Render a Teqon by name to an SVG string. */
export function teqon(name, options) {
  const drawing = Object.hasOwn(icons, name) && icons[name];
  if (!drawing) throw new Error(`Unknown Teqon "${name}". See names for the full list.`);
  return renderTeqon(drawing, options);
}

/** Short alias: ti('wallet', { v: 'g', t: true }) */
export const ti = teqon;

// Each attribute has a long and a short name. 'style-name' is the 0.1 spelling of 'variant'.
const ATTRS = [['name', 'n'], ['variant', 'v', 'style-name'], ['tile', 't'], ['size', 'sz'], ['primary', 'p'],
  ['secondary', 's'], ['weight', 'w'], ['corners', 'c'], ['label', 'l']];
const WATCHED = [...ATTRS.flat(), 'ti', 'teq', 'class'];
// Our elements: the <teq>/<ti> tags, and an <i> marked as ours by a ti/teq attribute or a "ti" class.
// Any other <i> (italic text, other icon sets) is never touched.
const SEL = 'teq, ti, i[ti], i[teq], i.ti';

// Classes: the icon comes first, then how it looks, in any order: class="ti ti-wallet ti-gel ti-tile ti-32".
const LOOKS = { ...Object.fromEntries(STYLES.map((s) => [s, { style: s }])), tile: { tile: true }, thin: { weight: 'thin' }, bold: { weight: 'bold' }, sharp: { corners: 'sharp' },
  current: { primary: 'currentColor', secondary: 'currentColor' } };
function fromClasses(el) {
  const found = [...el.classList].filter((c) => c.startsWith('ti-')).map((c) => c.slice(3));
  const name = found.find((c) => Object.hasOwn(icons, c)), look = {};
  for (const c of found) if (c !== name) Object.assign(look, Object.hasOwn(LOOKS, c) ? LOOKS[c] : /^\d+$/.test(c) ? { size: +c } : {});
  return { name, look };
}

/** Draw the icon an element describes, from its long or short attributes. */
export function renderTeqonElement(el) {
  const get = (names) => { for (const n of names) if (el.hasAttribute(n)) return el.getAttribute(n); return null; };
  const cls = el.localName === 'i' ? fromClasses(el) : { look: {} };
  const name = el.localName === 'i' ? el.getAttribute('teq') || el.getAttribute('ti') || cls.name : get(ATTRS[0]);
  if (!name || !icons[name]) { el.innerHTML = ''; return; }
  const num = (v) => (v == null || v === '' || isNaN(+v) ? v : +v);
  const tile = get(ATTRS[2]);
  el.style.display = 'inline-flex';
  el.style.lineHeight = '0';
  const attrs = normalise({
    style: get(ATTRS[1]) ?? undefined,
    tile: tile === null ? undefined : tile !== 'false',
    size: num(get(ATTRS[3])) ?? undefined,
    primary: get(ATTRS[4]) ?? undefined,
    secondary: get(ATTRS[5]) ?? undefined,
    weight: num(get(ATTRS[6])) ?? undefined,
    corners: get(ATTRS[7]) ?? undefined,
    title: get(ATTRS[8]) ?? undefined,
  });
  el.innerHTML = teqon(name, { ...cls.look, ...attrs }); // attributes win over classes
}

/**
 * Turns on the HTML tags, long and short:
 *   <teq name="wallet" variant="gel" tile size="40"></teq>   <i teq="wallet" variant="gel" tile></i>
 *   <ti n="wallet" v="g" t sz="40"></ti>                        <i ti="wallet" v="g" t></i>
 *   <i class="ti ti-wallet ti-gel ti-tile ti-32"></i>  (classes only: icon first, then style, tile, size, weight, corners)
 * Browsers only register custom tags that contain a hyphen, so <teq> and <ti> are drawn by a page watcher:
 * every one on the page, added later, or whose attributes change, is drawn automatically.
 * Always close the tag (<ti n="wallet"></ti>, <i ti="wallet"></i>). Plain <i> (italics) is never touched. The 0.1 tag <teq-on> keeps working.
 */
export function defineTeqonElement(root = typeof document !== 'undefined' ? document : null) {
  if (!root || root.__teqons) return;
  root.__teqons = true;
  const draw = (node) => {
    if (node.nodeType !== 1) return;
    if (node.matches(SEL)) renderTeqonElement(node);
    else node.querySelectorAll?.(SEL).forEach(renderTeqonElement);
  };
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'attributes') { if (m.target.matches(SEL)) renderTeqonElement(m.target); }
      else m.addedNodes.forEach(draw);
    }
  }).observe(root.documentElement ?? root, { childList: true, subtree: true, attributes: true, attributeFilter: WATCHED });
  const start = () => (root.documentElement ?? root).querySelectorAll(SEL).forEach(renderTeqonElement);
  if (root.readyState === 'loading') root.addEventListener('DOMContentLoaded', start, { once: true }); else start();

  // 0.1 compatibility: <teq-on> as a real custom element.
  if (typeof customElements !== 'undefined' && !customElements.get('teq-on'))
    customElements.define('teq-on', class extends HTMLElement {
      static observedAttributes = WATCHED;
      connectedCallback() { renderTeqonElement(this); }
      attributeChangedCallback() { if (this.isConnected) renderTeqonElement(this); }
    });
}
