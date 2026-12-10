import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Country } from './model';

export interface CatalogState {
  entities: Record<string, Country>;
  ids: string[];
  updatedAt: string | null;
}

export const initialCatalog: CatalogState = { entities: {}, ids: [], updatedAt: null };
const catalogSlice = createSlice({
  name: 'catalog',
  initialState: initialCatalog,
  reducers: {
    catalogRestored: (_state, action: PayloadAction<CatalogState>) => action.payload,
    catalogueReceived: (
      state,
      action: PayloadAction<{ countries: Country[]; updatedAt: string }>,
    ) => {
      // Details and favourites remain available even if a later list omits an item.
      for (const country of action.payload.countries) state.entities[country.id] = country;
      state.ids = action.payload.countries.map((country) => country.id);
      state.updatedAt = action.payload.updatedAt;
    },
    countryReceived: (state, action: PayloadAction<Country>) => {
      state.entities[action.payload.id] = action.payload;
    },
  },
});

export const { catalogRestored, catalogueReceived, countryReceived } = catalogSlice.actions;
export default catalogSlice.reducer;
