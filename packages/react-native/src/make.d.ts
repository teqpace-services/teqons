import type { FunctionComponent } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import type { TeqonName, TeqonStyle } from '@teqons/core';

type Variant = TeqonStyle | 'l' | 'm' | 's' | 'd' | 'do' | 'st' | 'sd' | 'a' | 'f' | 'g' | '3d' | 'soft3d' | 'duotone' | 'badge';
type Weight = 'thin' | 'regular' | 'bold' | 't' | 'r' | 'b' | number;
type Corners = 'round' | 'sharp' | 'r' | 's';

/** Every option has a long and a short name. A long name wins if both are given. Other props (testID, onPress…) go to the SVG view. */
export interface TeqonProps extends Omit<SvgProps, 'style' | 'color' | 'width' | 'height'> {
  /** Look: 'line' (default), 'mono', 'solid', 'duo', 'duo-outline', 'sticker', 'sticker-duo', 'aurora', 'frost' or 'gel'. Short: v */
  variant?: Variant; v?: Variant;
  /** The look as a word ('gel'), or a React Native style object for the view. */
  style?: Variant | StyleProp<ViewStyle>;
  /** Put the icon on a rounded tile. Short: t */
  tile?: boolean; t?: boolean;
  /** Points. Default 24. Short: sz */
  size?: number | string; sz?: number | string;
  /** Main colour: a hex code like '#011B33', a colour name or rgb(). Short: p */
  primary?: string; p?: string;
  /** Same as primary, the React Native way. primary wins if both are given. */
  color?: string;
  /** Accent colour. Short: s */
  secondary?: string; s?: string;
  /** Short: w */
  weight?: Weight; w?: Weight;
  /** Short: c */
  corners?: Corners; c?: Corners;
  /** Label read out by screen readers. Without one, the icon is hidden from them. Short: l */
  title?: string; l?: string;
}
export type TeqonComponent = FunctionComponent<TeqonProps>;
/** A component for an icon picked by name. Loads the whole set. */
export declare function createTeqon(name: TeqonName | (string & {})): TeqonComponent;

/** Any icon by name. Short: <Ti n="wallet" v="g" t />. Long: <Teqon name="wallet" variant="gel" tile /> */
export type NamedTeqonProps = TeqonProps & ({ name: TeqonName | (string & {}); n?: string } | { n: TeqonName | (string & {}); name?: string });
export declare const Teqon: FunctionComponent<NamedTeqonProps>;
export declare const Ti: typeof Teqon;
