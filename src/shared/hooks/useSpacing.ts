import { useMemo } from 'react';
import { useDeviceType } from './useDeviceType';
import { resolveSpacing, SpacingToken } from '../../theme/spacing';

/**
 * useSpacing()
 * ----------------------------------------------------------------------------
 * Returns the spacing scale resolved for the current device, e.g.
 * `{ xxs: 4, xs: 8, sm: 12, md: 16, ... }`. Replaces hardcoded margins:
 *
 *   BAD:  marginTop: 150
 *   GOOD: const spacing = useSpacing(); ... marginTop: spacing.xxxl
 */
export function useSpacing(): Record<SpacingToken, number> {
  const { deviceType } = useDeviceType();
  return useMemo(() => resolveSpacing(deviceType), [deviceType]);
}
