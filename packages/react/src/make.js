import * as React from 'react';
import { renderTeqon } from '@teqons/core/render';

const { createElement, forwardRef } = React;
// Steady ids between server and browser (React 18+); older React falls back to a counter.
const useId = React['useId'] ?? (() => undefined);

// Icon options, long and short. Everything else (className, style, onClick…) goes to the wrapping <span>.
const OPTS = ['size', 'sz', 'primary', 'p', 'secondary', 's', 'variant', 'v', 'tile', 't', 'weight', 'w', 'corners', 'c', 'title', 'l'];

export function render(drawing, props, ref) {
  const id = useId()?.replace(/[^\w-]/g, '');
  const opts = id ? { id: `tq${id}` } : {}, rest = {};
  for (const [k, v] of Object.entries(props)) (OPTS.includes(k) ? opts : rest)[k] = v;
  return createElement('span', {
    ref, ...rest,
    style: { display: 'inline-flex', lineHeight: 0, ...rest.style },
    dangerouslySetInnerHTML: { __html: renderTeqon(drawing, opts) },
  });
}

// Each component carries only its own drawing, so an app bundles just the icons it imports.
export function make(name, drawing) {
  const C = forwardRef(function Teqon(props, ref) { return render(drawing, props, ref); });
  C.displayName = `Teqon(${name})`;
  return C;
}
