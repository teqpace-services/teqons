// node --import ./test/setup.mjs --test test/*.test.mjs   — swaps react-native and react-native-svg for the stand-in above.
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(spec, ctx, next) {
  if (spec === 'react-native-svg' || spec === 'react-native') return { url: ${JSON.stringify(new URL('./mock-svg.mjs', import.meta.url).href)}, shortCircuit: true };
  return next(spec, ctx);
}`));
