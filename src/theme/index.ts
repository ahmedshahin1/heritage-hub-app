export * from './breakpoints';
export * from './spacing';
export * from './typography';
export * from './icons';
export * from './radius';
export * from './elevation';
export * from './colors';
export * from './layout';

import { spacing } from './spacing';
import { typography } from './typography';
import { icons } from './icons';
import { radius } from './radius';
import { elevation } from './elevation';
import { colors } from './colors';
import * as layout from './layout';

/**
 * Static, unscaled theme object — convenient for quick imports in places
 * that can't use hooks (e.g. module-level StyleSheet.create defaults).
 * Inside components/screens, prefer the `useSpacing` / `useTypography` /
 * `useDeviceType` hooks, which return values already resolved for the
 * current device.
 */
export const theme = {
  spacing,
  typography,
  icons,
  radius,
  elevation,
  colors,
  layout,
};

export default theme;
