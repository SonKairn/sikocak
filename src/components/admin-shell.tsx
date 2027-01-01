'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  CreditCard,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Palette,
  Settings as SettingsIcon,
  ShoppingBag,
  Sparkles,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useI18n } from './providers';
import { LanguageToggle } from './language-toggle';

const NAV: { href: string; key: Parameters<ReturnType<typeof useI18n>['t']>[0]; icon: LucideIcon }[] = [
  { href: '/admin', key: 'admin.nav.overview', icon: LayoutDashboard },
  { href: '/admin/orders', key: 'admin.nav.orders', icon: ShoppingBag },
  { href: '/admin/payments', key: 'admin.nav.payments', icon: CreditCard },
  { href: '/admin/moments', key: 'admin.nav.moments', icon: Palette },
  { href: '/admin/templates', key: 'admin.nav.templates', icon: Sparkles },
  { href: '/admin/packages', key: 'admin.nav.packages', icon: Package },
  { href: '/admin/customers', key: 'admin.nav.customers', icon: Users },
  { href: '/admin/published', key: 'admin.nav.published', icon: Mail },
  { href: '/admin/media', key: 'admin.nav.media', icon: Images },
  { href: '/admin/settings', key: 'admin.nav.settings', icon: SettingsIcon },
];

export function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function isActive(href: string): boolean {
    if (href === '/admin') return pathname === '/admin';
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function logout() {
    await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => {});
    router.replace('/admin/login');
    router.refresh();
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1" aria-label="Admin">
      {NAV.map((item) => {
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition ${
              active ? 'bg-paper text-navy shadow-lg shadow-black/10' : 'text-paper/65 hover:bg-paper/8 hover:text-paper'
            }`}
          >
            <item.icon className={`h-4 w-4 ${active ? 'text-wine' : ''}`} strokeWidth={1.8} />
            {t(item.key)}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#f2ebde]">
      <aside className="dark-grain fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col px-5 py-6 text-paper lg:flex">
        <Link href="/admin" className="flex items-center gap-3 px-1.5">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-wine font-display text-2xl italic text-paper">G</span>
          <span>
            <span className="block font-display text-[25px] font-medium leading-none">Gutta Moments</span>
            <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-gold">Studio dashboard</span>
          </span>
        </Link>
        <div className="mt-8 flex-1">{nav}</div>
        <div className="mt-5 border-t border-paper/10 pt-4">
          <div className="truncate px-2 text-[11px] text-paper/45">{email}</div>
          <button type="button" onClick={logout} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold text-paper/65 transition hover:bg-paper/8 hover:text-paper">
            <LogOut className="h-4 w-4" /> {t('admin.logout')}
          </button>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label={t('common.close')} className="absolute inset-0 bg-navy/55 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="dark-grain absolute inset-y-0 left-0 flex w-[282px] max-w-[86vw] flex-col px-4 py-5 text-paper shadow-2xl">
            <div className="flex items-center justify-between px-1">
              <span className="font-display text-2xl">Gutta Moments</span>
              <button type="button" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full border border-paper/20"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-6 flex-1 overflow-y-auto">{nav}</div>
            <button type="button" onClick={logout} className="mt-4 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold text-paper/70">
              <LogOut className="h-4 w-4" /> {t('admin.logout')}
            </button>
          </aside>
        </div>
      )}

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-navy/10 bg-[#f2ebde]/92 px-4 backdrop-blur-md sm:px-7">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-navy text-paper font-display text-xl lg:hidden">G</span>
            <span className="font-display text-lg text-navy sm:text-xl">Gutta Workspace</span>
          </div>
          <div className="flex items-center gap-2.5">
            <LanguageToggle />
            <Link href="/" target="_blank" className="hidden items-center gap-1.5 rounded-full border border-navy/15 bg-paper px-3.5 py-2 text-[11px] font-bold text-navy transition hover:bg-white sm:inline-flex">
              {t('admin.backSite')} <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button type="button" onClick={logout} aria-label={t('admin.logout')} className="grid h-9 w-9 place-items-center rounded-full border border-navy/15 bg-paper text-navy transition hover:bg-white lg:hidden">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-[1280px] px-4 pb-28 pt-6 sm:px-7 sm:py-9 lg:pb-9">{children}</main>
      </div>

      <nav aria-label="Navigasi utama admin" className="fixed inset-x-0 bottom-0 z-40 border-t border-navy/10 bg-[#f8f4ec]/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_28px_rgba(23,32,51,0.08)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
          {[
            { href: '/admin', label: 'Home', icon: LayoutDashboard },
            { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
            { href: '/admin/templates', label: 'Templates', icon: Sparkles },
            { href: '/admin/assets', label: 'Assets', icon: Images },
          ].map((item) => {
            const active = isActive(item.href);
            return <Link key={item.href} href={item.href} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold transition ${active ? 'bg-navy text-paper' : 'text-navy/55 hover:bg-navy/5'}`}>
              <item.icon className="h-[18px] w-[18px]" strokeWidth={1.9} />{item.label}
            </Link>;
          })}
          <button type="button" onClick={() => setOpen(true)} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold ${open ? 'bg-navy text-paper' : 'text-navy/55 hover:bg-navy/5'}`}>
            <Menu className="h-[18px] w-[18px]" />More
          </button>
        </div>
      </nav>
    </div>
  );
}
