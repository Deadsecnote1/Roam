import { Tabs } from 'expo-router';
import { Icon } from '../../../shared/components/ui';
import { tokens, useTheme } from '../../../shared/theme/theme';
import { useAppSelector } from '../../../store/hooks';
import { ConnectionBanner } from '../../../shared/components/ConnectionBanner';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabsLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const count = useAppSelector(
    (state) => Object.keys(state.favourites[String(state.auth.user?.id)] ?? {}).length,
  );
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      <ConnectionBanner />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.muted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            height: 68 + insets.bottom,
            paddingTop: tokens.space.sm,
            paddingBottom: tokens.space.sm + insets.bottom,
          },
          tabBarLabelStyle: { fontSize: tokens.type.label, fontWeight: '600', paddingBottom: 5 },
          tabBarItemStyle: { minHeight: tokens.touch },
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Explore',
            tabBarIcon: ({ color }) => (
              <Icon name="compass" color={typeof color === 'string' ? color : colors.muted} />
            ),
          }}
        />
        <Tabs.Screen
          name="favourites"
          options={{
            title: 'Favourites',
            tabBarBadge: count || undefined,
            tabBarBadgeStyle: { backgroundColor: colors.accentFill, color: '#FFFFFF' },
            tabBarIcon: ({ color }) => (
              <Icon name="heart" color={typeof color === 'string' ? color : colors.muted} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => (
              <Icon name="user" color={typeof color === 'string' ? color : colors.muted} />
            ),
          }}
        />
      </Tabs>
    </SafeAreaView>
  );
}
