import { getLocale } from '@/lib/locale-server';
import { t } from '@/lib/i18n';
import { normalizeWhatsapp } from '@/lib/format';
import type { Settings } from '@/lib/types';

/** Shown instead of the greeting for expired, disabled, or unknown tokens. No content is passed in. */
export function GreetingUnavailable({ kind, settings }: { kind: 'expired' | 'missing'; settings: Settings }) {
  return (
    <GreetingUnavailableContent kind={kind} settings={settings} />
  );
}

async function GreetingUnavailableContent({ kind, settings }: { kind: 'expired' | 'missing'; settings: Settings }) {
  const locale = await getLocale();
  const expired = kind === 'expired';
  const wa = `https://wa.me/${normalizeWhatsapp(settings.adminWhatsapp)}?text=${encodeURIComponent(
    locale === 'id'
      ? 'Halo Admin Gutta Moments, saya membuka link greeting yang sudah berakhir dan ingin menanyakan perpanjangan.'
      : 'Hello Gutta Moments Admin, I opened an expired greeting link and would like to ask about an extension.',
  )}`;
  return (
    <div className="dark-grain flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-xl text-center text-paper">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold/40 bg-gold/10">
          <svg viewBox="0 0 24 24" className="h-7 w-7 text-gold" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </div>
        <div className="mt-7 text-[10px] font-bold uppercase tracking-[0.24em] text-gold">
          {expired ? t(locale, 'greeting.expiredEyebrow') : 'Gutta Moments'}
        </div>
        <h1 className="mt-4 font-display text-[clamp(2.6rem,7vw,4.3rem)] font-medium leading-[0.95] tracking-[-0.025em]">
          {expired ? t(locale, 'greeting.expiredTitle') : t(locale, 'greeting.badTitle')}
        </h1>
        <p className="mx-auto mt-5 max-w-[46ch] text-sm leading-7 text-paper/65">
          {expired ? t(locale, 'greeting.expiredBody') : t(locale, 'greeting.badBody')}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {expired && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-bold text-navy transition hover:-translate-y-0.5 hover:bg-gold-soft"
            >
              {t(locale, 'greeting.expiredCta')}
            </a>
          )}
          <a href="/" className="inline-flex items-center gap-2 rounded-full border border-paper/25 px-6 py-3.5 text-sm font-bold text-paper transition hover:bg-paper/10">
            Gutta Moments
          </a>
        </div>
        <div className="mt-14 text-[10px] font-semibold uppercase tracking-[0.2em] text-paper/30">Small Moments, Meaningful Memories.</div>
      </div>
    </div>
  );
}
