import * as SecureStore from 'expo-secure-store';
import { makeStore } from '../src/store/store';
import { login, revalidateSession } from '../src/features/auth/authSlice';
import { clearSession, readSession, saveSession } from '../src/shared/storage/session';
import { session } from './fixtures';

beforeEach(async () => {
  await clearSession();
  jest.clearAllMocks();
});
afterEach(() => {
  jest.restoreAllMocks();
});

test('an API response with an empty token cannot sign the user in', async () => {
  const { store, bootstrap } = makeStore();
  await bootstrap();
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(
      JSON.stringify({
        ...session.user,
        accessToken: '',
        refreshToken: session.refreshToken,
      }),
      { status: 200 },
    ),
  );
  const result = await store.dispatch(login({ username: 'emilys', password: 'emilyspass' }));
  expect(login.rejected.match(result)).toBe(true);
  expect(store.getState().auth.user).toBeNull();
  expect(store.getState().auth.error).toContain('did not return a valid session');
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
});

test('a revalidation network failure preserves the local authenticated session', async () => {
  await saveSession(session);
  const { store, bootstrap } = makeStore();
  await bootstrap();
  jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Offline'));
  const result = await store.dispatch(revalidateSession());
  expect(revalidateSession.rejected.match(result)).toBe(true);
  expect(store.getState().auth.user).toEqual(session.user);
  expect(await readSession()).toEqual(session);
});
