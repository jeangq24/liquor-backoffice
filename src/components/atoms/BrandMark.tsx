import React, { memo, useMemo } from 'react';
import type { BrandMarkProps, BrandVariant } from '@/types/brandmark';

const rawBrandAssets = import.meta.glob('/src/assets/brand/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const brandSvgMap: Partial<Record<BrandVariant, string>> = Object.fromEntries(
  Object.entries(rawBrandAssets).flatMap(([filePath, svg]) => {
    const baseName = filePath.split('/').pop()?.replace(/\.svg$/i, '');
    if (baseName === 'isotipo' || baseName === 'logo') {
      return [[baseName, svg]];
    }
    return [];
  })
);

function normalizeHeight(value: number | undefined, fallback = 32): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return fallback;
  }
  return Math.round(value);
}

function prepareBrandSvg(rawSvg: string, heightPx: number): string {
  return rawSvg.replace(/<svg\b([^>]*)>/i, (_, attrs: string) => {
    const withoutDimensions = attrs
      .replace(/\s(?:width|height)="[^"]*"/gi, '')
      .trim();

    return `<svg ${withoutDimensions} height="${heightPx}" style="height:${heightPx}px;width:auto;display:block;">`;
  });
}

export const BrandMark: React.FC<BrandMarkProps> = memo(
  ({
    variant = 'logo',
    height = 32,
    label,
    className = '',
    style,
    ...rest
  }) => {
    const heightPx = normalizeHeight(height, 32);

    const normalizedSvg = useMemo(() => {
      const sourceSvg = brandSvgMap[variant];
      if (!sourceSvg) return null;
      return prepareBrandSvg(sourceSvg, heightPx);
    }, [variant, heightPx]);

    if (!normalizedSvg) {
      return null;
    }

    const accessibilityProps = label
      ? {
          role: 'img' as const,
          'aria-label': label,
        }
      : {
          'aria-hidden': true as const,
        };

    return (
      <span
        className={`inline-flex shrink-0 items-center select-none ${className}`.trim()}
        style={{ minHeight: heightPx, ...style }}
        {...accessibilityProps}
        {...rest}
        dangerouslySetInnerHTML={{ __html: normalizedSvg }}
      />
    );
  }
);

BrandMark.displayName = 'BrandMark';