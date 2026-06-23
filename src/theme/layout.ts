import { DeviceType } from './breakpoints';

/**
 * layout.ts
 * ----------------------------------------------------------------------------
 * Structural layout tokens that aren't quite "spacing" but still shouldn't be
 * hardcoded inline: tab bar height, minimum touch target, default grid
 * column counts, and a header *minimum* height (content can grow taller than
 * this — it is a floor, not a fixed box, which is what made the old header
 * implementation fight with the negative-margin hack).
 */

/** Apple HIG / Material minimum touch target, in dp. Never go below this for any pressable element. */
export const MIN_TOUCH_TARGET = 44;

export const TAB_BAR_BASE_HEIGHT: Record<DeviceType, number> = {
  compact: 54,
  standard: 60,
  plus: 64,
  tablet: 76,
};

export const HEADER_MIN_HEIGHT: Record<DeviceType, number> = {
  compact: 220,
  standard: 240,
  plus: 252,
  tablet: 280,
};

/** Default number of grid columns for card lists (Home / Explore monument grids). */
export const GRID_COLUMNS: Record<DeviceType, number> = {
  compact: 2,
  standard: 2,
  plus: 2,
  tablet: 4,
};

/** Default number of grid columns when the tablet is rotated to landscape. */
export const GRID_COLUMNS_LANDSCAPE_TABLET = 5;

/** Horizontal screen padding applied to scroll containers. */
export const SCREEN_HPADDING: Record<DeviceType, number> = {
  compact: 16,
  standard: 20,
  plus: 22,
  tablet: 40,
};

/** Caps content width on very wide screens (tablets/landscape) so text/cards don't stretch edge-to-edge forever. */
export const MAX_CONTENT_WIDTH = 1100;
