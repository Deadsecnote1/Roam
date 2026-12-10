import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import { countrySchema } from '../../features/countries/model';

const countryMap = z.record(z.string(), countrySchema);
export const diskSchema = z.object({
  version: z.literal(1),
  catalog: z
    .object({
      entities: countryMap,
      ids: z.array(z.string()),
      updatedAt: z.iso.datetime().nullable(),
    })
    .refine(
      (catalog) => catalog.ids.every((id) => catalog.entities[id]?.id === id),
      'Invalid country index',
    ),
  favourites: z.record(z.string(), countryMap),
  theme: z.enum(['light', 'dark']),
});
export type DiskSnapshot = z.infer<typeof diskSchema>;
export const DISK_KEY = 'roam.snapshot.v1';

export function parseSnapshot(value: string): DiskSnapshot {
  return diskSchema.parse(JSON.parse(value));
}

export async function loadSnapshot(): Promise<{
  snapshot: DiskSnapshot | null;
  warning: string | null;
}> {
  const value = await AsyncStorage.getItem(DISK_KEY);
  if (!value) return { snapshot: null, warning: null };
  try {
    return { snapshot: parseSnapshot(value), warning: null };
  } catch {
    return {
      snapshot: null,
      warning: 'Saved data could not be read. Connect to download countries again.',
    };
  }
}

// Serial writes ensure a slow older write cannot replace a newer favourite change.
let writes: Promise<void> = Promise.resolve();
export function saveSnapshot(snapshot: DiskSnapshot): Promise<void> {
  const serialized = JSON.stringify(snapshot);
  const next = writes.catch(() => undefined).then(() => AsyncStorage.setItem(DISK_KEY, serialized));
  writes = next;
  return next;
}
