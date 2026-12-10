import { useEffect, useState, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import NetInfo from '@react-native-community/netinfo';
import { AppState, ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import Feather from '@expo/vector-icons/Feather';
import { app } from './store';
import { useAppDispatch, useAppSelector } from './hooks';
import { connectivityChanged } from '../shared/connectivity/connectivitySlice';
import { countriesApi, useGetCountriesQuery } from '../features/countries/countriesApi';
import { revalidateSession } from '../features/auth/authSlice';
import { AppText, Brand } from '../shared/components/ui';
import { tokens, useTheme } from '../shared/theme/theme';

function Runtime() {
  const dispatch = useAppDispatch();
  const online = useAppSelector((state) => state.connectivity.online);
  const userId = useAppSelector((state) => state.auth.user?.id);
  useGetCountriesQuery(undefined, { skip: !userId || !online, refetchOnMountOrArgChange: true });
  useEffect(
    () =>
      NetInfo.addEventListener((network) => {
        const next = network.isConnected !== false && network.isInternetReachable !== false;
        const wasOnline = app.store.getState().connectivity.online;
        dispatch(connectivityChanged(next));
        if (next && !wasOnline) dispatch(countriesApi.util.invalidateTags(['Countries']));
      }),
    [dispatch],
  );
  useEffect(() => {
    if (online && userId) void dispatch(revalidateSession());
  }, [online, userId, dispatch]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && app.store.getState().connectivity.online) {
        void dispatch(revalidateSession());
        dispatch(countriesApi.util.invalidateTags(['Countries']));
      }
    });
    return () => subscription.remove();
  }, [dispatch]);
  return null;
}

function Boot({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [fontsLoaded, fontError] = useFonts(Feather.font);
  const { colors } = useTheme();
  useEffect(() => {
    let active = true;
    void app.bootstrap().finally(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);
  if (!ready || (!fontsLoaded && !fontError))
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: 'center',
          alignItems: 'center',
          gap: tokens.space.xl,
        }}
      >
        <Brand />
        <ActivityIndicator color={colors.accent} />
        <AppText muted>Getting your next adventure ready.</AppText>
      </View>
    );
  return (
    <>
      <Runtime />
      {children}
    </>
  );
}

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <Provider store={app.store}>
      <SafeAreaProvider>
        <Boot>{children}</Boot>
      </SafeAreaProvider>
    </Provider>
  );
}
