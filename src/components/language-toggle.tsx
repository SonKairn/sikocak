'use client';

import { useI18n } from './providers';

export function LanguageToggle({ light = false, className = '' }: { light?: boolean; className?: string }) {
  const { locale, setLocale, t } = useI18n();
  const base = light
    ? 'border-paper/25 bg-navy/40 text-paper'
    : 'border-navy/15 bg-paper/70 text-navy';
  return (
    <div
      className={`inline-flex items-center rounded-full border p-0.5 text-[11px] font-bold tracking-[0.12em] ${base} ${className}`}
      role="group"
      aria-label={t('common.language')}
    >
      <button
        type="button"
        onClick={() => setLocale('id')}
        aria-pressed={locale === 'id'}
        className={`rounded-full px-2.5 py-1.5 transition ${
          locale === 'id'
            ? light
              ? 'bg-paper text-navy'
              : 'bg-navy text-paper'
            : 'opacity-65 hover:opacity-100'
        }`}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={`rounded-full px-2.5 py-1.5 transition ${
          locale === 'en'
            ? light
              ? 'bg-paper text-navy'
              : 'bg-navy text-paper'
            : 'opacity-65 hover:opacity-100'
        }`}
      >
        EN
      </button>
    </div>
  );
}
