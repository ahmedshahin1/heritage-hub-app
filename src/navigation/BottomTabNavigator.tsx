import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../features/explore/screens/HomeScreen';
import { ExploreScreen } from '../features/explore/screens/ExploreScreen';
import { ChatbotScreen } from '../features/chatbot/screens/ChatbotScreen';
import { GameHubScreen } from '../features/gamification/screens/GameHubScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDeviceType } from '../shared/hooks/useDeviceType';
import { useIconSize } from '../shared/hooks/useIconSize';
import { TAB_BAR_BASE_HEIGHT } from '../theme/layout';
import { radius } from '../theme/radius';
import { colors } from '../theme/colors';

const Tab = createBottomTabNavigator();

/**
 * Previously: `height: sHeight(60) + insets.bottom` — a single linear scale
 * with no device-type ceiling, so the bar grew unboundedly tall on tablets
 * and the icon size (`sWidth(size)`) scaled independently of the bar height,
 * letting icons drift out of vertical balance. Both numbers now come from
 * the same `theme.layout` token per device bucket, and tab bar height is
 * exposed via `useBottomTabBarHeight()` to screens (already wired into
 * `useSafeLayout`) so list content is guaranteed to clear it — this is the
 * fix for "some content overlaps tab bars".
 */
export const BottomTabNavigator = () => {
  const insets = useSafeAreaInsets();
  const { deviceType } = useDeviceType();
  const iconSize = useIconSize();
  const barHeight = TAB_BAR_BASE_HEIGHT[deviceType];

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryMuted,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          borderTopWidth: 0,
          backgroundColor: '#F4E8DA',
          height: barHeight + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom / 2 : 8,
          paddingTop: 8,
          borderTopLeftRadius: radius.lg,
          borderTopRightRadius: radius.lg,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="home" size={iconSize.lg} color={color} />,
        }}
      />
      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="compass" size={iconSize.lg} color={color} />,
        }}
      />
      <Tab.Screen
        name="AI_Guide"
        component={ChatbotScreen}
        options={{
          tabBarIcon: () => (
            <Image
              source={require('../../assets/Home/icons/AI-icon.png')}
              style={{ width: iconSize.xl + 12, height: iconSize.xl + 12 }}
              resizeMode="contain"
            />
          ),
        }}
      />
      <Tab.Screen
        name="Game"
        component={GameHubScreen}
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="game-controller" size={iconSize.lg} color={color} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color }) => <Ionicons name="person" size={iconSize.lg} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};
