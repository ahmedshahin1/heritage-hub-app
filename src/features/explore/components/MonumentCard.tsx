import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Monument } from '../api/exploreService';
import { useSpacing } from '../../../shared/hooks/useSpacing';
import { useTypography } from '../../../shared/hooks/useTypography';
import { useIconSize } from '../../../shared/hooks/useIconSize';
import { useResponsiveCard } from '../../../shared/hooks/useResponsiveCard';
import { radius } from '../../../theme/radius';
import { elevation } from '../../../theme/elevation';
import { colors } from '../../../theme/colors';

interface MonumentCardProps {
  monument: Monument;
  onPress: () => void;
  onFavorite: () => void;
  /** Card width computed by the parent grid (via useResponsiveCard). Falls back to an internal calculation if omitted, so the component is still safe to use standalone. */
  width?: number;
}

/**
 * Previously: `width: sWidth(165), height: sHeight(200)` — two independent
 * linear scales for width and height meant the card's aspect ratio silently
 * drifted between devices ("cards have inconsistent proportions"). Now the
 * image height is derived as a ratio of the *actual* card width, so every
 * card keeps the same proportions everywhere, and the card width itself
 * comes from the shared grid calculation (`useResponsiveCard`) instead of a
 * number that was tuned for one specific phone.
 */
const IMAGE_ASPECT_RATIO = 0.72; // image height = cardWidth * 0.72

export const MonumentCard = ({ monument, onPress, onFavorite, width }: MonumentCardProps) => {
  const spacing = useSpacing();
  const type = useTypography();
  const iconSize = useIconSize();
  const { cardWidth } = useResponsiveCard({ minCardWidth: 140 });
  const resolvedWidth = width ?? cardWidth;
  const imageHeight = Math.round(resolvedWidth * IMAGE_ASPECT_RATIO);

  return (
    <TouchableOpacity
      style={[
        styles.card,
        { width: resolvedWidth, borderRadius: radius.xl, marginBottom: spacing.lg, borderColor: colors.border },
        elevation.level2,
      ]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Image source={{ uri: monument.image_url }} style={[styles.image, { height: imageHeight }]} />
      <TouchableOpacity
        style={[styles.favoriteBtn, { top: spacing.sm, end: spacing.sm, padding: spacing.xs }]}
        onPress={onFavorite}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons
          name={monument.isFavorite ? 'heart' : 'heart-outline'}
          size={iconSize.md}
          color={monument.isFavorite ? colors.favorite : colors.textOnDark}
        />
      </TouchableOpacity>
      <View style={[styles.info, { padding: spacing.md }]}>
        <View style={[styles.headerRow, { marginBottom: spacing.xxs }]}>
          <Text style={[styles.title, { fontSize: type.bodyStrong.fontSize, marginEnd: spacing.xs }]} numberOfLines={1}>
            {monument.title}
          </Text>
          <View style={[styles.ratingBadge, { paddingHorizontal: spacing.xs, paddingVertical: spacing.xxs / 2, borderRadius: radius.md }]}>
            <Ionicons name="star" size={iconSize.xs} color={colors.rating} />
            <Text style={[styles.ratingText, { marginStart: spacing.xxs, fontSize: type.caption.fontSize }]}>
              {monument.rating}
            </Text>
          </View>
        </View>
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={iconSize.xs} color={colors.primary} />
          <Text style={[styles.locationText, { marginStart: spacing.xxs, fontSize: type.caption.fontSize }]} numberOfLines={1}>
            {monument.location}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    overflow: 'hidden',
    borderWidth: 1,
  },
  image: {
    width: '100%',
  },
  favoriteBtn: {
    position: 'absolute',
    backgroundColor: 'transparent',
  },
  info: {},
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontWeight: 'bold',
    color: colors.textHeading,
    flex: 1,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.ratingBg,
  },
  ratingText: {
    fontWeight: 'bold',
    color: colors.rating,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    color: colors.textMuted,
    flexShrink: 1,
  },
});
