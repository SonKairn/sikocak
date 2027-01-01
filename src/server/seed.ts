import type { Store } from './store/types';
import { buildSeedSeedlings } from './seed-data';
import { SERVER_TIME } from './store/types';

export interface SeedResult {
  installed: number;
  skipped: number;
}

/**
 * Idempotent starter content: seven moments, three packages, and default
 * settings. No template is seeded; the admin uploads templates from the
 * dashboard. Existing documents are never overwritten.
 */
export async function installStarterContent(store: Store): Promise<SeedResult> {
  const seed = buildSeedSeedlings();
  let installed = 0;
  let skipped = 0;
  const marker = store.kind === 'firestore' ? (SERVER_TIME as unknown as string) : new Date().toISOString();

  for (const m of seed.moments) {
    if (await store.get('moments', m.id)) skipped += 1;
    else {
      await store.set('moments', m);
      installed += 1;
    }
  }
  for (const p of seed.packages) {
    if (await store.get('packages', p.id)) skipped += 1;
    else {
      await store.set('packages', p);
      installed += 1;
    }
  }
  for (const t of seed.templates) {
    if (await store.get('templates', t.id)) skipped += 1;
    else {
      await store.set('templates', t);
      installed += 1;
    }
  }
  for (const v of seed.templateVersions) {
    if (await store.get('templateVersions', v.id)) skipped += 1;
    else {
      await store.set('templateVersions', { ...v, createdAt: marker });
      installed += 1;
    }
  }
  if (await store.get('settings', 'global')) skipped += 1;
  else {
    await store.set('settings', { ...seed.settings, updatedAt: marker });
    installed += 1;
  }
  return { installed, skipped };
}
