import AsyncStorage from '@react-native-async-storage/async-storage';
import { waitFor } from '@testing-library/react-native';
import { makeStore, selectDiskSnapshot } from '../src/store/store';
import { catalogueReceived } from '../src/features/countries/catalogSlice';
import { favouriteToggled } from '../src/features/favourites/favouritesSlice';
import { themeChanged } from '../src/features/settings/settingsSlice';
import { countriesApi } from '../src/features/countries/countriesApi';
import { connectivityChanged } from '../src/shared/connectivity/connectivitySlice';
import { DISK_KEY, parseSnapshot } from '../src/shared/storage/disk';
import { clearSession, saveSession } from '../src/shared/storage/session';
import { japan, session } from './fixtures';

beforeEach(async () => {
  await AsyncStorage.clear();
  await clearSession();
});
afterEach(() => {
  jest.restoreAllMocks();
});

test('a fresh store restores the list, complete favourites, dark mode, and signed-in user from disk', async () => {
  await saveSession(session);
  const first = makeStore();
  await first.bootstrap();
  first.store.dispatch(
    catalogueReceived({ countries: [japan], updatedAt: '2026-12-10T10:00:00.000Z' }),
  );
  first.store.dispatch(favouriteToggled({ userId: 1, country: japan }));
  first.store.dispatch(themeChanged('dark'));
  await waitFor(async () => {
    const saved = parseSnapshot((await AsyncStorage.getItem(DISK_KEY))!);
    expect(saved.theme).toBe('dark');
    expect(saved.favourites['1'].JPN).toEqual(japan);
  });
  const second = makeStore();
  await second.bootstrap();
  expect(second.store.getState().catalog.entities.JPN).toEqual(japan);
  expect(second.store.getState().favourites['1'].JPN).toEqual(japan);
  expect(second.store.getState().settings.theme).toBe('dark');
  expect(second.store.getState().auth.user?.id).toBe(1);
  const json = JSON.stringify(selectDiskSnapshot(second.store.getState()));
  expect(json).not.toContain(session.accessToken);
  expect(json).not.toContain(session.refreshToken);
  expect(json).not.toContain('password');
});

test('offline details resolve by ID after restart without making a network call', async () => {
  await AsyncStorage.setItem(
    DISK_KEY,
    JSON.stringify({
      version: 1,
      catalog: { entities: { JPN: japan }, ids: ['JPN'], updatedAt: '2026-12-10T10:00:00.000Z' },
      favourites: {},
      theme: 'light',
    }),
  );
  const { store, bootstrap } = makeStore();
  await bootstrap();
  store.dispatch(connectivityChanged(false));
  const network = jest.spyOn(global, 'fetch').mockRejectedValue(new Error('No connection'));
  const query = store.dispatch(countriesApi.endpoints.getCountry.initiate('JPN'));
  expect(await query.unwrap()).toEqual({ country: japan, source: 'saved' });
  expect(network).not.toHaveBeenCalled();
  query.unsubscribe();
  store.dispatch(countriesApi.util.resetApiState());
});

test('a failed refresh keeps the previous successful list intact', async () => {
  const { store, bootstrap } = makeStore();
  await bootstrap();
  store.dispatch(catalogueReceived({ countries: [japan], updatedAt: '2026-12-10T10:00:00.000Z' }));
  jest.spyOn(global, 'fetch').mockRejectedValue(new Error('Service unavailable'));
  const query = store.dispatch(countriesApi.endpoints.getCountries.initiate());
  const result = await query;
  expect(result.isSuccess).toBe(false);
  expect(store.getState().catalog.entities.JPN).toEqual(japan);
  expect(store.getState().catalog.ids).toEqual(['JPN']);
  query.unsubscribe();
  store.dispatch(countriesApi.util.resetApiState());
});

test('corrupt storage is reported and does not crash startup', async () => {
  await AsyncStorage.setItem(DISK_KEY, '{broken json');
  const { store, bootstrap } = makeStore();
  await bootstrap();
  expect(store.getState().catalog.ids).toEqual([]);
  expect(store.getState().settings.startupWarning).toMatch(/could not be read/);
});

test('storage failure is visible instead of claiming changes are safely saved', async () => {
  const { store, bootstrap } = makeStore();
  await bootstrap();
  jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('Disk full'));
  store.dispatch(favouriteToggled({ userId: 1, country: japan }));
  await waitFor(() => expect(store.getState().settings.storageError).toMatch(/could not be saved/));
});
