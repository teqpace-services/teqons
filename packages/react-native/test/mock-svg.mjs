// Stands in for react-native and react-native-svg in tests. SvgXml becomes a plain element, so the props it got
// can be read back. Set globalThis.TEQON_OS = 'web' to act as the web.
import { createElement } from 'react';
export const SvgXml = (props) => createElement('svg-xml', props);
export const Platform = { get OS() { return globalThis.TEQON_OS ?? 'ios'; } };
