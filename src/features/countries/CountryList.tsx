import { FlatList, useWindowDimensions, View, type RefreshControlProps } from 'react-native';
import type { ReactElement, ReactNode } from 'react';
import type { Country } from './model';
import { CountryCard } from './CountryCard';
import { tokens } from '../../shared/theme/theme';

export function CountryList({
  countries,
  header,
  empty,
  refreshControl,
}: {
  countries: Country[];
  header: ReactNode;
  empty: ReactNode;
  refreshControl?: ReactElement<RefreshControlProps>;
}) {
  const { width } = useWindowDimensions();
  const columns = width >= 1050 ? 3 : width >= 620 ? 2 : 1;
  return (
    <FlatList
      key={columns}
      data={countries}
      numColumns={columns}
      keyExtractor={(country) => country.id}
      contentContainerStyle={{
        paddingHorizontal: width < 400 ? 18 : 24,
        paddingBottom: 30,
        width: '100%',
        maxWidth: tokens.maxWidth,
        alignSelf: 'center',
        flexGrow: 1,
      }}
      columnWrapperStyle={columns > 1 ? { gap: 18 } : undefined}
      ListHeaderComponent={<View>{header}</View>}
      ListEmptyComponent={<View>{empty}</View>}
      refreshControl={refreshControl}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      initialNumToRender={9}
      windowSize={7}
      renderItem={({ item }) => (
        <View style={{ flex: 1 / columns, paddingBottom: 18 }}>
          <CountryCard country={item} />
        </View>
      )}
    />
  );
}
