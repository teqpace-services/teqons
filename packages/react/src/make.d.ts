import type { ForwardRefExoticComponent, HTMLAttributes, RefAttributes } from 'react';

type Variant = 'line' | 'mono' | 'solid' | 'duo' | 'duo-outline' | 'sticker' | 'sticker-duo' | 'aurora' | 'frost' | 'gel' | 'l' | 'm' | 's' | 'd' | 'do' | 'st' | 'sd' | 'a' | 'f' | 'g' | '3d' | 'soft3d' | 'duotone' | 'badge';
type Weight = 'thin' | 'regular' | 'bold' | 't' | 'r' | 'b' | number;
type Corners = 'round' | 'sharp' | 'r' | 's';

/** Every option has a long and a short name. A long name wins if both are given. */
export interface TeqonProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'title'> {
  /** Look: 'line' (default), 'mono', 'solid', 'duo', 'duo-outline', 'sticker', 'sticker-duo', 'aurora', 'frost' or 'gel'. Short: v */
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
/** A component for an icon picked by name. Loads the whole set. */
export declare function createTeqon(name: string): TeqonComponent;

/** Any icon by name. Short: <Ti n="wallet" v="g" t />. Long: <Teqon name="wallet" variant="gel" tile /> */
export type NamedTeqonProps = TeqonProps & ({ name: string; n?: string } | { n: string; name?: string });
export declare const Teqon: ForwardRefExoticComponent<NamedTeqonProps & RefAttributes<HTMLSpanElement>>;
export declare const Ti: typeof Teqon;
