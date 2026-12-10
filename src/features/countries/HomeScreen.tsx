import {
  ActivityIndicator,
  ImageBackground,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { useAppSelector } from '../../store/hooks';
import { useGetCountriesQuery } from './countriesApi';
import { filterCountries, REGIONS } from './model';
import { CountryList } from './CountryList';
import { useDebounced } from '../../shared/hooks/useDebounced';
import {
  AppText,
  Brand,
  Button,
  EmptyState,
  Icon,
  IconButton,
  Notice,
  Screen,
  textStyles,
} from '../../shared/components/ui';
import { tokens, useTheme } from '../../shared/theme/theme';

const PICKS = ['JPN', 'ITA', 'ISL', 'LKA', 'FRA', 'AUS'];
export function HomeScreen() {
  const { colors } = useTheme();
  const user = useAppSelector((state) => state.auth.user);
  const catalog = useAppSelector((state) => state.catalog);
  const online = useAppSelector((state) => state.connectivity.online);
  const { isFetching, isError, refetch } = useGetCountriesQuery(undefined, { skip: !online });
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('All');
  const debounced = useDebounced(query);
  const countries = useMemo(() => {
    const filtered = filterCountries(
      catalog.ids.map((id) => catalog.entities[id]),
      debounced,
      region,
    );
    if (!debounced && region === 'All')
      return filtered.sort((a, b) => {
        const rankA = PICKS.indexOf(a.id);
        const rankB = PICKS.indexOf(b.id);
        return (
          (rankA < 0 ? 999 : rankA) - (rankB < 0 ? 999 : rankB) || a.name.localeCompare(b.name)
        );
      });
    return filtered;
  }, [catalog, debounced, region]);
  const reset = () => {
    setQuery('');
    setRegion('All');
  };
  const header = (
    <View style={{ gap: 23, paddingTop: 20, paddingBottom: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Brand small />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          onPress={() => router.push('/profile')}
          style={{ minHeight: tokens.touch, flexDirection: 'row', alignItems: 'center', gap: 10 }}
        >
          <AppText muted style={{ fontSize: tokens.type.caption }}>
            Hi, {user?.firstName}
          </AppText>
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: colors.greenSoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppText style={{ fontWeight: '700', color: colors.green }}>
              {user?.firstName.charAt(0)}
            </AppText>
          </View>
        </Pressable>
      </View>
      <View style={{ gap: 9 }}>
        <AppText style={[textStyles.eyebrow, { color: colors.accent }]}>
          FOLLOW YOUR CURIOSITY
        </AppText>
        <AppText style={textStyles.display}>
          Find your next{'\n'}somewhere
          <AppText style={[textStyles.display, { color: colors.accentFill }]}>.</AppText>
        </AppText>
        <AppText muted>Big adventures start with a little exploring.</AppText>
      </View>
      <View
        style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <Icon name="search" color={colors.muted} />
        <TextInput
          accessibilityLabel="Search countries"
          placeholder="Country, capital, or a little inspiration"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          returnKeyType="search"
          style={{
            flex: 1,
            minWidth: 0,
            color: colors.text,
            fontSize: tokens.type.input,
            minHeight: 52,
          }}
        />
        {query ? (
          <IconButton
            icon="x"
            label="Clear search"
            onPress={() => setQuery('')}
            style={{ borderWidth: 0 }}
          />
        ) : null}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: tokens.space.sm }}
      >
        {REGIONS.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityLabel={`Filter ${item}`}
            accessibilityState={{ selected: region === item }}
            onPress={() => setRegion(item)}
            style={{
              minHeight: tokens.touch,
              paddingHorizontal: 18,
              justifyContent: 'center',
              borderRadius: tokens.radius.lg,
              backgroundColor: region === item ? colors.text : colors.surface,
              borderWidth: 1,
              borderColor: region === item ? colors.text : colors.border,
            }}
          >
            <AppText
              style={{
                color: region === item ? colors.surface : colors.muted,
                fontSize: tokens.type.caption,
                fontWeight: '600',
              }}
            >
              {item === 'All' ? 'Everywhere' : item}
            </AppText>
          </Pressable>
        ))}
      </ScrollView>
      {!query && region === 'All' ? (
        <ImageBackground
          source={require('../../../assets/destinations/hero.jpg')}
          imageStyle={{ width: '100%', height: '100%' }}
          style={{ minHeight: 153, borderRadius: 18, overflow: 'hidden', justifyContent: 'center' }}
        >
          <LinearGradient
            colors={['rgba(13,35,24,0.89)', 'rgba(13,35,24,0.18)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={{ padding: 22, gap: tokens.space.sm, maxWidth: 340 }}>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <Icon name="wifi-off" size={13} color="#D5E7D7" />
              <AppText
                style={{
                  color: '#D5E7D7',
                  fontSize: tokens.type.fine,
                  fontWeight: '600',
                  letterSpacing: 1,
                }}
              >
                WANDER, EVEN OFFLINE
              </AppText>
            </View>
            <AppText
              style={{
                fontSize: tokens.type.banner,
                lineHeight: 29,
                fontWeight: '700',
                color: '#FFFFFF',
                letterSpacing: -0.4,
              }}
            >
              Your curiosity travels well.
            </AppText>
            <AppText style={{ color: '#E1EADF', fontSize: tokens.type.caption, lineHeight: 19 }}>
              Loaded countries and saved favourites stay with you. No signal needed.
            </AppText>
          </View>
        </ImageBackground>
      ) : null}
      {isError && catalog.ids.length ? (
        <Notice tone="error">
          We couldn’t refresh the countries. Your last saved list is still here.
        </Notice>
      ) : null}
      {isError && catalog.ids.length && online ? (
        <Button title="Retry refresh" secondary icon="refresh-cw" onPress={() => void refetch()} />
      ) : null}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: tokens.space.md,
        }}
      >
        <View style={{ gap: 3, flex: 1 }}>
          <AppText
            style={{ fontSize: tokens.type.cardTitle, fontWeight: '700', letterSpacing: -0.4 }}
          >
            {debounced || region !== 'All' ? 'Your discoveries' : 'Somewhere starts here'}
          </AppText>
          <AppText muted style={{ fontSize: tokens.type.label }}>
            {countries.length} destinations
            {catalog.updatedAt
              ? ` · Updated ${new Date(catalog.updatedAt).toLocaleDateString()}`
              : ''}
          </AppText>
        </View>
        {isFetching && catalog.ids.length ? (
          <ActivityIndicator
            accessibilityLabel="Refreshing countries"
            color={colors.accent}
            style={{ paddingTop: 5 }}
          />
        ) : null}
      </View>
    </View>
  );
  const empty =
    !catalog.ids.length && isFetching ? (
      <View style={{ padding: 42, gap: 14, alignItems: 'center' }}>
        <ActivityIndicator color={colors.accent} />
        <AppText muted>Finding your next somewhere…</AppText>
      </View>
    ) : !catalog.ids.length ? (
      <EmptyState
        icon={online ? 'cloud-off' : 'wifi-off'}
        title={online ? 'A small detour.' : 'Your world is waiting.'}
        description={
          online
            ? 'We couldn’t load countries. Check your connection and give it another go.'
            : 'Connect once to download countries. They’ll be here for your next offline adventure.'
        }
        action={
          online ? (
            <Button title="Try again" icon="refresh-cw" onPress={() => void refetch()} />
          ) : undefined
        }
      />
    ) : (
      <EmptyState
        icon="search"
        title="Somewhere else, perhaps?"
        description="No countries match this search. Try another name or region."
        action={<Button title="Clear filters" secondary onPress={reset} />}
      />
    );
  return (
    <Screen insetTop={false} insetBottom={false}>
      <CountryList
        countries={countries}
        header={header}
        empty={empty}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !!catalog.ids.length}
            onRefresh={() => {
              if (online) void refetch();
            }}
            enabled={online}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      />
    </Screen>
  );
}
const styles = StyleSheet.create({
  search: {
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
});
