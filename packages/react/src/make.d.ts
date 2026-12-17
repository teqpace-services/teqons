import type { ForwardRefExoticComponent, HTMLAttributes, RefAttributes } from 'react';

type Variant = 'line' | 'mono' | 'soft3d' | '3d' | 'l' | 'm' | 'duotone' | 'badge';
type Weight = 'thin' | 'regular' | 'bold' | 't' | 'r' | 'b' | number;
type Corners = 'round' | 'sharp' | 'r' | 's';

/** Every option has a long and a short name. A long name wins if both are given. */
export interface TeqonProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'title'> {
  /** Look: 'line' (default), 'mono' or 'soft3d' ('3d'). Short: v */
  variant?: Variant; v?: Variant;
  /** Put the icon on a rounded tile. Short: t */
  tile?: boolean; t?: boolean;
  /** Pixels. Short: sz */
  size?: number; sz?: number;
  /** Main colour. Short: p */
  primary?: string; p?: string;
  /** Accent colour. Short: s */
  secondary?: string; s?: string;
  /** Short: w */
  weight?: Weight; w?: Weight;
  /** Short: c */
  corners?: Corners; c?: Corners;
  /** Accessible label. Short: l */
  title?: string; l?: string;
}
export type TeqonComponent = ForwardRefExoticComponent<TeqonProps & RefAttributes<HTMLSpanElement>>;
export declare function make(name: string): TeqonComponent;

/** Any icon by name. Short: <Ti n="wallet" v="3d" t />. Long: <Teqon name="wallet" variant="soft3d" tile /> */
export type NamedTeqonProps = TeqonProps & ({ name: string; n?: string } | { n: string; name?: string });
export declare const Teqon: ForwardRefExoticComponent<NamedTeqonProps & RefAttributes<HTMLSpanElement>>;
export declare const Ti: typeof Teqon;
