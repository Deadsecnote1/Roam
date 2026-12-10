import * as SecureStore from 'expo-secure-store';
import { sessionSchema, type Session } from '../../features/auth/validation';

const KEYS = { access: 'roam.access', refresh: 'roam.refresh', user: 'roam.user' };
let operations: Promise<unknown> = Promise.resolve();
function serial<T>(operation: () => Promise<T>): Promise<T> {
  const next = operations.catch(() => undefined).then(operation);
  operations = next;
  return next;
}

async function clearKeys(): Promise<void> {
  await Promise.all(Object.values(KEYS).map((key) => SecureStore.deleteItemAsync(key)));
}
export function clearSession(): Promise<void> {
  return serial(clearKeys);
}

export function saveSession(session: Session): Promise<void> {
  return serial(async () => {
    const validated = sessionSchema.parse(session);
    try {
      await SecureStore.setItemAsync(KEYS.access, validated.accessToken);
      await SecureStore.setItemAsync(KEYS.refresh, validated.refreshToken);
      // The profile is the commit marker: only a complete write can be restored.
      await SecureStore.setItemAsync(KEYS.user, JSON.stringify(validated.user));
    } catch (error) {
      await clearKeys().catch(() => undefined);
      throw error;
    }
  });
}

export function readSession(): Promise<Session | null> {
  return serial(async () => {
    const [accessToken, refreshToken, user] = await Promise.all([
      SecureStore.getItemAsync(KEYS.access),
      SecureStore.getItemAsync(KEYS.refresh),
      SecureStore.getItemAsync(KEYS.user),
    ]);
    if (!accessToken && !refreshToken && !user) return null;
    try {
      return sessionSchema.parse({ accessToken, refreshToken, user: JSON.parse(user ?? 'null') });
    } catch {
      await clearKeys();
      return null;
    }
  });
}
