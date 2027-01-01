'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useI18n } from '@/components/providers';

export default function GlobalRouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useI18n();
  useEffect(() => {
    console.error(error);
  }, [error]);
  const isSetup = /Setup required|SetupError/i.test(error.message || '');
  return (
    <div className="paper-grain flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-xl rounded-[28px] border border-navy/10 bg-paper p-8 text-center shadow-2xl shadow-navy/10 sm:p-10">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-wine/10 text-wine"><AlertTriangle className="h-6 w-6" /></div>
        <div className="mt-5 text-[10px] font-bold uppercase tracking-[0.22em] text-wine">Gutta Moments</div>
        <h1 className="mt-3 font-display text-[clamp(2.3rem,6vw,3.5rem)] font-medium leading-[0.95] tracking-[-0.025em] text-navy">
          {isSetup ? t('error.setupTitle') : t('error.title')}
        </h1>
        <p className="mx-auto mt-4 max-w-[48ch] text-sm leading-7 text-muted">
          {isSetup ? t('error.setupBody') : t('error.body')}
        </p>
        {isSetup && (
          <pre className="mt-5 overflow-x-auto rounded-2xl bg-navy p-4 text-left font-mono text-[11px] leading-5 text-gold">
            {error.message}
          </pre>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3.5 text-sm font-bold text-paper">
            <RefreshCw className="h-4 w-4" /> {t('error.retry')}
          </button>
          <Link href="/" className="inline-flex items-center gap-2 rounded-full border border-navy/15 px-6 py-3.5 text-sm font-bold text-navy">
            {t('notFound.cta')}
          </Link>
        </div>
      </div>
    </div>
  );
}
