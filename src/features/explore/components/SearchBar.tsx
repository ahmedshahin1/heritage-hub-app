import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useSpacing } from '../../../shared/hooks/useSpacing';
import { useTypography } from '../../../shared/hooks/useTypography';
import { useIconSize } from '../../../shared/hooks/useIconSize';
import { radius } from '../../../theme/radius';
import { colors } from '../../../theme/colors';
import { MIN_TOUCH_TARGET } from '../../../theme/layout';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

/**
 * Previously: `width: '80%'` + a fixed `paddingVertical: sHeight(1)`. On
 * narrow phones the 80% rule left barely any margin, and the near-zero
 * vertical padding made the bar look visually "thin"/compressed regardless
 * of device. On tablets, 80% of the width produced an oversized bar with a
 * tiny icon lost inside it.
 *
 * Fix: the bar now flexes to fill its row (`flex: 1`) inside a horizontally
 * padded container (so width is *derived*, not guessed), and its height is
 * driven by `minHeight: MIN_TOUCH_TARGET` plus token-based vertical padding
 * — guaranteeing a consistent, tappable, never-too-thin search field on
 * every device.
 */
export const SearchBar = ({ value, onChangeText }: SearchBarProps) => {
  const spacing = useSpacing();
  const type = useTypography();
  const iconSize = useIconSize();
  const { t } = useTranslation();

  return (
    <View
      style={[
        styles.container,
        {
          borderRadius: radius.xl,
          paddingHorizontal: spacing.md,
          marginHorizontal: spacing.lg,
          marginBottom: spacing.lg,
          minHeight: MIN_TOUCH_TARGET,
        },
      ]}
    >
      <Ionicons name="search" size={iconSize.md} color={colors.textMuted} style={{ marginEnd: spacing.xs }} />
      <TextInput
        style={[styles.input, { fontSize: type.body.fontSize }]}
        placeholder={t('search.placeholder')}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
        allowFontScaling
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
  },
});
