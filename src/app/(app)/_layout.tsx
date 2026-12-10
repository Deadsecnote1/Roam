import { Stack } from 'expo-router';
import { useTheme } from '../../shared/theme/theme';
export default function AppLayout() {
  const { mode } = useTheme();
  return (
    <Stack
      screenOptions={{ headerShown: false, statusBarStyle: mode === 'dark' ? 'light' : 'dark' }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="country/[countryCode]" />
    </Stack>
  );
}
