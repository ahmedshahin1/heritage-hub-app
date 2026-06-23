import { useMemo } from 'react';
import { useDeviceType } from './useDeviceType';
import { useSpacing } from './useSpacing';
import { GRID_COLUMNS, GRID_COLUMNS_LANDSCAPE_TABLET, SCREEN_HPADDING, MAX_CONTENT_WIDTH } from '../../theme/layout';

export interface UseResponsiveCardOptions {
  /** Force a specific column count instead of the device-type default. */
  columns?: number;
  /** Gap between cards, in dp. Defaults to spacing.md. */
  gap?: number;
  /** Horizontal padding of the scroll container, in dp. Defaults to theme.layout.SCREEN_HPADDING for the device. */
  horizontalPadding?: number;
  /** Floor for card width — if the computed width would go below this, columns are reduced. */
  minCardWidth?: number;
}

export interface ResponsiveCardResult {
  columns: number;
  cardWidth: number;
  gap: number;
  horizontalPadding: number;
}

/**
 * useResponsiveCard()
 * ----------------------------------------------------------------------------
 * Computes a grid card's width from *actual available space* instead of a
 * hardcoded pixel value (`width: 165`). This is what fixes:
 *  - cards with inconsistent proportions between an iPhone SE and an iPad
 *  - 2-column grids on a tablet looking like two postage stamps surrounded
 *    by empty space (columns auto step up to 4 on tablets, 5 in landscape)
 *
 *   const { columns, cardWidth, gap } = useResponsiveCard();
 *   <FlashList numColumns={columns} ... />
 *   <View style={{ width: cardWidth }}> ... </View>
 */
export function useResponsiveCard(options: UseResponsiveCardOptions = {}): ResponsiveCardResult {
  const { width, deviceType, isTablet, isLandscape } = useDeviceType();
  const spacing = useSpacing();

  return useMemo(() => {
    const horizontalPadding = options.horizontalPadding ?? SCREEN_HPADDING[deviceType];
    const gap = options.gap ?? spacing.md;

    let columns = options.columns ?? GRID_COLUMNS[deviceType];
    if (isTablet && isLandscape && !options.columns) {
      columns = GRID_COLUMNS_LANDSCAPE_TABLET;
    }

    const usableWidth = Math.min(width, MAX_CONTENT_WIDTH) - horizontalPadding * 2;
    let cardWidth = (usableWidth - gap * (columns - 1)) / columns;

    // If a minimum card width is supplied and the grid would violate it,
    // reduce columns instead of letting cards shrink below legibility.
    if (options.minCardWidth) {
      while (columns > 1 && cardWidth < options.minCardWidth) {
        columns -= 1;
        cardWidth = (usableWidth - gap * (columns - 1)) / columns;
      }
    }

    return { columns, cardWidth: Math.floor(cardWidth), gap, horizontalPadding };
  }, [width, deviceType, isTablet, isLandscape, spacing.md, options.columns, options.gap, options.horizontalPadding, options.minCardWidth]);
}
