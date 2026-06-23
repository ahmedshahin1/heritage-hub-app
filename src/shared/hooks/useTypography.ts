import { useMemo } from 'react';
import { useDeviceType } from './useDeviceType';
import { resolveTypography, TypeStyle, TypeToken } from '../../theme/typography';
import { GUIDELINE_BASE_WIDTH } from '../../theme/breakpoints';

/**
 * useTypography()
 * ----------------------------------------------------------------------------
 * Returns the full type scale resolved for the current device width, e.g.
 * `{ h1: { fontSize, lineHeight, fontWeight }, body: {...}, ... }`.
 *
 * This is what the <Typography> component uses internally, but any screen
 * can call it directly for one-off text that doesn't go through that
 * component.
 */
export function useTypography(): Record<TypeToken, TypeStyle> {
  const { width, deviceType } = useDeviceType();
  const widthRatio = width / GUIDELINE_BASE_WIDTH;
  return useMemo(() => resolveTypography(widthRatio, deviceType), [widthRatio, deviceType]);
}
