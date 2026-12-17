import type { ForwardRefExoticComponent, HTMLAttributes, RefAttributes } from 'react';
export interface TeqonProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'title'> {
  size?: number;
  primary?: string;
  secondary?: string;
  variant?: 'duotone' | 'mono' | 'badge' | 'soft3d';
  weight?: 'thin' | 'regular' | 'bold' | number;
  corners?: 'round' | 'sharp';
  title?: string;
}
export type TeqonComponent = ForwardRefExoticComponent<TeqonProps & RefAttributes<HTMLSpanElement>>;
export declare function make(name: string): TeqonComponent;
