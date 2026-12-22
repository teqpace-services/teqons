import * as React from 'react';
import { Platform } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { renderTeqon } from '@teqons/core/render';
import { toHex } from './colour.js';

const { createElement, useMemo, useRef } = React;

// Aurora, frost and gel use gradients, masks and filters found by id. On the web (Expo web, react-native-web)
// every id on the page is shared, so each icon on screen gets its own. React 18+ gives a steady one;
// older React falls back to a counter kept for the life of the icon.
let count = 0;
const useCounterId = () => { const r = useRef(null); if (r.current === null) r.current = `c${++count}`; return r.current; };
const useId = typeof React['useId'] === 'function' ? React['useId'] : useCounterId;

// Icon options, long and short. 'color' is the React Native way to say primary.
// 'style' is the look when it is a word ('gel'); a style object or array goes to the SVG view as usual.
const LOOK = ['variant', 'v', 'primary', 'p', 'secondary', 's', 'tile', 't', 'weight', 'w', 'corners', 'c'];
const COLOURS = ['primary', 'p', 'secondary', 's'];

export function render(drawing, props) {
  const id = 'tq' + String(useId()).replace(/[^\w-]/g, '');
  const opts = {}, rest = {};
  let size, label;
  for (const k in props) {
    const v = props[k];
    if (k === 'size' || k === 'sz') { if (v != null && (size === undefined || k === 'size')) size = v; }
    else if (k === 'title' || k === 'l') { if (v != null && (label === undefined || k === 'title')) label = v; }
    else if (k === 'style' && typeof v === 'string') opts.style = v;
    else if (k === 'color') { if (v != null) opts.color = v; }
    else if (LOOK.includes(k)) { if (v != null) opts[k] = COLOURS.includes(k) ? toHex(v) : v; }
    else rest[k] = v;
  }
  if (opts.color !== undefined) { if (opts.primary === undefined && opts.p === undefined) opts.primary = toHex(opts.color); delete opts.color; }
  if (size === undefined) size = 24;

  const key = JSON.stringify(opts), web = Platform.OS === 'web';
  // The label goes on the view, not inside the SVG: accessibility props on phones, aria on the web.
  const xml = useMemo(() => renderTeqon(drawing, { ...opts, id }).replace(/ (aria-hidden|role)="[^"]*"/g, ''), [drawing, key, id]);
  const a11y = web ? (label ? { role: 'img', 'aria-label': String(label) } : { 'aria-hidden': true })
    : label ? { accessible: true, accessibilityRole: 'image', accessibilityLabel: String(label) }
    : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' };
  // 'override' keeps SvgXml from copying the xml text onto the <svg> element on the web.
  return createElement(SvgXml, { xml, override: { width: size, height: size, ...a11y, ...rest } });
}

// Each component carries only its own drawing, so a bundler that drops unused code keeps just the icons an app imports.
export function make(name, drawing) {
  const C = function Teqon(props) { return render(drawing, props); };
  C.displayName = `Teqon(${name})`;
  return C;
}
