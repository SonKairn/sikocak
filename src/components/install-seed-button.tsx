'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Sparkles } from 'lucide-react';
import { installSeedAction } from '@/app/admin/actions';
import { useI18n, useToast } from './providers';

export function InstallSeedButton({ hasContent }: { hasContent: boolean }) {
  const { t } = useI18n();
  const { push } = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true);
    try {
      const res = await installSeedAction();
      if (res.ok) {
        push(res.message || t('admin.overview.seedDone'), 'success');
        router.refresh();
      } else push(res.error, 'error');
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <button
      type="button"
      onClick={run}
      disabled={busy}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-wine px-5 py-3 text-xs font-bold text-paper shadow-lg shadow-wine/15 transition hover:-translate-y-0.5 hover:bg-wine-dark disabled:cursor-wait disabled:opacity-60"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
      {busy ? t('admin.overview.installing') : hasContent ? t('admin.overview.installSeed') : t('admin.overview.installSeed')}
    </button>
  );
}
