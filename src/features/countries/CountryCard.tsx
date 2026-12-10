import { Image, Pressable, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { router } from 'expo-router';
import type { Country } from './model';
import { tokens, useTheme } from '../../shared/theme/theme';
import { AppText, Icon, IconButton } from '../../shared/components/ui';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { favouriteToggled } from '../favourites/favouritesSlice';

const photos: Record<string, ImageSourcePropType> = {
  JPN: require('../../../assets/destinations/japan.jpg'),
  ITA: require('../../../assets/destinations/italy.jpg'),
  FRA: require('../../../assets/destinations/france.jpg'),
  ISL: require('../../../assets/destinations/iceland.jpg'),
  AUS: require('../../../assets/destinations/australia.jpg'),
};

export function CountryVisual({ country, height = 180 }: { country: Country; height?: number }) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  const photo = photos[country.id];
  return (
    <View
      style={{
        height,
        backgroundColor: colors.soft,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {photo ? (
        <Image
          source={photo}
          style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
          resizeMode="cover"
          accessibilityLabel={`Destination photograph: ${country.name}`}
        />
      ) : (
        <>
          <View
            style={[
              styles.circle,
              { borderColor: colors.border, width: height * 1.4, height: height * 1.4 },
            ]}
          />
          <View
            style={[
              styles.circle,
              { borderColor: colors.border, width: height * 2, height: height * 2 },
            ]}
          />
          <Icon name="globe" size={58} color={colors.green} />
          {!!country.flagUrl && !failed ? (
            <Image
              source={{ uri: country.flagUrl }}
              onError={() => setFailed(true)}
              style={{ position: 'absolute', width: 106, height: 64, borderRadius: 5 }}
              accessibilityLabel={`Flag of ${country.name}`}
              resizeMode="cover"
            />
          ) : null}
        </>
      )}
      {photo ? (
        <LinearGradient
          colors={['transparent', 'rgba(10,25,17,0.28)']}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View
        style={{
          position: 'absolute',
          bottom: 12,
          left: 14,
          backgroundColor: photo ? 'rgba(255,255,255,0.94)' : colors.surface,
          borderRadius: 6,
          paddingHorizontal: 9,
          paddingVertical: tokens.space.xs,
        }}
      >
        <AppText
          style={{
            fontSize: tokens.type.fine,
            lineHeight: 16,
            fontWeight: '700',
            letterSpacing: 1,
            color: photo ? '#26332B' : colors.green,
          }}
        >
          {country.region.toUpperCase()}
        </AppText>
      </View>
    </View>
  );
}

export function FavouriteButton({ country }: { country: Country }) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const saved = useAppSelector(
    (state) => !!state.favourites[String(state.auth.user?.id)]?.[country.id],
  );
  const { colors } = useTheme();
  return (
    <IconButton
      icon={saved ? 'check' : 'heart'}
      selected={saved}
      label={`${saved ? 'Remove' : 'Save'} ${country.name} ${saved ? 'from' : 'to'} favourites`}
      onPress={() => {
        if (user) dispatch(favouriteToggled({ userId: user.id, country }));
      }}
      style={{
        borderRadius: tokens.radius.lg,
        backgroundColor: saved ? colors.accentSoft : colors.surface,
      }}
    />
  );
}

export function CountryCard({ country }: { country: Country }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { borderColor: colors.border, backgroundColor: colors.surface }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Explore ${country.name}`}
        onPress={() =>
          router.push({ pathname: '/country/[countryCode]', params: { countryCode: country.id } })
        }
      >
        <CountryVisual country={country} />
        <View style={{ padding: tokens.space.lg, gap: 7 }}>
          <AppText
            numberOfLines={1}
            style={{
              fontSize: tokens.type.cardTitle,
              fontWeight: '700',
              letterSpacing: -0.4,
              paddingRight: 44,
            }}
          >
            {country.name}
          </AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingRight: 34 }}>
            <Icon name="map-pin" size={13} color={colors.muted} />
            <AppText muted numberOfLines={1} style={{ fontSize: tokens.type.caption }}>
              {country.capital}
            </AppText>
          </View>
          <View
            style={{
              borderTopWidth: 1,
              borderColor: colors.border,
              marginTop: tokens.space.sm,
              paddingTop: 11,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <AppText muted style={{ fontSize: tokens.type.label }}>
              A new place to get to know
            </AppText>
            <Icon name="arrow-up-right" size={17} color={colors.accent} />
          </View>
        </View>
      </Pressable>
      <View style={{ position: 'absolute', right: 12, top: 12 }}>
        <FavouriteButton country={country} />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 18, overflow: 'hidden', flex: 1 },
  circle: { borderWidth: 1, borderRadius: tokens.radius.pill, position: 'absolute' },
});
