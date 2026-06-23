import { Platform } from 'react-native';

/**
 * elevation.ts
 * ----------------------------------------------------------------------------
 * Cross-platform elevation system. iOS uses shadow* props, Android uses the
 * `elevation` prop — mixing both ad hoc (as the old MonumentCard/GameLaunchCard
 * styles did) leads to shadows that look subtly different per platform. These
 * presets keep that single decision in one place.
 *
 * Usage:  style={[styles.card, elevation.level2]}
 */
const buildShadow = (
  level: number,
  opacity: number,
  radiusPx: number,
  offsetY: number,
) =>
  Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOpacity: opacity,
      shadowRadius: radiusPx,
      shadowOffset: { width: 0, height: offsetY },
    },
    android: {
      elevation: level,
    },
    default: {
      elevation: level,
      shadowColor: '#000000',
      shadowOpacity: opacity,
      shadowRadius: radiusPx,
      shadowOffset: { width: 0, height: offsetY },
    },
  });

export const elevation = {
  level0: { elevation: 0 },
  level1: buildShadow(2, 0.05, 5, 2), // subtle — list rows, chips
  level2: buildShadow(4, 0.1, 12, 4), // cards
  level3: buildShadow(8, 0.15, 16, 6), // menus, sheets, sticky headers
  level4: buildShadow(12, 0.18, 24, 8), // modals, floating buttons
} as const;

export type ElevationToken = keyof typeof elevation;
