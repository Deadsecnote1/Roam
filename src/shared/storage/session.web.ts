import { sessionSchema, type Session } from '../../features/auth/validation';

// Browser preview only. Never put tokens into localStorage or AsyncStorage.
// Native builds resolve session.ts and persist in Keychain/Keystore instead.
let session: Session | null = null;
export async function saveSession(value: Session): Promise<void> {
  session = sessionSchema.parse(value);
}
export async function readSession(): Promise<Session | null> {
  return session;
}
export async function clearSession(): Promise<void> {
  session = null;
}
