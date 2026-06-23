import { useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDeviceType } from './useDeviceType';
import { useSpacing } from './useSpacing';
import { HEADER_MIN_HEIGHT, SCREEN_HPADDING } from '../../theme/layout';

export interface ResponsiveHeaderResult {
  /** Floor for the header's height — content is free to grow taller, it just won't be shorter than this. Never use as a fixed `height`. */
  minHeight: number;
  /** Top padding that clears the status bar / notch / Dynamic Island. */
  paddingTop: number;
  /** Horizontal padding consistent with the rest of the screen's content. */
  horizontalPadding: number;
}

/**
 * useResponsiveHeader()
 * ----------------------------------------------------------------------------
 * Replaces the old pattern of a hardcoded `height: sHeight(300)` on the
 * header `ImageBackground`, which either clipped content on small phones
 * (text wraps to 2 lines → overflow) or left awkward empty space on
 * tablets. Pair this with `minHeight` (not `height`) on a flex container so
 * the header sizes itself to its actual content, with a sane floor.
 *
 *   const header = useResponsiveHeader();
 *   <ImageBackground style={{ minHeight: header.minHeight, paddingTop: header.paddingTop }}>
 */
export function useResponsiveHeader(): ResponsiveHeaderResult {
  const insets = useSafeAreaInsets();
  const { deviceType } = useDeviceType();
  const spacing = useSpacing();

  return useMemo(
    () => ({
      minHeight: HEADER_MIN_HEIGHT[deviceType] + insets.top,
      paddingTop: insets.top + spacing.sm,
      horizontalPadding: SCREEN_HPADDING[deviceType],
    }),
    [deviceType, insets.top, spacing.sm],
  );
}
