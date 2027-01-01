import { getBackend, getMissingFirebaseAdminVars } from '../config';
import { SetupError } from '@/lib/errors';
import { FirestoreStore } from './firestore';
import { MockStore } from './mock';
import type { Store } from './types';

const globalStore = globalThis as unknown as { __gmStore?: Store; __gmStoreKey?: string };

export function getStore(): Store {
  const backend = getBackend();
  const key = `${backend}:${backend === 'mock' ? process.env.MOCK_DB_PATH || 'default' : process.env.FIREBASE_PROJECT_ID || ''}`;
  if (globalStore.__gmStore && globalStore.__gmStoreKey === key) return globalStore.__gmStore;
  if (backend === 'mock') {
    globalStore.__gmStore = new MockStore();
  } else {
    const missing = getMissingFirebaseAdminVars();
    if (missing.length) throw new SetupError(missing);
    globalStore.__gmStore = new FirestoreStore();
  }
  globalStore.__gmStoreKey = key;
  return globalStore.__gmStore;
}
