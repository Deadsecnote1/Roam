import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

const connectivitySlice = createSlice({
  name: 'connectivity',
  initialState: { online: true },
  reducers: {
    connectivityChanged: (state, action: PayloadAction<boolean>) => {
      state.online = action.payload;
    },
  },
});
export const { connectivityChanged } = connectivitySlice.actions;
export default connectivitySlice.reducer;
