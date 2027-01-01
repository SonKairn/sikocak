'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { useI18n } from './providers';
import { LanguageToggle } from './language-toggle';

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="dark-grain text-paper">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-wine font-display text-2xl italic text-paper">G</span>
            <div>
              <div className="font-display text-3xl font-medium leading-none">Gutta Moments</div>
              <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-gold">{t('brand.tagline')}</div>
            </div>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-7 text-paper/65">{t('footer.about')}</p>
          <div className="mt-5">
            <LanguageToggle light />
          </div>
        </div>

        <div>
          <div className="mb-4 text-[10px] font-bold uppercase tracking-[0.22em] text-gold">{t('footer.explore')}</div>
          <ul className="space-y-3 text-sm text-paper/75">
            <li><Link href="/moments" className="transition hover:text-paper">{t('nav.moments')}</Link></li>
            <li><Link href="/#how" className="transition hover:text-paper">{t('nav.how')}</Link></li>
            <li><Link href="/#why" className="transition hover:text-paper">{t('nav.why')}</Link></li>
            <li><Link href="/#faq" className="transition hover:text-paper">{t('nav.faq')}</Link></li>
          </ul>
        </div>

        <div>
          <div className="mb-4 text-[10px] font-bold uppercase tracking-[0.22em] text-gold">{t('footer.help')}</div>
          <ul className="space-y-3 text-sm text-paper/75">
            <li>
              <a
                href="https://wa.me/6283159696918"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition hover:text-paper"
              >
                <MessageCircle className="h-4 w-4" />
                {t('footer.contact')}
              </a>
            </li>
            <li><Link href="/admin" className="transition hover:text-paper">{t('nav.admin')}</Link></li>
            <li className="text-paper/50">{t('footer.payment')}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/10">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-2 px-5 py-5 text-[11px] text-paper/45 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>{t('footer.rights', { year: new Date().getFullYear() })}</span>
          <span>guttamoments.vercel.app</span>
        </div>
      </div>
    </footer>
  );
}
