import { useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDeviceType } from './useDeviceType';
import { useSpacing } from './useSpacing';
import { SCREEN_HPADDING, MAX_CONTENT_WIDTH } from '../../theme/layout';

export interface UseSafeLayoutOptions {
  /**
   * Pass the value from `useBottomTabBarHeight()` when the screen lives
   * inside a bottom tab navigator. Omit it for screens that aren't (auth,
   * quiz, modals) — `useBottomTabBarHeight()` itself should only be called
   * from a screen that is actually mounted under a tab navigator.
   */
  tabBarHeight?: number;
  /** Extra breathing room below the tab-bar-safe area, defaults to spacing.md. */
  extraBottomPadding?: number;
}

export interface SafeLayoutResult {
  /** Bottom padding that clears both the tab bar AND the device's home-indicator / gesture area — fixes "content overlaps tab bar". */
  contentBottomPadding: number;
  /** Horizontal padding consistent across the screen. */
  horizontalPadding: number;
  /** Use as `maxWidth` + `alignSelf: 'center'` so tablet/landscape layouts don't stretch content edge-to-edge forever. */
  contentMaxWidth: number;
  insetTop: number;
  insetBottom: number;
}

/**
 * useSafeLayout()
 * ----------------------------------------------------------------------------
 * One hook to answer "how much padding do I need so my content clears the
 * status bar, the home indicator, AND the bottom tab bar, on every device?"
 * Centralizes the `tabBarHeight + insets.bottom` math that used to be
 * copy-pasted (slightly differently) into every screen.
 */
export function useSafeLayout(options: UseSafeLayoutOptions = {}): SafeLayoutResult {
  const insets = useSafeAreaInsets();
  const { deviceType } = useDeviceType();
  const spacing = useSpacing();
  const extraBottomPadding = options.extraBottomPadding ?? spacing.md;

  return useMemo(
    () => ({
      contentBottomPadding: (options.tabBarHeight ?? 0) + insets.bottom + extraBottomPadding,
      horizontalPadding: SCREEN_HPADDING[deviceType],
      contentMaxWidth: MAX_CONTENT_WIDTH,
      insetTop: insets.top,
      insetBottom: insets.bottom,
    }),
    [options.tabBarHeight, insets.bottom, insets.top, extraBottomPadding, deviceType],
  );
}
