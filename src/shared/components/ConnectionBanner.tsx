import { View } from 'react-native';
import { useAppSelector } from '../../store/hooks';
import { AppText, Icon } from './ui';
import { useTheme } from '../theme/theme';

export function ConnectionBanner() {
  const online = useAppSelector((state) => state.connectivity.online);
  const error = useAppSelector(
    (state) => state.settings.storageError ?? state.settings.startupWarning,
  );
  const { colors } = useTheme();
  if (online && !error) return null;
  return (
    <View
      accessibilityRole="alert"
      style={{
        backgroundColor: colors.warningSoft,
        paddingHorizontal: 20,
        paddingVertical: 11,
        gap: 8,
      }}
    >
      {!online ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Icon name="wifi-off" size={16} color={colors.warning} />
          <AppText style={{ fontSize: 12, color: colors.warning, flex: 1 }}>
            You’re offline. Your saved places are still here.
          </AppText>
        </View>
      ) : null}
      {error ? <AppText style={{ color: colors.warning, fontSize: 12 }}>{error}</AppText> : null}
    </View>
  );
}
