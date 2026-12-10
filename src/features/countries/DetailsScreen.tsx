import { ActivityIndicator, ScrollView, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { findSavedCountry, useGetCountryQuery } from './countriesApi';
import { CountryVisual, FavouriteButton } from './CountryCard';
import { favouriteToggled } from '../favourites/favouritesSlice';
import {
  AppText,
  Button,
  EmptyState,
  Icon,
  IconButton,
  Notice,
  Screen,
  textStyles,
  type IconName,
} from '../../shared/components/ui';
import { ConnectionBanner } from '../../shared/components/ConnectionBanner';
import { tokens, useTheme } from '../../shared/theme/theme';

export function DetailsScreen() {
  const params = useLocalSearchParams<{ countryCode: string }>();
  const id = typeof params.countryCode === 'string' ? params.countryCode.toUpperCase() : '';
  const { data, isFetching, isError, refetch } = useGetCountryQuery(id, {
    refetchOnMountOrArgChange: true,
  });
  const saved = useAppSelector((state) => findSavedCountry(state, id));
  const country = data?.country ?? saved;
  const user = useAppSelector((state) => state.auth.user);
  const favourite = useAppSelector(
    (state) => !!state.favourites[String(state.auth.user?.id)]?.[id],
  );
  const online = useAppSelector((state) => state.connectivity.online);
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const back = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const facts: [IconName, string, string][] = country
    ? [
        ['map-pin', 'CAPITAL', country.capital],
        ['globe', 'REGION', country.region],
        [
          'users',
          'POPULATION',
          country.population ? country.population.toLocaleString() : 'Not listed',
        ],
        ['maximize', 'AREA', country.area ? `${country.area.toLocaleString()} km²` : 'Not listed'],
        ['credit-card', 'CURRENCY', country.currencies.join(', ') || 'Not listed'],
        ['message-circle', 'LANGUAGES', country.languages.join(', ') || 'Not listed'],
        ['clock', 'TIME ZONES', country.timezones.join(', ') || 'Not listed'],
      ]
    : [];
  return (
    <Screen>
      <ConnectionBanner />
      <ScrollView
        contentContainerStyle={{
          padding: tokens.space.xl,
          width: '100%',
          maxWidth: 900,
          alignSelf: 'center',
          paddingBottom: 40,
          gap: tokens.space.xl,
        }}
      >
        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <IconButton icon="arrow-left" label="Go back" onPress={back} />
          <AppText muted style={{ fontSize: tokens.type.caption }}>
            A CLOSER LOOK
          </AppText>
          {country ? <FavouriteButton country={country} /> : <View style={{ width: 48 }} />}
        </View>
        {!country ? (
          isFetching ? (
            <View style={{ padding: 70, alignItems: 'center', gap: tokens.space.lg }}>
              <ActivityIndicator color={colors.accent} />
              <AppText muted>Getting to know this place…</AppText>
            </View>
          ) : (
            <EmptyState
              icon={online ? 'cloud-off' : 'wifi-off'}
              title="A little out of reach."
              description={
                online
                  ? 'We couldn’t load this country. Please try again.'
                  : 'This country hasn’t been downloaded yet. Connect to load its details.'
              }
              action={<Button title="Try again" secondary onPress={() => void refetch()} />}
            />
          )
        ) : (
          <>
            <View style={{ borderRadius: 22, overflow: 'hidden' }}>
              <CountryVisual country={country} height={width >= 700 ? 340 : 240} />
            </View>
            <View style={{ gap: 7 }}>
              <AppText style={[textStyles.eyebrow, { color: colors.accent }]}>
                {country.region.toUpperCase()} · {country.id}
              </AppText>
              <AppText style={textStyles.display}>{country.name}</AppText>
              <AppText muted>{country.officialName}</AppText>
            </View>
            {isFetching ? (
              <View style={{ flexDirection: 'row', gap: tokens.space.sm, alignItems: 'center' }}>
                <ActivityIndicator size="small" color={colors.accent} />
                <AppText muted style={{ fontSize: tokens.type.caption }}>
                  Refreshing country details…
                </AppText>
              </View>
            ) : null}
            {!online || data?.source === 'saved' || isError ? (
              <Notice>
                Showing details saved on this device.
                {online
                  ? ' Live details are temporarily unavailable.'
                  : ' You can still update your favourites.'}
              </Notice>
            ) : null}
            {online && !isFetching && (data?.source === 'saved' || isError) ? (
              <Button
                title="Retry live details"
                secondary
                icon="refresh-cw"
                onPress={() => void refetch()}
              />
            ) : null}
            <View style={{ gap: 14 }}>
              <AppText style={{ fontSize: tokens.type.cardTitle, fontWeight: '700' }}>
                Get to know {country.name}
              </AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space.md }}>
                {facts.map(([icon, label, value]) => (
                  <View
                    key={label}
                    style={{
                      width: width >= 700 ? '48%' : '100%',
                      backgroundColor: colors.surface,
                      borderWidth: 1,
                      borderColor: colors.border,
                      borderRadius: 13,
                      padding: 18,
                      gap: 9,
                    }}
                  >
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center', gap: tokens.space.sm }}
                    >
                      <Icon name={icon} size={15} color={colors.green} />
                      <AppText
                        muted
                        style={{
                          fontSize: tokens.type.fine,
                          fontWeight: '600',
                          letterSpacing: 1.1,
                        }}
                      >
                        {label}
                      </AppText>
                    </View>
                    <AppText style={{ fontWeight: '600' }}>{value}</AppText>
                  </View>
                ))}
              </View>
            </View>
            <Button
              title={favourite ? 'Remove from your someday list' : 'Add to your someday list'}
              icon={favourite ? 'check' : 'heart'}
              onPress={() => {
                if (user) dispatch(favouriteToggled({ userId: user.id, country }));
              }}
            />
            <AppText muted style={{ fontSize: tokens.type.label, textAlign: 'center' }}>
              Country information from REST Countries. Saved for your next adventure.
            </AppText>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
