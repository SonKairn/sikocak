import Link from 'next/link';
import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';

export default async function NotFound() {
  const locale = await getLocale();
  return (
    <div className="paper-grain flex min-h-screen items-center justify-center px-5 py-16">
      <div className="text-center">
        <div className="font-script text-4xl text-wine">404</div>
        <h1 className="mt-1 font-display text-[clamp(2.7rem,7vw,4.7rem)] font-medium leading-[0.95] tracking-[-0.025em] text-navy">{t(locale, 'notFound.title')}</h1>
        <p className="mx-auto mt-4 max-w-[42ch] text-sm leading-7 text-muted">{t(locale, 'notFound.body')}</p>
        <Link href="/" className="mt-7 inline-flex items-center gap-2 rounded-full bg-navy px-6 py-3.5 text-sm font-bold text-paper shadow-xl shadow-navy/15">
          {t(locale, 'notFound.cta')}
        </Link>
      </div>
    </div>
  );
}
