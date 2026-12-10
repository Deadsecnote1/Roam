import { Platform, ScrollView, Switch, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../auth/authSlice';
import { storageRetryRequested, themeChanged } from './settingsSlice';
import {
  AppText,
  Brand,
  Button,
  Icon,
  Notice,
  Screen,
  textStyles,
} from '../../shared/components/ui';
import { tokens, useTheme } from '../../shared/theme/theme';

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const { colors, mode } = useTheme();
  const { user, busy, validating, error } = useAppSelector((state) => state.auth);
  const count = useAppSelector(
    (state) => Object.keys(state.favourites[String(state.auth.user?.id)] ?? {}).length,
  );
  const downloaded = useAppSelector((state) => state.catalog.ids.length);
  const updatedAt = useAppSelector((state) => state.catalog.updatedAt);
  const storageError = useAppSelector((state) => state.settings.storageError);
  return (
    <Screen insetTop={false} insetBottom={false}>
      <ScrollView
        contentContainerStyle={{
          padding: tokens.space.xl,
          gap: 26,
          maxWidth: 700,
          width: '100%',
          alignSelf: 'center',
          paddingBottom: 40,
        }}
      >
        <Brand small />
        <View style={{ gap: tokens.space.sm }}>
          <AppText style={[textStyles.eyebrow, { color: colors.accent }]}>
            YOUR OWN LITTLE CORNER
          </AppText>
          <AppText style={textStyles.display}>Hello, {user?.firstName}.</AppText>
          <AppText muted>Make yourself at home, then go somewhere.</AppText>
        </View>
        <View
          style={{
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 18,
            padding: 22,
            gap: tokens.space.sm,
          }}
        >
          <View style={{ flexDirection: 'row', gap: tokens.space.md, alignItems: 'center' }}>
            <View
              style={{
                backgroundColor: colors.greenSoft,
                borderRadius: 26,
                width: 52,
                height: 52,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="user" color={colors.green} size={24} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={{ fontSize: tokens.type.subtitle, fontWeight: '700' }}>
                {user?.firstName} {user?.lastName}
              </AppText>
              <AppText muted style={{ fontSize: tokens.type.caption }}>
                @{user?.username}
              </AppText>
            </View>
          </View>
          <AppText muted style={{ fontSize: tokens.type.caption, marginTop: 6 }}>
            {user?.email}
          </AppText>
        </View>
        <View style={{ flexDirection: 'row', gap: tokens.space.md }}>
          {[
            [String(count), 'saved places'],
            [String(downloaded), 'countries on device'],
          ].map(([value, label]) => (
            <View
              key={label}
              style={{
                flex: 1,
                backgroundColor: colors.greenSoft,
                borderRadius: 14,
                padding: 18,
                gap: 5,
              }}
            >
              <AppText
                style={{
                  fontSize: tokens.type.brand,
                  lineHeight: 35,
                  fontWeight: '700',
                  color: colors.green,
                }}
              >
                {value}
              </AppText>
              <AppText style={{ fontSize: tokens.type.label, color: colors.green }}>
                {label}
              </AppText>
            </View>
          ))}
        </View>
        <View style={{ gap: tokens.space.lg }}>
          <AppText style={{ fontSize: tokens.type.section, fontWeight: '700' }}>
            A little more you
          </AppText>
          <View
            style={{
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 14,
              padding: 18,
              flexDirection: 'row',
              alignItems: 'center',
              gap: tokens.space.md,
              minHeight: 76,
            }}
          >
            <Icon name={mode === 'dark' ? 'moon' : 'sun'} color={colors.accent} />
            <View style={{ flex: 1 }}>
              <AppText style={{ fontWeight: '600' }}>Dark mode</AppText>
              <AppText muted style={{ fontSize: tokens.type.label }}>
                Remembered for your next visit
              </AppText>
            </View>
            <Switch
              style={{ minHeight: tokens.touch, minWidth: tokens.touch }}
              accessibilityLabel="Dark mode"
              value={mode === 'dark'}
              onValueChange={(dark) => {
                dispatch(themeChanged(dark ? 'dark' : 'light'));
              }}
              trackColor={{ false: colors.border, true: colors.green }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>
        <View style={{ gap: tokens.space.md }}>
          <AppText style={{ fontSize: tokens.type.section, fontWeight: '700' }}>
            Ready for the road
          </AppText>
          <Notice tone={storageError ? 'error' : 'success'}>
            {storageError ??
              (downloaded
                ? `Your downloaded countries and favourites are available offline. Last updated ${updatedAt ? new Date(updatedAt).toLocaleString() : 'recently'}.`
                : 'Connect to download your first countries for offline exploring.')}
          </Notice>
          {storageError ? (
            <Button
              title="Retry saving on this device"
              secondary
              icon="save"
              onPress={() => dispatch(storageRetryRequested())}
            />
          ) : null}
          {Platform.OS === 'web' ? (
            <Notice>
              This browser preview keeps your session in memory. Android securely remembers sign-in
              across restarts.
            </Notice>
          ) : null}
        </View>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <Button
          title="Sign out"
          icon="log-out"
          secondary
          loading={busy}
          disabled={validating}
          onPress={() => void dispatch(logout())}
        />
        <AppText muted style={{ textAlign: 'center', fontSize: tokens.type.label }}>
          Roam 1.0 · Made for the curious{'\n'}Your wishlist stays on this device after sign-out.
        </AppText>
      </ScrollView>
    </Screen>
  );
}
