import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useSpacing } from '../hooks/useSpacing';
import { useTypography } from '../hooks/useTypography';
import { radius } from '../../theme/radius';
import { colors } from '../../theme/colors';
import { MIN_TOUCH_TARGET } from '../../theme/layout';

interface FilterChipProps {
  label: string;
  isSelected?: boolean;
  onPress: () => void;
}

export const FilterChip = ({ label, isSelected, onPress }: FilterChipProps) => {
  const spacing = useSpacing();
  const type = useTypography();

  return (
    <TouchableOpacity
      style={[
        styles.chip,
        {
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.xs,
          borderRadius: radius.xl,
          marginEnd: spacing.xs,
          minHeight: MIN_TOUCH_TARGET * 0.7,
        },
        isSelected && styles.selectedChip,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text
        style={[
          styles.label,
          { fontSize: type.bodySmall.fontSize },
          isSelected && styles.selectedLabel,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    backgroundColor: colors.categoryBg,
    borderWidth: 1.5,
    borderColor: colors.categoryBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedChip: {
    backgroundColor: colors.categorySelectedBg,
    borderColor: colors.categorySelectedBorder,
  },
  label: {
    fontWeight: '600',
    color: colors.categoryText,
  },
  selectedLabel: {
    color: colors.categorySelectedText,
    fontWeight: '700',
  },
});
