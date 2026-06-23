import { useWindowDimensions, PixelRatio } from 'react-native';
import { getDeviceType, isTabletSize, getOrientation, DeviceType } from '../../theme/breakpoints';

export interface DeviceTypeInfo {
  width: number;
  height: number;
  deviceType: DeviceType;
  isTablet: boolean;
  isCompact: boolean;
  isStandard: boolean;
  isPlus: boolean;
  orientation: 'portrait' | 'landscape';
  isLandscape: boolean;
  pixelDensity: number;
}

/**
 * useDeviceType()
 * ----------------------------------------------------------------------------
 * The single hook every component should call to ask "what kind of screen am
 * I rendering on?". Reacts live to rotation, foldables, and Android
 * split-screen resizing because it's built on `useWindowDimensions` rather
 * than the static `Dimensions.get()` snapshot.
 *
 *   const { deviceType, isTablet, isLandscape } = useDeviceType();
 */
export function useDeviceType(): DeviceTypeInfo {
  const { width, height } = useWindowDimensions();
  const deviceType = getDeviceType(width, height);
  const orientation = getOrientation(width, height);

  return {
    width,
    height,
    deviceType,
    isTablet: isTabletSize(width, height),
    isCompact: deviceType === 'compact',
    isStandard: deviceType === 'standard',
    isPlus: deviceType === 'plus',
    orientation,
    isLandscape: orientation === 'landscape',
    pixelDensity: PixelRatio.get(),
  };
}
