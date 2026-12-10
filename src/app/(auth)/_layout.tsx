import { Stack } from 'expo-router';
import { useTheme } from '../../shared/theme/theme';
export const unstable_settings = { initialRouteName: 'login' };
export default function AuthLayout() {
  const { mode } = useTheme();
  return (
    <Stack
      screenOptions={{ headerShown: false, statusBarStyle: mode === 'dark' ? 'light' : 'dark' }}
    />
  );
}
