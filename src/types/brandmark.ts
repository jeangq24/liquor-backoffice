import type { HTMLAttributes } from 'react';

export type BrandVariant = 'isotipo' | 'logo';

export interface BrandMarkProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {

  variant?: BrandVariant;
  height?: number;
  label?: string;
}