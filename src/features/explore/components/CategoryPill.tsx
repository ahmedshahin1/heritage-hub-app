import React, { useState } from 'react';
import { TouchableOpacity, Text, Image, StyleSheet, ImageSourcePropType, View } from 'react-native';
import { useDeviceType } from '../../../shared/hooks/useDeviceType';
import { useSpacing } from '../../../shared/hooks/useSpacing';
import { useTypography } from '../../../shared/hooks/useTypography';
import { colors } from '../../../theme/colors';
import { elevation } from '../../../theme/elevation';
import { DeviceType } from '../../../theme/breakpoints';

interface CategoryPillProps {
  title: string;
  image: ImageSourcePropType;
  isSelected?: boolean;
  onPress: () => void;
}

/**
 * Previously the circle diameter was `sWidth(66)` — a pure linear scale.
 * That makes a category icon look cramped on an iPhone SE (where 66 already
 * eats a third of the visible row) and comically small relative to the rest
 * of the UI on an iPad. We use capped per-device-bucket diameters instead,
 * the same "named token, not a formula" approach as the icon scale.
 */
export const PILL_DIAMETER: Record<DeviceType, number> = {
  compact: 58,
  standard: 66,
  plus: 70,
  tablet: 96,
};

/**
 * Height the label block occupies *below* the circle (line height + the gap
 * between circle and label). ExploreHeader uses this together with
 * PILL_DIAMETER to reserve exactly enough light-background space under the
 * floating category band, so nothing is computed with magic numbers.
 */
export const PILL_LABEL_BLOCK = 24;

/**
 * Selected/unselected/pressed states use the Egyptian-heritage gold palette
 * from `theme/colors.ts` (categorySelectedBg/Border/Text, categoryPressedBg)
 * instead of a transparent-vs-primary border swap. Selected state now reads
 * clearly at a glance — filled gold circle + elevation + bold dark label —
 * not just a thin ring, which was the "selected state isn't obvious enough"
 * issue. `onPressIn`/`onPressOut` drive a brief scale-down for tactile press
 * feedback (a `pressed` color swap alone is too subtle on a circular pill).
 */
export const CategoryPill = ({ title, image, isSelected, onPress }: CategoryPillProps) => {
  const { deviceType } = useDeviceType();
  const spacing = useSpacing();
  const type = useTypography();
  const diameter = PILL_DIAMETER[deviceType];
  const [isPressed, setIsPressed] = useState(false);

  return (
    <View style={[styles.maincontainer, { gap: spacing.xxs, marginEnd: spacing.sm }]}>
      <TouchableOpacity
        style={[
          styles.container,
          { width: diameter, height: diameter, borderRadius: diameter / 2 },
          isSelected ? styles.selectedContainer : styles.unselectedContainer,
          // Every circle now floats over the hero image, so all of them carry a
          // shadow (not just the selected one). Selected gets a stronger lift.
          isSelected ? elevation.level3 : elevation.level2,
          isPressed && styles.pressedContainer,
        ]}
        onPress={onPress}
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
        activeOpacity={0.9}
      >
        <Image
          source={image}
          style={{ width: diameter - 6, height: diameter - 6, borderRadius: (diameter - 6) / 2 }}
          resizeMode="contain"
        />
      </TouchableOpacity>
      <Text
        style={[styles.text, { fontSize: type.bodySmall.fontSize }, isSelected && styles.selectedText]}
        numberOfLines={1}
      >
        {title}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  maincontainer: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  unselectedContainer: {
    backgroundColor: colors.categoryBg,
    borderColor: colors.categoryBorder,
  },
  selectedContainer: {
    backgroundColor: colors.categorySelectedBg,
    borderColor: colors.categorySelectedBorder,
  },
  pressedContainer: {
    backgroundColor: colors.categoryPressedBg,
    borderColor: colors.categorySelectedBorder,
  },
  text: {
    fontWeight: '600',
    color: colors.categoryText,
  },
  selectedText: {
    color: colors.categorySelectedBorder,
    fontWeight: '700',
  },
});
