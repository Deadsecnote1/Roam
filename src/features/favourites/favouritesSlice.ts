import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Country } from '../countries/model';
import { catalogueReceived, countryReceived } from '../countries/catalogSlice';

export type FavouritesState = Record<string, Record<string, Country>>;
function refreshSavedCountries(state: FavouritesState, countries: Country[]) {
  for (const saved of Object.values(state)) {
    for (const country of countries) {
      // Refresh public facts while preserving each user's chosen membership.
      if (saved[country.id]) saved[country.id] = country;
    }
  }
}

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: {} as FavouritesState,
  reducers: {
    favouritesRestored: (_state, action: PayloadAction<FavouritesState>) => action.payload,
    favouriteToggled: (state, action: PayloadAction<{ userId: number; country: Country }>) => {
      const key = String(action.payload.userId);
      const saved = state[key] ?? (state[key] = {});
      const { country } = action.payload;
      if (saved[country.id]) delete saved[country.id];
      else saved[country.id] = country;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(catalogueReceived, (state, action) => {
        refreshSavedCountries(state, action.payload.countries);
      })
      .addCase(countryReceived, (state, action) => {
        refreshSavedCountries(state, [action.payload]);
      });
  },
});
export const { favouritesRestored, favouriteToggled } = favouritesSlice.actions;
export default favouritesSlice.reducer;
