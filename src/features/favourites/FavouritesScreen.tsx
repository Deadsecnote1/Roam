import { useMemo } from 'react';
import type { Country } from '../countries/model';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useAppSelector } from '../../store/hooks';
import { CountryList } from '../countries/CountryList';
import {
  AppText,
  Brand,
  Button,
  EmptyState,
  Icon,
  Screen,
  textStyles,
} from '../../shared/components/ui';
import { tokens, useTheme } from '../../shared/theme/theme';

const EMPTY_FAVOURITES: Record<string, Country> = {};

export function FavouritesScreen() {
  const { colors } = useTheme();
  const saved = useAppSelector(
    (state) => state.favourites[String(state.auth.user?.id)] ?? EMPTY_FAVOURITES,
  );
  const countries = useMemo(
    () => Object.values(saved).sort((a, b) => a.name.localeCompare(b.name)),
    [saved],
  );
  return (
    <Screen insetTop={false} insetBottom={false}>
      <CountryList
        countries={countries}
        header={
          <View style={{ gap: tokens.space.xl, paddingVertical: tokens.space.xl }}>
            <Brand small />
            <View style={{ gap: 9 }}>
              <AppText style={[textStyles.eyebrow, { color: colors.accent }]}>
                KEEP THE PLACES THAT CALL YOU
              </AppText>
              <AppText style={textStyles.display}>Your someday list.</AppText>
              <AppText muted>
                {countries.length} saved {countries.length === 1 ? 'place' : 'places'}. A little
                closer to going.
              </AppText>
            </View>
            <View
              style={{
                flexDirection: 'row',
                gap: 7,
                alignItems: 'center',
                backgroundColor: colors.greenSoft,
                padding: 13,
                borderRadius: tokens.radius.sm,
              }}
            >
              <Icon name="check-circle" size={16} color={colors.green} />
              <AppText style={{ color: colors.green, fontSize: tokens.type.caption, flex: 1 }}>
                Your favourites are saved on this device for offline exploring.
              </AppText>
            </View>
          </View>
        }
        empty={
          <EmptyState
            icon="heart"
            title="A world of possibilities."
            description="Tap the heart on any country to start your travel wishlist. Your saved places will be here, even offline."
            action={
              <Button
                title="Find your somewhere"
                icon="compass"
                onPress={() => router.navigate('/')}
              />
            }
          />
        }
      />
    </Screen>
  );
}
