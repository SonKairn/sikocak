import { SEED_SETTINGS } from '@/lib/constants';
import { settingsOrDefault } from '@/lib/format';
import type { Settings } from '@/lib/types';
import type { Store } from './store/types';

export async function getSettings(store: Store): Promise<Settings> {
  const stored = await store.get('settings', 'global');
  return settingsOrDefault(stored || SEED_SETTINGS);
}

export async function syncExpired(store: Store): Promise<number> {
  try {
    return await store.expireDue(new Date());
  } catch (error) {
    console.error('Expiry sweep failed:', error);
    return 0;
  }
}

export function sortByOrder<T extends { order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.order - b.order);
}
