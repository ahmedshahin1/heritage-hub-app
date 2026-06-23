/**
 * breakpoints.ts
 * ----------------------------------------------------------------------------
 * Single source of truth for "how wide/tall is this device" classification.
 * Every other token file (spacing, typography, icons, layout) reads from the
 * DeviceType returned here instead of re-deriving its own width checks.
 *
 * Buckets (logical pixels / dp, i.e. what RN gives you from Dimensions):
 *  - compact  : width < 375   → iPhone SE (1st/2nd/3rd gen @320-375), small Android phones
 *  - standard : 375 – 430     → iPhone 13 mini / 14 / 15 / 16 Pro, mid-range Android
 *  - plus     : > 430         → iPhone 16 Pro Max, large Android phablets
 *  - tablet   : shortest side >= 600 → iPads, Android tablets (any orientation)
 *
 * We classify tablets using the *shortest* side (not raw width) so a tablet
 * held in landscape doesn't get misclassified as a giant phone, and a phone
 * rotated to landscape doesn't get misclassified as a tablet.
 */

export type DeviceType = 'compact' | 'standard' | 'plus' | 'tablet';

export const BREAKPOINTS = {
  compact: 0,
  standard: 375,
  plus: 431,
  tablet: 600, // shortest-side threshold
} as const;

/** Reference design width every static (non-hook) scale calculation is based on. */
export const GUIDELINE_BASE_WIDTH = 375;
/** Reference design height every static (non-hook) scale calculation is based on. */
export const GUIDELINE_BASE_HEIGHT = 812;

export function getDeviceType(width: number, height: number): DeviceType {
  const shortestSide = Math.min(width, height);
  if (shortestSide >= BREAKPOINTS.tablet) return 'tablet';
  if (width < BREAKPOINTS.standard) return 'compact';
  if (width <= BREAKPOINTS.plus - 1) return 'standard';
  return 'plus';
}

export function isTabletSize(width: number, height: number): boolean {
  return Math.min(width, height) >= BREAKPOINTS.tablet;
}

export function getOrientation(width: number, height: number): 'portrait' | 'landscape' {
  return height >= width ? 'portrait' : 'landscape';
}

/**
 * Per-device-type multipliers used by the spacing/typography/icon scales.
 * Kept centralized so design tweaks ("tablets should breathe a bit more")
 * happen in exactly one place.
 */
export const DEVICE_MULTIPLIERS: Record<DeviceType, number> = {
  compact: 0.92,
  standard: 1,
  plus: 1.06,
  tablet: 1.3,
};

/** Clamp helper shared by every scale function in the theme layer. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
