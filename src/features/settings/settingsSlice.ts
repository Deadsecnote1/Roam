import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    theme: 'light' as 'light' | 'dark',
    storageError: null as string | null,
    startupWarning: null as string | null,
  },
  reducers: {
    themeChanged: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload;
    },
    storageFailed: (state) => {
      state.storageError =
        'Changes could not be saved on this device. Free some space, then retry saving in Profile.';
    },
    storageSucceeded: (state) => {
      state.storageError = null;
    },
    storageRetryRequested: () => {},
    startupWarningSet: (state, action: PayloadAction<string | null>) => {
      state.startupWarning = action.payload;
    },
  },
});
export const {
  themeChanged,
  storageFailed,
  storageSucceeded,
  storageRetryRequested,
  startupWarningSet,
} = settingsSlice.actions;
export default settingsSlice.reducer;
