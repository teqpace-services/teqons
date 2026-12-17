import { icons, names } from './icons.js';
import { renderTeqon, DEFAULTS, STYLES, WEIGHTS } from './render.js';

export { icons, names, renderTeqon, DEFAULTS, STYLES, WEIGHTS };

/** Render a Teqon by name to an SVG string. */
export function teqon(name, options) {
  const markup = icons[name];
  if (!markup) throw new Error(`Unknown Teqon "${name}". See names for the full list.`);
  return renderTeqon(markup, options);
}

/** <teq-on name="wallet" style-name="soft3d" primary="#011B33" secondary="#BC2229" size="32"></teq-on> */
export function defineTeqonElement(tag = 'teq-on') {
  if (typeof customElements === 'undefined' || customElements.get(tag)) return;
  customElements.define(tag, class extends HTMLElement {
    static observedAttributes = ['name', 'size', 'primary', 'secondary', 'style-name', 'weight', 'corners', 'label'];
    connectedCallback() { this.render(); }
    attributeChangedCallback() { this.render(); }
    render() {
      const name = this.getAttribute('name');
      if (!name || !icons[name]) { this.innerHTML = ''; return; }
      const num = (v) => (v == null ? undefined : isNaN(+v) ? v : +v);
      const opt = {
        size: num(this.getAttribute('size')) ?? DEFAULTS.size,
        primary: this.getAttribute('primary') ?? DEFAULTS.primary,
        secondary: this.getAttribute('secondary') ?? DEFAULTS.secondary,
        style: this.getAttribute('style-name') ?? DEFAULTS.style,
        weight: num(this.getAttribute('weight')) ?? DEFAULTS.weight,
        corners: this.getAttribute('corners') ?? DEFAULTS.corners,
        title: this.getAttribute('label') ?? undefined,
      };
      this.style.display = 'inline-flex';
      this.innerHTML = teqon(name, opt);
    }
  });
}
