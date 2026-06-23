import { DeviceType, clamp } from './breakpoints';

/**
 * icons.ts
 * ----------------------------------------------------------------------------
 * Icon sizes are the #1 place naive "scale everything by width" math goes
 * wrong — a linear scale makes icons look tiny on an iPhone SE and cartoonish
 * on an iPad. Instead we use named tokens with a *capped* growth curve per
 * device bucket, the same approach Instagram/Airbnb use for their icon sets.
 */
export const ICON_SIZES_BASE = {
  xs: 14,
  sm: 18,
  md: 22,
  lg: 28,
  xl: 36,
  xxl: 48,
} as const;

export type IconToken = keyof typeof ICON_SIZES_BASE;

const DEVICE_ICON_MULTIPLIER: Record<DeviceType, number> = {
  compact: 0.93,
  standard: 1,
  plus: 1.05,
  tablet: 1.25,
};

export function resolveIconSizes(deviceType: DeviceType): Record<IconToken, number> {
  const multiplier = DEVICE_ICON_MULTIPLIER[deviceType];
  const resolved = {} as Record<IconToken, number>;
  (Object.keys(ICON_SIZES_BASE) as IconToken[]).forEach((key) => {
    const base = ICON_SIZES_BASE[key];
    resolved[key] = Math.round(clamp(base * multiplier, base * 0.85, base * 1.35));
  });
  return resolved;
}

/** Static export at the `standard` bucket — safe for use outside React. */
export const icons = ICON_SIZES_BASE;
