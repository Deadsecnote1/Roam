import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authRequest, ApiError } from './api';
import {
  loginSchema,
  registerSchema,
  userSchema,
  sessionTokensSchema,
  type LoginValues,
  type RegisterValues,
  type User,
} from './validation';
import { clearSession, readSession, saveSession } from '../../shared/storage/session';

export interface AuthState {
  user: User | null;
  busy: boolean;
  validating: boolean;
  error: string | null;
}
const initialState: AuthState = { user: null, busy: false, validating: false, error: null };
type ThunkConfig = { state: { auth: AuthState }; rejectValue: string };
const message = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Please try again.';
let sessionRevision = 0;

export const restoreSession = createAsyncThunk<User | null, void, ThunkConfig>(
  'auth/restore',
  async (_, { rejectWithValue }) => {
    try {
      return (await readSession())?.user ?? null;
    } catch {
      return rejectWithValue('Your saved session could not be opened. Please sign in again.');
    }
  },
);

export const login = createAsyncThunk<User, LoginValues, ThunkConfig>(
  'auth/login',
  async (values, { rejectWithValue }) => {
    try {
      const credentials = loginSchema.parse(values);
      const result = await authRequest('/auth/login', { ...credentials, expiresInMins: 60 });
      const user = userSchema.parse(result);
      const tokenResult = sessionTokensSchema.safeParse(result);
      if (!tokenResult.success) {
        throw new Error('The sign-in service did not return a valid session. Please try again.');
      }
      const tokens = tokenResult.data;
      await saveSession({ user, ...tokens });
      sessionRevision += 1;
      return user;
    } catch (error) {
      return rejectWithValue(message(error));
    }
  },
);

export const register = createAsyncThunk<void, RegisterValues, ThunkConfig>(
  'auth/register',
  async (values, { rejectWithValue }) => {
    try {
      const valid = registerSchema.parse(values);
      await authRequest('/users/add', {
        firstName: valid.firstName,
        lastName: valid.lastName,
        username: valid.username,
        email: valid.email,
        password: valid.password,
      });
    } catch (error) {
      return rejectWithValue(message(error));
    }
  },
);

export const logout = createAsyncThunk<void, void, ThunkConfig>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    sessionRevision += 1;
    try {
      await clearSession();
    } catch {
      return rejectWithValue('Could not clear the secure session. Please try signing out again.');
    }
  },
);

export const revalidateSession = createAsyncThunk<User | null, void, ThunkConfig>(
  'auth/revalidate',
  async (_, { rejectWithValue }) => {
    const revision = sessionRevision;
    try {
      const session = await readSession();
      if (revision !== sessionRevision) return rejectWithValue('Session changed.');
      if (!session) return null;
      try {
        const user = userSchema.parse(
          await authRequest('/auth/me', undefined, session.accessToken),
        );
        if (revision !== sessionRevision) return rejectWithValue('Session changed.');
        return user;
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 401) throw error;
        try {
          const tokens = sessionTokensSchema.parse(
            await authRequest('/auth/refresh', {
              refreshToken: session.refreshToken,
              expiresInMins: 60,
            }),
          );
          if (revision !== sessionRevision) return rejectWithValue('Session changed.');
          await saveSession({ user: session.user, ...tokens });
          return session.user;
        } catch (refreshError) {
          if (refreshError instanceof ApiError && [400, 401, 403].includes(refreshError.status)) {
            if (revision === sessionRevision) await clearSession();
            return null;
          }
          throw refreshError;
        }
      }
    } catch (error) {
      // A transport failure must never erase a previously signed-in offline session.
      return rejectWithValue(message(error));
    }
  },
  {
    condition: (_, { getState }) =>
      !!getState().auth.user && !getState().auth.validating && !getState().auth.busy,
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authErrorCleared: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.error = action.payload ?? null;
      })
      .addCase(login.pending, (state) => {
        state.busy = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.busy = false;
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.busy = false;
        state.error = action.payload ?? 'Sign-in failed.';
      })
      .addCase(register.pending, (state) => {
        state.busy = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state) => {
        state.busy = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.busy = false;
        state.error = action.payload ?? 'Registration failed.';
      })
      .addCase(logout.pending, (state) => {
        state.busy = true;
        state.error = null;
      })
      .addCase(logout.fulfilled, () => ({ ...initialState }))
      .addCase(logout.rejected, (state, action) => {
        state.busy = false;
        state.error = action.payload ?? 'Sign-out failed.';
      })
      .addCase(revalidateSession.pending, (state) => {
        state.validating = true;
      })
      .addCase(revalidateSession.fulfilled, (state, action) => {
        state.validating = false;
        if (!state.busy && state.user) {
          state.user = action.payload;
          if (!action.payload) state.error = 'Your session expired. Sign in again to continue.';
        }
      })
      .addCase(revalidateSession.rejected, (state) => {
        state.validating = false;
      });
  },
});
export const { authErrorCleared } = authSlice.actions;
export default authSlice.reducer;
