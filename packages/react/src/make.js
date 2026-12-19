import * as React from 'react';
import { teqon } from '@teqons/core';

const { createElement, forwardRef } = React;
// Steady ids between server and browser (React 18+); older React falls back to a counter.
const useId = React['useId'] ?? (() => undefined);

// Icon options, long and short. Everything else (className, style, onClick…) goes to the wrapping <span>.
const OPTS = ['size', 'sz', 'primary', 'p', 'secondary', 's', 'variant', 'v', 'tile', 't', 'weight', 'w', 'corners', 'c', 'title', 'l'];

function render(name, props, ref) {
  const id = useId()?.replace(/[^\w-]/g, '');
  const opts = id ? { id: `tq${id}` } : {}, rest = {};
  for (const [k, v] of Object.entries(props)) (OPTS.includes(k) ? opts : rest)[k] = v;
  return createElement('span', {
    ref, ...rest,
    style: { display: 'inline-flex', lineHeight: 0, ...rest.style },
    dangerouslySetInnerHTML: { __html: teqon(name, opts) },
  });
}

// Each component renders the shared core SVG, so every style/option works identically across platforms.
export function make(name) {
  const C = forwardRef(function Teqon(props, ref) { return render(name, props, ref); });
  C.displayName = `Teqon(${name})`;
  return C;
}

/** Any icon by name, short or long: <Ti n="wallet" v="g" t /> or <Teqon name="wallet" variant="gel" tile /> */
export const Teqon = forwardRef(function Teqon({ name, n, ...props }, ref) { return render(name ?? n, props, ref); });
Teqon.displayName = 'Teqon';
export const Ti = Teqon;
