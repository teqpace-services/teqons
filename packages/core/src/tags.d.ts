// Types for the <teq> and <ti> tags and the <i ti> / <i teq> forms, so TypeScript accepts them in JSX:
//   /// <reference types="@teqons/core/tags" />
type TeqVariant = 'line' | 'mono' | 'solid' | 'duo' | 'duo-outline' | 'sticker' | 'sticker-duo' | 'aurora' | 'frost' | 'gel' | 'l' | 'm' | 's' | 'd' | 'do' | 'st' | 'sd' | 'a' | 'f' | 'g' | '3d' | 'soft3d';
type TeqWeight = 'thin' | 'regular' | 'bold' | 't' | 'r' | 'b' | number | `${number}`;
type TeqCorners = 'round' | 'sharp' | 'r' | 's';
export interface TeqTagAttributes {
  name?: string; n?: string;
  variant?: TeqVariant; v?: TeqVariant;
  tile?: boolean | '' | 'true' | 'false'; t?: boolean | '' | 'true' | 'false';
  size?: number | `${number}`; sz?: number | `${number}`;
  primary?: string; p?: string;
  secondary?: string; s?: string;
  weight?: TeqWeight; w?: TeqWeight;
  corners?: TeqCorners; c?: TeqCorners;
  label?: string; l?: string;
  class?: string; className?: string; id?: string; style?: unknown;
}
declare global {
  namespace JSX { interface IntrinsicElements { teq: TeqTagAttributes; ti: TeqTagAttributes; } }
}
/** Extra attributes on <i>: <i ti="wallet" v="g" t></i> or <i teq="wallet" variant="gel" tile></i> */
export interface TeqIAttributes {
  ti?: string; teq?: string;
  variant?: TeqVariant; v?: TeqVariant; tile?: boolean | ''; t?: boolean | '';
  sz?: number | `${number}`; primary?: string; p?: string; secondary?: string; s?: string;
  weight?: TeqWeight; w?: TeqWeight; corners?: TeqCorners; c?: TeqCorners; l?: string;
}
declare module 'react' {
  namespace JSX { interface IntrinsicElements { teq: TeqTagAttributes; ti: TeqTagAttributes; } }
  interface HTMLAttributes<T> extends TeqIAttributes {}
}
