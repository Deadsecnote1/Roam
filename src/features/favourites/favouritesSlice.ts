import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Country } from '../countries/model';

export type FavouritesState = Record<string, Record<string, Country>>;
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
});
export const { favouritesRestored, favouriteToggled } = favouritesSlice.actions;
export default favouritesSlice.reducer;
