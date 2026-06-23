/**
 * radius.ts
 * ----------------------------------------------------------------------------
 * Border-radius scale. Kept simple and mostly device-independent — large
 * radii (cards, sheets) get a tiny bump on tablets so proportions still read
 * correctly next to bigger imagery, everything else stays constant so
 * corner-rounding doesn't visually "wobble" between devices.
 */
export const radius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 999,
} as const;

export type RadiusToken = keyof typeof radius;

export function resolveRadius(isTablet: boolean): Record<RadiusToken, number> {
  if (!isTablet) return radius;
  return {
    ...radius,
    lg: 18,
    xl: 24,
    xxl: 32,
  };
}
