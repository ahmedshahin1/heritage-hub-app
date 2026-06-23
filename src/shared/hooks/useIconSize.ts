import { useMemo } from 'react';
import { useDeviceType } from './useDeviceType';
import { resolveIconSizes, IconToken } from '../../theme/icons';

/**
 * useIconSize()
 * ----------------------------------------------------------------------------
 * Returns the icon size scale resolved for the current device, e.g.
 * `{ xs: 14, sm: 18, md: 22, lg: 28, xl: 36, xxl: 48 }` (values shift slightly
 * per device bucket — see theme/icons.ts). Use named tokens instead of
 * passing raw numbers to `<Ionicons size={...} />`.
 *
 *   const iconSize = useIconSize();
 *   <Ionicons name="search" size={iconSize.md} />
 */
export function useIconSize(): Record<IconToken, number> {
  const { deviceType } = useDeviceType();
  return useMemo(() => resolveIconSizes(deviceType), [deviceType]);
}
