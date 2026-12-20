import type { TeqonName } from './names.js';
export type { TeqonName };
export type TeqonStyle = 'line' | 'mono' | 'solid' | 'duo' | 'duo-outline' | 'sticker' | 'sticker-duo' | 'aurora' | 'frost' | 'gel';
type Variant = TeqonStyle | 'l' | 'm' | 's' | 'd' | 'do' | 'st' | 'sd' | 'a' | 'f' | 'g' | '3d' | 'soft3d' | 'duotone' | 'badge';
type Weight = 'thin' | 'regular' | 'bold' | 't' | 'r' | 'b' | number;
type Corners = 'round' | 'sharp' | 'r' | 's';
/** Every option has a long and a short name. */
export interface TeqonOptions {
  /** The look. Same as variant. Short: v */
  style?: Variant; variant?: Variant; v?: Variant;
  /** Put the icon on a rounded tile. Short: t */
  tile?: boolean; t?: boolean;
  /** Pixels. Short: sz */
  size?: number | string; sz?: number | string;
  /** Main colour. Short: p */
  primary?: string; p?: string;
  /** Accent colour. Short: s */
  secondary?: string; s?: string;
  weight?: Weight; w?: Weight;
  corners?: Corners; c?: Corners;
  /** Accessible label. Short: l */
  title?: string; l?: string;
  /** Prefix for the ids inside the SVG. */
  id?: string;
}
/** The raw drawing of one icon. */
export interface TeqonDrawing { b: string; i: string; o: string; x: string; [key: string]: unknown }
export declare const icons: Record<TeqonName, TeqonDrawing>;
export declare const names: TeqonName[];
export declare const categories: Record<string, TeqonName[]>;
export declare const STYLES: TeqonStyle[];
export declare const STYLE_SHORT: Record<TeqonStyle, string>;
export declare const WEIGHTS: Record<'thin' | 'regular' | 'bold', number>;
export declare const DEFAULTS: Readonly<TeqonOptions>;
export declare function normalise(options?: TeqonOptions): TeqonOptions;
/** Draw one drawing to an SVG string. */
export declare function renderTeqon(drawing: TeqonDrawing, options?: TeqonOptions): string;
/** Draw an icon by name to an SVG string. */
export declare function teqon(name: TeqonName, options?: TeqonOptions): string;
export declare const ti: typeof teqon;
export declare function renderTeqonElement(el: Element): void;
/** Turns on the <teq> and <ti> tags and <i ti="…"> for the whole page. */
export declare function defineTeqonElement(root?: Document | Element | null): void;
