import { Dimensions, PixelRatio, useWindowDimensions, Platform } from 'react-native';
import {
  GUIDELINE_BASE_WIDTH,
  GUIDELINE_BASE_HEIGHT,
  getDeviceType,
  isTabletSize,
  getOrientation,
  DeviceType,
} from '../../theme/breakpoints';

/**
 * responsive.ts
 * ----------------------------------------------------------------------------
 * Low-level responsive engine. This is the one file allowed to talk to
 * `Dimensions` / `useWindowDimensions` / `PixelRatio` directly — every other
 * file in the app (components, hooks, screens) should consume the resolved
 * values from here (or, preferably, the higher-level hooks in
 * `src/shared/hooks`) instead of querying device dimensions itself.
 *
 * Backward compatibility note:
 * `useResponsive()` is used by ~30 existing screens/components across the
 * app. Its original return shape (`sWidth`, `sHeight`, `sFont`,
 * `screenWidth`, `screenHeight`, `isSmallDevice`) is preserved unchanged so
 * none of that code breaks. New fields (deviceType, isTablet, orientation,
 * pixelDensity, moderate scalers, insets-free helpers) are additive.
 */

const { width: INITIAL_WIDTH, height: INITIAL_HEIGHT } = Dimensions.get('window');

/**
 * Static scaling functions for one-off calculations outside of components.
 * Note: These do not update automatically on orientation or foldable state
 * changes — prefer `useResponsive()` (or the `useSpacing`/`useTypography`/
 * `useDeviceType` hooks) inside components.
 */
export const scaleWidth = (size: number) =>
  PixelRatio.roundToNearestPixel((INITIAL_WIDTH / GUIDELINE_BASE_WIDTH) * size);

export const scaleHeight = (size: number) =>
  PixelRatio.roundToNearestPixel((INITIAL_HEIGHT / GUIDELINE_BASE_HEIGHT) * size);

/**
 * Moderate scale for fonts to prevent them from becoming too large on Pro Max
 * / tablet devices. factor = 0.5 means it grows at half the rate of the
 * screen width.
 */
export const scaleFont = (size: number, factor = 0.5) =>
  size + (scaleWidth(size) - size) * factor;

/**
 * Generic moderate scale for non-font values (icon sizes, radii, offsets)
 * that shouldn't grow 1:1 with screen width. Defaults to a gentler factor
 * than font scaling since icons/touch targets need tighter bounds.
 */
export const moderateScale = (size: number, width: number, factor = 0.4) => {
  const ratio = width / GUIDELINE_BASE_WIDTH;
  return size + (size * ratio - size) * factor;
};

export interface ResponsiveApi {
  // --- Original API (kept stable for ~30 existing call sites) ---
  sWidth: (size: number) => number;
  sHeight: (size: number) => number;
  sFont: (size: number, factor?: number) => number;
  screenWidth: number;
  screenHeight: number;
  isSmallDevice: boolean;

  // --- Extended API ---
  deviceType: DeviceType;
  isTablet: boolean;
  isCompact: boolean;
  isPlus: boolean;
  orientation: 'portrait' | 'landscape';
  isLandscape: boolean;
  pixelDensity: number;
  /** Moderate (capped) scale — use for icons/offsets instead of linear sWidth(). */
  sModerate: (size: number, factor?: number) => number;
}

/**
 * Hook version of responsive utilities that updates when screen dimensions
 * change (rotation, foldable unfold/fold, split-screen resize on tablets).
 * Recommended for use within Functional Components.
 */
export const useResponsive = (): ResponsiveApi => {
  const { width, height } = useWindowDimensions();

  const sWidth = (size: number) =>
    PixelRatio.roundToNearestPixel((width / GUIDELINE_BASE_WIDTH) * size);

  const sHeight = (size: number) =>
    PixelRatio.roundToNearestPixel((height / GUIDELINE_BASE_HEIGHT) * size);

  const sFont = (size: number, factor = 0.5) =>
    size + (sWidth(size) - size) * factor;

  const sModerate = (size: number, factor = 0.4) =>
    size + (sWidth(size) - size) * factor;

  const deviceType = getDeviceType(width, height);
  const isTablet = isTabletSize(width, height);
  const orientation = getOrientation(width, height);

  return {
    sWidth,
    sHeight,
    sFont,
    screenWidth: width,
    screenHeight: height,
    isSmallDevice: width < 375,

    deviceType,
    isTablet,
    isCompact: deviceType === 'compact',
    isPlus: deviceType === 'plus',
    orientation,
    isLandscape: orientation === 'landscape',
    pixelDensity: PixelRatio.get(),
    sModerate,
  };
};

/** Re-exported so consumers don't need to remember whether device-type logic lives in theme/ or here. */
export { getDeviceType, isTabletSize, getOrientation };
export type { DeviceType };
