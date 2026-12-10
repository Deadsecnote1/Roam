import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clearSession, readSession, saveSession } from '../src/shared/storage/session';
import { session } from './fixtures';

beforeEach(async () => {
  await clearSession();
  jest.clearAllMocks();
});
test('tokens survive secure-storage restoration and logout clears them', async () => {
  await saveSession(session);
  expect(await readSession()).toEqual(session);
  expect(SecureStore.setItemAsync).toHaveBeenCalledWith('roam.access', session.accessToken);
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  await clearSession();
  expect(await readSession()).toBeNull();
});
test('a partial secure write cannot restore an authenticated session', async () => {
  jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(new Error('Keystore unavailable'));
  await expect(saveSession(session)).rejects.toThrow('Keystore unavailable');
  expect(await readSession()).toBeNull();
});

test('invalid tokens cannot overwrite an existing valid secure session', async () => {
  await saveSession(session);
  jest.mocked(SecureStore.setItemAsync).mockClear();
  await expect(saveSession({ ...session, accessToken: '' })).rejects.toThrow();
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  expect(await readSession()).toEqual(session);
});
