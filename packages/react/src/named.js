// Icons picked by name. These need the whole set, so they live apart from the single components.
import { forwardRef } from 'react';
import { icons } from '@teqons/core';
import { make, render } from './make.js';

const find = (name) => {
  if (!Object.hasOwn(icons, name)) throw new Error(`Unknown Teqon "${name}". See names in @teqons/core for the full list.`);
  return icons[name];
};
/** Any icon by name, short or long: <Ti n="wallet" v="g" t /> or <Teqon name="wallet" variant="gel" tile /> */
export const Teqon = /*#__PURE__*/ forwardRef(function Teqon({ name, n, ...props }, ref) { return render(find(name ?? n), props, ref); });
export const Ti = Teqon;
export const createTeqon = (name) => make(name, find(name));
