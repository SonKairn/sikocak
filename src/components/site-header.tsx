'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { useI18n } from './providers';
import { LanguageToggle } from './language-toggle';

export function SiteHeader() {
  const { t } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const links = [
    { href: '/moments', label: t('nav.moments') },
    { href: '/#how', label: t('nav.how') },
    { href: '/#why', label: t('nav.why') },
    { href: '/#faq', label: t('nav.faq') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-navy/10 bg-cream/92 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Gutta Moments">
          <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border border-gold/40 bg-paper shadow-sm ring-4 ring-wine/5">
            <img src="/images/gutta-crest.webp" alt="Gutta Moments crest" className="h-full w-full object-cover" />
          </span>
          <span className="leading-none">
            <span className="block font-display text-[22px] font-semibold tracking-[-0.01em] text-navy">Gutta Moments</span>
            <span className="mt-0.5 hidden text-[9px] font-bold uppercase tracking-[0.22em] text-muted sm:block">
              Digital greeting studio
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[13px] font-semibold text-navy/75 transition hover:text-wine"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageToggle />
          <Link
            href="/moments"
            className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-3 text-[12.5px] font-bold text-paper shadow-lg shadow-navy/15 transition hover:-translate-y-0.5 hover:bg-navy-soft"
          >
            {t('nav.explore')}
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? t('common.close') : 'Menu'}
            className="grid h-10 w-10 place-items-center rounded-full border border-navy/15 bg-paper text-navy"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-navy/10 bg-cream px-5 pb-6 pt-3 lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="border-b border-navy/8 py-3.5 font-display text-2xl text-navy"
              >
                {link.label}
              </Link>
            ))}
            <Link href="/admin" className="border-b border-navy/8 py-3.5 text-sm font-semibold text-muted">
              {t('nav.admin')}
            </Link>
          </nav>
          <Link
            href="/moments"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy px-5 py-3.5 text-sm font-bold text-paper"
          >
            {t('nav.explore')}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </header>
  );
}
