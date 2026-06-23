import { DeviceType, DEVICE_MULTIPLIERS, clamp } from './breakpoints';

/**
 * spacing.ts
 * ----------------------------------------------------------------------------
 * Base spacing scale (in dp, at the `standard` device bucket). Every margin,
 * padding, and gap in the app should come from this scale — never a raw
 * number typed inline in a component.
 *
 *   BAD:  marginTop: 150
 *   GOOD: marginTop: spacing.xxxl
 */
export const SPACING_BASE = {
  none: 0,
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 56,
} as const;

export type SpacingToken = keyof typeof SPACING_BASE;

/**
 * Resolves the full spacing scale for a given device type. Tablets get a
 * gentle multiplier so layouts breathe instead of looking like a stretched
 * phone screen; compact phones get a slight reduction so chrome doesn't eat
 * the limited width.
 */
export function resolveSpacing(deviceType: DeviceType): Record<SpacingToken, number> {
  const multiplier = DEVICE_MULTIPLIERS[deviceType];
  const resolved = {} as Record<SpacingToken, number>;
  (Object.keys(SPACING_BASE) as SpacingToken[]).forEach((key) => {
    const base = SPACING_BASE[key];
    if (base === 0) {
      resolved[key] = 0;
      return;
    }
    // Clamp so spacing never collapses to near-zero or balloons absurdly.
    resolved[key] = Math.round(clamp(base * multiplier, base * 0.75, base * 1.5));
  });
  return resolved;
}

/** Static export at the `standard` bucket — safe for use outside React (e.g. StyleSheet.create at module scope). */
export const spacing = SPACING_BASE;
