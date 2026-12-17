import { createElement, forwardRef } from 'react';
import { teqon } from '@teqons/core';

// Each component renders the shared core SVG, so every style/option works identically across platforms.
export function make(name) {
  const C = forwardRef(function Teqon(
    { size, primary, secondary, variant, weight, corners, title, className, style, ...rest }, ref) {
    const html = teqon(name, { size, primary, secondary, style: variant, weight, corners, title });
    return createElement('span', {
      ref, className, ...rest,
      style: { display: 'inline-flex', lineHeight: 0, ...style },
      dangerouslySetInnerHTML: { __html: html },
    });
  });
  C.displayName = `Teqon(${name})`;
  return C;
}
