import { Tabs } from 'expo-router';
import { Icon } from '../../../shared/components/ui';
import { useTheme } from '../../../shared/theme/theme';
import { useAppSelector } from '../../../store/hooks';
import { ConnectionBanner } from '../../../shared/components/ConnectionBanner';
import { View } from 'react-native';

export default function TabsLayout() {
  const { colors } = useTheme();
  const count = useAppSelector(
    (state) => Object.keys(state.favourites[String(state.auth.user?.id)] ?? {}).length,
  );
  return (
    <View style={{ flex: 1 }}>
      <ConnectionBanner />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.muted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            minHeight: 68,
            paddingTop: 8,
            paddingBottom: 8,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600', paddingBottom: 5 },
          tabBarItemStyle: { minHeight: 48 },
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
    </View>
  );
}
