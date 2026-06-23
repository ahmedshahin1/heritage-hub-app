import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Animated,
  StyleSheet,
  TouchableWithoutFeedback,
  Switch,
} from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSpacing } from '../../../shared/hooks/useSpacing';
import { useTypography } from '../../../shared/hooks/useTypography';
import { useIconSize } from '../../../shared/hooks/useIconSize';
import { radius } from '../../../theme/radius';
import { elevation } from '../../../theme/elevation';
import { colors } from '../../../theme/colors';


export const HeaderMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isArabic, setIsArabic] = useState(false);
  const { width } = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const spacing = useSpacing();
  const type = useTypography();
  const iconSize = useIconSize();
  const panelWidth = width * 0.72;
  const slideAnim = useRef(new Animated.Value(panelWidth)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();

  const openMenu = () => {
    setIsOpen(true);
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 70,
        friction: 12,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeMenu = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: panelWidth,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => setIsOpen(false));
  };

  const menuItems = [
    { icon: 'notifications-outline', label: 'Notifications', onPress: undefined },
    { icon: 'settings-outline', label: 'Settings', onPress: () => navigation.navigate('Settings' as never) },
    { icon: 'alert-circle-outline', label: 'Report an Issue', onPress: () => navigation.navigate('Feedback' as never) },
  ];

  return (
    <>
      <TouchableOpacity
        style={[styles.menuBtn, { padding: spacing.xxs, gap: spacing.xxs }]}
        onPress={openMenu}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <View style={[styles.line, { width: iconSize.lg - 6 }]} />
        <View style={[styles.line, { width: iconSize.md - 6 }]} />
        <View style={[styles.line, { width: iconSize.sm - 6 }]} />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={closeMenu}
      >
        <TouchableWithoutFeedback onPress={closeMenu}>
          <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[
            styles.panel,
            elevation.level4,
            {
              width: panelWidth,
              transform: [{ translateX: slideAnim }],
              paddingTop: insets.top + spacing.md,
              paddingHorizontal: spacing.lg,
            },
          ]}
        >
          <View style={[styles.panelHeader, { marginBottom: spacing.md }]}>
            <Text style={[styles.panelTitle, { fontSize: type.h2.fontSize }]}>Menu</Text>
            <TouchableOpacity onPress={closeMenu} style={[styles.closeBtn, { padding: spacing.xxs }]}>
              <Ionicons name="close" size={iconSize.md} color={colors.textHeading} />
            </TouchableOpacity>
          </View>

          <View style={[styles.divider, { marginBottom: spacing.sm }]} />

          {menuItems.map((item, index) => (
            <React.Fragment key={item.label}>
              <TouchableOpacity
                style={[styles.menuItem, { paddingVertical: spacing.md }]}
                activeOpacity={0.7}
                onPress={() => {
                  if (!item.onPress) return;
                  closeMenu();
                  setTimeout(item.onPress, 260);
                }}
              >
                <View style={[styles.menuItemLeft, { gap: spacing.sm }]}>
                  <View style={[styles.iconWrapper, { width: iconSize.xl, height: iconSize.xl, borderRadius: radius.md }]}>
                    <Ionicons name={item.icon as any} size={iconSize.md} color={colors.primary} />
                  </View>
                  <Text style={[styles.menuItemText, { fontSize: type.bodySmall.fontSize }]}>{item.label}</Text>
                </View>
                <Ionicons name="chevron-forward" size={iconSize.sm} color={colors.primaryMuted} />
              </TouchableOpacity>
              {index < menuItems.length - 1 && (
                <View style={[styles.itemDivider, { marginVertical: spacing.xxs, marginStart: iconSize.xl + spacing.sm }]} />
              )}
            </React.Fragment>
          ))}

          <View style={[styles.itemDivider, { marginVertical: spacing.xxs, marginStart: iconSize.xl + spacing.sm }]} />

          <View style={[styles.menuItem, { paddingVertical: spacing.md }]}>
            <View style={[styles.menuItemLeft, { gap: spacing.sm }]}>
              <View style={[styles.iconWrapper, { width: iconSize.xl, height: iconSize.xl, borderRadius: radius.md }]}>
                <Ionicons name="language-outline" size={iconSize.md} color={colors.primary} />
              </View>
              <Text style={[styles.menuItemText, { fontSize: type.bodySmall.fontSize }]}>Language</Text>
            </View>
            <View style={[styles.langToggleRow, { gap: spacing.xxs }]}>
              <Text style={[styles.langLabel, { fontSize: type.caption.fontSize }, !isArabic && styles.langActive]}>EN</Text>
              <Switch
                value={isArabic}
                onValueChange={setIsArabic}
                thumbColor={colors.primary}
                trackColor={{ false: colors.primaryMuted, true: colors.primaryMuted }}
                style={styles.switch}
              />
              <Text style={[styles.langLabel, { fontSize: type.caption.fontSize }, isArabic && styles.langActive]}>AR</Text>
            </View>
          </View>
        </Animated.View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  menuBtn: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  line: {
    height: 2.5,
    borderRadius: 2,
    backgroundColor: colors.textOnDark,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  panel: {
    position: 'absolute',
    end: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.surfaceAlt,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  panelTitle: {
    fontWeight: '700',
    color: colors.textHeading,
    letterSpacing: 0.4,
  },
  closeBtn: {},
  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },
  itemDivider: {
    height: 1,
    backgroundColor: colors.primaryDividerSoft,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrapper: {
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemText: {
    fontWeight: '600',
    color: colors.textHeading,
  },
  langToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  langLabel: {
    fontWeight: '700',
    color: colors.primarySoftLabel,
  },
  langActive: {
    color: colors.primary,
  },
  switch: {
    transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }],
  },
});
