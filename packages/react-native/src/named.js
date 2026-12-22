// Icons picked by name. These need the whole set, so they live apart from the single components.
import { icons } from '@teqons/core';
import { make, render } from './make.js';

const find = (name) => {
  if (!Object.prototype.hasOwnProperty.call(icons, name)) throw new Error(`Unknown Teqon "${name}". See https://teqons.teqpace.com for every name.`);
  return icons[name];
};
/** Any icon by name, short or long: <Ti n="wallet" v="g" t /> or <Teqon name="wallet" variant="gel" tile /> */
export function Teqon({ name, n, ...props }) { return render(find(name ?? n), props); }
Teqon.displayName = 'Teqon';
export const Ti = Teqon;
export const createTeqon = (name) => make(name, find(name));
