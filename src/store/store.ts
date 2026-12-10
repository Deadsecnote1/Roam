import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import auth, { logout, restoreSession } from '../features/auth/authSlice';
import catalog, {
  catalogRestored,
  catalogueReceived,
  countryReceived,
} from '../features/countries/catalogSlice';
import favourites, {
  favouritesRestored,
  favouriteToggled,
} from '../features/favourites/favouritesSlice';
import settings, {
  themeChanged,
  startupWarningSet,
  storageFailed,
  storageSucceeded,
  storageRetryRequested,
} from '../features/settings/settingsSlice';
import connectivity from '../shared/connectivity/connectivitySlice';
import { countriesApi } from '../features/countries/countriesApi';
import { loadSnapshot, saveSnapshot, type DiskSnapshot } from '../shared/storage/disk';

export function makeStore() {
  const listener = createListenerMiddleware();
  const store = configureStore({
    reducer: {
      auth,
      catalog,
      favourites,
      settings,
      connectivity,
      [countriesApi.reducerPath]: countriesApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: true })
        .prepend(listener.middleware)
        .concat(countriesApi.middleware),
  });
  const listen = listener.startListening.withTypes<
    ReturnType<typeof store.getState>,
    typeof store.dispatch
  >();
  let hydrated = false;
  listen({
    matcher: isAnyOf(
      countriesApi.endpoints.getCountries.matchFulfilled,
      countriesApi.endpoints.getCountry.matchFulfilled,
    ),
    effect: (action, api) => {
      if (countriesApi.endpoints.getCountries.matchFulfilled(action)) {
        api.dispatch(
          catalogueReceived({ countries: action.payload, updatedAt: new Date().toISOString() }),
        );
      } else if (
        countriesApi.endpoints.getCountry.matchFulfilled(action) &&
        action.payload.source === 'live'
      ) {
        api.dispatch(countryReceived(action.payload.country));
      }
    },
  });
  listen({
    matcher: isAnyOf(
      catalogueReceived,
      countryReceived,
      favouriteToggled,
      themeChanged,
      storageRetryRequested,
    ),
    effect: async (_action, api) => {
      if (!hydrated) return;
      try {
        await saveSnapshot(selectDiskSnapshot(api.getState()));
        api.dispatch(storageSucceeded());
      } catch {
        api.dispatch(storageFailed());
      }
    },
  });
  listen({
    matcher: isAnyOf(logout.fulfilled),
    effect: (_action, api) => {
      api.dispatch(countriesApi.util.resetApiState());
    },
  });
  let bootstrapPromise: Promise<void> | undefined;
  const bootstrap = () =>
    (bootstrapPromise ??= (async () => {
      try {
        const { snapshot, warning } = await loadSnapshot();
        if (snapshot) {
          store.dispatch(catalogRestored(snapshot.catalog));
          store.dispatch(favouritesRestored(snapshot.favourites));
          store.dispatch(themeChanged(snapshot.theme));
        }
        if (warning) store.dispatch(startupWarningSet(warning));
      } catch {
        store.dispatch(
          startupWarningSet(
            'Device storage is unavailable. Your changes may not survive a restart.',
          ),
        );
      }
      hydrated = true;
      await store.dispatch(restoreSession());
    })());
  return { store, bootstrap };
}

export const app = makeStore();
export type RootState = ReturnType<typeof app.store.getState>;
export type AppDispatch = typeof app.store.dispatch;
export function selectDiskSnapshot(
  state: Pick<RootState, 'catalog' | 'favourites' | 'settings'>,
): DiskSnapshot {
  return {
    version: 1,
    catalog: state.catalog,
    favourites: state.favourites,
    theme: state.settings.theme,
  };
}
