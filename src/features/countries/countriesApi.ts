import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { normalizeCountries, normalizeCountry, type Country } from './model';
import type { CatalogState } from './catalogSlice';
import type { FavouritesState } from '../favourites/favouritesSlice';

export const COUNTRIES_BASE_URL = 'https://restcountries.conventus.de/v3.1/';
export const COUNTRY_FIELDS =
  'cca3,name,flags,capital,region,population,currencies,languages,area,timezones';
type QueryState = {
  catalog: CatalogState;
  favourites: FavouritesState;
  auth: { user: { id: number } | null };
  connectivity: { online: boolean };
};
export interface CountryResult {
  country: Country;
  source: 'live' | 'saved';
}

export function findSavedCountry(state: QueryState, id: string): Country | undefined {
  return state.catalog.entities[id] ?? state.favourites[String(state.auth.user?.id)]?.[id];
}

export const countriesApi = createApi({
  reducerPath: 'countriesApi',
  baseQuery: fetchBaseQuery({ baseUrl: COUNTRIES_BASE_URL, timeout: 15000 }),
  tagTypes: ['Countries'],
  endpoints: (builder) => ({
    getCountries: builder.query<Country[], void>({
      async queryFn(_arg, _api, _options, baseQuery) {
        const result = await baseQuery(`all?fields=${COUNTRY_FIELDS}`);
        if (result.error) return { error: result.error };
        try {
          return { data: normalizeCountries(result.data) };
        } catch {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'The country service returned an unexpected response. Please retry.',
            },
          };
        }
      },
      providesTags: ['Countries'],
    }),
    getCountry: builder.query<CountryResult, string>({
      async queryFn(id, api, _options, baseQuery) {
        const state = api.getState() as QueryState;
        if (!/^[A-Z]{3}$/.test(id))
          return { error: { status: 'CUSTOM_ERROR', error: 'Invalid country code.' } };
        const saved = findSavedCountry(state, id);
        if (!state.connectivity.online) {
          return saved
            ? { data: { country: saved, source: 'saved' } }
            : {
                error: {
                  status: 'CUSTOM_ERROR',
                  error: 'This country has not been saved on this device. Connect to load it.',
                },
              };
        }
        const result = await baseQuery(`alpha/${encodeURIComponent(id)}?fields=${COUNTRY_FIELDS}`);
        if (result.error)
          return saved ? { data: { country: saved, source: 'saved' } } : { error: result.error };
        try {
          return {
            data: {
              country: normalizeCountry(Array.isArray(result.data) ? result.data[0] : result.data),
              source: 'live',
            },
          };
        } catch {
          return saved
            ? { data: { country: saved, source: 'saved' } }
            : {
                error: {
                  status: 'CUSTOM_ERROR',
                  error: 'Country details could not be read. Please retry.',
                },
              };
        }
      },
      providesTags: ['Countries'],
    }),
  }),
});
export const { useGetCountriesQuery, useGetCountryQuery } = countriesApi;
