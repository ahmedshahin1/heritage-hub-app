import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  LayoutChangeEvent,
} from 'react-native';
import { SearchBar } from './SearchBar';
import { HeaderMenu } from './HeaderMenu';
import { PILL_DIAMETER, PILL_LABEL_BLOCK } from './CategoryPill';
import { useResponsiveHeader } from '../../../shared/hooks/useResponsiveHeader';
import { useSpacing } from '../../../shared/hooks/useSpacing';
import { useTypography } from '../../../shared/hooks/useTypography';
import { useDeviceType } from '../../../shared/hooks/useDeviceType';
import { useSafeLayout } from '../../../shared/hooks/useSafeLayout';
import { useResponsiveCard } from '../../../shared/hooks/useResponsiveCard';
import { radius } from '../../../theme/radius';
import { colors } from '../../../theme/colors';

interface ExploreHeaderProps {
  title: string;
  searchValue: string;
  onSearchChange: (text: string) => void;
  /** Section heading ("Categories" / "Destinations") rendered as plain white
   *  text directly on the natural photo — no dark overlay behind it — sitting
   *  just above the floating icon row, exactly like the reference. */
  sectionLabel?: string;
  /** The category pills / filter chips, rendered inside the floating band. */
  children: React.ReactNode;
}

/**
 * ExploreHeader (reference redesign)
 * ----------------------------------------------------------------------------
 * Shared by HomeScreen and ExploreScreen.
 *
 * WHAT CHANGED vs. the previous version, and why:
 *
 * 1. NO DARK OVERLAY. The old header painted a two-stop translucent scrim
 *    (scrimTop + scrimBottom) over the photo so white text on top of it would
 *    stay legible. The reference design wants the background image visible and
 *    natural, so both scrim layers are gone. Nothing is rendered directly on a
 *    dark layer anymore.
 *
 * 2. CATEGORY ICONS ARE A FLOATING BAND, NOT IN-IMAGE PILLS. The hero image
 *    holds the logo, title, search bar and the (white, un-dimmed) section
 *    heading. The category circles themselves are a separate "floating band"
 *    that straddles the bottom edge of the image: the top half of each circle
 *    overlaps the photo, and each label renders BELOW its circle on the light
 *    content background. That icon+label band is what creates the smooth
 *    transition between the hero image and the content area, like the
 *    reference.
 *
 * 3. NO NEGATIVE-MARGIN / MAGIC-NUMBER HACKS. The overlap is not faked with a
 *    device-tuned negative margin. Instead we:
 *      - measure the real rendered height of the hero image via onLayout
 *        (`imageHeight`) and the band's own height (`bandHeight`),
 *      - absolutely position the band so its vertical centre lands exactly on
 *        the image's bottom edge (`top = imageHeight - bandHeight/2`), which
 *        makes both tall icon+label columns and short text chips straddle the
 *        seam correctly,
 *      - reserve the matching light-background space below the image with a
 *        normal-flow spacer (`overhang = bandHeight/2 + breathing`),
 *      - and lift the band above the photo with `zIndex` + per-pill elevation.
 *    All of those values derive from real tokens (PILL_DIAMETER,
 *    PILL_LABEL_BLOCK, spacing) or live measurements, so the layout is correct
 *    on every device bucket and orientation without per-screen tuning.
 *
 * 4. EDGE-TO-EDGE BLEED PRESERVED. Because this renders as the FlashList's
 *    ListHeaderComponent it inherits the list's horizontal content padding.
 *    We cancel that with a negative horizontal margin on the OUTER wrapper
 *    only (a single derived value, not a layout hack), so the hero photo spans
 *    true edge-to-edge while the inner content keeps its own padding.
 */
export const ExploreHeader = ({ title, searchValue, onSearchChange, sectionLabel, children }: ExploreHeaderProps) => {
  const header = useResponsiveHeader();
  const spacing = useSpacing();
  const type = useTypography();
  const { isTablet, deviceType } = useDeviceType();
  const safeLayout = useSafeLayout();
  const { gap } = useResponsiveCard({ minCardWidth: 140 });

  // Cancels the list's inherited horizontal content padding so the hero photo
  // bleeds edge-to-edge.
  const bleed = safeLayout.horizontalPadding - gap / 2;

  // Token-derived buffer of clear photo reserved below the search bar, so the
  // top of the floating band overlaps real artwork — never the search bar.
  const diameter = PILL_DIAMETER[deviceType];
  const heroBottomBuffer = diameter / 2 + spacing.sm;

  // Measure the real hero-image height so the band can sit exactly on its
  // bottom edge. Seed with the responsive minHeight so there's no first-frame
  // flicker before onLayout fires.
  const [imageHeight, setImageHeight] = useState(header.minHeight);
  const onHeroLayout = (e: LayoutChangeEvent) => {
    const h = e.nativeEvent.layout.height;
    if (h > 0 && Math.abs(h - imageHeight) > 0.5) setImageHeight(h);
  };

  // Measure the band's own height so we can centre it on the image's bottom
  // edge regardless of what it contains — tall icon+label columns (Home) or
  // short text filter chips (Explore). Centring the band on the seam makes the
  // circles/chips straddle the edge while their labels fall on the light
  // background. Seed with the tallest expected case (circle + label) to avoid
  // a first-frame jump.
  const [bandHeight, setBandHeight] = useState(diameter + PILL_LABEL_BLOCK);
  const onBandLayout = (e: LayoutChangeEvent) => {
    const h = e.nativeEvent.layout.height;
    if (h > 0 && Math.abs(h - bandHeight) > 0.5) setBandHeight(h);
  };

  // Band centre sits on the seam; bottom half + breathing room is reserved on
  // the light background below the image. No negative margins, no magic
  // numbers — everything derives from measured/tokenised values.
  const bandTop = imageHeight - bandHeight / 2;
  const overhang = bandHeight / 2 + spacing.md;

  return (
    <View style={[styles.wrapper, { marginHorizontal: -bleed }]}>
      <ImageBackground
        source={require('../../../../assets/Home/homeBackgroundHeader.png')}
        onLayout={onHeroLayout}
        style={[styles.hero, { minHeight: header.minHeight, paddingTop: header.paddingTop }]}
        imageStyle={styles.heroImage}
        resizeMode="cover"
      >
        <View
          style={[
            styles.logoContainer,
            { paddingHorizontal: header.horizontalPadding, gap: spacing.sm, marginBottom: spacing.md },
          ]}
        >
          <Image
            source={require('../../../../assets/splash/splash logo.png')}
            style={{ width: isTablet ? 56 : 44, height: isTablet ? 56 : 44 }}
            resizeMode="contain"
          />
          <Text
            style={[styles.screenTitle, { fontSize: type.display.fontSize, lineHeight: type.display.lineHeight }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          <HeaderMenu />
        </View>

        <SearchBar value={searchValue} onChangeText={onSearchChange} />

        {/* "Categories" / "Destinations" heading — plain white text on the
            natural photo (NO overlay layer), just above the floating row. */}
        {sectionLabel ? (
          <Text
            style={[
              styles.sectionLabel,
              { fontSize: type.h2.fontSize, paddingHorizontal: header.horizontalPadding + bleed },
            ]}
            numberOfLines={1}
          >
            {sectionLabel}
          </Text>
        ) : null}

        {/* Reserve clear photo behind the TOP half of the floating band so it
            overlaps real artwork, not the search bar. */}
        <View style={{ height: heroBottomBuffer }} pointerEvents="none" />
      </ImageBackground>

      {/* Light-background spacer that holds the BOTTOM half of the band plus
          the labels — this is the smooth hero→content transition zone. */}
      <View style={{ height: overhang }} />

      {/* Floating category band: its vertical centre sits exactly on the
          image's bottom edge (top = imageHeight - bandHeight/2), so circles /
          chips straddle the seam while labels land on the light background. */}
      <View
        style={[
          styles.categoryBand,
          { top: bandTop, paddingHorizontal: header.horizontalPadding + bleed },
        ]}
        pointerEvents="box-none"
        onLayout={onBandLayout}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.bandContent}
        >
          {children}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    backgroundColor: colors.background,
  },
  hero: {
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  heroImage: {
    // Soften the bottom corners so the photo reads as a hero card the icons
    // tuck under, instead of a hard rectangle.
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  screenTitle: {
    flex: 1,
    fontWeight: '800',
    color: colors.textOnDark,
    letterSpacing: 0.2,
    // Subtle legibility lift for the title over a natural (un-dimmed) photo —
    // a text shadow, NOT a full overlay layer.
    textShadowColor: 'rgba(0, 0, 0, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  sectionLabel: {
    fontWeight: '800',
    color: colors.textOnDark,
    letterSpacing: 0.3,
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  categoryBand: {
    position: 'absolute',
    start: 0,
    end: 0,
    zIndex: 10,
  },
  bandContent: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
});
